function journey(){
 const first=archiveStop,end=endStop,route=[0,1,2.97,5.22,6.63,7.31,8.82,first,11.55,end];
 const bg=$('space'),sheets=$('pages'),under=bg.getContext('2d'),page=sheets.getContext('2d');
 const intro=$('intro'),jump=$('jump'),trail=$('trail'),details=$('detail'),menu=$('menu');
 const actor=cast($('actor')),pi=Math.PI,S=Math.sin,C=Math.cos,step=(a,b,x)=>ease((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
 let at=0,speed=0,initial=true,shortcutMode=false,release=0,direction=0,lastInput=0;
 const gallery=archiveView(go,()=>{direction=1;goal=at;speed=0;cue('enter')});
 const marks=[];
 function remember(x,y,time){
  if(water.volume<.012)return;
  if(marks.length&&time-marks.at(-1)[2]>1900)marks.length=0;
  marks.push([1-x,y,time]);if(marks.length>140)marks.shift()
 }
 function go(p,quick=false){
  if(direction||details.open||stage!==2||hint.hidden)return;
  lastInput=performance.now();shortcutMode=quick;goal=Math.min(end,Math.max(0,p));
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
  at=speed=direction=release=travel=0;initial=true;shortcutMode=false;
  for(const el of [intro,jump,trail,bg,sheets,$('contact')])el.hidden=true;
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
  if(x>=5.18){molten.hidden=true;return}
  const rise=step(1.04,1.72,x),radius=1.38*Math.max(W,H);
  const zoom=mix(1,radius/scale,rise*rise);
  const anchor=boots(x,t,cx,cy,size,u);
  const flow=x<1.72?null:{
   path:[radius/u,step(1.72,2.8,x),step(3.92,4.93,x),step(4.79,5.17,x)],
   frame:[W/u,H/u,0,H*.371/u],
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
 // Track emitters on the same joints that drive the skinned mesh.
 function joint(j,x,t,cx,cy,size,offset=0){
  if(!bind)return [cx,cy];
  const {bones,orbit,camera}=choreography(bind,x,t,0,calm,look);
  const v=[...bind.joints[j],1];v[0]+=offset;
  const p=[0,1,2].map(i=>v.reduce((a,d,k)=>a+d*bones[j*16+4*k+i],-camera[i]));
  const [X,Y,Z]=[0,1,2].map(i=>p.reduce((a,d,k)=>a+d*orbit[k*3+i],0));
  const r=camera[3]*size*.5/(1-.38*Z);
  return [cx+X*r,cy-Y*r]
 }
 function beam(c,x,y,X,Y,t,strength,curve=1){
  if(strength<=0)return;
  const u=Math.min(W,H),dx=X-x,dy=Y-y;
  // Ease the slack out as the fingertip approaches the window.
  curve*=step(0,.24*u,Math.hypot(dx,dy));
  const ax=x+dx*.37,ay=y+dy*.08+curve*u*(.083+.02*S(t*2));
  const bx=X-dx*.39,by=Y-dy*.08-curve*u*.08;
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(ax,ay,bx,by,X,Y);
  for(const [w,a,color] of [[26,.043,'#ff0726'],[12,.13,'#ff0726'],[5,.43,'#f90013'],[2,.93,'#ff0023'],[.7,.8,'#ffbeb8']]){
   c.lineWidth=w*dpr;c.strokeStyle=color;c.globalAlpha=strength*a;c.stroke()
  }
  c.globalAlpha=strength;
  glow(c,X,Y,u*.055,'255,5,24',.55);glow(c,x,y,u*.035,'255,9,25',.62);
  for(let i=0;i<42;i++){
   const q=(random[430+i]+t*.49)%1,b=1-q;
   const f=(a,h,k,l)=>a*b*b*b+3*h*b*b*q+3*k*q*q*b+l*q*q*q;
   const a=f(x,ax,bx,X),h=f(y,ay,by,Y);
   c.globalAlpha=strength*S(pi*q);c.fillStyle=i%5?'#ff2244':'#ffcbbd';
   c.fillRect(a,h+u*.039*S(i*5+t)*S(q*pi)*random[745+i],dpr*1.35,dpr*1.35)
  }
  c.restore()
 }
 function chamber(x,t,u,pull,exit){
  const c=under;
  c.save();c.globalAlpha=pull;
  c.fillStyle='#030306';c.fillRect(0,0,W,H);
  glow(c,W*.54,H*.49,W*.64,'79,0,14',.34);
  glow(c,W*.27,H*.63,u*.41,'151,10,22',.27);
  const move=exit*2.4+(1-pull)*.45;
  // Curved bands, reflected trails and dust on the far side of the glass.
  for(let j=0;j<42;j++){
   const v=j/41,k=v*2-1;
   const y=H*(.396+k*.626);
   c.globalAlpha=pull*(j%8===0?.24:.055);
   c.lineWidth=dpr*.74;c.strokeStyle=j%8?'#b07587':'#ff3346';
   c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(W*(.49-.04*mx),y-k*.35*H,W,y);c.stroke();
  }
  for(let j=0;j<1800;j++){
   const a=random[j],v=random[j+2300],z=.33+random[4800+j]**4*2;
   const X=W*((a+move*z+1+t*.003*z)%1),k=X/W-.5;
   const Y=H*(.4+(v-.4)*(.74+k*k*1.57))+.018*u*S(t*.4+v*9+j)+my*z*u*.014;
   const dx=(.5+.5*mx)*W-X,dy=(.5+.5*my)*H-Y;
   const wake=Math.exp(-(dx*dx+dy*dy)/(.031*u*u));
   c.globalAlpha=pull*(.055+.28*random[j+5721]**4+.54*wake);
   if(j%4===0)c.drawImage(atlas,j%30*20,12*24,20,24,X,Y,z*6*dpr,z*8*dpr);
   else{c.fillStyle=j%6?'#ff2235':'#fff3ed';c.fillRect(X-dx*wake*.44,Y-dy*wake*.44,z*dpr,z*dpr)}
  }
  c.restore()
 }
 let look=0,travel=0,revealClock=0;
 function mirror(x,t,u,now){
  const z=step(11.42,12.5,x),c=page,face=step(11.84,12.51,x);
  if(!z){revealClock=0;return}
  if(!revealClock)revealClock=now;
  const waiting=calm?1:clamp((now-revealClock)/2650);
  const unit=Math.min(H*.45,W*.47),cx=W*.5,cy=H*.356;
  c.save();
  // See the back of the RB through the wall just before recognition.
  const back=step(11.43,11.74,x)*step(12.35,11.86,x);
  if(back){
   c.save();c.translate(cx,H*.48);c.scale(-u*.0017,u*.0017);
   c.fillStyle='rgba(231,215,219,'+.17*back+')';
   c.fill(new Path2D('M-242 -73H-42V-6H-171L-42 72H-242Z M42 -73H242L160 0L242 72H42Z'));
   c.restore()
  }
  c.fillStyle='rgba(1,2,5,'+(.87*face)+')';c.fillRect(0,0,W,H);
  const cell=Math.max(5*dpr,W/183),N=watcher.size;
  for(let i=0;i<W/cell;i++){
   const X=i*cell,k=(X-cx)/unit;
   for(let j=0;j<H/(1.37*cell);j++){
    const Y=j*cell*1.37,v=(Y-cy)/unit,q=i*257+j;
    const a=Math.floor((k+1.5)*N/3),b=Math.floor((v+1.04)*N/3);
    const f=a>=0&&a<N&&b>=0&&b<N?watcher.tones[a+b*N]:0;
    const r=random[q&65535];
    const eye=Math.exp(-((Math.abs(k)-.26)**2*284+(v+.34*(Math.abs(k)-.26))**2*870));
    const light=Math.min(1,(f*1.27+eye+.06)*(.65+.68*r));
    if(light<.075&&r<.55)continue;
    const tone=eye>.08?14:f>.13?32+Math.floor(light*15):r>.45?5:2;
    c.globalAlpha=z*light*(.6+.4*face);
    c.drawImage(atlas,(q+Math.floor(t*2*r))%30*20,tone*24,20,24,X+4*dpr*S(3*v+t*.33),Y,cell*1.4,cell*1.8);
   }
  }
  c.globalCompositeOperation='lighter';c.globalAlpha=face;
  for(const side of [-1,1]){
   glow(c,cx+side*unit*.26,cy,unit*.19,'255,1,19',.55);
   glow(c,cx+side*unit*.26,cy,unit*.041,'255,52,48',.85)
  }
  if(face>0){
   // The twin signal resolves the reflection into the contact underline.
   const cue=calm?0:Math.exp(-((waiting-.28)**2)*560)+Math.exp(-((waiting-.38)**2)*560);
   for(const s of [-1,1])glow(c,cx+s*unit*.26,cy,unit*.27,'255,15,22',cue*face*.52);
  }
  if(!calm&&waiting<1){
   const path=marks.length>6?marks:Array.from({length:70},(_,i)=>[.45+.13*i/70,.34-.078*S(i*.04)]);
   const n=Math.floor(waiting*path.length);
   for(let j=Math.max(0,n-28);j<n;j++){
    const [a,b]=path[j];glow(c,a*W,b*H,u*.065,'185,234,255',.08*(1-(n-j)/29)*S(waiting*pi))
   }
  }
  c.restore();
 }
 function paint(now,dt){
  const t=calm?0:now*.001;
  if(details.open){journeyAudio(at,0,1);return true}
  if(direction){
   release=clamp(release+direction*(calm?1:dt/1.13));
   if(release===1&&direction>0){direction=0;gallery.show()}
   if(release===0&&direction<0){direction=0;$('explore').focus({preventScroll:true})}
  }else if(!menu.open){
   if(now-lastInput>385&&!swiping&&Math.abs(goal-first)<.075)goal=first;
   const before=at,diff=goal-at;
   const limit=shortcutMode?6:goal<at?3.4:at<1.17?1.36:at<3.1?1.08:at<5.22?1.45:at<7.21?1.54:at<7.6?.67:at<9.48?2.35+2.34*step(7.88,8.87,at):at<11.4?1.57:.92;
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
   const msg=x<.68?(mobile?'Swipe to merge':'Scroll to merge'):x<2.46?'Reveal':x<4.65?'Orbit':x<6.3?'Transform':x<7.12?'Fuse':x<8.28?'Launch':x<9.38?'Dive':x<9.95?'The archive':x<10.7?'Continue':x>=end-.1?'Return to RB':'Look closer';
   if(hint.querySelector('span').textContent!==msg)hint.querySelector('span').textContent=msg;
   hint.querySelector('svg').style.transform=x>=end-.1?'rotate(180deg)':'';
   hint.style.visibility=release>.01?'hidden':'';
  }
  journeyAudio(x,speed,release);
  const inSpace=x>1.02;
  bg.hidden=!inSpace;sheets.hidden=x<7;
  if(!inSpace){
   if(!molten.hidden&&field.style.opacity==='0'){painted=-1;frame=0}
   actor(0,t,0,0,0,0,0);intro.hidden=true;gallery.layout(x,t,dt,0,0,0);$('contact').hidden=true;
   molten.style.maskImage='';molten.style.scale='';molten.style.filter='';
   return false;
  }
  $('flight').hidden=true;
  field.style.opacity=0;
  for(const el of [bg,sheets]){
   if(el.width!==W||el.height!==H){el.width=W;el.height=H}
  }
  if(!sheets.hidden)page.clearRect(0,0,W,H);
  const pull=step(9.31,10.06,x),exit=step(10.59,11.61,x),turn=step(11,12.46,x);
  const aim=gallery.layout(x,t,dt,pull,exit,release);
  look+=((aim?aim.look:mx)-look)*(calm?1:1-Math.exp(-dt*7));
  const portrait=step(1.55,1.72,x)*(1-step(4.78,5.38,x));
  const launch=step(7.76,8.69,x),pursuit=step(8.56,9.04,x)*step(9.44,9.04,x);
  const cruise=step(9.04,9.93,x);
  const cross=step(8.58,9.11,x)*step(9.58,9.11,x);
  const dip=step(7.63,8.62,x)*step(9.75,9.18,x);
  const rise=step(5.14,6.52,x)*step(7.85,7.07,x),coil=step(7.16,7.71,x)*step(8.36,7.71,x);
  // Keep the hand clear of the left glass edge on squarer screens.
  const reach=mobile?.29:mix(.36,.26,step(1,1.85,W/H));
  const cx=W*(.5-cruise*reach*(1-exit)+.1*S(exit*pi))
   +u*(.104*S(pi*launch)+.071*S(2*pi*rise)-.095*dip+.104*cross+.008*cruise*S(t*1.19)+.062*cruise*shot.bank);
  let cy=H*(.475+.072*portrait-.093*dip-.082*cross+(mobile?.189:.188)*cruise*(1-exit)+.66*turn*turn)
   +u*(.012*S(t*1.67)-.034*rise+.065*coil-.038*S(pi*launch)+.049*cruise*shot.bank);
  const zoom=1-.308*launch+.23*pursuit-.075*cruise+.076*shot.hover+2.24*turn*turn;
  const bodySize=Math.min(H*.89,W*1.14);
  const framed=mobile?mix(bodySize,Math.min(H*.57,W*1.14),cruise*(1-exit)):bodySize;
  const size=mix(framed,H*.98,portrait)*zoom;
  // Keep the visor under the two glyph highlights even on tall phones.
  cy+=turn*(H*.356+size*.299-cy);
  if(pull<1)tunnel(under,x,t,u);
  if(portrait>0)glow(under,cx,cy-.07*u,u*.54,'164,4,28',portrait*.26);
  if(x>5&&x<8.3)glow(under,cx+.21*u*S(5*x),cy-.082*u,u*.57,'211,0,23',step(5,6.34,x)*step(8.3,7.07,x)*.34);
  dive(under,x,t,u);
  aperture(x,t,u,cx,cy,size);
  crimson(under,x,t,u,cx,cy);
  if(pull)chamber(x,t,u,pull,exit);
  const k=ease(release);
  actor(x,t,0,cx-k*W*.47,cy+k*size*.71,size*(1+2.45*k),x<1.72?0:1,look);
  if(x>=7.13&&x<8.23){
   const [a,b]=joint(17,x,t,cx,cy,size,.012);
   const [e,f]=joint(7,x,t,cx,cy,size,.018),q=step(7.47,8.07,x),p=vanish(x,u);
   beam(page,a,b,mix(e,p.X,q),mix(f,p.Y,q),t,step(7.13,7.32,x)*step(8.23,7.86,x),q*1.48);
  }
  if(aim){
   const [a,b]=joint(36,x,t,cx,cy,size,-.012);
   beam(page,a,b,aim.X,aim.Y,t,step(.32,1,pull)*(1-exit)*(1-k),.86);
  }
  if(x>11.42)mirror(x,t,u,now);else revealClock=0;
  $('contact').hidden=x<12.19;
  $('contact').style.opacity=step(12.19,12.62,x);
  $('contact').style.setProperty('--trace',step(12.31,12.67,x));
  signature(x,now);
  return true
 }
 return {paint,reset,advance,go,end,remember,browse:gallery.browse,get position(){return at},get inDetail(){return direction!==0||details.open||menu.open},get modal(){return details.open},cancel:close}
}
