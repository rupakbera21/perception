'use strict';
const pixelWave=(()=>{
const $=id=>document.getElementById(id);
// Two complementary masks let real snapshots meet without a crossfade.
// Only the scattered rows near the moving edge need individual squares.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stopReveal;
function pixelReveal(transition,entry,reverse=false){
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
  const edge=(reverse?t:1-t)*(rows+2*spread)-spread;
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
  $('oldPixels').setAttribute('d',reverse?next:old);
  $('newPixels').setAttribute('d',reverse?old:next)
 }
 // Older browsers can still reveal the incoming content without snapshots.
 let frame,last,elapsed=0;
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
  // Shader startup on the return trip can span frames. Keep the sweep visible.
  const delta=now-(last??now);last=now;
  elapsed+=reverse?Math.min(64,delta):delta;
  const t=elapsed/duration;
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

// Opt in just for the two documents on either side of an owner navigation.
let sheet;
function enable(){
 if(reduced.matches||sheet||!('onpagereveal' in window))return;
 sheet=new CSSStyleSheet();
 sheet.replaceSync('@view-transition{navigation:auto}');
 document.adoptedStyleSheets.push(sheet)
}
function disable(){
 if(!sheet)return;
 document.adoptedStyleSheets=document.adoptedStyleSheets.filter(s=>s!==sheet);
 sheet=null
}
const core=!!$('station');
function backFromCore(){
 const activation=window.navigation?.activation;
 return activation?.navigationType==='traverse'&&activation.from?.getState()?.core===true
}
const marked=location.hash===(core?'#north':'#core-return');
if(marked)history.replaceState(history.state,'',location.pathname+location.search);
// A bookmark or a fresh public visit should never replay an exit.
const activation=window.navigation?.activation;
let incoming=core?marked:backFromCore()||(marked&&(!activation||activation.from?.getState()?.core===true));
if(incoming&&!reduced.matches){
 if(core)document.documentElement.classList.add('star-entry');
 if('onpagereveal' in window)enable();
 else pixelReveal(null,true,!core)
}
addEventListener('pagereveal',e=>{
 disable();
 // A cached portfolio can return without executing this script again.
 if(!reduced.matches&&(incoming||(!core&&backFromCore())))pixelReveal(e.viewTransition,true,!core);
 incoming=false
});
if(core){
 const exit=document.querySelector('header a');
 const nav=window.navigation;
 // The referrer policy hides the previous URL. Mark only this history entry.
 if(nav){
  nav.updateCurrentEntry({state:{...nav.currentEntry.getState(),core:true}});
  nav.addEventListener('navigate',e=>{
   if(e.navigationType!=='traverse')return;
   const dest=new URL(e.destination.url);
   if(dest.origin===location.origin&&[exit.pathname,exit.pathname+'index.html'].includes(dest.pathname))enable()
  })
 }
 exit.addEventListener('click',e=>{
  if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.defaultPrevented||reduced.matches)return;
  e.preventDefault();stopReveal?.();enable();
  location.assign('./#core-return')
 });
 $('auth').addEventListener('submit',()=>stopReveal?.())
}
return {reduced,enable,get returning(){return !core&&!!stopReveal},stop:()=>stopReveal?.(),tab:transition=>pixelReveal(transition,false)}
})();
