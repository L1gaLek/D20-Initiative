// Real HTMLAudioElement regression; an isolated local WAV replaces uploaded player music.
// Uses the same D20_PLAYWRIGHT_MODULE / D20_BROWSER_PATH overrides as test:browser.
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.D20_PLAYWRIGHT_MODULE || 'playwright');
const source = fs.readFileSync(path.join(__dirname, '../client/bg-music.js'));

function tone(frequency) {
  const rate = 8000, length = rate * 35, bytes = Buffer.alloc(44 + length * 2);
  bytes.write('RIFF'); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(rate, 24); bytes.writeUInt32LE(rate * 2, 28);
  bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34); bytes.write('data', 36);
  bytes.writeUInt32LE(length * 2, 40);
  for (let i = 0; i < length; i++) bytes.writeInt16LE(Math.round(600 * Math.sin(i * frequency * 2 * Math.PI / rate)), 44 + i * 2);
  return bytes;
}
const sounds = { '/one.wav': tone(220), '/two.wav': tone(330) };
const server = http.createServer((req, res) => {
  if (sounds[req.url]) { res.writeHead(200, { 'Content-Type': 'audio/wav' }); return res.end(sounds[req.url]); }
  if (req.url === '/music.js') { res.writeHead(200, { 'Content-Type': 'text/javascript' }); return res.end(source); }
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<!doctype html><html><body><button id="move">Передвинуть токен</button><button id="sheet">Лист персонажа</button><button id="dice">Бросить кубик</button><input id="notes" aria-label="Заметки"><button id="bg-music-toggle">Музыка</button><button id="bg-music-stop">Стоп</button><input type="range" id="bg-music-volume" min="0" max="100"><span id="bg-music-now"></span><script src="/music.js"></script></body></html>');
});

