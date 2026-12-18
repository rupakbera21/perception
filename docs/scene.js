const $=id=>document.getElementById(id);
const field=$('field'),ctx=field.getContext('2d',{alpha:false});
const words=$('words'),enter=$('enter'),controls=$('controls'),hint=$('hint');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>clamp(x)**2*(3-2*clamp(x));
let W,H,dpr,scale,px=0,py=0,mx=0,my=0,frame=0,stage=0,start=performance.now(),last=0,progress=0,goal=0,fly;
const chars='.:;+/%$#@0123456789ABCDEF<>~*{}';
let seed=95;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const random=Float32Array.from({length:65536},rand);
const atlas=document.createElement('canvas');
atlas.width=chars.length*20;atlas.height=48*24;
let ac=atlas.getContext('2d');
ac.font='bold 20px monospace';ac.textBaseline='middle';ac.textAlign='center';
for(let j=0;j<48;j++){
 let a=j%16/15;
 ac.fillStyle=j<16?'rgb('+255*a+','+a*a*38+','+a*56+')':j<32?'rgb('+255*a+','+242*a+','+235*a+')':'rgb('+(63*a+170*a*a)+','+246*a+','+255*a+')';
 [...chars].forEach((c,i)=>ac.fillText(c,i*20+10,j*24+12));
}
const water=waterSurface();
const backplane=document.createElement('canvas'),paper=backplane.getContext('2d',{alpha:false});
let painted=-1;
function fit(){
 dpr=Math.min(2,devicePixelRatio,Math.sqrt(2450000/(innerWidth*innerHeight)));
 frame=0; W=field.width=Math.round(innerWidth*dpr);
 H=field.height=Math.round(innerHeight*dpr);
 backplane.width=W;backplane.height=H;painted=-1;water.resize(W,H,dpr);
 scale=Math.min(W*(W<H?.253:.191),H*.32);
}
fit();addEventListener('resize',fit);
// Edge-to-edge glyphs. A slow two-dimensional noise field selects tone and density.
function noise(x,y){
 let ix=Math.floor(x),iy=Math.floor(y),a=(ix+iy*283)&65535;
 let fx=ease(x-ix),fy=ease(y-iy);
 return (random[a]*(1-fx)+random[(a+1)&65535]*fx)*(1-fy)
       +(random[(a+283)&65535]*(1-fx)+random[(a+284)&65535]*fx)*fy;
}
const watcher=makeWatcher();

