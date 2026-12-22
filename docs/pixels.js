'use strict';
const pixelWave=(()=>{
const $=id=>document.getElementById(id);
// Two complementary masks let real snapshots meet without a crossfade.
// Only the scattered rows near the moving edge need individual squares.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stopReveal;
function pixelReveal(transition,scope,host,reverse=false,done){
 stopReveal?.();
 const target=host||scope.getElementById('station');
 const size=20,duration=host?1600:720;
 let w,h,top,rows,cols,spread,noise;
 function measure(){
  const offset=host||transition?0:target.getBoundingClientRect().top;
  top=host?0:Math.max(0,Math.round(scope.getElementById('nav').getBoundingClientRect().bottom-offset));
  w=innerWidth;h=innerHeight-offset;
  rows=Math.max(1,Math.ceil((h-top)/size));cols=Math.ceil(w/size);
  spread=Math.max(2,Math.round(rows*.2));
  noise=Float32Array.from({length:rows*cols},()=>Math.random())
 }
 measure();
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
  // The owner panel is a live layer, not a document snapshot. The charcoal
  // edge covers just the cells between it and the paused portfolio.
  if(host)$('edgePixels').setAttribute('d',rect(0,0,w,h)+old+next);
  $('oldPixels').setAttribute('d',reverse?next:old);
  $('newPixels').setAttribute('d',reverse?old:next)
 }
 // Older browsers can still reveal the incoming content without snapshots.
 let frame,last,elapsed=0;
 const yStart=scrollY;
 function onScroll(){if(scrollY!==yStart)finish()}
 function resize(){
  if(!host)return finish();
  measure();draw(elapsed/duration)
 }
 function finish(){
  if(stopReveal!==finish)return;
  stopReveal=null;cancelAnimationFrame(frame);
  if(!transition)target.style.removeProperty('clip-path');
  $('oldPixels').removeAttribute('d');$('newPixels').removeAttribute('d');
  removeEventListener('resize',resize);removeEventListener('pagehide',finish);removeEventListener('scroll',onScroll);
  if(host){
   $('edgePixels').removeAttribute('d');
   $('pixelEdge').hidden=true;
   done()
  }
  transition?.skipTransition()
 }
 function tick(now){
  // Bound progress across slow frames during either direction of the reveal.
  const delta=now-(last??now);last=now;
  elapsed+=host?Math.min(64,delta):delta;
  const t=elapsed/duration;
  if(t>=1||reduced.matches)return finish();
  draw(t);frame=requestAnimationFrame(tick)
 }
 stopReveal=finish;
 addEventListener('resize',resize);addEventListener('pagehide',finish);
 if(!host)addEventListener('scroll',onScroll);
 draw(0);
 if(!transition){
  if(host)$('pixelEdge').hidden=false;
  target.style.clipPath=reverse?'url(#outgoing)':'url(#incoming)';
  frame=requestAnimationFrame(tick);return
 }
 transition.ready.then(()=>{
  if(stopReveal===finish)frame=requestAnimationFrame(tick)
 }).catch(finish);
 transition.finished.then(finish,finish)
}


return {
 reduced,stop:()=>stopReveal?.(),
 tab:(transition,scope)=>pixelReveal(transition,scope,null),
 panel(host,reverse,done){
  if(reduced.matches||document.hidden)return done();
  pixelReveal(null,null,host,reverse,done)
 }
}
})();
