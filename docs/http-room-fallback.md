# Room HTTPS fallback

The client uses WebSocket first. A failed connection, lost live socket, missing
join acknowledgement after six seconds, or failed WS heartbeat switches that
room visit to authenticated HTTPS long polling. A later room connection tries
WebSocket again. `wsClient.transport` is `ws` or `http` for diagnostics.

Both transports use `initializeRoomConnection`, `WsScheduler`, and the same game
handlers and permissions. HTTPS does not create another game authority.

- `POST /api/realtime/open` authenticates and joins a room (or tavern), returning
  a private connection ID. Auth tokens are sent in the Authorization header.
- `GET /api/realtime/:id/events?after=N` waits up to 25 seconds for a bounded
  batch, including transient previews and private acknowledgements. The next
  request acknowledges received frame IDs. Lost responses are replayed.
- `POST /api/realtime/:id/commands` accepts up to ten commands with their original
  nonces. Accepted command receipts are retained for two minutes, across HTTP
  connection replacement, to prevent duplicate execution after a lost response.
- `DELETE /api/realtime/:id` closes the transport. Idle transports expire after
  90 seconds; queue overflow forces reconnection rather than dropping events.

Idle polling performs no database reads. Reconnection uses the existing room
event journal; an expired journal or server restart triggers the existing full
snapshot recovery. Active event batches are coalesced with an 80 ms client pause.
Only authenticated transport requests have a dedicated 1200/minute/user budget;
opening a connection and other APIs retain their existing IP limits. Retry-After
is respected. In-memory inboxes and command receipt payloads have explicit bounds.

This helps when HTTPS works but WebSocket does not. It cannot reach a server
whose entire HTTPS address is inaccessible from the player's network.

Validation: `node --test tests/http-room-transport.test.cjs` and
`D20_HTTP_ONLY=1 node tests/multiplayer-browser.cjs` (Playwright required). The
browser fixture uses isolated data and tests mixed WS/HTTP clients, rejected and
stalled WS joins, dice, movement, sheet edits, initiative/turns, lost responses,
private connection access, and journal/snapshot recovery.
