/* Season playtime list. Reads only the public, projected community endpoint. */
const $ = (id) => document.getElementById(id);

// Same format as the Discord leaderboard card, so the two can be compared.
export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${Math.floor(total / 3600).toLocaleString('en-US')}h ${Math.floor((total % 3600) / 60)}m`;
}

export function filterPlayers(players, query) {
  const needle = String(query || '').trim().toLowerCase();
  return needle ? players.filter((player) => player.name.toLowerCase().includes(needle)) : players;
}

export function seasonFromSearch(search) {
  const season = new URLSearchParams(search).get('season') || '';
  return /^[1-9][0-9]{0,2}$/.test(season) ? season : '';
}

const day = (iso) => new Date(iso).toLocaleDateString('en-US', {
  timeZone: 'America/Chicago', month: 'long', day: 'numeric', year: 'numeric',
});

export function seasonDates(season) {
  if (season.current) return season.startedAt ? `Season ${season.number} started ${day(season.startedAt)}.` : `Season ${season.number} is under way.`;
  if (season.startedAt && season.endedAt) return `Season ${season.number} ran from ${day(season.startedAt)} to ${day(season.endedAt)}.`;
  return `Season ${season.number} has ended.`;
}

function init() {
  const seasons = $('playtime-seasons'), search = $('playtime-search'), status = $('playtime-status');
  const table = $('playtime-table'), body = $('playtime-rows'), retry = $('playtime-retry');
  let data = null, request = 0;

  function render() {
    const shown = filterPlayers(data.players, search.value);
    body.replaceChildren(...shown.map((player) => {
      const row = document.createElement('tr');
      if (player.rank <= 3) row.className = 'lead';
      [player.rank, player.name, formatTime(player.seconds)].forEach((value, i) => {
        const cell = document.createElement(i === 1 ? 'th' : 'td');
        if (i === 1) cell.scope = 'row';
        cell.textContent = String(value);
        row.append(cell);
      });
      return row;
    }));
    table.hidden = !shown.length;
    const updated = new Date(data.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const total = data.totalPlayers.toLocaleString('en-US');
    if (!data.totalPlayers) status.textContent = 'No playtime has been recorded for this season yet.';
    else if (search.value.trim()) status.textContent = shown.length ? `${shown.length.toLocaleString('en-US')} of ${total} survivors match.` : 'No survivor by that name this season.';
    else status.textContent = `${total} survivors${data.season.current ? `. Updated ${updated}.` : '.'}${data.players.length < data.totalPlayers ? ` Showing the top ${data.players.length.toLocaleString('en-US')}.` : ''}`;
  }

  async function load(season) {
    const ticket = ++request;
    retry.hidden = true;
    status.textContent = 'Loading the leaderboard…';
    try {
      const response = await fetch('/api/community/playtime' + (season ? `?season=${season}` : ''), {
        credentials: 'omit', cache: 'no-store', headers: { Accept: 'application/json' },
      });
      if (ticket !== request) return;
      // A link to a season that is not on record opens the current one.
      if (response.status === 404 && season) {
        history.replaceState(null, '', location.pathname);
        return load('');
      }
      if (!response.ok) throw new Error('Playtime unavailable');
      const next = await response.json();
      if (ticket !== request) return;
      data = next;
      seasons.replaceChildren(...data.seasons.map((row) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip';
        chip.textContent = `Season ${row.number}`;
        chip.setAttribute('aria-pressed', String(row.number === data.season.number));
        chip.addEventListener('click', () => {
          history.replaceState(null, '', row.current ? location.pathname : `?season=${row.number}`);
          load(row.current ? '' : String(row.number));
        });
        return chip;
      }));
      $('playtime-title').textContent = `Season ${data.season.number} playtime`;
      $('playtime-season-dates').textContent = seasonDates(data.season);
      render();
    } catch {
      if (ticket !== request) return;
      data = null;
      table.hidden = true;
      status.textContent = 'The leaderboard could not be loaded. Try again in a minute.';
      retry.hidden = false;
    }
  }

  search.addEventListener('input', () => { if (data) render(); });
  retry.addEventListener('click', () => load(seasonFromSearch(location.search)));
  load(seasonFromSearch(location.search));
}
if (typeof document !== 'undefined' && document.body?.dataset.page === 'playtime') init();
