import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=new URL('../',import.meta.url);
const read=(file)=>fs.readFileSync(new URL(file,root),'utf8');
const pages=['index.html','servers.html','mods.html','meet-the-players.html','playtime.html'];
const MAP_NAMES=['The Island','Scorched Earth','Aberration','Extinction','Lost Colony','Ragnarok','Valguero','The Center','Astraeos','Genesis 1','Bjarnheim','Dragontopia'];
const css=read('assets/site.css'),js=read('assets/site.js'),worker=read('_worker.js');
const siteLinks=(html)=>[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(x=>x[1]);

test('public pages use the same accessible, standalone navigation and stylesheet',()=>{
  for(const page of pages){const html=read(page);
    assert.match(html,/<!doctype html>/i);assert.match(html,/lang="en"/);
    assert.match(html,/href="\/assets\/site.css"/);assert.match(html,/src="\/assets\/site.js"/);
    assert.match(html,/href="\/admin"/);assert.match(html,/href="\/servers"/);
    assert.match(html,/href="\/mods"/);assert.match(html,/Skip to content/);
    assert.match(html,/aria-label="Primary navigation"/);
    assert.doesNotMatch(html,/localStorage|type="password"|onclick=|onload=/i);
    for(const url of siteLinks(html))if(url.startsWith('/')){
      const clean=url.split('?')[0].split('#')[0];if(['','/','/admin','/servers','/mods','/meet-the-players','/playtime'].includes(clean))continue;
      assert.ok(fs.existsSync(new URL('.'+clean,root)),page+' references missing asset '+clean);
    }
  }
});
test('no unused pages or individual movements are linked from published navigation',()=>{
  for(const page of pages){const html=read(page);
    assert.doesNotMatch(html,/href="\/(?:heatmap|movement|players|profile|tracker|staff|link-survivor|boss-roles|tribe)(?:\.html)?"/);
    assert.doesNotMatch(html,/Primal Chaos|All Systems Online|7 \/ 7 Admin Tools/i);
  }
});
test('live public JS accesses only approved aggregate status and archived source library',()=>{
  assert.equal(js.match(/fetch\(/g).length,2);
  assert.match(js,/fetch\('\/api\/status',/);
  assert.match(js,/fetch\('\/assets\/mod-catalog\.json'/);
  assert.doesNotMatch(js,/fetch\([^)]*\/api\/(?:heatmap|players|movement|tracker|sessions)/);
  assert.doesNotMatch(js,/localStorage|sessionStorage|document\.cookie|innerHTML|eval\(/);
  assert.match(js,/textContent/);assert.match(js,/Last reported/);assert.match(js,/Live count unavailable right now/);
});
test('legacy private-source paths are excluded from the asset bundle and Worker',()=>{
  const ignore=read('.assetsignore');
  for(const x of ['movement.html','heatmap.html','players.html','rexy-ai.js','shared-nav.js'])assert.match(ignore,new RegExp(x.replaceAll('.','\\.')));
  assert.match(worker,/LEGACY_REDIRECTS/);assert.match(worker,/PUBLIC_FILES/);
  assert.match(worker,/\/assets\/site\.js/);assert.match(worker,/\/servers\.html/);
  assert.match(worker,/function validQuery/);assert.match(worker,/value !== 'https:\/\/discord\.com'/);
  assert.match(worker,/default-src 'none'; script-src 'self'/);
});
test('mod library separates historical research from installed/runtime verification',()=>{
  const html=read('mods.html');assert.match(html,/not a live installed-mod list/);
  assert.match(html,/August 7, 2026/);assert.match(html,/October 8, 2026/);
  assert.match(js,/listedLegacyOn/);assert.match(js,/in-game loading still unverified/);
});
test('CSP allows only first-party assets and never permits credentialed CORS',()=>{
  assert.doesNotMatch(worker,/Access-Control-Allow-Origin', '\*'/);
  assert.match(worker,/headers\.set\('Content-Security-Policy', PUBLIC_CSP\)/);
  assert.match(worker,/img-src 'self' data:/);
  assert.doesNotMatch(read('index.html'),/<script[^>]+src="https?:/);
});
test('public pages state the current maps, rates and yearly wipe',()=>{
  const home=read('index.html'),servers=read('servers.html');
  for(const fact of ['2× XP','5× harvesting','6× taming','200× baby growth','one full wipe every November','6 AM Central'])assert.ok(home.includes(fact),fact);
  for(const name of MAP_NAMES)assert.ok(home.includes(name),name);
  for(const page of [...pages,'recovery.html','admin.html'])assert.doesNotMatch(read(page),/no scheduled (?:full )?wipes|15 maps/i,page);
  for(const page of [home,servers])assert.doesNotMatch(page,/Legacy|Limited/);
  assert.match(servers,/Unknown ≠ empty/);assert.match(servers,/not a historical movement tracker/);
});
test('page, Worker and help form list the same 12 maps',()=>{
  const pageMaps=[...js.matchAll(/\['([a-z0-9-]+)','([^']+)',(\d+)\]/g)].map(x=>[x[1],x[2],Number(x[3])]);
  const workerMaps=[...worker.matchAll(/^  \['([a-z0-9-]+)', (\d+), \[/gm)].map(x=>[x[1],Number(x[2])]);
  assert.deepEqual(pageMaps.map(x=>x[1]),MAP_NAMES);
  assert.deepEqual(pageMaps.map(x=>[x[0],x[2]]),workerMaps);
  assert.equal(pageMaps.reduce((sum,x)=>sum+x[2],0),270);
  const form=read('recovery.html').match(/<select id="map-choice"[\s\S]*?<\/select>/)[0];
  assert.deepEqual([...form.matchAll(/<option[^>]*>([^<]+)</g)].map(x=>x[1]),[...MAP_NAMES,'Not sure']);
  // Staff tools compare these two values exactly.
  assert.match(form,/value="Genesis">Genesis 1</);assert.match(form,/value="Unknown">Not sure</);
  assert.doesNotMatch(read('recovery.html'),/cluster-choice/);assert.match(read('assets/recovery.js'),/cluster:'unknown'/);
});
test('Meet the Players hero says Stories without surveillance tagline',()=>{
  const html=read('meet-the-players.html');
  assert.match(html,/<span>Stories<\/span>/);
  assert.doesNotMatch(html,/Stories, not surveillance/i);
});
test('Meet the Players public game-history search is linked and its raw legacy history is blocked',()=>{
  for(const page of pages)assert.match(read(page),/href="\/meet-the-players"/);
  const h=read('meet-the-players.html'),p=read('assets/players.js');
  assert.match(h,/player-directory/);
  assert.match(h,/\/assets\/players\.js/);
  assert.match(h,/\/assets\/players\.css/);
  assert.match(h,/id="player-load-more"/);
  assert.doesNotMatch(h,/approved profile|Stories, not surveillance|player consent/i);
  assert.match(h,/<span>Stories<\/span>/);
  assert.match(worker,/\/meet-the-players\.html/);
  assert.match(read('sitemap.xml'),/\/meet-the-players/);
  assert.match(read('servers.html'),/For recorded in-game player sessions/);
  assert.match(read('.assetsignore'),/^players\.html$/m);
  assert.match(p,/\/api\/community\/players/);
  assert.doesNotMatch(p,/fetch\(['"]\/api\/players/);
  assert.match(worker,/const COMMUNITY_ROUTES = new Set/);
});
