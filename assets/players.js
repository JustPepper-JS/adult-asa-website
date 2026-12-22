/* Adult ASA player directory: all retained ARK gameplay names, maps,
   sessions and transfers. Never request raw legacy /api/players/heatmap,
   game connection secrets, Steam/EOS IDs, account links or base coordinates.
   Cloudflare independently validates every first-party public data response. */
const $=id=>document.getElementById(id);
const node=(tag,cls='',value=null)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(value!==null)el.textContent=String(value);
  return el;
};
// Everything still running was recorded as "legacy". The Limited maps have closed.
const place=(cluster,map)=>cluster==='limited'?map+' (retired Limited map)':map;
const when=iso=>{
  if(!iso)return 'Not recorded';
  const date=new Date(iso);
  return Number.isFinite(date.getTime())?
    date.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'Unknown date';
};
const day=iso=>new Date(iso).toLocaleDateString('en-US',{timeZone:'America/Chicago',month:'long',day:'numeric',year:'numeric'});
const hours=number=>Number.isFinite(number)?
  (Math.round(number*10)/10).toLocaleString(undefined,{maximumFractionDigits:1})+' hours':'Not recorded';
export function activityDescription(event){
  if(event?.type==='transfer')
    return 'Moved from '+place(event.fromCluster,event.fromMap)+' to '+place(event.toCluster,event.toMap)+
      ', '+when(event.occurredAt)+(event.inferred?' (worked out from sessions)':' (same name seen on both maps)');
  if(event?.type==='visit'){
    const reason={restart_gap:'tracking restarted',coverage_gap:'tracking paused',
      observed_absence:'gone at the next check',still_observed:'still there at the last check'}[event.endedReason]||'end not recorded';
    return 'Seen on '+place('limited',event.map)+' from '+when(event.occurredAt)+' to '+
      (event.endedAt?when(event.endedAt):'an unknown time')+' ('+reason+', so play time isn’t known)';
  }
  if(event?.type==='session')
    return 'Played '+place(event.cluster,event.map)+' for '+Math.max(0,event.durationMinutes||0).toLocaleString()+
      ' min, '+when(event.occurredAt)+' to '+when(event.endedAt);
  return 'Unknown activity';
}
function endpoint(route,params){
  const s=new URLSearchParams(params);
  return '/api/community/players'+route+(s.size?'?'+s.toString():'');
}
async function getJson(url){
  const result=await fetch(url,{method:'GET',credentials:'omit',cache:'no-store',
    headers:{Accept:'application/json'}});
  if(!result.ok||!(result.headers.get('Content-Type')||'').includes('application/json'))
    throw Error('Game history source unavailable');
  return result.json();
}
const plural=(value,word)=>value.toLocaleString()+' '+word+(value===1?'':'s');
function fact(label,value){
  const row=node('div');
  row.append(node('dt','',label),node('dd','',value));
  return row;
}
function cardFor(player){
  const card=node('article','profile');
  const status=player.isOnline?(player.currentMap?'Playing on '+player.currentMap+' at the last check':'Online at the last check'):
    player.lastSeen?'Last seen '+when(player.lastSeen):'No recent visit recorded';
  const facts=node('dl');
  const favorite=player.favoriteMap;
  facts.append(fact('Recorded time',hours(player.totalHours)),
    fact('Favorite map',favorite?place(favorite.cluster,favorite.map):'Not known yet'),
    fact('Activity',[plural(player.sessionCount,'session'),plural(player.transferCount,'map move'),
      ...(player.visitCount?[plural(player.visitCount,'Limited visit')]:[])].join(', ')));
  card.append(node('h2','',player.displayName),node('p','note',status),facts);
  const button=node('button','linkbtn','Show history');
  button.type='button';button.setAttribute('aria-expanded','false');
  button.setAttribute('aria-label','Show history for '+player.displayName);
  const info=node('div','history');
  info.hidden=true;
  const summary=node('div'),events=node('ul','plain');
  const more=node('button','btn','Show older activity');
  more.type='button';more.hidden=true;
  info.append(summary,events,more);
  card.append(button,info);
  let nextPage=1,loading=false,opened=false;
  async function fetchHistory(){
    if(loading)return;loading=true;more.disabled=true;button.disabled=true;
    if(nextPage===1)events.replaceChildren(node('li','note','Loading history…'));
    try{
      const data=await getJson(endpoint('/history',{id:player.id,page:String(nextPage)}));
      if(data.schema!=='adult-asa.community.v1.history'||data.player.id!==player.id)
        throw Error('Unexpected history response');
      if(nextPage===1){
        summary.replaceChildren(node('h3','','Time on each map'));
        const totals=node('ul','plain');
        for(const m of data.mapTotals)
          totals.append(node('li','',place(m.cluster,m.map)+': '+hours(m.totalMinutes/60)+' over '+plural(m.visits,'visit')));
        summary.append(data.mapTotals.length?totals:node('p','note','No map time recorded.'),node('h3','','Activity, newest first'));
        events.replaceChildren();
      }
      for(const event of data.events)events.append(node('li','',activityDescription(event)));
      if(nextPage===1&&!data.events.length)events.append(node('li','note','No activity recorded for this name.'));
      more.hidden=nextPage>=data.totalPages;
      nextPage++;
    }catch(_){
      if(nextPage===1)events.replaceChildren();
      events.append(node('li','note','The history didn’t load. Try again.'));
      more.hidden=false;
    }finally{loading=false;more.disabled=false;button.disabled=false;}
  }
  button.addEventListener('click',async()=>{
    opened=!opened;info.hidden=!opened;
    button.textContent=opened?'Hide history':'Show history';
    button.setAttribute('aria-label',button.textContent+' for '+player.displayName);
    button.setAttribute('aria-expanded',String(opened));
    if(opened&&nextPage===1)await fetchHistory();
  });
  more.addEventListener('click',fetchHistory);
  return card;
}
async function init(){
  const list=$('player-directory'),status=$('directory-status'),
    search=$('player-search'),filter=$('player-cluster'),
    more=$('player-load-more'),retry=$('player-retry'),coveragePanel=$('player-coverage');
  if(!list||!status||!search||!filter||!more||!retry)return;
  let rows=[],nextPage=1,lastTotal=0,lastPages=0,query='',ticket=0,loading=false;
  let historyCoverage=null;
  function renderTotals(totals){
    if(!totals)return;
    const fields=[['player-total-all','all'],['player-total-legacy','legacy'],
      ['player-total-limited','limited']];
    for(const [id,key] of fields){
      const element=$(id);
      if(element&&Number.isInteger(totals[key]))
        element.textContent=totals[key].toLocaleString();
    }
    // No Limited records are kept at the moment. Offer that view only when it has someone in it.
    const limited=totals.limited>0;
    $('player-total-limited').parentElement.hidden=!limited;
    const choice=filter.querySelector('[value="limited"]');
    if(choice)choice.hidden=choice.disabled=!limited;
  }
  function renderCoverage(){
    if(!coveragePanel||!historyCoverage)return;
    const lines=[];
    if(historyCoverage.legacyFirstRecordedAt)lines.push('Our records start on '+day(historyCoverage.legacyFirstRecordedAt)+'.');
    if(historyCoverage.mapTimeStartedAt)lines.push('Favorite maps count time since '+day(historyCoverage.mapTimeStartedAt)+'.');
    else lines.push('Favorite maps are worked out from recorded sessions.');
    const limited=(historyCoverage.limited||[]).filter(m=>m.firstObservedAt).map(m=>m.map);
    if(limited.length)lines.push('The Limited maps have closed. Their history stays here: '+limited.join(', ')+'.');
    coveragePanel.replaceChildren(...lines.map(line=>node('p','',line)));
  }
  function render(){
    list.replaceChildren();
    // Filter on the backend against ALL retained player names before paging.
    list.append(...rows.map(cardFor));
    more.hidden=loading||nextPage>lastPages;
    status.textContent=loading?'Loading player profiles…':
      lastTotal?'Showing '+rows.length.toLocaleString()+' of '+plural(lastTotal,'survivor')+'.':'No survivor by that name. Try part of the name, or another map group.';
  }
  async function load(reset=false){
    if(loading&&!reset)return;
    if(reset){rows=[];nextPage=1;lastTotal=0;lastPages=0;}
    const myTicket=++ticket;loading=true;retry.hidden=true;
    more.disabled=true;render();
    try{
      const data=await getJson(endpoint('',{page:String(nextPage),...(query?{q:query}:{}),
        ...(filter.value!=='all'?{cluster:filter.value}:{})}));
      if(myTicket!==ticket)return;
      if(data.schema!=='adult-asa.community.v1.roster'||data.state!=='RETAINED_GAME_DATA')
        throw Error('Unexpected roster response');
      lastTotal=data.totalPlayers;lastPages=data.totalPages;
      historyCoverage=data.coverage;renderCoverage();
      renderTotals(data.totals);
      rows.push(...data.players);nextPage++;
    }catch(_){
      if(myTicket!==ticket)return;
      status.textContent='Player profiles didn’t load. Try again in a minute.';
      more.hidden=true;retry.hidden=false;return;
    }finally{if(myTicket===ticket){loading=false;more.disabled=false;}}
    render();
  }
  let searchDelay=null;
  search.addEventListener('input',()=>{
    clearTimeout(searchDelay);
    searchDelay=setTimeout(()=>{
      query=search.value.trim().slice(0,50);load(true);
    },250);
  });
  filter.addEventListener('change',()=>load(true));
  more.addEventListener('click',()=>load(false));
  retry.addEventListener('click',()=>load(!rows.length));
  await load(true);
}
if(typeof document!=='undefined'&&document.body?.dataset.page==='meet-players')init();
