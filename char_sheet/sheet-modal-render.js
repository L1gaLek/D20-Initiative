  // ================== RENDER
  // ================== RENDER ==================
  function renderSheetTabIcon(id) {
    const paths={basic:'M5 3h12a2 2 0 0 1 2 2v16H6a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2ZM3 17h16M8 7h7M8 11h5',spells:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3ZM19 3v4M17 5h4',combat:'m4 3 12 12M3 3l1 5 4-4-5-1ZM15 13l4 4M13 16l4-4M17 17l3 3M20 3 8 15M21 3l-1 5-4-4 5-1ZM9 13l-4 4M11 16l-4-4M7 17l-3 3',inventory:'M5 8h14l1 12H4L5 8ZM8 8V6a4 4 0 0 1 8 0v2M4.5 12h15M9 15h6',shop:'M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 6v4M10.5 7.5h3M5 12v6c0 2 3 3 7 3s7-1 7-3v-6M5 16c0 2 3 3 7 3s7-1 7-3',personality:'M3 5c5-2 13-2 18 0v5c0 6-5 10-9 12-4-2-9-6-9-12V5ZM7 9l3 1M17 9l-3 1M8 15c3-2 5-2 8 0',appearance:'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5 21v-3a7 7 0 0 1 14 0v3H5Z',notes:'M4 20h7M6 16l3 1 11-11-3-3L6 14v2ZM13 7l4 4M6 17l-2 3',wildshape:'M7 13c2-5 8-5 10 0 2 2 3 6 0 7-2 1-3-1-5-1s-3 2-5 1c-3-1-2-5 0-7ZM6 4a2 3 0 1 0 0 6 2 3 0 0 0 0-6ZM12 2a2 3 0 1 0 0 6 2 3 0 0 0 0-6ZM18 4a2 3 0 1 0 0 6 2 3 0 0 0 0-6Z'};
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]||paths.basic}"></path></svg>`;
  }
  function renderAbilitiesGrid(vm) {
    const d20SvgMini = `
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M12 2 20.5 7v10L12 22 3.5 17V7L12 2Z" fill="currentColor" opacity="0.95"></path>
        <path d="M12 2v20M3.5 7l8.5 5 8.5-5M3.5 17l8.5-5 8.5 5" fill="none" stroke="rgba(0,0,0,0.35)" stroke-width="1.2"></path>
      </svg>
    `;

    const blocks = vm.stats.map(s => {
      const skillRows = (s.skills || []).map(sk => {
        const dotClass = (sk.boostLevel === 1) ? "boost1" : (sk.boostLevel === 2) ? "boost2" : "";
        return `
          <div class="lss-skill-row">
            <div class="lss-skill-left">
              <span class="lss-dot ${dotClass}" data-skill-key="${escapeHtml(sk.key)}"></span>
              <span class="lss-skill-name" title="${escapeHtml(sk.label)}">
                <span class="lss-skill-name-text">
                  ${escapeHtml(sk.label)}
                  <span class="lss-boost">${sk.boostStars ? ` ${escapeHtml(sk.boostStars)}` : ""}</span>
                </span>
              </span>
              <button class="lss-dice-btn" type="button" data-roll-kind="skill" data-skill-key="${escapeHtml(sk.key)}" title="Бросок: d20${escapeHtml(formatMod(sk.bonus))}">${d20SvgMini}</button>
            </div>
            <input class="lss-skill-val lss-skill-val-input" type="text" value="${escapeHtml(formatMod(sk.bonus))}" data-skill-key="${escapeHtml(sk.key)}">
          </div>
        `;
      }).join("");

      return `
        <div class="lss-ability">
          <div class="lss-ability-head">
            <div class="lss-ability-name">${escapeHtml(s.label.toUpperCase())}</div>
            <input class="lss-ability-score lss-ability-score-input" type="number" min="1" max="30" value="${escapeHtml(String(s.score))}" data-stat-key="${escapeHtml(s.k)}">
          </div>

          <div class="lss-ability-actions">
            <div class="lss-pill">
              <div class="lss-pill-label-row">
                <span class="lss-pill-label">ПРОВЕРКА</span>
                <button class="lss-dice-btn" type="button" data-roll-kind="check" data-stat-key="${escapeHtml(s.k)}" title="Бросок проверки">
                  ${d20SvgMini}
                </button>
              </div>
              <input class="lss-pill-val lss-pill-val-input" type="text" value="${escapeHtml(formatMod(s.check))}" data-stat-key="${escapeHtml(s.k)}" data-kind="check">
            </div>
            <div class="lss-pill">
              <div class="lss-pill-label-row">
                <button class="lss-save-dot ${s.saveProf ? "active" : ""}" type="button" data-save-key="${escapeHtml(s.k)}" title="Владение спасброском"></button>
                <span class="lss-pill-label">СПАСБРОСОК</span>
                <button class="lss-dice-btn" type="button" data-roll-kind="save" data-stat-key="${escapeHtml(s.k)}" title="Бросок спасброска">
                  ${d20SvgMini}
                </button>
              </div>
              <input class="lss-pill-val lss-pill-val-input" type="text" value="${escapeHtml(formatMod(s.save))}" data-stat-key="${escapeHtml(s.k)}" data-kind="save">
            </div>
          </div>

          <div class="lss-ability-divider"></div>

          <div class="lss-skill-list">
            ${skillRows || `<div class="sheet-note">Нет навыков</div>`}
          </div>
        </div>
      `;
    }).join("");

    return `<div class="lss-abilities-grid">${blocks}</div>`;
  }

  function renderPassives(vm) {
    const rows = vm.passive.map(p => `
      <div class="lss-passive-row" data-passive-key="${escapeHtml(String(p.key || ''))}">
        <div class="lss-passive-val" data-passive-val="${escapeHtml(String(p.key || ''))}">${escapeHtml(String(p.value))}</div>
        <div class="lss-passive-label">${escapeHtml(p.label)}</div>
      </div>
    `).join("");

    return `
      <div class="lss-passives">
        <div class="lss-passives-title">ПАССИВНЫЕ ЧУВСТВА</div>
        <div class="lss-passive-rowlist">
          ${rows}
        </div>
      </div>
    `;
  }

  function renderProfBox(vm) {
  const hint = String(vm.languagesHint || "").trim();
  const learned = Array.isArray(vm.languagesLearned) ? vm.languagesLearned : [];

  const learnedHtml = learned.length
    ? learned.map(l => `
        <div class="lss-lang-pill">
          <div class="lss-lang-pill-head">
            <div class="lss-lang-pill-name">${escapeHtml(l.name)}</div>
            <button class="lss-lang-pill-x" type="button" title="Удалить язык" data-lang-remove-id="${escapeHtml(String(l.id || l.name || ""))}">✕</button>
          </div>
          <div class="lss-lang-pill-meta"><span class="lss-lang-lbl">Типичный представитель</span> - ${escapeHtml(l.typical || "-")}; <span class="lss-lang-lbl">Письменность</span> - ${escapeHtml(l.script || "-")}</div>
        </div>
      `).join("")
    : `<div class="sheet-note">Пока языки не выбраны</div>`;

  // всегда показываем блок, даже без загруженного файла
  return `
    <div class="lss-profbox">
      <div class="lss-passives-title">ДОПОЛНИТЕЛЬНЫЕ НАВЫКИ</div>

      <!-- Языки: на всю ширину блока -->
      <div class="lss-langbox lss-langbox--full">
        <div class="lss-langbox-head">
          <div class="lss-langbox-head-left">
            <div class="lss-langbox-title">ЯЗЫКИ</div>
            <div class="lss-langbox-head-hint ${hint ? "" : "hidden"}">
              <span class="lss-langbox-head-hint-label">Знание языков:</span>
              <span class="lss-langbox-head-hint-val">${escapeHtml(hint)}</span>
            </div>
          </div>
          <button class="lss-lang-learn-btn" type="button" data-lang-popup-open>Выучить язык</button>
        </div>

        <div class="lss-langbox-list lss-langbox-list--cols3">
          ${learnedHtml}
        </div>
      </div>

      <!-- Прочие владения/заклинания: тоже на всю ширину -->
      <textarea class="lss-prof-text lss-prof-text--full" rows="8" data-sheet-path="text.profPlain.value"
        placeholder="Например: владения, инструменты, языки, заклинания...">${escapeHtml(vm.profText || "")}</textarea>
    </div>
  `;
}


  const SHEET_RACES = [
      "Аасимар","Ааракокра","Багбир","Ведалкен","Вердан","Гифф","Гит","Гном","Грунг","Гоблин","Голиаф","Дварф",
      "Дженази","Драконорожденный","Зайцегон","Калаштар","Кенку","Кобольд","Кованый","Кентавр","Леонин","Локата","Локсодон",
      "Людокрыса","Людоящер","Мурлок","Минотавр","Орк","Полурослик","Полуорк","Полуэльф","Плазмоид","Сатир","Совлин","Табакси",
      "Тифлинг","Тортл","Тритон","Три-крин","Фирболг","Фэйри","Хобгоблин","Человек","Чейнджлинг","Эладрин","Эльф","Юань-Ти"
    ];
  function renderBasicTab(vm, canEdit) {
    const raceVal = String(vm?.race || "-");
    const raceOptions = [
      `<option value="">—</option>`,
      ...SHEET_RACES.map(r => `<option value="${escapeHtml(r)}" ${r===raceVal ? "selected" : ""}>${escapeHtml(r)}</option>`)
    ].join("");

    return `
      <div class="sheet-section">
        <div class="sheet-topline">
          <div class="sheet-chip sheet-chip--exh" data-exh-open title="Истощение">
            <div class="k">Истощение</div>
            <!-- readonly: выбор идёт через список; так клик по полю тоже открывает окно -->
            <input class="sheet-chip-input" type="number" min="0" max="6" ${canEdit ? "" : "disabled"} readonly data-sheet-path="exhaustion" value="${escapeHtml(String(vm.exhaustion))}">
          </div>
          <div class="sheet-chip sheet-chip--cond ${String(vm.conditions||"").trim() ? "has-value" : ""}" data-cond-open title="Состояние">
            <div class="k">Состояние</div>
            <!-- readonly: состояние выбирается из списка (и очищается кнопкой) -->
            <input class="sheet-chip-input sheet-chip-input--wide" type="text" ${canEdit ? "" : "disabled"} readonly data-sheet-path="conditions" value="${escapeHtml(String(vm.conditions || ""))}">
          </div>
        </div>

        <h3>Основное</h3>

        <div class="sheet-card sheet-card--profile">
          <h4>Профиль</h4>

          <div class="profile-grid">
            <div class="profile-col">
              <div class="kv"><div class="k">Имя</div><div class="v"><input type="text" data-sheet-path="name.value" maxlength="35" style="width:180px"></div></div>
              <div class="kv"><div class="k">Класс</div><div class="v"><input type="text" data-sheet-path="info.charClass.value" style="width:180px"></div></div>
              <div class="kv"><div class="k">Архетип класса</div><div class="v"><input type="text" data-sheet-path="info.classArchetype.value" style="width:180px"></div></div>
              <div class="kv"><div class="k">Уровень</div><div class="v"><input type="number" min="1" max="20" data-sheet-path="info.level.value" style="width:90px"></div></div>
              <div class="kv"><div class="k">Бонус инициативы</div><div class="v"><input type="number" min="-100" max="100" data-sheet-path="initiativeBonus.value" title="Дополнительный бонус к модификатору Ловкости: черты и особенности класса" style="width:90px"></div></div>
            </div>

            <div class="profile-col">
              <div class="kv"><div class="k">Раса</div><div class="v"><select data-sheet-path="info.race.value" data-race-select style="width:190px" ${canEdit ? "" : "disabled"}>${raceOptions}</select></div></div>
              <div class="kv"><div class="k">Архетип расы</div><div class="v"><input type="text" data-sheet-path="info.raceArchetype.value" style="width:180px"></div></div>
              <div class="kv"><div class="k">Предыстория</div><div class="v"><input type="text" data-sheet-path="info.background.value" style="width:180px"></div></div>
              <div class="kv"><div class="k">Мировоззрение</div><div class="v"><input type="text" data-sheet-path="info.alignment.value" style="width:180px"></div></div>
            </div>
          </div>
        </div>

        <div class="sheet-section" style="margin-top:12px;">
          <h3>Характеристики и навыки</h3>
          ${renderAbilitiesGrid(vm)}
        </div>

        <div class="lss-bottom-stack">
          ${renderPassives(vm)}
          ${renderProfBox(vm)}
        </div>
      </div>
    `;
  }

  // ================== RENDER: SPELLS ==================


