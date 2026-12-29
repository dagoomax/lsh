'use strict';

// Local object detection (person/car/dog/... — the 80 COCO classes) for
// cameras that have no on-device AI of their own (contrast with
// reolink-client.js, which polls AI state the camera already computes).
// Grabs a snapshot every pollInterval seconds via rtsp-snapshot.js's ffmpeg
// frame-grab, runs it through TensorFlow.js's coco-ssd model, and mirrors
// Reolink's exact device/HomeKit pattern: one sub-device per camera+category,
// `detected` boolean sensor exposed as a HomeKit motion sensor.
//
// Uses the native @tensorflow/tfjs-node backend when it's installed (an
// optionalDependency — prebuilt libtensorflow, N-API so not Node-ABI bound),
// falling back to pure-JS TensorFlow.js (CPU backend) where it isn't. The
// pure-JS path is ~1s per inference on a modern machine but 10-17s on a
// low-power box (AMD GX-215JJ), enough to pin a core at a 30s poll interval. If tfjs/coco-ssd aren't installed, server.js's tryRequire skips
// this client with a warning instead of crashing.

// tfjs-node still calls util.isNullOrUndefined / util.isArray, which Node 23+
// removed — without these every model load fails with "is not a function"
{
  const util = require('util');
  if (typeof util.isNullOrUndefined !== 'function') util.isNullOrUndefined = (v) => v === null || v === undefined;
  if (typeof util.isArray !== 'function') util.isArray = Array.isArray;
}
// TensorFlow (~45 MB before any model) is loaded on first use — with the
// first frame a camera delivers — not when LSH starts, so configured cameras
// that are offline cost no memory. require.resolve only checks it's there.
let tf = null, cocoSsd = null, mobilenet = null;
const HAS_TF_NODE = (() => { try { require.resolve('@tensorflow/tfjs-node'); return true; } catch { return false; } })();
let TF_BACKEND = HAS_TF_NODE ? 'tensorflow' : 'cpu';
function loadTf() {
  if (tf) return tf;
  tf = require('@tensorflow/tfjs');
  require('@tensorflow/tfjs-backend-cpu');
  if (HAS_TF_NODE) {
    try { require('@tensorflow/tfjs-node'); } // registers the 'tensorflow' backend on the shared tfjs-core
    catch { TF_BACKEND = 'cpu'; } // optional — stay on the pure-JS CPU backend
  }
  cocoSsd = require('@tensorflow-models/coco-ssd');
  mobilenet = require('@tensorflow-models/mobilenet');
  return tf;
}
const jpeg     = require('jpeg-js');
const cameraLog = require('./camera-log');
const platformStatus = require('./platform-status');
const { grabFrame } = require('./rtsp-snapshot');
const { getDb }     = require('./mongo');
const detectionBoxes = require('./detection-boxes');

const DETECTION_TTL_SECONDS = 7 * 24 * 3600; // auto-expire stored detection images after a week

// coco-ssd's three published base models — same 80 COCO classes, trading
// accuracy for speed/size. Weights aren't vendored (see file header) — each
// one is fetched fresh from Google's model CDN the first time it's loaded.
const MODEL_BASES = [
  { id: 'lite_mobilenet_v2', label: 'Lite MobileNet v2 (fastest, default)' },
  { id: 'mobilenet_v2',      label: 'MobileNet v2 (more accurate, slower)' },
  { id: 'mobilenet_v1',      label: 'MobileNet v1 (smallest download)' },
];
// EfficientDet-Lite0…4 (see efficientdet.js) — more accurate, same 80 COCO
// classes; SavedModels, so only offered on the native tfjs-node backend.
if (TF_BACKEND === 'tensorflow') {
  MODEL_BASES.push(
    { id: 'efficientdet_lite0', label: 'EfficientDet-Lite0 (fast, 35 MB)' },
    { id: 'efficientdet_lite1', label: 'EfficientDet-Lite1 (balanced, 43 MB)' },
    { id: 'efficientdet_lite2', label: 'EfficientDet-Lite2 (accurate, 49 MB)' },
    { id: 'efficientdet_lite3', label: 'EfficientDet-Lite3 (more accurate, slower, 65 MB)' },
    { id: 'efficientdet_lite4', label: 'EfficientDet-Lite4 (most accurate, slowest, 95 MB)' },
  );
}
const MODEL_BASE_IDS = MODEL_BASES.map((m) => m.id);

