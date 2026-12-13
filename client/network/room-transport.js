// Preserve the socket interface used by the game. HTTPS is a sticky fallback
// for this room visit; switching maps or reconnecting manually tries WS again.
class RoomTransport {
  constructor(url, apiBase, { wsTimeoutMs = 6000 } = {}) {
    this.url = url; this.apiBase = apiBase; this.transport = 'ws'; this.readyState = 0;
    this.__joined = false; this.closed = false; this.outbox = []; this.controllers = new Set();
    this.after = 0; this.connectionId = ''; this.retryMs = 500;
    this.connectTimer = setTimeout(() => this.fallback(), wsTimeoutMs);
    try {
      const native = this.native = new WebSocket(url);
      native.onopen = () => { if (this.native === native && !this.closed) { this.readyState = 1; this.onopen?.(); } };
      native.onmessage = event => {
        if (this.native !== native || this.closed) return;
        try { if (JSON.parse(event.data).type === 'joinedWsRoom') clearTimeout(this.connectTimer); } catch {}
        this.onmessage?.(event);
      };
      native.onclose = () => { if (this.native === native && !this.closed) this.fallback(); };
      native.onerror = () => { if (this.native === native && !this.closed) this.fallback(); };
    } catch { queueMicrotask(() => this.fallback()); }
  }
  fallback() {
    if (this.closed || this.transport === 'http') return;
    clearTimeout(this.connectTimer);
    this.transport = 'http'; this.__joined = false;
    const native = this.native; this.native = null;
    try { native?.close(); } catch {}
    this.readyState = 1;
    // The existing authentication/join handler also starts the heartbeat.
    this.onopen?.();
    window.recordRealtimeDebugEvent?.('transport:fallback', { transport: 'http' });
  }
  send(raw) {
    if (this.closed || this.readyState !== 1) throw new Error('Realtime connection is closed');
    const data = JSON.parse(raw);
    if (['joinRoom', 'joinWsRoom', 'joinTavern'].includes(data.type)) this.join = data;
    if (this.transport === 'ws') {
      try { this.native.send(raw); return; }
      catch { this.fallback(); }
    }
    if (['joinRoom', 'joinWsRoom', 'joinTavern'].includes(data.type)) {
      if (!this.loop) this.loop = this.runHTTP();
      return;
    }
    // Heartbeats and legacy callers also send directly through the socket API.
    if (!data.__wsNonce) data.__wsNonce = crypto.randomUUID();
    if (this.outbox.length >= 128) throw new Error('Realtime command queue is full');
    this.outbox.push(data);
    this.flush();
  }
  async request(path, { method = 'GET', body, timeoutMs = 35000 } = {}) {
    const controller = new AbortController(); this.controllers.add(controller);
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(this.apiBase + '/realtime' + path, {
        method, signal: controller.signal, credentials: 'omit', mode: 'cors', cache: 'no-store',
        headers: { Authorization: 'Bearer ' + this.join.authToken, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {})
      });
      const result = await response.json();
      if (!response.ok) throw Object.assign(new Error(result.error || 'Realtime request failed'), {
        status: response.status, retryMs: Math.max(1000, Math.min(60000, Number(response.headers.get('Retry-After')) * 1000 || 1000))
      });
      return result;
    } finally { clearTimeout(timer); this.controllers.delete(controller); }
  }
  wait(ms) {
    return new Promise(resolve => {
      this.wakeWait?.();
      const done = () => { clearTimeout(timer); if (this.wakeWait === done) this.wakeWait = null; resolve(); };
      const timer = setTimeout(done, ms); this.wakeWait = done;
    });
  }
  async runHTTP() {
    while (!this.closed) {
      try {
        if (!this.connectionId) {
          const resume = typeof wsRoomCursors !== 'undefined' ? wsRoomCursors.get(String(this.__roomId)) : this.join.resume;
          const opened = await this.request('/open', { method: 'POST', timeoutMs: 20000, body: {
            roomId: this.join.roomId, clientId: this.join.clientId, name: this.join.name, resume
          } });
          if (this.closed) break;
          this.connectionId = opened.connectionId; this.after = 0;
        }
        this.flush();
        const id = this.connectionId;
        const result = await this.request('/' + id + '/events?after=' + this.after);
        if (this.closed || id !== this.connectionId) continue;
        for (const frame of result.frames || []) {
          if (frame.id <= this.after) continue;
          this.onmessage?.({ data: JSON.stringify(frame.event) });
          this.after = frame.id;
        }
        this.retryMs = 500;
        // Coalesce bursts without polling the database or hammering a busy room.
        if (result.frames?.length) await this.wait(80);
      } catch (error) {
        if (this.closed) break;
        window.recordRealtimeDebugEvent?.('transport:http-error', { status: error.status || 0, message: error.message });
        if ([409, 410].includes(error.status)) { this.connectionId = ''; this.__joined = false; }
        if ([401, 403].includes(error.status)) { this.fail(error); break; }
        await this.wait(error.status === 429 ? error.retryMs : this.retryMs);
        this.retryMs = Math.min(5000, this.retryMs * 2);
      }
    }
  }
  flush() {
    if (this.sending || !this.connectionId || !this.outbox.length || this.closed) return;
    this.sending = true;
    const id = this.connectionId, messages = this.outbox.slice(0, 10);
    this.request('/' + id + '/commands', { method: 'POST', body: { messages }, timeoutMs: 15000 }).then(() => {
      this.outbox.splice(0, messages.length);
    }).catch(error => {
      if ([409, 410].includes(error.status) && this.connectionId === id) { this.connectionId = ''; this.__joined = false; }
      else if ([401, 403].includes(error.status)) this.fail(error);
      else if ([400, 413].includes(error.status)) {
        this.outbox.splice(0, messages.length);
        this.onmessage?.({ data: JSON.stringify({ type: 'error', message: error.message }) });
      }
      this.sendRetryMs = error.status === 429 ? error.retryMs : 1000;
    }).finally(() => {
      this.sending = false;
      if (!this.closed && this.outbox.length) {
        this.sendTimer = setTimeout(() => this.flush(), this.sendRetryMs || 0); this.sendRetryMs = 0;
      }
    });
  }
  fail(error) {
    this.__terminalError = true;
    this.onmessage?.({ data: JSON.stringify({ type: 'error', message: error.message }) });
    this.close();
  }
  close() {
    if (this.closed) return;
    this.closed = true; this.readyState = 3; this.__joined = false;
    clearTimeout(this.connectTimer); clearTimeout(this.sendTimer); this.wakeWait?.();
    for (const controller of this.controllers) controller.abort();
    const native = this.native; this.native = null;
    try { native?.close(); } catch {}
    if (this.connectionId) {
      // Best effort; idle server connections also expire automatically.
      fetch(this.apiBase + '/realtime/' + this.connectionId, { method: 'DELETE', keepalive: true,
        headers: { Authorization: 'Bearer ' + this.join.authToken }, credentials: 'omit', mode: 'cors' }).catch(() => {});
    }
    queueMicrotask(() => this.onclose?.());
  }
}