function renderSpellCard({ level, name, href, desc, action }) {
    const safeHref = escapeHtml(href || "");
    const safeName = escapeHtml(name || href || "(без названия)");
    const text = cleanupSpellDesc(desc || "");
    const lvl = safeInt(level, 0);
    const actionType = String(action?.type || '').trim().toLowerCase();
    const teleportFeet = Math.max(0, safeInt(action?.rangeFeet, 0));

    const hrefRaw = String(href || "");
    const isHttp = /^https?:\/\//i.test(hrefRaw);
    const isSrd = /^srd:\/\//i.test(hrefRaw);
    const isManual = /^manual:\/\//i.test(hrefRaw);
    // SRD-заклинания должны выглядеть как обычные карточки:
    // отдельным остаётся только цвет названия (оранжевый).
    const sourceClass = isManual ? "spell-item--manual" : (isHttp ? "spell-item--link" : "");
    const titleClass = isSrd ? "spell-item-title spell-item-title--srd" : (isManual ? "spell-item-title spell-item-title--manual" : "spell-item-title");
    const linkClass = "spell-item-link";
    const titleHtml = isHttp
      ? `<a class="${linkClass}" href="${safeHref}" target="_blank" rel="noopener noreferrer">${safeName}</a>`
      : `<span class="${titleClass}">${safeName}</span>`;

    const actionSvg = `
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M12 2.5c3.6 2.2 6 5.1 6 8.4 0 4.5-3.6 8.6-6 10.6-2.4-2-6-6.1-6-10.6 0-3.3 2.4-6.2 6-8.4z" fill="currentColor" opacity="0.95"></path>
        <path d="M12 7.2v6.3" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="1.6" stroke-linecap="round"></path>
        <path d="M9.2 10.4h5.6" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="1.6" stroke-linecap="round"></path>
      </svg>
    `;

    return `
      <div class="spell-item ${sourceClass}" data-spell-url="${safeHref}" data-spell-level="${lvl}">
        <div class="spell-item-head">
          <div class="spell-item-titlewrap">
            ${titleHtml}
          </div>

          <div class="spell-item-controls">
            <button class="spell-cast-btn" type="button" data-spell-cast title="Применить">${actionSvg}</button>

            <div class="spell-item-actions">
              <button class="spell-desc-btn" type="button" data-spell-desc-toggle>Описание</button>
              <button class="spell-del-btn" type="button" data-spell-delete>Удалить</button>
            </div>
          </div>
        </div>
        <div class="spell-item-desc hidden">
          <textarea class="spell-desc-editor" data-spell-desc-editor rows="6" placeholder="Описание (можно редактировать)…">${escapeHtml(text)}</textarea>
          <div class="sheet-card" style="margin-top:8px; padding:10px;">
            <div style="display:grid; grid-template-columns:minmax(140px, 180px) minmax(120px, 1fr); gap:8px; align-items:end;">
              <label style="display:flex; flex-direction:column; gap:4px;">
                <span class="sheet-note">Действие</span>
                <select data-spell-action-type>
                  <option value="" ${actionType ? '' : 'selected'}>Нет</option>
                  <option value="teleport" ${actionType === 'teleport' ? 'selected' : ''}>Телепортация</option>
                </select>
              </label>
              <label data-spell-teleport-wrap style="display:${actionType === 'teleport' ? 'flex' : 'none'}; flex-direction:column; gap:4px;">
                <span class="sheet-note">Дистанция телепортации (футы)</span>
                <input type="number" min="0" step="10" value="${escapeHtml(String(teleportFeet || ''))}" data-spell-teleport-feet placeholder="Например 50">
              </label>
            </div>
          </div>
          <div class="sheet-note" style="margin-top:6px;">Сохраняется автоматически.</div>
        </div>
      </div>
    `;
  }

  function renderSlots(vm) {
    const slots = Array.isArray(vm?.slots) ? vm.slots : [];
    if (!slots.length) return `<div class="sheet-note">Ячейки заклинаний не указаны.</div>`;

    const countByLevel = {};
    (vm.spellsByLevel || []).forEach(b => {
      const lvl = Number(b.level);
      if (!Number.isFinite(lvl)) return;
      countByLevel[lvl] = Array.isArray(b.items) ? b.items.length : 0;
    });

    const cells = slots.slice(0, 9).map(s => {
      const total = Math.max(0, Math.min(12, numLike(s.total, 0)));
      const filled = Math.max(0, Math.min(total, numLike(s.filled, 0)));
      const current = Math.max(0, total - filled); // доступные (для кружков)
      const spellsCount = countByLevel[s.level] || 0;

      const dots = Array.from({ length: total })
        .map((_, i) => {
          const on = i < current;
          return `<span class="slot-dot${on ? " is-available" : ""}" data-slot-level="${s.level}"></span>`;
        })
        .join("");

      return `
        <div class="slot-cell" data-slot-level="${s.level}">
          <div class="slot-top">
            <div class="slot-level">Ур. ${s.level}</div>
            <div class="slot-nums">
              <span class="slot-spells" title="Кол-во заклинаний уровня">${spellsCount}</span>
              <span class="slot-sep">/</span>
              <input class="slot-current slot-current-input" type="number" min="0" max="12" value="${escapeHtml(String(total))}" data-slot-level="${s.level}" title="Всего ячеек (редактируемое)">
            </div>
          </div>
          <div class="slot-dots" data-slot-dots="${s.level}">
            ${dots || `<span class="slot-dots-empty">—</span>`}
          </div>
        </div>
      `;
    }).join("");

    return `
      <div class="slots-frame">
        <div class="slots-grid">
          ${cells}
        </div>
      </div>
    `;
  }

  function renderSpellsByLevel(vm) {
    const spellNameByHref = (vm?.spellNameByHref && typeof vm.spellNameByHref === "object") ? vm.spellNameByHref : {};
    const spellDescByHref = (vm?.spellDescByHref && typeof vm.spellDescByHref === "object") ? vm.spellDescByHref : {};
    const blocks = (vm?.spellsByLevel || []).map(b => {
      const lvl = safeInt(b.level, 0);
      const title = (lvl === 0) ? "Заговоры (0)" : `Уровень ${lvl}`;

      const items = (b.items || []).map(it => {
        if (it.href) {
          const name = spellNameByHref[it.href] || it.text;
          const desc = spellDescByHref[it.href] || "";
          const action = (vm?.spellActionByHref && typeof vm.spellActionByHref === 'object') ? vm.spellActionByHref[it.href] : null;
          return renderSpellCard({ level: lvl, name, href: it.href, desc, action });
        }
        return `<span class="sheet-pill">${escapeHtml(it.text)}</span>`;
      }).join("");

      return `
        <div class="sheet-card">
          <div class="spells-level-header">
            <h4 style="margin:0">${escapeHtml(title)}</h4>
            <button class="spell-add-btn" type="button" data-spell-add data-spell-level="${lvl}">${lvl === 0 ? "Добавить заговор" : "Добавить заклинание"}</button>
          </div>

          <div class="spells-level-pills">
            ${items || `<div class="sheet-note">Пока пусто. Добавляй кнопкой выше или через «Выбор из базы».</div>`}
          </div>
        </div>
      `;
    }).join("");

    return `<div class="sheet-grid-1">${blocks}</div>`;
  }

  function renderSpellsTab(vm) {
    const base = (vm?.spellsInfo?.base || "").trim() || "int";

    const statScoreByKey = {};
    (vm?.stats || []).forEach(s => { statScoreByKey[s.k] = safeInt(s.score, 10); });

    const prof = safeInt(vm?.profBonus, 0);
    const abilScore = safeInt(statScoreByKey[base], 10);
    const abilMod = abilityModFromScore(abilScore);

    const computedAttack = prof + abilMod;
    const computedSave = 8 + prof + abilMod;

    const rawSave = (vm?.spellsInfo?.save ?? "").toString().trim();
    const saveVal = rawSave !== "" ? String(numLike(rawSave, computedSave)) : String(computedSave);

    // Бонус атаки: всегда по формуле Владение + модификатор выбранной характеристики
    // (ручной оверрайд хранится в sheet.spellsInfo.mod.customModifier и применяется в updateSpellsMetrics)
    const atkVal = String(computedAttack);

    const abilityOptions = [
      ["str","Сила"],
      ["dex","Ловкость"],
      ["con","Телосложение"],
      ["int","Интеллект"],
      ["wis","Мудрость"],
      ["cha","Харизма"],
    ];

    return `
      <div class="sheet-section">
        <h3>Заклинания</h3>

        <div class="sheet-card spells-metrics-card fullwidth">
          <div class="spell-metric spell-metric-full">
            <div class="spell-metric-label">Характеристика</div>
            <div class="spell-metric-val spell-metric-control">
              <select class="spell-ability-select" data-spell-base-ability>
                ${abilityOptions.map(([k,l]) => `<option value="${k}" ${k===base?'selected':''}>${l}</option>`).join("")}
              </select>
            </div>
          </div>

          <div class="spell-metrics">
            <div class="spell-metric">
              <div class="spell-metric-label">СЛ спасброска</div>
              <div class="spell-metric-val">${escapeHtml(String(saveVal))}</div>
            </div>

            <div class="spell-metric">
              <div class="spell-metric-label spell-metric-label-row">Бонус атаки
  <button class="spell-dice-btn spell-dice-btn--header" type="button" data-spell-roll-header title="Бросок атаки">
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M12 2 20.5 7v10L12 22 3.5 17V7L12 2Z" fill="currentColor" opacity="0.95"></path>
      <path d="M12 2v20M3.5 7l8.5 5 8.5-5M3.5 17l8.5-5 8.5 5" fill="none" stroke="rgba(0,0,0,0.35)" stroke-width="1.2"></path>
    </svg>
  </button>
</div>
              <div class="spell-metric-val spell-metric-control">
                <input class="spell-attack-input" data-spell-attack-bonus type="number" step="1" min="-20" max="30" value="${escapeHtml(String(atkVal))}" />
              </div>
            </div>
          </div>
          <div class="sheet-note" style="margin-top:8px;">
            Бонус атаки по умолчанию: <b>Владение</b> (${prof}) + <b>модификатор выбранной характеристики</b> (${formatMod(abilMod)}).
          </div>
        </div>

        <div class="sheet-card fullwidth" style="margin-top:10px;">
          <h4>Ячейки</h4>
          ${renderSlots(vm)}
          <div class="sheet-note" style="margin-top:6px;">
            Формат: <b>кол-во заклинаний</b> / <b>всего ячеек</b> (второе число редактируемое, max 12). Кружки показывают доступные (неиспользованные) ячейки.
          </div>
        </div>

        <div class="sheet-section" style="margin-top:10px;">
          <div class="spells-list-header"><h3 style="margin:0">Заклинания</h3><button class="spell-db-btn" type="button" data-spell-db>База SRD</button></div>
          ${renderSpellsByLevel(vm)}
          <div class="sheet-note" style="margin-top:8px;">
            Подсказка: если в твоём .json ссылки на  — они кликабельны.
          </div>
        </div>
      </div>
    `;
  }

  // ================== OTHER TABS ==================

