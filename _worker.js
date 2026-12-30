// W1A: explicit public-to-private routing. Discord authorization remains in AASA.
// This module runs in Cloudflare Pages advanced mode and Workers static assets.
export const RELEASE = 'W7-server-media-20261230';
export const CANONICAL = 'https://adult-asa.org';
export const BACKEND = 'https://aasa-discord-bot-v-20-production.up.railway.app';
const STAFF_COOKIES = new Set(['__Host-rexy_console', '__Host-rexy_oauth']);
// Players connect Discord before they send a help report. Their addresses and cookies are
// separate from the staff console's, and neither one's cookies are ever sent to the other.
const PLAYER_COOKIES = new Set(['__Host-asa_report', '__Host-asa_report_oauth']);
const PLAYER_CONNECT = new Set(['/control/report/connect', '/control/report/callback']);
const PLAYER_SESSION = '/control/api/report/me';
const PLAYER_DISCONNECT = '/control/api/report/disconnect';
const NOT_VERIFIED = '/recovery#unavailable';
const PRIVATE_GET = new Set([
  '/control/', '/control/login', '/control/oauth/callback', '/control/app.js',
  '/control/app.css', '/control/app.webmanifest', '/control/icon.svg',
  '/control/api/me', '/control/api/overview', '/control/api/capabilities',
  '/control/api/beacon/status', '/control/api/beacon/services',
  '/control/api/beacon/host-preview',
  '/control/observatory.js','/control/recovery.js','/control/requests.js',
  '/control/api/observatory/players','/control/api/observatory/player-evidence',
  '/control/api/observatory/commands','/control/api/observatory/capabilities',
  '/control/api/observatory/wildlife','/control/api/observatory/creature-events',
  '/control/api/observatory/dinos',
  '/control/api/operations/trackers','/control/api/operations/targets',
  '/control/api/operations/preview',
  '/control/api/recovery/cases','/control/api/recovery/case',
  '/control/api/recovery/requests', '/control/api/recovery/mfa/status',
]);
const BEACON_DEVICE_POST = new Set(['/control/api/beacon/start','/control/api/beacon/poll']);
const RECOVERY_POST = new Set(['/control/api/recovery/requests','/control/api/recovery/plan',
  '/control/api/recovery/mfa/start','/control/api/recovery/mfa/complete']);
const PUBLIC_RECOVERY_POST = '/control/api/recovery/requests/public';
const RECOVERY_ACTION_POST = /^\/control\/api\/recovery\/requests\/[a-f0-9]{8}-[a-f0-9-]{27,40}\/(?:plan|approve|execute|confirm)$/i;
const CONTROL_QUERY = new Map([
  ['/control/api/recovery/case',new Set(['caseId'])],
  ['/control/api/operations/preview',new Set(['cluster','map','command'])],
  ['/control/api/observatory/player-evidence',new Set(['cluster','map','name','offset','limit'])],
  ['/control/api/observatory/wildlife',new Set(['cluster','map','type','name','offset','limit'])],
  ['/control/api/observatory/creature-events',new Set(['cluster','map','type','name','offset','limit'])],
  ['/control/api/observatory/dinos',new Set(['serviceId'])],
]);
const PLAYTIME_ROUTE = '/api/community/playtime';
const ACTIVITY_ROUTE = '/api/community/activity';
const CHAT_ROUTE = '/api/community/chat';
const UPDATES_ROUTE = '/api/community/updates';
const UPDATE_IMAGE_ROUTE = '/api/community/updates/image';
const MEDIA_ROUTE = '/api/community/media';
const MEDIA_IMAGE_ROUTE = '/api/community/media/image';
const MEDIA_VIDEO_ROUTE = '/api/community/media/video';
const COMMUNITY_ROUTES = new Set(['/api/community/players','/api/community/players/history',PLAYTIME_ROUTE,ACTIVITY_ROUTE,
  CHAT_ROUTE,UPDATES_ROUTE,UPDATE_IMAGE_ROUTE,MEDIA_ROUTE,MEDIA_IMAGE_ROUTE,MEDIA_VIDEO_ROUTE]);
const STATUS_ROUTE = '/api/status';
const STATUS_RETIRED = new Set(['/api/status/legacy', '/api/status/limited']);
// BEGIN GENERATED PAGES: run `npm run build` to change this block.
const PAGES = new Map([
  ['/', '/index.html'],
  ['/servers', '/servers.html'],
  ['/servers/island', '/servers/island.html'],
  ['/servers/scorched-earth', '/servers/scorched-earth.html'],
  ['/servers/aberration', '/servers/aberration.html'],
  ['/servers/extinction', '/servers/extinction.html'],
  ['/servers/lost-colony', '/servers/lost-colony.html'],
  ['/servers/ragnarok', '/servers/ragnarok.html'],
  ['/servers/valguero', '/servers/valguero.html'],
  ['/servers/center', '/servers/center.html'],
  ['/servers/astraeos', '/servers/astraeos.html'],
  ['/servers/genesis-1', '/servers/genesis-1.html'],
  ['/servers/bjarnheim', '/servers/bjarnheim.html'],
  ['/servers/dragontopia', '/servers/dragontopia.html'],
  ['/join', '/join.html'],
  ['/rules', '/rules.html'],
  ['/faq', '/faq.html'],
  ['/rates', '/rates.html'],
  ['/guides', '/guides.html'],
  ['/guides/breeding', '/guides/breeding.html'],
  ['/guides/crafting', '/guides/crafting.html'],
  ['/guides/maintenance', '/guides/maintenance.html'],
  ['/mods', '/mods.html'],
  ['/mods/912815', '/mods/912815.html'],
  ['/mods/928501', '/mods/928501.html'],
  ['/mods/928548', '/mods/928548.html'],
  ['/mods/928621', '/mods/928621.html'],
  ['/mods/928708', '/mods/928708.html'],
  ['/mods/928793', '/mods/928793.html'],
  ['/mods/928824', '/mods/928824.html'],
  ['/mods/929110', '/mods/929110.html'],
  ['/mods/929299', '/mods/929299.html'],
  ['/mods/929785', '/mods/929785.html'],
  ['/mods/930025', '/mods/930025.html'],
  ['/mods/930366', '/mods/930366.html'],
  ['/mods/931626', '/mods/931626.html'],
  ['/mods/931874', '/mods/931874.html'],
  ['/mods/932225', '/mods/932225.html'],
  ['/mods/935408', '/mods/935408.html'],
  ['/mods/940786', '/mods/940786.html'],
  ['/mods/940975', '/mods/940975.html'],
  ['/mods/941697', '/mods/941697.html'],
  ['/mods/947033', '/mods/947033.html'],
  ['/mods/947982', '/mods/947982.html'],
  ['/mods/948965', '/mods/948965.html'],
  ['/mods/950914', '/mods/950914.html'],
  ['/mods/953154', '/mods/953154.html'],
  ['/mods/959521', '/mods/959521.html'],
  ['/mods/979379', '/mods/979379.html'],
  ['/mods/988598', '/mods/988598.html'],
  ['/mods/992510', '/mods/992510.html'],
  ['/mods/1015955', '/mods/1015955.html'],
  ['/mods/1022167', '/mods/1022167.html'],
  ['/mods/1056780', '/mods/1056780.html'],
  ['/mods/1072821', '/mods/1072821.html'],
  ['/mods/1163881', '/mods/1163881.html'],
  ['/mods/1177331', '/mods/1177331.html'],
  ['/mods/1179640', '/mods/1179640.html'],
  ['/mods/1298289', '/mods/1298289.html'],
  ['/mods/1319129', '/mods/1319129.html'],
  ['/mods/1376189', '/mods/1376189.html'],
  ['/mods/1380284', '/mods/1380284.html'],
  ['/mods/1445744', '/mods/1445744.html'],
  ['/mods/1603078', '/mods/1603078.html'],
  ['/mods/966079', '/mods/966079.html'],
  ['/mods/937184', '/mods/937184.html'],
  ['/mods/1421976', '/mods/1421976.html'],
  ['/mods/999254', '/mods/999254.html'],
  ['/mods/927090', '/mods/927090.html'],
  ['/community', '/community.html'],
  ['/contribute', '/contribute.html'],
  ['/playtime', '/playtime.html'],
  ['/updates', '/updates.html'],
  ['/media', '/media.html'],
  ['/meet-the-players', '/meet-the-players.html'],
  ['/recovery', '/recovery.html'],
]);
// END GENERATED PAGES
const MAP_ART = ['island', 'scorched-earth', 'aberration', 'extinction', 'lost-colony', 'ragnarok', 'valguero',
  'center', 'astraeos', 'genesis-1', 'bjarnheim', 'dragontopia'].flatMap(key => [`/assets/maps/${key}.webp`, `/assets/maps/${key}-card.webp`]);
