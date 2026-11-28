function escapeHtmlLite(str){if(str==null)return '';return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');}

// ================== ELEMENTS ==================
const loginDiv = document.getElementById('login-container');
const joinBtn = document.getElementById('joinBtn');
const usernameInput = document.getElementById('username');
const roleSelect = document.getElementById('role');
const loginError = document.getElementById('loginError');



// ===== Rooms lobby UI =====
const roomsDiv = document.getElementById('rooms-container');
const roomsList = document.getElementById('rooms-list');
const roomsError = document.getElementById('roomsError');

const tavernDiv = document.getElementById('tavern-container');
const tavernBgVideo = document.getElementById('tavern-bg-video');
const tavernMyName = document.getElementById('tavern-my-name');
const tavernChatModal = document.getElementById('tavernChatModal');
const tavernChatClose = document.getElementById('tavernChatClose');
const tavernChatList = document.getElementById('tavern-chat-list');
const tavernChatInput = document.getElementById('tavern-chat-input');
const tavernChatSend = document.getElementById('tavern-chat-send');
const tavernChatSubtitle = document.getElementById('tavern-chat-subtitle');
const tavernChatTabs = document.getElementById('tavern-chat-tabs');
const tavernChatUsersBtn = document.getElementById('tavern-chat-users-btn');
const tavernChatUsersPopover = document.getElementById('tavern-chat-users-popover');
const tavernChatUsersList = document.getElementById('tavern-chat-users-list');
const tavernChatQuote = document.getElementById('tavern-chat-quote');
const tavernChatBadgeGlobal = document.getElementById('tavern-hotspot-chat-badge-global');
const tavernChatBadgeDirect = document.getElementById('tavern-hotspot-chat-badge-direct');
const tavernBartenderModal = document.getElementById('tavernBartenderModal');
const tavernBartenderClose = document.getElementById('tavernBartenderClose');
const tavernBartenderNote = document.getElementById('tavern-bartender-note');
const tavernBartenderFeedbackBtn = document.getElementById('tavernBartenderFeedbackBtn');
const tavernBartenderLicenseBtn = document.getElementById('tavernBartenderLicenseBtn');
const tavernLicenseModal = document.getElementById('tavernLicenseModal');
const tavernLicenseClose = document.getElementById('tavernLicenseClose');
const tavernBoardModal = document.getElementById('tavernBoardModal');
const tavernBoardClose = document.getElementById('tavernBoardClose');
const tavernBoardList = document.getElementById('tavern-board-list');
const tavernBoardError = document.getElementById('tavernBoardError');
const tavernBoardHint = document.getElementById('tavernBoardHint');
const tavernCreateAnnouncementBtn = document.getElementById('tavernCreateAnnouncementBtn');
const tavernAdventuresModal = document.getElementById('tavernAdventuresModal');
const tavernAdventuresClose = document.getElementById('tavernAdventuresClose');
const tavernAdventuresList = document.getElementById('tavern-adventures-list');
const tavernAdventuresError = document.getElementById('tavernAdventuresError');
const tavernCreateRoomBtn = document.getElementById('tavernCreateRoomBtn');
const tavernChatHotspot = document.getElementById('tavern-hotspot-chat');
const tavernBartenderHotspot = document.getElementById('tavern-hotspot-bartender');
const tavernBoardHotspot = document.getElementById('tavern-hotspot-board');
const tavernBoardBadge = document.getElementById('tavern-hotspot-board-badge');
const tavernAdventuresHotspot = document.getElementById('tavern-hotspot-adventures');
const tavernCreateAnnouncementModal = document.getElementById('tavernCreateAnnouncementModal');
const tavernCreateAnnouncementClose = document.getElementById('tavernCreateAnnouncementClose');
const tavernCreateAnnouncementCancel = document.getElementById('tavernCreateAnnouncementCancel');
const tavernCreateAnnouncementSubmit = document.getElementById('tavernCreateAnnouncementSubmit');
const tavernCreateAnnouncementError = document.getElementById('tavernCreateAnnouncementError');
const announcementScenarioInput = document.getElementById('announcementScenarioInput');
const announcementAdventureType = document.getElementById('announcementAdventureType');
const announcementLevelInput = document.getElementById('announcementLevelInput');
const announcementMaxPlayersInput = document.getElementById('announcementMaxPlayersInput');
const announcementNeededPlayersInput = document.getElementById('announcementNeededPlayersInput');
const announcementStartAtInput = document.getElementById('announcementStartAtInput');
const announcementContactInput = document.getElementById('announcementContactInput');
const announcementDescriptionInput = document.getElementById('announcementDescriptionInput');
const roomChatModal = document.getElementById('roomChatModal');
const roomChatClose = document.getElementById('roomChatClose');
const roomChatList = document.getElementById('room-chat-list');
const roomChatInput = document.getElementById('room-chat-input');
const roomChatSend = document.getElementById('room-chat-send');
const roomChatSubtitle = document.getElementById('room-chat-subtitle');
const roomChatTabs = document.getElementById('room-chat-tabs');
const roomChatUsersBtn = document.getElementById('room-chat-users-btn');
const roomChatUsersPopover = document.getElementById('room-chat-users-popover');
const roomChatUsersList = document.getElementById('room-chat-users-list');
const roomChatQuote = document.getElementById('room-chat-quote');
const roomChatBadgeGlobal = document.getElementById('room-chat-badge-global');
const roomChatBadgeDirect = document.getElementById('room-chat-badge-direct');
const roomChatOpenBtn = document.getElementById('room-chat-open');
const roomReturnTavernBtn = document.getElementById('room-return-tavern');
const roomDetailsOpenBtn = document.getElementById('room-details-open');
const roomDetailsModal = document.getElementById('roomDetailsModal');
const roomDetailsCloseBtn = document.getElementById('roomDetailsClose');

const createRoomBtn = document.getElementById('createRoomBtn');
const createRoomModal = document.getElementById('createRoomModal');
const createRoomClose = document.getElementById('createRoomClose');
const createRoomCancel = document.getElementById('createRoomCancel');
const createRoomSubmit = document.getElementById('createRoomSubmit');
const createRoomModalTitle = document.getElementById('createRoomModalTitle');
const createRoomModalSubtitle = document.getElementById('createRoomModalSubtitle');

const roomNameInput = document.getElementById('roomNameInput');
const roomPasswordInput = document.getElementById('roomPasswordInput');
const roomScenarioInput = document.getElementById('roomScenarioInput');

const gameUI = document.getElementById('main-container');

// ===== Lobby scene (video background + screen state) =====
const myNameSpan = document.getElementById('myName');
const myRoleSpan = document.getElementById('myRole');
const myRoomSpan = document.getElementById('myRoom');
const myScenarioSpan = document.getElementById('myScenario');
const myRoomPasswordSpan = document.getElementById('myRoomPassword');
const myRoomMasterSpan = document.getElementById('myRoomMaster');
const diceViz = document.getElementById('dice-viz');



const board = document.getElementById('game-board');
const boardWrapper = document.getElementById('board-wrapper');
const playerList = document.getElementById('player-list');
const playerTabMineBtn = document.getElementById('player-tab-mine');
const playerTabOthersBtn = document.getElementById('player-tab-others');
const playerTabAllBtn = document.getElementById('player-tab-all');
const logList = document.getElementById('log-list');
const currentPlayerSpan = document.getElementById('current-player');
const nextTurnBtn = document.getElementById('next-turn');

const addPlayerBtn = document.getElementById('add-player');
const rollBtn = document.getElementById('roll');
const endTurnBtn = document.getElementById('end-turn');
const rollInitiativeBtn = document.getElementById('roll-initiative');
const rollInitiativeAllBtn = document.getElementById('roll-initiative-all');
const initiativePlayersBox = document.getElementById('initiative-players-box');
const initiativePlayersList = document.getElementById('initiative-players-list');
const createBoardBtn = document.getElementById('create-board');
const boardWidthInput = document.getElementById('board-width');
const boardHeightInput = document.getElementById('board-height');
const resetGameBtn = document.getElementById('reset-game');
const clearBoardBtn = document.getElementById('clear-board');
const saveCampaignBtn = document.getElementById('save-campaign');
const loadCampaignBtn = document.getElementById('load-campaign');
const openMonstersBtn = document.getElementById('open-monsters');

const playerNameInput = document.getElementById('player-name');
const playerColorInput = document.getElementById('player-color');
const playerSizeInput = document.getElementById('player-size');

const isBaseCheckbox = document.getElementById('is-base');
const isAllyCheckbox = document.getElementById('is-ally');
const isEnemyCheckbox = document.getElementById('is-enemy');

function refreshPlayerTypeCheckboxUi() {
  // Affiliation switches directly; selecting one clears the other. Keep the
  // original input values for creation and the one-base-per-owner restriction.
  const gm = String(typeof myRole === 'undefined' ? '' : myRole) === 'GM';
  if (gm && isEnemyCheckbox && !isAllyCheckbox?.checked && !isEnemyCheckbox.checked) isEnemyCheckbox.checked = true;
  for (const input of [isBaseCheckbox, isAllyCheckbox, isEnemyCheckbox]) {
    if (!(input instanceof HTMLInputElement)) continue;
    if (input !== isBaseCheckbox) input.disabled = !gm;
    const button = document.querySelector('[data-player-type="' + input.id + '"]');
    if (!button) continue;
    button.setAttribute('aria-pressed', String(input.checked));
    button.disabled = input.disabled;
    button.title = input === isBaseCheckbox && input.disabled ? 'У вас уже есть основа в этой комнате' : '';
  }
}

function wirePlayerTypeCheckboxes() {
  const bindToggle = (src, onChange) => {
    if (!(src instanceof HTMLInputElement)) return;
    src.addEventListener('change', () => {
      onChange?.(src);
      refreshPlayerTypeCheckboxUi();
    });
  };

  bindToggle(isEnemyCheckbox, (src) => {
    if (src.checked && isAllyCheckbox instanceof HTMLInputElement) isAllyCheckbox.checked = false;
  });
  bindToggle(isAllyCheckbox, (src) => {
    if (src.checked && isEnemyCheckbox instanceof HTMLInputElement) isEnemyCheckbox.checked = false;
  });
  bindToggle(isBaseCheckbox, () => {});
  document.querySelectorAll('[data-player-type]').forEach(button => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.playerType);
      if (!(input instanceof HTMLInputElement) || input.disabled) return;
      input.checked = !input.checked;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
  refreshPlayerTypeCheckboxUi();
}

const dice = document.getElementById('dice');
const diceCountInput = document.getElementById('dice-count');
const diceRolls = document.getElementById('dice-rolls');

const editEnvBtn = document.getElementById('edit-environment');
const addWallBtn = document.getElementById('add-wall');
const removeWallBtn = document.getElementById('remove-wall');

const startInitiativeBtn = document.getElementById("start-initiative");

function triggerBoardStepperInput(input) {
  if (!(input instanceof HTMLInputElement)) return;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function initBoardSteppers() {
  document.querySelectorAll('.board-stepper__btn[data-step-target]').forEach((btn) => {
    if (btn.dataset.stepperBound === '1') return;
    btn.dataset.stepperBound = '1';
    btn.addEventListener('click', () => {
      const targetId = String(btn.getAttribute('data-step-target') || '').trim();
      const dir = Number(btn.getAttribute('data-step-dir') || 0);
      const input = targetId ? document.getElementById(targetId) : null;
      if (!(input instanceof HTMLInputElement) || !Number.isFinite(dir) || dir === 0) return;
      input.focus({ preventScroll: true });
      if (dir > 0 && typeof input.stepUp === 'function') input.stepUp();
      else if (dir < 0 && typeof input.stepDown === 'function') input.stepDown();
      else {
        const step = Number(input.step) || 1;
        const min = Number(input.min);
        const max = Number(input.max);
        let next = (Number(input.value) || 0) + (dir * step);
        if (Number.isFinite(min)) next = Math.max(min, next);
        if (Number.isFinite(max)) next = Math.min(max, next);
        input.value = String(next);
      }
      triggerBoardStepperInput(input);
    });
  });
}

initBoardSteppers();

function getCurrentRoomPasswordText() {
  try {
    const access = (lastState?.roomAccess && typeof lastState.roomAccess === 'object') ? lastState.roomAccess : {};
    const visiblePassword = String(access.passwordDisplay || access.displayPassword || '').trim();
    if (visiblePassword) return visiblePassword;

    const roomId = String(currentRoomId || '').trim();
    const remembered = roomId && typeof window.getRememberedRoomPassword === 'function'
      ? String(window.getRememberedRoomPassword(roomId) || '').trim()
      : '';
    if (remembered) return remembered;

    if (access.hasPassword) return 'Скрыт';
  } catch {}
  return 'Нет';
}

function getCurrentRoomMasterName() {
  try {
    if (usersById instanceof Map) {
      for (const info of usersById.values()) {
        if (normalizeRoleForApp(info?.role) === 'GM') {
          const name = String(info?.name || '').trim();
          if (name) return name;
        }
      }
    }
  } catch {}

  try {
    const metaName = String(lastState?.roomMeta?.ownerName || '').trim();
    if (metaName) return metaName;
  } catch {}

  return '-';
}

function refreshRoomDetailsInfo() {
  try {
    if (myRoomPasswordSpan) myRoomPasswordSpan.textContent = getCurrentRoomPasswordText();
    if (myRoomMasterSpan) myRoomMasterSpan.textContent = getCurrentRoomMasterName();
  } catch {}
}

try { window.refreshRoomDetailsInfo = refreshRoomDetailsInfo; } catch {}

function openRoomDetailsModal() {
  if (!roomDetailsModal) return;
  try { window.refreshRoomDetailsInfo?.(); } catch {}
  roomDetailsModal.classList.remove('hidden');
}

function closeRoomDetailsModal() {
  if (!roomDetailsModal) return;
  roomDetailsModal.classList.add('hidden');
}

if (roomDetailsOpenBtn) roomDetailsOpenBtn.addEventListener('click', openRoomDetailsModal);
if (roomDetailsCloseBtn) roomDetailsCloseBtn.addEventListener('click', closeRoomDetailsModal);
if (roomDetailsModal) {
  roomDetailsModal.addEventListener('click', (e) => {
    if (e.target === roomDetailsModal) closeRoomDetailsModal();
  });
}

const startCombatBtn = document.getElementById("start-combat");
const startExplorationBtn = document.getElementById("start-exploration");

const worldPhasesBox = document.getElementById('world-phases');
const envEditorBox = document.getElementById('env-editor');
const gmQuickToolbar = document.getElementById('gm-quick-toolbar');
const gmQuickPhaseBtn = document.getElementById('gm-quick-phase');
const gmQuickToolsBtn = document.getElementById('gm-quick-tools');
const gmQuickMapBtn = document.getElementById('gm-quick-map');
const gmQuickMusicBtn = document.getElementById('gm-quick-music');
const gmQuickSaveBtn = document.getElementById('gm-quick-save');
const gmPanelPhase = document.getElementById('gm-panel-phase');
const gmPanelTools = document.getElementById('gm-panel-tools');
const gmPanelMap = document.getElementById('gm-panel-map');
const gmPanelMusic = document.getElementById('gm-panel-music');
const gmPanelSave = document.getElementById('gm-panel-save');

// ===== Подложка карты (ГМ) =====
const boardBgEl = document.getElementById('board-bg');
const boardBgFileInput = document.getElementById('board-bg-file');
const boardBgClearBtn = document.getElementById('board-bg-clear');

// ===== Подложка по ссылке + прозрачности (GM) =====
const boardBgUrlInput = document.getElementById('board-bg-url');
const boardBgUrlApplyBtn = document.getElementById('board-bg-url-apply');

// Очередность хода (над полем слева)
const turnOrderBox = document.getElementById('turn-order-box');
const turnOrderList = document.getElementById('turn-order-list');
const turnOrderRound = document.getElementById('turn-order-round');

const gridOpacityInput = document.getElementById('grid-opacity');
const gridOpacityVal = document.getElementById('grid-opacity-val');

const wallOpacityInput = document.getElementById('wall-opacity');
const wallOpacityVal = document.getElementById('wall-opacity-val');


// ===== Карты кампании (ГМ) =====
const campaignMapsSelect = document.getElementById('campaign-maps-select');
const createCampaignMapBtn = document.getElementById('create-campaign-map');

// ===== Tabs for "Пользователи и персонажи" =====
// dom-and-setup.js загружается ДО message-ui.js, поэтому здесь делаем безопасную прокладку.
function setPlayerListViewSafe(view) {
  const v = ['mine','others','all'].includes(view) ? view : 'mine';
  window.PLAYER_LIST_VIEW = v;

  // Если message-ui уже подгружен — используем его хелпер (обновит список и классы)
  if (typeof window.setPlayerListView === 'function') {
    window.setPlayerListView(v);
    return;
  }

  // Иначе — просто подсветим вкладки (список обновится позже при первом updatePlayerList)
  try {
    if(playerTabAllBtn){playerTabAllBtn.classList.toggle('active',v==='all');playerTabAllBtn.setAttribute('aria-selected',String(v==='all'));}
    if (playerTabMineBtn) {
      playerTabMineBtn.classList.toggle('active', v === 'mine');
      playerTabMineBtn.setAttribute('aria-selected', v === 'mine' ? 'true' : 'false');
    }
    if (playerTabOthersBtn) {
      playerTabOthersBtn.classList.toggle('active', v === 'others');
      playerTabOthersBtn.setAttribute('aria-selected', v === 'others' ? 'true' : 'false');
    }
  } catch {}
}

// default view
if (!window.PLAYER_LIST_VIEW) window.PLAYER_LIST_VIEW = 'all';
setPlayerListViewSafe(window.PLAYER_LIST_VIEW);

if (playerTabMineBtn) {
  playerTabMineBtn.addEventListener('click', () => setPlayerListViewSafe('mine'));
}
playerTabAllBtn?.addEventListener('click',()=>setPlayerListViewSafe('all'));
const rosterSearch=document.getElementById('player-search');
let rosterSearchTimer;
rosterSearch?.addEventListener('input',()=>{clearTimeout(rosterSearchTimer);rosterSearchTimer=setTimeout(()=>window.updatePlayerList?.(),90);});
if (playerTabOthersBtn) {
  playerTabOthersBtn.addEventListener('click', () => setPlayerListViewSafe('others'));
}

// ================== VARIABLES ==================
// Supabase replaces our old Node/WebSocket server.
// GitHub Pages hosts only static files; realtime + DB are handled by Supabase.
let sbClient;
window.getSbClient = () => sbClient;
let roomChannel;    // broadcast/presence channel (optional)
let roomDbChannel;  // postgres_changes channel
let myId;
let myRole;
wirePlayerTypeCheckboxes();

// Broadcast dice event without touching room_state.
// IMPORTANT: do NOT call sendMessage({type:'diceEvent'}) from inside state mutations,
// because diceEvent case writes logs using lastState and can overwrite newer state.
async function broadcastDiceEventOnly(event) {
  // v4: dice events are stored in room_dice_events (+ log in room_log) and delivered via realtime.
  // We keep this helper name for backwards compatibility, but it now writes to DB.
  try {
    if (!event) return;
    if (typeof myId !== 'undefined' && !event.fromId) event.fromId = String(myId);
    if (myNameSpan?.textContent && !event.fromName) event.fromName = String(myNameSpan.textContent);

    if (currentRoomId && typeof window.insertDiceEvent === 'function') {
      await window.insertDiceEvent(currentRoomId, event);
    }
  } catch {}

  // update self UI instantly (main roll panel)
  try {
    if (event) handleMessage({ type: 'diceEvent', event });
  } catch {}
}

// ===== App storage + role helpers =====
const LEGACY_APP_PREFIX = ['d', 'n', 'd'].join('');
const LEGACY_ROLE_PLAYER = ['D', 'n', 'D', '-', 'P', 'l', 'a', 'y', 'e', 'r'].join('');

function legacyAppKey(name) {
  return `${LEGACY_APP_PREFIX}_${String(name || '').trim()}`;
}

const APP_STORAGE_KEY_ALIASES = Object.freeze({
  int_user_id: [legacyAppKey('user_id')],
  int_user_name: [legacyAppKey('user_name')],
  int_user_role: [legacyAppKey('user_role')],
  int_campaign_owner_key: [legacyAppKey('campaign_owner_key')],
  int_marks_legend_collapsed: [legacyAppKey('marks_legend_collapsed')],
  int_room_chat_ui: [legacyAppKey('room_chat_ui')],
  int_tavern_chat_ui: [legacyAppKey('tavern_chat_ui')],
  int_lobby_last_video_file: [legacyAppKey('lobby_last_video_file')],
  int_lobby_ambient_volume: [legacyAppKey('lobby_ambient_volume')],
  int_last_tavern_ambient_file: [legacyAppKey('last_tavern_ambient_file')],
  int_bg_music_volume: [legacyAppKey('bg_music_volume')],
  int_room_passwords_cache: [legacyAppKey('room_passwords_cache')],
  int_marks_toolbar: [legacyAppKey('marks_toolbar')],
  int_marks_toolbar_collapsed: [legacyAppKey('marks_toolbar_collapsed')],
  int_viewport_cols: [legacyAppKey('viewport_cols')],
  int_viewport_rows: [legacyAppKey('viewport_rows')],
  int_board_view_mode: [legacyAppKey('board_view_mode')],
  int_ws_client_id: [legacyAppKey('ws_client_id')],
  int_sheet_rte_heights_v1: [legacyAppKey('sheet_rte_heights_v1')],
  int_sheet_ta_heights_v1: [legacyAppKey('sheet_ta_heights_v1')]
});

function getAppStorageItem(key) {
  try {
    const primary = String(key || '').trim();
    if (!primary) return null;
    const value = localStorage.getItem(primary);
    if (value != null) return value;
    const aliases = APP_STORAGE_KEY_ALIASES[primary] || [];
    for (const legacyKey of aliases) {
      const legacyValue = localStorage.getItem(legacyKey);
      if (legacyValue != null) {
        localStorage.setItem(primary, legacyValue);
        return legacyValue;
      }
    }
  } catch {}
  return null;
}

function setAppStorageItem(key, value) {
  try {
    const primary = String(key || '').trim();
    if (!primary) return;
    const normalized = String(value ?? '');
    localStorage.setItem(primary, normalized);
    const aliases = APP_STORAGE_KEY_ALIASES[primary] || [];
    aliases.forEach((legacyKey) => {
      try { localStorage.setItem(legacyKey, normalized); } catch {}
    });
  } catch {}
}

window.getAppStorageItem = getAppStorageItem;
window.setAppStorageItem = setAppStorageItem;
window.APP_STORAGE_KEY_ALIASES = APP_STORAGE_KEY_ALIASES;
window.legacyAppKey = legacyAppKey;

const ROLE_CONFIG = Object.freeze({
  GM: { db: 'GM', ui: 'ГМ', aliases: ['GM', 'ГМ'] },
  Player: { db: 'Player', ui: 'Игрок', aliases: ['Player', LEGACY_ROLE_PLAYER, 'Игрок'] },
  Spectator: { db: 'Spectator', ui: 'Зритель', aliases: ['Spectator', 'Зритель', 'Наблюдатель'] }
});

function normalizeRoleKey(role) {
  const raw = String(role || '').trim();
  if (!raw) return '';
  for (const [key, cfg] of Object.entries(ROLE_CONFIG)) {
    if (cfg.aliases.includes(raw) || cfg.db === raw || cfg.ui === raw) return key;
  }
  return raw;
}

function normalizeRoleForDb(role) {
  const key = normalizeRoleKey(role);
  return ROLE_CONFIG[key]?.db || String(role || '').trim();
}

function normalizeRoleForUi(role) {
  const key = normalizeRoleKey(role);
  return ROLE_CONFIG[key]?.ui || String(role || '').trim();
}

function normalizeRoleForApp(role) {
  const key = normalizeRoleKey(role);
  return ROLE_CONFIG[key]?.db || String(role || '').trim();
}

window.normalizeRoleForDb = normalizeRoleForDb;
window.normalizeRoleForUi = normalizeRoleForUi;
window.normalizeRoleForApp = normalizeRoleForApp;

function safeGetUserName() {
  const raw = getAppStorageItem("int_user_name");
  const fromLs = (typeof raw === "string") ? raw.trim() : "";
  if (fromLs) return fromLs;

  // fallback: input on login screen (например, в новой вкладке до полной инициализации)
  const inp = document.getElementById("username");
  const fromInput = (inp && typeof inp.value === "string") ? inp.value.trim() : "";
  if (fromInput) return fromInput;

  const fromSpan = String(myNameSpan?.textContent || "").replace(/^\s*Вы:\s*/i, "").trim();
  return fromSpan || "Игрок";
}

function safeGetUserRoleDb() {
  const raw = String(getAppStorageItem("int_user_role") || myRole || "");
  return normalizeRoleForDb(raw);
}

function getCampaignOwnerKey() {
  // Устойчивый ключ владельца кампаний на этом устройстве/браузере.
  // Без Supabase Auth это самый простой способ "привязать" сохранения к ГМу
  // и позволить загружать их в любой комнате.
  const LS_KEY = "int_campaign_owner_key";
  let key = String(getAppStorageItem(LS_KEY) || "").trim();
  if (key) return key;

  // crypto.randomUUID есть почти везде, но сделаем fallback
  key = (window.crypto && typeof window.crypto.randomUUID === "function")
    ? window.crypto.randomUUID()
    : ("owner_" + Math.random().toString(16).slice(2) + "_" + Date.now());

  setAppStorageItem(LS_KEY, key);
  return key;
}


function isGM() { return normalizeRoleForApp(myRole) === 'GM'; }
function isSpectator() { return normalizeRoleForApp(myRole) === 'Spectator'; }

function applyRoleToUI() {
  const gm = isGM();
  const spectator = isSpectator();

  // ГМ-панель справа (Фазы мира + Редактирование окружения)
  const rightPanel = document.getElementById('right-panel');
  if (rightPanel && spectator) rightPanel.style.display = 'none';
  document.querySelectorAll('[data-gm-map-tool]').forEach(el => { el.hidden = !gm; });

  // GM-настройки размера карты (реальный размер поля)
  const gmBoardSettings = document.getElementById('board-settings-gm');
  if (gmBoardSettings) gmBoardSettings.style.display = gm ? '' : 'none';
  const cellFeetGmBox = document.getElementById('cell-feet-gm-box');
  if (cellFeetGmBox) cellFeetGmBox.style.display = gm ? '' : 'none';
  const cellFeetPlayerWrap = document.getElementById('cell-feet-player-wrap');
  if (cellFeetPlayerWrap) cellFeetPlayerWrap.style.display = gm ? 'none' : '';

  // На случай если блоки вынесены из right-panel — тоже прячем/показываем отдельно
  if (typeof worldPhasesBox !== "undefined" && worldPhasesBox) {
    worldPhasesBox.style.display = gm ? '' : 'none';
  }
  if (typeof envEditorBox !== "undefined" && envEditorBox) {
    envEditorBox.style.display = '';
    const mapBgControls = envEditorBox.querySelector('#map-bg-controls');
    if (mapBgControls) mapBgControls.style.display = gm ? '' : 'none';
  }
  if (gmQuickToolbar) gmQuickToolbar.style.display = spectator ? 'none' : 'flex';
  if (gmQuickPhaseBtn) gmQuickPhaseBtn.style.display = gm ? '' : 'none';
  if (gmQuickToolsBtn) gmQuickToolsBtn.style.display = spectator ? 'none' : '';
  if (gmQuickMusicBtn) gmQuickMusicBtn.style.display = spectator ? 'none' : '';
  if (gmQuickSaveBtn) gmQuickSaveBtn.style.display = gm ? '' : 'none';
  if (gmQuickMapBtn) gmQuickMapBtn.style.display = spectator ? 'none' : '';
  if (spectator || (!gm && (gmPanelPhase?.classList.contains('is-open') || gmPanelSave?.classList.contains('is-open')))) setActiveGmQuickPanel('');

  // "Управление игроками" используется всеми, кроме зрителей
  const pm = document.getElementById('player-management');
  if (pm) { pm.style.display = spectator ? 'none' : '';pm.dataset.creatorRole=gm?'gm':'player'; }

  // Зритель не видит механику бросков кубиков.
  const diceStackEl = document.getElementById('dice-stack');
  const showDice = !!currentRoomId && !spectator;
  if (diceStackEl) diceStackEl.style.display = showDice ? '' : 'none';
  if (diceViz) diceViz.style.display = showDice ? 'block' : 'none';
  window.DiceTable?.refreshControls?.();

  // Создание союзников и врагов доступно только ГМ.
  try {
    if (typeof isAllyCheckbox !== 'undefined' && isAllyCheckbox) {
      const label = isAllyCheckbox.closest('.type-item');
      if (label) label.style.display = gm ? '' : 'none';
      else isAllyCheckbox.style.display = gm ? '' : 'none';

      if (!gm) isAllyCheckbox.checked = false;
    }
  } catch {}

  try {
    if (typeof isEnemyCheckbox !== 'undefined' && isEnemyCheckbox) {
      const label = isEnemyCheckbox.closest('.type-item');
      if (label) label.style.display = gm ? '' : 'none';
      else isEnemyCheckbox.style.display = gm ? '' : 'none';

      if (!gm) isEnemyCheckbox.checked = false;
    }
  } catch {}
  refreshPlayerTypeCheckboxUi();
  // Disable GM-only buttons defensively
  const gmOnlyIds = [
    'clear-board','reset-game',
    'start-exploration','start-initiative','start-combat',
    'edit-environment','add-wall','remove-wall','create-campaign-map','campaign-maps-select',
    'open-monsters'
  ];
  gmOnlyIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.disabled = !gm;
  });

  // По запросу: кнопка "Монстры SRD" должна быть видима только для ГМ.
  const monstersBtn = document.getElementById('open-monsters');
  if (monstersBtn) monstersBtn.style.display = gm ? '' : 'none';
}