function renderCombatTab(vm) {
  const statModByKey = {};
  (vm?.stats || []).forEach(s => { statModByKey[s.k] = safeInt(s.mod, 0); });

  const profBonus = safeInt(vm?.profBonus, 2);

  const abilityOptions = [
    { k: "str", label: "Сила" },
    { k: "dex", label: "Ловкость" },
    { k: "con", label: "Телосложение" },
    { k: "int", label: "Интеллект" },
    { k: "wis", label: "Мудрость" },
    { k: "cha", label: "Харизма" }
  ];

  const diceOptions = ["к4","к6","к8","к10","к12","к20"];

  const calcAtk = (w) => {
    const statMod = safeInt(statModByKey[w.ability] ?? 0, 0);
    const prof = w.prof ? profBonus : 0;
    const extra = safeInt(w.extraAtk, 0);
    return statMod + prof + extra;
  };

  const d20Svg = `
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M12 2 20.5 7v10L12 22 3.5 17V7L12 2Z" fill="currentColor" opacity="0.95"></path>
      <path d="M12 2v20M3.5 7l8.5 5 8.5-5M3.5 17l8.5-5 8.5 5" fill="none" stroke="rgba(0,0,0,0.35)" stroke-width="1.2"></path>
    </svg>
  `;

  const actionSvg = `
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M12 2.5c3.6 2.2 6 5.1 6 8.4 0 4.5-3.6 8.6-6 10.6-2.4-2-6-6.1-6-10.6 0-3.3 2.4-6.2 6-8.4z" fill="currentColor" opacity="0.95"></path>
      <path d="M12 7.2v6.3" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="1.6" stroke-linecap="round"></path>
      <path d="M9.2 10.4h5.6" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="1.6" stroke-linecap="round"></path>
    </svg>
  `;


  const weapons = Array.isArray(vm?.weapons) ? vm.weapons : [];

  const listHtml = weapons.length
    ? weapons.map(w => {
        if (w.kind === "legacy") {
          // на всякий случай
          return `
            <div class="sheet-card weapon-card legacy">
              <div class="sheet-note">Оружие legacy. Перезагрузи json или добавь оружие через кнопку «Добавить оружие».</div>
            </div>
          `;
        }

        const atk = calcAtk(w);
        const collapsed = !!w.collapsed;
        const title = String(w.name || "");

        return `
          <div class="sheet-card weapon-card" data-weapon-idx="${w.idx}">
            <div class="weapon-head ${collapsed ? "is-collapsed" : "is-expanded"}">
              <input class="weapon-title-input"
                     type="text"
                     value="${escapeHtml(title)}"
                     title="${escapeHtml(title)}"
                     placeholder="Название"
                     data-weapon-field="name">

              <div class="weapon-actions">
                <div class="weapon-prof-quick weapon-prof-quick-inline"><div class="weapon-fieldlabel">Бонус владения</div><button class="weapon-prof-dot ${w.prof ? "active" : ""}" type="button" data-weapon-prof title="Владение: +${profBonus} к бонусу атаки"></button></div>
                <button class="weapon-btn" type="button" data-weapon-toggle-desc>${collapsed ? "Показать" : "Скрыть"}</button>
                <button class="weapon-btn danger" type="button" data-weapon-del>Удалить</button>
              </div>
            </div>

            <!-- рамка под названием: Бонус атаки + Урон (всегда видима) -->
            <div class="weapon-summary">
              <div class="weapon-sum-item">
                <div class="weapon-sum-label">
                  <span>Атака</span>
                  <button class="weapon-dice-btn" type="button" data-weapon-roll-atk title="Бросок атаки">${d20Svg}</button>
                </div>
                <div class="weapon-sum-val" data-weapon-atk>${escapeHtml(formatMod(atk))}</div>
              </div>

              <div class="weapon-sum-item">
                <div class="weapon-sum-label">
                  <span>Урон</span>
                  <button class="weapon-dice-btn" type="button" data-weapon-roll-dmg title="Бросок урона">${d20Svg}</button>
                </div>
                <div class="weapon-sum-val" data-weapon-dmg>${renderWeaponDamageSummary(w)}</div>
              </div>
            </div>

            <div class="weapon-damage-extras" data-weapon-damage-extras ${getWeaponDamageModifiers(w).length ? '' : 'hidden'}>${renderWeaponDamageExtras(w)}</div>
            <!-- всё ниже скрывается кнопкой Скрыть -->
            <div class="weapon-details ${collapsed ? "collapsed" : ""}">
              <div class="weapon-details-grid">
                <div class="weapon-fieldbox weapon-ability">
                  <div class="weapon-ability-row">
                    <div class="weapon-ability-main-wrap">
                      <div class="weapon-fieldlabel">Характеристика</div>
                      <select class="weapon-select weapon-ability-main" data-weapon-field="ability">
                        ${abilityOptions.map(o => `<option value="${o.k}" ${o.k === w.ability ? "selected" : ""}>${escapeHtml(o.label)}</option>`).join("")}
                      </select>
                    </div>
                    <div class="weapon-ability-extra-wrap">
                      <div class="weapon-fieldlabel">Доп. модификатор</div>
                      <input class="weapon-num weapon-extra" type="number" step="1"
                             value="${escapeHtml(String(safeInt(w.extraAtk, 0)))}"
                             data-weapon-field="extraAtk">
                    </div>
                  </div>
                </div>

                <div class="weapon-fieldbox weapon-dmg-edit">
                  <div class="weapon-fieldlabel">Урон (редакт.)</div>
                  <div class="weapon-dmg-mini">
                    <input class="weapon-num weapon-dmg-num" type="number" min="0" step="1"
                           value="${escapeHtml(String(Math.max(0, safeInt(w.dmgNum, 1))))}"
                           data-weapon-field="dmgNum">
                    <select class="weapon-select weapon-dice" data-weapon-field="dmgDice">
                      ${diceOptions.map(d => `<option value="${d}" ${d === w.dmgDice ? "selected" : ""}>${escapeHtml(d)}</option>`).join("")}
                    </select>
                    <input class="weapon-text weapon-dmg-type weapon-dmg-type-inline" type="text"
                           value="${escapeHtml(String(w.dmgType || ""))}"
                           placeholder="вид урона (колющий/рубящий/...)"
                           data-weapon-field="dmgType">
                  </div>
                </div>
              </div>

              ${renderWeaponDamageModifiers(w)}
              <div class="weapon-desc">
                <textarea class="sheet-textarea weapon-desc-text" rows="4"
                          placeholder="Описание оружия..."
                          data-weapon-field="desc">${escapeHtml(String(w.desc || ""))}</textarea>
              </div>
            </div>
          </div>
        `;
      }).join("")
    : `<div class="sheet-note">Оружие пока не добавлено. Нажми «Добавить оружие».</div>`;

  return `
    <div class="sheet-section" data-combat-root>
      <div class="combat-toolbar">
        <h3>Бой</h3>
        <button class="weapon-add-btn" type="button" data-weapon-add>Добавить оружие</button>
      </div>

      <div class="weapons-list">
        ${listHtml}
      </div>

      <!-- ===== Способности (ячейки + подспособности d20) ===== -->
      <div class="sheet-card combat-powers-card" style="margin-bottom:12px;">
        <div class="combat-powers-head">
          <h4 style="margin:0;">Способности</h4>
          <button class="weapon-add-btn" type="button" data-combat-power-def-add>Добавить</button>
        </div>
        <div class="combat-powers-defs">
          ${(() => {
            const defs = Array.isArray(vm?.combatPowersDefs) ? vm.combatPowersDefs : [];
            if (!defs.length) return `<div class="sheet-note">Пока нет способностей. Нажми «Добавить».</div>`;

            const statOpts = [
              { k: '-', label: '—' },
              { k: 'str', label: 'Сила' },
              { k: 'dex', label: 'Ловкость' },
              { k: 'con', label: 'Телосложение' },
              { k: 'int', label: 'Интеллект' },
              { k: 'wis', label: 'Мудрость' },
              { k: 'cha', label: 'Харизма' },
            ];

            return defs.map((d, idx) => {
              const id = escapeHtml(String(d?.id || idx));
              const name = escapeHtml(String(d?.name || `Способность-${idx+1}`));
              const desc = escapeHtml(String(d?.desc || ''));
              const slotsMax = Math.max(0, safeInt(d?.slotsMax, 0));
              const states = Array.isArray(d?.slotsState) ? d.slotsState : [];
              const recharge = String(d?.recharge || 'short');
              const collapsed = !!d?.collapsed;
              const subs = Array.isArray(d?.subs) ? d.subs : [];

              const dots = (slotsMax > 0)
                ? `<div class="cpw-dots" data-cpw-def-dots>${Array.from({length: slotsMax}).map((_, di) => {
                    const on = !!states[di];
                    return `<button class="cpw-dotbtn ${on ? 'on' : 'off'}" type="button" data-cpw-dot="${di}" title="Ячейка"></button>`;
                  }).join('')}</div>`
                : `<div class="cpw-dots cpw-dots--empty">Ячеек нет</div>`;

              return `
                <div class="combat-power-def" data-cpw-def-id="${id}">
                  <div class="cpw-def-head">
                    <input class="weapon-title-input cpw-def-name" type="text" value="${name}" placeholder="Название" data-cpw-def-name>
                    <div class="weapon-actions">
                      <button class="weapon-btn" type="button" data-cpw-def-add-sub>Добавить способность</button>
                      <button class="weapon-btn" type="button" data-cpw-def-toggle-desc>${collapsed ? 'Описание' : 'Скрыть'}</button>
                      <button class="weapon-btn danger" type="button" data-cpw-def-del>Удалить</button>
                    </div>
                  </div>

                  <div class="cpw-def-grid">
                    <div class="cpw-field">
                      <div class="weapon-fieldlabel">Ячейки</div>
                      <input class="weapon-num" type="number" min="0" max="30" step="1" value="${escapeHtml(String(slotsMax))}" data-cpw-def-slots>
                    </div>
                    <div class="cpw-field">
                      <div class="weapon-fieldlabel">Использования</div>
                      ${dots}
                    </div>
                    <div class="cpw-field">
                      <div class="weapon-fieldlabel">Способ восстановления</div>
                      <select class="weapon-select" data-cpw-def-recharge>
                        <option value="short" ${recharge === 'short' ? 'selected' : ''}>короткий отдых</option>
                        <option value="long" ${recharge === 'long' ? 'selected' : ''}>длинный отдых</option>
                      </select>
                    </div>
                  </div>

                  <div class="cpw-def-desc ${collapsed ? 'collapsed' : ''}">
                    <textarea class="sheet-textarea" rows="4" placeholder="Описание..." data-cpw-def-desc>${desc}</textarea>
                  </div>

                  <div class="cpw-sublist" data-cpw-sublist>
                    ${(() => {
                      if (!subs.length) return `<div class="sheet-note">Подспособностей пока нет. Нажми «Добавить способность».</div>`;
                      return subs.map((s, si) => {
                        const sid = escapeHtml(String(s?.id ?? si));
                        const sname = escapeHtml(String(s?.name || `Способность-${si+1}`));
                        const sstat = String(s?.stat || '-');
                        const sexec = (String(s?.exec || s?.mode || 'attack') === 'action') ? 'action' : 'attack';
                        const scoll = !!s?.collapsed;
                        const sdesc = escapeHtml(String(s?.desc || ''));
                        return `
                          <div class="cpw-sub" data-cpw-sub-id="${sid}">
                            <div class="cpw-sub-head">
                              <input class="weapon-title-input cpw-sub-name" type="text" value="${sname}" placeholder="Название" data-cpw-sub-name>
                              <div class="cpw-sub-right">
                                <select class="cpw-exec" data-cpw-sub-exec title="Способ исполнения">
                                  <option value="action" ${sexec === 'action' ? 'selected' : ''}>Действие</option>
                                  <option value="attack" ${sexec === 'attack' ? 'selected' : ''}>Атака</option>
                                </select>
                                ${sexec === 'attack' ? `
                                  <select class="cpw-stat" data-cpw-sub-stat>
                                    ${statOpts.map(o => `<option value="${o.k}" ${o.k === sstat ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
                                  </select>
                                ` : ``}
                                ${sexec === 'attack' ? `
                                  <button class="cpw-dice" type="button" data-cpw-sub-roll title="Бросок: d20 + модификатор">${d20Svg}</button>
                                ` : `
                                  <button class="cpw-action" type="button" data-cpw-sub-action title="Применить действие">${actionSvg}</button>
                                `}
                                <button class="weapon-btn" type="button" data-cpw-sub-toggle-desc>${scoll ? 'Описание' : 'Скрыть'}</button>
                                <button class="weapon-btn danger" type="button" data-cpw-sub-del>✕</button>
                              </div>
                            </div>
                            <div class="cpw-sub-desc ${scoll ? 'collapsed' : ''}">
                              <textarea class="sheet-textarea" rows="3" placeholder="Описание..." data-cpw-sub-desc>${sdesc}</textarea>
                            </div>
                          </div>
                        `;
                      }).join('');
                    })()}
                  </div>
                </div>
              `;
            }).join('');
          })()}
        </div>
      </div>

      <div class="sheet-card combat-abilities-card" style="margin-top:0;">
        <div class="combat-abilities-head">
          <h4 style="margin:0;">Умения</h4>
          <button class="weapon-add-btn" type="button" data-combat-ability-add>Добавить</button>
        </div>

        <div class="combat-abilities-list">
          ${(() => {
            const arr = Array.isArray(vm?.combatAbilitiesEntries) ? vm.combatAbilitiesEntries : [];
            if (!arr.length) return `<div class="sheet-note">Пока пусто. Нажми «Добавить».</div>`;
            return arr.map((e, idx) => {
              const title = escapeHtml(String(e?.title || `Умение-${idx+1}`));
              const text = escapeHtml(String(e?.text || ""));
              const collapsed = !!e?.collapsed;
              return `
                <div class="combat-ability-item" data-combat-ability-idx="${idx}">
                  <div class="combat-ability-head">
                    <input class="weapon-title-input combat-ability-title" type="text"
                           value="${title}" placeholder="Название" data-combat-ability-title>
                    <div class="weapon-actions">
                      <button class="weapon-btn" type="button" data-combat-ability-toggle>${collapsed ? "Показать" : "Скрыть"}</button>
                      <button class="weapon-btn danger" type="button" data-combat-ability-del>Удалить</button>
                    </div>
                  </div>
                  <div class="combat-ability-body ${collapsed ? "collapsed" : ""}">
                    <textarea class="sheet-textarea combat-ability-text" rows="4"
                              placeholder="Описание..."
                              data-combat-ability-text>${text}</textarea>
                  </div>
                </div>
              `;
            }).join("");
          })()}
        </div>
      </div>
    </div>
  `;
}

  const EQUIP_TAB_DEFS = [
    { id: "weapons", label: "Оружие", icon: "⚔️" },
    { id: "armor", label: "Доспехи", icon: "🛡️" },
    { id: "adventuring_gear", label: "Снаряжение", icon: "🎒" },
    { id: "tools", label: "Инструменты", icon: "🧰" },
    { id: "mounts_animals", label: "Животные", icon: "🐎" },
    { id: "tack_vehicles", label: "Упряжь/Повозки", icon: "🛷" },
    { id: "water_vehicles", label: "Водный транспорт", icon: "⛵" },
    { id: "trade_goods", label: "Товары", icon: "📦" },
    { id: "lifestyle_expenses", label: "Образ жизни", icon: "🏕️" },
    { id: "other", label: "Другое", icon: "✨" }
  ];

  function fmtCost(cost) {
    if (!cost || typeof cost !== "object") return "—";
    const a = (cost.amount ?? cost.value ?? "");
    const c = String(cost.coin || cost.coin_ru || "").toLowerCase();
    const RU = { cp: "мм", sp: "см", ep: "эм", gp: "зм", pp: "пм" };
    const coin = cost.coin_ru || RU[c] || cost.coin || "";
    if (a === "" && !coin) return "—";
    return `${escapeHtml(String(a))} ${escapeHtml(String(coin))}`.trim();
  }
function renderInvItemCard(item, tabId, idx, canEdit) {
  const it = item && typeof item === "object" ? item : {};
  const name = it.name_ru || it.name || it.name_en || "(без названия)";
  const qty = safeInt(it.qty, 1);

  const costObj = (it.cost && typeof it.cost === "object") ? it.cost : { amount: 0, coin: "gp" };
  const coinCode = String(costObj.coin || costObj.coin_ru || "gp").toLowerCase();
  const RU = { cp: "мм", sp: "см", ep: "эм", gp: "зм", pp: "пм" };
  const costText = fmtCost(costObj);

  const wObj = (it.weight && typeof it.weight === "object") ? it.weight : { lb: 0, text: "" };
  const wLb = (wObj.lb != null && wObj.lb !== "") ? safeInt(wObj.lb, 0) : 0;
  const wText = (wObj.text || (wObj.lb != null ? `${wLb} фн.` : "")) || "—";

  const desc = String(it.description_ru || it.desc_ru || it.desc || "").trim();
  const details = String(it.details_ru || it.long_description_ru || it.long_desc_ru || "").trim();

  // Items from SRD DB / Shop: we keep UI simpler (no extra "Описание" button).
  const fromDb = !!it._fromDb || (String(it._source || '').toLowerCase() === 'db') || (String(it._source || '').toLowerCase() === 'shop');

  // По умолчанию описание у предметов СВЁРНУТО.
  // Если пользователь уже менял состояние — используем сохранённое значение.
  const descCollapsed = (typeof it.descCollapsed === 'undefined') ? true : !!it.descCollapsed;
  const detailsOpen = !!it.detailsOpen;

  const extra = (() => {
    if (it.type === "weapon" && it.weapon) {
      const dmg = it.weapon.damage ? `Урон: ${escapeHtml(String(it.weapon.damage))} (${escapeHtml(String(it.weapon.damage_type || ""))})` : "";
      const props = it.weapon.properties_ru ? `Свойства: ${escapeHtml(String(it.weapon.properties_ru))}` : "";
      return [dmg, props].filter(Boolean).map(t => `<div class="equip-meta">${t}</div>`).join("");
    }
    if (it.type === "armor" && it.armor) {
      const ac = it.armor.ac ? `КД: ${escapeHtml(String(it.armor.ac))}` : "";
      const st = (it.armor.str_req != null && String(it.armor.str_req).trim() !== "") ? `Сила: ${escapeHtml(String(it.armor.str_req))}` : "";
      const dis = it.armor.stealth_disadv ? `Помеха скрытности` : "";
      return [ac, st, dis].filter(Boolean).map(t => `<div class="equip-meta">${t}</div>`).join("");
    }
    return "";
  })();

  const costEditor = canEdit ? `
    <div class="equip-editline equip-editline--row">
      <div class="equip-editlbl">Цена</div>
      <input class="equip-editnum" type="number" min="0" max="999999" value="${escapeHtml(String(costObj.amount ?? 0))}"
        data-sheet-path="inventory.${escapeHtml(tabId)}.${idx}.cost.amount">
      <select class="equip-editcoin" data-sheet-path="inventory.${escapeHtml(tabId)}.${idx}.cost.coin">
        <option value="cp" ${coinCode==="cp"?"selected":""}>мм</option>
        <option value="sp" ${coinCode==="sp"?"selected":""}>см</option>
        <option value="ep" ${coinCode==="ep"?"selected":""}>эм</option>
        <option value="gp" ${coinCode==="gp"?"selected":""}>зм</option>
        <option value="pp" ${coinCode==="pp"?"selected":""}>пм</option>
      </select>

      <div class="equip-editspacer"></div>

      <div class="equip-editlbl">Вес</div>
      <input class="equip-editnum" type="number" min="0" max="999999" value="${escapeHtml(String(wLb))}"
        data-sheet-path="inventory.${escapeHtml(tabId)}.${idx}.weight.lb">
      <div class="equip-editunit">фн.</div>
    </div>
  ` : `
    <div class="equip-sub">
      <span class="equip-pill">Цена: ${costText}</span>
      <span class="equip-pill">Вес: ${escapeHtml(String(wText))}</span>
    </div>
  `;

  const descToggleBtn = `
    <button class="weapon-btn" type="button" data-inv-toggle-desc data-tab="${escapeHtml(tabId)}" data-idx="${idx}" aria-expanded="${descCollapsed ? "false" : "true"}" title="Свернуть/развернуть описание">
      ${descCollapsed ? "Показать" : "Скрыть"}
    </button>
  `;

  const detailsToggleBtn = (details && !fromDb) ? `
    <button class="weapon-btn" type="button" data-inv-toggle-details data-tab="${escapeHtml(tabId)}" data-idx="${idx}" title="Подробное описание">
      ${detailsOpen ? "Скрыть описание" : "Описание"}
    </button>
  ` : "";

  const descBlock = canEdit
    ? `
      <div class="equip-descbox ${descCollapsed ? "collapsed" : ""}">
        <textarea class="sheet-textarea equip-descedit" rows="3" data-sheet-path="inventory.${escapeHtml(tabId)}.${idx}.description_ru"
          placeholder="Описание...">${escapeHtml(desc)}</textarea>
      </div>
    `
    : `
      <div class="equip-descbox ${descCollapsed ? "collapsed" : ""}">
        <div class="equip-desc">${desc ? escapeHtml(desc) : `<span class="equip-desc--empty">—</span>`}</div>
      </div>
    `;


  const detailsBlock = (details && !fromDb)
    ? `<div class="equip-details ${detailsOpen ? "" : "collapsed"}">${escapeHtml(details)}</div>`
    : "";

  return `
    <div class="equip-card" data-inv-item data-inv-tabid="${escapeHtml(tabId)}" data-inv-idx="${idx}">
      <div class="equip-head">
        <div class="equip-title">
          ${canEdit ? `<input class="equip-name" type="text" value="${escapeHtml(String(name))}" data-sheet-path="inventory.${escapeHtml(tabId)}.${idx}.name_ru">`
                   : `<div class="equip-name ro">${escapeHtml(String(name))}</div>`}
          ${costEditor}
        </div>

        <div class="equip-actions">
          <div class="equip-qty">
            <span class="equip-qty-lbl">x</span>
            <input class="equip-qty-in" type="number" min="1" max="999" value="${escapeHtml(String(qty))}" ${canEdit ? "" : "disabled"} data-sheet-path="inventory.${escapeHtml(tabId)}.${idx}.qty">
          </div>
          <button class="weapon-btn" type="button" ${canEdit ? "" : "disabled"} data-inv-transfer data-tab="${escapeHtml(tabId)}" data-idx="${idx}" title="Передать игроку">Передать</button>
          <button class="weapon-btn" type="button" ${canEdit ? "" : "disabled"} data-inv-sell data-tab="${escapeHtml(tabId)}" data-idx="${idx}">Продать</button>
          <button class="weapon-btn danger" type="button" ${canEdit ? "" : "disabled"} data-inv-del data-tab="${escapeHtml(tabId)}" data-idx="${idx}">Удалить</button>
          ${descToggleBtn}
          ${detailsToggleBtn}
        </div>
      </div>

      ${extra ? `<div class="equip-extra">${extra}</div>` : ""}
      ${descBlock}
      ${detailsBlock}
    </div>
  `;
}


  function renderInventoryTab(vm, canEdit) {
    const denom = String(vm?.coinsViewDenom || "gp").toLowerCase();
    const legacyItems = escapeHtml(String(vm?.text?.inventoryItems?.value || ""));
    const legacyTreasures = escapeHtml(String(vm?.text?.inventoryTreasures?.value || ""));

    const exchangeTooltip = `
      <div class="exchange-tooltip" role="tooltip">
        <div class="exchange-title">Обменный курс</div>
        <div class="exchange-table">
          <div class="ex-row ex-head">
            <div class="ex-cell">Монета</div>
            <div class="ex-cell">ММ</div>
            <div class="ex-cell">СМ</div>
            <div class="ex-cell">ЭМ</div>
            <div class="ex-cell">ЗМ</div>
            <div class="ex-cell">ПМ</div>
          </div>
          <div class="ex-row">
            <div class="ex-cell ex-coin ex-coin--cp">Медная (мм)</div>
            <div class="ex-cell">1</div>
            <div class="ex-cell">1/10</div>
            <div class="ex-cell">1/50</div>
            <div class="ex-cell">1/100</div>
            <div class="ex-cell">1/1,000</div>
          </div>
          <div class="ex-row">
            <div class="ex-cell ex-coin ex-coin--sp">Серебряная (см)</div>
            <div class="ex-cell">10</div>
            <div class="ex-cell">1</div>
            <div class="ex-cell">1/5</div>
            <div class="ex-cell">1/10</div>
            <div class="ex-cell">1/100</div>
          </div>
          <div class="ex-row">
            <div class="ex-cell ex-coin ex-coin--ep">Электрумовая (эм)</div>
            <div class="ex-cell">50</div>
            <div class="ex-cell">5</div>
            <div class="ex-cell">1</div>
            <div class="ex-cell">1/2</div>
            <div class="ex-cell">1/20</div>
          </div>
          <div class="ex-row">
            <div class="ex-cell ex-coin ex-coin--gp">Золотая (зм)</div>
            <div class="ex-cell">100</div>
            <div class="ex-cell">10</div>
            <div class="ex-cell">2</div>
            <div class="ex-cell">1</div>
            <div class="ex-cell">1/10</div>
          </div>
          <div class="ex-row">
            <div class="ex-cell ex-coin ex-coin--pp">Платиновая (пм)</div>
            <div class="ex-cell">1,000</div>
            <div class="ex-cell">100</div>
            <div class="ex-cell">20</div>
            <div class="ex-cell">10</div>
            <div class="ex-cell">1</div>
          </div>
        </div>
      </div>
    `;


    const coinBox = (key, title, abbr, row) => `
      <div class="coin-box" data-coin-box="${escapeHtml(key)}" data-coin-row="${row}">
        <div class="coin-top">
          <div class="coin-pill coin-pill--${escapeHtml(key)}">${escapeHtml(title)} <span class="coin-pill__abbr">(${escapeHtml(abbr)})</span></div>
        </div>

        <div class="coin-line">
          <input
            class="coin-value"
            type="number"
            min="0"
            max="999999"
            data-sheet-path="coins.${escapeHtml(key)}.value"
          />

          <div class="coin-adjust">
            <button class="coin-btn coin-btn--minus" data-coin-op="minus" data-coin-key="${escapeHtml(key)}">-</button>
            <input class="coin-delta" type="number" min="0" max="999999" value="1" data-coin-delta="${escapeHtml(key)}" />
            <button class="coin-btn coin-btn--plus" data-coin-op="plus" data-coin-key="${escapeHtml(key)}">+</button>
          </div>
        </div>
      </div>
    `;

    const totalBox = `
      <div class="coin-box coin-box--total" data-coin-box="total">
        <div class="coin-top coin-top--between">
          <div class="coin-pill">Итог</div>
          <select class="coin-select" data-coins-total-denom data-sheet-path="coinsView.denom">
            <option value="cp" ${denom === "cp" ? "selected" : ""}>мм</option>
            <option value="sp" ${denom === "sp" ? "selected" : ""}>см</option>
            <option value="ep" ${denom === "ep" ? "selected" : ""}>эм</option>
            <option value="gp" ${denom === "gp" ? "selected" : ""}>зм</option>
            <option value="pp" ${denom === "pp" ? "selected" : ""}>пм</option>
          </select>
        </div>

        <div class="coin-line">
          <input class="coin-value coin-total" type="text" readonly data-coins-total value="0" />
          <div class="coin-total-hint">по курсу D&D</div>
        </div>
      </div>
    `;

    return `
      <div class="sheet-section">
        <h3>Инвентарь</h3>

        <div class="sheet-card fullwidth coins-card">
          <div class="coins-head">
            <h4 style="margin:0">Монеты</h4>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:flex-end;">
              <button class="weapon-btn" type="button" ${canEdit ? "" : "disabled"} data-coins-transfer>Передать монеты</button>
              <div class="exchange-pill" tabindex="0">
                Обменный курс
                ${exchangeTooltip}
              </div>
            </div>
          </div>

          <div class="coins-grid coins-grid--row1">
            ${coinBox("cp", "Медная", "мм", 1)}
            ${coinBox("sp", "Серебряная", "см", 1)}
            ${coinBox("gp", "Золотая", "зм", 1)}
          </div>

          <div class="coins-grid coins-grid--row2">
            ${coinBox("ep", "Электрумовая", "эм", 2)}
            ${coinBox("pp", "Платиновая", "пм", 2)}
            ${totalBox}
          </div>
        </div>

        <div class="sheet-card fullwidth" style="margin-top:10px" data-inventory-root>
          <div class="equip-topline">
            <h4 style="margin:0">Инвентарь</h4>
            <div class="equip-top-actions">
              <button class="weapon-btn" type="button" ${canEdit ? "" : "disabled"} data-inv-open-db>📚 База предметов</button>
              <button class="weapon-btn" type="button" ${canEdit ? "" : "disabled"} data-inv-add-manual>Добавить вручную</button>
            </div>
          </div>

          <div class="equip-subtabs-frame">
            <div class="equip-subtabs" role="tablist">
              ${(EQUIP_TAB_DEFS).map(t => {
                const active = String(vm?.inventory?.activeTab || "weapons") === t.id;
                return `
                  <button class="equip-subtab ${active ? "active" : ""}" type="button" data-inv-subtab="${escapeHtml(t.id)}" title="${escapeHtml(t.label)}">
                    <span class="equip-subtab__label">${escapeHtml(t.label)}</span>
                    <span class="equip-subtab__icon" aria-hidden="true">${escapeHtml(t.icon || "•")}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>

          <div class="equip-list" data-inv-list>
            ${(() => {
              const inv = vm?.inventory && typeof vm.inventory === "object" ? vm.inventory : null;
              const tabId = String(inv?.activeTab || "weapons");
              const arr = Array.isArray(inv?.[tabId]) ? inv[tabId] : [];
              if (!arr.length) return `<div class="sheet-note">Пока пусто. Нажми «База предметов» или «Добавить вручную».</div>`;
              return arr.map((it, idx) => renderInvItemCard(it, tabId, idx, canEdit)).join("");
            })()}
          </div>

          <div class="sheet-note" style="margin-top:10px; opacity:0.85">
            Legacy-поля ниже оставлены для совместимости старых сохранений (можно не использовать).
          </div>
          <div class="equip-legacy">
            <div class="kv" style="margin-top:8px"><div class="k">Предметы (legacy)</div><div class="v" style="width:100%"><textarea class="sheet-textarea" rows="4" data-legacy-inv-notes="items" data-sheet-path="text.inventoryItems.value" placeholder="Список предметов...">${legacyItems}</textarea></div></div>
            <div class="kv" style="margin-top:8px"><div class="k">Сокровища (legacy)</div><div class="v" style="width:100%"><textarea class="sheet-textarea" rows="4" data-legacy-inv-notes="treasures" data-sheet-path="text.inventoryTreasures.value" placeholder="Сокровища...">${legacyTreasures}</textarea></div></div>
          </div>
        </div>
      </div>
    `;
  }
function renderShopTab(vm, canEdit) {
  return `
    <div class="sheet-section" data-shop-root>
      <h3>Магазин</h3>

      <div class="sheet-card fullwidth">
        <div class="equip-topline">
          <h4 style="margin:0">Каталог SRD</h4>
          <div class="equip-top-actions">
            <button class="weapon-btn" type="button" ${canEdit ? "" : "disabled"} data-shop-open-db>Открыть снова</button>
          </div>
        </div>

        <div class="sheet-note">
          Каталог открывается поверх листа персонажа. Выбирай предметы и покупай за монеты — они сразу попадут в инвентарь (и оружие — в «Бой»).
        </div>
      </div>
    </div>
  `;
}


  function renderPersonalityTab(vm) {
    const genderVal = String(vm?.gender || "male");
    const bodySizeVal = String(vm?.bodySize || "Средние");
    const personality = (vm && typeof vm.personality === "object" && vm.personality) ? vm.personality : {};
    const backstory = escapeHtml(String(personality.backstory || ""));
    const allies = escapeHtml(String(personality.allies || ""));
    const traits = escapeHtml(String(personality.traits || ""));
    const ideals = escapeHtml(String(personality.ideals || ""));
    const bonds = escapeHtml(String(personality.bonds || ""));
    const flaws = escapeHtml(String(personality.flaws || ""));
    return `
      <div class="sheet-section">
        <h3>Личность</h3>

        <div class="sheet-grid-2">
          <div class="sheet-card">
            <h4>Внешность</h4>
            <div class="notes-details-grid">
              <div class="kv"><div class="k">Пол</div><div class="v">
                <select data-sheet-path="notes.details.gender.value" data-gender-select style="width:140px">
                  <option value="male" ${genderVal==="male"?"selected":""}>Мужской</option>
                  <option value="female" ${genderVal==="female"?"selected":""}>Женский</option>
                </select>
              </div></div>

<div class="kv"><div class="k">Габарит тела</div><div class="v">
  <select data-sheet-path="notes.details.bodySize.value" style="width:140px">
    <option value="Крохотное" ${bodySizeVal==="Крохотное"?"selected":""}>Крохотное</option>
    <option value="Маленькое" ${bodySizeVal==="Маленькое"?"selected":""}>Маленькое</option>
    <option value="Средние" ${bodySizeVal==="Средние"?"selected":""}>Средние</option>
    <option value="Большое" ${bodySizeVal==="Большое"?"selected":""}>Большое</option>
    <option value="Огромное" ${bodySizeVal==="Огромное"?"selected":""}>Огромное</option>
  </select>
</div></div>
              <div class="kv"><div class="k">Рост</div><div class="v"><input type="text" data-sheet-path="notes.details.height.value" style="width:140px"></div></div>
              <div class="kv"><div class="k">Вес</div><div class="v"><input type="text" data-sheet-path="notes.details.weight.value" style="width:140px"></div></div>
              <div class="kv"><div class="k">Возраст</div><div class="v"><input type="text" data-sheet-path="notes.details.age.value" style="width:140px"></div></div>
              <div class="kv"><div class="k">Глаза</div><div class="v"><input type="text" data-sheet-path="notes.details.eyes.value" style="width:140px"></div></div>
              <div class="kv"><div class="k">Кожа</div><div class="v"><input type="text" data-sheet-path="notes.details.skin.value" style="width:140px"></div></div>
              <div class="kv"><div class="k">Волосы</div><div class="v"><input type="text" data-sheet-path="notes.details.hair.value" style="width:140px"></div></div>
            </div>
          </div>

          <div class="sheet-card">
            <h4>Предыстория персонажа</h4>
            <textarea class="sheet-textarea" rows="6" data-sheet-path="personality.backstory.value" placeholder="Кратко опиши предысторию...">${backstory}</textarea>
          </div>

          <div class="sheet-card">
            <h4>Адаптация</h4>
            <textarea class="sheet-textarea" rows="6" data-sheet-path="personality.allies.value" placeholder="Союзники, контакты, гильдии...">${allies}</textarea>
          </div>

          <div class="sheet-card">
            <h4>Черты характера</h4>
            <textarea class="sheet-textarea" rows="5" data-sheet-path="personality.traits.value">${traits}</textarea>
          </div>

          <div class="sheet-card">
            <h4>Идеалы</h4>
            <textarea class="sheet-textarea" rows="5" data-sheet-path="personality.ideals.value">${ideals}</textarea>
          </div>

          <div class="sheet-card">
            <h4>Привязанности</h4>
            <textarea class="sheet-textarea" rows="5" data-sheet-path="personality.bonds.value">${bonds}</textarea>
          </div>

          <div class="sheet-card">
            <h4>Слабости</h4>
            <textarea class="sheet-textarea" rows="5" data-sheet-path="personality.flaws.value">${flaws}</textarea>
          </div>
        </div>
      </div>
    `;
  }

  function renderNotesTab(vm) {
    const entries = Array.isArray(vm?.notesEntries) ? vm.notesEntries : [];
    const renderEntry = (e, idx) => {
      const title = (e && typeof e.title === "string" && e.title) ? e.title : `Заметка-${idx + 1}`;
      const text = (e && typeof e.text === "string") ? e.text : "";
      const collapsed = !!(e && e.collapsed);
      return `
        <div class="note-card" data-note-idx="${idx}">
          <div class="note-header">
            <input class="note-title" type="text" value="${escapeHtml(title)}" data-note-title="${idx}" />
            <div class="note-actions">
              <button class="note-btn" data-note-toggle="${idx}">${collapsed ? "Показать" : "Скрыть"}</button>
              <button class="note-btn danger" data-note-del="${idx}">Удалить</button>
            </div>
          </div>
          <div class="note-body ${collapsed ? "collapsed" : ""}">
            <textarea class="sheet-textarea note-text" rows="6" data-note-text="${idx}" placeholder="Текст заметки...">${escapeHtml(text)}</textarea>
          </div>
        </div>
      `;
    };

    return `
      <div class="sheet-section">
        <h3>Заметки</h3>

        <div class="sheet-card notes-fullwidth">
          <h4>Быстрые заметки</h4>
          <div class="notes-toolbar">
            <button class="note-add-btn" data-note-add>Добавить заметку</button>
          </div>
          <div class="notes-list">
            ${entries.length ? entries.map(renderEntry).join("") : `<div class="sheet-note">Пока нет заметок. Нажми «Добавить заметку».</div>`}
          </div>
        </div>
      </div>
    `;
  }

  function renderAppearanceTab(vm, canEdit) {
    const baseUrl = String(vm?.appearanceBaseUrl || "");
    const races=`<option value="">—</option>`+SHEET_RACES.map(r=>`<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('');
    const hairstyles=(window.AvatarData?.hairstylesFor(window.AvatarData.genderOf(vm))||[]).map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
    const palette=[['#201b19','Чёрный'],['#493124','Каштановый'],['#825838','Светло-каштановый'],['#ba7136','Рыжий'],['#d6bd7a','Светлый'],['#bab6ad','Седой'],['#e9e1d0','Белый']];
    // Inventory lists (new format): vm.inventory.weapons / vm.inventory.armor
    const inv = (vm?.inventory && typeof vm.inventory === 'object') ? vm.inventory : {};
    const weapons = Array.isArray(inv.weapons) ? inv.weapons : [];
    const armor = Array.isArray(inv.armor) ? inv.armor : [];

    const optNone = `<option value="">—</option>`;
    const weaponOptions = optNone + weapons.map((it, i) => {
      const name = escapeHtml(String(it?.name_ru || it?.name || it?.title || it?.name_en || `Оружие-${i+1}`));
      const val = escapeHtml(String(it?.id || it?.name_ru || it?.name || it?.title || ""));
      return `<option value="${val}">${name}</option>`;
    }).join('');
    const armorOptions = optNone + armor
      .filter(a => String(a?.armor?.type || '').toLowerCase() !== 'shield' && !/щит/i.test(String(a?.name_ru||a?.name||a?.title||"")))
      .map((it, i) => {
        const name = escapeHtml(String(it?.name_ru || it?.name || it?.title || it?.name_en || `Доспех-${i+1}`));
        const val = escapeHtml(String(it?.id || it?.name_ru || it?.name || it?.title || ""));
        return `<option value="${val}">${name}</option>`;
      }).join('');
    const shieldOptions = optNone + armor
      .filter(a => String(a?.armor?.type || '').toLowerCase() === 'shield' || /щит/i.test(String(a?.name_ru||a?.name||a?.title||"")))
      .map((it, i) => {
        const name = escapeHtml(String(it?.name_ru || it?.name || it?.title || it?.name_en || `Щит-${i+1}`));
        const val = escapeHtml(String(it?.id || it?.name_ru || it?.name || it?.title || ""));
        return `<option value="${val}">${name}</option>`;
      }).join('');

    return `
      <div class="sheet-section" data-appearance-root>
        <div class="avatar-section-head"><h3>Персонаж</h3><span>ВНЕШНОСТЬ И ЭКИПИРОВКА</span></div>

        <div class="sheet-card fullwidth">
          <div class="appearance-layout">
            <div class="appearance-left">
              <div class="avatar-portrait" data-avatar-preview></div>
              <div class="avatar-preview-footer"><p data-avatar-status>Загрузка модели…</p><button type="button" data-avatar-walk aria-pressed="false" disabled>Проверить ходьбу</button></div>
              <section class="avatar-customize"><h4>Внешность в 3D</h4>
                <div class="avatar-fields">
                  <label>Раса<select data-sheet-path="info.race.value" data-race-select ${canEdit?'':'disabled'}>${races}</select></label>
                  <label>Пол<select data-sheet-path="notes.details.gender.value" data-gender-select ${canEdit?'':'disabled'}><option value="male">Мужской</option><option value="female">Женский</option></select></label>

                  <label>Стиль одежды<select data-sheet-path="appearance.model3d.outfitStyle" ${canEdit?'':'disabled'}><option value="d20">D20</option><option value="quaternius">Quaternius Standard</option></select></label>

                  <label class="avatar-hood"><span>Капюшон следопыта</span><input type="checkbox" data-sheet-path="appearance.model3d.outfitHood" ${canEdit?'':'disabled'}></label>
                  <label>Причёска<select data-sheet-path="appearance.model3d.hairStyle" ${canEdit?'':'disabled'}>${hairstyles}</select></label>
                  <label>Цвет волос<div class="avatar-hair-color"><input type="color" aria-label="Цвет волос" data-sheet-path="appearance.model3d.hairColor" ${canEdit?'':'disabled'}><span>Палитра</span></div></label>
                </div>
                <div class="avatar-palette">${palette.map(([color,name])=>`<button type="button" data-hair-color="${color}" style="--hair-color:${color}" title="${name}" aria-label="Цвет волос: ${name}" ${canEdit?'':'disabled'}></button>`).join('')}</div>
                <p class="avatar-help">Модели человека мужского и женского пола. При перемещении по карте включается ходьба. Внешность сохраняется автоматически. Quaternius Standard: походная одежда без доспехов, следопыт — для кожаных и сыромятных доспехов. Остальные типы используют модели D20.</p>
                <div class="avatar-studio-tools"><button type="button" class="weapon-btn" data-studio-import ${canEdit?'':'disabled'}>Из D20 Studio</button><button type="button" class="weapon-btn" data-studio-reset ${canEdit?'':'disabled'}>Убрать пресет</button><input type="file" data-studio-file accept=".json,application/json" hidden><p class="avatar-help" data-studio-status>${vm?.appearance?.model3d?.studio?`Пресет: ${escapeHtml(vm.appearance.model3d.studio.name||'D20 Studio')}`:'Импорт подгонки, материалов и анимаций из мастерской. Предметы экипировки выбираются из инвентаря.'}</p></div>
              </section>
              <details class="avatar-2d-details"><summary>Изображение для 2D</summary>
              <div class="appearance-preview-wrap">
                <img class="appearance-preview" data-appearance-preview src="${escapeHtml(baseUrl)}" alt="Персонаж" />
              </div>
              <div class="kv" style="margin-top:10px">
                <div class="k">Ссылка на базовую картинку</div>
                <div class="v" style="width:100%">
                  <input type="text" data-sheet-path="appearance.baseUrl" placeholder="(необязательно)" ${canEdit ? "" : "disabled"} style="width:100%" data-appearance-base-override>
                </div>
              </div>
              </details>
            </div>

            <div class="appearance-right">
              <h4>Надето на персонаже</h4>
              <p class="avatar-help" style="margin:0 0 14px">Выберите предметы из инвентаря. Доспех, щит и мечи сразу появятся на модели. Щит занимает свободную руку. Двуручное оружие занимает обе руки и снимает щит; последний выбранный предмет заменяет несовместимый. Без доспеха персонаж остаётся в нижнем белье.</p>
              <div class="appearance-slots">
                <div class="appearance-slot">
                  <div class="lbl">Правая рука</div>
                  <select data-sheet-path="appearance.slots.right" data-appearance-slot="right" ${canEdit ? "" : "disabled"}>${weaponOptions}</select>
                </div>
                <div class="appearance-slot">
                  <div class="lbl">Левая рука</div>
                  <select data-sheet-path="appearance.slots.left" data-appearance-slot="left" ${canEdit ? "" : "disabled"}>${weaponOptions}</select>
                </div>
                <div class="appearance-slot">
                  <div class="lbl">Щит</div>
                  <select data-sheet-path="appearance.slots.shield" data-appearance-slot="shield" ${canEdit ? "" : "disabled"}>${shieldOptions}</select>
                  <div class="appearance-armor-meta" data-armor-meta="shield">
                    <div class="meta-grid">
                      <div class="meta-item">
                        <div class="meta-lbl">Тип</div>
                        <div class="meta-val">Щит</div>
                      </div>
                      <div class="meta-item">
                        <div class="meta-lbl">Щит КД</div>
                        <input class="meta-input" type="number" min="0" max="20" data-sheet-path="appearance.shieldRules.bonus" ${canEdit ? "" : "disabled"}>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="appearance-slot">
                  <div class="lbl appearance-lbl-row">
                    <span>Доспех</span>
                  </div>
                  <select data-sheet-path="appearance.slots.armor" data-appearance-slot="armor" ${canEdit ? "" : "disabled"}>${armorOptions}</select>
                  <div class="appearance-armor-meta" data-armor-meta="armor">
                    <div class="meta-grid">
                      <div class="meta-item">
                        <div class="meta-lbl">Тип</div>
                        <div class="meta-val">Доспехи</div>
                      </div>
                      <div class="meta-item">
                        <div class="meta-lbl">КД</div>
                        <input class="meta-input" type="number" min="0" max="30" data-sheet-path="appearance.armorRules.base" ${canEdit ? "" : "disabled"}>
                      </div>
                      <div class="meta-item">
                        <div class="meta-lbl">Мод.</div>
                        <select class="meta-select" data-sheet-path="appearance.armorRules.modStat" ${canEdit ? "" : "disabled"}>
                          <option value="-">—</option>
                          <option value="str">СИЛ</option>
                          <option value="dex">ЛОВ</option>
                          <option value="con">ТЕЛ</option>
                          <option value="int">ИНТ</option>
                          <option value="wis">МДР</option>
                          <option value="cha">ХАР</option>
                        </select>
                      </div>
                      <div class="meta-item">
                        <div class="meta-lbl">Макс.</div>
                        <input class="meta-input" type="number" min="1" max="10" data-sheet-path="appearance.armorRules.max" placeholder="—" ${canEdit ? "" : "disabled"}>
                      </div>
                    </div>
                  </div>

                  <!-- Token display settings (separate framed box) -->
                  <div class="appearance-tokenbox" data-tokenbox>
                    <div class="appearance-tokenbox__title">Токен в 2D</div>
                    <div class="appearance-tokenbox__body">
                      <div class="appearance-tokenbox__preview" data-token-preview aria-label="Превью токена"></div>

                      <div class="appearance-tokenbox__controls">
                        <div class="appearance-tokenbox__modes">
                          <label class="token-mode">
                            <input type="radio" name="tokenMode" value="color" data-sheet-path="appearance.token.mode" ${canEdit ? "" : "disabled"}>
                            <span>Цвет</span>
                          </label>
                          <label class="token-mode">
                            <input type="radio" name="tokenMode" value="full" data-sheet-path="appearance.token.mode" ${canEdit ? "" : "disabled"}>
                            <span>Персонаж целиком</span>
                          </label>
                          <label class="token-mode">
                            <input type="radio" name="tokenMode" value="crop" data-sheet-path="appearance.token.mode" ${canEdit ? "" : "disabled"}>
                            <span>Выбрать область</span>
                          </label>
                        </div>

                        <div class="appearance-tokenbox__crop" data-token-crop>
                          <div class="token-crop-row">
                            <div class="token-crop-lbl">X</div>
                            <input type="range" min="0" max="100" step="1" data-sheet-path="appearance.token.crop.x" ${canEdit ? "" : "disabled"}>
                          </div>
                          <div class="token-crop-row">
                            <div class="token-crop-lbl">Y</div>
                            <input type="range" min="0" max="100" step="1" data-sheet-path="appearance.token.crop.y" ${canEdit ? "" : "disabled"}>
                          </div>
                          <div class="token-crop-row">
                            <div class="token-crop-lbl">Зум</div>
                            <input type="range" min="80" max="220" step="1" data-sheet-path="appearance.token.crop.zoom" ${canEdit ? "" : "disabled"}>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }




  function deepClone(obj) {
    try { return JSON.parse(JSON.stringify(obj)); } catch { return null; }
  }

  function ensureWildShapeState(sheet) {
    if (!sheet || typeof sheet !== "object") return null;
    if (!sheet.wildShape || typeof sheet.wildShape !== "object") sheet.wildShape = {};
    if (typeof sheet.wildShape.active !== "boolean") sheet.wildShape.active = false;
    if (!sheet.wildShape.formSheet || typeof sheet.wildShape.formSheet !== "object") {
      const maker = window.__sheetData?.createEmptySheet;
      sheet.wildShape.formSheet = (typeof maker === "function") ? maker("Дикий облик") : {};
    }
    return sheet.wildShape;
  }

  function applyWildShapeToMain(sheet) {
    const ws = ensureWildShapeState(sheet);
    if (!ws) return;
    const form = ws.formSheet || {};
    if (!ws.baseSnapshot || typeof ws.baseSnapshot !== "object") {
      ws.baseSnapshot = deepClone({
        name: sheet.name,
        vitality: sheet.vitality,
        proficiency: sheet.proficiency,
        stats: sheet.stats,
        saves: sheet.saves,
        skills: sheet.skills,
        appearance: sheet.appearance,
        monster: sheet.monster,
        monsterHpRoll: sheet.monsterHpRoll
      }) || {};
    }
    if (form.name && typeof form.name === "object") {
      sheet.name = deepClone(form.name) || { value: "" };
    }
    sheet.vitality = deepClone(form.vitality || {}) || {};
    sheet.proficiency = Number.isFinite(Number(form.proficiency)) ? Number(form.proficiency) : 0;
    sheet.stats = deepClone(form.stats || {}) || {};
    sheet.saves = deepClone(form.saves || {}) || {};
    sheet.skills = deepClone(form.skills || {}) || {};
    if (form.appearance && typeof form.appearance === "object") {
      sheet.appearance = deepClone(form.appearance) || {};
    }
    sheet.monster = deepClone(form.monster || null);
    sheet.monsterHpRoll = deepClone(form.monsterHpRoll || null);
  }

  function restoreMainFromWildShape(sheet) {
    const ws = ensureWildShapeState(sheet);
    if (!ws?.baseSnapshot || typeof ws.baseSnapshot !== "object") return;
    const snap = ws.baseSnapshot;
    if (snap.name) sheet.name = deepClone(snap.name) || { value: "" };
    if (snap.vitality) sheet.vitality = deepClone(snap.vitality) || {};
    if (typeof snap.proficiency !== "undefined") sheet.proficiency = snap.proficiency;
    if (snap.stats) sheet.stats = deepClone(snap.stats) || {};
    if (snap.saves) sheet.saves = deepClone(snap.saves) || {};
    if (snap.skills) sheet.skills = deepClone(snap.skills) || {};
    if (snap.appearance) sheet.appearance = deepClone(snap.appearance) || {};
    if (typeof snap.monster !== "undefined") sheet.monster = deepClone(snap.monster);
    if (typeof snap.monsterHpRoll !== "undefined") sheet.monsterHpRoll = deepClone(snap.monsterHpRoll);
    ws.baseSnapshot = null;
  }

  function applyImportedMonsterToForm(formSheet, monster) {
    if (!formSheet || typeof formSheet !== "object" || !monster || typeof monster !== "object") return;
    formSheet.monster = deepClone(monster);
    const hpText = String(monster.hp || "");
    const hpVal = Number((hpText.match(/(\d+)/) || [0, 0])[1]) || 0;
    const acVal = Number((String(monster.ac || "").match(/(\d+)/) || [0, 0])[1]) || 0;
    const spdVal = Number((String(monster.speed || "").match(/(\d+)/) || [0, 0])[1]) || 0;
    const profVal = Number((String(monster.proficiency_bonus || "").match(/[-+]?\d+/) || [0])[0]) || 0;
    if (!formSheet.vitality || typeof formSheet.vitality !== "object") formSheet.vitality = {};
    if (!formSheet.vitality["hp-max"]) formSheet.vitality["hp-max"] = { value: 0 };
    if (!formSheet.vitality["hp-current"]) formSheet.vitality["hp-current"] = { value: 0 };
    if (!formSheet.vitality.ac) formSheet.vitality.ac = { value: 0 };
    if (!formSheet.vitality.speed) formSheet.vitality.speed = { value: 0 };
    formSheet.vitality["hp-max"].value = hpVal;
    formSheet.vitality["hp-current"].value = hpVal;
    formSheet.vitality.ac.value = acVal;
    formSheet.vitality.speed.value = spdVal;
    formSheet.proficiency = profVal;

    const abilities = monster.abilities || {};
    ["str","dex","con","int","wis","cha"].forEach((k) => {
      const score = Number(abilities?.[k]?.score) || 10;
      if (!formSheet.stats || typeof formSheet.stats !== "object") formSheet.stats = {};
      if (!formSheet.stats[k] || typeof formSheet.stats[k] !== "object") formSheet.stats[k] = {};
      formSheet.stats[k].score = score;
      formSheet.stats[k].modifier = Math.floor((score - 10) / 2);
      formSheet.stats[k].check = formSheet.stats[k].modifier;
    });
  }

  function renderWildShapeTab(vm, canEdit) {
    return `
      <div class="sheet-section">
        <h3>Дикий облик / временный облик</h3>
        <div class="sheet-card" style="padding:12px;" data-wildshape-monster-root>
          <div class="sheet-note">Загрузка листа монстра…</div>
        </div>
      </div>
    `;
  }

  function renderActiveTab(tabId, vm, canEdit, player) {
    if (tabId === "basic") return renderBasicTab(vm, canEdit);
    if (tabId === "spells") return renderSpellsTab(vm);
    if (tabId === "combat") return renderCombatTab(vm);
    if (tabId === "inventory") return renderInventoryTab(vm, canEdit);
    if (tabId === "shop") return renderShopTab(vm, canEdit);
    if (tabId === "personality") return renderPersonalityTab(vm);
    if (tabId === "appearance") return renderAppearanceTab(vm, canEdit);
    if (tabId === "notes") return renderNotesTab(vm);
    if (tabId === "wildshape") return renderWildShapeTab(vm, canEdit, player);
    return `<div class="sheet-note">Раздел в разработке</div>`;
  }


  function bindWildShapeTab(root, player, canEdit) {
    if (!root || !player?.sheet?.parsed) return;
    const sheet = player.sheet.parsed;
    const ws = ensureWildShapeState(sheet);
    if (!ws) return;

    const monsterRoot = root.querySelector('[data-wildshape-monster-root]');
    if (!monsterRoot || monsterRoot.__wildMounted) return;
    monsterRoot.__wildMounted = true;

    const virtualPlayer = {
      id: `${player.id}::wildshape`,
      name: player.name,
      ownerName: player.ownerName,
      ownerId: player.ownerId,
      isEnemy: true,
      isAlly: false,
      isBase: false,
      sheet: { source: 'wildshape', importedAt: Date.now(), raw: null, parsed: ws.formSheet },
      __sheetSaveHook: () => {
        ws.formSheet = virtualPlayer.sheet.parsed;
        if (ws.active) applyWildShapeToMain(sheet);
        scheduleSheetSave(player);
        flushSheetSaves(player.id);
      }
    };
    try {
      const baseName = String(sheet?.name?.value || player.name || '').trim();
      if (!ws.active) {
        if (!ws.formSheet.name || typeof ws.formSheet.name !== 'object') ws.formSheet.name = { value: baseName };
        else ws.formSheet.name.value = baseName;
        virtualPlayer.sheet.parsed = ws.formSheet;
      }
    } catch {}

    window.MonsterSheetModal?.renderEmbedded?.(monsterRoot, virtualPlayer, {
      canEdit,
      wildShape: {
        active: !!ws.active,
        onToggle: () => {
          const editor = getOpenedPlayerSafe();
          if (!editor || String(editor.id) !== String(player.id) || !canEditPlayer(editor)) return;
          const currentSheet = editor.sheet.parsed;
          const currentShape = ensureWildShapeState(currentSheet);
          currentShape.active = !currentShape.active;
          if (currentShape.active) applyWildShapeToMain(currentSheet);
          else restoreMainFromWildShape(currentSheet);
          scheduleSheetSave(editor);
          flushSheetSaves(editor.id);
          renderSheetModal(editor, { force: true });
        }
      },
      activeTab: ws.lastMonsterTab || 'monster-main',
      onTabChange: (tabId) => {
        ws.lastMonsterTab = tabId;
      }
    });
  }

  // ================== RENDER MODAL ==================
  function renderSheetModal(player, opts = {}) {
    if (!sheetTitle || !sheetSubtitle || !sheetActions || !sheetContent) return;
    if (!ctx) return;
    if (String(player?.id || '') !== String(openedSheetPlayerId || '')) return;
    // Async callbacks may still hold a model replaced by a room update.
    player = openedSheetPlayer || player;

    const force = !!opts.force;
    // Если пользователь сейчас редактирует что-то внутри модалки — не перерисовываем, чтобы не прыгал скролл/вкладка.
    if (!force && player?.id && isModalBusy(player.id)) {
      return;
    }

    // сохраняем текущую вкладку/скролл перед любым ререндером
    captureUiStateFromDom(player);
    sheetContent.__monsterRenderGeneration = (sheetContent.__monsterRenderGeneration || 0) + 1;

    const myRole = ctx.getMyRole?.();
    const myId = ctx.getMyId?.();
    const canEdit = canEditPlayer(player);
    lastCanEdit = !!canEdit;

    if (window.MonsterSheetModal?.shouldUseForPlayer?.(player)) {
      window.MonsterSheetModal.render(player, { canEdit, force }).then(() => rememberSheetSyncBase(player)).catch((err) => {
        console.error('MonsterSheetModal render failed', err);
      });
      return;
    }

    sheetContent.dataset.sheetPlayerId = String(player.id);
    renderTokenAccessControls(player);

    const shieldEquipped = !!String(player?.sheet?.parsed?.appearance?.slots?.shield || '').trim();

    sheetTitle.textContent = 'Лист персонажа';
    renderSheetSubtitle(player, player.isBase ? 'Основа' : 'Токен');

    ensurePlayerSheetWrapper(player);

    sheetActions.innerHTML = '';
    if (!canEdit) {
      const note = document.createElement('div');
      note.className = 'sheet-note sheet-actions__note';
      note.textContent = 'Просмотр. Редактировать может владелец, управляющий или ГМ.';
      sheetActions.appendChild(note);
    }

    if (canEdit) {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.json,application/json';
      fileInput.setAttribute('aria-label', 'Загрузить JSON');

      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;

        try {
          const text = await file.text();
          const sheet = parseCharboxFileText(text);
          const editor = getOpenedPlayerSafe();
          if (!editor || String(editor.id) !== String(player.id) || !canEditPlayer(editor)) return;
          editor.sheet = sheet;
          scheduleSheetSave(editor);
          flushSheetSaves(editor.id);

          // Мгновенно обновляем UI (не ждём round-trip через сервер)
          // и при этом не сбрасываем вкладку/скролл.
          markModalInteracted(editor.id);
          renderSheetModal(editor, { force: true });

          const tmp = document.createElement('div');
          tmp.className = 'sheet-note';
          tmp.textContent = "Файл отправлен. Сейчас обновится состояние…";
          sheetActions.appendChild(tmp);
        } catch (err) {
          alert("Не удалось прочитать/распарсить файл .json");
          console.error(err);
        } finally {
          fileInput.value = '';
        }
      });

      const fileActions = document.createElement('div');
      fileActions.className = 'sheet-file-actions';
      const intro = document.createElement('div');
      intro.className = 'sheet-file-actions__intro';
      intro.innerHTML = '<div class="sheet-file-actions__title">Лист персонажа</div><div class="sheet-file-actions__hint">Изменения сохраняются автоматически</div>';
      const importLabel = document.createElement('label');
      importLabel.className = 'sheet-import';
      importLabel.title = 'Загрузить лист персонажа из файла .json';
      importLabel.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H5v18h14V8Z"/><path d="M14 3v5h5M12 10v7m-3-3 3 3 3-3"/></svg><span>Загрузить JSON</span>';
      importLabel.appendChild(fileInput);
      fileActions.append(intro, importLabel);
      sheetActions.appendChild(fileActions);

      // ===== Мои сохранённые персонажи (привязка к уникальному userId) =====
      // Работает даже если пользователь заходит под разными никами.
      // Сохраняем/загружаем только для персонажа "Основа".
      const savedWrap = document.createElement('div');
      savedWrap.className = 'saved-bases-actions';

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M4 3h13l3 3v15H4Z"/><path d="M8 3v6h8V3M8 21v-8h8v8"/></svg><span>Сохранить основу</span>';
      saveBtn.title = 'Сохранить текущую "Инфу" в ваш личный список (по userId)';

      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5h6l2 2h10v14H3Z"/><path d="M12 10v7m-3-3 3 3 3-3"/></svg><span>Загрузить основу</span>';
      loadBtn.title = 'Открыть список сохранённых персонажей и выбрать, кого загрузить';

      // доступно только если это действительно "Основа"
      if (!player.isBase) {
        saveBtn.disabled = true;
        loadBtn.disabled = true;
      }

      saveBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!player.isBase) return;
        try {
          const raw = player.sheet || { parsed: createEmptySheet(player.name) };
          // normalize before saving so that fresh bases always contain skills/stats/etc.
          try {
            if (raw && raw.parsed) raw.parsed = ensureSheetShape(raw.parsed, player.name);
          } catch {}
          const sheet = raw;
          ctx?.sendMessage?.({
            type: 'saveSavedBase',
            playerId: player.id,
            sheet
          });
        } catch (err) {
          console.error(err);
          alert('Не удалось сохранить');
        }
      });

      loadBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!player.isBase) return;
        openSavedBasesOverlay({ loading: true, playerId: player.id });
        try {
          ctx?.sendMessage?.({ type: 'listSavedBases' });
        } catch (err) {
          console.error(err);
        }
      });

      savedWrap.appendChild(saveBtn);
      savedWrap.appendChild(loadBtn);
      fileActions.appendChild(savedWrap);
    }

    // Players created without importing a .json may carry a minimal sheet payload.
    // Normalize it once here so both render + bindings can rely on a full structure.
    let sheet = player.sheet?.parsed;
    if (!sheet || typeof sheet !== 'object') sheet = createEmptySheet(player.name);
    sheet = ensureSheetShape(sheet, player.name);
    if (!player.sheet || typeof player.sheet !== 'object') player.sheet = { source: 'manual', importedAt: Date.now(), raw: null, parsed: sheet };
    else player.sheet.parsed = sheet;

    const vm = toViewModel(sheet, player.name);
    vm._sheetRef = sheet;

    const tabs = [
      { id: "basic", label: "Основное", icon: "🧾" },
      { id: "spells", label: "Заклинания", icon: "✨" },
      { id: "combat", label: "Бой", icon: "⚔️" },
      { id: "inventory", label: "Инвентарь", icon: "🎒" },
      { id: "shop", label: "Магазин", icon: "🏪" },
      { id: "personality", label: "Личность", icon: "🎭" },
      { id: "appearance", label: "Персонаж", icon: "👤" },
      { id: "notes", label: "Заметки", icon: "📝" },
      { id: "wildshape", label: "Дикий облик", icon: "🐾" }
    ];

    // восстановление вкладки (если была)
    const st = player?.id ? getUiState(player.id) : null;
    let activeTab = tabs.some(tab => tab.id === st?.activeTab) ? st.activeTab : 'basic';
    player._activeSheetTab = activeTab;
    st.activeTab = activeTab;

    const hero = `
      <div class="sheet-hero">
        <div class="sheet-hero-top">
          <div class="sheet-hero-identity"><span class="sheet-hero-seal" aria-hidden="true">К20</span><div>
            <div class="sheet-hero-title">${escapeHtml(vm.name)}</div>
            <div class="sheet-hero-sub">
              ${escapeHtml(vm.cls)} · ${escapeHtml(vm.lvl)} ур. · ${escapeHtml(vm.race)}
            </div>
          </div></div>
          <div class="sheet-chips">
            <div class="sheet-chip sheet-chip--rest" data-hero="rest" title="Отдых">
              <button class="rest-half rest-half--short" type="button" data-rest="short" title="Короткий отдых" aria-label="Короткий отдых">
                <svg class="rest-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 2h10v3c0 2-2 4-5 5 3 1 5 3 5 5v3H7v-3c0-2 2-4 5-5-3-1-5-3-5-5V2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"></path>
                  <path d="M9 6h6M9 18h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path>
                </svg>
              </button>
              <button class="rest-half rest-half--long" type="button" data-rest="long" title="Длинный отдых" aria-label="Длинный отдых">
                <svg class="rest-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15.5 2.7a8.6 8.6 0 1 0 5.8 15.7 7.2 7.2 0 0 1-5.8-15.7z" fill="currentColor"></path>
                </svg>
              </button>
            </div>
            <div class="sheet-chip sheet-chip--insp" data-hero="insp" title="Вдохновение" ${canEdit ? "" : "data-readonly"}>
              <div class="k">Вдохновение</div>
              <svg class="insp-star ${vm.inspiration ? "on" : ""}" viewBox="0 0 24 24" aria-label="Вдохновение" role="img">
                <path d="M12 2.6l2.93 5.94 6.56.95-4.75 4.63 1.12 6.53L12 17.9l-5.86 3.08 1.12-6.53L2.5 9.49l6.56-.95L12 2.6z"></path>
              </svg>
            </div>
            <div class="sheet-chip" data-hero="prof" title="Бонус мастерства">
              <div class="k">Мастерство</div>
              <input class="sheet-chip-input" type="number" min="0" max="10" ${canEdit ? "" : "disabled"} data-sheet-path="proficiency" value="${escapeHtml(String(vm.profBonus))}">
            </div>

            <div class="sheet-chip" data-hero="ac">
              <div class="k">Броня
                <svg class="ac-shield-icon ${shieldEquipped ? "on" : ""}" data-ac-shield-icon viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l8 4v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4z"></path>
                </svg>
              </div>
              <input class="sheet-chip-input" type="number" min="0" max="40" ${canEdit ? "" : "disabled"} data-sheet-path="vitality.ac.value" data-hero-val="ac" value="${escapeHtml(String(vm.ac))}">
            </div>
            <div class="sheet-chip sheet-chip--hp ${vm.deathSavesActive ? 'sheet-chip--hp-death' : ''} ${vm.dsStabilized ? 'is-stabilized' : ''}" data-hero="hp" data-hp-open role="button" tabindex="0" style="--hp-fill-pct:${escapeHtml(String(vm.hp ? Math.max(0, Math.min(100, Math.round((Number(vm.hpCur) / Math.max(1, Number(vm.hp))) * 100))) : 0))}%">
              <div class="hp-liquid" aria-hidden="true"></div>
              <div class="k">Здоровье</div>
              <div class="v" data-hero-val="hp" ${vm.deathSavesActive ? 'style="display:none;"' : ''}>${escapeHtml(String((Number(vm.hpTemp)||0)>0 ? `(${Number(vm.hpTemp)}) ${vm.hpCur}/${vm.hp}` : `${vm.hpCur}/${vm.hp}`))}</div>
              <div class="death-saves ${vm.deathSavesActive ? 'is-active' : ''}" data-death-saves ${vm.deathSavesActive ? '' : 'style="display:none;"'}>
                <div class="death-saves__row" data-death-saves-row>
                  <div class="death-saves__side death-saves__side--fail" aria-label="Провалы">
                    <button class="death-dot ${vm.dsFail >= 1 ? 'is-on' : ''}" type="button" data-death-dot="fail-1" ${canEdit ? '' : 'disabled'} title="Провал 1"></button>
                    <button class="death-dot ${vm.dsFail >= 2 ? 'is-on' : ''}" type="button" data-death-dot="fail-2" ${canEdit ? '' : 'disabled'} title="Провал 2"></button>
                    <button class="death-dot ${vm.dsFail >= 3 ? 'is-on' : ''}" type="button" data-death-dot="fail-3" ${canEdit ? '' : 'disabled'} title="Провал 3"></button>
                  </div>
                  <button class="death-d20" type="button" data-death-save-roll ${canEdit ? '' : 'disabled'} title="Спасбросок от смерти">
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                      <path d="M12 2 20.5 7v10L12 22 3.5 17V7L12 2Z" fill="currentColor" opacity="0.96"></path>
                      <path d="M12 2v20M3.5 7l8.5 5 8.5-5M3.5 17l8.5-5 8.5 5" fill="none" stroke="rgba(255,255,255,0.26)" stroke-width="1.2"></path>
                    </svg>
                  </button>
                  <div class="death-saves__side death-saves__side--success" aria-label="Успехи">
                    <button class="death-dot ${vm.dsSuccess >= 1 ? 'is-on' : ''}" type="button" data-death-dot="success-1" ${canEdit ? '' : 'disabled'} title="Успех 1"></button>
                    <button class="death-dot ${vm.dsSuccess >= 2 ? 'is-on' : ''}" type="button" data-death-dot="success-2" ${canEdit ? '' : 'disabled'} title="Успех 2"></button>
                    <button class="death-dot ${vm.dsSuccess >= 3 ? 'is-on' : ''}" type="button" data-death-dot="success-3" ${canEdit ? '' : 'disabled'} title="Успех 3"></button>
                  </div>
                </div>
                <div class="death-saves__status ${(vm.dsStabilized || vm.dsFail >= 3) ? 'is-visible' : ''} ${vm.dsFail >= 3 ? 'is-dead' : ''}" data-death-saves-status ${(vm.dsStabilized || vm.dsFail >= 3) ? '' : 'style="display:none;"'}>${vm.dsFail >= 3 ? 'Мертв(а)' : 'Стабилизирован'}</div>
              </div>
            </div>
            <div class="sheet-chip" data-hero="speed">
              <div class="k">Скорость</div>
              <input class="sheet-chip-input" type="number" min="0" max="200" ${canEdit ? "" : "disabled"} data-sheet-path="vitality.speed.value" data-hero-val="speed" value="${escapeHtml(String(vm.spd))}">
            </div>
          </div>
          </div>
        </div>
      </div>
    `;

    const shopTab = tabs.find(t => t.id === "shop");
    const wildShapeTab = tabs.find(t => t.id === "wildshape");
    const mainTabs = tabs.filter(t => t.id !== "shop" && t.id !== "wildshape");

    const sidebarHtml = `
      <nav class="sheet-sidebar" aria-label="Разделы листа персонажа">
        ${mainTabs.map(t => `
          <button class="sheet-tab ${t.id === activeTab ? "active" : ""}" data-tab="${t.id}" aria-pressed="${t.id === activeTab}" title="${escapeHtml(t.label)}">
            <span class="sheet-tab__icon" aria-hidden="true">${renderSheetTabIcon(t.id)}</span>
            <span class="sheet-tab__label">${escapeHtml(t.label)}</span>
          </button>
        `).join("")}

        <div class="sheet-tab-sep"></div>

        ${wildShapeTab ? `
          <button class="sheet-tab sheet-tab--wildshape ${wildShapeTab.id === activeTab ? "active" : ""}" data-tab="${wildShapeTab.id}" aria-pressed="${wildShapeTab.id === activeTab}" title="${escapeHtml(wildShapeTab.label)}">
            <span class="sheet-tab__icon" aria-hidden="true">${renderSheetTabIcon("wildshape")}</span>
            <span class="sheet-tab__label">${escapeHtml(wildShapeTab.label)}</span>
          </button>
        ` : ""}

        <div class="sheet-tab-spacer"></div>

        ${shopTab ? `
          <button class="sheet-tab sheet-tab--shop ${shopTab.id === activeTab ? "active" : ""}" data-tab="${shopTab.id}" aria-pressed="${shopTab.id === activeTab}" title="${escapeHtml(shopTab.label)}">
            <span class="sheet-tab__icon" aria-hidden="true">${renderSheetTabIcon("shop")}</span>
            <span class="sheet-tab__label">${escapeHtml(shopTab.label)}</span>
          </button>
        ` : ""}
      </nav>
    `;

    const mainHtml = `
      <div class="sheet-main" id="sheet-main">
        ${renderActiveTab(activeTab, vm, canEdit, player)}
      </div>
    `;

    sheetContent.innerHTML = `
      ${hero}
      <div class="sheet-layout">
        ${sidebarHtml}
        ${mainHtml}
      </div>
    `;

    // восстанавливаем скролл после рендера
    restoreUiStateToDom(player);

    // отмечаем взаимодействие, чтобы state-обновления не ломали скролл
    const mainEl = sheetContent.querySelector('#sheet-main');
    mainEl?.addEventListener('scroll', () => {
      markModalInteracted(player.id);
      // и сохраняем текущий скролл в uiState
      captureUiStateFromDom(player);
    }, { passive: true });

    if (!sheetContent.__sheetInteractionWired) {
      sheetContent.__sheetInteractionWired = true;
      const interact = () => markModalInteracted(openedSheetPlayerId);
      sheetContent.addEventListener('pointerdown', interact, { passive: true });
      sheetContent.addEventListener('keydown', interact, { passive: true });
    }

    bindEditableInputs(sheetContent, player, canEdit);
    bindLanguagesUi(sheetContent, player, canEdit);
    bindSkillBoostDots(sheetContent, player, canEdit);
    bindSaveProfDots(sheetContent, player, canEdit);
    bindStatRollButtons(sheetContent, player);
    bindAbilityAndSkillEditors(sheetContent, player, canEdit);
    bindNotesEditors(sheetContent, player, canEdit);
    bindSlotEditors(sheetContent, player, canEdit);
    bindSpellAddAndDesc(sheetContent, player, canEdit);
    bindCombatEditors(sheetContent, player, canEdit);
    bindInventoryEditors(sheetContent, player, canEdit);
    bindEquipmentUi(sheetContent, player, canEdit);
    bindAppearanceUi(sheetContent, player, canEdit);
    try { updateHeroChips(sheetContent, player.sheet?.parsed); } catch {}
    updateCoinsTotal(sheetContent, player.sheet?.parsed);
    // Авто-открытие магазина поверх листа при выборе вкладки
    // (раньше тут по ошибке использовался tabId вне области видимости)
    if (activeTab === "shop") {
      try { window.__equipUi?.open?.("buy"); } catch {}
    }

    // важное: быстрые клики "Вдохновение" / "Истощение" / "Состояние"
    // (на некоторых браузерах клики по input могут не доходить, если он disabled)
    wireQuickBasicInteractions(sheetContent);

    bindWildShapeTab(sheetContent, player, canEdit);

    const tabButtons = sheetContent.querySelectorAll(".sheet-tab");
    const main = sheetContent.querySelector("#sheet-main");

    tabButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const tabId = btn.dataset.tab;
        if (!tabId) return;
        captureUiStateFromDom(player);
        markModalInteracted(player.id);

        activeTab = tabId;
        player._activeSheetTab = tabId;
        if (player?.id) { const st = getUiState(player.id); st.activeTab = tabId; }

        tabButtons.forEach(b => {b.classList.remove("active");b.setAttribute('aria-pressed',String(b===btn));});
        btn.classList.add("active");

        if (main) {
          const freshSheet = player.sheet?.parsed || createEmptySheet(player.name);
          const freshVm = toViewModel(freshSheet, player.name);
          freshVm._sheetRef = freshSheet;
          main.innerHTML = renderActiveTab(activeTab, freshVm, canEdit, player);
          restoreUiStateToDom(player);

          bindEditableInputs(sheetContent, player, canEdit);
          bindSkillBoostDots(sheetContent, player, canEdit);
          bindSaveProfDots(sheetContent, player, canEdit);
          bindStatRollButtons(sheetContent, player);
          bindAbilityAndSkillEditors(sheetContent, player, canEdit);
          bindNotesEditors(sheetContent, player, canEdit);
          bindSlotEditors(sheetContent, player, canEdit);
          bindSpellAddAndDesc(sheetContent, player, canEdit);
          bindCombatEditors(sheetContent, player, canEdit);
          bindInventoryEditors(sheetContent, player, canEdit);
          bindEquipmentUi(sheetContent, player, canEdit);
          bindAppearanceUi(sheetContent, player, canEdit);
          bindLanguagesUi(sheetContent, player, canEdit);
          bindWildShapeTab(sheetContent, player, canEdit);
          ctx?.decorateSheet?.(sheetActions, player);
          try { updateHeroChips(sheetContent, player.sheet?.parsed); } catch {}
          updateCoinsTotal(sheetContent, player.sheet?.parsed);
    // Авто-открытие магазина поверх листа при выборе вкладки
    // (раньше тут по ошибке использовался tabId вне области видимости)
    if (activeTab === "shop") {
      try { window.__equipUi?.open?.("buy"); } catch {}
    }
        }
      });
    });

    // (скролл/взаимодействия уже повешены выше)
    rememberSheetSyncBase(player);
    ctx?.decorateSheet?.(sheetActions, player);
  }

  // ================== PUBLIC API ==================
  function init(context) {
    ctx = context || null;
    // expose for split modules (saved bases, etc.)
    window.__sheetCtx = ctx;
    ensureWiredCloseHandlers();
  }

  function open(player) {
    if (!player) return;
    if (openedSheetPlayer) captureUiStateFromDom(openedSheetPlayer);
    if (openedSheetPlayerId) flushSheetSaves(openedSheetPlayerId);
    openedSheetPlayerId = player.id;
    openedSheetPlayer = deepClone(player);
    restoreSheetDraft(openedSheetPlayer);
    rememberPlayersSnapshot([player]);
    renderSheetModal(openedSheetPlayer, { force: true });
    openModal();
    flushSheetSaves(player.id);
  }

  function refresh(players) {
    if (ctx?.personal) return;
    if (!openedSheetPlayerId) return;
    if (!Array.isArray(players)) return;
    rememberPlayersSnapshot(players);
    const pl = players.find(x => x.id === openedSheetPlayerId);
    if (!pl) { closeModal(); return; }
    if (openedSheetPlayer) captureUiStateFromDom(openedSheetPlayer);
    if (openedSheetPlayer && Number(pl.affiliationUpdatedAt || 0) > Number(openedSheetPlayer.affiliationUpdatedAt || 0)) {
      for (const key of ['isAlly', 'isEnemy', 'affiliationUpdatedAt']) openedSheetPlayer[key] = pl[key];
      renderSheetModal(openedSheetPlayer, { force: true });
      return;
    }
    if (openedSheetPlayer && Number(pl.accessUpdatedAt || 0) > Number(openedSheetPlayer.accessUpdatedAt || 0)) {
      for (const key of ['ownerId', 'ownerName', 'ownerRole', 'controllerId', 'controllerName', 'accessUpdatedAt']) openedSheetPlayer[key] = pl[key] ?? null;
      renderSheetModal(openedSheetPlayer, { force: true });
      return;
    }
    if (isModalBusy(pl.id) || sheetSaveTimers.has(String(pl.id))) return;
    if (openedSheetPlayer && Number(openedSheetPlayer.sheetUpdatedAt || 0) > Number(pl.sheetUpdatedAt || 0)) return;
    openedSheetPlayer = deepClone(pl);
    restoreSheetDraft(openedSheetPlayer);
    renderSheetModal(openedSheetPlayer);
  }

  // callbacks are called from client.js when server answers
  function onSavedBasesList(list) {
    // если модалка уже открыта — показываем список поверх
    openSavedBasesOverlay({ loading: false, playerId: savedBasesOverlayPlayerId || openedSheetPlayerId });
    renderSavedBasesList(list);
  }

  function onSavedBaseSaved(msg) {
    try {
      // лёгкое уведомление в actions
      const t = document.createElement('div');
      t.className = 'sheet-note';
      t.textContent = `Сохранено: ${msg?.name || 'Персонаж'}`;
      sheetActions?.appendChild(t);
      setTimeout(() => { try { t.remove(); } catch {} }, 2600);
    } catch {}
  }

  function onSavedBaseApplied() {
    // сервер уже применил sheet и разошлёт state
    closeSavedBasesOverlay();
  }

  function onSavedBaseDeleted(msg) {
    // удалили — просто перезапросим список
    try {
      openSavedBasesOverlay({ loading: true, playerId: savedBasesOverlayPlayerId || openedSheetPlayerId });
      ctx?.sendMessage?.({ type: 'listSavedBases' });
    } catch {}
  }

  window.InfoModal = {
    init,
    open,
    refresh,
    refreshTokenAccess: refreshTokenAccessUsers,
    openPersonal(player, context) {
      closeModal();
      ctx = { ...context, personal: true, roomContext: ctx };
      window.__sheetCtx = ctx;
      open(player);
    },
    getEditorPlayer: () => deepClone(openedSheetPlayer),
    hasPendingSheetSaves: (id, context = ctx) => sheetSaveDrafts.has(sheetDraftKey(id, context)),
    getSheetForRolls(player) {
      const model = deepClone(player);
      if (model) restoreSheetDraft(model);
      return model?.sheet?.parsed;
    },
    close: closeModal,
    flushSheetSaves,
    queueSheetPatch,
    rollDeathSave: rollCharacterDeathSave,
    isDeathSavePending: id => deathSaveRollsInFlight.has(String(id)),
    acknowledgeSheetSave,
    acknowledgeSheetPatch,
    onSavedBasesList,
    onSavedBaseSaved,
    onSavedBaseApplied,
    onSavedBaseDeleted
  };
