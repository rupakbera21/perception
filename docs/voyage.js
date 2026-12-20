function journey(){
 const first=archiveStop,end=endStop,route=[0,1,2.97,4.22,5.22,6.24,7.4,8.82,9.97,11.16,first,13.31,14.72,15.97,end];
 const bg=$('space'),under=bg.getContext('2d');
 const intro=$('intro'),jump=$('jump'),trail=$('trail'),details=$('detail'),menu=$('menu');
 const actor=cast($('actor')),pi=Math.PI,S=Math.sin,C=Math.cos,step=(a,b,x)=>ease((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
 let at=0,speed=0,initial=true,shortcutMode=false,release=0,direction=0,lastInput=0,forward=false;
 const gallery=archiveView(go,()=>{direction=1;goal=at;speed=0;cue('enter')});
 const marks=[];
 function remember(x,y,time){
  if(water.volume<.012)return;
  if(marks.length&&time-marks.at(-1)[2]>1900)marks.length=0;
  marks.push([1-x,y,time]);if(marks.length>140)marks.shift()
 }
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
  gallery.reset();marks.length=0;revealStart=null;jump.classList.remove('folded');
  at=speed=direction=release=travel=0;initial=true;shortcutMode=forward=false;
  for(const el of [intro,jump,trail,bg,verse,$('contact')])el.hidden=true;
  actor(0,0,0,0,0,0,0);molten.style.maskImage='';molten.style.filter='';molten.style.scale='';
  field.style.transform='';quietDrag();journeyAudio(0,0,0);
 }
 function glow(c,x,y,r,rgb,a){
  if(r<1||a<=0)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 // Start with the original field, then project the same glyph atlas around
 // a bending cylinder. Equal steps in log depth keep distant letters dense.
 function vanish(x,u){
  const plunge=calm?0:step(7.52,8.54,x)*step(9.62,9.02,x);
  const shot=approach(x);
  const offset=.096*S(x*1.63)+.067*C(x*.7)+mx*.037+step(9.13,9.91,x)*(.178*shot.bank-.095*shot.turn);
  return {
   X:W*.5+u*mix(offset,.117*S(step(7.72,9.25,x)*2*pi),plunge),
   Y:mix(H*.455+u*(.05*C(x*2.38)+my*.039),H*.225,plunge),
   plunge
  };
 }
 function tunnel(c,x,t,u){
  const bend=step(7.22,8.32,x),flight=step(7.65,9.44,x);
  const spin=step(2.85,5.25,x)+step(5.26,6.86,x);
  const depth=7*x+flight*65+Math.max(0,x-9)*34+t*.85+travel;
  const bank=.74*spin+.44*flight+.33*S(.97*x)+.024*t+.55*step(9.19,9.91,x)*approach(x).bank;
  const {X:camX,Y:camY,plunge}=vanish(x,u);
  c.fillStyle='#020203';c.fillRect(0,0,W,H);
  if(bend<1){
   if(painted<0||Math.abs(t-painted)>.086)ascii(t,1);
   c.save();c.globalAlpha=1;
   c.translate(W*.5,H*.5);c.rotate(.058*S(spin*pi*2));
   const zoom=1+.22*step(1,3.01,x);
   c.scale(zoom,zoom);
   if(!bend)c.drawImage(backplane,-W*.5+u*.083*S(spin*pi*2),-H*.5+.032*u*S(x*3));
   else {
    // Pull the existing pixels apart along a travelling seam.
    const strip=Math.ceil(W/156);
    for(let i=0;i<W;i+=strip){
     const a=i/W-.5,k=step(Math.abs(a)*.72,.64+.72*Math.abs(a),bend);
     c.globalAlpha=1-step(.15,.66,k);
     const stretch=1+k*(1.4+2.7*Math.abs(a));
     c.drawImage(backplane,i,0,strip,H,i-W*.5+Math.sign(a)*k*k*W*.54,(.032*S(x*3))*u-H*.5*stretch+k*u*.09*S(a*8),strip+1,H*stretch);
    }
   }
   c.restore();
  }
  if(bend<=0)return;
  c.save();
  const rings=50,n=W<650*dpr?66:92;
  for(let j=0;j<rings;j++){
   const v=(j+depth%1)/rings,layer=j-Math.floor(depth);
   const r=.018*Math.exp(4.5*v),drift=1-v;
   const a0=bank+drift*drift*3.17+.21*S(5*v+x*.86);
   const X=mix(camX,W*.5,v)+u*(.154*S(4.5*v+.92*x)*v+.13*S(v*3.7)*S(x));
   const Y=mix(camY,H*.5,v)+u*.11*S(v*5)*C(1.31*x);
   if(j<22&&layer%2)continue;
   const light=(1-.54*plunge)*step(0,.21,v)*(1-.24*v)*bend*(j<22?1.25:1);
   const size=u*r*2*pi/n;
   for(let i=0;i<n;i++){
    const key=(i+layer*293)&65535,f=random[key];
    const a=2*pi*i/n+a0+.0019*f,ca=C(a),sa=S(a);
    const undulation=.105*S(3*a+v*7+t*.43)+.063*C(a*2-v*9)+.038*S(5*a+1.4*x);
    const R=u*r*(1+undulation+.012*f);
    const px=X+ca*R,py=Y+sa*R;
    if(px< -size||px>W+size||py< -size||py>H+size)continue;
    const l=noise(ca*1.95+v*4+t*.043,sa*2.1+v*1.47);
    const m=noise(ca*4.86+v*8+l,sa*3.4-v*3.64+t*.09);
    const edge=Math.max(0,1-Math.abs(l*.65+m*.35-.525)*10);
    const silver=l<.29||m>.82;
    const level=Math.min(15,Math.floor((.28+.72*edge*edge+.24*m)*(.44+.63*f)*(silver?10:15)));
    const glyph=Math.floor(random[(key+43*Math.floor(t*(2.3+f*3.2)+f*10))&65535]*chars.length);
    c.globalAlpha=Math.min(light,1)*step(.38*bend+.035,.38*bend-.04,Math.abs(px/W-.5)*.36*(1-bend));
    c.setTransform(-sa,ca,-ca,-sa,px,py);
    c.drawImage(atlas,glyph*20,(level+(silver?16:0))*24,20,24,-.72*size,-.69*size,1.44*size,1.38*size);
   }
  }
  c.restore();
  glow(c,camX,camY,u*.16,'148,0,22',bend*.31);
  glow(c,camX,camY,u*.041,'236,0,30',bend*.49);
  glow(c,camX,camY,u*.006,'255,155,151',bend);
 }
 // Project the skinned foot contacts through the same camera as the character.
 // The streams follow the ankles even during the fast part of the orbit.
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
 // Bank just above a second projection of the glyph field. Forward travel
 // pushes the high-frequency detail past the near plane much faster than
 // the horizon. Exposure streaks scale with depth and actual scroll speed.
 function dive(c,x,t,u){
  if(calm)return;
  const {plunge:drop,X:focus,Y:horizon}=vanish(x,u);
  const launch=step(7.72,9.25,x),thrust=step(8.03,8.97,x);
  const motion=clamp(Math.abs(speed)/1.75);
  const pull=drop*(.61+.39*motion);
  if(drop<=0)return;

  const bank=.115*S(launch*2*pi)*drop;
  c.save();c.translate(focus,horizon);c.rotate(bank);
  const depth=launch*38+thrust*64+t*.84+travel*.76;
  const fog=c.createLinearGradient(0,-H*.16,0,H*.73);
  fog.addColorStop(0,'#18010600');fog.addColorStop(.195,'#18020699');fog.addColorStop(.38,'#070102');fog.addColorStop(1,'#020203');
  c.globalAlpha=.93*drop;c.fillStyle=fog;c.fillRect(-W,-H*.16,2*W,H*1.42);
  for(let row=0;row<56;row++){
   const z=56-row-depth%1;
   const y=H*3.4/(z+2.2),dz=y/(z+2.2);
   if(y>H*1.09)continue;
   const cell=y*.136, half=Math.min(42,Math.ceil(W*.78/cell));
   const v=clamp(y/H);
   for(let col=-half;col<=half;col++){
    const key=(col+(row-Math.floor(depth))*193)&65535;
    const r=random[key],dx=(col+.23)*cell+.081*y*S(z*.28+x*6.8);
    const length=1+pull*(1+v*14)*(.4+.6*r);
    c.globalAlpha=drop*(.14+.69*r*r)*step(0,15,row);
    if(v<.22||r<.72){
     c.save();c.translate(dx,y);c.transform(1,0,dx/y,1,0,0);
     c.drawImage(atlas,(key%30)*20,(r>.905?26:6+(key%10))*24,20,24,-cell*.45,0,cell*.97,dz*1.06);c.restore();
    }
    if(length>1.03&&r>.44){
     c.globalAlpha=drop*pull*(.12+.41*r*r);
     c.strokeStyle=r>.949?'#ffdad0':'#fc1636';c.lineWidth=Math.max(.5,cell*(.009+.025*r));
     c.beginPath();c.moveTo(dx,y);c.lineTo(dx*(1+length/(z+2.2)),y+dz*length);c.stroke();
    }
   }
  }
  c.globalCompositeOperation='lighter';
  // A throat of short, curved glyph trails expands past the lens.
  const cross=step(8.61,9.29,x),radius=u*(.046+.052*launch)/(1.028-cross);
  c.globalAlpha=1;
  const shadow=c.createRadialGradient(0,0,0,0,0,radius*2);
  shadow.addColorStop(0,'#010003');shadow.addColorStop(.42,'#070001da');shadow.addColorStop(1,'#05000200');
  c.globalCompositeOperation='source-over';c.globalAlpha=drop*(1-cross);
  c.fillStyle=shadow;c.fillRect(-radius*2,-radius*2,4*radius,4*radius);
  c.globalCompositeOperation='lighter';
  for(let j=0;j<10;j++){
   const r=radius*(.45+.107*j);
   const theta=t*.49+launch*6+.31*j;
   for(let i=0;i<55;i++){
    const a=theta+i*2*pi/55;
    const k=i+55*j, v=random[k],rad=r*(1+.078*S(3*a+.29*j+t)+.044*C(5*a-t));
    const size=.128*rad;
    c.globalAlpha=drop*(1-.8*cross)*(.17+.8*v)*S((j+.5)*pi/10);
    c.save();c.translate(C(a)*rad,S(a)*rad);c.rotate(a+pi*.5);
    c.drawImage(atlas,k%30*20,(v>.91?29:15)*24,20,24,-size*.5,-size*.6,size,size*1.18);
    c.restore();
   }
  }
  c.globalAlpha=1;
  glow(c,0,0,u*.26,'220,0,24',drop*.46);
  glow(c,0,0,u*.037,'255,40,35',drop*.92);
  glow(c,0,0,u*.012,'255,239,219',drop);
  const flare=c.createLinearGradient(-.48*W,0,.48*W,0);
  flare.addColorStop(0,'#ff001400');flare.addColorStop(.5,'#ff4634');flare.addColorStop(1,'#ff001400');
  c.globalAlpha=drop*.73;c.fillStyle=flare;c.fillRect(-.48*W,-dpr*.65,W,dpr*1.3);
  for(let i=0;i<218;i++){
   const a=i*2.39996+bank,phase=(random[i]+launch*4.75+t*.45)%1;
   const r=.024/(1.006-phase);
   const X=C(a)*W*r,Y=S(a)*H*r;
   const length=(.3+random[i+413])*(.04+pull*1.47)*Math.sqrt(r);
   c.globalAlpha=pull*(.1+.76*random[i+910])*S(pi*phase);
   c.strokeStyle=i%7?'#fc1c3b':'#eee2da';c.lineWidth=dpr*(.6+2*r);
   c.beginPath();c.moveTo(X,Y);c.lineTo(X*(1+length),Y*(1+length));c.stroke();
  }
  c.restore()
 }
 // Sample one curved light ribbon in perspective from the vanishing point
 // through the pilot's flight line and out past the near plane. The narrow
 // edge rolls over the broad face as each illuminated section travels forward.
 function crimson(c,x,t,u,cx,cy){
  const alpha=step(7.67,8.19,x)*step(9.99,9.34,x);
  if(!alpha)return;
  const {X,Y,plunge}=vanish(x,u);
  const course=step(7.72,9.47,x),arch=step(8.92,9.86,x);
  const rush=plunge*(.52+.48*clamp(Math.abs(speed)/2.6))+.47*step(9.56,10.08,x)*clamp(Math.abs(speed));
  const turn=course*4.82+.86*(x-8)+.38*S(.58*t);
  const pulse=(.64*t+2.4*course+.61*x)%1;
  const points=[],N=118,side=1;
  for(let j=0;j<=N;j++){
   const v=j/N,q=v*v,k=q/.57;
   // Two cubic segments share a tangent at the pilot. The second one
   // finishes beyond the viewport, even at the widest bank.
   const a=clamp(k),b=clamp((q-.57)/.43),h=a*a*(3-2*a);
   const curve=u*(.23*S(turn)+.09*C(.5*turn))*(1-.45*arch);
   const dx=u*(.12*S(turn+1.16)-.05*side),dy=H*.23;
   const Xp=mix(X,cx,h)+curve*6.5*a*(1-a)**2+dx*(a*a*(a-1)+b*(1-b)**2)
    +u*b*b*((.33*S(turn+.71)-.39*side)*(2-b)-.17*S(turn)*b);
   const high=cy+.031*u;
   const Yp=mix(Y,high,h)+u*.145*C(turn)*a*(1-a)**2+dy*(a*a*(a-1)+b*(1-b)**2)
    +(H*1.28-high)*b*b*(2-b);
   const roll=.18+.82*Math.abs(C(7*q+turn*.84+t*.46));
   const w=(dpr*.72+u*.021*q**1.43)*(.39+.89*roll);
   points.push({x:Xp,y:Yp,w});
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
  // Continue the flow while the camera is held at the threshold.
  if(rush>.01){
   const phase=course*3.8+t*.69;
   c.translate(X,Y);
   for(let j=0;j<172;j++){
    const z=(random[j+347]+phase)%1,a=2.39996*j+.3*course;
    const r=.071/(1.034-z),stretch=r*(1+(.26+1.87*r)*rush);
    const dx=C(a)*W,dy=S(a)*H;
    c.globalAlpha=alpha*rush*(.1+.54*random[j+213])*S(pi*z);
    c.lineWidth=dpr*(.5+2.75*r);c.strokeStyle=j%9?'#ff1735':'#ffdfd8';
    c.beginPath();c.moveTo(dx*r,dy*r);c.lineTo(dx*stretch,dy*stretch);c.stroke();
   }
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
  const read=step(.02,.52,local),spread=step(2.87,3.98,elapsed);
  const maxTrack=Math.min(1.64,innerWidth*.00165);
  heading.style.setProperty('--track',mix(.19,maxTrack,spread)+'em');
  const tick=Math.floor(elapsed*22);
  const line=[...text].map((v,j)=>j<Math.floor(read*text.length)||v===' '?v:chars[(j*17+tick*7)%chars.length]).join('');
  if(heading.textContent!==line)heading.textContent=line;
  heading.classList.toggle('decoding',read<.6);
  intro.style.opacity=step(4.5,4.13,x);
  if(spread>.01)jump.classList.add('folded');
 }
 // Staggered vanes share the tunnel's vanishing point. Near segments
 // sweep past the camera first. A single turn closes the index on exit.
 function shutters(c,x,t,u){
  const returning=x>12.5;
  const p=returning?step(12.52,13.72,x):step(8.84,9.92,x);
  if(p<=0||p>=1||calm)return;
  const {X,Y}=returning?{X:W*.5,Y:H*.45}:vanish(x,u);
  c.save();c.translate(X,Y);c.globalCompositeOperation='lighter';
  for(let i=0;i<9;i++){
   const q=(p*1.74-i*.094);
   if(q<=0||q>=1)continue;
   const radius=u*(.045+.017*q)/(1.018-q),w=radius*.066;
   const a=t*.39+p*2.65+i*.59;
   const segments=i%2?5:7;
   c.save();c.rotate((i%2?1:-1)*a);c.scale(.86+.19*S(a*.31),1);
   for(let j=0;j<segments;j++){
    const start=j*2*pi/segments;
    c.beginPath();c.arc(0,0,radius,start,start+(.63+.21*S(j+i))*2*pi/segments);
    const light=S(q*pi)*S(p*pi);
    c.globalAlpha=.11*light;c.strokeStyle='#f21030';c.lineWidth=w*3;c.stroke();
    c.globalAlpha=.83*light;c.strokeStyle=(i+j)%4===0?'#fff3e9':'#ff1935';c.lineWidth=w*(i%3?1:.19);c.stroke();
    c.beginPath();c.arc(0,0,radius*1.11,start,start+.05);
    c.lineWidth=w*.22;c.stroke()
   }
   c.restore()
  }
  c.globalAlpha=.59*S(p*pi);glow(c,0,0,u*.16,'255,1,35',.58);
  c.restore()
 }
 // Fragments ride two counterwound paths through the three screens. When
 // the camera passes the last screen, the paths narrow into the sight.
 function spindle(x,t,u,pull,exit){
  const c=under,split=step(10.45,11.65,x),intensity=pull*(1-split)+exit;
  c.save();
  c.globalAlpha=pull;c.fillStyle='#040406';c.fillRect(0,0,W,H);
  if(!intensity){c.restore();return}
  const cx=W*(.5+.08*(1-split)),cy=H*.45;
  const focus=step(10.39,11.45,x),swivel=(x-9)*4+t*.42;
  c.globalCompositeOperation='lighter';
  c.globalAlpha=intensity;
  glow(c,cx,cy,u*.66,'136,1,34',.37);
  glow(c,cx-.12*u,cy+.25*u,u*.44,'90,48,87',.26);
  for(let i=0;i<2750;i++){
   const f=random[i+143],w=random[i+4081],j=i%2;
   const v=(f+.022*t+.38*x)%1;
   const a=v*6+swivel+pi*j+.7*(w-.5)+random[8932+i]**7*4;
   const r=(.152+.077*C(3*a+v*4)+.089*w)*(.72+.35*S(6*v+swivel));
   const z=(.97+.69*C(a))*(.54+.68*random[i+500]);
   const helicalX=r*S(a)+.095*S(v*5+x);
   const helicalY=(v-.5)*1.46;
   const sweep=step(12.63,13.67,x);
   const k=focus*(1-exit);
   const spread=(.06+random[i+6312]**2)*(.04+.96*sweep);
   const px=cx+u*mix(helicalX*(1-k),C(a+v*7)*spread,exit)+mx*u*z*.032;
   const py=cy+u*mix(helicalY*(1-k),S(a+v*7)*spread,exit)+my*u*z*.021;
   const radius=dpr*(.72+random[i+754]**6*4.9)*z;
   const brightness=intensity*S(pi*v)*(.22+.78*w);
   c.globalAlpha=brightness;
   c.fillStyle=i%4===0?'#fffadf':i%5?'#ed153a':'#ff928e';
   if(i%7===0){
    c.beginPath();c.moveTo(px-radius,py);c.lineTo(px+radius*S(a),py-1.4*radius);
    c.lineTo(px+.61*radius,py+radius);c.fill()
   }else c.fillRect(px,py,radius,radius);
   if(i%71===0)glow(c,px,py,12*radius,'255,18,46',.32);
  }
  c.restore();
 }
 let look=0,travel=0;
 // The traveller crosses the lens once. At the far end, the viewer's
 // earlier gesture stirs the watcher, which breaks into the opening mark.
 function returnGlass(x,t,u){
  const c=under,show=step(13.35,14.44,x),burst=step(14.91,16.24,x);
  const unit=Math.min(.62*H,.5*W)*(1+.18*show);
  const cx=W*.5,cy=H*.434;
  c.save();c.globalAlpha=show;
  c.fillStyle='#020204';c.fillRect(0,0,W,H);
  const cell=Math.max(4*dpr,u/133),N=watcher.size;
  const trace=step(13.24,14.46,x);
  const path=marks.length>5?marks:null;
  const point=path?path[Math.floor(trace*(path.length-1))]:[.32+.36*trace,.4-.07*S(trace*pi)];
  if(burst<1){
   for(let i=-90;i<=90;i++){
    const k=i*cell/unit;
    if(Math.abs(k)>1.4)continue;
    for(let j=-68;j<=92;j++){
     const v=j*cell*1.29/unit,q=(i+111)*229+j+71;
     const a=Math.floor((k+1.5)*N/3),b=Math.floor((v+1.04)*N/3);
     const f=a>=0&&a<N&&b>=0&&b<N?watcher.tones[a+b*N]:0;
     const rand=random[q],eye=Math.exp(-((Math.abs(k)-.26)**2*410+(v+.34*(Math.abs(k)-.26))**2*1540));
     const wave=step(rand*.49,.48+.49*rand,burst);
     const X=cx+i*cell,Y=cy+j*cell*1.29;
     const stroke=Math.exp(-((X/W-point[0])**2+(Y/H-point[1])**2)*64);
     const light=Math.min(1,(f*1.54+eye+.027)*(.58+.64*rand)+stroke*.5*(1-trace));
     if(light<.045)continue;
     const angle=wave*(1.75+rand*.79),size=cell*(1.35-.68*wave);
     const dx=k*unit*(1-wave),dy=v*unit*(1-wave);
     const xx=cx+dx*C(angle)-dy*S(angle)+u*.015*mx*(1+f);
     const yy=cy+dy*C(angle)+dx*S(angle)+u*.014*my*(1+f);
     c.globalAlpha=show*light*(1-wave);
     const tone=eye>.06?15:(rand>.76?0:16)+Math.min(15,Math.floor(light*12+4));
     c.drawImage(atlas,(q+Math.floor(t*2*rand))%30*20,tone*24,20,24,xx,yy,size,1.26*size);
    }
   }
   c.globalCompositeOperation='lighter';c.globalAlpha=show*(1-burst);
   for(const side of [-1,1]){
    const X=cx+side*unit*.26*(1-burst)+u*.015*mx,Y=cy+u*.014*my;
    glow(c,X,Y,unit*.26,'248,0,31',.44+.14*S(2.3*t));
    glow(c,X,Y,unit*.049,'255,34,42',.86);
   }
  }
  if(burst){
   c.globalAlpha=burst;
   const morph=step(15.71,16.8,x);
   const ringRadius=u*(.03+.64*burst**2);
   for(let i=0;i<1600;i++){
    const a=2*pi*random[i]+t*.066+burst*1.8;
    const r=ringRadius*(.69+.15*S(a*3+t*.3)+random[i+1723]**2*.54);
    const xx=cx+C(a)*r*1.41,yy=cy+S(a)*r*.92;
    c.globalAlpha=burst*(.11+.5*random[i+1345])*(1-.31*morph);
    c.fillStyle=i%7?'#ed1538':'#fff';
    c.fillRect(xx,yy,dpr*1.5,dpr*1.5);
   }
   c.globalAlpha=burst;glow(c,cx,cy,u*.62,'122,0,24',.43);
   glow(c,cx,cy,u*.42,'255,6,31',.57*(1-morph));
   pour(t,1-morph,0,mx,my,1);
   molten.style.transform='translate(-50%,-50%) translateY(-6vh) scale('+(.001+.58*step(15.54,16.69,x))+')';
   molten.style.opacity=step(15.54,15.69,x)
  }
  c.restore()
 }
 const verse=$('verse');
 function narration(x){
  const card=x<10.8?null:x<12?[10.89,11.46,'Look','closer',45]:
   x<14?[12.95,13.98,'You','looked',45]:[14.19,15.43,'So did','I',75];
  if(!card||x<=card[0]||x>=card[1]){verse.hidden=true;return}
  const [start,stop,label,stress,y]=card,q=(x-start)/(stop-start);
  if(verse.dataset.line!==label){
   verse.dataset.line=label;verse.replaceChildren(label+' ',document.createElement('em'));
   verse.lastChild.textContent=stress
  }
  verse.hidden=false;verse.style.top=y+'%';
  verse.style.opacity=step(0,.26,q)*step(1,.72,q);
  verse.style.transform='translate(-50%,-50%) scale('+(calm?1:.76+.26*step(0,.59,q)+1.5*step(.73,1,q)**2)+')';
 }
 function paint(now,dt){
  const t=calm?0:now*.001;
  if(details.open){journeyAudio(at,0,1);return true}
  if(direction){
   release=clamp(release+direction*(calm?1:dt/(direction>0?.27:.78)));
   if(release===1&&direction>0){direction=0;gallery.show()}
   if(release===0&&direction<0){direction=0;gallery.layout(at,t,dt,1,0,0);gallery.restoreFocus()}
  }else if(!menu.open){
   if(now-lastInput>345&&!swiping&&forward&&!shortcutMode){
    // Coast out of a title transition if the scroll stops mid-word.
    if(goal>11.35&&goal<11.78)goal=first;
    if(goal>1.46&&goal<2.23)goal=2.31;
    if(goal>12.6&&goal<13.19)goal=13.31;
    if(goal>15.31&&goal<16.49&&goal!==15.97)goal=end;
   }
   const before=at,diff=goal-at;
   const limit=shortcutMode?9:goal<at?1.77:at<1.17?.69:at<3.1?.44:at<5.22?.56:at<7.72?.46:
     at<9.22?.66+.56*step(7.97,8.87,at):at<10.83?.46:at<11.55?.32:at<12.68?.63:at<15.61?.38:.49;
   at=calm?goal:at+Math.sign(diff)*Math.min(Math.abs(diff)*(1-Math.exp(-(6+5*step(7.9,8.53,at)*step(9.6,9.16,at))*dt)),dt*limit);
   if(Math.abs(at-goal)<.0006)at=goal;
   speed=(at-before)/Math.max(.001,dt);
  }
  const x=at,shot=approach(x),mobile=W<=H,u=Math.min(H,W);
  if(!calm)travel+=dt*step(7.68,8.79,x)*step(9.95,9.13,x)*15;
  if(x<7.35)travel=0;
  if(x>1.02&&initial){quietDrag();initial=false}
  if(x<=1.02)initial=true;
  if(!hint.hidden){
   jump.hidden=release>.01;trail.hidden=false;
   trail.firstElementChild.style.transform='scaleX('+x/end+')';
   const msg=x<.68?(mobile?'Swipe to merge':'Scroll to merge'):x<2.46?'Reveal':x<4.65?'Orbit':x<6.3?'Transform':x<7.12?'Fuse':x<8.28?'Launch':x<9.38?'Dive':x<11.55?'Enter archive':x<12.7?'Continue':x>=end-.1?'Return to RB':x<14.5?'The second glance':'Contact';
   if(hint.querySelector('span').textContent!==msg)hint.querySelector('span').textContent=msg;
   hint.querySelector('svg').style.transform=x>=end-.1?'rotate(180deg)':'';
   hint.style.visibility=release>.01?'hidden':'';
  }
  journeyAudio(x,speed,release,shortcutMode);
  const inSpace=x>1.02;
  bg.hidden=!inSpace;
  if(!inSpace){
   if(!molten.hidden&&field.style.opacity==='0'){painted=-1;frame=0}
   actor(0,t,0,0,0,0,0);verse.hidden=intro.hidden=true;gallery.layout(x,t,dt,0,0,0);$('contact').hidden=true;
   molten.style.maskImage='';molten.style.scale='';molten.style.filter='';
   return false;
  }
  $('flight').hidden=true;
  field.style.opacity=0;
  if(bg.width!==W||bg.height!==H){bg.width=W;bg.height=H}
  const pull=step(9.22,9.96,x),exit=step(12.52,13.48,x);
  const aim=gallery.layout(x,t,dt,pull,exit,release);
  look+=((aim?aim.look:mx)-look)*(calm?1:1-Math.exp(-dt*7));
  const portrait=step(1.55,1.72,x)*(1-step(4.78,5.38,x));
  const launch=step(7.76,8.69,x),pursuit=step(8.56,9.04,x)*step(9.44,9.04,x);
  const cruise=step(9.04,9.93,x),pass=step(10,10.86,x);
  const cross=step(8.58,9.11,x)*step(9.58,9.11,x);
  const dip=step(7.63,8.62,x)*step(9.75,9.18,x);
  const rise=step(5.14,6.52,x)*step(7.85,7.07,x),coil=step(7.16,7.71,x)*step(8.36,7.71,x);
  const cx=W*(.5-cruise*(mobile?.25:.30)-pass*pass*1.62)
   +u*(.104*S(pi*launch)+.071*S(2*pi*rise)-.095*dip+.104*cross+.008*cruise*S(t*1.19)+.062*cruise*shot.bank);
  const cy=H*(.475+.052*step(2.8,2.19,x)+.072*portrait-.093*dip-.082*cross+(mobile?.208:.107)*cruise+.32*pass)
   +u*(.012*S(t*1.67)-.034*rise+.065*coil-.038*S(pi*launch)+.049*cruise*shot.bank);
  const zoom=1-.308*launch+.23*pursuit-.075*cruise+.076*shot.hover+1.62*pass;
  const bodySize=Math.min(H*.89,W*1.14);
  const framed=mobile?mix(bodySize,Math.min(H*.57,W*1.14),cruise):bodySize;
  const size=mix(framed,H*.98,portrait)*zoom*(1+1.55*step(2.87,1.86,x));
  if(pull<1)tunnel(under,x,t,u);
  if(portrait>0)glow(under,cx,cy-.07*u,u*.54,'164,4,28',portrait*.26);
  if(x>5&&x<8.3)glow(under,cx+.21*u*S(5*x),cy-.082*u,u*.57,'211,0,23',step(5,6.34,x)*step(8.3,7.07,x)*.34);
  dive(under,x,t,u);
  aperture(x,t,u,cx,cy,size);
  crimson(under,x,t,u,cx,cy);
  if(pull&&x<14.44)spindle(x,t,u,pull,exit);
  shutters(under,x,t,u);
  if(x>=13.35)returnGlass(x,t,u);
  actor(x,t,0,cx,cy,size,x>1.65&&pass<1?1:0,look);
  narration(x);
  $('contact').hidden=x<16.3;
  $('contact').style.opacity=step(16.3,16.85,x);
  $('contact').style.setProperty('--trace',step(16.45,16.97,x));
  signature(x,now);
  return true
 }
 return {paint,reset,advance,go,end,remember,browse:gallery.browse,get position(){return at},get inDetail(){return direction!==0||details.open||menu.open},get modal(){return details.open},cancel:close}
}
