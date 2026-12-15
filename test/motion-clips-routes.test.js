'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const express = require('express');
const register = require('../src/routes/motion-clips');

test('motion clips: lists, serves ranges, and stays inside the clip folder', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mclips-'));
  const dir = path.join(root, 'clips');
  fs.mkdirSync(path.join(dir, 'Wejście', '2026-12-15'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'Inna', '2026-12-15'), { recursive: true });
  fs.writeFileSync(path.join(root, 'secret.mp4'), 'secret');
  fs.writeFileSync(path.join(dir, 'Inna', '2026-12-15', '10-00-00.mp4'), 'secret');
  for (const f of ['10-00-00.mp4', '11-00-00.mp4', '12-00-00.mp4.part.mp4']) fs.writeFileSync(path.join(dir, 'Wejście', '2026-12-15', f), '0123456789');

  const app = express();
  const router = express.Router();
  register(router, { clients: { motionClips: { dir, cams: [{ name: 'Wejście' }] } } });
  app.use('/api', router);
  const server = app.listen(0);
  t.after(() => { server.close(); fs.rmSync(root, { recursive: true, force: true }); });
  const base = `http://127.0.0.1:${server.address().port}/api/motion-clips`;
  const cam = encodeURIComponent('Wejście');

  assert.deepEqual((await (await fetch(base)).json()).data, [{ name: 'Wejście', days: [{ day: '2026-12-15', count: 2 }] }]);
  assert.deepEqual((await (await fetch(`${base}/${cam}/2026-12-15`)).json()).data, ['11-00-00.mp4', '10-00-00.mp4']);
  const part = await fetch(`${base}/${cam}/2026-12-15/10-00-00.mp4`, { headers: { Range: 'bytes=0-3' } });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get('content-type'), 'video/mp4');
  assert.equal(await part.text(), '0123');
  const dl = await fetch(`${base}/${cam}/2026-12-15/10-00-00.mp4?download=1`);
  assert.match(dl.headers.get('content-disposition'), /^attachment/);
  for (const bad of ['Inna/2026-12-15/10-00-00.mp4', `${cam}/2026-12-15/09-00-00.mp4`, `${cam}/..%2F..%2F/secret.mp4`,
    `${cam}/2026-12-15/..%2F..%2F..%2Fsecret.mp4`, '..%2F/2026-12-15/10-00-00.mp4', `${cam}/2026-12-15/12-00-00.mp4.part.mp4`]) {
    assert.equal((await fetch(`${base}/${bad}`)).status, 404, bad);
  }
});
