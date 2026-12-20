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
uniform vec4 frame;
out vec4 color;
${studioLighting}
void main(){
 vec3 n=normalize(N);
 vec3 v=normalize(vec3(-P.x,frame.y-P.y,1.12-P.z));
 vec3 ray=reflect(-v,n);
 vec3 c=studio(n,ray);
 vec3 iridescence=.53+.42*cos(vec3(1.2,3.1,5.)+ray.y*4.+ray.x*2.+P.y*12.);
 c*=vec3(.46,.53,.69)+iridescence*.54;
 c+=pow(1.-abs(dot(n,v)),3.)*vec3(.28,.24,.44);
 color=vec4(c*.86,1.);
}`;
function backbone(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true});
 let count=0,frame;
 if(gl){
  frame=pipeline(gl,spineVertex,spineFrag)('frame');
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
 return (pos,opacity,t)=>{
  canvas.hidden=opacity<=0;
  if(canvas.hidden)return;
  canvas.style.opacity=opacity;
  const height=Math.min(1460,H),width=Math.round(height*.96);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const angle=pos*works.length*.94+.12*Math.sin(.7*t),y=.65-1.3*pos;
  if(!count){
   canvas.style.background='url(rig/column.webp) 50% '+clamp(pos)*100+'% / auto 300% no-repeat';
   return
  }
  canvas.style.background='none';
  gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(frame,angle,y,2.78,height/width);
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
 }
}
function spaceView(){
 const S=Math.sin,C=Math.cos,stars=$('stars'),wake=$('wake'),sky=$('sky');
 const c=stars.getContext('2d'),coat=wake.getContext('2d');
 const column=backbone($('axis'));
 const step=(a,b,x)=>ease((x-a)/(b-a));
 let render,clear=true;
 try{render=cosmos(sky)}catch(e){console.warn(e)}
 const head=new Image(),skull=new Image(),speaking=new Image(),horizon=new Image();
 if(!render){speaking.src='rig/speaking.webp';horizon.src='rig/horizon.webp';head.src='rig/glass.webp';skull.src='rig/core.webp'}
 function halo(u,v,r,color){
  const g=c.createRadialGradient(u,v,0,u,v,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;
  c.fillRect(u-r,v-r,r*2,r*2)
 }
 return (t,x,dt,wet)=>{
  if(stars.width!==W||stars.height!==H){stars.width=wake.width=W;stars.height=wake.height=H}
  const u=Math.min(W,H),mobile=W<H;
  const dive=step(7.2,9.85,x),inside=step(9.39,10.1,x)*step(14.15,13.41,x);
  const fly=step(7.4,9.9,x)+step(13.3,15.9,x);
  const arc=step(2.85,5.25,x),angle=calm?0:arc*6.283185+S(x*1.4)*.11+.47*fly;
  const align=step(9.04,9.77,x);
  const X=.117*S(step(7.72,9.25,x)*2*Math.PI)*(1-align),Y=.223*(1-align);
  const radius=step(7.38,8.69,x)*(.133+.084*dive+1.22*step(9.23,10,x))*step(13.98,13.48,x);
  const face=conversation.frame(x,t,dt);
  const simple=$('archive').classList.contains('simple');
  const pos=(x-10.61)/(13.16-10.61);
  column(pos,simple?0:step(9.88,10.43,x)*step(13.97,13.34,x),t);
  const roll=angle*.22;
  if(render)render(t,x,[X,Y,radius,inside],roll,inside,face,dt);
  c.clearRect(0,0,W,H);
  if(!render){
   halo(.3*W,H*.24,u*.95,'#40152d99');halo(W*.86,H*.5,u*.85,'#102e5066');
   if(radius>0&&inside<.998&&horizon.naturalWidth){
    const h=radius*u/.151;
    c.save();c.translate(.5*W+X*u,.5*H-Y*u);c.rotate(.084*S(t*.24)+.16*(x-8.9));
    c.globalAlpha=1-inside;
    c.drawImage(horizon,-h*.5,-h*.5,h,h);c.restore()
   }
   if(face[2]&&head.naturalWidth){
    const r=face[2]*u,dx=W*.5+face[0]*u,dy=H*.5-face[1]*u;
    c.drawImage(head,dx-r,dy-r,2*r,2*r);
    if(speaking.naturalWidth&&face[3]>0){
     c.globalAlpha=face[3];c.drawImage(speaking,dx-r,dy-r,2*r,2*r);c.globalAlpha=1
    }
    if(wet&&skull.naturalWidth){
     c.save();c.globalAlpha=clamp(water.volume*3);
     c.beginPath();c.arc((mx+1)*W*.5,(my+1)*H*.5,u*.19,0,6.284);c.clip();
     c.drawImage(skull,dx-r,dy-r,2*r,2*r);c.restore()
    }
   }
  }
  // Layered perspective, never extruded speed ticks.
  const travel=.057*x+1.22*arc+3.86*fly+.008*t;
  const lean=.09*S(angle)*u;
  c.save();c.globalCompositeOperation='lighter';
  const cs=C(roll),sn=S(roll);
  for(let i=0;i<1150;i++){
   const j=i*5,z=(random[j]+travel)%1;
   const k=.61/(1.058-z),a=(random[j+1]-.5)*W,b=(random[j+2]-.5)*H;
   let dx=(a*cs-b*sn)*k+lean+mx*(16-28*k),dy=(b*cs+a*sn)*k+my*(16-28*k);
   let dist=Math.hypot(dx-X*u,dy+Y*u);
   if(radius>0&&inside<1&&dist<radius*u)continue;
   if(radius>0&&dist>0){const pull=(1-inside)*Math.min(.4,(u*radius/dist)**2*.2);dx+=(dx-X*u)*pull;dy+=(dy+Y*u)*pull}
   const sx=W*.5+dx,sy=H*.5+dy;
   if(sx<0||sy<0||sx>W||sy>H)continue;
   const bend=water.at(sx,sy);
   const r=dpr*(.27+.64*random[j+3]**4)*Math.min(3,k+.45);
   c.globalAlpha=clamp(S(z*Math.PI)*(.27+.6*random[j+4])*(1-.63*inside)*(simple?.23:1));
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
   for(let i=6000;i<29800;i+=5){
    const a=random[i]*6.283+.013*t+roll;
    const r=Math.sqrt(-2*Math.log(.001+random[i+1]));
    const X=C(a)*r*.251*W,Y=S(a)*r*.106*u+S(a*2+1.5)*.03*u;
    const sx=W*.5+X,sy=H*.433+Y-X*.13;
    const k=water.at(sx,sy);
    c.globalAlpha=envelope*(.13+.49*random[i+2]);
    const length=dpr*(.45+.74*random[i+3]);
    c.fillRect(sx+(water.dx[k]||0),sy+(water.dy[k]||0),length,length)
   }
  }
  c.restore();
  if(wet||!clear){
   coat.clearRect(0,0,W,H);
   coat.globalAlpha=simple?0:x>15.7?.47:.12;
   if(wet)water.shimmer(coat);
   clear=!wet
  }
 }
}