// Fonts and pictures rarely change, so browsers may keep them for a day.
const CACHED_FILES = new Set([
  '/assets/fonts/archivo.woff2', '/assets/logo-60.webp', '/assets/logo-120.webp', '/assets/logo-180.webp',
  '/assets/logo-180.png', '/assets/favicon.png', '/assets/share.jpg', ...MAP_ART,
  '/assets/hero/adult-asa-twilight.webp', '/assets/hero/adult-asa-twilight-mobile.webp',
]);
const PUBLIC_FILES = new Set([
  ...PAGES.values(), ...CACHED_FILES, '/admin.html', '/gateway.css',
  '/assets/site.css', '/assets/site.js', '/assets/players.js', '/assets/playtime.js', '/assets/recovery.js', '/assets/updates.js', '/assets/media.js',
  '/robots.txt', '/sitemap.xml',
]);
const PAGE_FILES = new Set(PAGES.values());
// Historic public screens included identifiable movement and unused placeholder tools.
// De-link and reject their assets; offer only safe public destinations.
const LEGACY_REDIRECTS = new Map([
  ['/cluster-status.html', '/servers'], ['/movement.html', '/servers'],
  ['/heatmap.html', '/servers'], ['/players.html', '/servers'],
  ['/tracker.html', '/servers'], ['/profile.html', '/servers'],
  ['/profile.fixed.html', '/servers'], ['/link-survivor.html', '/'],
  ['/staff.html', '/'], ['/tribe.html', '/'], ['/boss-roles.html', '/'],
  ['/assets/share.png', '/assets/share.jpg'],
]);
const PUBLIC_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'";
const ADMIN_ALIASES = new Set(['/admin.html', '/admin/', '/control/admin.html', '/staff-whitelist.html']);
const CSP = "default-src 'none'; style-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
const nullBody = status => status === 204 || status === 205 || status === 304;
function secureHeaders(input = {}) {
  const h = new Headers(input);
  h.set('X-Adult-ASA-Release', RELEASE);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('X-Frame-Options', 'DENY');
  h.set('Referrer-Policy', 'no-referrer');
  h.set('Cache-Control', 'no-store, max-age=0');
  h.set('CDN-Cache-Control', 'no-store');
  h.set('Cloudflare-CDN-Cache-Control', 'no-store');
  h.delete('Access-Control-Allow-Origin');
  h.delete('Access-Control-Allow-Credentials');
  return h;
}
function errorResponse(code, status) {
  return new Response(JSON.stringify({ error: code }), {
    status, headers: secureHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
  });
}
// People who follow a bad link get a page. Everything else gets the plain error.
async function notFound(request, env, url) {
  if (!(request.headers.get('Accept') || '').includes('text/html')) return errorResponse('NOT_FOUND', 404);
  try {
    const page = await env.ASSETS.fetch(new Request(new URL('/404.html', url.origin)));
    if (page.status !== 200) return errorResponse('NOT_FOUND', 404);
    const headers = secureHeaders(page.headers);
    headers.set('Content-Security-Policy', PUBLIC_CSP);
    return new Response(request.method === 'HEAD' ? null : page.body, { status: 404, headers });
  } catch (_) { return errorResponse('NOT_FOUND', 404); }
}
function redirect(path) {
  return new Response(null, { status: 302, headers: secureHeaders({ Location: path }) });
}
export function forwardedCookies(raw = '', names = STAFF_COOKIES) {
  if (raw.length > 4096) throw Error('Cookie header too large');
  const seen = new Set(), cookies = [];
  for (const item of raw.split(';')) {
    const [key, ...rest] = item.trim().split('=');
    if (!names.has(key)) continue;
    if (seen.has(key)) throw Error('Duplicate authentication cookie');
    seen.add(key);
    const value = rest.join('=');
    if (/^[A-Za-z0-9_-]{43}$/.test(value)) cookies.push(key + '=' + value);
  }
  return cookies.join('; ');
}
function responseCookies(headers) {
  if (typeof headers.getSetCookie === 'function') return headers.getSetCookie();
  if (typeof headers.getAll === 'function') return headers.getAll('Set-Cookie');
  if (headers.has('Set-Cookie')) throw Error('Cookie-preserving headers API unavailable');
  return [];
}
async function boundedBytes(body, limit, signal) {
  if (!body) return new Uint8Array();
  const reader = body.getReader(), parts = [];
  let size = 0;
  const cancel = () => { reader.cancel().catch(() => {}); };
  signal?.addEventListener('abort', cancel, { once: true });
  try {
    if (signal?.aborted) throw Error('Deadline exceeded');
    while (true) {
      const { done, value } = await reader.read();
      if (signal?.aborted) throw Error('Deadline exceeded');
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); throw Error('Body too large'); }
      parts.push(value);
    }
  } finally { signal?.removeEventListener('abort', cancel); reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) { bytes.set(part, offset); offset += part.byteLength; }
  return bytes;
}
// Exactly these settings and nothing more. The names in `random` must hold fresh random values.
function isDiscordSignIn(url, callback, extra = {}, random = ['state']) {
  const settings = { response_type: 'code', client_id: '1450621944360603820', scope: 'identify',
    redirect_uri: CANONICAL + callback, ...extra };
  return url.origin === 'https://discord.com' && url.pathname === '/oauth2/authorize' &&
    !url.username && !url.password && !url.hash &&
    [...url.searchParams.keys()].sort().join() === [...Object.keys(settings), ...random].sort().join() &&
    Object.entries(settings).every(([key, value]) => url.searchParams.get(key) === value) &&
    random.every(key => /^[A-Za-z0-9_-]{43}$/.test(url.searchParams.get(key)));
}
function safeLocation(value) {
  const url = new URL(value, CANONICAL);
  if (url.username || url.password || url.hash) throw Error('Invalid redirect');
  if (url.origin === CANONICAL && ['/control/', '/control/login'].includes(url.pathname) && !url.search) {
    return url.pathname;
  }
  if (isDiscordSignIn(url, '/control/oauth/callback')) return url.href;
  throw Error('Unexpected authentication redirect');
}
function playerLocation(value) {
  if (['/recovery', '/recovery#not-connected', NOT_VERIFIED].includes(value)) return value;
  const url = new URL(value);
  if (isDiscordSignIn(url, '/control/report/callback', { code_challenge_method: 'S256', prompt: 'consent' },
    ['state', 'code_challenge'])) return url.href;
  throw Error('Unexpected authentication redirect');
}
// External links may append analytics parameters to the private landing
// page. Strip only standard, bounded UTM tags with a SAME-ORIGIN redirect.
// OAuth callbacks, APIs, login state, and credentials continue to reject all
// non-protocol query keys. This never forwards the tag to the AASA backend.
const TRACKING_KEYS = new Set([
  'utm_source','utm_medium','utm_campaign','utm_term','utm_content',
]);
const TRACKING_ENTRY = /^[A-Za-z0-9._~-]{1,128}$/;
function isRemovableTrackingQuery(url) {
  if (!url.search || url.search.length > 768) return false;
  const seen = new Set();
  for (const [key,value] of url.searchParams) {
    if (!TRACKING_KEYS.has(key) || seen.has(key) || !TRACKING_ENTRY.test(value)) return false;
    seen.add(key);
  }
  return seen.size >= 1 && seen.size <= TRACKING_KEYS.size;
}
function validCommunityQuery(url){
  if(url.search.length>220)return false;
  if(url.pathname===ACTIVITY_ROUTE||url.pathname===CHAT_ROUTE)return !url.search;
  if(url.pathname===UPDATES_ROUTE||url.pathname===MEDIA_ROUTE)return !url.search||/^\?page=[1-9][0-9]{0,3}$/.test(url.search);
  if([UPDATE_IMAGE_ROUTE,MEDIA_IMAGE_ROUTE,MEDIA_VIDEO_ROUTE].includes(url.pathname))return /^\?post=[0-9a-f]{16}&n=[0-9]$/.test(url.search);
  if(url.pathname===PLAYTIME_ROUTE)return !url.search||/^\?season=[1-9][0-9]{0,2}$/.test(url.search);
  const history=url.pathname==='/api/community/players/history';
  const allowed=new Set(history?['id','page']:['page','q','cluster']);
  const seen=new Set();
  for(const [key,value] of url.searchParams){
    if(!allowed.has(key)||seen.has(key))return false;
    seen.add(key);
    if(key==='page'&&!/^[1-9][0-9]{0,2}$/.test(value))return false;
    if(key==='id'&&!/^[0-9a-f]{24}$/.test(value))return false;
    if(key==='q'&&(value.length>50||/[\x00-\x1f\x7f<>]/.test(value)))return false;
    if(key==='cluster'&&!['all','legacy','limited'].includes(value))return false;
  }
  return !history||seen.has('id');
}
function validQuery(url) {
  if(COMMUNITY_ROUTES.has(url.pathname))return validCommunityQuery(url);
  if (!url.search) return true;
  if(CONTROL_QUERY.has(url.pathname)){
    if(url.search.length>650)return false;
    const allowed=CONTROL_QUERY.get(url.pathname),seen=new Set();
    for(const [key,value] of url.searchParams){
      if(!allowed.has(key)||seen.has(key)||value.length>110||
        /[\x00-\x1f\x7f<>]/.test(value))return false;
      seen.add(key);
    }
    return seen.size>=1;
  }
  if (!['/control/oauth/callback', '/control/report/callback'].includes(url.pathname)) return false;
  const allowed = new Set(['state', 'code', 'error', 'error_description', 'iss']);
  const seen = new Set();
  for (const [key, value] of url.searchParams) {
    if (!allowed.has(key) || seen.has(key) || value.length > 2048) return false;
    seen.add(key);
    // RFC 9207 issuer identification: Discord supplies this parameter on its
    // authorization callback. Accept only the exact expected issuer.
    if (key === 'iss' && value !== 'https://discord.com') return false;
  }
  return true;
}
const text = (value, max = 100) => typeof value === 'string' ? value.replace(/[\x00-\x1f\x7f]/g, '').slice(0, max) : '';
const count = value => Number.isInteger(value) && value >= 0 && value <= 10000 ? value : null;
// One row per map: key, configured slots, then every name the bot service may use for it.
const STATUS_MAPS = [
  ['island', 20, ['theisland', 'theislandwp']],
  ['scorched-earth', 20, ['se', 'scorchedearth', 'scorchedearthwp']],
  ['aberration', 20, ['aberration', 'aberrationwp']],
  ['extinction', 20, ['extinction', 'extinctionwp']],
  ['lost-colony', 26, ['lostcolony', 'lostcolonywp']],
  ['ragnarok', 20, ['ragnarok', 'ragnarokwp']],
  ['valguero', 20, ['valguero', 'valguerowp']],
  ['center', 20, ['center', 'thecenter', 'thecenterwp']],
  ['astraeos', 26, ['astraeos', 'astraeoswp']],
  ['genesis-1', 26, ['genesis', 'genesis1', 'genesiswp']],
  ['bjarnheim', 26, ['bjarnheim', 'bjarnheimwp']],
  ['dragontopia', 26, ['dragontopia', 'dragontopiawp']],
];
const STATUS_ALIAS_KEYS = new Map(STATUS_MAPS.flatMap(([key, , names]) => names.map(name => [name, key])));
const MAX_REPORTED_SLOTS = 200;
const FUTURE_TOLERANCE_MS = 30000;
const STALE_AFTER_MS = 180000;
// Whole-name match only, so 'SE' can never match part of another map's name.
const statusMapKey = value => STATUS_ALIAS_KEYS.get(
  text(value).replace(/^\s*Adult ASA\s*-\s*/i, '').toLowerCase().replace(/[^a-z0-9]/g, '')) || null;
