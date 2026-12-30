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
  const STALE_AFTER_MS = 180000, FUTURE_TOLERANCE_MS = 30000, REFRESH_MS = 60000;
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
    return { players: new Map(raw.maps.map((row) => [row?.key, isCount(row?.players) ? row.players : null])),
      responding: new Map(raw.maps.map((row) => [row?.key, typeof row?.responding === 'boolean' ? row.responding : null])),
      names: new Map(raw.maps.map((row) => [row?.key, Array.isArray(row?.names) ? row.names : []])), updated, ageAtReceipt: fetched - updated, receivedAt: Date.now() };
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

  // A server can be up while its player list can't be read. Say which one it is, so it never looks like a missing server.
  function describeGaps(maps) {
    const list = (rows) => (rows.length > 3 ? `${rows.length} maps` : rows.map((map) => map.name).join(', ').replace(/, ([^,]*)$/, ' and $1'));
    const unread = maps.filter((map) => map.players === null);
    const catching = unread.filter((map) => map.responding === true), offline = unread.filter((map) => map.responding === false);
    const unreachable = unread.filter((map) => map.responding === null), parts = [];
    if (!unread.length) return '';
    if (catching.length === unread.length) parts.push(`All ${maps.length} servers are online.`);
    if (offline.length) parts.push(`${list(offline)} ${offline.length === 1 ? 'is' : 'are'} offline.`);
    if (unreachable.length) parts.push(`We can’t reach ${list(unreachable)} right now.`);
    if (catching.length) parts.push(`Still waiting on the player count for ${list(catching)}.`);
    return parts.join(' ');
  }
  const mapName = (key) => $$('[data-map]').find((node) => node.dataset.map === key)?.dataset.name
    || $$('[data-bar]').find((node) => node.dataset.bar === key)?.querySelector('a')?.textContent || 'one map';

  function showLive() {
    const state = freshness(latest);
    const known = state === 'unavailable' ? [] : [...latest.players.values()].filter((value) => value !== null);
    const total = known.reduce((sum, value) => sum + value, 0);
    let title = 'Live count unavailable right now', note = 'You can still pick a map and join.';
    if (known.length && state === 'fresh') {
      const gaps = describeGaps([...latest.players].map(([key, players]) => ({ name: mapName(key), players, responding: latest.responding.get(key) })));
      title = `${total} playing now`;
      note = `${gaps ? `${gaps} ` : ''}Counts read at ${clock(latest.updated)}.`;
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
      node.textContent = value !== null ? `${value} playing now`
        : freshness(latest) === 'fresh' && latest.responding.get(node.dataset.mapLine) === true ? 'Online. Still waiting on the player count.' : 'No current player count for this map.';
    });
    const most = Math.max(1, ...$$('[data-bar]').map((node) => playing(node.dataset.bar) || 0));
    $$('[data-bar]').forEach((node) => {
      const value = playing(node.dataset.bar);
      $('[data-bar-count]', node).textContent = value === null ? 'Unknown' : value;
      $('.tr i', node).style.width = `${Math.round((value || 0) / most * 100)}%`;
    });
    showPick();
    applyMapTools();
    showOnline();
  }

  // ---------- everyone who is on, map by map
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  function showOnline() {
    const list = $('[data-online]');
    if (!list) return;
    const maps = $$('.tile[data-map]').map((tile) => ({ key: tile.dataset.map, name: tile.dataset.name, href: tile.getAttribute('href'), count: playing(tile.dataset.map) }));
    const busy = maps.filter((map) => map.count > 0).sort((a, b) => b.count - a.count);
    list.replaceChildren(...busy.map((map) => {
      const names = latest.names.get(map.key), item = make('li'), top = make('p', '', 'by'), link = make('a', map.name);
      link.href = map.href;
      top.append(link, make('span', `${map.count} playing`));
      const people = make('ul', '', 'people');
      people.append(...names.map((name) => make('li', name)));
      if (map.count > names.length) people.append(make('li', names.length ? `and ${map.count - names.length} more` : `${map.count} without a readable name`, 'rest'));
      item.append(top, people);
      return item;
    }));
    list.hidden = !busy.length;
    const empty = maps.filter((map) => map.count === 0).length, unknown = maps.length - busy.length - empty;
    const parts = [];
    if (unknown === maps.length) parts.push('We can’t see who’s on right now.');
    else {
      if (!busy.length) parts.push(unknown ? 'Nobody on the maps we could read.' : 'All quiet. Every map is yours.');
      else if (empty) parts.push(`${empty === 1 ? 'One other map is' : `${empty} other maps are`} empty right now.`);
    }
    put('[data-online-note]', parts.join(' '));
    $('[data-online-note]').hidden = !parts.length;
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

  // ---------- in-game chat and #general on the home page
  const CHAT_REFRESH_MS = 15000, panels = $$('[data-chat]');
  function saidAt(iso) {
    const date = new Date(iso), today = new Date().toDateString() === date.toDateString();
    return date.toLocaleString([], { ...(today ? {} : { weekday: 'short' }), hour: 'numeric', minute: '2-digit' });
  }
  function chatLine(row) {
    const line = make('li', '', row.kind === 'chat' ? '' : `event ${row.kind}`), time = make('time', saidAt(row.at));
    time.dateTime = row.at;
    if (row.kind !== 'chat') {
      const words = { joined: [row.name, ` joined ${row.place}`], left: [row.name, ` left ${row.place}`], shiny: [`Shiny ${row.name}`, ` spotted on ${row.place}`] }[row.kind];
      const text = make('p');
      text.append(make('b', words[0]), words[1]);
      line.append(text, time);
      return line;
    }
    const top = make('p', '', 'by');
    top.append(make('b', row.name));
    if (row.place) top.append(make('span', row.place, 'from'));
    top.append(time);
    line.append(top);
    if (row.text) line.append(make('p', row.text, 'said'));
    if (row.pictures) line.append(make('p', row.pictures === 1 ? 'Shared a picture or file' : `Shared ${row.pictures} pictures or files`, 'note'));
    return line;
  }
  function showChat(panel, channel) {
    const lines = $('[data-chat-lines]', panel), note = $('[data-chat-note]', panel), rows = channel?.messages || [];
    const shown = rows.map((row) => row.id + row.text).join();
    note.textContent = !channel || channel.state === 'unavailable' ? 'The chat isn’t loading right now.' : channel.state === 'starting' ? 'Loading the chat…' : 'Quiet for now. Come say hi.';
    note.hidden = rows.length > 0;
    lines.hidden = !rows.length;
    if (panel.dataset.shown === shown) return;
    // Follow the newest message, unless someone scrolled up to read.
    const following = !panel.dataset.shown || lines.scrollHeight - lines.scrollTop - lines.clientHeight < 60;
    panel.dataset.shown = shown;
    lines.replaceChildren(...rows.map(chatLine));
    if (following) lines.scrollTop = lines.scrollHeight;
  }
  if (panels.length) {
    let chatAt = 0, lastGood = 0;
    const refreshChat = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - chatAt < CHAT_REFRESH_MS) return;
      chatAt = Date.now();
      try {
        const chat = await getJson('/api/community/chat');
        lastGood = Date.now();
        panels.forEach((panel) => showChat(panel, chat[panel.dataset.chat]));
      } catch {
        // One missed check changes nothing. After two minutes, old messages would no longer be "live".
        if (Date.now() - lastGood > 120000) panels.forEach((panel) => showChat(panel, null));
      }
    };
    refreshChat();
    setInterval(refreshChat, 3000);
    document.addEventListener('visibilitychange', refreshChat);
  }

  // The average stays hidden until the bot service has six days of readings.
  // The three maps with the most players over the last 24 hours, at the top of the Servers page.
  function showBusiest(maps) {
    const section = $('[data-busiest]');
    if (!section) return;
    section.hidden = !maps?.length;
    if (section.hidden) return;
    $('[data-busiest-list]').replaceChildren(...maps.map(({ key, hours }, i) => {
      const item = make('li'), link = make('a'), art = make('img', '', 'art'), text = make('span', '', 'what');
      link.href = `/servers/${key}`;
      Object.assign(art, { alt: '', width: 432, height: 220, src: `/assets/maps/${key}-card.webp` });
      text.append(make('b', `${i + 1}. ${mapName(key)}`), make('span', `About ${hours.toLocaleString('en-US')} ${hours === 1 ? 'hour' : 'hours'} played`, 'note'));
      link.append(art, text);
      item.append(link);
      return item;
    }));
  }
  if ($('[data-average]')) {
    let activityAt = 0;
    const refreshActivity = () => {
      // The bot moves both on once an hour, so a page left open checks every ten minutes.
      if (document.visibilityState !== 'visible' || Date.now() - activityAt < 600000) return;
      activityAt = Date.now();
      getJson('/api/community/activity').then((data) => {
        showBusiest(data.busiest);
        if (data.status !== 'ready' || !(data.averageOnline >= 0)) return;
        $$('[data-average]').forEach((node) => { node.textContent = `7-day average: ${Math.round(data.averageOnline)} online`; node.hidden = false; });
      }).catch(() => {});
    };
    refreshActivity();
    setInterval(refreshActivity, 60000);
    document.addEventListener('visibilitychange', refreshActivity);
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

  // ---------- casino preview: shown only when the video really loads
  const casino = $('[data-casino]');
  if (casino) {
    const reveal = () => { casino.hidden = false; };
    if (casino.readyState > 0) reveal(); else casino.addEventListener('loadedmetadata', reveal, { once: true });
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