// Second-opinion breed verification for COCO-SSD's 4 pet-ish classes.
// COCO-SSD only knows "this is a cat" (one of 80 coarse classes); MobileNet
// (trained on ImageNet's 1000 classes, ~120 of them dog breeds plus several
// cat/bird/misc.) gives a much more specific guess when run on just the
// cropped detection region — if that guess doesn't land anywhere near the
// expected animal type, the original COCO-SSD call was probably wrong.
// Keyword substring matching against MobileNet's class names, not exact
// index lookup — ImageNet's label text is inconsistent enough (commas,
// multiple synonyms per class) that this is the pragmatic way to bucket it,
// same approach used by most hobbyist detector+classifier pipelines.
const PET_CLASSES = new Set(['cat', 'dog', 'bird', 'horse']);
const BREED_KEYWORDS = {
  cat: ['cat', 'tabby', 'siamese', 'persian', 'egyptian'],
  dog: [
    'dog', 'terrier', 'retriever', 'spaniel', 'hound', 'shepherd', 'collie', 'setter', 'pointer',
    'mastiff', 'poodle', 'corgi', 'husky', 'malamute', 'chihuahua', 'pug', 'boxer', 'dachshund',
    'schnauzer', 'rottweiler', 'doberman', 'bulldog', 'labrador', 'beagle', 'whippet', 'greyhound',
    'basenji', 'akita', 'samoyed', 'newfoundland', 'papillon', 'pekinese', 'pomeranian', 'chow',
    'keeshond', 'affenpinscher', 'griffon', 'vizsla', 'weimaraner', 'kelpie', 'komondor', 'briard',
    'cardigan', 'basset', 'kuvasz', 'malinois', 'leonberg', 'eskimo dog', 'saint bernard',
  ],
  // ImageNet has dozens of species-specific bird classes rather than one
  // generic "bird" — this list covers the common ones, not all of them.
  bird: [
    'bird', 'jay', 'magpie', 'chickadee', 'robin', 'finch', 'sparrow', 'bunting', 'parrot',
    'cockatoo', 'macaw', 'lorikeet', 'toucan', 'hummingbird', 'owl', 'eagle', 'vulture', 'hawk',
    'kite', 'crane', 'heron', 'egret', 'stork', 'flamingo', 'pelican', 'swan', 'goose', 'duck',
    'drake', 'penguin', 'ostrich', 'peacock', 'quail', 'partridge', 'grouse', 'ptarmigan', 'coot',
    'bustard', 'oystercatcher', 'albatross', 'spoonbill', 'limpkin', 'bulbul', 'jacamar', 'hornbill',
    'coucal', 'lovebird', 'cockatiel',
  ],
  // ImageNet's coverage of actual horses is famously thin — "sorrel" is its
  // one horse-coat-color class, there's no generic "horse". Verification
  // for this class will rarely find a match; that's an ImageNet gap, not a
  // bug here. Documented in README rather than hidden.
  horse: ['horse', 'sorrel'],
};

function matchesBreed(cocoClass, mobilenetPredictions) {
  const keywords = BREED_KEYWORDS[cocoClass];
  if (!keywords) return null;
  for (const p of mobilenetPredictions) {
    const name = p.className.toLowerCase();
    if (keywords.some((k) => name.includes(k))) return p;
  }
  return null;
}

// Camera event log entries are pushed under objectDetection.cameras[].name,
// but the dashboard camera modal (Cameras.jsx) fetches/filters camera-log
// by config.cameras[].name — the same physical stream can legitimately be
// configured under two different display names (see homekit-bridge.js's
// motionSource for the identical situation with HKSV's motion trigger), so
// a detection needs pushing under both or it silently never shows up in
// the popup it's meant to appear in.
function cameraLogTargets(config, odCamName) {
  const targets = new Set([odCamName]);
  for (const cam of config.cameras || []) {
    if ((cam.motionSource || cam.name) === odCamName) targets.add(cam.name);
  }
  return [...targets];
}

// Per-class significance weight — not a physical weight estimate, just how
// much a class should count toward "something significant is happening":
// gates the aggregate any/detected signal that drives HKSV recording (see
// homekit-bridge.js's motionSource) and whether a class gets an
// auto-created Flow. Every class still gets its own device/sensor and
// event-log entries regardless of weight — this only affects what counts
// as noteworthy, not what gets detected. Default weight is 1 (counts);
// set a class to 0 in objectDetection.classWeights to detect but ignore it
// for those two purposes (e.g. "kite" or "frisbee" triggering a recording
// every time the wind picks up).
function weightOf(cfg, cls) {
  const w = cfg.classWeights?.[cls];
  return typeof w === 'number' ? w : 1;
}

