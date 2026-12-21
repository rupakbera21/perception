function journey(){
 const end=endStop,route=[0,1,2.52,2.97,4.22,5.22,5.83,6.97,7.4,8.82,9.4,10.13,...works.map((w,i)=>10.61+2.55*i/Math.max(1,works.length-1)),14.0,14.89,15.31,16.08,end];
 const bg=$('space'),under=bg.getContext('2d');
 const intro=$('intro'),jump=$('jump'),trail=$('trail'),details=$('detail'),menu=$('menu');
 const actor=cast($('actor')),pi=Math.PI,S=Math.sin,C=Math.cos,step=(a,b,x)=>ease((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
 let at=0,speed=0,shortcutMode=false,release=0,direction=0,lastInput=0,forward=false;
 const gallery=archiveView(go,()=>{direction=1;goal=at;speed=0;cue('enter')},depart);
 let departure=null;
 // The exit shortcut leaves the current work in place and travels the
 // final leg. It never scrubs through the remaining projects.
 function depart(){
  departure=Math.min(13.16,at);at=Math.max(at,13.16);
  shortcutMode=false;forward=true;lastInput=performance.now();
  goal=14.89
 }
 function go(p,quick=false){
  if(direction||details.open||stage!==2||hint.hidden)return;
  if(departure!==null&&p<13.16){at=departure;departure=null}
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
  gallery.reset();revealStart=null;titleClock=0;jump.classList.remove('folded');
  departure=null;at=speed=direction=release=0;shortcutMode=forward=false;
  for(const el of [intro,jump,trail,bg,$('contact')])el.hidden=true;
  line.hidden=true;actor(0,0,0,0,0,0,0);molten.style.maskImage='';molten.style.filter='';molten.style.scale='';
  field.style.transform='';quietDrag();journeyAudio(0,0,0);
 }
 function glow(c,x,y,r,rgb,a){
  if(r<1||a<=0)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 let bind;
 fetch('rig/bones.json'+actorRevision).then(r=>r.json()).then(data=>bind=data).catch(()=>{});
 // The same rig projection aims the lens and anchors the two liquid feeds.
 function tracked(x,t,cx,cy,size,joints){
  const {bones,orbit,camera}=choreography(bind,x,t,0,calm,mx);
  return joints.map(j=>{
   const [a,b,c]=bind.joints[j],v=[a,b-(j===49||j===53?.04:0),c+.013,1];
   const p=[0,1,2].map(i=>v.reduce((acc,d,k)=>acc+d*bones[j*16+4*k+i],-camera[i]));
   const [X,Y,Z]=[0,1,2].map(i=>p.reduce((acc,d,k)=>acc+d*orbit[k*3+i],0));
   const ratio=camera[3]*size*.5/(1-.38*Z);
   return [cx+X*ratio,cy-Y*ratio]
  })
 }
 function boots(x,t,cx,cy,size,u){
  const base=H*.845/u;
  if(x<4.18||!bind)return [-.06,base,.06,base];
  return tracked(x,t,cx-W*.5,cy,size,[49,53]).flat().map(v=>v/u)
 }
 // Bake one environment sample from the portrait atlas. Refract that
 // sample on the metal instead of copying a live GL buffer between contexts.
 let likeness;
 const still=new Image();
 still.onload=()=>{
  const n=still.naturalWidth/4;
  likeness=document.createElement('canvas');likeness.width=likeness.height=n;
  likeness.getContext('2d').drawImage(still,2*n,n,n,n,0,0,n,n);
  still.onload=null;still.removeAttribute('src')
 };
 still.src=poseAtlas(2);
 function aperture(x,t,u,cx,cy,size){
  if(x>=5.18){if(x<=14.91)molten.hidden=true;return}
  const rise=step(1.04,1.72,x),radius=1.62*Math.max(W,H);
  const zoom=mix(1,radius/scale,rise*rise);
  const anchor=boots(x,t,cx,cy,size,u);
  const flow=x<1.72?null:{
   path:[radius/u,step(1.72,2.95,x)**1.52,step(3.92,4.93,x),step(4.79,5.17,x)],
   frame:[W/u,H/u,0,H*mix(.218,.405,step(2.27,2.91,x))/u],
   contact:anchor,likeness
  };
  pour(t,1,0,mx*(1-rise),my*(1-rise),1,0,flow);
  molten.style.transform=flow?'translate(-50%,-47.5%)':'translate(-50%,-50%) scale('+zoom+')';
  molten.style.filter='none';
 }
 function crimson(c,x,t,u,cx,cy,physical){
  if(x<=7.67||x>=9.99)return;
  const origin=physical>13?.755:1;
  const tail=mix(origin,1,step(7.67,8.47,x))*(1-step(9.36,9.99,x));
  const tip=origin*(1-step(7.67,8.84,x));
  const gate=passage(physical,t,Math.max(W,H)/u);
  const plunge=step(7.72,9.25,x);
  const dawn=step(14.08,14.7,physical),highSun=step(14.1,15.55,physical);
  const X=W*.5+u*mix(gate.dx,.24-.29*highSun,dawn);
  const Y=H*.5-u*mix(gate.dy,.11+.12*highSun,dawn);
  const course=step(7.72,9.47,x),arch=step(8.92,9.86,x);
  const rush=plunge*(.52+.48*clamp(Math.abs(speed)/2.6))+.47*step(9.56,10.08,x)*clamp(Math.abs(speed));
  const turn=course*4.82+.86*(x-8)+.38*S(.58*t);
  const pulse=(.085*t+course*.86+.22*x)%1;
  const points=[],N=118,side=1;
  for(let j=0;j<=N;j++){
   const v=mix(tip,tail,j/N),q=v*v,k=q/.57;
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

   points.push({x:Xp,y:Yp,w:w*(.23+.77*step(0,.12,j/N))});
  }
  c.save();c.globalCompositeOperation='lighter';
  // Variable width strips, from the diffuse spill to the incandescent edge.
  function strip(factor,shift,color,gain){
   c.globalAlpha=gain;c.fillStyle=color;c.beginPath();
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
  c.globalAlpha=1;
  for(let j=0;j<3;j++){
   const k=(pulse+.333*j)%1,f=(1-k)*N;
   const a=points[Math.floor(f)],b=points[Math.ceil(f)];
   const sx=mix(a.x,b.x,f%1),sy=mix(a.y,b.y,f%1);
   glow(c,sx,sy,u*(.045+.08*(1-k)),'255,0,24',.45*S(pi*k));
   glow(c,sx,sy,a.w*2.5,'255,143,112',.81*S(pi*k));
  }
  c.restore();
 }
 // Draw moving sections of a single stream. Its leading bead reaches
 // the inlet of B just as the first contour starts to fill.
 function recast(c,x,t,cx,cy,u,mobile){
  const front=step(15.36,15.91,x),back=step(15.88,16.65,x);
  const box=Math.min(.69*scale,.62*W/3.1);
  const tx=W*(mobile?.5:.595)+1.46*box,ty=H*(mobile?.44:.455)-box*.4;
  const sx=cx+u*.028,sy=cy-u*.037;
  c.save();c.lineCap='round';
  for(let strand=0;strand<3;strand++){
   const offset=(strand-1)*.023;
   const phase=t*1.65+strand*2;
   const point=v=>{
    const arc=4*v*(1-v);
    return [mix(sx,tx,v)+u*arc*(.022*C(phase+v*9)+offset+.062),
     mix(sy,ty,v)-u*arc*((mobile?.092:.133)+.021*S(v*8-phase)+offset)]
   };
   const lo=mix(back,front,.06*strand),hi=mix(front,back,.08*strand);
   const widths=[1,.78,.34,.12],tints=['#1d1527','#847e94','#fffaff','#fff'];
   for(let j=0;j<widths.length;j++){
    let [a,b]=point(lo);
    c.strokeStyle=strand===2&&j===2?'#ff3850':tints[j];
    for(let i=1;i<=54;i++){
     const f=i/54,v=mix(lo,hi,f),[d,e]=point(v);
     const r=u*(strand===1?.026:.008)*Math.sqrt(hi-lo)*(.42+.21*S(18*v-phase)+.77*f**9);
     const shift=r*(j===2?-.16:j===3?.3:0);
     c.lineWidth=Math.max(.01,r*widths[j]);c.beginPath();c.moveTo(a,b+shift);
     c.lineTo(d,e+shift);c.stroke();a=d;b=e
    }
   }
  }
  c.restore()
 }
 let revealStart=null,titleClock=0;
 const heading=intro.querySelector('span');
 function signature(x,now){
  const visible=x>=2.69&&x<4.51;
  intro.hidden=!visible;
  if(!visible){
   revealStart=null;titleClock=0;
   if(x>=4.51)jump.classList.add('folded');
   return;
  }
  if(revealStart===null)revealStart=now;
  titleClock=Math.max(titleClock,(now-revealStart)/1000,4*step(2.69,4.16,x));
  const elapsed=calm?5:titleClock;
  const turn=elapsed<1.08?0:elapsed<2.46?1:2;
  const text=turn===1?'CREATIVE DESIGNER':'RUPAK BERA';
  const local=elapsed-[0,1.08,2.46][turn];
  const read=step(.02,.42,local)*(turn===2?1:step(turn===0?1.08:1.38,turn===0?.86:1.16,local)),spread=step(2.87,3.98,elapsed);
  const maxTrack=Math.min(1.64,innerWidth*.00165);
  heading.style.setProperty('--track',mix(.19,maxTrack,spread)+'em');
  if(heading.textContent!==text)heading.textContent=text;
  const lift=step(4.09,4.5,x);
  heading.style.transform='translateY('+((1-read)*3-3*lift)+'em)';
  if(spread>.01)jump.classList.add('folded');
 }
 // Each line appears at a pause in the camera move. Scroll back to unwind it.
 const line=$('perspective');
 // A cue has four distances: enter, hold, release, clear. Both lines
 // travel through independent masks, driven by distance even in reverse.
 const beats=[
  [-.6,-.1,.27,.82,'From a distance,','I’m just two letters.','below'],
  [2.12,2.43,2.57,2.78,'Look','closer.','portrait'],
  [4.66,5.07,5.33,5.68,'What you see','is only the surface.','launch'],
  [6.98,7.32,7.58,7.98,'Let me show you','what lies within.','launch'],
  [8.29,8.69,9.05,9.53,'Every creation','begins with a thought.','launch'],
  [9.83,10.08,10.2,10.43,'These','are mine.','left'],
  [13.54,13.87,14.06,14.39,'Now, take','a step back.','exit'],
  [14.94,15.24,15.4,15.69,'You’ve seen','what I create.','left'],
  [15.7,15.98,16.17,16.52,'Now, meet the','person behind it.','above']
 ];
 function caption(x,now){
  const beat=beats.find(([a,,,d])=>x>a&&x<d);
  line.hidden=!beat;
  if(!beat)return;
  const [a,b,c,d,first,second,place]=beat;
  if(line.firstElementChild.textContent!==first){
   line.firstElementChild.textContent=first;line.lastElementChild.textContent=second;
   line.dataset.place=place
  }
  const entered=a<0?step(4.72,5.62,(now-start)/1000):step(a,b,x);
  const leaving=step(c,d,x);
  if(calm&&a<0&&hint.hidden){line.hidden=true;return}
  for(let i=0;i<2;i++){
   const y=calm?0:1-clamp(entered*1.25-.25*i)-clamp(leaving*1.25-.25*i);
   const style=line.children[i].style;
   style.setProperty('--dy',y*115+'%');
   style.setProperty('--top',(-10+Math.max(0,-y)*115)+'%');
   style.setProperty('--bottom',(-10+Math.max(0,y)*115)+'%')
  }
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
    if(goal>1.23&&goal<2.41)goal=2.52;
    if(goal>9.55&&goal<10.08)goal=10.13;
    if(goal>10.18&&goal<10.5)goal=10.61;
    if(goal>14.26&&goal<14.8)goal=14.89;
    if(goal>15.5&&goal<16.03)goal=16.08;
    if(goal>16.22&&goal<16.94)goal=end;
   }
   if(goal>10.61&&goal<13.16&&!swiping&&!gallery.simple&&now-lastInput>165){
    const step=2.55/Math.max(1,works.length-1);
    goal=10.61+step*settleSlot((goal-10.61)/step,forward);
   }
   const before=at,diff=goal-at;
   const limit=shortcutMode?9:at>=10.61&&at<=13.16?.62:goal<at?1.77:at<1.17?.69:at<3.1?.44:at<5.22?.46+.40*step(3.28,4.15,at)*step(5.14,4.25,at):at<7.72?.44+.32*step(5.52,6.08,at)*step(6.94,6.24,at):
     at<9.23?.48+.34*step(7.97,8.87,at):at<10.61?.37+.46*step(9.27,9.77,at)*step(10.41,9.77,at):
     at<15.61?.39+.59*step(13.91,14.49,at)*step(15.14,14.49,at):.49;
   at=calm?goal:at+Math.sign(diff)*Math.min(Math.abs(diff)*(1-Math.exp(-(6+5*step(7.9,8.53,at)*step(9.6,9.16,at))*dt)),dt*limit);
   if(Math.abs(at-goal)<.0006)at=goal;
   if(departure!==null&&at>=14)departure=null;
   speed=(at-before)/Math.max(.001,dt);
  }
  const x=at,shot=approach(x),mobile=W<=H,u=Math.min(H,W);
  if(!hint.hidden){
   jump.hidden=release>.01||(x>10.2&&x<13.59);trail.hidden=false;
   trail.firstElementChild.style.transform='scaleX('+x/end+')';
   const msg=x<.68?(mobile?'Swipe to merge':'Scroll to merge'):x<2.46?'Reveal':x<2.75?'Meet Rupak':x<4.65?'Orbit':x<5.7?'Transform':x<6.58?'Fuse':x<7.12?'Step back':x<8.28?'Launch':x<9.38?'Approach gate':x<10?'Cross the threshold':x<10.4?'Explore work':x<13.12?'Descend':x<14.68?'Return to space':x>=end-.1?'Back to start':x<15.5?'Follow the thread':x<16.4?'Meet me':'Let’s talk';
   if(hint.querySelector('span').textContent!==msg)hint.querySelector('span').textContent=msg;
   hint.querySelector('svg').style.transform=x>=end-.1?'rotate(180deg)':'';
   hint.style.visibility=release>.01||gallery.simple?'hidden':'';
  }
  journeyAudio(x,speed,release,shortcutMode,t);
  const inSpace=x>1.02;
  bg.hidden=!inSpace;
  if(!inSpace){

   caption(x,now);actor(0,t,0,0,0,0,0);intro.hidden=true;gallery.layout(x,t,dt,0,0,0);$('contact').hidden=true;
   molten.style.maskImage='';molten.style.scale='';molten.style.filter='';
   return false;
  }
  $('flight').hidden=true;
  field.hidden=true;
  if(bg.width!==W||bg.height!==H){bg.width=W;bg.height=H}
  under.clearRect(0,0,W,H);
  gallery.layout(x,t,dt,0,0,release,departure);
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
  if(mobile){
   // Keep the title above the visor in portrait orientation.
   cy+=H*.165*step(1.85,2.42,x)*step(3.06,2.52,x);
   cy+=H*.105*step(4.62,5.04,x)*step(5.75,5.29,x);
   cy+=H*.15*step(6.99,7.34,x)*step(8.27,7.67,x);
  }
  if(!calm&&x>5.27&&x<7.33&&bind){
   // Chase the leading wrist, slide across the breastplate to the visor,
   // then leave enough room to read the complete silhouette before launch.
   const wrist=step(5.27,5.84,x)*step(6.51,5.88,x);
   const visor=step(6.1,6.95,x)*step(7.39,7.01,x);
   size*=1+1.06*wrist+2.48*visor;
   const [hand,head]=tracked(x,t,0,0,size,[12,6]);
   cx-=.73*hand[0]*wrist+head[0]*visor;
   cy-=.78*hand[1]*wrist+(head[1]+.005*size)*visor;
  }
  const pov=step(9.58,9.94,x),out=step(13.72,14.09,x),home=step(14.92,16.48,x);
  const leg=7.67+2.32*step(13.22,15.94,x);
  let pose=x;
  const approachGate=step(8.1,8.8,x);
  if(approachGate){
   // Rise over one shoulder and catch up with the visor. The body passes
   // below the lens before the first-person forearms enter from the corners.
   const depart=x>=13.72;
   const gate=passage(x,t,Math.max(W,H)/u);
   const bank=step(8.76,9.62,x),side=depart?1:-1;
   const follow=depart?out:1-pov;
   const alignment=depart?step(13.9,14.64,x):bank;
   const framedX=W*.5+side*u*(.22-.145*alignment+.04*S(5*x))+.113*u*step(14.61,15.25,x);
   const bankIn=calm?0:step(8.27,8.86,x)*step(9.67,8.86,x);
   const framedY=H*(.61-.07*alignment)+u*(.018*S(t*1.77)+.094*bankIn);
   const flightSize=u*(.54+.075*S(4*x)+.17*gate.crossing+.14*bankIn);
   pose=depart?mix(8.79+.46*step(13.72,14.63,x),10.94,home)+3.78*step(16.48,17,x):Math.min(x,9.33);
   cx=mix(cx,mix(framedX,W*(mobile?.19:.21)+u*.018*S(.84*t),home),approachGate);
   cy=mix(cy,mix(framedY,H*(mobile?.198:.421)+u*.027*S(1.28*t),home),approachGate)
      +(H*.86+u*1.18)*(1-follow)**3;
   cx=mix(cx,.5*W,1-follow);
   size=mix(size,mix(flightSize,u*(mobile?.42:.665),home),approachGate)*(1+1.96*(1-follow)**1.52);
  }
  if(portrait>0)glow(under,cx,cy-.07*u,u*.54,'164,4,28',portrait*.23);
  if(x>5&&x<8.3)glow(under,cx+.21*u*S(5*x),cy-.082*u,u*.57,'211,0,23',step(5,6.34,x)*step(8.3,7.07,x)*.34);
  if(x<15.45)aperture(x,t,u,cx,cy,size);
  if(x>15.36&&x<16.65)recast(under,x,t,cx,cy,u,mobile);
  // Keep the tether in frame when the camera overtakes the pilot.
  const reconnect=step(13.38,14.15,x);
  const returning=x>=13.22;
  crimson(under,returning?leg:x,t,u,returning?mix(.5*W,cx,reconnect):cx,
   returning?mix(.59*H,Math.min(H*.77,cy),reconnect):Math.min(H*.77,cy),x);
  if(x>=9.94&&x<13.72){
   const extent=Math.min(W*.925,H*1.5);
   const lift=step(9.94,10.3,x)*step(13.72,13.27,x);
   const shoulder=H*.80-extent*.187+H*.51*(1-lift);
   actor(11,t,-1,W*.5+u*.013*mx,shoulder+u*.015*S(t*1.2),extent,gallery.simple?0:(1-release)*.91,mx)
  }else actor(pose,t,0,cx,cy,size,x>1.65?1:0,mix(mx,1,home));
  caption(x,now);
  signature(x,now);
  return true
 }
 return {paint,reset,advance,go,end,get simple(){return gallery.simple},browse:gallery.browse,get position(){return at},get departure(){return departure},get rate(){return speed},get inDetail(){return direction!==0||details.open||menu.open},get modal(){return details.open},cancel:close}
}

// A single mouse-wheel notch often covers only a third of a stop.
// Give it enough momentum to settle on the next work in either direction.
function settleSlot(slot,forward){
 const fraction=slot-Math.floor(slot);
 if(fraction<.21)return Math.floor(slot);
 if(fraction>.79)return Math.ceil(slot);
 return forward?Math.ceil(slot):Math.floor(slot)
}
