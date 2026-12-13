const { EventEmitter } = require('events');
const { randomBytes } = require('crypto');

// Socket-shaped, acknowledged HTTP inboxes. Idle polls never read the database.
// The room's existing handlers, permissions and event journal remain authoritative.
class HttpRoomTransport {
  constructor({ connect, dispatch, now = Date.now, ttlMs = 90000, pollMs = 25000,
    maxPeers = 256, peerBytes = 4 * 1024 * 1024, maxBytes = 32 * 1024 * 1024 } = {}) {
    Object.assign(this, { connect, dispatch, now, ttlMs, pollMs, maxPeers, peerBytes, maxBytes });
    this.peers = new Map(); this.receipts = new Map(); this.bytes = 0; this.receiptBytes = 0;
    this.timer = setInterval(() => this.sweep(), 15000); this.timer.unref();
  }
  error(message, status) { return Object.assign(new Error(message), { status }); }
  sweep() {
    for (const peer of this.peers.values()) if (this.now() - peer.touched > this.ttlMs) peer.close();
    for (const [key, receipt] of this.receipts) if (receipt.done && this.now() - receipt.at > 120000) {
      this.receiptBytes -= receipt.bytes; this.receipts.delete(key);
    }
  }
  open(userId, clientId, roomId) {
    this.sweep();
    if (!clientId || clientId.length > 160 || !roomId) throw this.error('Invalid realtime client or room', 400);
    for (const old of this.peers.values()) if (old.actorId === userId && old.clientId === clientId && old.boundRoomId === roomId) old.close();
    if (this.peers.size >= this.maxPeers || [...this.peers.values()].filter(p => p.actorId === userId).length >= 8) {
      throw this.error('Too many realtime connections', 429);
    }
    const peer = new EventEmitter();
    Object.assign(peer, { id: randomBytes(24).toString('hex'), actorId: userId, clientId, boundRoomId: roomId,
      readyState: 1, frames: [], seq: 0, ack: 0, bytes: 0, touched: this.now(), pending: 0 });
    peer.send = raw => {
      if (peer.readyState !== 1) return;
      const bytes = Buffer.byteLength(raw);
      if (peer.frames.length >= 512 || peer.bytes + bytes > this.peerBytes || this.bytes + bytes > this.maxBytes) {
        peer.close(); return;
      }
      peer.frames.push({ id: ++peer.seq, raw, bytes }); peer.bytes += bytes; this.bytes += bytes;
      peer.wake?.();
    };
    peer.close = () => {
      if (peer.readyState === 3) return;
      peer.readyState = 3; this.peers.delete(peer.id); this.bytes -= peer.bytes;
      peer.frames = []; peer.bytes = 0; peer.wake?.(); peer.emit('close');
    };
    this.peers.set(peer.id, peer);
    this.connect(peer);
    return peer;
  }
  get(id, userId) {
    const peer = this.peers.get(id);
    if (!peer || peer.actorId !== userId || this.now() - peer.touched > this.ttlMs) {
      if (peer?.actorId === userId) peer.close();
      throw this.error('Realtime connection expired', 410);
    }
    peer.touched = this.now(); return peer;
  }
  async poll(peer, after, signal) {
    if (!Number.isSafeInteger(after) || after < peer.ack || after > peer.seq) throw this.error('Invalid realtime cursor', 409);
    peer.ack = after;
    while (peer.frames[0]?.id <= after) {
      const frame = peer.frames.shift(); peer.bytes -= frame.bytes; this.bytes -= frame.bytes;
    }
    if (!peer.frames.length && peer.readyState === 1 && !signal?.aborted) {
      // One outstanding poll per connection; cancel a superseded request cleanly.
      peer.wake?.();
      await new Promise(resolve => {
        const done = () => { clearTimeout(timer); signal?.removeEventListener('abort', done); if (peer.wake === done) peer.wake = null; resolve(); };
        const timer = setTimeout(done, this.pollMs);
        peer.wake = done; signal?.addEventListener('abort', done, { once: true });
      });
    }
    if (peer.readyState !== 1) throw this.error('Realtime connection expired', 410);
    let bytes = 0;
    const frames = [];
    for (const frame of peer.frames) {
      if (frames.length && (bytes + frame.bytes > 256 * 1024 || frames.length >= 64)) break;
      frames.push({ id: frame.id, event: JSON.parse(frame.raw) }); bytes += frame.bytes;
    }
    return { ok: true, frames };
  }
  command(peer, data) {
    const nonce = String(data?.__wsNonce || '');
    if (!data || typeof data !== 'object' || Array.isArray(data) || !nonce || nonce.length > 160
      || ['joinRoom', 'joinWsRoom', 'joinTavern'].includes(data.type)
      || (data.roomId && String(data.roomId) !== peer.boundRoomId)) throw this.error('Invalid realtime command', 400);
    const key = JSON.stringify([peer.actorId, peer.clientId, peer.boundRoomId, nonce]);
    const previous = this.receipts.get(key);
    if (previous) {
      // A lost POST response must not roll dice, advance a turn or transfer an item twice.
      if (previous.done) for (const raw of previous.replies) peer.send(raw);
      else previous.listeners.add(peer);
      return;
    }
    this.sweep();
    if (this.receipts.size >= 4096 || peer.pending >= 64) throw this.error('Realtime command queue is full', 429);
    const receipt = { at: this.now(), done: false, replies: [], bytes: 0, listeners: new Set([peer]) };
    this.receipts.set(key, receipt); peer.pending++;
    const command = { ...data, roomId: peer.boundRoomId, __fromWsClient: peer.clientId };
    const capture = raw => {
      const bytes = Buffer.byteLength(raw);
      if (receipt.bytes + bytes <= 1024 * 1024 && this.receiptBytes + bytes <= 8 * 1024 * 1024) {
        receipt.replies.push(raw); receipt.bytes += bytes; this.receiptBytes += bytes;
      }
    };
    Promise.resolve().then(() => this.dispatch(peer, command, capture)).catch(error => {
      const raw = JSON.stringify({ type: 'error', message: error.message, __replyToWsNonce: nonce });
      capture(raw); peer.send(raw);
    }).finally(() => {
      receipt.done = true; receipt.at = this.now(); peer.pending--;
      for (const listener of receipt.listeners) if (listener !== peer) for (const raw of receipt.replies) listener.send(raw);
      receipt.listeners.clear();
    });
  }
  dispose() { clearInterval(this.timer); for (const peer of this.peers.values()) peer.close(); this.receipts.clear(); this.receiptBytes = 0; }
}
module.exports = HttpRoomTransport;
