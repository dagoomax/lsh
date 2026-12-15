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
