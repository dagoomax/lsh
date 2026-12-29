'use strict';

// Motion clips — record a short MP4 from a camera's stream whenever it sees
// motion, and keep recording back-to-back clips while motion lasts.
//
// Motion is object-detection.js's per-camera "objectdetect/<slug>/any/detected"
// key (the same trigger HKSV uses, see homekit-bridge.js), so it only fires
// for cameras listed in objectDetection.cameras. Detection polls a snapshot
// every objectDetection.interval seconds, so a clip can start up to that long
// after the motion itself.
//
//   config.motionClips = {
//     cameras: ['Wejście'],  // default: every cameras[] entry with an RTSP url watched by objectDetection
//     seconds: 30,           // clip length
//     dir: '~/motion-clips', // → <dir>/<camera>/<YYYY-MM-DD>/<HH-MM-SS>.mp4
//     keepDays: 14,          // older day folders are deleted; 0 keeps everything
//   }

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const cameraLog = require('./camera-log');

// Same as homekit-bridge.js / object-detection.js
function slugifyCamName(name) {
  return (name || 'camera').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'camera';
}

const pad = (n) => String(n).padStart(2, '0');

class MotionClips {
  constructor(config, store) {
    this.cfg = config.motionClips || {};
    this.store = store;
    this.seconds = Number(this.cfg.seconds) || 30;
    this.dir = (this.cfg.dir || path.join(os.homedir(), 'motion-clips')).replace(/^~(?=\/|$)/, os.homedir());
    this.keepDays = this.cfg.keepDays ?? 14;

    const watched = new Set((config.objectDetection?.cameras || []).map((c) => (typeof c === 'string' ? c : c.name)));
    const names = this.cfg.cameras || [...watched];
    this.cams = (config.cameras || []).filter((c) => c.url && names.includes(c.name));
    this.ffmpeg = config.ffmpegRtsp?.ffmpegPath || 'ffmpeg';
    this.recording = new Map(); // camera name → ffmpeg process
  }

  start() {
    if (!this.cams.length) {
      console.log('[MotionClips] No camera with an RTSP url and object detection — nothing to record');
      return;
    }
    const byKey = new Map(this.cams.map((c) => [`objectdetect/${slugifyCamName(c.motionSource || c.name)}/any/detected`, c]));
    this.store.on('change', ({ key, value }) => {
      const cam = byKey.get(key);
      if (cam && value === 1) this._record(cam, key);
    });
    this._prune();
    this._pruneTimer = setInterval(() => this._prune(), 6 * 3600 * 1000);
    console.log(`[MotionClips] Recording ${this.seconds}s clips on motion: ${this.cams.map((c) => c.name).join(', ')} → ${this.dir}`);
  }

  stop() {
    this._stopped = true; // a clip closing now must not start the next one
    clearInterval(this._pruneTimer);
    for (const ff of this.recording.values()) ff.kill('SIGTERM');
  }

  _record(cam, motionKey) {
    if (this._stopped || this.recording.has(cam.name)) return; // a clip is already running

    const now = new Date();
    const dayDir = path.join(this.dir, cam.name,
      `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`);
    const file = path.join(dayDir, `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}.mp4`);
    const part = `${file}.part.mp4`;
    try { fs.mkdirSync(dayDir, { recursive: true }); } catch (err) {
      console.warn(`[MotionClips] ${cam.name}: can't create ${dayDir}: ${err.message}`);
      return;
    }

    const ff = spawn(this.ffmpeg, [
      '-hide_banner', '-loglevel', 'error', '-rtsp_transport', 'tcp', '-i', cam.url,
      '-t', String(this.seconds), '-map', '0:v', '-map', '0:a?', '-c:v', 'copy', '-c:a', 'aac',
      '-movflags', '+faststart', '-y', part,
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    this.recording.set(cam.name, ff);

    let errText = '';
    ff.stderr.on('data', (d) => { errText += d; });
    ff.on('error', (err) => { errText = err.message; }); // e.g. ffmpeg not installed; 'close' follows
    const kill = setTimeout(() => ff.kill('SIGTERM'), (this.seconds + 30) * 1000);
    ff.on('close', () => {
      clearTimeout(kill);
      this.recording.delete(cam.name);
      let size = 0;
      try { size = fs.statSync(part).size; } catch { /* nothing written */ }
      if (size > 0) {
        fs.renameSync(part, file);
        cameraLog.push(cam.name, 'recording', `Motion clip saved (${this.seconds} s)`);
      } else {
        fs.rmSync(part, { force: true });
        console.warn(`[MotionClips] ${cam.name}: clip failed ${errText.trim().split('\n').pop() || ''}`);
        return; // don't loop on a broken stream
      }
      // Motion still going → next clip right away
      if (this.store.get?.(motionKey) === 1) this._record(cam, motionKey);
    });
  }

  _prune() {
    if (!this.keepDays) return;
    const cutoff = Date.now() - this.keepDays * 86400 * 1000;
    for (const cam of this.cams) {
      const camDir = path.join(this.dir, cam.name);
      let days = [];
      try { days = fs.readdirSync(camDir); } catch { continue; }
      for (const d of days) {
        const t = Date.parse(`${d}T23:59:59`);
        if (/^\d{4}-\d{2}-\d{2}$/.test(d) && t < cutoff) fs.rmSync(path.join(camDir, d), { recursive: true, force: true });
      }
    }
  }
}

module.exports = MotionClips;
