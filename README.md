# LSH — Lightweight Smart Home

## Product Leaflet

[![Page 1](leaflet/pages/page1.png)](leaflet/lsh-leaflet.pdf)
[![Page 2](leaflet/pages/page2.png)](leaflet/lsh-leaflet.pdf)
[![Page 3](leaflet/pages/page3.png)](leaflet/lsh-leaflet.pdf)
[![Page 4 — SWOT](leaflet/pages/page4.png)](leaflet/lsh-leaflet.pdf)

📄 **[Download PDF](leaflet/lsh-leaflet.pdf)** — features, integrations &amp; REST API reference

---

## Screenshots

| Dashboard | Floor Plan |
|---|---|
| ![Dashboard](screenshots/dashboard.png) | ![Floor Plan](screenshots/plan.png) |

| Graphs | Automation Flows |
|---|---|
| ![Graphs](screenshots/graphs.png) | ![Flows](screenshots/flows.png) |

---

## Business Guide — Support-Driven Monetization

💰 **[Open Business Guide](leaflet/lsh-monetize-leaflet.html)** — how to build a support-driven business on LSH (free software, paid expertise model)

3-page A4 guide covering:
- The support flywheel: free deployment → setup fee → annual SLA → expand scope → referrals
- Three support tiers: Community (free), Professional (€300/yr), Managed (€80/mo)
- Full service catalogue with indicative pricing (onboarding, SLA, managed hosting, custom dev, training)
- 3-year revenue projection for a solo operator
- Why LSH's focused integration set is a moat vs Home Assistant's 3 000-integration community

---

## SWOT Analysis

### 💪 Strengths

| | |
|---|---|
| **Local-first, zero cloud dependency** | All data stays on LAN. MQTT runs directly to hardware — no relay server, no account, works during internet outages. Optional VRM cloud fallback only when needed. |
| **20+ integrations in a single process** | ~80–130 MB RAM. No microservice sprawl, no Docker Compose with 12 containers — just `node server.js`. Runs comfortably on a Raspberry Pi 2 or any spare ARM/x86 board. |
| **Victron Energy depth** | Solar MPPT, battery SoC, grid import/export, relay control — uniquely positioned for off-grid and solar installations. SolarEdge overlay included. |
| **Native Apple HomeKit bridge** | Every sensor, switch, camera, and relay auto-exposed. Unlimited accessories — bridge survives restarts without re-pairing. |
| **Protocol breadth** | MQTT, KNXnet/IP, Modbus TCP, REST, WebSocket, RTSP — standard protocols only, no proprietary SDKs required. |
| **On-demand RTSP proxy** | FFmpeg re-streams only when a client connects — zero idle bandwidth. Each camera gets its own port. Loxone Intercom compatible. |
| **Settings UI — no YAML required** | All integrations configured via browser forms with live connectivity tests. KNX group addresses, SmartBob topics, FFmpeg proxy — all point-and-click. |
| **MQTT Explorer built-in** | Live topic browser + publish/subscribe panel, no separate MQTT.fx or MQTT Explorer needed. |

### ⚠️ Weaknesses

| | |
|---|---|
| **Technical setup required** | No one-click installer or Docker Hub image. Requires Node.js, terminal comfort, and manual `config.json` editing for initial setup. |
| **No automation engine** | No built-in rule or scene builder. Users must rely on external tools (Node-RED, cron, HomeKit automations) for time or condition-based triggers. |
| **No persistent history / charting** | Live values only — no time-series database, no energy graphs over days or weeks. Historical data requires InfluxDB + Grafana sidecar. |
| **Single-node, no HA failover** | One server failure = no dashboard, no HomeKit bridge. No clustering or standby replication supported. |
| **Cloud API fragility** | SmartThings, LG ThinQ, and VRM integrations depend on vendor API stability. Unilateral breaking changes can silently disable features. |
| **Single maintainer bus factor** | Platform continuity depends on one developer. No community governance, contributor pipeline, or public issue tracker yet. |

### 🚀 Opportunities

| | |
|---|---|
| **Privacy-conscious market growth** | Users increasingly reject cloud-dependent hubs after outages (SmartThings 2022, Google Nest 2023). LSH's local-first story is a direct answer. |
| **Victron / solar / EV adoption rising** | Victron Energy is the dominant brand in off-grid solar. EV charger support (go-eCharger, Wallbox, Easee, Zaptec, generic OCPP 1.6) plus battery relay control gives LSH a unique energy management angle no competitor covers. |
| **KNX building automation market** | KNX is the dominant bus in European commercial buildings. First-class KNXnet/IP support opens the professional integrator and architect market. |
| **Docker image + NAS packaging** | A published Docker Hub image and Synology/Unraid community package would unlock a large segment of homelab users who deploy from package managers. |
| **Commercial integrator channel** | KNX + Victron + Loxone overlap with professional AV and building automation installers — a channel underserved by Home Assistant's DIY-first positioning. |
| **Automation engine add-on** | Adding a visual flow builder or simple rule engine (`if sensor X > value → command Y`) would significantly expand the non-technical user segment. |

### 🔴 Threats

| | |
|---|---|
| **Home Assistant dominance** | Enormous ecosystem (3,000+ integrations), massive community, strong brand, and well-funded Nabu Casa behind it. Mindshare is very hard to displace. |
| **Vendor API changes** | SmartThings, LG ThinQ, and VRM can revoke or break APIs without notice. No contractual SLA between LSH and any vendor platform. |
| **Matter / Thread commoditisation** | If Matter becomes universal, Apple Home and Google Home absorb device control natively — reducing the differentiation of multi-protocol middleware like LSH. |
| **Security exposure at network edge** | Self-hosted dashboards port-forwarded to the internet are a common attack vector. Misconfigured TLS or weak passwords can expose the entire home network. |
| **Competing open platforms** | openHAB, Domoticz, ioBroker, and Gladys cover overlapping protocol breadth with established communities and package registries. |
| **HAP-nodejs / HomeKit spec changes** | The HAP bridge relies on a reverse-engineered Apple spec. Apple can introduce MFi restrictions or firmware changes that break the bridge without warning. |

---

## LSH vs. Home Assistant — RAM & Server Footprint

Home Assistant is the most popular open home automation platform and has a huge ecosystem. LSH does not try to replace it — but if you are running both, or just need bridge-and-control without a full automation engine, the resource difference is significant.

| | **LSH** | **Home Assistant** |
|---|---|---|
| **Runtime** | Node.js single process | Python + systemd services (Core/Supervised/OS) |
| **RAM at idle** | ~80–130 MB | 300–600 MB (Core only, no add-ons) |
| **RAM with typical add-ons** | — (no add-ons; all integrations built-in) | 600 MB–1.5 GB (Mosquitto + Z-Wave + Zigbee2MQTT + HA cast) |
| **Minimum RAM recommended** | **256 MB** | **1 GB** (official minimum for HA OS / Supervised) |
| **Minimum sensible hardware** | Raspberry Pi 2 / 512 MB board | Raspberry Pi 3 (2 GB recommended by Nabu Casa) |
| **Startup time** | 2–4 s | 30–90 s |
| **Disk footprint** | ~60 MB (node\_modules included) | 8–32 GB (HA OS image alone is 2 GB) |
| **Containers / processes** | 1 | 5–15 (supervisor, core, DNS, mDNS, add-ons) |
| **Install method** | `npm install && node server.js` | Dedicated image, Docker, or VM |
| **Remote access cost** | Free (own TLS / reverse proxy) | €6.99 / month (Nabu Casa Cloud) or self-host |
| **Database** | None — live data only | SQLite (grows unbounded; recorder purge needed) |
| **Config format** | JSON + browser UI | YAML + browser UI |
| **25+ integration scope** | ✓ all built-in, one process | ✓ 3 000+ via separate integration packages |
| **HomeKit bridge** | ✓ native (hap-nodejs) | ✓ via HomeKit Controller add-on |
| **SIP softphone** | ✓ built-in | ✗ |
| **Victron MQTT depth** | ✓ first-class | Limited (community integration) |

### When to choose LSH

- You want a **bridge-and-control layer** on top of existing hardware without committing 1+ GB RAM to an automation platform.
- You run on a **Raspberry Pi 2, Orange Pi Zero, or any 256–512 MB board** that would thrash with HA.
- You care about **instant startup** — after a power blip LSH is live in under 5 seconds, HomeKit re-pairs in seconds.
- You are a **KNX / Victron / Loxone integrator** who needs a professional-grade API gateway, not a consumer hub.
- You want **zero cloud dependency by default** — no Nabu Casa account, no subscription, works 100% offline.

### When Home Assistant is the better choice

- You need **automations, scenes, and a visual rule builder** — HA's scripting engine has no equivalent in LSH.
- You rely on **Z-Wave, Zigbee, or Matter** devices — HA's native stack for these is far more mature.
- You want **historical charts and energy dashboards** — HA's Recorder + Statistics panels are built for this.
- You need **3 000+ vendor integrations** from the HA ecosystem.

> LSH and Home Assistant run well side-by-side: run LSH on a low-power board for bridging and relay control, and point Home Assistant at the LSH REST API for automations.

---

A self-hosted home automation dashboard built on Node.js. Aggregates live data from Victron Energy, SolarEdge, Samsung SmartThings, Loxone, Satel, UniFi Protect (incl. SuperLink sensors), UniFi Access, UniFi Play, Reolink, MOBOTIX, Axis (VAPIX), KENIK, Shelly, BoneIO, Dreame, Homey, IKEA Dirigera, IKEA Tradfri, Philips Hue, WLED, Helvar (DALI / Digidim), LG ThinQ, ESPHome (ESP32/ESP8266), KNX, CAN bus (SocketCAN/SLCAN — also NMEA 2000/Victron VE.Can and CANopen), generic Modbus TCP/RTU, Fibaro Home Center, Z-Way / RaZberry (Z-Wave), MiCasaVerde / Vera, Wiren Board, Somfy TaHoma, Bayrol Pool Manager Connect, AUX Air (AC Freedom), Miele, Grenton, Ampio, Aqara, Roborock (miio + cloud), Worx Landroid / Kress / Landxcape mowers, Viessmann ViCare, Thermomix (Cookidoo), VENTS/Blauberg HRV, MC6 AC controllers, Waveshare Modbus relays, Tedee smart locks, Sofar Solar inverters, OpenWeatherMap, Airly air quality, SmartTub hot tubs (Jacuzzi / Sundance / Watkins), Sonos speakers, Denon / Marantz AV receivers, Bang & Olufsen network speakers, Sony Bravia Android/Google TVs, other Android TV / Google TV devices (TCL, Sharp, ...), Google Home / Nest speakers and displays, Arduino / SmartBob / generic MQTT devices, virtual devices, and Suppla smart-home into a single real-time web UI with relay control, HomeKit integration (including HomeKit Secure Video and two-way audio), local camera object detection, SIP softphone, MQTT explorer, FFmpeg RTSP proxy, a Node-RED-style flow editor, and multi-language support.

📋 **[Full list of supported hardware & platforms →](docs/SUPPORTED-HARDWARE.md)**

---

## Table of Contents

1. [LSH vs. Home Assistant — RAM & Server Footprint](#lsh-vs-home-assistant--ram--server-footprint)
2. [Quick Start](#quick-start)
3. [React Dashboard](#react-dashboard)
4. [Configuration](#configuration)
4. [Pages](#pages)
5. [Backend Modules](#backend-modules)
6. [Integration Modules](#integration-modules)
7. [Automation, Scenes & History](#automation-scenes--history)
7. [Security & Auth](#security--auth)
8. [HomeKit](#homekit)
9. [SIP Softphone](#sip-softphone)
10. [Paging (Room Intercom)](#paging-room-intercom)
10. [Cameras](#cameras)
11. [Multi-language (i18n)](#multi-language-i18n)
12. [HTTPS / TLS](#https--tls)
13. [REST API](#rest-api)
14. [Logs](#logs)
15. [Requirements](#requirements)

---

## React Dashboard

A Homey-style dark dashboard served at `/react/` — no separate port needed.

**URL:** `http://<server-ip>:3001/react/`

### Add to Home Screen (fullscreen PWA)

The dashboard ships as a Progressive Web App. When installed from the home screen it runs fullscreen with no browser chrome.

#### iPhone / iPad (Safari)

1. Open `http://<server-ip>:3001/react/` in **Safari**
2. Tap the **Share** button (box with arrow pointing up)
3. Scroll down and tap **Add to Home Screen**
4. Name it **LSH** → tap **Add**
5. Open the icon from your home screen — runs fullscreen, no address bar

> Safari is required on iOS. Chrome and Firefox on iOS cannot install PWAs.

#### Android (Chrome)

1. Open `http://<server-ip>:3001/react/` in **Chrome**
2. Tap the **⋮ menu** (three dots, top right)
3. Tap **Add to Home screen** → **Add**
4. Open the icon — runs as a standalone app

#### Desktop (Chrome / Edge)

1. Open `http://<server-ip>:3001/react/` in Chrome or Edge
2. Click the **install icon** (⊕) in the address bar
3. Click **Install**

### Features

- Live energy flow — solar, battery, grid, AC loads
- Device tile grid with one-tap toggle and brightness/colour-temp sliders
- Category filter (Lighting / Switches / Climate / Security / Sensors / Victron)
- Relay control panel
- Mobile: bottom tab bar switches between Devices and Energy views
- Auto-reconnects via Socket.IO; falls back to 15-second polling

---

## Quick Start

```bash
git clone <repo>
cd lsh
npm install
cp config.example.json config.json   # edit with your credentials
node server.js                        # or: npm start
```

Open `http://localhost:3001` in your browser. On first run you will be redirected to `/react/` to create an admin account.

> **Tip:** Every setting is available in the **Settings** page inside the UI. You rarely need to edit `config.json` by hand after initial setup.

### Linux (automated install)

For a fresh Debian/Ubuntu/Raspberry Pi OS box, [`scripts/install-linux.sh`](scripts/install-linux.sh) does the Quick Start steps above for you, plus Node.js + build tools, PM2, and a systemd service so it survives a reboot — the same kind of setup this app actually runs on in production. Run it over SSH on the target machine:

```bash
ssh you@target-box 'bash -s' < scripts/install-linux.sh
```

Safe to re-run (idempotent — pulls latest instead of re-cloning, won't touch an existing `config.json`). See the script's own header comment for the env vars it accepts (`REPO_URL`, `INSTALL_DIR`, `NODE_MAJOR`). The equivalent for an Android tablet is [`scripts/install-android-termux.sh`](scripts/install-android-termux.sh) (see [`docs/ANDROID-TABLET-INSTALL.md`](docs/ANDROID-TABLET-INSTALL.md)).

Once it's installed, [`scripts/update-linux.sh`](scripts/update-linux.sh) is the repeatable version of the manual "git pull, npm install if needed, pm2 restart" deploy flow — run it from inside the repo (`PM2_APP_NAME=lsh` by default; override if yours runs under a different PM2 name). It aborts instead of pulling over uncommitted local changes to tracked files.

### Docker

```bash
cp config.example.json config.json    # edit with your credentials
docker compose up -d --build
```

The image is a multi-stage build (Node 20, `ffmpeg` for the RTSP proxy, `tini` for signal handling). Three things are mounted so data survives rebuilds:

- **`config.json`** → `/app/config.json` — your configuration
- **`persist/`** → `/app/persist` — HomeKit pairing, API tokens, users (must persist)
- **`certs/`** → `/app/certs` — optional TLS / Let's Encrypt certificates

`docker-compose.yml` uses **`network_mode: host`** because HomeKit advertises over mDNS, which only reaches the LAN with host networking (this also exposes every port directly, so no port mapping is needed).

> **Note:** Host networking is **Linux-only** — on Docker Desktop (macOS/Windows) HomeKit/mDNS won't work; switch to bridge networking with explicit `ports:` (the commented block in the compose file) if you don't need HomeKit.

### Running on Home Assistant OS

HAOS is a locked-down appliance OS — it won't let you `npm install` LSH directly on the host. [`haos-addon/`](haos-addon/) packages LSH as a proper Supervisor add-on instead (its own persistent `/data`, watchdog, host networking for HomeKit) so it installs and updates through the normal Add-on Store UI. See [`haos-addon/README.md`](haos-addon/README.md).

---

## Running as a service (PM2)

For unattended, always-on deployments use [PM2](https://pm2.keymetrics.io/) — it keeps the server running, restarts it on crash, and brings it back after a reboot. An [`ecosystem.config.js`](ecosystem.config.js) is included.

```bash
npm install -g pm2                # one-time, installs PM2 globally
pm2 start ecosystem.config.js     # start Lightweight Smart Home (or: npm run pm2:start)
pm2 save                          # remember the process list
pm2 startup                       # print the command to enable boot-time start (run it once)
```

The app is registered under the name **`lsh`** in fork mode (single instance — the server binds fixed HTTP(S)/HomeKit/RTSP ports and holds long-lived MQTT/WebSocket connections, so cluster mode would create instances fighting over the same ports). It restarts automatically and is recycled if it exceeds 1 GB of RAM (raised from an earlier 300 MB — the optional object-detection module's TensorFlow.js/COCO-SSD backend adds a large fixed memory floor once it loads, which was tripping constant restarts at the old limit).

> **Tip:** [`scripts/install-linux.sh`](scripts/install-linux.sh) wraps this whole section (installing PM2, starting it, and registering the systemd boot service) for a fresh Linux box — see Quick Start above.

Convenience `npm` scripts wrap the common PM2 commands:

| Command | Action |
|---|---|
| `npm run pm2:start` | Start the server under PM2 |
| `npm run pm2:stop` | Stop the process |
| `npm run pm2:restart` | Hard restart |
| `npm run pm2:reload` | Zero-downtime reload |
| `npm run pm2:delete` | Remove from PM2 |
| `npm run pm2:logs` | Tail PM2 stdout/stderr |
| `npm run pm2:status` | Show process status |

PM2's own stdout/stderr are written to `logs/pm2-out.log` and `logs/pm2-error.log`; the server additionally writes structured per-category logs to `logs/*.log` (see [`src/logger.js`](src/logger.js)) and exposes them in the **Logs** page.

---

## Configuration

`config.json` (gitignored) is the single source of truth. Copy `config.example.json` as a starting point. The file is read on startup and rewritten by the Settings page.

### Top-level sections

| Section | Required | Purpose |
|---|---|---|
| `mqtt` | No | Local Victron Venus OS / Cerbo GX MQTT broker |
| `mongo` | No | MongoDB persistence for the DataStore snapshot + history (falls back to gzipped-JSON file) |
| `vrm` | No | Victron VRM cloud API (fallback when MQTT is unreachable) |
| `solaredge` | No | SolarEdge cloud data |
| `solaraccelerator` | No | Deye-family hybrid inverter via a local Solar Accelerator Connect gateway — full readings + write-capable controls, no cloud (see the `solaraccelerator` section below) |
| `tauronTariff` | No | Poland's public PSE RCE day-ahead price index (what TAURON's G14dynamic dynamic tariff settles against) — live electricity cost for the Energy tab (see the `tauronTariff` section below) |
| `smartthings` | No | Samsung SmartThings devices |
| `loxone` | No | Loxone Miniserver local API |
| `satel` | No | Satel INTEGRA alarm panel |
| `unifi` | No | UniFi Protect cameras and NVR |
| `unifiAccess` | No | UniFi Access doors (unlock / lock now, lock rules, doorbell, lockdown / evacuation, live events) |
| `onboarding` | No | Welcome city guide on the dashboard (Katowice built in, other cities written by Claude) |
| `helvar` | No | Helvar lighting routers (HelvarNet): groups, scenes, DALI loads, multisensors |
| `atios` | No | Atios SmartCore DALI-2 controller (local web API): DALI lamps, groups, scenes, buttons and sensors |
| `hydrop` | No | hydrop hydropmeter water meter reader (official hydrop REST API, cloud): meter reading, flow, daily use |
| `unifiPlay` | No | UniFi Play audio (PowerAmp, PoE Audio Port): volume, input, now playing |
| `shelly` | No | Shelly Gen1 / Gen2 devices |
| `boneio` | No | BoneIO relay boards (MQTT auto-discovery) |
| `dreame` | No | Dreame robot vacuums and air purifiers |
| `karcher` | No | Kärcher Home Robots vacuums (RCV5/RCV3/RCF5) — cloud-only |
| `homey` | No | Homey Pro (local or cloud) |
| `dirigera` | No | IKEA Dirigera smart-home hub |
| `tradfri` | No | IKEA Tradfri gateway |
| `lgthinq` | No | LG ThinQ appliances (official ThinQ Connect API, Personal Access Token) |
| `esphome` | No | ESPHome ESP32/ESP8266 devices (HTTP REST API) |
| `knx` | No | KNX bus via KNXnet/IP gateway (group address mapping) |
| `fibaro` | No | Fibaro Home Center 2 / 3 (rooms, switches, dimmers, sensors) |
| `fibaroOut` | No | Fibaro outbound push — forwards store values (e.g. Satel zones) to HC global variables in real time |
| `somfy` | No | Somfy TaHoma, local API or Overkiz cloud (roller shutters, awnings, gates) |
| `bayrol` | No | Bayrol Pool Manager Connect / Automatic Cl-pH / SALT (pH, ORP, temperature, dosing rates, salt via MQTT) |
| `auxair` | No | AUX Air (AC Freedom) — on/off, temperature, mode, fan speed via cloud API |
| `emodule` | No | TECH Sterowniki heating controllers via the eModule cloud (emodul.eu) — zone thermostats (temperature, setpoint, on/off) and controller tiles |
| `smarttub` | No | SmartTub hot tubs (Jacuzzi / Sundance / Watkins) — water/set temperature, heat mode, pumps, lights via cloud API |
| `thermomix` | No | Vorwerk Thermomix (TM6 / TM7) via Cookidoo — shopping-list size, weekly meal plan, next recipe (read-only cloud) |
| `vitodens` | No | Viessmann heating (boilers / heat pumps) via the Viessmann IoT cloud, dynamic per-installation feature discovery (see the `vitodens` section below; `vicare` is a deprecated alias for this same client) |
| `wled` | No | WLED addressable-LED controllers (ESP8266/ESP32) — power, brightness, RGB(W) colour via the local JSON API |
| `zway` | No | Z-Way / RaZberry — Z-Wave switches, dimmers, thermostats, locks, sensors via ZAutomation REST API |
| `vera` | No | MiCasaVerde / Vera controllers — switches, dimmers, locks, thermostats, sensors via the local LuaUPnP JSON API |
| `wirenboard` | No | Wiren Board controllers — relays, dimmers, inputs, climate sensors via MQTT Conventions |
| `sonos` | No | Sonos speakers — play/pause, prev/next, volume, mute via UPnP (port 1400) |
| `airplay` | No | AirPlay speakers — plays prerecorded audio (e.g. paging voice messages) out loud via RAOP/AirPlay 1+2 |
| `denon` | No | Denon / Marantz AV receivers — power, volume, mute, input via Telnet (port 23) |
| `beosound` | No | Bang & Olufsen network speakers — power, volume, mute, source via the local BeoPlay App REST API (port 8080) |
| `sony` | No | Sony Bravia Android TV / Google TV — power, volume, mute, input via the local PSK-authenticated REST API |
| `googletv` | No | Any Android TV / Google TV (TCL, Sharp, ...) — power, mute, volume, home/back, app launch via the Android TV Remote v2 protocol (requires one-time pairing) |
| `googlehome` | No | Google Home / Nest speakers & displays — volume, mute, play/pause/stop, now playing via the local Cast v2 protocol |
| `arduino` | No | Arduino / ESP32 / generic MQTT — subscribe to JSON topics and map fields to sensor readings or controllable outputs |
| `suppla` | No | Suppla smart-home — cloud or self-hosted REST API; discovers switches, dimmers, thermometers, shutters, gates |
| `loxoneOut` | No | Loxone outbound push — forwards store values to Loxone Virtual Inputs in real time |
| `ffmpegRtsp` | No | FFmpeg RTSP proxy — re-streams cameras for Loxone / RTSP clients |
| `sip` | No | SIP softphone (WebSocket transport) |
| `paging` | No | Room-to-room browser paging (intercom) |
| `cameras` | No | Manual camera list (RTSP, snapshot, MJPEG, WebRTC) |
| `reolink` | No | Reolink PoE cameras / NVR (proxied snapshots + RTSP + AI object detection) |
| `mobotix` | No | MOBOTIX cameras / IP video door stations (proxied snapshots + RTSP + rcontrol outputs / door relay) |
| `axis` | No | Axis IP cameras via VAPIX (proxied snapshots + RTSP + Digest auth, PTZ, I/O relay outputs) |
| `objectDetection` | No | Local object detection (TensorFlow.js COCO-SSD) for RTSP cameras with no on-device AI of their own |
| `motionClips` | No | Short clips recorded while object detection sees something, with their own page at `/motion-clips` |
| `relays` | No | Victron relay index + display name |
| `homekit` | No | HomeKit bridge — requires `hap-nodejs` npm package |
| `matter` | No | Matter/Thread — `matter.bridge` exposes LSH devices to Matter controllers (Apple/Google/Alexa/SmartThings), `matter.controller` connects to already-commissioned Matter/Thread devices (see the `matter` section below) |
| `server` | Yes | HTTP port, HTTPS, and Let's Encrypt |

### `mqtt`

```json
"mqtt": {
  "host": "192.168.1.100",
  "port": 1883,
  "portalId": ""
}
```

`portalId` is the Victron installation ID visible in VRM. Leave blank to auto-detect from the first MQTT message.

### `mongo`

```json
"mongo": {
  "uri": "mongodb://host:27017",
  "db": "lsh",
  "historyRetentionDays": 90
}
```

Optional. When a `uri` is set, the **DataStore** (live sensor values + history) is persisted to MongoDB instead of the default gzipped-JSON file — stored as a single snapshot document in the `store` collection, upserted every 5 minutes and on shutdown. The gzipped file (`persist/store-data.json.gz`) is still written every cycle as a synchronous, shutdown-safe **fallback**: if Mongo is unreachable at startup the app logs a warning and restores from the local file instead, so a database outage never loses data or blocks shutdown. Leave the section out (or `uri` empty) to keep pure file persistence — nothing else changes. Overridable via `MONGO_URI` / `MONGO_DB` env vars.

**Long-range history graphs.** The in-memory history ring buffer that backs the dashboard's charts only holds ~6h per sensor (720 points, 30s resolution) — that snapshot document above doesn't extend it, since it's just a periodic overwrite of the same bounded buffer. With Mongo configured, every point that lands in the ring buffer is *also* appended to its own `sensorHistory` collection (`{key, t, v}` documents, batched and flushed every 60s) — genuine append-only time-series data, independent of the 6h RAM window. A TTL index prunes it automatically after `historyRetentionDays` (default 90; changing it later updates the existing index in place, no manual DB work needed). The dashboard's chart range buttons (1h/6h/**24h/7d/30d**/All) fetch the wider ranges via `GET /api/history/:key?hours=N` — the 24h/7d/30d buttons only appear once `GET /api/history-status` confirms Mongo history is actually available, so they don't sit there as dead controls on a file-persistence-only install. Large ranges are bucket-averaged server-side to ≤2000 points before being sent to the browser.

### `vrm`

```json
"vrm": {
  "email": "you@example.com",
  "password": "secret",
  "installationId": 12345
}
```

Used as automatic fallback when local MQTT is unreachable. Alternatively set `apiToken` instead of `email`/`password`.

### `lshBle`

**LSH BLE** — Victron devices read **directly over Bluetooth** ("Instant Readout") by the LSH host — no GX device, no ESP32. Made for the **Arduino UNO Q** (its Linux side has Bluetooth); works on any Linux host with BlueZ. Separate module: installs itself (plus `dbus-next`) the first time this section is configured.

```json
"lshBle": {
  "adapter": "hci0",
  "feedDashboard": true,
  "devices": [
    { "name": "SmartShunt", "mac": "60:A4:23:91:8F:55", "bindkey": "0df4d0395b7d1a876c0c33ecb9e70dcd" },
    { "name": "SmartSolar", "mac": "60:A4:23:91:8F:56", "bindkey": "0df4d0395b7d1a876c0c33ecb9e70aea" }
  ]
}
```

- **Encryption key:** VictronConnect → device → Settings → Product info → enable *Instant readout via Bluetooth* → *Show* encryption data. While VictronConnect is connected to a device it stops advertising, so disconnect the app.
- **Device type** (SmartShunt/BMV, SmartSolar/BlueSolar MPPT, Orion Smart/XS, Phoenix inverter, Inverter RS, Multi RS, VE.Bus, Blue Smart charger, Smart BatteryProtect, Smart Lithium, Lynx Smart BMS, DC energy meter) is detected from the advertisement.
- **`feedDashboard`** (default on): the first battery monitor (else Lynx BMS / VE.Bus / Smart Lithium) supplies battery SOC/voltage/current/power/time-to-go, solar chargers' PV power and yield are summed — into the same keys a GX device would fill, so the Energy dashboard works without one. If a GX source (MQTT/VRM) is writing those keys, it wins.
- **Host requirements:** `bluetoothd` running; the user LSH runs as must be allowed to use BlueZ on the system bus (Debian: `sudo usermod -aG bluetooth <user>`, then re-login / restart LSH).
- Settings → Energy → **LSH BLE** edits this section and shows each device's last reading time or decode error (e.g. a wrong key).
- The decoder (`src/lsh-ble.js`) is ported from [esphome-victron_ble](https://github.com/Fabian-Schmidt/esphome-victron_ble) by Fabian Schmidt and is licensed **GPL-3.0-or-later** like the original.

### LAN scan (tool module `lsh-lan`)

Settings → System → **LAN scan** finds what's on the LSH host's local network: IP, MAC + vendor (IEEE OUI via `oui-data`), names from reverse DNS, Bonjour/mDNS (`multicast-dns`) and UPnP/SSDP, open ports, HTTP fingerprints (Shelly, Hue, Sonos, Loxone, ESPHome, Home Assistant, Node-RED, …) and the LSH integration that would connect each device. Click a device for a deep dive: ~120 common ports, banners, HTTP headers, TLS certificates, mDNS TXT records, UPnP description, latency.

No configuration. It's a *tool module* (listed in `src/tool-modules.js`): never started at boot and not auto-installed — the page's **Install module** button fetches it and its two npm packages the first time. Scans only the host's own IPv4 LAN(s) (narrowed to /24; Docker, VPN and Tailscale interfaces are skipped), using TCP connects and an ARP sweep — no root needed.

### CAN bus scan (tool module `lsh-can`)

Settings → System → CAN bus scan listens to a CAN bus **without transmitting** and lists every frame ID (rate, length, changing bytes, last payloads), guesses the protocol — NMEA 2000 / Victron VE.Can, SAE J1939, CANopen, or the battery "CAN-bus BMS" protocol (Pylontech-style, 0x351/0x355/0x356) — and decodes what it recognises (battery voltage/current/SOC, position, heading, engine speed…). NMEA 2000 address claims name the manufacturer of each node.

Sources: **SocketCAN** interfaces via `candump` (`sudo apt install can-utils`; the interface must be up — `sudo ip link set can0 up type can bitrate 250000 listen-only on`) and **SLCAN** USB adapters (CANable, USBtin) via `serialport`, opened listen-only. On the **Arduino VENTUNO Q** the STM32H5 runs Arduino's CANnectivity firmware (gs_usb, USB `1209:ca01`), so its three CAN-FD ports appear as `can0`–`can2` and are labelled "VENTUNO Q CAN-FD 1–3". Decoders are tested against frames built from the specs (`test/lsh-can-scan.test.js`), not against a live bus yet.

### Modbus scan (tool module `lsh-modbus`)

Settings → System → Modbus scan finds Modbus devices **read-only** (function codes 1–4 and 0x2B only):

- **Modbus TCP** — sweeps this host's /24 for port 502 (or scans the hosts you enter) and probes unit IDs (default 1, 2, 3, 100, 126, 247, 255, 0; any list/range such as `1-10,100`).
- **Modbus RTU** — RS-485 through a USB adapter (`serialport`), any baud / parity, unit IDs 1–247 (about a minute for a full sweep).

A unit counts as present when it answers at all (data or a Modbus exception other than the gateway "no device" ones). Identification: FC 0x2B device identification, **SunSpec** (manufacturer, model, serial, model list), **Victron GX** (unit 100: serial + battery V/A/W/SOC), **Eastron SDM-style** energy meters (float32 input registers) and **Huawei SUN2000**. Each device opens a register explorer (holding/input registers, coils, discrete inputs) showing u16 / i16 / hex / ASCII / u32 / float32. `node scripts/modbus-simulator.js [port]` serves a SunSpec inverter, a meter, a Victron GX and an exception-only unit for testing.

### `modbusEmu` — Modbus device emulator

LSH answers Modbus queries like a real device, so a PLC, SCADA system, Loxone, an inverter or any Modbus master can read LSH values as registers. Settings → Controllers & Buses → Modbus emulator edits the map and applies it live (no restart).

```json
"modbusEmu": {
  "enabled": true,
  "devices": [{
    "id": "plc", "name": "LSH to PLC", "transport": "tcp", "port": 1502, "unitId": 1,
    "registers": [
      { "table": "holding", "address": 0, "type": "i16", "source": "victron/battery/current", "scale": 10, "label": "Battery current ×10" },
      { "table": "input",   "address": 0, "type": "f32", "source": "openweather/weather/temperature" },
      { "table": "holding", "address": 10, "type": "u16", "value": 0, "writable": true, "command": "shelly/relay1/switch" }
    ]
  }]
}
```

- **Transports:** Modbus TCP (`port`, default 1502 — 502 needs root or an iptables redirect) or RTU slave on RS-485 (`transport: "rtu"`, `serialPort`, `baud`, `parity`; needs the module's `serialport` dep).
- **Registers:** `table` holding / input / coil / discrete; `type` u16, i16, u32, i32, f32, string (`length` registers), bool; 32-bit `wordOrder` `be` (AB CD) or `le` (CD AB); `source` = an LSH store key (`<device key>/<sensor>`) or a constant `value`; raw = value × `scale`.
- **Unmapped registers** read as 0, or exception 2 with `strict: true`. FC 0x2B device identification answers vendor "LSH" and the device name.
- **Writes** (FC 5/6/15/16) are refused unless the register is `writable`; a write is stored, published as `modbus-emu/<id>/<table>/<address>` (usable in flows) and, with `command`, sent to that LSH device sensor (value ÷ scale).
- **Templates:** Eastron SDM630 and SDM120 meter maps (input registers, float32) — e.g. to present a meter that LSH reads from elsewhere to an inverter's export limiter. Check the inverter's expectations before relying on that for export control.

### `manuals` — device manuals (on demand)

Settings → System → Device manuals lists installation manuals for Z-Wave modules (FIBARO, Qubino, Shelly Qubino). The PDFs live in a **private** GitHub repository (`dagoomax/lsh-manuals`, with an `index.json` of model, source and SHA-256) — not in this repo and not on the host. A manual is downloaded only when opened, verified against its checksum and cached in `persist/manuals/` for offline use ("Remove local copy" deletes it).

```json
"manuals": { "githubToken": "github_pat_…", "repo": "dagoomax/lsh-manuals" }
```

Access is either a **read-only deploy key** — `persist/manuals-deploy-key` (or `manuals.sshKey`), registered on the repo with `gh repo deploy-key add persist/manuals-deploy-key.pub -R dagoomax/lsh-manuals`; files then come over git (blobless clone, each file fetched when first opened) — or a fine-grained token with **Contents: read-only** on that repository (`modules.githubToken` / `GITHUB_TOKEN` as fallbacks).

### Wiring emulator (Settings → System)

A wiring assistant and circuit emulator for Z-Wave in-wall modules, converted from the manufacturers' installation manuals (manuals themselves: see `manuals`). Devices: FIBARO Single Switch 2 (FGS-213), Double Switch 2 (FGS-223), Dimmer 2 (FGD-212, 2- and 3-wire), Roller Shutter 3 (FGR-223, standard and built-in-driver blinds), Shelly Qubino Wave 1PM and 2PM, and the SmartBob SM-LITE-1616R DIN-rail controller (24 V inputs, potential-free relays, blind pair, contactor for loads over 2500 W, DS18B20 sensors on 1-Wire) — 19 diagrams in all.

- **Assistant** — the manual's diagram drawn wire by wire with what each terminal is for, plus the device's limits (load, fuse, wall box, cable length) and rules.
- **Practice** — wire it yourself by clicking connection points, then *Check wiring* (lists missing and wrong connections) and switch the power on: wall switches and Z-Wave commands drive the module, lamps light (dimmed in 2-wire or 3-wire mode), blind motors run to their limits, and mistakes show up — a short trips the breaker; live on N, Sx on live/neutral, an output wired to neutral, a missing neutral or earth are reported.

- **Drawing** — in practice mode wires are drawn: click a point, click empty space for each bend (grid-snapped, right angles), click the end point; pick the conductor colour (brown / black / grey / blue / green-yellow) and the emulator warns when it doesn’t match what the wire carries.
- **Connectors** — WAGO-style connectors from the palette: 221-2411 inline (1:1), 221-412 (2), 221-413 (3), 2273-204 (4, push-in, solid only), 221-415 (5) — or equivalents. Drag them anywhere; one conductor per port, all ports joined. **Real wall box** mode treats the incoming cable as one L / N / PE conductor each, so the assistant puts the right connector wherever a conductor feeds more than one wire, and warns when you don’t.
- **Info** — the ℹ button explains the modes, colour legend, controls, what is checked and where the data comes from (also in the wiki: Wiring-Emulator).
- **Enlarge** — ⤢ opens the emulator full-screen with its controls and side panel; scroll to zoom, drag the background to pan, Esc closes (or cancels a wire being drawn first).
- **Tools & materials** — checklist of what you need to mount the module (voltage tester, lock-out, VDE screwdrivers, stripper, ferrules, deep box…) and the materials for the real-box build, including connector counts.

The diagram data and circuit engine are in `react-dashboard/src/components/settings/wiring/` (`devices.js`, `sim.js`); `test/wiring-sim.test.js` checks every diagram and the failure cases. It's a practice tool — always follow the manual and local regulations, and leave mains work to a qualified electrician.

### `solaredge`

```json
"solaredge": {
  "siteId": "1234567",
  "apiKey": "ABCDEFG..."
}
```

Polls the SolarEdge cloud API every 15 minutes (API rate limit). Data appears on the **SolarEdge** dashboard card.

### `solaraccelerator`

```json
"solaraccelerator": {
  "host": "192.168.1.90",
  "port": "",
  "password": ""
}
```

Reads a **Deye-family hybrid inverter** (the SUN-12K-SG04LP3 family and similar) straight from a **Solar Accelerator Connect** gateway on the local network — an ESP32 that speaks Modbus RTU to the inverter and serves a flat JSON snapshot over HTTP. No cloud, no API key; `password` is only needed if one was set in the gateway's own setup wizard (portal user is always `admin`).

Ported from [aLAN-LDZ/solaraccelerator_connect_ha](https://github.com/aLAN-LDZ/solaraccelerator_connect_ha), a Home Assistant custom component for the same gateway — register addresses, bit masks, and the retry/tolerance behavior below come from that project's documented wire protocol (stated there as confirmed against real hardware), not guessed. **Untested against a real gateway from this codebase** — verified with a scripted fake-gateway harness covering every read/decode/write path (including the bitfield read-modify-write math against a real captured register value from that project's own docs), but nobody has run this specific client against physical hardware yet.

**Readings** — the full catalog of ~100 metrics that project's Home Assistant integration exposes: PV strings, battery, grid, load, per-phase output, current-transformer readings, temperatures, and day/total energy counters (`sensorType: 'energy'`, matching Victron's own kWh counters so they behave the same in Graphs/history). Feeds the **Energy tab**'s flow diagram too — pick "Solar Accelerator" as the source for Solar/Battery/Grid/Loads from the sources picker (gear icon) once it's reporting data. A metric the gateway adds later (new firmware, different inverter model) still shows up immediately with a humanized name, same fallback approach as `vitodens`.

**Controls** — write-capable, all ported from that project's register map: work mode (Selling First / Zero Export To Load / Zero Export To CT), max charge/discharge current, PV production limit, grid export/peak-shaving limits, grid peak-shaving on/off, and the full 6-slot Time-of-Use schedule (time, power, SOC target, charging source per slot). Two registers pack multiple settings into shared bits (peak-shaving alongside three other flags; each TOU slot's charging source alongside a "sell" flag) — writes to these go through read-modify-write and are **refused outright** if the current register value isn't known yet, rather than guessing and risking the other bits.

Polling interval isn't a setting here either, same reasoning as `vitodens`'s rate limit but for a different cause: the gateway reports its own Modbus poll interval (`poll_interval_ms`) and this client matches it automatically — polling faster just re-reads the same RAM snapshot, slower loses readings. A lost request every so often is treated as normal Wi-Fi flakiness (matching the source project's stated tolerances): a sensor only goes blank after 3 consecutive polls missing that key, and the whole device only reports offline after 3 consecutive failed poll cycles.

### `sofar`

```json
"sofar": {
  "host": "192.168.1.95",
  "port": 8899,
  "serialNumber": "1234567890",
  "slaveId": 1,
  "pollInterval": 10
}
```

Reads a **Sofar Solar K-TLX** grid-tie string inverter directly through its **LSW-3 WiFi data-logger dongle** — no cloud account, no API key. The dongle speaks the "Solarman V5" protocol on `port` (default 8899, rarely changed): a thin proprietary frame wrapping a standard Modbus RTU request/response to the inverter. `serialNumber` is the data logger's own serial (printed on its label / visible in its setup AP page) — not the inverter's serial, and not optional: the dongle validates every request against it. `slaveId` is the inverter's Modbus address (default 1, matches virtually every installation).

Frame layout ported from [jmccrohan/pysolarmanv5](https://github.com/jmccrohan/pysolarmanv5) (the reference implementation many Home Assistant Deye/Sofar/Growatt integrations build on); the register map (addresses, scaling, status/fault enums) ported from [MichaluxPL/Sofar_LSW3](https://github.com/MichaluxPL/Sofar_LSW3)'s `SOFARMap.xml`. **Untested against a real inverter from this codebase** — but cross-checked against a real captured response frame published in that same project's README: the checksum, control code, frame offsets, and Modbus function code all validate cleanly against it, and the decoded values (grid frequency, temperatures, reactive power sign) land in the same range as that project's own independently-captured sample output.

**Readings**: inverter status (enum) and fault code, PV1/PV2 voltage/current/power, output active/reactive power, grid frequency, per-phase (L1/L2/L3) voltage/current, today/total production (kWh), today/total generation time, module/inner temperature, and bus voltage — registers `0x0000`-`0x0027` in one poll. Other Sofar lines (hybrid HYD-xK-ES, three-phase KTL) are known to use different register numbers and are **not** covered by this client.

### `tauronTariff`

```json
"tauronTariff": {
  "enabled": true,
  "markupPlnKwh": 0,
  "vatRate": 0.23
}
```

Tracks **PSE's RCE** (Rynkowa Cena Energii) index — Poland's public day-ahead-market clearing price, published free with no account or API key at `api.raporty.pse.pl` in 15-minute steps. This is the same public index TAURON's **G14dynamic** dynamic tariff settles hourly against, so it's a good live proxy for "what am I paying for electricity right now" without needing TAURON account credentials (there's no public API for those anyway).

Polls once every 30 minutes by default (`pollInterval`, seconds, min 300) — a day-ahead index that PSE republishes once a day, not live telemetry, so anything faster just re-fetches the same rows. Averages the four 15-minute quarters into one rate per hour (PSE's own documented method), then applies `markupPlnKwh` (your supplier's margin per kWh — PSE only publishes the raw wholesale rate) and `vatRate` (default 0.23 = 23%) to approximate a retail price. **This is an estimate, not a bill match** — TAURON's actual invoice also includes distribution charges that vary per contract and aren't published anywhere in fetchable form.

Exposes a `tauron-tariff/pl` device (`currentPrice` in PLN/kWh, `currentPriceRce` the raw PLN/MWh market rate) and feeds the Energy tab's electricity-cost reading plus a per-hour "Solar Gain" chart next to the EV charging card (today's estimated PLN earned from solar production, hour by hour, using the same cumulative yield counter the Daily Production chart already uses). Configurable from **Settings → Energy → Electricity Tariff**, alongside the existing fixed peak/off-peak `tariff` windows (a separate, older feature — the two are independent and can both be set).

### `smartthings`

```json
"smartthings": {
  "clientId": "your-oauth-client-id",
  "clientSecret": "your-oauth-client-secret",
  "token": "",
  "deviceIds": [],
  "webhookUrl": "",
  "webhookSecret": ""
}
```

Leave `deviceIds` empty to discover all devices. Or supply a list of device UUIDs to limit discovery.

**Auth — OAuth (recommended).** SmartThings Personal Access Tokens created after Dec 2024 expire every 24 hours, so LSH uses OAuth with automatic refresh instead:

1. One-time, create an OAuth app with the [SmartThings CLI](https://github.com/SmartThingsCommunity/smartthings-cli) (needs any valid PAT, a 24 h one is fine): `smartthings apps:create` → *OAuth-In App* → redirect URI `https://lsh-callback.invalid/callback` (SmartThings rejects localhost redirects; the auth script uses a paste-the-URL flow instead), scopes `r:devices:* x:devices:* r:locations:*`. Note the client id + secret.
2. Put `clientId`/`clientSecret` in `config.json` and run `node scripts/smartthings-auth.js` — it prints an authorization URL, catches the redirect, and saves the token pair to `persist/smartthings-oauth.json`.
3. Restart LSH. The client refreshes the access token automatically before expiry and persists the rotated refresh token, so no further manual steps. (The refresh token only dies after 30 days *unused* — i.e. if LSH is off that long — in which case re-run step 2.)

**Auth — PAT (legacy).** A `token` from [account.smartthings.com/tokens](https://account.smartthings.com/tokens) still works, but only pre-2025 tokens are long-lived.

**Bearer token export.** With OAuth configured, LSH writes the current access token to `persist/smartthings-token-latest.txt` on startup and every 24h after — handy for pasting into `curl`/tools outside LSH without digging through `persist/smartthings-oauth.json`. Read it back via `GET /api/settings/smartthings-token` (also shown on the Settings page, under the Aeotec 360 Camera section).

**Webhook (optional, push updates).** The main integration polls every 10s; `POST /api/webhooks/smartthings` is for lower-latency push updates from a SmartThings Rule's HTTP-request action instead of waiting on the next poll. This route is unauthenticated (SmartThings' servers call it, not a logged-in browser) and internet-reachable if you've exposed LSH — so it's rejected outright unless `webhookSecret` is set. Configure the same value on both sides: `smartthings.webhookSecret` in `config.json`, and either an `X-Webhook-Secret` header or a `?secret=` query param on the SmartThings-side HTTP action.

### `vitodens`

```json
"vitodens": {
  "clientId": "your-oauth-client-id",
  "installationId": "",
  "gatewaySerial": "",
  "deviceId": "",
  "label": "Boiler",
  "pollInterval": 120
}
```

Integrates a Viessmann ViCare-connected heating system (Vitodens boilers, and other ViCare-connected Viessmann systems — the API is model-agnostic) via Viessmann's cloud IoT API. This is the one client for it — an older, separate `vicare` client (fixed sensor list, different API domain) was merged into this one; see the `vicare` note above if you're migrating from it.

`installationId`/`gatewaySerial`/`deviceId` may be set partially — e.g. just `deviceId` on a multi-installation account — and whatever's given narrows auto-resolution instead of being ignored; leave all three blank to auto-resolve everything. `pollInterval` (seconds, default 120) trades responsiveness against Viessmann's documented ~1450 calls/day account-wide limit — lower it only if you have headroom.

Leave `installationId`/`gatewaySerial`/`deviceId` empty to auto-resolve the first installation/gateway/device on the account (the normal case — one boiler, one account). Set them explicitly only for a multi-installation account.

**Auth — OAuth2 + PKCE (public client, no secret).**

1. One-time, register a client at the [Viessmann Developer Portal](https://app.developer.viessmann.com/) (log in with your ViCare app account) → *Your clients* → *Add* → redirect URI `https://lsh-callback.invalid/callback` (any registered HTTPS redirect works; it doesn't need to resolve — the auth script uses a paste-the-URL flow, same trick as the SmartThings integration). Note the Client ID.
2. Put `clientId` in `config.json` and run `node scripts/vitodens-auth.js` — it prints an authorization URL, and saves the token pair to `persist/vitodens-tokens.json`.
3. Restart LSH. The client refreshes the access token automatically (access tokens last ~1h) and persists the rotated refresh token.

**Sensors are discovered dynamically**, not hardcoded — every poll (60s) reads whatever "features" the installation actually reports and registers/updates sensors for them, since the exact feature set varies by boiler model and firmware. Common ones (boiler/DHW/room temperature, burner state, operating mode, outside temperature) get a friendly display name; anything else falls back to a humanized version of its raw Viessmann feature name (e.g. `heating.circuits.0.heating.curve`). Writable features are controllable from the dashboard the same way — again driven by whatever `commands` the API itself reports for that feature, never a guessed command shape, since this controls real heating hardware. Three shapes are recognized (verified against a real captured Vitodens API response, not guessed):

- A single **numeric** command param (e.g. DHW target temperature) → a slider, `min`/`max` from the feature's own constraints.
- A single **string** command param (e.g. operating mode: `standby`/`dhw`/`dhwAndHeating`/…) → a free-text field — check the feature's own `commands.<name>.params.<param>.constraints.enum` (via the API directly, or a Flow) for the exact valid values, since there's no dashboard enum-picker for these yet.
- A zero-parameter **`activate`/`deactivate`** command pair (e.g. DHW one-time charge) → an on/off toggle.

Anything else (multi-parameter commands like a heating curve's shift+slope, or a schedule object) stays read-only rather than risk issuing a partial or wrong command to real heating hardware.

### `matter`

```json
"matter": {
  "bridge": {
    "enabled": true,
    "port": 5540,
    "passcode": "",
    "discriminator": ""
  },
  "controller": {
    "enabled": true
  }
}
```

Matter/Thread support, in both directions — enable either section independently, or both:

**`matter.bridge`** exposes LSH's own devices as a single bridged Matter node, so Apple Home, Google Home, Alexa, and SmartThings can all see and control them (the same relationship `homekit` has to HAP, but for Matter). It reuses the exact `homekit` tags every integration client already sets on its devices (see `src/homekit-bridge.js`) — there's no separate `matter`-specific tagging to configure, and no code changes needed in any integration client to bridge a new device once its type is supported. Leave `passcode`/`discriminator` blank to let matter.js generate them (printed to the log and available from `GET /api/matter/bridge/setup` as a manual code + QR payload); set them explicitly to pin a fixed pairing code across restarts, which also lets you print/reuse a physical QR code.

Supported today: on/off switches and plugs, dimmable lights (no colour yet), contact sensors, motion/occupancy sensors, temperature, humidity, illuminance, and window coverings (lift position only, no tilt). Not yet mapped: door locks, thermostats, fans, leak/smoke/CO detectors, light colour/colour-temperature — some of these (door locks especially) have Matter cluster conformance rules that need real hardware to validate rather than guessing, so they're deferred rather than shipped half-verified. A device using an unmapped capability just doesn't get a Matter endpoint for that capability; everything else about it still works normally in LSH.

**`matter.controller`** connects to Matter (including Thread) devices that have already been **commissioned** onto LSH's own controller fabric via `node scripts/matter-commission.js` (a one-time, interactive step per device — see that script's header comment). Matter's multi-fabric model means a device already paired to Apple Home/Google Home/etc. can be commissioned onto LSH too, as an independent additional admin, without leaving its existing ecosystem. A Thread device needs no special handling here beyond already being joined to a Thread mesh via its own Border Router (Apple TV/HomePod mini, or any other) — once on the mesh it's reachable over IP exactly like a Wi-Fi/Ethernet Matter device, since Thread's border router is the thing bridging Thread's radio to IP, not something LSH itself needs to run. Commissioned devices show up in LSH the same way any other integration's devices do, with sensors for whichever of the clusters above they expose.

> Neither direction has been tested against a real Matter controller (phone) or a real third-party Matter/Thread device — verified so far only via matter.js's own local commissioning flow run against LSH's own bridge (see `src/matter-bridge.js` and `src/matter-client.js`'s header comments for what that covered). Please report back what works and what doesn't against real hardware.

### `dyson`

```json
"dyson": {
  "enabled": true,
  "devices": []
}
```

Integrates Dyson's WiFi-connected fans/purifiers/humidifiers (Pure Cool, Pure Hot+Cool, Pure Humidify+Cool, and similar) over **local MQTT** — no cloud calls once set up. Dyson's cordless vacuums (360 Eye/Heurist/Vis Nav) use a completely different cloud protocol and are **not** covered.

**Setup (one-time, offline):**

1. `node scripts/dyson-auth.js you@example.com yourpassword` — logs into your Dyson account (prompts for the one-time code Dyson emails you), then downloads each device's serial/product type and its local MQTT password (Dyson ships it AES-encrypted; the script decrypts it) to `persist/dyson-tokens.json`.
2. Open `persist/dyson-tokens.json` and fill in each device's `"ip"` field with its local IP (check your router's client list) — LSH only ever talks to devices on your local network, never Dyson's cloud, so it needs to know where to find them.
3. Set `dyson.enabled: true` in `config.json` and restart LSH.

`devices` in `config.json` is optional — only needed to override an IP without re-editing `dyson-tokens.json` (`[{ "serial": "...", "ip": "192.168.1.50" }]`).

**Sensors are discovered dynamically** from whatever fields each device's local MQTT status reports (power, fan speed, auto mode, oscillation, night mode, filter life, PM2.5/PM10, VOC, NOx, humidity, temperature, …) — a known-fields table gives friendly labels/units to the commonly-documented ones; anything else falls back to its raw field name, same approach as `vitodens` above. Power, fan speed, auto mode, oscillation, and night mode are controllable from the dashboard.

> This integration is built from the community-documented (reverse-engineered) Dyson local protocol — Dyson publishes nothing official — and hasn't been run against real hardware in this repo. If a field looks wrong or a device won't connect, that's the most likely reason; check the actual MQTT payloads (e.g. with the MQTT Explorer page) against `src/dyson-client.js`'s `KNOWN_FIELDS` table.

### `loxone`

```json
"loxone": {
  "host": "192.168.1.10",
  "port": 80,
  "username": "admin",
  "password": "secret"
}
```

Connects via the Loxone WebSocket API. All controls appear as device cards on the dashboard.

### `loxoneWeather`

```json
"loxoneWeather": {
  "port": 6066,
  "lat": 50.2649,
  "lon": 19.0238,
  "asl": 266,
  "name": "Katowice",
  "country": "PL",
  "timezone": "Europe/Warsaw"
}
```

Emulates the Loxone Weather Service (`weather.loxone.com:6066/forecast/`) using Open-Meteo as the data source, so a Miniserver with no internet route to Loxone's real cloud service (or one you'd rather not depend on) can still get hourly weather. Requires a DNS override on the Miniserver's network pointing `weather.loxone.com` at this host — LSH just answers on port 6066 with plain HTTP, no TLS. Forecast is cached for 30 minutes; the Miniserver itself only polls once an hour (and after every reboot/program upload). **Not verified against a real Miniserver** — `src/loxone-weather-server.js`.

### `loxoneOut`

```json
"loxoneOut": {
  "host": "192.168.1.10",
  "port": 80,
  "username": "admin",
  "password": "secret",
  "mappings": [
    { "storeKey": "battery/soc", "virtualInput": "VI1" },
    { "storeKey": "solar/power",  "virtualInput": "VI2" }
  ]
}
```

Pushes live store values to **Loxone Virtual Inputs** via HTTP GET (`/dev/sps/io/<virtualInput>/<value>`) with Basic auth. Updates are sent within 200 ms of any store change, making it a low-latency alternative to polling.

- `storeKey` — the DataStore key to watch (e.g. `battery/soc`, `solar/power`)
- `virtualInput` — the name of the Loxone Virtual Input (as configured in Loxone Config)

### `satel`

```json
"satel": {
  "host": "192.168.1.100",
  "port": 7094,
  "armCode": "1234",
  "zoneCount": 64,
  "zoneNames": { "1": "Front Door", "2": "Back Door" },
  "zoneTypes": { "5": "motion", "8": "contact", "16": "none" },
  "partitions": [1],
  "partitionNames": { "1": "House" },
  "shutters": [
    { "up": 10, "down": 11, "name": "Living Room" },
    { "id": 5, "up": 12, "down": 13 }
  ]
}
```

Zones are classified as **motion** or **contact** sensors from their name — `RUCH`/`PIR`/`MOTION`/`CZUJKA`/`CZUJNIK` → motion, `OKNO`/`DRZWI`/`BRAMA`/`DOOR`/`WINDOW`/`CONTACT`/`REED`/`KONTAKTRON` → contact — overridable per zone with `zoneTypes` (`"motion"`, `"contact"`, or `"none"` to keep a zone out of HomeKit). This drives both the HomeKit characteristic and the live reading shown on the dashboard: a PIR shows **Motion / Clear**, a reed switch **Open / Closed**; an unclassified zone keeps a generic violation (**Yes / No**) and is not exposed to HomeKit. The same applies to physical `inputs` via `inputTypes` — system/trouble inputs (battery, AC mains, GSM, …) don't match the name patterns and stay plain state readings.

**Roller shutters** (`shutters`) are each wired to a pair of panel outputs — `up` drives the shutter open, `down` drives it closed — and exposed as a single **WindowCovering in HomeKit** (and a cover tile on the dashboard) with open / close / stop. Each entry is `{ up, down, name? , id? }`; `id` defaults to the 1-based position in the list. State is kept in sync from the live output states the panel reports (up output on → opening, down on → closing, both off → stopped); there is no position feedback, so the open/closed state settles to the last direction that ran. These are Satel roller-shutter output **types** (monostable, panel-interlocked), not plain bistable relays — open/close are a single "set output" pulse and the panel runs the blind for its programmed travel time, while `stop` clears the running output (turning it off halts the motor immediately — a re-pulse would not). A shutter's name falls back to its `up` output's panel name, then `Shutter N`; override per shutter with `name` or the `shutterNames` map. The `up`/`down` outputs can also still be listed in `outputs` to expose them individually, but usually you'd leave them out and control the shutter instead.

Speaks the Satel INTEGRA binary TCP protocol. Zone, output, and partition **names are downloaded from the panel automatically** on connect (via the `0xEE` read-name command, decoded as CP1250 so Polish characters survive). The `zoneNames` / `outputNames` / `partitionNames` maps are therefore optional — set an entry only to **override** the name stored in the panel; anything you leave out falls back to the panel name, then to `Zone N` / `Output N` / `Partition N`.

### `unifi`

```json
"unifi": {
  "host": "192.168.1.1",
  "apiKey": "",
  "username": "",
  "password": "",
  "ringPollInterval": 3,
  "createStreams": true,
  "streamQuality": "high",
  "sirenDuration": 10
}
```

Two API modes, selected by which credentials are set:

- **`apiKey`** (preferred) — the official **Protect Integration API** (`/proxy/protect/integration/v1`). Create the key in the Protect web UI under **Settings → Control Plane → Integrations** (requires UniFi Protect 5.3+). Doorbell rings, camera motion, and sensor open/close arrive in real time over the `/subscribe/events` WebSocket (auto-reconnects with backoff); temperature/humidity/battery are reconciled by a 30 s poll. `ringPollInterval` is ignored in this mode.
- **`username`/`password`** (legacy fallback) — the private cookie-login API (`/proxy/protect/api`). Doorbell rings are detected by polling `lastRing` every `ringPollInterval` seconds (default 3); sensors poll every 30 s. Use only if your console cannot issue an Integration API key.

With an **`apiKey`** LSH also uses the rest of the Protect 6.x public API (`src/unifi-protect-client.js`):

| Feature | What LSH does |
|---|---|
| **Live video** | Reads each camera's RTSPS stream (`/cameras/{id}/rtsps-stream`) and gives it to HomeKit and the RTSP proxy — UniFi cameras get live view, not just snapshots. A missing stream is created on the console (quality `streamQuality`, default `high`); `"createStreams": false` never changes the console. Protect's `?enableSrtp` suffix is dropped for ffmpeg. |
| **Live device state** | `/subscribe/devices` WebSocket: sensor temperature / humidity / light / battery / open-close, floodlight and siren state update immediately (the 30 s poll stays as a safety net). Both WebSockets send a ping every 3 min — the console's proxy drops idle tunnels after 10 min. |
| **Smart detections** | `smartDetectZone` / `smartDetectLine` events → per-camera `person`, `vehicle`, `animal`, `package` sensors (for each type the camera supports), back to 0 when the event ends (or after 60 s). |
| **SuperLink sensors** | USL Entry, Motion, Environmental, glass break… paired to a SuperLink Gateway are ordinary `/sensors` (`"type": "USL-…"`). Besides the UP Sense readings they get `leak` (mount type *leak*, or a leak timestamp; `sensorWaterLeak` events; HomeKit leak sensor), `tamper` (`sensorTamper`) and `signal` (dBm). A leak-mounted Environmental reports no temperature / humidity / light, so those aren't registered. |
| **Floodlights** | `/lights` → device with `switch` (forces the light on / off) and PIR `motion`; HomeKit light + motion sensor. |
| **Sirens** | `/sirens` → `siren` toggle (play for `sirenDuration` s — 5, 10, 20 or 30, default 10 — / stop). |
| **Relays** | `/relays` → one toggle per output (`output<n>`). |
| **Alarm Manager** | `POST /api/unifi/alarm/<triggerId>` fires a Protect Alarm Manager webhook trigger (for flows / Loxone). |

Sirens and relays are marked **sensitive**: MCP bots can only switch them with *Allow locks, alarm, gates and doors*. Tested against `node scripts/unifi-protect-simulator.js 7443` (`"host": "127.0.0.1:7443", "apiKey": "simkey"`; `test/unifi-protect.test.js`) — not yet against a real console.

### `onboarding` (welcome city guide)

```json
"onboarding": {
  "enabled": true,
  "city": "katowice",
  "welcome": "Hi! Trams stop 3 minutes away…",
  "lat": 50.2268, "lon": 18.9897,
  "sections": { "transport": true, "restaurants": true, "places": true },
  "extras": [{ "name": "Piekarnia", "category": "restaurant", "note": "Breakfast", "lat": 50.227, "lon": 18.99 }]
}
```

A welcome guide on the dashboard for guests and new residents: a card on the home view (the nearest few of each) and a **Guide** view in the dashboard menu, with getting around, restaurants and places to visit, nearest first, each with a Google Maps route link and a walking time for anything within 3 km. Settings → **Onboarding** (`src/routes/guide.js`). Distances are measured from `lat`/`lon`, or the weather location (`openweather.lat/lon`) when those are empty. `extras` are the host's own tips, shown first.

- **Katowice** ships as a checked guide (`src/city-guides/katowice.js`, October 2026): Transport GZM tickets and apps, the AP airport line, trains, Metrorower, taxis; the four MICHELIN Guide 2026 restaurants in Katowice; 11 sights with OpenStreetMap coordinates. It's in Polish and English (other languages get English).
- **Generate with Claude** writes a guide for any other city. LSH's Claude (the Anthropic API key from Settings → Claude Code) researches it with web search and returns structured JSON (`src/guide-generator.js`). Before it's kept in `persist/city-guides/gen-<city>.json`, the result is checked: links are http(s) only, coordinates must be within 60 km of the centre, text lengths are capped and control characters removed. The job runs in the background (`POST /api/guide/generate`, `GET /api/guide/generate/:job`).

### Managed Instances (several LSH sites from one)

Settings → **Managed Instances** manages other LSH instances from this site, each through its own REST API (`src/locations.js`, `src/routes/locations.js`). No `config.json` section: the list lives in `persist/locations.json` (mode 600, tokens in plain text like `persist/api-tokens.json`, never returned by the API); `siteName` in `config.json` names this site for the instances and panels that manage it.

- **Pairing:** give the instance's admin login once. This site signs in, asks the instance for an API token named `LSH hub: <this site>`, keeps only that token and signs out. Or paste an API token made on the instance (Settings → Security → API tokens).
- **Inherited role:** this site's users act on every managed instance with their role here. Viewers can read (`GET`), admins can also send commands. **Open** gets a one-time link (60 s) from the instance that signs the browser in to its dashboard as `<user>@<hub>` with that role, for 12 h, without the location's password.
- **Overview:** online / offline / token rejected, version, uptime, device count and platforms that are down, from each instance's `GET /api/site/summary` (older LSH: the device count only).
- **Devices:** each instance's devices with on/off switches, through the hub.
- **Removing** an instance also revokes this site's token on it.
- **Nesting:** an instance can manage instances of its own.

| Endpoint (API paths keep the `locations` name) | |
|---|---|
| `GET /api/locations`, `GET /api/locations/overview` | the list (no tokens), live summaries |
| `POST /api/locations` | `{ name, url, insecure, username, password }` (pairing) or `{ name, url, insecure, token }` |
| `PATCH /api/locations/:id`, `DELETE /api/locations/:id?revoke=1` | edit, remove (and revoke) |
| `POST /api/locations/:id/open` | one-time sign-in link to the instance's dashboard |
| `ALL /api/locations/:id/api/<path>` | the instance's `/api/<path>` with this site's token. Account, token, terminal and Claude Code endpoints are blocked |

Every LSH also answers `GET /api/site/summary`, `POST /api/auth/handoff` (a managing site's API token only) and `GET /api/auth/handoff/:code` (public, single use).

The standalone **Managed Instances** panel (private repo `dagoomax/lsh-panel`) is an LSH client for the same API: sign in with your LSH user on a site and manage it and its instances from one page.

### `atios`

The Atios SmartCore (DIN-rail Matter controller with a DALI-2 bus, 12 relays and 12 inputs) over its local web API, the one Atios' own Home Assistant integration uses (`src/atios-client.js`, uses `ws` for the bus monitor). Configure it in Settings → Lighting & Switches → **Atios SmartCore** with its IP.

```json
"atios": { "host": "192.168.1.80", "pollInterval": 30 }
```

| Key | Default | Description |
|-----|---------|-------------|
| `host` | — | SmartCore IP or host name |
| `pollInterval` | `30` | Seconds between reads of every lamp's level (QUERY ACTUAL LEVEL) |
| `monitor` | `true` | Follow the bus monitor WebSocket (`ws://<host>/`) for buttons, sensors and changes made by other controllers |
| `lights` | — | Short addresses to use when the commissioning (NVM) list can't be read |

Devices come from the commissioning stored in the SmartCore (`/api/dali/nvm`):
- `atios/all` — the whole bus: `switch`, `level` (%), `scene` (0–15), `ipInterface`.
- `atios/l<address>` — each DALI lamp: `switch`, `level`, `online`; colour lamps (DT8 with RGB channels) also `color` (`hue`, `saturation`) and, with a fourth channel, `white`. HomeKit light. On = GO TO LAST ACTIVE LEVEL, level = direct arc power (1–254 mapped linearly to 1–100 %).
- `atios/g<group>` — each DALI group: `switch`, `level`, `scene` (as last set from LSH).
- `atios/in<address>` — each DALI input device: `button<n>` (last event: pressed, released, short press, double press, long press…), `button<n>Pressed`, `occupancy<n>` (HomeKit motion), `light<n>` (raw 0–1023), `event`.

Buttons, sensors and live updates need **DALI IP Interface** on (SmartCore web UI → System → DALI). The monitor socket serves one client — Home Assistant's Atios integration or a second LSH would take it over. The SmartCore's own relays and inputs have no local API; pair the SmartCore with LSH's Matter controller for them.

**Without hardware:** `npm run sim:atios` simulates a full DALI line on port 8907: 64 lamps in 8 groups (the eighth lamp of each group is RGBW), plus a button panel and a sensor per group (`npm run sim:atios -- <port> <lamps>` for another port or a smaller line), then `"atios": { "host": "127.0.0.1:8907" }`. `test/atios.test.js` runs the client against it. Not yet tested against a real SmartCore.

### `helvar`

```json
"helvar": {
  "host": "10.254.1.1",
  "port": 50000,
  "fade": 1,
  "pollSeconds": 30,
  "sensorSeconds": 5
}
```

**Helvar** lighting (DALI, Digidim, Imagine) through a Helvar router (905, 910, 920, 950) and **HelvarNet**, the router's Ethernet I/O protocol: TCP port 50000, ASCII messages (`>V:2,C:13,G:17,L:60,F:9000#`). No login. Settings → **Helvar** tests the connection, saves and starts the module live (`src/helvar-client.js`, its own process).

LSH discovers what's programmed in Designer: the workgroup's routers (`C:108`), every subnet's devices (`C:100`), groups (`C:165` / `C:164`) and scene names (`C:166`).

| Device | Sensors |
|---|---|
| `helvar/group-<n>` | `switch`, `level` (Direct Level, `C:13`), `scene` (recall by `3`, `2.5` = block 2 scene 5, or the scene's name, `C:11`), `lastScene` (`C:109`), `power` (W, `C:161`). HomeKit light |
| `helvar/<c>_<r>_<s>_<d>` (ballasts, dimmers, relays) | `switch`, `level` (`C:14`), `power` (W), `fault` (lamp failure / missing / faulty from the device state). HomeKit light |
| Multisensors (312, 320, 321) | `motion` (`C:151`), `lux` (light level %, `C:150`). HomeKit motion |
| 444 Mini Input Unit | `input1` … `input8` |

Panels, buttons and IR receivers aren't shown. `fade` is the fade time in seconds for LSH's commands (sent in 1/100 s). Cluster and router come from the 3rd and 4th octets of each router's IP (`cluster` / `router` override them). Changes made from panels, sensors and schedules arrive at once when **Push Messages** is True in Designer (root node → HelvarNet); without it LSH sees them on the next poll (loads and groups every `pollSeconds`, sensors every `sensorSeconds`). Tested against `node scripts/helvar-simulator.js` (`test/helvar.test.js`), not yet against a real router.

### `unifiAccess`

```json
"unifiAccess": {
  "host": "192.168.1.1",
  "apiKey": ""
}
```

Connects to **UniFi Access**'s local Developer API (a separate token from UniFi Protect above, even on the same console): port `12445`, one Bearer token. Create it in the Access app: **Settings → General → Advanced → API Token** (older versions: Settings → Security → Advanced), with the door, device and system-log permissions. Settings → **UniFi Access** saves it and starts the module live (`src/unifi-access-client.js`, its own process).

Every door becomes a device `unifiAccess/<door id>`:

| Sensor | What it does |
|---|---|
| `contact` | Door position sensor (DPS) open / closed; empty when the door has none |
| `lock` | Lock relay. **unlock** = one remote unlock (logged as actor "LSH"), **lock** = `lock_now` (ends a temporary unlock and the unlock schedule). HomeKit lock |
| `doorbell` | 1 while an intercom / reader on that door is ringing (`access.remote_view`), back to 0 when it's answered, declined or times out |
| `keepUnlocked` / `keepLocked` | Lock rules `keep_unlock` / `keep_lock`; off = `reset` |
| `unlockFor` | Unlock for N minutes (1–480, lock rule `custom`) |
| `setRule` | Any lock rule by name: `keep_lock`, `keep_unlock`, `custom:15`, `reset`, `lock_early`, `lock_now` |
| `lockRule`, `lockRuleEnds` | The current rule (`schedule`, `custom`, …) and when it ends |
| `lastAccess` | Who opened it last and how ("Anna · nfc") |

`unifiAccess/system` has `lockdown` and `evacuation` (all doors at once — turning one on releases the other), `doors`, `openDoors` and `readers`. Doors and the system device are **sensitive** (MCP bots need *Allow locks, alarm, gates and doors*). Rings, door position and lock changes, access logs and emergency changes arrive over the notifications WebSocket (`/api/v1/developer/devices/notifications`, Access 1.20.11+); a 30 s poll reconciles everything. Lock rules and emergency need Access 1.24.6+. Tested against `node scripts/unifi-access-simulator.js` (`"host": "127.0.0.1:12445", "apiKey": "simtoken"`; `test/unifi-access.test.js`), not yet against a real console.

### `unifiPlay`

```json
"unifiPlay": {
  "host": "192.168.1.1",
  "apiKey": "",
  "devices": [{ "host": "192.168.1.60", "name": "Patio" }],
  "mqtt": { "certFile": "/home/lsh/unifi-play/client.crt", "keyFile": "/home/lsh/unifi-play/client.key" },
  "pollSeconds": 30
}
```

**UniFi Play**: Ubiquiti's audio line (PowerAmp `UPL-AMP`, PoE Audio Port `UPL-PORT`). Ubiquiti publishes no API for it. LSH uses the two channels the Play app itself uses (protocol as documented by the MIT-licensed ha-unifiplay project):

- **Console** (`host` + `apiKey`: the UniFi OS API key, Control Plane → Integrations): `GET /proxy/apollo/api/v1/devices` gives each device's name, model, firmware, volume, input, streaming service and now playing. Read-only, polled every `pollSeconds`.
- **Each device's MQTT broker** (TLS, port 8883): live state and control: `volume` (0–100), `muted` (volume 0 / restore), `source` (`streaming`, `speakers` = HDMI eARC, `lineIn`, and on the Port also `spdif`, `usb`), `player` (`play`, `pause`, `next`, `prev`) and `locate`. The broker accepts only a client certificate signed by Ubiquiti's CA. **LSH does not ship one**: `mqtt.certFile` / `mqtt.keyFile` point at the files you provide. Without them the devices are read-only. `devices` adds speakers by IP (no console, or a Port the console lists without an address); they need the certificate.

Devices are `unifiPlay/<mac>` with `online`, `playing`, `volume`, `muted`, `source`, `service`, `title`, `artist`, `album`. To play announcements or chimes on them, add them as AirPlay speakers (`airplay`). Tested with a fake console and MQTT broker (`test/unifi-play.test.js`), not on real hardware; a firmware update can change the protocol.

### `shelly`

```json
"shelly": {
  "devices": [
    { "name": "Living Room", "host": "192.168.1.50", "sensorLabels": { "relay_0": "Garden Pump", "relay_1": "Patio Lights" } }
  ]
}
```

Supports Shelly Gen1 (REST `/status`) and Gen2 (REST `/rpc/Shelly.GetStatus`). Auto-detected per device.

`sensorLabels` is optional — without it, multi-channel relays/lights are just auto-numbered ("Switch 1", "Switch 2", …), which says nothing about what's actually wired to each channel. Keyed by the sensor's path (`relay_0`, `light_0_on`, …); check the dashboard or `GET /api/devices` for a device's actual paths. `scripts/shelly-rename-and-export.js` can set these (and the device-level `name` above) from the CLI, then re-export the Loxone XML templates so they pick up the new labels — see that script's header comment for usage.

### `boneio`

```json
"boneio": {
  "host": "192.168.1.100",
  "port": 1883
}
```

Subscribes to `homeassistant/#` on the BoneIO board's local MQTT broker for HA auto-discovery config, then tracks live state via `boneIO/#` topics.

### `dreame`

```json
"dreame": {
  "devices": [
    { "name": "L10S Vacuum", "host": "192.168.1.x", "token": "32-hex-chars", "type": "vacuum" },
    { "name": "Air Purifier", "host": "192.168.1.x", "token": "32-hex-chars", "type": "air_purifier" }
  ]
}
```

Communicates via the Xiaomi miio UDP protocol (port 54321). `type` is `vacuum` or `air_purifier`. Get the token with [Xiaomi Cloud Tokens Extractor](https://github.com/PiotrMachowski/Xiaomi-cloud-tokens-extractor).

### `homey`

```json
"homey": {
  "mode": "local",
  "host": "192.168.1.x",
  "homeyId": "",
  "token": "",
  "pollInterval": 10
}
```

`mode` is `local` (Homey Pro 2023+ or a **Homey Self-Hosted Server**, LAN API) or `cloud` (older Homey Pro, uses `homeyId`). Get a token at **Homey Developer Tools → Personal Access Tokens** (needs the `homey.device.readonly` + `homey.device.control` scopes). `pollInterval` is in seconds.

**Homey Self-Hosted Server (SHS):** run it on the same LAN and use `local` mode with the **host including its HTTP port**, e.g. `"host": "127.0.0.1:4859"` (or `"<lan-ip>:4859"`) — the SHS local API does **not** require an active cloud subscription, unlike its cloud/remote URL. The client targets the modern apiVersion-3 capability endpoint (`PUT /api/manager/devices/device/<id>/capability/<capId>`); note a headless SHS has **no Z-Wave/Zigbee radio**, so physical devices that need one will read/sync but can return `500` on control until paired through a real bridge/radio.

`cloud` mode currently uses the legacy `<homeyId>.connect.athom.com` proxy, which no longer resolves for migrated Homey accounts (`yale_global`/`homeyshs.net`) — prefer `local` mode against the SHS/Pro LAN address.

### `dirigera`

```json
"dirigera": {
  "host": "192.168.x.x",
  "token": "..."
}
```

One-time pairing: press the action button on the hub, then immediately run `node scripts/dirigera-auth.js <host>`. Copy the printed token into config.

### `tradfri`

```json
"tradfri": {
  "host": "192.168.x.x",
  "securityCode": "XXXX-XXXX-XXXX",
  "identity": "",
  "psk": ""
}
```

First run: set `securityCode` from the sticker on the gateway back. The server generates and logs `identity` and `psk` — copy those back into config and remove `securityCode`.

### `hue`

```json
"hue": {
  "host": "192.168.1.x",
  "username": "",
  "pollInterval": 5
}
```

**Philips Hue** via the local bridge (CLIP v1 REST — works on every bridge generation). Pairing: set just `host` — LSH then pairs itself, retrying in the background until someone presses the round link button on the bridge, and saves the key to `persist/hue-auth.json` (0600; re-pairs automatically if the key is later revoked in the Hue app). A `username` in config still takes precedence, or pair by hand with `node scripts/hue-auth.js <bridge-ip>`.

Lights, plugs and Zigbee accessories are **auto-discovered** and polled every `pollInterval` seconds (default 5). Color/white-ambiance lights expose brightness, color temperature and hue/saturation (HomeKit `light-rw`, full color control); smart plugs are switches; Hue motion sensors register as one device with motion + temperature + lux + battery; dimmer switches report their last `buttonevent` and battery.

For development without a bridge, run `node scripts/hue-simulator.js` (a fake bridge on port 8180 with a color light, dimmable light, plug, motion trio and a dimmer switch) and point the config at `"host": "127.0.0.1", "port": 8180, "username": "sim"`.

### `homekitController`

```json
"homekitController": {
  "enabled": true,
  "pollInterval": 60
}
```

**HomeKit accessories → LSH (→ Loxone).** LSH acts as a HomeKit *controller*, the way the Home app does, and pulls third-party HomeKit accessories in as `homekitc` devices. This is the opposite direction to the `homekit` bridge (LSH devices → Apple Home). From there they work like any other LSH device. Loxone reads their state through `/api/loxone/inputs.xml?type=homekitc` (virtual HTTP inputs) and controls them through `/api/loxone/outputs.xml?type=homekitc` (virtual outputs). For push instead of polling, use `loxoneOut` mappings.

Only HomeKit over IP (Wi-Fi/Ethernet) works. BLE and Thread accessories are not supported. A HomeKit accessory accepts one controller: **remove it from the Home app first** (or factory-reset it), then pair it with LSH:

```bash
node scripts/homekit-pair.js                       # list accessories, shows which are ready to pair
node scripts/homekit-pair.js <id> <setup-code>     # pair (code from the label, 123-45-678)
node scripts/homekit-pair.js --remove <id>         # unpair
```

Pairings are stored in `persist/homekit-controller.json`; restart LSH after pairing. Each accessory behind a paired bridge becomes its own device. Every readable characteristic becomes a sensor, and writable ones become controls: on/off and 0/1 states (lock target, active) become toggles, numbers become sliders, colour temperature is converted from mireds to Kelvin, and hue + saturation become one colour control that takes Loxone's composite RGB value. Values arrive by HAP event subscription, and `pollInterval` is a fallback. IP/port changes are followed via mDNS. These devices are never re-exposed through the LSH HomeKit bridge.

For development without accessories, run `node scripts/homekit-accessory-simulator.js` (a fake bridge with a colour bulb, temperature/humidity sensor and lock; setup code `031-45-154`).

### EV chargers

Five integrations register EV chargers as `category: 'ev-charger'` devices, each exposing the same sensor set — `power` (W), `energy` (kWh), `status`, a `charging` toggle (start/stop) and a `currentLimit` range (amps). Whatever chargers you have registered are auto-summed into a new EV node on the energy-flow diagram; no separate source-picker setup is needed.

### `goecharger`

```json
"goecharger": {
  "devices": [
    { "host": "192.168.1.x", "name": "Garage Charger", "ampMin": 6, "ampMax": 32 }
  ]
}
```

**go-eCharger** — local-only, no cloud account. Polls the charger's own HTTP API (`/api/status`) on the LAN every 10 s; current-limit and start/stop commands go through `/api/set`.

### `wallbox`

```json
"wallbox": {
  "email": "",
  "password": "",
  "pollInterval": 30
}
```

**Wallbox** (Pulsar/Commander/Copper) — cloud. Wallbox has no official public API; this follows the endpoints reverse-engineered by the community (pywallbox / home-assistant-wallbox), so treat it as best-effort.

### `easee`

```json
"easee": {
  "username": "",
  "password": "",
  "pollInterval": 30
}
```

**Easee** — cloud, against Easee's official documented API (`developer.easee.com`). The best-documented of the cloud EV integrations here.

### `zaptec`

```json
"zaptec": {
  "username": "",
  "password": "",
  "pollInterval": 30
}
```

**Zaptec** — cloud, OAuth2 password grant against `api.zaptec.com`. Zaptec's charger state is a list of numeric ObservationId → value pairs rather than flat fields; verify the exact ids against your own charger's `/api/chargers/{id}/state` response if a reading looks wrong.

### `ocpp`

```json
"ocpp": {
  "enabled": false,
  "port": 9000
}
```

Generic **OCPP 1.6-J Central System** — unlike every other integration in LSH, charge points dial *into* LSH rather than the other way around, so any brand speaking standard OCPP 1.6 works without a brand-specific client. Point your charger's Central System URL at `ws://<lsh-host>:<port>/ocpp/<chargePointId>`; the `<chargePointId>` segment becomes the device key `ocpp/<chargePointId>` and the device auto-registers on `BootNotification`.

### `simulators`

```json
"simulators": {
  "grenton": false,
  "miele": false,
  "ampio": false,
  "aqara": false,
  "hue": { "enabled": true, "port": 8180 }
}
```

LSH can run the bundled hardware simulators (`scripts/*-simulator.js` — Grenton GATE, Miele API, Ampio M-SERV, Aqara gateway, Hue bridge) itself as child processes, so a development install doesn't need PM2 or extra terminals. Each entry is `true`/`false` or `{ "enabled": bool, "port": n }` (default ports: grenton 8199, miele 8299, ampio 1884, aqara 19898, hue 8180). Simulator output appears in the LSH log prefixed `[sim:<name>]`, and a crashed simulator restarts after 5 s while enabled.

Simulators can also be **enabled/disabled at runtime** — `GET /api/simulators` lists them with status, `POST /api/simulators/<name>` with `{ "enabled": false }` stops one and persists the choice back to `config.json` (Swagger UI at `/api-docs` under the *Simulators* tag).

### `lgthinq`

```json
"lgthinq": {
  "country": "PL"
}
```

LG appliances through LG's official **ThinQ Connect API**. `country` is your LG account's country (2-letter code) — it picks the regional server and LG refuses any other; an old config with a region code (`EU`, `US`…) has it detected on start and saved.

To connect: create a **Personal Access Token** at [connect-pat.lgthinq.com](https://connect-pat.lgthinq.com) (sign in with your LG account, tick all permissions), then paste it in **Settings → LG ThinQ** with your country and press **Check & save** — LSH checks it with LG and lists your appliances. The token is kept in `persist/lgthinq-tokens.json` (`{ "access_token": "thinqpat_…" }`), not in `config.json`.

Each appliance's sensors come from its own ThinQ profile (setpoints, modes, power, door, run state…); see `wiki/Module-lgthinq-client.md`.

### `homeConnect`

**Home Connect** appliances (dishwasher, oven, washer, dryer, coffee machine, fridge, hood, …) via the official cloud API. Covers all BSH brands on one account: **Bosch, Siemens, Gaggenau, Neff, Thermador, Balay, Constructa**.

```json
"homeConnect": {
  "clientId": "",
  "clientSecret": "",
  "simulator": false
}
```

Setup:

1. Register a (free) application at [developer.home-connect.com](https://developer.home-connect.com) — choose OAuth flow **Device Flow** — and paste its `clientId`/`clientSecret` here
2. Run `node scripts/homeconnect-auth.js`, open the printed URL, and enter the code to authorize
3. Restart the server — tokens live in `persist/homeconnect-tokens.json` and refresh automatically

Each appliance registers as a device with `power` (controllable on/off/standby), `operation` state, active `program`, `progress` %, `remaining` minutes, `door` contact, and `connected`. Live updates arrive over the account-wide SSE event stream (with a slow periodic re-sync, `pollInterval` seconds, default 21600 — the API allows only ~1000 requests/day, so the re-sync is rare by design). Set `"simulator": true` to develop against the [Home Connect appliance simulator](https://developer.home-connect.com/simulator) instead of real appliances.

### `miele`

**Miele@home** appliances (washer, dryer, dishwasher, oven, hob, hood, coffee system, fridge/freezer, wine unit, robot vacuum) via the official [Miele 3rd Party API](https://developer.miele.com).

```json
"miele": {
  "clientId": "",
  "clientSecret": "",
  "username": "you@example.com",
  "password": "",
  "country": "de-DE"
}
```

Setup:

1. Register a (free) application at [developer.miele.com](https://developer.miele.com) and paste its `clientId`/`clientSecret` here
2. Add your Miele account `username`/`password` (`country` is the account region, e.g. `de-DE`, `pl-PL`, `en-GB`) — the client logs in directly
3. If the password grant is rejected for your account, run `node scripts/miele-auth.js` once instead (browser login, paste the redirect URL)

For development without appliances, run `node scripts/miele-simulator.js` and point the client at it with `"host": "127.0.0.1", "port": 8299` (any credentials) — it simulates a running washer with countdown, a heating oven and a fridge over the same API including the SSE stream.

Tokens live in `persist/miele-tokens.json` and refresh automatically. Each appliance registers with `power` (controllable on/off), `status`, `program`, `phase`, `remaining` minutes, `temperature`/`target` °C, `door` contact, `failure` alarm, and `connected`. Live updates arrive over the `/devices/all/events` SSE stream; a periodic re-sync (`pollInterval` seconds, default 300) also picks up newly added appliances. Optional `language` sets the locale of status/program names.

### `grenton`

**Grenton** smart home (CLU controllers) via the **GATE HTTP** module. There is no discovery API — devices are declared explicitly, addressed by their Object Manager names.

```json
"grenton": {
  "host": "192.168.1.x",
  "port": 80,
  "path": "/lsh",
  "token": "",
  "pollInterval": 5,
  "devices": [
    { "name": "Lampa salon", "object": "DOU8272", "type": "light" },
    { "name": "Ściemniacz",  "object": "DIM1234", "type": "dimmer", "scale": 1 },
    { "name": "Roleta",      "object": "ROL4321", "type": "blind",
      "commands": { "up": "ROL4321:execute(0,0)", "down": "ROL4321:execute(1,0)", "stop": "ROL4321:execute(3,0)" } },
    { "name": "Temp. salon", "object": "PANELSENSTEMP1", "type": "temperature" }
  ]
}
```

Setup on the Grenton side (once, in Object Manager): add an **HttpListener** to your GATE HTTP with Path `/lsh`, attach the script from [`docs/grenton-gate-lsh.lua`](docs/grenton-gate-lsh.lua) to its OnRequest event, and send the config to the GATE. LSH then polls object states (`pollInterval` seconds) and sends commands through the same listener.

Device `type`: `light` / `switch` (on-off, HomeKit-exposed), `dimmer` (adds a brightness slider; `scale: 1` for Grenton's 0–1 DIM range), `blind` (position slider plus optional momentary `up`/`down`/`stop` buttons driven by the raw Grenton calls in `commands`), `temperature`, `sensor` (read-only value, optional `unit`). Optional per-device `getIndex`/`setIndex` select the object feature index (default 0), and `token` adds a shared secret checked by the listener script.

### `ampio`

**Ampio** smart home (CAN modules) via the MQTT broker on the **M-SERV** — enable it in Smart Home Konfigurator first; credentials are the same as for the Smart Home Manager app. There is no discovery API — devices are declared explicitly, addressed by the module MAC (as shown in the Konfigurator) and the input/output index.

```json
"ampio": {
  "host": "192.168.1.x",
  "port": 1883,
  "username": "",
  "password": "",
  "devices": [
    { "name": "Lampa salon",  "mac": "1C4A", "type": "light",       "index": 1 },
    { "name": "Ściemniacz",   "mac": "1C4A", "type": "dimmer",      "index": 2 },
    { "name": "Roleta",       "mac": "3910", "type": "blind",       "index": 1 },
    { "name": "Temp. salon",  "mac": "3910", "type": "temperature", "index": 1 },
    { "name": "Czujka ruchu", "mac": "3910", "type": "motion",      "index": 3 },
    { "name": "Jasność",      "mac": "3910", "type": "sensor", "index": 1, "stateType": "a", "unit": "lx" }
  ]
}
```

States arrive on `ampio/from/<MAC>/state/<type>/<idx>` topics; commands publish to `ampio/to/<MAC>/o|f/<idx>/cmd`.

Device `type`: `light` / `switch` (relay output `o`, on/off, HomeKit-exposed), `dimmer` (level from the 8-bit `au` state, 0–255 shown as %, on/off + brightness commands), `flag` (Ampio flag `f`, on/off), `blind` (momentary `up`/`down`/`stop` buttons — roller modules take 2/1/0 on the output command topic; position feedback would need raw CAN frames), `temperature` (`t` state), `contact` / `motion` (binary input `i`), `sensor` (read-only value, default analogue `a` state, optional `unit` and `scale` multiplier). Per-device `stateType` overrides the state-topic letter, and `stateTopic`/`commandTopic` override the full topics for anything unusual.

For development without hardware, run `node scripts/ampio-simulator.js` (a self-contained MQTT broker + fake modules `1C4A`/`3910` on port 1884) and point the config at `"host": "127.0.0.1", "port": 1884` with the example devices above.

### `aqara`

**Aqara / Xiaomi Zigbee** devices via the gateway **LAN protocol** (UDP 9898). Works with hubs that support "developer mode" / LAN protocol (Xiaomi Gateway v2/v3, Aqara Hub v1, AC Partner) — enable it in the Mi Home / Aqara app, which also reveals the 16-character LAN password needed for control.

```json
"aqara": {
  "pollInterval": 30,
  "gateways": [
    { "host": "192.168.1.x", "port": 9898, "password": "16charLANkey0000", "name": "Hub" }
  ],
  "names": { "158d0001a2b3c4": "Czujnik salon" }
}
```

Child devices are **auto-discovered** through the hub (`get_id_list` → `read` per device); live updates arrive via `report`/`heartbeat` multicasts on `224.0.0.50:9898`, with a periodic re-read (`pollInterval` seconds) as safety net. If the multicast port is taken LSH falls back to poll-only mode automatically. The optional `names` map assigns labels by Zigbee sid (otherwise devices are named by model + sid suffix).

Supported models: temperature/humidity (`sensor_ht`) and weather (`weather.v1`, adds pressure), door/window contact, motion (with lux), water leak, buttons/cube (last action), smart plugs (controllable, with power), 1/2-channel wall switches (controllable), and the gateway itself (illumination + light on/off). Battery sensors report an estimated percentage from cell voltage. Contact/motion/leak/temperature/humidity and switches are HomeKit-exposed. Writes are signed with the rotating gateway token encrypted with the LAN `password` — without it the integration is read-only.

For development without hardware, run `node scripts/aqara-simulator.js` (a fake hub on UDP 19898 with temp/contact/motion sensors and a plug) and point the config at `"host": "127.0.0.1", "port": 19898, "password": "abcdefghijklmnop"`.

### `esphome`

```json
"esphome": {
  "devices": [
    { "name": "Living Room ESP32", "host": "192.168.1.80", "port": 80, "username": "optional", "password": "optional" }
  ]
}
```

Each device must have `web_server:` enabled in its ESPHome YAML configuration. `username`/`password` are optional and match `web_server.auth` (Basic) — current ESPHome rejects an empty username, so set both. Multiple devices are supported.

**mmWave presence sensors** (e.g. [Sensy-One](https://sensy-one.com/) S1/E1, and anything else running stock ESPHome firmware with `web_server:` on — no dedicated LSH client needed) bridge to HomeKit/Matter as occupancy sensors: entities with `device_class: presence` map to `homekit: occupancy` (confirmed against Sensy-One's own published ESPHome firmware source, which uses `presence` rather than Home Assistant's more common `occupancy` device class), and `device_class: motion` maps the usual way. This also fixed a real pre-existing gap: ESPHome `binary_sensor` entities (motion/contact/smoke/leak/occupancy) never reached HomeKit or Matter at all before — verified live end-to-end (fake entity set → `esphome-client.js` → `homekit-bridge.js`'s accessory builder), confirming `OccupancySensor`/`MotionSensor` HAP services are actually produced, not just that the tag looked right.

### `can`

```json
"can": {
  "transport": "socketcan",
  "interface": "can0",
  "serialPort": "/dev/tty.usbmodem1234",
  "bitrate": 250000,
  "name": "bus",
  "signals": [
    { "name": "Battery Voltage", "id": "0x100", "start": 0, "length": 2, "endian": "little", "scale": 0.01, "unit": "V" },
    { "name": "Coolant Temp", "id": "0x180", "extended": false, "start": 3, "length": 1, "signed": true, "scale": 1, "offset": -40, "unit": "°C" },
    { "name": "Relay 1", "id": "0x200", "start": 0, "length": 1, "writable": true, "min": 0, "max": 1 }
  ]
}
```

Reads and writes a **CAN (Controller Area Network) bus** and maps frames to dashboard sensors. Two transports:

- **`socketcan`** — Linux kernel SocketCAN (e.g. `can0` from a USB-CAN adapter). Install the optional package on the host: `npm install socketcan`.
- **`slcan`** — a serial USB-CAN adapter (USBtin / CANable) speaking SLCAN over `serialPort` at the given `bitrate`. Needs `npm install serialport`.

Because NMEA 2000 / **Victron VE.Can** and **CANopen** are CAN underneath, they're supported by mapping a signal's byte layout per its PGN / object (set `extended: true` for 29-bit IDs). Each **signal** extracts `length` bytes at `start` (`endian`, `signed`), applies `scale`/`offset`, and appears as a sensor; add `writable: true` to send a frame from the dashboard. Both packages are lazy-loaded, so a machine without them (or without CAN hardware) just logs a warning.


### `modbus`

```json
"modbus": {
  "devices": [
    {
      "name": "Energy Meter",
      "transport": "tcp",
      "host": "192.168.1.55",
      "port": 502,
      "unitId": 1,
      "pollInterval": 5,
      "registers": [
        { "name": "Voltage", "type": "holding", "address": 0, "dataType": "float32", "unit": "V" },
        { "name": "Power", "type": "input", "address": 10, "dataType": "int16", "scale": 0.1, "unit": "W" }
      ]
    },
    {
      "name": "RS485 Relay Board",
      "transport": "rtu",
      "serialPort": "/dev/tty.usbserial-1410",
      "baudRate": 9600,
      "unitId": 3,
      "pollInterval": 5,
      "registers": [
        { "name": "Relay 1", "type": "coil", "address": 0, "writable": true }
      ]
    }
  ]
}
```

A generic **Modbus** client — the same "arbitrary signal → sensor" idea as the `can` module, rather than a fixed-device client (that's what `waveshare` is, for Waveshare's Modbus TCP relay boards specifically). Reads and writes coils, discrete inputs, holding registers, and input registers on any Modbus device. Two transports per device entry:

- **`tcp`** (default) — raw Modbus TCP (MBAP + PDU), no dependency, hand-rolled framing. One connection per device.
- **`rtu`** — Modbus RTU (address + PDU + CRC16) over a serial port. Needs `npm install serialport`, lazy-loaded like the CAN module's `slcan` transport. Devices that share the same `serialPort` share one underlying connection and request queue — the normal case for an RS-485 multi-drop bus, since only one request can be in flight on the wire at a time regardless of how many `unitId`s live on it.

Each **register** entry needs a `type`: `coil` (FC01 read / FC05 write, boolean), `discrete` (FC02, read-only boolean), `holding` (FC03 read / FC06 or FC16 write), or `input` (FC04, read-only). `holding`/`input` registers also take a `dataType` — `uint16`/`int16` (1 register) or `uint32`/`int32`/`float32` (2 registers, combined per `wordOrder`: `"big"` (default, high word first) or `"little"`) — plus `scale`/`offset` applied on read (`value = raw * scale + offset`) and inverted on write. Add `writable: true` on a `coil` or `holding` register to make it controllable from the dashboard; `discrete`/`input` are always read-only, matching the protocol.

Requests are issued one register at a time — simpler and more robust than coalescing contiguous ranges into a single multi-register read, at the cost of being chattier than an industrial batching implementation. Fine at home-automation polling rates (a few seconds); not intended for high-frequency industrial polling.

### `domatiq`

```json
"domatiq": {
  "host": "192.168.1.60",
  "port": 10001,
  "modules": [
    { "addr": 20, "label": "Utility Relays" }
  ]
}
```

Bridges a **Domatiq** CAN bus via a domatiq-loxone-bridge ESP32 gateway's CAN↔TCP broker (port `10001`, `domatiqLanCan`-compatible framing). No manual device list is required — every module address seen on the bus is identified with a `0x7C` serial-type probe and/or its `0xFF` presence broadcast, and registered automatically once its channel layout (relays, buttons, covers, dimmers, temperature/illuminance sensors, climate setpoint/preset) is known. `modules[].label` only overrides the auto-generated device name for a given `addr`; it isn't required for discovery. Covers expose momentary Up/Down/Stop controls (position isn't estimated — same as the gateway's own Loxone bridge, which leaves that to the controller). Protocol implementation lives in `src/domatiq-packet.js` (pure decode/encode/TCP-framing, no I/O); `src/domatiq-client.js` owns the socket and LSH device registration.

### `domatiqOut`

```json
"domatiqOut": {
  "host": "192.168.1.60",
  "port": 10001,
  "mappings": [
    { "storeKey": "virtual/domatiq-demo/value", "addr": 20, "action": "switch", "channel": 4 },
    { "storeKey": "virtual/blind1/value",        "addr": 30, "action": "cover", "channel": 1 },
    { "storeKey": "openweather/weather/temperature", "addr": 40, "action": "climateSetpoint" }
  ]
}
```

Outbound counterpart of `domatiq`, the same idea as `loxoneOut`/`fibaroOut`: pushes any LSH store value onto the Domatiq CAN bus whenever it changes. The source of the value doesn't need to be Domatiq-aware — a Victron relay, a [Virtual Device](#virtual-devices), a weather reading, anything already in the store. `action` is one of `switch` (bool-ish → relay), `cover` (bool or `open`/`close`/`stop` → up/down/stop), `dimmer` (0-100 → dimmer level), `climateSetpoint` (°C), or `climatePreset` (`comfort`/`day`/`night`/`min`); `channel` defaults to 1. Runs its own TCP connection to the broker (independent of whether inbound `domatiq` discovery is also configured) — `src/domatiq-out-client.js`.

### `knx`

```json
"knx": {
  "host": "192.168.1.100",
  "port": 3671,
  "groupAddresses": [
    { "address": "1/1/1", "name": "Living Room Light", "dpt": "DPT1", "writable": true },
    { "address": "1/2/1", "name": "Room Temperature",  "dpt": "DPT9", "unit": "°C" },
    { "address": "1/3/1", "name": "Blinds",            "dpt": "DPT5", "writable": true, "homekitType": "WindowCovering" }
  ]
}
```

Connects to a KNXnet/IP gateway or IP router. Requires `npm install knx`.

**Export to ETS.** Settings → KNX → *Export to ETS* (or `GET /api/knx/ets.xml`, admin) downloads every LSH device and scene as KNX group addresses, in ETS's group-address exchange XML — in ETS 5/6: *Group Addresses → Import… → XML*. Devices of type `knx` are left out (they're already on the bus); text and colour sensors have no KNX form.

| Main group | Contents | DPT |
|---|---|---|
| `M` Switching | `M/0-3/x` command, `M/4-7/x` status (same `x`) | 1.001, momentary buttons 1.017 (no status) |
| `M+1` Dimming | same split | 5.001 for 0-100 ranges, else 5.010 / 14 |
| `M+2` Values | read-only measurements | 9.001 °C, 9.004 lx, 9.007 humidity, 5.001 %, 9.024 kW, 14.056 W, 14.027 V, 14.019 A, else 14 |
| `M+3` States | read-only booleans | 1.001 |
| `M+4` Scenes | one trigger per LSH scene | 1.017 |

`M` is `knx.ets.mainGroup` (default `20`, 0-27). Addresses are kept in `persist/knx-ets.json`: a device keeps its address in every later export and new devices take the next free one, so links made in ETS stay valid. `?type=shelly,netatmo` limits the devices, `?scenes=0` leaves scenes out; `GET /api/knx/ets` returns the same as JSON.

With `"lshBridge": true` (Settings → *LSH bridge on the bus*) the KNX client serves those addresses through the gateway: a write to a command address drives the LSH device (or runs the scene), status and value addresses are sent when the LSH value changes and answered on a group read. Only addresses handed out by an export are served — export again after adding devices, and import the new file in ETS.

```json
"knx": { "host": "192.168.1.100", "lshBridge": true, "ets": { "mainGroup": 20 } }
```

**Group address fields:**

| Field | Required | Description |
|---|---|---|
| `address` | Yes | KNX group address in `x/y/z` format |
| `name` | Yes | Display name on the dashboard |
| `dpt` | Yes | Data point type: `DPT1`, `DPT5`, `DPT9`, `DPT14` |
| `unit` | No | Display unit (e.g. `°C`, `%`, `lx`) |
| `readable` | No | Issue read request on connect (default `true`) |
| `writable` | No | Allow write commands from the dashboard / HomeKit |
| `homekitType` | No | Override HomeKit service type (e.g. `Switch`, `TemperatureSensor`, `HumiditySensor`) |

**Supported DPT types:**

| DPT | Size | Range | Typical use |
|---|---|---|---|
| `DPT1` | 1 bit | `true` / `false` | Switch, on/off |
| `DPT5` | 1 byte | 0–255 | Dimmer, percentage, counter |
| `DPT9` | 2 bytes | KNX float | Temperature, humidity, lux |
| `DPT14` | 4 bytes | IEEE 754 float | Power, energy, general |

### `fibaro`

```json
"fibaro": {
  "host": "192.168.1.196",
  "port": 80,
  "username": "admin",
  "password": "your-password"
}
```

Connects to a **Fibaro Home Center 2 or 3** via its local REST API. Discovers all rooms and supported devices, groups them by room, and registers each room as a device tile on the dashboard.

**Supported device types:** binary switches, dimmers, roller shutters, temperature sensors, humidity sensors, light sensors, power meters, door/window sensors, motion sensors, smoke and flood sensors.

### `sinum`

```json
"sinum": {
  "host": "sinum.local",
  "token": "api-token-from-the-sinum-panel",
  "pollInterval": 10
}
```

Connects to a **TECH Sterowniki Sinum** central (EH-01) through its local REST API ([apidocs.sinum.tech](https://apidocs.sinum.tech/)) — `src/sinum-client.js`, no npm deps. Sign in with an **API token** created in the Sinum web panel (recommended, never expires) or a local user's `username` + `password` (JWT, logged in again when it expires). Settings → Smart Home → **TECH Sinum** (Test Connection / Save).

Each Sinum device becomes its own LSH device `sinum/<bus>-<id>` in its Sinum room, from the `virtual`, `wtp` (TECH Wireless), `sbus`, `slink`, `lora` and `modbus` buses (buses the hub doesn't have are skipped; limit with `"buses": [...]`):

| Sinum type | LSH readings / controls | HomeKit |
|---|---|---|
| `thermostat`, `temperature_regulator` | `temperature`, `heatingSetpoint` (5–35 °C), `humidity`, mode, state | Thermostat |
| `relay`, `relay_integrator` | `switch` | Switch |
| `dimmer`, `rgb_controller`, `dimmer_rgb_*` | `switch`, `level` (0–100) | Lightbulb |
| `blind_controller`, `blind_controller_integrator` | `level` (0–100 open), `windowShade` open/close, `stop` | Window covering |
| `gate` / `wicket` | `state`, `open` / `close` / `stop` triggers / `unlock` | — |
| temperature / humidity, motion, opening, flood, smoke, two-state input sensors | readings | Temperature, humidity, motion, contact, leak, smoke |
| anything else | its numeric and on/off fields, read-only | — |

Scenes appear as `sinum/scenes`, one trigger per scene (`POST /api/v1/scenes/<id>/activate`). Everything is in Loxone XML export (`?type=sinum`) and flows like any other device. Values are polled every `pollInterval` s; temperatures come from Sinum ×10 and are shown in °C.

Not yet tested against a real hub — built from the Sinum API docs and tested against `node scripts/sinum-simulator.js 8890` (`"host": "127.0.0.1:8890", "token": "simtoken"`). Changing settings of a running hub needs an LSH restart.

### `vclu`

```json
"vclu": {
  "host": "192.168.1.20:8080",
  "token": "mcp-bot-token",
  "pollInterval": 5
}
```

Connects to **[vCLU](https://github.com/Domktorymysli/vclu)** (Virtual CLU — Grenton CLU emulator with Lua automations, Satel, MQTT, HomeKit) — `src/vclu-client.js`, no npm deps. LSH uses vCLU's **MCP endpoint** (`POST /mcp`, JSON-RPC, the interface vCLU offers AI agents; its REST API is read-only): in the vCLU web UI open **MCP → Add bot**, give the bot an access profile, and paste its token. What LSH sees and may control is whatever that bot's profile allows — devices the bot may only read come in as read-only. Settings → Smart Home → **vCLU** (Test Connection / Save).

Every exposed vCLU object becomes `vclu/<path>` (`:` in a path becomes `_`) in its vCLU **area**:

| vCLU type | LSH readings / controls | HomeKit |
|---|---|---|
| `switch` | `switch` | Switch |
| `light`, `dimmer` | `switch`, `level` (dimmer 0..1 shown as 0–100 %; `setBrightness` when the object has it) | Lightbulb |
| `cover` | `level` 0–100, `windowShade` open/close, `stop` (when the object has a `stop` method) | Window covering |
| `lock`, `garage_door`, `number`, `fan` | lock / open / value / speed | Lock (for `lock`) |
| `temperature`, `humidity`, `illuminance`, `climate` | readings (`climate` = current temperature, read-only) | Temperature / humidity / light |
| `motion`, `sensor`, `binary_sensor` | `state` | Motion (for `motion`) |

vCLU scenes become `vclu/scenes`, one trigger each. Polled every `pollInterval` s (one `vclu_devices` call returns all states); a set is reflected immediately from vCLU's read-back. Everything is in the Loxone XML export (`?type=vclu`) and flows.

Not yet tested against a real vCLU — built from vCLU's MCP tool definitions and tested against `node scripts/vclu-simulator.js 8891` (`"host": "127.0.0.1:8891", "token": "simbot"`). Changing settings of a running connection needs an LSH restart.

### `fibaroOut`

```json
"fibaroOut": {
  "host": "192.168.1.196",
  "port": 80,
  "username": "admin",
  "password": "secret",
  "mappings": [
    { "storeKey": "satel/partition/1/armed", "variable": "LSH_SatelArmed" },
    { "storePrefix": "satel/zone/", "variablePrefix": "LSH_satel_zone_" }
  ]
}
```

The outbound counterpart of `fibaro` — pushes live LSH store values **to** the Home Center as **global variables** (the same pattern as `loxoneOut` for Loxone Virtual Inputs), so HC scenes can react to anything LSH knows: Satel zones/partitions, Victron battery state, UniFi doorbell, etc. Missing variables are created automatically; updates are debounced 200 ms; booleans are sent as `1`/`0`.

Two mapping forms, mixable:

- `storeKey` + `variable` — push one store key to one named variable
- `storePrefix` + `variablePrefix` — bulk rule: every key under the prefix is pushed to `variablePrefix` + remainder, with `/` replaced by `_` (e.g. `satel/zone/3/state` → `LSH_satel_zone_3_state`). Ideal for exposing a whole Satel panel at once.

**Control:** Switches and dimmers are controllable from the dashboard. Roller shutters support position (0–100%).

**Live updates:** Uses Fibaro's long-poll `/api/refreshStates` endpoint — changes appear within 1 s of the physical event.

---

### `homeyOut`

```json
"homeyOut": {
  "mappings": [
    { "storeKey": "yale-keypad-ble/keypad_wejscie/online", "variable": "Keypad Wejście obecny", "type": "boolean" },
    { "storeKey": "yale-keypad-ble/keypad_wejscie/rssi", "variable": "Keypad Wejście sygnał", "type": "number" },
    { "storePrefix": "satel/zone/", "variablePrefix": "LSH zone ", "type": "boolean" }
  ]
}
```

The outbound counterpart of `homey` — pushes live LSH store values **to Homey as Logic variables** (same pattern as `fibaroOut`/`loxoneOut`), usable in Homey Flows. It reuses the `homey` connection (host/homeyId + token), so no extra credentials. Homey does not let an outside system create a real *device* (those come from Homey apps), so this uses Logic variables instead.

Two mapping forms, mixable:

- `storeKey` + `variable` — one store key → one named Logic variable
- `storePrefix` + `variablePrefix` — bulk rule: every key under the prefix → `variablePrefix` + remainder, with `/` replaced by a space

`type` is `boolean`, `number`, or `string` (inferred from the value if omitted). Homey Logic names allow spaces/unicode, so names are kept as written. Missing variables are created on first push; updates are debounced 200 ms and only real changes are sent.

---

### `somfy`

```json
"somfy": {
  "mode": "local",
  "region": "europe",
  "host": "192.168.1.x",
  "port": 8443,
  "email": "you@example.com",
  "password": "your-password",
  "devices": [],
  "pollInterval": 30
}
```

Connects to a **Somfy TaHoma** installation and discovers roller shutters, awnings, gates, screens, pergolas, and blinds. Two connection modes:

- **`mode: "local"`** (default) — talks to the TaHoma box on the LAN via the local HTTPS API (port 8443, self-signed certificate). Authenticate with `email` + `password`, or a Developer-Mode `token`.
- **`mode: "cloud"`** — talks to the Somfy/Overkiz cloud, so it works when the box isn't reachable on the LAN. Set `region` (`europe`, `north_america`, or `oceania`) and authenticate with your Somfy account `email` + `password`. No Developer Mode or local `host` required; the client signs in via the Somfy SSO and refreshes its token automatically.

> **Local-mode prerequisite:** Enable **Developer Mode** in the TaHoma app (Settings → My Home → TaHoma box → Developer Mode) before connecting. Without it the local API returns `RESOURCE_ACCESS_DENIED`. Cloud mode does not need Developer Mode.

**`devices`** — optional name filter array. Leave empty to discover all. Example: `["Salon", "Bedroom"]`.

**`tiltPresets`** — optional one-tap slat buttons for venetian blinds (io covers with `setOrientation`), shown under the Tilt slider at the top of the device popup. `true` gives Closed / Half / Open (0 / 50 / 100 % open); an array sets your own values, e.g. `[0, 30, 100]`. Off by default.

**Control:** Each device exposes these sensors, controllable via `GET /api/device/<key>/set?sensor=<path>&value=<v>` (or `POST /api/device/<key>/command`):

| Sensor | Type | Command |
|---|---|---|
| `switch` | toggle | `on` = open, `off` = close |
| `level` | range 0–100 | position (0 = closed, 100 = open) |
| `stop` | momentary | any value halts the motor (`stop`) |
| `my` | momentary | move to the stored **"My"** favourite position (the Somfy remote's middle button) |

The `my` control is exposed when the cover advertises the Overkiz `my` command, or reports no command list (RTS motors). It requires a My position to be stored on the motor first (press-and-hold **My** on the physical remote).

---

### `bayrol`

```json
"bayrol": {
  "poolName": "My Pool",
  "username": "you@example.com",
  "password": "your-password",
  "pollInterval": 60,
  "pools": []
}
```

Connects to **Bayrol Pool Manager Connect** devices via the [bayrol-poolaccess.de](https://www.bayrol-poolaccess.de) cloud portal using **MQTT over WebSockets** (port 8083, TLS).

**Authentication flow:**
1. HTTP login to `bayrol-poolaccess.de` → session cookie
2. GET `/webview/p/plants.php` → discover pool CIDs
3. GET `/webview/p/device.php?c=<cid>` → extract MQTT access code from iframe
4. GET `/api/?code=<code>` → exchange for `accessToken` + `deviceSerial`
5. Connect MQTT to `wss://www.bayrol-poolaccess.de:8083` with `accessToken` as username

**Sensors:** pH (uid `4.78`, raw÷10), ORP/Redox (uid `4.82`, mV), Temperature (uid `4.98`, raw÷10 °C), pH dosing rate (uid `4.89`, %). Device-family extras detected from the serial: **Automatic Cl-pH (ACL)** adds Chlorine dosing rate (uid `4.90`, %); **Automatic SALT (ASE)** adds Salt (uid `4.100`, raw÷10 g/L) and electrolysis Production rate (uid `4.91`, %).

> Note: the Automatic Cl-pH has no free-chlorine (mg/l) probe — chlorine is regulated from the redox (ORP) reading; the dosing rate shows how actively chlorine is being added.

**`poolName`** — display name for the tile. If omitted, auto-named `Pool <cid>`.

#### Reading Bayrol measurements from Loxone Miniserver

The Bayrol Pool Manager Connect is **cloud-only** — it has no local Modbus or REST interface. Loxone cannot connect to it directly. The recommended approach is to let LSH read the cloud data and have Loxone poll LSH's REST API.

**Option A — Virtual HTTP Input (polling LSH)**

1. In **Loxone Config**, add a **Virtual HTTP Input** object.
2. Set the URL to `http://<lsh-ip>:3000/api/devices/bayrol/<your-cid>` (find `<cid>` in the LSH settings page).
3. Set a poll cycle (e.g. 60 s).
4. For each measurement, add a **Virtual HTTP Input Command** with a regex to extract the value:

| Sensor | Regex |
|---|---|
| pH | `"ph":\{"value":(\d+\.?\d*)` |
| ORP (mV) | `"orp":\{"value":(\d+\.?\d*)` |
| Temperature (°C) | `"temperature":\{"value":(\d+\.?\d*)` |
| Salt (g/L) | `"salt":\{"value":(\d+\.?\d*)` |

**Option B — Loxone push via `loxoneOut`**

Configure the [`loxoneOut`](#loxoneout) module in LSH to push values directly to Loxone Virtual Inputs whenever they change — no polling required. Example:

```json
"loxoneOut": {
  "host": "192.168.1.50",
  "username": "admin",
  "password": "your-password",
  "mappings": [
    { "storeKey": "bayrol/<cid>/ph",          "virtualInput": "VI1" },
    { "storeKey": "bayrol/<cid>/temperature",  "virtualInput": "VI2" },
    { "storeKey": "bayrol/<cid>/orp",          "virtualInput": "VI3" },
    { "storeKey": "bayrol/<cid>/salt",         "virtualInput": "VI4" }
  ]
}
```

Values are pushed to `http://<loxone-host>/dev/sps/io/<virtualInput>/<value>` within 200 ms of each change.

**Option C — Direct Modbus TCP (Pool Manager 5 only)**

If you have a **Bayrol Pool Manager 5** (PM5) — not the Pool Manager Connect — it supports Modbus TCP on port 502. In Loxone Config, add a **Modbus TCP Extension** pointing to the PM5 IP and map these holding registers (FC03):

| Register | Sensor | Scale |
|---|---|---|
| 1 | pH | ÷ 10 |
| 2 | ORP (mV) | × 1 |
| 3 | Temperature (°C) | ÷ 10 |
| 4 | Free chlorine | ÷ 100 |

This requires no LSH and works fully offline. Only the **PM5** model supports Modbus — the **Pool Manager Connect** is cloud-only.

### `auxair`

```json
"auxair": {
  "region": "eu",
  "email": "you@example.com",
  "password": "your-password",
  "pollInterval": 30
}
```

Connects to **AUX Air** (brand behind the **AC Freedom** app) via the SmartHomeCS cloud API. Supports full control: on/off, target temperature (16–30 °C), mode, and fan speed.

| Field | Default | Description |
|---|---|---|
| `region` | `eu` | Server region: `eu`, `usa`, `cn`, `rus` |
| `email` | — | AC Freedom account email |
| `password` | — | AC Freedom account password |
| `pollInterval` | `30` | State refresh interval in seconds |

**Dashboard tile:** Shows current room temperature, set temperature, and mode. When on: mode pills (Cool / Heat / Dry / Fan / Auto) and temperature +/− buttons are shown inline. Fan speed displayed as a label.

**`pools`** — optional array of `{ cid, name }` to pin specific pools. Leave empty for auto-discovery.

---

### `smarttub`

```json
"smarttub": {
  "email": "you@example.com",
  "password": "your-password",
  "pollInterval": 60
}
```

Connects to **SmartTub**-enabled hot tubs (Jacuzzi, Sundance, Watkins and other brands using the SmartTub app) via the `api.smarttub.io` cloud API. All spas on the account are auto-discovered and registered as dashboard tiles.

| Field | Default | Description |
|---|---|---|
| `email` | — | SmartTub account email |
| `password` | — | SmartTub account password |
| `pollInterval` | `60` | State refresh interval in seconds |

**Authentication flow:**
1. POST `https://api.smarttub.io/idp/signin` with `{ username, password }` → `access_token` + `id_token`
2. `account_id` is read from the `custom:account_id` claim of the `id_token` JWT
3. Subsequent requests use `Authorization: Bearer <access_token>` (there is no refresh endpoint — LSH re-authenticates with stored credentials when the token expires)

**Sensors & controls (per spa):**
- **Water** — current water temperature (°C, also bridged to HomeKit)
- **Set Temp** — target temperature (15–40 °C), adjustable — `PATCH spas/<id>/config` with `{ setTemperature }`
- **Heat Mode** — Economy / Day / Auto / Ready / Rest — `PATCH spas/<id>/config` with `{ heatMode }`
- **Heater** / **Online** — read-only status
- **Pumps** — jet/blower pumps as toggles (`POST spas/<id>/pumps/<pumpId>/toggle`); circulation pumps are read-only
- **Lights** — per-zone on/off (`PATCH spas/<id>/lights/<zone>`)

Temperatures are handled in **Celsius**; the API rejects set-points with more than one decimal place, so values are rounded to 0.1 °C.

---

### `thermomix`

```json
"thermomix": {
  "email": "you@example.com",
  "password": "your-password",
  "country": "pl",
  "pollSeconds": 300
}
```

Connects a **Vorwerk Thermomix** (TM6 / TM7) to LSH through the **Cookidoo** recipe platform. The Thermomix itself has no public local API, so this integration reads from your Cookidoo account using the community-reverse-engineered cookie login (`ciam.prod.cookidoo.vorwerk-digital.com`). It is a read-only integration — no live cooking telemetry is exposed by Vorwerk.

| Field | Default | Description |
|---|---|---|
| `email` | — | Cookidoo account email |
| `password` | — | Cookidoo account password |
| `country` | — | Country code selecting the Cookidoo site/language, e.g. `pl`, `de`, `at`, `ch`, `gb`, `fr`, `it`, `es`, `pt`, `nl`, `us`, `au` |
| `baseUrl` | — | Override the site base URL (e.g. `https://cookidoo.pl`) when your country isn't in the built-in table |
| `language` | — | Override the API language segment (e.g. `pl`, `de-DE`) — required alongside `baseUrl` |
| `pollSeconds` | `300` | Refresh interval in seconds |

**Authentication flow (cookie-based OAuth2):**
1. GET the CIAM login form and extract the one-time `requestId` from its HTML
2. POST `requestId` + `username` + `password` to `.../login-srv/login`; the redirect chain sets the `_oauth2_proxy` / `v-authenticated` session cookies
3. Those cookies authenticate subsequent JSON requests to your Cookidoo site; LSH re-authenticates automatically on a `401`

**Sensors:**
- **Online** — whether the Cookidoo session is authenticated and reachable
- **Shopping items** — number of items on your Cookidoo shopping list
- **Planned recipes** — count of recipes in this week's meal plan (`my-week`)
- **Next recipe** — title of the next planned recipe

Because it rides an undocumented API, every request is defensively parsed and any failure is logged as a warning (the platform badge turns red) rather than interrupting the hub.

---

### `vicare` (merged into `vitodens`)

`vicare` was a separate client against Viessmann's older `viessmann.com` API domain, using inline account email/password. It has been merged into **`vitodens`** below (newer `viessmann-climatesolutions.com` domain, dynamic per-installation feature discovery instead of a fixed sensor list) — there is only one Viessmann client now.

If you still have a `vicare` section in `config.json`: its `clientId` and `pollInterval` are read as a fallback by `vitodens-client.js`, but `user`/`password` are **not used** — this client's auth is the one-time interactive `node scripts/vitodens-auth.js` script instead (see below). Rename the section to `vitodens` once you've re-authorized to avoid the startup warning.

---

### `wled`

```json
"wled": {
  "pollInterval": 5,
  "devices": [
    { "name": "Desk strip", "host": "192.168.1.80", "port": 80 }
  ]
}
```

Support for **WLED** addressable-LED controllers (ESP8266 / ESP32) via the local JSON HTTP API. Each entry is one controller; state is polled from `/json` and control is a POST to `/json/state`.

| Field | Default | Description |
|---|---|---|
| `host` | — | Controller IP / hostname |
| `port` | `80` | HTTP port |
| `name` | WLED's own name | Dashboard label |
| `pollInterval` | `5` | State refresh interval in seconds (top-level) |

**Controls:** Power (on/off), Brightness (0–100 % → WLED `bri` 0–255), and an RGB **colour wheel** (LSH hue/saturation ↔ WLED segment colour). On **RGBW** strips (`info.leds.rgbw`) an extra **White** slider drives the dedicated white channel while preserving the current colour. Everything is bridged to HomeKit as a colour lightbulb. Devices are read from `config.json` on every poll, so Settings-page edits apply without a restart.

---

### `mqttBroker`

```json
"mqttBroker": { "enabled": true, "port": 1883, "username": "", "password": "" }
```

A **built-in MQTT broker** (Aedes, module `mqtt-broker`) for ESP / Arduino boards, Button+, Tasmota, Shelly MQTT, Zigbee2MQTT and anything else that speaks MQTT — no Cerbo GX or separate Mosquitto needed. It listens on all interfaces; with `username` set every client must log in with it, otherwise it is open on the LAN like a default Mosquitto. Retained messages live in memory.

LSH's own general-purpose MQTT clients — Arduino, BoneIO, Flows' MQTT nodes, the MQTT Explorer page — use it whenever their own host is left blank (`src/mqtt-target.js`); Victron keeps talking to `mqtt.host` (the GX). Settings → General → MQTT Broker shows whether it's running and who is connected; `GET /api/mqtt-broker/status`.

---

### `tuya`

```json
"tuya": {
  "mode": "auto",
  "region": "eu",
  "accessId": "…",
  "accessSecret": "…",
  "uid": "",
  "pollInterval": 30,
  "devices": [
    { "name": "Desk plug", "id": "bf12…", "key": "a1b2…", "ip": "192.168.1.60", "version": "3.4" }
  ]
}
```

**Tuya / Smart Life** devices (and the many brands built on Tuya — LSC, Nedis, BlitzWolf, Gosund, Moes, …): plugs and power strips, wall switches, bulbs and LED strips, dimmers, curtain motors, and temperature / humidity / door / motion / leak / smoke sensors. Module `tuya` (npm `tuyapi` for LAN control).

| Field | Default | Description |
|---|---|---|
| `mode` | `auto` | `auto` = LAN for every device it can reach, cloud for the rest; `cloud`; `local` (no cloud at all) |
| `region` | `eu` | Tuya data centre: `eu`, `eu-w`, `us`, `us-e`, `cn`, `in` |
| `accessId` / `accessSecret` | — | Cloud project keys from [iot.tuya.com](https://iot.tuya.com) → Cloud → your project → Overview |
| `uid` | all linked | Limit to one linked app account |
| `pollInterval` | `30` | Cloud status poll (s) for devices without a LAN link |
| `devices[]` | — | LAN devices: `id`, `key` (local key), `ip` (found by UDP broadcast if empty), `version` (`3.1`–`3.5`, detected if empty), `name`, optional `dps` map (`{ "20": "switch_led", "22": "bright_value_v2" }`) |

**Cloud setup:** create a Cloud project (Smart Home, your data centre), subscribe it to *IoT Core*, then *Devices → Link App Account* and scan the QR code with the Smart Life / Tuya app. Every device of that account appears with its DP model and its **local key**, so in `auto` mode LSH then connects to each device on the LAN (port 6668) and only falls back to the cloud when the LAN link is down. **Local only:** list each device's `id` and `key` (from the cloud project, or tools like tinytuya's wizard); DPs follow the common Tuya layouts unless `dps` maps them.

**Controls:** on/off per socket / gang / USB, brightness, colour temperature (2700–6500 K), colour (HSV), curtain open / close / stop / position. Readings: power, voltage, current, energy, temperature, humidity, battery, contact, motion, leak, smoke. Lights, switches, covers and sensors are bridged to HomeKit. `GET /api/tuya/status` shows each device's link (LAN / cloud, IP, protocol). Test without hardware: `node scripts/tuya-simulator.js` (cloud API), tests in `test/tuya-sonoff.test.js`.

**TESLA Smart** (Tuya inside), added in the TESLA Smart or Smart Life app and linked to the cloud project:
- **Wi-Fi plugs and power strips:** every socket and the USB block switch separately (`switch`, `switch_2`, …, `switch_usb1`), with metering where the plug has it. For example, the Power Strip 3+4 USB gives three sockets plus USB.
- **Zigbee accessories on the TESLA Smart Zigbee Hub:** radiator heads, plugs, door, motion, gas and smoke sensors, and buttons. Any Tuya Zigbee gateway (`wg`/`wg2`) works the same way.
  - Its sub-devices come from the cloud (`/v1.0/devices/<hub>/sub-devices`).
  - In `auto` mode they're controlled locally through the hub's own LAN connection, addressed by their node id (tuyapi `cid`). The cloud is the fallback.
  - A local-only sub-device is `{ "id", "gateway": "<hub id>", "cid": "<node id>", "dps": {…} }`.
- **Radiator heads / thermostats (`wkf`):** `heatingSetpoint` (writable, from `temp_set` with its scale and range), `temperature` and `thermostatMode` (`auto` / `manual` / `holiday`, writable).
- **Other sensors:** `gas`, `co`, `tamper`, `batteryLow` (from `battery_state`).
- **Buttons:** `button<n>` (`single_click` / `double_click` / `long_press`), for flows.
- **HomeKit:** Tuya motion, leak, smoke and CO sensors now reach HomeKit too; before, only contact sensors did.
- **Zigbee without the hub:** TESLA Smart Zigbee devices can pair straight to LSH's own Zigbee USB stick instead (see `zigbee`). Their Tuya-based definitions come from the Zigbee2MQTT library.

**TechToy** (same company as TESLA Smart, also set up in the TESLA Smart app) — bulbs, table lamps, LED strips, Christmas lights, plugs — are Tuya devices too. They get their own Settings entry (Settings → **TechToy**): it lists the TechToy devices LSH found, above the shared Tuya connection (`config.tuya`). Devices are recognised from the cloud product name: device field `brand` is `TechToy` / `TESLA Smart`, also in `GET /api/tuya/status`. TechToy Zigbee bulbs work through the TESLA Smart Zigbee Hub or pair straight to the Zigbee USB stick (Zigbee2MQTT knows e.g. the Smart bulb RGB 9W E27).

The simulator includes a TechToy bulb and plug, a TESLA Smart power strip, and a Zigbee hub with a radiator head, a plug, a gas sensor and a button. Written against Tuya's documented API and the tuyapi `cid` option; not checked with a real TESLA Smart device.

---

### `sonoff`

```json
"sonoff": {
  "mode": "auto",
  "region": "eu",
  "email": "you@example.com",
  "password": "…",
  "countryCode": "+48",
  "appId": "…",
  "appSecret": "…",
  "pollInterval": 30,
  "devices": [
    { "name": "Garage relay", "id": "1000abcdef", "devicekey": "", "host": "192.168.1.70" }
  ]
}
```

**Sonoff / eWeLink** devices: BASIC / MINI / 4CH / DUALR3 relays, S26 / S40 plugs, POW / POWR3 metering, D1 and KING-M4 dimmers, B02 / B05 bulbs, TH temperature sensors, curtain motors, and Zigbee sensors behind a Sonoff bridge. Module `ewelink` (npm `multicast-dns` for LAN discovery).

| Field | Default | Description |
|---|---|---|
| `mode` | `auto` | `auto` = LAN for devices that announce themselves, cloud for the rest; `cloud`; `local` |
| `region` | `eu` | eWeLink account region: `eu`, `us`, `as`, `cn` (a wrong one is corrected at sign-in) |
| `email` *or* `phoneNumber`, `password`, `countryCode` | — | eWeLink app account |
| `appId` / `appSecret` | — | Your own app from [dev.ewelink.cc](https://dev.ewelink.cc) (CoolKit open platform) — the cloud API needs one |
| `pollInterval` | `30` | Cloud status poll (s) |
| `devices[]` | — | LAN / DIY devices: `id`, `devicekey` (empty for DIY mode), `host` (found over mDNS if empty), `name` |

**How it works:** the cloud (CoolKit API v2) lists the account's devices with their params and each one's `devicekey`. Sonoff firmware announces itself on the LAN over mDNS (`_ewelink._tcp`) with its state in TXT records, AES-128-CBC encrypted with MD5(devicekey) — so in `auto` mode LSH reads those announcements and switches relays, plugs and the D1 dimmer with a POST to `http://<ip>:8081/zeroconf/…`, using the cloud only for devices it can't reach locally (and for bulbs, curtains and Zigbee sub-devices, which have no LAN API). Devices switched to **DIY mode** work with `mode: "local"` and no account at all.

**Controls:** on/off per channel, brightness, colour (B05), curtain position / open / close / stop (uiid 11, DUALR3 motor mode). Readings: power, voltage, current, temperature, humidity, battery, door contact, motion. Everything is bridged to HomeKit. `GET /api/sonoff/status`. Test without hardware: `node scripts/ewelink-simulator.js` (cloud API + one LAN device on mDNS).

---

### `zway`

```json
"zway": {
  "host": "192.168.1.x",
  "port": 8083,
  "username": "admin",
  "password": "your-password",
  "pollInterval": 10
}
```

Connects to **Z-Way** — the Z-Wave.Me controller software that runs on **RaZberry** boards, UZB sticks, or any Z-Way server — via the ZAutomation v1 REST API (`:8083`). Virtual devices are auto-discovered and grouped per physical Z-Wave node into one dashboard tile.

**Supported device types:** binary switches (on/off), multilevel switches / dimmers (0–99), thermostats (setpoint), door locks, buttons, binary sensors, multilevel sensors (temperature → HomeKit, humidity, lux, power…), battery levels.

Session auth (`ZWAYSession`) with automatic re-login on expiry. Commands go through `/ZAutomation/api/v1/devices/<vDev>/command/…`.

### `zwaveJs`

```json
"zwaveJs": {
  "host": "192.168.1.x",
  "port": 3000
}
```

Connects to a **Z-Wave JS Server** (the WebSocket JSON-RPC server bundled with [Z-Wave JS UI](https://github.com/zwave-js/zwave-js-ui) / `zwave-js-server`) — a different backend than `zway` above (that's Z-Way/RaZberry's REST API; this is the open-source Z-Wave JS driver's own protocol). One dashboard tile per Z-Wave node, auto-discovered from the server's initial state snapshot — no polling.

**Supported Command Classes:** binary switches (on/off), multilevel switches / dimmers, binary & multilevel sensors (temperature → HomeKit, humidity, illuminance, power…), meters, thermostat setpoints, door locks, battery levels, notifications. Anything else falls back to a generic read-only sensor.

Live updates arrive as `value updated` events over the same socket; writes go through `node.set_value`.

### `zwaveUsb` / `zigbee` — Z-Wave and Zigbee USB sticks

LSH can run its own Z-Wave and Zigbee networks on a USB stick, with no Z-Wave JS UI, Zigbee2MQTT or MQTT broker. Set it up in Settings → Platforms & Hubs → **Z-Wave & Zigbee USB**: pick the stick, **Find ports**, then Save. Changes apply live.

```json
"zwaveUsb": { "port": "/dev/serial/by-id/usb-Silicon_Labs_CP2105_Dual_USB_to_UART_Bridge_Controller_00F4C829-if01-port0", "region": "Europe" },
"zigbee":   { "port": "/dev/serial/by-id/usb-Silicon_Labs_CP2105_Dual_USB_to_UART_Bridge_Controller_00F4C829-if00-port0",
              "adapter": "ember", "channel": 15, "rtscts": false, "names": { "0x00158d0001a2b3c4": "Czujnik salon" } }
```

**Sticks:**

| Stick | Z-Wave | Zigbee | Notes |
|---|---|---|---|
| Aeotec Z-Stick 10 Pro (ZWA060) | EFR32ZG23, 800 series, Long Range | EFR32MG21, `ember` | Zigbee firmware **7.4.3+** is needed (older is EZSP 8). Z-Wave 7.23.2 recommended. |
| Z-Wave.Me Z-Station | ZGM130S, 700 series | EFR32MG21P, `ember` | Needs the Zigbee NCP firmware, **2024.04.22+**. |
| Single-radio | Aeotec Z-Stick 7, Zooz ZST10/ZST39, HA Connect ZWA-2 | HA Connect ZBT-1/2, Sonoff ZBDongle-E (`ember`), ZBDongle-P (`zstack`), ConBee (`deconz`) | |

Both dual sticks are one Silicon Labs CP2105 chip with two UARTs, so they have the same USB ids. Which port is Z-Wave and which is Zigbee (`if00`/`if01`, `ttyUSB0`/`1`) differs between units. **Find ports** (tool module `usb-radio`, `src/usb-radio-scan.js`) asks each free port directly: a Z-Wave Serial API `GET_VERSION`, then an EmberZNet ASH reset. It only reads; nothing is changed on the radios. A `port` can also be `tcp://host:port` (ser2net, network coordinators).

**Z-Wave** (`src/zwave-usb-client.js`, its own process):
- Runs the zwave-js driver on the stick and the Z-Wave JS Server on `127.0.0.1:3010` (`serverPort`).
- The regular `zwaveJs` client connects to that, so devices, commands and inclusion (S2 PIN, exclusion) work exactly like with an external Z-Wave JS UI.
- If `zwaveJs.host` is also set, that external server is used instead.
- Network security keys (S0, S2, Long Range) are generated on first start in `persist/zwave/keys.json` (mode 600). The driver cache is in `persist/zwave/cache`. **Back up `persist/zwave`**: securely included devices only talk to these keys.

**Zigbee** (`src/zigbee-client.js` + `src/zigbee-map.js`, its own process):
- Uses zigbee-herdsman with zigbee-herdsman-converters, the device library Zigbee2MQTT uses.
- Each device becomes `zigbee/<ieee>` with the usual LSH sensor paths:

  | Device | Sensors |
  |---|---|
  | Light | `switch`, `level`, `colorTemperature`, `hue`/`saturation`/`color` (HomeKit light) |
  | Plug / relay | `switch`, `switch_<endpoint>` |
  | Cover | `windowShade`, `level` |
  | Lock | `lock` |
  | Thermostat | `heatingSetpoint`, `temperature`, `thermostatMode` |
  | Readings | temperature, humidity, battery, contact (1 = open), motion, presence, leak, smoke, illuminance, power, energy, `linkquality`, `action`, … |

- Device settings (Zigbee2MQTT's `config` category) are left out.
- `zigbee/coordinator` holds `permitJoin` (pairing, 4 min), the channel, PAN ID, firmware and device count.
- `POST /api/usb-radio/zigbee/permit` and `/remove` drive it from Settings.
- The network (PAN ID, extended PAN ID, network key) is created on first start in `persist/zigbee/network.json`. The device database and coordinator backup are kept next to it.
- **Coming from Zigbee2MQTT:** put its `pan_id`, `ext_pan_id` and `network_key` into `network.json` (same names; arrays or hex) before the first start, and use the same `channel`. Paired devices then stay paired. Stop Zigbee2MQTT first: a port can only be open in one program.

**npm packages:** the modules install zwave-js and @zwave-js/server (`zwave-usb`), and zigbee-herdsman with zigbee-herdsman-converters (`zigbee`), on demand. They're large: about 130 MB together on disk. Measured RAM: about 170 MB for the Z-Wave process and 95 MB for Zigbee.

**API:**
- `GET /api/usb-radio/status`
- `GET /api/usb-radio/ports`
- `POST /api/usb-radio/probe`
- `POST /api/settings/usb-radio`

**Testing:** done without a real stick. The Z-Wave side is tested end to end against zwave-js's own mock controller (`test/usb-radio.test.js`, when zwave-js is installed). The Zigbee side is tested with Zigbee2MQTT's real definitions and converters on a stand-in coordinator (`test/zigbee.test.js`).

**Docker:** pass the stick through (`devices: ["/dev/serial/by-id/…:/dev/serial/by-id/…"]`). The Home Assistant add-on maps USB serial ports (`uart: true`).

### `vera`

```json
"vera": {
  "host": "192.168.1.x",
  "port": 3480,
  "username": "",
  "password": "",
  "pollInterval": 10
}
```

Connects to a **MiCasaVerde / Vera** controller (Vera Lite/Plus/Edge/Secure, or forks like openLuup) via its local LuaUPnP JSON API — no cloud relay, and no login for the common LAN setup (`username`/`password` are only needed if you've put HTTP Basic Auth in front of it). Polls `/data_request?id=sdata` for a full device snapshot every `pollInterval` seconds; each Vera device becomes its own dashboard tile.

**Supported device categories:** switches (on/off), dimmable lights (0–100%), thermostats (setpoint + current temperature), door locks, window coverings, security/binary sensors (tripped), humidity/temperature/light sensors, power meters (watts), battery levels.

**Note:** switch/dimmer/lock coverage uses long-stable, well-documented Vera API fields (`status`, `level`, `SwitchPower1`, `Dimming1`, `DoorLock1`). The thermostat setpoint field name is less certain from documentation alone and hasn't been verified against real hardware — check your unit's `sdata` dump if that one sensor doesn't show a value.

### `ui`

```json
"ui": {
  "hideMqtt": false,
  "hideLogs": false,
  "customCss": ".device-tile { border-radius: 4px !important; }"
}
```

- `hideMqtt` / `hideLogs` — legacy keys from the removed classic dashboard; no effect.
- `customCss` — free-form CSS applied to the dashboard (Aurora / React), via `GET /custom.css` (public, outside `/api/` — see the route's comment in `server.js` for why) referenced as a real `<link rel="stylesheet">` in its `<head>` (not fetched-and-injected with JS, so it applies before first paint — no flash of unstyled content). Since it's just another stylesheet in the cascade, overriding the app's own styles may need `!important`. Edit it from Settings → Interface — no restart needed, it's read fresh on every request. In the React dashboard that field is a small built-in editor (line numbers, Tab-inserts-spaces, live preview before saving, "Reset to defaults") with a **Themes** row (load a built-in or previously-saved `.css` file, or "Save as theme…" to write the current box to one — `GET/POST/DELETE /api/settings/css-themes/...`, built-ins in `react-dashboard/public/css-themes/`, saved ones in `persist/css-themes/`) and **Quick controls** below it — a picker/slider row (accent color, font, popup size, tile size) plus toggle chips for the rest (flat tiles, AMOLED black, unified category color, popup shape/title, …) — that write a generated, clearly-marked CSS block into the same text instead of a separate config field, so it stays visible and hand-editable — `react-dashboard/src/components/settings/CssEditor.jsx` / `cssQuickControls.js`); see [`docs/custom-css.md`](docs/custom-css.md) for the underlying CSS each control writes, if you want to hand-edit or copy it elsewhere.

### `claudeCode`

```json
"claudeCode": {
  "enabled": true,
  "apiKey": "sk-ant-...",
  "model": "claude-opus-5",
  "workspaceId": ""
}
```

An embedded chat panel (Header → **Claude Code**, admin-only) that talks directly to the real Anthropic API and
can read, write, and run shell commands (`node --check`, `npm run build`, `git diff`, …) **in this repository** —
`src/claude-code-client.js` / `GET|POST /api/claude-code/*` in `src/api-routes.js`. It's a genuine coding agent
customizing LSH's own source from the dashboard, not a canned assistant.

Given LSH also drives the alarm panel and door locks, access is deliberately narrower than every other admin
feature in this app:

- **Localhost/LAN only** — every route 403s outside `127.0.0.1`/`10.0.0.0/8`/`172.16.0.0/12`/`192.168.0.0/16`,
  checked against `req.socket.remoteAddress` (not a spoofable header). This explicitly excludes Tailscale's
  `100.64.0.0/10` CGNAT range — remote access to the dashboard does **not** get you access to this chat, by design.
- **Admin role required**, same `requireAdmin` gate as every other write endpoint.
- **Per-user `claudeCode` permission required on top of admin** — being an admin no longer implies access. Grant
  it per-user in Settings → Security, which itself only works while **installer mode** is on
  (`"installerMode": true` in `config.json`, no in-app toggle by design — see below).
- File tools (`read_file`/`write_file`/`list_dir`) are confined to the repo root — no path can resolve outside it.
- It never restarts the server or touches git on its own; after a code change it tells you to restart from
  Settings → System yourself.
- `apiKey` can also come from the `ANTHROPIC_API_KEY` env var instead of `config.json`.
- `workspaceId` (`wrkspc_...`) is only needed for a **personal/identity-linked** API key — those require
  `anthropic-workspace-id` on every request (400 otherwise: "anthropic-workspace-id is required..."). Find it by
  switching to the target workspace in the Anthropic Console *before* creating the key — a key created directly
  inside a workspace never needs this field. Leave it blank if that's how yours was made.

Off (`enabled: false`) and unset by default — nothing calls out to Anthropic's API until you turn this on and
supply a key.

### `terminal`

```json
"terminal": {
  "enabled": true
}
```

A real interactive Linux shell (Header → **Terminal**, admin-only) streamed straight into the dashboard — a
`node-pty` session run as this server's own OS user, piped over a dedicated `/terminal` Socket.IO namespace
(`src/terminal-server.js`). No SSH client needed, but strictly more powerful than the `claudeCode` chat above: an
**uncontained** shell, not confined to this repo — anything that OS user can do, this can do. Every one of
`claudeCode`'s gates applies here too, plus two more:

- **Localhost/LAN only**, **admin role required**, **per-user `terminal` permission required on top of admin**
  (installer-mode-gated, same as `flows`/`claudeCode` — see `installerMode` below) — all identical to `claudeCode`.
- **`enabled: false` by default at the config level, independent of the permission flag** — turning this on needs
  both a filesystem edit here (or the equivalent toggle in Settings → Security, itself installer-mode-gated) *and*
  a per-user grant; either alone isn't enough.
- **No API-token bearer path.** `flows`/`claudeCode` treat a valid `POST /api/auth/tokens`-issued API token as
  admin-equivalent, since minting one is already an admin-only action. A leaked machine token (handed to Loxone, a
  webhook, …) must never be able to open an interactive shell, so the `/terminal` namespace only ever accepts a
  real logged-in admin session (the `lsh-session` cookie) — checked fresh on every connection attempt, not just
  once at login.

Off (`enabled: false`) and unset by default.

### `installerMode`

```json
"installerMode": true
```

A deliberately config-file-only escape hatch — no in-app toggle — that unlocks `PUT /api/auth/users/:id/permissions`
in Settings → Security. That endpoint is the only way to grant the extra per-user `flows`, `claudeCode`, and
`terminal` permission flags (all introduced alongside their respective features above): admin role alone no longer
implies access to the Flow editor's save/delete actions, the Claude Code chat, or the embedded terminal, on the
reasoning that granting any of them should require someone with filesystem access to the box LSH runs on, not just
a browser session. It also gates the Settings → Security "Embedded Terminal" toggle that flips `terminal.enabled`.

Workflow: set `"installerMode": true`, grant the flags you need in Security (checkboxes next to each user), then
set it back to `false` (or remove the key) — takes effect immediately, no restart, same as every other
`config.json`-driven route. Existing users default all flags to `false`; `role: admin`/`viewer` is unaffected —
this is a layer on top, not a replacement.

### `virtual`

```json
"virtual": {
  "devices": [
    { "id": "a1b2c3d4", "name": "Home/Away", "type": "switch" },
    { "id": "e5f6a7b8", "name": "Outdoor Temp", "type": "sensor", "unit": "°C" },
    { "id": "f9a0b1c2", "name": "Gold Price", "type": "sensor", "unit": "zł", "min": 0, "max": 100000 }
  ]
}
```

Switches, dimmers, sensors, text values, and buttons with **no real hardware behind them** — automation flags, manual overrides, or a landing spot for values pushed in from an external script/webhook. Every type is writable through the normal `GET/POST /api/device/<key>/set` endpoints, same as any real integration:

| `type` | Behaviour |
|---|---|
| `switch` | Boolean on/off, dashboard toggle |
| `dimmer` | 0–100, dashboard slider |
| `sensor` | Freely adjustable number (`unit` is just a display label), dashboard slider. `min`/`max` (default `-1000`/`1000`) bound the slider and the range embedded in the Loxone `inputs.xml` export — widen them for values outside the default range (prices, large counters, …) so nothing clamps |
| `text` | Arbitrary string — API-only, no dashboard control (shows as a read-only value); intended for scripts/webhooks to push a value into (e.g. a weather API → a virtual temperature label) |
| `button` | Momentary trigger — pulses to `1` then auto-resets to `0` after 800 ms, same pattern as the SIP doorbell ring |

`id` is auto-generated and stable across renames — it's the only thing that matters for wiring a device into automations/Loxone once created. Manage from Settings → Virtual Devices; new/changed devices need a restart to register.

### `heatingCurves`

```json
"heatingCurves": {
  "curves": [
    { "id": "hk1", "name": "Radiators", "slope": 1.4, "shift": 0, "room": 20, "minFlow": 20, "maxFlow": 75,
      "outdoorKey": "openweather/weather/temperature",
      "roomKeys": ["tado/1007202-1/temperature", "tado/1007202-2/temperature"], "roomFactor": 3,
      "targetDevice": "virtual/e5f6a7b8", "targetPath": "value" }
  ]
}
```

Heating curves (krzywa grzewcza / Heizkurve) — weather-compensated flow temperature. Each curve turns an outdoor temperature (any store key; OpenWeather by default) into a flow-temperature setpoint using Viessmann's curve formula: `flow = room + shift − slope · DAR · (1.4347 + 0.021·DAR + 247.9e-6·DAR²)`, `DAR = outdoor − room`, clamped to `minFlow`…`maxFlow`.

Every curve is a device `heatingcurve/<id>` with `flowTemperature` and `outdoorTemperature` readings, so flows, Loxone and the API can use it. `roomKeys` (optional) are room temperatures whose average corrects the flow by `roomFactor` K per K the rooms are below the `room` setpoint (or minus, above it; default 3, `0` = off); the average is the `roomTemperature` reading. `slope` (0.2–3.5), `shift` (K, −15…40), `room` (°C) and `roomFactor` (0–10) are controllable on the device and saved back to `config.json`. Flow, outdoor and room temperatures appear in HomeKit as temperature sensors. With `targetDevice` + `targetPath`, the result is also written (in 0.5 °C steps) to that controllable setpoint: a boiler, a heat pump, or a virtual sensor that Loxone reads. Manage from Settings → Climate & Water → Heating Curves (with a live chart of the curves); new or changed curves need a restart.

### `openweather`

```json
"openweather": {
  "apiKey": "your-api-key",
  "lat": 52.2297,
  "lon": 21.0122,
  "name": "Home",
  "units": "metric",
  "lang": "pl",
  "pollInterval": 600
}
```

Current weather + a 5-day forecast for one location via **OpenWeatherMap**'s free tier — the **Current Weather Data API** plus the **5 Day / 3 Hour Forecast API**, both usable with just a plain API key (no paid One Call subscription needed). A free account and API key from [openweathermap.org/api](https://openweathermap.org/api) is all that's needed. Polled every `pollInterval` seconds (minimum enforced: 60, to be polite to the free tier's rate limit).

**Sensors:** condition (label), temperature (→ HomeKit), feels-like, humidity, pressure, wind speed/direction, cloudiness, visibility, sunrise/sunset (unix timestamps). `units: "imperial"` switches °F/mph; default is metric (°C/m/s). Optional `lang` (an OpenWeatherMap language code such as `pl`, `de`, `fr`) localises the condition text; omit it for English.

**Forecast:** `GET /api/openweather/forecast` returns up to 5 days (`{ date, tempMin, tempMax, pop, condition, icon, humidity, pressure, windSpeed, windDeg, gustMax, rainMm, clouds, visibility, hours: [...] }` each — `hours` is the day's 3-hour steps; today also carries `sunrise`/`sunset`), aggregated from the 3-hour steps — capped at 5 rather than padded to 7, since a true 7-8 day forecast needs OpenWeatherMap's separate One Call 3.0 subscription. Shown as a "Forecast" strip on the React dashboard.

### `airly`

```json
"airly": {
  "apiKey": "your-api-key",
  "lat": 52.2297,
  "lon": 21.0122,
  "name": "Air Quality",
  "pollInterval": 900
}
```

Air quality for one location via **Airly**'s `measurements/point` endpoint, which interpolates from nearby sensors — no physical Airly sensor needs to sit at the configured coordinates. A free API key from [developer.airly.org](https://developer.airly.org) is all that's needed. Polled every `pollInterval` seconds (minimum enforced: 300, since Airly's free tier is quota-limited per day rather than rate-limited per minute).

**Sensors:** CAQI index + level label (→ HomeKit air quality), PM1, PM2.5, PM10 (both → HomeKit density characteristics), NO₂, O₃, SO₂, CO, temperature (→ HomeKit), humidity (→ HomeKit), pressure.

### `wirenboard`

```json
"wirenboard": {
  "host": "192.168.1.x",
  "port": 1883,
  "username": "",
  "password": "",
  "devices": []
}
```

Connects to a **Wiren Board** controller's MQTT broker and auto-discovers every device published under the [MQTT Conventions](https://github.com/wirenboard/conventions) (`/devices/<dev>/controls/<ctrl>` + retained `meta` topics).

**Control mapping:** `switch` → toggle, `range` → slider (respects `meta/max`), `pushbutton` → momentary, `temperature`/`rel_humidity`/`voltage`/`power`/… → read-only sensors with proper units; `readonly` meta respected. Temperature controls are bridged to HomeKit. Writes publish to `/devices/<dev>/controls/<ctrl>/on`.

**`devices`** — optional whitelist of WB device ids; empty = everything except system devices (`system`, `network`, `hwmon`, `power_status`, `buzzer`, `metrics`, `alarms`).

---

### `sonos`

```json
"sonos": {
  "hosts": ["192.168.1.50", "192.168.1.51"],
  "discover": true,
  "pollInterval": 5
}
```

Connects to **Sonos** speakers on the local network using the **UPnP/SOAP** control protocol over HTTP port 1400. No account or cloud dependency required.

| Field | Default | Description |
|---|---|---|
| `hosts` | `[]` | List of speaker IPs. Leave empty to rely on auto-discovery only |
| `discover` | `true` | Run SSDP multicast discovery on startup to find all Zone Players |
| `pollInterval` | `5` | State refresh interval in seconds (min 3) |

Auto-discovery sends a `M-SEARCH` UDP multicast to `239.255.255.250:1900` with `ST: urn:schemas-upnp-org:device:ZonePlayer:1` and registers all responding speakers. Manual `hosts` entries are added on top and are preferred for reliable setups with static IPs.

**Per-speaker sensors:** `playing` (play/pause toggle), `prev` / `next` (triggers), `volume` (0–100), `mute` (toggle), `track` (current title), `artist` (current artist).

**Dashboard tile** (Media category): play/pause button, ⏮/⏭ + mute row, volume slider, track title and artist display.

---

### `airplay`

```json
"airplay": {
  "enabled": true,
  "speakers": [
    { "id": "living-room", "name": "Living Room", "host": "192.168.1.50", "port": 5000, "airplay2": true, "volume": 60 }
  ]
}
```

Plays prerecorded audio out to **AirPlay** speakers — RAOP/AirPlay 1 and AirPlay 2 auth via [`@lox-audioserver/node-airplay-sender`](https://github.com/lox-audioserver/node-airplay-sender) (AGPL-3.0), no Apple hardware or native bindings required. Requires **ffmpeg** on `PATH` (already needed for camera RTSP elsewhere in this app) to decode the source audio to PCM before it's streamed.

Speakers are a fixed, manually-configured list — same choice as `paging.rooms` and `cameras` — but the list can be filled in from a network scan instead of typing IPs by hand: **Settings → Media → AirPlay Speakers** has a "Scan network" button (mDNS, `_raop._tcp.local` + `_airplay._tcp.local`, ~4s) that lists receivers found on the LAN with a one-click Add into the list below. Discovery only ever appends rows to help populate this config; the saved list stays static afterward, so playback never depends on a scan succeeding at runtime. `port` defaults to `5000` if a speaker is added by hand instead.

| Field | Default | Description |
|---|---|---|
| `id` | — | Stable identifier used in API calls, e.g. `living-room` |
| `name` | `id` | Display name |
| `host` | — | Speaker's IP or hostname |
| `port` | `5000` | RAOP port |
| `airplay2` | `true` | Use AirPlay 2 auth; set `false` for older AirPlay 1-only receivers |
| `volume` | `60` | Playback volume (0–100) sent at session start |
| `video` | `true` | A paired Apple TV gets radio as video with the visualizer (see [Apple TV: the visualizer on the TV](#apple-tv-the-visualizer-on-the-tv)); `false` = audio only |

**API:** `GET /api/airplay/speakers` (list), `GET /api/airplay/discover` (admin-only; one-shot mDNS scan, ~4s, returns `[{name, host, port, airplay2, model}]` — works even before any speaker is configured/enabled), `POST /api/airplay/:id/play-message` with `{"messageId": "..."}` to replay one of the [paging voice messages](#paging-room-intercom) out loud on a speaker, or `POST /api/airplay/:id/play` with a raw audio body (any ffmpeg-readable format) for an ad-hoc clip. All resolve/error based on whether the AirPlay session actually stayed up — a `connection_refused` or similar drop is reported as a failure, not a silent no-op.

**Known limitation:** a genuinely unreachable IP (wrong subnet, speaker powered off with no ARP entry) can't always be distinguished from a working session within a short window — the underlying protocol has no reliable delivery confirmation for that case, so a *misconfigured-but-not-actively-refusing* host may report success without actually playing anything. A wrong `host` that's still reachable (refuses the connection, wrong device entirely) is reported correctly.

---

### `denon`

```json
"denon": {
  "host": "192.168.1.100",
  "port": 23,
  "name": "Denon AVR-X2800H",
  "maxVolume": 80,
  "inputs": ["CD", "BD", "NET", "BT", "GAME", "SAT/CBL"],
  "soundModes": ["MOVIE", "MUSIC", "GAME", "DIRECT", "PURE DIRECT", "STEREO", "AUTO", "DOLBY DIGITAL", "DTS SURROUND", "MCH STEREO", "VIRTUAL"],
  "zone2": false,
  "zone2MaxVolume": 80
}
```

Connects to a **Denon** or **Marantz** AV receiver over the Telnet control protocol (port 23). Reconnects automatically after 15 s on drop.

| Field | Default | Description |
|---|---|---|
| `host` | — | Receiver IP address or hostname |
| `port` | `23` | Telnet control port (23 on all Denon/Marantz models) |
| `name` | `Denon <host>` | Display name on the dashboard |
| `maxVolume` | `80` | Maximum volume step. Use `80` for most models, `98` for newer flagship models |
| `inputs` | `[]` | Denon input codes to show as selection pills. Common values: `CD`, `BD`, `DVD`, `TV`, `SAT/CBL`, `GAME`, `NET`, `BT`, `AUX1`, `AUX2`, `TUNER`, `MPLAY` |
| `soundModes` | built-in list of 11 common modes | Surround/sound mode codes (`MS` command) to expose as a selector. Override if your model's available modes differ |
| `zone2` | `false` | Registers a second device (`<key>/zone2`) mirroring power/volume/mute/input for the receiver's Zone 2 output |
| `zone2MaxVolume` | `maxVolume` | Maximum volume step for Zone 2, if it differs from the main zone |

**Commands sent (main zone):** `PWON` / `PWSTANDBY`, `MV##` (zero-padded, e.g. `MV50`), `MVUP` / `MVDOWN`, `MUON` / `MUOFF`, `SI<INPUT>` (e.g. `SICD`, `SIBT`), `MS<MODE>` (e.g. `MSSTEREO`), `SLP###` / `SLPOFF` (sleep timer, minutes).

**Commands sent (Zone 2, when `zone2: true`):** `Z2ON` / `Z2OFF`, `Z2##`, `Z2UP` / `Z2DOWN`, `Z2MUON` / `Z2MUOFF`, `Z2<INPUT>`.

**Responses parsed:** `PWON`/`PWSTANDBY` → power; `MV##`/`MV##.5` → volume (half-dB steps handled); `MUON`/`MUOFF` → mute; `SI<INPUT>` → current input and selection-pill highlight; `MS<MODE>` → sound mode; `SLP###`/`SLPOFF` → sleep timer; `Z2*` replies → Zone 2 power/volume/mute/input (disambiguated by shape, since Denon packs them into one prefix).

**Dashboard tile** (Media category): power toggle, input selection pills (active highlighted), mute button + volume slider. Status shows current input · Muted / Standby. Sound mode, sleep timer, volume up/down, and the Zone 2 device are available via the generic device API and HomeKit but aren't yet in this hand-built tile — say the word if you want those surfaced there too.

---

### `beosound`

```json
"beosound": {
  "host": "192.168.1.101",
  "port": 8080,
  "name": "Beosound Balance",
  "maxVolume": 90,
  "pollInterval": 10,
  "sources": {
    "TV": "tv:1111.2222.33445566@products.bang-olufsen.com",
    "Music": "radio:1111.2222.33445566@products.bang-olufsen.com"
  }
}
```

Connects to a **Bang & Olufsen** network speaker over its local "BeoPlay App" REST API (port 8080). This surface predates the current Mozart platform but was kept for backward compatibility, so one client covers both legacy BeoPlay products (A9, A6, M3/M5, BeoSound 1/2 Gen1, Beolit) and current Mozart-platform speakers (Beosound Balance/Level/Emerge/A5/A9, Beolab 8/28/50/90, Beoconnect Core). Polls on an interval rather than using the device's push-notification stream.

| Field | Default | Description |
|---|---|---|
| `host` | — | Speaker IP address or hostname |
| `port` | `8080` | Local REST API port (8080 on all models) |
| `name` | `Beosound <host>` | Display name on the dashboard |
| `maxVolume` | `90` | Maximum volume level (device-reported range; 90 is typical) |
| `pollInterval` | `10` | Seconds between polls (minimum enforced: 3) |
| `sources` | `{}` | Friendly name → source ID map, used for the source-selection control. Find your device's IDs at `GET http://<host>:8080/BeoZone/Zone/ActiveSources` |

**Requests sent:** `GET/PUT /BeoDevice/powerManagement/standby` (`{"standby":{"powerState":"on"\|"standby"}}`), `GET /BeoZone/Zone/Sound/Volume`, `PUT /BeoZone/Zone/Sound/Volume/Speaker/Level` (`{"level": N}`), `PUT /BeoZone/Zone/Sound/Volume/Speaker/Muted` (`{"muted": true\|false}`), `GET /BeoZone/Zone/ActiveSources`, `POST /BeoZone/Zone/ActiveSources` (`{"primaryExperience":{"source":{"id": "..."}}}`) for source selection.

**Dashboard tile:** none yet — controls (power, volume, volume up/down, mute, source select) are reachable via the generic device API and HomeKit. Say the word if you want a bespoke tile like Denon's.

**Note:** this integration's endpoint shapes are reverse-engineered community knowledge, not an official spec, and haven't been verified against real hardware in this repo — test against your actual speaker and report back if a firmware revision differs.

---

### `sony`

```json
"sony": {
  "host": "192.168.1.28",
  "psk": "0000",
  "name": "Living Room TV",
  "maxVolume": 100,
  "pollInterval": 10,
  "inputs": {
    "HDMI 1": "extInput:hdmi?port=1",
    "HDMI 2": "extInput:hdmi?port=2"
  }
}
```

Connects to a **Sony Bravia** Android TV / Google TV over its local REST API (JSON-RPC over `POST http://<host>/sony/<service>`), authenticated with a Pre-Shared Key rather than a PIN-pairing flow.

**One-time setup on the TV:** Settings → Network & Accessories → Home network → IP control → Authentication → enable "Pre-Shared Key" and set a key matching `psk` below. For power-on over the network to work while the TV is fully off (not just standby-with-network), also enable "Remote start" (sometimes called "Quick start").

| Field | Default | Description |
|---|---|---|
| `host` | — | TV IP address or hostname |
| `psk` | — | Pre-Shared Key configured on the TV (see above) |
| `name` | `Sony TV <host>` | Display name on the dashboard |
| `maxVolume` | `100` | Maximum volume level |
| `pollInterval` | `10` | Seconds between polls (minimum enforced: 3) |
| `inputs` | `{}` | Friendly name → Sony content URI map, used for the source-selection control (e.g. `extInput:hdmi?port=1`) |

**Requests sent:** `system.getPowerStatus` / `setPowerStatus`, `audio.getVolumeInformation` / `setAudioVolume` (accepts absolute `"20"` or relative `"+1"`/`"-1"`) / `setAudioMute`, `avContent.getPlayingContentInfo` / `setPlayContent`.

**Dashboard tile:** none yet — controls (power, volume, volume up/down, mute, source select) are reachable via the generic device API. Say the word if you want a bespoke tile.

**Note:** `getPlayingContentInfo` returns a JSON-RPC error whenever the TV is sitting on the Android/Google TV home launcher rather than an actual input/app — that's expected and shown as input `"Home"`, not surfaced as a poll failure.

---

### `googletv`

```json
"googletv": {
  "host": "192.168.1.29",
  "name": "Bedroom TV",
  "cert": { "key": "-----BEGIN PRIVATE KEY-----...", "cert": "-----BEGIN CERTIFICATE-----..." },
  "apps": {
    "Netflix": "https://www.netflix.com/title.*",
    "YouTube": "https://www.youtube.com/tv"
  }
}
```

Connects to **any brand's Android TV / Google TV** (TCL, Sharp, ...) over the **Android TV Remote v2** protocol — protobuf over mutually-authenticated TLS (ports 6467 for pairing, 6466 for control), the same protocol the official Android TV Remote / Google TV phone app uses. There's no brand-specific API; Google TV is Google TV regardless of who made the set. (Sony Bravia has its own, better local REST API — see `sony` instead.)

**One-time pairing:** run `node scripts/googletv-auth.js <tv-ip>` — the TV shows a 6-digit code, type it in when prompted, then paste the printed `cert` block (a private key + certificate pair) into config.json. Unlike Sony's Pre-Shared Key, there's no way to skip the interactive pairing step — it's baked into the protocol.

| Field | Default | Description |
|---|---|---|
| `host` | — | TV IP address or hostname |
| `cert` | — | `{ key, cert }` PEM pair from `scripts/googletv-auth.js` — required, the client won't start without it |
| `name` | `Google TV <host>` | Display name on the dashboard, and the name shown on the TV's "connected devices" list |
| `apps` | `{}` | Friendly name → app deep-link URI map (e.g. `https://www.netflix.com/title.*`), used for the app-launch control. Find them by decompiling the app's APK (`android:host` in `AndroidManifest.xml`) or searching for known deep-link schemes. |

**Controls:** power and mute are toggles (the protocol only supports flipping state, not setting it directly — LSH compares against the last known state before toggling, so it doesn't flip the wrong way if the dashboard's state is briefly stale), volume up/down, home, back, and app launch (if `apps` is configured).

**If pairing breaks** (TV factory reset, or removed from its "connected devices" list): the client logs `TV rejected the certificate (unpaired)` — re-run the pairing script and update `cert`.

---

### `googlehome`

```json
"googlehome": {
  "devices": [
    { "host": "192.168.1.41", "name": "Kitchen Speaker" },
    { "host": "192.168.1.42", "name": "Living Room Display" }
  ],
  "pollInterval": 10
}
```

Controls **Google Home / Nest speakers and displays** (or any other Chromecast-built-in device) over the local **Cast v2** protocol — no Google account, cloud project, or pairing involved. Find each device's IP via the Google Home app (device settings → Wi-Fi info) or your router's DHCP client list; there's no auto-discovery, matching how LSH's other static device lists (Reolink, Shelly, ...) work.

| Field | Default | Description |
|---|---|---|
| `devices` | `[]` | `{ host, name }` entries — `name` defaults to `Google Home <host>` |
| `pollInterval` | `10` | Seconds between polls (minimum enforced: 5) |

**Controls:** volume (real absolute 0–100 set — unlike `googletv`'s toggle-only volume, Cast genuinely supports setting a level), mute, and play/pause/stop. Play/pause/stop only do anything while something is actively cast to the device — LSH never launches the default media receiver app itself (that would interrupt whatever's already showing, e.g. Assistant routines or ambient photos on a Nest Hub), so those controls attach to an existing session or silently no-op if the device is idle.

**Sensors:** `playbackState` (`idle`/`playing`/`paused`/`buffering`) and `nowPlaying` (media title, shown in the same "Now Playing" banner as Sonos/Denon/Sony).

---

### `roborock`

```json
"roborock": {
  "devices": [
    { "host": "192.168.1.60", "token": "abcdef0123456789abcdef0123456789", "name": "Living Room" }
  ],
  "cloud": {
    "email": "you@example.com",
    "password": "",
    "duid": ""
  }
}
```

Two transports under one config key, since Roborock split its fleet across two different protocols:

- **`devices[]`** — local **Xiaomi miio** protocol (UDP port 54321) for Roborock's earlier/Xiaomi-branded models. `token` is the per-device miio encryption token (extract it with `python-miio` or the Mi Home token-dump tools — not the same as the Roborock app password). Polled every 15s; commands (start/pause/stop/dock/spot clean, fan speed) sent as encrypted miio RPCs.
- **`cloud`** — Roborock's own **cloud + MQTT** protocol for app-only devices (e.g. the Q Revo) that don't speak miio. Email/password login (Hawk-signed), device list resolved from the account's home data; `duid` optionally pins one specific device on a multi-device account. Protocol details ported from the community `python-roborock` reference (v1 message codec, MQTT credential derivation, Hawk auth). Settings → Roborock Cloud has a Test Login button.

**Cloud-only extras:** consumable life (filter/brush/mop wear, refreshed at most every 5 min), per-room mapping (`get_room_mapping`) with multi-room clean-segment commands, and a rendered live map (PNG, decrypted/decompressed from the device's raw map payload) shown in the device modal.

Exposed to HomeKit as a vacuum via the same `Fanv2` impersonation trick used for Landroid below (HomeKit has no native robot-vacuum accessory type either).

---

### `karcher`

```json
"karcher": {
  "email": "you@example.com",
  "password": "",
  "region": "eu",
  "sn": ""
}
```

Connects **Kärcher Home Robots** vacuums (RCV5, RCV3, RCF5) — the same account/login as the Kärcher Home app. There is **no local API** for these robots; everything, including the official app, goes through 3iRobotix's cloud (not Kärcher's own servers), over MQTT. An outage on their end makes the robot unreachable here too, same tradeoff as `roborock.cloud` above.

- `email` / `password` — your Kärcher Home account credentials. Settings → Kärcher Home Robots has a Test Login button.
- `region` — `eu`, `us`, or `cn`, whichever your account was registered in (default `eu`)
- `sn` — optional, pins one specific robot's serial number on a multi-robot account

Protocol ported from the MIT-licensed [`python-karcher`](https://github.com/lafriks/python-karcher) reference (login/signing/AES-128-ECB encryption/property polling) and cross-checked against the [`karcher-rcv5-ha`](https://github.com/vosadci/karcher-rcv5-ha) Home Assistant integration for the command set (start/pause/stop/dock/locate/fan-speed/cleaning-mode), verified there against real RCV5 hardware. Session tokens are cached to `persist/karcher-session.json` to avoid re-logging in on every restart.

**Not implemented**: per-room/zone cleaning, map fetch, mop water-level control — whole-home clean plus pause/stop/dock/locate/fan-speed/cleaning-mode covers the common case; room selection would need its own UI (see Roborock's `get_room_mapping` support above for what that looks like) and is a reasonable follow-up rather than a blocker for a first working integration.

Exposed to HomeKit the same way as Roborock above (`Fanv2` impersonation).

---

### `ecovacs`

```json
"ecovacs": {
  "email": "you@example.com",
  "password": "",
  "country": "PL",
  "did": "",
  "pollSeconds": 60
}
```

Connects **Ecovacs Deebot** robot vacuums (and yeedi) — the same account as the Ecovacs Home app, cloud only (Ecovacs has no local API). Built on the [`ecovacs-deebot`](https://github.com/mrbungle64/ecovacs-deebot.js) library (npm dep, installed with the module; GPL-3.0), which handles the portal login and the per-robot MQTT session (XMPP for legacy models). Current JSON-protocol models (OZMO 920/950, T8, T9, T10, X1, N8, U2) are the best supported.

- `email` / `password` — Ecovacs Home account. Settings → Appliances & Robots → **Ecovacs Deebot** has a Test Login button that lists the robots with their ids.
- `country` — two-letter code of the country the account was registered in (default `PL`); it picks the Ecovacs region.
- `did` — optional, limit to one robot on a multi-robot account.
- `pollSeconds` — battery / clean / charge state is pushed by the robot and also re-requested this often (default 60, min 30).

Each robot is a device `ecovacs/<did>`: `battery` (%), `status` (Cleaning / Returning / Charging / Paused / Idle / Error), `cleaning` (toggle — on starts an auto clean, off sends it to the dock; HomeKit switch), `error` (text, empty when fine), `charging`, `online`. `POST /api/device/ecovacs/<did>/command` also takes `stop`, `pause`, `resume` and `locate` through `_writeCapability`. A stable client id is kept in `persist/ecovacs.json`; a failed login is retried every 60 s.

**Not implemented**: rooms / spot areas, maps, suction and water level, consumables.

---

### `landroid`

```json
"landroid": {
  "brand": "worx",
  "email": "you@example.com",
  "password": "",
  "pollInterval": 60
}
```

Connects a **Worx Landroid** robot mower — or a **Kress** or **Landxcape** sister-brand unit, same cloud backend under a different skin — via the Worx cloud. Login is an OAuth2 password grant against the brand's auth host; device state is read by polling the cloud REST API; commands (start/pause/stop/dock) are sent over the mower's AWS-IoT MQTT channel.

| Field | Default | Description |
|---|---|---|
| `brand` | `worx` | `worx`, `kress`, or `landxcape` — selects the auth host, API host, and OAuth client ID |
| `email` / `password` | — | Your Worx/Kress/Landxcape app account credentials |
| `pollInterval` | `60` | Seconds between status polls |
| `authHost` / `apiHost` / `clientId` | brand default | Override if a brand moves its endpoints (this has happened before — Worx moved auth from `id.eu.worx.com` to `id.worx.com` in 2025/2026) |
| `edgeCutDuration` | `30` | Minutes requested for an on-demand edge-cut run (see below) |

**Sensors:** battery percentage, battery charging state, mower status. Exposed to HomeKit via the `Fanv2` service (impersonating a vacuum/fan — HomeKit has no native robot-mower accessory type, so this is the standard trick for a start/stop tile in the Home app).

**Commands:** `mow` (start/stop) and `home` (return to dock) as before. Two more are exposed as controllable switches:
- `edgeCut` — requests an on-demand edge-cutting run. There's no dedicated cmd code for this on the Worx protocol; it's requested the same way the official app does it, via a one-time schedule entry (`cfg.sc.once`) starting now with the edge-cut flag set, running for `edgeCutDuration` minutes.
- `zoneTraining` — sends cmd code `4` (zone training). Note that on real hardware zone training is normally a physical, on-mower process (walk the mower to each zone boundary and press its button); this switch is unverified against a live account and may not actually start training remotely — treat it as best-effort like the other MQTT commands.

**Note:** status polling is the reliable core of this integration; the AWS-IoT MQTT command path (including edge cut and zone training) is best-effort and should be verified against a live account — the auth/API endpoints are brand-specific and do drift over time (see `pyworxcloud`'s `clouds.py` for current canonical values if commands stop working).

---

### `mc6`

```json
"mc6": {
  "broker": "192.168.1.20",
  "port": 1883,
  "username": "",
  "password": "",
  "devices": [
    { "mac": "AABBCCDDEEFF", "name": "Living Room AC" }
  ]
}
```

Controls **MC6-based mini-split / AC controllers** (the WiFi-to-IR bridge boards used by several budget AC-control brands) over MQTT. Subscribes to `updData/<mac>` for each configured device and publishes commands back the same way.

**Sensors:** temperature, humidity, setpoint (5-35°C, controllable), mode (`cool`/`heat`/`fan_only`/`dry`, read-only), fan speed (`high`/`medium`/`low`/`auto`, read-only), on/off (controllable). Bridged to HomeKit as a temperature sensor.

**Wi-Fi thermostats over Modbus TCP:** an MC6 thermostat with a `host` is read directly on the local network, without MQTT (`broker` can be left out). Switch it to Wi-Fi Modbus TCP mode first. Add it in **Settings → Heating controllers & MC6**, where **Test** reads each thermostat once, or in `config.json`:

```json
"mc6": {
  "devices": [
    { "host": "192.168.0.101", "name": "Living room", "port": 502, "unitId": 1, "pollInterval": 10, "mac": "483FDA980FF9" }
  ]
}
```

Only `host` is required. It adds a floor temperature sensor and shows up in HomeKit as a thermostat. `mac` names the device; without it the host does, so keep it once set, or HomeKit and the schedules lose the thermostat. The thermostat serves one connection at a time, so LSH queues polls, commands and tests. It refuses changes while its screen is in standby; the error then says so, and HomeKit shows the command as failed.

**Timers & schedules:** each device supports a one-shot countdown timer and any number of recurring daily on/off schedule entries, driven via REST (no Settings UI yet — see `docs/lsh-api-endpoints.md`):

```
POST   /api/mc6/:mac/timer          { "minutes": 30, "action": "off" }   # one-shot, fires once then clears
DELETE /api/mc6/:mac/timer                                               # cancel the countdown
POST   /api/mc6/:mac/schedule       { "time": "22:00", "action": "off", "days": [1,2,3,4,5] }  # days omitted = every day
DELETE /api/mc6/:mac/schedule/:id
GET    /api/mc6/:mac/schedule                                           # { countdown, daily: [...] }
```

Both are persisted to `persist/mc6-schedules.json` and survive an LSH restart — the countdown re-arms against its original target time, and daily entries keep firing at `HH:MM` (checked every 30s, guarded so each entry fires at most once per day).

---

### `vents`

```json
"vents": {
  "host": "192.168.1.x",
  "port": 4000,
  "deviceId": "0123456789ABCDEF",
  "password": "1111",
  "name": "Ventilation",
  "pollInterval": 30,
  "params": {}
}
```

Controls a **VENTS / Blauberg decentralised HRV** unit (e.g. VENTS A21, TwinFresh Expert, Vento Expert) over its local UDP protocol on port 4000 — a reverse-engineered binary framing (`FD FD | 02 | id | pwd | func | data | checksum`) implemented with no external dependency.

**Sensors:** state (on/off, controllable), speed 1-3 (controllable), boost mode (controllable), manual speed 0-255% (controllable), humidity, temperature, filter countdown days, filter alarm.

**Note:** the UDP *framing* is model-independent, but the *parameter register IDs* differ per model — `DEFAULT_PARAMS` covers the common Vento/TwinFresh map; override any id in `vents.params` if your unit reports different registers.

---

### `waveshare`

```json
"waveshare": {
  "devices": [
    { "name": "Gate Controller", "host": "192.168.1.x", "port": 502, "slaveId": 1, "relayCount": 8 }
  ]
}
```

Controls **Waveshare Modbus TCP relay boards** (any Waveshare Modbus relay module reachable over TCP/IP, including ones behind a serial-to-Ethernet converter) — speaks raw Modbus TCP with no external library, frames built and parsed by hand.

Each relay (`relayCount` of them, per device) is registered as an independent controllable toggle sensor, commandable via the normal `POST /api/device/:key/command` endpoint.

---

### `tedee`

```json
"tedee": {
  "devices": [
    { "name": "Front Door Bridge", "host": "192.168.1.x", "apiToken": "", "pollInterval": 5 }
  ]
}
```

Controls **Tedee smart locks** through a **Tedee Bridge**'s local REST API — no cloud round-trip for lock control. Enable it first in the Tedee mobile app (select the Bridge → **Settings** → **API** → toggle on), which is also where `apiToken` is shown; `host` is the Bridge's local IP (also shown there).

Each config entry is one physical Bridge; a Bridge with several paired locks exposes every one of them as its own controllable device (`GET /lock` returns them all in a single poll, every `pollInterval` seconds). Each lock gets a controllable **Lock** toggle (HomeKit-exposed as a real Lock accessory, not a generic switch) plus read-only **Status**, **Battery**, **Door**, and **Jammed** sensors.

Untested against real hardware from this codebase — implemented against Tedee's own published [Bridge API reference](https://docs.tedee.com/bridge-api) (OpenAPI spec + webhook event docs), not guessed.

---

### `yale`

```json
"yale": {
  "username": "you@example.com",
  "password": "",
  "loginMethod": "email",
  "pollInterval": 30
}
```

**Yale doorbell cameras** — specifically the "Yale Access" line (Yale Connect / the ex-August-made doorbells), talking to the same cloud API `yalexs` (bundled with Home Assistant's official Yale integration) uses. Note this is *not* the Yale Sync alarm hub (`yale_smart_alarm` in Home Assistant, a different cloud entirely) and not the generic "Yale View" NVR app — those are unrelated backends with no camera support or no known public API respectively.

`loginMethod` is `"email"` or `"phone"`, matching whichever you use to sign into the Yale/August app. Each doorbell becomes a device with **Status**, **Online**, and **Battery** sensors plus a snapshot (`/api/yale-camera/<id>/snapshot`, proxied so credentials never reach the browser) — no live RTSP stream, since this is a cloud snapshot API, not a local one.

First login on a fresh install requires a one-time email/SMS verification code. Easiest path: Settings → Cameras → **Yale Doorbell Cameras** — fill in the fields, click **Test Connection** to send the code, enter it, click **Verify**, then **Save** and restart. Headless/no-UI alternative: `node scripts/yale-verify.js`. Either way, once verified the server re-authenticates on its own indefinitely. Locks on the same account are intentionally out of scope for this integration.

### `yaleKeypadBle`

```json
"yaleKeypadBle": {
  "adapter": "hci0",
  "readDeviceInfo": false,
  "devices": [
    { "name": "Keypad Wejście", "mac": "98:1B:B5:66:07:9F", "model": "AK-R4" }
  ]
}
```

**Yale/August keypad presence over local Bluetooth** (keypad only — it never touches the lock), read directly by the LSH host via BlueZ/D-Bus. Same host requirement as `lshBle`: `bluetoothd` running and the LSH user in the `bluetooth` group (so it suits the Arduino UNO Q). Each configured keypad becomes a `yale-keypad-ble/<id>` device with **Present** (an advertisement seen within `presenceTtl`, default 180 s) and **Signal** (RSSI, dBm), plus Model/Serial/Firmware.

What it **cannot** do, and why: the keypad's key presses and battery live behind its vendor-encrypted August session characteristics, which need the device's *offline key* (minted by the Yale/August cloud) and the keypad session protocol — so without that key only BlueZ-level presence/signal and the static Device Information are available. `model`/`serial`/`firmware` come from the `devices[]` entry; set `readDeviceInfo: true` to instead read them once over a brief GATT connect (off by default — a connect holds a BLE link to a lock-paired device). Find a keypad's MAC with `bluetoothctl scan on` (it advertises as `ASSA ABLOY <serial>`). Untested against real hardware — the D-Bus/connect path needs a real keypad to verify.

### `yale` (keypads via the cloud)

**Yale Access keypads** on the same account are picked up automatically (set `"keypads": false` to turn this off). Only the keypad is exposed, not the lock: each lock with a paired keypad becomes a `yale-keypad/<id>` device with **Battery** (approximated from Yale's Full/Medium/Low), **Battery level**, **Last action**, **Last user** and **Last used**, read from the house activity feed (keypad unlocks/locks and the one-touch lock button). Nothing on the keypad or lock can be controlled from LSH. Lock details refresh every 10 min, keypad activity on every poll.

Untested against a real Yale account from this codebase — implemented against `yalexs`'s documented, currently-shipping wire protocol (github.com/Yale-Libs/yalexs), not guessed.

---

### `smartbob`

```json
"smartbob": {
  "host": "192.168.1.20",
  "port": 1883,
  "username": "",
  "password": "",
  "name": "SmartBob",
  "entities": [
    { "stateTopic": "smartbob/relay1/state", "commandTopic": "smartbob/relay1/set", "type": "switch", "name": "Relay 1" },
    { "stateTopic": "smartbob/temp1/state", "type": "temperature", "name": "Temp 1", "unit": "°C" }
  ]
}
```

A generic MQTT-topic device builder, in the same spirit as the Arduino integration below but grouping every configured entity into a **single** dashboard device (`smartbob/<name or host>`) rather than one device per board. Each entity is one sensor: `switch`/`light`/`boolean` types are controllable (publish `payloadOn`/`payloadOff`, default `ON`/`OFF`, to `commandTopic` when set) and `temperature`/`humidity`/`number` types are read-only, parsed from `stateTopic`.

---

### `arduino`

```json
"arduino": {
  "host": "192.168.1.100",
  "port": 1883,
  "username": "",
  "password": "",
  "devices": [
    {
      "name": "Sensor Board",
      "key": "sensor_board",
      "stateTopic": "arduino/board/state",
      "commandTopic": "arduino/board/cmd",
      "sensors": [
        { "path": "temperature", "label": "Temperature", "unit": "°C" },
        { "path": "humidity",    "label": "Humidity",    "unit": "%" },
        { "path": "relay0",      "label": "Relay 1",     "type": "toggle",
          "payloadOn": "1", "payloadOff": "0" }
      ]
    }
  ]
}
```

Subscribes to MQTT topics and maps incoming JSON payloads to dashboard sensor readings. Works with Arduino (PubSubClient library), ESP32/ESP8266, Tasmota custom firmware, or any device publishing JSON over MQTT.

**`host`/`port`** — MQTT broker. Defaults to the main `mqtt.host`/`mqtt.port` if omitted.

**Device fields:**

| Field | Description |
|---|---|
| `name` | Display name on the dashboard |
| `key` | Optional unique store key (auto-derived from name if omitted) |
| `stateTopic` | MQTT topic that receives JSON payloads with all sensor values |
| `commandTopic` | MQTT topic for device-level commands (JSON `{ sensorPath: value }`) |
| `sensors` | Array of sensor descriptors (see below) |

**Sensor descriptor fields:**

| Field | Default | Description |
|---|---|---|
| `path` | — | JSON key in the state payload (also used as the store key) |
| `label` | same as `path` | Display label |
| `unit` | `""` | Unit suffix (e.g. `°C`, `%`, `V`) |
| `type` | read-only | `"toggle"` for on/off switch, `"range"` for slider, omit for read-only |
| `payloadOn` / `payloadOff` | `"1"` / `"0"` | Published payload for toggle commands |
| `min` / `max` | `0` / `100` | Range sensor bounds |
| `stateTopic` | device `stateTopic` | Per-sensor topic (receives a single value, not JSON) |
| `commandTopic` | device `commandTopic` | Per-sensor command topic (publishes raw payload) |
| `jsonKey` | same as `path` | Override the JSON key when it differs from `path` |

**Payload coercion:** `1`/`true`/`on` → `1`, `0`/`false`/`off` → `0`, numeric strings → float, everything else kept as string.

**Arduino example sketch** (PubSubClient):
```cpp
void loop() {
  StaticJsonDocument<128> doc;
  doc["temperature"] = dht.readTemperature();
  doc["humidity"]    = dht.readHumidity();
  doc["relay0"]      = digitalRead(RELAY_PIN);
  char buf[128];
  serializeJson(doc, buf);
  client.publish("arduino/board/state", buf);
  delay(5000);
}
```

---

### `suppla`

```json
"suppla": {
  "token": "your-personal-access-token",
  "server": "https://cloud.supla.org",
  "pollInterval": 30
}
```

Connects to the **Suppla** cloud or a self-hosted Suppla server. All channels are discovered automatically.

| Field | Default | Description |
|---|---|---|
| `token` | — | Personal access token — create at Suppla Cloud → Security → Personal Access Tokens |
| `server` | `https://cloud.supla.org` | API base URL. For self-hosted: `https://your-server.com` or `http://...` |
| `pollInterval` | `30` | How often to refresh all channel states (seconds) |

**Channel types discovered:**

| Function | Dashboard control |
|---|---|
| `LIGHTSWITCH`, `POWERSWITCH`, `STAIRCASETIMER` | Toggle switch |
| `DIMMER`, `RGBLIGHTING`, `DIMMERANDRGBLIGHTING` | Brightness slider (0–100 %) |
| `CONTROLLINGTHEROLLERSHUTTER`, `CONTROLLINGTHEROOFWINDOW` | Position slider (0 = open, 100 = closed) |
| `CONTROLLINGTHEGARAGEDOOR`, `CONTROLLINGTHEGATEWAY` | Toggle (open/close) |
| `CONTROLLINGTHEDOORLOCK` | Toggle (open/lock) |
| `THERMOMETER` | Temperature readout (°C) |
| `HUMIDITY` | Humidity readout (%) |
| `HUMIDITYANDTEMPERATURE` | Temperature + humidity pair |
| `OPENCLOSESENSOR`, binary types | Read-only indicator |
| `ELECTRICITYMETER` | Power (W) + energy (kWh) |

Channels are grouped by **physical device** (ioDevice) into a single dashboard card. The card label uses the device comment field if set, otherwise the device name.

---

### `ffmpegRtsp`

```json
"ffmpegRtsp": {
  "enabled": true,
  "basePort": 8554,
  "ffmpegPath": "ffmpeg"
}
```

Re-streams each camera's RTSP URL through a built-in per-camera RTSP server so Loxone (or any other RTSP client) can connect to a stable local URL. Requires `ffmpeg` installed on the server.

- `basePort` — first port in the range; camera 0 → `basePort`, camera 1 → `basePort + 1`, etc.
- `ffmpegPath` — full path to the `ffmpeg` binary, or just `"ffmpeg"` if it is on `$PATH`
- Each camera stream is available at `rtsp://<host>:<port>/<camera-slug>`
- FFmpeg runs in listen mode per camera and restarts automatically after each client disconnects (truly on-demand)

The **Settings → Cameras → FFmpeg RTSP Proxy** section shows the ready-to-paste RTSP URLs for each camera.

### `sip`

```json
"sip": {
  "wsUrl":       "wss://192.168.1.1:5443",
  "username":    "101",
  "domain":      "192.168.1.1",
  "password":    "secret",
  "displayName": "Lightweight Smart Home",
  "dtmfUnlock":  "#",
  "relayIndex":  0
}
```

WebSocket SIP client registration (dashboard registers as an extension on UniFi Talk, a Loxone Miniserver's Intercom, or any SIP PBX with WebSocket transport — `wss://` for Talk, `ws://` for Loxone's local intercom port). `dtmfUnlock` is the DTMF tone sent through the live call when the **Unlock** button is pressed; `relayIndex` is an LSH relay pulsed for 2.5 s at the same time (independent of whether the far end reacts to the DTMF tone).

This is a separate feature from the embedded SIP *server* below, which receives calls rather than registering as a client:

```json
"sip": {
  "enabled":        true,
  "port":           5060,
  "domain":         "",
  "allowFrom":      "",
  "cameraName":     "Front Door",
  "doorRelay":      0,
  "doorPulseMs":    3000,
  "autoAnswer":     false,
  "rtpPort":        40000,
  "audioHttpPort":  40001,
  "ffmpegPath":     "ffmpeg"
}
```

A SIP-native door station (2N, DoorBird, Akuvox, Grandstream, Loxone's own Intercom acting as a client, …) dials LSH directly on `port`; the incoming INVITE surfaces as a ring on the dashboard (`src/components/IncomingCall.jsx`) with the matching camera feed, answer/decline, and — if `doorRelay` is set — an open-door button that pulses that relay for `doorPulseMs`. `allowFrom` optionally restricts by caller (case-insensitive substring match against the SIP `From` user). Ring/call/caller state also mirrors into the DataStore (`sip/doorbell/ring`, `/inCall`, `/caller`) for `loxoneOut` or anything else that wants it.

**Two-way audio:** on answer, a real PCMU/8000 SDP is negotiated (not a signalling-only fake answer) and bridged via two ffmpeg subprocesses (`src/sip-audio-bridge.js`) — one turning the caller's incoming RTP into a live MP3 stream the dashboard plays, one turning the dashboard's "Hold to talk" mic capture into outgoing RTP back to the caller. Requires `ffmpeg` on the server (`ffmpegPath`, or reuses `ffmpegRtsp.ffmpegPath` if set). `rtpPort`/`audioHttpPort` are fixed local ports (only one call is handled at a time, so no dynamic allocation needed). Expect noticeably higher latency than a phone call — this trades call quality for not needing a server-side WebRTC/DTLS-SRTP stack, which this repo doesn't have.

### `paging`

```json
"paging": {
  "enabled": true,
  "rooms": [
    { "id": "livingroom", "label": "Living Room" },
    { "id": "bedroom",    "label": "Bedroom" }
  ]
}
```

Room-to-room paging (intercom) — see [Paging (Room Intercom)](#paging-room-intercom) below. `rooms` is the fixed, config-driven list of pageable rooms; each needs a browser (Wall Dashboard tablet, or any dashboard tab) registered to it before it can send or receive a page.

### `cameras`

```json
"cameras": [
  {
    "name": "Front Door",
    "url": "rtsp://localhost:8554/FrontDoor",
    "snapshotUrl": "http://192.168.1.x/snapshot.jpg",
    "mjpegUrl": "",
    "webrtcUrl": "http://go2rtc:1984/api/webrtc?src=FrontDoor"
  }
]
```

Priority order for the live preview: `webrtcUrl` → `mjpegUrl` → `snapshotUrl` (polled every 2 s). UniFi Protect, Reolink and KENIK cameras are automatically added to this list.

Any manual camera with an `"onvif": { "host": "192.168.1.x", "port": 80, "username": "", "password": "" }` section gets a press-and-hold **PTZ pad** in the camera modal (pan/tilt/zoom over ONVIF `ContinuousMove`; also see `ptz: true` for Reolink and `onvif` per KENIK channel).

Tuya / Smart Life cameras get the same pad with `"tuyaPtz": { "deviceId": "bf03…", "via": "smartlife" }`: commands go through the Smart Life web player's PTZ endpoints, signed in with the login `tuya-ipc-terminal` keeps in `~/tuya-ipc-terminal/.tuya-data` (`session` points elsewhere: a `user_*.json` file or its folder), so no Tuya IoT project is needed. Pan and tilt only; the zoom buttons are hidden. Without `via`, `tuyaPtz` uses the IoT project in `tuyaCloud` (`accessId`, `accessSecret`, `region`) instead.

In HomeKit, a camera with `onvif` or `tuyaPtz` gets four switches, **Left / Right / Up / Down**: turning one on moves the camera for `ptzStepMs` (default 1000, 200–5000), stops it, and the switch turns itself off again.

**Battery cameras (Tuya).** A Tuya / Smart Life camera that sleeps between uses gets `"tuyaWake": { "deviceId": "bf03…" }`, together with a top-level `"tuyaIpc": { "dir": "/path/to/tuya-ipc-terminal" }` (the bridge must support `cameras wake <deviceId>`). LSH then wakes it when its live view opens, the camera window gets a **Wake** button that wakes it again and reconnects, and HomeKit gets a momentary **`<camera>` Wake** switch for Siri and automations. The camera streams for about 3 minutes after its last viewer. Snapshots don't wake it, because polling would drain the battery. Its SD-card recordings are listed too; each clip you play is copied to the archive (`tuyaIpc.archiveDir`), so it plays from disk next time. API: `POST /api/camera/wake/:idx`, where `:idx` is the camera's position in `cameras`, from 0.

**Waypoints.** Every camera with `tuyaPtz` or `onvif` gets **Waypoints** in its camera window (`src/ptz-waypoints.js`). To make one, aim the camera and press *Save this view*; click a saved view's thumbnail to go back to it.

A waypoint is a picture, not a timed move. On Tuya cameras a quarter-second press already turns about 15°, and the cloud delays both start and stop, so timed moves don't land in the same place twice. To go to a waypoint, LSH compares the live frame with the saved one, measures how far the view is off, presses the PTZ in proportion, and looks again until the view lines up:
- Matching uses edge images, so the hall light being on or off, or day and night (infrared), matters little.
- When the saved view isn't in the picture, it pans in steps to find it, turning back at an end stop.
- From each press it measures what the camera actually did, and learns the direction, the smallest step and the speed. That goes in `persist/ptz-waypoints.json`; the pictures go in `persist/ptz-waypoints/<camera>/`.

On Wejście it took one correction (8 s) from 25° away, and about a minute from the far side of the room in infrared. It lands within about half a "tap", around 3°.

Frames come from go2rtc's frame API when `webrtcUrl` is a go2rtc URL. Otherwise they come from `snapshotUrl`, or as one RTSP grab, which is slow through a cloud relay.

To turn waypoints off for a camera, set `"waypoints": false`. To tune them, set `"waypoints": { "settleMs": 3500, "maxSteps": 16, "tolerancePx": 3 }`; `settleMs` is the wait after each press, to cover the stream's delay.

In flows, device `ptz/<camera>` has a **Go to …** trigger per waypoint, plus `waypoint` (the last one reached) and `moving`.

API:
- `GET /api/camera/waypoints/:cam`
- `POST /api/camera/waypoints/:cam {name}`
- `PATCH|DELETE /api/camera/waypoints/:cam/:id`
- `POST /api/camera/waypoints/:cam/:id/goto` (answers when it's there or gave up)
- `GET /api/camera/waypoints/:cam/:id.jpg`

### Camera recordings (`cameras[].record`)

```json
{ "name": "Wejście", "url": "rtsp://localhost:8554/Wejście", "record": { "days": 7, "maxMB": 2000, "postSeconds": 20, "maxMinutes": 10 } }
```

Motion-triggered clips for any manual camera with an RTSP `url`, also ones whose own cloud or SD storage LSH can't reach (Tuya). When [`objectDetection`](#objectdetection) sees something on the camera (the same `objectdetect/<slug>/any/detected` signal HKSV uses; `motionSource` names the detection camera if the names differ), ffmpeg copies the stream into an MP4 and keeps going while motion lasts, then `postSeconds` more, at most `maxMinutes` per clip. Video is copied as-is and audio becomes AAC. Each clip gets a thumbnail. Clips older than `days` are deleted, and the oldest go first once the camera's folder passes `maxMB`. They're stored in `recordings/<camera>/<YYYY-MM-DD>/<HHMMSS>.mp4` (top-level `recordingsDir` changes where).

The camera window on the dashboard lists them by day: thumbnails, an inline player, **Download**, **Delete** and **Record 30 s**. There is no pre-roll: a clip starts when motion is reported, and object detection checks every `pollInterval` seconds. Each camera also gets a `recorder/<camera>` device (`recording`, `clips`, `last`) for flows.

```
GET    /api/recordings                       cameras that record
GET    /api/recordings/:cam                  days with clips
GET    /api/recordings/:cam/:day             that day's clips
GET    /api/recordings/:cam/:day/:id.mp4     a clip (range requests) — :id.jpg its thumbnail
DELETE /api/recordings/:cam/:day/:id         delete a clip (admin)
POST   /api/recordings/:cam/record           { "seconds": 30 } record now (admin)
```

### `motionClips`

```json
"motionClips": {
  "cameras": ["Wejście"],
  "seconds": 30,
  "dir": "~/motion-clips",
  "keepDays": 14
}
```

Fixed-length MP4 clips from manual cameras with an RTSP `url`, recorded back to back for as long as [`objectDetection`](#objectdetection) reports something on the camera. They have their own page at **`/motion-clips`**, linked as **Clips** in the dashboard once a camera records: a timeline of the day, clips that follow each other joined into one event, a player and downloads, in the dashboard's language. Requires `ffmpeg`.

It is separate from [`cameras[].record`](#camera-recordings-camerasrecord), which makes one clip per motion and shows it in the camera window. A camera set up for both is recorded twice.

- `cameras` — camera names from the `cameras` list (default: every camera in `objectDetection.cameras`). A camera must also be watched by object detection, otherwise nothing triggers it
- `seconds` — clip length (default 30)
- `dir` — where clips go (default `~/motion-clips`): `<dir>/<camera>/<YYYY-MM-DD>/<HH-MM-SS>.mp4`
- `keepDays` — older days are deleted (default 14, `0` keeps everything)

A clip starts when detection reports, so it can begin up to one `pollInterval` after the motion. Changes need a restart.

```
GET /api/motion-clips                        cameras with clip length and days
GET /api/motion-clips/:cam/:day              that day's clips, newest first
GET /api/motion-clips/:cam/:day/:file        a clip (range requests; ?download=1 saves it)
```

### `reolink`

```json
"reolink": {
  "aiPollInterval": 5,
  "cameras": [
    { "name": "Driveway", "host": "192.168.1.50", "username": "admin", "password": "secret", "channel": 0, "stream": "main", "https": false, "port": 0, "webrtcUrl": "", "aiDetect": true }
  ]
}
```

Support for **Reolink PoE cameras and NVRs**. Each entry is one camera: a standalone PoE camera uses `channel: 0`; an NVR exposes several channels on the same `host` (one entry per channel). LSH pulls JPEG snapshots via Reolink's HTTP API (`cmd=Snap`) and proxies them at `/api/reolink/snapshot/<index>` so **the browser never sees the camera password**. The RTSP URL is built automatically as `rtsp://<user>:<pass>@<host>:554/h264Preview_<NN>_<main|sub>` for use with go2rtc / VLC / an NVR (set `webrtcUrl` to a go2rtc endpoint for in-dashboard live view).

- `channel` — 0 for a standalone camera, or the NVR channel index
- `stream` — `main` (full-res) or `sub` (low-res); default `main`
- `https` / `port` — override the snapshot transport (defaults: HTTP on port 80)
- `ptz: true` — shows a PTZ pad in the camera modal, driven by Reolink's `PtzCtrl` API (press-and-hold arrows / zoom, released = stop). Also enables a **presets** row (list + goto only — Reolink's CGI API has no documented "save preset" call, so presets must be created on-camera via the Reolink app/NVR UI first) and a **patrol** toggle (`PtzCtrl` start/stop-patrol — best-effort, reported unreliable on some models/firmware)
- `ir: true` — adds a night-vision toggle (`GetIrLights`/`SetIrLights`; some models only support Auto/Off, no explicit On)
- `floodlight: true` — adds a white-LED on/off toggle (`GetWhiteLed`/`SetWhiteLed`), preserving whatever brightness is already configured on the camera
- `siren: true` — adds a manual siren trigger (`AudioAlarmPlay`) — momentary, no persistent on/off state

**AI object detection** — cameras with onboard AI (most PoE models) get polled every `aiPollInterval` seconds (top-level, default 5) via `cmd=GetAiState`. Each category the camera actually supports — **person**, **vehicle**, **pet**, **face**, and any newer category a model reports — shows up as its own device (`Driveway — Person`, `Driveway — Vehicle`, …), each exposed to HomeKit as a motion sensor, so "person detected" and "vehicle detected" can drive separate automations instead of one generic motion trigger. Set `"aiDetect": false` on a camera to skip AI polling for it (e.g. to cut down on request volume for a large NVR); cameras without AI hardware simply never register any detection devices, no toggle needed.

---

### `dahua`

```json
"dahua": {
  "devices": [
    { "name": "dom", "host": "192.168.1.108", "username": "lsh", "password": "secret",
      "port": 80, "https": false, "rtspPort": 554, "stream": "main", "events": true }
  ],
  "holdSeconds": 10, "pollSeconds": 60,
  "mjpeg": { "fps": 10, "width": 640, "stream": "sub" }
}
```

**Dahua NVRs and IP cameras** (and the OEM lines built on the same firmware: Imou, Amcrest, Lorex, …) over the local HTTP CGI API with HTTP Digest auth (`src/dahua-client.js`, no npm deps). Settings → Cameras → **Dahua NVR & Cameras**; **Test** shows the model and the connected channels. Create a separate user on the NVR for LSH.

- **Cameras** — every *connected* channel of an NVR (unused inputs are skipped; set `channels: [1, 3]` to pick) becomes a camera tile named after the channel title. Snapshots are proxied at `/api/dahua/snapshot/<device>/<channel>` so the password never reaches the browser; the RTSP URL is `rtsp://user:pass@host:554/cam/realmonitor?channel=<n>&subtype=0` (`stream: "sub"` → `subtype=1`) for go2rtc / HomeKit / recording. `webrtcUrls: { "1": "http://go2rtc:1984/api/webrtc?src=brama" }` adds live view per channel.
- **Events** — LSH keeps the NVR's `eventManager.cgi?action=attach` stream open (heartbeat every 5 s, reconnects with backoff). Each channel is a device `dahua/<device>/<channel>` with `motion` (VideoMotion start/stop, HomeKit motion sensor) and `online` (NVR channel state, VideoLoss). **Person / Vehicle** (SmartMotionHuman / SmartMotionVehicle, or the object type of an IVS rule) and **Line crossing / Intrusion** (CrossLineDetection / CrossRegionDetection) each become their own device `dahua/<device>/<channel>/<kind>` with `detected` the first time the NVR reports one — a separate HomeKit motion sensor each, like Reolink's AI categories. Pulse-type events stay on for `holdSeconds`. `events: false` turns the stream off.
- **Loxone app** — it shows only JPEG / MJPEG, not RTSP. Per channel LSH serves **live MJPEG** at `/api/dahua/mjpeg/<device>/<channel>?token=<API token>`: ffmpeg converts the NVR's sub-stream (`mjpeg.stream`, default `sub`) to `mjpeg.fps` (default 10) at `mjpeg.width` (default 640 px) — started by the first viewer, one ffmpeg per channel shared by every viewer, stopped 10 s after the last one leaves; `?fps=` / `?width=` override per URL. **Snapshots** take `?width=` to scale the NVR's 4K still down. In Loxone Config add an **Intercom (custom)** block per camera with the live address as the video stream and the snapshot as the image; Settings → Dahua lists both addresses for every camera. Needs `ffmpeg` (`ffmpegRtsp.ffmpegPath` if it's not on the PATH). Load: about 5–8 % of a Raspberry Pi 5 core per watched camera at 640 px / 10 fps.
- `GET /api/dahua/status` — per device: reachable, model, event stream up, channels with their Loxone addresses, MJPEG viewers.

Test without hardware: `node scripts/dahua-simulator.js 8096` (login `admin` / `admin123`, type events such as `CrossLineDetection Pulse 1 Human`) and add host `127.0.0.1`, port `8096`. `test/dahua.test.js`.

**Not implemented**: PTZ, playback / recordings search, two-way audio, alarm outputs.

---

### `ring`

```json
"ring": {
  "pollInterval": 60,
  "batterySnapshotSeconds": 600,
  "streams": { "123456789": "http://127.0.0.1:1984/api/webrtc?src=ring_front" }
}
```

**Ring cameras and video doorbells** through Ring's cloud (`src/ring-client.js`, no npm deps). Ring has no public or local API; this uses the private API of the Ring app, as documented by the open-source `ring-client-api`. Ring can change it without notice. **Not yet run against a real Ring account** — it is exercised against a fake Ring cloud in `test/ring.test.js`.

- **Sign in once** — `node scripts/ring-auth.js` asks for the account e-mail, password and the verification code Ring sends, then restart LSH. The password is not stored; Ring's refresh token is kept in `persist/ring-auth.json` and rewritten every time Ring rotates it. `POST /api/settings/ring/login` `{ email, password, code }` does the same over the API (first call answers `needs2fa`). A token made with `ring-client-api`'s `ring-auth-cli` also works as `"refreshToken"`.
- **Cameras** — every doorbell and camera of the account becomes a camera tile (snapshot at `/api/ring/snapshot/<id>`) and a device `ring/<id>` with `online`, `battery` (battery models), `motionDetection`, `motion`, `ding` (doorbells), `lastEvent` / `lastEventTime`, and `light` / `siren` switches where the hardware has them.
- **Snapshots** — a wired camera gives a new picture every 10 s at most (`snapshotSeconds`), a battery one every 10 minutes (`batterySnapshotSeconds`), because each snapshot wakes the camera up.
- **Motion and doorbell presses arrive with a delay** of up to one `pollInterval` (seconds, minimum 20): Ring pushes them to phones as notifications, and LSH reads the last event when it polls.
- **Live video is not built in.** go2rtc (1.9.13 or newer) can stream Ring cameras: add `ring_front: ring:?device_id=…&refresh_token=…` to its config (its web UI → Add → Ring finds both values) and map the camera id to that stream's WebRTC URL in `streams`.
- Chimes, the Ring Alarm base station and smart lighting are not covered.

### `musicAssistant`

```json
"musicAssistant": {
  "url": "http://192.168.1.20:8095",
  "token": "<long-lived access token>",
  "players": ["Kitchen", "Living room"],
  "includeHidden": false
}
```

**[Music Assistant](https://www.music-assistant.io/) players as media devices** (`src/music-assistant-client.js`, uses the `ws` package). LSH keeps one WebSocket to the server (`/ws`), signs in with the token and follows the server's player and queue events — nothing is polled. **Not yet run against a real Music Assistant server**; it follows the protocol of the official client and is exercised against a fake server in `test/music-assistant.test.js`.

- **Token** — Music Assistant 2.7 and later (API schema 28+) require one: in Music Assistant open Settings → Profile → Long-lived access tokens, create a token and paste it here or in Settings → Denon, Sony, Sonos & Google Home → Music Assistant ("Test connection" checks it). Older servers need no token.
- **Devices** — each player becomes `musicassistant/<player id>` with `playing` (play/pause), `prev`, `next`, `stop`, `volume`, `mute`, `shuffle`, `power` (where the speaker supports it) and the read-only `track`, `artist`, `album`, `state`, `group`, `available`. Groups and stereo pairs are players too; the per-protocol legs of a speaker (its AirPlay/Cast/DLNA transport) are skipped. `players` limits the import to the listed names or ids; `includeHidden` also adds players hidden in the Music Assistant UI.
- **Play something** — `POST /api/music-assistant/play` `{ player, media, option?, radio? }` (also `GET` with a query, for Loxone and flows). `player` is a player id, its name or the LSH device key; `media` is a Music Assistant URI such as `library://playlist/3` or `spotify://track/…`; `option` is `play`, `replace`, `next`, `replace_next` or `add`. `GET /api/music-assistant/search?q=…&types=track,playlist` finds URIs; `GET /api/music-assistant/players` lists every player the server has; `GET /api/music-assistant/status` shows the connection.
- Browsing the library, queue editing, grouping players and announcements are not covered.

### `objectDetection`

```json
"objectDetection": {
  "cameras": [
    { "name": "Wejście", "url": "rtsp://localhost:8554/Wejście/hd" }
  ],
  "pollInterval": 15,
  "minConfidence": 0.5,
  "autoCreateFlows": true
}
```

Local object detection for cameras with **no on-device AI of their own** — the counterpart to Reolink's `aiDetect` above, for anything that only exposes a plain RTSP stream (e.g. the `tipc`/Tuya bridge, a generic IP camera, an ONVIF source). Every `pollInterval` seconds, grabs one JPEG frame per camera via `ffmpeg` (same technique as `src/rtsp-snapshot.js`, used for manual camera thumbnails) and runs it through [TensorFlow.js](https://www.tensorflow.org/js) + the [COCO-SSD](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd) model — 80 everyday object classes (person, car, dog, bicycle, …).

Deliberately uses the pure-JS `@tensorflow/tfjs` CPU backend rather than `@tensorflow/tfjs-node`: the native backend needs Node-ABI-matched prebuilt bindings per machine (and can hard-fail on newer Node versions — it calls a `util` function Node has since removed), a poor fit for a hub that runs across several different boxes. Slower per-inference (roughly 1s on a modern machine) but nothing to compile or match, which suits periodic snapshot polling fine.

- `pollInterval` — seconds between polls (min enforced: 5, default 15)
- `minConfidence` — 0–1 confidence threshold to count as a detection (default 0.5)
- `model` — which COCO-SSD base model to run **by default**: `lite_mobilenet_v2` (default, fastest), `mobilenet_v2` (more accurate, slower), or `mobilenet_v1` (smallest download). Changeable live from **Settings → 📷 Cameras → AI Camera Detection** — picking a model downloads it fresh from its CDN and validates it loads before saving, so a bad/offline pick doesn't silently break detection on next restart. Weights aren't vendored, so every option is fetched over the network the first time it's selected (`GET`/`POST /api/settings/object-detection/model`)
- `cameras[].model` — optional per-camera override of the base model above, same three ids — a camera that mostly needs to know "was anyone there" can run the fastest model while one you actually want accurate breed/vehicle guesses from runs `mobilenet_v2`. Leave unset to use the default. Editable per-camera from the same Settings card; all distinct models in use (default + every override) are preloaded at startup so no poll ever blocks on a cold download
- `cameras[].pollInterval` — seconds between polls for this camera only (min 5); others keep the global value. `detected` clears after two of the camera's own polls
- `cameras[].classes` — only report these classes on this camera, e.g. `["person", "cat"]`. Anything else is dropped completely: no sensor, event, Flow or recording. Missing or empty = all 80
- `cameras[].lingerThreshold` — this camera's own `lingerThreshold`, see below
- `autoCreateFlows` — set `false` to skip the auto-generated Flow described below
- `lingerClasses` — classes to also track for "lingering" (default `["cat"]`) — see below
- `lingerThreshold` — consecutive polls a class must be seen for to count as lingering (min enforced: 2, default 3 — roughly 30–45s at the default poll interval)
- `classWeights` — e.g. `{ "person": 10, "cat": 5, "kite": 0 }`. Not a physical weight — how much a class counts as *significant*. Every class still gets its own device/sensor/event-log entries no matter what; weight only gates two things: whether it gets an auto-created Flow, and whether it counts toward the per-camera aggregate `objectdetect/<slug>/any/detected` signal (used by [HKSV](#src-homekit-camerajs)'s motion trigger). Defaults to `1` (counts) for any class not listed; set a class to `0` to keep detecting it without it spamming a Flow or triggering a recording every time — e.g. a "kite" or "frisbee" blowing across frame
- `petVerification` — set `false` to skip loading the second model described below entirely (saves the extra memory/load time if you don't care about breed info or don't have pets)
- `requirePetVerification` — set `true` to *drop* a cat/dog/bird/horse detection outright when the second model's crop classification doesn't back it up (see below). Default `false`: still detect and log it, just tagged "unverified breed match"

**Pet breed verification (second model)** — COCO-SSD's cat/dog/bird/horse classes are coarse (just "this is a cat"), so when one of those four classes is detected, the cropped region gets a second pass through [MobileNet](https://github.com/tensorflow/tfjs-models/tree/master/mobilenet) (ImageNet-1000, which has ~120 dog breeds plus several cat/bird classes) for a more specific guess — e.g. an event log entry reading `cat (82%) — Persian cat (74%)` instead of just `cat (82%)`. If none of MobileNet's top-3 guesses land anywhere near the expected animal type, the entry is tagged "unverified breed match" instead — a hint the original COCO-SSD call might have been a false positive, not proof either way (MobileNet can miss on a bad crop/angle same as COCO-SSD can). This only runs on the cat/dog/bird/horse classes, never the other 76 COCO-SSD classes. **Known gap**: ImageNet has essentially no generic "horse" class (its one horse-adjacent class, "sorrel", is actually a coat-color label) — horse verification will rarely find a match, which is an ImageNet limitation, not a bug here. Adds `@tensorflow-models/mobilenet` to the memory floor described below; set `petVerification: false` to skip loading it if you don't need this.

Mirrors Reolink's device pattern exactly: the first time a camera+category pair is seen, it registers as its own device (`<Camera> — <Class>`) with a `detected` boolean sensor exposed to HomeKit as a motion sensor, and — unless `autoCreateFlows: false` — drops a starter Flow into the automation editor (a `trigger` node on that device wired to a `notify` node, so "Person detected — Wejście" shows up as a toast immediately). What to actually *do* about a detection is left for you to wire up in the Flows editor rather than guessed at. `detected` clears back to 0 after two poll intervals with no further sighting, like a motion sensor's auto-off. Runs via `tryRequire`, so a machine without the npm packages installed (`@tensorflow/tfjs`, `@tensorflow-models/coco-ssd`, `jpeg-js`) just skips this feature with a warning instead of crashing — this is optional and not part of LSH's core dependencies.

**Lingering heuristic** — COCO-SSD has no "cat litter" or similar category (no pretrained model does — that would need a custom-trained detector, well beyond this feature's scope), so as an approximation: a class in `lingerClasses` seen for `lingerThreshold` consecutive polls in a row gets flagged as a *separate* device (`<Camera> — <Class> lingering (possible litter event)`) and its own Flow ("Possible litter event — Wejście"), distinct from the plain "cat detected" device. Clears the moment the class is no longer seen. It's a presence-duration proxy, not real detection of the thing itself — a cat sitting still to groom for a minute will trigger it same as one using a litter box.

**Memory note**: TensorFlow.js's model + CPU backend adds a real, sustained memory floor (several hundred MB) on top of LSH's baseline. If running under PM2, make sure `max_memory_restart` in `ecosystem.config.js` has enough headroom — the shipped default was raised from `300M` to `1G` for exactly this reason.

**Detection history (MongoDB)** — if `config.mongo.uri` is set (see [`mongo`](#mongo) below), every kept detection is also saved to a `objectDetections` collection: `{ camera, class, score, bbox: {x,y,width,height}, ts, image }`, where `image` is a JPEG snapshot of that poll's frame with a red box drawn around every kept detection (all detections from one poll share the same annotated frame). A TTL index on `ts` expires records after 7 days, so this doesn't grow unbounded. Set `saveDetections: false` to skip this and keep only the live `detected` sensors/HomeKit motion state. No-ops silently (just the sensors, no history) if Mongo isn't configured — this is a bonus record, not the source of truth.

### `mobotix`

```json
"mobotix": {
  "pollInterval": 30,
  "cameras": [
    { "name": "Front Door", "host": "192.168.1.60", "username": "admin", "password": "secret", "https": false, "port": 0, "rtspPort": 554, "streamPath": "mobotix.mobotix.h264", "door": true,
      "outputs": [
        { "name": "Open door", "action": "action=putrs232outputs&params=%2BO0", "momentary": true, "pulseMs": 1200 }
      ]
    }
  ]
}
```

Support for **MOBOTIX IP cameras and IP video door stations** (T2x/T3x). Each entry is one camera. LSH pulls JPEG snapshots from MOBOTIX's `/cgi-bin/image.jpg` CGI and proxies them at `/api/mobotix/snapshot/<index>` so **the browser never sees the camera password** (HTTP Basic auth — enable it on the camera under *Admin › Users*). The RTSP URL is built automatically as `rtsp://<user>:<pass>@<host>:<rtspPort>/<streamPath>` (default stream `mobotix.mobotix.h264`) for use with go2rtc / VLC / an NVR; set `webrtcUrl` to a go2rtc endpoint for in-dashboard live view.

- `https` / `port` — override the snapshot transport (defaults: HTTP on port 80; set `https:true` and `port:443` for HTTPS)
- `rtspPort` — RTSP port (default 554); `streamPath` — RTSP stream name (default `mobotix.mobotix.h264`; use `mobotix.mobotix.mxg` for MxPEG)
- `snapshotSize` — optional `WxH` passed to the snapshot CGI (e.g. `1280x720`)
- `door: true` — cosmetic; uses a door icon instead of a camera icon
- `pollInterval` — reachability poll in seconds (top-level, default 30); drives the per-camera **Online** sensor and the platform badge

**Outputs / door control** — each `outputs[]` entry becomes a controllable switch on the camera's device (and a HomeKit switch), driven through MOBOTIX's **rcontrol** HTTP API (`GET /control/rcontrol?<action>`). Because the exact command depends on your camera's signal-out profile, the `action` is the raw rcontrol query string rather than a hardcoded command:

- `action` (or `on`) — rcontrol query fired when the switch turns **on**, e.g. `action=putrs232outputs&params=%2BO0` (`%2B` = URL-encoded `+`)
- `off` — optional rcontrol query fired when turned **off** (for a latching relay)
- `momentary: true` — treat it as a pulse (a door relay): fire `action`, then report the switch back off after `pulseMs` (default 1200 ms). Omitting `off` implies momentary.

> The rcontrol API must be enabled on the camera (*Admin › Network › Web Server / API*) and the configured user needs control rights. Consult your camera's *Admin › Setup › Signal Out* profile for the exact `putrs232outputs`/action parameters — MOBOTIX does not expose a universal "open door" command.

### `axis`

```json
"axis": {
  "pollInterval": 30,
  "cameras": [
    { "name": "Yard", "host": "192.168.1.70", "username": "root", "password": "secret", "auth": "digest", "https": false, "port": 0, "rtspPort": 554, "streamPath": "axis-media/media.amp", "ptz": false, "resolution": "1280x720",
      "outputs": [
        { "name": "Gate relay", "port": 1, "momentary": true, "pulseMs": 500, "activeLow": false }
      ]
    }
  ]
}
```

Support for **Axis IP cameras** via the **VAPIX** HTTP API. Each entry is one camera. LSH pulls JPEG snapshots from `/axis-cgi/jpg/image.cgi` and proxies them at `/api/axis/snapshot/<index>` so **the browser never sees the camera password**. The RTSP URL is built automatically as `rtsp://<user>:<pass>@<host>:<rtspPort>/axis-media/media.amp` for use with go2rtc / VLC / an NVR; set `webrtcUrl` to a go2rtc endpoint for in-dashboard live view.

Axis defaults to **HTTP Digest authentication**, which LSH implements (with a Basic fallback / override):

- `auth` — `digest` (default; auto-negotiated from the camera's 401 challenge) or `basic` to force pre-emptive Basic
- `https` / `port` — override the transport (defaults: HTTP on port 80)
- `rtspPort` / `streamPath` — RTSP port (default 554) and stream name (default `axis-media/media.amp`)
- `resolution` — optional `WxH` passed to the snapshot CGI
- `channel` — optional camera number for multi-imager / multichannel encoders (adds `camera=<n>`)
- `pollInterval` — reachability poll in seconds (top-level, default 30); drives the per-camera **Online** sensor and platform badge

**PTZ** — set `"ptz": true` to show a PTZ pad in the camera modal, driven by VAPIX continuous move (`/axis-cgi/com/ptz.cgi?continuouspantiltmove=…` / `continuouszoommove=…`); press-and-hold arrows/zoom, released = stop. Also enables a **presets** row backed by VAPIX's `gotoserverpresetno`/`setserverpresetno`/`removeserverpresetno` (list via `query=presetposcam`) — full save/goto/delete, unlike Reolink's list-only presets.

**IR / night mode** — set `"ir": true` to add a night-vision toggle, driven by VAPIX `param.cgi` (`PTZ.Various.V1.IrCutFilter`, falling back to `ImageSource.I0.DayNight.IrCutFilter` on fixed-camera firmware).

**Outputs / relays** — each `outputs[]` entry becomes a controllable switch on the camera's device (and a HomeKit switch), driven through the VAPIX I/O port CGI (`/axis-cgi/io/port.cgi?action=<port>:<state>`):

- `port` — the camera's I/O output port number (1-based)
- `momentary: true` — pulse the output (a gate/door relay): active for `pulseMs` (default 500) then back off; the switch reports off again afterwards
- `activeLow: true` — invert the physical level (for outputs wired active-low)

> The configured user needs operator/admin rights for I/O and PTZ, and the port must be configured as an **output** in *System › I/O ports*.

### `kenik`

```json
"kenik": {
  "host": "192.168.1.90",
  "username": "admin",
  "password": "",
  "urlStyle": "kenik",
  "channels": [
    { "name": "Podjazd", "channel": 1 },
    { "name": "Ogród",  "channel": 2, "stream": "sub" },
    { "name": "Furtka", "host": "192.168.1.91", "urlStyle": "simple", "channel": 1 }
  ]
}
```

Support for **KENIK (Eltrox) cameras and DVR/XVR recorders**. The top-level `host`/`username`/`password`/`urlStyle`/`rtspPort` are defaults for every channel; a DVR is one `host` with one entry per `channel`, and standalone IP cameras override `host` per entry. Cameras appear in the dashboard camera list alongside UniFi/Reolink ones.

KENIK shipped several RTSP URL generations — pick the `urlStyle` that matches the device:

- `kenik` (default) — DVR/XVR recorders: `rtsp://user:pass@host:554/mode=real&idc=<ch>&ids=<1|2>` (`ids` 2 = sub stream)
- `xm` — older XiongMai-based devices: `rtsp://host:554/user=…&password=…&channel=<ch>&stream=<0|1>.sdp?real_stream`
- `simple` — newer cameras and doorphones: `rtsp://user:pass@host:8554/ch<NN>`
- or set `urlTemplate` per channel with `{host}` `{port}` `{user}` `{pass}` `{ch}` `{ch2}` placeholders for anything else

KENIK has no uniform HTTP snapshot API, so LSH grabs one frame from the RTSP stream with **ffmpeg** (requires ffmpeg installed; honors `ffmpegRtsp.ffmpegPath`), caches it for 10 s, and proxies it at `/api/kenik/snapshot/<index>` — **the browser never sees the camera password**. `stream: "sub"` is recommended for DVR channels used as dashboard tiles. Set `webrtcUrl` to a go2rtc endpoint for in-dashboard live view, and add the built RTSP URL to `ffmpegRtsp` / `cameras` if you want HomeKit exposure.

For PTZ cameras, add `"onvif": { "port": 80, "username": "", "password": "" }` to the channel (host/credentials default to the KENIK ones; `profileToken`/`ptzPath`/`mediaPath`/`imagingPath` override ONVIF specifics) — the camera modal then shows a press-and-hold PTZ pad driven over ONVIF `ContinuousMove`, a **presets** row (full save/goto/delete via the standard `GetPresets`/`SetPreset`/`GotoPreset`/`RemovePreset` PTZ operations), and a **night-vision toggle** (ONVIF Imaging service `SetImagingSettings` / `IrCutFilter` — note ONVIF's sense is inverted from the "on = night vision" UI: `IrCutFilter: ON` means the filter is inserted, i.e. day mode). The same three ONVIF operations back PTZ/presets/IR for manual `cameras` entries with an `onvif` block (`/api/camera/ptz|preset|ir/:idx`).

Configure cameras in **Settings → 📷 Cameras → Reolink** — add a row per camera, hit **Test** to pull a live snapshot, then **Save**. Changes apply **live, without a restart** (the client reads the camera list from config on demand). Passwords are stored server-side and returned **masked** to the browser.

> **Note:** The auto-built RTSP URL and any `webrtcUrl` carry the credentials; the proxied snapshot (`/api/reolink/snapshot/<index>`) does not.

### `relays`

```json
"relays": [
  { "index": 0, "name": "Gate" },
  { "index": 1, "name": "Boiler" }
]
```

`index` corresponds to Victron relay positions (0-based). Names are display-only.

### `homekit`

```json
"homekit": {
  "enabled": true,
  "pin": "031-45-154",
  "port": 47128,
  "username": "CC:22:3D:E3:CE:F6"
}
```

`username` is the bridge MAC address — must be unique per HomeKit home. Generate a random MAC if running multiple instances.

**Bridges over 149 accessories automatically split into more than one Bridge.** This is Apple's actual HomeKit limit (HAP-NodeJS enforces it directly: `Cannot Bridge more than 149 Accessories`), not something LSH can raise — there's no way for one Bridge to "continue" onto another, so once a home crosses that count, LSH publishes a second Bridge (`Victron Energy 2`, next port up, own derived-but-stable MAC/setup code) and keeps adding overflow accessories to it, a third if that also fills, and so on. The first Bridge's identity never changes, so existing pairings are unaffected — you'll only ever need to pair an *additional* bridge in the Home app once your accessory count actually crosses a multiple of 149, and each one shows its own `Setup URI` in the startup log the same way the primary one does.

The HomeKit bridge is **optional**. It requires the `hap-nodejs` npm package, which is not installed by default:

```bash
npm install hap-nodejs
```

If `hap-nodejs` is missing the bridge is silently skipped and a warning is logged. Set `"enabled": false` to disable HomeKit even when the package is installed.

### `server`

```json
"server": {
  "port": 3001,
  "https": {
    "enabled": false,
    "port": 3443,
    "certFile": "./certs/cert.pem",
    "keyFile":  "./certs/key.pem"
  },
  "letsEncrypt": {
    "enabled":  false,
    "domain":   "dashboard.example.com",
    "email":    "admin@example.com",
    "port":     443,
    "certsDir": "./certs",
    "staging":  false
  }
}
```

---

## Pages

| URL | Description |
|---|---|
| `/` | Live dashboard — energy flow, battery, solar, grid, relays, device cards, cameras |
| `/react/settings` | All integration settings, test buttons, HomeKit QR, backup/restore |
| `/react/logs` | Per-category log viewer with auto-refresh and download |
| `/react/mqtt` | Real-time MQTT topic explorer with message history |
| `/react/` | Sign-in page |
| `/react/` | First-run admin account creation |

---

## Backend Modules

### `server.js`

Entry point. Wires all modules together, creates the Express + Socket.IO server, and starts HTTPS / Let's Encrypt if configured.

Start sequence:
1. Install global logger (`logger.install()`)
2. Load config (`config.js`)
3. Create `DataStore`, `SensorRegistry`, `CameraLog`, `RelayController`
4. Start `ConnectionManager` (MQTT → VRM)
5. Start all optional integration clients
6. Mount REST API (`api-routes.js`)
7. Start Socket.IO (`websocket.js`)
8. Start HomeKit bridge
9. Start HTTP (and optionally HTTPS) servers

---

### `src/connection-manager.js`

Manages the primary Victron data connection. Tries local MQTT first; falls back to VRM cloud after 15 s if MQTT is unreachable. Automatically retries MQTT every 60 s and switches back once it reconnects.

**Events emitted** (extends `EventEmitter`):

| Event | Payload | When |
|---|---|---|
| `source-changed` | `{ source: 'mqtt' \| 'vrm' \| null }` | Active source switches |
| `data` | `{ key, value }` | New Victron metric received |
| `relay-state` | `{ index, on }` | Relay state update |

**Config keys used:** `mqtt`, `vrm`

---

### `src/mqtt-client.js`

Connects to the local Victron Venus OS / Cerbo GX MQTT broker. Subscribes to `N/<portalId>/#` for live metrics and publishes relay commands to `W/<portalId>/...`.

Auto-discovers the portal ID from the first retained message if not set in config. Emits a `keepalive` payload every 60 s to prevent the broker from going silent.

**Config keys used:** `mqtt.host`, `mqtt.port`, `mqtt.portalId`

---

### `src/vrm-client.js`

Polls the Victron VRM cloud REST API for live metrics when local MQTT is unavailable. Authenticates with email/password or API token. Poll interval is 5 s.

Also used to send relay commands via the VRM API when MQTT is offline.

**Config keys used:** `vrm.email`, `vrm.password`, `vrm.apiToken`, `vrm.installationId`

---

### `src/data-store.js`

Central in-memory key-value store for all live Victron metrics. Keys mirror the MQTT topic structure (e.g., `system/0/Dc/Battery/Soc`). Provides snapshot access so new Socket.IO clients receive the full current state on connect.

---

### `src/sensor-registry.js`

Manages all non-Victron devices discovered by integration clients. Each device is registered with a key, label, icon, color, and a list of sensor descriptors. Supports sending commands back to devices via `sendCommand(deviceKey, sensorPath, value)`.

Integration clients call `registry.register(device)` to add a device and `registry.update(deviceKey, readings)` to push new values.

---

### `src/relay-controller.js`

Sends relay on/off commands via whichever connection is currently active (MQTT or VRM). Called by the REST API and the SIP unlock button.

---

### `src/api-routes.js`

Mounts all REST endpoints under `/api/`. See [REST API](#rest-api) for the full list.

---

### `src/websocket.js`

Sets up Socket.IO. Authenticates each connection via the session cookie. On connect, emits a full snapshot of all current data. Broadcasts `update` events for each new Victron metric, `devices` for the full device list, `platform-status` for integration connection states, and `camera-event` for motion/snapshot alerts.

---

### `src/data-store.js`

Singleton in-memory store. The `ConnectionManager` writes to it; `api-routes.js` and `websocket.js` read from it.

---

### `src/platform-status.js`

Singleton `EventEmitter`. Each integration client calls `platformStatus.set(name, connected)` when its connection state changes. The websocket module forwards `change` events to all browsers as `platform-status` events, driving the colour-coded logo bar in the dashboard header.

---

### `src/logger.js`

Wraps `console.log/warn/error` and mirrors output to per-category log files in `logs/`. Files are rotated at 2 MB (previous file saved as `<name>.1.log`).

Category is inferred from the `[PREFIX]` at the start of each log message.

**Categories:** `app`, `mqtt`, `vrm`, `connection`, `smartthings`, `shelly`, `satel`, `unifi`, `homekit`, `server`, `sensors`, `solaredge`, `websocket`

**API:**

```js
logger.categories()      // → ['app', 'mqtt', ...]
logger.tail(name, 300)   // → string[]  (last N lines)
logger.clear(name)       // truncates the file
```

---

### `src/auth.js`

Full authentication system: user accounts, JWT session cookies, and static API bearer tokens.

- **Users** — stored in `persist/users.json` (bcrypt-hashed passwords, roles: `admin` / `viewer`)
- **Sessions** — JWT in an `httpOnly` cookie (`lsh-session`), 7-day TTL, auto-signed with a secret persisted in `config.json`
- **API tokens** — random 32-byte hex strings stored in `persist/api-tokens.json`; sent as `Authorization: Bearer <token>` header

**Public paths** (no auth required): `/react/`, `/react/`, `/login.js`, `/setup.js`, `/theme.js`, `/common.js`, `/i18n.js`, `/i18n/*.json`, all `.css`, `.svg`, `.ico`, `/api/auth/login`, `/api/auth/setup`

---

### `src/acme.js`

Obtains and auto-renews Let's Encrypt TLS certificates via the HTTP-01 ACME challenge. Temporarily binds to port 80 during initial issuance, then hands off to a permanent HTTP→HTTPS redirect server. Certificates are written to `certsDir` and renewed automatically when fewer than 30 days remain.

Requires the `acme-client` npm package. If not installed, ACME is silently disabled.

**Config keys used:** `server.letsEncrypt.*`

---

### `src/camera-log.js`

In-memory ring buffer (max 500 entries) for camera events (motion, sound, snapshots). Events are pushed by integration clients (UniFi Protect, Loxone) and streamed to connected browsers via Socket.IO `camera-event` events. Also exposed via `GET /api/camera-log`.

---

### `src/mqtt-explorer.js`

Subscribes to `#` on the same MQTT broker as `mqtt-client.js`. Maintains a map of all topics with their last value, timestamp, and a ring-buffer history (last 100 messages per topic). Serves the MQTT Explorer page and exposes publish via `POST /api/mqtt-explorer/publish`.

---

### `src/homekit-bridge.js` *(optional — requires `hap-nodejs`)*

HAP-nodejs bridge. Registers HomeKit accessories for:

- **Relays** — as `Switch` services
- **Sensors** — temperature, humidity, motion, contact, smoke, CO, leak, occupancy, battery, lux, CO₂, thermostat, lock, cover, fan
- **Cameras** — via `homekit-camera.js` (streaming stubs)

Accessory state is driven by sensor registry updates. Commands from HomeKit (e.g. toggle a switch) are routed through `relay-controller.js` or `sensor-registry.js`.

**Config keys used:** `homekit.pin`, `homekit.port`, `homekit.username`

---

### `src/homekit-camera.js`

Registers camera accessories in the HomeKit bridge using the `CameraController` API, pulling from a camera's `url` (RTSP) via `ffmpeg`. Snapshots use `fetchSnapshot`/`snapshotUrl`; live view transcodes to H.264/SRTP for the Home app. `twoWayAudio: true` (per camera, in `config.cameras[]`) additionally spawns a minimal RTSP client (`src/rtsp-backchannel.js`) to relay HomeKit's outgoing Talk audio to any camera whose RTSP source exposes a backchannel (e.g. `tipc`'s Tuya bridge).

**HomeKit Secure Video (HKSV)** — set `"hksv": true` on a camera entry to enable motion-triggered recording:

```json
{
  "name": "Front Door",
  "url": "rtsp://localhost:8554/FrontDoor",
  "hksv": true,
  "motionSource": "Front Door"
}
```

- `hksv: true` adds the `CameraRecordingManagement`/`CameraOperatingMode` services and a built-in `MotionSensor` service on the camera accessory — required by HAP for the Home app to offer HKSV setup at all.
- `motionSource` — name of an `objectDetection.cameras[]` entry watching the *same* physical stream, used to drive the built-in motion sensor (defaults to the camera's own `name` if the names happen to match). Without a matching detection source, the motion sensor never trips and nothing ever triggers a recording — [`objectDetection`](#objectdetection) must be configured for this camera's URL for HKSV to actually record anything.
- Recording muxes H.264 (via `libx264`) + AAC-LC (via ffmpeg's native `aac` encoder — not AAC-ELD, which needs the non-free `libfdk_aac` most ffmpeg builds don't ship) into fragmented MP4, streamed to HAP over a loopback TCP socket per fragment (the standard HAP-NodeJS technique — see `hap-nodejs`'s own bundled camera example). A recording runs for as long as the motion sensor stays tripped.
- **No true prebuffer**: `prebufferLength` is set to HAP's required minimum, but recording only starts once HomeKit actually requests the stream (on the motion trigger), not a few seconds before — same simplification `hap-nodejs`'s own reference implementation makes. A recording will miss whatever happened in the second or so before the trigger fired.
- Requires, outside of this server's control: **iCloud+** with Home Video Recording enabled on the Apple ID managing the home, and an active **Home Hub** (HomePod/Apple TV) — without both, the Home app simply won't offer to set up recording for the camera, with no error surfaced anywhere.

---

### `src/homekit-uri.js`

Generates the `X-HM://` setup URI from the HomeKit PIN and category. Used by the Settings page to display a scannable QR code via the `qrcodejs` library.

---

### `src/device-definitions.js`

Static lookup tables mapping Victron MQTT topic patterns to human-readable device types, icons, colors, and sensor descriptors. Used by `sensor-registry.js` to auto-classify discovered Victron devices (inverters, chargers, tanks, GPS trackers, etc.).

---

### `config.js`

Loads and saves `config.json`. Provides `config.load()` and `config.save(patch)`. A deep-merge is used so partial patches from the Settings API don't overwrite unrelated keys.

---

## Integration Modules

### `src/solaredge-client.js`

Polls the **SolarEdge Monitoring API** (`monitoringapi.solaredge.com`) every 15 minutes (enforced by the free-tier rate limit). Fetches site overview, power flow, and energy totals. Registers a single `solaredge` device with sensors for current power, today's yield, and grid import/export.

**Setup:** Create an API key in the SolarEdge monitoring portal under Admin → Site Access.

**Config:**
```json
"solaredge": { "siteId": "1234567", "apiKey": "ABCDEF..." }
```

---

### `src/smartthings-client.js`

Polls the **Samsung SmartThings cloud API** every 10 s. Discovers all devices (or the list in `deviceIds`) and maps capabilities to sensor descriptors. Supports control of switches, dimmers, thermostats, locks, covers, and color lights.

**Setup:** OAuth via `scripts/smartthings-auth.js` (see the `smartthings` config reference above) — tokens then refresh automatically. A legacy Personal Access Token also works.

**Config:**
```json
"smartthings": { "clientId": "...", "clientSecret": "...", "deviceIds": [] }
```

---

### `src/vitodens-client.js`

Polls the **Viessmann ViCare cloud IoT API** every 60 s for a Vitodens (or other ViCare-connected) heating system. Auto-resolves the installation/gateway/device, then discovers sensors dynamically from whatever features the API reports rather than a hardcoded list. Writes go through each feature's own self-described `commands` from the live response.

**Setup:** OAuth2+PKCE via `scripts/vitodens-auth.js` (see the `vitodens` config reference above) — tokens then refresh automatically.

**Config:**
```json
"vitodens": { "clientId": "..." }
```

---

### `src/matter-bridge.js` / `src/matter-client.js`

Matter/Thread, via [`matter.js`](https://github.com/matter-js/matter.js) (`@matter/main` + `@project-chip/matter.js`). `matter-bridge.js` is the **server** role — one `ServerNode` with an `AggregatorEndpoint`, one bridged endpoint per LSH device/capability, built by reusing the exact `homekit` tags every integration already sets (see `src/homekit-bridge.js`). `matter-client.js` is the **controller** role — a `CommissioningController` that reconnects to devices `scripts/matter-commission.js` already commissioned, subscribes to their attributes, and registers each as a normal LSH device.

Both share `src/matter-storage.js`, a tiny bootstrap that must run before any other `@matter/*` import (matter.js locks its storage path and log level the first time its environment initializes) and points matter.js's own storage at `persist/matter/` — safe to require from both files in the same process since Node's `require()` cache only runs it once.

**Setup:** `matter.bridge.enabled` needs nothing further — it's ready to pair as soon as LSH starts (see the `matter` config reference above for the pairing code/QR). `matter.controller.enabled` needs `node scripts/matter-commission.js <pairing-code>` run once per device first.

**Config:**
```json
"matter": { "bridge": { "enabled": true }, "controller": { "enabled": true } }
```

---

### `src/dyson-client.js`

Connects directly to Dyson connected fans/purifiers/humidifiers over **local MQTT** (no cloud calls at runtime). Reads devices/credentials from `persist/dyson-tokens.json`, produced offline by `scripts/dyson-auth.js`. Discovers sensors dynamically from each device's reported state fields, same approach as `vitodens-client.js`. Untested against real hardware — see the `dyson` config reference above for the caveat.

**Setup:** `node scripts/dyson-auth.js <email> <password>`, then fill in each device's IP in `persist/dyson-tokens.json`.

**Config:**
```json
"dyson": { "enabled": true }
```

---

### `src/loxone-client.js`

Connects to a **Loxone Miniserver** via its WebSocket API with token-based authentication. Discovers all controls from the structure file and maps them to sensor descriptors. Supports read and write for switches, dimmers, jalousies, and temperature setpoints.

**Config:**
```json
"loxone": { "host": "192.168.1.10", "port": 80, "username": "admin", "password": "secret" }
```

---

### `src/satel-client.js`

Speaks the **Satel INTEGRA binary TCP protocol** (default port 7094). Uses the `new_data` (`0x7F`) command in a self-scheduling loop (~300 ms, no overlapping requests) so zone/output/partition state changes surface within a fraction of a second. Zone, output, and partition names are downloaded from the panel on connect (`0xEE`, CP1250-decoded); config `*Names` maps override them.

Wire protocol uses CRC-16 with `0xFE` byte-stuffing. Reconnects automatically after 30 s on connection loss.

**Config:**
```json
"satel": {
  "host": "192.168.1.100", "port": 7094, "armCode": "1234",
  "zoneCount": 64,
  "zoneNames": { "1": "Front Door" },
  "partitions": [1], "partitionNames": { "1": "House" }
}
```

---

### `src/unifi-protect-client.js`

Connects to **UniFi Protect**. With `apiKey` set it uses the official Integration API (`/proxy/protect/integration/v1`, `X-API-Key`) and subscribes to the `/subscribe/events` WebSocket for real-time doorbell rings, camera motion, and sensor open/close; without a key it falls back to the legacy cookie-login API with ring polling. Discovers all cameras (registered into the dashboard camera list) and Protect sensors (contact/motion/temperature/humidity/lux/battery/alarm).

**Config:**
```json
"unifi": { "host": "192.168.1.1", "apiKey": "", "username": "", "password": "", "ringPollInterval": 3 }
```

---

### `src/reolink-client.js`

Adds **Reolink PoE cameras / NVRs** to the camera list. Reads `reolink.cameras` from config on demand (so Settings edits apply without a restart), builds each camera's RTSP URL (`h264Preview_<NN>_<main|sub>`), and pulls JPEG snapshots via Reolink's HTTP API (`cmd=Snap`). Snapshots are proxied through `GET /api/reolink/snapshot/:idx` so credentials never reach the browser. No polling — snapshots are fetched on demand.

**Config:**
```json
"reolink": { "cameras": [ { "name": "Driveway", "host": "192.168.1.50", "username": "admin", "password": "secret", "channel": 0 } ] }
```

---

### `src/shelly-client.js`

Polls **Shelly** devices every 15 s. Auto-detects Gen1 (REST `/status`) vs Gen2 (REST `/rpc/Shelly.GetStatus`). Registers sensors for power, voltage, current, and relay state. Supports toggling relays via `POST /api/device/:key/command`.

**Config:**
```json
"shelly": { "devices": [{ "name": "Living Room", "host": "192.168.1.50" }] }
```

---

### `src/boneio-client.js`

Discovers **BoneIO** relay board entities via **Home Assistant MQTT auto-discovery** (`homeassistant/<component>/boneio_*/config` retained topics). Groups all entities from the same board into a single dashboard device card. Tracks live relay and sensor state via `boneIO/<board>/<type>/<id>/state` topics. Commands are published back to the board's MQTT broker.

**Config:**
```json
"boneio": { "host": "192.168.1.100", "port": 1883 }
```

---

### `src/dreame-client.js`

Controls **Dreame** robot vacuums and air purifiers via the **Xiaomi miio UDP protocol** (port 54321, AES-128-CBC with MD5-derived key). Polls device state every 15 s. Supports start/stop/pause/dock for vacuums and on/off/mode/fan-speed for air purifiers.

**Token acquisition:** Use [Xiaomi Cloud Tokens Extractor](https://github.com/PiotrMachowski/Xiaomi-cloud-tokens-extractor).

**Config:**
```json
"dreame": {
  "devices": [
    { "name": "Vacuum", "host": "192.168.1.x", "token": "32-hex-chars", "type": "vacuum" },
    { "name": "Purifier", "host": "192.168.1.x", "token": "32-hex-chars", "type": "air_purifier" }
  ]
}
```

---

### `src/homey-client.js`

Integrates with **Homey Pro** in two modes:

- **`local`** (Homey Pro 2023+) — polls the local LAN REST API every `pollInterval` seconds. No cloud dependency.
- **`cloud`** — polls the Homey cloud API using `homeyId` and token.

Maps 30+ Homey capability types to sensor descriptors. Supports control of switches, dimmers, thermostats, locks, covers, and volume. Color lights are supported via hue/saturation.

**Token:** Homey Developer Tools → Personal Access Tokens → add new token with full scope.

**Config:**
```json
"homey": { "mode": "local", "host": "192.168.1.x", "token": "...", "pollInterval": 10 }
```

---

### `src/dirigera-client.js`

Integrates with the **IKEA Dirigera** smart home hub. Discovers devices via REST (`GET /v1/devices`) and subscribes to live updates via WebSocket (`wss://<host>/v1`). Normalizes attribute names to match the SmartThings convention so existing HomeKit service builders are reused without modification.

**One-time pairing:**
```bash
node scripts/dirigera-auth.js 192.168.x.x
# Press the action button on the hub when prompted, then copy the printed token into config
```

**Config:**
```json
"dirigera": { "host": "192.168.x.x", "token": "..." }
```

---

### `src/tradfri-client.js`

Integrates with the **IKEA Tradfri** gateway via CoAP/DTLS using the `node-tradfri-client` package.

**First-run setup:** Set `securityCode` (from the sticker on the gateway). On startup the server prints generated `identity` and `psk` to the console — copy them into config and remove `securityCode` for all subsequent restarts.

```bash
npm install node-tradfri-client   # optional dependency
```

**Config:**
```json
"tradfri": {
  "host": "192.168.x.x",
  "securityCode": "XXXX-XXXX-XXXX",
  "identity": "",
  "psk": ""
}
```

---

### `src/lgthinq-client.js`

LG ThinQ appliances via LG's official ThinQ Connect API (`api-eic|aic|kic.lgthinq.com`) with a Personal Access Token. `GET /devices` → each appliance's `/profile` builds its sensors (no per-model code), `/state` polled every 60 s, `POST /devices/{id}/control` for writes. Verified with a real refrigerator; other types follow the same profile format. **Config:** See [`lgthinq`](#lgthinq) config section above.

---

### `src/esphome-client.js`

Integrates **ESPHome** ESP32/ESP8266 devices via their built-in **HTTP REST API** (the `web_server:` ESPHome component).

**Entity discovery:** On startup, connects to the SSE stream at `http://<host>/events` and collects all entity state events for 4 seconds. Each entity becomes a sensor in the registry. Discovery is re-run on every restart.

**Supported entity domains:**

| ESPHome domain | HomeKit service |
|---|---|
| `sensor` | Temperature / Humidity / Lux / CO₂ (auto-detected) |
| `binary_sensor` | Motion / Contact / generic switch |
| `switch` | Switch |
| `light` | Lightbulb |
| `climate` | Thermostat |
| `cover` | Window Covering |

**Polling:** Entity state is refreshed every 30 s via `GET /<domain>/<id>`.

**Commands:** Sent as HTTP POST to `/<domain>/<id>/turn_on`, `turn_off`, `open`, `close`, `set` (for climate/cover).

**Authentication:** Optional HTTP Basic auth — the ESPHome `web_server` password is sent as `:<password>` (empty username).

**Config:** See [`esphome`](#esphome) config section above.

---

### `src/fibaro-client.js`

Integrates **Fibaro Home Center 2 / 3** via its local REST API.

**Discovery:** Fetches `/api/rooms` and `/api/devices` in parallel, groups supported devices by room, and registers each room as a dashboard tile with one sensor entry per device. Sensor paths use the Fibaro device ID (e.g. `42/value`) so write commands can target individual devices.

**Live updates:** Calls `/api/refreshStates?last=<timestamp>` in a continuous long-poll loop (55 s timeout). The `last` cursor is advanced on each response so only changes since the previous poll are processed.

**Write path:** `POST /api/devices/<id>/action/<action>` — `turnOn`, `turnOff`, or `setValue`.

**Config:** See [`fibaro`](#fibaro) config section above.

---

### `src/fibaro-out-client.js`

Forwards DataStore values to a **Fibaro Home Center 2/3** as **global variables** — the outbound counterpart of `fibaro-client.js`, following the same pattern as `loxone-out-client.js` for Loxone. HC scenes can then trigger on anything LSH knows (Satel zones/partitions, Victron battery state, UniFi doorbell, …).

**How it works:** On `start()`, lists existing global variables, pushes the current value of every mapped key so the HC starts in sync, then subscribes to the DataStore `change` event (debounced 200 ms). Missing variables are created automatically (`POST /api/globalVariables`), updates go via `PUT /api/globalVariables/<name>`. Booleans are sent as `1`/`0`; names are sanitized to `[A-Za-z0-9_]`. Supports exact `storeKey` → `variable` mappings and bulk `storePrefix` → `variablePrefix` rules.

**Config:** See [`fibaroOut`](#fibaroout) config section above.

---

### `src/somfy-client.js`

Integrates **Somfy TaHoma** roller shutters and covers via the local HTTPS API (port 8443).

**Authentication:** `POST /enduser-mobile-web/1/enduserAPI/login` with email + password → `JSESSIONID` cookie. Session is refreshed automatically on 401.

**Discovery:** `GET .../setup/devices` — filters to controllable device classes (RollerShutter, Gate, Awning, Window, etc.). Each device gets a `switch` sensor (open/close toggle), a `level` sensor (0–100 position slider, inverted from the TaHoma `core:ClosureState` which uses 0 = open), a `stop` momentary, and a `my` momentary (favourite position, Overkiz `my` command — shown when advertised or when the device reports no command list, e.g. RTS motors).

**Polling:** `GET .../setup/devices/<url>/states` every `pollInterval` seconds. `core:ClosureState` → `level = 100 - closure`.

**Control:** `POST .../exec/apply` with a JSON action list — `open`/`close`/`stop`/`my`/`setPosition`/`setClosure`.

**Config:** See [`somfy`](#somfy) config section above.

---

### `src/bayrol-client.js`

Integrates **Bayrol Pool Manager Connect** pool chemistry monitors via cloud-brokered MQTT.

**Credential flow:** HTTP session login → pool discovery (`plants.php`) → per-pool access token exchange (`device.php` + `/api/?code=`) → MQTT WebSocket connection.

**MQTT:** Connects to `wss://www.bayrol-poolaccess.de:8083` using the per-pool `accessToken` as the MQTT username and `*` as password. Subscribes to `d02/<deviceSerial>/v/#` and publishes to `d02/<deviceSerial>/g/<uid>` to request initial values.

**Value transforms:**

| UID | Sensor | Transform |
|---|---|---|
| `4.78` | pH | raw ÷ 10 |
| `4.82` | ORP (mV) | as-is |
| `4.98` | Temperature (°C) | raw ÷ 10 |
| `4.100` | Salt (g/L) | raw ÷ 10 |

**Config:** See [`bayrol`](#bayrol) config section above.

---

### `src/auxair-client.js`

Integrates **AUX Air** conditioners via the **AC Freedom / SmartHomeCS** cloud API.

**Auth flow:** SHA-1 password hash → AES-128-CBC encrypted login body (zero-padding, hardcoded app key/IV) → per-session `loginsession` + `userid` tokens used in all subsequent request headers.

**Device discovery:** Family list → per-family endpoint list → cookie decoding for device control sessions.

**Control:** `POST /device/control/v2/sdkcontrol` with `act: "get"` for state or `act: "set"` for commands. Parameters:

| Param | Sensor | Notes |
|---|---|---|
| `pwr` | Power | 0 = off, 1 = on |
| `temp` | Set temperature | raw ÷ 10 (e.g. 240 = 24.0 °C) |
| `envtemp` | Room temperature | raw ÷ 10, read-only |
| `ac_mode` | Mode | 0=cool 1=heat 2=dry 3=fan 4=auto |
| `ac_mark` | Fan speed | 0=auto 1=low 2=med 3=high 4=turbo 5=mute |

After each command, state is refreshed automatically after 1.5 s.

**Config:** See [`auxair`](#auxair) config section above.

---

### `src/loxone-out-client.js`

Forwards DataStore values to a **Loxone Miniserver** via HTTP GET to Virtual Input endpoints — no Loxone polling required.

**How it works:** On `start()`, subscribes to the DataStore `change` event. When a watched key changes, the new value is sent to the configured Virtual Input within 200 ms (debounced to absorb rapid bursts). Uses Basic auth over HTTP.

**Endpoint:** `GET http://<host>/dev/sps/io/<virtualInput>/<value>` — standard Loxone Virtual Input HTTP command interface.

**Config:** See [`loxoneOut`](#loxoneout) config section above.

---

### `src/sonos-client.js`

Integrates **Sonos** speakers via the **UPnP/SOAP** control protocol over HTTP port 1400. No external npm packages required — uses only `http`, `dgram`, and `net` from Node.js stdlib.

**Discovery:** On startup, sends a UDP `M-SEARCH` multicast to `239.255.255.250:1900` targeting `urn:schemas-upnp-org:device:ZonePlayer:1`. Responses are validated by checking for `ZonePlayer` or `RINCON` in the response body and the IP is taken from `rinfo.address` (not the LOCATION header, which can be `0.0.0.0` on some networks). Discovered IPs are merged with any manually configured `hosts`.

**Room name:** Fetched from each speaker's `/xml/device_description.xml` (`<roomName>` tag) so the dashboard shows "Living Room", "Kitchen" etc. instead of raw IPs.

**State polling:** Every `pollInterval` seconds (default 5 s), fires four parallel SOAP calls:

| SOAP action | Service | Used for |
|---|---|---|
| `GetTransportInfo` | AVTransport | Play / Paused / Stopped state |
| `GetVolume` | RenderingControl | Master volume (0–100) |
| `GetMute` | RenderingControl | Mute on/off |
| `GetPositionInfo` | AVTransport | Current track metadata (DIDL-Lite) |

Track title and artist are extracted from the HTML-entity-encoded DIDL-Lite XML in `TrackMetaData` (`dc:title`, `dc:creator`).

**Commands:** `Play` / `Pause` (AVTransport), `Previous` / `Next` (AVTransport), `SetVolume` / `SetMute` (RenderingControl). State is refreshed 700 ms after each command.

**Config:** See [`sonos`](#sonos) config section above.

---

### `src/denon-client.js`

Integrates **Denon** and **Marantz** AV receivers via the **Telnet ASCII control protocol** (TCP port 23). No external npm packages.

**Connection lifecycle:** `net.createConnection` with 35 s socket timeout used as a keepalive heartbeat (a query is sent on timeout to reset it). Reconnects in 15 s on `close`. On connect, immediately queries `PW?`, `MV?`, `MU?`, `SI?` and starts a 30 s polling interval.

**Response parser:** Lines are CR-terminated (`\r`). Parsed prefixes:

| Prefix | Example | Meaning |
|---|---|---|
| `PW` | `PWON`, `PWSTANDBY` | Power state |
| `MV` | `MV50`, `MV505`, `MVMAX80` | Volume (half-dB steps; `MVMAX` ignored) |
| `MU` | `MUON`, `MUOFF` | Mute state |
| `SI` | `SICD`, `SIBT`, `SISAT/CBL` | Active input |

The receiver pushes unsolicited updates whenever state changes (e.g. when the user presses the physical remote), so the dashboard stays in sync without aggressive polling.

**Input selection:** When `inputs` are configured, an `input_idx` range sensor is registered carrying an `inputNames` array in its descriptor. The dashboard reads this array to render input selection pills. Clicking a pill sends `SI<INPUT>` (e.g. `SIBT` for Bluetooth).

**Commands sent:** `PWON` / `PWSTANDBY`, `MV##` (zero-padded), `MUON` / `MUOFF`, `SI<INPUT>`.

**Config:** See [`denon`](#denon) config section above.

---

### `src/arduino-client.js`

Generic **MQTT subscriber** for Arduino, ESP32, ESP8266, and any microcontroller publishing JSON over MQTT. No external npm packages (uses the `mqtt` package already required by the project).

**Subscription strategy:**
- **Device-level topic** (`stateTopic` on the device): receives a single JSON object; each key matching a sensor's `path` (or `jsonKey`) updates that sensor's value in the DataStore.
- **Per-sensor topic** (`stateTopic` on a sensor): receives a raw single-value payload; the value is coerced and stored directly.

**Payload coercion:** `"1"` / `"true"` / `"on"` → `1` (numeric), `"0"` / `"false"` / `"off"` → `0`, numeric strings → float, everything else kept as string.

**Command dispatch:**
- Toggle sensors with a per-sensor `commandTopic` → publishes the raw `payloadOn` / `payloadOff` string.
- Toggle sensors using the device `commandTopic` → publishes `{ sensorPath: payloadOn/Off }` as JSON.
- Range sensors → publishes the numeric value as a string.

**Sensor types:**
| `type` | Dashboard control | Command payload |
|---|---|---|
| _(omitted)_ | Read-only value display | — |
| `"toggle"` | On/Off toggle switch | `payloadOn` or `payloadOff` |
| `"range"` | Slider (`min`–`max`) | Numeric string |

**Config:** See [`arduino`](#arduino) config section above.

---

### `src/suppla-client.js`

Integrates **Suppla** smart-home devices via the **Suppla Cloud REST API** (`api/v2.4.0`) or a self-hosted Suppla server. No external npm packages (uses Node.js built-in `https`/`http`).

**Discovery flow:**
1. `GET /channels?include[]=state,iodevice,connected` — fetches all channels with their current state and parent ioDevice info.
2. Channels are grouped by `iodevice.id` → one dashboard card per physical device.
3. Each channel's `functionName` determines the sensor type: read-only, toggle, range slider, or compound (e.g. temperature + humidity from one channel).
4. Initial state is applied immediately; polling refreshes state every `pollInterval` seconds.

**Channel ↔ sensor mapping:**

| Suppla function | `path` key | Notes |
|---|---|---|
| `LIGHTSWITCH` / `POWERSWITCH` | `ch_<id>` | Toggle; 0/1 |
| `DIMMER` / `RGBLIGHTING` | `ch_<id>` | Range 0–100 |
| `CONTROLLINGTHEROLLERSHUTTER` | `ch_<id>` | Range 0–100; 0=open |
| `CONTROLLINGTHEGARAGEDOOR` / `GATEWAY` | `ch_<id>` | Toggle; open/close |
| `THERMOMETER` | `ch_<id>` | Float °C |
| `HUMIDITYANDTEMPERATURE` | `ch_<id>_temp` + `ch_<id>_hum` | Two sensors per channel |
| `ELECTRICITYMETER` | `ch_<id>_power` + `ch_<id>_energy` | W + kWh from phase array |

**Commands:** PATCH `/channels/{id}` with `{ action }`. Switch → `TURN_ON`/`TURN_OFF`; dimmer → `SET_RGBW_PARAMETERS` with `brightness`; gate → `OPEN`/`CLOSE`; shutter → `REVEAL`/`SHUT`/`REVEAL_PARTIALLY`.

**Config:** See [`suppla`](#suppla) config section above.

---

### `src/knx-client.js`

Integrates **KNX** bus devices via a **KNXnet/IP gateway or IP router** over the local network.

**Protocol:** Uses the `knx` npm package (`npm install knx`) which connects to the gateway via KNXnet/IP UDP tunneling. The gateway host and port (`3671`) are configured in `config.json`.

**Group address lifecycle:**
1. On connect, issues a read request for every group address with `readable: true`
2. Listens for `GroupValue_Write` and `GroupValue_Response` telegrams from the bus
3. Decodes raw KNX bytes to JavaScript values using the configured DPT
4. Updates the sensor registry so values appear on the dashboard in real time

**DPT decoding:**
- `DPT1` — 1-bit boolean
- `DPT5` — 1-byte unsigned integer (0–255)
- `DPT9` — 2-byte KNX float (sign + 4-bit exponent + 11-bit mantissa, 0.01 resolution)
- `DPT14` — 4-byte IEEE 754 big-endian float

**Write commands:** Writable group addresses accept commands via `POST /api/device/knx%2F<host>/command`. Values are re-encoded to KNX wire format before sending.

**Config:** See [`knx`](#knx) config section above.

---

### `src/ffmpeg-rtsp.js`

Runs a per-camera **FFmpeg RTSP proxy** so Loxone, VLC, or any RTSP client can connect to a stable local URL without needing access to the original camera credentials or stream format.

**How it works:**
1. For each camera entry in `config.cameras` that has a `url` (RTSP source), an FFmpeg process is spawned on `basePort + cameraIndex`
2. FFmpeg uses `-rtsp_flags listen` — it waits passively for a client to connect before opening the source stream (truly on-demand, no wasted bandwidth)
3. When the client disconnects FFmpeg exits; the module restarts it after 2 s so it's ready for the next connection
4. The proxy URL follows the pattern `rtsp://<server-ip>:<port>/<camera-slug>` where `slug` is the camera name lowercased and hyphenated

**Status:** The Settings page **Cameras → FFmpeg RTSP Proxy** table shows each camera's URL and whether the FFmpeg process is currently active (client connected) or waiting.

**Requires:** `ffmpeg` binary on `$PATH`, or set `ffmpegRtsp.ffmpegPath` to the absolute path.

**Config:** See [`ffmpegRtsp`](#ffmpegrtsp) config section above.

---

## Server-side translation

Set `"language"` in `config.json` (`en`, `pl`, `de`, `fr`, `es`, `it`, `ua`) and LSH translates device and sensor labels **once, centrally, in the sensor registry** — so every consumer gets localized names: the REST API, Socket.IO events, both dashboards, **HomeKit accessories (Siri speaks your language)**, generated Loxone XML templates, and Node-RED. Fallback labels are localized too (`Zone 33` → `Wejście 33`, `Output 5` → `Wyjście 5`). Unknown terms and user-defined names (panel zone names, room names) pass through unchanged. Polish has full coverage; other languages cover the core vocabulary and fall back to English. Requires a restart to change.

---

## Automation, Scenes & History

### Sensor history + charts

Every numeric (and boolean) store value is recorded in an in-memory ring buffer — up to 720 points per key, at most one point per 30 s (≈6 h of full-resolution history; fast-changing values update the latest point in place, so RAM stays bounded).

- **UI:** click any read-only sensor value on a device card to open a chart modal with 1h / 6h / All ranges and min/avg/max stats.
- **API:** `GET /api/history/<storeKey>` → `{ success, key, points: [[timestamp, value], …] }`

History is in-memory only — it resets on server restart.

### Automation rules

Rules are edge-triggered: a comparison rule fires once when the condition becomes true, and re-arms when it becomes false again. `changes` fires on every value change. An optional per-rule cooldown limits how often it can fire.

```json
{
  "name": "Spa overheating",
  "enabled": true,
  "trigger": { "key": "smarttub/<id>/water_temp", "op": ">", "value": 40 },
  "actions": [
    { "type": "notify", "level": "critical", "message": "Spa is {value}°C!" },
    { "type": "relay", "index": 1, "on": false }
  ],
  "cooldownSeconds": 300
}
```

**Trigger ops:** `>` `<` `>=` `<=` `==` `!=` `changes`

**Action types:**
| Type | Fields | Effect |
|---|---|---|
| `device` | `deviceKey`, `sensor`, `value` | Send a device command via the sensor registry |
| `relay` | `index`, `on` | Switch a Victron relay |
| `notify` | `level` (`info`/`warning`/`critical`), `message` | Add a notification + toast; `{value}` and `{key}` placeholders supported |
| `scene` | `sceneId` | Run a scene |

### Scenes

Named action groups run manually — one tap from the **scene strip** shown above all dashboard tabs, or from the Automation tab. Same action types as rules.

**Loxone:** Settings → Loxone XML Templates → **Scenes outputs.xml**, or `GET /api/loxone/scenes.xml` (`?tokenId=` / `?token=`, `?host=`, `?ids=a,b` for some scenes only): one Virtual Output *LSH Scenes* with a pulse command per scene, ready for Loxone Config's template import. Wire a push button, a Mood or a Logic output to a command and LSH runs that scene. More than 40 scenes come as a ZIP of blocks. Each command calls `GET /api/automation/scenes/:id/run?token=…`, the GET form of the run endpoint.

### Notifications

`notify` actions append to an in-memory log (last 200) shown on the Automation tab, push a real-time toast to all connected browsers (via the `notification` socket.io event), and log to the server console.

### Storage & API

Rules and scenes persist to `automations.json` in the project root (gitignored). Endpoints:

```
GET/POST  /api/automation/rules          DELETE /api/automation/rules/:id
GET/POST  /api/automation/scenes         DELETE /api/automation/scenes/:id
POST      /api/automation/scenes/:id/run   (GET too, for Loxone)
GET       /api/automation/notifications  DELETE /api/automation/notifications
```

`POST` creates or updates (include `id` to update). All endpoints require auth like the rest of the API.

---

## Security & Auth

### User Accounts

- Create the admin account on first run at `/react/`
- Additional users (admin or viewer role) can be added in **Settings → Security → Users**
- Passwords are bcrypt-hashed with 12 salt rounds and stored in `persist/users.json`
- Sessions use JWT cookies (`lsh-session`, 7-day TTL, `httpOnly`, `sameSite: strict`)

### API Tokens

Static bearer tokens for script / Home Assistant integration:

```http
Authorization: Bearer <token>
```

Create tokens in **Settings → Security → API Tokens**. Tokens are stored as plain hex in `persist/api-tokens.json` — treat them like passwords.

### MCP Server & AI bots

```json
"mcp": {
  "enabled": false,
  "publicUrl": "https://lsh.example.ts.net",
  "allowApiTokens": false
}
```

Exposes devices/sensors as [MCP](https://modelcontextprotocol.io) tools — `list_devices`, `get_device`, `send_command`, `get_history`, `list_rooms`, `list_platform_status`, `list_scenes`, `run_scene` — so AI assistants (Claude, Gemini, ChatGPT, …) can query and control the house, through the same `sendCommand()` path the REST API and HomeKit bridge use. Off by default (it's a control-plane endpoint); enable with `mcp.enabled: true`. Mounted at `POST /api/mcp` (Streamable HTTP, stateless).

**Bots.** Every assistant gets its own **MCP bot** (Settings → Security → *MCP Server & AI bots*; `src/mcp-bots.js`), never an LSH API token — an API token is admin for the whole REST API, a bot credential works only on `/api/mcp` and only within the bot's policy:

- **Read only** (no write tools offered at all) or **Control**.
- **Rooms** — limit it to some rooms (devices outside them don't exist for the bot, history included).
- **Sensitive devices** — locks, alarm panels (Satel, DSC), gates / garage / doors / wickets and the doorbell stay read-only unless *Allow locks, alarm, gates and doors* is on; a scene that would touch one is refused (nested scenes included).
- 120 tool calls per minute per bot; 20 bad credentials from one IP lock it out for 10 minutes; Origin headers from other sites are refused (DNS-rebinding protection).
- Every call is audited (*Show recent bot activity*; writes and refusals also go to the log). Disable, rotate the token or remove a bot at any time.

Bot tokens (`lshb_…`, 256-bit) are shown once and stored only as SHA-256 hashes in `persist/mcp-bots.json` (0600). Plain API tokens are refused on `/api/mcp` unless `mcp.allowApiTokens: true` (legacy setups only).

**Connecting.** The settings page shows the exact snippet for each assistant when you create its bot:

```bash
# Claude Code
claude mcp add --transport http lsh https://your-lsh-host/api/mcp --header "Authorization: Bearer lshb_…"
```

```json
// Gemini CLI — ~/.gemini/settings.json (token from $LSH_MCP_TOKEN)
{ "mcpServers": { "lsh": { "httpUrl": "https://your-lsh-host/api/mcp", "headers": { "Authorization": "Bearer $LSH_MCP_TOKEN" } } } }
```

Claude Desktop uses the same header through `npx mcp-remote`. **ChatGPT** custom connectors (and claude.ai connectors) can't send a static token — they use **OAuth 2.1** (`src/routes/mcp-oauth.js`): add the connector with the URL `https://…/api/mcp` and OAuth; the client discovers LSH's endpoints from the 401 (`/.well-known/oauth-protected-resource`, `/.well-known/oauth-authorization-server`), registers itself, and sends you to LSH, where a signed-in **admin** picks the bot it will act as and approves. Authorization code + PKCE (S256 only), exact redirect-URI match, single-use 10-minute codes, 1-hour access tokens and 30-day refresh tokens rotated on every use, all bound to the bot — disabling or removing the bot (or *Sign out OAuth*) cuts the connector off. OAuth needs **HTTPS** (refused over plain http except on localhost): reach LSH over https (Tailscale Funnel, a reverse proxy, or LSH's own TLS) and set `mcp.publicUrl` to that address.

Requires `@modelcontextprotocol/sdk` and `zod` (installed on demand with the MCP module).

### Role Permissions

| Role | Dashboard | Settings | Relay control |
|---|---|---|---|
| `admin` | ✓ | ✓ | ✓ |
| `viewer` | ✓ | ✗ | ✗ |

---

## HomeKit

The HomeKit bridge exposes all relays and integration sensors as native HomeKit accessories. Scan the QR code shown in **Settings → HomeKit** with the **Home** app, or enter the PIN manually.

> **Requirement:** `npm install hap-nodejs` — the package is optional and not bundled. The server starts normally without it (bridge silently disabled). Set `homekit.enabled: false` in `config.json` to disable it even when the package is present.

**Supported service types:**

| HomeKit service | Triggered by |
|---|---|
| Switch | Relay, SmartThings switch, Homey `onoff`, Shelly relay |
| Temperature Sensor | SmartThings temperature, Homey `measure_temperature`, Loxone temp |
| Humidity Sensor | SmartThings humidity, Homey `measure_humidity` |
| Motion Sensor | SmartThings motion, Homey `alarm_motion`, BoneIO motion |
| Contact Sensor | SmartThings contact, BoneIO door sensor |
| Smoke Sensor | Homey `alarm_smoke` |
| CO Sensor | Homey `alarm_co` |
| Leak Sensor | Homey `alarm_water` |
| Occupancy Sensor | SmartThings presence, Homey `alarm_presence` |
| Battery Service | SmartThings battery, Homey `measure_battery` |
| Lightbulb (dimmer) | SmartThings dimmer, Homey `dim` |
| Lightbulb (color) | SmartThings color, Homey color capabilities |
| Thermostat | SmartThings thermostat, Homey `target_temperature` |
| Lock | SmartThings lock, Homey `locked` |
| Window Covering | Homey `window_coverings_set` |
| Lux Sensor | Homey `measure_luminance` |
| CO₂ Sensor | Homey `measure_co2` |
| Fan | Homey `fan_speed` |
| Air Quality Sensor | Dreame air purifier sensors |
| Tank Level | Victron tank sensors |
| Camera (stub) | Manual camera entries |

---

## SIP Softphone

A WebRTC-based SIP softphone is embedded in the dashboard. It supports:

- **Incoming calls** — ringtone, caller name/ID, auto-match camera snapshot by caller IP
- **Outgoing calls** — dial button in the header
- **In-call controls** — mute, DTMF tones, relay unlock (pulses the configured relay for 2.5 s)

**Requirements:** A SIP server with WebSocket transport (e.g., Asterisk, FreeSWITCH, Loxone Miniserver with SIP extension, Grandstream UCM). The `wsUrl` must be reachable from the browser.

**Config:**
```json
"sip": {
  "wsUrl":       "wss://pbx.local:5443",
  "username":    "101",
  "domain":      "pbx.local",
  "password":    "secret",
  "displayName": "Dashboard",
  "dtmfUnlock":  "#",
  "relayIndex":  0
}
```

---

## Paging (Room Intercom)

Room-to-room paging between browsers — e.g. a "Page Bedroom" button on the living-room's Wall Dashboard tablet opens a live two-way audio channel with whatever's registered as the bedroom. Unlike the SIP doorbell above, every endpoint here is a browser, so there's no SIP protocol or ffmpeg RTP bridging involved: audio is plain `MediaRecorder` chunks relayed browser-to-browser over Socket.IO and played back by appending them into a `MediaSource` buffer (`src/paging.js`, `react-dashboard/src/hooks/usePaging.js`).

- **Rooms** are a fixed list in `config.paging.rooms` (see above) — not auto-discovered, since a "room" means a specific device someone deliberately registered, not a device grouping.
- **Registering a device**: the floating 📟 button (bottom-right of the dashboard and the Wall Dashboard) lets a tablet say which configured room it is — stored in that browser's `localStorage`, so a kiosk tablet only needs this once. A device with no room set can still see live online/offline status for every room and bridge two *other* rooms together, without itself joining the call.
- **Starting a page**: from a registered device, tap the other room's button — the call opens immediately (no answer step, like a walkie-talkie/paging system), with both ends capturing mic + playing the remote stream until either side taps **End**. Sessions auto-end after 5 minutes as a safety net against a stuck-open mic.
- **Triggering programmatically**: a `page` automation-rule action type and a `page` Flow-editor node (both `{ from, to }`, both config room ids) start a session between two *already-registered* rooms — useful for e.g. "doorbell rings → also page the bedroom". There's also `GET /api/paging/rooms`, `POST /api/paging/start`, `POST /api/paging/:pageId/end` for external/bearer-token triggering.

**Caveats:** requires a Chromium-based browser (`MediaRecorder`/`MediaSource` with WebM/Opus — what the Wall Dashboard's target hardware, Android Chrome, already uses); each participating device needs mic permission granted once. Not validated against Safari.

---

## Cameras

Camera tiles appear on the dashboard. Click any tile to open the full-screen modal with event log.

### Stream priorities

1. **WebRTC (WHEP)** — lowest latency; requires a WHEP-compatible server (go2rtc, MediaMTX, Frigate)
2. **MJPEG** — browser-native streaming; moderate latency
3. **Snapshot** — polled every 2 s (tile) / 2 s (modal); works with any IP camera

### Event log

Motion and snapshot events are stored in an in-memory ring buffer (500 entries) and shown in the camera modal. Events come from:
- UniFi Protect real-time WebSocket
- Loxone events (if configured)
- Manual push via `POST /api/camera-log`

### Manual camera entry

```json
{
  "name": "Gate",
  "url": "rtsp://nvr.local:8554/gate",
  "snapshotUrl": "http://192.168.1.x/snap.jpg",
  "mjpegUrl": "",
  "webrtcUrl": "http://go2rtc:1984/api/webrtc?src=gate",
  "twoWayAudio": false
}
```

`twoWayAudio: true` adds a "Hold to talk" button to the camera modal — it requests microphone access and negotiates a `sendrecv` audio track with the WHEP server (instead of the default `recvonly`), muted until the button is held. This only works if the WHEP source itself supports two-way audio (e.g. go2rtc pointed at a real camera microphone via `rtspx://` for UniFi cameras specifically — `rtsps://` with `?enableSrtp` is for other RTSPS players, not go2rtc). Requires HTTPS (or `localhost`) for the browser to allow microphone access.

---

## Multi-language (i18n)

The dashboard supports **English, Polish, French, and German**. Language is stored in `localStorage` (`lsh-lang`) and falls back to the browser's preferred language.

### How it works

- `public/i18n.js` — client-side engine loaded as the first script on every page
- `public/i18n/{en,pl,fr,de}.json` — translation files (served without auth so login/setup pages translate too)
- DOM elements are annotated with `data-i18n="key"` attributes; `applyDOM()` replaces `textContent` after the JSON loads
- Additional attributes: `data-i18n-placeholder`, `data-i18n-title`, `data-i18n-html`, `data-i18n-aria-label`
- A language switcher (EN / PL / FR / DE buttons) is injected into the header on every page

### Adding a new language

1. Copy `public/i18n/en.json` → `public/i18n/xx.json`
2. Translate all values
3. Add `'xx'` to the `SUPPORTED` array and `LABELS` object in `public/i18n.js`

---

## HTTPS / TLS

### Custom certificate

```json
"server": {
  "https": {
    "enabled": true,
    "port": 3443,
    "certFile": "./certs/cert.pem",
    "keyFile":  "./certs/key.pem"
  }
}
```

Both HTTP (port `server.port`) and HTTPS run simultaneously. HTTP does not redirect to HTTPS unless Let's Encrypt is also enabled.

### Let's Encrypt (automatic)

```json
"server": {
  "letsEncrypt": {
    "enabled":  true,
    "domain":   "dashboard.example.com",
    "email":    "admin@example.com",
    "port":     443,
    "certsDir": "./certs",
    "staging":  false
  }
}
```

**Requirements:**
- Port 80 must be reachable from the internet (HTTP-01 challenge)
- `domain` must resolve to the machine's public IP
- Set `staging: true` first to test without hitting rate limits

Certificates are auto-renewed when fewer than 30 days remain. Requires `npm install acme-client`.

---

## Unified API

Your home runs on a dozen different protocols. Victron speaks MQTT. Loxone has its own WebSocket format. Fibaro uses REST. SmartThings is cloud-only. Bayrol is MQTT-over-WebSocket behind a proprietary auth flow. Somfy Developer Mode is HTTPS with Bearer tokens and event polling. AuxAir uses AES-128-CBC encrypted cloud requests. KNX speaks UDP datagrams. Sonos uses UPnP/SOAP over HTTP. Denon uses a plain-text Telnet protocol. None of them talk to each other.

LSH ingests all of them, normalises the data into a single live store, and exposes it through one consistent API. You query one endpoint and get everything. You send one command format to every device.

### Read — any device, any integration

```bash
GET /api/devices
Authorization: Bearer <token>
```

Returns every registered device — Victron inverter, SmartThings bulbs, Fibaro rooms, Bayrol pool chemistry, AuxAir climate unit, Somfy shutters, Sonos speakers, Denon AV receiver, KNX group addresses — in one response, with live sensor values included. No per-integration SDK, no per-vendor auth flow.

### Write — one command format

```bash
POST /api/device/:key/command
Content-Type: application/json

{ "sensor": "temp", "value": 22 }
```

The same endpoint and payload format works for:

| Action | Device key | Sensor | Value |
|---|---|---|---|
| Turn light on | `smartthings/abc-123` | `switch` | `true` |
| Set AC temperature | `auxair/12345` | `temp` | `22` |
| Open roller shutter | `somfy/io__...` | `switch` | `true` |
| Set shutter position | `somfy/io__...` | `level` | `50` |
| Dim a Fibaro light | `fibaro/Living Room/42` | `level` | `75` |
| Toggle Victron relay | `relay/0` | — | `{"on": true}` |
| Send KNX telegram | `knx/192.168.1.100` | `1/0/1` | `true` |
| Trigger BroadLink IR | `broadlink/...` | `tv-power` | `true` |
| Sonos play/pause | `sonos/192_168_1_50` | `playing` | `1` / `0` |
| Sonos set volume | `sonos/192_168_1_50` | `volume` | `65` |
| Denon power on | `denon/192_168_1_100` | `power` | `1` |
| Denon set input | `denon/192_168_1_100` | `input_idx` | `2` |

LSH routes each command to the correct protocol, handles auth, retries, and re-encoding, and returns `{ "success": true }`.

### Real-time push — one stream

```js
const socket = io('https://your-lsh-host', {
  auth: { token: 'Bearer <token>' }
})
socket.on('state', ({ key, value }) => {
  // fires on every live update — all integrations, one stream
})
```

One Socket.IO connection. Bayrol pH changes, Victron SOC ticks, SmartThings motion events, Somfy shutter movements — all arrive on the same `state` event. No polling, no per-vendor WebSocket.

### Why it matters

| Without LSH | With LSH |
|---|---|
| 15+ different APIs, auth flows, and protocols | 1 REST API + 1 WebSocket |
| Re-implement polling for each system | Subscribe once, get everything |
| Each client needs per-vendor credentials | One Bearer token |
| Home Assistant / Node-RED need per-vendor adapters | `POST /api/device/:key/command` |
| Cloud dependency for local devices | Local-first, cloud fallback |
| Devices unreachable when internet is down | MQTT + VRM automatic failover |

### Token

```bash
Authorization: Bearer <token>
```

One token, created in **Settings → API Tokens**. Works for Home Assistant REST integration, Node-RED HTTP nodes, shell scripts, and any HTTP client. Tokens do not expire unless revoked.

### Loxone Config XML templates (Miniserver 17.1)

LSH generates ready-to-import **Virtual Output** and **Virtual HTTP Input** templates for Loxone Config, so every LSH device can be wired into the Miniserver without hand-writing commands:

```
GET /api/loxone/outputs.xml   — VirtualOut: send commands to LSH devices
GET /api/loxone/inputs.xml    — VirtualInHttp: poll device states from LSH
```

**Query parameters:**

| Param | Default | Description |
|---|---|---|
| `token` | `YOUR_API_TOKEN` placeholder | API token embedded into the generated URLs — pass your real token so the file works as-is |
| `device` | all | Limit to one device key, e.g. `smarttub/abc123` |
| `type` | all | Limit to integrations, comma-separated: `type=satel,fibaro` |
| `named` | off | `named=1` skips devices with generic fallback labels (e.g. unnamed Satel zones "Zone 33") |
| `tokenId` | — | Alternative to `token`: an API-token id resolved to its value server-side (used by the Settings UI) |
| `host` | request host | LSH address embedded in the XML (set it if the Miniserver reaches LSH on a different IP) |
| `polling` | `5000` | VirtualInHttp poll interval in ms (inputs only) |

**Example — everything for one hot tub, downloaded in a browser:**

```
http://<lsh-ip>:3000/api/loxone/outputs.xml?type=smarttub&token=<token>
http://<lsh-ip>:3000/api/loxone/inputs.xml?type=smarttub&token=<token>
```

Loxone Config limits how many command recognitions a single Virtual Input/Output can hold, so **when an export exceeds 40 commands the endpoint returns a `.zip` of numbered `…-1.xml`, `…-2.xml`, … files** (each a complete, importable block titled `… i/n`) instead of one oversized XML. Filter by brand for smaller, single-file exports.

**Import into Loxone Config 17.1:**
1. Download the XML file(s) — the endpoints send them as attachments (a `.zip` when auto-split; unzip it first and import each file)
2. In Loxone Config: **Virtual Outputs → Device templates → Import template from file** for `outputs.xml`; **Virtual HTTP Inputs → Import** for `inputs.xml` (or drop the files into `Documents\Loxone\Loxone Config\Templates\VirtualOut` / `…\VirtualIn` and restart Config)
3. All commands/readings appear pre-named after the LSH device labels — drag them into your page and connect

**How the generated templates work:**
- *Outputs*: digital sensors get `CmdOn`/`CmdOff` GET calls to `/api/device/<key>/set?sensor=…&value=1|0&token=…`; range sensors are analog with `<v>` substitution and the sensor's real min/max; trigger sensors are momentary (CmdOn only)
- *RGB colour* (Hue, WLED, TRADFRI…): the `color` sensor is exported as an **analog** output (0–100100100). Wire a **Loxone Lighting Controller's colour output** to it — Loxone sends the composite value `r + g×1000 + b×1000000` (each channel 0–100), which LSH decodes into hue/saturation **and brightness**, so one output drives the full colour + dimming of the light
- *Inputs*: one `VirtualInHttpCmd` per sensor with a `Check` pattern that matches that sensor's unique JSON fragment in `/api/devices` and captures the value with `\v` (numeric values — all LSH integrations store booleans as 0/1)

---

## REST API

LSH exposes a JSON REST API at `/api/*`. This section is a developer reference — it covers authentication, the response envelope, every endpoint, example `curl` calls, and the real-time Socket.IO event stream.

### Authentication

Every endpoint requires authentication **except** `POST /api/auth/login` and `POST /api/auth/setup`.

Two methods are supported and can be used interchangeably:

#### 1 — Session cookie (browser / interactive)

```bash
# Log in — the server sets an HttpOnly cookie `lsh-session`
curl -c cookies.txt -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"secret"}'

# Use the cookie in subsequent requests
curl -b cookies.txt http://localhost:3001/api/relays
```

#### 2 — Bearer token (scripts / Home Assistant / automation)

Create a long-lived API token in **Settings → API Tokens** (or via the API itself). Tokens do not expire unless revoked.

```bash
# Create a token (requires an active session or another token)
curl -b cookies.txt -X POST http://localhost:3001/api/auth/tokens \
  -H 'Content-Type: application/json' \
  -d '{"name":"my-script"}'
# → { "success": true, "data": { "id": "...", "token": "lsh_xxxx...", "name": "my-script" } }

# Use the token in any request
curl -H 'Authorization: Bearer lsh_xxxx...' http://localhost:3001/api/relays
```

### Response envelope

All responses follow the same shape:

```json
{ "success": true,  "data": { ... } }   // 2xx
{ "success": false, "error": "..." }    // 4xx / 5xx
```

---

### Live energy data

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/status` | All live Victron metrics grouped by category |
| `GET` | `/api/battery` | Battery SOC, voltage, current, power, time-to-go |
| `GET` | `/api/solar` | PV power and daily yield |
| `GET` | `/api/grid` | Grid voltage, current, power, frequency, status |
| `GET` | `/api/loads` | AC and DC load power |
| `GET` | `/api/connection` | Active data source (`mqtt` / `vrm` / `null`) |

**Example — read battery state:**

```bash
curl -H 'Authorization: Bearer lsh_xxxx...' http://localhost:3001/api/battery
```

```json
{
  "success": true,
  "data": {
    "soc": 82,
    "voltage": 51.4,
    "current": -3.1,
    "power": -159,
    "timeToGo": 28800
  }
}
```

---

### Relays

| Method | Path | Body | Description |
|---|---|---|---|
| `GET` | `/api/relays` | — | List all relays with their current on/off state |
| `POST` | `/api/relay/:index/state` | `{ "on": true }` | Set relay on (`true`) or off (`false`) |

`:index` is the 0-based relay position defined in `config.json`.

**Example — turn relay 0 on:**

```bash
curl -X POST http://localhost:3001/api/relay/0/state \
  -H 'Authorization: Bearer lsh_xxxx...' \
  -H 'Content-Type: application/json' \
  -d '{"on": true}'
```

```json
{ "success": true, "data": { "index": 0, "on": true } }
```

**Example — read all relays:**

```bash
curl -H 'Authorization: Bearer lsh_xxxx...' http://localhost:3001/api/relays
```

```json
{
  "success": true,
  "data": [
    { "index": 0, "name": "Gate", "on": true },
    { "index": 1, "name": "Pool Pump", "on": false }
  ]
}
```

---

### Integration devices

Every device registered from any integration (SmartThings, Shelly, Loxone, Fibaro, LG ThinQ, etc.) is accessible here.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/devices` | All registered devices with live sensor readings |
| `GET` | `/api/devices/:key` | Single device by its key (e.g. `shelly/192.168.1.10`) |
| `POST` | `/api/device/:key/command` | Send a command to a device sensor |

The `:key` uses `/` separators — use the exact key returned by `GET /api/devices`.

**Device key format:**

| Integration | Key format | Example |
|---|---|---|
| Shelly | `shelly/<host>` | `shelly/192.168.1.10` |
| SmartThings | `smartthings/<deviceId>` | `smartthings/abc-123` |
| Loxone | `loxone/<uuid>` | `loxone/0f1e2d3c-...` |
| Fibaro | `fibaro/<room>/<id>` | `fibaro/Living Room/12` |
| LG ThinQ | `lgthinq/<deviceId>` | `lgthinq/ABC123456` |
| Homey | `homey/<id>` | `homey/de1a2b3c` |
| BoneIO | `boneio/<host>` | `boneio/boneio-1234` |
| Dirigera | `dirigera/<id>` | `dirigera/outlet_abc` |
| Waveshare | `waveshare/<host>` | `waveshare/192.168.1.50` |
| Tedee | `tedee/<lockId>` | `tedee/33819` |
| ESPHome | `esphome/<host>` | `esphome/192.168.1.80` |
| KNX | `knx/<host>` | `knx/192.168.1.100` |
| Somfy | `somfy/<deviceURL>` | `somfy/io__1234_5678` |
| Bayrol | `bayrol/<cid>` | `bayrol/19048` |
| AuxAir | `auxair/<endpointId>` | `auxair/12345` |
| Sonos | `sonos/<ip_with_underscores>` | `sonos/192_168_1_50` |
| Denon | `denon/<ip_with_underscores>` | `denon/192_168_1_100` |
| Arduino | `arduino/<name_or_key>` | `arduino/sensor_board` |
| Suppla | `suppla/<ioDeviceId>` | `suppla/12345` |

**Example — list all devices:**

```bash
curl -H 'Authorization: Bearer lsh_xxxx...' http://localhost:3001/api/devices
```

```json
{
  "success": true,
  "data": [
    {
      "key": "shelly/192.168.1.10",
      "label": "Living Room Switch",
      "type": "shelly",
      "readings": { "relay0": true, "power0": 142.3 },
      "sensors": [
        { "path": "relay0", "name": "Relay 1", "type": "boolean", "controllable": true }
      ]
    }
  ]
}
```

**Example — read one device:**

```bash
curl -H 'Authorization: Bearer lsh_xxxx...' \
  'http://localhost:3001/api/devices/shelly%2F192.168.1.10'
```

**Command body format:**

```json
{ "sensor": "<sensor-path>", "value": <any> }
```

`sensor` is the `path` field from the sensor descriptor. `value` type depends on sensor type:

| Sensor type | Value |
|---|---|
| `boolean` (toggle/switch) | `true` or `false` |
| `range` (dimmer, thermostat, shutter) | number within `min`–`max` |
| `trigger` (BroadLink code, one-shot) | `true` |
| Color (RGB) | `{ hue, saturation, value }` |

**Example — toggle a Shelly relay:**

```bash
curl -X POST http://localhost:3001/api/device/shelly%2F192.168.1.10/command \
  -H 'Authorization: Bearer lsh_xxxx...' \
  -H 'Content-Type: application/json' \
  -d '{"sensor": "relay0", "value": true}'
```

**Example — set AC target temperature (LG ThinQ):**

```bash
curl -X POST 'http://localhost:3001/api/device/lgthinq%2FABC123/command' \
  -H 'Authorization: Bearer lsh_xxxx...' \
  -H 'Content-Type: application/json' \
  -d '{"sensor": "targetTemp", "value": 22}'
```

**Example — set dimmer level (Fibaro / Loxone):**

```bash
curl -X POST 'http://localhost:3001/api/device/fibaro%2FLiving%20Room%2F42/command' \
  -H 'Authorization: Bearer lsh_xxxx...' \
  -H 'Content-Type: application/json' \
  -d '{"sensor": "level", "value": 75}'
```

**Example — control Sonos (play, volume, next track):**

```bash
# Pause playback
curl -X POST 'http://localhost:3001/api/device/sonos%2F192_168_1_50/command' \
  -H 'Authorization: Bearer lsh_xxxx...' -H 'Content-Type: application/json' \
  -d '{"sensor": "playing", "value": 0}'

# Set volume to 60
curl -X POST 'http://localhost:3001/api/device/sonos%2F192_168_1_50/command' \
  -H 'Authorization: Bearer lsh_xxxx...' -H 'Content-Type: application/json' \
  -d '{"sensor": "volume", "value": 60}'

# Skip to next track
curl -X POST 'http://localhost:3001/api/device/sonos%2F192_168_1_50/command' \
  -H 'Authorization: Bearer lsh_xxxx...' -H 'Content-Type: application/json' \
  -d '{"sensor": "next", "value": true}'
```

**Example — control Denon AVR (power, input, volume):**

```bash
# Power on
curl -X POST 'http://localhost:3001/api/device/denon%2F192_168_1_100/command' \
  -H 'Authorization: Bearer lsh_xxxx...' -H 'Content-Type: application/json' \
  -d '{"sensor": "power", "value": 1}'

# Switch to Bluetooth (index 3 in your inputs list)
curl -X POST 'http://localhost:3001/api/device/denon%2F192_168_1_100/command' \
  -H 'Authorization: Bearer lsh_xxxx...' -H 'Content-Type: application/json' \
  -d '{"sensor": "input_idx", "value": 3}'

# Set master volume to 55
curl -X POST 'http://localhost:3001/api/device/denon%2F192_168_1_100/command' \
  -H 'Authorization: Bearer lsh_xxxx...' -H 'Content-Type: application/json' \
  -d '{"sensor": "volume", "value": 55}'
```

> **Note:** Forward slashes in device keys must be URL-encoded as `%2F`.

---

### Satel alarm

Live state and control for a Satel INTEGRA panel (see the [`satel`](#satel) integration). Zones, outputs and partitions are also exposed as generic [integration devices](#integration-devices) (`satel/zone/N`, `satel/output/N`, `satel/partition/N`); these endpoints are a convenience layer over them.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/satel/status` | Summary: input/output totals, open-input count, partition arm state |
| `GET` | `/api/satel/zones` | All inputs (zones) with `violation`, `tamper`, `alarm`, and `kind` (`motion` / `contact` / `other`) |
| `GET` | `/api/satel/outputs` | All outputs with `on` state |
| `GET` | `/api/satel/partitions` | All partitions with `armed`, `alarm`, `fireAlarm` |
| `POST` | `/api/satel/output/:num` | Set output `:num` — body `{ "state": true \| false }` |
| `POST` | `/api/satel/partition/:num/arm` | Arm partition `:num` |
| `POST` | `/api/satel/partition/:num/disarm` | Disarm partition `:num` |

Each zone/output/partition object also carries its `num`, `key`, and `label` (the name downloaded from the panel).

**Example — summary:**

```bash
curl -H 'Authorization: Bearer lsh_xxxx...' http://localhost:3000/api/satel/status
# → { "success": true, "data": {
#      "configured": true,
#      "zones":   { "total": 32, "open": 4 },
#      "outputs": { "total": 32, "on": 2 },
#      "partitions": [ { "num": 1, "label": "CZUJNIKI RUCHU", "armed": false, "alarm": false } ]
#    } }
```

**Example — list open inputs:**

```bash
curl -H 'Authorization: Bearer lsh_xxxx...' http://localhost:3000/api/satel/zones \
  | jq '.data[] | select(.violation) | {label, kind}'
```

**Example — turn an output on / arm a partition:**

```bash
curl -H 'Authorization: Bearer lsh_xxxx...' -H 'Content-Type: application/json' \
  -X POST http://localhost:3000/api/satel/output/3 -d '{"state": true}'

curl -H 'Authorization: Bearer lsh_xxxx...' \
  -X POST http://localhost:3000/api/satel/partition/1/arm
```

> **Note:** Control endpoints act on the real panel — an output can be a gate or siren, and arming is live. Partition arm/disarm honours the configured `armCode`.

---

### Announcements (AirPlay / HomePod)

LSH speaks on the AirPlay speakers from `airplay.speakers` (`src/announcer.js`): a short chime, then the message.

```json
"announce": {
  "enabled": true, "speakers": ["kitchen-homepod"], "volume": 50, "chime": true, "lang": "pl", "engine": "auto",
  "quietHours": { "from": "22:00", "to": "07:00" },
  "messages": [ { "id": "doorbell", "label": "Doorbell", "text": "Ktoś dzwoni do drzwi" }, { "id": "pool", "text": "Basen ma {v} stopni" } ],
  "rules": [ { "deviceKey": "loxone/…", "path": "…", "when": "on", "text": "{device}: otwarte", "urgent": true } ]
}
```

- **Voice** (`engine`): `say` (macOS, offline — e.g. Zosia for Polish), `espeak` (espeak-ng, offline), `google` (Google Translate voice, online — the text goes to Google), `url` (`urlTemplate` with `{text}` / `{lang}`, e.g. a Piper server); `auto` picks a local voice for the language if there is one, else Google. Clips are cached in `persist/tts-cache/`.
- **From Loxone**: every saved message is a command of the device `announce/lsh` — download `/api/loxone/outputs.xml?type=announce` (Settings → Media → Announcements has the button) and import it as a Virtual Output; pulse a command to speak it, or send an analog value for messages with `{v}`. Any text: a Virtual Output Command `GET /api/announce/say?text=…&speakers=a,b&volume=60&token=<API token>`. Or no Loxone Config change at all: a **rule** on a Loxone value LSH already reads.
- **Rules**: `when` `on` (rising edge), `change`, or `equals` + `value`; `{device}`, `{sensor}`, `{value}` are filled in.
- One announcement at a time per speaker; several speakers play together. During `quietHours` only `urgent` messages / rules speak.
- API: `POST /api/announce {text, speakers?, volume?, urgent?}`, `GET /api/announce/status`, `GET /api/announce/preview?text=` (WAV).
- **HomePod / Apple TV**: open to Everyone works as is. An Apple TV that asks for a code: Settings → Media → AirPlay Speakers → **Pair**, type the 4-digit PIN the TV shows — once; LSH keeps the pairing in `persist/airplay-pairings.json`. "Require Password": put the password on the speaker (`airplay.speakers[].password`). A HomePod limited to "Only People Sharing This Home" can't be paired by LSH — set Allow Speaker & TV Access to Everyone (optionally with a password).

### Apple Music

Apple has no API to control the Music app, iPhones or HomePods remotely, so Apple Music in LSH **plays in the browser**: the **Music** page (`/react/music`) runs Apple's MusicKit JS, signed in with the listener's Apple ID (full tracks need an Apple Music subscription; otherwise 30-second previews). LSH (`src/apple-music.js`) holds the MusicKit key and signs the developer token (ES256 JWT, 12 h, cached).

Needs a paid Apple Developer membership: create a **Media ID** with MusicKit, then a **Key** with Media Services → download the `.p8`, note the Key ID and your Team ID. Paste them in Settings → Media → Apple Music (it checks the token against Apple).

```json
"appleMusic": { "teamId": "ABCDE12345", "keyId": "KEY1234567", "privateKey": "-----BEGIN PRIVATE KEY-----\n…", "storefront": "pl" }
```

(`keyFile` can point to the `.p8` instead of `privateKey`.) While a Music page is open somewhere it reports to LSH every 2 s and appears as the device `applemusic/player` — `playing`, `prev` / `next`, `volume`, labels `track`, `artist`, `album`, `device` — so dashboards and flows can control it (commands reach the page on its next report; the most recently active page wins). `POST /api/apple-music/play {"kind":"playlist","id":"pl.…"}` starts a song / album / playlist / station there. `GET /api/apple-music/status`.

### Spotify

Spotify Web API (`src/spotify-client.js`, no npm deps). Sign-in uses OAuth **PKCE**, so only a **Client ID** is needed:

1. [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) → **Create app** (API: Web API).
2. Add the **Redirect URI** that Settings → Media → Spotify shows. Spotify accepts only `https://…` or `http://127.0.0.1:<port>/…` (not `localhost`), so on a plain-http LAN address LSH suggests `http://127.0.0.1:<port>/api/spotify/oauth/callback`. If your browser isn't on the LSH host, that page won't load after you approve — copy its address and paste it into the settings page.
3. Paste the Client ID, save, **Connect with Spotify**.

```json
"spotify": { "clientId": "0123456789abcdef0123456789abcdef", "defaultDevice": "Kitchen speaker", "pollInterval": 5 }
```

The refresh token is stored in `persist/spotify-oauth.json`. Device `spotify/player`: `playing` (toggle), `prev` / `next` (triggers), `volume`, `shuffle`, and labels `track`, `artist`, `album`, `device`, `repeat`. Play with nothing active goes to `defaultDevice`, else the first available device. API: `GET /api/spotify/status`, `/devices`, `/playlists`, `/search?q=`, `POST /api/spotify/play {"uri":"spotify:playlist:…"}`, `POST /api/spotify/transfer {"deviceId":…}`. Controlling playback needs **Spotify Premium**. Test without an account: `node scripts/spotify-simulator.js 8889` with `"apiBase": "http://127.0.0.1:8889/v1", "accountsBase": "http://127.0.0.1:8889"`.

### Music player (Loxone)

When Spotify or Apple Music is configured, LSH also registers `music/player` (`src/music-player.js`): one player in front of both, with a **source selector**, so Loxone needs a single set of virtual I/O whichever service plays.

- `source` (0–2): `0` = stop, `1` = Spotify, `2` = Apple Music — wire a Loxone **Radio Buttons** block's output straight in. Switching while playing pauses the old source and starts the new one. `useSpotify` / `useAppleMusic` are pulse inputs for the same thing.
- `playing`, `prev` / `next`, `volume` go to the selected source; `track`, `artist`, `album`, `device` mirror it (dashboard only — Loxone virtual inputs are numeric).
- `spotifyReady` (signed in) / `appleMusicReady` (a Music page is open) — for status LEDs.

**Loxone:** Settings → Loxone XML Templates → **Music outputs.xml / Music inputs.xml**, or directly `GET /api/loxone/musicout.xml` and `/api/loxone/musicin.xml` (`?token=<api-token>` or `?tokenId=`, `?host=`, `?polling=`) — plain XML for Loxone Config's Virtual Output / Virtual HTTP Input template import. `GET /api/loxone/music.zip` bundles both: the Virtual Output (`LSH Music`, commands) and the Virtual HTTP Input (`LSH Music (feedback)`: source, playing, volume, ready flags) to import into Loxone Config. Apple Music only plays while the Music page is open on some device.

#### Now-playing display (Loxone Webpage block / wall tablet)

`GET /api/loxone/player?token=<API token>` — a touch page (`src/loxone-player.html`) for a Loxone **Webpage** block: station, song (the stream's ICY title), cover / station logo, play / stop / next / previous, volume ± and slider, mute, equalizer, the saved stations, and a tab per speaker plus **All speakers**; with Spotify set up, a Spotify tab (track, artist, cover, shuffle, favourite playlists, rooms). Every button is the same `/api/device/<key>/set` call the Loxone templates use. Options: `&speaker=<device key>` (lock to one speaker, e.g. `radio/airplay-salon2`, `radio/all`, `spotify/player`), `&theme=light`, `&lang=pl`.

**All speakers** (`radio/all`) is an LSH device too, so it's in the Loxone Media player export: Play, Station, Next / Previous station, Volume, Volume ± and Mute (and Equalizer on the AirPlay ones) go to every speaker at once; feedback: playing (any), the station they share, average volume, speakers playing. Each speaker streams on its own, so rooms aren't sample-synchronised. Text readings (`song`, `nowPlaying` — e.g. "RMF FM — Artist - Song") can be pushed into a Loxone **Virtual Text Input** with `loxoneOut.mappings` (`{ "storeKey": "radio/airplay-salon2/nowPlaying", "virtualInput": "Salon2 gra" }`).

#### Media player text and pictures in Loxone

**Text** (Settings → Loxone → Loxone Outbound Push → *Media player → Loxone*: tick, *+ Add the ticked lines*, Save — applied live, current values sent at once, then only real changes): per speaker `nowPlaying` ("RMF FM — Artist - Title"), `song`, `artist`, `songTitle` (the station's ICY title split at " - "), `cover` (station logo URL), `station`; All speakers `nowPlaying`; Spotify `nowPlaying`, `track`, `artist`, `album`, `device`, `cover` (album art URL). In Loxone Config create a **Virtual Text Input** (or a Virtual Input for numbers) with exactly the suggested name; *Send test* checks it (`POST /api/settings/loxone-out/test`).

**Pictures** can't be pushed — Loxone fetches them: `GET /api/loxone/cover/<device key>.jpg?token=<API token>` (`spotify/player`, `radio/airplay-salon2`, `radio/all` = the first speaker playing) always returns the current album cover / station logo as a 400×400 JPEG (`src/media-cover.js`: fetched once, converted by ffmpeg, cached; a dark square when nothing plays or the source is an SVG / broken). Use it as the image URL of an **Intercom (custom) / Camera** block or in a **Webpage** block.

#### Wiring emulator — installation documentation

**Settings → System → Wiring emulator → Documentation**: start an installation (title, room) and the documentation writes itself as the wiring progresses — each wire of the assistant (*Next wire* / *Last wire done*, with its terminals), checking your own wiring (ok / missing / wrong), the power test (a power-on that holds without a fault) or the breaker tripping and why, the tools & materials checklist, pairing the real module (its real id and how), and your notes — each with a timestamp — plus the diagram as built (the emulator's drawing). **Open document** gives a printable as-built document (browser → Print / Save as PDF), per installation or *All installations* for the whole house with a contents list. Stored in `persist/wiring-docs.json` (`src/wiring-docs.js`; `GET/POST /api/wiring/docs`, `POST /api/wiring/docs/:id/events`, `PATCH`, `DELETE`, `GET /api/wiring/docs/export.html?id=`).

#### EZVIZ

```json
"ezviz": { "username": "you@example.com", "password": "…", "region": "eu", "codes": { "C6N123456": "ABCDEF" } }
```

EZVIZ cameras, battery cameras, doorbells, base stations / NVRs, peephole cameras and smart plugs (`src/ezviz-client.js`). The account goes through the EZVIZ cloud API the app uses (following pyEzviz, Apache 2.0 — Home Assistant's EZVIZ library): every device, online, battery, **motion** (an alarm in the last minute — HomeKit motion), last event + picture, **motion detection** on/off, **privacy**, **sleep**, status light, alarm light, infrared, **siren**, **pan & tilt** (PTZ models), and a plug's power (`switch`, HomeKit switch). Two-step sign-in: EZVIZ e-mails a code — enter it in Settings. The session is kept in `persist/ezviz-session.json`, not the password.

**Video stays local:** enter each camera's verification code (the 6 capital letters on its sticker) in **Settings → Cameras → EZVIZ** and press **Add cameras to LSH** — the camera's RTSP stream (`rtsp://admin:<code>@<ip>:554/h264/ch1/main/av_stream`; `ezviz.rtspPath` overrides the path) joins LSH's camera list: Cameras view, snapshots, recording, object detection, HomeKit video (after a restart). Battery cameras sleep and have no local stream. Tested against `scripts/ezviz-simulator.js`, not a real EZVIZ account yet.

#### LG webOS TVs

```json
"lgwebos": { "tvs": [{ "host": "192.168.1.50", "name": "Salon TV", "mac": "a8:23:fe:12:34:56" }] }
```

Local control of LG webOS TVs (`src/lgwebos-client.js`, LG's SSAP WebSocket: `wss://<tv>:3001` on 2018+ firmware, `ws://<tv>:3000` on older sets — tried in that order). **Settings → Media & Intercom → LG webOS TVs**: *Find TVs* (SSDP) or type the address, Save — the TV asks once to allow LSH; the client key (and the TV's MAC, learnt for Wake-on-LAN) is kept in `persist/lgwebos-keys.json`. Turn on **Turn on via Wi-Fi** (LG Connect Apps / Mobile TV On) on the TV so *Power on* works.

Device `lgwebos/<host with _>`: `power` (on = Wake-on-LAN), `volume`, `volumeUp`/`volumeDown`, `mute`, `app` (number from the TV's launcher list, the hint names them), `input` (HDMI…), `channelUp`/`channelDown`, `play`/`pause`/`stop`, remote buttons `home`, `back`, `up`, `down`, `left`, `right`, `ok`, `notify` (text → a message on the TV), and `appName`, `channel`, `status`. Loxone: `GET /api/loxone/outputs.xml?type=lgwebos` / `inputs.xml?type=lgwebos`. The pairing manifest (`src/lgwebos-pairing.json`) is LG's signed one, from the lgtv2 package (MIT, © Sebastian Raff). Tested against `scripts/lgwebos-simulator.js`, not yet a real TV.

#### Apple TV / HomePod "now playing"

When LSH plays a station on an AirPlay receiver, the receiver's screen shows it: the song (ICY title) as title, the artist, the station as album and the station logo as artwork (`src/radio-devices.js` → `AirplayClient.setMetadata`). Sent when the receiver reports ready, again a few seconds later (the AirPlay library drops info sent while the receiver is busy), and whenever the song or station changes.

#### Apple TV: the visualizer on the TV

A station played on a **paired Apple TV** (Settings → Media → AirPlay Speakers → Pair) is sent as video instead of plain audio, so the TV shows what the dashboard's music full screen shows: the station logo on its blurred colours, station and song, a clock, and spectrum bars along the bottom in the station's colour, moving with the music (`src/airplay-video.js`). ffmpeg decodes the stream once and renders the audio (with the equalizer) and the picture as live HLS (1280×720, 25 fps, libx264); a small HTTP server of its own, on a random port and under a random token per session, serves it to the TV; LSH verifies with the saved pairing and tells the TV to play it, as an iPhone sends a video. Volume, mute, stop and the equalizer work as before; song changes update the text, a new logo the background.

- Starts ~8 s after Play (a few HLS segments first) and runs a few seconds behind the stream. If the video can't start, the station plays as plain audio.
- Text needs ffmpeg with `drawtext` (libfreetype — Debian's has it; Homebrew's doesn't) and a font: DejaVu / Liberation Sans or Arial are found, other ones go in `airplay.videoFonts: { "bold": "/path/Bold.ttf", "regular": "/path/Regular.ttf" }`. Without it the picture is the logo and the bars.
- Only Apple TVs (`model` from the receiver's `/info`), only stations (not announcements or voice messages), only paired ones (an Apple TV open to Everyone without a PIN plays audio). `"video": false` on a speaker turns it off.
- CPU: a real-time 720p encode — on a Raspberry Pi / Arduino UNO Q class box that is most of a core or more.

#### Spotify in Loxone

`spotify/player` exposes numbers and pulses for Loxone besides Play / Next / Previous / Volume / Shuffle:

| Sensor | Loxone | |
|---|---|---|
| `playlist` | analog 0…N | 0 = pause, N = favourite playlist N (`spotify.favourites: [{ name, uri }]`); reads back the favourite playing (0 = something else) |
| `speaker` | analog 0…N | move playback to speaker N (`spotify.speakers: [{ name }]`, Spotify Connect names — Sonos rooms appear under the room name); reads back where it plays |
| `to_<name>` | pulse | one per speaker — "Spotify → Gabinet" |

Pick and order both lists in **Settings → Spotify → Loxone** (stored in `config.spotify`, applied live), then **⬇ Spotify outputs.xml / inputs.xml** there, or `GET /api/loxone/outputs.xml?type=spotify` / `inputs.xml?type=spotify`. The list-dependent feedback inputs match on a fixed `ref`, so editing the lists doesn't break them in Loxone; keep the order once Loxone uses the numbers. `POST /api/settings/spotify/loxone { favourites, speakers }` saves them.

Wiring schematics for Loxone Config (playlist selector, room buttons, volume, feedback in the app, scenes): [`docs/spotify-loxone.md`](docs/spotify-loxone.md).

#### Radio on the speakers (Loxone)

Every AirPlay speaker and Chromecast / Google Home / Nest of the dashboard's media player is also a device of type `radio` (`src/radio-devices.js`; started when `airplay.enabled` or `googlehome.devices` is set): `radio/airplay-<speaker id>` and `radio/cast-<host with _>`.

| Sensor | Loxone | |
|---|---|---|
| `playing` | digital | on = play the last station (or station 1), off = stop |
| `station` | analog 0…N | 0 = stop, 1…N = saved station N (the dashboard's Favourites order); reads back the station playing |
| `nextStation` / `prevStation` | pulse | wraps around the list |
| `volume` | analog 0–100 | on an idle AirPlay speaker: the level the next station starts at |
| `volumeUp` / `volumeDown` | pulse | ±5 |
| `mute` | digital | |
| `eq` | analog 0…6 | AirPlay only — equalizer preset: 0 flat, 1 bass, 2 vocal, 3 rock, 4 jazz, 5 electronic, 6 night (the dashboard's presets); a station playing restarts with it |
| `stationName`, `title` | — | text, dashboard only |

**Loxone — the whole media player at once:** Settings → Loxone XML Templates → **Media player — all (ZIP)**, or `GET /api/loxone/media.zip` (radio speakers + Spotify + the Music source selector; Virtual Output *LSH Media player* and Virtual HTTP Input *LSH Media player (feedback)*), or the same as plain XML: `/api/loxone/mediaout.xml`, `/api/loxone/mediain.xml`. Radio only: `GET /api/loxone/outputs.xml?type=radio` and `/api/loxone/inputs.xml?type=radio` (same `?tokenId=` / `?token=`, `?host=`, `?polling=`). Wire a Radio Buttons block's output to *Station*. The feedback inputs match each reading on its unique `ref` (`radio/airplay-salon2/station`), so every speaker reads its own values and adding stations doesn't break them; the output's comment lists the station numbers at export time.

```json
"music": { "name": "Music", "defaultSource": 1 }
```

(`"enabled": false` turns it off.) The selected source survives restarts.

### hydrop water meter

The hydrop hydropmeter, an optical reader clipped onto an analog water meter that reports over Wi-Fi to the hydrop cloud, through the official hydrop REST API (`api.hydrop-systems.com`, `src/hydrop-client.js`, no npm deps). The reader has no local API. Configure it in Settings → Climate & Water → **hydrop water meter** with the API key from the hydrop app.

```json
"hydrop": { "apiKey": "…", "pollInterval": 300 }
```

| Key | Default | Description |
|-----|---------|-------------|
| `apiKey` | — | hydrop API key (sent in the `apikey` header) |
| `pollInterval` | `300` | Seconds between polls (min 240). The key has a shared daily quota (400 requests in hydrop's example), reset at 00:00 UTC; the reader sends at least every 5 minutes |

One device per meter, `hydrop/<deviceID>`: `meter` (m³), `flow` (L/min, from the change between two readings), `today` (L since local midnight), `status` (green / yellow / red / grey, hourly), `lastReading`, `quota` (API calls left today, hourly).

**Without a meter:** `node scripts/hydrop-simulator.js 8908`, then `"hydrop": { "apiKey": "test-key", "apiBase": "http://127.0.0.1:8908" }`. `test/hydrop.test.js` runs the client against it. Not yet tested against a real meter.

### Aquilo tank sensors

[Aquilo](https://aquilo.pl) liquid-level sensors (septic tank, rainwater tank, well) via the **WiFi receiver's local endpoint** `GET http://<gateway>/state` — no Aquilo account, no cloud (`src/aquilo-client.js`, no npm deps). Settings → Smart Home → **Aquilo Tank Sensors**: add the receiver's IP (give it a fixed DHCP lease), **Test gateway**, untick tanks you don't want, rename them, **Save** — applied live.

```json
"aquilo": {
  "gateways": [{ "host": "192.168.1.60", "name": "Garage" }],
  "pollSeconds": 300, "staleHours": 24, "overflowPct": 90,
  "exclude": [], "names": { "0A1B2C": "Septic tank" }
}
```

Every tank the receiver reports becomes device `aquilo/<id>` (tanks added later appear on the next poll): `fill` (%), `level` (cm), `overflow` (on at ≥ `overflowPct`), `stale` (on when the last transmission is older than `staleHours` — battery or radio died; the receiver keeps repeating the last reading), `lastRead`, and — when the receiver's firmware reports them — `battery` (%), `daysLeft`, `toFull` (cm), `lastEmptied`. HomeKit: fill as a level (humidity) sensor plus overflow as a leak sensor. API: `GET /api/aquilo/status`, `POST /api/aquilo/test {"host":"…"}`, `POST /api/settings/aquilo`. Test without hardware: `node scripts/aquilo-simulator.js 8095` and add gateway `127.0.0.1:8095`.

### tado°

tado° smart thermostats, radiator valves, hot water and Smart AC Control (V3+ and earlier) through the tado cloud, `my.tado.com/api/v2` (`src/tado-client.js`, no npm deps). tado X, the 2024 line, uses a different API and is not covered. Settings → Climate & Water → **tado°** → **Sign in to tado**. LSH shows a tado link and a code; confirm it there and LSH saves the tokens to `persist/tado-tokens.json` (mode 600). It then turns `tado.enabled` on and starts, with no restart. This is tado's OAuth device-code flow, the only sign-in tado has allowed since March 2025. The refresh token rotates on every use and lapses after 30 days unused, so a long-stopped LSH has to sign in again.

```json
"tado": { "enabled": true, "dailyLimit": 100, "overlay": "next" }
```

| Key | Default | |
|---|---|---|
| `pollInterval` | auto | Seconds, at least 60. Unset or `0` keeps a day's polls within 80 % of the API quota. |
| `dailyLimit` | `100` | tado's daily API quota: 100 without Auto-Assist, 20000 with it. When tado sends a `ratelimit-policy` header, that is used instead. |
| `overlay` | `next` | How long a change made in LSH lasts: `next` (until the next schedule block), `manual` (until changed again), or a number of minutes. |

At 100 calls a day, LSH reads about every 23 minutes. It fetches all zones in one call per poll and presence every fourth poll.

**Devices:**
- `tado/<home>-<zone>`, depending on the zone type:
  - **Heating** is a HomeKit Thermostat:
    - `power`
    - `targetTemp` (5–25 °C)
    - `temperature`, `humidity`
    - `heatingPower` (%)
    - `modeText` (schedule / manual / off / away / open window)
    - `openWindow`, `batteryLow`
    - `resumeSchedule` (deletes the manual overlay)

    In HomeKit, *off* turns the zone off, *heat* is manual and *auto* resumes the schedule.
  - **Hot water:** `power`, plus `targetTemp` where the boiler takes one, and `resumeSchedule`.
  - **AC:** the shared air-conditioner model (`power`, `mode`, `targetTemp`, `fan`, `swing`), kept within the unit's capabilities, plus `resumeSchedule`.
- `tado/<home>`:
  - `heating`, the heating main switch for every heating room (a HomeKit switch, *tado <home> Heating*). *Off* turns every heating room off until you switch it back on. *On* puts every heating room back on its schedule, which also ends any manual settings in those rooms. Hot water and AC are not affected. It costs one API call for the whole home, and switching on costs one more to refresh the rooms. If tado refuses the all-rooms call, LSH sets the rooms one at a time. The switch shows *off* only when every heating room has been turned off by hand.
  - `home`, someone home (HomeKit occupancy)
  - `away`, which forces away or home (presence lock)
  - `presenceAuto`, which goes back to geofencing
  - `apiRemaining`, API calls left today

**API:** `GET /api/tado/auth`, `POST /api/tado/auth/start`, `POST /api/tado/auth/logout`, and options through `POST /api/settings/integration/tado`.

**Without an account:** run `node scripts/tado-simulator.js 8905`, then set `"tado": { "apiBase": "http://127.0.0.1:8905/api/v2", "authBase": "http://127.0.0.1:8905/oauth2" }` and sign in from Settings. The simulator confirms the code by itself.

### TECH Sterowniki (eModule)

TECH Sterowniki heating controllers with an Internet module (EU-L-4X WiFi, EU-L-12, EU-WiFi RS, EU-505, ST-16s WiFi, boiler / heat-pump controllers) through eModule, the cloud behind emodul.eu and the eModul app (`src/emodule-client.js`, no npm deps). It is the API the eModule web app uses, as implemented by the Home Assistant `tech-controllers` integration — not an official public API. Configure it in Settings → Climate & Water → **TECH Sterowniki (eModule)** with the eModule login, then **Test** and **Save** (applied live).

```json
"emodule": { "username": "jan.kowalski", "password": "…", "pollInterval": 60, "constTempTime": 60, "lang": "pl" }
```

| Key | Default | Description |
|-----|---------|-------------|
| `username` / `password` | — | The eModule (emodul.eu / eModul app) account |
| `pollInterval` | `60` | Seconds between polls (min 30). The cloud rate-limits — keep it at a minute or more |
| `constTempTime` | `60` | Minutes a setpoint written from LSH holds before the zone returns to its schedule; `0` = until changed |
| `lang` | `en` | Language of the tile names fetched from eModule (`en`, `pl`, `de`, `cs`, `sk`, `hu`, …) |
| `modules` | all | Optional list of controller `udid`s to import |

Devices:
- `emodule/<udid>-<zoneId>` — one per registered, visible zone: `temperature`, `targetTemp` (5–35 °C, writable), `power` (zone on/off, writable), `humidity`, `heating` (relay), `openWindow` (zones with window sensors), `battery`, `signal`. Exposed to HomeKit as a thermostat (off / heat).
- `emodule/<udid>` — the controller, with its visible tiles as read-only readings: temperature sensors (`tile<id>`, also HomeKit temperature sensors), pumps / relays (on/off), fan gear, valve opening and flow / return temperature, mixing valves, fuel level, OpenTherm temperatures and modulation, widget values.

**Without an account:** run `node scripts/emodule-simulator.js 8906` and set `"emodule": { "username": "user", "password": "secret", "apiBase": "http://127.0.0.1:8906/api/v1" }`. `test/emodule.test.js` runs the client against it. Not yet tested against a real account.

### Sensibo

Sensibo pods through the official API, `home.sensibo.com/api/v2` (`src/sensibo-client.js`). Configure it in Settings → Climate & Water → Air Conditioners → **Sensibo**, with an API key from home.sensibo.com/me/api.

```json
"sensibo": { "apiKey": "…", "pollInterval": 60 }
```

**Devices:**
- **Sky / Air / Air Pro:** `sensibo/<pod>`, the shared air-conditioner model, kept within the remote's capabilities. It also has:
  - `climateReact`, Climate React on/off
  - `filterClean`
  - on the Air Pro, `carbonDioxide` and `tvocLevel` (HomeKit CO₂ sensor)
- **Pure purifier:** `power`, and `fan` (0 auto, 1 low, 2 high). `pm25Index` is 1 good, 2 moderate or 3 bad, shown as HomeKit air quality. It also has `filterClean`.
- **Elements:** `temperature`, `humidity`, `carbonDioxide`, `tvocLevel` and `fineDustLevel` (PM2.5 µg/m³). In HomeKit it is an air-quality sensor and a CO₂ sensor.
- **Room Sensor:** `sensibo/<sensor>`, with `motion` (HomeKit), `temperature` and `humidity`.

**Without hardware:** `node scripts/sensibo-simulator.js 8903` serves a Sky with a Room Sensor, a Pure and an Elements. The Pure, Elements and Room Sensor fields follow Sensibo's API documentation and have not been checked on real devices.

### Airbnb (rental reservations)

Reservations of short-term rental listings, from each listing's **calendar export link** (iCal). Airbnb has no public host API; in Airbnb go to Calendar → Availability → Connect calendars → **Export calendar**. VRBO links work too, and a Booking.com link added here is read with Booking's rules (below) (`src/airbnb-client.js`, no npm deps, runs in its own process). Settings → Home → **Airbnb**: add a listing with its link and your check-in and check-out times, **Test calendar link**, **Save**. Changes apply live.

```json
"airbnb": {
  "listings": [{ "name": "Mieszkanie", "ical": "https://www.airbnb.com/calendar/ical/123.ics?s=…",
                 "checkIn": "15:00", "checkOut": "11:00", "prepareHours": 3, "room": "Mieszkanie" }],
  "pollMinutes": 30
}
```

Each listing becomes a device `airbnb/<name>`. Its states change at the configured times, not only when the calendar is fetched:

| Sensor | Meaning |
|---|---|
| `occupied` | A guest is between check-in and check-out time. Also a HomeKit occupancy sensor. |
| `prepare` | The next check-in is within `prepareHours`. Use it to start heating or cooling. |
| `checkInToday`, `checkOutToday`, `turnover` | Arrival today, departure today, or both on the same day. |
| `guest`, `nextGuest` | Reservation code · …last 4 phone digits. Airbnb shares no names. |
| `nextCheckIn`, `nextCheckOut`, `daysToNext` | The upcoming dates. |
| `nights30`, `occupancy30` | Booked nights and % over the next 30 days. |
| `reservations` | The next 10 stays (object). |

- **Blocked dates:** "Airbnb (Not available)" and VRBO's "Blocked" are not counted as stays.
- **Guest names:** VRBO's "Reserved - <name>" puts the guest's name in `guest` / `nextGuest`.
- **The link is a secret:** anyone who has it can read the calendar. LSH never logs it.

### Booking.com (rental reservations)

The same engine as Airbnb, with its own module, Settings section (Settings → Home → **Booking.com**), devices (`booking/<name>`) and platform-bar entry (`src/booking-client.js`). The link comes from the Extranet: Rates & Availability → Sync calendars → **Export calendar**.

```json
"booking": {
  "listings": [{ "name": "Apartament", "ical": "https://ical.booking.com/v1/export?t=…",
                 "checkIn": "15:00", "checkOut": "11:00", "prepareHours": 3, "closedAsStays": true }],
  "pollMinutes": 30
}
```

Booking.com exports every unavailable night as `CLOSED - Not available`, so a reservation and a date you closed yourself look the same. The export also has no reservation code or guest details. With `closedAsStays` (default on), every closed period counts as a stay and `guest` shows `Booking.com`. Turn it off only if you never close dates by hand and want closed periods ignored. The sensors are the same as Airbnb's (see the table above).

### VRBO (rental reservations)

The same engine again, with its own module, Settings section (Settings → Home → **VRBO**), devices (`vrbo/<name>`) and platform-bar entry (`src/vrbo-client.js`). The link comes from VRBO: Calendar → Import/Export → **Export calendar**.

```json
"vrbo": {
  "listings": [{ "name": "Domek", "ical": "https://www.vrbo.com/icalendar/….ics?nonTentative",
                 "checkIn": "16:00", "checkOut": "10:00", "prepareHours": 3 }],
  "pollMinutes": 30
}
```

- **Stays:** `Reserved - <guest name>` counts as a stay, and the name shows in `guest` / `nextGuest`.
- **Blocks:** `Blocked` (your own blocks) doesn't count.
- **Not checked against a live account:** this format is taken from VRBO's exports, not from a real VRBO calendar.

### Guest portal (rental tenants)

A guest link and a door PIN for every Airbnb, Booking.com or VRBO stay, valid only during the stay (`src/tenant-portal.js`, core, no npm deps). Set it up in Settings → Home → **Guest portal**: switch it on and give the **public address** guests will open (LSH must be reachable from the internet, e.g. through a reverse proxy or tunnel). Then add a property per listing:
- the rental device;
- the devices the guest may control;
- Wi-Fi details, information and house rules;
- the PIN mode;
- how many hours before check-in and after check-out access lasts.

```json
"tenant": {
  "enabled": true, "publicUrl": "https://lsh.example.com",
  "properties": [{ "name": "Mieszkanie", "listing": "airbnb/mieszkanie", "devices": ["shelly/salon", "daikin/ac"],
                   "wifi": { "ssid": "Guest", "password": "…" }, "info": "…", "rules": "…",
                   "pin": { "mode": "phone4", "digits": 4 }, "earlyHours": 0, "lateHours": 1 }]
}
```

- **Guest link `/guest/<token>`:**
  - It needs no login and the page is in the guest's language: en, pl, de, fr, es, it or uk.
  - Before the stay, it shows only the welcome and the dates. During the stay, it adds Wi-Fi, the door code and controls for the chosen devices. Afterwards it shows nothing.
  - Guests can only send commands to the listed devices, and to sensors that can be controlled. Each link is limited to 60 commands per minute.
- **The guest list:** Settings lists every current and upcoming stay with its link and PIN, ready to paste into the booking message.
- **Door PIN:**
  - It's the last 4 digits of the guest's phone (Airbnb) or a code generated for the stay (`mode: "random"`, 4–8 digits).
  - The device `tenant/<property>` (`active`, `doorPin`, `guest`, `lastVisit`) feeds flows, for example to set a lock's code.
  - A keypad checks a PIN with `POST /api/tenant/check-pin {"pin":"4321","property":"mieszkanie"}` using an API token. The response is `{valid, property, guest, until}`.
- **How links work:**
  - Links and generated PINs are HMACs of the stay, made with a secret in `persist/tenant-secret.json`. Nothing is stored per stay.
  - **Reset all links** creates a new secret, which revokes every link at once.
  - A guest who changes their dates gets a new link.

### Nuki

Nuki Smart Lock (1.0–4.0, Smart Door) and Nuki Opener (`src/nuki-client.js`, no npm deps, runs in its own process). Settings → Security & Access → **Nuki**.

- **Local, through a Nuki Bridge:** turn on Developer mode in the Nuki app (Bridge → Manage Bridge), which also shows the token. Requests use the hashed token (`ts`, `rnr`, `hash`), so the token itself never goes over the LAN.
- **Through Nuki Web:** an API token from web.nuki.io (Menu → API). It is used for state and control when there's no Bridge, and always for **keypad codes**.

```json
"nuki": { "bridges": [{ "host": "192.168.1.50", "port": 8080, "token": "…" }], "webToken": "…", "pollSeconds": 15 }
```

Each device is `nuki/<nukiId>`:
- **Lock:** `lock` (HomeKit lock), `open` (unlatch), `status`, `battery`, `batteryCritical`, `door`, `keypadBatteryCritical`.
- **Opener:** `ringToOpen`, `open`, `status`.

**Not checked against real hardware:**
- The Bridge part follows Nuki's Bridge HTTP API 1.13 as published; that doc page is no longer online.
- The Web part follows Nuki Web API 4.23's swagger.
- `node scripts/nuki-simulator.js` stands in for both.

### TTLock

Locks used with the TTLock app (many brands are TTLock inside) through the TTLock Open Platform cloud (`src/ttlock-client.js`, no npm deps, runs in its own process). Settings → Security & Access → **TTLock**: enter the client ID and secret of an application registered on the TTLock open platform, plus the TTLock app account the locks are in.

```json
"ttlock": { "clientId": "…", "clientSecret": "…", "username": "you@example.com", "password": "…", "region": "eu", "pollSeconds": 60 }
```

- **Login:** OAuth with the password MD5-hashed. The token is kept in `persist/ttlock-token.json` and refreshed automatically.
- **Devices:** each lock is `ttlock/<lockId>` with `lock` (HomeKit lock), `status`, `battery`, `door` (door sensor) and `gateway`.
- **Gateway needed:** state, lock/unlock and passcodes need the lock connected to a TTLock gateway (G2/G3/G4).
- **Guest PINs:** stays become period passcodes, 4–9 digits, so Airbnb's phone last 4 digits work.
- **Not checked against a real lock:** TTLock's documentation site no longer serves its API pages. The calls follow the Home Assistant TTLock integration, and `node scripts/ttlock-simulator.js` stands in for the cloud.

### Lock codes for guests (Nuki, Tedee, TTLock)

In the guest portal, set a property's **Lock for keypad codes**. Each current and upcoming stay's PIN then becomes a keypad code on that lock, limited to the stay's window. The guest portal publishes the wanted codes at `tenant/<property>/codes`. The lock's module creates and deletes them (`src/lock-codes.js`) and reports the result in `tenant/<property>/lockCodes`.

- **Which codes:** only codes named `LSH-<id> …` are touched, so codes you set up in the lock's app stay.
- **PIN format:** the PIN follows the lock's rules.
  - Nuki: 6 digits from 1–9, not starting with 12.
  - Tedee: 5–8 digits.
  - TTLock: 4–9 digits.

  So with Nuki or Tedee, Airbnb's phone last 4 digits are replaced by a generated code.
- **Nuki codes** need Nuki Web; they are created as auth type 13, keypad code.
- **Tedee codes** go through the Bridge's local `/lock/{id}/pin` API (Bridge API spec 1.19) and need a Tedee Keypad.

### Ajax Systems

An Ajax alarm (Hub, Hub Plus, Hub 2 / 2 Plus, Hub Hybrid) reports to LSH over **SIA DC-09**, with LSH acting as the monitoring station (`src/ajax-client.js` + `src/sia-dc09.js`, no npm deps, runs in its own process). It works on the LAN, with no Ajax cloud.

**It's read-only.** Arming and disarming would need Ajax's Enterprise API, which is only for certified partners.

**Setup:**
1. In the Ajax app: Hub → Settings → Monitoring Station → **SIA DC-09**.
2. Enter LSH's IP and port (default **12128**, TCP and UDP), an object number (account), and optionally an encryption key (16/24/32 characters).
3. Enter the same values under Settings → Security & Access → **Ajax**. Changes apply live.

```json
"ajax": { "port": 12128, "accounts": [{ "account": "A1B2", "name": "Dom", "key": "…16 chars…", "pingMinutes": 1, "zones": { "5": "Kuchnia – zalanie" } }] }
```

**The device `ajax/<account>` shows:**
- `mode`: Disarmed / Armed / Night / Partial, plus `armed`.
- `alarm` (intrusion), `fire`, `water`, `gas`, `panic`, `tamper`, `powerTrouble` and `batteryLow`. Disarming clears `alarm` and `panic`.
- `online`: a message or link test arrived within 3 ping intervals.
- `lastEvent`, for example "Intrusion alarm · Kuchnia".

Every event is also published as `ajax/<account>/event` (`{ code, text, zone, zoneName, area, at }`) for flows. LSH understands both SIA-DCS and Contact ID (ADM-CID) and acknowledges every message, so the Hub doesn't retry.

**Security:** with a key set, unencrypted messages are refused. Encrypted messages with a timestamp outside −40 s…+20 s are refused as replays, as pysiaalarm does. The framing and CRC are checked against pysiaalarm's test vectors.

**Testing:** to try it without a Hub, run `node scripts/sia-send.js 127.0.0.1:12128 A1B2 Nri1/BA005 [key]`.

### Jablotron

Jablotron JA-100 / JA-100+ with a LAN communicator reports to LSH over **SIA DC-09**, with LSH acting as the alarm receiving centre (ARC). It uses the same receiver as Ajax (`src/jablotron-client.js`, runs in its own process, default port **12129**, TCP and UDP).

**It's read-only.** Setting and unsetting would need the JA-121T bus interface or the MyJABLOTRON cloud, and neither is used.

**Setup:**
1. In F-Link (service mode, usually done by the installer): Parameters → ARC → a channel with **SIA DC-09** over IP. Enter LSH's IP and port, the object number, optionally an AES key, and a periodic test.
2. Enter the same values under Settings → Security & Access → **Jablotron**.

```json
"jablotron": { "port": 12129, "accounts": [{ "account": "0042", "name": "JA-100", "key": "…", "pingMinutes": 1,
               "zones": { "3": "Hall PIR" }, "areas": { "1": "Dom", "2": "Garaż" } }] }
```

**The device `jablotron/<account>`** has the same sensors as Ajax. On top of that, every named section gets its own state (`area<n>`: Disarmed / Armed / Night / Partial). The panel `mode` is then Armed when all sections are set, Disarmed when none are, and Partial otherwise.

Section names also work for Ajax (groups).

### Funbox 10 (Orange / Sagemcom gateway)

Orange Poland's Funbox 10 home gateway (a Sagemcom Livebox) via its local **sysbus** API — `src/funbox-client.js`, no npm deps (uses global `fetch`). Read-only: internet/line state, public IP, up/down line rates, active-device count, uptime, model and firmware, on `funbox/gateway`.

```json
"funbox": {
  "host": "192.168.1.1",      // gateway IP (default 192.168.1.1)
  "username": "admin",         // sysbus admin user (default "admin")
  "password": "",              // the gateway admin password (from the router label / Orange UI)
  "pollSeconds": 60            // poll interval (min 15)
}
```

Auth is the Livebox `createContext` session (admin password), re-established automatically if it expires. **Not yet verified against real Funbox 10 hardware** — the sysbus envelope and the `NMC`/`DeviceInfo`/`Devices` calls follow the documented Livebox API, but field names/units on the Funbox 10 firmware are unconfirmed; a shape mismatch surfaces as the platform showing disconnected rather than silent empty data. No reboot/config writes (read-only by design).

### Zehnder ventilation (rekuperacja)

Zehnder heat-recovery ventilation units (`src/zehnder-client.js` + `src/zehnder/*`, no npm deps). Settings → Climate & Appliances → **Zehnder Ventilation** (Find LAN C gateways, Test, Save — applied live). Three ways in, one device model:

| `type` | Unit | Interface | Notes |
|---|---|---|---|
| `lanc` | ComfoAir Q / ComfoAir Flex | **ComfoConnect LAN C** gateway, TCP/UDP 56747 | Zehnder's app protocol (as in aiocomfoconnect). LSH registers itself with the gateway **PIN** (default `0000`) under a stable id kept in `persist/zehnder.json`. The gateway holds **one session**: opening the ComfoControl app takes it over and LSH reconnects 5 minutes later. The gateway uuid is found by UDP discovery (or set `uuid`). |
| `pro` | ComfoAir Q | **ComfoConnect Pro**, Modbus TCP (port 502, slave `unitId` 1) | Zehnder's official register map. Enable Modbus TCP on the Pro first. |
| `ca350` | ComfoAir 350 / 550, StorkAir WHR930, Wernig G90-380, Paul Santos 370 DC | **RS232** 9600 8N1 | Through a serial-to-TCP bridge (`host` + `port`: ser2net, USR-TCP232, ESP-Link) or a local `serialPort` (needs the `serialport` package). `rs232Mode: "log"` / `"master"` sends the PC-mode command first, if your unit needs it. |

```json
"zehnder": {
  "units": [
    { "type": "lanc", "host": "192.168.1.70", "pin": 0, "name": "Rekuperator" },
    { "type": "pro", "host": "192.168.1.71" },
    { "type": "ca350", "host": "192.168.1.72", "port": 8899 }
  ],
  "boostMinutes": 60, "awayHours": 0
}
```

Each unit becomes `zehnder/<host>` with what its interface offers — controls: `speed` 0–3 (away / low / medium / high), `auto`, `boost` (for `boostMinutes`), `away` (`awayHours`, 0 = until switched off), `profile` (0 normal, 1 cool, 2 warm — LAN C, Pro), `bypassMode` (0 auto, 1 open, 2 closed — LAN C), `targetTemp` (comfort temperature 12–28 °C — ComfoAir 350), `resetErrors`, `resetFilter` (ComfoAir 350); readings: outdoor / supply / extract / exhaust (and room, Pro) temperature and humidity, supply / exhaust flow or air flow, fan duty and rpm, power and energy (LAN C), bypass %, filter days left, `filterAlarm`, `error` + `errors` (text), CO₂ per zone (Pro, when sensors report). HomeKit: a fan (on = not away, rotation speed = level 33 / 67 / 100 %) plus extract-air temperature and humidity. API: `GET /api/zehnder/status`, `POST /api/zehnder/discover`, `POST /api/zehnder/test`, `POST /api/settings/zehnder`. Test without hardware: `node scripts/zehnder-simulator.js` (LAN C on 56747 with PIN 0000, Pro on 5020, ComfoAir 350 bridge on 5021).

### Home Assistant

Both ways (`src/homeassistant-client.js`, dep `ws`, installed on demand):

- **Import** — Home Assistant entities become LSH devices `ha/<entity_id>` via HA's WebSocket API: `light` (on/off + brightness), `switch`, `fan`, `input_boolean`, `cover` (position), `climate` (current/target temperature, mode), `lock`, `sensor`, `binary_sensor` (HomeKit motion/contact by `device_class`). Live through `state_changed` events; commands go out as `call_service`. **Names and rooms** come from HA's registries the way HA shows them: an entity name you set in HA wins, otherwise the device name (yours from HA, else the model) plus the entity's own name (e.g. a Z-Wave *Roller Shutter 3* renamed *Roleta Jadalnia* gives `Roleta Jadalnia` and `Roleta Jadalnia Electric consumption [W]`); the entity's or its device's **area** becomes the LSH room. Renames and area moves in HA apply live; a name or room you set in LSH (device customization) is kept. **Cameras** (`camera.*`) are added to Cameras with snapshot + live MJPEG proxied through LSH (`GET /api/homeassistant/camera/:entity/snapshot|mjpeg`, HA's `camera_proxy` / `camera_proxy_stream`; the token stays server-side) — `import.cameras: false` turns that off. HA has no RTSP source to hand out, so these cameras aren't offered to HomeKit / the RTSP proxy. Imported entities stay off LSH's HomeKit bridge by default (HA usually runs its own HomeKit bridges); `import.homekit: ["cover"]` publishes every imported cover as a HomeKit window covering (position via `set_cover_position`, open/close for covers without a position), applied on the next LSH restart.
- **Export** — LSH devices appear in HA through **MQTT Discovery** on a broker HA's MQTT integration uses: toggles → `switch`, ranges → `number`, on/off readings → `binary_sensor`, everything else → `sensor`, one HA device per LSH device. Retained configs at `<prefix>/<component>/<node>/<object>/config`, state `<base>/<object>/state`, commands `<base>/<object>/set`, availability `<base>/<node>/status` (LWT). Republished when HA sends `online` on `<prefix>/status`.

No loops: entities whose `unique_id` starts with `<node>_` (LSH's exports) are never imported, and `homeassistant`-type devices are never exported.

```json
"homeassistant": {
  "url": "http://homeassistant.local:8123",
  "token": "<long-lived access token>",
  "import": { "enabled": true, "cameras": true, "domains": [], "entities": [], "homekit": [] },
  "export": { "enabled": true, "mqttUrl": "mqtt://192.168.1.10:1883", "username": "", "password": "",
              "prefix": "homeassistant", "base": "lsh", "node": "lsh", "types": [] }
}
```

| Key | |
|---|---|
| `token` | HA → your profile → Security → Long-lived access tokens |
| `import.domains` / `import.entities` | empty = the default domains / every entity in them |
| `import.exclude` | entity ids to leave out, exact or with `*` wildcards (e.g. `"lock.*"`, `"binary_sensor.front_door_*"`) |
| `export.types` | LSH device types to export (e.g. `["shelly","victron"]`); empty = all |
| `export.node` | prefix of every `unique_id` — change it when two LSH hubs publish to one HA |

Settings → Smart Home → Home Assistant edits all of this and applies it without a restart. API: `GET /api/homeassistant/status`, `GET /api/homeassistant/entities`, `GET /api/homeassistant/export-plan`, `POST /api/homeassistant/unpublish` (removes LSH's entities from HA). Test without HA: `node scripts/homeassistant-simulator.js 8123 sim-token`.

### DSC alarm (PowerSeries Neo)

DSC Neo panels (HS2016/2032/2064/2128) through a **TL280 / TL2803G / 3G2080** communicator, using DSC's **ITv2** integration protocol (`src/dsc-client.js`, protocol in `src/dsc-itv2.js` — GPL-3.0-or-later port of [HA_DSC_Neo_ITv2](https://github.com/LawPaul/HA_DSC_Neo_ITv2), tested byte-for-byte against it). The panel **dials in** to LSH (TCP 3072), so LSH must be reachable from the communicator on the LAN. No npm dependencies.

```json
"dsc": {
  "enabled": true,
  "port": 3072,
  "type2Key": "0123456789abcdef0123456789abcdef",
  "userCode": "1234",
  "zoneTypes": { "5": "contact", "9": "none" }
}
```

| Key | |
|---|---|
| `type2Key` | 32 hex — must equal panel section [851][700]. Settings → Security → DSC can generate one |
| `type1Code` + `integrationId` | Type 1 encryption instead: [851][423] (8 digits) and [851][422] (12 digits) |
| `userCode` | keypad user code used to arm/disarm; omit for read-only |
| `zoneTypes` | per zone `motion` / `contact` / `none` for HomeKit; default guessed from the zone label |
| `allZones` | register every zone, not only named or active ones |

Panel programming ([*][8] + installer code, section [851]): **[425]** bits 3, 4, 5 on · **[426]** bit 3 only · **[428]** LSH IP · **[429]** port in hex (`0C00` = 3072) · **[700]** the Type 2 key. Note the Integration ID from **[422]**.

Devices: `dsc/panel` (connected, firmware, panel time), `dsc/partition/N` (armed toggle → arm away / disarm, mode, ready, alarm, trouble, exit/entry delay), `dsc/zone/N` (open, tamper, alarm, low battery, bypass toggle). Labels come from the panel. API: `GET /api/dsc/status`, `POST /api/dsc/partition/:n/arm` `{mode: away|stay|night|no-entry-delay}`, `POST /api/dsc/partition/:n/disarm`, `POST /api/dsc/zone/:n/bypass` `{bypass}`.

### Cameras

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/cameras` | All cameras (manual config + UniFi Protect + Reolink + SmartThings) |
| `GET` | `/api/camera-log` | Recent camera events (`?camera=Front+Door&limit=100`) |
| `POST` | `/api/camera-log` | Push a camera event `{ camera, type, detail }` |
| `GET` | `/api/smartthings-camera/:deviceId/snapshot` | Proxy the latest SmartThings snapshot image |
| `POST` | `/api/smartthings-camera/:deviceId/take` | Trigger a SmartThings `imageCapture.take` command |
| `GET` | `/api/unifi/snapshot/:cameraId` | Proxy a UniFi Protect snapshot |
| `GET` | `/api/reolink/snapshot/:idx` | Proxy a Reolink snapshot (credentials stay server-side) |
| `POST` | `/api/settings/reolink` | Save the Reolink camera list `{ cameras: [...] }` (applies live) |
| `POST` | `/api/settings/test-reolink` | Pull one snapshot to test a camera `{ host, username, password, channel }` |
| `POST` | `/api/webrtc/offer` | WHEP SDP offer proxy `{ url, sdp }` |

---

### MQTT Explorer

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/mqtt-explorer/topics` | Map of all seen topics → `{ value, ts, count }` |
| `GET` | `/api/mqtt-explorer/history?topic=…` | Ring-buffer of last 100 messages for a topic |
| `POST` | `/api/mqtt-explorer/publish` | Publish `{ topic, payload, retain }` to the broker |

---

### BroadLink IR/RF

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/broadlink/codes` | All learned codes (`?host=…` to filter by device) |
| `POST` | `/api/broadlink/learn/ir` | Start 20 s IR learn window — streams NDJSON status |
| `POST` | `/api/broadlink/learn/rf` | Start RF frequency sweep + learn — streams NDJSON status |
| `POST` | `/api/broadlink/send` | Send a named code `{ host, name }` |
| `DELETE` | `/api/broadlink/codes` | Delete a code `{ host, name }` |

Every learned code is also registered as a controllable device sensor (`broadlink/<host>/code__<name>`) and exposed to **HomeKit as a Switch** — one per code, named after it. Since a code is a one-shot IR/RF blast rather than a persisted on/off state, turning it on (from HomeKit, the dashboard, or the REST API) fires the code and the switch automatically flips back off ~800 ms later — there's no real "on" state to hold.

**Blinds/curtains as a real WindowCovering:** three separate momentary codes (up/down/stop — typical for an IR/RF blind motor with no position feedback) can be grouped into one HomeKit blind accessory instead of three loose switches:

```json
"broadlink": {
  "covers": [
    { "name": "Living Room Blind", "host": "192.168.1.x", "upCode": "Blind Up", "downCode": "Blind Down", "stopCode": "Blind Stop" }
  ]
}
```

`upCode`/`downCode`/`stopCode` (`stopCode` optional) reference codes already learned for that `host` (same names as in `/api/broadlink/codes`). This shows up in the Home app as a normal blind with an Open/Close slider and, when `stopCode` is set, a Stop control (HomeKit's `HoldPosition` characteristic). Like Somfy RTS covers elsewhere in this app, there's no real position feedback — the percentage shown is just "last direction commanded," not the blind's actual position.

---

### User & token management

| Method | Path | Body / Notes | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | `{ username, password }` | Log in — sets `lsh-session` cookie (public) |
| `POST` | `/api/auth/logout` | — | Clear session cookie |
| `POST` | `/api/auth/setup` | `{ adminUsername, adminPassword }` | First-run admin creation (public, errors if already set up) |
| `GET` | `/api/auth/me` | — | Current user `{ id, username, role }` |
| `POST` | `/api/auth/change-password` | `{ currentPassword, newPassword }` | Change own password (min 8 chars) |
| `GET` | `/api/auth/users` | admin only | List all users |
| `POST` | `/api/auth/users` | `{ username, password, role }` | Create user — role: `admin` or `viewer` |
| `DELETE` | `/api/auth/users/:id` | admin only | Delete a user |
| `GET` | `/api/auth/tokens` | — | List API tokens (secrets not returned after creation) |
| `POST` | `/api/auth/tokens` | `{ name }` | Create a named token — returns the token value once |
| `DELETE` | `/api/auth/tokens/:id` | — | Revoke a token |

**Example — create an API token:**

```bash
curl -b cookies.txt -X POST http://localhost:3001/api/auth/tokens \
  -H 'Content-Type: application/json' \
  -d '{"name":"home-assistant"}'
```

```json
{
  "success": true,
  "data": {
    "id": "tkn_abc123",
    "name": "home-assistant",
    "token": "lsh_xxxxxxxxxxxxxxxxxxxxxxxx",
    "createdAt": "2026-06-22T10:00:00.000Z"
  }
}
```

> Store the `token` value now — it is only returned at creation time.

---

### Settings

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/settings` | Full config with secrets masked |
| `POST` | `/api/settings` | Deep-merge a config patch and save |
| `GET` | `/api/settings/export` | Download raw `config.json` |
| `POST` | `/api/settings/import` | Restore config from a JSON file upload |
| `POST` | `/api/settings/test-knx` | Test TCP connectivity to KNX gateway `{ host, port }` |
| `POST` | `/api/settings/knx` | Save KNX gateway + group address list |
| `GET` | `/api/knx/ets.xml` | LSH devices and scenes as an ETS group-address import file (`?type`, `?scenes=0`, `?mainGroup`; admin) |
| `GET` | `/api/knx/ets` | The same addresses as JSON (admin) |
| `POST` | `/api/settings/knx-ets` | Save `{ mainGroup, lshBridge }` (admin) |
| `POST` | `/api/settings/test-esphome` | Test ESPHome device reachability `{ host, port, password }` |
| `POST` | `/api/settings/esphome` | Save ESPHome device list |
| `GET` | `/api/settings/lgthinq` | Account country, whether a token is saved, the appliances found |
| `POST` | `/api/settings/lgthinq` | `{ token, country }` — checks the Personal Access Token with LG, saves it to `persist/lgthinq-tokens.json`, restarts the client |
| `POST` | `/api/settings/lgthinq/disconnect` | Forget the token |
| `POST` | `/api/settings/ffmpeg-rtsp` | Save FFmpeg RTSP proxy settings (enabled, basePort, ffmpegPath) |
| `GET` | `/api/rtsp-proxy` | List RTSP proxy streams with per-camera port, slug, and active status |

`POST /api/settings` accepts a partial object — only keys present in the body are updated:

```bash
curl -X POST http://localhost:3001/api/settings \
  -H 'Authorization: Bearer lsh_xxxx...' \
  -H 'Content-Type: application/json' \
  -d '{"homekit": {"enabled": false}}'
```

---

### Logs

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/logs` | List available log category names |
| `GET` | `/api/logs/:name` | Last N lines of a log file (`?lines=300`, default 200) |
| `DELETE` | `/api/logs/:name` | Clear a log file |
| `GET` | `/api/logs/:name/download` | Download the raw log file |

---

### Admin

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/homekit/setup-uri` | HomeKit `X-HM://` URI for QR code rendering |
| `POST` | `/api/admin/restart` | Restart the Node.js process (exit 0 — expects a process manager) |
| `POST` | `/api/admin/reset-config` | Erase `config.json` to factory defaults |

---

### Real-time events (Socket.IO)

The dashboard uses Socket.IO for push updates. Connect to the server root and listen for these events:

```javascript
import { io } from 'socket.io-client';
const socket = io('http://localhost:3001', {
  extraHeaders: { Authorization: 'Bearer lsh_xxxx...' },
});

socket.on('data-update',     (data) => { /* { key, value } — single sensor value changed */ });
socket.on('relay-state',     (data) => { /* { index, on, name } */ });
socket.on('source-changed',  (data) => { /* { source: 'mqtt'|'vrm'|null } */ });
socket.on('platform-status', (data) => { /* { [integrationKey]: true|false } */ });
socket.on('camera-event',    (data) => { /* { camera, type, detail, ts } */ });
socket.on('device-update',   (data) => { /* full device descriptor from sensorRegistry */ });
```

**`data-update` key format:** `system/0/Dc/Battery/Soc`, `shelly/192.168.1.10/relay0`, etc. — the same keys used by `GET /api/devices`.

---

### Home Assistant integration example

```yaml
# configuration.yaml — read battery SOC via REST sensor
sensor:
  - platform: rest
    name: LSH Battery SOC
    resource: http://192.168.1.50:3001/api/battery
    headers:
      Authorization: "Bearer lsh_xxxx..."
    value_template: "{{ value_json.data.soc }}"
    unit_of_measurement: "%"
    scan_interval: 30

# Switch — control a relay
switch:
  - platform: rest
    name: Gate
    resource: http://192.168.1.50:3001/api/relay/0/state
    headers:
      Authorization: "Bearer lsh_xxxx..."
      Content-Type: application/json
    body_on:  '{"on": true}'
    body_off: '{"on": false}'
    is_on_template: >
      {% set r = value_json.data %}
      {% if r is iterable %}{{ (r | selectattr('index','eq',0) | first).on }}{% endif %}
    scan_interval: 10
```

---

### Using LSH from Loxone

A Loxone Miniserver can read and control any LSH device through the REST API — useful for bringing cloud-only or otherwise incompatible gear (Fibaro, Satel, Somfy, Bayrol, SmartThings…) into Loxone. Loxone reads with a **Virtual HTTP Input** and controls with a **Virtual Output**.

Loxone's HTTP blocks can't easily set an `Authorization` header, so pass the token as the **`?token=`** query parameter (create a dedicated API token in **Settings → API Tokens**). `<lsh-ip>` is the LSH host as reachable from the Miniserver; the default port is `3000`.

> **Encoding:** device keys and sensor paths contain `/`, which must be URL-encoded as **`%2F`** in Loxone commands (e.g. key `fibaro/room_443` → `fibaro%2Froom_443`, sensor `71/value` → `71%2Fvalue`). Find every device's `key` and sensor `path` via `GET http://<lsh-ip>:3000/api/devices?token=<token>`.

**Control a device — Virtual Output**

Set the Virtual Output *Address* to `http://<lsh-ip>:3000`, then add a Virtual Output Command. This example sets a Fibaro dimmer (device `71` in room `443`) to the value `<v>` (0–99):

```
/api/device/fibaro%2Froom_443/set?sensor=71%2Fvalue&value=<v>&token=<token>
```

`<v>` is Loxone's value placeholder — wire an analog output (0–99) to it, or use fixed `value=99` / `value=0` commands for on/off. The `/set` endpoint is a GET-friendly control route made for exactly this (no request body needed).

**Read a value — Virtual HTTP Input**

- **URL:** `http://<lsh-ip>:3000/api/devices/fibaro%2Froom_443?token=<token>`
- **Command recognition** (`\v` marks the number to extract — the dimmer's current level):

```
"characteristic":"Brightness"},"value":\v
```

Anchor the recognition on something unique to the device if a room has several controllables (e.g. `Dimmer Biuro"…"value":\v`). Mark the input as analog with a 2–5 s poll interval.

The same two patterns work for **any** LSH device — swap in the target's `key` and sensor `path`: a Satel output (`satel/output/5`, `state`), a relay (`/api/relay/0/state`), a Somfy blind, etc.

---

## Logs

Log files are written to `logs/` (gitignored). Each category has its own file plus a combined `app.log`. Files are rotated at 2 MB (one backup kept as `<name>.1.log`).

| File | Contents |
|---|---|
| `app.log` | Everything |
| `mqtt.log` | MQTT connect/disconnect, topic errors |
| `vrm.log` | VRM auth and poll events |
| `connection.log` | Source-switch events |
| `smartthings.log` | SmartThings API calls and errors |
| `shelly.log` | Shelly poll errors |
| `satel.log` | Satel TCP protocol messages |
| `unifi.log` | UniFi Protect events |
| `homekit.log` | HomeKit bridge events |
| `solaredge.log` | SolarEdge API calls |
| `sensors.log` | Device registration and command errors |
| `websocket.log` | Socket.IO connection events |
| `server.log` | HTTP server and config events |

---

## Requirements

### Hardware

| | Minimum | Comfortable |
|---|---|---|
| **RAM** | 128 MB | 256 MB+ |
| **CPU** | ARMv7 / single-core 700 MHz | Any modern single-board computer |
| **Disk** | 100 MB free | 500 MB (for logs + persisted state) |
| **Best pick — server** | Raspberry Pi 2 (512 MB) | Raspberry Pi 3/4, Orange Pi, any VPS |
| **Best pick — sensor nodes** | Arduino Uno/Nano + Ethernet shield | ESP32 / ESP8266 (Wi-Fi built-in, MQTT library) |

LSH runs comfortably on hardware that cannot run Home Assistant. The entire server — 25+ integrations active — typically uses **80–130 MB RAM** as a single Node.js process with no containers.

**Arduino / ESP32 as sensor nodes:** Flash your board with any MQTT library (PubSubClient for Arduino, built-in for ESP32), publish a JSON payload to a topic (e.g. `arduino/board/state`), and configure it in `config.json` under `arduino.devices`. Toggle relays or PWM outputs by subscribing to a command topic — no extra software needed on the board side.

### Software

- **Node.js** 18 or later
- **npm** packages: see `package.json`
- At least one of: local Victron MQTT broker or a Victron VRM account
- Optional npm packages (install separately if needed):
  - `acme-client` — Let's Encrypt support
  - `node-tradfri-client` — IKEA Tradfri gateway support
  - `knx` — KNX bus integration (`npm install knx`)
- Optional system tools (install separately):
  - `ffmpeg` — FFmpeg RTSP proxy for Loxone / RTSP clients