function refreshGmQuickToolbarTop() {
  if (!gmQuickToolbar) return;
  const anchor = document.getElementById('action-log-container');
  if (!anchor) return;
  const rect = anchor.getBoundingClientRect();
  const top = Math.max(90, Math.round(rect.top));
  gmQuickToolbar.style.setProperty('--gm-quick-toolbar-top', `${top}px`);
  gmQuickToolbar.style.left = 'auto';
  gmQuickToolbar.style.right = '8px';

  const toolbarRect = gmQuickToolbar.getBoundingClientRect();
  const rightPanel = document.getElementById('right-panel');
  if (rightPanel) {
    rightPanel.style.setProperty('--gm-quick-toolbar-top', `${Math.round(toolbarRect.top)}px`);
    const rightOffset = window.innerWidth<=760?6:Math.max(8,Math.round(window.innerWidth-toolbarRect.left+10));
    rightPanel.style.left = 'auto';
    rightPanel.style.right = `${rightOffset}px`;
  }
}

function setActiveGmQuickPanel(panelKey) {
  const key = String(panelKey || '').trim();
  const rightPanel = document.getElementById('right-panel');
  const pairs = [
    { key: 'phase', btn: gmQuickPhaseBtn, panel: gmPanelPhase },
    { key: 'tools', btn: gmQuickToolsBtn, panel: gmPanelTools },
    { key: 'map', btn: gmQuickMapBtn, panel: gmPanelMap },
    { key: 'music', btn: gmQuickMusicBtn, panel: gmPanelMusic },
    { key: 'save', btn: gmQuickSaveBtn, panel: gmPanelSave }
  ];

  let hasOpen = false;
  pairs.forEach(({ key: itemKey, btn, panel }) => {
    const active = !!key && itemKey === key;
    if (btn) btn.classList.toggle('is-active', active);
    if (panel) panel.classList.toggle('is-open', active);
    if (active) hasOpen = true;
  });

  if (rightPanel) {
    if (hasOpen) refreshGmQuickToolbarTop();
    rightPanel.style.display = hasOpen ? 'block' : 'none';
    rightPanel.classList.toggle('is-open', hasOpen);
    rightPanel.classList.toggle('has-map-panel', key === 'map');
    rightPanel.classList.toggle('has-tools-panel', key === 'tools');
  }
  if (gmQuickToolbar) gmQuickToolbar.classList.toggle('is-panel-open', hasOpen);
}