function statusRowKey(row) {
  const byName = statusMapKey(row?.name);
  const byMap = row?.map ? statusMapKey(row.map) : byName;
  return byName === byMap ? byName : null;
}
function statusReading(row, slots) {
  if (row?.online !== true) {
    // Only the host saying the server is stopped proves it is down.
    return { responding: row?.online === false && row.source === 'nitrado-offline' ? false : null, players: null, names: [] };
  }
  // The bot service writes 0 when it could not read a player list. Trust the
  // number only when it also says the list itself was read.
  const players = row.namesReliable === true ? count(row.players) : null;
  const capacity = count(row.maxPlayers);
  const limit = capacity !== null && capacity <= MAX_REPORTED_SLOTS ? Math.max(slots, capacity) : slots;
  const known = players !== null && players <= limit;
  return { responding: true, players: known ? players : null, names: known ? rosterNames(row.playerNames, players) : [] };
}
// In-game names of the people on a map, never an account number or address used as a name.
// A name we leave out still counts, so the page can say how many more are on.
function rosterNames(names, players) {
  return (Array.isArray(names) ? names : []).map(name => typeof name === 'string' ? name.trim() : '')
    .filter(name => publicName(name) && !/^(?:unknown|none|null|undefined|[-_.]|\d{15,20}|EOS_[a-z0-9_-]+|(?:\d{1,3}\.){3}\d{1,3})$/i.test(name))
    .slice(0, players).sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
}
export function projectStatus(raw, now = Date.now()) {
  if (!raw || typeof raw !== 'object' || raw.cluster !== 'adultasa' || !Array.isArray(raw.servers) || raw.servers.length > 25) {
    throw Error('Invalid status response');
  }
  const sourceTime = typeof raw.updatedAt === 'string' ? Date.parse(raw.updatedAt) : NaN;
  const age = now - sourceTime;
  const timeKnown = Number.isFinite(sourceTime) && age >= -FUTURE_TOLERANCE_MS;
  const maps = STATUS_MAPS.map(([key, slots]) => {
    const rows = raw.servers.filter(row => statusRowKey(row) === key);
    // Two rows for one map, or a reading with no usable time, is not a reading.
    const reading = timeKnown && rows.length === 1 ? statusReading(rows[0], slots) : { responding: null, players: null, names: [] };
    return { key, ...reading };
  });
  const known = maps.filter(map => map.players !== null);
  return {
    cluster: 'adultasa',
    updatedAt: timeKnown ? new Date(sourceTime).toISOString() : null,
    fetchedAt: new Date(now).toISOString(),
    freshness: !timeKnown ? 'unknown' : age < STALE_AFTER_MS ? 'fresh' : 'stale',
    mapsKnown: known.length,
    totalPlayers: known.length ? known.reduce((sum, map) => sum + map.players, 0) : null,
    maps,
  };
}
// A second, independent Cloudflare security projection for B3-8c owner data.
// No upstream address, UUID, AccessKey, player name or arbitrary property leaves
// this bridge, even when the backend provider response is accidentally broader.
export function projectOwnerHostPreview(raw) {
  const hidden={state:'UNVERIFIED',readOnly:true,verifiedMappings:0,slots:[]};
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||
     raw.state!=='CORROBORATION_ONLY'||raw.verifiedMappings!==0||
     !Array.isArray(raw.slots)||raw.slots.length!==15||
     !Number.isInteger(raw.candidateCount)||raw.candidateCount<0||raw.candidateCount>15||
     !Number.isInteger(raw.reportedHostEqualCount)||raw.reportedHostEqualCount<0||
     raw.reportedHostEqualCount>raw.candidateCount||
     typeof raw.observedAt!=='string'||
     !/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(raw.observedAt)||
     !Number.isFinite(Date.parse(raw.observedAt)))return hidden;
  const outcome=new Set([
    'IP_EQUAL_UNVERIFIED','IP_DIFFERENT_UNVERIFIED',
    'PROVIDER_IP_UNAVAILABLE','UNSUPPORTED_PROVIDER_ADDRESS',
    'SHARED_IP_AMBIGUOUS','NO_NAME_CANDIDATE',
  ]);
  const seen=new Set(),slots=[];
  for(const item of raw.slots){
    if(!item||typeof item!=='object'||Array.isArray(item)||
       typeof item.slot!=='string'||!(/^(legacy|limited):[a-z0-9 &'()/-]{1,70}$/.test(item.slot))||
       seen.has(item.slot)||!outcome.has(item.addressEvidence))
      return hidden;
    seen.add(item.slot);
    slots.push({slot:item.slot,addressEvidence:item.addressEvidence});
  }
  return {state:'CORROBORATION_ONLY',readOnly:true,verifiedMappings:0,
    candidateCount:raw.candidateCount,reportedHostEqualCount:raw.reportedHostEqualCount,
    observedAt:raw.observedAt,slots};
}

// Public ARK gameplay only. Re-project every backend field at the Cloudflare
// boundary; raw /api/players, /api/heatmap and platform/account data stay closed.
const CLUSTERS=new Set(['legacy','limited','unknown']);
const VALID_MAPS=new Set(['The Island','Scorched Earth','Aberration','Extinction',
  'Genesis','Valguero','Ragnarok','The Center','Astraeos','Lost Colony','Bjarnheim','Dragontopia','Unknown']);
function safeIso(value){
  if(value===null)return null;
  return typeof value==='string'&&/^(?:20\d{2})-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)&&
    Number.isFinite(Date.parse(value))?value:undefined;
}
function intWithin(value,max=1e7){return Number.isInteger(value)&&value>=0&&value<=max;}
function publicName(name){return typeof name==='string'&&name.length>=1&&name.length<=80&&
  !/[\x00-\x1f\x7f<>]/.test(name);}
