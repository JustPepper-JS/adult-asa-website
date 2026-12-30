import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHandler, projectStatus, forwardedCookies, RELEASE, CANONICAL, BACKEND } from '../_worker.js';
const nonce = 'A'.repeat(43);
const headers = { Cookie: '__Host-rexy_console=' + nonce, Origin: CANONICAL, 'X-CSRF-Token': nonce, 'Content-Type':'application/json' };
const request = (path, opts = {}, origin = CANONICAL) => new Request(origin + path, opts);
const readAt = Date.parse('2026-12-22T20:00:00Z');
const SESSIONS = ['The Island', 'SE', 'Aberration', 'Extinction', 'Lost Colony', 'Ragnarok', 'Valguero',
  'The Center', 'Astraeos', 'Genesis', 'Bjarnheim', 'Dragontopia'];
const MAP_KEYS = ['island', 'scorched-earth', 'aberration', 'extinction', 'lost-colony', 'ragnarok', 'valguero',
  'center', 'astraeos', 'genesis-1', 'bjarnheim', 'dragontopia'];
const row = (name, players = 0, extra = {}) => ({ name: 'Adult ASA - ' + name, players, maxPlayers: 20, online: true,
  namesReliable: true, source: 'rcon', warning: 'nitrado failed: slow', error: null,
  playerNames: Array.from({ length: players }, (_, i) => 'Test Survivor ' + (i + 1)), playerDetails: [{ name: 'not-for-public', id: 'private-id' }],
  host: 'internal.invalid', ip: 'internal.invalid:7777', rconPassword: 'do-not-forward', version: '94.29', ...extra });
const feed = (servers, extra = {}) => ({ cluster: 'adultasa', clusterName: 'Adult ASA', totalOnline: 999,
  updatedAt: new Date(readAt).toISOString(), servers, ...extra });