if (gmQuickPhaseBtn) {
  gmQuickPhaseBtn.addEventListener('click', () => {
    const active = gmQuickPhaseBtn.classList.contains('is-active');
    setActiveGmQuickPanel(active ? '' : 'phase');
  });
}

if (gmQuickMapBtn) {
  gmQuickMapBtn.addEventListener('click', () => {
    const active = gmQuickMapBtn.classList.contains('is-active');
    setActiveGmQuickPanel(active ? '' : 'map');
  });
}

if (gmQuickToolsBtn) {
  gmQuickToolsBtn.addEventListener('click', () => {
    const active = gmQuickToolsBtn.classList.contains('is-active');
    setActiveGmQuickPanel(active ? '' : 'tools');
  });
}

if (gmQuickMusicBtn) {
  gmQuickMusicBtn.addEventListener('click', () => {
    const active = gmQuickMusicBtn.classList.contains('is-active');
    setActiveGmQuickPanel(active ? '' : 'music');
  });
}

if (gmQuickSaveBtn) {
  gmQuickSaveBtn.addEventListener('click', () => {
    const active = gmQuickSaveBtn.classList.contains('is-active');
    setActiveGmQuickPanel(active ? '' : 'save');
  });
}

window.addEventListener('resize', refreshGmQuickToolbarTop);
window.addEventListener('scroll', refreshGmQuickToolbarTop, { passive: true });
setTimeout(refreshGmQuickToolbarTop, 0);