function publicMap(c,m){return CLUSTERS.has(c)&&VALID_MAPS.has(m);}
function projectFavoriteMap(value){
  if(value===null)return null;
  if(!value||typeof value!=='object'||!['legacy','limited'].includes(value.cluster)||
    !VALID_MAPS.has(value.map)||value.map==='Unknown'||
    !['sampled-time','retained-sessions'].includes(value.basis)||
    (value.basis==='retained-sessions'&&value.cluster!=='legacy'))
    throw Error('Untrusted favorite map');
  return {cluster:value.cluster,map:value.map,basis:value.basis};
}
function projectTotals(value){
  if(!value||!['all','legacy','limited','both'].every(k=>intWithin(value[k],20000))||
     value.both>Math.min(value.legacy,value.limited)||
     value.all<Math.max(value.legacy,value.limited)||
     value.all<value.legacy+value.limited-value.both)
    throw Error('Inconsistent complete roster totals');
  return {all:value.all,legacy:value.legacy,limited:value.limited,both:value.both};
}
function projectPlayer(row){
  if(!row||typeof row!=='object'||!publicName(row.displayName)||
    !/^[0-9a-f]{24}$/.test(row.id)||
    !Number.isFinite(row.totalHours)||row.totalHours<0||row.totalHours>1e8||
    !intWithin(row.timesJoined)||!intWithin(row.sessionCount)||!intWithin(row.visitCount)||!intWithin(row.transferCount)||
    !['legacy','limited',null].includes(row.dominantCluster)||
    !['sampled-time','retained-sessions','insufficient'].includes(row.favoriteEvidence)||
    !Array.isArray(row.clustersVisited)||row.clustersVisited.length>2||
    row.clustersVisited.some(c=>!['legacy','limited'].includes(c))||
    typeof row.isOnline!=='boolean'||safeIso(row.firstSeen)===undefined||
    safeIso(row.lastSeen)===undefined||
    !(row.currentCluster===null&&row.currentMap===null) &&
    !publicMap(row.currentCluster,row.currentMap))
    throw Error('Untrusted player summary');
  const favoriteMap=projectFavoriteMap(row.favoriteMap);
  if((favoriteMap===null&&row.favoriteEvidence==='retained-sessions')||
    (favoriteMap!==null&&favoriteMap.basis!==row.favoriteEvidence)||
    (row.dominantCluster!==null&&row.favoriteEvidence!=='sampled-time'))
    throw Error('Conflicting favorite evidence');
  return {id:row.id,displayName:row.displayName,totalHours:row.totalHours,
    timesJoined:row.timesJoined,firstSeen:row.firstSeen,lastSeen:row.lastSeen,
    isOnline:row.isOnline,currentCluster:row.currentCluster,currentMap:row.currentMap,
    clustersVisited:[...new Set(row.clustersVisited)],sessionCount:row.sessionCount,
    visitCount:row.visitCount,transferCount:row.transferCount,
    favoriteMap,dominantCluster:row.dominantCluster,favoriteEvidence:row.favoriteEvidence};
}
// Strict second projection of aggregate collection windows, no host addresses
// or account identifiers. A missing map is explicitly unobserved.
const LIMITED_PUBLIC_MAPS=['Astraeos','Extinction','Genesis','Lost Colony','The Island'];
function projectCoverage(raw){
  if(!raw||raw.historyComplete!==false||
      !['recording','unavailable'].includes(raw.limitedAvailability)||
      safeIso(raw.legacyFirstRecordedAt)===undefined||
      safeIso(raw.mapTimeStartedAt)===undefined||
      !['recording','unavailable'].includes(raw.mapTimeAvailability)||
      !Array.isArray(raw.limited)||raw.limited.length!==5)
    throw Error('Invalid public history coverage');
  const seen=new Set(),limited=raw.limited.map(x=>{
    if(!x||!LIMITED_PUBLIC_MAPS.includes(x.map)||seen.has(x.map)||
        safeIso(x.firstObservedAt)===undefined||
        safeIso(x.lastObservedAt)===undefined||
        !intWithin(x.reliableScans)||!intWithin(x.gapScans)||
        (x.firstObservedAt&&x.lastObservedAt&&
          x.firstObservedAt>x.lastObservedAt))
      throw Error('Invalid public map coverage');
    seen.add(x.map);
    return {map:x.map,firstObservedAt:x.firstObservedAt,
      lastObservedAt:x.lastObservedAt,reliableScans:x.reliableScans,gapScans:x.gapScans};
  });
  return {historyComplete:false,limitedAvailability:raw.limitedAvailability,
    legacyFirstRecordedAt:raw.legacyFirstRecordedAt,
    mapTimeStartedAt:raw.mapTimeStartedAt,mapTimeAvailability:raw.mapTimeAvailability,limited};
}
export function projectPublicRoster(raw){
  if(!raw||typeof raw!=='object'||raw.schema!=='adult-asa.community.v1.roster'||
    raw.state!=='RETAINED_GAME_DATA'||safeIso(raw.updatedAt)===undefined||
    !intWithin(raw.totalPlayers,20000)||!intWithin(raw.totalPages,1000)||
    !intWithin(raw.page,1000)||raw.page<1||raw.pageSize!==40||
    !Array.isArray(raw.players)||raw.players.length>40)
      throw Error('Invalid public player roster');
  const ids=new Set(),players=raw.players.map(row=>{
    const p=projectPlayer(row);
    if(ids.has(p.id))throw Error('Duplicate public player ID');
    ids.add(p.id);return p;
  });
  const totals=projectTotals(raw.totals);
  if(players.length>raw.totalPlayers||raw.totalPlayers>totals.all||
     raw.totalPages!==Math.ceil(raw.totalPlayers/40))
    throw Error('Inconsistent roster totals');
  return {schema:'adult-asa.community.v1.roster',state:'RETAINED_GAME_DATA',
    updatedAt:raw.updatedAt,totalPlayers:raw.totalPlayers,page:raw.page,
    pageSize:40,totalPages:raw.totalPages,totals,coverage:projectCoverage(raw.coverage),players};
}
export function projectPublicHistory(raw){
  if(!raw||typeof raw!=='object'||raw.schema!=='adult-asa.community.v1.history'||
    raw.state!=='RETAINED_GAME_DATA'||safeIso(raw.updatedAt)===undefined||
    !intWithin(raw.totalEvents,1000000)||!intWithin(raw.totalPages,12500)||
    !intWithin(raw.page,1000)||raw.page<1||raw.pageSize!==80||
    !Array.isArray(raw.events)||raw.events.length>80||
    !Array.isArray(raw.mapTotals)||raw.mapTotals.length>16)
    throw Error('Invalid public player history');
  const player=projectPlayer(raw.player);
  const mapTotals=raw.mapTotals.map(x=>{
    if(!x||!publicMap(x.cluster,x.map)||!intWithin(x.visits)||!intWithin(x.totalMinutes,1e9))
      throw Error('Invalid map history');
    return {cluster:x.cluster,map:x.map,visits:x.visits,totalMinutes:x.totalMinutes};
  });
  const events=raw.events.map(x=>{
    if(!x||safeIso(x.occurredAt)===undefined)return (()=>{throw Error('Invalid observed event')})();
    if(x.type==='session'){
      if(!publicMap(x.cluster,x.map)||safeIso(x.endedAt)===undefined||
        !intWithin(x.durationMinutes,1e7))throw Error('Invalid session event');
      return {type:'session',occurredAt:x.occurredAt,endedAt:x.endedAt,
        cluster:x.cluster,map:x.map,durationMinutes:x.durationMinutes};
    }
    if(x.type==='visit'){
      if(x.cluster!=='limited'||!publicMap(x.cluster,x.map)||
         safeIso(x.endedAt)===undefined||x.durationMinutes!==0||
         x.evidence!=='named-rcon-poll'||x.actualLogoutConfirmed!==false||
         !['restart_gap','coverage_gap','observed_absence','still_observed','unknown'].includes(x.endedReason))
        throw Error('Invalid observed Limited visit');
      return {type:'visit',occurredAt:x.occurredAt,endedAt:x.endedAt,
        cluster:'limited',map:x.map,durationMinutes:0,
        evidence:'named-rcon-poll',endedReason:x.endedReason,
        actualLogoutConfirmed:false};
    }
    if(x.type==='transfer'&&publicMap(x.fromCluster,x.fromMap)&&
       publicMap(x.toCluster,x.toMap)&&typeof x.inferred==='boolean')
      return {type:'transfer',occurredAt:x.occurredAt,
        fromCluster:x.fromCluster,fromMap:x.fromMap,toCluster:x.toCluster,
        toMap:x.toMap,inferred:x.inferred};
    throw Error('Invalid transfer event');
  });
  if(raw.totalPages!==Math.ceil(raw.totalEvents/80)||events.length>raw.totalEvents)
    throw Error('Inconsistent history totals');
  return {schema:'adult-asa.community.v1.history',state:'RETAINED_GAME_DATA',
    updatedAt:raw.updatedAt,player,totalEvents:raw.totalEvents,
    page:raw.page,pageSize:80,totalPages:raw.totalPages,mapTotals,events};
}

