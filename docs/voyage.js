function journey(){
 const end=endStop,route=[0,1,2.97,4.22,5.22,6.24,7.4,8.82,9.4,...works.map((w,i)=>10.61+2.55*i/Math.max(1,works.length-1)),14.46,15.31,end];
 const bg=$('space'),under=bg.getContext('2d');
 const intro=$('intro'),jump=$('jump'),trail=$('trail'),details=$('detail'),menu=$('menu');
 const traveller=$('traveller'),stageRoot=traveller.parentNode;
 const actor=cast($('actor')),pi=Math.PI,S=Math.sin,C=Math.cos,step=(a,b,x)=>ease((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
 let at=0,speed=0,initial=true,shortcutMode=false,release=0,direction=0,lastInput=0,forward=false;
 const gallery=archiveView(go,()=>{direction=1;goal=at;speed=0;cue('enter')});
 function go(p,quick=false){
  if(direction||details.open||stage!==2||hint.hidden)return;
  forward=p>goal;lastInput=performance.now();shortcutMode=quick;goal=Math.min(end,Math.max(0,p));
 }
 function advance(n){
  const dest=n>0?route.find(p=>p>goal+.04):route.slice().reverse().find(p=>p<goal-.04);
  go(dest??(n>0?end:0))
 }
 function close(){
  if(details.open)details.close();
  direction=-1;cue('return');
 }
 $('closeSheet').onclick=close;
 $('hush').onclick=()=>{sound(!enabled);$('hush').textContent=enabled?'Sound on':'Sound off'};
 details.oncancel=e=>{e.preventDefault();close()};
 function reset(){
  if(details.open)details.close();
  if(menu.open)menu.close();
  gallery.reset();revealStart=null;jump.classList.remove('folded');
  at=speed=direction=release=0;initial=true;shortcutMode=forward=false;
  for(const el of [intro,jump,trail,bg,$('contact')])el.hidden=true;
  actor(0,0,0,0,0,0,0);molten.style.maskImage='';molten.style.filter='';molten.style.scale='';
  field.style.transform='';quietDrag();journeyAudio(0,0,0);
 }
 function glow(c,x,y,r,rgb,a){
  if(r<1||a<=0)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function vanish(x,u){
  const p=step(7.72,9.25,x),align=step(9.04,9.77,x);
  return {X:W*.5+u*.117*S(p*2*pi)*(1-align),Y:H*.5-u*.223*(1-align),plunge:p};
 }
 let bind;
 fetch('rig/bones.json'+actorRevision).then(r=>r.json()).then(data=>bind=data).catch(()=>{});
 function boots(x,t,cx,cy,size,u){
  const base=H*.845/u;
  if(x<4.18||!bind)return [-.06,base,.06,base];
  const pose=choreography(bind,x,t,0,calm,mx),{bones,orbit,camera}=pose;
  const foot=j=>{
   const [a,b,c]=bind.joints[j],v=[a,b-.04,c+.013,1];
   const p=[0,1,2].map(i=>v.reduce((acc,d,k)=>acc+d*bones[j*16+4*k+i],-camera[i]));
   const [X,Y,Z]=[0,1,2].map(i=>p.reduce((acc,d,k)=>acc+d*orbit[k*3+i],0));
   const ratio=camera[3]*size*.5/(1-.38*Z);
   return [(cx-W*.5+X*ratio)/u,(cy-Y*ratio)/u]
  };
  return foot(49).concat(foot(53));
 }
 function aperture(x,t,u,cx,cy,size){
  if(x>=5.18){if(x<=14.91)molten.hidden=true;return}
  const rise=step(1.04,1.72,x),radius=1.62*Math.max(W,H);
  const zoom=mix(1,radius/scale,rise*rise);
  const anchor=boots(x,t,cx,cy,size,u);
  const flow=x<1.72?null:{
   path:[radius/u,step(1.72,2.95,x)**1.52,step(3.92,4.93,x),step(4.79,5.17,x)],
   frame:[W/u,H/u,0,H*mix(.218,.405,step(2.27,2.91,x))/u],
   contact:anchor
  };
  pour(t,1,0,mx*(1-rise),my*(1-rise),1,0,flow);
  molten.style.transform=flow?'translate(-50%,-47.5%)':'translate(-50%,-50%) scale('+zoom+')';
  molten.style.opacity=1;
  molten.style.filter='none';
 }
 function crimson(c,x,t,u,cx,cy){
  const alpha=step(7.67,8.19,x)*step(9.99,9.34,x);
  if(!alpha)return;
  const {X,Y,plunge}=vanish(x,u);
  const course=step(7.72,9.47,x),arch=step(8.92,9.86,x);
  const rush=plunge*(.52+.48*clamp(Math.abs(speed)/2.6))+.47*step(9.56,10.08,x)*clamp(Math.abs(speed));
  const turn=course*4.82+.86*(x-8)+.38*S(.58*t);
  const pulse=(.085*t+course*.86+.22*x)%1;
  const points=[],N=118,side=1;
  for(let j=0;j<=N;j++){
   const v=j/N,q=v*v,k=q/.57;
   // Two cubic segments share a tangent at the pilot. The second one
   // finishes beyond the viewport, even at the widest bank.
   const a=clamp(k),b=clamp((q-.57)/.43),h=a*a*(3-2*a);
   const curve=u*(.23*S(turn)+.09*C(.5*turn))*(1-.45*arch);
   const dx=u*(.12*S(turn+1.16)-.05*side),dy=H*.23;
   const Xp=mix(X,cx,h)+curve*8.1*a*(1-a)**2+dx*(a*a*(a-1)+b*(1-b)**2)
    +u*b*b*((.33*S(turn+.71)-.39*side)*(2-b)-.17*S(turn)*b);
   const high=cy+.031*u;
   const Yp=mix(Y,high,h)+u*(.68*C(turn)+.23)*a*(1-a)**2+dy*(a*a*(a-1)+b*(1-b)**2)
    +(H*1.28-high)*b*b*(2-b);
   const roll=.18+.82*Math.abs(C(7*q+turn*.84+t*.46));
   const w=(dpr*.72+u*.009*q**1.43)*(.39+.89*roll);
   const head=step(7.66,8.9,x);
   points.push({x:Xp,y:Yp,w:w*(.1+.90*step(1-head-.105,1-head+.04,v))});
  }
  c.save();c.globalCompositeOperation='lighter';
  // Variable width strips, from the diffuse spill to the incandescent edge.
  function strip(factor,shift,color,gain){
   c.globalAlpha=alpha*gain;c.fillStyle=color;c.beginPath();
   for(const dir of [1,-1]){
    for(let m=0;m<=N;m++){
     const i=dir>0?m:N-m,p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(N,i+1)];
     const dx=b.x-a.x,dy=b.y-a.y,w=p.w*(factor*dir+shift)/Math.max(.001,Math.hypot(dx,dy));
     c.lineTo(p.x-dy*w,p.y+dx*w);
    }
   }
   c.closePath();c.fill()
  }
  strip(10,0,'#fc001c',.032);strip(6,0,'#fb001d',.069);
  strip(3.1,0,'#ff0017',.15);strip(1.77,0,'#ff0017',.31);
  strip(1,0,'#d50421',.93);strip(.36,-.23,'#ff4640',.93);
  strip(.088,.86,'#ff6154',.84);strip(.095,-.4,'#ffe3ce',.86);
  c.globalAlpha=alpha;
  for(let j=0;j<3;j++){
   const k=(pulse+.333*j)%1,f=(1-k)*N;
   const a=points[Math.floor(f)],b=points[Math.ceil(f)];
   const sx=mix(a.x,b.x,f%1),sy=mix(a.y,b.y,f%1);
   glow(c,sx,sy,u*(.045+.08*(1-k)),'255,0,24',.45*S(pi*k));
   glow(c,sx,sy,a.w*2.5,'255,143,112',.81*S(pi*k));
  }
  c.restore();
 }
 let revealStart=null;
 const heading=intro.querySelector('span'),jumpLabel=jump.querySelector('span');
 function signature(x,now){
  const visible=x>=2.31&&x<4.51;
  intro.hidden=!visible;
  if(!visible){
   revealStart=null;
   if(x>=4.51)jump.classList.add('folded');
   return;
  }
  if(revealStart===null)revealStart=now;
  const elapsed=calm?5:(now-revealStart)/1000;
  const turn=elapsed<1.08?0:elapsed<2.46?1:2;
  const text=turn===1?'CREATIVE DESIGNER':'RUPAK BERA';
  const local=elapsed-[0,1.08,2.46][turn];
  const read=step(.02,.42,local)*(turn===2?1:step(turn===0?1.08:1.38,turn===0?.86:1.16,local)),spread=step(2.87,3.98,elapsed);
  const maxTrack=Math.min(1.64,innerWidth*.00165);
  heading.style.setProperty('--track',mix(.19,maxTrack,spread)+'em');
  if(heading.textContent!==text)heading.textContent=text;
  heading.style.transform='translateY('+((1-read)*.72)+'em)';
  heading.style.filter='blur('+((1-read)*6)+'px)';
  intro.style.opacity=step(4.5,4.13,x)*read;
  if(spread>.01)jump.classList.add('folded');
 }
 function paint(now,dt){
  const t=calm?0:now*.001;
  if(details.open){journeyAudio(at,0,1);return true}
  if(direction){
   release=clamp(release+direction*(calm?1:dt/(direction>0?.62:.56)));
   if(release===1&&direction>0){direction=0;gallery.show()}
   if(release===0&&direction<0){direction=0;gallery.layout(at,t,dt,1,0,0);gallery.restoreFocus()}
  }else if(!menu.open){
   if(now-lastInput>345&&!swiping&&forward&&!shortcutMode){
    if(goal>1.46&&goal<2.23)goal=2.31;
    if(goal>9.64&&goal<10.5)goal=10.61;
    if(goal>15.5&&goal<16.68)goal=end;
   }
   if(goal>10.61&&goal<13.16&&!swiping&&!gallery.simple&&now-lastInput>165){
    const step=2.55/Math.max(1,works.length-1);
    goal=10.61+step*settleSlot((goal-10.61)/step,forward);
   }
   const before=at,diff=goal-at;
   const limit=shortcutMode?9:at>=10.61&&at<=13.16?.62:goal<at?1.77:at<1.17?.69:at<3.1?.44:at<5.22?.46+.40*step(3.28,4.15,at)*step(5.14,4.25,at):at<7.72?.44+.32*step(5.52,6.08,at)*step(6.94,6.24,at):
     at<9.22?.66+.56*step(7.97,8.87,at):at<10.83?.46:at<11.55?.32:at<12.68?.63:at<15.61?.38:.49;
   at=calm?goal:at+Math.sign(diff)*Math.min(Math.abs(diff)*(1-Math.exp(-(6+5*step(7.9,8.53,at)*step(9.6,9.16,at))*dt)),dt*limit);
   if(Math.abs(at-goal)<.0006)at=goal;
   speed=(at-before)/Math.max(.001,dt);
  }
  const x=at,shot=approach(x),mobile=W<=H,u=Math.min(H,W);
  if(!hint.hidden){
   jump.hidden=release>.01||(x>10.2&&x<13.59);trail.hidden=false;
   trail.firstElementChild.style.transform='scaleX('+x/end+')';
   const msg=x<.68?(mobile?'Swipe to merge':'Scroll to merge'):x<2.46?'Reveal':x<4.65?'Orbit':x<6.3?'Transform':x<7.12?'Fuse':x<8.28?'Launch':x<9.38?'Dive':x<10.4?'Enter orbit':x<13.36?'Descend':x>=end-.1?'Back to start':x<15.5?'Follow the thread':'Let’s talk';
   if(hint.querySelector('span').textContent!==msg)hint.querySelector('span').textContent=msg;
   hint.querySelector('svg').style.transform=x>=end-.1?'rotate(180deg)':'';
   hint.style.visibility=release>.01||gallery.simple?'hidden':'';
  }
  journeyAudio(x,speed,release,shortcutMode);
  const inSpace=x>1.02;
  bg.hidden=!inSpace;
  if(!inSpace){

   actor(0,t,0,0,0,0,0);intro.hidden=true;gallery.layout(x,t,dt,0,0,0);$('contact').hidden=true;
   molten.style.maskImage='';molten.style.scale='';molten.style.filter='';
   return false;
  }
  $('flight').hidden=true;
  field.style.opacity=0;
  if(bg.width!==W||bg.height!==H){bg.width=W;bg.height=H}
  under.clearRect(0,0,W,H);
  gallery.layout(x,t,dt,0,0,release);
  const portrait=step(1.55,1.72,x)*(1-step(4.78,5.38,x));
  const launch=step(7.76,8.69,x),pursuit=step(8.56,9.04,x)*step(9.44,9.04,x);
  const cruise=step(9.04,9.93,x),drift=step(10,10.92,x);
  const cross=step(8.58,9.11,x)*step(9.58,9.11,x);
  const dip=step(7.63,8.62,x)*step(9.75,9.18,x);
  const rise=step(5.14,6.52,x)*step(7.85,7.07,x),coil=step(7.16,7.71,x)*step(8.36,7.71,x);
  let cx=W*(.5-cruise*(mobile?.25:.30))
   +u*(.104*S(pi*launch)+.071*S(2*pi*rise)-.095*dip+.104*cross+.008*cruise*S(t*1.19)+.062*cruise*shot.bank);
  let cy=H*(.475+.052*step(2.8,2.19,x)+.072*portrait-.093*dip-.082*cross+(mobile?.208:.107)*cruise)
   +u*(.012*S(t*1.67)-.034*rise+.065*coil-.038*S(pi*launch)+.049*cruise*shot.bank);
  const compression=step(7.23,7.75,x)*step(8.51,7.75,x);
  const zoom=1-.308*launch+.23*pursuit-.075*cruise+.076*shot.hover+
    (calm?0:.078*compression-.061*step(3.36,4.09,x)*step(4.95,4.09,x));
  const bodySize=Math.min(H*.89,W*1.14);
  const framed=mobile?mix(bodySize,Math.min(H*.57,W*1.14),cruise):bodySize;
  let size=mix(framed,H*.98,portrait)*zoom*(1+1.55*step(2.87,1.86,x));
  const pov=step(9.32,9.94,x),out=step(13.66,14.45,x),home=step(14.92,16.48,x);
  const leg=7.71+2.25*step(13.62,16.04,x);
  let pose=x;
  if(x>9.3){
   // Move from the chase camera to the visor, then pull back on the way out.
   pose=mix(Math.min(x,9.54),8.85,out);
   pose=mix(pose,14.72,home);
   if(out){
    cx=W*mix(.5+.15*S(leg*4),mobile?.19:.21,home)+u*.018*S(.84*t);
    cy=H*mix(.55,mobile?.198:.421,home)+u*.027*S(1.28*t);
    size=u*mix(.51,mobile?.42:.665,home)*(1+.52*(1-out));
   }else{
    cx=mix(cx,W*.5,pov);
    cy=mix(cy,H*.6,pov);
    size*=1+2.94*pov*pov;
   }
  }
  if(portrait>0)glow(under,cx,cy-.07*u,u*.54,'164,4,28',portrait*.23);
  if(x>5&&x<8.3)glow(under,cx+.21*u*S(5*x),cy-.082*u,u*.57,'211,0,23',step(5,6.34,x)*step(8.3,7.07,x)*.34);
  if(x<15.45)aperture(x,t,u,cx,cy,size);
  crimson(under,out?leg:x,t,u,cx,cy);
  const visible=(1-step(9.72,9.94,x))+step(13.69,14.08,x);
  if(x>9.94&&x<13.69){
   // First-person camera, with the two actual alloy forearms in the lower corners.
   const extent=Math.min(W*.925,H*1.5);
   const lift=step(9.94,10.46,x)*step(13.69,13.26,x);
   const shoulder=H*.80-extent*.187+H*.22*(1-lift);
   actor(11,t,-1,W*.5+u*.013*mx,shoulder+u*.015*S(t*1.2),extent,gallery.simple?0:lift*(1-release)*.84,mx)
  }else actor(pose,t,0,cx,cy,size,x>1.65?visible:0,home?1:mx);
  signature(x,now);
  return true
 }
 return {paint,reset,advance,go,end,get simple(){return gallery.simple},browse:gallery.browse,get position(){return at},get rate(){return speed},get inDetail(){return direction!==0||details.open||menu.open},get modal(){return details.open},cancel:close}
}

// A single mouse-wheel notch often covers only a third of a stop.
// Give it enough momentum to settle on the next work in either direction.
function settleSlot(slot,forward){
 const fraction=slot-Math.floor(slot);
 if(fraction<.21)return Math.floor(slot);
 if(fraction>.79)return Math.ceil(slot);
 return forward?Math.ceil(slot):Math.floor(slot)
}