// ================== SRD MONSTERS LIBRARY (GM) ==================
let monstersLibInited = false;

function monsterSizeToTokenSize(mon) {
  const s = String(mon?.size_en || mon?.size_ru || '').toLowerCase().trim();
  // Правило размеров токена на поле:
  // средний (и меньше) = 1x1, большой = 2x2, огромный = 3x3, гигантский = 4x4.
  if (s.includes('tiny') || s.includes('крош')) return 1;
  if (s.includes('small') || s.includes('мал')) return 1;
  if (s.includes('medium') || s.includes('сред')) return 1;
  if (s.includes('large') || s.includes('бол')) return 2;
  if (s.includes('huge') || s.includes('огром') || s.includes('огр')) return 3;
  if (s.includes('gargantuan') || s.includes('гиган') || s.includes('испол') || s.includes('громад')) return 4;
  return 1;
}

function parseMonsterPrimaryNumber(raw) {
  const match = String(raw || '').match(/(\d+)/);
  return match ? Math.max(0, Math.trunc(Number(match[1]) || 0)) : 0;
}

function parseMonsterHpRoll(raw) {
  const text = String(raw || '').trim();
  const match = text.match(/\((\d+)\s*[кkхx*d]\s*(\d+)\s*([+\-−]\s*\d+)?\)/i);
  if (!match) {
    return { count: 0, sides: 0, bonus: 0, total: parseMonsterPrimaryNumber(raw) };
  }
  const count = Math.max(0, Math.trunc(Number(match[1]) || 0));
  const sides = Math.max(0, Math.trunc(Number(match[2]) || 0));
  const bonus = Math.trunc(Number(String(match[3] || '').replace(/\s+/g, '').replace('−', '-')) || 0);
  let total = Math.max(0, bonus);
  for (let i = 0; i < count; i++) total += 1 + Math.floor(Math.random() * Math.max(1, sides));
  return { count, sides, bonus, total: Math.max(0, total) };
}

