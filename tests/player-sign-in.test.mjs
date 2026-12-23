// Get Help: a player connects Discord first, and only that account goes on the report.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createHandler, BACKEND, CANONICAL } from '../_worker.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const random = 'a'.repeat(43), staff = 's'.repeat(43), player = 'p'.repeat(43);
const REPORT = '/control/api/recovery/requests/public', DISCONNECT = '/control/api/report/disconnect';
const env = { ASSETS: { fetch: () => { throw Error('no page expected'); } } };
const json = (value, status = 200, headers = {}) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json', ...headers } });
const go = (location, cookie) => new Response(null, { status: 303, headers: { Location: location, ...(cookie && { 'Set-Cookie': cookie }) } });
const ask = (upstream, path, options = {}, origin = CANONICAL) => {
  const seen = [];
  const handle = createHandler({ fetchImpl: async (url, sent) => { seen.push({ url, ...sent }); return upstream(); } });
  return handle(new Request(origin + path, options), env).then(res => ({ res, seen }));
};
const post = (body = '{}', headers = {}) => ({ method: 'POST', body, headers: { Origin: CANONICAL, 'Content-Type': 'application/json', 'X-CSRF-Token': random, ...headers } });
const bothCookies = { Cookie: `__Host-rexy_console=${staff}; __Host-asa_report=${player}; other=x` };
const authorize = (change = {}) => 'https://discord.com/oauth2/authorize?' + new URLSearchParams({ response_type: 'code',
  client_id: '1450621944360603820', scope: 'identify', redirect_uri: CANONICAL + '/control/report/callback', state: random,
  code_challenge: random, code_challenge_method: 'S256', prompt: 'consent', ...change });

test('player and staff cookies never reach each other’s routes', async () => {
  for (const [path, options, cookie] of [
    ['/control/api/report/me', { headers: bothCookies }, '__Host-asa_report=' + player],
    [REPORT, post('{}', bothCookies), '__Host-asa_report=' + player],
    [DISCONNECT, post('{}', bothCookies), '__Host-asa_report=' + player],
    ['/control/api/me', { headers: bothCookies }, '__Host-rexy_console=' + staff],
    ['/control/api/recovery/requests', { headers: bothCookies }, '__Host-rexy_console=' + staff],
  ]) {
    const { res, seen } = await ask(() => json({}), path, options);
    assert.equal(seen[0].headers.get('Cookie'), cookie, path);
    assert.equal(res.headers.get('CDN-Cache-Control'), 'no-store', path);
  }
  const cookieFor = name => `${name}=${random}; Path=/; HttpOnly; Secure; SameSite=Lax`;
  assert.equal((await ask(() => json({}, 200, { 'Set-Cookie': cookieFor('__Host-rexy_console') }), '/control/api/report/me')).res.status, 502);
  assert.equal((await ask(() => json({}, 200, { 'Set-Cookie': cookieFor('__Host-asa_report') }), '/control/api/me')).res.status, 502);
});
test('reports and disconnecting need this site and the session’s proof', async () => {
  for (const path of [REPORT, DISCONNECT]) {
    for (const bad of [{ 'X-CSRF-Token': '' }, { 'X-CSRF-Token': 'short' }, { Origin: 'https://evil.invalid' }, { 'Content-Type': 'text/plain' }]) {
      const { res, seen } = await ask(() => json({}), path, post('{}', bad));
      assert.equal(res.status, 403); assert.equal(seen.length, 0);
    }
    const { seen } = await ask(() => json({}), path, post());
    assert.equal(seen[0].url, BACKEND + path); assert.equal(seen[0].headers.get('X-CSRF-Token'), random);
    assert.equal((await ask(() => json({}), path)).res.status, 405);
  }
});
test('a full 800-character report fits in any alphabet, and nothing much bigger does', async () => {
  const body = JSON.stringify({ survivorName: '恐'.repeat(80), description: '恐'.repeat(800), cluster: 'adultasa', map: 'Scorched Earth', website: '' });
  const { seen } = await ask(() => json({}, 201), REPORT, post(body));
  assert.equal(new TextDecoder().decode(seen[0].body), body);
  assert.equal((await ask(() => json({}), REPORT, post('x'.repeat(4097)))).res.status, 502);
});
test('Connect Discord goes only to Discord’s sign-in page with exactly our settings', async () => {
  const { res } = await ask(() => go(authorize(), `__Host-asa_report_oauth=${random}; Max-Age=600; Path=/; HttpOnly; Secure; SameSite=Lax`), '/control/report/connect');
  assert.equal(res.status, 303); assert.equal(res.headers.get('Location'), authorize()); assert.equal(res.headers.getSetCookie().length, 1);
  for (const location of [authorize({ scope: 'identify email' }), authorize({ redirect_uri: CANONICAL + '/control/oauth/callback' }), authorize({ client_id: '1'.repeat(19) }),
    authorize({ code_challenge_method: 'plain' }), authorize({ state: 'short' }), authorize({ extra: '1' }), authorize().replace('discord.com', 'discord.com.evil.invalid'),
    'https://evil.invalid/', '/control/', '/recovery#something-else', '/recovery?next=evil']) {
    const { res } = await ask(() => go(location), '/control/report/connect');
    assert.equal(res.headers.get('Location'), '/recovery#unavailable', location);
  }
  // The staff sign-in does not accept the player's settings, nor may it send staff to the player page.
  for (const location of [authorize(), '/recovery']) assert.equal((await ask(() => go(location), '/control/login')).res.status, 502, location);
});
test('coming back from Discord always lands on the Get Help page', async () => {
  const back = `/control/report/callback?state=${random}&code=made-up-code`;
  for (const place of ['/recovery', '/recovery#not-connected', '/recovery#unavailable']) {
    const { res, seen } = await ask(() => go(place), back, { headers: { Cookie: `__Host-asa_report_oauth=${player}; __Host-rexy_oauth=${staff}` } });
    assert.equal(res.headers.get('Location'), place);
    assert.equal(seen[0].url, BACKEND + back); assert.equal(seen[0].headers.get('Cookie'), '__Host-asa_report_oauth=' + player);
  }
  // An older service, a failing one or the wrong site address: a page with a way to reach staff, not an error code.
  for (const upstream of [() => new Response('Cannot GET', { status: 404 }), () => json({}, 503), () => { throw Error('down'); }])
    assert.equal((await ask(upstream, '/control/report/connect')).res.headers.get('Location'), '/recovery#unavailable');
  assert.equal((await ask(() => json({}), '/control/report/connect', {}, 'https://preview.example.pages.dev')).res.headers.get('Location'), '/recovery#unavailable');
  assert.equal((await ask(() => json({}), '/control/report/callback?next=evil')).res.status, 400);
  assert.equal((await ask(() => json({}), '/control/report/connect?redirect_uri=evil')).res.status, 400);
});
test('the form has no place to type a Discord name and starts with Send off', () => {
  const html = read('recovery.html');
  assert.doesNotMatch(html, /discord-contact|name="contact"|Your Discord username/);
  assert.match(html, /<a class="btn" id="discord-connect" href="\/control\/report\/connect">Connect Discord<\/a>/);
  assert.match(html, /id="recovery-submit"[^>]* disabled>/);
});

