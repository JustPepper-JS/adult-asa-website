'use strict';
(()=>{
  const form=document.getElementById('recovery-request-form');
  if(!form)return;
  const feedback=document.getElementById('recovery-feedback');
  const button=document.getElementById('recovery-submit');
  // Map pages link here with their map already chosen.
  const chosen=new URLSearchParams(location.search).get('map');
  const match=chosen&&[...document.getElementById('map-choice').options].find(option=>option.dataset.key===chosen);
  if(match)match.selected=true;
  const say=(text,state='')=>{feedback.textContent=text;feedback.dataset.state=state;};
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(button.disabled)return;
    const get=id=>document.getElementById(id).value.trim();
    // The report service takes one line and no < or >, so a report typed over several lines was refused.
    const description=get('description').replace(/\s+/g,' ').replaceAll('<','‹').replaceAll('>','›');
    if(!get('survivor-name')||!get('discord-contact')||description.length<15){
      say('Add your in-game name, your Discord username and at least 15 characters about what happened.','problem');
      const missing=['survivor-name','discord-contact','description'].find(id=>get(id).length<(id==='description'?15:1));
      document.getElementById(missing).focus();
      return;
    }
    button.disabled=true;say('Sending your report…');
    try{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
      let response;
      try{
        response=await fetch('/control/api/recovery/requests/public',{
          method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
          headers:{'Content-Type':'application/json',Accept:'application/json'},
          body:JSON.stringify({
            survivorName:get('survivor-name'),
            contact:get('discord-contact'),
            description,
            // The staff queue still knows only the old cluster names, so send no guess.
            cluster:'unknown',
            map:get('map-choice'),
            website:get('website')
          }),
          signal:controller.signal
        });
      }finally{clearTimeout(timer);}
      const data=await response.json().catch(()=>({}));
      if(response.ok&&data.id){
        say('Report sent. Your receipt is '+data.id.slice(0,8)+'. Staff will review it and contact you on Discord.','sent');
        form.reset();
      }else if(response.status===429){
        say('Too many reports from this connection. Try again later, or ask staff in Discord.','problem');
      }else{
        say('That didn’t send. Try again, or ask staff in Discord.','problem');
      }
    }catch(_){
      say('The connection dropped, so we can’t tell if your report arrived. Check with staff in Discord before you send it again.','problem');
    }finally{button.disabled=false;}
  });
})();