// Season playtime list: rank, in-game name and time only.
function projectSeason(row){
  if(!row||!intWithin(row.number,999)||row.number<1||typeof row.current!=='boolean'||
    safeIso(row.startedAt)===undefined||safeIso(row.endedAt)===undefined)
    throw Error('Invalid season');
  return {number:row.number,current:row.current,startedAt:row.startedAt,endedAt:row.endedAt};
}
export function projectPlaytime(raw){
  if(!raw||typeof raw!=='object'||raw.schema!=='adult-asa.community.v1.playtime'||
    !raw.updatedAt||safeIso(raw.updatedAt)===undefined||!intWithin(raw.totalPlayers,1000000)||
    !Array.isArray(raw.players)||raw.players.length>5000||raw.players.length>raw.totalPlayers||
    !Array.isArray(raw.seasons)||raw.seasons.length>200)
    throw Error('Invalid season playtime');
  const players=raw.players.map((row,index)=>{
    if(!row||row.rank!==index+1||!publicName(row.name)||!intWithin(row.seconds,1e10)||
      (index&&row.seconds>raw.players[index-1].seconds))
      throw Error('Invalid playtime row');
    return {rank:row.rank,name:row.name,seconds:row.seconds};
  });
  return {schema:raw.schema,updatedAt:raw.updatedAt,season:projectSeason(raw.season),
    seasons:raw.seasons.map(projectSeason),totalPlayers:raw.totalPlayers,players};
}

