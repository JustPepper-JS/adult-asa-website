// 7-day average: one rounded number for visitors, and only when it can be trusted.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHandler,projectActivity,CANONICAL,BACKEND} from '../_worker.js';
const ready={schemaVersion:'adult-asa.community.v1.activity',status:'ready',averageOnline:6.4,windowStart:'2026-12-15T15:00:00.000Z',
  windowEnd:'2026-12-22T15:00:00.000Z',hoursCovered:150,hoursRequired:144,maps:12,playerNames:['PRIVATE']};
const reply=(value,status=200)=>async()=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
const get=(path,fetchImpl)=>createHandler({fetchImpl})(new Request(CANONICAL+path),{});

test('passes on the average and nothing else',async()=>{
  let asked='';
  const response=await get('/api/community/activity',async url=>{asked=String(url);return reply(ready)();});
  assert.equal(response.status,200);assert.equal(asked,BACKEND+'/api/community/activity');
  assert.deepEqual(await response.json(),{status:'ready',averageOnline:6.4,windowEnd:ready.windowEnd,busiest:[]});
});
test('no number until six days are covered',()=>{
  const waiting={status:'collecting',averageOnline:null,windowEnd:ready.windowEnd,busiest:[]};
  assert.deepEqual(projectActivity({...ready,status:'collecting',averageOnline:null,hoursCovered:20}),waiting);
  assert.deepEqual(projectActivity({...ready,status:'collecting',averageOnline:9}),waiting);
  assert.deepEqual(projectActivity({...ready,hoursCovered:100}),waiting);
});
test('a wrong or impossible answer is refused, never shown as zero',async()=>{
  for(const change of [{schemaVersion:'x'},{status:'ok'},{maps:10},{averageOnline:null},{averageOnline:-1},{averageOnline:271},{averageOnline:'6'},{windowEnd:'soon'},{windowEnd:null},{hoursCovered:169}])
    assert.throws(()=>projectActivity({...ready,...change}),undefined,JSON.stringify(change));
  assert.equal((await get('/api/community/activity',reply({...ready,averageOnline:-1}))).status,502);
  assert.notEqual((await get('/api/community/activity',reply({error:'x'},503))).status,200);
});
test('the ranking sits right under the opening of the home page and on the Servers page',()=>{
  const home=readFileSync(new URL('../index.html',import.meta.url),'utf8'),servers=readFileSync(new URL('../servers.html',import.meta.url),'utf8');
  for(const page of [home,servers])assert.equal(page.match(/data-busiest hidden/g)?.length,1);
  assert.ok(home.indexOf('data-busiest hidden')<home.indexOf('class="rates"'));
});
test('takes no query',async()=>{
  assert.equal((await get('/api/community/activity?days=30',async()=>{throw Error('must not be called');})).status,400);
});

const NAMES=['The Island','Scorched Earth','Aberration','Extinction','Lost Colony','Ragnarok','Valguero','Center','Astraeos','Genesis 1','Bjarnheim','Dragontopia'];
const lastDay=(values={})=>NAMES.map(name=>({name:`Adult ASA - ${name}`,averageOnline:values[name]??0,names:['PRIVATE']}));
const busiest=rows=>projectActivity({...ready,mapsLastDay:rows}).busiest;
test('names the three maps with the most players over 24 hours, busiest first',()=>{
  assert.deepEqual(busiest(lastDay({Center:2,Valguero:3.5,Ragnarok:0.25,Dragontopia:1})),
    [{key:'valguero',hours:84},{key:'center',hours:48},{key:'dragontopia',hours:24}]);
});
test('a map nobody played is never called active',()=>{
  assert.deepEqual(busiest(lastDay({Extinction:0.5,Aberration:0.001})),[{key:'extinction',hours:12}]);
  assert.deepEqual(busiest(lastDay()),[]);
});
test('a wrong map list shows no ranking and keeps the average',()=>{
  const good=lastDay({Center:2});
  for(const rows of [undefined,'x',good.slice(1),[...good.slice(1),good[1]],[...good.slice(1),{name:'Adult ASA - Club ARK',averageOnline:9}],
    [...good.slice(1),{name:'Adult ASA - The Island',averageOnline:-1}],[...good.slice(1),{name:'Adult ASA - The Island',averageOnline:'4'}],[...good.slice(1),null]]){
    const shown=projectActivity({...ready,mapsLastDay:rows});
    assert.deepEqual([shown.averageOnline,shown.busiest],[6.4,[]],JSON.stringify(rows));
  }
});
test('a map without a 24-hour average is left out and the others still rank',()=>{
  const rows=lastDay({Center:2,Valguero:1}).map(row=>/Center/.test(row.name)?{...row,averageOnline:null}:row);
  assert.deepEqual(busiest(rows),[{key:'valguero',hours:24}]);
});
test('the ranking does not wait for the 7-day average',()=>{
  const early=projectActivity({...ready,status:'collecting',averageOnline:null,hoursCovered:30,mapsLastDay:lastDay({Center:2})});
  assert.deepEqual([early.averageOnline,early.busiest],[null,[{key:'center',hours:48}]]);
});
