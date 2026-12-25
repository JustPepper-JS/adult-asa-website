// Discord posts and chat on the site: right words, right links, nothing private and no HTML from a message.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHandler,projectChat,projectUpdates,BACKEND,CANONICAL} from '../_worker.js';
import {blocks,imageUrl,inlineParts} from '../assets/updates.js';

// Made-up people and messages only.
const at='2026-12-24T18:00:00.000Z',id='0123456789abcdef';
const line=(extra={})=>({id,at,kind:'chat',name:'Test Survivor',place:'Ragnarok',text:'hello',pictures:0,discordId:'PRIVATE',...extra});
const chat=(extra={})=>({schema:'adult-asa.community.v1.chat',updatedAt:at,general:{state:'ready',messages:[line({place:''})]},game:{state:'ready',messages:[line(),line({kind:'joined',text:''})]},...extra});
const post=(extra={})=>({id,at,editedAt:null,author:'Pepper Test',text:'# Patch\n- one',files:0,images:[{width:10,height:20,url:'PRIVATE'}],...extra});
const updates=(posts=[post()],extra={})=>({schema:'adult-asa.community.v1.updates',state:'ready',checkedAt:at,total:posts.length,page:1,totalPages:1,posts,...extra});
const env={ASSETS:{fetch:async()=>new Response('asset')}};
const get=(path,fetchImpl,init)=>createHandler({fetchImpl})(new Request(CANONICAL+path,init),env);
const json=value=>async()=>new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json'}});
const never=async()=>{throw Error('must not be called');};

test('chat and updates pass through with only the public fields',async()=>{
  const said=await (await get('/api/community/chat',json(chat()))).json();
  assert.deepEqual(said.game.messages[0],{id,at,kind:'chat',name:'Test Survivor',place:'Ragnarok',text:'hello',pictures:0});
  const listed=await (await get('/api/community/updates?page=1',json(updates()))).json();
  assert.deepEqual(listed.posts[0],{id,at,editedAt:null,author:'Pepper Test',text:'# Patch\n- one',files:0,images:[{width:10,height:20}]});
  assert.doesNotMatch(JSON.stringify([said,listed]),/PRIVATE/);
});
test('a leftover Discord code is removed and a malformed feed is refused',()=>{
  assert.equal(projectChat(chat({general:{state:'ready',messages:[line({text:'hi <@123456789012345678>'})]}})).general.messages[0].text,'hi ');
  for(const change of [{schema:'x'},{updatedAt:null},{general:null},{game:{state:'odd',messages:[]}},{game:{state:'ready',messages:[line({kind:'admin'})]}},
    {game:{state:'ready',messages:[line({id:'123456789012345678'})]}},{game:{state:'ready',messages:[line({text:'x'.repeat(301)})]}}])assert.throws(()=>projectChat(chat(change)),undefined,JSON.stringify(change).slice(0,80));
  for(const bad of [{at:null},{author:''},{text:null},{files:-1},{images:[{},{},{},{},{},{},{},{},{},{},{}]}])assert.throws(()=>projectUpdates(updates([post(bad)])),undefined,JSON.stringify(bad));
});
test('only known questions reach the bot',async()=>{
  for(const path of ['/api/community/chat?x=1','/api/community/updates?page=0','/api/community/updates?page=1&page=2','/api/community/updates/image','/api/community/updates/image?post=12&n=0',`/api/community/updates/image?post=${id}&n=10`,`/api/community/updates/image?post=${id}&n=0&url=x`])
    assert.equal((await get(path,never)).status,400,path);
  assert.equal((await get('/api/community/updates',never,{method:'POST'})).status,405);
});
test('pictures are passed on, and anything else is refused',async()=>{
  let asked='';
  const serve=(type,status=200,extra={})=>async url=>{asked=url;return new Response('bytes',{status,headers:{'Content-Type':type,...extra}});};
  const path=imageUrl(id,0),good=await get(path,serve('image/webp'));
  assert.equal(asked,BACKEND+path);assert.equal(await good.text(),'bytes');assert.equal(good.headers.get('Content-Type'),'image/webp');
  assert.equal(good.headers.get('Cache-Control'),'public, max-age=3600');assert.equal(good.headers.get('X-Content-Type-Options'),'nosniff');
  for(const type of ['image/svg+xml','text/html','application/json'])assert.equal((await get(path,serve(type))).status,502,type);
  assert.equal((await get(path,serve('image/png',200,{'Content-Length':'99999999'}))).status,502);
  assert.equal((await get(path,serve('image/png',404))).status,404);
});

const flat=part=>typeof part==='string'?part:`<${part.tag}${part.href?' '+part.href:''}>${part.children.map(flat).join('')}</${part.tag}>`;
const shown=text=>blocks(text).map(flat).join('');
test('Discord formatting becomes headings, lists, quotes and links',()=>{
  assert.equal(shown('# Big\n### Small\nWords **bold** and *slanted* and __under__ ~~gone~~ `code`'),'<h2>Big</h2><h3>Small</h3><p>Words <strong>bold</strong> and <em>slanted</em> and <u>under</u> <s>gone</s> <code>code</code></p>');
  assert.equal(shown('- a\n- b\n\n2. c\n3. d'),'<ul><li>a</li><li>b</li></ul><ol><li>c</li><li>d</li></ol>');
  assert.equal(blocks('2. c')[0].start,2);
  assert.equal(shown('one\ntwo\n\nthree\n> said\n-# tiny'),'<p>one<br></br>two</p><p>three</p><blockquote>said</blockquote><p><small>tiny</small></p>');
  assert.equal(shown('```js\nx <b>\n```\nafter'),'<pre>x <b></pre><p>after</p>');
  assert.equal(shown('See https://adult-asa.org/rules. Or [rules](https://adult-asa.org/rules)!'),'<p>See <a https://adult-asa.org/rules>adult-asa.org/rules</a>. Or <a https://adult-asa.org/rules>rules</a>!</p>');
  assert.equal(shown('snake_case_name 2 * 3 * 4 \\*kept\\* ||secret||'),'<p>snake_case_name 2 * 3 * 4 *kept* secret</p>');
  assert.equal(shown('***both***'),'<p><strong><em>both</em></strong></p>');
});
test('no text can become a script link or be lost',()=>{
  for(const text of ['[x](javascript:alert(1))','[x](http://plain.example)','<img src=x onerror=1>'])assert.equal(shown(text),`<p>${text}</p>`);
  for(const text of ['**','```','[](https://a.b)','* * *','____','#','> ','\\'])assert.doesNotThrow(()=>shown(text),text);
  assert.ok(inlineParts('**'.repeat(6000)).length);
  assert.doesNotMatch(fs.readFileSync(new URL('../assets/updates.js',import.meta.url),'utf8'),/innerHTML|insertAdjacentHTML|localStorage|document\.cookie/);
});
test('the home page shows who is on and both chats before the map list',()=>{
  const home=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const order=['class="hero"','data-online','data-chat="game"','data-chat="general"','id="maps"'].map(text=>home.indexOf(text));
  assert.ok(order.every((place,i)=>place>0&&(!i||place>order[i-1])),String(order));
});
