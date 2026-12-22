'use strict';
// The history entry is a navigation marker only. Each opening gets a fresh
// DOM and auth closure, even after Back, Forward or a restored browser tab.
const ownerPanel=(()=>{
 const dialog=document.getElementById('owner'),menu=document.getElementById('menu');
 const star=document.getElementById('north');
 let prepared,current;
 function prepare(){
  if(prepared)return prepared;
  const host=document.createElement('div');
  host.id='ownerHost';host.inert=true;
  const scope=host.attachShadow({mode:'closed'});
  const style=document.createElement('link');
  style.rel='stylesheet';style.href='core.css?v=4';
  const css=new Promise((resolve,reject)=>{
   style.onload=resolve;style.onerror=()=>reject(Error('Core styles unavailable'))
  });
  scope.append(style);dialog.append(host);
  const ready=Promise.all([import('./core.js?v=5'),css]);
  prepared={host,scope,ready};
  ready.catch(()=>{host.remove();if(prepared?.host===host)prepared=null});
  return prepared
 }
 function finish(panel){
  if(panel!==current)return;
  panel.host.remove();dialog.close();current=null;
  menu.inert=false;star.disabled=false;
  pausePortfolio(false);
  document.getElementById('jump').focus({preventScroll:true})
 }
 function close(animate=true,privateExit=false,viaHistory=false){
  const panel=current;
  if(!panel||panel.closing)return;
  panel.closing=true;clearTimeout(panel.timeout);
  pixelWave.stop();
  panel.host.inert=true;panel.dispose?.();
  if(privateExit)panel.scope.getElementById('coreSurface')?.remove();
  if(!viaHistory&&history.state?.owner)history.back();
  if(menu.open)menu.close();
  if(!animate||!dialog.open)return finish(panel);
  pixelWave.panel(panel.host,true,()=>finish(panel))
 }
 async function open(){
  if(current||!menu.open||window.top!==window.self)return;
  const panel=current=prepare();prepared=null;
  star.disabled=true;menu.inert=true;pausePortfolio(true);
  try{
   history.pushState({owner:true},'');
   const [{mountCore}]=await Promise.race([panel.ready,new Promise((_,reject)=>{
    panel.timeout=setTimeout(()=>reject(Error('Core load timed out')),12000)
   })]);
   clearTimeout(panel.timeout);
   if(panel!==current||panel.closing)return;
   const surface=document.createElement('div');
   surface.id='coreSurface';
   surface.append(document.getElementById('ownerUI').content.cloneNode(true));
   panel.scope.append(surface);
   panel.dispose=mountCore(panel.scope,(animate,redact)=>{
    if(panel===current)close(animate,redact)
   });
   star.setAttribute('aria-label','Owner access');
   dialog.showModal();
   pixelWave.panel(panel.host,false,()=>{
    if(panel!==current||panel.closing)return;
    menu.close();panel.host.inert=false;
    panel.scope.querySelector('header a').focus({preventScroll:true})
   })
  }catch{
   if(current!==panel)return;
   close(false,true);
   menu.showModal();
   star.setAttribute('aria-label','Could not open owner access. Try again.')
  }
 }
 // Keep portfolio shortcuts, wheel navigation and pointer effects outside Core.
 for(const type of ['keydown','wheel','pointermove','touchstart','touchmove','click']){
  dialog.addEventListener(type,e=>e.stopPropagation())
 }
 menu.addEventListener('cancel',e=>{
  if(current){e.preventDefault();close(false)}
 });
 dialog.oncancel=e=>{e.preventDefault();close()};
 addEventListener('popstate',()=>{
  if(current)close(true,false,true);
  // Forward never restores an authenticated view.
  if(history.state?.owner)history.replaceState(null,'')
 });
 addEventListener('pagehide',()=>{
  if(!current)return;
  close(false,true,true);pixelWave.stop();
  if(history.state?.owner)history.replaceState(null,'')
 });
 return {prepare(){if(!current)prepare()},open}
})();