function buildMonsterSheetPayload(name, mon) {
  const abilities = mon?.abilities || {};
  const hpRoll = parseMonsterHpRoll(mon?.hp);
  const stat = (key, fallback = 10) => {
    const score = Math.max(1, Math.trunc(Number(abilities?.[key]?.score) || fallback));
    return { score, modifier: Math.floor((score - 10) / 2), label: key.toUpperCase() };
  };
  return {
    parsed: {
      name: { value: name },
      appearance: {
        // Чтобы токен монстра из SRD сразу отображался картинкой на поле,
        // без необходимости открывать лист и вкладку "Токен".
        baseUrl: 'token/sheet/monstr.png',
        token: {
          mode: 'full',
          crop: { x: 50, y: 35, zoom: 140 }
        }
      },
      monster: mon,
      vitality: {
        'hp-max': { value: hpRoll.total },
        'hp-current': { value: hpRoll.total },
        'hp-temp': { value: 0 },
        ac: { value: parseMonsterPrimaryNumber(mon?.ac) },
        speed: { value: parseMonsterPrimaryNumber(mon?.speed) }
      },
      monsterHpRoll: { count: hpRoll.count, sides: hpRoll.sides, bonus: hpRoll.bonus, lastTotal: hpRoll.total },
      stats: {
        str: { ...stat('str'), label: 'Сила' },
        dex: { ...stat('dex'), label: 'Ловкость' },
        con: { ...stat('con'), label: 'Телосложение' },
        int: { ...stat('int'), label: 'Интеллект' },
        wis: { ...stat('wis'), label: 'Мудрость' },
        cha: { ...stat('cha'), label: 'Харизма' }
      }
    }
  };
}