const sample = feed(SESSIONS.map((name, i) => row(name, i % 3)));
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const authURL = 'https://discord.com/oauth2/authorize?' + new URLSearchParams({
  response_type: 'code', client_id: '1450621944360603820', scope: 'identify',
  redirect_uri: CANONICAL + '/control/oauth/callback', state: nonce,
});
const env = { ASSETS: { fetch: async req => new Response('asset:' + new URL(req.url).pathname, { headers: { 'Content-Type': 'text/html' } }) } };
const failFetch = async () => { throw Error('Unexpected provider call'); };
function noCache(response) {
  for (const name of ['Cache-Control', 'CDN-Cache-Control', 'Cloudflare-CDN-Cache-Control']) assert.match(response.headers.get(name), /no-store/);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
  assert.equal(response.headers.get('X-Adult-ASA-Release'), RELEASE);
}
test('admin aliases reach the dedicated login landing page', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  for (const path of ['/admin.html', '/admin/', '/control/admin.html', '/staff-whitelist.html']) {
    const res = await handle(request(path), env); assert.equal(res.status, 302); assert.equal(res.headers.get('Location'), '/admin'); noCache(res);
  }
  const res = await handle(request('/admin'), env); assert.equal(await res.text(), 'asset:/admin.html');
  assert.match(res.headers.get('Content-Security-Policy'), /default-src 'none'/);
  assert.equal(res.headers.get('X-Robots-Tag'), 'noindex');
});
test('only redesigned public files are served, with safe legacy redirects', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  assert.equal(await (await handle(request('/'), env)).text(), 'asset:/index.html');
  for (const path of ['/mods','/servers','/meet-the-players','/mods.html','/servers.html','/meet-the-players.html','/gateway.css','/assets/site.css','/assets/site.js','/assets/players.js','/assets/playtime.js','/assets/updates.js','/assets/media.js','/assets/recovery.js','/robots.txt','/sitemap.xml']) {
    const res = await handle(request(path), env); assert.equal(res.status, 200, path); noCache(res);
  }
  // Every built page answers at its own address; fonts and pictures may be kept for a day.
  const listed = [...fs.readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8').matchAll(/<loc>https:\/\/adult-asa\.org([^<]+)</g)].map(x => x[1]);
  assert.equal(listed.length, 76);
  for (const path of listed) {
    const res = await handle(request(path), env); assert.equal(res.status, 200, path); noCache(res);
    assert.match(res.headers.get('Content-Security-Policy'), /script-src 'self'/, path);
    assert.ok(fs.existsSync(new URL('..' + (await res.text()).replace('asset:', ''), import.meta.url)), path);
  }
  for (const path of ['/assets/fonts/archivo.woff2','/assets/logo-60.webp','/assets/share.jpg','/assets/maps/dragontopia.webp','/assets/maps/dragontopia-card.webp',
    '/assets/hero/adult-asa-twilight.webp','/assets/hero/adult-asa-twilight-mobile.webp']) {
    const res = await handle(request(path), env); assert.equal(res.status, 200, path);
    assert.equal(res.headers.get('Cache-Control'), 'public, max-age=86400', path);
  }
  for (const [path, destination] of [['/movement.html','/servers'],['/heatmap.html','/servers'],['/players.html','/servers'],['/tracker.html','/servers'],['/link-survivor.html','/'],['/tribe.html','/'],['/assets/share.png','/assets/share.jpg']]) {
    const res = await handle(request(path), env); assert.equal(res.status, 302, path); assert.equal(res.headers.get('Location'), destination);
  }
  for (const path of ['/','/servers','/mods','/meet-the-players']) {
    const res=await handle(request(path),env);assert.match(res.headers.get('Content-Security-Policy')||'', /script-src 'self'/);
  }
});
test('source files, unreviewed APIs and arbitrary proxy targets are not published', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  for (const path of ['/_worker.js', '/rexy-ai.js', '/rexy_entities.json', '/tests/routing.test.mjs', '/wrangler.jsonc',
    '/.github/workflows/routing-ci.yml', '/unknown.html', '/api/heatmap', '/api/tracker', '/api/players',
    '/api/player-profiles/admin', '/control/api/actions/execute', '/api/status/primal']) {
    const res = await handle(request(path), env); assert.equal(res.status, 404, path); noCache(res);
  }
  for (const path of ['/data/site.json', '/data/faq.json', '/tools/build-pages.mjs', '/404.html', '/servers/unknown', '/mods/1', '/assets/maps/', '/assets/hero/', '/assets/maps/dragontopia.svg', '/assets/maps/dragontopia.png', '/assets/icon.svg'])
    assert.equal((await handle(request(path), env)).status, 404, path);
  // A person following a bad link gets a page, still with status 404.
  const lost = await handle(request('/servers/unknown', { headers: { Accept: 'text/html' } }), env);
  assert.equal(lost.status, 404); assert.equal(await lost.text(), 'asset:/404.html'); noCache(lost);
  assert.match(lost.headers.get('Content-Security-Policy'), /script-src 'self'/);
});
test('encoded paths and overlong requests fail before upstream access', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  for (const path of ['/control/%61pi/me', '/control//api/me', '/api/status?' + 'x'.repeat(8300)]) assert.equal((await handle(request(path), env)).status, 400);
});
test('only intended methods are accepted, including admin aliases', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  for (const path of ['/admin', '/admin.html', '/control', '/control/login', '/api/status']) assert.equal((await handle(request(path, { method: 'POST' }), env)).status, 405);
  assert.equal((await handle(request('/control/api/logout'), env)).status, 405);
  assert.equal((await handle(request('/control/api/me', { method: 'OPTIONS' }), env)).status, 405);
});
test('preview and foreign origins cannot start or reuse production OAuth', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  for (const origin of ['https://preview.adult-asa-website.pages.dev', 'https://evil.invalid', 'http://adult-asa.org']) {
    assert.equal((await handle(request('/control/login', { headers }, origin), env)).status, 403);
    assert.equal((await handle(request('/control/api/me', { headers }, origin), env)).status, 403);
  }
});
test('OAuth redirect is forwarded without following it and keeps state cookie', async () => {
  let called = 0;
  const handle = createHandler({ fetchImpl: async (url, opts) => {
    called++; assert.equal(url, BACKEND + '/control/login'); assert.equal(opts.redirect, 'manual');
    return new Response(null, { status: 302, headers: { Location: authURL, 'Set-Cookie': '__Host-rexy_oauth=' + nonce + '; Path=/; HttpOnly; Secure; SameSite=Lax' } });
  } });
  const res = await handle(request('/control/login'), env); assert.equal(called, 1); assert.equal(res.status, 302);
  assert.equal(new URL(res.headers.get('Location')).origin, 'https://discord.com'); assert.equal(res.headers.getSetCookie().length, 1); noCache(res);
});
test('dangerous and misconfigured OAuth redirects fail closed', async () => {
  for (const location of ['https://evil.invalid/', '//evil.invalid/control/', '/control/?next=evil',
    authURL.replace('scope=identify', 'scope=identify+email'), authURL.replace('1450621944360603820', '111111111111111111')]) {
    const handle = createHandler({ fetchImpl: async () => new Response(null, { status: 302, headers: { Location: location } }) });
    assert.equal((await handle(request('/control/login'), env)).status, 502, location);
  }
});
test('callback carries its exact code and state only to the fixed backend', async () => {
  const query = '?state=' + nonce + '&code=fixture-code';
  const handle = createHandler({ fetchImpl: async (url, opts) => {
    assert.equal(url, BACKEND + '/control/oauth/callback' + query); assert.equal(opts.headers.get('Cookie'), '__Host-rexy_oauth=' + nonce);
    return new Response('Authentication rejected', { status: 403, headers: { 'Content-Type': 'text/plain' } });
  } });
  assert.equal((await handle(request('/control/oauth/callback' + query, { headers: { Cookie: '__Host-rexy_oauth=' + nonce } }), env)).status, 403);
});
test('extra/duplicate callback parameters and redirect injection rejected', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  for (const path of ['/control/login?redirect_uri=https://evil.invalid', '/control/oauth/callback?state=a&state=b',
    '/control/oauth/callback?next=https://evil.invalid', '/api/status?upstream=https://evil.invalid']) assert.equal((await handle(request(path), env)).status, 400);
});
test('only valid dedicated cookies cross the origin boundary', () => {
  assert.equal(forwardedCookies('other=secret; __Host-rexy_console=' + nonce + '; irrelevant=yes'), '__Host-rexy_console=' + nonce);
  assert.equal(forwardedCookies('__Host-rexy_console=malformed'), '');
  assert.throws(() => forwardedCookies('__Host-rexy_console=' + nonce + '; __Host-rexy_console=' + nonce));
  assert.throws(() => forwardedCookies('x'.repeat(4097)));
});
test('privileged caller-supplied headers are stripped', async () => {
  const handle = createHandler({ fetchImpl: async (_, opts) => {
    for (const name of ['Authorization', 'X-User-Id', 'X-Admin', 'X-Forwarded-Host', 'X-Forwarded-For', 'Host']) assert.equal(opts.headers.get(name), null, name);
    assert.equal(opts.headers.get('Cookie'), headers.Cookie); return json({ error: 'NOT_AUTHENTICATED' }, 401);
  } });
  const res = await handle(request('/control/api/me', { headers: { ...headers, Authorization: 'Bearer fake', 'X-Admin': 'true', 'X-User-Id': 'owner', 'X-Forwarded-Host': 'evil.invalid' } }), env);
  assert.equal(res.status, 401); noCache(res);
});
test('backend authorization result, not cookie presence, grants or denies access', async () => {
  const handle = createHandler({ fetchImpl: async () => json({ error: 'NOT_AUTHENTICATED' }, 401) });
  assert.equal((await handle(request('/control/api/overview', { headers }), env)).status, 401);
});
test('multiple callback Set-Cookie headers survive separately including Expires comma', async () => {
  const h = new Headers({ Location: '/control/' });
  h.append('Set-Cookie', '__Host-rexy_oauth=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax');
  h.append('Set-Cookie', '__Host-rexy_console=' + nonce + '; Path=/; HttpOnly; Secure; SameSite=Lax');
  const handle = createHandler({ fetchImpl: async () => new Response(null, { status: 303, headers: h }) });
  const res = await handle(request('/control/oauth/callback'), env);
  assert.equal(res.status, 303); assert.equal(res.headers.getSetCookie().length, 2); noCache(res);
});
test('cookies with widened domain or missing protections rejected', async () => {
  for (const attr of ['Path=/; HttpOnly; SameSite=Lax', 'Path=/; Secure; SameSite=Lax',
    'Path=/; Secure; HttpOnly; SameSite=Lax; Domain=adult-asa.org']) {
    const handle = createHandler({ fetchImpl: async () => new Response(null, { status: 302, headers: { Location: '/control/', 'Set-Cookie': '__Host-rexy_console=' + nonce + '; ' + attr } }) });
    assert.equal((await handle(request('/control/login'), env)).status, 502);
  }
});
test('logout validates Origin and CSRF header before forwarding', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  for (const h of [{}, { ...headers, Origin: 'https://evil.invalid' }, { ...headers, 'X-CSRF-Token': '' }]) {
    assert.equal((await handle(request('/control/api/logout', { method: 'POST', headers: h, body: '{}' }), env)).status, 403);
  }
});
test('logout preserves exact Origin and CSRF for backend session-bound validation', async () => {
  const handle = createHandler({ fetchImpl: async (url, opts) => {
    assert.equal(url, BACKEND + '/control/api/logout'); assert.equal(opts.method, 'POST');
    assert.equal(opts.headers.get('Origin'), CANONICAL); assert.equal(opts.headers.get('X-CSRF-Token'), nonce);
    assert.equal(new TextDecoder().decode(opts.body), '{}'); return new Response(null, { status: 204 });
  } });
  const res = await handle(request('/control/api/logout', { method: 'POST', headers, body: '{}' }), env);
  assert.equal(res.status, 204); assert.equal(await res.text(), ''); noCache(res);
});
test('oversized logout bodies are rejected without upstream access', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  assert.equal((await handle(request('/control/api/logout', { method: 'POST', headers, body: 'x'.repeat(1025) }), env)).status, 502);
});
test('public status is one small Adult ASA answer without private fields or forwarded cookies', async () => {
  const urls = [];
  const handle = createHandler({ now: () => readAt + 60000, fetchImpl: async (url, opts) => {
    urls.push(url); assert.equal(opts.headers.get('Cookie'), null); assert.equal(opts.headers.get('Authorization'), null); return json(sample);
  } });
  const res = await handle(request('/api/status', { headers }), env); const raw = await res.text();
  assert.equal(res.status, 200); noCache(res);
  for (const value of ['not-for-public', 'private-id', 'internal.invalid', 'do-not-forward', 'playerNames', 'playerDetails', 'rcon', 'nitrado', '94.29', '999']) assert.ok(!raw.includes(value), value);
  const body = JSON.parse(raw);
  assert.deepEqual(Object.keys(body), ['cluster', 'updatedAt', 'fetchedAt', 'freshness', 'mapsKnown', 'totalPlayers', 'maps']);
  assert.deepEqual(body.maps.map(map => map.key), MAP_KEYS);
  for (const map of body.maps) assert.deepEqual(Object.keys(map), ['key', 'responding', 'players', 'names']);
  assert.deepEqual(body.maps.map(map => map.names.length), body.maps.map(map => map.players));
  assert.equal(body.cluster, 'adultasa'); assert.equal(body.freshness, 'fresh');
  assert.equal(body.mapsKnown, 12); assert.equal(body.totalPlayers, 12);
  assert.deepEqual(urls, [BACKEND + '/api/status']);
});
test('retired Legacy and Limited status answer 410 without contacting the bot service', async () => {
  const handle = createHandler({ fetchImpl: failFetch });
  for (const path of ['/api/status/legacy', '/api/status/limited']) {
    const res = await handle(request(path), env); assert.equal(res.status, 410, path); noCache(res);
  }
});
test('a response from any other cluster fails closed', async () => {
  for (const cluster of ['legacy', 'limited', 'primal', '', undefined]) {
    const handle = createHandler({ fetchImpl: async () => json({ ...sample, cluster }) });
    assert.equal((await handle(request('/api/status'), env)).status, 502, String(cluster));
  }
});
test('age boundaries, missing and future times decide freshness', () => {
  for (const [age, freshness] of [[-31, 'unknown'], [-30, 'fresh'], [0, 'fresh'], [179, 'fresh'], [180, 'stale'], [181, 'stale']])
    assert.equal(projectStatus(sample, readAt + age * 1000).freshness, freshness, age + ' seconds');
  for (const updatedAt of [null, 'invalid', '2040-01-01T00:00:00Z']) {
    const result = projectStatus({ ...sample, updatedAt }, readAt);
    assert.equal(result.updatedAt, null); assert.equal(result.freshness, 'unknown'); assert.equal(result.totalPlayers, null); assert.equal(result.mapsKnown, 0);
  }
});
test('every known name for a map resolves to it, and near misses do not', () => {
  const only = value => projectStatus(feed([value]), readAt).maps.filter(map => map.responding !== null).map(map => map.key);
  for (const [name, key] of [['SE', 'scorched-earth'], ['se ', 'scorched-earth'], ['Scorched Earth', 'scorched-earth'], ['Genesis', 'genesis-1'],
    ['Genesis 1', 'genesis-1'], ['Center', 'center'], ['The Center', 'center'], ['the island', 'island']]) assert.deepEqual(only(row(name)), [key], name);
  assert.deepEqual(only(row('x', 0, { name: 'Dragontopia_WP' })), ['dragontopia']);
  for (const name of ['Genesis 2', 'Club ARK', 'Season', 'The Island 2', '']) assert.deepEqual(only(row(name)), [], name);
  assert.deepEqual(only(row('Ragnarok', 0, { map: 'Ragnarok_WP' })), ['ragnarok']);
  assert.deepEqual(only(row('Ragnarok', 0, { map: 'Valguero_WP' })), [], 'conflicting name and map');
});
test('a failed, duplicate or impossible reading is unknown and never zero', () => {
  const read = (...rows) => projectStatus(feed(rows), readAt);
  const island = result => result.maps.find(map => map.key === 'island');
  assert.deepEqual(island(read(row('The Island', 0))), { key: 'island', responding: true, players: 0, names: [] });
  assert.deepEqual(island(read(row('The Island', 0, { namesReliable: false }))), { key: 'island', responding: true, players: null, names: [] });
  assert.deepEqual(island(read(row('The Island', 0, { online: false, source: 'offline' }))), { key: 'island', responding: null, players: null, names: [] });
  assert.deepEqual(island(read(row('The Island', 0, { online: false, source: 'nitrado-offline' }))), { key: 'island', responding: false, players: null, names: [] });
  assert.deepEqual(island(read(row('The Island', 3), row('The Island', 4))), { key: 'island', responding: null, players: null, names: [] });
  for (const players of [-1, 1.5, '4', null, 21]) assert.equal(island(read(row('The Island', players))).players, null, String(players));
  assert.equal(island(read(row('The Island', 24, { maxPlayers: 26 }))).players, 24, 'a raised slot limit is respected');
  assert.equal(island(read(row('The Island', 500, { maxPlayers: 9999 }))).players, null);
  assert.equal(island(read()).players, null);
  assert.equal(read().totalPlayers, null);
});
test('names are listed only with a confirmed count, and an ID or address is never shown as a name', () => {
  const island = (players, extra) => projectStatus(feed([row('The Island', players, extra)]), readAt).maps[0];
  const mixed = island(6, { playerNames: ['zed', ' Amy ', '12345678901234567', '10.1.2.3', 'EOS_abc', '<b>x</b>'] });
  assert.equal(mixed.players, 6); assert.deepEqual(mixed.names, ['Amy', 'zed']);
  for (const extra of [{ namesReliable: false }, { online: false }, { playerNames: null }, { playerNames: [7, {}] }]) assert.deepEqual(island(2, extra).names, []);
});
test('a partial total counts only the maps that were read', () => {
  const servers = sample.servers.map((value, i) => i < 2 ? { ...value, online: false, players: 0, namesReliable: false, source: 'offline' } : value);
  const result = projectStatus({ ...sample, servers }, readAt);
  assert.equal(result.mapsKnown, 10); assert.equal(result.totalPlayers, 11);
});
test('malformed JSON, HTML fallbacks and oversized provider responses rejected', async () => {
  for (const res of [new Response('<html>homepage</html>', { headers: { 'Content-Type': 'text/html' } }),
    new Response('{', { headers: { 'Content-Type': 'application/json' } }), json({ ...sample, servers: [] }, 429),
    new Response('x'.repeat(1024 * 1024 + 1), { headers: { 'Content-Type': 'application/json' } })]) {
    const handle = createHandler({ fetchImpl: async () => res }); assert.equal((await handle(request('/api/status'), env)).status, 502);
  }
});
test('private API HTML fallback is never returned as authenticated JSON', async () => {
  const handle = createHandler({ fetchImpl: async () => new Response('<html>home</html>') });
  assert.equal((await handle(request('/control/api/me'), env)).status, 502);
});
test('network errors and timeouts are bounded and reveal no provider internals', async () => {
  for (const fetchImpl of [async () => { throw Error('private provider stack'); }, async (_, opts) => new Promise((_, reject) => opts.signal.addEventListener('abort', () => reject(Error('timeout'))))]) {
    const handle = createHandler({ timeoutMs: 20, fetchImpl });
    const res = await handle(request('/control/api/me'), env); assert.equal(res.status, 502); assert.equal(await res.text(), '{"error":"UPSTREAM_UNAVAILABLE"}');
  }
});
test('slow response stream is cancelled at the request deadline', async () => {
  let cancelled = false;
  const handle = createHandler({ timeoutMs: 20, fetchImpl: async () => new Response(new ReadableStream({ cancel() { cancelled = true; } }), { headers: { 'Content-Type': 'application/json' } }) });
  assert.equal((await handle(request('/api/status'), env)).status, 502); assert.equal(cancelled, true);
});
test('HEAD requests are bodyless while preserving status and protections', async () => {
  const handle = createHandler({ fetchImpl: async () => json(sample) });
  const res = await handle(request('/api/status', { method: 'HEAD' }), env); assert.equal(res.status, 200); assert.equal(await res.text(), ''); noCache(res);
});
test('missing static binding is an explicit service error, not homepage fallback', async () => {
  assert.equal((await createHandler({ fetchImpl: failFetch })(request('/admin'), {})).status, 503);
});
test('gateway contains a real canonical Discord login and no password/localStorage mechanism', () => {
  const html = fs.readFileSync(new URL('../admin.html', import.meta.url), 'utf8');
  assert.match(html, /href="https:\/\/adult-asa.org\/control\/login"/);
  assert.doesNotMatch(html, /localStorage|type="password"|<script|client_secret/i);
});
test('Workers configuration invokes route guard before assets', () => {
  const cfg = JSON.parse(fs.readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  assert.equal(cfg.main, '_worker.js'); assert.equal(cfg.assets.run_worker_first, true); assert.equal(cfg.assets.binding, 'ASSETS');
  assert.equal(cfg.assets.not_found_handling, 'none');
});

test('Pages clean-URL asset redirects are resolved internally without route loops', async () => {
  let calls = [];
  const assets = { ASSETS: { fetch: async req => {
    const p = new URL(req.url).pathname; calls.push(p);
    if (p === '/admin.html') return new Response(null, {status: 308, headers: {Location: '/admin'}});
    return new Response('Login page', {headers: {'Content-Type':'text/html'}});
  } } };
  const res = await createHandler({fetchImpl:failFetch})(request('/admin'), assets);
  assert.equal(res.status, 200); assert.equal(await res.text(), 'Login page');
  assert.deepEqual(calls, ['/admin.html', '/admin']);
});
test('asset redirects cannot turn into arbitrary external requests', async () => {
  const assets = { ASSETS: { fetch: async () => new Response(null, {status: 302, headers: {Location: 'https://evil.invalid'}}) } };
  assert.equal((await createHandler({fetchImpl:failFetch})(request('/admin'), assets)).status, 502);
});

test('Discord RFC 9207 issuer is accepted and passed unchanged to the C0 callback', async () => {
  const query = '?code=fixture-code&state=' + nonce + '&iss=https%3A%2F%2Fdiscord.com';
  let calls = 0;
  const handle = createHandler({ fetchImpl: async (url, opts) => {
    calls++;
    assert.equal(url, BACKEND + '/control/oauth/callback' + query);
    assert.equal(opts.redirect, 'manual');
    assert.equal(opts.headers.get('Cookie'), '__Host-rexy_oauth=' + nonce);
    return new Response('Authentication rejected', { status: 403, headers: { 'Content-Type': 'text/plain' } });
  } });
  const response = await handle(request('/control/oauth/callback' + query, { headers: { Cookie: '__Host-rexy_oauth=' + nonce } }), env);
  assert.equal(response.status, 403);
  assert.equal(calls, 1);
  noCache(response);
});

test('OAuth error callback may also contain the exact Discord issuer', async () => {
  const query = '?error=access_denied&state=' + nonce + '&iss=https%3A%2F%2Fdiscord.com';
  let calls = 0;
  const handle = createHandler({ fetchImpl: async (url) => {
    calls++;
    assert.equal(url, BACKEND + '/control/oauth/callback' + query);
    return new Response('Authentication rejected', { status: 403, headers: { 'Content-Type': 'text/plain' } });
  } });
  const response = await handle(request('/control/oauth/callback' + query), env);
  assert.equal(response.status, 403);
  assert.equal(calls, 1);
});

test('unknown, spoofed, malformed and duplicate OAuth issuers are rejected before upstream', async () => {
  const base = '?code=fixture-code&state=' + nonce + '&iss=';
  const badIssuers = [
    'https://evil.invalid', 'http://discord.com', 'https://discord.com/',
    'https://discord.com.evil.invalid', 'https://discord.com@evil.invalid',
    'https://DISCORD.com', 'https://discord.com?extra=1', '',
    'https://discord.com\nadmin',
  ];
  const handle = createHandler({ fetchImpl: failFetch });
  for (const issuer of badIssuers) {
    const path = '/control/oauth/callback' + base + encodeURIComponent(issuer);
    assert.equal((await handle(request(path), env)).status, 400, path);
  }
  const discord = encodeURIComponent('https://discord.com');
  for (const path of [
    '/control/oauth/callback' + base + discord + '&iss=' + discord,
    '/control/oauth/callback' + base + discord + '&unexpected=true',
    '/control/oauth/callback' + base + discord + '&state=' + nonce,
    '/control/login?iss=' + discord,
    '/control/api/me?iss=' + discord,
    '/api/status?iss=' + discord,
  ]) {
    assert.equal((await handle(request(path), env)).status, 400, path);
  }
});


test('all historic individual activity and player pages fail closed or redirect safely', async () => {
  const handle=createHandler({fetchImpl:failFetch});
  for(const path of ['/movement.html','/heatmap.html','/profile.html','/profile.fixed.html','/staff.html','/staff-whitelist.html','/boss-roles.html']) {
    const res=await handle(request(path),env);assert.equal(res.status,302,path);
    assert.ok(['/', '/servers','/admin'].includes(res.headers.get('Location')));
  }
  for(const path of ['/api/movement','/api/players','/api/heatmap','/api/history','/api/staff','/api/admin','/control/api/actions','/control/moderation']) {
    const res=await handle(request(path),env);assert.equal(res.status,404,path);
  }
});

test('Beacon status and services use exact private path, never a public status fallback', async () => {
  for (const path of ['/control/api/beacon/status','/control/api/beacon/services']) {
    let seen=0;
    const handle=createHandler({ fetchImpl:async(url,opts)=>{
      seen++;assert.equal(url,BACKEND+path);assert.equal(opts.method,'GET');
      assert.equal(opts.headers.get('Cookie'),headers.Cookie);
      assert.equal(opts.headers.get('Authorization'),null);
      return json({error:'NOT_AUTHENTICATED'},401);
    }});
    const response=await handle(request(path,{headers}),env);
    assert.equal(response.status,401);
    assert.equal((await response.json()).error,'NOT_AUTHENTICATED');
    assert.equal(seen,1);noCache(response);
  }
});
test('Beacon device start/poll require secure canonical CSRF and application/json', async () => {
  const handle=createHandler({fetchImpl:failFetch});
  for(const path of ['/control/api/beacon/start','/control/api/beacon/poll']){
    for(const changes of [
      {Origin:'https://evil.invalid'},
      {'X-CSRF-Token':'wrong'},
      {'X-CSRF-Token':''},
      {'Content-Type':'text/plain'},
      {'Content-Type':''},
    ]){
      const res=await handle(request(path,{method:'POST',headers:{...headers,...changes},body:'{}'}),env);
      assert.equal(res.status,403,path+JSON.stringify(changes));
    }
    assert.equal((await handle(request(path),env)).status,405);
    assert.equal((await handle(request(path,{method:'PUT',headers,body:'{}'}),env)).status,405);
  }
});
test('Beacon POST forwards only canonical owner cookie, Origin, CSRF and sanitized JSON', async () => {
  for(const path of ['/control/api/beacon/start','/control/api/beacon/poll']){
    let count=0;
    const handle=createHandler({fetchImpl:async(url,opts)=>{
      count++;assert.equal(url,BACKEND+path);assert.equal(opts.method,'POST');
      assert.equal(opts.headers.get('Origin'),CANONICAL);
      assert.equal(opts.headers.get('X-CSRF-Token'),nonce);
      assert.equal(opts.headers.get('Cookie'),headers.Cookie);
      assert.equal(opts.headers.get('Content-Type'),'application/json');
      for(const key of ['Authorization','X-User-Id','X-Admin','X-Forwarded-Host','X-Forwarded-For','Host'])
        assert.equal(opts.headers.get(key),null,key);
      assert.equal(new TextDecoder().decode(opts.body),'{}');
      return json({state:'DISABLED',readOnly:true},503);
    }});
    const res=await handle(request(path,{method:'POST',headers:{...headers,Authorization:'Bearer injected','X-User-Id':'owner','X-Admin':'true'},body:'{}'}),env);
    assert.equal(res.status,503);
    assert.equal((await res.json()).state,'DISABLED');
    assert.equal(count,1);noCache(res);
  }
});
test('Beacon request body over limit fails before provider access', async () => {
  const handle=createHandler({fetchImpl:failFetch});
  for(const path of ['/control/api/beacon/start','/control/api/beacon/poll']){
    const res=await handle(request(path,{method:'POST',headers,body:'x'.repeat(1025)}),env);
    assert.equal(res.status,502);noCache(res);
  }
});
test('Beacon private responses remain JSON and never leak HTML fallback',async()=>{
  const handle=createHandler({fetchImpl:async()=>new Response('<html>public homepage</html>',{status:200,headers:{'Content-Type':'text/html'}})});
  assert.equal((await handle(request('/control/api/beacon/services',{headers}),env)).status,502);
});
test('Cloudflare preview cannot start Beacon authorization or read private service UUIDs',async()=>{
  const handle=createHandler({fetchImpl:failFetch});
  for(const path of ['/control/api/beacon/status','/control/api/beacon/services','/control/api/beacon/start','/control/api/beacon/poll']){
    const opts=path.endsWith('start')||path.endsWith('poll')?{method:'POST',headers,body:'{}'}:{headers};
    const res=await handle(request(path,opts,'https://preview.adult-asa-website.pages.dev'),env);
    assert.equal(res.status,403);
  }
});
test('Unknown Beacon and game operations are not reverse proxied',async()=>{
  const handle=createHandler({fetchImpl:failFetch});
  for(const path of ['/control/api/beacon/revoke','/control/api/beacon/write','/control/api/beacon/kick','/control/api/beacon/servers/1','/control/api/rcon','/api/movement','/api/heatmap']){
    assert.equal((await handle(request(path),env)).status,404,path);
  }
});

test('Meet the Players remains public but cannot proxy raw individual game history',async()=>{
  const handle=createHandler({fetchImpl:failFetch});
  const page=await handle(request('/meet-the-players'),env);
  assert.equal(page.status,200);
  assert.equal(await page.text(),'asset:/meet-the-players.html');
  assert.match(page.headers.get('Content-Security-Policy'),/script-src 'self'/);
  noCache(page);
  for(const path of ['/api/players','/api/movement','/api/player-profiles/admin','/api/heatmap','/api/tracker',
    '/assets/private-player-log.json','/players','/players?id=hidden']){
    const result=await handle(request(path),env);
    assert.equal(result.status,404,path);
  }
  const archived=await handle(request('/players.html'),env);
  assert.equal(archived.status,302);
  assert.equal(archived.headers.get('Location'),'/servers');
  const post=await handle(request('/meet-the-players',{method:'POST'}),env);
  assert.equal(post.status,405);
});
