// x is measured in chapters. Keep every pose reversible, including a project release.
function choreography(data,x,time,release=0,still=false,look=0){
 const {sin:S,cos:C,PI}=Math;
 function step(a,b,x0=x){let q=Math.max(0,Math.min(1,(x0-a)/(b-a)));return q*q*(3-2*q)}
 const orbit=step(2.85,5.25),full=step(3.55,5.3),turn=step(5.28,7.64),takeoff=step(7.78,9.55),fly=step(8.03,9.3);
 const t=step(5.12,7.66)*(1-step(.04,.73,release));
 const clock=still?0:time,breath=S(clock*1.92),reach=S(turn*PI),lift=step(3.5,5.35);
 function mul(a,b){let r=[];for(let j=0;j<16;j++){let v=0;for(let i=0;i<4;i++)v+=a[j%4+4*i]*b[(j&12)+i];r.push(v)}return r}
 function rot(x=0,y=0,z=0){
 return mul([C(y),0,-S(y),0,0,1,0,0,S(y),0,C(y),0,0,0,0,1],mul([1,0,0,0,0,C(x),S(x),0,0,-S(x),C(x),0,0,0,0,1],[C(z),S(z),0,0,-S(z),C(z),0,0,0,0,1,0,0,0,0,1]))}
 let l=[];
 data.joints.forEach(([x,y,z],j)=>{
 let s=j<28?1:-1,a=rot();
 if([10,29].includes(j))a=rot(0,s*(.16-.27*reach+.65*fly),-s*(1.18-.97*lift+.39*turn+.49*fly+.03*breath));
 if([11,30].includes(j))a=rot(0,-s*(.27-.16*lift+.17*fly),s*(.11+.085*reach));
 if([12,31].includes(j))a=rot(-.14,s*.11,s*(.15*reach-.13));
 if(j==6)a=rot(.07-.14*orbit-.4*fly+.026*S(clock*1.45),.22-.33*orbit+.13*turn+.05*S(clock*.95)+look*.1,-.025+.045*breath);
 if(j==3)a=rot(-.053*lift+.028*breath,.13*reach,.02*breath);
 if(j==4)a=rot(-.055*reach+.017*breath,.12*S(orbit*PI),0);
 if(j==47||j==51)a=rot((j==47?-.21:.065)*lift-.21*fly,0,(j==47?-1:1)*(.063*lift+.014*breath));
 if(j==48||j==52)a=rot((j==48?.34:.11)*lift+(j==48?.34:.14)*fly);
 if(j==49||j==53)a=rot(.4*lift+.38*fly);
 a[12]=x-a[0]*x-a[4]*y-a[8]*z;a[13]=y-a[1]*x-a[5]*y-a[9]*z;a[14]=z-a[2]*x-a[6]*y-a[10]*z;
 l.push(j?mul(l[data.parent[j]],a):a)
 });
 let yaw=still?0:-.36*(1-step(1.9,2.8))-2*PI*(orbit+turn)-2.61*takeoff+.13*S((x-9)*3)*fly;
 let pitch=still?0:(-.05-.19*S(orbit*2*PI)+.16*S(turn*2*PI))*(1-fly);
 let o=mul(rot(pitch,yaw,.14*fly),rot((still?0:.92)*fly,0,.25*fly));
 let a=l[6],head=[0,.906,.002,1],focus=[0,1,2].map(i=>head.reduce((v,n,j)=>v+n*a[i+4*j],0));
 let framing=(1-full)*(1-step(2.99,4.1)*.23);
 let scale=1.56+framing*(5.55+2.1*(1-step(1.72,2.85)))+.12*turn-.08*fly;
 let camera=[focus[0]*(1-full),.49+(.90-.49)*(1-full)-.01*lift,.001+focus[2]*(1-full),scale];
 return {bones:l.flat(),orbit:[0,1,2,4,5,6,8,9,10].map(i=>o[i]),camera,t,clock};
}
const vertexActor=`#version 300 es
precision highp float;
layout(location=0)in vec3 point;
layout(location=1)in vec3 nor;
layout(location=2)in vec2 tex;
layout(location=3)in vec4 joints;
layout(location=4)in vec4 weights;
layout(location=5)in vec3 goal;
uniform mat4 bones[55];uniform mat3 orbit;
uniform vec4 camera;
uniform float t,mask,clock;
out vec3 N,P,W;out vec2 UV;
float arrival(vec3 p){
 float x=abs(p.x),h=p.y;
 float arm=smoothstep(.085,.14,x)*smoothstep(.65,.75,h);
 float q=mix(.41+(.76-h)*.665,.04+(.48-x)*1.07,arm);
 q=mix(q,.64+(h-.83)*1.34,smoothstep(.785,.87,h));
 return q+.02*sin(h*78.+p.x*49.+sin(p.z*93.))+.011*cos(p.x*119.+h*186.+p.z*65.);
}
void main(){
 vec3 pos=point/30000.;
 mat4 m=bones[6];
 if(mask<1.5)m=(bones[int(joints.x)]*weights.x+bones[int(joints.y)]*weights.y+bones[int(joints.z)]*weights.z+bones[int(joints.w)]*weights.w)/max(.01,dot(weights,vec4(1.)));
 float d=t-arrival(pos);
 vec3 p=pos;
 if(mask<.5){
  float hair=smoothstep(.938,1.,p.y);
  p.xz+=hair*vec2(.006*sin(clock*3.+p.x*75.+p.z*23.),-.009*(1.+.7*cos(clock*2.5+p.x*40.)));
  p.y+=hair*.004*sin(p.x*135.+clock*3.);
  p=mix(p,goal/30000.,smoothstep(.012,.14,d));
 }
 if(mask>.5&&mask<1.5){
  float strip=abs(p.x)+.013*cos(p.y*21.+p.z*20.);
  float vein=sin(143.*strip+5.*sin(p.y*12.)+p.z*26.);
  float f=.0025*vein+.0015*cos(98.*p.y+23.*p.x+clock);
  p+=nor*(f+.009*exp(-1600.*d*d))*(1.-smoothstep(.82,.9,p.y));
 }
 P=pos;UV=tex;W=orbit*((m*vec4(p,1.)).xyz-camera.xyz);N=orbit*mat3(m)*nor;
 gl_Position=vec4(W.xy*camera.w,-W.z,1.-W.z*.38);
}`;
const fragmentActor=`#version 300 es
precision highp float;
in vec3 N,P,W;in vec2 UV;uniform sampler2D img;uniform float t,mask,clock;
out vec4 frag;
float sat(float x){return clamp(x,0.,1.);}
float ridge(float x,float w){return exp(-x*x/(w*w));}
vec3 steel(vec3 n,vec3 V){
 vec3 r=reflect(-V,n);
 float az=atan(r.x,r.z);
 float v=r.y+.19*sin(az*2.+.3)+.045*cos(5.*az);
 float light=.052+.35*smoothstep(.04,.84,v)+.51*ridge(v-.43,.086)+.68*ridge(v+.65,.155)+.42*ridge(v+.43,.039)+.21*ridge(v-.25,.025);
 light*=.32+.68*smoothstep(.18,.5,abs(sin(az*1.5-.52)));
 light+=.77*ridge(r.x+.76+.19*r.y,.10)*smoothstep(-.6,.5,r.z)+.57*ridge(r.x-.58+.35*r.y,.055)*smoothstep(-.4,.0,r.y);
 vec3 c=vec3(.94,.968,1.)*light+vec3(.028,.025,.035);
 c+=vec3(.75,.025,.05)*ridge(v+.22,.045)*smoothstep(.1,.7,abs(r.x));
 return c+pow(1.-sat(dot(n,V)),4.)*vec3(.47,.48,.52);
}
float arrival(vec3 p){
 float x=abs(p.x),h=p.y;
 float arm=smoothstep(.085,.14,x)*smoothstep(.65,.75,h);
 float q=mix(.41+(.76-h)*.665,.04+(.48-x)*1.07,arm);
 q=mix(q,.64+(h-.83)*1.34,smoothstep(.785,.87,h));
 return q+.02*sin(h*78.+p.x*49.+sin(p.z*93.))+.011*cos(p.x*119.+h*186.+p.z*65.);
}
void main(){
 vec3 n=normalize(N),V=normalize(vec3(0.,0.,2.63)-W);if(dot(n,V)<0.)n=-n;
 float x=abs(P.x),h=P.y;
 float edge=t-arrival(P)+.007*sin(P.x*241.+h*182.+clock*3.);
 vec3 ink=texture(img,UV).rgb;
 if(mask>1.5){
  float e=t-(.695+UV.y*.231+.014*sin(23.*UV.x+clock*2.)-.054*abs(UV.x-.5));
  if(e<0.)discard;
  vec3 c=steel(n,V)+ink*vec3(1.4,1.45,1.7)+vec3(.92,.03,.04)*ridge(e,.009);
  c=mix(c,vec3(1.,.055,.09)+ink.g*.95,smoothstep(.08,.8,ink.r));
  frag=vec4(c,1);return;
 }
 bool hand=x>.367&&h>.68;
 if(mask>.5&&edge<-.008)discard;
 if(mask<.5&&(edge>.17||t>.991)&&!hand)discard;
 float key=sat(dot(n,normalize(vec3(-.58,.45,.81))));
 float rim=pow(1.-sat(dot(n,V)),2.);
 // Blink within the two eye sockets, sampling the cheek for the closing lids.
 if(h>.905&&h<.93&&P.z>.033){
  vec2 uv=vec2((abs(P.x-.001)-.0175)/.012,(h-.9161)/.0059);
  float blink=1.-smoothstep(.018,.122,abs(mod(clock+.96,3.85)-1.97));
  float lid=(1.-smoothstep(.65,1.35,length(uv)))*blink;
  ink=mix(ink,mix(vec3(.765,.52,.38),vec3(.15,.083,.066),ridge(uv.y+.16-.25*uv.x*uv.x,.15)),lid);
 }
 vec3 c=ink*(.51+.75*key)+vec3(.022,.022,.032);
 c+=rim*mix(vec3(.6,.72,.94),vec3(.96,.033,.072),smoothstep(-.07,.05,W.x));
 float path=x-(.033+.04*smoothstep(.63,.79,h)+.036*(1.-smoothstep(.2,.56,h)))+.23*P.z+.009*sin(h*22.);
 float line=mix(path,h-.78+.015*sin(x*17.),smoothstep(.096,.166,x)*smoothstep(.7,.76,h));
 float fold=sin(143.*line+2.*sin(33.*h+16.*P.z));
 vec3 sn=normalize(n+.103*vec3(fold,sin(92.*line+1.9*fold),.04)+.035*sin(P.yzx*78.+clock*1.7));
 vec3 metal=steel(sn,V)*(.92+.19*fold);
 metal+=vec3(.98,.012,.036)*(ridge(line,.0016)+.22*ridge(line,.005))*smoothstep(.08,.18,h)*(1.-smoothstep(.81,.845,h));
 c=mix(c,metal,mask>.5?1.:smoothstep(-.009,.013,edge));
 c+=vec3(.95,.075,.11)*ridge(edge,.007);
 frag=vec4(c,1.);
}`;
// Display either the rig or an export of this same camera path on software-only clients.
function cast(canvas){
 let gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true}),render=null;
 let fallback,holder;
 const load=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url});
 async function rig(){
  const pg=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertexActor],[gl.FRAGMENT_SHADER,fragmentActor]]){
   const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(pg,shader);
  }
  gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
  const [data,human,eye,...parts]=await Promise.all([fetch('rig/bones.json').then(r=>r.json()),load('rig/skin.webp'),load('rig/eye.png'),...['person','alloy','visor'].map(f=>fetch('rig/'+f+'.bin').then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()}))]);
  gl.useProgram(pg);gl.enable(gl.DEPTH_TEST);
  const textures=[human,eye].map(im=>{
   const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);return texture;
  });
  const models=parts.map((part,k)=>{
   const n=Object.values(data.files)[k],vao=gl.createVertexArray();gl.bindVertexArray(vao);
   let offset=0;gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,part,gl.STATIC_DRAW);
   [3,3,2,4,4,3].forEach((size,i)=>{
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,[gl.SHORT,gl.SHORT,gl.UNSIGNED_SHORT,gl.UNSIGNED_BYTE,gl.UNSIGNED_BYTE,gl.SHORT][i],[false,true,true,false,true,false][i],0,offset);
    offset+=n*size*(i===3||i===4?1:2);
   });
   const faces=new Uint16Array(part,offset);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STATIC_DRAW);
   return {vao,count:faces.length,tex:textures[k===2?1:0]};
  });
  const u={};for(const k of ['camera','bones[0]','orbit','t','clock','mask'])u[k]=gl.getUniformLocation(pg,k);
  return (x,time,release)=>{
   const size=Math.min(1440,Math.round(Math.min(W*1.25,H*1.2)));
   if(canvas.width!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}
   const p=choreography(data,x,time,release,calm,mx);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniformMatrix4fv(u['bones[0]'],false,p.bones);gl.uniformMatrix3fv(u.orbit,false,p.orbit);
   gl.uniform4fv(u.camera,p.camera); gl.uniform1f(u.t,p.t);gl.uniform1f(u.clock,p.clock);
   models.forEach(({vao,count,tex},k)=>{
    if(k===1&&p.t<.003||k===2&&p.t<.62)return;
    gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindVertexArray(vao);gl.uniform1f(u.mask,k);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
   });
  };
 }
 function film(){
  if(fallback)return;
  holder=document.createElement('canvas');canvas.after(holder);holder.className='hero';holder.setAttribute('aria-hidden','true');holder.hidden=true;
  const c=holder.getContext('2d'),cache=new Map();
  function get(k){
   if(k<0||k>20)return;
   if(!cache.has(k)){
    let im=new Image();im.src='film/'+String(k).padStart(2,'0')+'.webp';cache.set(k,im);
   }
   return cache.get(k);
  }
  const warm=[0,8,15,20,1,2,3,4,5,6,7,9,10,11,12,13,14,16,17,18,19];
  function next(){if(warm.length)get(warm.shift()).decode().catch(()=>{}).then(next)}
  next();
  let prior=-1;
  fallback=(x,time,release)=>{
   let i=Math.round(Math.min(240,Math.max(0,(x-1.8)*240/7.9)))+Math.round(10*release);
   if(calm)i=x<4?30:x<6?105:x<8?183:240+Math.round(10*release);
   const page=i/12|0;get(page);get(page+1);
   if(!cache.get(page).naturalWidth){
    if(prior>=0)return;
    const ready=[...cache.keys()].filter(k=>cache.get(k).naturalWidth).sort((a,b)=>Math.abs(a-page)-Math.abs(b-page));
    if(!ready.length)return;i=ready[0]*12;
   }
   if(prior===i)return;prior=i;
   const frame=get(i/12|0),n=frame.naturalWidth/4;
   if(holder.width!==n)holder.width=holder.height=n;
   c.clearRect(0,0,n,n);c.drawImage(frame,i%4*n,(i%12/4|0)*n,n,n,0,0,n,n);
  };
 }
 if(gl){
  canvas.onwebglcontextlost=e=>{e.preventDefault();render=null;film()};
  canvas.onwebglcontextrestored=()=>rig().then(fn=>render=fn).catch(film);
  rig().then(fn=>render=fn).catch(film)
 }else film();
 return (x,t,release,cx,cy,size,alpha)=>{
  if(!render&&x>1)film();
  const el=render?canvas:holder;
  if(holder)holder.hidden=!!render||alpha<=0;
  canvas.hidden=!render||alpha<=0;
  if(!el||alpha<=0)return;
  el.style.width=el.style.height=size/dpr+'px';
  el.style.transform='translate3d('+((cx-size*.5)/dpr)+'px,'+((cy-size*.5)/dpr)+'px,0)';
  el.style.opacity=alpha;
  const fade=86+15*ease((x-4.32)/.75);
  el.style.maskImage='linear-gradient(black '+(fade-9)+'%, transparent '+fade+'%)';
  (render||fallback)?.(x,t,release);
 };
}