async function main() {
  let browser;
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const pages = [], errors = [];
  async function client(role, deny = false) {
    const page = await browser.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({ role, deny }) => {
      window.myRole = role; window.currentRoomId = 'music-fixture';
      window.__denyPlayback = deny; window.__sent = []; window.__mediaOps = [];
      window.sendMessage = message => window.__sent.push(structuredClone(message));
      const NativeAudio = window.Audio;
      window.Audio = function (...args) { const audio = new NativeAudio(...args); window.__roomAudio = audio; return audio; };
      window.Audio.prototype = NativeAudio.prototype;
      for (const method of ['play', 'pause', 'load']) {
        const native = HTMLMediaElement.prototype[method];
        HTMLMediaElement.prototype[method] = function (...args) {
          if (this === window.__roomAudio) {
            window.__mediaOps.push({ kind: method, time: this.currentTime });
            if (method === 'play' && window.__denyPlayback) return Promise.reject(new DOMException('Autoplay blocked by fixture', 'NotAllowedError'));
          }
          return native.apply(this, args);
        };
      }
      for (const [property, kind] of [['currentTime', 'seek'], ['volume', 'volume'], ['src', 'source']]) {
        const native = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, property);
        Object.defineProperty(HTMLMediaElement.prototype, property, { ...native,
          set(value) { if (this === window.__roomAudio) window.__mediaOps.push({ kind, value, ...(kind === 'seek' ? { previous: this.currentTime, stack: new Error().stack } : {}) }); return native.set.call(this, value); }
        });
      }
    }, { role, deny });
    await page.goto(base, { waitUntil: 'load' }); pages.push(page); return page;
  }
  async function apply(page, state) {
    await page.evaluate(async state => { window.__musicState = state; await MusicManager.applyState(state); }, state);
  }
  async function playing(page) {
    await page.waitForFunction(() => __roomAudio.readyState >= 3 && !__roomAudio.paused);
  }
  try {
    browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'],
      ...(process.env.D20_BROWSER_PATH ? { executablePath: process.env.D20_BROWSER_PATH } : {}) });
    const gm = await client('GM'), player = await client('Player');
    let state = { bgMusic: { tracks: [{ id: 'one', name: 'Лес', source: 'vps', url: base + '/one.wav' },
      { id: 'two', name: 'Башня', source: 'vps', url: base + '/two.wav' }],
      currentTrackId: 'one', isPlaying: true, startedAt: Date.now() - 5000, pausedAt: 0, volume: 40 } };
    for (const page of pages) { await apply(page, state); await playing(page); }
    await player.waitForTimeout(250);
    await player.evaluate(() => { window.__mediaOps = []; });
    const before = await player.evaluate(() => __roomAudio.currentTime);
    for (const selector of ['#move', '#sheet', '#dice', '#move']) {
      await player.locator(selector).click();
      await apply(player, state); // Ordinary movement / sheet snapshots contain unchanged music.
    }
    await player.locator('#notes').fill('Заметка'); await player.locator('#notes').press('ArrowLeft');
    await player.waitForTimeout(150);
    const operations = await player.evaluate(() => __mediaOps);
    const interruptions = operations.filter(op => ['seek', 'pause', 'load', 'source'].includes(op.kind));
    if (process.env.D20_MUSIC_EXPECT_BUG) {
      assert.ok(interruptions.some(op => op.kind === 'seek'));
      console.log(`REPRODUCED: ordinary pointer/keyboard actions caused ${interruptions.filter(op => op.kind === 'seek').length} native audio seeks`);
      return;
    }
    assert.deepEqual(interruptions, [], 'Unchanged playback must not seek, pause or reload on user actions');
    assert.ok(await player.evaluate(before => !__roomAudio.paused && __roomAudio.currentTime > before, before));
    assert.equal(operations.filter(op => op.kind === 'volume').length, 0, 'Gestures and unchanged snapshots must not pump volume');
    console.log('PASS: real room audio advances continuously through clicks, keyboard input and unrelated snapshots');

    await gm.locator('#bg-music-toggle').click();
    state.bgMusic = await gm.evaluate(() => structuredClone(__sent.at(-1).bgMusic));
    assert.equal(state.bgMusic.isPlaying, false); await apply(player, state);
    assert.ok(await player.evaluate(() => __roomAudio.paused));
    await player.locator('#dice').click();
    assert.ok(await player.evaluate(() => __roomAudio.paused), 'A gesture must not override the GM pause');
    await gm.locator('#bg-music-toggle').click();
    state.bgMusic = await gm.evaluate(() => structuredClone(__sent.at(-1).bgMusic));
    assert.equal(state.bgMusic.isPlaying, true); await apply(player, state); await playing(player);

    state.bgMusic.startedAt = Date.now() - 18000; state.bgMusic.pausedAt = 18;
    await apply(player, state);
    assert.ok(Math.abs(await player.evaluate(() => __roomAudio.currentTime) - 18) < 1);
    await player.evaluate(() => { __mediaOps = []; });
    state.bgMusic.volume = 25; await apply(player, state);
    assert.equal(await player.evaluate(() => __roomAudio.volume), .25);
    assert.deepEqual(await player.evaluate(() => __mediaOps.filter(op => op.kind === 'volume').map(op => op.value)), [.25]);
    state.bgMusic.currentTrackId = 'two'; state.bgMusic.startedAt = Date.now(); state.bgMusic.pausedAt = 0;
    await apply(player, state); await playing(player);
    assert.ok(await player.evaluate(() => __roomAudio.currentTime < 2));
    console.log('PASS: GM pause/resume, seek, volume and track replacement still reach the player');

    const late = await client('Player', true);
    await apply(late, state);
    assert.ok(await late.evaluate(() => __roomAudio.paused));
    await late.evaluate(() => { __denyPlayback = false; });
    await late.locator('#move').click(); await playing(late); await late.waitForTimeout(200);
    await late.evaluate(() => { __mediaOps = []; });
    await late.locator('#sheet').click(); await late.locator('#dice').click();
    assert.deepEqual(await late.evaluate(() => __mediaOps.filter(op => ['seek', 'pause', 'load'].includes(op.kind))), []);

    // A pending user-gesture recovery may not resurrect playback after a newer GM pause.
    state.bgMusic.isPlaying = false; state.bgMusic.pausedAt = 4;
    await player.evaluate(async stopped => {
      __roomAudio.pause();
      window.dispatchEvent(new Event('pointerdown'));
      await MusicManager.applyState(stopped);
    }, state);
    await player.waitForTimeout(150);
    assert.ok(await player.evaluate(() => __roomAudio.paused));
    console.log('PASS: blocked autoplay recovers on a gesture; subsequent actions stay uninterrupted; a newer pause wins an unlock race');
    assert.deepEqual(errors, []);
  } finally {
    if (browser) await browser.close();
    server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
