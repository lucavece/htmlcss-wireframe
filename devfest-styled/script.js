(() => {
  'use strict';

  const STORAGE = {
    neonMode: 'devfest_cyber_neon_mode',
    favorites: 'devfest_cyber_favorites',
    checklist: 'devfest_cyber_checklist',
    budget: 'devfest_cyber_budget',
    currency: 'devfest_cyber_currency',
    packing: 'devfest_cyber_packing',
  };

  function loadData(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveData(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignora eventuali limiti o modalità privata
    }
  }

  // =========================================================
  // Toast Notifications
  // =========================================================
  let toastTimer = null;
  const toastEl = document.createElement('div');
  toastEl.className = 'cyber-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  // =========================================================
  // Modalità Neon (Full / Soft)
  // =========================================================
  function initNeonMode() {
    const mode = loadData(STORAGE.neonMode, 'full');
    document.documentElement.setAttribute('data-neon', mode);
    return mode;
  }

  function updateNeonButton(btn, mode) {
    btn.textContent = mode === 'soft' ? '⚡ Neon: Soft' : '⚡ Neon: Full';
    btn.setAttribute(
      'aria-label',
      mode === 'soft' ? 'Attiva intensità neon completa' : 'Attiva intensità neon morbida'
    );
  }

  // =========================================================
  // Barra di progresso & Navbar Sticky
  // =========================================================
  function buildNavigation(initialNeonMode) {
    const progressBar = document.createElement('div');
    progressBar.className = 'cyber-scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');

    const nav = document.createElement('nav');
    nav.className = 'cyber-nav';
    nav.setAttribute('aria-label', 'Navigazione principale');
    nav.innerHTML = `
      <div class="cyber-nav-inner">
        <a href="#top" class="cyber-brand">
          <span class="cyber-brand-tag">&lt;/&gt;</span>
          <span>DEVFEST // 2026</span>
        </a>
        <div class="cyber-nav-links">
          <a href="#programma">Programma</a>
          <a href="#checklist">Checklist</a>
          <a href="#budget">Budget</a>
          <a href="#info-utili">Info utili</a>
          <a href="#galleria">Galleria</a>
        </div>
        <div class="cyber-nav-actions">
          <button type="button" class="cyber-neon-toggle" id="cyber-neon-btn"></button>
        </div>
      </div>
    `;

    document.body.prepend(nav);
    document.body.prepend(progressBar);

    const neonBtn = nav.querySelector('#cyber-neon-btn');
    updateNeonButton(neonBtn, initialNeonMode);
    neonBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-neon') || 'full';
      const next = current === 'full' ? 'soft' : 'full';
      document.documentElement.setAttribute('data-neon', next);
      saveData(STORAGE.neonMode, next);
      updateNeonButton(neonBtn, next);
      showToast(next === 'soft' ? 'Modalità Neon Soft attiva' : 'Modalità Neon Full attiva');
    });

    return { nav, progressBar };
  }

  // =========================================================
  // Hero & Countdown Live
  // =========================================================
  function enhanceHero(header) {
    if (!header) return;
    header.id = 'top';

    // Inserisce un kicker <span> senza alterare gli indici di <p> o <div>
    const kicker = document.createElement('span');
    kicker.className = 'cyber-hero-kicker';
    kicker.innerHTML = '<span class="cyber-pulse-dot" aria-hidden="true"></span><span>Milano Tech Conference // 2026</span>';
    header.prepend(kicker);

    // Formatta la data/luogo a runtime in modo più leggibile
    const dateStrong = header.querySelector('p strong');
    if (dateStrong && dateStrong.textContent.includes('---')) {
      const [datePart, cityPart] = dateStrong.textContent.split('---').map((s) => s.trim());
      dateStrong.textContent = `📅 ${datePart}  •  📍 ${cityPart || 'Milano'}`;
    }

    // Countdown verso il 21 Dicembre 2026 alle 09:00
    const countdownWrap = document.createElement('div');
    countdownWrap.className = 'cyber-countdown';
    countdownWrap.setAttribute('aria-label', 'Conto alla rovescia per DevFest 2026');
    countdownWrap.innerHTML = `
      <div class="cyber-cd-box"><span class="cyber-cd-val" data-cd="days">--</span><span class="cyber-cd-lbl">Giorni</span></div>
      <div class="cyber-cd-box"><span class="cyber-cd-val" data-cd="hours">--</span><span class="cyber-cd-lbl">Ore</span></div>
      <div class="cyber-cd-box"><span class="cyber-cd-val" data-cd="minutes">--</span><span class="cyber-cd-lbl">Minuti</span></div>
      <div class="cyber-cd-box"><span class="cyber-cd-val" data-cd="seconds">--</span><span class="cyber-cd-lbl">Secondi</span></div>
    `;
    header.appendChild(countdownWrap);

    const targetTime = new Date('2026-12-21T09:00:00+01:00').getTime();
    const els = {
      days: countdownWrap.querySelector('[data-cd="days"]'),
      hours: countdownWrap.querySelector('[data-cd="hours"]'),
      minutes: countdownWrap.querySelector('[data-cd="minutes"]'),
      seconds: countdownWrap.querySelector('[data-cd="seconds"]'),
    };

    function tickCountdown() {
      const diff = targetTime - Date.now();
      if (diff <= 0) {
        countdownWrap.outerHTML = '<div class="cyber-countdown-status">🚀 DevFest 2026 è in corso o concluso!</div>';
        return false;
      }
      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      els.days.textContent = String(days).padStart(2, '0');
      els.hours.textContent = String(hours).padStart(2, '0');
      els.minutes.textContent = String(minutes).padStart(2, '0');
      els.seconds.textContent = String(seconds).padStart(2, '0');
      return true;
    }

    if (tickCountdown()) {
      const intervalId = setInterval(() => {
        if (!tickCountdown()) clearInterval(intervalId);
      }, 1000);
    }

    // Pulsanti rapidi di navigazione
    const actions = document.createElement('div');
    actions.className = 'cyber-hero-actions';
    actions.innerHTML = `
      <a href="#programma" class="cyber-btn cyber-btn-primary">Esplora il Programma</a>
      <a href="#checklist" class="cyber-btn cyber-btn-ghost">Apri la Checklist</a>
    `;
    header.appendChild(actions);
  }

  // =========================================================
  // Sezione 1: Programma della giornata interattivo
  // =========================================================
  function enhanceSchedule(section) {
    if (!section) return null;
    section.id = 'programma';
    section.classList.add('cyber-reveal');

    const table = section.querySelector('table');
    if (!table) return null;

    const theadRow = table.querySelector('thead tr');
    const tbody = table.querySelector('tbody');
    const sourceRows = Array.from(tbody.querySelectorAll('tr'));

    const detailsCatalog = [
      {
        desc: 'Apertura ufficiale di DevFest 2026: visione sul futuro dello sviluppo software, community e novità tecnologiche dell’anno.',
        tag: 'Keynote • Community',
        keywords: ['keynote', 'apertura', 'cybersecurity', 'ai', 'web'],
      },
      {
        desc: 'Fondamenti del web moderno: architettura HTTP, HTML semantico, CSS responsive e prime interazioni in JavaScript.',
        tag: 'Frontend • Web Dev',
        keywords: ['web', 'developement', 'development', 'html', 'frontend'],
      },
      {
        desc: 'Sessione pratica hands-on per costruire strutture HTML accessibili, pulite e pronte per essere stilizzate.',
        tag: 'Hands-on • HTML5',
        keywords: ['html', 'workshop', 'web', 'developement', 'development'],
      },
      {
        desc: 'Come integrare modelli di Intelligenza Artificiale nei flussi di sviluppo reali, tra produttività, sicurezza e casi d’uso.',
        tag: 'AI • Innovation',
        keywords: ['intelligenza', 'artificiale', 'artificale', 'ai', 'cybersecurity'],
      },
    ];

    const sessions = sourceRows.map((tr, idx) => {
      const cells = Array.from(tr.querySelectorAll('td'));
      const time = (cells[0]?.textContent || '').trim();
      const title = (cells[1]?.textContent || '').trim();
      const room = (cells[2]?.textContent || '').trim();
      const meta = detailsCatalog[idx] || {
        desc: 'Sessione tecnica DevFest 2026 con Q&A finale insieme agli speaker.',
        tag: 'Talk • DevFest',
        keywords: [title.toLowerCase()],
      };
      return { id: `session-${idx}`, time, title, room, ...meta };
    });

    // Aggiungi colonna Preferiti nel thead
    const favTh = document.createElement('th');
    favTh.textContent = 'Salva';
    favTh.style.width = '76px';
    favTh.style.textAlign = 'center';
    theadRow.appendChild(favTh);

    // Wrappa la tabella per scroll responsive
    const wrap = document.createElement('div');
    wrap.className = 'cyber-table-wrap';
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);

    // Stato filtri e preferiti
    let favorites = new Set(loadData(STORAGE.favorites, []));
    let activeRoom = 'all';
    let searchQuery = '';
    let expandedId = null;
    let highlightedIds = new Set();

    // Costruisci toolbar sopra la tabella
    const uniqueRooms = Array.from(new Set(sessions.map((s) => s.room)));
    const toolbar = document.createElement('div');
    toolbar.className = 'cyber-toolbar';
    toolbar.innerHTML = `
      <div class="cyber-chip-group" role="group" aria-label="Filtra per sala">
        <button type="button" class="cyber-chip is-active" data-room="all">Tutte (${sessions.length})</button>
        ${uniqueRooms
          .map((room) => `<button type="button" class="cyber-chip" data-room="${room}">${room}</button>`)
          .join('')}
        <button type="button" class="cyber-chip cyber-chip-fav" data-room="favorites">★ Preferiti (<span data-fav-count>${favorites.size}</span>)</button>
      </div>
      <input type="search" class="cyber-input cyber-search-input" placeholder="Cerca talk, orario o sala..." aria-label="Cerca nel programma">
    `;
    section.insertBefore(toolbar, wrap);

    const favCountSpan = toolbar.querySelector('[data-fav-count]');
    const filterBtns = Array.from(toolbar.querySelectorAll('.cyber-chip'));
    const searchInput = toolbar.querySelector('.cyber-search-input');

    function getRoomClass(room) {
      const r = room.toLowerCase();
      if (r.includes('main')) return 'cyber-room-main';
      if (r.includes('sala a')) return 'cyber-room-a';
      return 'cyber-room-b';
    }

    function renderSchedule() {
      favCountSpan.textContent = String(favorites.size);
      const q = searchQuery.trim().toLowerCase();

      const filtered = sessions.filter((s) => {
        if (activeRoom === 'favorites' && !favorites.has(s.id)) return false;
        if (activeRoom !== 'all' && activeRoom !== 'favorites' && s.room !== activeRoom) return false;
        if (q) {
          const hay = `${s.time} ${s.title} ${s.room} ${s.desc} ${s.keywords.join(' ')}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      });

      tbody.innerHTML = '';

      if (filtered.length === 0) {
        const emptyTr = document.createElement('tr');
        emptyTr.innerHTML = `<td colspan="4" class="cyber-empty-state">Nessuna attività trovata con i filtri attuali.</td>`;
        tbody.appendChild(emptyTr);
        return;
      }

      filtered.forEach((s) => {
        const isFav = favorites.has(s.id);
        const isExpanded = expandedId === s.id;
        const isHighlighted = highlightedIds.has(s.id);

        const tr = document.createElement('tr');
        tr.className = 'cyber-schedule-row' + (isHighlighted ? ' is-highlighted' : '');
        tr.innerHTML = `
          <td><span class="cyber-time-badge">${s.time}</span></td>
          <td>
            <div class="cyber-activity-title">
              <span>${s.title}</span>
              <span class="cyber-expand-hint">${isExpanded ? '▴' : '▾'}</span>
            </div>
          </td>
          <td><span class="cyber-room-pill ${getRoomClass(s.room)}">${s.room}</span></td>
          <td style="text-align:center;">
            <button type="button" class="cyber-fav-btn ${isFav ? 'is-fav' : ''}" aria-pressed="${isFav}" aria-label="${isFav ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}">${isFav ? '★' : '☆'}</button>
          </td>
        `;

        tr.addEventListener('click', (e) => {
          if (e.target.closest('.cyber-fav-btn')) return;
          expandedId = expandedId === s.id ? null : s.id;
          renderSchedule();
        });

        const favBtn = tr.querySelector('.cyber-fav-btn');
        favBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (favorites.has(s.id)) {
            favorites.delete(s.id);
            showToast(`"${s.title}" rimossa dai preferiti`);
          } else {
            favorites.add(s.id);
            showToast(`★ "${s.title}" aggiunta ai preferiti`);
          }
          saveData(STORAGE.favorites, Array.from(favorites));
          renderSchedule();
        });

        tbody.appendChild(tr);

        if (isExpanded) {
          const detailTr = document.createElement('tr');
          detailTr.className = 'cyber-detail-row';
          detailTr.innerHTML = `
            <td colspan="4">
              <div class="cyber-detail-box">
                <span>${s.desc}</span>
                <span class="cyber-detail-tag">${s.tag}</span>
              </div>
            </td>
          `;
          tbody.appendChild(detailTr);
        }
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRoom = btn.dataset.room;
        highlightedIds.clear();
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        renderSchedule();
      });
    });

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      highlightedIds.clear();
      renderSchedule();
    });

    renderSchedule();

    return {
      focusByTopic(topicLabel) {
        const key = topicLabel.toLowerCase();
        activeRoom = 'all';
        searchQuery = '';
        searchInput.value = '';
        filterBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.room === 'all'));

        const matched = sessions.filter((s) =>
          s.keywords.some((kw) => key.includes(kw) || kw.includes(key.split(' ')[0]))
        );

        highlightedIds = new Set(matched.map((m) => m.id));
        expandedId = matched[0]?.id || null;
        renderSchedule();
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });

        if (matched.length > 0) {
          showToast(`Evidenziate ${matched.length} sessioni per "${topicLabel}"`);
        } else {
          showToast(`Argomento "${topicLabel}" — esplora il programma completo`);
        }
      },
    };
  }

  // =========================================================
  // Sezione 2: Checklist Interattiva con Progresso
  // =========================================================
  function enhanceChecklist(section) {
    if (!section) return;
    section.id = 'checklist';
    section.classList.add('cyber-reveal');

    const ul = section.querySelector('ul');
    if (!ul) return;

    const initialItems = Array.from(ul.querySelectorAll('li')).map((li, idx) => {
      const raw = li.textContent.trim();
      const done = /--\s*V$/i.test(raw);
      const text = raw.replace(/\s*--\s*[VX]$/i, '').trim();
      return { id: `chk-${idx}`, text, done };
    });

    let items = loadData(STORAGE.checklist, null);
    if (!Array.isArray(items) || items.length === 0) {
      items = initialItems.map((it) => ({ ...it }));
    }

    const headerBar = document.createElement('div');
    headerBar.className = 'cyber-check-header';
    headerBar.innerHTML = `
      <span class="cyber-check-stats" data-chk-stats></span>
      <button type="button" class="cyber-btn cyber-btn-ghost cyber-btn-sm" data-chk-reset>Ripristina elenco</button>
    `;

    const meter = document.createElement('div');
    meter.className = 'cyber-meter';
    meter.innerHTML = '<div class="cyber-meter-fill" data-chk-fill></div>';

    section.insertBefore(headerBar, ul);
    section.insertBefore(meter, ul);

    const form = document.createElement('form');
    form.className = 'cyber-inline-form';
    form.innerHTML = `
      <input type="text" class="cyber-input" placeholder="Aggiungi una nuova attività alla checklist..." aria-label="Nuova attività" required>
      <button type="submit" class="cyber-btn cyber-btn-primary cyber-btn-sm">+ Aggiungi</button>
    `;
    section.appendChild(form);

    const statsEl = headerBar.querySelector('[data-chk-stats]');
    const fillEl = meter.querySelector('[data-chk-fill]');
    const resetBtn = headerBar.querySelector('[data-chk-reset]');
    const addInput = form.querySelector('input');

    function renderChecklist(celebrate = false) {
      const total = items.length;
      const completed = items.filter((i) => i.done).length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

      statsEl.textContent = `Completamento: ${completed} / ${total} (${pct}%)`;
      fillEl.style.width = `${pct}%`;
      fillEl.classList.toggle('is-complete', pct === 100 && total > 0);

      ul.innerHTML = '';

      if (items.length === 0) {
        const li = document.createElement('li');
        li.className = 'cyber-empty-state';
        li.textContent = 'Checklist vuota. Aggiungi la tua prima attività qui sotto!';
        ul.appendChild(li);
        return;
      }

      items.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'cyber-check-item' + (item.done ? ' is-done' : '');

        const label = document.createElement('label');
        label.className = 'cyber-check-label';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'cyber-check-input';
        checkbox.checked = item.done;

        const textSpan = document.createElement('span');
        textSpan.className = 'cyber-check-text';
        textSpan.textContent = item.text;

        label.append(checkbox, textSpan);

        const badge = document.createElement('span');
        badge.className = 'cyber-status-pill ' + (item.done ? 'cyber-status-done' : 'cyber-status-todo');
        badge.textContent = item.done ? 'Fatto' : 'Da fare';

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'cyber-del-btn';
        delBtn.title = 'Rimuovi attività';
        delBtn.setAttribute('aria-label', `Rimuovi ${item.text}`);
        delBtn.textContent = '×';

        checkbox.addEventListener('change', () => {
          item.done = checkbox.checked;
          saveData(STORAGE.checklist, items);
          const allDone = items.length > 0 && items.every((i) => i.done);
          renderChecklist(allDone);
          if (allDone) {
            showToast('🎉 Checklist completata al 100%! Sei pronto per DevFest 2026!');
          }
        });

        delBtn.addEventListener('click', () => {
          items.splice(index, 1);
          saveData(STORAGE.checklist, items);
          renderChecklist();
          showToast('Attività rimossa dalla checklist');
        });

        li.append(label, badge, delBtn);
        ul.appendChild(li);
      });

      if (celebrate && pct === 100) {
        fillEl.classList.add('is-complete');
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = addInput.value.trim();
      if (!val) return;
      items.push({ id: `chk-${Date.now()}`, text: val, done: false });
      saveData(STORAGE.checklist, items);
      addInput.value = '';
      renderChecklist();
      showToast(`Aggiunta: "${val}"`);
    });

    resetBtn.addEventListener('click', () => {
      items = initialItems.map((it) => ({ ...it }));
      saveData(STORAGE.checklist, items);
      renderChecklist();
      showToast('Checklist ripristinata ai valori originali');
    });

    renderChecklist();
  }

  // =========================================================
  // Sezione 3: Budget Previsto Interattivo
  // =========================================================
  function enhanceBudget(section) {
    if (!section) return;
    section.id = 'budget';
    section.classList.add('cyber-reveal');

    const table = section.querySelector('table');
    if (!table) return;

    const theadRow = table.querySelector('thead tr');
    const tbody = table.querySelector('tbody');
    const tfootRow = table.querySelector('tfoot tr');

    // Estrai i valori iniziali dall'HTML
    const initialRows = Array.from(tbody.querySelectorAll('tr')).map((tr, idx) => {
      const tds = tr.querySelectorAll('td');
      const desc = (tds[0]?.textContent || '').trim();
      const rawCost = (tds[1]?.textContent || '0').trim();
      const numMatch = rawCost.match(/[\d.,]+/);
      const amount = numMatch ? parseFloat(numMatch[0].replace(',', '.')) : 0;
      return { id: `bud-${idx}`, desc, amount: Number.isFinite(amount) ? amount : 0 };
    });

    let currency = loadData(STORAGE.currency, '£');
    let rows = loadData(STORAGE.budget, null);
    if (!Array.isArray(rows) || rows.length === 0) {
      rows = initialRows.map((r) => ({ ...r }));
    }

    // Colonna azioni nel thead e tfoot
    const actTh = document.createElement('th');
    actTh.textContent = '';
    actTh.style.width = '56px';
    theadRow.appendChild(actTh);

    const footSpacer = document.createElement('th');
    tfootRow.appendChild(footSpacer);

    const totalCell = tfootRow.querySelectorAll('th')[1];

    // Wrappa tabella
    const wrap = document.createElement('div');
    wrap.className = 'cyber-table-wrap';
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);

    // Toolbar valuta + reset
    const toolbar = document.createElement('div');
    toolbar.className = 'cyber-toolbar';
    toolbar.innerHTML = `
      <div class="cyber-currency-group" role="group" aria-label="Scegli valuta">
        <button type="button" class="cyber-currency-btn ${currency === '£' ? 'is-active' : ''}" data-curr="£">£ GBP</button>
        <button type="button" class="cyber-currency-btn ${currency === '€' ? 'is-active' : ''}" data-curr="€">€ EUR</button>
      </div>
      <button type="button" class="cyber-btn cyber-btn-ghost cyber-btn-sm" data-bud-reset>Ripristina budget</button>
    `;
    section.insertBefore(toolbar, wrap);

    // Barra ripartizione visuale
    const breakdown = document.createElement('div');
    breakdown.className = 'cyber-breakdown';
    breakdown.innerHTML = `
      <div class="cyber-breakdown-bar" data-bud-bar></div>
      <div class="cyber-breakdown-legend" data-bud-legend></div>
    `;
    section.appendChild(breakdown);

    // Form aggiunta nuova spesa
    const form = document.createElement('form');
    form.className = 'cyber-inline-form';
    form.innerHTML = `
      <input type="text" class="cyber-input" name="desc" placeholder="Nuova voce di spesa (es. Gadget, Hotel...)" aria-label="Descrizione spesa" required>
      <input type="number" class="cyber-input" name="amount" placeholder="Importo" min="0" step="0.5" style="max-width:130px;" aria-label="Importo" required>
      <button type="submit" class="cyber-btn cyber-btn-primary cyber-btn-sm">+ Aggiungi voce</button>
    `;
    section.appendChild(form);

    const currBtns = Array.from(toolbar.querySelectorAll('[data-curr]'));
    const resetBtn = toolbar.querySelector('[data-bud-reset]');
    const barEl = breakdown.querySelector('[data-bud-bar]');
    const legendEl = breakdown.querySelector('[data-bud-legend]');

    const palette = ['#00f0ff', '#d946ef', '#10f5a8', '#8b5cf6', '#ffb800', '#ff3b6b'];

    function formatAmount(num) {
      return Number.isInteger(num) ? String(num) : num.toFixed(2);
    }

    function updateTotalAndBreakdown() {
      const total = rows.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
      totalCell.textContent = `${formatAmount(total)}${currency}`;

      barEl.innerHTML = '';
      legendEl.innerHTML = '';

      if (total <= 0) return;

      rows.forEach((r, idx) => {
        const val = Number(r.amount) || 0;
        if (val <= 0) return;
        const pct = (val / total) * 100;
        const color = palette[idx % palette.length];

        const seg = document.createElement('div');
        seg.className = 'cyber-breakdown-seg';
        seg.style.width = `${pct}%`;
        seg.style.background = color;
        seg.title = `${r.desc}: ${formatAmount(val)}${currency} (${Math.round(pct)}%)`;
        barEl.appendChild(seg);

        const leg = document.createElement('span');
        leg.className = 'cyber-legend-item';
        const dot = document.createElement('span');
        dot.className = 'cyber-legend-dot';
        dot.style.background = color;
        const txt = document.createElement('span');
        txt.textContent = `${r.desc} (${Math.round(pct)}%)`;
        leg.append(dot, txt);
        legendEl.appendChild(leg);
      });
    }

    function renderBudget() {
      tbody.innerHTML = '';

      if (rows.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="3" class="cyber-empty-state">Nessuna spesa inserita.</td>';
        tbody.appendChild(tr);
        updateTotalAndBreakdown();
        return;
      }

      rows.forEach((row, index) => {
        const tr = document.createElement('tr');

        const descTd = document.createElement('td');
        descTd.textContent = row.desc;

        const costTd = document.createElement('td');
        const cellWrap = document.createElement('div');
        cellWrap.className = 'cyber-amount-cell';

        const input = document.createElement('input');
        input.type = 'number';
        input.min = '0';
        input.step = '0.5';
        input.className = 'cyber-amount-input';
        input.value = String(row.amount);
        input.setAttribute('aria-label', `Costo per ${row.desc}`);

        const sym = document.createElement('span');
        sym.className = 'cyber-currency-sym';
        sym.textContent = currency;

        input.addEventListener('input', () => {
          const parsed = parseFloat(input.value);
          row.amount = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
          saveData(STORAGE.budget, rows);
          updateTotalAndBreakdown();
        });

        cellWrap.append(input, sym);
        costTd.appendChild(cellWrap);

        const delTd = document.createElement('td');
        delTd.style.textAlign = 'center';
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'cyber-del-btn';
        delBtn.title = 'Rimuovi voce';
        delBtn.setAttribute('aria-label', `Rimuovi ${row.desc}`);
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => {
          rows.splice(index, 1);
          saveData(STORAGE.budget, rows);
          renderBudget();
          showToast(`Voce "${row.desc}" rimossa dal budget`);
        });
        delTd.appendChild(delBtn);

        tr.append(descTd, costTd, delTd);
        tbody.appendChild(tr);
      });

      updateTotalAndBreakdown();
    }

    currBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currency = btn.dataset.curr;
        saveData(STORAGE.currency, currency);
        currBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        renderBudget();
        showToast(`Valuta impostata su ${currency}`);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const desc = form.elements.desc.value.trim();
      const amount = parseFloat(form.elements.amount.value);
      if (!desc || !Number.isFinite(amount) || amount < 0) return;

      rows.push({ id: `bud-${Date.now()}`, desc, amount });
      saveData(STORAGE.budget, rows);
      form.reset();
      renderBudget();
      showToast(`Aggiunta spesa "${desc}" (${formatAmount(amount)}${currency})`);
    });

    resetBtn.addEventListener('click', () => {
      rows = initialRows.map((r) => ({ ...r }));
      currency = '£';
      saveData(STORAGE.budget, rows);
      saveData(STORAGE.currency, currency);
      currBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.curr === currency));
      renderBudget();
      showToast('Budget ripristinato ai valori originali');
    });

    renderBudget();
  }

  // =========================================================
  // Sezione 4: Informazioni utili (Zaino, Argomenti, Risorse)
  // =========================================================
  function enhanceInfoSection(section, scheduleApi) {
    if (!section) return;
    section.id = 'info-utili';
    section.classList.add('cyber-reveal');

    const cards = Array.from(section.querySelectorAll(':scope > div'));
    const [packingCard, topicsCard, resourcesCard] = cards;

    // 1. Cosa portare -> mini-checklist da zaino cliccabile
    if (packingCard) {
      const packItems = Array.from(packingCard.querySelectorAll('li'));
      const packedSet = new Set(loadData(STORAGE.packing, []));

      const hint = document.createElement('div');
      hint.className = 'cyber-pack-hint';
      packingCard.appendChild(hint);

      function updateHint() {
        hint.textContent = `Zaino pronto: ${packedSet.size} / ${packItems.length} oggetti`;
      }

      packItems.forEach((li, idx) => {
        const text = li.textContent.trim();
        const key = `pack-${idx}`;
        li.className = 'cyber-pack-item';
        li.setAttribute('tabindex', '0');
        li.setAttribute('role', 'checkbox');

        function renderLi() {
          const isPacked = packedSet.has(key);
          li.classList.toggle('is-packed', isPacked);
          li.setAttribute('aria-checked', String(isPacked));
          li.innerHTML = `<span>${isPacked ? '✓' : '○'}</span><span>${text}</span>`;
        }

        function togglePack() {
          if (packedSet.has(key)) {
            packedSet.delete(key);
          } else {
            packedSet.add(key);
          }
          saveData(STORAGE.packing, Array.from(packedSet));
          renderLi();
          updateHint();
        }

        li.addEventListener('click', togglePack);
        li.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            togglePack();
          }
        });

        renderLi();
      });

      updateHint();
    }

    // 2. Argomenti -> chip cliccabili collegate al Programma
    if (topicsCard) {
      const ul = topicsCard.querySelector('ul');
      if (ul) {
        ul.classList.add('cyber-topic-list');
        Array.from(ul.querySelectorAll('li')).forEach((li) => {
          const label = li.textContent.trim();
          li.innerHTML = '';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cyber-topic-btn';
          btn.textContent = `# ${label}`;
          btn.addEventListener('click', () => {
            if (scheduleApi) {
              scheduleApi.focusByTopic(label);
            }
          });
          li.appendChild(btn);
        });

        const note = document.createElement('div');
        note.className = 'cyber-pack-hint';
        note.textContent = 'Clicca un argomento per evidenziare le sessioni nel programma.';
        topicsCard.appendChild(note);
      }
    }

    // 3. Risorse -> apri link esterni in nuova scheda in sicurezza
    if (resourcesCard) {
      resourcesCard.querySelectorAll('a').forEach((a) => {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      });
    }
  }

  // =========================================================
  // Sezione 5 & Header: Galleria + Lightbox Fullscreen
  // =========================================================
  function enhanceGalleryAndLightbox(header, gallerySection) {
    if (gallerySection) {
      gallerySection.id = 'galleria';
      gallerySection.classList.add('cyber-reveal');

      const note = document.createElement('p');
      note.className = 'cyber-gallery-note';
      note.textContent = 'Clicca su qualsiasi immagine (anche nell’intestazione) per aprirla a schermo intero.';
      const h2 = gallerySection.querySelector('h2');
      if (h2) h2.insertAdjacentElement('afterend', note);
    }

    const captionByFile = {
      'keynote.jpg': 'Keynote sul palco principale — DevFest 2026',
      'laboratorio.jpg': 'Laboratorio pratico di sviluppo web',
      'networking.jpg': 'Momenti di networking tra sviluppatori',
      'sala-conferenze.jpg': 'Sala conferenze gremita durante gli interventi',
      'workshop.jpg': 'Workshop collaborativo di HTML e tecnologie web',
    };

    const allImages = [
      ...(header ? Array.from(header.querySelectorAll('img')) : []),
      ...(gallerySection ? Array.from(gallerySection.querySelectorAll('img')) : []),
    ];

    if (allImages.length === 0) return;

    const slides = allImages.map((img, idx) => {
      const src = img.getAttribute('src') || '';
      const fileName = src.split('/').pop()?.toLowerCase() || '';
      const caption = captionByFile[fileName] || img.alt || `Immagine evento #${idx + 1}`;
      return { img, src: img.src, caption };
    });

    const lightbox = document.createElement('div');
    lightbox.className = 'cyber-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Visualizzatore immagini evento');
    lightbox.innerHTML = `
      <div class="cyber-lightbox-dialog">
        <button type="button" class="cyber-lb-btn cyber-lb-close" data-lb="close" aria-label="Chiudi">✕</button>
        <button type="button" class="cyber-lb-btn cyber-lb-prev" data-lb="prev" aria-label="Immagine precedente">‹</button>
        <img class="cyber-lightbox-img" src="" alt="">
        <button type="button" class="cyber-lb-btn cyber-lb-next" data-lb="next" aria-label="Immagine successiva">›</button>
        <div class="cyber-lightbox-bar">
          <span class="cyber-lightbox-caption"></span>
          <span class="cyber-lightbox-counter"></span>
        </div>
      </div>
    `;
    document.body.appendChild(lightbox);

    const lbImg = lightbox.querySelector('.cyber-lightbox-img');
    const lbCaption = lightbox.querySelector('.cyber-lightbox-caption');
    const lbCounter = lightbox.querySelector('.cyber-lightbox-counter');
    let activeIdx = 0;

    function openAt(idx) {
      activeIdx = (idx + slides.length) % slides.length;
      const slide = slides[activeIdx];
      lbImg.src = slide.src;
      lbImg.alt = slide.caption;
      lbCaption.textContent = slide.caption;
      lbCounter.textContent = `${activeIdx + 1} / ${slides.length}`;
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    slides.forEach((slide, idx) => {
      slide.img.classList.add('cyber-zoomable');
      slide.img.setAttribute('tabindex', '0');
      slide.img.setAttribute('role', 'button');
      slide.img.setAttribute('aria-label', `Apri immagine: ${slide.caption}`);
      slide.img.addEventListener('click', () => openAt(idx));
      slide.img.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openAt(idx);
        }
      });
    });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        close();
        return;
      }
      const btn = e.target.closest('button[data-lb]');
      if (!btn) return;
      if (btn.dataset.lb === 'close') close();
      if (btn.dataset.lb === 'prev') openAt(activeIdx - 1);
      if (btn.dataset.lb === 'next') openAt(activeIdx + 1);
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') openAt(activeIdx - 1);
      if (e.key === 'ArrowRight') openAt(activeIdx + 1);
    });
  }

  // =========================================================
  // Scroll Progress, Active Spy, Reveal & Back-to-Top
  // =========================================================
  function initScrollInteractions(nav, progressBar) {
    const topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'cyber-top-btn';
    topBtn.setAttribute('aria-label', 'Torna in cima');
    topBtn.textContent = '↑';
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(topBtn);

    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = `${pct}%`;
      topBtn.classList.toggle('is-visible', scrollTop > 340);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const reveals = document.querySelectorAll('.cyber-reveal');
    if ('IntersectionObserver' in window) {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      reveals.forEach((el) => revealObs.observe(el));

      const navLinks = Array.from(nav.querySelectorAll('.cyber-nav-links a'));
      const sections = navLinks
        .map((a) => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

      const spyObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const targetHref = `#${entry.target.id}`;
              navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === targetHref));
            }
          });
        },
        { rootMargin: '-28% 0px -60% 0px' }
      );
      sections.forEach((sec) => spyObs.observe(sec));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }
  }

  // =========================================================
  // Bootstrap
  // =========================================================
  function init() {
    document.body.appendChild(toastEl);
    const initialNeon = initNeonMode();

    const header = document.querySelector('body > header');
    const sections = Array.from(document.querySelectorAll('body > section'));
    // Ordine esatto delle 5 <section> di index.html:
    // [0] Programma della giornata
    // [1] La mia checklist
    // [2] Budget Previsto
    // [3] Informazioni utili
    // [4] Immagini dell'evento

    const { nav, progressBar } = buildNavigation(initialNeon);
    enhanceHero(header);
    const scheduleApi = enhanceSchedule(sections[0]);
    enhanceChecklist(sections[1]);
    enhanceBudget(sections[2]);
    enhanceInfoSection(sections[3], scheduleApi);
    enhanceGalleryAndLightbox(header, sections[4]);
    initScrollInteractions(nav, progressBar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
