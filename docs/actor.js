// Project stops share the same reversible brake, shoulder pass and eye view.
// The outboard shoulder exits the frame before the hands enter from below.
const projectStart=10,projectGap=1.65;
function approach(x){
 const track=(x-projectStart)/projectGap;
 const i=Math.max(0,Math.min(2,Math.round(track))),d=x-projectStart-i*projectGap;
 const side=i%2?1:-1;
 function ramp(a,b){const v=Math.min(1,Math.max(0,(Math.abs(d)-a)/(b-a)));return v*v*(3-2*v)}
 const brake=ramp(.355,.65),dolly=ramp(.37,.143);
 const flight=Math.sin(track*Math.PI);
 const turn=Math.cos(track*Math.PI);
 return {i,d,side,track,hover:1-brake,dolly,eye:Math.abs(d)<=.148,hands:1-ramp(.018,.148),
  bank:flight,turn};
}
// x is measured in chapters. Keep every pose reversible, including a project release.
function choreography(data,x,time,release=0,still=false,look=0){
 const {sin:S,cos:C,PI}=Math;
 const shot=approach(x),hover=shot.hover,travel=still?0:Math.max(0,x-8.25);
 const steer=shot.bank,side=shot.side;
 function step(a,b,x0=x){let q=Math.max(0,Math.min(1,(x0-a)/(b-a)));return q*q*(3-2*q)}
 const orbit=step(2.85,5.25),full=step(3.46,5.07),turn=step(5.36,6.94),takeoff=step(7.67,8.56),fly=step(7.78,8.63);
 const t=step(5.12,7.66)*(1-step(.035,.58,release));
 const winding=step(4.42,6.48)*(1-release),cruise=step(8.55,9.7);
 const clock=still?0:time,breath=S(clock*1.92),reach=S(turn*PI),lift=step(3.84,5.38);
 // The first contraction starts at the ankle. The ribs open as the wave hits
 // the shoulders, then the body coils for a dive and extends on launch.
 const course=step(8.2,9.11),air=course*(1-hover);
 const beat=travel*6.1+clock*1.74;
 const yawBank=air*steer,flutter=S(beat);
 const bow=1-step(1.96,2.87),brace=step(5.08,5.88)*step(6.6,5.88);
 const spread=step(5.93,6.79)*step(7.63,6.83),coil=step(7.14,7.71)*step(8.38,7.71);
 const roll=step(5.16,6.07)*step(7.15,6.07),lean=step(8.35,8.76)*step(9.15,8.76);
 function mul(a,b){let r=[];for(let j=0;j<16;j++){let v=0;for(let i=0;i<4;i++)v+=a[j%4+4*i]*b[(j&12)+i];r.push(v)}return r}
 function rot(x=0,y=0,z=0){
 return mul([C(y),0,-S(y),0,0,1,0,0,S(y),0,C(y),0,0,0,0,1],mul([1,0,0,0,0,C(x),S(x),0,0,-S(x),C(x),0,0,0,0,1],[C(z),S(z),0,0,-S(z),C(z),0,0,0,0,1,0,0,0,0,1]))}
 let l=[];
 data.joints.forEach(([x,y,z],j)=>{
 let s=j<28?1:-1,a=rot();
 if(j===2)a=rot(.17*brace-.08*spread+.21*coil,.23*roll-.25*coil,.08*roll);
 if([9,28].includes(j))a=rot(-.08*spread,s*(.13*brace-.09*spread),s*.112*spread);
 if([10,29].includes(j))a=rot(.12*roll,s*(.12-.31*reach+.31*fly+.26*spread),-s*(1.24-.91*lift+.52*brace-.42*spread+.27*turn+.34*coil+.55*fly-.46*cruise+.032*breath)+.13*reach);
 if([11,30].includes(j))a=rot(.07*s,-s*(.24-.17*lift+.62*brace+.36*coil+.19*fly),s*(.11+.26*spread+.37*brace));
 if([12,31].includes(j))a=rot(-.14+.53*spread,s*(.11-.24*roll),s*(.23*reach-.11-.23*spread));
 if(j==6)a=rot(.052+.29*bow-.14*orbit-.71*fly+.12*brace-.21*spread+.026*S(clock*1.45),.11-.4*bow-.18*orbit+.18*turn+.05*S(clock*.95)+look*.12,-.025+.035*breath-.12*brace);
 if(j==3)a=rot(-.041*lift+.022*breath+.096*brace-.18*spread,.1*reach-.16*coil,.02*breath+.1*coil);
 if(j==4)a=rot(-.055*reach+.017*breath-.12*spread,.12*S(orbit*PI),-.072*reach);
 if(j==47||j==51)a=rot((j==47?-.19:.043)*lift+(j==47?-.54:-.11)*brace+(j==47?-.18:-.59)*coil+.09*fly,0,(j==47?1:-1)*(.032*lift+.012*breath+.09*spread));
 if(j==48||j==52)a=rot((j==48?.28:.1)*lift+(j==48?.81:.32)*brace+(j==48?.32:.85)*coil+(j==48?.14:.08)*fly);
 if(j==49||j==53)a=rot(.32*lift+.47*fly+.18*brace);
 // Hips lead the bank, followed by the shoulder and the wrist. At a stop
 // one knee folds, elbows drop and the head turns toward the approaching page.
 const leg=j<51?1:-1;
 if(j===1)a=rot(-.11*hover,.13*yawBank,.065*air*flutter);
 if(j===3)a=mul(a,rot(-.065*air*C(beat)+.15*hover,-.21*yawBank-.22*side*hover,.13*yawBank));
 if(j===6)a=mul(a,rot(.64*hover+.059*air*S(beat-.41),-.31*side*hover-.18*yawBank,-.15*yawBank));
 if(j===10||j===29)a=mul(a,rot(.18*air*C(beat+s),s*(-.49*hover+.25*air*S(beat+s*.86)),.21*yawBank-s*(.65*hover+.11*air*S(beat+s))));
 if(j===11||j===30)a=mul(a,rot(.14*air*S(beat),-s*(.25*hover+.12*air*(1+C(beat+s))),s*(.08*hover+.09*air*C(beat+s))));
 if(j===12||j===31)a=mul(a,rot(.31*air*C(beat-1.2),.32*yawBank,s*(.26*air*S(beat-.69)+.12*hover)));
 if(j===47||j===51)a=mul(a,rot(-leg*.22*air*S(beat-.37)-.36*hover*(.63+.49*leg*side),.09*yawBank,leg*.065*course+.21*yawBank));
 if(j===48||j===52)a=mul(a,rot(.17*air*(1+leg*S(beat-.72))+.43*hover*(.52+.5*leg*side)));
 if(j===49||j===53)a=mul(a,rot(.12*leg*air*S(beat-.93)-.3*hover,.12*yawBank));
 a[12]=x-a[0]*x-a[4]*y-a[8]*z;a[13]=y-a[1]*x-a[5]*y-a[9]*z;a[14]=z-a[2]*x-a[6]*y-a[10]*z;
 l.push(j?mul(l[data.parent[j]],a):a)
 });
 let yaw=still?0:-.82*bow-2*PI*(orbit+turn)-PI*takeoff+.078*S((Math.min(x,9.7)-8)*5)*fly+.21*coil+.18*yawBank-.54*side*hover;
 let pitch=still?0:(-.06-.19*S(orbit*2*PI)+.24*S(turn*2*PI))*(1-fly);
 let o=mul(rot(pitch,yaw,.077*S(orbit*2*PI)+.11*S(turn*2*PI)-.078*fly+.082*lean),rot((still?0:1.32)*fly-(.16*course+1.13*hover)*(still?0:1),0,.12*fly-.1*roll+.27*lean-.12*course+.37*yawBank+.08*air*flutter+.08*hover));
 let a=l[6],head=[0,.906,.002,1],focus=[0,1,2].map(i=>head.reduce((v,n,j)=>v+n*a[i+4*j],0));
 let framing=(1-full)*(1-step(2.99,4.1)*.23);
 let scale=1.56+framing*(3.6+1.05*bow)+.037*turn-.07*fly+.065*reach;
 let camera=[focus[0]*(1-full),.49+(.854-.49)*(1-full)-.01*lift,.001+focus[2]*(1-full),scale];
 if(shot.eye)camera=[shot.hands,still?0:look,release,-1];
 return {bones:l.flat(),orbit:[0,1,2,4,5,6,8,9,10].map(i=>o[i]),camera,t,clock,winding};
}
// One arrival field drives both skins, the free strands and the closing rim.
const arrivalField=`
float arrival(vec3 p){
 float x=abs(p.x),h=p.y;
 float arm=smoothstep(.089,.151,x)*smoothstep(.64,.74,h);
 float head=smoothstep(.818,.879,h)*(1.-arm);
 float body=.056+.64*h+.018*cos(23.*h+45.*p.z);
 float sleeve=.49+.49*(x-.091)+.129*smoothstep(-.16,.14,p.x);
 float face=.687+.84*(h-.838)+.116*smoothstep(-.03,.031,p.x);
 float wind=sin(41.*h+29.*p.x+1.8*sin(p.z*49.));
 return mix(mix(body,sleeve,arm),face,head)+.026*wind+.013*cos(85.*p.x+121.*h+71.*p.z);
}`;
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
uniform float t,mask,clock,winding;
out vec3 N,P,W;out vec2 UV;
${arrivalField}
void main(){
 vec3 pos=point/30000.;
 mat4 m=(bones[int(joints.x)]*weights.x+bones[int(joints.y)]*weights.y+bones[int(joints.z)]*weights.z+bones[int(joints.w)]*weights.w)/max(.01,dot(weights,vec4(1.)));
 float d=t-arrival(pos);
 vec3 p=pos,normal=nor;
 if(mask<.5){
  float hair=smoothstep(.938,1.,p.y);
  p.xz+=hair*vec2(.006*sin(clock*3.+p.x*75.+p.z*23.),-.009*(1.+.7*cos(clock*2.5+p.x*40.)));
  p.y+=hair*.004*sin(p.x*135.+clock*3.);
  p=mix(p,goal/30000.,smoothstep(-.012,.112,d));
 }
 if(mask>.5&&mask<1.5){
  p+=nor*(.008*exp(-880.*d*d)+.0012*sin(clock*2.1+p.x*63.+p.y*92.));
 }
 if(mask>2.5){
  // Draw the visor with the same rigid head transform as the underlying face.
  // Close it into the mask only once the alloy has crossed both eyes.
  float fuse=smoothstep(.885,.966,t);
  p.xz*=1.-.36*fuse;
 }else if(mask>1.5){
  float envelope=smoothstep(-.148,-.024,d)*(1.-smoothstep(.055,.21,d))*smoothstep(0.,.14,t)*(1.-smoothstep(.8,1.,t));
  vec3 core=goal/30000.;
  if(tex.y<.305){
   // Rotate the cross section around its own shin. The crest travels up
   // before the solid skin, while the tail tightens into the new silhouette.
   float phase=tex.y*191.;
   float tip=winding*1.44-.086+.083*cos(phase);
   float lead=tip-tex.x;
   float trail=1.-smoothstep(.012,.19,d);
   float width=smoothstep(0.,.115,lead)*trail;
   width*=1.+.31*sin(tex.x*25.-clock*4.+phase)+.41*exp(-160.*(lead-.112)*(lead-.112));
   float side=tex.y<.215?1.:-1.;
   vec2 axis=vec2(side*(.084-.05*core.y),-.014);
   float twist=side*(2.14*winding+.21*sin(clock*2.2+phase+tex.x*11.));
   mat2 spin=mat2(cos(twist),sin(twist),-sin(twist),cos(twist));
   p=core+(pos-core)*width;
   normal.xz=spin*nor.xz;
   p.xz=axis+spin*(p.xz-axis)*(.55+.38*trail+.092*sin(clock*3.+phase+tex.x*23.))*(.61+.39*smoothstep(.0,.078,lead));
   p.y+=.007*width*sin(phase+clock*2.1+tex.x*19.);
  }else{
  p=mix(core,pos,envelope);
  p.xz+=envelope*vec2(.008*sin(19.*tex.x+clock*5.+tex.y*21.),.006*cos(24.*tex.x-clock*4.));
  }
 }
 P=pos;UV=tex;W=orbit*((m*vec4(p,1.)).xyz-camera.xyz);N=orbit*mat3(m)*normal;
 gl_Position=vec4(W.xy*camera.w,-W.z,1.-W.z*.38);
 // Both views use the same skinned meshes. For the eye view, orient each
 // forearm from wrist space and project along the forward gaze.
 if(camera.w<0.){
  float side=sign(pos.x),q=camera.x,reach=smoothstep(.0,.29,camera.z)*(1.-smoothstep(.35,.79,camera.z));
  float bank=clock*1.47+side;
  vec3 u=normalize(vec3(side*(.58+reach*.47+.035*sin(bank)),.66+.06*cos(bank)+.14*reach,-1.06));
  vec3 v=normalize(vec3(-side*.12+.11*sin(bank*.7),1.,.75));
  vec3 lateral=normalize(cross(side*u,v));
  v=cross(lateral,side*u);
  mat3 eye=mat3(side*u,v,lateral);
  vec3 local=p-vec3(side*.354,.779,-.014);
  vec3 wrist=vec3(-side*(.181-.021*reach)+.006*camera.y,-.29+.161*q+.027*reach+.004*sin(bank),-.432);
  W=wrist+eye*local;
  N=eye*normal;
  gl_Position=vec4(1.94*W.xy,-1.22*W.z-.22,-W.z);
 }
}`;
const fragmentActor=`#version 300 es
precision highp float;
in vec3 N,P,W;in vec2 UV;uniform vec4 camera;uniform sampler2D img;uniform float t,mask,clock,winding;
out vec4 frag;
float sat(float x){return clamp(x,0.,1.);}
float ridge(float x,float w){return exp(-x*x/(w*w));}
${studioLighting}
vec3 steel(vec3 n,vec3 V){
 vec3 r=reflect(-V,n);
 return studio(vec3(n.x,-n.y,sat(dot(n,V))),vec3(r.x,-r.y,r.z));
}
${arrivalField}
void main(){
 vec3 n=normalize(N),V=normalize(vec3(0.,0.,2.63)-W);if(dot(n,V)<0.)n=-n;
 float x=abs(P.x),h=P.y;
 float edge=t-arrival(P)+.007*sin(P.x*241.+h*182.+clock*3.);
 if(camera.w<0.){
  if(x<.173||h<.65||mask>1.5)discard;
  V=normalize(-W);
  edge=.23-camera.z*.93+(.391-x)*1.1+.012*sin(134.*P.z+P.x*89.+clock*2.);
 }
 vec3 ink=texture(img,UV).rgb;
 if(mask>2.5){
  if(t>.968)discard;
  float u=abs(UV.x*2.-1.),v=UV.y;
  float border=min(min(v,1.-v),3.4*(1.-u));
  vec3 metal=steel(n,V);
  vec3 refl=reflect(-V,n);
  float stripe=ridge(refl.y-.32*refl.x-.55,.092);
  float soft=ridge(refl.y-.4*refl.x+.51,.32);
  vec3 glass=vec3(.018,.018,.032)+metal*vec3(.105,.12,.15)
   +vec3(.31,.34,.4)*stripe+vec3(.076,.079,.1)*soft;
  float groove=.40+.21*u+.039*sin(7.*u);
  float line=ridge(v-groove,.018)*(1.-smoothstep(.71,.91,u));
  float light=ridge(v-groove,.105);
  float pulse=ridge(u-.52-.45*sin(clock*2.3),.12);
  glass+=vec3(1.,.012,.047)*(.42*light+line)+vec3(1.,.4,.34)*line*(.45+.54*pulse);
  float trim=1.-smoothstep(.063,.077,border);
  vec3 finish=mix(glass,metal*.83+vec3(.135,.14,.155),trim);
  finish+=vec3(.81,.028,.04)*ridge(border-.117,.011)*smoothstep(.45,.76,u);
  frag=vec4(mix(finish,metal,smoothstep(.816,.915,t)),1.);
  return;
 }
 if(mask>1.5){
  if(UV.y<.305){
   if(winding<=0.||winding*1.44-.086+.083*cos(UV.y*191.)<UV.x||edge>.19||t>.96)discard;
  }else if(edge<-.147||edge>.208||t<.009||t>.995)discard;
  vec3 specular=steel(n,V);
  float gleam=ridge(dot(n,normalize(vec3(.24,-.68,.5)))-.32,.085);
  frag=vec4(specular+vec3(.83,.012,.034)*gleam,1.);return;
 }
 if(mask>.5 && edge<-.008 && (t<.984||camera.w<0.))discard;
 if(mask<.5 && (edge>.139||(t>.985&&camera.w>=0.)))discard;
 float key=sat(dot(n,normalize(vec3(-.35,.38,.9))));
 float rim=pow(1.-sat(dot(n,V)),3.);
 // An opaque backing remains under the lens as it joins the faceplate.
 if(mask<.5&&h>.906&&h<.925&&x<.032&&P.z>.03)
  ink=vec3(.027,.022,.032);
 vec3 c=ink*(.73+.31*key)+vec3(.011,.011,.018);
 c+=rim*mix(vec3(.53,.54,.59),vec3(.79,.035,.065),smoothstep(-.07,.075,W.x))*(1.-.7*smoothstep(.835,.9,h));
 // A moving strip light reveals the profile and follows the metal up the body.
 float sweep=.5+.5*cos(t*7.8+clock*.81);
 float spec=pow(sat(dot(n,normalize(vec3(1.6*sweep-.8,.51,.7)))),12.);
 float flash=ridge(h-.024-sat(t*1.25)*1.06,.078)*smoothstep(0.,.18,t)*(1.-smoothstep(.79,1.,t));
 c+=vec3(.44,.47,.51)*spec*(.13+.63*flash)*(1.-smoothstep(.84,.9,h));
 c+=vec3(.93,.041,.08)*flash*(.17+rim);
 vec3 sn=normalize(n+.017*sin(P.yzx*64.+clock*1.47));
 vec3 metal=steel(sn,V);
 if(mask>.5){
  float ruby=smoothstep(.11,.48,ink.r-max(ink.g,ink.b));
  float gloss=smoothstep(.16,.85,ink.g);
  metal=metal*(.42+.55*gloss)+ink*.24+spec*.11;
  metal+=flash*vec3(.24,.19,.17);
  metal=mix(metal,vec3(1.,.018,.064)+ink.g*.91,ruby);
 }
 c=mix(c,metal,mask>.5?1.:smoothstep(-.014,.008,edge));
 c+=vec3(.68,.24,.23)*ridge(edge,.005);
 // A lowered chin is lit from behind before the key sweeps across the eyes.
 float portrait=smoothstep(5.16,6.16,camera.w);
 float scan=smoothstep(-.022,.044,P.x+.12-.19*portrait);
 c=mix(c,c*(.115+.885*scan)+rim*vec3(.52,.016,.033),portrait);
 frag=vec4(c,1.);
}`;
// Display either the rig or an export of this same camera path on software-only clients.
// Use the same revision for rig metadata, buffers and software frames.
const actorRevision=typeof document==='undefined'?'':new URL(document.currentScript.src).search;
const poseAtlas=k=>'film/'+String(k).padStart(2,'0')+'.webp'+actorRevision;
const filmStart=1.8+216*7.9/240,filmEnd=projectStart+2*projectGap;
const lastPose=384,lastFilm=33;
function frameIndex(x,release,still){
 if(still&&x<filmStart)return x<4?30:x<6?105:x<8?183:215;
 if(x<filmStart)return Math.max(0,Math.round((x-1.8)*240/7.9));
 if(release>0)return lastPose+Math.round(23*release);
 const raw=216+(x-filmStart)*(lastPose-216)/(filmEnd-filmStart);
 const i=Math.round(raw),view=approach(x);
 const sampled=approach(filmStart+(i-216)*(filmEnd-filmStart)/(lastPose-216));
 if(view.eye!==sampled.eye)return i+Math.sign(raw-i);
 return i;
}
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
  const [data,human,eye,...parts]=await Promise.all([fetch('rig/bones.json'+actorRevision).then(r=>r.json()),load('rig/skin.webp'),load('rig/veins.webp'),...['person','alloy','strands','visor'].map(f=>fetch('rig/'+f+'.bin'+actorRevision).then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()}))]);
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
   return {vao,count:faces.length,tex:textures[k===1?1:0]};
  });
  const u={};for(const k of ['camera','bones[0]','orbit','t','clock','mask','winding'])u[k]=gl.getUniformLocation(pg,k);
  return (x,time,release)=>{
   const size=Math.min(1440,Math.round(Math.min(W*1.25,H*1.2)));
   if(canvas.width!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}
   const p=choreography(data,x,time,release,calm,mx);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniformMatrix4fv(u['bones[0]'],false,p.bones);gl.uniformMatrix3fv(u.orbit,false,p.orbit);
   gl.uniform4fv(u.camera,p.camera); gl.uniform1f(u.t,p.t);gl.uniform1f(u.clock,p.clock);gl.uniform1f(u.winding,p.winding);
   models.forEach(({vao,count,tex},k)=>{
    if(p.camera[3]<0&&k>1)return;
    if((k===3&&p.t>.968)||(k===0&&p.t>.985)||(k===1&&p.t<.003))return;
    if(k===2&&(p.t>.995||p.t<.003&&p.winding===0))return;
    gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindVertexArray(vao);gl.uniform1f(u.mask,k);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
   });
  };
 }
 function film(){
  if(fallback)return;
  holder=document.createElement('canvas');canvas.after(holder);holder.className='hero';holder.setAttribute('aria-hidden','true');holder.hidden=true;
  const c=holder.getContext('2d'),cache=new Map();
  function get(k){
   if(k<0||k>lastFilm)return;
   if(!cache.has(k)){
    let im=new Image();im.src=poseAtlas(k);cache.set(k,im);
   }
   return cache.get(k);
  }
  // Leave the large atlases encoded until the camera approaches them.
  const warm=[0,1,lastFilm];
  function next(){if(warm.length)get(warm.shift()).decode().catch(()=>{}).then(next)}
  next();
  // Prime the HTTP cache in order, without retaining decoded RGBA for the whole film.
  (async()=>{
   for(let k=2;k<lastFilm;k++){
    try{const r=await fetch(poseAtlas(k),{priority:'low'});await r.blob()}catch{}
   }
  })();
  let prior=-1;
  fallback=(x,time,release)=>{
   let i=frameIndex(x,release,calm);
   const page=i/12|0;get(page);get(page+1);get(page-1);
   // During the quick crossing, warm the next pair of framesheets early.
   const flight=x>=7.35;
   if(flight){get(page+2);get(page-2)}
   for(const k of cache.keys())if(Math.abs(k-page)>(flight?2:1)&&k!==lastFilm)cache.delete(k);
   if(!cache.get(page).naturalWidth){
    if(prior>=0)return;
    const ready=[...cache.keys()].filter(k=>Math.abs(page-k)<=1&&cache.get(k).naturalWidth).sort((a,b)=>Math.abs(a-page)-Math.abs(b-page));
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
  const fade=85+27*ease((x-3.7)/.88);
  el.style.maskImage='linear-gradient(black '+(fade-9)+'%, transparent '+fade+'%)';
  (render||fallback)?.(x,t,release);
 };
}