async function ensureMonstersLibrary() {
  if (monstersLibInited) return;
  monstersLibInited = true;

  try {
    if (!window.MonstersLib) return;
    await window.MonstersLib.init({
      jsonUrl: './srd5_1_monsters_extracted.json',
      onAddToBoard: (mon) => {
        // GM only
        if (!isGM()) return;
        const name = String(mon?.name_ru || mon?.name_en || 'Монстр').trim() || 'Монстр';
        const size = monsterSizeToTokenSize(mon);
        const color = '#8b1a1a';

        // Minimal sheet payload (so the "Инфа" modal has something)
        const sheet = buildMonsterSheetPayload(name, mon);

        sendMessage({
          type: 'addPlayer',
          player: {
            name,
            color,
            size,
            isBase: false,
            isMonster: true,
            monsterId: mon?.id || null,
            sheet
          }
        });

        // UX hint: token will appear in the list; GM can place it on the grid by selecting and clicking a cell.
      }
    });
  } catch (e) {
    console.warn('MonstersLib init failed:', e);
  }
}

// ================== MAP BACKGROUND (GM) ==================
const BOARD_BG_BUCKET = 'room-board-bg';
const BOARD_BG_PREFIX = 'board-bg';
const BOARD_BG_UPLOAD_ENDPOINT = String(window.D20_CONFIG?.boardBgUploadEndpoint || window.BOARD_BG_UPLOAD_ENDPOINT || '').trim();
const BOARD_BG_MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB
const BOARD_BG_ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'video/mp4',
  'video/webm'
]);
const BOARD_BG_ALLOWED_EXTS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.mp4', '.webm'];

function sanitizeStorageName(name) {
  return String(name || 'board-bg')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    || 'board-bg';
}

function isAllowedBoardBgFile(file) {
  const type = String(file?.type || '').toLowerCase();
  const name = String(file?.name || '').toLowerCase();
  if (BOARD_BG_ALLOWED_TYPES.has(type)) return true;
  return BOARD_BG_ALLOWED_EXTS.some(ext => name.endsWith(ext));
}

async function uploadBoardBackgroundToStorage(file) {
  if (false && (!sbClient || !sbClient.storage)) {
    throw new Error('Supabase client не инициализирован.');
  }
  if (!currentRoomId) {
    throw new Error('Комната не выбрана.');
  }

  const form = new FormData();
  form.append('file', file, sanitizeStorageName(file?.name || 'board-bg'));
  form.append('roomId', String(currentRoomId || ''));
  form.append('userId', String(getAppStorageItem('int_user_id') || myId || ''));

  const resp = await fetch(BOARD_BG_UPLOAD_ENDPOINT, {
    method: 'POST',
    headers: (typeof window.getVpsAuthHeaders === 'function') ? window.getVpsAuthHeaders() : {},
    body: form,
    credentials: 'omit',
    mode: 'cors'
  });
  const payload = await resp.json().catch(() => null);
  if (!resp.ok || !payload?.ok || !payload?.url) {
    throw new Error(String(payload?.error || payload?.message || `HTTP ${resp.status}`));
  }

  return {
    url: String(payload.url || ''),
    path: String(payload.path || payload.storageKey || payload.deleteKey || ''),
    bucket: String(payload.bucket || 's3-timeweb-board-bg'),
    mime: String(file?.type || ''),
    fileName: String(payload.fileName || file?.name || 'board-bg')
  };

  const id = (crypto?.randomUUID ? crypto.randomUUID() : ('bg-' + Math.random().toString(16).slice(2)));
  const safeName = sanitizeStorageName(file?.name || 'board-bg');
  const path = `${BOARD_BG_PREFIX}/${currentRoomId}/${id}_${safeName}`;

  const up = await sbClient.storage.from(BOARD_BG_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file?.type || undefined
  });
  if (up?.error) {
    const rawMsg = String(up.error.message || up.error || '');
    if (/row-level security|violates row-level security policy/i.test(rawMsg)) {
      throw new Error('Нет прав на загрузку в Storage для bucket ' + BOARD_BG_BUCKET + '.');
    }
    throw new Error(rawMsg || String(up.error));
  }

  const pub = sbClient.storage.from(BOARD_BG_BUCKET).getPublicUrl(path);
  const publicUrl = pub?.data?.publicUrl || null;
  if (!publicUrl) {
    throw new Error('Не удалось получить public URL для подложки.');
  }

  return {
    url: publicUrl,
    path,
    bucket: BOARD_BG_BUCKET,
    mime: String(file?.type || ''),
    fileName: String(file?.name || safeName)
  };
}

async function removeBoardBackgroundFromStorage(bucket, path) {
  try {
    if (false && (!sbClient || !sbClient.storage)) return;
    const b = String(bucket || '').trim();
    const p = String(path || '').trim();
    if (!b || !p) return;
    if (b === 's3-timeweb-board-bg' || p.startsWith('room-board-bg/')) {
      const url = new URL(BOARD_BG_UPLOAD_ENDPOINT, window.location.origin);
      url.searchParams.set('path', p);
      url.searchParams.set('roomId', String(currentRoomId || ''));
      url.searchParams.set('userId', String(getAppStorageItem('int_user_id') || myId || ''));
      const resp = await fetch(url.toString(), {
        method: 'DELETE',
        headers: (typeof window.getVpsAuthHeaders === 'function') ? window.getVpsAuthHeaders() : {},
        credentials: 'omit',
        mode: 'cors'
      });
      if (!resp.ok && resp.status !== 404) {
        const payload = await resp.json().catch(() => null);
        console.warn('Board background VPS delete failed:', payload || resp.status);
      }
      return;
    }
    const rm = await sbClient.storage.from(b).remove([p]);
    if (rm?.error) {
      console.warn('Board background remove failed:', rm.error);
    }
  } catch (err) {
    console.warn('Board background remove failed:', err);
  }
}

function getCurrentBoardBackgroundMeta() {
  const st = (typeof lastState !== 'undefined' && lastState) ? lastState : null;
  return {
    bucket: String(st?.boardBgStorageBucket || '').trim(),
    path: String(st?.boardBgStoragePath || '').trim(),
    url: String(st?.boardBgUrl || st?.boardBgDataUrl || '').trim()
  };
}

if (boardBgFileInput) {
  boardBgFileInput.addEventListener('change', async (e) => {
    try {
      if (!isGM()) return;
      const file = e?.target?.files?.[0];
      if (!file) return;

      if (!isAllowedBoardBgFile(file)) {
        alert('Неподдерживаемый формат. Разрешены PNG, JPG, WEBP, GIF, SVG, MP4 и WEBM.');
        e.target.value = '';
        return;
      }

      if (file.size > BOARD_BG_MAX_FILE_SIZE) {
        alert('Файл слишком большой. Максимальный размер — 100 МБ.');
        e.target.value = '';
        return;
      }

      const prev = getCurrentBoardBackgroundMeta();
      const uploaded = await uploadBoardBackgroundToStorage(file);
      await sendMessage({
        type: 'setBoardBg',
        bgUrl: uploaded.url,
        bgStoragePath: uploaded.path,
        bgStorageBucket: uploaded.bucket,
        bgMime: uploaded.mime,
        bgFileName: uploaded.fileName,
        dataUrl: uploaded.url
      });

      if (prev.path && prev.path !== uploaded.path && prev.bucket) {
        await removeBoardBackgroundFromStorage(prev.bucket, prev.path);
      }

      e.target.value = '';
    } catch (err) {
      console.error(err);
      alert('Не удалось загрузить подложку: ' + (err?.message || err));
      try { e.target.value = ''; } catch {}
    }
  });
}

if (boardBgClearBtn) {
  boardBgClearBtn.addEventListener('click', async () => {
    if (!isGM()) return;
    const prev = getCurrentBoardBackgroundMeta();
    await sendMessage({ type: 'clearBoardBg' });
    if (prev.path && prev.bucket) {
      await removeBoardBackgroundFromStorage(prev.bucket, prev.path);
    }
  });
}

