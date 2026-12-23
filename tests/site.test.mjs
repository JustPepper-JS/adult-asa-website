// The built pages: right facts, working links, nothing private, nothing blocked by our own security policy.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {RELEASE} from '../_worker.js';
import {buildPages,loadData,render} from '../tools/build-pages.mjs';
const root=new URL('../',import.meta.url);
const read=(file)=>fs.readFileSync(new URL(file,root),'utf8');
const source=loadData(),pages=buildPages(source),{data,faq}=source;
const html=new Map(pages.map(page=>[page.path,read(page.file)]));
const worker=read('_worker.js'),js=read('assets/site.js'),css=read('assets/site.css');
const MAP_NAMES=['The Island','Scorched Earth','Aberration','Extinction','Lost Colony','Ragnarok','Valguero','The Center','Astraeos','Genesis 1','Bjarnheim','Dragontopia'];
const all=(text,pattern)=>[...text.matchAll(pattern)].map(x=>x[1]);

test('every committed page matches what the data files build',()=>{
  for(const [file,text] of render())assert.equal(read(file),text,file+' is out of date, run npm run build');
});
test('changing one fact changes it on every page that states it',()=>{
  const changed=structuredClone(source);
  changed.data.rates.harvest=7;changed.data.offlineCreatureCap=12;
  const built=render(changed);
  for(const file of ['index.html','rates.html','faq.html']){
    assert.match(built.get(file),/7×/,file);assert.doesNotMatch(built.get(file),/5× harvest/i,file);
  }
  for(const file of ['index.html','guides/breeding.html','faq.html'])assert.match(built.get(file),/\b12\b.{0,60}(?:creatures|warning|offline)/,file);
});
test('the 12 maps, slots and session names are complete and the Worker agrees',()=>{
  assert.deepEqual(data.maps.map(map=>map.name),MAP_NAMES);
  assert.equal(data.maps.reduce((sum,map)=>sum+map.slots,0),270);
  const workerMaps=[...worker.matchAll(/^  \['([a-z0-9-]+)', (\d+), \[/gm)].map(x=>[x[1],Number(x[2])]);
  assert.deepEqual(workerMaps,data.maps.map(map=>[map.key,map.slots]));
  for(const map of data.maps){
    assert.ok(html.get('/').includes(`data-session="${map.session}"`),map.name);
    for(const path of ['/servers','/join',`/servers/${map.key}`])assert.ok(html.get(path).includes(`data-copy="${map.session}"`),path+' '+map.name);
  }
});
test('every map shows its own picture, and none of the old drawings are left',()=>{
  // Reads the pixel size from the file itself, so a renamed or swapped picture fails here.
  const size=(file)=>{
    const bytes=fs.readFileSync(new URL(file.slice(1),root));
    assert.equal(bytes.toString('latin1',0,4)+bytes.toString('latin1',8,15),'RIFFWEBPVP8',file);
    return bytes[15]===0x20?[bytes.readUInt16LE(26)&0x3fff,bytes.readUInt16LE(28)&0x3fff]:null;
  };
  const card=(key)=>`/assets/maps/${key}-card.webp`,large=(key)=>`/assets/maps/${key}.webp`,keys=data.maps.map(map=>map.key);
  for(const key of keys){assert.deepEqual(size(card(key)),[432,220],key);assert.deepEqual(size(large(key)),[872,445],key);}
  assert.deepEqual(size('/assets/hero/adult-asa-twilight.webp'),[1881,836]);
  assert.deepEqual(size('/assets/hero/adult-asa-twilight-mobile.webp'),[1080,836]);
  assert.deepEqual(fs.readdirSync(new URL('assets/maps/',root)).sort(),keys.flatMap(key=>[`${key}.webp`,`${key}-card.webp`]).sort());
  const pictures=(path)=>all(html.get(path),/src="(\/assets\/maps\/[^"]+)"/g);
  assert.deepEqual(pictures('/servers'),keys.map(card));
  assert.deepEqual(pictures('/'),[...keys.map(card),large('valguero')]);
  for(const key of keys)assert.deepEqual(pictures(`/servers/${key}`),[large(key)]);
  assert.match(read('assets/site.js'),/`\/assets\/maps\/\$\{map\}\.webp`/);
  assert.match(html.get('/'),/media="\(max-width: 940px\)" srcset="\/assets\/hero\/adult-asa-twilight-mobile\.webp"/);
  for(const text of [...html.values(),read('assets/site.js'),read('assets/site.css')])assert.doesNotMatch(text,/\.svg|share\.png/);
});
test('main facts are on the home page',()=>{
  for(const fact of ['<b>1×</b><span>XP','<b>5×</b><span>Harvesting','<b>6×</b><span>Taming','<b>200×</b><span>Baby growth','Full wipes only if needed','6 AM Central','18+'])
    assert.ok(html.get('/').includes(fact),fact);
  for(const [path,page] of html)assert.doesNotMatch(page,/no scheduled (?:full )?wipes|every November|November wipe|15 maps|\bLegacy\b|undefined|NaN|\[object/,path);
});
test('mods, answers and rewards are complete',()=>{
  assert.equal(data.mods.length,47);
  assert.equal(all(html.get('/mods'),/<li data-filter-row[^>]*data-category="([^"]+)"/g).length,47);
  assert.equal(pages.filter(page=>page.path.startsWith('/mods/')).length,42);
  const ids=faq.sections.flatMap(section=>section.items.map(item=>item.id));
  assert.equal(ids.length,46);
  for(const id of ids)assert.ok(html.get('/faq').includes(`<details class="qa" id="${id}">`),id);
  assert.equal(all(html.get('/'),/<article class="(ans)">/g).length,8);
  assert.equal(all(css,/#ask-(\d):checked/g).length,8);
  assert.deepEqual(all(html.get('/contribute'),/class="amt">\$(\d+)</g),['5','10','25','50','75','100']);
  for(const role of ['Monthly Contributor','Contributor'])assert.ok(html.get('/contribute').includes(role));
  assert.equal(all(html.get('/guides/crafting'),/<li id="([^"]+)" data-filter-row/g).length,21);
});
test('no private identifiers, password or staff details reach a public file',()=>{
  const files=[...pages.map(page=>page.file),'404.html','sitemap.xml','data/site.json','data/faq.json','data/content.mjs','assets/site.js','assets/players.js','assets/playtime.js','assets/recovery.js'];
  for(const file of files){
    // Long numbers are Discord IDs. The one public link that contains them is the rewards ticket channel.
    const text=read(file).replaceAll(data.contributions.rewardTickets,'');
    assert.doesNotMatch(text,/\d{17,20}/,file);
    assert.doesNotMatch(text,/password (?:is|=|:)\s*(?!in )[A-Za-z0-9]|AdminPassword|\b\d{1,3}(?:\.\d{1,3}){3}\b/i,file);
  }
});
test('every page has a title, description, address, share card and the same menus',()=>{
  const titles=new Set(),descriptions=new Set();
  for(const page of pages){
    const text=html.get(page.path);
    titles.add(all(text,/<title>([^<]+)</g)[0]);descriptions.add(all(text,/name="description" content="([^"]+)"/g)[0]);
    assert.ok(text.includes(`<link rel="canonical" href="https://adult-asa.org${page.path}">`),page.path);
    assert.match(text,/property="og:image" content="https:\/\/adult-asa\.org\/assets\/share\.jpg"/);
    assert.equal(all(text,/<(h1)[ >]/g).length,1,page.path+' needs one main heading');
    assert.match(text,/^<!doctype html>\n<html lang="en">/);assert.match(text,/class="skip" href="#main"/);assert.match(text,/<nav class="nav" aria-label="Main">/);
    for(const link of ['/servers','/guides','/mods','/playtime','/community','/recovery','/rules','/faq'])assert.ok(text.includes(`href="${link}"`),page.path+' '+link);
    assert.ok(read('sitemap.xml').includes(`<loc>https://adult-asa.org${page.path}</loc>`),page.path);
  }
  assert.equal(titles.size,pages.length);assert.equal(descriptions.size,pages.length);
});
test('every internal link, anchor and file exists',()=>{
  const ids=new Map([...html].map(([path,text])=>[path,new Set(all(text,/\sid="([^"]+)"/g))]));
  for(const [path,text] of html){
    const own=all(text,/\sid="([^"]+)"/g);assert.equal(new Set(own).size,own.length,path+' repeats an id');
    for(const link of all(text,/(?:href|src)="([^"]+)"/g)){
      if(/^https:/.test(link))continue;
      const [address,anchor]=link.split('#'),target=address.split('?')[0]||path;
      if(target.startsWith('/assets/'))assert.ok(fs.existsSync(new URL('.'+target,root)),path+' '+link);
      else{assert.ok(ids.has(target),path+' links to '+link);if(anchor)assert.ok(ids.get(target).has(anchor),path+' links to '+link);}
    }
  }
});
test('nothing the security policy blocks: no inline styles, scripts or outside files',()=>{
  for(const [path,text] of html){
    assert.doesNotMatch(text,/\sstyle="|<style|\son[a-z]+="/i,path);
    assert.doesNotMatch(text,/<script(?![^>]*\ssrc="\/assets\/)/,path);
    assert.doesNotMatch(text,/<(?:img|script|link rel="stylesheet")[^>]+(?:src|href)="https?:/,path);
  }
  assert.doesNotMatch(css,/url\("?https?:|@import/);
  assert.match(worker,/headers\.set\('Content-Security-Policy', PUBLIC_CSP\)/);
  assert.match(worker,/default-src 'none'; script-src 'self'/);
  assert.doesNotMatch(worker,/Access-Control-Allow-Origin', '\*'/);
});
test('page script reads three public feeds and keeps nothing on the device',()=>{
  assert.deepEqual([...new Set(all(js,/'(\/api\/[^']+)'/g))].sort(),['/api/community/activity','/api/community/playtime','/api/status']);
  assert.equal(all(js,/(fetch\()/g).length,1);
  assert.doesNotMatch(js,/localStorage|sessionStorage|document\.cookie|innerHTML|eval\(/);
  for(const words of ['Last reported','Live count unavailable right now','Unknown','maps reporting'])assert.ok(js.includes(words),words);
});
test('help form lists the same maps and keeps the values staff tools compare',()=>{
  const form=html.get('/recovery').match(/<select class="field" id="map-choice"[\s\S]*?<\/select>/)[0];
  assert.deepEqual(all(form,/<option[^>]*>([^<]+)</g),[...MAP_NAMES,'Not sure']);
  assert.deepEqual(all(form,/data-key="([^"]+)"/g),data.maps.map(map=>map.key));
  assert.match(form,/value="Genesis">Genesis 1</);assert.match(form,/value="Unknown">Not sure</);
  assert.match(read('assets/recovery.js'),/cluster:'unknown'/);
});
test('a report typed over several lines arrives as one line the report service accepts',async()=>{
  const {runInNewContext}=await import('node:vm');
  const typed={'survivor-name':'Test Survivor','discord-contact':'test.player','map-choice':'Ragnarok',website:'',
    description:'Dec 22, 3 PM Central\r\nLost a level > 200 Rex\n\nin a <transfer>'};
  let submit,sent;
  const field=id=>({value:typed[id]||'',options:[],dataset:{},reset(){},addEventListener:(_,run)=>{submit=run;}});
  runInNewContext(read('assets/recovery.js'),{location:{search:''},URLSearchParams,AbortController,setTimeout,clearTimeout,
    document:{getElementById:field},fetch:async(_,options)=>{sent=JSON.parse(options.body);return {ok:true,json:async()=>({id:'abcdef12-0000'})};}});
  await submit({preventDefault(){}});
  assert.equal(sent.description,'Dec 22, 3 PM Central Lost a level › 200 Rex in a ‹transfer›');
});
test('old private screens and source files stay out of the published files',()=>{
  const ignore=read('.assetsignore').split('\n');
  for(const file of ['movement.html','heatmap.html','players.html','rexy-ai.js','shared-nav.js','data/**','tools/**','tests/**','_worker.js'])assert.ok(ignore.includes(file),file);
  for(const [path,text] of html)assert.doesNotMatch(text,/href="\/(?:heatmap|movement|players|profile|tracker|staff|admin|control|link-survivor|boss-roles|tribe)(?:\.html)?"/,path);
});
test('the live check looks for this release',()=>{
  const smoke=read('.github/workflows/live-smoke.yml');
  assert.ok(smoke.includes(RELEASE));
  const words=all(smoke,/grep -q "([^"]+)" \/tmp\/asa-home/g);
  assert.ok(words.length>=2);for(const text of words)assert.ok(html.get('/').includes(text),text);
});