// objectDetection.cameras[].pollInterval — per-camera override of the global
// pollInterval. Kept per camera on purpose: polling an onlyWhenAwake camera
// faster than mediamtx's sourceOnDemandCloseAfter (10 s) would keep it awake.
function pollMs(cfg, cam) {
  return Math.max(Number(cam?.pollInterval) || cfg.pollInterval || 15, 5) * 1000;
}

// objectDetection.cameras[].classes — allow-list of COCO classes; anything
// else is dropped entirely (no sensor, log entry, flow or recording).
// Missing/empty = all 80 classes.
function classAllowed(cam, cls) {
  return !Array.isArray(cam.classes) || !cam.classes.length || cam.classes.includes(cls);
}

function slugify(name) {
  return (name || 'camera').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'camera';
}

function rawToTensor({ width, height, data }) {
  // jpeg-js always decodes to RGBA; tf wants RGB (3 channels).
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
    rgb[j] = data[i]; rgb[j + 1] = data[i + 1]; rgb[j + 2] = data[i + 2];
  }
  return loadTf().tensor3d(rgb, [height, width, 3]);
}

// Crops just a prediction's bbox out of the decoded frame for MobileNet
// verification — building a fresh small tensor straight from the raw
// pixel buffer rather than slicing the (already-disposed-by-then)
// full-frame detection tensor.
function cropToTensor(raw, bbox) {
  const [bx, by, bw, bh] = bbox;
  const x0 = Math.max(0, Math.floor(bx));
  const y0 = Math.max(0, Math.floor(by));
  const x1 = Math.min(raw.width, Math.ceil(bx + bw));
  const y1 = Math.min(raw.height, Math.ceil(by + bh));
  const w = Math.max(1, x1 - x0);
  const h = Math.max(1, y1 - y0);
  const rgb = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = ((y0 + y) * raw.width + (x0 + x)) * 4;
      const dstIdx = (y * w + x) * 3;
      rgb[dstIdx] = raw.data[srcIdx]; rgb[dstIdx + 1] = raw.data[srcIdx + 1]; rgb[dstIdx + 2] = raw.data[srcIdx + 2];
    }
  }
  return loadTf().tensor3d(rgb, [h, w, 3]);
}

// Draws a plain rectangle outline (no library — jpeg-js only decodes/
// encodes, there's no drawing API) around each prediction's bbox, straight
// into the RGBA pixel buffer. bbox is [x, y, width, height] in pixels —
// see @tensorflow-models/coco-ssd's buildDetectedObjects.
function setPixel(data, imgWidth, x, y, rgba) {
  if (x < 0 || y < 0 || x >= imgWidth) return;
  const i = (y * imgWidth + x) * 4;
  if (i < 0 || i + 3 >= data.length) return;
  data[i] = rgba[0]; data[i + 1] = rgba[1]; data[i + 2] = rgba[2]; data[i + 3] = rgba[3];
}

function drawBoundingBoxes({ width, height, data }, predictions) {
  const THICKNESS = 3;
  const COLOR = [255, 40, 40, 255]; // opaque red
  for (const p of predictions) {
    const [bx, by, bw, bh] = p.bbox;
    const x0 = Math.max(0, Math.round(bx));
    const y0 = Math.max(0, Math.round(by));
    const x1 = Math.min(width - 1, Math.round(bx + bw));
    const y1 = Math.min(height - 1, Math.round(by + bh));
    for (let t = 0; t < THICKNESS; t++) {
      for (let x = x0; x <= x1; x++) {
        setPixel(data, width, x, y0 + t, COLOR);
        setPixel(data, width, x, y1 - t, COLOR);
      }
      for (let y = y0; y <= y1; y++) {
        setPixel(data, width, x0 + t, y, COLOR);
        setPixel(data, width, x1 - t, y, COLOR);
      }
    }
  }
}

