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
uniform vec2 driftOffset;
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
// The doorway is a window into the same fluid volume as the archive.
// Advect two noise fields through each other to get folding, backlit glass.
vec3 chamber(vec2 q,float t,float x,float excursion){
 float within=smoothstep(9.82,10.68,x);
 vec2 uv=q*mix(1.24,.87,within)+vec2(.31,.28-.37*(x-9.7));
 vec2 drift=vec2(.033,-.027)*t;
 vec2 current=vec2(cloud(uv+drift),cloud(uv.yx-drift+5.7))-.5;
 vec2 fold=uv+current*.81;
 float silk=cloud(2.1*fold-drift*.78);
 float mist=cloud(3.8*fold+vec2(silk*.67,-silk*.93)+drift);
 float edge=abs(silk-.49+.27*(mist-.5));
 float shine=gaussian(41.*edge)+.37*gaussian(13.*edge);
 float d=length(q*vec2(1.85,1.23)+current*.44);
 float heat=.52*silk+.29*mist+.38*current.y+.283*gaussian(d*1.14);
 vec3 col=mix(vec3(.035,.012,.16),vec3(.25,.06,.96),smoothstep(.08,.45,heat));
 col=mix(col,vec3(.72,.39,1.0),smoothstep(.39,.66,heat));
 col=mix(col,vec3(1.,.91,1.),smoothstep(.57,.88,heat));
 col+=vec3(.15,.34,.22)*smoothstep(.5,.8,mist)*(.5+silk);
 col+=vec3(.36,.21,.3)*shine*(.28+mist)+vec3(.148,.04,.09)*gaussian((mist-.41)*8.);
 // Pool light at the sides of the spine, leaving type and covers in relief.
 float side=smoothstep(.12,.74,abs(q.x+current.x*.35));
 float light=.105+.19*side+.13*mist*mist;
 vec3 deep=col*light+vec3(.035,.013,.079)*side+vec3(.07,.045,.14)*shine*mist;
 return mix(col*vec3(.86,.88,.96),deep*vec3(.84,.64,1.),within)+vec3(.125,.07,.17)*excursion*(.35+silk);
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
 vec2 warped=p-driftOffset;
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
 float home=smoothstep(14.1,15.55,x);
 if(x>13.24&&x<16.98){
  vec2 sun=p-mix(eye.xy,vec2(.24-.29*home,.11+.12*home),smoothstep(13.7,14.58,x));
  // Pitch away from the planet. The limb and its light leave through
  // the lower edge even in a portrait viewport.
  sun.y+=(1.75+.55*aspect.y)*smoothstep(15.38,16.95,x);
  float limb=length(sun+vec2(.29,1.65))-1.69;
  float scatter=exp(-9.*length(sun));
  float glow=exp(-15.*abs(limb));
  vec3 rim=mix(vec3(.16,.23,.63),vec3(1.,.36,.15),.21+scatter);
  vec3 space=sky+rim*(.32*glow+.8*scatter+exp(-220.*abs(limb)));
  space=mix(space,vec3(.011,.007,.035)+.1*rim*glow,1.-smoothstep(-.009,0.,limb));
  space+=vec3(1.,.71,.48)*(2.4*gaussian(length(sun)*34.)+scatter*.62+
    .47*gaussian((sun.y+.17*sun.x)*225.)*exp(-4.*abs(sun.x)));
  sky=space;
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
   if(portal.z<.5 && size>.0001)chamberUV=q/clamp(.61*size,.015,1.);
   // The optical compression travels outwards, away from the visor.
   // The same coordinates continue on the inside of the gate.
   float phase=smoothstep(9.45,10.25,x);
   vec2 offset=p-vec2(-.085,.014)+.024*sin(p.yx*11.+t);
   float meniscus=length(offset*vec2(.93,1.27))-(phase*length(aspect)-.16);
   float pull=portal.w*gaussian(8.*meniscus);
   chamberUV-=offset*.36*pull;
   vec3 liquid=chamber(chamberUV-driftOffset*.68,t,x,portal.w);
   liquid+=vec3(.64,.43,1.)*pull*(.22+.74*gaussian(120.*meniscus));
   sky=mix(sky,liquid,depth);
  }
  if(size>.0001){
   vec3 light=mix(vec3(.37,.13,1.),vec3(.92,.29,1.),smoothstep(-.17,.17,frame.x));
   light=mix(light,vec3(1.,.54,.18),portal.z);
   sky+=light*(1.-smoothstep(1.5,5.,size))*(.41*exp(-abs(sd)*18.)+.15*exp(-abs(sd)*5.))*(.68+.26*sin(t*1.63));
   sky+=light*gaussian(length(frame)*3.8)*.095*(1.-smoothstep(.65,3.,size));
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
 const offset=loc('driftOffset');
 return (t,x,lens,angle,deep,face,tiltX,tiltY)=>{
  const cap=[440000,920000,1640000][quality.level];
  gl.uniform1i(layers,[1,3,5][quality.level]);
  const factor=Math.min(1,Math.sqrt(cap/(W*H))),w=Math.round(W*factor),h=Math.round(H*factor);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  gl.uniform4f(viewport,w,h,t,x);gl.uniform4f(eye,lens.dx,lens.dy,lens.scale,+lens.inner);
  gl.uniform4f(portal,lens.roll,lens.yaw,+lens.exit,lens.crossing);
  gl.uniform4f(turn,angle,deep,mx,my);gl.uniform4fv(portrait,face);
  gl.uniform2f(offset,.031*tiltX,-.031*tiltY);
  water.upload(gl);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
