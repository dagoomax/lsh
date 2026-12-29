'use strict';
const test = require('node:test');
const assert = require('node:assert');
const net = require('net');
const MC6Client = require('../src/mc6-client');

// A thermostat that, like the real one, resets everything when two clients connect at once
function thermostat({ refuseWrites = false } = {}) {
  const live = new Set();
  const seen = { overlaps: 0, writes: [] };
  const server = net.createServer((s) => {
    live.add(s);
    // a moment's grace: the previous client's goodbye can arrive just after this one's hello
    setTimeout(() => { if (live.size > 1 && live.has(s)) { seen.overlaps++; for (const x of live) x.destroy(); } }, 30);
    s.on('end', () => live.delete(s)).on('close', () => live.delete(s)).on('error', () => {});
    s.on('data', (req) => {
      const fn = req[7];
      let pdu;
      if (fn === 3) {
        const n = req.readUInt16BE(10);
        pdu = Buffer.alloc(2 + n * 2); pdu[0] = 3; pdu[1] = n * 2;
        for (let i = 0; i < n; i++) pdu.writeInt16BE(215, 2 + i * 2);
      } else if (refuseWrites) pdu = Buffer.from([0x90, 4]);
      else { seen.writes.push([req.readUInt16BE(8), req.readInt16BE(13)]); pdu = req.subarray(7, 12); }
      const head = Buffer.from(req.subarray(0, 7));
      head.writeUInt16BE(pdu.length + 1, 4);
      s.write(Buffer.concat([head, pdu]));
    });
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r({ server, seen, port: server.address().port })));
}

function client(port) {
  const values = {};
  const mc6 = new MC6Client({ mc6: { devices: [{ host: '127.0.0.1', port, name: 'Hall' }] } },
    { update: (k, v) => { values[k] = v; } }, { registerDevice() {} });
  mc6._modbus.AA = { host: '127.0.0.1', port };
  mc6._devices.AA = 'mc6/AA';
  return { mc6, values };
}

test('MC6 Modbus: poll, command and test at the same moment never overlap', async (t) => {
  const { server, seen, port } = await thermostat();
  t.after(() => server.close());
  const { mc6, values } = client(port);
  const [, , found] = await Promise.all([
    mc6._pollModbus('AA'),
    mc6._sendCommand('AA', 'setpoint', 'settemp', [22.5]),
    client(port).mc6.test(), // Settings → Test runs its own client
  ]);
  assert.equal(seen.overlaps, 0);
  assert.deepEqual(seen.writes, [[64, 225]]);
  assert.deepEqual(found, ['Hall 21.5 °C']);
  assert.equal(values['mc6/AA/temperature'], 21.5);
  assert.equal(values['mc6/AA/setpoint'], 22.5);
});

test('MC6 Modbus: a write refused in standby fails with the reason and leaves the value alone', async (t) => {
  const { server, port } = await thermostat({ refuseWrites: true });
  t.after(() => server.close());
  const { mc6, values } = client(port);
  await assert.rejects(mc6._sendCommand('AA', 'onoff', 'on', []), /standby/);
  assert.equal('mc6/AA/onoff' in values, false);
});

test('MC6 Modbus: a refused timer command is logged, not an unhandled rejection', async (t) => {
  const { server, port } = await thermostat({ refuseWrites: true });
  t.after(() => server.close());
  const { mc6 } = client(port);
  const logged = new Promise((r) => t.mock.method(console, 'error', r));
  mc6._sendScheduled('AA', 'off');
  assert.match(await logged, /Timer: AA → off failed: .*standby/);
});
