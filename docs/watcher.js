// The lens, the interstellar dust and the glass portrait share one screen pass.
const skyVertex=`#version 300 es
out vec2 uv;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=p;gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const skyFragment=`#version 300 es
precision highp float;
in vec2 uv;
uniform vec4 viewport,eye,turn,portrait,portal;
uniform sampler2D current;
uniform int layers;
out vec4 outColor;
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float cloud(vec2 p){
 float f=.0,a=.53;
 for(int i=0;i<5;i++){f+=a*noise(p);p=mat2(1.62,1.21,-1.21,1.62)*p+1.1;a*=.51;}
 return f;
}
// Interpolate adjacent noise planes and integrate backlit dust along a ray.
float dust(vec3 ray,float distance,float time){
 vec3 p=ray*(2.65+distance*.64)+vec3(distance*.28,time*.012,distance*.48);
 float z=floor(p.z),f=fract(p.z);
 vec2 xy=p.xy+z*vec2(11.,19.);
 float density=mix(noise(xy),noise(xy+vec2(11.,19.)),f*f*(3.-2.*f));
 return smoothstep(.33,.87,density)*(.34+.66*noise(p.xy*2.6+z*.07));
}
float gaussian(float x){return exp(-x*x);}
float oval(vec2 p,vec2 wh){return gaussian(length(p/wh));}
float relief(vec2 p){
 p.x=abs(p.x);
 float eye=oval(p-vec2(.34,.14),vec2(.23,.145));
 float brow=oval(p-vec2(.3,.29),vec2(.24,.093));
 float lid=oval(p-vec2(.296,.113+.028*cos(15.*(p.x-.29))),vec2(.163,.039));
 float nostril=oval(p-vec2(.081,-.202),vec2(.037,.033));
 float nose=oval(p-vec2(0,-.09),vec2(.1,.3))+.56*oval(p-vec2(0,-.17),vec2(.145,.084));
 float lip=oval(p-vec2(.03,-.39),vec2(.197,.075))-.36*oval(p-vec2(0,-.39),vec2(.16,.023));
 float cheek=oval(p-vec2(.38,-.103),vec2(.233,.21));
 return .48*sqrt(max(.0,1.-dot(p*vec2(1.4,1.),p*vec2(1.4,1.))))+.13*nose-.053*eye+.044*brow+.053*lip+.062*cheek+.022*lid-.025*nostril;
}
vec3 visage(vec2 p,vec3 sky,float t){
 float jaw=portrait.w;
 p.x-=turn.z*.11*(1.-p.y*p.y);
 p.y+=jaw*.087*smoothstep(.3,.65,-p.y);
 p.x*=1.+.26*smoothstep(.17,.98,-p.y);
 float l=length(p*vec2(1.4,1.));
 if(l>1.03)return sky;
 float h=relief(p);
 vec3 n=normalize(vec3(h-relief(p+vec2(.006,0)),h-relief(p+vec2(0,.006)),.006));
 vec3 r=reflect(vec3(0,0,-1),n);
 vec3 rainbow=.51+.49*cos(vec3(0,2.,4.)+r.y*6.+p.x*3.+t*.43);
 float rim=pow(1.-max(.0,n.z),2.);
 float v=r.y+.23*sin(r.x*3.+t*.58);
 float gleam=.52*gaussian((v-.39)/.067)+.32*gaussian((v+.74)/.14)+.12*gaussian((r.x-.81)/.11);
 vec3 glass=.48*sky+vec3(.043,.048,.056)+vec3(.16,.17,.2)*h+(.19+.44*rainbow)*gleam+rim*vec3(.54,.58,.72);
 vec2 a=vec2(abs(p.x),p.y);
 vec2 e=a-vec2(.301,.107);
 float mouth=length((a-vec2(.0,-.398+.022*pow(a.x/.198,2.)))/vec2(.19,.012+jaw*.047));
 glass*=1.-.78*gaussian(mouth);
 glass+=.23*oval(vec2(e.x,e.y+.038*cos(17.*e.x)),vec2(.14,.01));
 // The cutaway is composited over both the glass and the star field.
 return mix(sky,glass,1.-smoothstep(.953,1.006,l));
}
// The same caustics are visible through the threshold and from inside.
// Use a continuous circular coordinate so a full orbit has no angular seam.
vec3 chamber(vec2 q,float t,float x,float excursion){
 float phase=t*.16+x*2.1;
 float orbit=smoothstep(9.7,10.7,x)*(1.-smoothstep(13.,13.89,x));
 q+=vec2(.049*sin(phase*.34),.052*cos(phase*.4));
 float r=max(.009,length(q*vec2(.91,1.05)));
 float z=-log(r);
 vec2 dir=q/r;
 float theta=1.22*z+.39*phase+.58*orbit*sin(x*2.7);
 vec2 d=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*dir;
 float drift=z+.54*x+.09*t;
 float gas=cloud(1.58*d+vec2(drift,-drift*.82));
 float filaments=noise(7.*d+vec2(drift*2.,gas*3.));
 float ridge=sin(9.2*z+phase*1.57+2.6*d.x+4.1*gas+.41*filaments);
 float caustic=gaussian(ridge*(5.8+6.*gas));
 float sheen=gaussian((ridge-.26)*1.9);
 vec3 ink=mix(vec3(.022,.23,.53),vec3(.05,.81,1.),smoothstep(.25,.76,gas));
 ink=mix(ink,vec3(.37,.2,.93),smoothstep(-.34,.38,d.y+.35*d.x));
 ink=mix(ink,vec3(1.,.22,.41),smoothstep(.51,1.1,d.y+gas*.41));
 vec3 wisps=ink*(gas*gas+.08)*(.3+sheen*.52+caustic*.92)*(.52+filaments);
 wisps+=vec3(.36,.65,1.)*caustic*pow(gas,4.)*2.5;
 float heart=gaussian(r*8.);
 vec3 tube=vec3(.008,.013,.046)+wisps+vec3(.35,.73,1.)*(.84*heart+.71*gaussian(29.*r));
 // Leave a quiet central column for the spine and the original project cards.
 return tube*mix(1.35,.26+.63*smoothstep(.19,.87,r),orbit)+
  excursion*(.14+.47*gas)*ink*gaussian((r-.52)*3.);
}
void main(){
 vec2 aspect=viewport.xy/min(viewport.x,viewport.y);
 float t=viewport.z,x=viewport.w;
 vec3 wave=texture(current,vec2(uv.x,1.-uv.y)).rgb;
 vec2 def=(wave.rg-.50196)*wave.b;
 vec2 p=(uv-.5)*aspect+def*.22;
 vec2 q=p-eye.xy;
 float size=eye.z;
 vec2 grain=gl_FragCoord.xy;
 vec3 sky=vec3(0.);
 // Inside a closed chamber the outer sky never contributes to a pixel.
 if(eye.w<.5||size>.0001){
 vec2 warped=p;
 if(size>0.)warped+=q*.036*gaussian(length(q)/max(.01,size*.53));
 float c=cos(turn.x),s=sin(turn.x);
 vec2 st=mat2(c,s,-s,c)*warped;
 vec2 coord=st+vec2(.042*t*.22+x*.17,.048*x)+turn.zw*.036;
 float mist=cloud(coord*2.45+vec2(0,cloud(coord*2.1)*1.37));
 float blue=smoothstep(-.28,.43,st.x+.48*st.y+.33*sin(x));
 vec3 tint=mix(vec3(.335,.067,.084),vec3(.081,.16,.33),blue);
 tint=mix(tint,vec3(.19,.127,.291),turn.y*.55);
 float knots=pow(max(.0,mist-.31),2.)*(.35+.78*cloud(coord*9.));
 sky=vec3(.005,.007,.015)+tint*knots*1.55;
 sky+=vec3(.03,.032,.052)*smoothstep(.54,.83,mist);
 vec3 ray=normalize(vec3(st+turn.zw*.029,1.3));
 float transmission=1.;
 vec3 gasLight=vec3(0.);
 for(int i=0;i<5;i++){
  if(i>=layers)break;
  float z=(float(i)+.5)/float(layers);
  float v=dust(ray,1.+3.*z+x*.36,t);
  float a=v*2.6/float(layers);
  gasLight+=transmission*a*mix(vec3(.18,.21,.39),vec3(.39,.096,.082),z);
  transmission*=1.-a;
 }
 float band=gaussian((st.y-.23*st.x+.14*sin(4.*st.x+.4*x)+.36*(mist-.5))*3.3);
 sky+=gasLight*(.14+band*.91)*(.48+knots)*(1.-turn.y*.85);
 sky*=1.-.52*smoothstep(.34,1.1,length(uv-.5)*1.48);
 for(int i=0;i<3;i++){
  float k=float(i);
  vec2 g=coord*(39.+51.*k)+k*62.;
  float seed=hash(floor(g)),a=length(fract(g)-.5);
  if(seed>.973)sky+=vec3(.71,.8,1.)*gaussian(a*max(4.,13.-4.*k))*(seed-.973)*20.*(.72+.28*sin(t+seed*900.));
 }
 // eye.z is the projected height of the actual stone frame. The window
 // reaches behind its inner bevels and grows beyond all four corners.
 float home=smoothstep(14.1,15.55,x)*(1.-smoothstep(15.6,16.97,x));
 if(x>13.24&&x<16.98){
  vec2 sun=p-mix(eye.xy,vec2(.24-.29*home,.11+.12*home),smoothstep(13.7,14.58,x));
  float limb=length(sun+vec2(.29,1.65))-1.69;
  float scatter=exp(-9.*length(sun));
  float glow=exp(-15.*abs(limb));
  vec3 rim=mix(vec3(.16,.23,.63),vec3(1.,.36,.15),.21+scatter);
  vec3 space=sky+rim*(.32*glow+.8*scatter+exp(-220.*abs(limb)));
  space=mix(space,vec3(.011,.007,.035)+.1*rim*glow,1.-smoothstep(-.009,0.,limb));
  space+=vec3(1.,.71,.48)*(2.4*gaussian(length(sun)*34.)+scatter*.62+
    .47*gaussian((sun.y+.17*sun.x)*225.)*exp(-4.*abs(sun.x)));
  sky=mix(sky,space,max(home,portal.z*(1.-smoothstep(14.65,15.5,x))));
 }
 }
 if(eye.w>.5 || size>.0001){
  float c1=cos(portal.x),s1=sin(portal.x);
  vec2 frame=mat2(c1,-s1,s1,c1)*q/max(.0001,size);
  frame.x/=cos(portal.y);
  vec2 rect=abs(frame)-vec2(.199,.296);
  float sd=min(max(rect.x,rect.y),0.)+length(max(vec2(0.),rect));
  float aperture=size>.0001?1.-smoothstep(-.005,.005,sd):0.;
  float depth=eye.w>.5?1.-aperture:aperture;
  if(depth>0.){
   vec2 chamberUV=p;
   if(portal.z<.5 && size>.0001)chamberUV=q/max(.14,min(1.,.36*size));
   sky=mix(sky,chamber(chamberUV,t,x,portal.w),depth);
  }
  if(size>.0001){
   vec3 light=mix(vec3(.19,.63,1.),vec3(.97,.24,.5),smoothstep(-.17,.17,frame.x));
   light=mix(light,vec3(1.,.54,.18),portal.z);
   sky+=light*(1.-smoothstep(1.5,5.,size))*(.58*exp(-abs(sd)*18.)+.24*exp(-abs(sd)*5.))*(.68+.26*sin(t*1.63));
   sky+=light*gaussian(length(frame)*3.8)*.25*(1.-smoothstep(.65,3.,size));
  }
 }
 if(portrait.z>.001)sky=visage((p-portrait.xy)/portrait.z,sky,t);
 sky+=(.008+wave.b*.028)*(hash(grain)-.5);
 sky+=wave.b*(.048+gaussian((wave.b-.442)*16.)*.39)*(.51+.49*cos(vec3(.0,2.,4.)+wave.g*20.+wave.r*4.));
 outColor=vec4(sky,1.);
}`;
function pipeline(gl,vertex,fragment){
 const p=gl.createProgram();
 for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(p,s);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);
 return name=>gl.getUniformLocation(p,name)
}
function cosmos(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});
 if(!gl)return null;
 const loc=pipeline(gl,skyVertex,skyFragment),texture=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,texture);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const [viewport,eye,turn,portrait]=['viewport','eye','turn','portrait'].map(loc);
 const layers=loc('layers'),portal=loc('portal');
 return (t,x,lens,angle,deep,face,dt)=>{
  const cap=[440000,920000,1640000][quality.level];
  gl.uniform1i(layers,[1,3,5][quality.level]);
  const factor=Math.min(1,Math.sqrt(cap/(W*H))),w=Math.round(W*factor),h=Math.round(H*factor);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  gl.uniform4f(viewport,w,h,t,x);gl.uniform4f(eye,lens.dx,lens.dy,lens.scale,+lens.inner);
  gl.uniform4f(portal,lens.roll,lens.yaw,+lens.exit,lens.crossing);
  gl.uniform4f(turn,angle,deep,mx,my);gl.uniform4fv(portrait,face);
  water.upload(gl);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