class ObjectDetectionClient {
  constructor(config, store, sensorRegistry, automation) {
    this._config     = config;
    this._store       = store;
    this._registry     = sensorRegistry;
    this._automation   = automation;
    this._models        = new Map();  // base id -> loaded coco-ssd model, keyed by MODEL_BASE_IDS
    this._modelLoading   = new Map();  // base id -> in-flight load promise, dedupes concurrent loads
    this._defaultBase     = null;      // objectDetection.model — fallback for cameras with no override
    this._petModel      = null;   // MobileNet — breed verification for pet classes only
    this._timer        = null;
    this._registered    = new Set();   // "<camSlug>/<class>" already registered as a device
    this._lastSeen      = new Map();   // "<camSlug>/<class>" → timestamp, for auto-clearing `detected`
    this._flowsMade      = new Set();   // "<camSlug>/<class>" already got an auto-generated flow
    this._streak         = new Map();   // "<camSlug>/<class>" → consecutive-poll count, for lingerClasses
    this._lingering       = new Set();   // "<camSlug>/<class>" currently flagged as lingering
    this._indexesEnsured  = false;
    this._anyActive       = new Set();   // camSlugs with >=1 class currently detected — HKSV motion trigger
    this._modelStatus     = { base: null, loading: false, loaded: false, error: null };
  }

  async start() {
    const cfg = this._config.objectDetection;
    const cams = (cfg?.cameras || []).filter((c) => c?.url);
    if (!cams.length) return;

    this._defaultBase = MODEL_BASE_IDS.includes(cfg.model) ? cfg.model : MODEL_BASE_IDS[0];

    // Cameras can override the default model (see objectDetection.cameras[].model
    // in Settings) — preload every base actually in use now so the first poll
    // never blocks mid-detection on a cold download. The default is only
    // loaded if some camera falls back to it: each coco-ssd base costs
    // ~175-195 MB RSS on the pure-JS CPU backend, so loading a default that
    // every camera overrides is a large chunk of the server's memory for nothing.
    const inUse = new Set(cams.map((c) => (MODEL_BASE_IDS.includes(c.model) ? c.model : this._defaultBase)));
    if (!inUse.has(this._defaultBase)) {
      this._modelStatus = { base: this._defaultBase, loading: false, loaded: false, error: null, unused: true };
    }
    // The models (each ~175–195 MB RSS) load with the first frame a camera
    // actually delivers, not at startup — a camera that's offline, or a stream
    // that isn't running on this machine, then costs nothing but a cheap retry.
    this._inUse = inUse
    this._camFail = new Map() // camera url → { fails, skipUntil }
    console.log(`[ObjectDetection] Watching ${cams.length} camera(s) — models load with the first frame`);

    const ms = Math.min(...cams.map((c) => pollMs(cfg, c)));
    this._timer = setInterval(() => this._pollAll(cams), ms);
    this._pollAll(cams);
  }

  stop() {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
  }

  // Loads the models in use (and MobileNet for pets) once. false = they can't
  // load here, so detection is switched off instead of grabbing frames forever.
  _ensureModels() {
    if (this._modelsReady) return this._modelsReady;
    const cfg = this._config.objectDetection || {};
    this._modelsReady = (async () => {
      await Promise.all([...(this._inUse || [this._defaultBase])].map((base) => this._loadModel(base).catch((err) =>
        console.error(`[ObjectDetection] Model "${base}" failed to load: ${err.message}`))));
      if (!this._models.size) return false;
      if (cfg.petVerification !== false) {
        console.log('[ObjectDetection] Loading MobileNet (pet breed verification)…');
        try { this._petModel = await mobilenet.load({ version: 2, alpha: 1.0 }); }
        catch (err) { console.error(`[ObjectDetection] MobileNet failed to load, pet verification disabled: ${err.message}`); }
      }
      return true;
    })();
    return this._modelsReady;
  }

  // Fetches (and caches) a coco-ssd base model, keyed by base id so distinct
  // per-camera overrides (see objectDetection.cameras[].model) can live
  // alongside the default without evicting each other. this._modelStatus
  // only ever tracks the *default* model — that's the one Settings' single
  // status indicator (ModelCard) shows — so callers pass isDefault for the
  // one load that should update it. Concurrent loads of the same base are
  // deduped via _modelLoading so start()'s default load and an overlapping
  // preload/setModel call never race each other.
  async _loadModel(base, { isDefault = (base === this._defaultBase) } = {}) {
    const b = MODEL_BASE_IDS.includes(base) ? base : MODEL_BASE_IDS[0];
    if (this._modelLoading.has(b)) return this._modelLoading.get(b);
    if (isDefault) this._modelStatus = { base: b, loading: true, loaded: false, error: null };
    loadTf();
    console.log(`[ObjectDetection] Loading COCO-SSD model (${b}, ${TF_BACKEND} backend)…`);
    const promise = (async () => {
      try {
        if (!(await tf.setBackend(TF_BACKEND))) await tf.setBackend('cpu');
        const model = b.startsWith('efficientdet_')
          ? await require('./efficientdet').load(b)
          : await cocoSsd.load({ base: b });
        this._models.set(b, model);
        if (isDefault) this._modelStatus = { base: b, loading: false, loaded: true, error: null };
        console.log(`[ObjectDetection] Model ready (${b})`);
        return model;
      } catch (err) {
        if (isDefault) this._modelStatus = { base: b, loading: false, loaded: this._models.has(b), error: err.message };
        console.error(`[ObjectDetection] Model load failed (${b}): ${err.message}`);
        throw err;
      } finally {
        this._modelLoading.delete(b);
      }
    })();
    this._modelLoading.set(b, promise);
    return promise;
  }

