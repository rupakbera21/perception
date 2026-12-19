// A single scroll coordinate drives the foreground, camera, paper depth and audio.
function journey(){
 const works=[
  {name:'NoticeSaathi',art:'notice',kind:'Document intelligence',repo:'noticesaathi',live:'https://noticesaathi.vercel.app/',brief:'A GST notice can bury a deadline in pages of formal language. NoticeSaathi puts the amounts, dates and requested action together for review.',decision:'Switch between a synthetic notice and its breakdown, then try the analyzer in English, Hindi or Bengali. A privacy review lets you choose what text goes to an AI provider.',alt:'NoticeSaathi showing the line items in a sample GST demand.'},
  {name:'Clearday',art:'clear',kind:'Environmental design',repo:'clearday',brief:'How much does a change in your commute affect the air you breathe? Clearday lets households explore that question during winter smog.',decision:'The Impact Lab shows estimated daily exposure and emissions side by side. The calculations run in code, while the assistant explains the choices behind them.',alt:'Clearday Impact Lab with commuting and indoor exposure controls.'},
  {name:'ElectED',art:'elected',kind:'Interactive guide',repo:'ElectED-ElectionAssistant',live:'https://rupakbera21.github.io/ElectED-ElectionAssistant/',brief:'A bilingual journey through the Indian electoral process, from getting on the electoral roll to understanding the count.',decision:'Each phase pairs a practical checklist with an explanation of how the system works. Visitors can follow the sequence or ask Votey a question along the way.',alt:'ElectED with registration, voting day and results navigation.'}
 ];
 const first=10,gap=1.65,end=first+(works.length-1)*gap;
 const route=[0,1,2.8,5.22,7.7,...works.map((_,i)=>first+gap*i)];
 const bg=$('space'),fg=$('wake'),sheets=$('pages'),under=bg.getContext('2d'),over=fg.getContext('2d'),page=sheets.getContext('2d');
 const intro=$('intro'),jump=$('jump'),trail=$('trail'),index=$('selector'),open=$('openSheet'),details=$('detail');
 const actor=cast($('actor')),pi=Math.PI,S=Math.sin,C=Math.cos,step=(a,b,x)=>ease((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
 const transfer=removeSuit();
 // Warp each screen onto integer-aligned strips, then rotate the complete sheet.
 const fold=document.createElement('canvas'),ink=fold.getContext('2d');
 fold.width=1200;fold.height=1110;
 const images=works.map(w=>{const i=new Image();i.src='art/'+w.art+'.webp';return i});
 let shortcutMode=false,giveFocus=false,active=-1,chosen=-1,release=0,direction=0,focus=0,at=0,speed=0,initial=true;
 const buttons=works.map((w,i)=>{
  const button=document.createElement('button');button.textContent=w.name;
  button.onclick=()=>go(first+gap*i);index.append(button);return button;
 });
 function go(p){
  if(chosen!==-1||stage!==2||hint.hidden)return;
  shortcutMode=false;goal=Math.min(end,Math.max(0,p));
 }
 function advance(n){
  const dest=n>0?route.find(p=>p>goal+.04):route.slice().reverse().find(p=>p<goal-.04);
  go(dest??(n>0?end:0))
 }
 jump.onclick=()=>{go(at>=9.5?0:first);shortcutMode=true};
 open.onclick=()=>{
  if(chosen!==-1||active===-1)return;
  chosen=active;direction=1;goal=at;speed=0;cue('release');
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
  direction=-1;
  if(next)goal=first+gap*((chosen+1)%works.length);
  else giveFocus=true;
  cue('return');
 }
 $('closeSheet').onclick=()=>close();$('nextSheet').onclick=()=>close(true);
 $('hush').onclick=()=>{sound(!enabled);$('hush').textContent=enabled?'Sound on':'Sound off'};
 details.oncancel=e=>{e.preventDefault();close()};
 function reset(){
  if(details.open)details.close();
  at=speed=direction=release=0;active=chosen=-1;initial=true;giveFocus=shortcutMode=false;
  for(const el of [intro,jump,trail,index,open,bg,fg,sheets])el.hidden=true;
  actor(0,0,0,0,0,0,0);molten.style.maskImage='';molten.style.filter='';molten.style.scale='';
  field.style.transform='';quietDrag();journeyAudio(0,0,0);
 }
 const stars=Array.from({length:1700},(_,k)=>[random[k+51],random[k+3000],random[k+5000],random[k+8000]]);
 function glow(c,x,y,r,rgb,a){
  if(r<1||a<=0)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 // Each glyph travels through a cylindrical field with a curved centre line.
 function tunnel(c,x,t,cx,cy,u){
  const rush=step(4.38,5.74,x),burst=step(7.85,9.45,x),depth=x*.46+burst*2.24+t*.016;
  const moving=Math.min(1,Math.abs(speed)*.35);
  c.fillStyle='#030306';c.fillRect(0,0,W,H);
  glow(c,cx,cy,u*.96,'72,84,106',.38-.19*rush);
  glow(c,cx+u*.23*C(x*.83),cy-u*.06,u*.74,'171,0,25',.29+.13*burst);
  glow(c,cx,cy,u*.41,'0,0,0',.83);
  c.save();
  for(let k=0;k<stars.length;k++){
   const [a,b,r,f]=stars[k],z=(b+depth)%1;
   const angle=a*2*pi+.25*x+.23*S(z*4.+a*9.+t*.2);
   const radius=(.078+.12*r+.024*S(angle*6+t*.3))*(.65+1.18*rush)/(1.08-z);
   const X=cx+u*(C(angle)*radius+.095*S(z*5+x*.8)),Y=cy+u*(S(angle)*radius+.052*C(z*9+x));
   if(X<0||X>W||Y<0||Y>H)continue;
   let size=u*(.002+.005*r)/(1.24-z);
   c.globalAlpha=step(0,.27,z)*step(1,.87,z)*(.24+.65*f)*(.35+.65*rush);
   if(f>.38&&k%5!==1){
    const tone=f>.7?15:28;
    c.drawImage(atlas,(Math.floor(29*r+t*(.6+f))%30)*20,tone*24,20,24,X,Y,size*1.2,size*1.6);
   }else{
    c.fillStyle=f<.15?'#ff2242':'#e4e6f3';
    c.save();c.translate(X,Y);c.rotate(angle);c.fillRect(0,0,size*(.24+moving*(.7+burst*2)),Math.max(.6,size*.16));c.restore();
   }
  }
  c.restore();
  const iris=step(4.03,5.24,x)*(1-step(9.35,10.13,x));
  if(iris>0){
   c.save();
   for(let j=0;j<1050;j++){
    const [a,b,r,f]=stars[j],ang=a*2*pi+.092*t+x*.48;
    const depth=(b+x*.39+t*.035)%1;
    const radius=u*(.234+.128*depth+.019*S(4*ang+x)+.024*C(ang*2-3*t*.23)+.012*r)*(1+burst*2);
    const sz=Math.max(6*dpr,u*.011)*(1+depth*.68);
    c.globalAlpha=iris*S(pi*depth)*(.26+.67*f);
    c.drawImage(atlas,((r*26+t*1.3|0)%30)*20,(f>.82?28:14)*24,20,24,cx+radius*C(ang),cy+radius*S(ang),sz,sz*1.22);
   }
   c.restore();
  }
  if(!iris)return;
  // Folded and broken rings, viewed from inside the portal.
  c.save();c.translate(cx,cy);
  const R=u*(.32+.064*S(x*2.3)+.026*S(t*.68))*(1+burst*1.9);
  for(let j=0;j<38;j++){
   const r=R*(.52+j*.014+.017*S(j*.53+t));
   c.globalAlpha=iris*(.06+.54*(j%7===0?1:.15));c.strokeStyle=j%9?'#ff1e40':'#fff3ec';
   c.lineWidth=dpr*(j%7===0?1.35:.63);c.beginPath();
   for(let k=0;k<=155;k++){
    const a=pi*k/77.5+t*.06*(j%2?1:-1)+j+x;
    let rr=r*(1+.043*S(a*3+t*.59)+.058*S(2*a+1+x)+.01*S(10*a+t+j*.35));
    if(k===0||C(k*.13+j)<-.55)c.moveTo(rr*C(a),rr*S(a));else c.lineTo(rr*C(a),rr*S(a))
   } c.stroke();
  }
  c.restore();
  glow(c,cx,cy,R*.84,'211,0,30',iris*.18);
 }
 // Projected edges of a twisting strip. The width, illumination and occlusion
 // depend on the tangent and depth rather than screen-space stroke thickness.
 function band(c,sample,metal=false,opacity=1){
  if(opacity<=0)return;
  const points=[];const count=172;
  for(let i=0;i<=count;i++)points.push(sample(i/count));
  let prev;c.save();c.globalAlpha=clamp(opacity);
  for(let i=0;i<=count;i++){
   const [x,y,w,angle]=points[i],a=points[Math.max(i-1,0)],b=points[Math.min(count,i+1)];
   const dx=b[0]-a[0],dy=b[1]-a[1],r=Math.hypot(dx,dy)||1;
   const vx=-dy/r*w,vy=dx/r*w,twist=C(angle);
   const width=metal?(.67+.29*S(angle*3.47)+.09*C(angle*7.)) :.045+.955*Math.abs(twist);
   let edge=[x-vx*width,y-vy*width,x+vx*width,y+vy*width];
   if(prev&&w>.05){
    let g=c.createLinearGradient(...edge);
    if(metal){
     const off=.123*S(angle*2.3);
     g.addColorStop(0,'#ebecff');g.addColorStop(.11,'#4d3544');g.addColorStop(.25+off,'#ff1836');g.addColorStop(.29+off,'#170e14');
     g.addColorStop(.46+off,'#262530');g.addColorStop(.62+off,'#71727e');g.addColorStop(.72+off,'#fff');g.addColorStop(.85+off,'#a9a9b3');g.addColorStop(1,'#101015')
    }else{
     g.addColorStop(0,'#ff7b80');g.addColorStop(.085,'#fb0f31');g.addColorStop(.5,twist>0?'#be001d':'#620313');g.addColorStop(.95,'#48000e');g.addColorStop(1,'#ff2139');
    }
    c.beginPath();c.moveTo(prev[0],prev[1]);c.lineTo(edge[0],edge[1]);c.lineTo(edge[2],edge[3]);c.lineTo(prev[2],prev[3]);c.closePath();c.fillStyle=g;c.strokeStyle=g;c.lineWidth=1.25;c.fill();c.stroke()
   }prev=edge;
  }
  c.restore()
 }
 function orbitBands(x,t,cx,cy,u){
  const ahead=step(7.65,9.8,x),envelope=step(1.45,2.42,x)*(1-step(9.5,10.3,x));
  for(let n=0;n<3;n++){
   const metal=n!==0;
   const loop=s=>{
    let a=s*6.3+x*1.68+.21*t+n*.13;
    let z=.96+.51*S(a),width=.012+.005*S(a*4+x+t);
    let drift=.075*S(6*s+t*.35+x);
    return [cx+u*(.56*C(a)+drift)/z,cy+u*((.58-s)*.78+.12*S(2*a)+.02*n)/z,u*width*(metal?(n===1?.85:.105):1.17)*S(s*pi)/z,a*1.91+t*.8+s*3]
   };
   band(under,loop,metal,envelope*(.45+.48*step(4.16,5,x)));
   if(x>4.1)band(over,s=>{
    let p=loop(s);p[2]*=step(.12,-.23,S(s*6.3+x*1.68+.21*t+n*.13))*step(.25,.42,Math.abs(p[0]-cx)/u);
    return p},metal,envelope*step(4.1,5.1,x))
  }
  // Streaks extend towards the lens from the same flight path as the body.
  for(let i=0;i<4;i++){
   band(i===2?over:under,s=>{
    let z=1.04-.98*s,phase=x*.83+t*.24+i*.17+4*s;
    return [cx+u*s*(.24*C(phase)+.11)/z,cy+u*s*(.081*S(phase)+.193)/z,u*(i===0?.012:i===1?.009:.002)*(.25+S(s*pi))*step(1,.8,s)/z,phase*1.8]
   },i!==0,ahead*(1-release))
  }
 }
 function papers(x,t,cx,cy,u){
  const mobile=W<=H,spot=(x-first)/gap;
  const current=chosen>=0?chosen:Math.min(works.length-1,Math.max(0,Math.round(spot)));

  const visible=x>first-.74;
  index.hidden=!visible||release>.05;
  if(active!==current){
   active=current;buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
   open.querySelector('span').textContent='Explore '+works[current].name;
  }
  open.hidden=!visible||release>.01;if(giveFocus&&!open.hidden){open.focus({preventScroll:true});giveFocus=false;}open.style.opacity=step(9.15,9.77,x);
  for(let i=works.length-1;i>=0;i--){
   let q=spot-i;
   if(q<-2.45||q>.78||i!==current&&release>.65)continue;
   let alpha=step(-2.45,-1.15,q)*step(.76,.38,q)*step(8.92,9.8,x);
   let side=i%2===0?1:-1;
   let z=1-Math.pow(q,3)*1.74-.16*q;
   let a=step(.15,.89,release);
   let expand=1+step(.6,1,release)*2.5;
   let w=Math.min(W*(mobile?.84:.49),H*.89)/z*expand,h=w*.615;
   let X=mix(W*(mobile?.5:.578)+u*side*(q*q*(q<0?-.53:1.09)+.015*S(t*.63+i))/z,W*.5,a);
   let Y=mix(H*(mobile?.52:.453)+u*(.012*S(t*.76+2*i)+.165*q)/z,H*.5,a);
   if(i===current){
    open.style.left=X/dpr+'px';open.style.top=Y/dpr+'px';open.style.width=w/dpr+'px';open.style.height=(h*1.12)/dpr+'px';
   }else alpha*=(1-step(0,.48,release))*.72;
   const img=images[i];if(!img.naturalWidth||alpha<=.001)continue;
   page.save();page.globalAlpha=alpha;
   const roll=(side*(.032+q*.29)+.014*S(t*.6))*(1-a);
   const bend=(1-a)*(1-(i===current?focus*.58:0))*(calm?0:1);
   page.translate(X,Y);page.rotate(roll);
   const span=Math.min(1200,Math.max(90,Math.ceil(w*.5)*2)),height=span*.615;
   ink.clearRect(0,0,span,fold.height);
   const count=span/2;
   for(let j=0;j<count;j++){
    const v=j/count-.5,sw=img.naturalWidth/count;
    const curl=bend*(.017*S(6*v+t*1.46+i)+.007*S(v*12-t*.94)+.056*q*v);
    const sy=height*(1+curl+v*q*.31*(1-a));
    const y=555-sy*.5+height*curl*1.77;
    ink.drawImage(img,j*sw,0,sw,img.naturalHeight,j*2,y,2,sy);
    ink.fillStyle='rgba(11,10,23,'+clamp(.04+curl*1.55+.46*Math.abs(q))+')';ink.fillRect(j*2,y,2,sy);
    const gloss=.13*bend*(.5+.5*S(v*7-t*1.3))**5;
    ink.fillStyle='rgba(254,247,255,'+gloss+')';ink.fillRect(j*2,y,2,sy);
   }
   page.drawImage(fold,0,0,span,1110,-w/2,-555*w/span,w,1110*w/span);
   page.restore();
  }
  if(release<=0)return;
  transfer(page,release,cx/W,cy/H,t);
  page.fillStyle='rgba(7,7,10,'+step(.76,.99,release)+')';page.fillRect(0,0,W,H)
 }
 function paint(now,dt){
  const t=calm?0:now*.001;
  if(chosen>=0){
   const old=release;
   release=clamp(release+direction*dt/(calm?.045:direction>0?1.67:.85));
   if(release===1&&old<1){direction=0;show()}
   if(release===0&&direction<0){chosen=-1;direction=0}
   if(details.open){journeyAudio(at,0,1);return true}
  }else{
   const before=at;
   let diff=goal-at;
   const limit=shortcutMode?6:goal<at?3.4:at<1.17?1.36:at<5.22?1.55:at<7.9?1.97:1.84;
   at=calm?goal:at+Math.sign(diff)*Math.min(Math.abs(diff)*(1-Math.exp(-6*dt)),dt*limit);
   if(Math.abs(at-goal)<.0006)at=goal;
   speed=(at-before)/dt;
  }
  const x=at;
  if(x>1.02&&initial){quietDrag();initial=false}
  if(x<=1.02)initial=true;
  if(!hint.hidden){
   jump.hidden=release>.01;trail.hidden=false;
   const shortcut=x>=9.5?'Back to RB':'Selected work';if(jump.textContent!==shortcut)jump.textContent=shortcut;
   trail.firstElementChild.style.transform='scaleX('+x/end+')';
   const msg=x<.68?(W<H?'Swipe to merge':'Scroll to merge'):x<2?'Dive in':x<4.65?'Orbit':x<7.23?'Transform':x<9.38?'Go through':x>=end-.1?'Return to start':'Next project';
   if(hint.querySelector('span').textContent!==msg)hint.querySelector('span').textContent=msg;
   hint.querySelector('svg').style.transform=x>=end-.1?'rotate(180deg)':'';
   hint.hidden=false;hint.style.visibility=release>.01?'hidden':'';
   if(x>9&&W<H)hint.style.bottom='9%';else hint.style.bottom='';
  }
  journeyAudio(x,speed,release);
  const dive=step(1,1.94,x),hole=step(1.54,2.6,x);
  const inSpace=x>1.02;
  bg.hidden=fg.hidden=!inSpace;sheets.hidden=x<8.92;
  if(!inSpace){
   actor(0,t,0,0,0,0,0);intro.hidden=open.hidden=index.hidden=true;
   molten.style.maskImage='';molten.style.scale='';molten.style.filter='';
   return false;
  }
  if(x<2.61){
   pour(t,1,speed*.1,mx,my,1);
   const r=1+(calm?0:Math.max(W,H)/scale*1.39*dive);

   // Keep the iris centred as it passes the lens.
   molten.style.scale='';molten.style.transform='translate(-50%,-50%) scale('+r+','+(r*(1-.12*S(dive*pi)))+') rotate('+(.14*S(dive*pi))+'rad)';
   molten.style.filter='none';
   molten.style.maskImage='radial-gradient(ellipse '+(25+5*S(x*9))+'% 44%,transparent '+(hole*117)+'%,black '+(hole*117+4)+'%)';
   molten.style.opacity=1-hole;
  }else molten.hidden=true;
  field.style.opacity=1-dive;
  for(const el of [bg,fg,sheets]){
   if(el.width!==W||el.height!==H){el.width=W;el.height=H}
  }
  over.clearRect(0,0,W,H);page.clearRect(0,0,W,H);
  bg.style.opacity=step(1.07,1.8,x);
  const mobile=W<=H,u=Math.min(H,W);
  const portrait=step(1.73,2.57,x)*(1-step(3.49,4.89,x));
  const flight=step(8.62,9.93,x);
  let cx=W*(.5+(mobile?0:.155)*portrait)-flight*W*(mobile?.22:.345);
  let cy=H*(.48-(mobile?.134:.006)*portrait+flight*(mobile?.27:.12))+.012*u*S(t*1.67);
  const zoom=(1+step(7.76,8.39,x)*.042-step(8.39,9.77,x)*.66);
  const size=mix(Math.min(H*.922,W*1.18),Math.min(H*1.01,W*(mobile?.97:.73)),portrait)*zoom;
  tunnel(under,x,t,mix(cx,W*.5,flight),mix(cy,H*.46,flight),u);
  orbitBands(x,t,cx,cy,u);
  actor(x,t,release,cx,cy,size,step(1.73,2.05,x));
  intro.hidden=portrait<.035;intro.style.opacity=step(2.12,2.57,x)*step(4.39,3.51,x);
  if(x>=8.92)papers(x,t,cx,cy,u);else open.hidden=index.hidden=true;
  return true
 }
 return {paint,reset,advance,go,end,get position(){return at},get inDetail(){return chosen!==-1},get modal(){return details.open},cancel:close}
}
// Smooth unions in a distance field let the metal pool, tear and merge again.
// Only sampled while a visitor opens or closes a project.
function removeSuit(){
 const metal=makeMetal(),layer=document.createElement('canvas'),c=layer.getContext('2d');
 let w=0,h,d,rgba,pixels;
 return (target,v,x0,y0,t)=>{
  const r=Math.min(1,Math.sqrt(480000/(W*H)));
  if(w!==Math.round(W*r)||h!==Math.round(H*r)){
   w=layer.width=Math.round(W*r);h=layer.height=Math.round(H*r);
   d=new Float32Array(w*h);rgba=c.createImageData(w,h);pixels=new Uint32Array(rgba.data.buffer)
  }
  const unit=Math.min(w,h),span=Math.hypot(w,h),sin=Math.sin,cos=Math.cos;
  d.fill(1e4);pixels.fill(0);
  function sphere(x,y,r){
   if(r<.8)return;
   const softness=r*.46,stopX=Math.min(w,Math.ceil(x+1.43*r)),stopY=Math.min(h,Math.ceil(y+1.43*r));
   for(let j=Math.max(0,Math.floor(y-1.43*r));j<stopY;j++){
    const yy=(j-y)**2;
    for(let i=Math.max(0,Math.floor(x-1.43*r)),k=j*w+i;i<stopX;i++,k++){
     const f=((i-x)**2+yy-r*r)/(2*r);
     d[k]=bond(d[k],f,softness);
    }
   }
  }
  const tip=ease((v-.04)/.56),tail=ease((v-.36)/.4),pool=ease((v-.37)/.61);
  const rx=x0*w,ry=y0*h;
  for(let j=0;j<3;j++){
   for(let k=0;k<36;k++){
    let s=k/35,u=tail+(tip-tail)*s,swirl=sin(u*3.14);
    const a=u*5+t*2.8+2.91*j;
    const x=rx+u*(w*.5-rx)+swirl*unit*.031*cos(a);
    const y=ry+u*(h*.5-ry)+swirl*unit*(.092*sin(a)-.06);
    sphere(x,y,unit*ease(v/.15)*(1-tail)*(.012+.009*sin(17*u-t*3+j)+.027*s**5+.012*(1-s)**4)*(j?.56:1.13));
   }
  }
  const ex=rx+tip*(w*.5-rx),ey=ry+tip*(h*.5-ry);
  sphere(ex,ey,span*.61*pool);
  for(let i=0;i<18;i++){
   const a=i*2.4+t*.28,dist=unit*ease(v/.32)*(.081+.077*cos(i*51))+.37*pool*span;
   sphere(ex+dist*cos(a),ey+dist*sin(a),(.003+.002*(i%4))*unit*tip+pool*unit*(.13+.077*sin(i*4)));
  }
  const sx=new Float32Array(w),sy=new Float32Array(h);
  for(let i=0;i<w;i++)sx[i]=.112*sin(i*.028+t*3)+.044*sin(i*.07+t);
  for(let j=0;j<h;j++)sy[j]=.161*sin(j*.034+t*2)+.052*sin(j*.06-t*2);
  for(let y=1;y<h-1;y++)for(let x=1,k=y*w+1;x<w-1;x++,k++){
    if(d[k]>.6)continue;
    const nx=(d[k+1]-d[k-1])*.5+sx[x]+.52*sy[y],ny=(d[k+w]-d[k-w])*.5+sy[y]-.77*sx[x];
    const inv=255/Math.sqrt(nx*nx+ny*ny+.006+Math.max(0,-d[k])*11/unit);
    const color=metal[((256+ny*inv|0)<<9)+(256+nx*inv|0)];
    pixels[k]=(color&0xffffff)|((255*clamp(.5-d[k]))<<24)
  }
  c.putImageData(rgba,0,0);target.drawImage(layer,0,0,W,H);
 }
}