// Подложка по ссылке (https://...jpg/png/gif/webp/mp4/webm)
if (boardBgUrlApplyBtn) {
  boardBgUrlApplyBtn.addEventListener('click', async () => {
    if (!isGM()) return;
    const url = String(boardBgUrlInput?.value || "").trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      alert("Ссылка должна начинаться с http(s)://");
      return;
    }
    const prev = getCurrentBoardBackgroundMeta();
    await sendMessage({ type: 'setBoardBg', bgUrl: url, dataUrl: url, bgStoragePath: null, bgStorageBucket: null });
    if (prev.path && prev.bucket) {
      await removeBoardBackgroundFromStorage(prev.bucket, prev.path);
    }
  });
}

// Прозрачность клеток/стен (0% = как обычно, 100% = невидимо)
function pctToAlpha(pct) {
  const p = Math.max(0, Math.min(100, Number(pct) || 0));
  return 1 - (p / 100);
}

if (gridOpacityInput) {
  const onGrid = async () => {
    if (!isGM()) return;
    const pct = Number(gridOpacityInput.value) || 0;
    if (gridOpacityVal) gridOpacityVal.textContent = `${pct}%`;
    await sendMessage({ type: 'setGridAlpha', alpha: pctToAlpha(pct) });
  };
  gridOpacityInput.addEventListener('input', () => {
    const pct = Number(gridOpacityInput.value) || 0;
    if (gridOpacityVal) gridOpacityVal.textContent = `${pct}%`;
  });
  gridOpacityInput.addEventListener('change', onGrid);
}

if (wallOpacityInput) {
  const onWall = async () => {
    if (!isGM()) return;
    const pct = Number(wallOpacityInput.value) || 0;
    if (wallOpacityVal) wallOpacityVal.textContent = `${pct}%`;
    await sendMessage({ type: 'setWallAlpha', alpha: pctToAlpha(pct) });
  };
  wallOpacityInput.addEventListener('input', () => {
    const pct = Number(wallOpacityInput.value) || 0;
    if (wallOpacityVal) wallOpacityVal.textContent = `${pct}%`;
  });
  wallOpacityInput.addEventListener('change', onWall);
}

function applyBoardBackgroundToDom(state) {
  // гарантируем наличие слоя подложки (на случай старого HTML)
  let bg = boardBgEl || document.getElementById('board-bg');
  if (!bg && board) {
    bg = document.createElement('div');
    bg.id = 'board-bg';
    bg.setAttribute('aria-hidden', 'true');
    board.prepend(bg);
  }

  if (!bg || !board) return;

  const bgUrl = state?.boardBgUrl || state?.boardBgDataUrl || null;
  const cssBgUrl = bgUrl ? String(bgUrl).replace(/\\/g, '\\\\').replace(/"/g, '\\"') : '';
  bg.style.backgroundImage = cssBgUrl ? `url("${cssBgUrl}")` : 'none';

  // Важно: размеры берем из актуального состояния, а не из глобальных переменных
  const bw = Number(state?.boardWidth) || 10;
  const bh = Number(state?.boardHeight) || 10;
  bg.style.width = `${bw * 50}px`;
  bg.style.height = `${bh * 50}px`;
  board.classList.toggle('has-bg', !!bgUrl);
}

function clamp01(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return 0;
  return Math.max(0, Math.min(1, x));
}

function applyOpacityToDom(state) {
  if (!board) return;
  const gridA = (state && typeof state.gridAlpha !== "undefined") ? clamp01(state.gridAlpha) : null;
  const wallA = (state && typeof state.wallAlpha !== "undefined") ? clamp01(state.wallAlpha) : null;

  if (gridA === null) board.style.removeProperty('--grid-alpha');
  else board.style.setProperty('--grid-alpha', String(gridA));

  if (wallA === null) board.style.removeProperty('--wall-alpha');
  else board.style.setProperty('--wall-alpha', String(wallA));

  // sync UI (percent where 0% = fully visible, 100% = invisible)
  const toPct = (a) => Math.round((1 - clamp01(a)) * 100);
  if (gridOpacityInput) gridOpacityInput.value = String(gridA === null ? 0 : toPct(gridA));
  if (gridOpacityVal) gridOpacityVal.textContent = `${gridA === null ? 0 : toPct(gridA)}%`;

  if (wallOpacityInput) wallOpacityInput.value = String(wallA === null ? 0 : toPct(wallA));
  if (wallOpacityVal) wallOpacityVal.textContent = `${wallA === null ? 0 : toPct(wallA)}%`;
}


// ================== CAMPAIGN MAPS UI HOOKS (GM) ==================
// Основное управление картами/разделами теперь находится в controlbox.js (окно «Параметры»).
// Здесь — только безопасное обновление подписи активной карты и синхронизация с ControlBox.
function updateCampaignMapsUI(state) {
  try {
    const st = ensureStateHasMaps(state);
    const active = getActiveMap(st);
    const nameSpan = document.getElementById('campaign-active-map-name');
    if (nameSpan) nameSpan.textContent = active?.name || '—';

    // Старый селект оставлен скрытым для совместимости
    const sel = document.getElementById('campaign-maps-select');
    if (sel && sel.tagName === 'SELECT') {
      const maps = Array.isArray(st.maps) ? st.maps : [];
      sel.innerHTML = '';
      maps.forEach((m, idx) => {
        const opt = document.createElement('option');
        opt.value = String(m.id);
        opt.textContent = m.name || `Карта ${idx + 1}`;
        sel.appendChild(opt);
      });
      sel.value = String(st.currentMapId || (maps[0]?.id || ''));
    }

    // Если controlbox открыт — обновляем его список
    try { window.ControlBox?.updateCampaignParams?.(st); } catch {}
  } catch {}
}
let currentRoomId = null;

let heartbeatTimer = null;
let membersPollTimer = null;
let roomChatSyncTimer = null;
let roomChatChannel = null;
let lastRoomActivityMs = 0;
let roomActivityListenersAttached = false;
const ROOM_IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 минут бездействия в комнате

function markRoomActivity() {
  if (!currentRoomId) return;
  lastRoomActivityMs = Date.now();
}

function onRoomActivityEvent() {
  markRoomActivity();
}

function attachRoomActivityListeners() {
  if (roomActivityListenersAttached) return;
  roomActivityListenersAttached = true;
  window.addEventListener('pointerdown', onRoomActivityEvent, { passive: true });
  window.addEventListener('keydown', onRoomActivityEvent, { passive: true });
  window.addEventListener('wheel', onRoomActivityEvent, { passive: true });
  window.addEventListener('touchstart', onRoomActivityEvent, { passive: true });
}

function detachRoomActivityListeners() {
  if (!roomActivityListenersAttached) return;
  roomActivityListenersAttached = false;
  window.removeEventListener('pointerdown', onRoomActivityEvent);
  window.removeEventListener('keydown', onRoomActivityEvent);
  window.removeEventListener('wheel', onRoomActivityEvent);
  window.removeEventListener('touchstart', onRoomActivityEvent);
}

async function handleRoomPresenceFailure(reason) {
  const rid = String(currentRoomId || '').trim();
  if (reason === 'idle-timeout' && rid && myId) {
    try {
      const sent = window.sendWsEnvelope?.({ type: 'leaveRoom', roomId: rid }, { optimisticApplied: true });
      if (!sent && typeof window.vpsApi === 'function') {
        await window.vpsApi(`/rooms/${encodeURIComponent(rid)}/leave`, {
          method: 'POST',
          body: { userId: myId }
        });
      }
    } catch (e) {
      console.warn('[heartbeat] idle leave failed', e);
    }
  }

  try { stopHeartbeat(); } catch {}
  try { stopMembersPolling(); } catch {}
  try { await stopSupabaseRealtimeChannels?.(); } catch {}
  try { window.stopRoomChatSync?.(); } catch {}
  currentRoomId = null;

  const title = reason === 'idle-timeout' ? 'Отключение за бездействие' : 'Комната недоступна';
  const text = reason === 'idle-timeout'
    ? 'Вы были отключены от комнаты: 30 минут бездействия.'
    : 'Комната была закрыта или удалена. Вы возвращены в таверну.';

  try {
    Promise.resolve(window.returnToTavernFromRoom?.({ skipMemberCleanup: true })).finally(() => {
      try { window.showRoomAccessPopup?.(text, title); } catch {}
    });
  } catch (e) {
    console.warn('[heartbeat] returnToTavernFromRoom failed', e);
  }
}

function startHeartbeat() {
  stopHeartbeat();
  if (!sbClient || !currentRoomId || !myId) return;

  markRoomActivity();
  attachRoomActivityListeners();
  updateLastSeen();
  heartbeatTimer = setInterval(updateLastSeen, 60_000); // раз в минуту
}

function startMembersPolling() {
  stopMembersPolling();
  if (!sbClient || !currentRoomId) return;
  // страховка на случай, если realtime-уведомления временно не приходят
  membersPollTimer = setInterval(() => {
    if (!currentRoomId) return;
    refreshRoomMembers(currentRoomId);
  }, 30_000);
}

function stopMembersPolling() {
  if (membersPollTimer) {
    clearInterval(membersPollTimer);
    membersPollTimer = null;
  }
}

function stopHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
  detachRoomActivityListeners();
}

