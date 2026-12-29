'use strict';

// Motion clips (src/motion-clips.js) for the /motion-clips page. Everything
// lives under /api so the auth middleware's static-asset exemptions never apply.
//
//   GET /motion-clips                     cameras with clip length and days, newest first
//   GET /motion-clips/:cam/:day           that day's clips, newest first
//   GET /motion-clips/:cam/:day/:file     a clip (ranges supported; ?download=1 saves it)

const fs = require('fs');
const path = require('path');

const DAY  = /^\d{4}-\d{2}-\d{2}$/;
const FILE = /^\d{2}-\d{2}-\d{2}\.mp4$/; // also leaves out *.part.mp4 still being recorded

const list = (dir) => { try { return fs.readdirSync(dir); } catch { return []; } };
const clipsIn = (dir) => list(dir).filter((f) => FILE.test(f)).sort().reverse();

module.exports = function register(router, ctx) {
  const mc = () => ctx.clients.motionClips;
  // Only configured camera names are accepted, so :cam can't leave the folder.
  const camDir = (name) => (mc()?.cams.some((c) => c.name === name) ? path.join(mc().dir, name) : null);
  const notFound = (res) => res.status(404).json({ success: false, error: 'No such clip' });

  // ── Motion clips ──────────────────────────────────────────
  router.get('/motion-clips', (req, res) => {
    if (!mc()) return res.status(404).json({ success: false, error: 'Motion clips are off — set "motionClips" in config.json' });
    res.json({
      success: true,
      data: mc().cams.map((c) => ({
        name: c.name,
        seconds: mc().seconds,
        days: list(camDir(c.name)).filter((d) => DAY.test(d)).sort().reverse()
          .map((day) => ({ day, count: clipsIn(path.join(camDir(c.name), day)).length }))
          .filter((d) => d.count),
      })),
    });
  });

  router.get('/motion-clips/:cam/:day', (req, res) => {
    const dir = camDir(req.params.cam);
    if (!dir || !DAY.test(req.params.day)) return notFound(res);
    res.json({ success: true, data: clipsIn(path.join(dir, req.params.day)) });
  });

  router.get('/motion-clips/:cam/:day/:file', (req, res) => {
    const { cam, day, file } = req.params;
    const dir = camDir(cam);
    if (!dir || !DAY.test(day) || !FILE.test(file)) return notFound(res);
    if (req.query.download) res.attachment(`${cam}_${day}_${file}`);
    res.set('Cache-Control', 'private, max-age=3600');
    res.sendFile(path.join(dir, day, file), (err) => {
      if (err && !res.headersSent) { res.removeHeader('Content-Disposition'); notFound(res); }
    });
  });
};
