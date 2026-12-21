// Shared camera for the frame, sky, ribbon and the two threshold sounds.
// Screen units are fractions of the smaller viewport dimension, positive y up.
function passage(x,t,aspect=1){
 const S=Math.sin,step=(a,b)=>ease((x-a)/(b-a));
 const exit=x>=12, start=exit?13.25:7.08, end=exit?14.62:9.98;
 const f=clamp((x-start)/(end-start)),approach=step(start,exit?14.08:9.37);
 const aligned=step(exit?14.01:9.04,end);
 const scale=.79*approach/(1+3.5*(1-approach)-.999*aligned);
 const open=f>=1||scale>6.4*aspect;
 const sway=(1-aligned)*(1-step(end-.52,end-.23)),sign=exit?-1:1;
 const dx=sign*sway*(.17+.077*(1-approach)+.067*S(6.28*f+.6)+.026*S(t*.51)+.009*S(t*.31+1.2));
 const dy=sway*(.129+.045*S(5*f+1.3)+.031*S(t*.68)+.012*S(t*.37+.9));
 const roll=sign*sway*(-.14+.23*S(f*5.3)+.061*S(t*.47)+.014*S(t*.81));
 const yaw=sign*sway*(.38-.59*approach+.098*S(t*.39+1.3));
 return {dx,dy,roll,yaw,scale:open?0:scale,exit,open,inner:exit?!open:open,
  crossing:step(end-.53,end-.1)*step(end+.46,end-.1)}
}
const gateVertex=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 tex;
uniform vec4 framing,orient;
uniform vec2 screen;
out vec3 N,P;
out vec2 UV;
void main(){
 float a=orient.x,b=orient.y;
 mat3 rotation=mat3(cos(a),sin(a),0,-sin(a),cos(a),0,0,0,1)*
   mat3(cos(b),0,-sin(b),0,1,0,sin(b),0,cos(b));
 P=point;N=rotation*normal;UV=tex;
 vec3 q=rotation*point*framing.z;
 float w=1.-.69*q.z;
 gl_Position=vec4(2.*(q.xy+framing.xy*w)/screen,w-.12,w);
}`;
const gateFragment=`#version 300 es
precision highp float;
in vec3 N,P;
in vec2 UV;
uniform sampler2D albedo;
uniform vec4 framing,orient;
out vec4 color;
void main(){
 vec3 base=texture(albedo,UV).rgb;
 vec3 n=normalize(N);
 if(n.z<0.)n=-n;
 float t=framing.w;
 float key=clamp(dot(n,normalize(vec3(-.6,.87,.28))),0.,1.);
 float patina=dot(base,vec3(.36,.51,.13));
 float groove=smoothstep(.08,.26,min(base.g,base.b)-base.r);
 vec3 ice=mix(vec3(.37,.26,1.),vec3(1.,.61,.22),orient.z);
 vec3 pink=mix(vec3(.98,.33,1.),vec3(1.,.24,.05),orient.z);
 vec3 tint=mix(ice,pink,smoothstep(-.24,.24,P.x+.11*sin(8.*P.y+t)));
 float rim=pow(1.-abs(n.z),2.);
 float spec=pow(max(0.,dot(n,normalize(vec3(-.33,.31,.85)))),18.);
 float side=max(0.,dot(n,normalize(vec3(-P.x,-.42*P.y,.053))));
 float edge=exp(-9.*max(0.,length(vec2(P.x,.72*P.y))-.18));
 // Curved pools of light move independently of the stone's buoyancy.
 vec2 water=P.xy*13.+vec2(.26,-.39)*t;
 water+=.57*sin(water.yx*1.35+.3*t)+.31*cos(water.yx*2.67-.37*t);
 float field=sin(water.x)+cos(water.y)+.62*cos(1.34*water.x+water.y+.24*t);
 float caustic=exp(-12.*field*field);
 float ripple=.53+.29*sin(field+P.y*8.-t)+.18*caustic;
 vec3 alloy=vec3(.57,.69,.92)*(.28+.77*key+spec*1.8);
 alloy+=vec3(1.,.55,.28)*max(0.,-n.y)*.44;
 vec3 lit=patina*alloy+rim*vec3(.34,.39,.51);
 lit+=tint*edge*(.13+.68*side)*(.68+.32*ripple);
 lit+=groove*(.59+ripple*.41)*(tint+.26);
 lit+=(tint+.29)*(.09+.34*patina)*caustic*(.3+key+.6*edge);
 lit+=tint*edge*edge*(.12+.28*side);
 color=vec4(lit,1.);
}`;
function buildGate(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
 let count=0,uniform;
 const still=new Image(),sun=new Image();
 function fallback(){
  if(!still.src){still.src='rig/gate-still.webp?v=23';sun.src='rig/gate-sun.webp?v=23'}
  count=0
 }
 async function load(){
  if(!gl)return fallback();
  const loc=pipeline(gl,gateVertex,gateFragment);
  uniform={framing:loc('framing'),orient:loc('orient'),screen:loc('screen')};
  const map=new Image();map.src='rig/gate.webp';
  const [data]=await Promise.all([fetch('rig/gate.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),map.decode()]);
  const n=new DataView(data).getUint32(0,true),start=9*n+4+(n&1);
  const faces=new Uint16Array(data,start+4*n);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const [slot,k,kind,offset] of [[0,3,gl.SHORT,4],[1,3,gl.BYTE,4+6*n],[2,2,gl.UNSIGNED_SHORT,start]]){
   gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,k,kind,true,0,offset)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);
  gl.generateMipmap(gl.TEXTURE_2D);gl.enable(gl.DEPTH_TEST);
  count=faces.length
 }
 load().catch(fallback);
 canvas.onwebglcontextlost=e=>{e.preventDefault();fallback()};
 canvas.onwebglcontextrestored=()=>load().catch(fallback);
 return (c,p,t)=>{
  const u=Math.min(W,H),size=p.scale*u;
  canvas.hidden=size<1||!count;
  if(canvas.hidden){
   if(still.naturalWidth&&size>1){
    c.save();c.translate(.5*W+p.dx*u,.5*H-p.dy*u);c.rotate(-p.roll);
    c.scale(Math.cos(p.yaw),1);c.drawImage(p.exit&&sun.naturalWidth?sun:still,-.5*size,-.64*size,size,size);c.restore()
   }
   return
  }
  const k=Math.min(1,Math.sqrt(1910000*quality.density/(W*H)));
  const w=Math.round(W*k),h=Math.round(H*k);
  if(canvas.width!==w||canvas.height!==h){
   canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)
  }
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(uniform.screen,W/u,H/u);
  gl.uniform4f(uniform.framing,p.dx,p.dy,p.scale,t);
  gl.uniform4f(uniform.orient,p.roll,p.yaw,+p.exit,0);
  gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
 }
}
