// Meet the players: what the page asks for, and how it words uncertain history.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {activityDescription} from '../assets/players.js';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const html=read('meet-the-players.html'),js=read('assets/players.js');

test('page has every part its script fills in and explains what the records are',()=>{
  for(const id of ['player-total-all','player-total-legacy','player-total-limited','player-search','player-cluster','directory-status','player-directory','player-load-more','player-retry','player-coverage'])
    assert.ok(html.includes(`id="${id}"`)&&js.includes(id),id);
  assert.match(html,/A profile is an in-game name, not a verified person/);
  assert.match(html,/Gaps stay blank/);
  assert.doesNotMatch(html,/surveillance|approved profile|player consent|Steam ID|EOS ID|AdminPassword/i);
});
test('only the public roster and history are requested, page by page',()=>{
  assert.match(js,/'\/api\/community\/players'/);assert.match(js,/'\/history'/);
  assert.match(js,/page:String\(nextPage\)/);assert.match(js,/nextPage>=data.totalPages/);
  assert.doesNotMatch(js,/['\"`]\/api\/(?:players|heatmap|movement|tracker)/);
  assert.match(js,/credentials:'omit'/);
  assert.doesNotMatch(js,/innerHTML|outerHTML|insertAdjacentHTML|eval\(|localStorage|sessionStorage|document\.cookie/);
});
test('totals come from the whole roster and the map filter reloads it',()=>{
  assert.match(js,/renderTotals\(data\.totals\)/);
  assert.match(js,/filter\.addEventListener\('change',\(\)=>load\(true\)\)/);
  assert.match(js,/filter\.value!=='all'/);
});
test('an empty Limited history is left out instead of shown as 0',()=>{
  assert.match(html,/<div hidden><dt>Seen on the retired Limited maps<\/dt>/);
  assert.match(js,/const limited=totals\.limited>0;/);
  assert.match(js,/filter\(m=>m\.firstObservedAt\)/);
});
test('moves say how we know, and never repeat fields we did not ask for',()=>{
  const move={type:'transfer',fromCluster:'legacy',fromMap:'Scorched Earth',toCluster:'limited',toMap:'Astraeos',inferred:true,
    occurredAt:'2026-10-20T15:00:00.000Z',rconPassword:'DO-NOT-RENDER',platformId:'DO-NOT-RENDER'};
  const text=activityDescription(move);
  assert.match(text,/^Moved from Scorched Earth to Astraeos \(retired Limited map\), /);
  assert.match(text,/worked out from sessions/);assert.doesNotMatch(text,/DO-NOT-RENDER/);
  assert.match(activityDescription({...move,inferred:false}),/same name seen on both maps/);
  assert.match(activityDescription({type:'session',cluster:'legacy',map:'Scorched Earth',durationMinutes:72,
    occurredAt:'2026-10-20T10:00:00.000Z',endedAt:'2026-10-20T11:12:00.000Z'}),/^Played Scorched Earth for 72 min, /);
});
test('retired Limited sightings never claim a play time or a logout',()=>{
  const visit=(endedReason)=>activityDescription({type:'visit',cluster:'limited',map:'Astraeos',occurredAt:'2026-10-23T15:00:00.000Z',
    endedAt:'2026-10-23T15:04:00.000Z',endedReason,actualLogoutConfirmed:false,durationMinutes:0,rconPassword:'DO-NOT-RENDER'});
  assert.match(visit('coverage_gap'),/^Seen on Astraeos \(retired Limited map\) from .*tracking paused, so play time isn’t known/);
  assert.match(visit('still_observed'),/still there at the last check/);
  assert.match(visit('something-new'),/end not recorded/);
  assert.doesNotMatch(visit('restart_gap'),/logged out|DO-NOT-RENDER/);
  const worker=read('_worker.js');
  assert.match(worker,/x\.evidence!=='named-rcon-poll'/);assert.match(worker,/x\.actualLogoutConfirmed!==false/);
});
test('history buttons tell screen readers what they open',()=>{
  assert.match(js,/aria-expanded/);assert.match(js,/'Show history for '/);assert.match(js,/replaceChildren/);
});