// Average players online at once over 7 days. A number appears only once every
// map has six full days of readings; until then the page shows no average.
export function projectActivity(raw){
  if(!raw||typeof raw!=='object'||raw.schemaVersion!=='adult-asa.community.v1.activity'||
    !['ready','collecting'].includes(raw.status)||raw.maps!==STATUS_MAPS.length||
    !raw.windowEnd||safeIso(raw.windowEnd)===undefined||!intWithin(raw.hoursCovered,168))
    throw Error('Invalid activity average');
  const ready=raw.status==='ready'&&raw.hoursCovered>=144;
  if(ready&&(typeof raw.averageOnline!=='number'||!(raw.averageOnline>=0&&raw.averageOnline<=270)))
    throw Error('Invalid activity average');
  return {status:ready?'ready':'collecting',averageOnline:ready?raw.averageOnline:null,windowEnd:raw.windowEnd,
    busiest:projectBusiest(raw.mapsLastDay)};
}
// The three maps with the most players over the last 24 hours. A map the bot couldn't read has no average. An older bot release sends no
// per-map numbers, and a wrong list is dropped whole, so the site-wide average still shows.
function projectBusiest(rows){
  if(!Array.isArray(rows)||rows.length!==STATUS_MAPS.length)return [];
  const maps=rows.map(row=>({key:statusMapKey(row?.name),average:row?.averageOnline}));
  if(new Set(maps.map(map=>map.key)).size!==STATUS_MAPS.length||
    !maps.every(map=>map.key&&(map.average===null||typeof map.average==='number'&&map.average>=0&&map.average<=MAX_REPORTED_SLOTS)))return [];
  return maps.map(map=>({key:map.key,hours:Math.round(map.average*24)})).filter(map=>map.hours>0)
    .sort((a,b)=>b.hours-a.hours).slice(0,3);
}

