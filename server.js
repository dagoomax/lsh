const http         = require('http');
const https        = require('https');
const express      = require('express');
const path         = require('path');
const fs           = require('fs');
const cookieParser = require('cookie-parser');
require('./src/logger').install(); // must be first — patches console before any other module logs

// A single integration's async error (e.g. a listen() failure racing a port
// still in TIME_WAIT) must not take down the whole multi-integration hub —
// mirrors tryRequire's "log and keep going" philosophy for load-time errors,
// extended to runtime ones.
process.on('uncaughtException', (err) => {
  console.error(`[Server] Uncaught exception: ${err?.stack || err}`);
});
process.on('unhandledRejection', (reason) => {
  console.error(`[Server] Unhandled rejection: ${reason?.stack || reason}`);
});

const loadConfig      = require('./config');
const auth            = require('./src/auth');
const acme            = require('./src/acme');
const DataStore       = require('./src/data-store');
const ConnectionManager = require('./src/connection-manager');
const RelayController   = require('./src/relay-controller');
const SensorRegistry    = require('./src/sensor-registry');
const createApiRoutes   = require('./src/api-routes');
const setupWebSocket    = require('./src/websocket');
const INTEGRATIONS      = require('./src/integrations');
const McpBots           = require('./src/mcp-bots');
const ModuleHost        = require('./src/module-host');
const TenantPortal      = require('./src/tenant-portal');
const mountMcpOAuth     = require('./src/routes/mcp-oauth');

function tryRequire(mod, hint) {
  try { return require(mod); }
  catch (err) {
    // the first line of the error says which package or file is actually missing
    const why = String(err?.message || err).split('\n')[0];
    console.warn(`[Server] Optional module unavailable: ${mod} (${why})${hint ? ' — ' + hint : ''}`);
    return null;
  }
}

