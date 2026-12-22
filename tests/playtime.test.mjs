import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHandler,projectPlaytime,CANONICAL,BACKEND} from '../_worker.js';
import {formatTime,filterPlayers,seasonFromSearch,seasonDates} from '../assets/playtime.js';

const read=(file)=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const at='2026-12-22T15:00:00.000Z',start='2026-12-10T06:09:00.000Z';
const payload=(count=3)=>({
  schema:'adult-asa.community.v1.playtime',updatedAt:at,totalPlayers:count,secret:'PRIVATE',
  season:{number:5,current:true,startedAt:start,endedAt:null,reason:'PRIVATE'},
  seasons:[{number:5,current:true,startedAt:start,endedAt:null},{number:4,current:false,startedAt:null,endedAt:start}],
  players:Array.from({length:count},(_,i)=>({rank:i+1,name:'Survivor '+(i+1),seconds:(count-i)*60,platformId:'PRIVATE'})),
});
const env={ASSETS:{fetch:async(request)=>new Response('asset:'+new URL(request.url).pathname)}};
const get=(path,handler)=>handler(new Request(CANONICAL+path),env);
const serving=(value,status=200)=>createHandler({fetchImpl:async()=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}})});

test('season list passes every player through with only rank, name and time',async()=>{
  const response=await get('/api/community/playtime',serving(payload(900)));
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.players.length,900);
  assert.deepEqual(Object.keys(body.players[0]).sort(),['name','rank','seconds']);
  assert.doesNotMatch(JSON.stringify(body),/PRIVATE/);
});
test('the largest list the backend can send fits the size limit',async()=>{
  assert.equal((await get('/api/community/playtime',serving(payload(5000)))).status,200);
});
test('season number is forwarded, anything else is refused before reaching the backend',async()=>{
  let asked='';
  const handler=createHandler({fetchImpl:async(url)=>{asked=url;return new Response(JSON.stringify(payload()),{headers:{'Content-Type':'application/json'}});}});
  assert.equal((await get('/api/community/playtime?season=4',handler)).status,200);
  assert.equal(asked,BACKEND+'/api/community/playtime?season=4');
  asked='';
  for(const query of ['?season=0','?season=1000','?season=x','?season=4&season=5','?q=a','?season=4&token=1'])
    assert.equal((await get('/api/community/playtime'+query,handler)).status,400,query);
  assert.equal(asked,'');
  assert.equal((await get('/api/community/playtime?season=9',serving({error:'x'},404))).status,404);
});
test('malformed or out-of-order lists are not published',()=>{
  const broken=[p=>{p.schema='x';},p=>{p.players[1].rank=9;},p=>{p.players[0].seconds=1;},p=>{p.players[0].name='<b>';},
    p=>{p.players[2].seconds=-1;},p=>{p.totalPlayers=2;},p=>{p.updatedAt=null;},p=>{p.season.number=0;},p=>{p.seasons[0].startedAt='soon';}];
  for(const change of broken){const value=payload();change(value);assert.throws(()=>projectPlaytime(value),undefined,String(change));}
});
test('/playtime is served, linked from every public page and opens on a chosen season',async()=>{
  const page=await get('/playtime?season=4',serving({}));
  assert.equal(await page.text(),'asset:/playtime.html');
  assert.match(page.headers.get('Content-Security-Policy'),/script-src 'self'/);
  for(const file of ['index.html','servers.html','mods.html','meet-the-players.html','recovery.html','playtime.html'])
    assert.match(read(file),/href="\/playtime"/,file);
  assert.match(read('sitemap.xml'),/adult-asa\.org\/playtime</);
  assert.equal(seasonFromSearch('?season=4'),'4');
  assert.equal(seasonFromSearch('?season=<x>'),'');
});
test('time, search and season wording',()=>{
  assert.equal(formatTime(140*3600+6*60+59),'140h 6m');
  assert.equal(formatTime(59),'0h 0m');
  assert.deepEqual(filterPlayers(payload().players,' vivor 2').map(p=>p.rank),[2]);
  assert.equal(seasonDates(payload().season),'Season 5 started December 10, 2026.');
  assert.equal(seasonDates({number:4,current:false,startedAt:'2026-11-10T18:00:00.000Z',endedAt:start}),'Season 4 ran from November 10, 2026 to December 10, 2026.');
  assert.doesNotMatch(read('assets/playtime.js'),/innerHTML|localStorage|document\.cookie/);
});