async function updateLastSeen() {
  try {
    if (!currentRoomId || !myId) return;

    const nowMs = Date.now();
    if (!lastRoomActivityMs) lastRoomActivityMs = nowMs;
    const idleMs = nowMs - lastRoomActivityMs;
    if (idleMs >= ROOM_IDLE_TIMEOUT_MS) {
      await handleRoomPresenceFailure('idle-timeout');
      return;
    }

    const sent = window.sendWsEnvelope?.({ type: 'presenceTouch', roomId: currentRoomId }, { optimisticApplied: true });
    if (!sent && typeof window.vpsApi === 'function') {
      await window.vpsApi(`/rooms/${encodeURIComponent(currentRoomId)}/touch`, {
        method: 'POST',
        body: { userId: myId }
      });
    }
    return;

    const ts = new Date(lastRoomActivityMs).toISOString();

    // Важно: не трогаем name/role на каждом тике — иначе 2 вкладки могут перезаписать имя.
    const { data, error } = await sbClient
      .from("room_members")
      .update({ last_seen: ts })
      .eq("room_id", currentRoomId)
      .eq("user_id", myId)
      .select("room_id");

    if (error) {
      if (String(error?.code || '') === '23503') {
        await handleRoomPresenceFailure('room-missing');
        return;
      }
      throw error;
    }

    // Если записи нет (например, её подчистил cleanup) — восстановим.
    if (!data || (Array.isArray(data) && data.length === 0)) {
      const { error: upErr } = await sbClient
        .from("room_members")
        .upsert({
          room_id: currentRoomId,
          user_id: myId,
          name: safeGetUserName(),
          role: safeGetUserRoleDb(),
          last_seen: ts
        }, { onConflict: 'room_id,user_id' });
      if (upErr) {
        if (String(upErr?.code || '') === '23503') {
          await handleRoomPresenceFailure('room-missing');
          return;
        }
        throw upErr;
      }
    }
  } catch (e) {
    console.warn('[heartbeat] updateLastSeen failed', e);
  }
}

// Останавливаем heartbeat при закрытии вкладки (но это не "выход из комнаты" — просто прекращаем пинг)
window.addEventListener("beforeunload", () => {
  stopHeartbeat();
  stopMembersPolling();
});

let players = [];
let lastState = null;
let boardWidth = parseInt(boardWidthInput.value, 10) || 10;
let boardHeight = parseInt(boardHeightInput.value, 10) || 10;

let selectedPlayer = null;
let editEnvironment = false;
let wallMode = null;
let mouseDown = false;

const playerElements = new Map();
const hpBarElements = new Map(); // playerId -> hp bar element (absolute on board)
let finishInitiativeSent = false;

// users map (ownerId -> {name, role}) — только подключённые сейчас
const usersById = new Map();
// стабильный порядок пользователей (по времени подключения): запоминаем первый приход
// и больше не удаляем из порядка даже если polling один раз "мигнул".
// Это делает список "Пользователи и персонажи" полностью статичным.
let usersOrder = []; // array of userId (master order)
// чтобы порядок был стабильным, но при реальном выходе из комнаты пользователь исчезал из списка
// и при повторном входе становился "последним" в своей группе.
const userMissingTicks = new Map(); // userId -> missing polls count

// ================== JOIN GAME ==================
let loginSubmitInFlight = false;

async function submitLobbyLogin(event) {
  event?.preventDefault();
  if (loginSubmitInFlight) return;
  loginSubmitInFlight = true;
  if (joinBtn) { joinBtn.disabled = true; joinBtn.textContent = 'Входим…'; joinBtn.setAttribute('aria-busy', 'true'); }
  loginError.textContent = '';
  usernameInput.removeAttribute('aria-invalid');
  try {
  const name = usernameInput.value.trim();
  const role = '';

  if (!name) {
    loginError.textContent = "Введите имя";
    usernameInput.setAttribute('aria-invalid', 'true');
    usernameInput.focus();
    return;
  }
  if (name.length < 2 || name.length > 20) {
    loginError.textContent = "Имя должно содержать от 2 до 20 символов";
    usernameInput.setAttribute('aria-invalid', 'true');
    usernameInput.focus();
    return;
  }

  // ===== Supabase init (GitHub Pages) =====
  if (!window.supabase || !window.SUPABASE_URL || !window.SUPABASE_ANON_KEY) {
    loginError.textContent = "Supabase не настроен. Проверьте client/app-config.js";
    return;
  }

if (!sbClient) sbClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  
  let session = null;
  try {
    if (typeof window.ensureVpsSession === 'function') {
      session = await window.ensureVpsSession(name);
    }
  } catch (error) {
    loginError.textContent = String(error?.message || 'VPS session failed');
    return;
  }

  // stable identity (server-issued anonymous session, does not depend on nickname)
  const savedUserId = getAppStorageItem("int_user_id") || "";
  const userId = String(session?.userId || savedUserId || "");
  if (!userId) {
    loginError.textContent = "VPS session did not return userId";
    return;
  }

  setAppStorageItem("int_user_id", String(userId));
  setAppStorageItem("int_user_name", String(name));
  // Роль выбирается при входе в комнату
  setAppStorageItem("int_user_role", "");

  // In Supabase-MVP our "myId" is stable localStorage userId
  try { lobbyAmbientAudio.nudgeFromGesture?.(); } catch {}
  handleMessage({ type: "registered", id: userId, name, role: '' });

  } finally {
    loginSubmitInFlight = false;
    if (joinBtn) { joinBtn.disabled = false; joinBtn.textContent = 'Войти в таверну'; joinBtn.removeAttribute('aria-busy'); }
  }
}
const lobbyLoginForm = document.getElementById('lobby-login-form');
if (lobbyLoginForm) lobbyLoginForm.addEventListener('submit', submitLobbyLogin);
else joinBtn.addEventListener('click', submitLobbyLogin);