function ascii(t,hero){
 paper.fillStyle='#020203';paper.fillRect(0,0,W,H);
 const cell=Math.max(5.6*dpr,W/227),line=cell*1.46;
 const cols=Math.ceil(W/cell)+2,rows=Math.ceil(H/line)+2;
 const time=t*.092;
 for(let i=0;i<cols;i++){
  const speed=(.45+random[i]*1.18)*(random[i+245]<.27?-1:1);
  const slide=t*speed;
  const base=Math.floor(slide);
  const X=(i-.23)*cell;
  for(let j=-1;j<rows;j++){
   let u=i/cols,v=j/rows;
   const index=(i+(j-base)*293)&65535,r=random[index];
   const Y=(j+slide-base)*line;
   if(Y < -line||Y>H||X>W)continue;

   let a=u*3.22+time,b=v*2.75-time*.43;
   let l=noise(a,b),n=noise(a*2.48+l*2.9,b*2.3+time+l);
   let tex=noise(a*6+n,b*7+time*2+l);
   let edge=Math.max(0,1-Math.abs(l*.54+n*.32+tex*.14-.545)*13);
   let lum=.104+.53*edge**2+.117*l+.18*n;
   let center=Math.hypot((u-.5)*2.15,(v-.45)*3.55);
   let fall=.17+.83*ease((center-.19)/.58);
   let strength=(fall+hero*.16)*(.5+.56*r)*lum*(.38+.62*ease((1-v)/.17));
   let silver=(n+.35*tex>.85||l<.42);

   const seq=(index+Math.floor(t*(2.3+r*3.2)+r*10)*43)&65535;
   let glyph=Math.floor(random[seq]*chars.length);
   if(r<.125)glyph=0;
   const level=Math.min(15,Math.max(1,Math.floor(strength*(silver?11:15))));
   paper.drawImage(atlas,glyph*20,(level+(silver?16:0))*24,20,24,X-cell*.25,Y-cell*.18,cell*1.5,cell*1.7);
  }
 }
 painted=t;
}
function beneath(t){
 const {dx,dy,clear,light}=water;
 const unit=Math.min(H*.36,W*.48),watchX=W*(.5+.045*mx),watchY=H*(.226+.03*my);
 const zoom=unit*(1+.022*Math.sin(t*1.76)),N=watcher.size;
 const cell=Math.max(dpr*7.6,W/183),line=cell*1.38;
 for(let i=0;i<=W/cell;i++){
  const X=i*cell,rnd=random[i+23],shift=(t*(.32+.58*rnd))%1;
  for(let j=-1;j<=H/line;j++){
   const Y=(j+shift)*line,q=water.at(X,Math.max(0,Y)),rub=clear[q];
   if(rub<.012&&light[q]<.012)continue;
   const seq=(i*127+j*257+Math.floor(t*2.4+7*rnd))&65535;
   const gx=X+dx[q],gy=Y+dy[q];
   if(rub<.07){
    ctx.globalAlpha=light[q]*.86;
    ctx.drawImage(atlas,(random[seq]*29|0)*20,28*24,20,24,gx,gy,cell*1.55,cell*1.8);
    continue;
   }
   const alpha=ease((rub-.07)/.35),r=random[seq];
   const x=(X-watchX)/zoom,y=(Y-watchY)/zoom;
   const row=Math.floor((y+1.04)*N/3);
   let col=Math.floor((x+1.5)*N/3),pigment=0,eye=0;
   if(col>=0&&col<N&&row>=0&&row<N){
    const z=watcher.depth[row*N+col];
    col-=Math.round(mx*z*N*.052);
    const idx=(row-Math.round(my*z*N*.035))*N+col;
    pigment=watcher.tones[idx]||0;
    const ex=Math.abs(x-mx*.104)-.26,ey=y-my*.056+.34*(Math.abs(x)-.26);
    eye=Math.exp(-ex*ex*340-ey*ey*810)+.62*clamp(1-Math.abs(ey)/.058-Math.abs(ex)/.192);
   }
   const face=ease((.85-Math.abs(x))/.32)*ease((.92-Math.abs(y))/.31);
   const ink=clamp((.4+.44*r)*(1-face*.86)+pigment*1.23+.08);
   const stripe=i%4===0;
   ctx.globalAlpha=alpha;
   ctx.fillStyle=face>.7?'#02101c':stripe?'#0a384e':'#052438';
   ctx.fillRect(X,Y,cell+1,line+1);
   if(stripe&&face<.75){
    ctx.fillStyle='#6396ac';ctx.fillRect(X,Y,dpr*.78,line+1);
   }
   const glyph=eye>.27?8:8+Math.floor(r*15);
   const tone=eye>.12?Math.min(15,Math.round(5+eye*14)):32+Math.round(ink*15);
   ctx.drawImage(atlas,glyph*20,tone*24,20,24,gx-cell*.27,gy-cell*.18,cell*1.53,cell*1.68);
  }
 }
 ctx.globalAlpha=1;
}
function scramble(text,n){
 if(calm)return text;
 return [...text].map((c,i)=>i<text.length*n||c==='\n'||c===' '?c:chars[Math.floor(Math.random()*chars.length)]).join('');
}
let stamp=-1,velocity=0,pour,lastField=-1,ready=false;
let molten=$('fluid');
function phaseTitle(now,elapsed){
 // The counter times the opening sequence. It never measures network bytes.
 const span=calm?1.6:6.8;
 const p=clamp(elapsed/span);
 $('value').textContent=Math.floor(p*100);
 if(ready)return;
 if(now-stamp>=55){
  stamp=now;
  const first=p<.47;
  let n=first?p/.47:(p-.47)/.53;
  const visible=n<.25?ease(n/.25):1-ease((n-.66)/.28);
  const phrase=first?'RUPAK BERA\nCREATIVE DESIGNER':'COMPUTER SCIENCE';
  words.textContent=scramble(phrase,visible);
  words.style.opacity=ease(n/.065)*(1-ease((n-.84)/.12));
 }
 if(p===1){
  ready=true;words.hidden=true;

  $('audio').hidden=$('silent').hidden=false;
 }
}
let quoteText='',typedCount=-1;
function launch(now){
 stage=1;start=now;stamp=-1;typedCount=-1;
 quoteText=innerWidth<590?'THE FIRST GLANCE TELLS YOU\nWHAT’S THERE.\nTHE SECOND TELLS YOU\nWHAT’S WATCHING.':'THE FIRST GLANCE TELLS YOU WHAT’S THERE.\nTHE SECOND TELLS YOU WHAT’S WATCHING.';
 $('quote').hidden=false;$('quote').style.opacity=1;
 enter.hidden=true;enter.inert=true;typeQuote(0);
}
function typeQuote(elapsed){
 const count=calm?quoteText.length:Math.min(quoteText.length,Math.floor(elapsed/.042));
 if(count!==typedCount){
  if(count>0&&!calm)typing(quoteText[count-1]);
  typedCount=count;$('typed').textContent=quoteText.slice(0,count);
  const tail=quoteText.slice(count),k=Math.min(3,tail.split('\n')[0].length);
  $('noise').textContent=scramble(tail.slice(0,k),0);
  $('remaining').textContent=tail.slice(k);
 }
}
const bead=$('bead');
let bx=0,by=0,hx=0,hy=0;
function hideCursor(){
 bead.hidden=true;document.body.classList.remove('pulling');
}
function stretchCursor(dt){
 if(bead.hidden)return;
 const lag=1-Math.exp(-dt/(.036+.071*water.volume));
 bx+=(hx-bx)*lag;by+=(hy-by)*lag;
 const dx=hx-bx,dy=hy-by,len=Math.min(49,Math.hypot(dx,dy));
 const angle=Math.atan2(dy,dx);
 const x=hx-Math.cos(angle)*len*.58,y=hy-Math.sin(angle)*len*.58;
 bead.style.transform='translate3d('+(x-9)+'px,'+(y-9)+'px,0) rotate('+angle+'rad) scale('+(1+len*.047)+','+(1-len*.008)+')';
}
addEventListener('blur',()=>{hideCursor();quietDrag()});
document.documentElement.addEventListener('pointerleave',hideCursor);
function draw(now){
 requestAnimationFrame(draw);
 if(now-last<(calm?80:12))return;
 let dt=Math.min(.1,(now-last)/1000);last=now;
 const lag=1-Math.exp(-dt*6.8);mx+=(px-mx)*lag;my+=(py-my)*lag;
 let elapsed=Math.max(0,(now-start)/1000), t=calm?1:now/1000;
 let hero=stage===2?(calm?1:ease(elapsed/.76)):0;
 const wet=stage===2&&water.tick(now,dt);

 if(!wet&&calm&&stage===2&&frame===W+H+stage&&goal===progress)return;
 const repaint=painted<0||frame!==W+H+stage||(!calm&&now-lastField>(stage===2&&elapsed<2.9?90:62));
 if(repaint){ascii(t,hero);lastField=now}
 if(repaint||wet){
  ctx.drawImage(backplane,0,0);
  if(wet){beneath(t);water.shimmer(ctx)}
 }
 if(stage===2){stretchCursor(dt);exposureSound(water.volume);jellySound(dt)}
 frame=W+H+stage;
 if(stage<2){
  if(stage===0){phaseTitle(now,elapsed);return}
  const span=calm?2.25:quoteText.length*.042+1.16;
  if(elapsed<span){
   typeQuote(elapsed);$('quote').style.opacity=1-ease((elapsed-span+.33)/.33);return;
  }
  const time=elapsed-span;
  $('quote').hidden=true;words.hidden=false;words.className='title';
  if(now-stamp>43){
   stamp=now;words.textContent=scramble('PERCEPTION',time/.33);
  }
  words.style.opacity=1-ease((time-.72)/.37);
  if(time>=(calm?.65:1.09)){
   stage=2;start=now;if(!calm)startPour(now);words.hidden=true;controls.hidden=false;
   if(document.activeElement===document.body)$('controls').focus({preventScroll:true});
  }
 }else{
  // The tip of the projected stream arrives at B before the rest drains into it.
  const fill=calm?1:clamp((elapsed-1.77)/3.86);
  if(!calm)fly(elapsed*1.286,t,scale/W,scale/H);
  if(fill===1&&!hint.hidden)hint.style.opacity=1;
  if(fill===1&&hint.hidden){hint.hidden=false;move(0)}
  // Damped spring maintains continuity when scrolling changes direction.
  if(calm){progress=goal;velocity=0}
  else for(let span=dt;span>0;span-=.01){
   const step=Math.min(span,.01);
   const contact=Math.exp(-(((progress-.265)/.15)**2));
   velocity+=((goal-progress)*12-velocity*(5+6.5*contact))*step;
   progress=clamp(progress+velocity*step);
  }
  if(Math.abs(progress-goal)<.001&&Math.abs(velocity)<.08){progress=goal;velocity=0}
  pour(t,progress,velocity,mx,my,fill);
 }
}
function begin(music){
 if(stage!==0||!ready)return;
 sound(music);
 launch(performance.now());
}
$('audio').onclick=()=>begin(true);$('silent').onclick=()=>begin(false);
$('sound').onclick=()=>sound(!enabled);
$('back').onclick=()=>{
 hideCursor();sound(false);resetPour();stage=0;goal=progress=velocity=mx=my=px=py=0;
 ready=false;stamp=-1;painted=-1;
 $('quote').hidden=$('audio').hidden=$('silent').hidden=$('flight').hidden=true;
 $('value').textContent='0';
 molten.hidden=true;water.resize(W,H,dpr);start=performance.now();controls.hidden=hint.hidden=true;
 words.hidden=enter.hidden=enter.inert=false;words.className='';words.style.opacity=enter.style.opacity=1;
};
function move(v){
 if(stage!==2||hint.hidden)return;
 goal=clamp(v);hint.querySelector('span').textContent=goal>.5?'Restore RB':(W<H?'Swipe to merge':'Scroll to merge');
 hint.querySelector('svg').style.transform=goal>.5?'rotate(180deg)':'';
}
hint.onclick=()=>move(goal>.5?0:1);
addEventListener('wheel',e=>move(goal+e.deltaY/650),{passive:true});
let touch,touchX,swipe;
addEventListener('touchstart',e=>{touch=e.touches[0].clientY;touchX=e.touches[0].clientX;swipe=null},{passive:true});
addEventListener('touchmove',e=>{const y=e.touches[0].clientY,x=e.touches[0].clientX;
 if(swipe===null&&Math.hypot(touch-y,touchX-x)>18)swipe=Math.abs(touch-y)>2*Math.abs(touchX-x);
 if(swipe){move(goal+(touch-y)/(innerHeight*.45));touch=y}},{passive:true});
addEventListener('pointermove',e=>{
 if(stage!==2||e.target.closest('button,nav')||(e.pointerType==='touch'&&swipe)){hideCursor();return}
 if(!calm&&e.pointerType==='mouse'){
  hx=e.clientX;hy=e.clientY;
  if(bead.hidden){bx=hx;by=hy;bead.hidden=false;document.body.classList.add('pulling')}
 }
 const now=performance.now();
 water.target(e.clientX*dpr,e.clientY*dpr,now);
 dragSound(e.clientX,e.clientY,now);
 if(!calm){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1}});
addEventListener('keydown',e=>{
 if(e.key==='ArrowDown')move(1);
 if(e.key==='ArrowUp')move(0);
 if(e.key.toLowerCase()==='m'&&stage===2)sound(!enabled);
 if(e.key==='Escape'&&stage===2)$('back').click();
});
ascii(0,0);
requestAnimationFrame(()=>{
 pour=chromeSurface(molten);molten=$("fluid");
 fly=flyBy($('flight'));
 start=performance.now();requestAnimationFrame(draw);
});