// Words from Discord. They stay plain text all the way to the page, which never treats them as HTML.
const FEED_STATES=new Set(['starting','ready','unavailable']);
const FEED_ID=/^[0-9a-f]{16}$/;
const MAX_IMAGE_BYTES=12*1024*1024;
function feedText(value,max,lines=false){
  if(typeof value!=='string'||value.length>max||(lines?/[\x00-\x09\x0b-\x1f\x7f]/:/[\x00-\x1f\x7f]/).test(value))
    throw Error('Invalid feed text');
  // A Discord account, channel or message number never belongs on the site.
  return value.replace(/<(?:@[!&]?|#|a?:\w+:)\d{15,20}>/g,'');
}
function projectChannel(raw){
  if(!raw||!FEED_STATES.has(raw.state)||!Array.isArray(raw.messages)||raw.messages.length>50)throw Error('Invalid channel');
  return {state:raw.state,messages:raw.messages.map(row=>{
    if(!row||!FEED_ID.test(row.id)||!safeIso(row.at)||!['chat','joined','left','shiny'].includes(row.kind)||
      !row.name||!intWithin(row.pictures,20))throw Error('Invalid chat message');
    return {id:row.id,at:row.at,kind:row.kind,name:feedText(row.name,80),place:feedText(row.place,40),
      text:feedText(row.text,300),pictures:row.pictures};
  })};
}
export function projectChat(raw){
  if(!raw||raw.schema!=='adult-asa.community.v1.chat'||!safeIso(raw.updatedAt))throw Error('Invalid chat');
  return {updatedAt:raw.updatedAt,general:projectChannel(raw.general),game:projectChannel(raw.game)};
}
const side=value=>intWithin(value,20000)&&value>0?value:null;
function projectPosts(raw,schema,shape){
  if(!raw||raw.schema!==schema||!FEED_STATES.has(raw.state)||safeIso(raw.checkedAt)===undefined||
    !intWithin(raw.total,1e5)||!intWithin(raw.page,9999)||raw.page<1||!intWithin(raw.totalPages,9999)||
    !Array.isArray(raw.posts)||raw.posts.length>20||raw.posts.length>raw.total)throw Error('Invalid posts');
  return {state:raw.state,checkedAt:raw.checkedAt,total:raw.total,page:raw.page,totalPages:raw.totalPages,posts:raw.posts.map(row=>{
    if(!row||!FEED_ID.test(row.id)||!safeIso(row.at)||safeIso(row.editedAt)===undefined||!row.author)throw Error('Invalid post');
    return {id:row.id,at:row.at,editedAt:row.editedAt,author:feedText(row.author,80),text:feedText(row.text,12000,true),...shape(row)};
  })};
}
export const projectUpdates=raw=>projectPosts(raw,'adult-asa.community.v1.updates',row=>{
  if(!intWithin(row.files,1000)||!Array.isArray(row.images)||row.images.length>10)throw Error('Invalid update');
  return {files:row.files,images:row.images.map(image=>({width:side(image?.width),height:side(image?.height)}))};
});
export const projectMedia=raw=>projectPosts(raw,'adult-asa.community.v1.media',row=>{
  if(!Array.isArray(row.items)||!row.items.length||row.items.length>10)throw Error('Invalid media post');
  return {items:row.items.map(item=>{
    const size={width:side(item?.width),height:side(item?.height)};
    if(item?.kind==='image')return {kind:'image',...size};
    if(item?.kind==='video')return {kind:'video',...size,poster:item.poster===true,playable:item.playable===true};
    if(item?.kind!=='link'||typeof item.url!=='string'||item.url.length>1000||new URL(item.url).protocol!=='https:'||!item.site)throw Error('Invalid media item');
    return {kind:'link',...size,poster:item.poster===true,url:new URL(item.url).href,site:feedText(item.site,40),title:feedText(item.title,200)};
  })};
});
// A video goes on piece by piece as the player asks for it, and is never read into memory here.
function videoResponse(upstream,method){
  if(upstream.status===404)return errorResponse('NOT_FOUND',404);
  const type=(upstream.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase(),range=upstream.headers.get('Content-Range')||'';
  const headers=secureHeaders({'Accept-Ranges':'bytes'});
  if(/^bytes (?:\d+-\d+|\*)\/(?:\d+|\*)$/.test(range))headers.set('Content-Range',range);
  if(upstream.status===416)return new Response(null,{status:416,headers});
  if(![200,206].includes(upstream.status)||!['video/mp4','video/webm','video/quicktime'].includes(type)||
    (upstream.status===206&&!headers.has('Content-Range')))return errorResponse('UPSTREAM_UNAVAILABLE',502);
  headers.set('Content-Type',type);
  const length=upstream.headers.get('Content-Length')||'';
  if(/^\d+$/.test(length))headers.set('Content-Length',length);
  headers.set('Cache-Control','public, max-age=3600');
  return new Response(method==='HEAD'?null:upstream.body,{status:upstream.status,headers});
}
function imageResponse(upstream,method){
  const type=(upstream.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase();
  if(upstream.status===404)return errorResponse('NOT_FOUND',404);
  if(upstream.status!==200||!['image/png','image/jpeg','image/webp','image/gif'].includes(type)||
    Number(upstream.headers.get('Content-Length')||0)>MAX_IMAGE_BYTES)return errorResponse('UPSTREAM_UNAVAILABLE',502);
  const headers=secureHeaders({'Content-Type':type});
  // Kept for an hour at most, so a picture removed in Discord is soon gone here too.
  headers.set('Cache-Control','public, max-age=3600');
  return new Response(method==='HEAD'?null:upstream.body,{status:200,headers});
}

export function createHandler({ fetchImpl = globalThis.fetch, timeoutMs = 12000, now = Date.now } = {}) {
  return async function handle(request, env) {
    const url = new URL(request.url), pathname = url.pathname;
    if (request.url.length > 8192 || /[%\\]/.test(pathname) || pathname.includes('//')) return errorResponse('INVALID_PATH', 400);
    const isControl = pathname === '/control' || pathname.startsWith('/control/');
    const isApi = pathname === '/api' || pathname.startsWith('/api/');
    if (ADMIN_ALIASES.has(pathname)) {
      return request.method === 'GET' || request.method === 'HEAD' ? redirect('/admin') : errorResponse('METHOD_NOT_ALLOWED', 405);
    }
    if (pathname === '/control') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return errorResponse('METHOD_NOT_ALLOWED', 405);
      if (url.origin !== CANONICAL) return errorResponse('USE_CANONICAL_LOGIN', 403);
      return !url.search || isRemovableTrackingQuery(url) ? redirect('/control/') : errorResponse('INVALID_QUERY', 400);
    }
    if (isControl || isApi) {
      if (isControl && url.origin !== CANONICAL)
        return PLAYER_CONNECT.has(pathname) ? redirect(NOT_VERIFIED) : errorResponse('USE_CANONICAL_LOGIN', 403);
      const isStatus = pathname === STATUS_ROUTE || STATUS_RETIRED.has(pathname);
      const isCommunity = COMMUNITY_ROUTES.has(pathname);
      const isLogout = pathname === '/control/api/logout';
      const isDevicePost = BEACON_DEVICE_POST.has(pathname);
      const isPublicRecovery = pathname===PUBLIC_RECOVERY_POST;
      const isPlayerConnect = PLAYER_CONNECT.has(pathname);
      const isPlayer = isPlayerConnect || isPublicRecovery || pathname === PLAYER_SESSION || pathname === PLAYER_DISCONNECT;
      const isRecoveryPost = RECOVERY_POST.has(pathname)||RECOVERY_ACTION_POST.test(pathname);
      const isMutationRoute=isLogout || isDevicePost || isRecoveryPost || isPublicRecovery || pathname===PLAYER_DISCONNECT;
      const isMutation=request.method==='POST'&&isMutationRoute;
      const mixedReadWrite=pathname==='/control/api/recovery/requests';
      if (!isStatus && !isCommunity && !PRIVATE_GET.has(pathname) && !isPlayer && !isMutationRoute) return errorResponse('NOT_FOUND', 404);
      const methodOK=mixedReadWrite?['GET','HEAD','POST'].includes(request.method):
        isMutationRoute?request.method==='POST':['GET','HEAD'].includes(request.method);
      if (!methodOK) return errorResponse('METHOD_NOT_ALLOWED', 405);
      if (url.search && (pathname === '/control/' || pathname === '/control/login') &&
          isRemovableTrackingQuery(url)) {
        // Browser receives a no-store, relative redirect to the exact
        // canonical endpoint. No tracking parameters reach OAuth or APIs.
        return redirect(pathname);
      }
      if (!validQuery(url)) return errorResponse('INVALID_QUERY', 400);
      if (isMutation && (request.headers.get('Origin') !== CANONICAL ||
          !/^[A-Za-z0-9_-]{43}$/.test(request.headers.get('X-CSRF-Token') || '') ||
          !/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') || '')))
        return errorResponse('CSRF_DENIED', 403);
      if (STATUS_RETIRED.has(pathname)) return errorResponse('RETIRED', 410);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const headers = new Headers({ Accept: isStatus || pathname.includes('/api/') ? 'application/json' : '*/*' });
        if (isControl) {
          const cookies = forwardedCookies(request.headers.get('Cookie') || '', isPlayer ? PLAYER_COOKIES : STAFF_COOKIES);
          if (cookies) headers.set('Cookie', cookies);
          if (isMutation) {
            headers.set('Origin', CANONICAL);
            headers.set('X-CSRF-Token', request.headers.get('X-CSRF-Token'));
            headers.set('Content-Type', 'application/json');
          }
        }
        const range = pathname === MEDIA_VIDEO_ROUTE ? request.headers.get('Range') || '' : '';
        if (/^bytes=(?:\d{1,12}-\d{0,12}|-\d{1,12})$/.test(range)) headers.set('Range', range);
        const body = isMutation ? await boundedBytes(request.body, isPublicRecovery?4096:isRecoveryPost?2048:1024, controller.signal) : undefined;
        const upstream = await fetchImpl(BACKEND + (isStatus ? STATUS_ROUTE : pathname) + url.search, {
          method: isStatus || isCommunity || pathname === '/control/api/beacon/host-preview' ? 'GET' : request.method, headers, body, redirect: 'manual',
          signal: controller.signal, cf: { cacheTtl: 0, cacheEverything: false },
        });
        if (pathname === MEDIA_VIDEO_ROUTE) return videoResponse(upstream, request.method);
        if (pathname === UPDATE_IMAGE_ROUTE || pathname === MEDIA_IMAGE_ROUTE) return imageResponse(upstream, request.method);
        const bytes = await boundedBytes(upstream.body, 1024 * 1024, controller.signal);
        if(pathname==='/control/api/beacon/host-preview'){
          if(upstream.status===401||upstream.status===403)
            return errorResponse('NOT_AUTHORIZED',upstream.status);
          if(upstream.status!==200||!/^\s*application\/json\b/i.test(upstream.headers.get('Content-Type')||''))
            return errorResponse('UPSTREAM_UNAVAILABLE',502);
          const safe=projectOwnerHostPreview(JSON.parse(new TextDecoder().decode(bytes)));
          return new Response(request.method==='HEAD'?null:JSON.stringify(safe),{
            status:200,headers:secureHeaders({'Content-Type':'application/json; charset=utf-8'}),
          });
        }
        if(isCommunity){
          if(upstream.status===400)return errorResponse('INVALID_QUERY',400);
          if(upstream.status===404)return errorResponse('NOT_FOUND',404);
          if(upstream.status!==200||!/^application\/json\b/i.test(upstream.headers.get('Content-Type')||''))
            return errorResponse('UPSTREAM_UNAVAILABLE',502);
          const raw=JSON.parse(new TextDecoder().decode(bytes));
          const projected=pathname===CHAT_ROUTE?projectChat(raw):pathname===UPDATES_ROUTE?projectUpdates(raw):pathname===MEDIA_ROUTE?projectMedia(raw):
            pathname===PLAYTIME_ROUTE?projectPlaytime(raw):pathname===ACTIVITY_ROUTE?projectActivity(raw):
            pathname==='/api/community/players'?projectPublicRoster(raw):projectPublicHistory(raw);
          return new Response(request.method==='HEAD'?null:JSON.stringify(projected),{
            status:200,headers:secureHeaders({'Content-Type':'application/json; charset=utf-8'}),
          });
        }
        if (isStatus) {
          if (upstream.status !== 200 || !/^application\/json\b/i.test(upstream.headers.get('Content-Type') || '')) throw Error('Status unavailable');
          const projected = projectStatus(JSON.parse(new TextDecoder().decode(bytes)), now());
          return new Response(request.method === 'HEAD' ? null : JSON.stringify(projected), {
            headers: secureHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
          });
        }
        // A player pressing Connect Discord always lands on a page, never on an error code.
        if (isPlayerConnect && ![302, 303].includes(upstream.status)) return redirect(NOT_VERIFIED);
        if (pathname.includes('/api/') && !nullBody(upstream.status) &&
            !/^application\/json\b/i.test(upstream.headers.get('Content-Type') || '')) throw Error('Unexpected API response');
        const output = secureHeaders();
        for (const name of ['Content-Type', 'Content-Security-Policy', 'Retry-After']) {
          const value = upstream.headers.get(name); if (value) output.set(name, value);
        }
        if (upstream.headers.has('Location')) output.set('Location', (isPlayer ? playerLocation : safeLocation)(upstream.headers.get('Location')));
        for (const cookie of responseCookies(upstream.headers)) {
          if (!(isPlayer ? PLAYER_COOKIES : STAFF_COOKIES).has(cookie.split('=')[0]) || /;\s*Domain=/i.test(cookie) ||
              !/;\s*Secure(?:;|$)/i.test(cookie) || !/;\s*HttpOnly(?:;|$)/i.test(cookie) ||
              !/;\s*Path=\/(?:;|$)/i.test(cookie) || !/;\s*SameSite=Lax(?:;|$)/i.test(cookie)) throw Error('Unsafe session cookie');
          output.append('Set-Cookie', cookie);
        }
        return new Response(request.method === 'HEAD' || nullBody(upstream.status) ? null : bytes, { status: upstream.status, headers: output });
      } catch (_) {
        return isPlayerConnect ? redirect(NOT_VERIFIED) : errorResponse('UPSTREAM_UNAVAILABLE', 502);
      } finally { clearTimeout(timer); }
    }
    if (!['GET', 'HEAD'].includes(request.method)) return errorResponse('METHOD_NOT_ALLOWED', 405);
    if (LEGACY_REDIRECTS.has(pathname)) return redirect(LEGACY_REDIRECTS.get(pathname));
    const file = PAGES.get(pathname) || (pathname === '/admin' ? '/admin.html' : pathname);
    if (!PUBLIC_FILES.has(file)) return notFound(request, env, url);
    try {
      const assetURL = new URL(file, url.origin);
      let response = await env.ASSETS.fetch(new Request(assetURL, { method: request.method }));
      // Pages canonicalizes file.html to /file; Workers uses exact files.
      if ([301, 302, 307, 308].includes(response.status) && response.headers.has('Location')) {
        const target = new URL(response.headers.get('Location'), assetURL);
        const clean = file === '/index.html' ? '/' : file.replace(/\.html$/, '');
        if (target.origin !== assetURL.origin || target.search || target.hash ||
            ![clean, clean + '/'].includes(target.pathname)) return errorResponse('INVALID_ASSET_REDIRECT', 502);
        response = await env.ASSETS.fetch(new Request(target, { method: request.method }));
      }
      if (response.status !== 200) return errorResponse('ASSET_UNAVAILABLE', 404);
      const headers = secureHeaders(response.headers);
      if (file === '/admin.html') { headers.set('Content-Security-Policy', CSP); headers.set('X-Robots-Tag', 'noindex'); }
      else if (PAGE_FILES.has(file)) headers.set('Content-Security-Policy', PUBLIC_CSP);
      else if (CACHED_FILES.has(file)) {
        headers.set('Cache-Control', 'public, max-age=86400');
        headers.delete('CDN-Cache-Control'); headers.delete('Cloudflare-CDN-Cache-Control');
      }
      return new Response(request.method === 'HEAD' ? null : response.body, { status: 200, headers });
    } catch (_) { return errorResponse('ASSET_UNAVAILABLE', 503); }
  };
}
const handle = createHandler();
export default { fetch: (request, env) => handle(request, env) };