  // Resolves which loaded model a given camera's detect() call should use —
  // its own override if it names one, else the default. Assumes start()
  // already preloaded every base in use; a poll should never need to await
  // a cold download.
  _modelFor(base) {
    const b = MODEL_BASE_IDS.includes(base) ? base : this._defaultBase;
    // Last resort when that base failed to load: any model that did — the
    // default may never have been loaded (see start()).
    return this._models.get(b) || this._models.get(this._defaultBase) || this._models.values().next().value;
  }

  // Settings-page "download / switch model" action — callable independently
  // of start()/polling so a model can be fetched and validated before it's
  // saved as the configured default.
  async setModel(base) {
    if (!MODEL_BASE_IDS.includes(base)) {
      throw new Error(`Unknown model '${base}'. Options: ${MODEL_BASE_IDS.join(', ')}`);
    }
    this._defaultBase = base;
    await this._loadModel(base, { isDefault: true });
    return this.getModelStatus();
  }

  getModelStatus() {
    return { ...this._modelStatus, options: MODEL_BASES };
  }

  async _pollAll(cams) {
    const cfg = this._config.objectDetection || {};
    const ffmpegPath   = this._config.ffmpegRtsp?.ffmpegPath || 'ffmpeg';
    const minConfidence = cfg.minConfidence ?? 0.5;
    // two of the camera's own polls without a sighting clear `detected`
    const clearAfter = new Map(cams.map((c) => [slugify(c.name || 'Camera'), pollMs(cfg, c) * 2]));

    // The timer ticks at the fastest camera's interval; each camera is only
    // polled when its own interval has passed and its last poll has finished.
    this._nextPoll ||= new Map();
    this._polling  ||= new Set();
    const tick = Date.now();
    const due = cams.filter((c) => !this._polling.has(c.url) && tick >= (this._nextPoll.get(c.url) || 0));
    for (const c of due) {
      this._nextPoll.set(c.url, tick + pollMs(cfg, c) - 500); // 500 ms slack for timer jitter
      this._polling.add(c.url);
    }

    let anyOk = false;
    await Promise.all(due.map(async (cam) => {
      const camName = cam.name || 'Camera';
      const camSlug = slugify(camName);
      // a camera that keeps failing is retried less and less often (15 s → 10 min)
      const fail = this._camFail?.get(cam.url) || { fails: 0, skipUntil: 0 };
      if (Date.now() < fail.skipUntil) return;
      try {
        let buffer;
        try { buffer = await grabFrame(cam.url, ffmpegPath); }
        catch (err) {
          fail.fails++;
          if (fail.fails >= 3) fail.skipUntil = Date.now() + Math.min(10 * 60_000, 15_000 * 2 ** (fail.fails - 2));
          this._camFail?.set(cam.url, fail);
          if (fail.fails === 1 || fail.fails === 3) console.error(`[ObjectDetection] "${camName}" unreachable: ${err.message}${fail.fails >= 3 ? ' — retrying less often' : ''}`);
          return;
        }
        if (fail.fails) { console.log(`[ObjectDetection] "${camName}" is back`); this._camFail?.delete(cam.url); }
        if (!(await this._ensureModels())) {
          if (this._timer) { clearInterval(this._timer); this._timer = null; }
          console.error('[ObjectDetection] No detection model could be loaded — object detection is off until LSH restarts');
          return;
        }
        const raw    = jpeg.decode(buffer, { useTArray: true });
        const tensor = rawToTensor(raw);
        const model  = this._modelFor(cam.model);
        let predictions;
        try { predictions = await model.detect(tensor); }
        finally { tensor.dispose(); }
        anyOk = true;

        const rawKept = predictions.filter((p) => p.score >= minConfidence && classAllowed(cam, p.class));
        if (this._petModel) {
          for (const p of rawKept) {
            if (PET_CLASSES.has(p.class)) p.petVerification = await this._verifyPet(raw, p);
          }
        }
        // requirePetVerification (off by default) drops pet-class
        // detections MobileNet's crop classification didn't back up —
        // opt-in, since it's a second model's opinion, not ground truth,
        // and could suppress a real detection MobileNet just got wrong.
        const kept = cfg.requirePetVerification === true
          ? rawKept.filter((p) => !PET_CLASSES.has(p.class) || p.petVerification?.verified)
          : rawKept;

        const seenThisPoll = new Set();
        for (const p of kept) {
          seenThisPoll.add(p.class);
          this._onDetected(camName, camSlug, p.class, p.score, p.petVerification);
        }
        this._updateLingerTracking({ ...cfg, lingerThreshold: cam.lingerThreshold || cfg.lingerThreshold }, camName, camSlug, seenThisPoll);

        // Published every poll — including an empty array — so the
        // dashboard overlay clears itself the moment nothing's left in
        // frame instead of showing a stale box until the next detection.
        const boxItems = kept.map((p) => ({ class: p.class, score: p.score, bbox: p.bbox, petVerification: p.petVerification }));
        for (const name of cameraLogTargets(this._config, camName)) {
          detectionBoxes.set(name, boxItems, raw.width, raw.height);
        }

        if (kept.length && cfg.saveDetections !== false) {
          this._saveDetectionRecords(camName, raw, kept).catch((err) =>
            console.error(`[ObjectDetection] Mongo save failed for "${camName}": ${err.message}`));
        }
      } catch (err) {
        console.error(`[ObjectDetection] "${camName}" failed: ${err.message}`);
      }
    }).map((p, i) => p.finally(() => this._polling.delete(due[i].url))));

    // Auto-clear `detected` for categories not seen in the last couple of polls.
    const now = Date.now();
    const touchedSlugs = new Set();
    for (const [regKey, ts] of this._lastSeen) {
      if (now - ts > (clearAfter.get(regKey.slice(0, regKey.lastIndexOf('/'))) ?? pollMs(cfg) * 2)) {
        const deviceKey = `objectdetect/${regKey}`;
        this._store.update(`${deviceKey}/detected`, 0);
        this._lastSeen.delete(regKey);
        touchedSlugs.add(regKey.slice(0, regKey.lastIndexOf('/')));
      }
    }
    // A camSlug's "any" motion flag (HKSV trigger) only clears once none of
    // its *significant* (weight > 0) classes are still active — re-check
    // against what's left in _lastSeen rather than assuming the whole
    // camera went quiet. A lingering weight-0 class (e.g. "kite" set to 0)
    // must not keep this signal stuck on by itself.
    for (const camSlug of touchedSlugs) {
      const stillSignificant = [...this._lastSeen.keys()].some((k) =>
        k.startsWith(`${camSlug}/`) && weightOf(cfg, k.slice(k.lastIndexOf('/') + 1)) > 0);
      if (!stillSignificant && this._anyActive.has(camSlug)) {
        this._anyActive.delete(camSlug);
        this._store.update(`objectdetect/${camSlug}/any/detected`, 0);
      }
    }

    if (due.length) platformStatus.set('objectDetection', anyOk);
  }

