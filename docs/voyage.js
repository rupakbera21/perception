// A single scroll coordinate drives the foreground, camera, paper depth and audio.
function journey(){
 const works=[
  {name:'NoticeSaathi',art:'notice',kind:'Document intelligence',repo:'noticesaathi',live:'https://noticesaathi.vercel.app/',brief:'A GST notice can bury a deadline in pages of formal language. NoticeSaathi puts the amounts, dates and requested action together for review.',decision:'Switch between a synthetic notice and its breakdown, then try the analyzer in English, Hindi or Bengali. A privacy review lets you choose what text goes to an AI provider.',alt:'NoticeSaathi showing the line items in a sample GST demand.'},
  {name:'Clearday',art:'clear',kind:'Environmental design',repo:'clearday',brief:'How much does a change in your commute affect the air you breathe? Clearday lets households explore that question during winter smog.',decision:'The Impact Lab shows estimated daily exposure and emissions side by side. The calculations run in code, while the assistant explains the choices behind them.',alt:'Clearday Impact Lab with commuting and indoor exposure controls.'},
  {name:'ElectED',art:'elected',kind:'Interactive guide',repo:'ElectED-ElectionAssistant',live:'https://rupakbera21.github.io/ElectED-ElectionAssistant/',brief:'A bilingual journey through the Indian electoral process, from getting on the electoral roll to understanding the count.',decision:'Each phase pairs a practical checklist with an explanation of how the system works. Visitors can follow the sequence or ask Votey a question along the way.',alt:'ElectED with registration, voting day and results navigation.'}
 ];
 const first=projectStart,gap=projectGap,end=first+(works.length-1)*gap;
 const route=[0,1,2.97,5.22,6.63,7.32,...works.map((_,i)=>first+gap*i)];
 const bg=$('space'),sheets=$('pages'),under=bg.getContext('2d'),page=sheets.getContext('2d');
 const intro=$('intro'),jump=$('jump'),trail=$('trail'),index=$('selector'),open=$('openSheet'),details=$('detail');
 const actor=cast($('actor')),pi=Math.PI,S=Math.sin,C=Math.cos,step=(a,b,x)=>ease((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
 const transfer=removeSuit();
 // Hold the camera on the paper during transfer. Reuse the tunnel pixels
 // underneath while the hands, page and reflective surface keep moving.
 let backdrop=null;
 // Warp each screen onto integer-aligned strips, then rotate the complete sheet.
 const fold=document.createElement('canvas'),ink=fold.getContext('2d');
 fold.width=1200;fold.height=1110;
 const images=works.map(w=>{const i=new Image();i.src='art/'+w.art+'.webp';return i});
 let transferClock=0;
 let lastInput=0,from=0,shortcutMode=false,giveFocus=false,active=-1,chosen=-1,release=0,direction=0,focus=0,at=0,speed=0,initial=true;
 const buttons=works.map((w,i)=>{
  const button=document.createElement('button');button.textContent=w.name;
  button.onclick=()=>go(first+gap*i);index.append(button);return button;
 });
 function go(p){
  if(chosen!==-1||stage!==2||hint.hidden)return;
  if(performance.now()-lastInput>360)from=goal;
  lastInput=performance.now();shortcutMode=false;goal=Math.min(end,Math.max(0,p));
 }
 function advance(n){
  const dest=n>0?route.find(p=>p>goal+.04):route.slice().reverse().find(p=>p<goal-.04);
  go(dest??(n>0?end:0));from=goal
 }
 jump.onclick=()=>{go(at>=9.45?0:first);shortcutMode=true};
 open.onclick=()=>{
  if(chosen!==-1||active===-1)return;
  transferClock=performance.now();chosen=active;direction=1;goal=at=first+gap*chosen;speed=0;cue('release');
 };
 open.onpointerenter=()=>focus=1;open.onpointerleave=()=>focus=0;
 function show(){
  const w=works[chosen];
  $('medium').textContent=w.kind;$('projectTitle').textContent=w.name;
  $('brief').textContent=w.brief;$('decision').textContent=w.decision;
  $('source').href='https://github.com/rupakbera21/'+w.repo;
  $('demo').hidden=!w.live;if(w.live)$('demo').href=w.live;
  $('preview').src=images[chosen].src;$('preview').alt=w.alt;
  $('hush').textContent=enabled?'Sound on':'Sound off';
  $('nextSheet').textContent='Next · '+works[(chosen+1)%works.length].name;
  details.showModal();details.scrollTop=0;$('closeSheet').focus();
 }
 function close(next=false){
  if(details.open)details.close();
  transferClock=performance.now();direction=-1;
  if(next)goal=first+gap*((chosen+1)%works.length);
  else giveFocus=true;
  cue('return');
 }
 $('closeSheet').onclick=()=>close();$('nextSheet').onclick=()=>close(true);
 $('hush').onclick=()=>{sound(!enabled);$('hush').textContent=enabled?'Sound on':'Sound off'};
 details.oncancel=e=>{e.preventDefault();close()};
 function reset(){
  if(details.open)details.close();
  revealStart=null;focus=0;backdrop=null;
  at=speed=direction=release=0;active=chosen=-1;initial=true;giveFocus=shortcutMode=false;
  for(const el of [intro,jump,trail,index,open,bg,sheets])el.hidden=true;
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
  const bend=step(3.18,5.78,x),flight=step(7.65,9.44,x);
  const spin=step(2.85,5.25,x)+step(5.26,6.86,x);
  const depth=7*x+flight*65+Math.max(0,x-9)*34+t*.85+travel;
  const bank=.74*spin+.44*flight+.33*S(.97*x)+.024*t+.55*step(9.19,9.91,x)*approach(x).bank;
  const {X:camX,Y:camY,plunge}=vanish(x,u);
  c.fillStyle='#020203';c.fillRect(0,0,W,H);
  if(bend<1){
   if(painted<0||Math.abs(t-painted)>.086)ascii(t,1);
   c.save();c.globalAlpha=1-bend;
   c.translate(W*.5,H*.5);c.rotate(.058*S(spin*pi*2));
   const zoom=1+.22*step(1,3.01,x)+bend*.64;
   c.scale(zoom,zoom);
   c.drawImage(backplane,-W*.5+u*.083*S(spin*pi*2),-H*.5+.032*u*S(x*3));c.restore();
  }
  if(bend<=0)return;
  c.save();
  const rings=66,n=W<650*dpr?80:112;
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
    c.globalAlpha=Math.min(light,1);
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
  const alpha=step(7.36,8.08,x)*(1-.58*approach(x).dolly);
  if(!alpha)return;
  const {X,Y,plunge}=vanish(x,u);
  const course=step(7.72,9.47,x),arch=step(8.92,9.86,x);
  const rush=plunge*(.52+.48*clamp(Math.abs(speed)/2.6))+.47*step(9.56,10.08,x)*clamp(Math.abs(speed));
  const turn=course*4.82+.86*(x-8)+.38*S(.58*t);
  const pulse=(.64*t+2.4*course+.61*x)%1;
  const points=[],N=118,side=C(pi*clamp((x-first)/gap/2)*2);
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
   jump.classList.remove('folded');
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
  jump.classList.toggle('folded',spread>.01);
 }
 // Screens curl around their local vertical axes.
 // Rasterize into an unbroken strip buffer to avoid cracks between samples.
 function sheet(img,X,Y,w,roll,yaw,bend,phase,alpha,target){
  if(!img.naturalWidth||alpha<.002||w<2)return;
  const span=Math.min(1200,Math.max(48,Math.ceil(w*.25)*4)),h=span*.615;
  const stride=span<260?4:2,count=span/stride;
  ink.clearRect(0,Math.floor(555-span*.54),span+2,Math.ceil(span*1.08)+2);
  const slope=S(yaw)*.63;
  for(let j=0;j<count;j++){
   const f=j/count-.5;
   // Invert the projective map to obtain consecutive texture coordinates.
   const a=(f+.5)*(1+.5*slope)/(1+slope*f);
   const b=(f+.5+1/count)*(1+.5*slope)/(1+slope*(f+1/count));
   const y=bend*(.058*S(6*a+phase)+.024*S(10*a-phase*1.26)+.047*C(a*3.1+phase));
   const height=h*(1+slope*f)*(1+.48*y);
   const top=555-height*.5+h*y;
   ink.drawImage(img,Math.max(0,a)*img.naturalWidth,0,(b-a)*img.naturalWidth,img.naturalHeight,j*stride,top,stride,height);
   ink.fillStyle='rgba(8,3,8,'+clamp(.037+Math.abs(yaw)*.19+y*1.53)+')';ink.fillRect(j*stride,top,stride,height);
   const gleam=bend*.19*(.5+.5*S(7*a+phase))**6;
   ink.fillStyle='rgba(255,240,229,'+gleam+')';ink.fillRect(j*stride,top,stride,height);
  }
  target.save();target.globalAlpha=alpha;target.translate(X,Y);target.rotate(roll);
  const width=w*C(yaw);
  target.drawImage(fold,0,555-span*.46,span,span*.92,-width/2,-.46*w,width,.92*w);
  target.restore();
 }
 // Depth drives both size and lateral displacement. Each page starts as a
 // point on the tunnel axis and leaves the frame past the near plane.
 function drift(x,t,u){
  if(x<8.62)return;
  const {X,Y}=vanish(x,u);
  for(let k=0;k<12;k++){
   const side=k%2?1:-1;
   const age=(random[301+k]+.56*(x-8.62)+.021*t)%1;
   const depth=age*age/(1.085-age)*step(8.62,9.39,x);
   const w=Math.min(.34*W,u*.106*depth);
   const px=X+side*W*(.33+random[65+k]*.17)*depth;
   const py=Y+H*((random[6+k]-.5)*.64+.08*S(t*.6+k))*depth;
   if(px< -w||px>W+w||py< -w||py>H+w||w<3)continue;
   sheet(images[k%3],px,py,w,.58*S(k+age*4+t*.5),side*(.71+.38*S(.62*t+3*k)),1.32,t*1.1+k,1,under);
  }
 }
 function papers(x,t,u,shot,handSize,handY){
  const mobile=W<=H,spot=shot.track;
  const current=chosen>=0?chosen:shot.i;
  index.hidden=x<first-.57||chosen!==-1;
  if(active!==current){
   active=current;buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
   open.querySelector('span').textContent='View project';
   open.setAttribute('aria-label','View project — '+works[current].name);
  }
  open.hidden=chosen!==-1||Math.abs(shot.d)>.052;
  if(giveFocus&&!open.hidden){open.focus({preventScroll:true});giveFocus=false}
  const {X:originX,Y:originY}=vanish(x,u);
  for(let i=works.length-1;i>=0;i--){
   const q=(spot-i)*gap;
   if(q< -1.31||q>.83)continue;
   const side=i%2?1:-1;
   const pull=step(-1.31,-.33,q),exit=step(.28,.82,q);
   const depth=pull/(1+2.94*(1-pull));
   const settle=step(-.39,-.055,q)*step(.376,.055,q);
   const absorb=i===chosen?step(.58,.97,release):0;
   const near=1+1.12*exit;
   const farWidth=Math.min(W*(mobile?.64:.427),H*.787);
   const nearWidth=Math.min(W*(mobile?.919:.646),H*.87);
   const w=mix(farWidth,nearWidth,settle)*depth*near*(1+1.36*absorb);
   if(w<2)continue;
   const lane=mobile?.139:.241;
   const border=mobile?.32:.455;
   const X=mix(mix(originX,W*(.5+side*lane),Math.sqrt(depth)),W*.5,settle)
        +side*W*exit*1.31+u*.008*S(t*.69+i)*depth*(1-absorb);
   const Y=mix(mix(originY,H*border,depth),H*(mobile?.438:.46),settle)
        +u*(.011*S(t*.68+i)*depth+.11*exit-.12*S(pi*depth))*(1-absorb);
   const yaw=side*(.132+.88*(1-depth)+.84*exit+.064*S(t*.74))*(1-.72*settle)*(1-absorb);
   const roll=(side*(.052+.39*exit-.51*(1-depth))+.014*S(t*.6))*(1-.87*settle)*(1-absorb);
   if(i===current){
    open.style.left=X/dpr+'px';open.style.top=Y/dpr+'px';
    open.style.width=w*C(yaw)/dpr+'px';open.style.height=(w*.65)/dpr+'px';
   }
   const curl=(1-absorb)*(1-(i===current?focus*.67:0))*(calm?0:.44+1-depth+.83*exit-.21*settle);
   sheet(images[i],X,Y,w,roll,yaw,curl,t*.96+q*2+i,1,under);
   if(i===chosen&&release>0)transfer(page,release,handSize,handY,t,X,Y,w);
  }
 }
 let travel=0;
 function paint(now,dt){
  const t=calm?0:now*.001;
  if(chosen>=0){
   // Follow the audio clock duration even on a slow software renderer.
   const old=release,elapsed=Math.max(0,now-transferClock)*.001;
   transferClock=now;
   release=clamp(release+direction*elapsed/(calm?.045:direction>0?3.85:1.33));
   if(release===1&&old<1){direction=0;show()}
   if(release===0&&direction<0){chosen=-1;direction=0}
   if(details.open&&old===1){journeyAudio(at,0,1);return true}
  }else{
   if(goal>9.39&&now-lastInput>360&&!swiping){
    const bias=Math.sign(goal-from)*.422;
    goal=Math.max(first,Math.min(end,first+Math.round((goal-first)/gap+bias)*gap));
    from=goal;
   }
   const before=at;
   let diff=goal-at;
   // Hold the upright pose long enough to read, then pass the shoulder.
   const stopDistance=Math.abs(approach(at).d);
   const viewSpeed=.485-.235*step(.255,.34,stopDistance)*step(.51,.388,stopDistance)+1.59*step(.44,.77,stopDistance);
   const limit=at>9.26&&(!shortcutMode||goal===first)?viewSpeed:shortcutMode?6:goal<at?3.4:at<1.17?1.36:at<3.1?1.08:at<5.22?1.45:at<7.65?1.64:at<9.48?2.35+2.34*step(7.88,8.87,at):1.84;
   at=calm?goal:at+Math.sign(diff)*Math.min(Math.abs(diff)*(1-Math.exp(-(6+5*step(7.9,8.53,at)*step(9.6,9.16,at))*dt)),dt*limit);
   if(Math.abs(at-goal)<.0006)at=goal;
   speed=(at-before)/Math.max(.001,dt);
  }
  const x=at;
  const shot=approach(x);
  if(!calm)travel+=dt*(step(7.68,8.79,x)*step(9.95,9.13,x)*21+step(9.35,10,x)*(.12+1.35*(1-shot.hover)));
  if(x<7.35)travel=0;
  if(x>1.02&&initial){quietDrag();initial=false}
  if(x<=1.02)initial=true;
  if(!hint.hidden){
   jump.hidden=release>.01;trail.hidden=false;
   const shortcut=x>=9.45?'Back to RB':'Selected work';if(jumpLabel.textContent!==shortcut){
    jumpLabel.textContent=shortcut;jump.setAttribute('aria-label',shortcut);
   }
   trail.firstElementChild.style.transform='scaleX('+x/end+')';
   const msg=x<.68?(W<H?'Swipe to merge':'Scroll to merge'):x<2.46?'Reveal':x<4.65?'Orbit':x<6.3?'Transform':x<7.12?'Fuse':x<8.28?'Launch':x<9.38?'Dive':x<9.85?'View work':x>=end-.1?'Return to start':'Next project';
   if(hint.querySelector('span').textContent!==msg)hint.querySelector('span').textContent=msg;
   hint.querySelector('svg').style.transform=x>=end-.1?'rotate(180deg)':'';
   hint.hidden=false;hint.style.visibility=release>.01?'hidden':'';
   if(x>9&&W<H)hint.style.bottom='9%';else hint.style.bottom='';
  }
  journeyAudio(x,speed,release);
  const inSpace=x>1.02;
  bg.hidden=!inSpace;sheets.hidden=x<8.62;
  if(!inSpace){
   if(!molten.hidden&&field.style.opacity==='0'){painted=-1;frame=0}
   actor(0,t,0,0,0,0,0);intro.hidden=open.hidden=index.hidden=true;
   molten.style.maskImage='';molten.style.scale='';molten.style.filter='';
   return false;
  }
  field.style.opacity=0;
  for(const el of [bg,sheets]){
   if(el.width!==W||el.height!==H){el.width=W;el.height=H}
  }
  page.clearRect(0,0,W,H);
  const mobile=W<=H,u=Math.min(H,W);
  const portrait=step(1.72,2.52,x)*(1-step(3.49,4.84,x));
  const launch=step(7.76,8.69,x),pursuit=step(8.56,9.04,x)*step(9.44,9.04,x);
  const cruise=step(9.04,9.93,x),bank=C(pi*clamp((x-first)/(2*gap))*2);
  const cross=step(8.58,9.11,x)*step(9.58,9.11,x);
  const driftX=mobile?.176:.227;
  const dip=step(7.63,8.62,x)*step(9.75,9.18,x);
  const rise=step(5.14,6.52,x)*step(7.85,7.07,x),coil=step(7.16,7.71,x)*step(8.36,7.71,x);
  const cx=W*(.5+cruise*driftX*bank)
   +u*(.104*S(pi*launch)+.071*S(2*pi*rise)-.095*dip+.104*cross+.013*cruise*S(t*1.19)+.062*cruise*shot.bank);
  const cy=H*(.475+.066*portrait-.093*dip-.082*cross+(mobile?.207:.064)*cruise)+u*(.012*S(t*1.67)-.034*rise+.065*coil-.038*S(pi*launch)+.049*cruise*shot.bank);
  const zoom=1-.308*launch+.23*pursuit-.075*cruise+.076*shot.hover;
  const size=mix(Math.min(H*.89,W*1.14),Math.min(H*.98,W*(mobile?1.22:.83)),portrait)*zoom;
  const reuse=backdrop&&chosen!==-1&&backdrop.width===W&&backdrop.height===H;
  if(reuse)under.drawImage(backdrop,0,0);else tunnel(under,x,t,u);
  if(portrait>0)glow(under,cx,cy-.07*u,u*.54,'164,4,28',portrait*.26);
  if(x>5&&x<8.3){
   const pulse=step(5,6.34,x)*step(8.3,7.07,x);
   glow(under,cx+.21*u*S(5*x),cy-.082*u,u*.57,'211,0,23',pulse*.34);
  }
  dive(under,x,t,u);
  aperture(x,t,u,cx,cy,size);
  if(chosen===-1)backdrop=null;
  if(!reuse){
   drift(x,t,u);
   crimson(under,x,t,u,mix(cx,W*.5,shot.dolly),mix(cy,H*.92,shot.dolly));
   if(chosen!==-1){
    backdrop=document.createElement('canvas');
    backdrop.width=W;backdrop.height=H;
    backdrop.getContext('2d').drawImage(bg,0,0);
   }
  }
  // Pass the outer shoulder and align the lens with the pilot's gaze.
  // The ribbon and paper remain in world space during the change of camera.
  const handSize=Math.min(W*1.09,H*2.15);
  const handY=H*(.72+.32*(1-shot.hands)+step(.45,.82,release)*.46)-.115*handSize;
  if(shot.eye){
   actor(x,t,release,W*.5,handY,handSize,1);
  }else{
   const k=shot.dolly*shot.dolly;
   actor(x,t,release,cx-shot.side*(.50*W+.34*size)*k,cy+size*k*.61,size*(1+1.52*k),x<1.72?0:1);
  }
  signature(x,now);
  if(x>=8.62)papers(x,t,u,shot,handSize,handY);
  else open.hidden=index.hidden=true;
  return true
 }
 return {paint,reset,advance,go,end,get position(){return at},get inDetail(){return chosen!==-1},get modal(){return details.open},cancel:close}
}
// Smooth unions in a distance field let the metal pool, tear and merge again.
// Only sampled while a visitor opens or closes a project.
function removeSuit(){
 const metal=makeMetal(),layer=document.createElement('canvas'),c=layer.getContext('2d');
 let w=0,h,d,rgba,pixels;
 return (target,v,handSize,handY,t,tx,ty,width)=>{
  const r=Math.min(1,Math.sqrt(398000/(W*H)));
  if(w!==Math.round(W*r)||h!==Math.round(H*r)){
   w=layer.width=Math.round(W*r);h=layer.height=Math.round(H*r);
   d=new Float32Array(w*h);rgba=c.createImageData(w,h);pixels=new Uint32Array(rgba.data.buffer)
  }
  const unit=Math.min(w,h),span=Math.hypot(w,h),sin=Math.sin,cos=Math.cos;
  const step=(a,b)=>ease((v-a)/(b-a));
  d.fill(1e4);pixels.fill(0);
  function sphere(x,y,r){
   if(r<.65)return;
   const softness=r*.54,stopX=Math.min(w,Math.ceil(x+1.48*r)),stopY=Math.min(h,Math.ceil(y+1.48*r));
   for(let j=Math.max(0,Math.floor(y-1.48*r));j<stopY;j++){
    const yy=(j-y)**2;
    for(let i=Math.max(0,Math.floor(x-1.48*r)),k=j*w+i;i<stopX;i++,k++){
     const f=((i-x)**2+yy-r*r)/(2*r);
     d[k]=bond(d[k],f,softness);
    }
   }
  }
  // The contact follows the two projecting knuckles. Threads join the lower
  // corners, run up the sheet and broaden into one continuous meniscus.
  const X=tx*r,Y=ty*r,L=width*r;
  const reach=step(0,.29)*(1-step(.35,.79)),pinch=step(.29,.58);
  for(const side of [-1,1]){
   const startX=w*.5+side*handSize*r*(.252-.048*reach);
   const startY=(handY+handSize*(.175-.049*reach))*r;
   const endX=X+L*.328*side,endY=Y+L*.216;
   const tail=step(.23,.51);
   for(let j=0;j<3;j++){
    const tip=step(.028*j,.337+.045*j);
    for(let k=0;k<=37&&tail<1;k++){
     const s=k/37,u=tail+(tip-tail)*s;
     const a=u*4.1+t*1.58+2.07*j+side;
     const x=startX+u*(endX-startX)+unit*(sin(u*Math.PI)*.045*cos(a)+(.014*j-.014)*(1-u));
     const y=startY+u*(endY-startY)+unit*sin(u*Math.PI)*(.052*sin(a)-.049);
     const radius=unit*step(0,.121)*(1-pinch)*(.011+.004*sin(17*u-t*3+j)+.014*s**5+.008*(1-s)**4);
     sphere(x,y,radius*(j?.69:1.26));
    }
   }
   for(let j=0;j<5;j++){
    const front=step(.271+.021*j,.704+.029*j);
    for(let k=0;k<=29&&front>0&&v<.89;k++){
     const u=front*k/29;
     const x=endX+side*L*u*(.133-.166*j+.048*cos(10*u+j+t));
     const y=endY-L*u*(.508-.038*j+.038*sin(7*u-j+t));
     sphere(x,y,L*(.012+.007*sin(16*u+t+j)+.034*(1-u)+.012*(k/29)**6)*step(.267,.43)*(1-step(.72,.89)));
    }
   }
  }
  const pool=step(.39,.794),flood=step(.739,.976);
  const sx=new Float32Array(w),sy=new Float32Array(h);
  for(let i=0;i<w;i++)sx[i]=.138*sin(i*.028+t*1.67)+.052*sin(i*.067+t);
  for(let j=0;j<h;j++)sy[j]=.161*sin(j*.034+t*1.52)+.077*sin(j*.06-t);
  if(pool>0){
   for(let y=0;y<h;y++){
    const yy=(y-Y)/L;
    for(let x=0,k=y*w;x<w;x++,k++){
     const xx=(x-X)/L;
     const wave=.125*sx[x]+.114*sy[y]+.018*sin(17*xx+9*yy+t);
     // Smooth both advancing lobes and the folded edges of the screen.
     // Sharp max operations here would produce a diagonal normal seam.
     const dx=Math.sqrt(xx*xx+.0025),dy=Math.sqrt(yy*yy+.0016);
     const contact=Math.sqrt((dx-.329)**2+(yy-.208)**2+.003)-pool*.783;
     const boundary=-bond(.456-dx,.275-dy,.126);
     const body=L*(wave-bond(-contact,-boundary,.119))-span*.73*flood;
     d[k]=bond(d[k],body,unit*.032);
    }
   }
  }
  for(let y=1;y<h-1;y++)for(let x=1,k=y*w+1;x<w-1;x++,k++){
    if(d[k]>.6)continue;
    const deep=1/(1+Math.max(0,-d[k])*42/unit);
    const nx=(d[k+1]-d[k-1])*.5*deep+sx[x]+.52*sy[y],ny=(d[k+w]-d[k-w])*.5*deep+sy[y]-.77*sx[x];
    const inv=255/Math.sqrt(nx*nx+ny*ny+.012+.11*(1-deep));
    const color=metal[((256+ny*inv|0)<<9)+(256+nx*inv|0)];
    pixels[k]=(color&0xffffff)|((255*clamp(.5-d[k]))<<24)
  }
  c.putImageData(rgba,0,0);target.drawImage(layer,0,0,W,H);
 }
}
