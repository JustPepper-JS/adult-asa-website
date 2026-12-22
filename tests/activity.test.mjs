// 7-day average: one rounded number for visitors, and only when it can be trusted.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHandler,projectActivity,CANONICAL,BACKEND} from '../_worker.js';
const ready={schemaVersion:'adult-asa.community.v1.activity',status:'ready',averageOnline:6.4,windowStart:'2026-12-15T15:00:00.000Z',
  windowEnd:'2026-12-22T15:00:00.000Z',hoursCovered:150,hoursRequired:144,maps:12,playerNames:['PRIVATE']};
const reply=(value,status=200)=>async()=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
const get=(path,fetchImpl)=>createHandler({fetchImpl})(new Request(CANONICAL+path),{});

test('passes on the average and nothing else',async()=>{
  let asked='';
  const response=await get('/api/community/activity',async url=>{asked=String(url);return reply(ready)();});
  assert.equal(response.status,200);assert.equal(asked,BACKEND+'/api/community/activity');
  assert.deepEqual(await response.json(),{status:'ready',averageOnline:6.4,windowEnd:ready.windowEnd});
});
test('no number until six days are covered',()=>{
  const waiting={status:'collecting',averageOnline:null,windowEnd:ready.windowEnd};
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
test('takes no query',async()=>{
  assert.equal((await get('/api/community/activity?days=30',async()=>{throw Error('must not be called');})).status,400);
});