  // Crops the prediction's bbox and runs it through MobileNet for a breed
  // guess; `verified` is true if any of MobileNet's top-3 guesses land in
  // the expected animal's breed-keyword bucket (see BREED_KEYWORDS). This
  // is a second model's opinion, not ground truth — MobileNet can miss on
  // a bad crop/angle same as COCO-SSD can, so a false `verified: false`
  // is expected sometimes, not necessarily proof the original call was wrong.
  async _verifyPet(raw, prediction) {
    const cropped = cropToTensor(raw, prediction.bbox);
    try {
      const results = await this._petModel.classify(cropped, 3);
      const match = matchesBreed(prediction.class, results);
      return {
        verified: !!match,
        breed: (match || results[0])?.className,
        breedProb: (match || results[0])?.probability,
      };
    } catch (err) {
      console.error(`[ObjectDetection] Pet verification failed: ${err.message}`);
      return null;
    } finally {
      cropped.dispose();
    }
  }

  _onDetected(camName, camSlug, cls, score, petVerification) {
    const regKey    = `${camSlug}/${cls}`;
    const deviceKey = `objectdetect/${regKey}`;
    const weight    = weightOf(this._config.objectDetection || {}, cls);

    if (!this._registered.has(regKey)) {
      this._registered.add(regKey);
      this._registry.registerDevice({
        key: deviceKey, type: 'objectdetect', instance: regKey,
        label: `${camName} — ${cls[0].toUpperCase()}${cls.slice(1)}`,
        icon: '🎯', color: 'blue',
        sensors: [{ path: 'detected', name: 'Detected', format: 'on-off', homekit: 'motion' }],
        homekit: ['motion'],
      });
      if (weight > 0) this._maybeCreateFlow(camName, deviceKey, regKey, cls);
    }

    this._store.update(`${deviceKey}/detected`, 1);
    this._lastSeen.set(regKey, Date.now());
    const breedNote = petVerification
      ? petVerification.verified
        ? ` — ${petVerification.breed} (${Math.round(petVerification.breedProb * 100)}%)`
        : ' — unverified breed match'
      : '';
    for (const name of cameraLogTargets(this._config, camName)) {
      cameraLog.push(name, 'object', `${cls} (${Math.round(score * 100)}%)${breedNote}`);
    }

    if (weight > 0 && !this._anyActive.has(camSlug)) {
      this._anyActive.add(camSlug);
      this._store.update(`objectdetect/${camSlug}/any/detected`, 1);
    }
  }

