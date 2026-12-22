// Project the scan directly from the same vertical orbit as the project planes.
const spineVertex=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
uniform vec4 frame;
out vec3 N;
out vec3 P;
void main(){
 float cs=cos(frame.x),sn=sin(frame.x);
 mat3 r=mat3(cs,0,-sn,0,1,0,sn,0,cs);
 P=r*point;N=r*normal;
 float w=1.-.88*P.z;
 gl_Position=vec4(P.x*frame.z*frame.w,(P.y-frame.y)*frame.z,-P.z,w);
}`;
const spineFrag=`#version 300 es
precision highp float;
in vec3 N;
in vec3 P;
uniform float scanHeight;
uniform vec4 frame;
out vec4 color;
${studioLighting}
void main(){
 vec3 n=normalize(N);
 vec3 v=normalize(vec3(-P.x,frame.y-P.y,1.12-P.z));
 vec3 ray=reflect(-v,n);
 vec3 c=studio(n,ray);
 vec3 iridescence=.53+.42*cos(vec3(1.2,3.1,5.)+ray.y*4.+ray.x*2.+P.y*12.);
 c*=vec3(.39,.47,.66)+iridescence*.47;
 c+=mix(vec3(.05,.54,.94),vec3(.94,.14,.45),smoothstep(-.4,.4,ray.x))
    *.38*exp(-abs(ray.y-.47*sin(15.*P.y+frame.x*.58))*13.);
 c+=pow(1.-abs(dot(n,v)),3.)*vec3(.28,.24,.44);
 float firstLight=P.y-scanHeight;
 c*=.14+.86*smoothstep(-.17,.06,firstLight);
 c+=vec3(1.,.39,.54)*exp(-abs(firstLight)*24.);
 color=vec4(c*.86,1.);
}`;
function backbone(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true});
 let count=0,frame,scan;
 if(gl){
  const uniform=pipeline(gl,spineVertex,spineFrag);
  frame=uniform('frame');scan=uniform('scanHeight');
  fetch('rig/spine.bin').then(r=>r.arrayBuffer()).then(data=>{
   const n=new Uint32Array(data,0,1)[0];
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
   gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(data,4,n*6),gl.STATIC_DRAW);
   for(let k=0;k<2;k++){
    gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.SHORT,true,0,k*6*n)
   }
   const ix=new Uint16Array(data,4+12*n);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
   gl.enable(gl.DEPTH_TEST);count=ix.length
  }).catch(()=>{});
 }
 return (pos,opacity,t,reveal)=>{
  canvas.hidden=opacity<=0;
  if(canvas.hidden)return;
  canvas.style.transform='translate(-50%,'+(105*(1-reveal))+'%) scale('+(.65+.35*reveal)+')';
  const height=Math.min(1460,H),width=Math.round(height*.96);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const angle=pos*works.length*.94+.12*Math.sin(.7*t),y=.65-1.3*pos;
  if(!count){
   canvas.style.background='url(rig/column.webp) 50% '+clamp(pos)*100+'% / auto 300% no-repeat';
   return
  }
  canvas.style.background='none';
  gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(scan,1.22-2.53*reveal);
  gl.uniform4f(frame,angle,y,2.78,height/width);
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
 }
}
// A single cutaway for both renderers. Draw it behind the actor, but over
// every star and the glass portrait, using the local erosion of the gel.
function circuitPortrait(){
 const sheet=document.createElement('canvas'),g=sheet.getContext('2d');
 const board=document.createElement('canvas'),b=board.getContext('2d');
 const chip=document.createElement('canvas'),p=chip.getContext('2d');
 const stamp=new Image();
 chip.width=chip.height=128;
 let unit=0;
 function wire(ctx,points,ink,width=1){
  ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.beginPath();
  for(const [x,y] of points)ctx.lineTo(x,y);
  ctx.stroke()
 }
 function layout(r){
  unit=r;
  sheet.width=board.width=W;sheet.height=board.height=H;
  b.fillStyle='#07080a';b.fillRect(0,0,W,H);
  const gap=Math.max(11*dpr,r/13);
  b.font='bold '+Math.round(gap*.64)+'px monospace';b.textAlign='center';
  let seed=0;
  const pick=()=>random[seed++%65536];
  const symbols='0123456789ABCDEF/+×.:';
  for(let y=0;y<H+gap;y+=gap)for(let x=0;x<W+gap;x+=gap){
   const bright=pick();
   b.fillStyle=bright>.95?'#bcb9b7':bright>.66?'#6d6c70':bright>.25?'#393940':'#232328';
   b.fillText(symbols[Math.floor(pick()*symbols.length)],x,y);
  }
  b.save();b.translate(W*.5+(W<H?0:W*.095),H*(W<H?.415:.43));b.scale(r/64,r/64);
  for(const sign of [-1,1]){
   b.save();b.scale(sign,1);
   for(let j=0;j<12;j++){
    const y=j*16-86+Math.round(pick()*6),x=47+Math.round(37*pick());
    const ink=j%3===0?'#cecccb':'#777880';
    for(let k=0;k<3;k++){
     const v=y+k*3,h=x+k*1.5,last=h+14+Math.floor(pick()*24);
     wire(b,[[25,v],[h,v],[h+11,v-11],[last,v-11]],'#050607',2.7);
     wire(b,[[25,v],[h,v],[h+11,v-11],[last,v-11]],ink,.78);
     b.fillStyle=ink;b.fillRect(last-1,v-12.5,3,3);
    }
   }
   for(let j=0;j<6;j++){
    const x=38+j*5;
    wire(b,[[x,12],[x,30+j*3],[x-16,46+j*3],[x-16,146]],'#0b0b0d',4);
    wire(b,[[x,12],[x,30+j*3],[x-16,46+j*3],[x-16,146]],'#afb1b1',.9);
   }
   b.restore()
  }
  b.restore()
 }
 function drawHead(jaw,look){
  p.clearRect(0,0,128,128);
  const plate=(points,ink)=>{
   p.fillStyle=ink;p.beginPath();
   for(const [x,y] of points)p.lineTo(x,y);
   p.fill()
  };
  const box=(x,y,w,h,ink)=>{p.fillStyle=ink;p.fillRect(x,y,w,h)};
  const dark='#09090c',silver='#acaeb3',ice='#eeefef',mid='#56565d';
  const open=Math.round(jaw*9);
  // Bilateral plates on a low resolution grid hold their shape when magnified.
  for(const sign of [-1,1]){
   p.save();p.translate(64,60);p.scale(sign,1);
   plate([[0,-58],[13,-58],[25,-54],[36,-43],[42,-29],[44,-8],[40,11],[32,20],[28,34],[20,50],[0,53]],dark);
   plate([[0,-55],[16,-54],[29,-47],[39,-32],[41,-14],[38,8],[31,17],[26,33],[0,34]],mid);
   plate([[0,-55],[14,-54],[27,-47],[36,-35],[39,-22],[34,-29],[25,-32],[14,-29],[5,-21],[0,-10]],silver);
   plate([[0,-54],[13,-53],[25,-46],[32,-36],[20,-32],[13,-29],[0,-15]],ice);
   plate([[0,2],[8,6],[21,10],[36,5],[31,15],[22,17],[20,26],[0,27]],'#818186');
   plate([[0,3],[3,4],[9,16],[7,19],[2,17],[0,19]],dark);
   wire(p,[[9,-54],[6,-49],[12,-43],[9,-40],[11,-36]],dark,1.7);
   wire(p,[[30,-44],[27,-40],[33,-34]],dark,1.6);
   wire(p,[[41,-1],[35,10],[23,13],[21,19]],silver,1.4);
   wire(p,[[40,-15],[46,-11],[46,7],[39,14],[39,24],[24,39]],silver,1.45);
   for(let k=0;k<3;k++)box(42,-7+k*5,5,2,dark);
   for(const [size,ink] of [[19,dark],[17,silver],[16,mid],[14,dark]]){
    p.fillStyle=ink;p.beginPath();p.ellipse(21,-10,size,size*.94,-.2,0,Math.PI*2);p.fill()
   }
   wire(p,[[7,-4],[15,3],[23,4],[30,1]],'#777981',1.6);
   const x=21+sign*look;
   box(x-2,-10,5,1,ice);box(x,-12,1,5,ice);
   box(0,23,20,21+open,dark);
   p.save();p.translate(0,open);
   plate([[0,54],[12,52],[22,45],[26,31],[19,39],[0,43]],mid);
   wire(p,[[0,52],[13,50],[19,45]],silver,1.7);
   p.restore();
   for(let k=0;k<4;k++){
    const x=1+5*k,ink=k<2?ice:silver;
    box(x,24+k,4,8-k,ink);box(x,34+open,4,7-k,ink);
    box(x,24+k,1,8-k,mid);box(x,34+open,1,7-k,mid)
   }
   p.restore()
  }
 }
 return (ctx,face)=>{
  if(!conversation.active||!face[2]||water.volume<.001)return;
  if(!stamp.src)stamp.src='rig/core.webp';
  const u=Math.min(W,H),r=face[2]*u,cx=.5*W+face[0]*u,cy=.5*H-face[1]*u;
  const target=Math.min(.317*u,(W<H?.215:.29)*H);
  if(unit!==target||board.width!==W||board.height!==H)layout(target);
  g.drawImage(board,0,0);
  g.imageSmoothingEnabled=false;
  if(stamp.naturalWidth)g.drawImage(stamp,cx-1.54*r,cy-.18*r,.36*r,.36*r);
  drawHead(face[3],Math.round(mx*5));
  g.drawImage(chip,cx-r+mx*.09*r,cy-r,r*2,r*2);
  g.imageSmoothingEnabled=true;
  water.cutout(g);
  ctx.save();ctx.globalAlpha=ease(r/target);
  ctx.drawImage(sheet,0,0);ctx.restore()
 }
}

// Relative gravity avoids compass drift and angle jumps near vertical.
// Only the scenery reads this signal. Pointer and swipe state stay separate.
function skyMotion(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const sensor=window.DeviceOrientationEvent;
 const rad=Math.PI/180;
 let enabled=false,asked=false,granted=false,base=null;
 let x=0,y=0,tx=0,ty=0;
 function reset(){base=null;x=y=tx=ty=0}
 function response(value){
  // Ignore hand tremor and progressively limit extreme tilts.
  return Math.sign(value)*Math.tanh(Math.max(0,Math.abs(value)-.012)*3.35)
 }
 function sample({beta,gamma}){
  if(!Number.isFinite(beta)||!Number.isFinite(gamma))return;
  const b=beta*rad,g=gamma*rad,angle=screen.orientation?.angle??window.orientation??0;
  const c=Math.cos(angle*rad),s=Math.sin(angle*rad);
  const right=Math.cos(b)*Math.sin(g),down=Math.sin(b);
  const h=c*right+s*down,v=c*down-s*right,z=Math.cos(b)*Math.cos(g);
  if(!base||base.angle!==angle){
   reset();base={h,v,z,angle};return
  }
  tx=response(h-base.h);
  ty=response(v*base.z-z*base.v)
 }
 function sync(){
  reset();
  if(enabled&&granted&&!document.hidden&&!reduced.matches)
   window.addEventListener('deviceorientation',sample);
  else window.removeEventListener('deviceorientation',sample)
 }
 async function start(){
  if(!sensor||!window.isSecureContext||!navigator.maxTouchPoints||
     !matchMedia('(pointer: coarse)').matches||reduced.matches)return;
  enabled=true;
  if(!asked){
   asked=true;
   document.addEventListener('visibilitychange',sync);
   reduced.addEventListener?.('change',sync);
   try{
    granted=typeof sensor.requestPermission!=='function'||await sensor.requestPermission()==='granted'
   }catch{granted=false}
  }
  sync()
 }
 return {
  start,stop(){enabled=false;sync()},
  tick(dt){
   const ease=1-Math.exp(-dt*8);
   x+=(tx-x)*ease;y+=(ty-y)*ease
  },
  get x(){return x},get y(){return y}
 }
}
function spaceView(motion){
 const cutaway=circuitPortrait();
 let velocity=0,detail=1;
 const S=Math.sin,C=Math.cos,stars=$('stars'),wake=$('wake'),sky=$('sky');
 const c=stars.getContext('2d'),coat=wake.getContext('2d');
 const column=backbone($('axis')),renderGate=buildGate($('gate'));
 const step=(a,b,x)=>ease((x-a)/(b-a));
 let render,clear=true;
 try{render=cosmos(sky)}catch(e){console.warn('Sky fallback active.')}
 // A few cached soft-edged glints keep the cost of suspended dust
 // proportional to the visible particles, even on the software path.
 const motes=['#c8adff','#ff95dc','#98ceff','#fdeaff','#ffbd79'].map(tint=>{
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=28;
  const g=stamp.getContext('2d'),light=g.createRadialGradient(14,14,0,14,14,14);
  light.addColorStop(0,'#ffffff');light.addColorStop(.22,tint);
  light.addColorStop(.39,tint+'d0');light.addColorStop(.48,tint+'24');
  light.addColorStop(1,tint+'00');g.fillStyle=light;g.fillRect(0,0,28,28);
  return stamp
 });
 const head=new Image(),speaking=new Image(),tunnel=new Image();
 if(!render){speaking.src='rig/speaking.webp';tunnel.src='rig/tunnel.webp?v=23';head.src='rig/glass.webp'}
 function halo(u,v,r,color){
  const g=c.createRadialGradient(u,v,0,u,v,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;
  c.fillRect(u-r,v-r,r*2,r*2)
 }
 return (t,x,dt,wet)=>{
  if(stars.width!==W||stars.height!==H){stars.width=wake.width=W;stars.height=wake.height=H}
  const u=Math.min(W,H),mobile=W<H;
  const gate=passage(x,t,Math.max(W,H)/u);
  const inside=step(9.25,9.93,x)*step(14.68,14.02,x);
  const X=gate.dx,Y=gate.dy;
  const fly=step(7.4,9.9,x)+step(13.3,15.9,x);
  const arc=step(2.85,5.25,x),angle=calm?0:arc*6.283185+S(x*1.4)*.11+.47*fly;
  const face=conversation.frame(x,t,dt);
  const simple=$('archive').classList.contains('simple');
  const pos=((voyage.departure??x)-10.61)/(13.16-10.61);
  // Clear the view by physically passing the last vertebra.
  const rise=step(9.92,10.61,x),drop=step(13.16,13.74,x);
  column(clamp(pos),simple||!rise||drop===1?0:1,t,rise-drop);
  velocity+=((calm?0:clamp(Math.abs(voyage.rate)*1.19))-velocity)*(1-Math.exp(-dt*5));
  detail+=(quality.density-detail)*(1-Math.exp(-dt*2));
  const orbit=step(2.85,5.25,x),bank=step(5.36,6.94,x);
  const rush=velocity*(step(7.78,8.7,x)*step(10.17,9.36,x)+step(13.58,14.46,x)*step(16,15,x));
  const roll=angle*.22+(calm?0:.28*S(orbit*6.283)+.24*S(bank*6.283)+.13*S(fly*6.283));
  motion.tick(dt);
  const tiltX=motion.x,tiltY=motion.y,banked=roll+.065*tiltX;
  const panX=tiltX*u,panY=tiltY*u;
  if(render)render(t,x,gate,banked,inside,face,tiltX,tiltY);
  c.clearRect(0,0,W,H);
  if(!render){
   halo(.3*W+.03*panX,H*.24+.03*panY,u*.95,'#40152d99');
   halo(W*.86+.03*panX,H*.5+.03*panY,u*.85,'#102e5066');
   const a=gate.scale*u;
   // Reuse projected coordinates on the software path. The image under
   // the rim remains fixed as the last edges leave the viewport.
   function chamber(){
    c.save();
    const near=gate.exit||gate.open?1:step(.48,1.76,gate.scale);
    c.translate(.5*W+(gate.exit?0:X*u),.5*H-(gate.exit?0:Y*u));
    const span=a*.91*(1-near)+Math.max(W,H)*1.26*near;
    const dx=.061*S(t*.092+.86*x),dy=.069*S(t*.079+1.22*x);
    c.fillStyle='#281459';c.fillRect(-span/2,-span/2,span,span);
    if(tunnel.naturalWidth)c.drawImage(tunnel,span*(dx-.5),span*(dy-.5),span,span);
    const depth=step(9.82,10.68,x);
    if(depth){
     const tone=c.createLinearGradient(-W*.5,0,W*.5,0);
     tone.addColorStop(0,'#100435b6');tone.addColorStop(.5,'#06031eea');tone.addColorStop(1,'#160437bd');
     c.globalAlpha=depth;c.fillStyle=tone;c.fillRect(-W/2,-H/2,W,H)
    }
    c.globalCompositeOperation='lighter';
    c.globalAlpha=.57+.2*S(t*.85);
    halo(-dx*span*2,-dy*span,.31*span,'#7027bd38');
    halo(.22*span,dy*span*2,.21*span,'#ff9ce231');
    c.restore()
   }
   function sunrise(){
    c.save();
    const emerge=step(13.7,14.58,x),home=step(14.1,15.55,x);
    const sx=.5*W+u*(X*(1-emerge)+(.24-.29*home)*emerge);
    const sy=.5*H-u*(Y*(1-emerge)+(.11+.12*home)*emerge)
      +(1.75*u+.55*H)*step(15.38,16.95,x);
    halo(sx,sy,.85*u,'#522544aa');
    c.beginPath();c.arc(sx-.29*u,sy+1.665*u,1.69*u,0,Math.PI*2);
    c.fillStyle='#060410';c.strokeStyle='#a08dff';c.lineWidth=dpr;
    c.fill();c.stroke();halo(sx,sy,u*.33,'#ff674599');
    halo(sx,sy,u*.079,'#ffbd67');halo(sx,sy,u*.029,'#fff');
    c.translate(sx,sy);c.rotate(.174);c.scale(1,.016);
    c.globalCompositeOperation='lighter';
    halo(0,0,.39*u,'#ff885699');halo(0,0,.17*u,'#fff7db');
    c.restore()
   }
   if(gate.inner)chamber();
   if(a){
    c.save();c.translate(.5*W+X*u,.5*H-Y*u);c.rotate(-gate.roll);
    c.beginPath();c.rect(-a*.199,-a*.3,.398*a,.6*a);c.clip();
    c.setTransform(1,0,0,1,0,0);
    if(gate.exit)sunrise();else chamber();
    c.restore()
   }
   if(gate.exit&&gate.open&&x<16.98)sunrise();
   if(face[2]&&head.naturalWidth){
    const r=face[2]*u,dx=W*.5+face[0]*u,dy=H*.5-face[1]*u;
    c.drawImage(head,dx-r,dy-r,2*r,2*r);
    if(speaking.naturalWidth&&face[3]>0){
     c.globalAlpha=face[3];c.drawImage(speaking,dx-r,dy-r,2*r,2*r);c.globalAlpha=1
    }

   }
  }
  // Layered perspective, never extruded speed ticks.
  const travel=.057*x+1.22*arc+3.86*fly+.008*t+
   (calm?0:.33*bank+.44*step(15.38,16.95,x))+
   (calm?0:1.36*step(8.41,9.76,x)+.93*step(13.84,15.48,x));
  const lean=.09*S(angle)*u;
  c.save();c.globalCompositeOperation='lighter';
  const cs=C(banked),sn=S(banked);
  for(let i=0;i<1150;i++){
   const j=i*5,z=(random[j]+travel)%1;
   const k=(.61+.14*rush)/(1.058-z),a=(random[j+1]-.5)*W,b=(random[j+2]-.5)*H;
   let dx=(a*cs-b*sn)*k+lean+mx*(16-28*k),dy=(b*cs+a*sn)*k+my*(16-28*k);
   const parallax=.025+.038*Math.min(k,3);
   dx+=panX*parallax;dy+=panY*parallax;
   // Draw the near dust in front of the passage. Distant stars belong to the sky.
   dx+=gate.crossing*dx*.36;dy+=gate.crossing*dy*.36;
   const sx=W*.5+dx,sy=H*.5+dy;
   if(sx<0||sy<0||sx>W||sy>H)continue;
   const bend=water.at(sx,sy);
   const defocus=step(.78,.99,z)*(.36+rush);
   const r=dpr*(.27+.64*random[j+3]**4)*Math.min(3,k+.45)*(1+defocus);
   c.globalAlpha=clamp(S(z*Math.PI)*(.27+.6*random[j+4])*(1-.63*inside)*(simple?.23:1));
   c.globalAlpha/=1+1.36*defocus;
   c.fillStyle=i%9===0?'#ffa58c':i%4===0?'#a2bcff':'#fbf8f5';
   const ex=sx+(water.dx[bend]||0),ey=sy+(water.dy[bend]||0);
   if(face[2]&&Math.hypot((ex-W*.5-face[0]*u)*1.4,ey-H*.5+face[1]*u)<face[2]*u)continue;
   c.beginPath();c.arc(ex,ey,r,0,6.284);c.fill();
   if(r>1.44*dpr)halo(ex,ey,9*r,'#c7d9ff80')
  }
  // A tilted cloud of much smaller, slower dust. Spread it out on launch.
  if(!simple){
   c.fillStyle='#ccd9f7';
   const envelope=(1-.65*inside)*(.92-.83*step(1,2.54,x)*step(16.6,14,x));

   const end=6000+23800*detail;
   for(let i=6000;i<end;i+=5){
    const a=random[i]*6.283+.013*t+banked;
    const sample=.001+random[i+1];
    if(sample>1)continue;
    const r=Math.sqrt(-2*Math.log(sample));
    const X=C(a)*r*.251*W,Y=S(a)*r*.106*u+S(a*2+1.5)*.03*u;
    const sx=W*.5+X+panX*.043,sy=H*.433+Y-X*.13+panY*.043;
    if(sx<0||sx>W||sy<0||sy>H)continue;

    const k=water.at(sx,sy);
    c.globalAlpha=envelope*(.13+.49*random[i+2]);
    const length=dpr*(.45+.74*random[i+3]);
    c.fillRect(sx+(water.dx[k]||0),sy+(water.dy[k]||0),length,length)
   }
  }
  // Small pockets of fluid follow the descent at different depths.
  // Cluster around the column and keep the card/title layer unobstructed.
  const depth=step(9.78,10.51,x)*step(14.39,13.57,x);
  if(depth&&!simple){
   const fall=clamp(pos)*1.83+.49*(rise+drop);
   const budget=Math.round(2300*detail);
   for(let j=0;j<budget;j++){
    const i=32000+j*6,seed=(j%46)*4+47000;
    const z=random[seed],phase=6.283*random[seed+1];
    const local=random[i]+random[i+1]-1;
    const drift=random[seed+2]+local*(.08+.22*z)-fall*(.56+.76*z)-t*(.008+.006*z);
    const height=drift-Math.floor(drift);
    const spread=j%5===0?.54*W:.29*u;
    const wind=.38*S(5*height+phase+t*.23)+.16*S(9*height+t*.14+phase);
    const parallax=.022+.062*z;
    const sx=.5*W+panX*parallax+spread*(wind+1.44*(random[seed+3]-.5)+(.35+z*.35)*(random[i+2]+random[i+3]-1));
    const sy=H*(height*1.2-.1)+panY*parallax;
    if(sx<0||sx>W||sy<0||sy>H)continue;
    const k=water.at(sx,sy),r=dpr*(1.7+z*2.8+random[i+4]**5*8.6);
    c.globalAlpha=depth*(.18+.52*random[i+5])*(.76+.24*S(1.12*t+phase+8*local));
    c.drawImage(motes[(j%46+Math.floor(random[i]*1.6))%4],sx-r+(water.dx[k]||0),sy-r+(water.dy[k]||0),r*2,r*2)
   }
  }
  c.restore();
  renderGate(c,gate,t);
  if(gate.scale>0&&gate.scale<3.6){
   // Rising flecks catch the light of the two jambs.
   c.save();c.translate(W*.5+X*u,H*.5-Y*u);c.rotate(-gate.roll);
   c.scale(C(gate.yaw),1);c.globalCompositeOperation='lighter';
   const size=gate.scale*u,gain=step(.05,.49,gate.scale)*step(3.6,1.39,gate.scale);
   const tint=gate.exit?'#ff963b5a':'#8443ff70';
   c.globalAlpha=gain*(.74+.2*S(t*.79));
   halo(-.207*size,.13*S(t*.41)*size,.29*size,tint);
   halo(.211*size,.22*C(t*.52)*size,.29*size,tint);
   for(let j=0;j<160*detail;j++){
    const k=48000+j*4,lift=(random[k]+t*(.037+.05*random[k+1]))%1;
    const dx=(j%2?1:-1)*(.18+.26*random[k+2]**2+.035*S(6*lift+8*random[k+3]));
    const r=dpr*(1+3.6*random[k+1]**3)*Math.min(2,gate.scale*1.6);
    c.globalAlpha=gain*.79*S(Math.PI*lift);
    c.drawImage(motes[gate.exit?4:j%4],dx*size-r,(.39-.94*lift)*size-r,r*2,r*2)
   }
   c.restore()
  }
  if(wet)cutaway(c,face);
  if(wet||!clear){
   coat.clearRect(0,0,W,H);
   coat.globalAlpha=simple?0:x>15.7?.47:.12;
   if(wet)water.shimmer(coat);
   clear=!wet
  }
 }
}
