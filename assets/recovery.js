'use strict';
(()=>{
  const form=document.getElementById('recovery-request-form');
  if(!form)return;
  const $=id=>document.getElementById(id);
  const account=$('discord-account'),status=$('discord-status'),connect=$('discord-connect'),switcher=$('discord-switch');
  const button=$('recovery-submit'),feedback=$('recovery-feedback');
  const STATES={
    out:status.textContent,
    switched:'Disconnected. Connect the account you want to use. Discord shows which one is signed in there.',
    'not-connected':'Discord isn’t connected. Reconnect to send your report.',
    unavailable:'We couldn’t verify your Discord account. Try again or ask staff in Discord.',
    finish:'You’re connected. Go back to your other tab to finish your report, then close this one.',
  };
  // Set only while Discord is connected. It goes with every report and never leaves this page's memory.
  let proof='',sending=false,state='out';
  const say=(text,state='')=>{feedback.textContent=text;feedback.dataset.state=state;};
  function show(next,player){
    state=next;proof=player?player.csrf:'';
    account.dataset.state=player?'connected':['not-connected','unavailable'].includes(state)?'problem':'';
    status.textContent=player?'Connected as @'+player.username+'. Staff will use this account to follow up.':STATES[state];
    connect.hidden=!!player||state==='finish';switcher.hidden=!player;$('discord-help').hidden=state!=='unavailable';
    button.disabled=!player||sending;$('send-hint').textContent=player?'':'Connect Discord to send your report.';
  }
  async function call(url,body){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch(url,{credentials:'same-origin',cache:'no-store',redirect:'error',signal:controller.signal,
        headers:{Accept:'application/json',...(body&&{'Content-Type':'application/json','X-CSRF-Token':proof})},
        ...(body&&{method:'POST',body:JSON.stringify(body)})});
      return {status:response.status,data:await response.json().catch(()=>({}))};
    }finally{clearTimeout(timer);}
  }
  async function check(){
    const otherwise=proof?'not-connected':state;
    const {status:code,data}=await call('/control/api/report/me').catch(()=>({}));
    if(code!==200)return show('unavailable');
    if(data.connected)return show('connected',data);
    show(otherwise);
  }

  // Map pages link here with their map already chosen.
  const chosen=new URLSearchParams(location.search).get('map');
  const match=chosen&&[...$('map-choice').options].find(option=>option.dataset.key===chosen);
  if(match)match.selected=true;

  // A report that is already started stays in this tab, so Discord opens in a new one.
  // The two tabs only tell each other that something changed, never what was typed or who connected.
  const started=()=>['survivor-name','description'].some(id=>$(id).value.trim())||!!$('map-choice').value;
  const tabs='BroadcastChannel' in window?new BroadcastChannel('asa-report'):null;
  connect.addEventListener('click',event=>{
    if(started()&&window.open(connect.href,'_blank'))event.preventDefault();
  });
  if(tabs)tabs.onmessage=({data})=>{
    if(data==='connected'&&!proof&&started()){tabs.postMessage('finish-here');check();}
    if(data==='finish-here'&&!started()){show('finish');window.close();}
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible'&&!sending&&state!=='finish')check();
  });

  switcher.addEventListener('click',async()=>{
    switcher.disabled=true;
    const {status:code}=await call('/control/api/report/disconnect',{}).catch(()=>({}));
    switcher.disabled=false;
    if(code!==200&&code!==401)return say('We couldn’t disconnect that account. Try again.','problem');
    say('');show('switched');connect.focus();
  });

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!proof||sending)return;
    const get=id=>$(id).value.trim();
    const missing=['survivor-name','map-choice','description'].find(id=>get(id).length<(id==='description'?15:1));
    if(missing){
      say('Add your in-game name, the map and at least 15 characters about what happened.','problem');
      $(missing).focus();
      return;
    }
    sending=button.disabled=true;say('Sending your report…');
    const {status:code,data}=await call('/control/api/recovery/requests/public',{
      survivorName:get('survivor-name'),description:get('description'),cluster:'adultasa',map:get('map-choice'),website:get('website'),
    }).catch(()=>({}));
    sending=button.disabled=false;
    if(code===201&&data.receipt){
      say('Report saved. Your receipt is '+data.receipt+'. Keep it for follow-up.','sent');
      form.reset();
    }else if(code===401||code===403){
      say('');show('not-connected');status.focus();
    }else if(code===429){
      say('You’ve sent several reports in the last hour. Try again later, or ask staff in Discord.','problem');
    }else if(code===400){
      say('Check your in-game name and what happened, then try again. Names can’t include < or >.','problem');
    }else if(code){
      say('We couldn’t save your report. Try again, or ask staff in Discord.','problem');
    }else{
      say('The connection dropped. Send it again: the same report is only saved once.','problem');
    }
  });

  const problem=['not-connected','unavailable'].find(state=>location.hash==='#'+state);
  if(problem){state=problem;history.replaceState(null,'',location.pathname+location.search);}
  check().then(()=>{
    if(proof)tabs?.postMessage('connected');
    else if(problem)status.focus();
  });
})();