  // Persists one document per kept prediction to MongoDB, each carrying a
  // copy of the frame with every kept box outlined in red (drawn once for
  // the whole frame, so every doc from this poll shares the same annotated
  // image). No-ops silently if Mongo isn't configured/connected — matches
  // mongo.js's "gzip fallback, never crash" philosophy; this is a bonus
  // record, not the source of truth (the store/HomeKit sensors are).
  async _saveDetectionRecords(camName, raw, predictions) {
    const db = getDb();
    if (!db) return;

    let Binary;
    try {
      ({ Binary } = require('mongodb'));
    } catch {
      return;
    }

    await this._ensureDetectionIndexes(db);

    const annotated = { width: raw.width, height: raw.height, data: Uint8Array.from(raw.data) };
    drawBoundingBoxes(annotated, predictions);
    const jpegBuffer = jpeg.encode(annotated, 80).data;
    const image = new Binary(jpegBuffer);
    const ts = new Date();

    const docs = predictions.map((p) => ({
      camera: camName,
      class: p.class,
      score: p.score,
      bbox: { x: p.bbox[0], y: p.bbox[1], width: p.bbox[2], height: p.bbox[3] },
      ts,
      image,
      ...(p.petVerification ? { petVerification: p.petVerification } : {}),
    }));

    await db.collection('objectDetections').insertMany(docs);
  }

  async _ensureDetectionIndexes(db) {
    if (this._indexesEnsured) return;
    this._indexesEnsured = true;
    try {
      await db.collection('objectDetections').createIndex(
        { ts: 1 }, { expireAfterSeconds: DETECTION_TTL_SECONDS });
    } catch (err) {
      console.error(`[ObjectDetection] Failed to ensure Mongo TTL index: ${err.message}`);
    }
  }

  // Streak-based heuristic for classes configured in objectDetection.
  // lingerClasses (default just "cat"): real "cat poo" detection isn't
  // feasible with a general-purpose 80-class model (no such category
  // exists, and training a custom detector is a whole separate project),
  // so this approximates it — a cat present for several consecutive polls
  // (default 3, ~30-45s at the default 15s poll interval) gets flagged as
  // a possible litter event, as its own device/flow separate from the
  // plain "cat detected" one. Clears the moment the cat leaves frame.
  _updateLingerTracking(cfg, camName, camSlug, seenThisPoll) {
    const lingerClasses = cfg.lingerClasses || ['cat'];
    const threshold     = Math.max(cfg.lingerThreshold || 3, 2);

    for (const cls of lingerClasses) {
      const regKey = `${camSlug}/${cls}`;
      if (seenThisPoll.has(cls)) {
        const streak = (this._streak.get(regKey) || 0) + 1;
        this._streak.set(regKey, streak);
        if (streak >= threshold && !this._lingering.has(regKey)) {
          this._lingering.add(regKey);
          this._onLingerStart(camName, camSlug, cls);
        }
      } else if (this._streak.has(regKey)) {
        this._streak.delete(regKey);
        if (this._lingering.has(regKey)) {
          this._lingering.delete(regKey);
          this._onLingerEnd(camSlug, cls);
        }
      }
    }
  }

