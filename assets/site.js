/* Adult ASA public pages. Everything here adds to pages that already read properly
   without it: live counts, copy buttons, search and filters. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const put = (selector, text) => $$(selector).forEach((node) => { if (node.textContent !== text) node.textContent = text; });
  const tidy = (text) => String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  // ---------- copy buttons
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
  }
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const label = $('[data-copy-label]', button), before = button.dataset.label || label.textContent;
    button.dataset.label = before;
    label.textContent = await copyText(button.dataset.copy) ? 'Copied' : 'Select and copy';
    clearTimeout(button.copyTimer);
    button.copyTimer = setTimeout(() => { label.textContent = before; }, 1800);
  });

  // ---------- phone menu
  const menu = $('.more');
  if (menu) {
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
    document.addEventListener('click', (event) => { if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) menu.open = false; });
  }

  // ---------- time until the 6 AM Central restart
  function untilRestart() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (type) => Number(parts.find((part) => part.type === type).value);
    const minutes = (30 * 60 - get('hour') * 60 - get('minute')) % (24 * 60);
    return minutes ? `In ${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m` : 'Restarting now';
  }
  if ($('[data-restart]')) {
    const tick = () => put('[data-restart]', untilRestart());
    tick();
    setInterval(tick, 30000);
  }

  // ---------- live player count
  const STALE_AFTER_MS = 180000, FUTURE_TOLERANCE_MS = 30000, REFRESH_MS = 60000, MAP_COUNT = 12;
  const isCount = (value) => Number.isInteger(value) && value >= 0;
  let latest = null;

  async function getJson(url) {
    const control = new AbortController(), timer = setTimeout(() => control.abort(), 10000);
    try {
      const response = await fetch(url, { credentials: 'omit', cache: 'no-store', signal: control.signal, headers: { Accept: 'application/json' } });
      if (!response.ok || !(response.headers.get('Content-Type') || '').includes('application/json')) throw Error('Unavailable');
      return await response.json();
    } finally { clearTimeout(timer); }
  }
  function readSnapshot(raw) {
    if (raw?.cluster !== 'adultasa' || !Array.isArray(raw.maps) || raw.maps.length > 25) throw Error('Invalid response');
    const updated = Date.parse(raw.updatedAt || ''), fetched = Date.parse(raw.fetchedAt || '');
    // Both times come from the server, so a wrong clock on the visitor's device cannot change the age.
    return { players: new Map(raw.maps.map((row) => [row?.key, isCount(row?.players) ? row.players : null])), updated, ageAtReceipt: fetched - updated, receivedAt: Date.now() };
  }
  function freshness(snapshot) {
    if (!snapshot) return 'unavailable';
    const age = snapshot.ageAtReceipt + Date.now() - snapshot.receivedAt;
    if (!Number.isFinite(age) || age < -FUTURE_TOLERANCE_MS) return 'unavailable';
    return age < STALE_AFTER_MS ? 'fresh' : 'stale';
  }
  const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  // Only a map read in the last few minutes has a current count. Anything else is unknown, never zero.
  const playing = (key) => (freshness(latest) === 'fresh' ? latest.players.get(key) ?? null : null);

  function showLive() {
    const state = freshness(latest);
    const known = state === 'unavailable' ? [] : [...latest.players.values()].filter((value) => value !== null);
    const total = known.reduce((sum, value) => sum + value, 0), partial = known.length < MAP_COUNT;
    let title = 'Live count unavailable right now', note = 'You can still pick a map and join.';
    if (known.length && state === 'fresh') {
      const where = known.length === 1 ? 'one map reporting' : `${known.length} maps reporting`;
      title = partial ? `${total} playing on the ${where}` : `${total} playing now`;
      note = `Counts read at ${clock(latest.updated)}.`;
    } else if (known.length && state === 'stale') {
      title = `Last reported ${total} at ${clock(latest.updated)}`;
      note = 'We haven’t had a newer reading.';
    }
    const live = known.length > 0 && state === 'fresh';
    put('[data-live="total"]', title);
    put('[data-live="note"]', note);
    $$('[data-live="dot"]').forEach((node) => node.classList.toggle('on', live));
    $$('[data-live-retry]').forEach((node) => { node.hidden = live; });

    $$('[data-map]').forEach((node) => {
      const value = playing(node.dataset.map), label = $('[data-map-count]', node);
      if (label) label.textContent = value === null || (value === 0 && node.matches('.tile')) ? `${node.dataset.slots} slots` : `${value} playing`;
      node.classList.toggle('busy', value > 0);
    });
    $$('[data-map-line]').forEach((node) => {
      const value = playing(node.dataset.mapLine);
      node.textContent = value === null ? 'No current player count for this map.' : `${value} playing now`;
    });
    const most = Math.max(1, ...$$('[data-bar]').map((node) => playing(node.dataset.bar) || 0));
    $$('[data-bar]').forEach((node) => {
      const value = playing(node.dataset.bar);
      $('[data-bar-count]', node).textContent = value === null ? 'Unknown' : value;
      $('.tr i', node).style.width = `${Math.round((value || 0) / most * 100)}%`;
    });
    showPick();
    applyMapTools();
  }

  if ($('[data-live],[data-map-line]')) {
    let loading = false, lastAttempt = 0;
    const refresh = async () => {
      if (loading) return;
      loading = true;
      lastAttempt = Date.now();
      $$('[data-live-retry]').forEach((node) => { node.disabled = true; });
      try { latest = readSnapshot(await getJson('/api/status')); } catch { /* Keep the last good reading. It ages into "Last reported". */ }
      finally {
        loading = false;
        $$('[data-live-retry]').forEach((node) => { node.disabled = false; });
        showLive();
      }
    };
    const refreshIfDue = () => { if (document.visibilityState === 'visible' && Date.now() - lastAttempt >= REFRESH_MS) refresh(); };
    put('[data-live="total"]', 'Checking who’s on…');
    refresh();
    $$('[data-live-retry]').forEach((node) => node.addEventListener('click', refresh));
    setInterval(refreshIfDue, 5000);
    document.addEventListener('visibilitychange', refreshIfDue);
  }

  // The average stays hidden until the bot service has six days of readings.
  if ($('[data-average]')) {
    getJson('/api/community/activity').then((data) => {
      if (data.status !== 'ready' || !(data.averageOnline >= 0)) return;
      $$('[data-average]').forEach((node) => { node.textContent = `7-day average: ${Math.round(data.averageOnline)} online`; node.hidden = false; });
    }).catch(() => {});
  }

  // ---------- map search, sorting and the chooser on the home page
  const mapList = $('[data-map-list]'), mapRows = mapList ? $$('[data-map]', mapList) : [];
  const mapSearch = $('[data-map-search]');
  let mapSort = 'order';
  function applyMapTools() {
    if (!mapList) return;
    const words = tidy(mapSearch.value).split(' ').filter(Boolean);
    let shown = 0;
    mapRows.forEach((row) => {
      const names = tidy(row.dataset.find);
      row.hidden = !words.every((word) => names.includes(word));
      if (!row.hidden) shown += 1;
    });
    $('[data-map-empty]').hidden = shown > 0;
    const count = (row) => playing(row.dataset.map) ?? -1;
    const order = mapSort === 'busy' ? mapRows.toSorted((a, b) => count(b) - count(a)) : mapRows;
    if (order.some((row, i) => mapList.children[i] !== row)) mapList.append(...order);
  }
  if (mapList) {
    mapSearch.addEventListener('input', applyMapTools);
    $$('[data-map-sort]').forEach((button) => button.addEventListener('click', () => {
      mapSort = button.dataset.mapSort;
      $$('[data-map-sort]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      applyMapTools();
    }));
  }

  const pick = $('[data-pick]');
  function showPick() {
    if (pick) $('[data-pick-playing]').textContent = playing(pick.dataset.pick) ?? 'Unknown';
  }
  if (pick) {
    mapList.addEventListener('click', (event) => {
      const tile = event.target.closest('.tile');
      // Keep "open in a new tab" working: each tile is a real link to its map page.
      if (!tile || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
      event.preventDefault();
      const { map, name, session, slots, mods } = tile.dataset;
      pick.dataset.pick = map;
      $('img', pick).src = `/assets/maps/${map}.webp`;
      $('[data-pick-name]').textContent = name;
      $('[data-pick-session]').textContent = session;
      $('[data-copy]', pick).dataset.copy = session;
      $('[data-pick-slots]').textContent = slots;
      $('[data-pick-mods]').textContent = mods;
      $('[data-pick-link]').href = tile.href;
      $$('.tile[aria-current]', mapList).forEach((other) => other.removeAttribute('aria-current'));
      tile.setAttribute('aria-current', 'true');
      showPick();
      showIfAway(pick);
    });
  }
  // On a phone the changed panel can be off screen, so bring it into view.
  function showIfAway(node) {
    const box = node.getBoundingClientRect();
    if (box.top >= 60 && box.top < innerHeight * 0.7) return;
    node.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  // ---------- Rexy's saved answers
  $$('input[name="ask"]').forEach((input) => input.addEventListener('change', () => {
    if (matchMedia('(max-width: 860px)').matches) showIfAway($('.answers'));
  }));

  // ---------- top five on the home page
  if ($('[data-top]')) {
    const time = (seconds) => `${Math.floor(seconds / 3600).toLocaleString('en-US')}h ${Math.floor(seconds % 3600 / 60)}m`;
    getJson('/api/community/playtime').then((data) => {
      $('[data-top-title]').textContent = `Season ${data.season.number} leaderboard`;
      if (data.season.startedAt) {
        const day = new Date(data.season.startedAt).toLocaleDateString('en-US', { timeZone: 'America/Chicago', month: 'long', day: 'numeric' });
        $('[data-top-dates]').textContent = `Playtime since ${day}. Search any survivor, or look back at earlier seasons.`;
      }
      const rows = $$('[data-top] tr');
      rows.forEach((row, i) => {
        const player = data.players[i];
        if (!player) { row.remove(); return; }
        row.classList.toggle('lead', player.rank <= 3);
        [player.rank, player.name, time(player.seconds)].forEach((value, cell) => { row.children[cell].textContent = value; });
      });
    }).catch(() => { $('[data-top-note]').hidden = false; });
  }

  // ---------- search and filters on the mods and crafting pages
  const filter = $('[data-filter]');
  if (filter) {
    const rows = $$('[data-filter-row]'), map = $('[data-filter-map]'), category = $('[data-filter-category]');
    const apply = () => {
      const words = tidy(filter.value).split(' ').filter(Boolean);
      let shown = 0;
      rows.forEach((row) => {
        const text = tidy(row.dataset.find);
        const onMap = !map?.value || row.dataset.maps === 'all' || row.dataset.maps.split(' ').includes(map.value);
        row.hidden = !(onMap && (!category?.value || row.dataset.category === category.value) && words.every((word) => text.includes(word)));
        if (!row.hidden) shown += 1;
      });
      $$('[data-filter-group]').forEach((group) => { group.hidden = !$('[data-filter-row]:not([hidden])', group); });
      $('[data-filter-empty]').hidden = shown > 0;
      const status = $('[data-filter-count]');
      if (status) status.textContent = shown === rows.length ? `${rows.length} mods` : `${shown} of ${rows.length} mods`;
      if (map) history.replaceState(null, '', map.value ? `?map=${map.value}` : location.pathname);
    };
    if (map) {
      const wanted = new URLSearchParams(location.search).get('map');
      if ([...map.options].some((option) => option.value === wanted)) map.value = wanted;
      map.addEventListener('change', apply);
      category.addEventListener('change', apply);
    }
    filter.addEventListener('input', apply);
    if (map?.value) apply();
  }

  // ---------- FAQ search, and links that open one answer
  const faqSearch = $('[data-faq-search]');
  faqSearch?.addEventListener('input', () => {
    const words = tidy(faqSearch.value).split(' ').filter(Boolean);
    let shown = 0;
    $$('[data-faq-section]').forEach((section) => {
      $$('.qa', section).forEach((item) => {
        item.hidden = !words.every((word) => tidy(item.textContent).includes(word));
        if (!item.hidden) shown += 1;
      });
      section.hidden = !$('.qa:not([hidden])', section);
    });
    $('[data-faq-empty]').hidden = shown > 0;
  });
  const openLinked = () => {
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target instanceof HTMLDetailsElement) { target.open = true; target.scrollIntoView(); }
  };
  addEventListener('hashchange', openLinked);
  openLinked();
})();
