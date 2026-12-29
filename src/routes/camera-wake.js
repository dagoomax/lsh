'use strict';

// Wake a sleeping Tuya battery camera — registered in order by createApiRoutes().
//
// config.json: cameras[i].tuyaWake = { "deviceId": "bf..." } + config.tuyaIpc.dir
//
// Runs `tuya-ipc-terminal cameras wake <id>`, which publishes the Smart Life
// wake-up (CRC32 of the camera's localKey on MQTT m/w/<id>). The camera then
// answers stream requests for ~3 minutes after its last viewer. The bridge does
// NOT wake on every request on purpose: HomeKit/dashboard snapshot polling
// would keep the camera awake and drain the battery. The dashboard calls this
// when Solar's live view opens and from its Wake button.
const path = require('path');
const { execFile } = require('child_process');
const { readConfigFile } = require('./helpers');

const inflight = new Map();   // deviceId -> { promise, at }
const COALESCE_MS = 5000;

function wake(dir, deviceId) {
  const prev = inflight.get(deviceId);
  if (prev && Date.now() - prev.at < COALESCE_MS) return prev.promise;
  const promise = new Promise((resolve, reject) => {
    execFile(path.join(dir, 'tuya-ipc-terminal'), ['cameras', 'wake', deviceId],
      { cwd: dir, timeout: 30_000 }, (err, stdout, stderr) => {
        if (err) {
          const line = String(stderr || stdout || err.message).trim().split('\n').pop();
          return reject(new Error(line || 'wake failed'));
        }
        resolve();
      });
  });
  inflight.set(deviceId, { promise, at: Date.now() });
  promise.catch(() => inflight.delete(deviceId));
  return promise;
}

module.exports = function register(router) {
  // ── Camera wake (Tuya battery cameras) ────────────────────
  router.post('/camera/wake/:idx', async (req, res) => {
    const cfg = readConfigFile();
    const cam = (cfg.cameras || [])[Number(req.params.idx)];
    if (!cam?.tuyaWake?.deviceId) return res.status(404).json({ success: false, error: 'Camera has no tuyaWake config' });
    if (!cfg.tuyaIpc?.dir) return res.status(500).json({ success: false, error: 'tuyaIpc.dir not configured' });
    try {
      await wake(cfg.tuyaIpc.dir, cam.tuyaWake.deviceId);
      console.log(`[Camera] Wake-up sent (${cam.name})`);
      res.json({ success: true });
    } catch (err) {
      console.error(`[Camera] Wake failed (${cam.name}): ${err.message}`);
      res.status(502).json({ success: false, error: err.message });
    }
  });
};

module.exports.wake = wake;
