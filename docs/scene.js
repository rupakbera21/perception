const $=id=>document.getElementById(id);
const field=$('field'),ctx=field.getContext('2d',{alpha:true});
const enter=$('enter'),controls=$('controls'),hint=$('hint');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>clamp(x)**2*(3-2*clamp(x));
// A virtual scene clock keeps visual time and Web Audio at the same point.
let pausedAt=null,pausedTime=0;
function sceneNow(){return (pausedAt??performance.now())-pausedTime}
function pausePortfolio(pause){
 if(pause===(pausedAt!==null))return;
 if(pause){
  pausedAt=performance.now();swiping=false;quietDrag();
  if(conversation.speaking)window.speechSynthesis?.pause();
  if(audio)audio.suspend().catch(()=>{})
 }else{
  pausedTime+=performance.now()-pausedAt;pausedAt=null;
  if(conversation.speaking)window.speechSynthesis?.resume();
  if(audio&&enabled&&!document.hidden)audio.resume().catch(()=>{})
 }
 dispatchEvent(new Event('portfolio-pause'))
}
let W,H,dpr,scale,px=0,py=0,mx=0,my=0,frame=0,stage=-1,start=sceneNow(),last=0,progress=0,goal=0,fly;
let seed=95;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const random=Float32Array.from({length:65536},rand);
// Reduce shading work first. The DOM and input grid retain their resolution.
function frameBudget(){
 let level=2,elapsed=0,count=0,recovery=0;
 function sample(seconds){
  if(seconds<=0||seconds>1)return;
  elapsed+=Math.min(.25,seconds);count++;
  if(elapsed<1.5)return;
  const fps=count/elapsed;
  if(fps<43){level=Math.max(0,level-1);recovery=0}
  else if(fps>56){if(++recovery>=4){level=Math.min(2,level+1);recovery=0}}
  else recovery=0;
  elapsed=count=0
 }
 return {sample,get level(){return level},get density(){return [.53,.77,1][level]}}
}
const quality=frameBudget();
const water=waterSurface();
function fit(){
 dpr=Math.min(2,devicePixelRatio,Math.sqrt(2450000/(innerWidth*innerHeight)));
 frame=0; W=field.width=Math.round(innerWidth*dpr);
 H=field.height=Math.round(innerHeight*dpr);
 water.resize(W,H,dpr);
 scale=Math.min(W*(W<H?.253:.191),H*.32);
}
// Keep the canvases intact under the return wave, including keyboard resizes.
let resizePending=false;
fit();addEventListener('resize',()=>{
 if(pausedAt!==null){resizePending=true;return}
 fit()
});
const motion=skyMotion();
const conversation=communicator(),universe=spaceView(motion);
let velocity=0,pour,ready=false;
let molten=$('fluid');
let voyage={position:0,rate:0},catalogPending=true,introQuote;
publication.ready.then(data=>{
 try{publication.apply(data);introQuote=data?.settings?.quote}catch(e){console.warn('Using local portfolio.')}
 voyage=journey();catalogPending=false;
 if(stage>=0){preloadPlaylist();if(enabled)schedule()}
 if(data?.settings?.metrics)observePortfolio()
});
const solid=icosahedron(),quote=$('quote');
const loaderSeconds=3.65,sweepSeconds=1.55,quoteStep=.053;
let quoteDuration,introClock;
let quoteText='',quoteCount=-1,percent=-1,loaderFrame=-1;
function loading(now,elapsed,dt){
 const p=clamp(elapsed/(calm?1.6:loaderSeconds));
 const ratio=p-Math.sin(2*Math.PI*p)*.28/(2*Math.PI);
 const value=p===1?100:Math.min(99,Math.floor(ratio*100));
 if(percent!==value){
  percent=value;$('value').textContent=value;
  $('count').setAttribute('aria-valuenow',String(value));
 }
 if(loaderFrame<0||frame!==W+H||(!calm&&now-loaderFrame>=1000/60-1)){
  solid.paint(ctx,W,H,dpr,elapsed,dt,calm,calm?0:clamp((elapsed-loaderSeconds)/sweepSeconds));
  field.hidden=false;
  field.style.transform=calm?'':'scale('+ease(elapsed/.56)+')';
  loaderFrame=now;frame=W+H;
 }
 if(!ready&&p===1){
  ready=true;cue('orbit');
  enter.classList.add('passing')
 }
 if(p===1&&elapsed>=(calm?1.9:loaderSeconds+sweepSeconds))launch(now)
}
function launch(now){
 stage=1;start=now;quoteCount=-1;
 quoteText=introQuote||'PERCEPTION\nCHANGES WITH\nDISTANCE.';
 quoteDuration=calm?2.25:quoteText.length*quoteStep+1.52;
 introClock=enabled&&!calm?audio.currentTime:null;
 if(introClock!==null){
  scheduleTyping(quoteText,introClock,quoteStep);

 }
 enter.hidden=true;enter.inert=true;
 field.hidden=true;
 quote.hidden=false;quote.style.clipPath='';quote.style.translate='';
 typeLine(quoteText,0);
}
function typeLine(text,seconds){
 const count=calm?text.length:Math.min(text.length,Math.floor(seconds/quoteStep));
 if(count===quoteCount)return;
 quoteCount=count;
 const parts=text.split('\n');
 let index=0;
 const lines=parts.map(line=>{
  const el=document.createElement('span');
  el.className='phrase';
  const n=Math.max(0,Math.min(count-index,line.length));
  el.textContent=line.slice(0,n);
  if(count>=index&&count<=index+line.length)el.append(document.createElement('i'));
  index+=line.length+1;
  return el
 });
 $('typed').replaceChildren(...lines)
}
function introduction(now,elapsed){
 // Keep the display aligned with the keystrokes across dropped frames and tab switches.
 if(introClock!==null&&enabled&&audio.state==='running')elapsed=audio.currentTime-introClock;
 const duration=quoteDuration;
 if(elapsed<duration){
  typeLine(quoteText,elapsed);
  const lift=calm?0:ease((elapsed-duration+.63)/.63);
  quote.style.translate='0 '+(-lift*105)+'%';
  quote.style.clipPath='inset('+(lift*105)+'% -10% -4%)';
  return;
 }
 quote.hidden=true;
 {
  stage=2;start=now;controls.hidden=false;
  startSceneSound();
  if(!calm)startPour(now);
  if(document.activeElement===document.body)controls.focus({preventScroll:true});
 }
}
addEventListener('blur',quietDrag);
document.documentElement.addEventListener('pointerleave',quietDrag);
const lens=lensSurface();
function draw(now){
 requestAnimationFrame(draw);
 if(pausedAt!==null)return;
 if(resizePending){resizePending=false;fit()}
 now-=pausedTime;
 if(now-last<(calm?80:12))return;
 const interval=(now-last)/1000,dt=Math.min(.1,interval);last=now;
 if(!calm&&!document.hidden&&!voyage.inDetail)quality.sample(interval);
 // A modal case study fully occludes the scene. Leave the audio clock running.
 if(voyage.modal){voyage.paint(now,dt);return}
 const lag=1-Math.exp(-dt*6.8);mx+=(px-mx)*lag;my+=(py-my)*lag;
 let elapsed=Math.max(0,(now-start)/1000), t=calm?1:now/1000;
 const wet=water.tick(now,dt,voyage.position>15.75);
 jellySound(dt);
 const inFlight=!catalogPending&&stage===2&&voyage.paint(now,Math.min(.22,interval));
 universe(t,voyage.position,dt,wet);
 lens.frame(now,dt,voyage.position>15.75,voyage.simple||voyage.inDetail);
 if(stage<0)return;
 if(stage===0){loading(now,elapsed,dt);return}
 if(stage===1){introduction(now,elapsed);return}
 if(inFlight){progress=1;velocity=0;return;}
 const fill=calm?1:clamp((elapsed-1.77)/3.86);
 if(!calm&&fly)fly(elapsed*1.286,t,scale/W,scale/H);
 if(catalogPending)return;
 if(fill===1&&hint.hidden){$('skip').hidden=true;hint.hidden=false;move(0)}
 // Damped spring maintains continuity when scrolling changes direction.
 const merge=Math.min(1,voyage.position);
 if(calm||voyage.position>1){progress=merge;velocity=0}
 else for(let span=dt;span>0;span-=.01){
  const step=Math.min(span,.01);
  const contact=Math.exp(-(((progress-.265)/.15)**2));
  velocity+=((merge-progress)*68-velocity*(13+5*contact))*step;
  progress=clamp(progress+velocity*step);
 }
 if(Math.abs(progress-merge)<.001&&Math.abs(velocity)<.08){progress=merge;velocity=0}
 pour(t,progress,velocity,mx,my,fill);
}
function begin(music){
 if(stage!==-1)return;
 $('skip').hidden=false;
 stage=0;start=sceneNow();enter.classList.remove('waiting');
 $('audio').hidden=$('silent').hidden=true;
 preloadPlaylist();
 sound(music);
 motion.start();
 if(enabled){startSceneSound();openingScore()}
}
$('skip').onclick=()=>{
  stopIntro();resetPour();
  enter.hidden=quote.hidden=$('flight').hidden=$('skip').hidden=true;
  field.hidden=true;stage=2;start=sceneNow()-6200;
  controls.hidden=hint.hidden=false;
  startSceneSound();hint.focus({preventScroll:true})
};
$('audio').onclick=()=>begin(true);$('silent').onclick=()=>begin(false);
$('sound').onclick=()=>sound(!enabled);
// A webview can expose the Fullscreen API but decline a request. In
// that case keep the edge-to-edge composition and offer a quiet view.
const expand=$('expand'),root=document.documentElement;
let screenTimer;
function syncScreen(quiet=false){
 clearTimeout(screenTimer);
 root.classList.toggle('quiet',quiet&&!document.fullscreenElement);
 const full=!!document.fullscreenElement||quiet;
 expand.classList.toggle('full',full);
 expand.title=quiet?'Show controls':full?'Exit fullscreen':document.fullscreenEnabled?'Enter fullscreen':'Hide controls';
 expand.setAttribute('aria-label',expand.title);
}
expand.hidden=false;syncScreen();
document.addEventListener('fullscreenchange',()=>syncScreen());
expand.onclick=async()=>{
 if(root.classList.contains('quiet'))return syncScreen();
 if(document.fullscreenElement)return document.exitFullscreen().catch(()=>syncScreen());
 if(!document.fullscreenEnabled)return syncScreen(true);
 const fallback=()=>syncScreen(!document.fullscreenElement);
 screenTimer=setTimeout(fallback,1200);
 try{await root.requestFullscreen()}catch{fallback()}
};
$('back').onclick=()=>{
 syncScreen();
 if(catalogPending)return;
 if(voyage.position>=voyage.end-.1){voyage.go(0,true);return}
 motion.stop();
 $('skip').hidden=true;stopIntro();voyage.reset();sound(false);resetPour();stage=-1;goal=progress=velocity=mx=my=px=py=0;
 ready=false;enter.className="waiting";$("audio").hidden=$("silent").hidden=false;percent=loaderFrame=-1;solid.reset();
 field.hidden=true;
 $('quote').hidden=$('flight').hidden=true;
 $('value').textContent='0';$('count').setAttribute('aria-valuenow','0');
 molten.hidden=true;water.resize(W,H,dpr);start=sceneNow();controls.hidden=hint.hidden=true;
 enter.hidden=enter.inert=false;
};
function move(v){voyage.go(v)}
// Keep flicks responsive without letting a single trackpad fling queue the
// entire journey. A fresh gesture leaves the archive in either direction.
let lastGesture=-Infinity,latched=false;
let scrollDir=0;
function steer(distance){
 if(catalogPending||stage!==2||voyage.simple||!distance||$("menu").open||voyage.inDetail)return;
 const now=performance.now(),at=voyage.position;
 if(now-lastGesture>210||Math.sign(distance)!==scrollDir)latched=false;
 scrollDir=Math.sign(distance);lastGesture=now;
 if(latched)return;
 const here=distance*(goal-at)<0?at:goal;
 const unit=2.55/Math.max(1,works.length-1);
 if(here>=10.61&&here<=13.16&&(at<10.5||at>13.27))return;
 if(here>=10.61&&here<=13.16&&(here>10.61||distance>0)&&(here<13.16||distance<0)){
  const slot=here+distance*unit*2.7;
  const dest=Math.max(10.61,Math.min(13.16,Math.min(at+unit*3,Math.max(at-unit*3,slot))));
  if(dest===10.61||dest===13.16)latched=true;
  move(dest);return
 }
 const next=Math.min(at+1.25,Math.max(at-1.7,here+distance));
 if(here<10.61&&next>=10.61){latched=true;move(10.61);return}
 if(here>13.16&&next<=13.16){latched=true;move(13.16);return}
 move(next);
}
hint.onclick=()=>{if(catalogPending)return;if(voyage.position>=voyage.end-.1)voyage.go(0,true);else voyage.advance(1)};
addEventListener('wheel',e=>{
 if(pausedAt!==null)return;
 if(!e.ctrlKey&&!voyage.inDetail)steer(Math.max(-.68,Math.min(.68,e.deltaY*(e.deltaMode===1?28:e.deltaMode===2?500:1)/810)))
},{passive:true});
let touch,touchX,swipe,swiping=false;
for(const name of ["touchend","touchcancel"])addEventListener(name,()=>swiping=false,{passive:true});
addEventListener('touchstart',e=>{if(pausedAt!==null)return;touch=e.touches[0].clientY;touchX=e.touches[0].clientX;swipe=conversation.active?false:null},{passive:true});
addEventListener('touchmove',e=>{if(pausedAt!==null)return;const y=e.touches[0].clientY,x=e.touches[0].clientX;
 if(swipe===null&&Math.hypot(touch-y,touchX-x)>18)swipe=Math.abs(touch-y)>2*Math.abs(touchX-x);
 if(swipe){swiping=true;steer((touch-y)/(innerHeight*.53));touch=y}},{passive:true});
