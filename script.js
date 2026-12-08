(() => {
  'use strict';

  const STORAGE_KEYS = {
    theme: 'devfest2026_theme',
    favorites: 'devfest2026_favorites',
    checklist: 'devfest2026_checklist',
    budget: 'devfest2026_budget',
    currency: 'devfest2026_currency',
    packing: 'devfest2026_packing',
  };

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  // Toast helper
  let toastTimer = null;
  const toastEl = document.createElement('div');
  toastEl.className = 'df-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function initTheme() {
    const saved = readStorage(STORAGE_KEYS.theme, null);
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
    return theme;
  }

  function toggleTheme(btn) {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    writeStorage(STORAGE_KEYS.theme, next);
    updateThemeButton(btn, next);
    showToast(next === 'dark' ? 'Tema scuro attivato' : 'Tema chiaro attivato');
  }

  function updateThemeButton(btn, theme) {
    btn.innerHTML = theme === 'dark' ? '☀️ <span>Chiaro</span>' : '🌙 <span>Scuro</span>';
    btn.setAttribute('aria-label', theme === 'dark' ? 'Attiva tema chiaro' : 'Attiva tema scuro');
  }

  function buildNavbar(initialTheme) {
    const nav = document.createElement('nav');
    nav.className = 'df-navbar';
    nav.setAttribute('aria-label', 'Navigazione principale');

    nav.innerHTML = `
      <div class="df-navbar-inner">
        <a href="#top" class="df-brand">
          <span class="df-brand-badge">&lt;/&gt;</span>
          <span>DevFest 2026</span>
        </a>
        <div class="df-nav-links">
          <a href="#programma">Programma</a>
          <a href="#checklist">Checklist</a>
          <a href="#budget">Budget</a>
          <a href="#info-utili">Info utili</a>
          <a href="#galleria">Galleria</a>
        </div>
        <div class="df-nav-actions">
          <button type="button" class="df-icon-btn" id="df-theme-toggle"></button>
        </div>
      </div>
    `;

    document.body.prepend(nav);

    const themeBtn = nav.querySelector('#df-theme-toggle');
    updateThemeButton(themeBtn, initialTheme);
    themeBtn.addEventListener('click', () => toggleTheme(themeBtn));

    return nav;
  }

  function enhanceHero(header) {
    if (!header) return;
    header.id = 'top';

    // Polish date pill text cleanly without touching source file
    const dateStrong = header.querySelector('p strong');
    if (dateStrong && dateStrong.textContent.includes('---')) {
      const parts = dateStrong.textContent.split('---').map((s) => s.trim());
      dateStrong.textContent = `📅 ${parts[0]}  •  📍 ${parts[1] || 'Milano'}`;
    }

    // Live countdown to Sabato 21 Dicembre 2026 09:00
    const countdown = document.createElement('div');
    countdown.className = 'df-countdown';
    countdown.setAttribute('aria-label', 'Conto alla rovescia per DevFest 2026');
    countdown.innerHTML = `
      <div class="df-countdown-unit"><span class="df-countdown-value" data-unit="days">--</span><span class="df-countdown-label">Giorni</span></div>
      <div class="df-countdown-unit"><span class="df-countdown-value" data-unit="hours">--</span><span class="df-countdown-label">Ore</span></div>
      <div class="df-countdown-unit"><span class="df-countdown-value" data-unit="minutes">--</span><span class="df-countdown-label">Minuti</span></div>
      <div class="df-countdown-unit"><span class="df-countdown-value" data-unit="seconds">--</span><span class="df-countdown-label">Secondi</span></div>
    `;

    const subtitle = header.querySelector('p');
    if (subtitle) {
      subtitle.insertAdjacentElement('afterend', countdown);
    }

    const targetDate = new Date('2026-12-21T09:00:00+01:00').getTime();

    function updateCountdown() {
      const diff = targetDate - Date.now();
      if (diff <= 0) {
        countdown.innerHTML =
          '<div class="df-countdown-unit" style="min-width:auto;padding:0.6rem 1.2rem;"><span class="df-countdown-value" style="font-size:1.05rem;">🎉 L\'evento è iniziato!</span></div>';
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      countdown.querySelector('[data-unit="days"]').textContent = String(days).padStart(2, '0');
      countdown.querySelector('[data-unit="hours"]').textContent = String(hours).padStart(2, '0');
      countdown.querySelector('[data-unit="minutes"]').textContent = String(minutes).padStart(2, '0');
      countdown.querySelector('[data-unit="seconds"]').textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  function enhanceSchedule(section) {
    if (!section) return null;
    section.id = 'programma';
    section.classList.add('df-reveal');

    const table = section.querySelector('table');
    if (!table) return null;

    // Wrap table for responsive overflow
    const tableWrap = document.createElement('div');
    tableWrap.className = 'df-table-wrap';
    table.parentNode.insertBefore(tableWrap, table);
    tableWrap.appendChild(table);

    // Add "Preferiti" column header
    const headRow = table.querySelector('thead tr');
    if (headRow) {
      const th = document.createElement('th');
      th.textContent = 'Agenda';
      headRow.appendChild(th);
    }

    const favorites = new Set(readStorage(STORAGE_KEYS.favorites, []));
    const bodyRows = Array.from(table.querySelectorAll('tbody tr'));
    const rooms = new Set();

    const rowData = bodyRows.map((tr, idx) => {
      const cells = tr.querySelectorAll('td');
      const time = (cells[0]?.textContent || '').trim();
      const title = (cells[1]?.textContent || '').trim();
      const room = (cells[2]?.textContent || '').trim();
      const id = `talk-${idx}`;
      rooms.add(room);

      // Style time & room cells
      if (cells[0]) {
        cells[0].innerHTML = `<span class="df-time-badge">${time}</span>`;
      }
      if (cells[1]) {
        cells[1].style.fontWeight = '600';
      }
      if (cells[2]) {
        const roomClass =
          room.toLowerCase().includes('main')
            ? 'df-room-main'
            : room.toLowerCase().includes('a')
            ? 'df-room-a'
            : 'df-room-b';
        cells[2].innerHTML = `<span class="df-room-badge ${roomClass}">${room}</span>`;
      }

      // Add favorite button cell
      const favTd = document.createElement('td');
      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = 'df-fav-btn';

      function syncFavBtn() {
        const isFav = favorites.has(id);
        favBtn.classList.toggle('is-fav', isFav);
        favBtn.innerHTML = isFav ? '★ Salvato' : '☆ Salva';
        favBtn.setAttribute('aria-pressed', String(isFav));
      }

      syncFavBtn();
      favBtn.addEventListener('click', () => {
        if (favorites.has(id)) {
          favorites.delete(id);
          showToast(`"${title}" rimosso dai preferiti`);
        } else {
          favorites.add(id);
          showToast(`"${title}" aggiunto al tuo programma ★`);
        }
        writeStorage(STORAGE_KEYS.favorites, Array.from(favorites));
        syncFavBtn();
        updateFavCount();
        applyFilters();
      });

      favTd.appendChild(favBtn);
      tr.appendChild(favTd);

      return { id, tr, time, title, room };
    });

    // Build toolbar with room filter pills + search
    const toolbar = document.createElement('div');
    toolbar.className = 'df-toolbar';

    const pills = document.createElement('div');
    pills.className = 'df-pills';

    let activeRoom = 'ALL';
    let onlyFavorites = false;

    const allPill = document.createElement('button');
    allPill.type = 'button';
    allPill.className = 'df-pill is-active';
    allPill.textContent = 'Tutte le sale';
    allPill.dataset.room = 'ALL';
    pills.appendChild(allPill);

    rooms.forEach((room) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'df-pill';
      btn.textContent = room;
      btn.dataset.room = room;
      pills.appendChild(btn);
    });

    const favFilterPill = document.createElement('button');
    favFilterPill.type = 'button';
    favFilterPill.className = 'df-pill';
    favFilterPill.dataset.favToggle = 'true';
    pills.appendChild(favFilterPill);

    function updateFavCount() {
      favFilterPill.textContent = `★ Preferiti (${favorites.size})`;
    }
    updateFavCount();

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'df-search-input';
    searchInput.placeholder = 'Cerca talk, orario o sala...';
    searchInput.setAttribute('aria-label', 'Cerca nel programma');

    toolbar.appendChild(pills);
    toolbar.appendChild(searchInput);
    tableWrap.parentNode.insertBefore(toolbar, tableWrap);

    // Empty state row
    const tbody = table.querySelector('tbody');
    const emptyRow = document.createElement('tr');
    emptyRow.className = 'df-empty-row';
    emptyRow.innerHTML = '<td colspan="4">Nessuna attività trovata con i filtri selezionati.</td>';
    emptyRow.hidden = true;
    tbody.appendChild(emptyRow);

    function applyFilters() {
      const query = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;

      rowData.forEach((item) => {
        const matchesRoom = activeRoom === 'ALL' || item.room === activeRoom;
        const matchesFav = !onlyFavorites || favorites.has(item.id);
        const matchesQuery =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.room.toLowerCase().includes(query) ||
          item.time.toLowerCase().includes(query);

        const show = matchesRoom && matchesFav && matchesQuery;
        item.tr.hidden = !show;
        if (show) visibleCount++;
      });

      emptyRow.hidden = visibleCount > 0;
    }

    pills.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;

      if (btn.dataset.favToggle) {
        onlyFavorites = !onlyFavorites;
        btn.classList.toggle('is-active', onlyFavorites);
      } else if (btn.dataset.room) {
        activeRoom = btn.dataset.room;
        pills.querySelectorAll('[data-room]').forEach((el) => {
          el.classList.toggle('is-active', el === btn);
        });
      }
      applyFilters();
    });

    searchInput.addEventListener('input', applyFilters);

    return {
      filterByKeyword(keyword) {
        activeRoom = 'ALL';
        onlyFavorites = false;
        pills.querySelectorAll('[data-room]').forEach((el) => {
          el.classList.toggle('is-active', el.dataset.room === 'ALL');
        });
        favFilterPill.classList.remove('is-active');
        searchInput.value = keyword;
        applyFilters();
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(`Programma filtrato per "${keyword}"`);
      },
    };
  }

  function enhanceChecklist(section) {
    if (!section) return;
    section.id = 'checklist';
    section.classList.add('df-reveal');

    const ul = section.querySelector('ul');
    const heading = section.querySelector('h2');
    if (!ul) return;

    // Parse default items from raw HTML
    const defaultItems = Array.from(ul.querySelectorAll('li')).map((li, idx) => {
      const raw = li.textContent.trim();
      const match = raw.match(/^(.*?)\s*--\s*([VXvx])$/);
      return {
        id: `chk-${idx}`,
        text: match ? match[1].trim() : raw,
        done: match ? match[2].toUpperCase() === 'V' : false,
      };
    });

    let items = readStorage(STORAGE_KEYS.checklist, null);
    if (!Array.isArray(items) || items.length === 0) {
      items = defaultItems.map((i) => ({ ...i }));
    }

    // Header reset button
    if (heading) {
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'df-btn-ghost';
      resetBtn.textContent = 'Ripristina';
      resetBtn.addEventListener('click', () => {
        items = defaultItems.map((i) => ({ ...i }));
        writeStorage(STORAGE_KEYS.checklist, items);
        render();
        showToast('Checklist ripristinata');
      });
      heading.appendChild(resetBtn);
    }

    // Progress bar
    const progressBox = document.createElement('div');
    progressBox.className = 'df-progress-box';
    progressBox.innerHTML = `
      <div class="df-progress-meta">
        <span id="df-chk-summary">0 di 0 completati</span>
        <span id="df-chk-percent">0%</span>
      </div>
      <div class="df-progress-track">
        <div class="df-progress-fill" id="df-chk-fill"></div>
      </div>
    `;
    ul.parentNode.insertBefore(progressBox, ul);
    ul.className = 'df-checklist-list';

    // Add item form
    const form = document.createElement('form');
    form.className = 'df-inline-form';
    form.innerHTML = `
      <input type="text" class="df-input" placeholder="Aggiungi un'attività alla checklist..." aria-label="Nuova attività" required>
      <button type="submit" class="df-btn">+ Aggiungi</button>
    `;
    ul.insertAdjacentElement('afterend', form);

    const summaryEl = progressBox.querySelector('#df-chk-summary');
    const percentEl = progressBox.querySelector('#df-chk-percent');
    const fillEl = progressBox.querySelector('#df-chk-fill');

    function render() {
      ul.innerHTML = '';
      let doneCount = 0;

      items.forEach((item) => {
        if (item.done) doneCount++;
        const li = document.createElement('li');
        li.className = `df-checklist-item${item.done ? ' is-done' : ''}`;

        const label = document.createElement('label');
        label.className = 'df-checklist-label';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'df-checkbox';
        checkbox.checked = item.done;
        checkbox.addEventListener('change', () => {
          item.done = checkbox.checked;
          writeStorage(STORAGE_KEYS.checklist, items);
          render();
          if (items.every((it) => it.done) && items.length > 0) {
            showToast('🎉 Tutto pronto per il DevFest 2026!');
          }
        });

        const textSpan = document.createElement('span');
        textSpan.className = 'df-checklist-text';
        textSpan.textContent = item.text;

        label.appendChild(checkbox);
        label.appendChild(textSpan);

        const badge = document.createElement('span');
        badge.className = `df-status-pill ${item.done ? 'df-status-done' : 'df-status-todo'}`;
        badge.textContent = item.done ? 'Fatto' : 'Da fare';

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'df-remove-btn';
        delBtn.title = 'Rimuovi attività';
        delBtn.setAttribute('aria-label', `Rimuovi ${item.text}`);
        delBtn.textContent = '✕';
        delBtn.addEventListener('click', () => {
          items = items.filter((it) => it.id !== item.id);
          writeStorage(STORAGE_KEYS.checklist, items);
          render();
        });

        li.appendChild(label);
        li.appendChild(badge);
        li.appendChild(delBtn);
        ul.appendChild(li);
      });

      const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
      summaryEl.textContent = `${doneCount} di ${items.length} completati`;
      percentEl.textContent = `${pct}%`;
      fillEl.style.width = `${pct}%`;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const value = input.value.trim();
      if (!value) return;
      items.push({ id: `chk-${Date.now()}`, text: value, done: false });
      writeStorage(STORAGE_KEYS.checklist, items);
      input.value = '';
      render();
      showToast('Attività aggiunta alla checklist');
    });

    render();
  }

  function enhanceBudget(section) {
    if (!section) return;
    section.id = 'budget';
    section.classList.add('df-reveal');

    const table = section.querySelector('table');
    const heading = section.querySelector('h2');
    if (!table) return;

    const defaultRows = Array.from(table.querySelectorAll('tbody tr')).map((tr, idx) => {
      const tds = tr.querySelectorAll('td');
      const label = (tds[0]?.textContent || '').trim();
      const rawCost = (tds[1]?.textContent || '0').trim();
      const num = parseFloat(rawCost.replace(',', '.').replace(/[^\d.]/g, '')) || 0;
      return { id: `bud-${idx}`, label, cost: num, enabled: true };
    });

    let rows = readStorage(STORAGE_KEYS.budget, null);
    if (!Array.isArray(rows) || rows.length === 0) {
      rows = defaultRows.map((r) => ({ ...r }));
    }

    let detectedCurrency = '€';
    const firstCostCell = table.querySelector('tbody tr td:nth-child(2)');
    if (firstCostCell && /£/.test(firstCostCell.textContent)) {
      detectedCurrency = '£';
    }

    let currency = readStorage(STORAGE_KEYS.currency, detectedCurrency);

    // Wrap table
    const tableWrap = document.createElement('div');
    tableWrap.className = 'df-table-wrap';
    table.parentNode.insertBefore(tableWrap, table);
    tableWrap.appendChild(table);

    // Header actions: currency switch & reset
    if (heading) {
      const actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = '0.5rem';

      const currencyBtn = document.createElement('button');
      currencyBtn.type = 'button';
      currencyBtn.className = 'df-btn-ghost';
      currencyBtn.textContent = `Valuta: ${currency}`;
      currencyBtn.addEventListener('click', () => {
        currency = currency === '€' ? '£' : '€';
        writeStorage(STORAGE_KEYS.currency, currency);
        currencyBtn.textContent = `Valuta: ${currency}`;
        render();
        showToast(`Valuta cambiata in ${currency}`);
      });

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'df-btn-ghost';
      resetBtn.textContent = 'Ripristina';
      resetBtn.addEventListener('click', () => {
        rows = defaultRows.map((r) => ({ ...r }));
        writeStorage(STORAGE_KEYS.budget, rows);
        render();
        showToast('Budget ripristinato');
      });

      actions.appendChild(currencyBtn);
      actions.appendChild(resetBtn);
      heading.appendChild(actions);
    }

    // Update thead & tfoot structure
    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');
    const tfoot = table.querySelector('tfoot');

    if (thead) {
      thead.innerHTML = `
        <tr>
          <th style="width:44px;">Attiva</th>
          <th>Descrizione</th>
          <th style="width:150px;">Costo</th>
          <th style="width:48px;"></th>
        </tr>
      `;
    }

    const barsContainer = document.createElement('div');
    barsContainer.className = 'df-budget-bars';
    tableWrap.insertAdjacentElement('afterend', barsContainer);

    const form = document.createElement('form');
    form.className = 'df-inline-form';
    form.style.marginTop = '1.25rem';
    form.innerHTML = `
      <input type="text" class="df-input" name="desc" placeholder="Aggiungi una voce di spesa (es. Hotel, Gadget...)" required>
      <input type="number" class="df-input df-input-number" name="cost" placeholder="Costo" min="0" step="0.5" required>
      <button type="submit" class="df-btn">+ Aggiungi voce</button>
    `;
    barsContainer.insertAdjacentElement('afterend', form);

    function formatMoney(val) {
      const formatted = Number.isInteger(val) ? String(val) : val.toFixed(2);
      return `${formatted}${currency}`;
    }

    function updateTotalsAndBars() {
      const total = rows.reduce((sum, r) => sum + (r.enabled ? Number(r.cost) || 0 : 0), 0);

      if (tfoot) {
        tfoot.innerHTML = `
          <tr>
            <th colspan="2">Totale previsto</th>
            <th colspan="2" style="font-family:'JetBrains Mono',monospace;color:var(--brand-blue);">${formatMoney(total)}</th>
          </tr>
        `;
      }

      barsContainer.innerHTML = '';
      rows
        .filter((r) => r.enabled && r.cost > 0)
        .forEach((r) => {
          const pct = total > 0 ? Math.round((r.cost / total) * 100) : 0;
          const barRow = document.createElement('div');
          barRow.className = 'df-budget-bar-row';
          barRow.innerHTML = `
            <span class="df-budget-bar-label" title="${r.label}">${r.label}</span>
            <div class="df-budget-bar-track"><div class="df-budget-bar-fill" style="width:${pct}%"></div></div>
            <span class="df-budget-bar-pct">${pct}%</span>
          `;
          barsContainer.appendChild(barRow);
        });
    }

    function render() {
      tbody.innerHTML = '';

      rows.forEach((row) => {
        const tr = document.createElement('tr');
        if (!row.enabled) tr.className = 'df-budget-row-disabled';

        const toggleTd = document.createElement('td');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'df-checkbox';
        cb.checked = row.enabled;
        cb.setAttribute('aria-label', `Includi ${row.label}`);
        cb.addEventListener('change', () => {
          row.enabled = cb.checked;
          tr.classList.toggle('df-budget-row-disabled', !row.enabled);
          writeStorage(STORAGE_KEYS.budget, rows);
          updateTotalsAndBars();
        });
        toggleTd.appendChild(cb);

        const labelTd = document.createElement('td');
        labelTd.textContent = row.label;
        labelTd.style.fontWeight = '600';

        const costTd = document.createElement('td');
        const costWrap = document.createElement('div');
        costWrap.style.display = 'inline-flex';
        costWrap.style.alignItems = 'center';
        costWrap.style.gap = '0.35rem';

        const numInput = document.createElement('input');
        numInput.type = 'number';
        numInput.min = '0';
        numInput.step = '0.5';
        numInput.className = 'df-budget-input';
        numInput.value = row.cost;
        numInput.setAttribute('aria-label', `Costo per ${row.label}`);
        numInput.addEventListener('input', () => {
          row.cost = Math.max(0, parseFloat(numInput.value) || 0);
          writeStorage(STORAGE_KEYS.budget, rows);
          updateTotalsAndBars();
        });

        const curSpan = document.createElement('span');
        curSpan.textContent = currency;
        curSpan.style.fontWeight = '700';
        curSpan.style.color = 'var(--text-muted)';

        costWrap.appendChild(numInput);
        costWrap.appendChild(curSpan);
        costTd.appendChild(costWrap);

        const delTd = document.createElement('td');
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'df-remove-btn';
        delBtn.textContent = '✕';
        delBtn.title = 'Rimuovi voce';
        delBtn.addEventListener('click', () => {
          rows = rows.filter((r) => r.id !== row.id);
          writeStorage(STORAGE_KEYS.budget, rows);
          render();
        });
        delTd.appendChild(delBtn);

        tr.appendChild(toggleTd);
        tr.appendChild(labelTd);
        tr.appendChild(costTd);
        tr.appendChild(delTd);
        tbody.appendChild(tr);
      });

      updateTotalsAndBars();
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const descInput = form.elements.desc;
      const costInput = form.elements.cost;
      const label = descInput.value.trim();
      const cost = Math.max(0, parseFloat(costInput.value) || 0);
      if (!label) return;
      rows.push({ id: `bud-${Date.now()}`, label, cost, enabled: true });
      writeStorage(STORAGE_KEYS.budget, rows);
      descInput.value = '';
      costInput.value = '';
      render();
      showToast(`"${label}" aggiunto al budget`);
    });

    render();
  }

  function enhanceInfoSection(heading, infoDivs, scheduleApi) {
    if (!heading || infoDivs.length === 0) return;
    heading.id = 'info-utili';
    heading.classList.add('df-reveal');

    const grid = document.createElement('div');
    grid.className = 'df-info-grid df-reveal';
    heading.insertAdjacentElement('afterend', grid);

    const packedSet = new Set(readStorage(STORAGE_KEYS.packing, []));

    const cardMeta = [
      { icon: '🎒', type: 'packing' },
      { icon: '💡', type: 'topics' },
      { icon: '📚', type: 'resources' },
    ];

    infoDivs.forEach((div, index) => {
      grid.appendChild(div);
      const meta = cardMeta[index] || { icon: '✨', type: 'generic' };
      const h3 = div.querySelector('h3');
      if (h3) {
        h3.textContent = `${meta.icon} ${h3.textContent.trim()}`;
      }

      if (meta.type === 'packing') {
        div.querySelectorAll('li').forEach((li, i) => {
          const text = li.textContent.trim();
          const key = `pack-${i}`;
          li.className = 'df-pack-item';
          const renderPack = () => {
            const packed = packedSet.has(key);
            li.classList.toggle('is-packed', packed);
            li.innerHTML = `<span>${packed ? '✅' : '⬜'}</span><span>${text}</span>`;
          };
          renderPack();
          li.addEventListener('click', () => {
            if (packedSet.has(key)) packedSet.delete(key);
            else packedSet.add(key);
            writeStorage(STORAGE_KEYS.packing, Array.from(packedSet));
            renderPack();
          });
        });
      } else if (meta.type === 'topics') {
        const topicKeywords = {
          'web developement': 'Web',
          'intelligenza artificiale': 'Intelligenza',
          cybersecurity: 'Keynote',
        };
        div.querySelectorAll('li').forEach((li) => {
          const text = li.textContent.trim();
          li.style.padding = '0';
          li.style.background = 'transparent';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'df-pill df-topic-chip';
          btn.innerHTML = `<span>#${text}</span><span>→</span>`;
          btn.addEventListener('click', () => {
            const kw = topicKeywords[text.toLowerCase()] || text.split(' ')[0];
            if (scheduleApi) scheduleApi.filterByKeyword(kw);
          });
          li.textContent = '';
          li.appendChild(btn);
        });
      } else if (meta.type === 'resources') {
        div.querySelectorAll('a').forEach((a) => {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          const text = a.textContent.trim();
          a.innerHTML = `<span>${text}</span><span aria-hidden="true">↗</span>`;
        });
      }
    });
  }

  function enhanceGalleryAndLightbox(galleryHeading, galleryDiv) {
    const captionMap = {
      'keynote.jpg': 'Keynote di apertura sul Main Stage',
      'laboratorio.jpg': 'Laboratorio pratico di sviluppo',
      'networking.jpg': 'Pausa caffè e networking tra sviluppatori',
      'sala-conferenze.jpg': 'Sala conferenze principale DevFest 2026',
      'workshop.jpg': 'Hands-On Workshop: Building with HTML',
    };

    function getCaption(img) {
      const file = (img.getAttribute('src') || '').split('/').pop();
      return captionMap[file] || img.alt || 'DevFest 2026';
    }

    if (galleryHeading) {
      galleryHeading.id = 'galleria';
      galleryHeading.classList.add('df-reveal');
    }

    if (galleryDiv) {
      galleryDiv.classList.add('df-gallery-card', 'df-reveal');
      const imgs = Array.from(galleryDiv.querySelectorAll('img'));
      imgs.forEach((img) => {
        const caption = getCaption(img);
        if (!img.alt) img.alt = caption;
        const fig = document.createElement('figure');
        fig.className = 'df-gallery-figure';
        const cap = document.createElement('figcaption');
        cap.className = 'df-gallery-caption';
        cap.innerHTML = `<span>${caption}</span><span>🔍</span>`;
        img.parentNode.insertBefore(fig, img);
        fig.appendChild(img);
        fig.appendChild(cap);
      });
    }

    // Collect all event images on the page for unified lightbox
    const allImages = Array.from(document.querySelectorAll('header img, .df-gallery-figure img'));
    if (allImages.length === 0) return;

    const lightbox = document.createElement('div');
    lightbox.className = 'df-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Anteprima immagine');
    lightbox.innerHTML = `
      <div class="df-lightbox-inner">
        <img class="df-lightbox-img" src="" alt="">
        <div class="df-lightbox-bar">
          <span class="df-lightbox-caption"></span>
          <div class="df-lightbox-controls">
            <span class="df-lightbox-counter"></span>
            <button type="button" class="df-lightbox-btn" data-action="prev" aria-label="Immagine precedente">←</button>
            <button type="button" class="df-lightbox-btn" data-action="next" aria-label="Immagine successiva">→</button>
            <button type="button" class="df-lightbox-btn" data-action="close" aria-label="Chiudi">Chiudi ✕</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(lightbox);

    const lbImg = lightbox.querySelector('.df-lightbox-img');
    const lbCaption = lightbox.querySelector('.df-lightbox-caption');
    const lbCounter = lightbox.querySelector('.df-lightbox-counter');
    let currentIndex = 0;

    function openAt(idx) {
      currentIndex = (idx + allImages.length) % allImages.length;
      const target = allImages[currentIndex];
      lbImg.src = target.src;
      lbImg.alt = getCaption(target);
      lbCaption.textContent = getCaption(target);
      lbCounter.textContent = `${currentIndex + 1} / ${allImages.length}`;
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    allImages.forEach((img, idx) => {
      img.setAttribute('tabindex', '0');
      img.addEventListener('click', () => openAt(idx));
      img.addEventListener('keydown', (e) => {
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
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.action === 'close') close();
      if (btn.dataset.action === 'prev') openAt(currentIndex - 1);
      if (btn.dataset.action === 'next') openAt(currentIndex + 1);
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') openAt(currentIndex - 1);
      if (e.key === 'ArrowRight') openAt(currentIndex + 1);
    });
  }

  function initScrollFeatures(nav) {
    // Scroll-to-top button
    const topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'df-top-btn';
    topBtn.setAttribute('aria-label', 'Torna in cima');
    topBtn.textContent = '↑';
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(topBtn);

    window.addEventListener(
      'scroll',
      () => {
        topBtn.classList.toggle('is-visible', window.scrollY > 360);
      },
      { passive: true }
    );

    // Reveal on scroll
    const reveals = document.querySelectorAll('.df-reveal');
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      reveals.forEach((el) => revealObserver.observe(el));

      // Active navbar link highlight
      const navLinks = Array.from(nav.querySelectorAll('.df-nav-links a'));
      const sections = navLinks
        .map((a) => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

      const spyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
            }
          });
        },
        { rootMargin: '-30% 0px -60% 0px' }
      );
      sections.forEach((sec) => spyObserver.observe(sec));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }
  }

  function init() {
    document.body.appendChild(toastEl);
    const initialTheme = initTheme();

    // Capture original direct children BEFORE inserting navbar
    const header = document.querySelector('body > header');
    const directDivs = Array.from(document.querySelectorAll('body > div'));
    const directH2s = Array.from(document.querySelectorAll('body > h2'));

    const nav = buildNavbar(initialTheme);
    enhanceHero(header);

    // Sections in exact source order of index.html:
    // directDivs[0] = Programma
    // directDivs[1] = Checklist
    // directDivs[2] = Budget
    // directDivs[3..5] = Cosa portare, Argomenti, Risorse
    // directDivs[6] = Galleria immagini
    const scheduleApi = enhanceSchedule(directDivs[0]);
    enhanceChecklist(directDivs[1]);
    enhanceBudget(directDivs[2]);
    enhanceInfoSection(directH2s[0], directDivs.slice(3, 6), scheduleApi);
    enhanceGalleryAndLightbox(directH2s[1], directDivs[6]);
    initScrollFeatures(nav);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