  _onLingerStart(camName, camSlug, cls) {
    const regKey    = `${camSlug}/${cls}-linger`;
    const deviceKey = `objectdetect/${regKey}`;
    const label     = `${cls[0].toUpperCase()}${cls.slice(1)} lingering`;

    if (!this._registered.has(regKey)) {
      this._registered.add(regKey);
      this._registry.registerDevice({
        key: deviceKey, type: 'objectdetect', instance: regKey,
        label: `${camName} — ${label} (possible litter event)`,
        icon: '⚠️', color: 'orange',
        sensors: [{ path: 'detected', name: 'Detected', format: 'on-off', homekit: 'motion' }],
        homekit: ['motion'],
      });
      this._createLingerFlow(camName, deviceKey, regKey, cls);
    }

    this._store.update(`${deviceKey}/detected`, 1);
    for (const name of cameraLogTargets(this._config, camName)) {
      cameraLog.push(name, 'object', `${cls} lingering — possible litter event`);
    }
    console.log(`[ObjectDetection] "${camName}" — ${cls} lingering (possible litter event)`);
  }

  _onLingerEnd(camSlug, cls) {
    this._store.update(`objectdetect/${camSlug}/${cls}-linger/detected`, 0);
  }

  _createLingerFlow(camName, deviceKey, regKey, cls) {
    if (this._flowsMade.has(regKey)) return;
    this._flowsMade.add(regKey);
    if (this._config.objectDetection?.autoCreateFlows === false) return;
    if (!this._automation) return;
    const triggerKey = `${deviceKey}/detected`;
    const already = (this._automation.flows || []).some((f) =>
      (f.nodes || []).some((n) => n.type === 'trigger' && n.config?.key === triggerKey));
    if (already) return;

    try {
      this._automation.saveFlow({
        name:    `Possible litter event — ${camName}`,
        enabled: true,
        nodes: [
          {
            id: 'trigger', type: 'trigger', x: 80, y: 80,
            config: { key: triggerKey, op: 'is', value: 1 },
            wires: [['notify']],
          },
          {
            id: 'notify', type: 'notify', x: 320, y: 80,
            config: { level: 'warning', message: `${cls[0].toUpperCase()}${cls.slice(1)} lingering at ${camName} — possible litter event` },
            wires: [[]],
          },
        ],
      });
      console.log(`[ObjectDetection] Auto-created linger flow for ${camName} — ${cls}`);
    } catch (err) {
      console.error(`[ObjectDetection] Failed to auto-create linger flow: ${err.message}`);
    }
  }

  // First time a camera+category pair is ever seen, drop a starter Flow into
  // the automation engine — a trigger wired to a notify node, exactly like
  // Reolink's detections are meant to "drive different automations" (see
  // reolink-client.js). Left as a stub (notify only) since what to actually
  // *do* about "person detected at Wejście" is a decision the user should
  // make in the Flows editor, not one this client should guess at.
  _maybeCreateFlow(camName, deviceKey, regKey, cls) {
    if (this._flowsMade.has(regKey)) return;
    this._flowsMade.add(regKey);
    if (this._config.objectDetection?.autoCreateFlows === false) return;
    if (!this._automation) return;
    // _flowsMade is in-memory only, so it doesn't survive a restart — check
    // the persisted flow list too, or every restart re-creates a "first
    // time seen" duplicate for every category already discovered before.
    const triggerKey = `${deviceKey}/detected`;
    const already = (this._automation.flows || []).some((f) =>
      (f.nodes || []).some((n) => n.type === 'trigger' && n.config?.key === triggerKey));
    if (already) return;

    const triggerId = 'trigger';
    const notifyId  = 'notify';
    try {
      this._automation.saveFlow({
        name:    `${cls[0].toUpperCase()}${cls.slice(1)} detected — ${camName}`,
        enabled: true,
        nodes: [
          {
            id: triggerId, type: 'trigger', x: 80, y: 80,
            config: { key: `${deviceKey}/detected`, op: 'is', value: 1 },
            wires: [[notifyId]],
          },
          {
            id: notifyId, type: 'notify', x: 320, y: 80,
            config: { level: 'info', message: `${cls[0].toUpperCase()}${cls.slice(1)} detected — ${camName}` },
            wires: [[]],
          },
        ],
      });
      console.log(`[ObjectDetection] Auto-created flow for ${camName} — ${cls}`);
    } catch (err) {
      console.error(`[ObjectDetection] Failed to auto-create flow: ${err.message}`);
    }
  }
}

module.exports = ObjectDetectionClient;
module.exports.slugify = slugify;
module.exports.pollMs = pollMs;
module.exports.classAllowed = classAllowed;
module.exports.rawToTensor = rawToTensor;
module.exports.MODEL_BASES = MODEL_BASES;