// The page script with just enough of a page around it.
async function form({ me, answer, typed = {} }) {
  const parts = {}, calls = [];
  const part = id => parts[id] ||= { id, value: { 'survivor-name': 'Test Survivor', 'map-choice': 'Ragnarok', description: 'A made-up loss, two\nlines long', website: '', ...typed }[id] || '',
    dataset: {}, options: [], textContent: '', on: {}, addEventListener(name, run) { this.on[name] = run; }, focus() { parts.focused = id; }, reset() { parts.cleared = true; } };
  part('discord-status').textContent = 'Connect your Discord';
  const document = { getElementById: part, addEventListener() {} };
  runInNewContext(read('assets/recovery.js'), { document, window: {}, location: { search: '', hash: '', pathname: '/recovery' }, history: { replaceState() {} },
    URLSearchParams, AbortController, setTimeout, clearTimeout,
    fetch: async (url, options) => { calls.push({ url, ...options }); return url.endsWith('/me') ? me() : answer(); } });
  await new Promise(done => setTimeout(done, 5));
  return { parts, calls, send: () => part('recovery-request-form').on.submit({ preventDefault() {} }) };
}
const signedIn = () => json({ connected: true, username: 'robin.example', csrf: random });
test('a connected player’s report holds only what they typed, plus the proof', async () => {
  const f = await form({ me: signedIn, answer: () => json({ receipt: 'abcdef12' }, 201) });
  assert.equal(f.parts['discord-status'].textContent, 'Connected as @robin.example. Staff will use this account to follow up.');
  await f.send();
  const sent = f.calls.at(-1);
  assert.equal(sent.url, REPORT); assert.equal(sent.headers['X-CSRF-Token'], random); assert.equal(sent.credentials, 'same-origin');
  assert.deepEqual(JSON.parse(sent.body), { survivorName: 'Test Survivor', description: 'A made-up loss, two\nlines long', cluster: 'adultasa', map: 'Ragnarok', website: '' });
  assert.equal(f.parts['recovery-feedback'].textContent, 'Report saved. Your receipt is abcdef12. Keep it for follow-up.');
  assert.equal(f.parts.cleared, true);
});
test('without a connected account nothing is sent, and a failed send keeps the report', async () => {
  const out = await form({ me: () => json({ connected: false }) });
  assert.equal(out.parts['recovery-submit'].disabled, true); await out.send(); assert.equal(out.calls.length, 1);
  const down = await form({ me: () => { throw Error('down'); } });
  assert.match(down.parts['discord-status'].textContent, /couldn’t verify/); assert.equal(down.parts['discord-help'].hidden, false);
  for (const [answer, message] of [[() => json({}, 429), /several reports/], [() => json({}, 400), /Check your in-game name/], [() => json({}, 503), /couldn’t save/], [() => { throw Error('dropped'); }, /only saved once/], [() => json({}, 202), /couldn’t save/]]) {
    const f = await form({ me: signedIn, answer }); await f.send();
    assert.match(f.parts['recovery-feedback'].textContent, message); assert.equal(f.parts.cleared, undefined);
  }
  const ended = await form({ me: signedIn, answer: () => json({}, 401) }); await ended.send();
  assert.match(ended.parts['discord-status'].textContent, /isn’t connected/); assert.equal(ended.parts.focused, 'discord-status'); assert.equal(ended.parts.cleared, undefined);
});
