  // ================== UI STATE (tab/scroll/anti-jump) ==================
  function getUiState(playerId) {
    if (!playerId) return { activeTab: "basic", scrollTopByTab: {}, lastInteractAt: 0 };
    if (!uiStateByPlayerId.has(playerId)) {
      uiStateByPlayerId.set(playerId, { activeTab: "basic", scrollTopByTab: {}, lastInteractAt: 0 });
    }
    return uiStateByPlayerId.get(playerId);
  }

  function getSheetScrollElement(root) {
    return root?.id === 'sheet-content' && root.firstElementChild?.classList.contains('monster-sheet')
      ? root : root?.querySelector?.('#sheet-main');
  }

  function captureUiStateFromDom(player, root = sheetContent) {
    if (!player?.id) return;
    if (String(root?.dataset?.sheetPlayerId || '') !== String(player.id)) return;
    const st = getUiState(player.id);

    // Prefer DOM (current active sidebar tab) — protects against "tab jumping" on state updates
    // when player object is reconstructed without _activeSheetTab.
    let domTab = null;
    try {
      const activeBtn = root?.querySelector?.('.sheet-tab.active[data-tab], .monster-sidebar__btn.active[data-monster-tab]');
      domTab = activeBtn ? String(activeBtn.getAttribute('data-tab') || activeBtn.getAttribute('data-monster-tab') || '') : null;
    } catch { domTab = null; }

    const activeTab = (domTab && domTab.trim()) ? domTab : (st.activeTab || "basic");
    st.activeTab = activeTab;
    player._activeSheetTab = activeTab;

    const main = getSheetScrollElement(root);
    if (main) {
      st.scrollTopByTab[activeTab] = main.scrollTop || 0;
    }
  }

  function restoreUiStateToDom(player, root = sheetContent) {
    if (!player?.id) return;
    const st = getUiState(player.id);
    const activeTab = st.activeTab || "basic";
    const main = getSheetScrollElement(root);
    if (main) main.scrollTop = st.scrollTopByTab?.[activeTab] || 0;
  }

  function markModalInteracted(playerId) {
    if (!playerId) return;
    const st = getUiState(playerId);
    st.lastInteractAt = Date.now();
  }

  function isModalBusy(playerId) {
    if (!sheetModal || sheetModal.classList.contains('hidden')) return false;
    const activeEl = document.activeElement;
    if (activeEl && sheetModal.contains(activeEl)) return true;
    // If equipment overlay is open, treat it as part of sheet interactions.
    try {
      const overlay = document.querySelector('.equip-overlay');
      if (overlay && activeEl && overlay.contains(activeEl)) return true;
    } catch {}
    const st = getUiState(playerId);
    // Wider window so network round-trips don't cause "tab jumping" while editing.
    return (Date.now() - (st.lastInteractAt || 0)) < 2500;
  }

  // ================== SHEET PARSER (Charbox/LSS) ==================
  function parseCharboxFileText(fileText) {
    const outer = JSON.parse(fileText);

    // Charbox LSS: outer.data — строка JSON
    let inner = null;
    if (outer && typeof outer.data === 'string') {
      try { inner = JSON.parse(outer.data); } catch { inner = null; }
    }

    const parsed = normalizeImportedSheet(inner || outer, outer);

    return {
      source: "charbox",
      importedAt: Date.now(),
      raw: outer,
      parsed
    };
  }

  // Нормализация импортируемых .json (Long Story Short / Charbox):
  // - перенос legacy-полей в поля текущего UI
  // - санация поломанных модификаторов характеристик
  function normalizeImportedSheet(sheetLike, outerRaw = null) {
    const sheet = (sheetLike && typeof sheetLike === 'object')
      ? JSON.parse(JSON.stringify(sheetLike))
      : createEmptySheet("-");

    if (!sheet.info || typeof sheet.info !== 'object') sheet.info = {};
    if (!sheet.notes || typeof sheet.notes !== 'object') sheet.notes = {};
    if (!sheet.notes.details || typeof sheet.notes.details !== 'object') sheet.notes.details = {};
    if (!Array.isArray(sheet.notes.entries)) sheet.notes.entries = [];
    if (!sheet.personality || typeof sheet.personality !== 'object') sheet.personality = {};
    if (!sheet.vitality || typeof sheet.vitality !== 'object') sheet.vitality = {};
    if (!sheet.stats || typeof sheet.stats !== 'object') sheet.stats = {};

    // Legacy Long Story Short: info.charSubclass -> info.classArchetype
    if (!sheet.info.classArchetype && sheet.info.charSubclass) {
      sheet.info.classArchetype = sheet.info.charSubclass;
    }

    // Legacy Long Story Short: subInfo.* -> notes.details.*
    const subInfo = (sheet.subInfo && typeof sheet.subInfo === 'object') ? sheet.subInfo : null;
    if (subInfo) {
      const map = {
        age: "age",
        height: "height",
        weight: "weight",
        eyes: "eyes",
        skin: "skin",
        hair: "hair"
      };
      Object.entries(map).forEach(([legacyKey, modernKey]) => {
        if (!sheet.notes.details[modernKey] && subInfo[legacyKey]) {
          sheet.notes.details[modernKey] = subInfo[legacyKey];
        }
      });
    }

    const tiptapToText = (doc) => {
      if (!doc || typeof doc !== 'object' || !Array.isArray(doc.content)) return "";
      const lines = [];
      const walk = (node, acc) => {
        if (!node || typeof node !== 'object') return;
        if (node.type === 'text') { acc.push(String(node.text || '')); return; }
        if (Array.isArray(node.content)) node.content.forEach((ch) => walk(ch, acc));
      };
      doc.content.forEach((block) => {
        const acc = [];
        walk(block, acc);
        const line = acc.join('').trim();
        if (line) lines.push(line);
      });
      return lines.join('\n').trim();
    };

    const decodeHtmlEntities = (value) => String(value || '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#039;/gi, "'")
      .replace(/&apos;/gi, "'")
      .replace(/&#(\d+);/g, (_, code) => {
        const n = Number(code);
        return Number.isFinite(n) ? String.fromCharCode(n) : _;
      })
      .replace(/&#x([0-9a-f]+);/gi, (_, code) => {
        const n = parseInt(code, 16);
        return Number.isFinite(n) ? String.fromCharCode(n) : _;
      });

    const plainTextFromString = (value) => {
      let text = String(value || '');
      const hasHtmlTags = /<\/?[a-z][\s\S]*?>/i.test(text);
      if (hasHtmlTags) {
        text = text
          .replace(/\r\n?/g, '\n')
          .replace(/<\s*br\s*\/?>/gi, '\n')
          .replace(/<\s*li\b[^>]*>/gi, '- ')
          .replace(/<\/\s*(p|div|li|h[1-6]|tr|section|article|blockquote)\s*>/gi, '\n')
          .replace(/<[^>]+>/g, '');
      }
      return decodeHtmlEntities(text)
        .split('\n')
        .map((line) => line.replace(/[ \t]+/g, ' ').trim())
        .filter(Boolean)
        .join('\n')
        .trim();
    };

    const textNodeToString = (node) => {
      if (node == null) return "";
      if (typeof node === 'string') return plainTextFromString(node);
      if (typeof node === 'number' || typeof node === 'boolean') return String(node);
      if (typeof node !== 'object') return "";
      if (typeof node.value === 'string') return plainTextFromString(node.value);
      if (node.value && typeof node.value === 'object' && node.value.type === 'doc' && Array.isArray(node.value.content)) {
        return tiptapToText(node.value);
      }
      if (node.value && typeof node.value === 'object' && node.value.data) {
        if (typeof node.value.data === 'string') return plainTextFromString(node.value.data);
        return tiptapToText(node.value.data);
      }
      if (node.type === 'doc' && Array.isArray(node.content)) return tiptapToText(node);
      if (typeof node.data === 'string') return plainTextFromString(node.data);
      if (node.data && typeof node.data === 'object') return tiptapToText(node.data);
      return "";
    };

    const textObj = (sheet.text && typeof sheet.text === 'object') ? sheet.text : {};
    const textEntries = Object.entries(textObj);
    const findTextByKeyHints = (hints = []) => {
      const hit = textEntries.find(([k, v]) => {
        const key = String(k || '').toLowerCase();
        if (!hints.some(h => key.includes(h))) return false;
        return !!textNodeToString(v);
      });
      return hit ? textNodeToString(hit[1]) : "";
    };

    const pickFirstNonEmpty = (...vals) => {
      for (const val of vals) {
        const t = textNodeToString(val);
        if (t) return t;
      }
      return "";
    };

    const harvested = [];
    const harvestText = (node, path = "", depth = 0) => {
      if (depth > 7 || node == null) return;
      if (typeof node === 'string') {
        const t = node.trim();
        if (t) harvested.push({ path, text: t });
        return;
      }
      if (typeof node !== 'object') return;

      const fromNode = textNodeToString(node);
      if (fromNode) harvested.push({ path, text: fromNode });

      if (Array.isArray(node)) {
        node.forEach((item, i) => harvestText(item, `${path}[${i}]`, depth + 1));
        return;
      }

      Object.entries(node).forEach(([k, v]) => {
        const next = path ? `${path}.${k}` : String(k || '');
        harvestText(v, next, depth + 1);
      });
    };
    harvestText(textObj, "text");
    if (outerRaw && typeof outerRaw === 'object') harvestText(outerRaw, "outer");

    const findHarvestedByHints = (hints = []) => {
      const hit = harvested.find((x) => {
        const p = String(x?.path || '').toLowerCase();
        return hints.some(h => p.includes(h)) && String(x?.text || '').trim();
      });
      return hit ? String(hit.text || '').trim() : "";
    };

    // Импорт заметок/личности из legacy-ключей text.* (если в personality/notes пусто).
    const personalityMap = {
      backstory: ['backstory', 'background', 'bio', 'history', 'story', 'предыст'],
      allies: ['allies', 'contacts', 'союз'],
      traits: ['personality', 'personalitytrait', 'personality_trait', 'charactertrait', 'character_trait', 'характер', 'личность'],
      ideals: ['ideals', 'идеал'],
      bonds: ['bonds', 'привязан'],
      flaws: ['flaws', 'weakness', 'слабост', 'недостат']
    };
    Object.entries(personalityMap).forEach(([field, hints]) => {
      const cur = textNodeToString(sheet.personality?.[field]);
      if (cur) return;
      const val = pickFirstNonEmpty(
        sheet[field],
        sheet?.info?.[field],
        field === 'traits' ? sheet.personality : null,
        findTextByKeyHints(hints),
        findHarvestedByHints(hints)
      );
      if (!val) return;
      if (!sheet.personality[field] || typeof sheet.personality[field] !== 'object') sheet.personality[field] = {};
      sheet.personality[field].value = val;
    });

    // Перенос заметок в новый формат notes.entries.
    if (!sheet.notes.entries.length) {
      const noteCandidates = [];
      const seenNoteText = new Set();

      textEntries
        .filter(([k]) => {
          const key = String(k || '').toLowerCase();
          if (!/(note|замет)/i.test(key)) return false;
          if (/spell|inventory|prof|appearance/i.test(key)) return false;
          return true;
        })
        .map(([k, v]) => ({ key: String(k || ''), text: textNodeToString(v) }))
        .filter(x => x.text)
        .forEach((x) => {
          const key = `${x.key}@@${x.text}`;
          if (seenNoteText.has(key)) return;
          seenNoteText.add(key);
          noteCandidates.push(x);
        });

      harvested
        .filter((x) => {
          const p = String(x?.path || '').toLowerCase();
          if (!/(note|замет)/i.test(p)) return false;
          if (/spell|inventory|prof|appearance/i.test(p)) return false;
          return !!String(x?.text || '').trim();
        })
        .forEach((x) => {
          const key = `${x.path}@@${x.text}`;
          if (seenNoteText.has(key)) return;
          seenNoteText.add(key);
          noteCandidates.push({ key: String(x.path || 'note'), text: String(x.text || '').trim() });
        });

      sheet.notes.entries = noteCandidates.map((x, idx) => ({
        title: x.key || `Заметка-${idx + 1}`,
        text: x.text,
        collapsed: true
      }));
    }

    // Автозаполнение "Языков" из импортированного файла.
    const currentLangs = Array.isArray(sheet?.info?.languagesLearned) ? sheet.info.languagesLearned : [];
    if (!currentLangs.length) {
      const profText = pickFirstNonEmpty(
        textObj?.profPlain,
        textObj?.prof,
        findTextByKeyHints(['language', 'язык', 'языки']),
        findHarvestedByHints(['language', 'язык', 'языки'])
      );
      const m = profText.match(/(?:знание\s+языков|языки)\s*:\s*([^\n\r]+)/i);
      const rawList = (m ? m[1] : profText)
        .split(/[;,]/g)
        .map(s => s.trim())
        .filter(Boolean)
        .filter(s => !/^(языки|знание\s+языков)$/i.test(s));

      if (rawList.length) {
        if (!sheet.info || typeof sheet.info !== 'object') sheet.info = {};
        sheet.info.languagesLearned = rawList.map((name) => ({
          id: String(name).toLowerCase().replace(/\s+/g, '_').replace(/[^\p{L}\p{N}_-]+/gu, ''),
          name: String(name),
          typical: "",
          script: "",
          category: ""
        }));
      }
    }

    // Legacy death saves format -> current deathSaves object
    const hasLegacyDeath = (
      sheet.vitality.isDying !== undefined ||
      sheet.vitality.deathFails !== undefined ||
      sheet.vitality.deathSuccesses !== undefined
    );
    if (hasLegacyDeath && (!sheet.vitality.deathSaves || typeof sheet.vitality.deathSaves !== 'object')) {
      sheet.vitality.deathSaves = {
        success: Math.max(0, Math.min(3, safeInt(sheet.vitality.deathSuccesses, 0))),
        fail: Math.max(0, Math.min(3, safeInt(sheet.vitality.deathFails, 0))),
        stabilized: false,
        lastRoll: null,
        lastOutcome: ""
      };
    }

    // В импортируемых файлах иногда некорректные stats.*.modifier/check.
    // modifier всегда считаем от score по правилам D&D 5e.
    // check в этом UI — это уровень 0/1/2, поэтому невалидные legacy-значения сбрасываем в 0.
    const statKeys = ["str","dex","con","int","wis","cha"];
    statKeys.forEach((k) => {
      if (!sheet.stats[k] || typeof sheet.stats[k] !== 'object') sheet.stats[k] = {};
      const score = safeInt(sheet.stats[k].score, 10);
      sheet.stats[k].score = score;
      sheet.stats[k].modifier = scoreToModifier(score);

      const check = safeInt(sheet.stats[k].check, 0);
      if (check !== 0 && check !== 1 && check !== 2) sheet.stats[k].check = 0;
    });

    return sheet;
  }

  // ================== TIPTAP DOC PARSING ==================
  function tiptapToPlainLines(doc) {
    if (!doc || typeof doc !== "object") return [];
    const root = doc?.content;
    if (!Array.isArray(root)) return [];
    const lines = [];

    function walkNode(node, acc) {
      if (!node || typeof node !== "object") return acc;
      if (node.type === "text") {
        acc.push(String(node.text || ""));
        return acc;
      }
      if (Array.isArray(node.content)) {
        node.content.forEach(ch => walkNode(ch, acc));
      }
      return acc;
    }

    for (const block of root) {
      if (!block) continue;
      if (block.type === "paragraph") {
        const acc = [];
        walkNode(block, acc);
        const line = acc.join("").trim();
        if (line) lines.push(line);
      }
    }
    return lines;
  }

  function parseSpellsFromTiptap(doc) {
    if (!doc || typeof doc !== "object") return [];
    const root = doc?.content;
    if (!Array.isArray(root)) return [];
    const items = [];

    function walk(node, state) {
      if (!node || typeof node !== "object") return;
      if (node.type === "text") {
        const text = String(node.text || "").trim();
        if (!text) return;

        let href = null;
        if (Array.isArray(node.marks)) {
          const link = node.marks.find(m => m?.type === "link" && m?.attrs?.href);
          if (link) href = link.attrs.href;
        }
        state.parts.push({ text, href });
        return;
      }
      if (Array.isArray(node.content)) node.content.forEach(ch => walk(ch, state));
    }

    for (const block of root) {
      if (!block) continue;
      if (block.type === "paragraph") {
        const state = { parts: [] };
        walk(block, state);
        const combinedText = state.parts.map(p => p.text).join("").trim();
        if (combinedText) {
          const href = state.parts.find(p => p.href)?.href || null;
          items.push({ text: combinedText, href });
        }
      }
    }
    return items;
  }

  // ================== PLAIN SPELLS PARSING (для ручного редактирования) ==================
  function parseSpellsFromPlain(text) {
    if (typeof text !== "string") return [];

    const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const out = [];

    for (const line of lines) {
      // поддерживаем форматы:
      // 1) "Название | https://..."
      // 2) "Название https://..."
      // 3) "https://..."
      let t = line;
      let href = null;

      const partsPipe = t.split("|").map(s => s.trim()).filter(Boolean);
      if (partsPipe.length >= 2 && /^(https?:\/\/|manual:|srd:\/\/)/i.test(partsPipe[1])) {
        t = partsPipe[0];
        href = partsPipe[1];
      } else {
        const m = t.match(/((?:https?:\/\/|srd:\/\/)[^\s]+)\s*$/i);
        if (m) {
          href = m[1];
          t = t.replace(m[1], "").trim();
        } else if (/^https?:\/\//i.test(t)) {
          href = t;
          t = t;
        } else if (/^srd:\/\//i.test(t)) {
          href = t;
          t = t;
        }
      }

      out.push({ text: t || line, href: href || null });
    }

    return out;
  }

  // ================== MANUAL SHEET DEFAULT ==================
  function createEmptySheet(fallbackName = "-") {
    return {
      name: { value: fallbackName },
      info: {
        charClass: { value: "" },
        classArchetype: { value: "" },
        level: { value: 1 },
        race: { value: "" },
        raceArchetype: { value: "" },
        languagesLearned: [],
        background: { value: "" },
        alignment: { value: "" }
      },
      vitality: {
        "hp-max": { value: 0 },
        "hp-current": { value: 0 },
        "hp-temp": { value: 0 },
        ac: { value: 0 },
        speed: { value: 0 },
        deathSaves: {
          success: 0,
          fail: 0,
          stabilized: false,
          lastRoll: null,
          lastOutcome: ""
        }
      },
      proficiency: 0,
      inspiration: 0,
      exhaustion: 0,
      conditions: "",
      conditionsList: [],
      stats: {
        str: { score: 10, modifier: 0, label: "Сила", check: 0 },
        dex: { score: 10, modifier: 0, label: "Ловкость", check: 0 },
        con: { score: 10, modifier: 0, label: "Телосложение", check: 0 },
        int: { score: 10, modifier: 0, label: "Интеллект", check: 0 },
        wis: { score: 10, modifier: 0, label: "Мудрость", check: 0 },
        cha: { score: 10, modifier: 0, label: "Харизма", check: 0 }
      },
      saves: {
        str: { isProf: false, bonus: 0 },
        dex: { isProf: false, bonus: 0 },
        con: { isProf: false, bonus: 0 },
        int: { isProf: false, bonus: 0 },
        wis: { isProf: false, bonus: 0 },
        cha: { isProf: false, bonus: 0 }
      },
      // Навыки должны существовать даже до загрузки .json (всё по 0)
      skills: {
        // STR
        athletics: { label: "Атлетика", baseStat: "str", isProf: 0, bonus: 0 },
        // DEX
        acrobatics: { label: "Акробатика", baseStat: "dex", isProf: 0, bonus: 0 },
        "sleight of hand": { label: "Ловкость рук", baseStat: "dex", isProf: 0, bonus: 0 },
        stealth: { label: "Скрытность", baseStat: "dex", isProf: 0, bonus: 0 },
        // INT
        arcana: { label: "Магия", baseStat: "int", isProf: 0, bonus: 0 },
        history: { label: "История", baseStat: "int", isProf: 0, bonus: 0 },
        investigation: { label: "Анализ", baseStat: "int", isProf: 0, bonus: 0 },
        nature: { label: "Природа", baseStat: "int", isProf: 0, bonus: 0 },
        religion: { label: "Религия", baseStat: "int", isProf: 0, bonus: 0 },
        // WIS
        "animal handling": { label: "Уход за животными", baseStat: "wis", isProf: 0, bonus: 0 },
        insight: { label: "Проницательность", baseStat: "wis", isProf: 0, bonus: 0 },
        medicine: { label: "Медицина", baseStat: "wis", isProf: 0, bonus: 0 },
        perception: { label: "Восприятие", baseStat: "wis", isProf: 0, bonus: 0 },
        survival: { label: "Выживание", baseStat: "wis", isProf: 0, bonus: 0 },
        // CHA
        deception: { label: "Обман", baseStat: "cha", isProf: 0, bonus: 0 },
        intimidation: { label: "Запугивание", baseStat: "cha", isProf: 0, bonus: 0 },
        performance: { label: "Выступление", baseStat: "cha", isProf: 0, bonus: 0 },
        persuasion: { label: "Убеждение", baseStat: "cha", isProf: 0, bonus: 0 }
      },
      bonusesSkills: {},
      bonusesStats: {},
      spellsInfo: {
        base: { code: "" },
        save: { customModifier: "" },
        mod: { customModifier: "" }
      },
      spells: {},
      spellActions: {},
      personality: {
        backstory: { value: "" },
        allies: { value: "" },
        traits: { value: "" },
        ideals: { value: "" },
        bonds: { value: "" },
        flaws: { value: "" }
      },
      notes: {
        details: {
          gender: { value: "" },
          height: { value: "" },
          weight: { value: "" },
          age: { value: "" },
          eyes: { value: "" },
          skin: { value: "" },
          hair: { value: "" },
          bodySize: { value: "" }
        },
        entries: []
      },
      text: {
        // Инвентарь: свободные заметки (редактируются во вкладке "Инвентарь")
        inventoryItems: { value: "" },
        inventoryTreasures: { value: "" }
      },
      combat: {
        // legacy textarea (оставляем для совместимости старых сохранений)
        skillsAbilities: { value: "" },
        // новый формат: список карточек умений/способностей
        abilitiesEntries: []
      },
      weaponsList: [],
      coins: { cp: { value: 0 }, sp: { value: 0 }, ep: { value: 0 }, gp: { value: 0 }, pp: { value: 0 } },
      // в какую монету пересчитывать общий итог (по умолчанию ЗМ)
      coinsView: { denom: "gp" },

      // ===== Инвентарь (структурированный, с вкладками как в базе) =====
      inventory: {
        activeTab: "weapons",
        weapons: [],
        armor: [],
        adventuring_gear: [],
        tools: [],
        mounts_animals: [],
        tack_vehicles: [],
        water_vehicles: [],
        trade_goods: [],
        lifestyle_expenses: [],
        other: []
      },

      // ===== Магазин (только UI-состояние) =====
      shop: {
        activeTab: "weapons"
      }
    };
  }

  // Ensure a partially-initialized sheet (e.g. created without importing .json)
  // still has all required nested structures (stats/saves/skills/etc.).
  // We merge defaults only for missing fields, without overwriting existing values.
  function ensureSheetShape(sheet, fallbackName = "-") {
    const base = createEmptySheet(fallbackName);
    if (!sheet || typeof sheet !== 'object') return base;

    function isPlainObject(x) {
      return !!x && typeof x === 'object' && !Array.isArray(x);
    }

    function merge(dst, src) {
      if (!isPlainObject(dst) || !isPlainObject(src)) return;
      for (const k of Object.keys(src)) {
        const sv = src[k];
        const dv = dst[k];
        if (dv === undefined || dv === null) {
          // clone objects/arrays to avoid accidental shared refs
          if (Array.isArray(sv)) dst[k] = sv.slice();
          else if (isPlainObject(sv)) dst[k] = JSON.parse(JSON.stringify(sv));
          else dst[k] = sv;
          continue;
        }
        if (isPlainObject(dv) && isPlainObject(sv)) {
          merge(dv, sv);
        }
      }
    }

    merge(sheet, base);
    return sheet;
  }

  function ensurePlayerSheetWrapper(player) {
    if (!player.sheet || typeof player.sheet !== "object") {
      player.sheet = { source: "manual", importedAt: Date.now(), raw: null, parsed: createEmptySheet(player.name) };
      return;
    }
    if (!player.sheet.parsed || typeof player.sheet.parsed !== "object") {
      player.sheet.parsed = createEmptySheet(player.name);
    }
  }

  // ================== CALC MODIFIERS ==================
  function getProfBonus(sheet) {
    return safeInt(sheet?.proficiency, 2) + safeInt(sheet?.proficiencyCustom, 0);
  }

  // ===== ВАЖНО: теперь "звезды" навыка = это boost (0/1/2), БЕЗ двойного суммирования =====
  // Поддержка старых файлов:
  // - если sheet.skills[skillKey].boostLevel есть -> используем его
  // - иначе используем sheet.skills[skillKey].isProf как уровень звезд (0/1/2), как у тебя в json
  function getSkillBoostLevel(sheet, skillKey) {
    const sk = sheet?.skills?.[skillKey];
    if (!sk || typeof sk !== "object") return 0;

    if (sk.boostLevel !== undefined && sk.boostLevel !== null) {
      const lvl = safeInt(sk.boostLevel, 0);
      return (lvl === 1 || lvl === 2) ? lvl : 0;
    }

    // fallback: isProf уже содержит 0/1/2 (звезды в файле)
    const legacy = safeInt(sk.isProf, 0);
    return (legacy === 1 || legacy === 2) ? legacy : 0;
  }

  function setSkillBoostLevel(sheet, skillKey, lvl) {
    if (!sheet.skills || typeof sheet.skills !== "object") sheet.skills = {};
    if (!sheet.skills[skillKey] || typeof sheet.skills[skillKey] !== "object") sheet.skills[skillKey] = {};
    sheet.skills[skillKey].boostLevel = lvl;

    // чтобы при повторной загрузке/экспорте и в других местах (если где-то ожидается isProf) не было рассинхрона:
    sheet.skills[skillKey].isProf = lvl;
  }

  function boostLevelToAdd(lvl, prof) {
    const p = safeInt(prof, 0);
    if (lvl === 1) return p;
    if (lvl === 2) return p * 2;
    return 0;
  }

  function boostLevelToStars(lvl) {
    if (lvl === 1) return "★";
    if (lvl === 2) return "★★";
    return "";
  }

  // Скилл-бонус: statMod + boostAdd (+ бонусы из sheet.skills[skillKey].bonus если есть)
  // (важно: никакого prof* по isProf — иначе снова будет двойное начисление)
  function calcSkillBonus(sheet, skillKey) {
    const skill = sheet?.skills?.[skillKey];
    const baseStat = skill?.baseStat;
    const statMod = safeInt(sheet?.stats?.[baseStat]?.modifier, 0);

    const extra = safeInt(skill?.bonus, 0); // если в файле есть отдельный бонус — учитываем
    const boostLevel = getSkillBoostLevel(sheet, skillKey);

    // ВАЖНО: звёзды навыков считаются от "владения" (proficiency):
    // 1 звезда = +proficiency, 2 звезды = +proficiency*2
    const prof = getProfBonus(sheet);

    return statMod + extra + boostLevelToAdd(boostLevel, prof);
  }

  function calcSaveBonus(sheet, statKey) {
    const prof = getProfBonus(sheet);
    const statMod = safeInt(sheet?.stats?.[statKey]?.modifier, 0);
    const save = sheet?.saves?.[statKey];
    const isProf = !!save?.isProf;
    const bonusExtra = safeInt(save?.bonus, 0);
    return statMod + (isProf ? prof : 0) + bonusExtra;
  }

  function calcCheckBonus(sheet, statKey) {
    const prof = getProfBonus(sheet);
    const statMod = safeInt(sheet?.stats?.[statKey]?.modifier, 0);
    const check = safeInt(sheet?.stats?.[statKey]?.check, 0);

    let bonus = statMod;
    if (check === 1) bonus += prof;
    if (check === 2) bonus += prof * 2;
    bonus += safeInt(sheet?.stats?.[statKey]?.checkBonus, 0);
    return bonus;
  }

  // ================== VIEW MODEL ==================
  function toViewModel(sheet, fallbackName = "-") {
    // Some players are created with a minimal sheet payload (only name),
    // so we normalize the structure before building the VM.
    sheet = ensureSheetShape(sheet, fallbackName);

    const name = get(sheet, 'name.value', fallbackName);
    const cls = get(sheet, 'info.charClass.value', '-');
    const lvl = get(sheet, 'info.level.value', '-');
    const race = get(sheet, 'info.race.value', '-');

    // Gender is stored in notes.details.gender.value (legacy field). For the new UI we keep
    // the value normalized as: "male" | "female".
    const genderRaw = String(get(sheet, 'notes.details.gender.value', '') || '').trim();
    const gender = normalizeGenderKey(genderRaw);

    const bodySizeRaw = String(get(sheet, 'notes.details.bodySize.value', '') || '').trim();
    const bodySize = bodySizeRaw || 'Средние';

    // Appearance base image (auto) — can be overridden by sheet.appearance.baseUrl
    const baseOverride = String(get(sheet, 'appearance.baseUrl', '') || '').trim();
    const raceFolder = (race && race !== '-') ? String(race).trim() : '';
    const baseAuto = (raceFolder ? `assets/base/${raceFolder}/${gender}.png` : '');
    const appearanceBaseUrl = baseOverride || baseAuto;

    const hp = get(sheet, 'vitality.hp-max.value', '-');
    const hpCur = get(sheet, 'vitality.hp-current.value', '-');
    const hpTemp = get(sheet, 'vitality.hp-temp.value', 0);
    const ac = get(sheet, 'vitality.ac.value', '-');
    const spd = get(sheet, 'vitality.speed.value', '-');

    const dsRaw = (sheet?.vitality?.deathSaves && typeof sheet.vitality.deathSaves === 'object') ? sheet.vitality.deathSaves : {};
    const dsSuccess = Math.max(0, Math.min(3, safeInt(dsRaw.success, 0)));
    const dsFail = Math.max(0, Math.min(3, safeInt(dsRaw.fail, 0)));
    const dsHasProgress = dsSuccess > 0 || dsFail > 0;
    const dsStabilized = !!dsRaw.stabilized;
    const dsLastRoll = (dsRaw.lastRoll === null || dsRaw.lastRoll === undefined || dsRaw.lastRoll === '') ? null : safeInt(dsRaw.lastRoll, null);
    const dsLastOutcome = String(dsRaw.lastOutcome || '').trim();
    const hpNum = safeInt(hp, 0);
    const hpCurNum = safeInt(hpCur, 0);
    const deathSavesActive = (hpNum > 0 && hpCurNum <= 0) || dsHasProgress || dsStabilized || dsFail >= 3;

    const inspiration = safeInt(get(sheet, 'inspiration', 0), 0) ? 1 : 0;
    const exhaustion = Math.max(0, Math.min(6, safeInt(get(sheet, 'exhaustion', 0), 0)));
    const rawConditionsList = Array.isArray(sheet?.conditionsList)
      ? sheet.conditionsList.map(x => String(x || '').trim()).filter(Boolean)
      : [];
    const rawConditions = (typeof get(sheet, 'conditions', "") === "string") ? get(sheet, 'conditions', "") : "";
    const conditions = rawConditionsList.length ? rawConditionsList.join(', ') : rawConditions;

    const statKeys = ["str","dex","con","int","wis","cha"];
    const stats = statKeys.map(k => {
      const s = sheet?.stats?.[k] || {};
      const label = s.label || ({ str:"Сила", dex:"Ловкость", con:"Телосложение", int:"Интеллект", wis:"Мудрость", cha:"Харизма" })[k];
      const score = safeInt(s.score, 10);
      const mod = safeInt(s.modifier, 0);
      const saveProf = !!(sheet?.saves?.[k]?.isProf);
      return { k, label, score, mod, check: calcCheckBonus(sheet, k), save: calcSaveBonus(sheet, k), saveProf, skills: [] };
    });

    // group skills under stats
    const skillsRaw = (sheet?.skills && typeof sheet.skills === "object") ? sheet.skills : createEmptySheet("-").skills;
    for (const key of Object.keys(skillsRaw)) {
      const sk = skillsRaw[key];
      const baseStat = sk?.baseStat;
      const label = sk?.label || key;

      const boostLevel = getSkillBoostLevel(sheet, key);
      const bonus = calcSkillBonus(sheet, key);

      const statBlock = stats.find(s => s.k === baseStat);
      if (!statBlock) continue;

      statBlock.skills.push({
        key,
        label,
        bonus,
        boostLevel,
        boostStars: boostLevelToStars(boostLevel)
      });
    }
    stats.forEach(s => s.skills.sort((a,b) => a.label.localeCompare(b.label, 'ru')));

    // passive senses
    const passive = [
      { key: "perception", label: "Мудрость (Восприятие)" },
      { key: "insight", label: "Мудрость (Проницательность)" },
      { key: "investigation", label: "Интеллект (Анализ)" }
    ].map(x => {
      const skillBonus = (sheet?.skills?.[x.key]) ? calcSkillBonus(sheet, x.key) : 0;
      const extra=safeInt(sheet?.passiveBonuses?.[x.key]?.value ?? sheet?.passiveBonuses?.[x.key],0);
      return { key: x.key, label: x.label, value: 10 + skillBonus + extra };
    });

    // “прочие владения и заклинания” (редактируемый текст)
    const profDoc = sheet?.text?.prof?.value?.data;
    const profPlain = (sheet?.text?.profPlain?.value ?? sheet?.text?.profPlain ?? "");
    let profLines = tiptapToPlainLines(profDoc);
    // если нет tiptap-данных — используем редактируемый plain-text
    if ((!profLines || !profLines.length) && typeof profPlain === "string") {
      profLines = profPlain.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    }
    const profText = (typeof profPlain === "string" && profPlain.length)
      ? profPlain
      : (profLines && profLines.length ? profLines.join("\n") : "");
    const languagesHint = extractLanguagesHint(profText);
    const languagesLearned = normalizeLanguagesLearned(sheet?.info?.languagesLearned);

    // personality (редактируемые поля)
    const personality = {
      backstory: get(sheet, "personality.backstory.value", get(sheet, "info.background.value", "")),
      allies: get(sheet, "personality.allies.value", ""),
      traits: get(sheet, "personality.traits.value", ""),
      ideals: get(sheet, "personality.ideals.value", ""),
      bonds: get(sheet, "personality.bonds.value", ""),
      flaws: get(sheet, "personality.flaws.value", "")
    };

    // notes (детали + список заметок)
    const notesDetails = {
      height: get(sheet, "notes.details.height.value", ""),
      weight: get(sheet, "notes.details.weight.value", ""),
      age: get(sheet, "notes.details.age.value", ""),
      eyes: get(sheet, "notes.details.eyes.value", ""),
      skin: get(sheet, "notes.details.skin.value", ""),
      hair: get(sheet, "notes.details.hair.value", ""),
      bodySize: get(sheet, "notes.details.bodySize.value", "")
    };
    const notesEntries = Array.isArray(sheet?.notes?.entries) ? sheet.notes.entries : [];

    // spells info + slots + lists
    const spellsInfo = {
      base: sheet?.spellsInfo?.base?.code || sheet?.spellsInfo?.base?.value || "",
      save: sheet?.spellsInfo?.save?.customModifier || sheet?.spellsInfo?.save?.value || "",
      mod: sheet?.spellsInfo?.mod?.customModifier || sheet?.spellsInfo?.mod?.value || ""
    };

    const slotsRaw = (sheet?.spells && typeof sheet.spells === "object") ? sheet.spells : {};
    const spellActionsRaw = (sheet?.spellActions && typeof sheet.spellActions === "object") ? sheet.spellActions : {};
    const slots = [];
    for (let lvlN = 1; lvlN <= 9; lvlN++) {
      const k = `slots-${lvlN}`;
      const total = numLike(slotsRaw?.[k]?.value, 0);
      const filled = numLike(slotsRaw?.[k]?.filled, 0);
      slots.push({ level: lvlN, total, filled });
    }

    const text = (sheet?.text && typeof sheet.text === "object")
      ? sheet.text
      : { inventoryItems: { value: "" }, inventoryTreasures: { value: "" } };

    // Всегда показываем уровни 0..9 даже без .json.
    // Поддерживаем 2 источника:
    // - tiptap: sheet.text["spells-level-N"].value.data
    // - plain:  sheet.text["spells-level-N-plain"].value (строка)  <-- редактируемый список
    const spellsByLevel = [];
    const spellsPlainByLevel = {};
    const spellNameByHref = {};
    const spellDescByHref = {};
    const spellActionByHref = {};

    // кастомные описания/имена (добавленные кнопкой) сохраняем в sheet.text
    if (sheet?.text && typeof sheet.text === "object") {
      for (const k of Object.keys(sheet.text)) {
        if (!k) continue;
        if (k.startsWith("spell-name:")) {
          const href = k.slice("spell-name:".length);
          const val = sheet.text?.[k]?.value;
          if (href && typeof val === "string" && val.trim()) spellNameByHref[href] = val.trim();
        }
        if (k.startsWith("spell-desc:")) {
          const href = k.slice("spell-desc:".length);
          const val = sheet.text?.[k]?.value;
          // сохраняем даже пустую строку — чтобы пользователь мог очистить описание
          if (href && typeof val === "string") spellDescByHref[href] = val;
        }
      }
    }

    for (let lvlN = 0; lvlN <= 9; lvlN++) {
      const tipKey = `spells-level-${lvlN}`;
      const plainKey = `spells-level-${lvlN}-plain`;

      const tipItems = parseSpellsFromTiptap(text?.[tipKey]?.value?.data);
      const plainVal = (text?.[plainKey]?.value ?? text?.[plainKey] ?? "");
      const plainItems = parseSpellsFromPlain(plainVal);

      // сохраним plain текст для textarea (если его нет — сгенерим из tiptap, чтобы сразу можно было редактировать)
      if (typeof plainVal === "string" && plainVal.trim().length) {
        spellsPlainByLevel[lvlN] = plainVal;
      } else if (tipItems && tipItems.length) {
        spellsPlainByLevel[lvlN] = tipItems.map(it => (it.href ? `${it.text} | ${it.href}` : it.text)).join("\n");
      } else {
        spellsPlainByLevel[lvlN] = "";
      }

      // объединяем items (без умного дедупа — но уберём совсем очевидные повторы по (text+href))
      const merged = [];
      const seen = new Set();
      [...tipItems, ...plainItems].forEach(it => {
        const key = `${it?.text || ""}@@${it?.href || ""}`;
        if (!it?.text) return;
        if (seen.has(key)) return;
        seen.add(key);
        merged.push({ text: String(it.text), href: it.href ? String(it.href) : null });
      });

      spellsByLevel.push({ level: lvlN, items: merged });
    }

    for (const href of Object.keys(spellActionsRaw)) {
      if (!href) continue;
      const raw = spellActionsRaw[href];
      if (!raw || typeof raw !== 'object') continue;
      const type = String(raw.type || '').trim().toLowerCase();
      const rangeFeet = Math.max(0, safeInt(raw.rangeFeet, 0));
      if (!type && !rangeFeet) continue;
      spellActionByHref[href] = { type, rangeFeet };
    }

const weaponsRaw = Array.isArray(sheet?.weaponsList) ? sheet.weaponsList : [];

// нормализация текстовых полей (чтобы не ловить "[object Object]" и т.п.)
const normText = (x, fallback = "") => {
  if (x == null) return fallback;
  if (typeof x === "string") return x;
  if (typeof x === "number" || typeof x === "boolean") return String(x);
  if (typeof x === "object") {
    if ("value" in x) return normText(x.value, fallback);
    if ("name" in x && x.name && typeof x.name === "object" && "value" in x.name) return normText(x.name.value, fallback);
  }

  // expose for other modules
  try {
    window.__sheetData = window.__sheetData || {};
    window.__sheetData.createEmptySheet = createEmptySheet;
    window.__sheetData.ensureSheetShape = ensureSheetShape;
    window.__sheetData.toViewModel = toViewModel;
  } catch {}
  return fallback;
};

const parseLegacyDamage = (dmgStr) => {
  const s = normText(dmgStr, "").trim();
  // примеры: "1к6", "2к8 рубящий", "1к6+2 колющий" -> "+2" оставим в type
  const m = s.match(/(\d+)\s*(к\d+)\s*(.*)$/i);
  if (!m) return { dmgNum: 1, dmgDice: "к6", dmgType: s };
  const dmgNum = safeInt(m[1], 1);
  const dmgDice = m[2] ? String(m[2]).toLowerCase() : "к6";
  const dmgType = (m[3] || "").trim();
  return { dmgNum, dmgDice, dmgType };
};

const sanitizeWeaponDesc = (rawDesc) => {
  const txt = normText(rawDesc, "").trim();
  const normalized = txt.toLowerCase().replace(/\s+/g, '');
  // В некоторых legacy-импортах в desc ошибочно попадает label поля "Доп. модификатор".
  if (normalized === 'доп.модификатор' || normalized === 'допмодификатор') return "";
  return txt;
};

const weapons = weaponsRaw
  .map((w, idx) => {
    // Новый формат оружия (создаётся в UI вкладки "Бой")
    const isNew = !!(w && typeof w === "object" && (
      "ability" in w || "prof" in w || "extraAtk" in w || "dmgNum" in w || "dmgDice" in w || "dmgType" in w || "desc" in w || "collapsed" in w
    ));

    if (isNew) {
      // FIX: приводим строковые поля к строкам (в т.ч. dmgType)
      const normalized = {
        ...w,
        name: normText(w?.name, "-"),
        ability: normText(w?.ability, "str"),
        prof: !!w?.prof,
        extraAtk: safeInt(w?.extraAtk, 0),
        dmgNum: safeInt(w?.dmgNum, 1),
        dmgDice: normText(w?.dmgDice, "к6"),
        dmgType: normText(w?.dmgType, ""),
        desc: sanitizeWeaponDesc(w?.desc),
        collapsed: !!w?.collapsed,
        invId: normText(w?.invId, "")
      };
      // (необязательно, но полезно) — подправим исходник, чтобы дальше не всплывал [object Object]
      weaponsRaw[idx] = normalized;

      return { kind: "new", idx, ...normalized };
    }

    // Legacy формат из некоторых json (name + mod + dmg) -> конвертируем В СХЕМУ UI (чтобы работали Показать/Удалить)
    const legacyName = normText(w?.name, "-");
    const legacyAtk = normText(w?.mod, "0");
    const legacyManual = numLike(w?.modBonus, 0);
    const parsed = parseLegacyDamage(w?.dmg);

    const converted = {
      name: legacyName,
      ability: "str",
      prof: !!w?.isProf,
      // В LSS "mod" часто уже включает суммарный бонус атаки, а modBonus — отдельный ручной бонус.
      // Чтобы не завышать итог, переносим только ручной modBonus; если его нет, держим 0 по умолчанию.
      extraAtk: legacyManual,
      dmgNum: parsed.dmgNum,
      dmgDice: parsed.dmgDice,
      dmgType: parsed.dmgType,
      desc: sanitizeWeaponDesc(w?.desc),
      collapsed: true
    };

    // ВАЖНО: записываем обратно в sheet.weaponsList, иначе bindCombatEditors не сможет управлять legacy-оружием
    weaponsRaw[idx] = converted;

    return { kind: "new", idx, ...converted };
  })
  .filter(w => w.name && w.name !== "-");

    const coinsRaw = sheet?.coins && typeof sheet.coins === "object" ? sheet.coins : null;
    const coins = coinsRaw ? { cp: v(coinsRaw.cp, 0), sp: v(coinsRaw.sp, 0), ep: v(coinsRaw.ep, 0), gp: v(coinsRaw.gp, 0), pp: v(coinsRaw.pp, 0) } : null;

    const coinsViewDenom = String(sheet?.coinsView?.denom || "gp").toLowerCase();

    const combatAbilitiesEntries = Array.isArray(sheet?.combat?.abilitiesEntries)
      ? sheet.combat.abilitiesEntries
      : [];

    const combatPowersDefs = Array.isArray(sheet?.combat?.powersDefs)
      ? sheet.combat.powersDefs
      : [];

    const combatPowersActions = Array.isArray(sheet?.combat?.powersActions)
      ? sheet.combat.powersActions
      : [];


    const inv = (sheet?.inventory && typeof sheet.inventory === "object") ? sheet.inventory : null;
    const shop = (sheet?.shop && typeof sheet.shop === "object") ? sheet.shop : null;
    return {
      name, cls, lvl, race,
      gender,
      bodySize,
      appearanceBaseUrl,
      hp, hpCur, hpTemp, ac, spd,
      inspiration, exhaustion, conditions,
      stats, passive,
      profLines, profText, languagesHint, languagesLearned,
      personality, notesDetails, notesEntries,
      spellsInfo, slots, spellsByLevel, spellsPlainByLevel, spellNameByHref, spellDescByHref, spellActionByHref,
      profBonus: getProfBonus(sheet),
      weapons, combatAbilitiesEntries,
      combatPowersDefs, combatPowersActions,
      coins, coinsViewDenom,
      inventory: inv,
      text,
      shop
    };
  }

  function normalizeGenderKey(raw) {
    const v = String(raw || '').trim().toLowerCase();
    if (!v) return 'male';
    if (v === 'male' || v === 'm') return 'male';
    if (v === 'female' || v === 'f') return 'female';
    // Russian variants
    if (v.startsWith('м')) return 'male';
    if (v.startsWith('ж')) return 'female';
    return 'male';
  }

  // ================== SHEET UPDATE HELPERS ==================
  function setByPath(obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (!cur[k] || typeof cur[k] !== "object") cur[k] = {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function getByPath(obj, path) {
    try { return path.split('.').reduce((acc, k) => (acc ? acc[k] : undefined), obj); }
    catch { return undefined; }
  }

  const sheetSaveDrafts = new Map();
  const sheetDraftContexts = new Map();
  const sheetSyncBases = new Map();
  const sheetModelSnapshots = new WeakMap();
  function rememberSheetSyncBase(player) {
    const key = sheetDraftKey(player?.id);
    if (key && player === openedSheetPlayer) {
      sheetModelSnapshots.set(player, deepClone(player.sheet));
      if (!sheetSaveDrafts.has(key)) sheetSyncBases.set(key, deepClone(player.sheet));
    }
  }
  function queueSheetPatch(playerId, ops) {
    if (!ops?.length) return;
    const live = ctx?.getPlayers?.()?.find(player => String(player.id) === String(playerId));
    if (!live || !canEditPlayer(live)) return;
    const model = deepClone(live);
    restoreSheetDraft(model);
    sheetModelSnapshots.set(model, deepClone(model.sheet));
    model.sheet = SheetSync.apply(model.sheet, ops);
    scheduleSheetSave(model);
  }

  function acknowledgeSheetPatch(playerId, requestId, updatedAt, context = ctx) {
    const key = sheetDraftKey(playerId, context), draft = sheetSaveDrafts.get(key);
    if (!draft || draft.inFlight?.requestId !== requestId) return;
    const confirmed = draft.inFlight.ops;
    draft.ops = draft.ops.filter(op => !confirmed.some(saved => JSON.stringify(saved) === JSON.stringify(op)));
    draft.inFlight = null;
    if (draft.ops.length) {
      // Only unsent changes remain. Never resend an acknowledged HP/equipment
      // value with later notes and overwrite a concurrent controller's edit.
      const live = context?.getPlayers?.()?.find(player => String(player.id) === String(playerId));
      if (live?.sheet) { draft.baseSheet = deepClone(live.sheet); draft.sheet = SheetSync.apply(live.sheet, draft.ops); }
      try { localStorage.setItem(key, JSON.stringify(draft)); } catch {}
      if (draft.ops.some(SheetSync.isHot)) flushSheetSaves(playerId);
      else if (!sheetSaveTimers.has(String(playerId))) sheetSaveTimers.set(String(playerId), setTimeout(() => flushSheetSaves(playerId), 450));
      return;
    }
    if (openedSheetPlayer && String(openedSheetPlayer.id) === String(playerId) && Number.isFinite(Number(updatedAt))) openedSheetPlayer.sheetUpdatedAt = Number(updatedAt);
    sheetSyncBases.set(key, deepClone(draft.sheet));
    sheetSaveDrafts.delete(key);
    sheetDraftContexts.delete(key);
    clearTimeout(sheetSaveTimers.get(String(playerId)));
    sheetSaveTimers.delete(String(playerId));
    try { localStorage.removeItem(key); } catch {}
  }

  function sheetDraftKey(playerId, context = ctx) {
    const owner = String(context?.getMyId?.() || '');
    const room = String(context?.getRoomId?.() || '');
    return owner && room && playerId ? `d20_sheet_draft_v1:${owner}:${room}:${playerId}` : '';
  }

  function acknowledgeSheetSave(playerId, updatedAt) {
    const key = sheetDraftKey(playerId);
    const draft = sheetSaveDrafts.get(key);
    if (draft?.ops?.length) return; // Patch saves are acknowledged only by request ID.
    if (!draft || !Number.isFinite(Number(updatedAt)) || Number(updatedAt) < draft.sheetUpdatedAt) return;
    if (Number(updatedAt) > draft.sheetUpdatedAt) {
      // The server rejected an outdated version and returned a newer sheet.
      // Retain the user's text and retry above the server's current version.
      draft.sheetUpdatedAt = Math.max(Date.now(), Number(updatedAt) + 1);
      if (openedSheetPlayer && String(openedSheetPlayer.id) === String(playerId)) {
        openedSheetPlayer.sheetUpdatedAt = draft.sheetUpdatedAt;
      }
      try { localStorage.setItem(key, JSON.stringify(draft)); } catch {}
      clearTimeout(sheetSaveTimers.get(String(playerId)));
      sheetSaveTimers.set(String(playerId), setTimeout(() => flushSheetSaves(playerId), 450));
      return;
    }
    sheetSaveDrafts.delete(key);
    clearTimeout(sheetSaveTimers.get(String(playerId)));
    sheetSaveTimers.delete(String(playerId));
    try { localStorage.removeItem(key); } catch {}
  }

  function restoreSheetDraft(player) {
    const key = sheetDraftKey(player?.id);
    if (!key || !canEditPlayer(player)) return;
    sheetSyncBases.set(key, deepClone(player.sheet));
    sheetModelSnapshots.set(player, deepClone(player.sheet));
    sheetDraftContexts.set(key, ctx);
    let draft = sheetSaveDrafts.get(key);
    if (!draft) {
      try { draft = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
    }
    if (!draft?.sheet || String(draft.id) !== String(player.id)) return;
    if (draft.ops?.length) {
      draft.baseSheet = deepClone(player.sheet);
      player.sheet = SheetSync.apply(player.sheet, draft.ops);
      sheetModelSnapshots.set(player, deepClone(player.sheet));
      draft.sheet = deepClone(player.sheet);
      player.sheetUpdatedAt = Math.max(Number(player.sheetUpdatedAt || 0), draft.sheetUpdatedAt);
      sheetSaveDrafts.set(key, draft);
      return;
    }
    // Only matching content proves a recovered draft was already committed.
    if (Number(player.sheetUpdatedAt || 0) >= Number(draft.sheetUpdatedAt || 0)
      && JSON.stringify(player.sheet) === JSON.stringify(draft.sheet)) {
      sheetSaveDrafts.set(key, draft);
      acknowledgeSheetSave(player.id, draft.sheetUpdatedAt);
      return;
    }
    if (Number(player.sheetUpdatedAt || 0) > Number(draft.sheetUpdatedAt || 0)) {
      draft.sheetUpdatedAt = Math.max(Date.now(), Number(player.sheetUpdatedAt) + 1);
      try { localStorage.setItem(key, JSON.stringify(draft)); } catch {}
    }
    player.sheet = deepClone(draft.sheet);
    sheetModelSnapshots.set(player, deepClone(player.sheet));
    player.sheetUpdatedAt = draft.sheetUpdatedAt;
    sheetSaveDrafts.set(key, draft);
  }

  function flushSheetSaves(playerId = null, force = false) {
    if (!ctx?.sendMessage) return;
    for (const [key, draft] of sheetSaveDrafts) {
      if (playerId && String(draft.id) !== String(playerId)) continue;
      const transport = sheetDraftContexts.get(key) || ctx;
      if (key !== sheetDraftKey(draft.id, transport)) continue;
      const live = transport?.getPlayers?.()?.find(player => String(player.id) === String(draft.id));
      if (live && !transport?.personal && transport?.getMyRole?.() !== 'GM' && !window.canControlToken?.(live, transport?.getMyId?.(), transport?.getMyRole?.())) continue;
      clearTimeout(sheetSaveTimers.get(String(draft.id)));
      sheetSaveTimers.delete(String(draft.id));
      try {
        if (draft.ops?.length) {
          if (draft.inFlight && !force && Date.now() - Number(draft.inFlight.sentAt || 0) < 4500) continue;
          draft.inFlight ||= { requestId: draft.requestId, ops: deepClone(draft.ops), sheetUpdatedAt: draft.sheetUpdatedAt };
          draft.inFlight.sentAt = Date.now();
          try { localStorage.setItem(key, JSON.stringify(draft)); } catch {}
        }
        const batch = draft.inFlight || draft;
        Promise.resolve(transport.sendMessage({
          type: draft.ops?.length ? 'patchPlayerSheet' : 'setPlayerSheet', id: draft.id,
          ...(draft.ops?.length ? { ops: deepClone(batch.ops), requestId: batch.requestId } : { sheet: deepClone(draft.sheet) }),
          sheetUpdatedAt: batch.sheetUpdatedAt
        })).catch((error) => console.warn('Sheet save will retry', error));
      } catch (error) { console.warn('Sheet save will retry', error); }
    }
  }

  function scheduleSheetSave(player) {
    if (!player?.id || !ctx?.sendMessage) return;
    const key = sheetDraftKey(player.id);
    if (!key) return;
    const id = String(player.id);
    clearTimeout(sheetSaveTimers.get(id));
    const previous = sheetSaveDrafts.get(key);
    const baseSheet = previous?.baseSheet || sheetSyncBases.get(key)
      || ctx?.getPlayers?.()?.find(item => String(item.id) === id)?.sheet || { parsed: {} };
    const delta = SheetSync.diff(sheetModelSnapshots.get(player) || previous?.sheet || baseSheet, player.sheet).filter(op => op.path[0] === 'parsed' && op.path.length > 1);
    sheetModelSnapshots.set(player, deepClone(player.sheet));
    if (!delta.length) {
      if (previous) sheetSaveTimers.set(id, setTimeout(() => flushSheetSaves(id), 450));
      return;
    }
    const ops = SheetSync.merge(previous?.ops || [], delta);
    const updatedAt = Math.max(Date.now(), Number(player.sheetUpdatedAt || 0) + 1,
      Number(previous?.sheetUpdatedAt || 0) + 1);
    player.sheetUpdatedAt = updatedAt;
    // Capture at input time, not after a delay when realtime may have replaced the model.
    const draft = { id, sheet: deepClone(player.sheet), baseSheet: deepClone(baseSheet), ops,
      requestId: crypto.randomUUID(), inFlight: previous?.inFlight || null, sheetUpdatedAt: updatedAt };
    sheetSaveDrafts.set(key, draft);
    sheetDraftContexts.set(key, ctx);
    try { localStorage.setItem(key, JSON.stringify(draft)); } catch {}
    if (delta.some(SheetSync.isHot)) flushSheetSaves(id);
    else sheetSaveTimers.set(id, setTimeout(() => flushSheetSaves(id), 450));
  }

  window.addEventListener('pagehide', () => flushSheetSaves());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSheetSaves();
  });
  // Keep unacknowledged drafts until the server confirms the database commit.
  setInterval(() => flushSheetSaves(), 5000);

  // ===== Coins helpers =====
  const COIN_TO_CP = { cp: 1, sp: 10, ep: 50, gp: 100, pp: 1000 };

  function setCoinsFromTotalCp(sheet, totalCp) {
    if (!sheet) return;
    const t = Math.max(0, safeInt(totalCp, 0));
    if (!sheet.coins || typeof sheet.coins !== "object") sheet.coins = {};
    if (!sheet.coins.cp) sheet.coins.cp = { value: 0 };
    if (!sheet.coins.sp) sheet.coins.sp = { value: 0 };
    if (!sheet.coins.ep) sheet.coins.ep = { value: 0 };
    if (!sheet.coins.gp) sheet.coins.gp = { value: 0 };
    if (!sheet.coins.pp) sheet.coins.pp = { value: 0 };

    let left = t;
    const pp = Math.floor(left / COIN_TO_CP.pp); left -= pp * COIN_TO_CP.pp;
    const gp = Math.floor(left / COIN_TO_CP.gp); left -= gp * COIN_TO_CP.gp;
    const ep = Math.floor(left / COIN_TO_CP.ep); left -= ep * COIN_TO_CP.ep;
    const sp = Math.floor(left / COIN_TO_CP.sp); left -= sp * COIN_TO_CP.sp;
    const cp = left;

    sheet.coins.pp.value = pp;
    sheet.coins.gp.value = gp;
    sheet.coins.ep.value = ep;
    sheet.coins.sp.value = sp;
    sheet.coins.cp.value = cp;
  }

  function coinsTotalCp(sheet) {
    const cp = safeInt(sheet?.coins?.cp?.value, 0);
    const sp = safeInt(sheet?.coins?.sp?.value, 0);
    const ep = safeInt(sheet?.coins?.ep?.value, 0);
    const gp = safeInt(sheet?.coins?.gp?.value, 0);
    const pp = safeInt(sheet?.coins?.pp?.value, 0);
    return cp * 1 + sp * 10 + ep * 50 + gp * 100 + pp * 1000;
  }

  function fmtCoinNumber(x) {
    const n = Number(x);
    if (!Number.isFinite(n)) return "0";
    const rounded = Math.round(n * 100) / 100;
    return (Math.abs(rounded - Math.round(rounded)) < 1e-9)
      ? String(Math.round(rounded))
      : String(rounded);
  }

  function updateCoinsTotal(root, sheet) {
    if (!root || !sheet) return;
    const out = root.querySelector('[data-coins-total]');
    if (!out) return;

    let denom = String(sheet?.coinsView?.denom || "gp").toLowerCase();
    const denomSel = root.querySelector('[data-coins-total-denom]');
    if (denomSel && denomSel.value) denom = String(denomSel.value).toLowerCase();

    const base = COIN_TO_CP[denom] || 100;
    const total = coinsTotalCp(sheet) / base;
    out.value = fmtCoinNumber(total);
  }
