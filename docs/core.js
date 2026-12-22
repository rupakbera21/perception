'use strict';
(()=>{
const $=id=>document.getElementById(id);
const api=coreCloud.request,historyPath='/rest/v1/core_history',panel=$('panel'),drawer=$('drawer'),fields=$('fields');
const names={overview:'Overview',reports:'Analytics',works:'Projects',playlist:'Soundscape',topics:'Q&A',system:'System',settings:'Settings'};
let session,refreshing,release,view='overview',days=7,busy=false,version=0,timer,poll;
function el(tag,parent,text,cls){
 const n=document.createElement(tag);
 if(text!==undefined)n.textContent=text;
 if(cls)n.className=cls;
 if(parent)parent.append(n);
 return n
}
function btn(parent,label,run,cls){
 const b=el('button',parent,label,cls);b.type='button';
 b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await run()}catch(e){tell(e.message)}finally{b.disabled=false}};
 return b
}
function tell(message){
 if(drawer.open){$('warning').textContent=message;return}
 clearTimeout(timer);$('status').hidden=false;$('status').textContent=message;
 timer=setTimeout(()=>$('status').hidden=true,4600)
}
function sky(){
 const c=$('cosmic'),g=c.getContext('2d');
 let seed=142;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const stars=Array.from({length:900},()=>[rand(),rand(),rand()]);
 function draw(){
  const d=Math.min(2,devicePixelRatio);
  const w=c.width=innerWidth*d,h=c.height=innerHeight*d;
  for(const [x,y,s] of stars){
   g.fillStyle='rgba(204,216,255,'+(.1+.68*s)+')';
   g.beginPath();g.arc(x*w,y*h,(.24+.75*s**5)*d,0,Math.PI*2);g.fill()
  }
 }
 draw();addEventListener('resize',draw)
}
sky();
if(window.top!==window.self){document.body.replaceChildren();return}
let mode='email';
let pendingFactor,expires=0,ending=false;
function loginMode(next){
 mode=next;$('issue').textContent='';$('secret').value='';
 $('email').readOnly=next==='code'||next==='factor';
 $('secretLabel').hidden=next==='email';$('secret').required=next!=='email';
 $('secretLabel').firstElementChild.textContent=next==='factor'?'Authenticator code':next==='code'?'One-time code or sign-in link':'Access key';
 $('secret').type=next==='factor'?'text':'password';
 $('secret').inputMode=next==='factor'?'numeric':'text';
 $('secret').autocomplete=next==='password'?'current-password':'one-time-code';
 $('submit').textContent=next==='email'?'Send sign-in email ↗':'Unlock ↗';
 $('change').textContent=next==='password'?'Use email verification':next==='email'?'Use an access key':'Start again';
 $('help').textContent=next==='factor'?'Enter the six digits from your authenticator app.':next==='code'?'Enter the one-time code or paste the sign-in link from your email.':next==='email'?'Use the email linked to this portfolio.':'Use the private key you set in Core settings.';
 if(next!=='email')$('secret').focus()
}
function touch(){
 if(session&&!ending)expires=Date.now()+30*60000
}
function checkIdle(){
 if(session&&expires&&Date.now()>=expires){void logout();return true}
 return false
}
for(const event of ['pointerdown','keydown','input','wheel'])addEventListener(event,e=>{
 if(e.isTrusted&&!checkIdle())touch()
},{passive:true,capture:true});
setInterval(()=>{
 if(!checkIdle()&&session&&expires-Date.now()<=60000)tell('Session locks in under a minute. Press a key to stay signed in.')
},20000);
document.addEventListener('visibilitychange',checkIdle);
function verified(user){return user.factors?.find(f=>f.factor_type==='totp'&&f.status==='verified')}
async function verifyFactor(id,code){
 if(!/^\d{6}$/.test(code.trim()))throw Error('Enter the six-digit code.');
 const path='/auth/v1/factors/'+encodeURIComponent(id);
 const challenge=await db(path+'/challenge',{body:{}});
 const next=await db(path+'/verify',{body:{challenge_id:challenge.id,code:code.trim()}});
 if(!next?.access_token||!next.refresh_token)throw Error('Sign in again to finish verification.');
 session=next;touch()
}
$('change').onclick=()=>{
 if(mode==='factor'){void logout();return}
 loginMode(mode==='email'?'password':'email')
};
$('auth').onsubmit=async e=>{
 e.preventDefault();$('issue').textContent='';
 $('submit').disabled=$('change').disabled=true;
 const email=$('email').value.trim(),value=$('secret').value;
 $('secret').value='';
 try{
  if(mode==='email'){
   await api('/auth/v1/otp',{body:{email,create_user:false}});
   loginMode('code');return
  }
  if(mode==='factor'){
   await verifyFactor(pendingFactor,value);
   pendingFactor=null
  }else{
   if(mode==='password'){
    session=await api('/auth/v1/token?grant_type=password',{body:{email,password:value}})
   }else{
    let body={email,type:'email',token:value.trim()};
    if(!/^\d{6,10}$/.test(body.token)){
     const url=new URL(body.token);
     if(url.origin!==coreCloud.root||url.pathname!=='/auth/v1/verify'||!url.searchParams.get('token'))throw Error('Invalid link');
     body={token_hash:url.searchParams.get('token'),type:'email'}
    }
    session=await api('/auth/v1/verify',{body});
   }
   touch();
   const factor=verified(session.user?.factors?.length?session.user:await db('/auth/v1/user'));
   if(factor){pendingFactor=factor.id;loginMode('factor');return}
  }
  const [record]=await db(historyPath+'?select=*&order=revision.desc&limit=1');
  if(!record)throw Error('Sign in again.');
  release=record;
  $('lock').hidden=true;$('station').hidden=false;document.body.classList.add('signed');
  await render()
 }catch(err){
  if(!pendingFactor){session=null;if(mode==='factor')loginMode('email')}
  $('issue').textContent=err.status===429?'Please wait before trying again.':'Could not verify your sign-in. Check the details or start again.'
 }finally{$('submit').disabled=$('change').disabled=false}
};
async function db(path,opts={}){
 if(ending||checkIdle()||!session?.access_token)throw Error('Sign in again.');
 if(session.expires_at<Date.now()/1000+90){
  refreshing??=api('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:session.refresh_token}})
   .finally(()=>{refreshing=null});
  const next=await refreshing;
  if(ending||!session)throw Error("Session closed.");
  session=next
 }
 return api(path,{...opts,token:session.access_token})
}
async function logout(){
 if(ending)return;
 ending=true;document.body.hidden=true;
 const token=session?.access_token;session=release=null;clearInterval(poll);
 try{if(token)await api('/auth/v1/logout?scope=local',{token,method:'POST',signal:AbortSignal.timeout(4000)})}
 catch{}finally{location.replace('./')}
}
addEventListener('pagehide',()=>{session=release=null;document.body.hidden=true});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
// Two complementary masks let real snapshots meet without a crossfade.
// Only the scattered rows near the moving edge need individual squares.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stopReveal;
function pixelReveal(transition,entry){
 stopReveal?.();
 const target=entry?document.body:$('station');
 const offset=transition?0:target.getBoundingClientRect().top;
 const top=entry?0:Math.max(0,Math.round($('nav').getBoundingClientRect().bottom-offset));
 const w=innerWidth,h=innerHeight-offset,size=20;
 const rows=Math.max(1,Math.ceil((h-top)/size)),cols=Math.ceil(w/size);
 const duration=entry?1600:720,spread=Math.max(2,Math.round(rows*.2));
 const noise=Float32Array.from({length:rows*cols},()=>Math.random());
 const rect=(x,y,width,height)=>height>0?'M'+x+' '+y+'h'+width+'v'+height+'H'+x+'Z':'';
 function draw(t){
  const edge=rows+spread-t*(rows+2*spread);
  const a=Math.max(0,Math.floor(edge-spread)),b=Math.min(rows,Math.ceil(edge+spread));
  let old=rect(0,top,w,a*size);
  let next=rect(0,0,w,top)+rect(0,top+b*size,w,(rows-b)*size);
  for(let y=a;y<b;y++){
   const d=y+.5-edge;
   let strip='',start=-1;
   for(let x=0;x<=cols;x++){
    if(x<cols&&Math.abs(d)>=spread*noise[y*cols+x]){
     if(start<0)start=x
    }else if(start>=0){
     strip+=rect(start*size,top+y*size,(x-start)*size,size);start=-1
    }
   }
   if(d<0)old+=strip;else next+=strip
  }
  $('oldPixels').setAttribute('d',old);
  $('newPixels').setAttribute('d',next)
 }
 // Older browsers can still reveal the incoming content without snapshots.
 let frame,start;
 const yStart=scrollY;
 function onScroll(){if(scrollY!==yStart)finish()}
 function finish(){
  if(stopReveal!==finish)return;
  stopReveal=null;cancelAnimationFrame(frame);
  if(!transition)target.style.removeProperty('clip-path');
  $('oldPixels').removeAttribute('d');$('newPixels').removeAttribute('d');
  removeEventListener('resize',finish);removeEventListener('pagehide',finish);removeEventListener('scroll',onScroll);
  transition?.skipTransition()
 }
 function tick(now){
  start??=now;
  const t=(now-start)/duration;
  if(t>=1||reduced.matches)return finish();
  draw(t);frame=requestAnimationFrame(tick)
 }
 stopReveal=finish;
 addEventListener('resize',finish);addEventListener('pagehide',finish);addEventListener('scroll',onScroll);
 draw(0);
 if(!transition){
  target.style.clipPath='url(#incoming)';
  frame=requestAnimationFrame(tick);return
 }
 transition.ready.then(()=>{
  if(stopReveal===finish)frame=requestAnimationFrame(tick)
 }).catch(finish);
 transition.finished.then(finish,finish)
}
$('auth').addEventListener('submit',()=>stopReveal?.());
if(location.hash==='#north'){
 history.replaceState(history.state,'',location.pathname+location.search);
 if(!reduced.matches){
  document.documentElement.classList.add('star-entry');
  // Only the incoming document participates. Never snapshot Core on exit.
  if('onpagereveal' in window){
   const sheet=new CSSStyleSheet();
   sheet.replaceSync('@view-transition{navigation:auto}');
   document.adoptedStyleSheets.push(sheet);
   addEventListener('pagereveal',e=>{
    document.adoptedStyleSheets=document.adoptedStyleSheets.filter(s=>s!==sheet);
    pixelReveal(e.viewTransition,true)
   },{once:true})
  }else pixelReveal(null,true)
 }
}
function switchTab(key){
 if(key===view)return render(key);
 stopReveal?.();
 if($('nav').getBoundingClientRect().bottom<=0)scrollTo(0,0);
 if(reduced.matches)return render(key);
 if(!document.startViewTransition){
  const update=render(key);pixelReveal(null,false);return update
 }
 // Never freeze the previous view waiting for a slow metrics request.
 const transition=document.startViewTransition(()=>Promise.race([
  render(key),new Promise(resolve=>setTimeout(resolve,250))
 ]));
 pixelReveal(transition,false);
 return transition.updateCallbackDone
}
for(const [key,name] of Object.entries(names))btn($('nav'),name,()=>switchTab(key)).dataset.key=key;
btn($('nav'),'Sign out',logout);
async function publish(payload){
 if(busy)throw Error('A save is in progress.');
 if(['works','playlist'].some(k=>!payload[k].some(x=>!x.hidden)))throw Error('Keep at least one visible project and one enabled track.');
 busy=true;
 try{
  const revision=release.revision+1;
  const [row]=await db(historyPath,{body:{revision,payload},headers:{Prefer:'return=representation'}});
  if(row?.revision!==revision)throw Error('Could not confirm the revision. Reload before editing.');
  release=row;
  if(drawer.open)drawer.close();
  let live=false;
  try{live=(await coreCloud.live()).revision===revision}catch{}
  tell(live?'Published · Revision '+revision:'Saved revision '+revision+'. Check the live site before editing again.');
  await render()
 }catch(e){
  if(e.status===409)throw Error('A newer revision exists. Reload and sign in again before saving.');
  throw e
 }finally{busy=false}
}
function cover(w){return w.cover||'art/covers/'+w.art+'.webp'}
function track(t){return t.file||'audio/'+t.slug+'.mp3'}
function card(parent,title,body){
 const c=el('section',parent,undefined,'card');el('h3',c,title);if(body)el('p',c,body);return c
}
function tiles(parent,entries){
 const group=el('div',parent,undefined,'tiles');
 for(const [k,v] of entries){
  const tile=el('div',group,undefined,'card');el('small',tile,k);el('strong',tile,v)
 }
}
function ranks(group,title,values,entries=[]){
 const node=card(group,title);
 const rows=Object.entries(values||{}).sort((a,b)=>b[1]-a[1]);
 if(!rows.length)el('p',node,'No activity in this period.');
 for(const [key,value] of rows){
  const row=el('div',node,undefined,'rank');
  el('span',row,entries.find(w=>w.art===key)?.name||(key==='--'?'Unknown':key));
  const bar=el('meter',row);bar.max=rows[0][1]||1;bar.value=value;
  el('span',row,value)
 }
}
function chart(parent,daily){
 const c=card(parent,'Daily visits');
 const graph=el('canvas',c);graph.width=900;graph.height=280;
 const g=graph.getContext('2d');
 const labels=Array.from({length:days},(_,i)=>new Date(Date.now()+19800000-(days-1-i)*86400000).toISOString().slice(0,10));
 const counts=labels.map(x=>daily?.[x]||0),peak=Math.max(1,...counts);
 g.strokeStyle='#ffffff20';
 for(let j=0;j<4;j++){g.beginPath();g.moveTo(0,20+j*75);g.lineTo(900,20+j*75);g.stroke()}
 const grad=g.createLinearGradient(0,10,0,250);grad.addColorStop(0,'#ff8291');grad.addColorStop(1,'#9c243e');
 const w=900/days;
 g.fillStyle=grad;
 counts.forEach((v,i)=>g.fillRect(w*(i+.14),245-v/peak*224,w*.72,v/peak*224));
 el('p',c,labels[0]+' — '+labels.at(-1)+' · IST');
 graph.setAttribute('aria-label',labels.map((l,i)=>l+' '+counts[i]).join(', '));
}
async function stats(v){
 const m=await db('/rest/v1/rpc/core_metrics',{body:{days}});
 if(v!==version)return;
 panel.replaceChildren();
 const percent=n=>m.views?Math.round(100*n/m.views)+'%':'—';
 tiles(panel,[['Active · 75s',m.live],['Visitors',m.visitors],['Visits',m.views],['Avg. active time',Math.floor(m.duration/60)+'m '+m.duration%60+'s']]);
 const grid=el('div',panel,undefined,'grid');
 chart(grid,m.daily);ranks(grid,'Projects opened',m.projects,release.payload.works);
 if(view==='reports'){
  tiles(panel,[['Reached contact',percent(m.finished)],['Sound on',percent(m.sound)],['Page load',m.load?m.load+' ms':'—'],['Client errors',m.errors]]);
  const group=el('div',panel,undefined,'grid');
  for(const [name,key] of [['Furthest scene','depth'],['Outbound visits','links'],['Devices','devices'],['Browsers','browsers'],['Countries','countries']])ranks(group,name,m[key]);
  el('p',panel,'Visitors are estimated by browser. Project opens and outbound destinations count once per visit. Countries depend on network availability.')
 }else{
  const p=release.payload;
  const c=card(grid,'Published collection',p.works.filter(x=>!x.hidden).length+' projects · '+p.playlist.filter(x=>!x.hidden).length+' tracks · '+Object.keys(p.topics).length+' responses');
  btn(c,'Manage projects ↗',()=>switchTab('works'));
  const b=card(grid,'Runtime',m.errors+' reported browser errors · '+(m.load?m.load+' ms average page load':'Awaiting page load data'));
  btn(b,'Check system ↗',()=>switchTab('system'))
 }
 el('p',panel,(release.payload.settings.metrics?'Updated ':'Analytics paused · ')+new Date().toLocaleTimeString()+' · Refreshes every minute')
}
async function system(v){
 const start=performance.now();
 const [live,rows]=await Promise.all([coreCloud.live(),db(historyPath+'?select=revision,saved&order=revision.desc&limit=40')]);
 if(v!==version)return;
 const p=release.payload;
 tiles(panel,[['Public revision',live.revision],['Catalog checks',Math.round(performance.now()-start)+' ms'],['Projects',live.payload.works.length],['Tracks',live.payload.playlist.length]]);
 const grid=el('div',panel,undefined,'grid');
 const h=card(grid,'Media availability','Check published project covers and the playlist without downloading the full audio files.');
 btn(h,'Run check',async()=>{
  const targets=[...live.payload.works.map(cover),...live.payload.playlist.map(track)];
  const failed=[];let i=0;
  await Promise.all(Array.from({length:4},async()=>{
   while(i<targets.length){
    const link=targets[i++];
    try{const r=await fetch(link,{method:'HEAD',signal:AbortSignal.timeout(10000)});
     if(!r.ok||!/^image\/|^audio\//.test(r.headers.get('content-type')||''))failed.push(link)
    }catch{failed.push(link)}
   }
  }));
  h.querySelector('p').textContent=failed.length?'Check these files · '+failed.join(', '):targets.length+' files reachable.'
 });
 const storage=card(grid,'Media library','Uploaded assets in this revision use '+(p.works.concat(p.playlist).reduce((a,b)=>a+(b.bytesStored||0),0)/1048576).toFixed(2)+' MB. Original files remain hosted with the site.');
 btn(storage,'Export catalog',()=>{
  const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(release,null,2)],{type:'application/json'}));a.download='perception-'+release.revision+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 });
 el('h2',panel,'Revision history');
 el('p',panel,'Restore an earlier catalog as a new revision. Media stays in place. Showing up to 40 recent saves.');
 for(const row of rows){
  const line=el('div',panel,undefined,'row');
  el('div',line,'Revision '+row.revision+'  ·  '+new Date(row.saved).toLocaleString());
  if(row.revision===release.revision)el('small',line,'Current');
  else btn(line,'Restore',async()=>{
   if(!confirm('Publish revision '+row.revision+' over the current catalog?'))return;
   const [old]=await db(historyPath+'?revision=eq.'+row.revision);
   await publish(old.payload)
  })
 }
}
async function render(key=view){
 const v=++version;view=key;clearInterval(poll);
 $('title').textContent=names[key];$('version').textContent='R'+String(release.revision).padStart(3,'0')+'  /  '+new Date(release.saved).toLocaleDateString();
 for(const b of $('nav').children)b.classList.toggle('active',b.dataset.key===key);
 const actions=$('actions');actions.replaceChildren();panel.replaceChildren();
 try{
  if(view==='overview'||view==='reports'){
   const select=el('select',actions);select.ariaLabel='Reporting period';
   for(const n of [1,7,30,90])select.add(new Option(n===1?'Last 24 hours':'Last '+n+' days',n,false,n===days));
   select.onchange=()=>{days=Number(select.value);render()};
   btn(actions,'Refresh',()=>render());
   await stats(v);if(v===version)poll=setInterval(()=>stats(v).catch(e=>tell(e.message)),60000)
  }else if(view==='system')await system(v);
  else if(view==='settings')settings();
  else if(view==='topics')questions();
  else collection(view)
 }catch(e){if(v===version)el('p',panel,e.message+' · Reload to sign in again.')}
}
let saving=false,previewURL;
$('cancel').onclick=()=>drawer.close();
drawer.oncancel=e=>{if(saving)e.preventDefault()};
drawer.onclose=()=>{
 if(previewURL)URL.revokeObjectURL(previewURL);
 previewURL=null;fields.replaceChildren();$('edit').onsubmit=null
};
function editor(title,save,label='Save & publish ↗'){
 $('heading').textContent=title;
 $('warning').textContent='';$('save').textContent=label;
 fields.replaceChildren();
 $('edit').onsubmit=async e=>{
  e.preventDefault();if(saving)return;
  saving=$('cancel').disabled=$('save').disabled=true;
  $('warning').textContent='';$('save').textContent='Saving…';
  try{await save()}catch(err){tell(err.message)}
  finally{saving=$('cancel').disabled=$('save').disabled=false;$('save').textContent=label}
 };
 drawer.showModal();drawer.scrollTop=0
}
function field(label,value='',type='text',required=true,parent=fields){
 const wrap=el('label',parent,label);
 const x=el(type==='textarea'||type==='select'?type:'input',wrap);
 if(x.tagName==='INPUT')x.type=type;
 x.required=required;x.value=value||'';
 if(type==='checkbox'){x.checked=!!value;wrap.prepend(x)}
 if(type==='url')x.pattern='https://.+';
 if(type==='text'||type==='textarea')x.oninput=()=>x.setCustomValidity(required&&!x.value.trim()?'Enter text.':'');
 return x
}
async function securityCards(grid,v){
 const info=await db('/rest/v1/rpc/security_overview',{body:{}});
 if(v!==version)return;
 const warnings=[];
 if(info.sessions>=4)warnings.push('Multiple recent sign-ins');
 if(info.blocked)warnings.push('Traffic limit reached');
 if(info.saves>=20)warnings.push('High publishing activity');
 const alerts=card(grid,warnings.length?'Check activity':'Account activity',
  info.sessions+' recent sessions · '+info.saves+' saves in the last hour · '+info.blocked+' requests limited in 24h');
 if(warnings.length)el('p',alerts,warnings.join(' · ')+'. Review your Supabase logs if unexpected.');
 btn(alerts,'Sign out other devices',async()=>{
  if(confirm('End other sessions on this account?')){
   await db('/auth/v1/logout?scope=others',{method:'POST'});tell('Other sessions signed out.')
  }
 });
 const auth=card(grid,'Two-step verification',info.factors?'Authenticator enabled. Keep a secure backup of your authenticator.':'Optional extra protection after email or access key sign-in.');
 if(!info.factors)btn(auth,'Set up authenticator',async()=>{
  const enrolled=await db('/auth/v1/factors',{body:{factor_type:'totp',friendly_name:'Perception '+Date.now(),issuer:'Perception'}});
  let finished=false;
  editor('Connect authenticator',async()=>{
   await verifyFactor(enrolled.id,code.value);
   finished=true;drawer.close();tell('Authenticator connected.');await render()
  },'Verify & enable');
  drawer.addEventListener('close',()=>{
   if(!finished)db('/auth/v1/factors/'+encodeURIComponent(enrolled.id),{method:'DELETE'}).catch(()=>{})
  },{once:true});
  el('p',fields,'Choose Enter setup key in your authenticator. Select time-based codes. Back up the setup key securely before continuing. Email alone will no longer unlock Core.');
  const key=field('Setup key',enrolled.totp.secret);key.readOnly=true;key.autocomplete='off';
  const code=field('Authenticator code');code.inputMode='numeric';code.pattern='[0-9]{6}';code.autocomplete='one-time-code'
 })
}
async function mediaPreview(node,item,url){
 if(!item.hidden||!url.startsWith(coreCloud.media)){node.src=url;return}
 try{
  const name=url.slice(coreCloud.media.length);
  if(!/^[a-f0-9-]{36}[.](webp|jpg|png|wav|mp3)$/.test(name))return;
  const data=await db('/storage/v1/object/sign/core-vault/'+name,{body:{expiresIn:120}});
  if(data.signedURL?.startsWith('/object/sign/core-vault/')&&node.isConnected)
   node.src=coreCloud.root+'/storage/v1'+data.signedURL
 }catch{node.title='Preview unavailable. Reopen this view to retry.'}
}
function settings(){
 const s=release.payload.settings;
 const grid=el('div',panel,undefined,'grid');
 const site=card(grid,s.title,s.contact);
 el('p',site,'Visit metrics '+(s.metrics?'enabled':'paused'));
 btn(site,'Edit settings',()=>{
  editor('Site settings',async()=>{
   const p=structuredClone(release.payload);
   p.settings={...s,title:title.value.trim(),contact:contact.value.trim(),quote:quote.value.trim(),metrics:metrics.checked};
   await publish(p)
  });
  const title=field('Page title',s.title),contact=field('Contact URL',s.contact,'url');
  const quote=field('Opening lines',s.quote,'textarea');quote.maxLength=110;
  const metrics=field('Collect visit metrics',s.metrics,'checkbox',false);
  el('p',fields,'Changes apply to new visits.')
 });
 securityCards(grid,version).catch(()=>tell('Security status unavailable. Reload to retry.'));
 const auth=card(grid,'Owner access','Use email verification for each session or set a private access key for future sign-ins.');
 btn(auth,'Set access key',()=>{
  editor('Set access key',async()=>{
   if(key.value!==again.value)throw Error('The keys do not match.');
   const value=key.value;
   if(value.trim().length<14||new TextEncoder().encode(value).length>72||new Set(value).size<6)
    throw Error('Choose a unique passphrase with 14 or more characters, up to 72 bytes.');
   await db('/auth/v1/user',{method:'PUT',body:{password:value}});
   drawer.close();tell('Key submitted. Check your email for any confirmation steps.')
  },'Update key');
  const key=field('New key · Minimum 14 characters','','password'),again=field('Confirm new key','','password');
  for(const x of [key,again]){x.minLength=14;x.autocomplete='new-password'}
 })
}
function questions(){
 el('p',panel,'Edit the conversation in the final scene. Use {count} for the current number of public projects.');
 for(const [key,[q,a]] of Object.entries(release.payload.topics)){
  const row=el('section',panel,undefined,'row'),text=el('div',row);
  el('h3',text,q||'Fallback response');el('p',text,a);
  btn(row,'Edit',()=>{
   editor('Edit response',async()=>{
    const p=structuredClone(release.payload);
    p.topics[key].splice(0,2,question?.value.trim()||'',answer.value.trim());
    await publish(p)
   });
   const question=q?field('Prompt',q):null,answer=field('Reply',a,'textarea');
   if(question)question.maxLength=85;
   answer.maxLength=580
  })
 }
}
function collection(key){
 const music=key==='playlist',items=release.payload[key];
 btn($('actions'),music?'+ Add track':'+ Add project',()=>editItem(key,-1),'primary');
 el('p',panel,'Drag to reorder or use the arrows. Changes publish immediately. Hidden items stay in your archive.');
 let from=null;
 async function change(fn){
  const p=structuredClone(release.payload);fn(p[key]);await publish(p)
 }
 function move(i,j){
  if(i===j||i===null||j<0||j>=items.length)return;
  return change(list=>list.splice(j,0,list.splice(i,1)[0]))
 }
 items.forEach((item,i)=>{
  const row=el('section',panel,undefined,'row');row.draggable=true;
  row.ondragstart=e=>{from=i;e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'};
  row.ondragover=e=>{if(from!==null){e.preventDefault();row.classList.add('over')}};
  row.ondragleave=row.ondragend=()=>row.classList.remove('over');
  row.ondragend=()=>{from=null;panel.querySelectorAll('.over').forEach(n=>n.classList.remove('over'))};
  row.ondrop=e=>{e.preventDefault();row.classList.remove('over');move(from,i)?.catch(err=>tell(err.message));from=null};
  if(!music){const img=el('img',row);img.alt='';img.draggable=false;mediaPreview(img,item,cover(item))}
  const meta=el('div',row);
  el('small',meta,String(i+1).padStart(2,'0')+' / '+(item.hidden?'Hidden':music?item.artist:item.group));
  el('h3',meta,item.name);el('p',meta,music?item.credit:item.kind);
  if(music){const audio=el('audio',row);audio.controls=true;audio.preload='none';mediaPreview(audio,item,track(item))}
  const buttons=el('div',row,undefined,'actions');
  if(i)btn(buttons,'↑',()=>move(i,i-1)).ariaLabel='Move up';
  if(i+1<items.length)btn(buttons,'↓',()=>move(i,i+1)).ariaLabel='Move down';
  btn(buttons,item.hidden?'Show':'Hide',()=>change(list=>list[i].hidden=!item.hidden));
  btn(buttons,'Edit',()=>editItem(key,i));
  btn(buttons,'Remove',()=>{if(confirm('Remove '+item.name+'? The current version stays in System history.'))return change(list=>list.splice(i,1))})
 })
}
function getRepo(url){
 const match=/^https:\/\/github\.com\/([a-z\d-]+)\/([\w.-]+)\/?$/i.exec(url.trim());
 if(!match||/^\.*$/.test(match[2].replace(/\.git$/i,'')))throw Error('Use a GitHub repository URL such as https://github.com/owner/repo');
 return match[1]+'/'+match[2].replace(/\.git$/i,'')
}
function mediaField(music,existing,record){
 const box=el('div',fields,undefined,'drop');
 const pick=field(music?'Drop audio or choose a file':'Drop a cover or choose an image','','file',false,box);
 const types=music?{'audio/mpeg':'mp3','audio/wav':'wav','audio/x-wav':'wav'}:{'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
 pick.accept=Object.keys(types).join(',');
 const preview=el(music?'audio':'img',box);
 if(music){preview.controls=true;preview.preload='metadata'}else preview.alt='Cover preview';
 if(existing)mediaPreview(preview,record||{},existing);else preview.hidden=true;
 const hint=el('p',box,(music?'MP3 or WAV':'WebP, JPG or PNG · 16∶10 recommended')+' · Up to 40 MB');
 const graph=music?el('canvas',box):null;if(graph)graph.hidden=true;
 let pending;
 async function validate(file){
  if(!file||!types[file.type]||file.size>41943040||!file.size)throw Error('Choose a supported file up to 40 MB.');
  if(previewURL)URL.revokeObjectURL(previewURL);
  preview.src=previewURL=URL.createObjectURL(file);preview.hidden=false;
  if(!music){await preview.decode();return {file}}
  const audio=await new OfflineAudioContext(1,1,11025).decodeAudioData(await file.arrayBuffer());
  if(audio.duration<10)throw Error('Choose a track at least 10 seconds long.');
  const samples=audio.getChannelData(0);
  graph.hidden=false;graph.width=360;graph.height=64;
  const g=graph.getContext('2d');g.fillStyle='#fa576f';
  for(let j=0;j<180;j++){
   let peak=0;
   for(let k=Math.floor(j*samples.length/180);k<(j+1)*samples.length/180;k+=5)peak=Math.max(peak,Math.abs(samples[k]));
   g.fillRect(2*j,32-peak*30,1,60*peak+1)
  }
  return {file,duration:audio.duration}
 }
 function accept(file){
  hint.textContent='Checking media…';
  const task=pending=validate(file).catch(e=>({error:e.message||'Invalid file'}));
  task.then(r=>{if(task===pending)hint.textContent=r.error||file.name+' · '+(file.size/1048576).toFixed(2)+' MB'+(r.duration?' · '+Math.round(r.duration)+'s':'')})
 }
 pick.onchange=()=>accept(pick.files[0]);
 box.ondragover=e=>{e.preventDefault();box.classList.add('over')};
 box.ondragleave=()=>box.classList.remove('over');
 box.ondrop=e=>{e.preventDefault();box.classList.remove('over');accept(e.dataTransfer.files[0])};
 return async item=>{
  if(!pending){if(!existing)throw Error('Choose a file to publish.');return}
  const {file,error,duration}=await pending;
  if(error)throw Error(error);
  if(music){
   if(item.fade*2>=duration)throw Error('Choose a shorter crossfade.');
   item.duration=duration;item.join=duration-item.fade
  }
  const name=crypto.randomUUID()+'.'+types[file.type];
  await db('/functions/v1/media/'+name,{body:file});
  item[music?'file':'cover']=coreCloud.media+name;item.bytesStored=file.size
 }
}
function editItem(key,index){
 const music=key==='playlist',item=release.payload[key][index],w=item||{};
 const p=structuredClone(release.payload),entry=index<0?{}:p[key][index];
 if(index<0){entry[music?'slug':'art']=crypto.randomUUID();p[key].push(entry)}
 const inputs={};
 function add(k,label,type='text',required=true,parent=fields){
  return inputs[k]=field(label,w[k],type,required,parent)
 }
 editor((item?'Edit ':'Add ')+(music?'track':'project'),async()=>{
  for(const [k,x] of Object.entries(inputs)){
   entry[k]=x.type==='number'?x.valueAsNumber:x.value.trim();
   if(x.required&&entry[k]==='')throw Error('Fill in each required field.');
  }
  if(!music){
   const full=getRepo(repo.value);
   entry.repo=full.replace(/^rupakbera21\//i,'');
   if(p.works.some(other=>other!==entry&&other.repo.toLowerCase()===entry.repo.toLowerCase()))throw Error('This repository already has a project.');
  }else if(entry.duration){
   entry.join=entry.duration-entry.fade;
   if(entry.join<=entry.fade)throw Error('Choose a shorter crossfade.')
  }
  await upload(entry);
  await publish(p)
 });
 let repo;
 if(!music){
  repo=field('GitHub repository',w.repo?'https://github.com/'+(w.repo.includes('/')?'':'rupakbera21/')+w.repo:'','url');
  repo.placeholder='https://github.com/owner/repo';
  btn(fields,'Fill from GitHub',async()=>{
   const path=getRepo(repo.value);
   const res=await fetch('https://api.github.com/repos/'+path,{credentials:'omit'});
   if(!res.ok)throw Error('Could not read this public repository. Fill in the details manually.');
   const data=await res.json();
   if(data.private||!data.name)throw Error('Use a public repository.');
   inputs.name.value||=data.name.replace(/[-_]/g,' ');
   inputs.brief.value||=data.description||'';
   inputs.kind.value||=data.language||'';
   if(data.homepage?.startsWith('https://'))inputs.live.value||=data.homepage;
   tell('Review the details before publishing.')
  })
 }
 add('name',music?'Track title':'Project title').maxLength=72;
 if(music)add('artist','Artist');
 const upload=mediaField(music,item&&(music?track(w):cover(w)),item);
 if(music){
  add('credit','Credit or mention','textarea');
  add('link','Stream URL (optional)','url',false);add('watch','Video URL (optional)','url',false);
  const pair=el('div',fields,undefined,'pair');
  const gain=add('level','Level · 0 to 1','number',true,pair);
  Object.assign(gain,{min:0,max:1,step:.001,value:w.level??.43});
  const fade=add('fade','Crossfade · seconds','number',true,pair);
  Object.assign(fade,{min:.5,max:12,step:.1,value:w.fade??4});
  el('p',fields,'Upload only music you have permission to publish. Credits appear in the project index.')
 }else{
  const group=add('group','Category','select');
  for(const g of ['Apps','Web','Data','Code'])group.add(new Option(g,g,false,w.group===g));
  add('kind','Discipline').maxLength=72;
  add('brief','Project summary','textarea').maxLength=600;
  add('question','What problem does it solve?').maxLength=160;
  add('decision','How it works','textarea').maxLength=650;
  add('alt','Image description (optional)','text',false);
  add('live','Live site (optional)','url',false)
 }
 el('p',fields,'New uploads are private until published. Hiding an item withdraws its upload unless another live item uses it. Bundled assets remain public.')
}
})();
