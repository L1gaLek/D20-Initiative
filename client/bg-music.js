// client/bg-music.js
// Фоновая музыка (VPS uploads + синхронизация состояния комнаты)
// - 1 трек одновременно
// - список/описания треков хранится в room_state.bgMusic
// - загрузка на VPS upload endpoint (multipart/form-data)
// - максимум 10 треков; размер файла <= 50MB
// - фильтра расширений НЕТ (можно любые), но проигрывание зависит от браузера.
//
// Для обратной совместимости старых треков (с path) оставлен fallback через Supabase signed/public URL.

(function () {
  const MAX_TRACKS = 10;
  const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
  const BUCKET = "room-audio"; // legacy fallback для старых path-треков
  const SIGNED_URL_TTL_SEC = 60 * 60 * 6; // 6h (legacy fallback)
  const DEFAULT_UPLOAD_ENDPOINT = String(window.D20_CONFIG?.bgmUploadEndpoint || window.BGM_UPLOAD_ENDPOINT || "").trim();
  const DIAG_KEY = "int_bg_music_diag";

  function isDiagEnabled() {
    try {
      const fromQuery = new URLSearchParams(String(window.location?.search || '')).get('bgm_diag');
      if (fromQuery === '1' || fromQuery === 'true') return true;
    } catch {}
    try {
      const raw = (typeof getAppStorageItem === "function" ? getAppStorageItem(DIAG_KEY) : localStorage.getItem(DIAG_KEY));
      return String(raw || '').trim() === '1';
    } catch {}
    return false;
  }

  function bgmDiag(...args) {
    if (!isDiagEnabled()) return;
    try { console.log('[BGM-DIAG]', ...args); } catch {}
  }

  // ---------- Helpers ----------
  function getSb() {
    try {
      if (typeof window.getSbClient === "function") return window.getSbClient();
    } catch {}
    return window.sbClient || window.supabase || null;
  }

  function getMusicUploadEndpoint() {
    try {
      const raw = String(window.BGM_UPLOAD_ENDPOINT || '').trim();
      if (raw) return raw;
    } catch {}
    try {
      // GitHub Pages не может обрабатывать backend POST/DELETE на том же origin.
      // Для него используем VPS API как безопасный fallback по умолчанию.
      if (/\.github\.io$/i.test(String(window.location?.hostname || ''))) {
        return DEFAULT_UPLOAD_ENDPOINT;
      }
    } catch {}
    return DEFAULT_UPLOAD_ENDPOINT;
  }

  function normalizeRoomId(raw) {
    const value = String(raw || '').trim();
    if (!value) return '';
    if (value === 'room' || value === 'taverna' || value === 'index.html') return '';
    return value;
  }

  function rememberKnownRoomId(raw) {
    const roomId = normalizeRoomId(raw);
    if (!roomId) return '';
    try { window.__bgMusicLastRoomId = roomId; } catch {}
    try { localStorage.setItem('dnd_last_room_id', roomId); } catch {}
    return roomId;
  }

  function getRoomId() {
  try {
    if (typeof currentRoomId !== "undefined" && String(currentRoomId || "").trim()) {
      return String(currentRoomId).trim();
    }
  } catch {}

  try {
    if (String(window.currentRoomId || "").trim()) {
      return String(window.currentRoomId).trim();
    }
  } catch {}

  try {
    const join = window.getLastJoinAttempt?.();
    if (String(join?.roomId || "").trim()) {
      return String(join.roomId).trim();
    }
  } catch {}

  try {
    const shadowRoomId = String(window.__shadowRoomState?.roomId || "").trim();
    if (shadowRoomId) return shadowRoomId;
  } catch {}

  try {
    const fromPath = String(window.location?.pathname || "")
      .split("/")
      .filter(Boolean)
      .pop() || "";
    if (fromPath && fromPath !== "taverna" && fromPath !== "index.html") {
      return fromPath.trim();
    }
  } catch {}

  return "";
}

  function getCurrentUserId() {
    try {
      const fromStorage = (typeof getAppStorageItem === "function") ? getAppStorageItem("int_user_id") : localStorage.getItem("int_user_id");
      if (String(fromStorage || "").trim()) return String(fromStorage).trim();
    } catch {}
    try { if (typeof myId !== "undefined" && String(myId || "").trim()) return String(myId).trim(); } catch {}
    try { if (String(window.myId || "").trim()) return String(window.myId).trim(); } catch {}
    return "";
  }

  function isSupabaseLegacyTrack(track) {
    const source = String(track?.source || '').trim().toLowerCase();
    const path = String(track?.path || '').trim();
    if (source === 'supabase-legacy') return true;
    if (source === 's3-timeweb' || source === 'vps') return false;
    return !!path && path.startsWith('music/');
  }

  function isTimewebS3Track(track) {
    const source = String(track?.source || '').trim().toLowerCase();
    const url = String(track?.url || '').trim();
    if (source === 's3-timeweb') return true;
    return /^https:\/\/s3\.twcstorage\.ru\//i.test(url);
  }

  function isVpsTrack(track) {
    const source = String(track?.source || '').trim().toLowerCase();
    if (source === 'vps' || source === 's3-timeweb') return true;
    if (isSupabaseLegacyTrack(track)) return false;
    return !!String(track?.url || '').trim() && !String(track?.path || '').trim().startsWith('music/');
  }

  function pickFirstNonEmpty(obj, keys) {
    for (const key of keys) {
      const value = String(obj?.[key] || '').trim();
      if (value) return value;
    }
    return '';
  }

  function isGM() {
    try { if (typeof myRole !== "undefined") return String(myRole) === "GM"; } catch {}
    try { return String(window.myRole || "") === "GM"; } catch {}
    return false;
  }

  function clamp01(x) {
    const n = Number(x);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(1, n));
  }

  function safeArr(x) { return Array.isArray(x) ? x : []; }
  function safeNum(x, fb = 0) {
    const n = Number(x);
    return Number.isFinite(n) ? n : fb;
  }


  function buildTrackDeleteUrl(track) {
    const endpoint = getMusicUploadEndpoint();
    const url = new URL(endpoint, window.location.origin);
    const path = String(track?.storageKey || track?.deleteKey || track?.path || '').trim();
    const roomId = getRoomId();
    if (!roomId) {
  alert("Не удалось определить ID комнаты. Перезайди в комнату и попробуй снова.");
  return;
}
    const fileName = String(track?.fileName || track?.serverFileName || track?.name || '').trim();
    const trackId = String(track?.id || '').trim();
    if (path) url.searchParams.set('path', path);
    if (roomId) url.searchParams.set('roomId', roomId);
    const userId = getCurrentUserId();
    if (userId) url.searchParams.set('userId', userId);
    if (fileName) url.searchParams.set('fileName', fileName);
    if (trackId) url.searchParams.set('trackId', trackId);
    return url.toString();
  }

  function ensureBgMusic(state) {
    if (!state || typeof state !== "object") return null;
    if (!state.bgMusic || typeof state.bgMusic !== "object") {
      state.bgMusic = {
        tracks: [],
        currentTrackId: null,
        isPlaying: false,
        startedAt: 0,
        pausedAt: 0,
        volume: 40
      };
    }
    if (!Array.isArray(state.bgMusic.tracks)) state.bgMusic.tracks = [];

    try {
      (state.bgMusic.tracks || []).forEach((t) => {
        if (!t || typeof t !== 'object') return;
        if (typeof t.desc === 'undefined' && typeof t.description !== 'undefined') t.desc = t.description;
        if (typeof t.description === 'undefined' && typeof t.desc !== 'undefined') t.description = t.desc;
        if (!t.source) {
          if (isTimewebS3Track(t)) t.source = 's3-timeweb';
          else t.source = isVpsTrack(t) ? 'vps' : 'supabase-legacy';
        }
        if (!t.fileName) t.fileName = String(t.serverFileName || t.name || '');
        if (!t.serverFileName) t.serverFileName = String(t.fileName || t.name || '');
        if (!t.storageKey) t.storageKey = String(t.deleteKey || t.path || '');
        if (!t.deleteKey) t.deleteKey = String(t.storageKey || t.path || '');
      });
    } catch {}

    if (typeof state.bgMusic.isPlaying !== "boolean") state.bgMusic.isPlaying = false;
    if (!Number.isFinite(Number(state.bgMusic.startedAt))) state.bgMusic.startedAt = 0;
    if (!Number.isFinite(Number(state.bgMusic.pausedAt))) state.bgMusic.pausedAt = 0;
    const v = Number(state.bgMusic.volume);
    state.bgMusic.volume = Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 40;
    return state.bgMusic;
  }

  function uuid() {
    try { return crypto.randomUUID(); } catch {}
    return "t_" + Math.random().toString(16).slice(2) + "_" + Date.now();
  }

  // ---------- Audio ----------
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'auto';
  const SILENT_UNLOCK_SRC = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  // Не выставляем crossOrigin глобально: для Timeweb S3 без CORS это ломает воспроизведение.
  try { audio.removeAttribute('crossorigin'); } catch {}
  try { audio.crossOrigin = null; } catch {}
  try { audio.playsInline = true; } catch {}
  try { audio.setAttribute('playsinline', ''); } catch {}
  try { audio.setAttribute('webkit-playsinline', ''); } catch {}

  // WebAudio pipeline helps some browsers/devices actually output the sound
  // after the first user gesture, even when the tab already shows that media is playing.
  let audioCtx = null;
  let mediaSourceNode = null;
  let gainNode = null;

  function ensureAudioPipeline() {
    // Deliberately disabled by default: some browsers/devices report media as
    // 'playing' but keep it silent when the element is routed through WebAudio
    // from a cross-origin or signed Storage URL. Plain HTMLAudioElement output
    // is more reliable for remote players.
    return null;
  }

  async function resumeAudioPipeline() {
    const ctx = ensureAudioPipeline();
    if (!ctx) return true;
    try {
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        await ctx.resume();
      }
      return ctx.state === 'running';
    } catch {
      return false;
    }
  }

  // local volume (per user)
  const LS_VOL = "int_bg_music_volume";
  const LS_VOL_TOUCHED = "int_bg_music_volume_touched";
  function loadLocalVol() {
    const raw = (typeof getAppStorageItem === "function" ? getAppStorageItem(LS_VOL) : localStorage.getItem(LS_VOL));
    const touchedRaw = (typeof getAppStorageItem === "function" ? getAppStorageItem(LS_VOL_TOUCHED) : localStorage.getItem(LS_VOL_TOUCHED));
    const touched = String(touchedRaw || '').trim() === '1';
    if (!touched) return 1;
    if (raw == null || String(raw).trim() === '') return 1;
    const n = Number(raw);
    return Number.isFinite(n) ? clamp01(n) : 1;
  }
  function saveLocalVol(v) {
    try {
      const setter = (typeof setAppStorageItem === "function")
        ? setAppStorageItem
        : ((k, val) => localStorage.setItem(k, val));
      setter(LS_VOL, String(clamp01(v)));
      setter(LS_VOL_TOUCHED, '1');
    } catch {}
  }
  audio.volume = loadLocalVol();

  let unlocked = false;
  let modal = null;
  let currentState = null;
  let _isSeeking = false;
  let _lastSeekSyncAt = 0;
  let _applyToken = 0;
  let _globalUnlockBound = false;
  const resolvedUrlCache = new Map(); // key -> { url, expiresAt }
  const trackBlobUrlCache = new Map(); // key -> { objectUrl, sourceUrl }
  let currentObjectUrl = '';
  let currentTrackKey = '';
  let currentResolvedUrl = '';
  let lastPlaybackSync = { trackKey: '', isPlaying: false, startedAt: 0, pausedAt: 0 };
  let modalInteractionUntil = 0;

  function getMutableState() {
    if (!currentState || typeof currentState !== 'object') currentState = {};
    return currentState;
  }

  function markModalInteraction(ms = 1200) {
    modalInteractionUntil = Math.max(modalInteractionUntil, Date.now() + ms);
  }

  function normalizeAudioOutput() {
    try { if (audio.muted) audio.muted = false; } catch {}
    try { if (audio.defaultMuted) audio.defaultMuted = false; } catch {}

    const localVol = clamp01(loadLocalVol());
    const roomVol = clamp01(safeNum(currentState?.bgMusic?.volume, 40) / 100);
    const finalVol = Math.max(0, Math.min(1, localVol * roomVol));

    try {
      const ctx = ensureAudioPipeline();
      if (ctx && gainNode) {
        if (audio.volume !== 1) audio.volume = 1;
        gainNode.gain.value = finalVol;
      } else if (audio.volume !== finalVol) audio.volume = finalVol;
    } catch {
      try { if (audio.volume !== finalVol) audio.volume = finalVol; } catch {}
    }

    try {
      const ap = Number(audio.playbackRate);
      if (!Number.isFinite(ap) || ap <= 0) audio.playbackRate = 1;
    } catch {}
  }

  function bindGlobalUnlockHandlers() {
    if (_globalUnlockBound) return;
    _globalUnlockBound = true;

    const onGesture = async () => {
      await tryUnlock({ resumeAfter: true });
    };

    const opts = { capture: true, passive: true };
    window.addEventListener('pointerdown', onGesture, opts);
    window.addEventListener('click', onGesture, opts);
    window.addEventListener('touchstart', onGesture, opts);
    window.addEventListener('keydown', onGesture, { capture: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        normalizeAudioOutput();
        const bg = ensureBgMusic(currentState || {});
        if (bg?.isPlaying) {
          Promise.resolve(applyState(currentState || {})).catch(() => {});
        }
      }
    });
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function getCurTrackFromState(state) {
    const bg = ensureBgMusic(state || {});
    const tracks = safeArr(bg?.tracks);
    return tracks.find(t => String(t?.id || "") === String(bg?.currentTrackId || "")) || null;
  }

  function getTrackById(trackId, state = currentState) {
    const id = String(trackId || '').trim();
    if (!id) return null;
    const bg = ensureBgMusic(state || {});
    return safeArr(bg?.tracks).find(t => String(t?.id || '').trim() === id) || null;
  }

  async function performUnlockProbe() {
    const probeToken = _applyToken;
    const prevSrcAttr = String(audio.getAttribute?.('src') || '');
    const prevSrc = String(audio.src || '');
    const prevCurrentTime = safeNum(audio.currentTime, 0);
    const hadSrc = !!String(audio.currentSrc || audio.src || prevSrcAttr || '').trim();
    try {
      if (!hadSrc) {
        audio.src = SILENT_UNLOCK_SRC;
        try { audio.load(); } catch {}
      }
      await audio.play();
      if (probeToken !== _applyToken) return false;
      audio.pause();
      return true;
    } finally {
      if (probeToken !== _applyToken) {
        // A newer room state owns the element; do not restore a stale probe source.
      } else if (!hadSrc) {
        try {
          audio.pause();
          audio.removeAttribute('src');
          audio.src = '';
          audio.load();
        } catch {}
      } else {
        try { audio.currentTime = prevCurrentTime; } catch {}
        try {
          if (prevSrcAttr && audio.getAttribute?.('src') !== prevSrcAttr) audio.setAttribute('src', prevSrcAttr);
          else if (!prevSrcAttr && prevSrc && audio.src !== prevSrc) audio.src = prevSrc;
        } catch {}
      }
    }
  }

  async function tryUnlock({ resumeAfter = false } = {}) {
    const state = getMutableState();
    const bg = ensureBgMusic(state);
    const cur = getCurTrackFromState(state);
    const unlockToken = _applyToken;
    const trackKey = String(cur?.id || cur?.path || cur?.url || '');
    bgmDiag('tryUnlock:start', { resumeAfter, unlocked, isPlaying: !!bg?.isPlaying, hasTrack: !!cur });

    // Global pointer/key handlers run on every game action. A running track is
    // already unlocked: seeking it again here interrupts the audible stream.
    // Playback changes and drift correction belong to applyState, not gestures.
    if (bg?.isPlaying && cur && currentTrackKey === trackKey && audio.src
      && !audio.paused && !audio.ended && !audio.error) {
      unlocked = true;
      hideUnlockBtn();
      return true;
    }

    if (unlocked) {
      await resumeAudioPipeline().catch(() => {});
      if (unlockToken !== _applyToken) return false;
      if (resumeAfter && bg?.isPlaying && cur) {
        // ВАЖНО: если это вызвано из пользовательского жеста и музыка уже должна играть,
        // запускаем реальное воспроизведение прямо здесь, пока у браузера ещё есть user activation.
        try {
          const resolvedUrl = await materializePlayableUrl(cur);
          if (unlockToken !== _applyToken) return false;
          const nextTrackKey = String(cur?.id || cur?.path || cur?.url || '');
          if (resolvedUrl && (!audio.src || currentTrackKey !== nextTrackKey)) {
            currentObjectUrl = String(resolvedUrl || '');
            currentResolvedUrl = String(resolvedUrl || '');
            currentTrackKey = nextTrackKey;
            audio.src = resolvedUrl;
            try { audio.load(); } catch {}
          }
          const offset = Math.max(0, (Date.now() - safeNum(bg.startedAt, Date.now())) / 1000);
          try {
            if (Number.isFinite(audio.duration) && audio.duration > 0) {
              audio.currentTime = (offset % audio.duration);
            } else if (offset > 0) {
              audio.currentTime = offset;
            }
          } catch {}
          normalizeAudioOutput();
          await audio.play();
          if (unlockToken !== _applyToken) return false;
          bgmDiag('tryUnlock:alreadyUnlocked->play ok');
          hideUnlockBtn();
          return true;
        } catch {}
      }
      return true;
    }
    try {
      await resumeAudioPipeline().catch(() => {});
      if (unlockToken !== _applyToken) return false;
      normalizeAudioOutput();

      if (resumeAfter && bg?.isPlaying && cur) {
        const resolvedUrl = await materializePlayableUrl(cur);
        if (unlockToken !== _applyToken) return false;
        const nextTrackKey = String(cur?.id || cur?.path || cur?.url || '');
        if (resolvedUrl && (!audio.src || currentTrackKey !== nextTrackKey)) {
          currentObjectUrl = String(resolvedUrl || '');
          currentResolvedUrl = String(resolvedUrl || '');
          currentTrackKey = nextTrackKey;
          audio.src = resolvedUrl;
          try { audio.load(); } catch {}
        }
        const offset = Math.max(0, (Date.now() - safeNum(bg.startedAt, Date.now())) / 1000);
        try {
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = (offset % audio.duration);
          } else if (offset > 0) {
            audio.currentTime = offset;
          }
        } catch {}
        await audio.play();
        if (unlockToken !== _applyToken) return false;
        unlocked = true;
        bgmDiag('tryUnlock:success via direct play');
        hideUnlockBtn();
        return true;
      }

      const didUnlock = await performUnlockProbe();
      if (!didUnlock || unlockToken !== _applyToken) return false;
      unlocked = true;
      bgmDiag('tryUnlock:success via probe');
      hideUnlockBtn();
      if (resumeAfter && bg?.isPlaying && cur) applyState(state);
      return true;
    } catch {
      if (unlockToken !== _applyToken) return false;
      bgmDiag('tryUnlock:failed');
      showUnlockBtn();
      return false;
    }
  }

  function configureAudioCorsMode(track, resolvedUrl = '') {
    const url = String(resolvedUrl || track?.url || '').trim();
    const forceNoCors = isTimewebS3Track(track) || /^https:\/\/s3\.twcstorage\.ru\//i.test(url);
    try {
      if (forceNoCors) {
        audio.removeAttribute('crossorigin');
        audio.crossOrigin = null;
      } else {
        audio.crossOrigin = 'anonymous';
      }
    } catch {}
  }

  async function resolveTrackUrl(track) {
    const t = track || {};
    const directUrl = String(t.url || '').trim();
    const path = String(t.path || '').trim();
    const now = Date.now();
    const cacheKey = String(t.id || path || directUrl || '');
    const cached = cacheKey ? resolvedUrlCache.get(cacheKey) : null;
    if (cached && cached.url && cached.expiresAt > now + 5000) {
      return cached.url;
    }

    // Timeweb S3 / VPS direct URLs не должны проходить через Supabase signed URL.
    if (!isSupabaseLegacyTrack(t) && directUrl) {
      bgmDiag('resolveTrackUrl:directUrl-non-supabase', { cacheKey, source: String(t?.source || '') });
      if (cacheKey) resolvedUrlCache.set(cacheKey, {
        url: directUrl,
        expiresAt: now + (60 * 60 * 1000)
      });
      return directUrl;
    }

    const sb = getSb();
    if (path && sb?.storage?.from) {
      try {
        const signed = await sb.storage.from(BUCKET).createSignedUrl(path, SIGNED_URL_TTL_SEC);
        const signedUrl = String(signed?.data?.signedUrl || '').trim();
        if (signedUrl) {
          bgmDiag('resolveTrackUrl:signedUrl', { cacheKey, hasPath: !!path });
          if (cacheKey) resolvedUrlCache.set(cacheKey, {
            url: signedUrl,
            expiresAt: now + (SIGNED_URL_TTL_SEC * 1000)
          });
          return signedUrl;
        }
      } catch {}
    }

    // На клиентах без прав подписи path может не сработать.
    // В этом случае предпочитаем уже подписанный URL от GM (track.url),
    // и только потом пробуем public URL как самый слабый fallback.
    if (directUrl) {
      bgmDiag('resolveTrackUrl:directUrl', { cacheKey, hasPath: !!path });
      if (cacheKey) resolvedUrlCache.set(cacheKey, {
        url: directUrl,
        expiresAt: now + (60 * 60 * 1000)
      });
      return directUrl;
    }

    if (path && sb?.storage?.from) {
      try {
        const pub = sb.storage.from(BUCKET).getPublicUrl(path);
        const publicUrl = String(pub?.data?.publicUrl || '').trim();
        if (publicUrl) {
          bgmDiag('resolveTrackUrl:publicUrl fallback', { cacheKey, hasPath: !!path });
          if (cacheKey) resolvedUrlCache.set(cacheKey, {
            url: publicUrl,
            expiresAt: now + (12 * 60 * 60 * 1000)
          });
          return publicUrl;
        }
      } catch {}
    }

    return '';
  }


  async function materializePlayableUrl(track) {
    const t = track || {};
    const key = String(t.id || t.path || t.url || '').trim();
    const resolvedUrl = String(await resolveTrackUrl(t) || '').trim();
    if (!resolvedUrl) return '';

    const cached = key ? trackBlobUrlCache.get(key) : null;
    if (cached?.objectUrl && cached?.sourceUrl === resolvedUrl) {
      bgmDiag('materializePlayableUrl:cache-hit', { key });
      return cached.objectUrl;
    }

    // Timeweb S3 без CORS нельзя тянуть через fetch/blob из GitHub Pages.
    // Для таких треков сразу возвращаем прямой URL и не провоцируем CORS-ошибки.
    if (isTimewebS3Track(t)) {
      bgmDiag('materializePlayableUrl:direct-timeweb-s3', { key });
      return resolvedUrl;
    }

    // На ряде браузеров потоковый playback по signed URL может "играть" без звука.
    // Стараемся материализовать файл в blob/object URL (кэшируем по track key).
    try {
      const resp = await fetch(resolvedUrl, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        cache: 'force-cache'
      });
      if (!resp.ok) throw new Error(`audio fetch failed: ${resp.status}`);
      const blob = await resp.blob();
      if (!blob || !(blob.size > 0)) throw new Error('empty audio blob');
      const objectUrl = URL.createObjectURL(blob);
      bgmDiag('materializePlayableUrl:blob-ok', { key, size: Number(blob.size) || 0 });
      if (cached?.objectUrl && cached.objectUrl !== objectUrl) {
        try { URL.revokeObjectURL(cached.objectUrl); } catch {}
      }
      if (key) trackBlobUrlCache.set(key, { objectUrl, sourceUrl: resolvedUrl });
      return objectUrl;
    } catch {
      bgmDiag('materializePlayableUrl:fallback-direct', { key });
      // Fallback: прямой URL, если fetch/blob недоступен (CORS/политики окружения).
      return resolvedUrl;
    }
  }

  function cleanupBlobUrls(keepKey = '') {
    for (const [k, v] of trackBlobUrlCache.entries()) {
      if (keepKey && String(k) === String(keepKey)) continue;
      try { if (v?.objectUrl) URL.revokeObjectURL(v.objectUrl); } catch {}
      trackBlobUrlCache.delete(k);
    }
  }

  // ---------- UI ----------
  const openBtn = document.getElementById("bg-music-open");
  const toggleBtn = document.getElementById("bg-music-toggle");
  const stopBtn = document.getElementById("bg-music-stop");
  const volumeSlider = document.getElementById("bg-music-volume");
  const nowLabel = document.getElementById("bg-music-now");
  const musicBox = document.getElementById("bg-music-box");

  let seekWrap = null;
  let seekSlider = null;
  let seekTime = null;

  function ensureMainUiLayout() {
    if (!musicBox) return;
    if (musicBox._bgmLayoutDone) return;
    musicBox._bgmLayoutDone = true;

    try {
      const h3 = musicBox.querySelector('h3');

      if (volumeSlider) volumeSlider.style.width = '150px';
      const volLabel = volumeSlider ? volumeSlider.closest('label') : null;

      const topRow = document.createElement('div');
      topRow.style.display = 'flex';
      topRow.style.alignItems = 'center';
      topRow.style.justifyContent = 'flex-start';
      topRow.style.gap = '10px';
      topRow.style.flexWrap = 'nowrap';
      topRow.style.marginTop = '6px';

      if (volLabel) {
        try {
          const span = volLabel.querySelector('span');
          if (span) {
            span.textContent = 'Громк.';
            span.style.minWidth = 'auto';
            span.style.fontSize = '12px';
          }
          volLabel.style.marginTop = '0';
          volLabel.style.gap = '6px';
        } catch {}
        topRow.appendChild(volLabel);
      }

      if (h3 && h3.parentNode) {
        if (h3.nextSibling) h3.parentNode.insertBefore(topRow, h3.nextSibling);
        else h3.parentNode.appendChild(topRow);
      } else {
        musicBox.insertBefore(topRow, musicBox.firstChild);
      }

      const controlsRow = toggleBtn ? toggleBtn.parentElement : null;
      if (controlsRow) {
        controlsRow.style.display = 'flex';
        controlsRow.style.gap = '8px';
        controlsRow.style.flexWrap = 'nowrap';
        controlsRow.style.alignItems = 'center';
        controlsRow.style.marginTop = '8px';

        if (openBtn) {
          try { openBtn.remove(); } catch {}
          controlsRow.insertBefore(openBtn, controlsRow.firstChild);
          openBtn.style.width = 'auto';
          openBtn.style.padding = '4px 10px';
          openBtn.style.lineHeight = '1.1';
        }

        const btns = controlsRow.querySelectorAll('button');
        btns.forEach(b => {
          try {
            b.style.padding = '4px 10px';
            b.style.lineHeight = '1';
            b.style.height = '28px';
            b.style.display = 'inline-flex';
            b.style.alignItems = 'center';
            b.style.justifyContent = 'center';
            b.style.margin = '0';
          } catch {}
        });

        if (stopBtn) {
          try {
            stopBtn.style.fontSize = '16px';
            stopBtn.style.transform = 'translateY(-2px)';
          } catch {}
        }
      }
    } catch {}

    try {
      if (!nowLabel) return;
      seekWrap = document.createElement('div');
      seekWrap.style.marginTop = '6px';
      seekWrap.style.display = 'flex';
      seekWrap.style.flexDirection = 'column';
      seekWrap.style.gap = '4px';

      const top = document.createElement('div');
      top.style.display = 'flex';
      top.style.alignItems = 'center';
      top.style.justifyContent = 'space-between';
      top.style.gap = '8px';

      seekTime = document.createElement('div');
      seekTime.style.fontSize = '12px';
      seekTime.style.opacity = '0.85';
      seekTime.textContent = '0:00 / 0:00';

      seekSlider = document.createElement('input');
      seekSlider.type = 'range';
      seekSlider.min = '0';
      seekSlider.max = '0';
      seekSlider.value = '0';
      seekSlider.step = '0.01';
      seekSlider.style.width = '100%';
      seekSlider.disabled = true;

      top.appendChild(seekTime);
      seekWrap.appendChild(top);
      seekWrap.appendChild(seekSlider);

      if (nowLabel.parentNode) {
        if (nowLabel.nextSibling) nowLabel.parentNode.insertBefore(seekWrap, nowLabel.nextSibling);
        else nowLabel.parentNode.appendChild(seekWrap);
      }

      seekSlider.addEventListener('input', () => {
        _isSeeking = true;
        const dur = Number(audio.duration) || 0;
        const cur = Number(seekSlider.value) || 0;
        if (seekTime) seekTime.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
      });

      seekSlider.addEventListener('change', () => {
        const dur = Number(audio.duration) || 0;
        const cur = Math.max(0, Math.min(dur || 0, Number(seekSlider.value) || 0));
        try { audio.currentTime = cur; } catch {}

        if (isGM()) {
          const now = Date.now();
          if (now - _lastSeekSyncAt > 250) {
            _lastSeekSyncAt = now;
            try {
              const bg = ensureBgMusic(getMutableState());
              bg.pausedAt = cur;
              if (bg.isPlaying) bg.startedAt = Date.now() - Math.round(cur * 1000);
              syncState();
            } catch {}
          }
        }
        _isSeeking = false;
      });
    } catch {}
  }

  let unlockBtn = null;
  let unlockOverlay = null;

  async function onUnlockClick() {
    await tryUnlock({ resumeAfter: true });
  }

  function showUnlockBtn() {
    bgmDiag('showUnlockPrompt');
    if (musicBox && !unlockBtn) {
      unlockBtn = document.createElement("button");
      unlockBtn.type = "button";
      unlockBtn.textContent = "Включить звук";
      unlockBtn.style.marginTop = "8px";
      unlockBtn.addEventListener("click", onUnlockClick);
      musicBox.appendChild(unlockBtn);
    }

    if (!unlockOverlay) {
      unlockOverlay = document.createElement('div');
      unlockOverlay.style.position = 'fixed';
      unlockOverlay.style.right = '12px';
      unlockOverlay.style.bottom = '12px';
      unlockOverlay.style.zIndex = '9999';
      unlockOverlay.style.display = 'flex';
      unlockOverlay.style.alignItems = 'center';
      unlockOverlay.style.gap = '8px';
      unlockOverlay.style.padding = '10px 12px';
      unlockOverlay.style.borderRadius = '10px';
      unlockOverlay.style.background = 'rgba(20,20,20,.92)';
      unlockOverlay.style.border = '1px solid rgba(255,255,255,.18)';
      unlockOverlay.style.boxShadow = '0 8px 24px rgba(0,0,0,.35)';

      const msg = document.createElement('span');
      msg.textContent = 'Браузер заблокировал автозвук. Нажмите, чтобы включить музыку';
      msg.style.fontSize = '12px';
      msg.style.opacity = '0.95';
      msg.style.maxWidth = '260px';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Включить';
      btn.addEventListener('click', onUnlockClick);

      unlockOverlay.appendChild(msg);
      unlockOverlay.appendChild(btn);
      document.body.appendChild(unlockOverlay);
    }
  }
  function hideUnlockBtn() {
    bgmDiag('hideUnlockPrompt');
    if (unlockBtn) {
      try { unlockBtn.remove(); } catch {}
      unlockBtn = null;
    }
    if (unlockOverlay) {
      try { unlockOverlay.remove(); } catch {}
      unlockOverlay = null;
    }
  }

  function openModal() {
    if (!isGM()) return;
    if (modal) return;

    modal = document.createElement("div");
    modal.className = "modal-overlay room-music-library";
    modal.innerHTML = `
      <div class="modal" style="max-width:640px;">
        <div class="modal-header">
          <div>
            <div class="modal-title">Список музыки</div>
            <div class="modal-subtitle" style="opacity:.8; font-size:12px; margin-top:2px;">
              До ${MAX_TRACKS} треков, каждый до 50 МБ. Описание вводится вручную.
            </div>
          </div>
          <button class="modal-close" type="button">✕</button>
        </div>
        <div class="modal-body">
          <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
            <button id="bgm-upload-btn" type="button">Загрузить</button>
            <input id="bgm-file-input" type="file" multiple style="display:none;">
            <div style="font-size:12px; opacity:.8;">MP3/OGG почти всегда проигрываются. Другие форматы — зависит от браузера.</div>
          </div>
          <div id="bgm-list" style="margin-top:12px; display:flex; flex-direction:column; gap:10px;"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector(".modal-close")?.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
    modal.addEventListener("pointerdown", () => markModalInteraction(), true);
    modal.addEventListener("focusin", () => markModalInteraction(4000), true);
    modal.addEventListener("keydown", () => markModalInteraction(4000), true);
    modal.addEventListener("input", () => markModalInteraction(4000), true);

    const uploadBtn = modal.querySelector("#bgm-upload-btn");
    const fileInput = modal.querySelector("#bgm-file-input");

    uploadBtn?.addEventListener("click", () => fileInput?.click());

    fileInput.addEventListener("change", async () => {
      const files = Array.from(fileInput.files || []);
      if (!files.length) return;

      const bg = ensureBgMusic(getMutableState());
      const existing = safeArr(bg?.tracks).length;

      if (existing >= MAX_TRACKS) {
        alert(`Достигнут лимит: ${MAX_TRACKS} треков.`);
        fileInput.value = "";
        return;
      }

      for (const f of files) {
        if ((ensureBgMusic(getMutableState()).tracks || []).length >= MAX_TRACKS) break;
        if (f.size > MAX_FILE_SIZE) {
          alert(`Файл "${f.name}" больше 50 МБ и не будет загружен.`);
          continue;
        }
        await uploadTrack(f);
      }

      fileInput.value = "";
      renderList({ force: true });
    });

    renderList({ force: true });
  }

  function closeModal() {
    if (modal) {
      try { modal.remove(); } catch {}
      modal = null;
    }
  }

  function renderList(options = {}) {
    if (!modal) return;
    const force = !!options?.force;

    try {
      const ae = document.activeElement;
      if (!force && ae && modal.contains(ae) && ae.tagName === 'TEXTAREA') return;
    } catch {}
    if (!force && Date.now() < modalInteractionUntil) return;

    const listEl = modal.querySelector("#bgm-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    const bg = ensureBgMusic(getMutableState());
    const tracks = safeArr(bg.tracks);

    if (!tracks.length) {
      const empty = document.createElement("div");
      empty.style.opacity = "0.8";
      empty.textContent = "Треков пока нет. Нажмите «Загрузить» и добавьте музыку.";
      listEl.appendChild(empty);
      return;
    }

    tracks.forEach((t) => {
      const item = document.createElement("div");
      item.style.border = "1px solid #555";
      item.style.borderRadius = "10px";
      item.style.padding = "10px";
      item.style.background = "rgba(0,0,0,0.15)";

      const trackId = String(t?.id || "").trim();
      const isCurrent = String(bg.currentTrackId || "") === trackId;
      item.innerHTML = `
        <div style="display:flex; justify-content:space-between; gap:10px; align-items:flex-start;">
          <div style="min-width:0;">
            <div style="font-weight:900; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(String(t.name || "Без названия"))}</div>
            <div style="font-size:12px; opacity:.8; margin-top:2px;">${isCurrent ? "Текущий трек" : ""}</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" data-act="play">▶</button>
            <button type="button" data-act="set">Сделать текущим</button>
            <button type="button" data-act="del">Удалить</button>
          </div>
        </div>
        <div style="margin-top:8px;">
          <div style="font-size:12px; opacity:.85; margin-bottom:4px;">Описание (вручную):</div>
          <textarea data-act="desc" rows="3" style="width:100%; resize:vertical;">${escapeHtml(String((t.desc ?? t.description) || ""))}</textarea>
        </div>
      `;

      try {
        const ta = item.querySelector('textarea[data-act="desc"]');
        if (ta) {
          ta.style.background = '#222';
          ta.style.color = '#fff';
          ta.style.border = '1px solid rgba(255,255,255,0.18)';
          ta.style.borderRadius = '8px';
          ta.style.padding = '8px 10px';
        }
      } catch {}

      const desc = item.querySelector('textarea[data-act="desc"]');
      if (desc) {
        const handler = () => {
          const latest = getTrackById(trackId) || t;
          latest.desc = String(desc.value || '');
          latest.description = latest.desc;
          debounceSync();
        };
        desc.addEventListener("input", handler);
        desc.addEventListener("change", handler);
      }

      const bindImmediateTrackAction = (selector, fn) => {
        const btn = item.querySelector(selector);
        if (!btn) return;
        let handledOnPointerDown = false;
        btn.addEventListener("pointerdown", (e) => {
          if (e.button !== 0) return;
          handledOnPointerDown = true;
          e.preventDefault();
          markModalInteraction();
          fn();
        });
        btn.addEventListener("click", () => {
          if (handledOnPointerDown) {
            handledOnPointerDown = false;
            return;
          }
          fn();
        });
      };

      bindImmediateTrackAction('[data-act="play"]', () => setCurrent(trackId, true));
      bindImmediateTrackAction('[data-act="set"]', () => setCurrent(trackId, false));
      item.querySelector('[data-act="del"]')?.addEventListener("click", async () => {
        if (!confirm("Удалить трек?")) return;
        await deleteTrack(getTrackById(trackId) || t);
        renderList({ force: true });
      });

      listEl.appendChild(item);
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // ---------- Storage ops ----------
  async function uploadTrack(file) {
    const roomId = getRoomId();
    const bg = ensureBgMusic(getMutableState());
    if (safeArr(bg.tracks).length >= MAX_TRACKS) return;

    if (!roomId) {
      bgmDiag('uploadTrack: roomId missing', {
        currentRoomIdType: (() => { try { return typeof currentRoomId; } catch { return 'unavailable'; } })(),
        windowCurrentRoomId: (() => { try { return String(window.currentRoomId || ''); } catch { return ''; } })(),
        roomShadowId: (() => { try { return String(window.__roomStateShadowRoomId || ''); } catch { return ''; } })(),
        lastJoinAttempt: (() => { try { return window.getLastJoinAttempt?.() || null; } catch { return null; } })()
      });
      alert('Не удалось определить ID комнаты. Перезайдите в комнату и попробуйте снова.');
      return;
    }

    rememberKnownRoomId(roomId);

    const id = uuid();
    const safeName = String(file.name || "track").replaceAll("/", "_").replaceAll("\\", "_");
    const endpoint = getMusicUploadEndpoint();

    const formVariants = [
      // Основной контракт (текущий клиент).
      () => {
        const form = new FormData();
        form.append('file', file, safeName);
        form.append('roomId', roomId);
        form.append('userId', getCurrentUserId());
        form.append('trackId', id);
        return form;
      },
      // Частый backend-контракт (snake_case + поле audio).
      () => {
        const form = new FormData();
        form.append('audio', file, safeName);
        form.append('room_id', roomId);
        form.append('user_id', getCurrentUserId());
        form.append('track_id', id);
        return form;
      },
      // Гибридный fallback для multer/single с разными именами полей.
      () => {
        const form = new FormData();
        form.append('file', file, safeName);
        form.append('audio', file, safeName);
        form.append('roomId', roomId);
        form.append('room_id', roomId);
        form.append('userId', getCurrentUserId());
        form.append('user_id', getCurrentUserId());
        form.append('trackId', id);
        form.append('track_id', id);
        return form;
      }
    ];

    let payload = null;
    let lastError = null;
    try {
      for (let i = 0; i < formVariants.length; i++) {
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: (typeof window.getVpsAuthHeaders === 'function') ? window.getVpsAuthHeaders() : {},
          body: formVariants[i](),
          credentials: 'omit',
          mode: 'cors'
        });
        payload = await resp.json().catch(() => null);
        if (resp.ok) {
          lastError = null;
          break;
        }
        lastError = new Error(String(payload?.error || payload?.message || `HTTP ${resp.status}`));
        bgmDiag('uploadTrack: upload attempt failed', {
          attempt: i + 1,
          status: resp.status,
          payload
        });
      }
      if (lastError) throw lastError;
    } catch (e) {
      alert('Ошибка загрузки на VPS: ' + (e?.message || e));
      return;
    }

    const url = pickFirstNonEmpty(payload, ['url', 'fileUrl', 'src', 'location']);
    const path = pickFirstNonEmpty(payload, ['path', 'storageKey', 'deleteKey']);
    const fileName = pickFirstNonEmpty(payload, ['fileName', 'serverFileName']) || safeName;
    const storageKey = pickFirstNonEmpty(payload, ['storageKey', 'deleteKey', 'path']);
    const deleteKey = pickFirstNonEmpty(payload, ['deleteKey', 'storageKey', 'path']);
    const source = pickFirstNonEmpty(payload, ['source']) || 'vps';

    if (!url) {
      alert('Сервер не вернул URL загруженного трека.');
      return;
    }

    bg.tracks.push({
      id,
      name: String(fileName || safeName),
      desc: "",
      description: "",
      url,
      path: path || '',
      source,
      fileName: String(fileName || safeName),
      serverFileName: String(fileName || safeName),
      storageKey: storageKey || path || '',
      deleteKey: deleteKey || storageKey || path || '',
      createdAt: new Date().toISOString()
    });

    if (!bg.currentTrackId) bg.currentTrackId = id;
    syncState();
    try { await applyState(getMutableState()); } catch {}
    try { if (modal) renderList({ force: true }); } catch {}
  }

  async function deleteTrack(track) {
    const bg = ensureBgMusic(getMutableState());
    const id = String(track?.id || "");
    if (!id) return;
    const freshTrack = getTrackById(id) || track;

    if (isVpsTrack(freshTrack)) {
      try {
        const deleteUrl = buildTrackDeleteUrl(freshTrack);
        if (deleteUrl) {
          const resp = await fetch(deleteUrl, {
            method: 'DELETE',
            headers: (typeof window.getVpsAuthHeaders === 'function') ? window.getVpsAuthHeaders() : {},
            credentials: 'omit',
            mode: 'cors'
          });
          if (!resp.ok && resp.status !== 404) {
            const payload = await resp.json().catch(() => null);
            console.warn('bg-music: VPS delete failed', payload || resp.status);
          }
        }
      } catch (e) {
        console.warn('bg-music: VPS delete failed', e);
      }
    } else {
      // Legacy Supabase track without direct URL.
      const sb = getSb();
      const p = String(freshTrack?.storageKey || freshTrack?.deleteKey || freshTrack?.path || "");
      if (sb?.storage && p) {
        const rm = await sb.storage.from(BUCKET).remove([p]);
        if (rm?.error) console.warn("bg-music: remove failed", rm.error);
      }
    }

    bg.tracks = safeArr(bg.tracks).filter(t => String(t?.id || "") !== id);
    try { resolvedUrlCache.delete(String(id)); } catch {}
    try {
      const prev = trackBlobUrlCache.get(String(id));
      if (prev?.objectUrl) URL.revokeObjectURL(prev.objectUrl);
      trackBlobUrlCache.delete(String(id));
    } catch {}

    if (String(bg.currentTrackId || "") === id) {
      bg.currentTrackId = bg.tracks.length ? String(bg.tracks[0].id) : null;
      bg.isPlaying = false;
      bg.startedAt = 0;
      bg.pausedAt = 0;
    }

    syncState();
    try { await applyState(getMutableState()); } catch {}
  }

  // ---------- Sync (room_state) ----------
  let debounceTimer = null;
  function debounceSync() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      syncState();
    }, 350);
  }

  function syncState() {
    if (!isGM()) return;
    const sm = (typeof sendMessage === "function") ? sendMessage : window.sendMessage;
    if (typeof sm !== "function") return;

    const bg = ensureBgMusic(getMutableState());
    sm({ type: "bgMusicSet", bgMusic: bg });
  }

  function setCurrent(trackId, play) {
    if (!isGM()) return;
    const bg = ensureBgMusic(getMutableState());
    const nextId = String(trackId || "").trim();
    if (!getTrackById(nextId)) return;
    const changed = String(bg.currentTrackId || "") !== nextId;

    bg.currentTrackId = nextId;
    bg.isPlaying = !!play;

    if (bg.isPlaying) {
      if (changed) {
        bg.pausedAt = 0;
        bg.startedAt = Date.now();
        try { audio.currentTime = 0; } catch {}
      } else {
        const t = Number(audio.currentTime) || Number(bg.pausedAt) || 0;
        bg.pausedAt = t;
        bg.startedAt = Date.now() - Math.round(t * 1000);
      }
    } else {
      const t = changed ? 0 : (Number(audio.currentTime) || 0);
      bg.pausedAt = Math.max(0, t);
      if (changed) bg.startedAt = 0;
    }

    syncState();
    try { Promise.resolve(applyState(getMutableState())).catch(() => {}); } catch {}
  }

  function syncSeekUi() {
    if (!seekSlider || !seekTime) return;
    const dur = Number(audio.duration) || 0;
    const t = Number(audio.currentTime) || 0;
    seekSlider.max = String(dur > 0 ? dur : 0);
    if (!_isSeeking) seekSlider.value = String(t);
    seekTime.textContent = `${fmtTime(_isSeeking ? Number(seekSlider.value) || 0 : t)} / ${fmtTime(dur)}`;
  }

  if (!audio._bgmSeekBound) {
    audio._bgmSeekBound = true;
    audio.addEventListener('loadedmetadata', syncSeekUi);
    audio.addEventListener('timeupdate', syncSeekUi);
    audio.addEventListener('durationchange', syncSeekUi);
    audio.addEventListener('ended', syncSeekUi);
    audio.addEventListener('canplay', async () => {
      const canPlayToken = _applyToken;
      normalizeAudioOutput();
      const bg = ensureBgMusic(getMutableState());
      if (!bg?.isPlaying) return;
      if (!unlocked) return;
      try {
        await resumeAudioPipeline().catch(() => {});
        if (canPlayToken !== _applyToken || !currentState?.bgMusic?.isPlaying) return;
        normalizeAudioOutput();
        await audio.play();
        hideUnlockBtn();
      } catch {
        showUnlockBtn();
      }
    });
    audio.addEventListener('canplaythrough', async () => {
      const bg = ensureBgMusic(getMutableState());
      if (!bg?.isPlaying || !unlocked) return;
      try {
        await resumeAudioPipeline().catch(() => {});
        normalizeAudioOutput();
      } catch {}
    });
    audio.addEventListener('playing', () => {
      bgmDiag('audio:event:playing', { src: String(audio.currentSrc || audio.src || '') });
      try { hideUnlockBtn(); } catch {}
    });
    audio.addEventListener('pause', () => { bgmDiag('audio:event:pause'); });
    audio.addEventListener('stalled', () => { bgmDiag('audio:event:stalled'); });
    audio.addEventListener('waiting', () => { bgmDiag('audio:event:waiting'); });
    audio.addEventListener('error', () => {
      const err = audio.error;
      bgmDiag('audio:event:error', {
        code: Number(err?.code || 0) || null,
        message: String(err?.message || ''),
        src: String(audio.currentSrc || audio.src || '')
      });
    });
  }

  // ---------- Apply state (called from message-ui on each snapshot) ----------
  async function applyState(state) {
    currentState = state || currentState || {};
    try { rememberKnownRoomId(getRoomId()); } catch {}
    const applyToken = ++_applyToken;

    try { ensureMainUiLayout(); } catch {}
    try { bindGlobalUnlockHandlers(); } catch {}
    normalizeAudioOutput();

    const bg = ensureBgMusic(currentState || {});
    const cur = getCurTrackFromState(currentState);

    if (nowLabel) nowLabel.textContent = "Трек: " + (cur ? String(cur.name || "—") : "—");

    try {
      if (seekSlider) {
        const has = !!cur;
        seekSlider.disabled = !has || !isGM();
      }
    } catch {}

    if (openBtn) openBtn.disabled = !isGM();
    if (toggleBtn) toggleBtn.disabled = !isGM() || !cur;
    if (stopBtn) stopBtn.disabled = !isGM() || !cur;

    if (volumeSlider && !volumeSlider._bgmInited) {
      volumeSlider._bgmInited = true;
      const v = loadLocalVol();
      volumeSlider.value = String(Math.round(v * 100));
      volumeSlider.addEventListener("input", () => {
        const vv = clamp01(Number(volumeSlider.value) / 100);
        saveLocalVol(vv);
        normalizeAudioOutput();
      });
    }

    if (!cur) {
      try { audio.pause(); } catch {}
      try {
        audio.removeAttribute('src');
        audio.load();
      } catch {}
      try {
        if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
      } catch {}
      currentObjectUrl = '';
      currentTrackKey = '';
      currentResolvedUrl = '';
      cleanupBlobUrls('');
      try {
        if (seekSlider) {
          seekSlider.max = '0';
          seekSlider.value = '0';
          seekSlider.disabled = true;
        }
        if (seekTime) seekTime.textContent = '0:00 / 0:00';
      } catch {}
      return;
    }

    const resolvedUrl = await materializePlayableUrl(cur);
    if (applyToken !== _applyToken) return;

    if (!resolvedUrl) {
      try { audio.pause(); } catch {}
      showUnlockBtn();
      return;
    }

    const nextTrackKey = String(cur?.id || cur?.path || cur?.url || '');
    const shouldReplaceSrc = !audio.src || currentTrackKey !== nextTrackKey;

    // Для того же самого трека не дергаем src повторно, даже если signed URL был обновлён.
    // Иначе браузер начинает заново буферизовать поток, из-за чего музыка может
    // на несколько секунд появляться и снова пропадать у других игроков.
    if (shouldReplaceSrc) {
      try {
        audio.pause();
      } catch {}
      if (currentObjectUrl && currentObjectUrl !== resolvedUrl && !Array.from(trackBlobUrlCache.values()).some(v => v?.objectUrl === currentObjectUrl)) {
        try { URL.revokeObjectURL(currentObjectUrl); } catch {}
      }
      currentObjectUrl = String(resolvedUrl || '');
      currentResolvedUrl = String(resolvedUrl || '');
      currentTrackKey = nextTrackKey;
      audio.src = resolvedUrl;
      try { audio.load(); } catch {}
    } else {
      currentResolvedUrl = String(resolvedUrl || currentResolvedUrl || '');
    }

    try { cleanupBlobUrls(String(cur?.id || cur?.path || cur?.url || '')); } catch {}
    syncSeekUi();

    const playbackChanged = (
      lastPlaybackSync.trackKey !== nextTrackKey
      || lastPlaybackSync.isPlaying !== !!bg.isPlaying
      || Math.abs(safeNum(lastPlaybackSync.startedAt, 0) - safeNum(bg.startedAt, 0)) > 500
      || Math.abs(safeNum(lastPlaybackSync.pausedAt, 0) - safeNum(bg.pausedAt, 0)) > 0.5
    );

    if (bg.isPlaying) {
      const offset = Math.max(0, (Date.now() - safeNum(bg.startedAt, Date.now())) / 1000);
      try {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          const desiredTime = (offset % audio.duration);
          const currentTime = safeNum(audio.currentTime, 0);
          const drift = Math.abs(currentTime - desiredTime);
          if (shouldReplaceSrc || playbackChanged || drift > 1.25) {
            audio.currentTime = desiredTime;
          }
        } else if (shouldReplaceSrc || playbackChanged) {
          const handler = () => {
            audio.removeEventListener("loadedmetadata", handler);
            try {
              if (Number.isFinite(audio.duration) && audio.duration > 0) {
                audio.currentTime = (offset % audio.duration);
              }
            } catch {}
          };
          audio.addEventListener("loadedmetadata", handler);
        }
      } catch {}

      // Start the intended track directly. Probing this same element with
      // play/pause would undo its initial seek when metadata arrives mid-probe.
      const ok = await tryUnlock({ resumeAfter: true });
      normalizeAudioOutput();
      if (!ok || applyToken !== _applyToken) return;
      try {
        await resumeAudioPipeline().catch(() => {});
        if (applyToken !== _applyToken) return;
        await audio.play();
        hideUnlockBtn();
      } catch {
        showUnlockBtn();
      }
    } else {
      normalizeAudioOutput();
      try { audio.pause(); } catch {}
      const pausedAt = Math.max(0, safeNum(bg.pausedAt, 0));
      try {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          const target = Math.min(pausedAt, audio.duration);
          const drift = Math.abs(safeNum(audio.currentTime, 0) - target);
          if (shouldReplaceSrc || playbackChanged || drift > 0.75) {
            audio.currentTime = target;
          }
        } else if (pausedAt > 0 && (shouldReplaceSrc || playbackChanged)) {
          const handler = () => {
            audio.removeEventListener('loadedmetadata', handler);
            try {
              if (Number.isFinite(audio.duration) && audio.duration > 0) {
                audio.currentTime = Math.min(pausedAt, audio.duration);
              }
            } catch {}
          };
          audio.addEventListener('loadedmetadata', handler);
        }
      } catch {}
    }

    lastPlaybackSync = {
      trackKey: nextTrackKey,
      isPlaying: !!bg.isPlaying,
      startedAt: safeNum(bg.startedAt, 0),
      pausedAt: safeNum(bg.pausedAt, 0)
    };

    try { if (modal) renderList(); } catch {}
  }

  // ---------- Top-level UI handlers ----------
  if (openBtn) openBtn.addEventListener("click", openModal);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      if (!isGM()) return;
      const bg = ensureBgMusic(getMutableState());
      if (!bg.currentTrackId) return;

      if (bg.isPlaying) {
        bg.pausedAt = Number(audio.currentTime) || Number(bg.pausedAt) || 0;
        bg.isPlaying = false;
        syncState();
        try { Promise.resolve(applyState(getMutableState())).catch(() => {}); } catch {}
        return;
      }

      const t = Number(audio.currentTime) || Number(bg.pausedAt) || 0;
      bg.pausedAt = t;
      bg.isPlaying = true;
      bg.startedAt = Date.now() - Math.round(t * 1000);
      syncState();
      try { Promise.resolve(applyState(getMutableState())).catch(() => {}); } catch {}
    });
  }

  if (stopBtn) {
    stopBtn.addEventListener("click", () => {
      if (!isGM()) return;
      const bg = ensureBgMusic(getMutableState());
      bg.isPlaying = false;
      bg.pausedAt = 0;
      try { audio.pause(); audio.currentTime = 0; } catch {}
      bg.startedAt = Date.now();
      syncState();
      try { Promise.resolve(applyState(getMutableState())).catch(() => {}); } catch {}
    });
  }

  window.MusicManager = { applyState };
  try {
    window.BgMusicDiag = {
      enable() {
        try { (typeof setAppStorageItem === "function" ? setAppStorageItem(DIAG_KEY, '1') : localStorage.setItem(DIAG_KEY, '1')); } catch {}
        bgmDiag('enabled');
      },
      disable() {
        try { (typeof removeAppStorageItem === "function" ? removeAppStorageItem(DIAG_KEY) : localStorage.removeItem(DIAG_KEY)); } catch {}
        try { console.log('[BGM-DIAG]', 'disabled'); } catch {}
      },
      status() {
        let localVol = null;
        let touched = null;
        try {
          const g = (typeof getAppStorageItem === "function") ? getAppStorageItem : ((k) => localStorage.getItem(k));
          localVol = g(LS_VOL);
          touched = g(LS_VOL_TOUCHED);
        } catch {}
        return { enabled: isDiagEnabled(), localVol, touched };
      }
    };
  } catch {}
})();
