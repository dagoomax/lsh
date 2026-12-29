'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { EventEmitter } = require('events');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const MotionClips = require('../src/motion-clips');

const until = async (cond) => { for (let i = 0; i < 200 && !cond(); i++) await new Promise((r) => setTimeout(r, 20)); assert.ok(cond(), 'timed out'); };

function setup(t, ffmpegScript) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mclips-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const ffmpegPath = path.join(root, 'ffmpeg');
  if (ffmpegScript) fs.writeFileSync(ffmpegPath, `#!/bin/sh\n${ffmpegScript}\n`, { mode: 0o755 });
  const store = new EventEmitter();
  store.get = () => 1; // motion never ends
  const mc = new MotionClips({
    cameras: [{ name: 'Hall', url: 'rtsp://127.0.0.1/x' }],
    objectDetection: { cameras: [{ name: 'Hall' }] },
    ffmpegRtsp: { ffmpegPath },
    motionClips: { dir: path.join(root, 'clips') },
  }, store);
  mc.start();
  t.after(() => mc.stop());
  return { mc, motion: () => store.emit('change', { key: 'objectdetect/hall/any/detected', value: 1 }) };
}

test('motion clips: a missing ffmpeg is a warning, not a crash', async (t) => {
  const { mc, motion } = setup(t, null);
  motion();
  assert.equal(mc.recording.size, 1);
  await until(() => mc.recording.size === 0);
});

test('motion clips: stop() ends the recording and starts no new one', async (t) => {
  // writes something to the output file (last argument), then records until stopped
  const { mc, motion } = setup(t, 'for f; do :; done; echo x > "$f"; trap "exit 0" TERM; while :; do sleep 0.05; done');
  motion();
  const day = path.join(mc.dir, 'Hall');
  const files = () => (fs.existsSync(day) ? fs.readdirSync(day).flatMap((d) => fs.readdirSync(path.join(day, d))) : []);
  await until(() => files().length === 1);
  mc.stop();
  await until(() => mc.recording.size === 0);
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(mc.recording.size, 0);
  assert.match(files().join(), /^\d\d-\d\d-\d\d\.mp4$/);
});

test('motion clips page: every language has every text', () => {
  const html = fs.readFileSync(path.join(__dirname, '../src/motion-clips.html'), 'utf8');
  const TEXT = vm.runInNewContext(`(${html.match(/const TEXT = (\{[\s\S]*?\n\});/)[1]})`);
  assert.deepEqual(Object.keys(TEXT), ['en', 'pl', 'de', 'fr', 'es', 'it', 'uk']);
  const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const [lang, texts] of Object.entries(TEXT)) {
    assert.deepEqual(Object.keys(texts).sort(), Object.keys(TEXT.en).sort(), lang);
    for (const [k, v] of Object.entries(texts)) {
      if (typeof v === 'string') assert.ok(v && vars(v) === vars(TEXT.en[k]), `${lang}.${k}`);
      else for (const form of ['one', 'other']) assert.match(v[form], /\{n\}/, `${lang}.${k}.${form}`);
    }
  }
  const used = [...html.matchAll(/data-(?:t|label|title)="(\w+)"|\b(?:t|count)\('(\w+)'/g)].map((m) => m[1] || m[2]);
  for (const k of used) assert.ok(TEXT.en[k], `text "${k}" is used but not defined`);
});
