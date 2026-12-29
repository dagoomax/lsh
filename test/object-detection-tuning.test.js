'use strict';
const test = require('node:test');
const assert = require('node:assert');
const OD = require('../src/object-detection');

test('pollMs: camera override, global fallback, 5 s floor', () => {
  assert.equal(OD.pollMs({ pollInterval: 30 }, { pollInterval: 10 }), 10000);
  assert.equal(OD.pollMs({ pollInterval: 30 }, {}), 30000);
  assert.equal(OD.pollMs({}, { pollInterval: 1 }), 5000);
});

test('classAllowed: allow-list, empty or missing = everything', () => {
  assert.equal(OD.classAllowed({ classes: ['person'] }, 'person'), true);
  assert.equal(OD.classAllowed({ classes: ['person'] }, 'toilet'), false);
  assert.equal(OD.classAllowed({ classes: [] }, 'toilet'), true);
  assert.equal(OD.classAllowed({}, 'toilet'), true);
});

test('detected clears after two of the camera\'s own polls, not two global ones', async () => {
  const cams = [{ name: 'Slow', url: 'a', pollInterval: 60 }, { name: 'Fast', url: 'b', pollInterval: 5 }];
  const cleared = [];
  const od = new OD({ objectDetection: { pollInterval: 15, cameras: cams } }, { update: (k, v) => cleared.push([k, v]) }, {});
  od._nextPoll = new Map(cams.map((c) => [c.url, Infinity])); // nothing due, only the clearing runs
  const ago = Date.now() - 40_000;
  od._lastSeen.set('slow/person', ago);
  od._lastSeen.set('fast/person', ago);
  await od._pollAll(cams);
  assert.deepEqual(cleared, [['objectdetect/fast/person/detected', 0]]);
});
