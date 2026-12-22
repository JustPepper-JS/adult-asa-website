/* Adult ASA public UI: aggregate status only; no private movement/session requests. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const MAPS = Object.freeze([
    ['island','The Island',20], ['scorched-earth','Scorched Earth',20], ['aberration','Aberration',20],
    ['extinction','Extinction',20], ['lost-colony','Lost Colony',26], ['ragnarok','Ragnarok',20],
    ['valguero','Valguero',20], ['center','The Center',20], ['astraeos','Astraeos',26],
    ['genesis-1','Genesis 1',26], ['bjarnheim','Bjarnheim',26], ['dragontopia','Dragontopia',26],
  ].map(([key,name,slots]) => Object.freeze({key,name,slots})));
  const STALE_AFTER_MS = 180000, FUTURE_TOLERANCE_MS = 30000, REFRESH_MS = 60000;
  const GROUPS = Object.freeze([
    ['creatures','Creatures & variants',['creatures','variants','spawns','finder','levels']],
    ['building','Building & décor',['structures','building','decoration','protection']],
    ['quality','Quality of life',['quality-of-life','engram','engrams','tools','controls']],
    ['breeding','Breeding & taming',['breeding','imprinting','mutations','taming','tranqs','potions','kibble']],
    ['trade','Trading & crafting',['trading','currency','shops','crafting','upgrades']],
    ['travel','Travel & transport',['transport','ships','creature-storage','cryopods']],
    ['resources','Farming & resources',['resources','farming','automation','storage','stacks']],
    ['misc','Other systems',['admin','events','combat','exploration','casino','games']],
  ]);
  function el(tag, cls = '', text = null) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== null) node.textContent = String(text);
    return node;
  }
  const isCount = value => Number.isInteger(value) && value >= 0;
  function safeSnapshot(raw) {
    if (!raw || typeof raw !== 'object' || raw.cluster !== 'adultasa' || !Array.isArray(raw.maps) || raw.maps.length > 25) throw Error('Invalid response');
    const byKey = new Map(raw.maps.filter(row => row && typeof row === 'object').map(row => [row.key,row]));
    const maps = MAPS.map(map => {
      const row = byKey.get(map.key);
      return {...map,responding:typeof row?.responding === 'boolean' ? row.responding : null,players:isCount(row?.players) ? row.players : null};
    });
    const updated = Date.parse(raw.updatedAt || ''), fetched = Date.parse(raw.fetchedAt || '');
    // Both times come from the server, so a wrong clock on the visitor's device cannot change the age.
    return {maps,updated,ageAtReceipt:fetched - updated,receivedAt:Date.now()};
  }
  function freshness(snapshot) {
    if (!snapshot) return 'unavailable';
    const age = snapshot.ageAtReceipt + Date.now() - snapshot.receivedAt;
    if (!Number.isFinite(age) || age < -FUTURE_TOLERANCE_MS) return 'unavailable';
    return age < STALE_AFTER_MS ? 'fresh' : 'stale';
  }
  const timeLabel = ms => new Date(ms).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  function normalize(value) { return String(value || '').toLowerCase().replace(/[^a-z0-9]/g,''); }
  function setupNavigation() {
    const btn=document.querySelector('.menu-button'),nav=$('primary-nav');
    if(!btn || !nav)return;
    btn.addEventListener('click',()=>{
      const expanded=btn.getAttribute('aria-expanded')==='true';
      btn.setAttribute('aria-expanded',String(!expanded)); nav.classList.toggle('open',!expanded);
    });
    nav.addEventListener('click',e=>{if(e.target.closest('a')){btn.setAttribute('aria-expanded','false');nav.classList.remove('open');}});
  }
  let latest=null;
  async function loadSnapshot() {
    const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),10000);
    try {
      const res=await fetch('/api/status',{method:'GET',credentials:'omit',cache:'no-store',signal:ctl.signal,headers:{Accept:'application/json'}});
      if(!res.ok || !(res.headers.get('Content-Type')||'').includes('application/json'))throw Error('Status unavailable');
      latest=safeSnapshot(await res.json());
    } catch(_){
      // Keep the last good reading. It ages into "Last reported" instead of vanishing.
    } finally {clearTimeout(timer);}
  }
  function summary(snapshot) {
    const state=freshness(snapshot);
    const known=state==='unavailable'?[]:snapshot.maps.filter(map=>map.players!==null);
    const total=known.length?known.reduce((sum,map)=>sum+map.players,0):null;
    const usable=state!=='unavailable'&&total!==null, partial=known.length<MAPS.length;
    const coverage=partial?`${known.length} of ${MAPS.length} maps reporting`:`All ${MAPS.length} maps reporting`;
    let note='Live count unavailable right now';
    if(usable&&state==='fresh')note=coverage;
    if(usable&&state==='stale')note=`Last reported ${total} at ${timeLabel(snapshot.updated)}${partial?` on ${known.length} of ${MAPS.length} maps`:''}`;
    return {live:usable&&state==='fresh',stale:usable&&state==='stale',total,known:known.length,partial,note};
  }
  function displayHome(){
    const s=summary(latest);
    $('home-survivors').textContent=s.live?String(s.total):'—';
    $('home-responding').textContent=s.live?`${s.known}/${MAPS.length}`:'—';
    $('home-freshness').textContent=s.note;
  }
  function setBanner(text,sub,klass){$('fleet-banner-title').textContent=text;$('fleet-banner-sub').textContent=sub;document.querySelector('.status-light')?.setAttribute('class',`status-light ${klass}`);}
  // Only a map read in the last few minutes has a current state. Anything else is unknown, never empty or offline.
  function currentMaps(live){ return latest&&live?latest.maps:MAPS.map(map=>({...map,responding:null,players:null})); }
  function mapState(map){
    if(map.players!==null)return ['online','Responding'];
    if(map.responding===true)return ['unknown','Up, count not read'];
    if(map.responding===false)return ['offline','Server stopped'];
    return ['unknown','No recent reading'];
  }
  function mapNote(map,stale){
    const last=stale?latest.maps.find(row=>row.key===map.key)?.players??null:null;
    return last===null?null:`Last reported ${last} at ${timeLabel(latest.updated)}`;
  }
  function createMapCard({map,note}){
    const [state,label]=mapState(map);
    const card=el('article','map-card');
    const top=el('div','map-top'),nameArea=el('div');
    nameArea.append(el('span','map-slots',`${map.slots} slots`),el('h3','',map.name));
    top.append(nameArea,el('span','map-icon','✦'));
    const bottom=el('div','map-bottom'),countArea=el('div');
    countArea.append(el('strong','',map.players===null?'—':String(map.players)));
    if(map.players!==null)countArea.append(el('small','',' playing now'));
    bottom.append(countArea,el('span',`map-state ${state}`,label));
    card.append(top,bottom);if(note)card.append(el('p','map-note',note));
    return card;
  }
  function activityRow(map) {
    const row=el('div','activity-row');row.setAttribute('role','group');row.setAttribute('aria-label',`${map.name}: ${map.players===null?'unknown player count':map.players+' players'}`);
    const track=el('div','activity-track');
    if(map.players!==null){ const meter=el('meter','activity-meter'); meter.min=0; meter.max=Math.max(map.slots,map.players);meter.value=map.players;meter.setAttribute('aria-label',`${map.players} players currently reported`);track.append(meter);}
    row.append(el('span','activity-label',map.name),track,el('span','activity-count',map.players===null?'—':String(map.players)));
    return row;
  }
  let serverUI=null;
  function displayServers(){
    const s=summary(latest),maps=currentMaps(s.live);
    $('fleet-total').textContent=s.live?String(s.total):'—';
    $('fleet-responding').textContent=s.live?`${s.known}/${MAPS.length}`:'—';
    $('fleet-updated').textContent=s.live||s.stale?timeLabel(latest.updated):'—';
    if(s.live)setBanner(`${s.total} playing${s.partial?` on the ${s.known} maps reporting`:' now'}`,s.partial?`No current count for ${MAPS.length-s.known} of the ${MAPS.length} maps.`:s.note,s.partial?'warn':'good');
    else if(s.stale)setBanner(s.note,'We have not had a newer reading, so this is not the current count.','warn');
    else setBanner(s.note,'You can still pick a map below. Try refreshing in a minute.','warn');
    if(!serverUI){
      serverUI={status:'all',maps:[]};
      $('map-search').addEventListener('input',renderServerMaps);
      $('map-status-filter').addEventListener('change',e=>{serverUI.status=e.target.value;renderServerMaps();});
    }
    serverUI.maps=maps.map(map=>({map,note:mapNote(map,s.stale)}));
    $('activity-bars').replaceChildren(...maps.map(activityRow));renderServerMaps();
  }
  function renderServerMaps(){
    const query=normalize($('map-search').value),list=serverUI.maps.filter(({map})=>
      (serverUI.status==='all'||mapState(map)[0]===serverUI.status)&&
      (normalize(map.name).includes(query)||(query==='se'&&map.key==='scorched-earth')));
    const mapList=$('map-list');mapList.replaceChildren(...list.map(createMapCard));
    if(!list.length)mapList.append(el('p','empty-state','No maps match those filters. Try another search.'));
    $('map-filter-summary').textContent=`Showing ${list.length} of ${MAPS.length} maps.`;
  }
  function groupFor(mod){const categories=Array.isArray(mod.categories)?mod.categories:[];return GROUPS.filter(g=>g[2].some(key=>categories.includes(key))).map(g=>g[0]);}
  function modCard(mod){
    const card=el('article','mod-card');const badges=el('div','mod-badges');
    const cats=groupFor(mod);badges.append(el('span','mod-badge',GROUPS.find(g=>g[0]===cats[0])?.[1]||'Other'));
    badges.append(el('span',mod.listedLegacyOn?'mod-badge evidence':'mod-badge',mod.listedLegacyOn?'Legacy list observed · Oct 8':'Author research · Aug 7'));
    card.append(badges,el('h3','',mod.name),el('p','',mod.summary));
    const details=el('details');details.append(el('summary','',mod.features?.length?'What this mod covers':'Research & evidence'));
    const area=el('div');if(Array.isArray(mod.features)&&mod.features.length){const list=el('ul');mod.features.slice(0,5).forEach(f=>list.append(el('li','',f)));area.append(list);}
    area.append(el('p','map-note',mod.listedLegacyOn?'Observed in Legacy enabled-mod listings on 2026-10-08; in-game loading still unverified.':'Cataloged from earlier community research; not confirmed installed today.'));
    const source=el('div','mod-source'),link=el('a','', 'Read the mod-author page ↗');
    try{const url=new URL(mod.sourceUrl);if(url.protocol==='https:' && url.hostname==='www.curseforge.com' && url.pathname.startsWith('/ark-survival-ascended/mods/')){link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';}else link.textContent='Source URL not available';}catch(_){link.textContent='Source URL not available';}
    source.append(link);area.append(source);details.append(area);card.append(details);return card;
  }
  async function setupMods(){
    const target=$('mod-list'), summaryNode=$('mod-filter-summary');
    let mods=[];
    try{
      const res=await fetch('/assets/mod-catalog.json',{credentials:'omit',cache:'no-store',headers:{Accept:'application/json'}});
      if(!res.ok)throw Error('Unable to load');const data=await res.json();
      if(data.schemaVersion!==1||!Array.isArray(data.entries)||data.entries.length>100)throw Error('Invalid catalog');
      mods=data.entries.filter(x=>x&&typeof x.name==='string'&&typeof x.summary==='string');
    }catch(_){target.replaceChildren(el('p','empty-state','The research library is temporarily unavailable. Please use Discord for the current mod list.'));summaryNode.textContent='Catalog unavailable';return;}
    const category=$('mod-category');for(const g of GROUPS){const op=el('option','',g[1]);op.value=g[0];category.append(op);}
    function render(){
      const query=normalize($('mod-search').value),kind=category.value,evidence=$('mod-evidence').value;
      const visible=mods.filter(m=>(!query||normalize([m.name,m.summary,...(m.categories||[]),...(m.features||[])].join(' ')).includes(query))&&(kind==='all'||groupFor(m).includes(kind))&&(evidence==='all'||(evidence==='legacy'?!!m.listedLegacyOn:!m.listedLegacyOn)));
      target.replaceChildren(...visible.map(modCard));if(!visible.length)target.append(el('p','empty-state','No matching research entries. Try a broader search.'));
      summaryNode.textContent=`${visible.length} of ${mods.length} documented research entries · Source review August 7, 2026 · Not a live installed-mod inventory`;
    }
    $('mod-search').addEventListener('input',render);category.addEventListener('change',render);$('mod-evidence').addEventListener('change',render);render();
  }
  setupNavigation();const page=document.body.dataset.page;
  if(page==='mods')setupMods();
  if(page==='servers'||page==='home'){
    const display=page==='home'?displayHome:displayServers,button=$('refresh-status');
    let loading=false,lastAttempt=0;
    async function refresh(){
      if(loading)return;loading=true;lastAttempt=Date.now();
      if(button){button.disabled=true;button.textContent='Refreshing…';}
      try{await loadSnapshot();display();}
      finally{loading=false;if(button){button.disabled=false;button.textContent='↻ Refresh';}}
    }
    const refreshIfDue=()=>{if(document.visibilityState==='visible'&&Date.now()-lastAttempt>=REFRESH_MS)refresh();};
    refresh();button?.addEventListener('click',refresh);
    window.setInterval(refreshIfDue,5000);
    document.addEventListener('visibilitychange',refreshIfDue);
  }
})();
