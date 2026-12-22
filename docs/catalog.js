const publication=(()=>{
 const controller=new AbortController();
 const cache='perception:published:v1';
 function cached(){try{
  const row=JSON.parse(localStorage.getItem(cache));
  if(row?.cachedAt>Date.now()-300000)return row.payload;
  localStorage.removeItem(cache)
 }catch{}}
 const pending=coreCloud.live(controller.signal).then(row=>{
  if(!row?.payload?.works?.length||!row.payload.playlist?.length)throw Error('Empty release');
  try{localStorage.setItem(cache,JSON.stringify({...row,cachedAt:Date.now()}))}catch{}
  return row.payload
 }).catch(cached);
 const ready=Promise.race([pending,new Promise(resolve=>setTimeout(()=>{controller.abort();resolve(cached())},3000))]);
 function apply(data){
  if(!data?.works?.length||!data.playlist?.length)return;
  const safe=url=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
  const asset=(url,pattern)=>typeof url==='string'&&url.startsWith(coreCloud.media)&&pattern.test(url.slice(coreCloud.media.length));
  const valid=data.works.filter(w=>/^[a-z0-9-]+$/.test(w.art)&&w.name&&w.brief&&(!w.cover||asset(w.cover,/^[a-z0-9-]+[.](png|webp|jpg)$/)));
  const music=data.playlist.filter(t=>/^[a-z0-9-]+$/.test(t.slug)&&(!t.file||asset(t.file,/^[a-z0-9-]+[.](mp3|wav)$/)));
  if(!valid.length||!music.length)return;
  valid.forEach(w=>{if(!safe(w.live))delete w.live;
   if(w.media)w.media=Array.isArray(w.media)?w.media.filter(m=>typeof m?.file==="string"&&/^art\/[a-z0-9_-]+[.](webp|mp4)$/i.test(m.file)):[]});
  works.splice(0,works.length,...valid);
  playlist.splice(0,playlist.length,...music);
  for(const [key,values] of Object.entries(data.topics||{})){
   if(Object.hasOwn(topics,key)&&typeof values[1]==='string'){
    topics[key][0]=values[0];topics[key][1]=values[1].replaceAll('{count}',works.length)
   }
  }
  const settings=data.settings||{};
  if(settings.title)document.title=settings.title;
  if(safe(settings.contact))document.querySelector('#contact a').href=settings.contact;
  const credits=document.querySelector('#credits'),ambient=credits.lastElementChild;
  credits.replaceChildren(credits.querySelector('summary'),ambient);
  for(const t of playlist){
   const p=document.createElement('p');
   p.append('Song: '+t.artist+' - '+t.name,document.createElement('br'),t.credit||'');
   for(const [url,title] of [[t.link,'Free Download/Stream'],[t.watch,'Watch']]){
    if(!safe(url))continue;
    const a=document.createElement('a');a.href=url;a.textContent=title==='Watch'?title:title+': '+url;a.target='_blank';a.rel='noopener';
    p.append(' · ',a)
   }
   credits.insertBefore(p,ambient)
  }
 }
 return {ready,apply}
})();

function observePortfolio(){
 if(!crypto.randomUUID||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 let paused=false;
 try{paused=localStorage.getItem('perception:noMetrics')==='1'}catch{}
 const opt=document.getElementById('optOut');
 document.getElementById('privacy').hidden=false;
 if(paused)opt.textContent='Allow visit metrics';
 opt.onclick=()=>{
  const resume=paused;
  paused=true;
  try{
   if(resume)localStorage.removeItem('perception:noMetrics');
   else{localStorage.setItem('perception:noMetrics','1');localStorage.removeItem('perception:visitor')}
   opt.textContent=resume?'Enabled on next visit':'Off for this browser';
   opt.disabled=true
  }catch{opt.textContent='Off for this visit';opt.disabled=true}
 };
 if(paused)return;
 const sid=crypto.randomUUID(),projects=new Set(),links=new Set();
 let visitor=sid;
 try{
  const old=JSON.parse(localStorage.getItem('perception:visitor'));
  if(old&&Date.now()-old.time<90*86400000)visitor=old.id;
  else localStorage.setItem('perception:visitor',JSON.stringify({id:sid,time:Date.now()}))
 }catch{}
 let lastSent='',active=0,since=document.hidden?null:performance.now(),peak=0,errors=0;
 const ua=navigator.userAgent;
 const browser=/Edg/.test(ua)?'Edge':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Other';
 const device=matchMedia('(pointer: coarse)').matches?(Math.min(screen.width,screen.height)>700?'Tablet':'Mobile'):'Desktop';
 function record(){
  const now=performance.now();
  if(since!==null)active+=now-since;
  since=document.hidden||pausedAt!==null?null:now;
  peak=Math.max(peak,voyage.position/17);
 }
 function send(){
  if(paused||pausedAt!==null)return;
  record();
  const body=JSON.stringify({sid,visitor,device,browser,seconds:Math.round(active/1000),load:Math.round(performance.getEntriesByType('navigation')[0]?.loadEventEnd||0),
   progress:Math.round(100*peak),errors,sound:enabled,projects:[...projects],links:[...links]});
  if(body===lastSent)return;
  lastSent=body;
  fetch(coreCloud.root+'/functions/v1/collect',{method:'POST',body,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{})
 }
 addEventListener('portfolio-pause',record);
 addEventListener('error',()=>{if(pausedAt===null)errors++});
 addEventListener('unhandledrejection',()=>{if(pausedAt===null)errors++});
 addEventListener('projectview',e=>projects.add(e.detail));
 document.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a)return;
  if(a.id==='source')links.add('GitHub');
  if(a.id==='demo')links.add('Demo');
  if(a.closest('#contact'))links.add('Contact')
 });
 document.addEventListener('visibilitychange',send);
 addEventListener('pagehide',send);
 setInterval(()=>{if(!document.hidden)record()},1000);
 setInterval(()=>{if(!document.hidden)send()},30000);
 send()
}
