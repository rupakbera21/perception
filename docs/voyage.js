// A single scroll coordinate drives the foreground, camera, paper depth and audio.
function journey(){
 const works=[
  {name:'NoticeSaathi',art:'notice',kind:'Document intelligence',repo:'noticesaathi',live:'https://noticesaathi.vercel.app/',brief:'A GST notice can bury a deadline in pages of formal language. NoticeSaathi puts the amounts, dates and requested action together for review.',decision:'Switch between a synthetic notice and its breakdown, then try the analyzer in English, Hindi or Bengali. A privacy review lets you choose what text goes to an AI provider.',alt:'NoticeSaathi showing the line items in a sample GST demand.'},
  {name:'Clearday',art:'clear',kind:'Environmental design',repo:'clearday',brief:'How much does a change in your commute affect the air you breathe? Clearday lets households explore that question during winter smog.',decision:'The Impact Lab shows estimated daily exposure and emissions side by side. The calculations run in code, while the assistant explains the choices behind them.',alt:'Clearday Impact Lab with commuting and indoor exposure controls.'},
  {name:'ElectED',art:'elected',kind:'Interactive guide',repo:'ElectED-ElectionAssistant',live:'https://rupakbera21.github.io/ElectED-ElectionAssistant/',brief:'A bilingual journey through the Indian electoral process, from getting on the electoral roll to understanding the count.',decision:'Each phase pairs a practical checklist with an explanation of how the system works. Visitors can follow the sequence or ask Votey a question along the way.',alt:'ElectED with registration, voting day and results navigation.'}
 ];
 const first=10,gap=1.65,end=first+(works.length-1)*gap;
 const route=[0,1,1.85,2.8,5.22,6.72,7.7,9.47,...works.map((_,i)=>first+gap*i)];
 const bg=$('space'),sheets=$('pages'),under=bg.getContext('2d'),page=sheets.getContext('2d');
 const intro=$('intro'),jump=$('jump'),trail=$('trail'),index=$('selector'),open=$('openSheet'),details=$('detail');
 const actor=cast($('actor')),pi=Math.PI,S=Math.sin,C=Math.cos,step=(a,b,x)=>ease((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
 const transfer=removeSuit();
 // Warp each screen onto integer-aligned strips, then rotate the complete sheet.
 const fold=document.createElement('canvas'),ink=fold.getContext('2d');
 fold.width=1200;fold.height=1110;
 const images=works.map(w=>{const i=new Image();i.src='art/'+w.art+'.webp';return i});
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
 function tunnel(c,x,t,u){
  const bend=step(3.18,5.78,x),flight=step(7.65,9.44,x);
  const spin=step(2.85,5.25,x)+step(5.26,6.86,x);
  const depth=7*x+flight*36+Math.max(0,x-9)*12+t*1.52;
  const bank=.74*spin+.44*flight+.33*S(.97*x)+.024*t;
  const camX=W*.5+u*(.096*S(x*1.63)+.067*C(x*.7)+mx*.037);
  const camY=H*.455+u*(.05*C(x*2.38)+my*.039);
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
   const light=step(0,.21,v)*(1-.24*v)*bend*(j<22?1.25:1);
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
 function aperture(x,t,u){
  const dive=x<3;
  if(!dive&&(x<4.53||x>=9.64)){molten.hidden=true;return}
  const hole=dive?step(1.12,1.97,x):1;
  const rush=dive?step(1.67,2.81,x):step(8.32,9.65,x);
  const size=dive?mix(scale,u*.57,step(1.02,1.88,x)):u*(.89+.048*S(2*x)+.046*C(t*.61))*(1+step(7.3,8.43,x)*.31);
  const rho=(size/scale)/(1-.964*rush);
  const roll=dive?.53*hole:-.38*x+1.74*rush;
  pour(t,1,speed*.1,mx*(1-hole),my*(1-hole),1,hole);
  molten.style.transform='translate(-50%,-50%) rotate('+roll+'rad) scale('+rho+','+rho*(1-.23*S(x*2)*hole)+')';
  molten.style.opacity=(dive?1:step(4.53,5.68,x)*(.52+.48*step(7.56,8.43,x)))*(1-step(.84,1,rush));
  molten.style.filter='none';
 }
 // Screens curl around their local vertical axes.
 // Rasterize into an unbroken strip buffer to avoid cracks between samples.
 function sheet(img,X,Y,w,roll,yaw,bend,phase,alpha){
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
  page.save();page.globalAlpha=alpha;page.translate(X,Y);page.rotate(roll);
  const width=w*C(yaw);
  page.drawImage(fold,0,555-span*.46,span,span*.92,-width/2,-.46*w,width,.92*w);
  page.restore();
 }
 function drift(x,t,u){
  const strength=step(8.8,9.45,x)*(1-step(0,.46,release));
  if(!strength)return;
  for(let k=0;k<19;k++){
   const f=random[301+k],d=(f+.28*(x-8.92)+.017*t)%1;
   const ang=k*2.4+.47*d+.13*x+.05*t;
   const z=.056+1-d;
   const r=(.095+.13*random[k+32])*u/z;
   const X=W*.5+r*C(ang)*(W/u),Y=H*.45+r*S(ang)*(H/u);
   const w=u*(.038+.038*random[65+k])/z;
   if(X< -w||X>W+w||Y< -w||Y>H+w)continue;
   sheet(images[k%3],X,Y,w,.44*S(ang*3+t*.33)+ang,.82*S(t*.68+k*3.2),1.74,t*1.22+k,strength*step(.02,.52,d)*step(1,.85,d)*.86);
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
  open.hidden=!visible||release>.01||Math.abs(spot-current)>.30;
  if(giveFocus&&!open.hidden){open.focus({preventScroll:true});giveFocus=false}
  open.style.opacity=step(9.25,9.77,x)*step(.3,.16,Math.abs(spot-current));
  drift(x,t,u);
  for(let i=works.length-1;i>=0;i--){
   const q=spot-i;
   if(q< -1.7||q>.65)continue;
   const side=i%2?-1:1;
   const depart=step(.092,.68,q),arrive=step(-.09,-.98,q);
   const a=step(.15,.89,release);
   const z=Math.max(.06,1+.11*(-q)+7.8*Math.min(0,q+.055)**2-1.035*depart);
   const w=Math.min(W*(mobile?.83:.58),H*.866)*(1+step(.55,1,release)*2.7)/z;
   const X=mix(W*.5+u*side*(.019*S(t*.59+i)+.302*depart-.49*arrive)/z,W*.5,a);
   const Y=mix(H*(mobile?.425:.417)+u*(.008*S(t*.7+i)+side*(.11*depart-.41*arrive))/z,H*.5,a);
   const yaw=side*(.105+1.08*arrive+.67*depart+.044*S(t*.74))*(1-a);
   const roll=(side*(.024+.39*depart-.74*arrive)+.018*S(t*.6))*(1-a);
   const alpha=step(-1.62,-.73,q)*step(.639,.55,q)*step(8.93,9.56,x)*(i===current?1:1-step(0,.42,release));
   if(i===current){
    open.style.left=X/dpr+'px';open.style.top=Y/dpr+'px';open.style.width=w*C(yaw)/dpr+'px';open.style.height=(w*.68)/dpr+'px';
   }
   const curl=(1-a)*(1-(i===current?focus*.67:0))*(calm?0:.52+arrive+.64*depart);
   sheet(images[i],X,Y,w,roll,yaw,curl,t*.96+q*3+i,alpha);
  }
  if(release<=0)return;
  transfer(page,release,cx/W,cy/H,t);
  page.fillStyle='rgba(7,7,10,'+step(.76,.99,release)+')';page.fillRect(0,0,W,H);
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
   if(goal>9.53&&now-lastInput>360&&!swiping){
    const bias=Math.sign(goal-from)*.365;
    goal=Math.max(first,Math.min(end,first+Math.round((goal-first)/gap+bias)*gap));
    from=goal;
   }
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
  const inSpace=x>1.02;
  bg.hidden=!inSpace;sheets.hidden=x<8.8;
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
  const portrait=step(1.83,2.64,x)*(1-step(3.49,4.89,x));
  const launch=step(7.76,8.71,x),pursuit=step(8.75,9.16,x);
  const cx=W*(.5+(mobile?0:.155)*portrait)+u*.09*S(pi*launch);
  const cy=H*(.48-(mobile?.132:.006)*portrait)+u*(.012*S(t*1.67)-.047*S(pi*launch));
  const zoom=(1-.61*launch+1.49*pursuit);
  const size=mix(Math.min(H*.935,W*1.17),Math.min(H*1.16,W*(mobile?1.12:.81)),portrait)*zoom;
  tunnel(under,x,t,u);
  aperture(x,t,u);
  if(x<9.12)actor(x,t,release,cx,cy,size,step(1.94,2.55,x)*step(9.11,8.84,x));
  else{
   const povWidth=Math.min(W*1.07,H*2.23);
   actor(x,t,release,W*.5,H*(mobile?.62:.538)-Math.max(0,povWidth-H*1.54)*.17,povWidth,step(9.15,9.54,x));
  }
  intro.hidden=portrait<.035;intro.style.opacity=step(2.23,2.74,x)*step(4.39,3.51,x);
  if(x>=8.8)papers(x,t,W*.5-Math.min(W*1.07,H*2.23)*.207,H*(mobile?.72:.74),u);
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
 return (target,v,x0,y0,t)=>{
  const r=Math.min(1,Math.sqrt(325000/(W*H)));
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
    const start=j===1?w-rx:rx;
    const x=start+u*(w*.5-start)+swirl*unit*.031*cos(a);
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
