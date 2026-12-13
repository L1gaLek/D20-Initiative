const test = require('node:test');
const assert = require('node:assert/strict');
const HttpRoomTransport = require('../backend/shared/http-room-transport');
const tick = () => new Promise(resolve => setImmediate(resolve));

test('HTTP inbox waits for live events, acknowledges only delivered frames and replays a lost response', async t => {
  const hub = new HttpRoomTransport({ connect: () => {}, pollMs: 100 }); t.after(() => hub.dispose());
  const peer = hub.open('user', 'browser', 'room');
  let answered = false;
  const pending = hub.poll(peer, 0).then(result => { answered = true; return result; });
  await tick(); assert.equal(answered, false);
  peer.send(JSON.stringify({ type: 'moveToken', x: 5 }));
  assert.equal((await pending).frames[0].event.x, 5);
  assert.equal((await hub.poll(peer, 0)).frames[0].event.x, 5, 'unacknowledged reply is replayed');
  peer.send(JSON.stringify({ type: 'diceEvent', total: 20 }));
  const next = await hub.poll(peer, 1);
  assert.equal(next.frames.length, 1); assert.equal(next.frames[0].event.total, 20);
  assert.equal(hub.bytes, peer.bytes);
  await assert.rejects(hub.poll(peer, 999), { status: 409 });
});

test('private inboxes are actor-bound, expire, cancel waits and bound memory without database reads', async t => {
  let now = 0;
  const hub = new HttpRoomTransport({ connect: () => {}, now: () => now, ttlMs: 50, peerBytes: 120 }); t.after(() => hub.dispose());
  const peer = hub.open('user', 'browser', 'room');
  assert.throws(() => hub.get(peer.id, 'attacker'), { status: 410 });
  const controller = new AbortController();
  const poll = hub.poll(peer, 0, controller.signal); controller.abort();
  assert.deepEqual((await poll).frames, []);
  peer.send(JSON.stringify({ type: 'big', text: 'x'.repeat(150) }));
  assert.equal(peer.readyState, 3); assert.equal(hub.bytes, 0);
  const other = hub.open('user', 'browser', 'room'); now = 51; hub.sweep();
  assert.equal(other.readyState, 3); assert.equal(hub.peers.size, 0);
});

test('lost command responses and reconnects never execute an accepted HTTP command twice', async t => {
  let mutations = 0, release;
  const hub = new HttpRoomTransport({ connect: () => {}, dispatch: async (peer, data, capture) => {
    mutations++; await new Promise(resolve => { release = resolve; });
    const raw = JSON.stringify({ type: 'combatSync', requestId: data.requestId }); capture(raw); peer.send(raw);
  } }); t.after(() => hub.dispose());
  const peer = hub.open('user', 'browser', 'room');
  const command = { type: 'combatCommand', __wsNonce: 'same-request', requestId: 'turn', roomId: 'room' };
  hub.command(peer, command); hub.command(peer, command); await tick(); assert.equal(mutations, 1);
  const reconnect = hub.open('user', 'browser', 'room'); hub.command(reconnect, command);
  release(); await tick();
  assert.equal((await hub.poll(reconnect, 0)).frames[0].event.requestId, 'turn');
  hub.command(reconnect, command); await tick(); assert.equal(mutations, 1);
  assert.throws(() => hub.command(reconnect, { ...command, roomId: 'another-room' }), { status: 400 });
  assert.throws(() => hub.command(reconnect, { ...command, type: 'joinRoom' }), { status: 400 });
});

test('HTTP receipts are scoped to actor, browser and room; queue pressure is explicit', async t => {
  const seen = [];
  const hub = new HttpRoomTransport({ connect: () => {}, dispatch: async (peer, data) => seen.push([peer.actorId, data.roomId, data.__fromWsClient]) });
  t.after(() => hub.dispose());
  const a = hub.open('a', 'browser', 'one'), b = hub.open('b', 'browser', 'one');
  const command = { type: 'ping', __wsNonce: 'same', __fromWsClient: 'forged' };
  hub.command(a, command); hub.command(b, command); await tick();
  assert.deepEqual(seen, [['a', 'one', 'browser'], ['b', 'one', 'browser']]);
  a.pending = 64;
  assert.throws(() => hub.command(a, { ...command, __wsNonce: 'another' }), { status: 429 });
});
