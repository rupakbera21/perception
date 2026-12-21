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
uniform vec4 viewport,eye,turn,portrait;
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
void main(){
 vec2 aspect=viewport.xy/min(viewport.x,viewport.y);
 float t=viewport.z,x=viewport.w;
 vec3 wave=texture(current,vec2(uv.x,1.-uv.y)).rgb;
 vec2 def=(wave.rg-.50196)*wave.b;
 vec2 p=(uv-.5)*aspect+def*.22;
 vec2 q=p-eye.xy;
 float size=eye.z;
 float d=max(.0001,length(q));
 float radius=d/max(.0001,size);
 vec2 warped=p;
 if(size>0.)warped-=q*min(1.43,.98/(radius*radius+.04));
 float c=cos(turn.x),s=sin(turn.x);
 vec2 st=mat2(c,s,-s,c)*warped;
 vec2 coord=st+vec2(.042*t*.22+x*.17,.048*x)+turn.zw*.036;
 float mist=cloud(coord*2.45+vec2(0,cloud(coord*2.1)*1.37));
 float blue=smoothstep(-.28,.43,st.x+.48*st.y+.33*sin(x));
 vec3 tint=mix(vec3(.335,.067,.084),vec3(.081,.16,.33),blue);
 tint=mix(tint,vec3(.19,.127,.291),turn.y*.55);
 float knots=pow(max(.0,mist-.31),2.)*(.35+.78*cloud(coord*9.));
 vec3 sky=vec3(.005,.007,.015)+tint*knots*1.55;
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
 vec2 grain=gl_FragCoord.xy;
 for(int i=0;i<3;i++){
  float k=float(i);
  vec2 g=coord*(39.+51.*k)+k*62.;
  float seed=hash(floor(g)),a=length(fract(g)-.5);
  if(seed>.973)sky+=vec3(.71,.8,1.)*gaussian(a*max(4.,13.-4.*k))*(seed-.973)*20.*(.72+.28*sin(t+seed*900.));
 }
 if(size>0.&&radius<11.){
  float angle=-.23+.15*sin(.63*x);
  vec2 b=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*q/size;
  float bend=.94*exp(-.46*b.x*b.x);
  float stripe=abs(b.y-.21*b.x/8.-bend*sign(b.y)*smoothstep(.0,.54,abs(b.y)));
  float disk=length(vec2(b.x,stripe*7.4));
  float rings=cloud(vec2(disk*5.-t*.34,b.x*1.1+t*.13));
  float gas=exp(-stripe*5.2-abs(b.x)*.42)*(.23+rings*rings*3.);
  float front=exp(-abs(b.y+.18*bend)*17.-abs(b.x)*.58)*(.35+rings);
  float edge=abs(radius-1.);
  sky*=smoothstep(.984,1.035,radius);
  vec3 fire=vec3(1.,.162,.054)*(.98+.32*b.x/(1.+abs(b.x)));
  sky+=fire*(gas+.071/(.062+edge))*smoothstep(.98,1.04,radius);
  sky+=vec3(1.,.7,.43)*(gaussian(edge*51.)+.47*gas*gas)*smoothstep(.974,1.,radius);
  float ring=gaussian((radius-1.018)*94.);
  sky+=ring*(.5+.5*rings)*vec3(1.,.76,.52);
  sky+=front*(fire+vec3(.51,.44,.32)*front);
  sky*=1.-.99*smoothstep(.0,.96,eye.w);
 }
 sky+=vec3(.016,.013,.026)*turn.y;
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
 const layers=loc('layers');
 return (t,x,lens,angle,deep,face,dt)=>{
  const cap=[440000,920000,1640000][quality.level];
  gl.uniform1i(layers,[1,3,5][quality.level]);
  const factor=Math.min(1,Math.sqrt(cap/(W*H))),w=Math.round(W*factor),h=Math.round(H*factor);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  gl.uniform4f(viewport,w,h,t,x);gl.uniform4fv(eye,lens);
  gl.uniform4f(turn,angle,deep,mx,my);gl.uniform4fv(portrait,face);
  water.upload(gl);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
