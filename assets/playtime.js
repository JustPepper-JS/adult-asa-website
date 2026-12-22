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
  const select = $('playtime-season'), search = $('playtime-search'), status = $('playtime-status');
  const table = $('playtime-table'), body = $('playtime-rows'), retry = $('playtime-retry');
  let data = null, request = 0;

  function render() {
    const shown = filterPlayers(data.players, search.value);
    body.replaceChildren(...shown.map((player) => {
      const row = document.createElement('tr');
      if (player.rank <= 3) row.className = 'podium';
      for (const value of [player.rank, player.name, formatTime(player.seconds)]) {
        const cell = document.createElement('td');
        cell.textContent = String(value);
        row.append(cell);
      }
      return row;
    }));
    table.hidden = !shown.length;
    const updated = new Date(data.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const total = data.totalPlayers.toLocaleString('en-US');
    if (!data.totalPlayers) status.textContent = 'No playtime has been recorded for this season yet.';
    else if (search.value.trim()) status.textContent = shown.length ? `${shown.length.toLocaleString('en-US')} of ${total} players match.` : 'No player by that name this season.';
    else status.textContent = `${total} players${data.season.current ? `. Updated ${updated}.` : '.'}${data.players.length < data.totalPlayers ? ` Showing the top ${data.players.length.toLocaleString('en-US')}.` : ''}`;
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
      if (response.status === 404 && season) return load('');
      if (!response.ok) throw new Error('Playtime unavailable');
      const next = await response.json();
      if (ticket !== request) return;
      data = next;
      select.replaceChildren(...data.seasons.map((row) => {
        const option = document.createElement('option');
        option.value = String(row.number);
        option.textContent = `Season ${row.number}${row.current ? ' (current)' : ''}`;
        return option;
      }));
      select.value = String(data.season.number);
      select.disabled = false;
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

  select.addEventListener('change', () => {
    history.replaceState(null, '', `?season=${select.value}`);
    load(select.value);
  });
  search.addEventListener('input', () => { if (data) render(); });
  retry.addEventListener('click', () => load(seasonFromSearch(location.search)));
  load(seasonFromSearch(location.search));
}
if (typeof document !== 'undefined' && document.body?.dataset.page === 'playtime') init();