addEventListener('pointermove',e=>{
 if(pausedAt!==null)return;
 if(stage===0&&!calm)solid.steer(e.clientX/innerWidth,e.clientY/innerHeight);
 if(calm||voyage.inDetail)return;
 const now=sceneNow();
 if(conversation.active&&e.target.closest?.('#ask,#toggleFace'))return;
 if(!voyage.simple)lens.pull(e.clientX,e.clientY,now);
 water.target(e.clientX*dpr,e.clientY*dpr,now);
 dragSound(e.clientX,e.clientY,now);
 if(!calm){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1}});
addEventListener('keydown',e=>{
 if(pausedAt!==null)return;
 if(catalogPending||stage!==2||e.target.matches('input,textarea'))return;
 if(e.key.toLowerCase()==='m'){sound(!enabled);$('hush').textContent=enabled?'Sound on':'Sound off';return}
 if($("menu").open)return;
 if(voyage.inDetail){
  if(!voyage.modal&&e.key==='Escape')voyage.cancel();
  return;
 }
 if(voyage.browse(e)||voyage.simple)return;
 if(['ArrowDown','ArrowRight','PageDown'].includes(e.key))voyage.advance(1);
 if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))voyage.advance(-1);
 if(e.key==='Home')voyage.go(0,true);
 if(e.key==='End')voyage.go(voyage.end,true);
 if(e.key==='Escape'&&!document.fullscreenElement){
  if(root.classList.contains('quiet'))syncScreen();else $('back').click();
 }
});
field.hidden=true;
requestAnimationFrame(()=>{
 pour=chromeSurface(molten);molten=$("fluid");
 fly=flyBy($('flight'));
 start=sceneNow();requestAnimationFrame(draw);
});