async function main() {
  const config          = loadConfig();
  // Fetch any configured integration whose files/npm deps aren't on disk yet
  // (a fresh install ships core only — see src/module-manager.js). Must run
  // before the tryRequire calls below so they find what it just installed.
  await require('./src/module-manager').ensureConfigured(config);
  const store           = new DataStore();
  // restore saved sensor data + history, save every 5 min and on shutdown;
  // persists to MongoDB when config.mongo.uri is set, else gzipped JSON in persist/
  await store.startPersistence(config.mongo);
  const connectionMgr   = new ConnectionManager(config, store);
  const relayController = new RelayController(config, store);
  const sensorRegistry  = new SensorRegistry(store, config.language); // server-side label translation

  // Built-in MQTT broker — up before any MQTT client below connects to it
  let mqttBroker = null;
  if (config.mqttBroker?.enabled) {
    const MqttBroker = tryRequire('./src/mqtt-broker', 'npm install aedes@0.51');
    if (MqttBroker) { mqttBroker = new MqttBroker(config); await mqttBroker.start(); }
  }

  // Motion-detector events → agenda feed (src/motion-log.js). Generic across
  // platforms — indexes each device's motion-ish sensors once (on discovery,
  // not on every store change) so this doesn't care which integration
  // reported it, and doesn't add per-event scan cost.
  {
    const motionLog = require('./src/motion-log');
    const MOTION_RE = /motion|presence|occupancy/i;
    const motionKeys = new Map(); // full store key -> device label
    const indexMotionSensors = (device) => {
      for (const s of device.sensors || []) {
        if (MOTION_RE.test(s.sensorType || s.path || '')) {
          motionKeys.set(`${device.key}/${s.path}`, device.label || device.key);
        }
      }
    };
    sensorRegistry.getDevices().forEach(indexMotionSensors);
    sensorRegistry.on('device-discovered', indexMotionSensors);
    const motionLastValue = new Map();
    store.on('change', ({ key, value }) => {
      const label = motionKeys.get(key);
      if (!label) return;
      const truthy = value === 1 || value === true || value === 'on';
      const wasTruthy = motionLastValue.get(key);
      motionLastValue.set(key, truthy);
      if (truthy && !wasTruthy) motionLog.push(label);
    });
  }

  // Start optional integrations before wiring API routes so unifiProtect is available
  let satelClient = null;
  if (config.satel?.host) {
    const SatelClient = tryRequire('./src/satel-client');
    if (SatelClient) {
      satelClient = new SatelClient(config, store, sensorRegistry);
      satelClient.start().catch((err) => console.error(`[Satel] Start failed: ${err.message}`));
    }
  }

  let unifiProtect = null;
  if (config.unifi?.host) {
    const UnifiProtectClient = tryRequire('./src/unifi-protect-client');
    if (UnifiProtectClient) {
      unifiProtect = new UnifiProtectClient(config, store, sensorRegistry);
      unifiProtect.start().catch((err) => console.error(`[UniFi Protect] Start failed: ${err.message}`));
    }
  }

  // Always construct — the client reads cameras from config.json on demand, so
  // cameras added via Settings apply live without a restart. AI object
  // detection (start()) is a no-op until there's at least one camera.
  let reolink = null;
  const ReolinkClient = tryRequire('./src/reolink-client');
  if (ReolinkClient) {
    reolink = new ReolinkClient(store, sensorRegistry);
    const n = reolink.getCameras().length;
    if (n) console.log(`[Reolink] ${n} camera(s) configured`);
    reolink.start().catch((err) => console.error(`[Reolink] AI detection start failed: ${err.message}`));
  }

  // Always construct — same live-config pattern as Reolink
  let kenik = null;
  const KenikClient = tryRequire('./src/kenik-client');
  if (KenikClient) {
    kenik = new KenikClient();
    const n = kenik.getCameras().length;
    if (n) console.log(`[KENIK] ${n} camera(s) configured`);
  }

  // MOBOTIX cameras / IP video door stations — same live-config pattern
  let mobotix = null;
  const MobotixClient = tryRequire('./src/mobotix-client');
  if (MobotixClient) {
    mobotix = new MobotixClient(store, sensorRegistry);
    const n = mobotix.getCameras().length;
    if (n) console.log(`[MOBOTIX] ${n} camera(s) configured`);
    mobotix.start().catch((err) => console.error(`[MOBOTIX] Start failed: ${err.message}`));
  }

  // Axis cameras (VAPIX) — same live-config pattern
  let axis = null;
  const AxisClient = tryRequire('./src/axis-client');
  if (AxisClient) {
    axis = new AxisClient(store, sensorRegistry);
    const n = axis.getCameras().length;
    if (n) console.log(`[Axis] ${n} camera(s) configured`);
    axis.start().catch((err) => console.error(`[Axis] Start failed: ${err.message}`));
  }

  // Yale doorbell cameras (cloud account, unlike the local cameras above).
  // Password brands (august/yale_home) need username+password; the token brand
  // (yale_global) needs an accessToken instead — accept either.
  let yale = null;
  if ((config.yale?.username && config.yale?.password) || config.yale?.accessToken) {
    const YaleClient = tryRequire('./src/yale-client');
    if (YaleClient) {
      yale = new YaleClient(config, store, sensorRegistry);
      yale.start().catch((err) => console.error(`[Yale] Start failed: ${err.message}`));
    }
  }

  // Hardware simulator manager — spawns scripts/*-simulator.js per
  // config.simulators; toggled live via /api/simulators
  let simulators = null;
  const SimulatorManager = tryRequire('./src/simulator-manager');
  if (SimulatorManager) {
    simulators = new SimulatorManager(config);
    simulators.start();
  }

  let mqttExplorer = null;
  if (require('./src/mqtt-target').sharedBroker(config)) {
    const MqttExplorer = tryRequire('./src/mqtt-explorer');
    if (MqttExplorer) mqttExplorer = new MqttExplorer(config);
  }

  // SIP doorbell intercom — pulses the configured door relay on "open door"
  let sipServer = null;
  if (config.sip?.enabled) {
    const SipServer = tryRequire('./src/sip-server', 'run: npm install sip');
    if (SipServer) {
      sipServer = new SipServer(config, {
        store,
        sensorRegistry,
        onOpenDoor: async () => {
          const idx = config.sip.doorRelay;
          if (idx == null) throw new Error('No door relay configured');
          await relayController.setState(idx, true);
          const pulse = config.sip.doorPulseMs || 3000;
          if (pulse > 0) {
            setTimeout(() => relayController.setState(idx, false).catch(() => {}), pulse);
          }
        },
      });
    }
  }

  // Room-to-room paging (intercom) — see src/paging.js. Every endpoint is a
  // browser (Wall Dashboard tablet or the regular dashboard), so unlike the
  // SIP doorbell above this needs no ffmpeg/RTP bridging, just Socket.IO.
  let pagingManager = null;
  if (config.paging?.enabled) {
    const PagingManager = tryRequire('./src/paging');
    if (PagingManager) pagingManager = new PagingManager(config);
  }

  // AirPlay speakers — see src/airplay-client.js. Plays prerecorded audio
  // (paging voice messages, an uploaded clip) out to a configured speaker
  // over RAOP/AirPlay; needs ffmpeg on PATH (already required for camera
  // RTSP elsewhere in this app).
  let airplayClient = null;
  if (config.airplay?.enabled) {
    const AirplayClient = tryRequire('./src/airplay-client');
    if (AirplayClient) airplayClient = new AirplayClient(config);
  }

  // ── Determine HTTPS mode ─────────────────────────────────────────────────
  const leEnabled     = !!(config.server?.letsEncrypt?.enabled);
  const httpsEnabled  = !!(config.server?.https?.enabled);
  const isSecure      = leEnabled || httpsEnabled;

  // ── Express app ──────────────────────────────────────────────────────────
  const app = express();
  app.use(cookieParser());

  // ── Security headers ───────────────────────────────────────────────────────
  // Sent on every response (dashboard, static assets, redirects, API). Kept
  // deliberately conservative so the React PWA, Socket.IO, camera snapshots,
  // embedded LAN device UIs and Swagger all keep working:
  //   - nosniff / frame SAMEORIGIN / referrer-policy are always safe to send
  //     (SAMEORIGIN + CSP frame-ancestors 'self' block external clickjacking
  //     while still allowing the dashboard to frame its own pages).
  //   - HSTS only on a genuinely secure, non-localhost request, so it never
  //     forces https on the localhost:3001 dev / macOS-app origin (HTTP there).
  //   - CSP is permissive (inline+eval, broad img/connect/frame for LAN
  //     devices + WebSockets) but still adds object-src 'none' and base-uri
  //     'self'. Tighten with config.security.csp = '<policy>', or disable it
  //     with config.security.csp = false; disable HSTS with security.hsts=false.
  const secCfg = (config.security && typeof config.security === 'object') ? config.security : {};
  const DEFAULT_CSP = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: http: https:",
    "media-src 'self' data: blob: http: https:",
    "font-src 'self' data:",
    "connect-src 'self' ws: wss: http: https:",
    "frame-src 'self' http: https:",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
  ].join('; ');
  const cspValue = secCfg.csp === false ? null : (typeof secCfg.csp === 'string' ? secCfg.csp : DEFAULT_CSP);
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    if (cspValue) res.setHeader('Content-Security-Policy', cspValue);
    const host = String(req.headers.host || '').split(':')[0].replace(/^\[|\]$/g, '');
    const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1';
    if (secure && !isLocal && secCfg.hsts !== false) {
      res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
    }
    next();
  });

  // React dashboard — public static files (API calls are Bearer-token protected)
  // index.html must never be cached: Safari treats `no-cache` loosely and can
  // keep serving a stale app shell that references deleted (rebuilt) bundle
  // hashes → the JS 404s and the page is blank. `no-store` forbids caching it
  // outright, so the shell is always fresh; the hashed assets stay cacheable.
  const NO_STORE = 'no-store, no-cache, must-revalidate';
  const reactDist = path.join(__dirname, 'react-dashboard', 'dist');
  app.use('/react', express.static(reactDist, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html') || filePath.endsWith('manifest.json')) {
        res.setHeader('Cache-Control', NO_STORE);
      }
    },
  }));
  app.get('/react/*', (req, res) =>
    res.sendFile(path.join(reactDist, 'index.html'), { headers: { 'Cache-Control': NO_STORE } }));

  // Aurora (the React dashboard) is now the primary dashboard — the classic
  // home page is replaced. Send the root (and the old index) to /react/.
  app.get(['/', '/index.html'], (req, res) => res.redirect('/react/'));
  // The classic pages are gone (React is the only frontend) — keep old
  // bookmarks and home-screen shortcuts working.
  const LEGACY_PAGES = {
    '/settings.html': '/react/settings', '/logs.html': '/react/logs', '/mqtt.html': '/react/mqtt',
    '/flows.html': '/react/flows', '/login.html': '/react/', '/setup.html': '/react/',
  };
  app.get(Object.keys(LEGACY_PAGES), (req, res) => res.redirect(301, LEGACY_PAGES[req.path]));

  // Guest portal for rental stays (Airbnb / Booking / VRBO) — public links
  // carrying their own per-stay token, so mounted before the auth middleware
  const tenantPortal = new TenantPortal(store, sensorRegistry);
  app.use('/guest', tenantPortal.router());
  tenantPortal.start();

  // Public, no-login room-service ordering page a per-room QR code opens;
  // mounted before the auth middleware (its /api/order/* calls are public too).
  app.use('/order', require('./src/room-service').orderPageRouter());
  // Same for the guest laundry page; its calls live under /api/order/laundry/*.
  app.use('/laundry', require('./src/laundry').pageRouter());

  app.use(auth.middleware(isSecure));
  // Furniture-picture uploads for the home plan arrive as base64 JSON and
  // need a bigger body cap; every other endpoint keeps the ~100 kb default.
  // Imported floor-plan models (GLB/OBJ) need a bigger cap still — base64
  // inflates the ~50 MB file-size limit enforced in api-routes.js by ~33%.
  const jsonBody = express.json();
  const jsonUploadBody = express.json({ limit: '6mb' });
  const jsonModelBody = express.json({ limit: '70mb' });
  app.use((req, res, next) =>
    (req.path === '/api/plan-decor/upload' ? jsonUploadBody
      : req.path === '/api/plan-model/upload' ? jsonModelBody
      : jsonBody)(req, res, next));
  // Swagger UI for the REST API (spec generated by scripts/gen-openapi.js).
  // Auth-gated like the rest of the UI. The spec is injected inline so the page
  // needs no separate (unauthenticated) fetch of /openapi.json — the reason a
  // token-authed page would otherwise hang on "loading".
  app.get('/api-docs', (req, res) => {
    const fs = require('fs');
    try {
      const html = fs.readFileSync(path.join(__dirname, 'public', 'api-docs.html'), 'utf8');
      const spec = fs.readFileSync(path.join(__dirname, 'public', 'openapi.json'), 'utf8');
      // Escape "<" so an embedded "</script>" can't break out of the tag.
      const safe = spec.replace(/</g, '\\u003c');
      res.type('html').send(html.replace('__OPENAPI_SPEC__', safe));
    } catch (err) {
      res.status(500).send('API docs unavailable — run: npm run openapi');
    }
  });
  // Motion clips browser (data and video: src/routes/motion-clips.js)
  app.get('/motion-clips', (req, res) =>
    res.sendFile(path.join(__dirname, 'src', 'motion-clips.html'), { headers: { 'Cache-Control': NO_STORE } }));
  // User-authored CSS (Settings → Interface → Custom CSS), referenced by a
  // real <link> tag in the dashboard's <head> — public/unauthenticated so
  // it applies on the sign-in screen too, and loads before first paint
  // instead of flashing unstyled then restyled. Deliberately outside /api/:
  // auth.js's middleware never exempts /api/* paths (dynamic data there must
  // stay gated even when a path looks like a static asset), so a path like
  // /api/custom.css would 401 despite the .css extension — same reason
  // /i18n/*.json is public but /api/i18n/*.json isn't. Reads config.json
  // fresh on every request (not the startup-time `config` object) so edits
  // apply immediately, no restart needed.
  app.get('/custom.css', (req, res) => {
    const fs = require('fs');
    let customCss = '';
    try {
      customCss = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8')).ui?.customCss || '';
    } catch { /* config unreadable — serve empty rather than error the page load */ }
    res.set('Content-Type', 'text/css; charset=utf-8');
    res.set('Cache-Control', 'no-cache');
    res.send(customCss);
  });
  // public/: assets shared with the React app (logo, floor-plan SVGs) and the
  // Swagger UI page's files (/api-docs above).
  app.use(express.static(path.join(__dirname, 'public'), {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) res.setHeader('Cache-Control', NO_STORE);
    },
  }));
  let ffmpegRtsp = null;
  if (config.ffmpegRtsp?.enabled) {
    const FFmpegRTSP = tryRequire('./src/ffmpeg-rtsp');
    if (FFmpegRTSP) {
      ffmpegRtsp = new FFmpegRTSP(config);
      ffmpegRtsp.start();
    }
  }

  // Start OpenWeatherMap client if configured — instantiated here (not down
  // with the other simple polling clients) so it's ready before apiClients
  // is built just below; otherwise apiClients.openweather would capture null
  // forever (object literals copy the value at construction time, not a
  // live binding).
  let openweather = null;
  if (config.openweather?.apiKey) {
    const OpenWeatherClient = tryRequire('./src/openweather-client');
    if (OpenWeatherClient) {
      openweather = new OpenWeatherClient(config, store, sensorRegistry);
      openweather.start().catch((err) => console.error(`[OpenWeather] Start failed: ${err.message}`));
    }
  }

  // Host system metrics (CPU / memory / disk of the box LSH runs on).
  // Enabled by default; set config.systemMetrics to false to disable, or to
  // an object to tune { pollInterval, name, disks }.
  if (config.systemMetrics !== false) {
    const SystemMetricsClient = tryRequire('./src/system-metrics-client');
    if (SystemMetricsClient) {
      const systemMetrics = new SystemMetricsClient(config, store, sensorRegistry);
      systemMetrics.start().catch((err) => console.error(`[SystemMetrics] Start failed: ${err.message}`));
    }
  }

  // Microcontroller index — estimate of embedded MCUs from the devices marked
  // permanent. Enabled by default; set config.microcontrollerIndex to false to
  // disable, or to an object to tune { pollInterval, name, defaultPerDevice, perType }.
  if (config.microcontrollerIndex !== false) {
    const McuIndexClient = tryRequire('./src/microcontroller-index-client');
    if (McuIndexClient) {
      const mcuIndex = new McuIndexClient(config, store, sensorRegistry);
      mcuIndex.start().catch((err) => console.error(`[McuIndex] Start failed: ${err.message}`));
    }
  }

  // Loxone Weather Service emulator — standalone HTTP listener (not a
  // device client: no sensors, nothing pushed to the store), so DNS-override
  // weather.loxone.com to this host to serve Miniservers their hourly forecast.
  if (config.loxoneWeather) {
    const LoxoneWeatherServer = tryRequire('./src/loxone-weather-server');
    if (LoxoneWeatherServer) {
      const loxoneWeather = new LoxoneWeatherServer(config);
      loxoneWeather.start().catch((err) => console.error(`[LoxoneWeather] Start failed: ${err.message}`));
    }
  }

  // Start virtual devices (switches/dimmers/sensors/text/buttons with no
  // real hardware behind them) before the automation engine below — a flow's
  // action can target a virtual device the moment automation.start() begins
  // listening for store changes, so the device must already be registered.
  if (config.virtual?.devices?.length) {
    const VirtualClient = tryRequire('./src/virtual-client');
    if (VirtualClient) {
      const virtual = new VirtualClient(config, store, sensorRegistry);
      virtual.start().catch((err) => console.error(`[Virtual] Start failed: ${err.message}`));
    }
  }

  // Heating curves (weather-compensated flow temperature). In-process and
  // after the virtual devices: a curve may write its result to any device's
  // setpoint via sensorRegistry.sendCommand(), virtual ones included.
  if (config.heatingCurves?.curves?.length) {
    const HeatingCurveClient = tryRequire('./src/heating-curve-client');
    if (HeatingCurveClient) {
      const heatingCurve = new HeatingCurveClient(config, store, sensorRegistry);
      heatingCurve.start().catch((err) => console.error(`[HeatingCurve] Start failed: ${err.message}`));
    }
  }

  // Master thermostats — one thermostat that drives several real zones at
  // once (fans a setpoint out to its members, averages their temperature).
  // In-process and after the integrations it controls, since it reaches them
  // through sensorRegistry.sendCommand().
  if (config.groupThermostats?.thermostats?.length) {
    const GroupThermostatClient = tryRequire('./src/group-thermostat-client');
    if (GroupThermostatClient) {
      const groupThermostat = new GroupThermostatClient(config, store, sensorRegistry);
      groupThermostat.start().catch((err) => console.error(`[GroupThermostat] Start failed: ${err.message}`));
    }
  }

  // Automation engine (rules / scenes / notifications) — io attached after WS setup
  let automation = null;
  const AutomationEngine = tryRequire('./src/automation-engine');
  if (AutomationEngine) automation = new AutomationEngine(store, sensorRegistry, relayController, config);

  // LAN device monitor (Settings → System → LAN scan → Devices): presence of
  // monitored devices + optional scheduled scans that tag new devices.
  if (config.lshLan?.enabled) {
    const lanMonitorMod = tryRequire('./src/lsh-lan-monitor');
    if (lanMonitorMod) lanMonitorMod.getMonitor({ config, store, sensorRegistry, automation }).start();
  }

  // Daily check of the Tuya cloud login behind tuya-ipc-terminal (Tuya cameras)
  if (config.tuyaIpc) {
    const TuyaIpcWatchdog = tryRequire('./src/tuya-ipc-watchdog');
    if (TuyaIpcWatchdog) {
      new TuyaIpcWatchdog(config, store, sensorRegistry, automation).start()
        .catch((err) => console.error(`[TuyaIPC] Start failed: ${err.message}`));
    }
  }

  // Local object detection (COCO-SSD) for RTSP-only cameras with no on-device
  // AI of their own — tryRequire so a missing/uninstalled tfjs on this box
  // just skips the feature instead of crashing.
  let objectDetection = null;
  if (config.objectDetection?.cameras?.length) {
    const ObjectDetectionClient = tryRequire('./src/object-detection', 'npm install @tensorflow/tfjs @tensorflow-models/coco-ssd jpeg-js');
    if (ObjectDetectionClient) {
      objectDetection = new ObjectDetectionClient(config, store, sensorRegistry, automation);
      objectDetection.start().catch((err) => console.error(`[ObjectDetection] Start failed: ${err.message}`));
    }
  }

  // Motion-triggered clips for cameras with `record` (src/camera-recorder.js)
  let recorder = null;
  if ((config.cameras || []).some((c) => c?.record && c.url)) {
    const CameraRecorder = tryRequire('./src/camera-recorder');
    if (CameraRecorder) {
      recorder = new CameraRecorder(config, store, sensorRegistry);
      try { recorder.start(); } catch (err) { console.error(`[Recorder] Start failed: ${err.message}`); }
    }
  }

  // Visual waypoints for pan/tilt cameras without presets (src/ptz-waypoints.js)
  let waypoints = null;
  if ((config.cameras || []).some((c) => c && c.waypoints !== false && (c.tuyaPtz || c.onvif?.host))) {
    const PtzWaypoints = tryRequire('./src/ptz-waypoints');
    if (PtzWaypoints) {
      waypoints = PtzWaypoints.fromConfig(config, store, sensorRegistry);
      try { waypoints.start(); } catch (err) { console.error(`[Waypoints] Start failed: ${err.message}`); }
    }
  }

  // Motion clips — 30 s recordings when object detection sees something
  let motionClips = null;
  if (config.motionClips) {
    const MotionClips = tryRequire('./src/motion-clips');
    if (MotionClips) { motionClips = new MotionClips(config, store); motionClips.start(); }
  }

  const apiClients = { unifiProtect, reolink, kenik, mobotix, axis, yale, simulators, mqttExplorer, mqttBroker, auth, isSecure, ffmpegRtsp, automation, sipServer, pagingManager, openweather, objectDetection, recorder, motionClips, waypoints, airplayClient, mcpBots: new McpBots(), tenantPortal };

  // MCP server — exposes devices/sensors as tools for an external Claude
  // (Desktop, Claude Code, claude.ai) to query/control. Opt-in: it's a
  // control-plane endpoint, so it only mounts when explicitly enabled.
  // Callers are MCP bots (one credential + policy per AI client), never the
  // /api session — see src/mcp-bots.js.
  if (config.mcp?.enabled) {
    const mcpServer = tryRequire('./src/mcp-server', 'npm install @modelcontextprotocol/sdk zod');
    if (mcpServer) {
      // Bot / OAuth credentials and per-bot policy: src/mcp-bots.js; OAuth
      // endpoints for ChatGPT / claude.ai connectors: src/routes/mcp-oauth.js
      mountMcpOAuth(app, { bots: apiClients.mcpBots, mcpConfig: config.mcp });
      app.post('/api/mcp', (req, res) => mcpServer.handleRequest(req, res, store, sensorRegistry, automation, { bots: apiClients.mcpBots, auth, mcpConfig: config.mcp }));
      app.get('/api/mcp', (req, res) => res.status(405).json({ success: false, error: 'Method not allowed — MCP requests use POST (Streamable HTTP transport)' }));
      app.delete('/api/mcp', (req, res) => res.status(405).json({ success: false, error: 'Method not allowed' }));
      console.log('[MCP] Server mounted at /api/mcp');
    }
  }

  app.use('/api', createApiRoutes(store, relayController, sensorRegistry, connectionMgr, apiClients));

  // ── Build HTTP/HTTPS server ───────────────────────────────────────────────
  let mainServer;
  let mainPort;

  if (leEnabled) {
    // Let's Encrypt: obtain cert first, then start HTTPS + redirect
    let certs = null;
    try {
      certs = await acme.acquireCert(config);
    } catch (err) {
      console.error(`[ACME] Certificate acquisition failed: ${err.message} — falling back to HTTP`);
    }
    if (certs) {
      mainServer = https.createServer({ cert: certs.cert, key: certs.key }, app);
      mainPort   = config.server?.letsEncrypt?.port || 443;
      acme.startRedirectServer(mainPort);
      acme.scheduleRenewal(config, (renewed) => {
        mainServer.setSecureContext({ cert: renewed.cert, key: renewed.key });
        console.log('[ACME] Certificate renewed and hot-reloaded');
      });
    } else {
      mainServer = http.createServer(app);
      mainPort   = config.server?.port || 3001;
    }
  } else if (httpsEnabled) {
    // Manual cert files
    const httpsServer = acme.createHttpsServerFromConfig(app, config);
    if (httpsServer) {
      mainServer = httpsServer;
      mainPort   = config.server?.https?.port || 3443;
      // Optional HTTP redirect on the plain port
      const plainPort = config.server?.port;
      if (plainPort && plainPort !== mainPort) {
        const redirect = http.createServer((req, res) => {
          const host = (req.headers.host || '').split(':')[0];
          const dest = mainPort === 443
            ? `https://${host}${req.url}`
            : `https://${host}:${mainPort}${req.url}`;
          res.writeHead(301, { Location: dest }).end();
        });
        redirect.listen(plainPort, () =>
          console.log(`[Server] HTTP redirect on :${plainPort} → HTTPS :${mainPort}`)
        );
      }
    } else {
      console.warn('[Server] HTTPS configured but could not create HTTPS server — falling back to HTTP');
      mainServer = http.createServer(app);
      mainPort   = config.server?.port || 3001;
    }
  } else {
    mainServer = http.createServer(app);
    mainPort   = config.server?.port || 3001;
  }

  const io = setupWebSocket(mainServer, store, sensorRegistry, connectionMgr, auth, sipServer, pagingManager);
  require('./src/terminal-server').attachTerminalNamespace(io, auth);

  if (pagingManager) pagingManager.setIo(io);

  if (automation) {
    automation.setIo(io);
    automation.setPaging(pagingManager);
    automation.start();
  }

  // n8n hotel automation bridge — posts room-service / check-in / daily-report
  // events to n8n, and runs the unacked-order escalation + daily-report timers.
  try {
    const n8n = require('./src/n8n').shared();
    n8n.notify = (level, msg, source) => { try { automation?.notify(level, msg, source); } catch { /* best-effort */ } };
    n8n.start();
  } catch (err) { console.warn('[n8n] bridge not started:', err.message); }

  if (mqttExplorer) {
    mqttExplorer.setIo(io);
    mqttExplorer.start();
  }

  // Wire relay controller to whichever source is currently active
  connectionMgr.on('source-changed', () => {
    relayController.setClient(connectionMgr.getActiveClient());
  });

  // Start the connection manager (handles MQTT → VRM fallback automatically)
  await connectionMgr.start();
  relayController.setClient(connectionMgr.getActiveClient());

  // Start SIP doorbell intercom if enabled
  if (sipServer) {
    try {
      sipServer.start();
    } catch (err) {
      console.error(`[SIP] Start failed: ${err.message}`);
    }
  }

  // Start SolarEdge client if configured
  if (config.solaredge?.siteId && config.solaredge?.apiKey) {
    const SolarEdgeClient = tryRequire('./src/solaredge-client');
    if (SolarEdgeClient) {
      const solarEdge = new SolarEdgeClient(config, store);
      solarEdge.start().catch((err) => console.error(`[SolarEdge] Start failed: ${err.message}`));
    }
  }

  // Start SmartThings client if configured
  let smartThings = null;
  if (config.smartthings?.token || (config.smartthings?.clientId && config.smartthings?.clientSecret)) {
    const SmartThingsClient = tryRequire('./src/smartthings-client');
    if (SmartThingsClient) {
      smartThings = new SmartThingsClient(config, store, sensorRegistry);
      apiClients.smartThings = smartThings;
      const smartThingsStarted = smartThings.start();
      smartThingsStarted.catch((err) => console.error(`[SmartThings] Start failed: ${err.message}`));

      // Deliver the current SmartThings bearer token to a file every 24h, so
      // it's available for pasting into tools outside LSH without having to
      // dig through persist/smartthings-oauth.json.
      if (config.smartthings.clientId && config.smartthings.clientSecret) {
        const deliverToken = async () => {
          try {
            const token = await smartThings.getToken();
            const out = path.join(__dirname, 'persist', 'smartthings-token-latest.txt');
            fs.writeFileSync(out, `${token}\ndelivered_at: ${new Date().toISOString()}\n`);
            console.log(`[SmartThings] Token delivered to ${out}`);
          } catch (err) {
            console.error(`[SmartThings] Token delivery failed: ${err.message}`);
          }
        };
        smartThingsStarted.then(deliverToken, () => {});
        setInterval(deliverToken, 24 * 60 * 60 * 1000);
      }
    }
  }

  // Integrations whose whole wiring is construct-and-start — listed in
  // src/integrations.js. Anything needing more (extra constructor args,
  // setIo, a reference held here) stays written out inline above/below.
  //
  // Each one runs in its own child process (src/module-host.js), restarted by
  // a watchdog when it crashes, hangs or outgrows its memory limit. Modules
  // with an `expose` stay in this process: their REST routes call into the
  // client object directly. config.modules.isolate: false runs everything
  // in-process as before; config.modules.inProcess: ['shelly-client', …]
  // keeps single modules here.
  const isolate = config.modules?.isolate !== false;
  const inProcess = new Set(config.modules?.inProcess || []);
  // always there when isolation is on, so Settings can start a module that
  // gets configured later (moduleHost.apply) without a server restart
  const moduleHost = isolate ? new ModuleHost(config, store, sensorRegistry, { loadConfig }) : null;
  if (moduleHost) apiClients.moduleHost = moduleHost;
  // License: the free tier caps how many integrations start.
  const licenseLimits = require('./src/license').resolveLicense(config).limits;
  let startedIntegrations = 0;
  for (const it of INTEGRATIONS) {
    if (!it.when(config)) continue;
    if (licenseLimits.maxIntegrations > 0 && startedIntegrations >= licenseLimits.maxIntegrations) {
      console.warn(`[License] Free tier: skipping ${it.label} — max ${licenseLimits.maxIntegrations} integrations (upgrade: Managed 499 PLN)`);
      continue;
    }
    startedIntegrations++;
    if (isolate && !it.expose && !inProcess.has(it.file) && !inProcess.has(it.label)) {
      if (!fs.existsSync(path.join(__dirname, 'src', `${it.file}.js`))) {
        console.warn(`[Server] Optional module unavailable: ./src/${it.file} (file not installed)`);
        continue;
      }
      moduleHost.add(it);
      continue;
    }
    const Client = tryRequire(`./src/${it.file}`, it.hint);
    if (!Client) continue;
    const client = new Client(config, store, sensorRegistry);
    if (it.expose) apiClients[it.expose] = client;
    client.start().catch((err) => console.error(`[${it.label}] Start failed: ${err.message}`));
  }
  // KNX bridge: LSH scenes on the bus (knx.lshBridge)
  if (apiClients.knx && automation) apiClients.knx.setAutomation(automation);

  // Music — one player (Loxone / dashboards) with a Spotify / Apple Music
  // source selector. Needs the live apiClients map, so it's wired here.
  if (config.music?.enabled !== false && (config.spotify?.clientId || config.appleMusic?.teamId)) {
    const MusicPlayer = tryRequire('./src/music-player');
    if (MusicPlayer) {
      const music = new MusicPlayer(config, store, sensorRegistry, apiClients);
      apiClients.music = music;
      music.start().catch((err) => console.error(`[Music] Start failed: ${err.message}`));
    }
  }

  // Radio — the media player's AirPlay speakers and Chromecasts as devices
  // (play saved stations from Loxone / flows). Needs the live apiClients map.
  if (config.airplay?.enabled || config.googlehome?.devices?.length) {
    const RadioDevices = tryRequire('./src/radio-devices');
    if (RadioDevices) {
      const radio = new RadioDevices(config, store, sensorRegistry, apiClients);
      apiClients.radio = radio;
      radio.start().catch((err) => console.error(`[Radio] Start failed: ${err.message}`));
    }
  }

  // Matter's library takes about 20 s of solid CPU to load on a small board
  // (src/matter-bridge.js alone, measured on an Arduino UNO Q). That stalls the
  // event loop, so load it after the integrations' first network calls have
  // finished instead of timing them out. config.matter.startDelay is in seconds.
  if (config.matter?.bridge?.enabled || config.matter?.controller?.enabled) {
    setTimeout(() => {
      // Bridge: exposes LSH devices to Apple Home / Google Home / Alexa /
      // SmartThings etc. as one bridged Matter node.
      if (config.matter.bridge?.enabled) {
        const MatterBridge = tryRequire('./src/matter-bridge');
        if (MatterBridge) {
          const matterBridge = new MatterBridge(config, store, sensorRegistry);
          matterBridge.start().catch((err) => console.error(`[Matter] Bridge start failed: ${err.message}`));
          apiClients.matterBridge = matterBridge; // exposed for GET /api/matter/bridge/setup
        }
      }

      // Controller: connects to devices already commissioned via
      // scripts/matter-commission.js.
      if (config.matter.controller?.enabled) {
        const MatterClient = tryRequire('./src/matter-client');
        if (MatterClient) {
          const matterClient = new MatterClient(config, store, sensorRegistry);
          matterClient.start().catch((err) => console.error(`[Matter] Controller start failed: ${err.message}`));
        }
      }
    }, (config.matter.startDelay ?? 60) * 1000);
  }

  // Start Tauron dynamic-tariff tracker if enabled — a public, no-auth PSE
  // (Polish grid operator) price index that TAURON's G14dynamic tariff
  // settles against, used for the Energy tab's electricity-cost/solar-gain
  // reading.
  if (config.tauronTariff?.enabled) {
    const TauronTariffClient = tryRequire('./src/tauron-tariff-client');
    if (TauronTariffClient) {
      const tauronTariff = new TauronTariffClient(config, store, sensorRegistry);
      apiClients.tauronTariff = tauronTariff; // exposed for GET /api/tauron-tariff/hourly
      tauronTariff.start().catch((err) => console.error(`[TauronTariff] Start failed: ${err.message}`));
    }
  }


  // Start Google Calendar client if configured (OAuth connect happens later,
  // from Settings — the client itself just needs clientId/clientSecret to
  // exist so the Settings page can offer the "Connect" link)
  if (config.googleCalendar?.clientId && config.googleCalendar?.clientSecret) {
    const GoogleCalendarClient = tryRequire('./src/google-calendar-client');
    if (GoogleCalendarClient) {
      const googleCalendar = new GoogleCalendarClient(config);
      apiClients.googleCalendar = googleCalendar;
      googleCalendar.start().catch((err) => console.error(`[GoogleCalendar] Start failed: ${err.message}`));
    }
  }

  // Start BoneIO client if configured
  if (config.boneio) {
    const BoneIOClient = tryRequire('./src/boneio-client');
    if (BoneIOClient) {
      const boneio = new BoneIOClient(config, store, sensorRegistry);
      boneio.start();
    }
  }













  // Start Roborock cloud client if configured (Roborock-app devices, e.g. Q Revo)
  if (config.roborock?.cloud?.email) {
    const RoborockCloudClient = tryRequire('./src/roborock-cloud-client');
    if (RoborockCloudClient) {
      const roborockCloud = new RoborockCloudClient(config, store, sensorRegistry);
      apiClients.roborockCloud = roborockCloud; // expose for /api/roborock/* (map)
      roborockCloud.start().catch((err) => console.error(`[RoborockCloud] Start failed: ${err.message}`));
    }
  }


  // Start BroadLink IR/RF client if configured
  if (config.broadlink?.devices?.length) {
    const BroadlinkClient = tryRequire('./src/broadlink-client');
    if (BroadlinkClient) {
      const broadlink = new BroadlinkClient(config, store, sensorRegistry);
      apiClients.broadlink = broadlink;
      broadlink.start().catch((err) => console.error(`[Broadlink] Start failed: ${err.message}`));
    }
  }





  // Start Ampio client if configured (MQTT broker on the M-SERV)
  if (config.ampio?.host && config.ampio?.devices?.length) {
    const AmpioClient = tryRequire('./src/ampio-client');
    if (AmpioClient) {
      const ampio = new AmpioClient(config, store, sensorRegistry);
      ampio.start();
    }
  }


  // Start Aqara client if configured (gateway LAN protocol, UDP 9898)
  if (config.aqara?.gateways?.length) {
    const AqaraClient = tryRequire('./src/aqara-client');
    if (AqaraClient) {
      const aqara = new AqaraClient(config, store, sensorRegistry);
      aqara.start();
    }
  }



  // Start Somfy client if configured (cloud: email+password; local: host + token or email/password)
  if (
    (config.somfy?.mode === 'cloud' && config.somfy?.email && config.somfy?.password) ||
    (config.somfy?.host && (config.somfy?.token || (config.somfy?.email && config.somfy?.password)))
  ) {
    const SomfyClient = tryRequire('./src/somfy-client');
    if (SomfyClient) {
      const somfy = new SomfyClient(config, store, sensorRegistry);
      somfy.start().catch((err) => console.error(`[Somfy] Start failed: ${err.message}`));
    }
  }

  // Start Loxone outbound push client if configured
  if (config.loxoneOut?.host && config.loxoneOut?.mappings?.length) {
    const LoxoneOutClient = tryRequire('./src/loxone-out-client');
    if (LoxoneOutClient) {
      const loxoneOut = new LoxoneOutClient(config, store);
      loxoneOut.start();
      apiClients.loxoneOut = loxoneOut; // Settings restarts it live (src/routes/loxone.js)
    }
  }

  // Start AuxAir (AC Freedom) client if configured
  if (config.auxair) {
    if (!config.auxair.email || !config.auxair.password) {
      console.warn('[AuxAir] Config present but email/password missing — client not started');
    } else {
      const AuxAirClient = tryRequire('./src/auxair-client');
      if (AuxAirClient) {
        const auxair = new AuxAirClient(config, store, sensorRegistry);
        auxair.start().catch((err) => console.error(`[AuxAir] Start failed: ${err.message}`));
      }
    }
  }







  // Start Sonos client if configured or auto-discovery enabled
  if (config.sonos) {
    const SonosClient = tryRequire('./src/sonos-client');
    if (SonosClient) {
      const sonos = new SonosClient(config, store, sensorRegistry);
      apiClients.sonos = sonos; // expose for /api/sonos/* (announce, play-url)
      sonos.start().catch((err) => console.error(`[Sonos] Start failed: ${err.message}`));
    }
  }








  // Start SmartBob MQTT client if configured
  if (config.smartbob?.entities?.length) {
    const SmartBobClient = tryRequire('./src/smartbob-client');
    if (SmartBobClient) {
      const smartbob = new SmartBobClient(config, store, sensorRegistry);
      smartbob.start();
    }
  }


  // Start Arduino MQTT client if configured
  if (config.arduino?.devices?.length) {
    const ArduinoClient = tryRequire('./src/arduino-client');
    if (ArduinoClient) {
      const arduino = new ArduinoClient(config, store, sensorRegistry);
      arduino.start();
    }
  }




  // Start Wiren Board client if configured
  if (config.wirenboard?.host) {
    const WirenBoardClient = tryRequire('./src/wirenboard-client');
    if (WirenBoardClient) {
      const wirenboard = new WirenBoardClient(config, store, sensorRegistry);
      wirenboard.start();
    }
  }



  // Push LSH values out to Fibaro global variables if configured
  if (config.fibaroOut?.host && config.fibaroOut?.mappings?.length) {
    const FibaroOutClient = tryRequire('./src/fibaro-out-client');
    if (FibaroOutClient) {
      const fibaroOut = new FibaroOutClient(config, store);
      fibaroOut.start().catch((err) => console.error(`[FibaroOut] Start failed: ${err.message}`));
    }
  }

  // Push LSH values out to Homey as Logic variables (reuses config.homey creds)
  if (config.homeyOut?.mappings?.length) {
    const HomeyOutClient = tryRequire('./src/homey-out-client');
    if (HomeyOutClient) {
      const homeyOut = new HomeyOutClient(config, store);
      homeyOut.start().catch((err) => console.error(`[HomeyOut] Start failed: ${err.message}`));
    }
  }




  // Push LSH values out to the Domatiq CAN bus if configured
  if (config.domatiqOut?.host && config.domatiqOut?.mappings?.length) {
    const DomatiqOutClient = tryRequire('./src/domatiq-out-client');
    if (DomatiqOutClient) {
      const domatiqOut = new DomatiqOutClient(config, store);
      domatiqOut.start().catch((err) => console.error(`[DomatiqOut] Start failed: ${err.message}`));
    }
  }


  // Start Loxone client if configured
  let loxoneClient = null;
  if (config.loxone?.host) {
    const LoxoneClient = tryRequire('./src/loxone-client');
    if (LoxoneClient) {
      loxoneClient = new LoxoneClient(config, store, sensorRegistry);
      loxoneClient.start().catch((err) => console.error(`[Loxone] Start failed: ${err.message}`));
    }
  }

  if (config.homekit?.enabled !== false) {
    const startHomekitBridge = tryRequire('./src/homekit-bridge', 'install hap-nodejs to enable HomeKit');
    if (startHomekitBridge) {
      try {
        // kept for live exclusions (Settings → HomeKit → Not in HomeKit)
        apiClients.homekitBridge = startHomekitBridge(config, store, relayController, sensorRegistry, { unifiProtect, loxoneClient, automation, karcher: apiClients.karcher });
      } catch (err) {
        console.error(`[HomeKit] Start failed: ${err.message}`);
      }
    }
  }

  const protocol = (mainServer instanceof https.Server) ? 'https' : 'http';
  mainServer.listen(mainPort, () => {
    console.log(`[Server] ${protocol}://localhost:${mainPort}`);
    if (!auth.hasUsers()) {
      console.log('[Server] No users configured — open the dashboard to create your admin account');
    }
  });
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
