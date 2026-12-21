const studioLighting=`float lobe(float value,float width){
 float t=value/width;return exp2(-1.4427*t*t);
}
vec3 studio(vec3 normal,vec3 ray){
 float u=ray.x,v=ray.y,z=ray.z;
 float h=v+.135*sin(3.2*u+.93*z)+.09*u;
 float box=lobe(h+.50,.28)*(.65+.35*z);
 float strip=lobe(h+.23,.059)+.64*lobe(h+.81,.124);
 float floorLight=lobe(h-.48,.135)*(.59+.4*cos(4.*u));
 float side=lobe(u+.845+.075*v,.083)+.89*lobe(u-.84+.12*v,.087);
 float white=.016+.73*box+1.07*strip+.76*floorLight+.85*side+.93*lobe(normal.z-.17,.079)
      +.33*lobe(h-.185,.036)+.22*lobe(z+.79,.27)+.045*(1.-v)
      +.52*lobe(h+.423,.029)*(.58+.4*z)+.24*lobe(u+.33*v-.47,.028);
 white=white/(.92+.22*white);
 float red=.71*lobe(h-.79,.062)+.17*lobe(h-.85,.18)+.33*lobe(u+.97,.078);
 vec3 color=white*vec3(.963,.994,1.047)+red*vec3(1.,.044,.115);
 // Both the monogram and suit reflect the same cool horizon and red edge.
 float arc=h+.58-.16*cos(u*4.8+z);
 color+=vec3(.24,.31,.47)*lobe(arc,.083)*(.53+.42*z);
 color+=vec3(.76,.84,1.)*lobe(arc-.028,.014)*(.61+.34*u);
 color+=vec3(.43,.025,.035)*lobe(v-.63+.09*sin(4.*u),.024);
 return min(vec3(1.),color);
}`;
// Continuous signed fields, evaluated directly at display resolution.
// The contour and the rounded normal field share the same moving free surface.
const metalShader=`#version 300 es
precision highp float;
uniform vec4 phase;
uniform vec2 pointer;
uniform float px,opening;
uniform vec4 path,contact,frameSize;
uniform sampler2D reflection;
in vec2 pos;
out vec4 outputColor;
float sat(float x){return clamp(x,0.,1.);}
float joinMetal(float a,float b,float k){
 float h=max(k-abs(a-b),0.);
 return min(a,b)-.25*h*h/k;
}
float intersect(float a,float b,float k){return -joinMetal(-a,-b,k);}
float square(float v){return v*v;}
${studioLighting}
float logo(vec2 p,float k){
 float x=p.x,y=p.y;
 float top=intersect(-y-.5,y-.5,k);
 float xR=intersect(-1.62-x,x+.2,k);
 float notch=joinMetal(y,(.531915*(x+1.14)-y)*.882,k);
 float R=intersect(intersect(xR,top,k),notch,k)-.015;
 float V=(x-1.01-1.22*intersect(y,-y,k))*.634;
 float B=intersect(intersect(.37-x,top,k),V,k)-.015;
 return x<.085?R:B;
}
float surface(vec2 p,vec2 wave,float bevel){
 float t=phase.x,m=phase.y,velocity=phase.z,fill=phase.w;
 float melt=smoothstep(0.,.79,m),push=smoothstep(0.,.68,m);
 float body=smoothstep(.36,1.,m);
 float recoil=(m-.49)*14.;
 float pulse=.046*sin(2.32*t)+.145*sin(recoil)*exp(-abs(recoil)*.36)*melt+.009*velocity;
 float drift=body*(pointer.x*.095+.026*sin(t*1.9));
 float lift=body*pointer.y*.09;
 vec2 a=vec2(-.97+push*.62+body*.085+drift,lift+melt*(.05+.05*cos(1.43*t)));
 vec2 b=vec2(.94-push*.585-body*.135+drift,lift-melt*(.07+.052*sin(t*1.73)));
 vec2 v=p-wave.yx*melt;
 float radius=.59+.045*body;
 vec2 L=v-a,R=v-b;
 float f;
 if(m==0.)f=logo(p,bevel);
 else{
  float l=(dot(L*L,vec2(.88+pulse,1.03-pulse))-radius*radius)/(2.*radius);
  float r=(dot(R*R,vec2(1.04-pulse,.94+pulse))-square(radius-.05))/(2.*(radius-.05));
  if(melt<1.){
   vec2 left=L+vec2(-.97,0.),right=R+vec2(.94,0.);
   l=mix(left.x<.085?logo(left,bevel):left.x+.2,l,melt);
   r=mix(right.x>.085?logo(right,bevel):.37-right.x,r,melt);
  }
  f=joinMetal(l,r,.045+push*.21+body*.30);
  float pull=smoothstep(.075,.325,m)*(1.-smoothstep(.26,.61,m));
  float neck=p.x*5.+t*2.2;
 f-=.022*pull*sin(2.*neck+3.*p.y)/(1.+9.*p.x*p.x);
 f-=.155*pull/((1.+75.*square(p.y+.164+.048*sin(t*2.6+p.x*4.)))*(1.+8.*p.x*p.x));
 }
 float contained=1.-smoothstep(0.,.2,m);
 f+=contained*(.003+.16*wave.y+.143*wave.x);
 if(fill<1.){
  bool left=p.x<.085;
  float travel=left?2.48*sat((fill-.427)/.573):2.23*sat(fill/.61);
  float u=max(0.,(left?-.19:1.63)-p.x);
  float direct=length(vec2(.831*u,1.49*(p.y+.49)));
  float around=left?1.085+length(p-vec2(-1.11,.005))*1.08:1.015+length(p-vec2(.985,-.01))*1.14;
  float detour=smoothstep(-.14,.17,p.y)*smoothstep(0.,.41,p.x-(left?-1.35:.64));
  float front=mix(direct,around,detour)+(wave.x*1.55+wave.y*1.62)*smoothstep(0.,.29,travel);
  f=(left&&travel==0.)?.24:intersect(f,front-travel,.108+bevel*.22);
  float strand=smoothstep(.31,.433,fill);
  float link=smoothstep(.31,.38,fill)*(1.-smoothstep(.462,.557,fill));
  if(link>0.){
   float center=-.32+.05*cos(7.*p.x+t*2.8)-.085*sin(4.6*p.x+t);
   float end=.42-.69*strand;
   float thread=length(vec2(max(0.,max(end-p.x,p.x-.42)),p.y-center))-link*(.062+.023*sin(p.x*15.+t*4.));
   f=joinMetal(f,thread,max(.0001,.09*link));
  }
 }
 // Carve directly into the moving pool. Both walls share one periodic
 // field, so the inner lip never has a join, even as it crosses the lens.
 if(opening>0.){
  vec2 u=vec2(.84*v.x+.085*opening*sin(p.y*4.8+t*.72),
              1.08*v.y+.083*opening*cos(p.x*4.7-t*.84));
  float r=sqrt(dot(u,u)+.0016);
  float radial=r+opening*(.036*sin(p.x*5.8+t)*cos(p.y*5.2-t)+.017*cos(p.x*9.+t*.8));
  float outer=mix(f,radial-.728,opening);
  float inner=mix(-.52,.373,opening)-radial;
  f=intersect(outer,inner,.306);
 }
 return f;
}
float portalSample(vec2 p){
 float t=phase.x;
 vec2 w=vec2(.024*sin(p.x*5.8+t*1.45)+.04*sin(p.x*3.2-t*1.15),
             .024*sin(p.y*5.2-t*1.65)+.029*sin(p.y*3.2+t*1.2));
 return surface(p,w,.345);
}
// Two feeds rise out of frame and taper into the skinned coils. Each
// centreline is anchored to a different ankle in the current camera.
float feed(vec2 q,vec2 ankle,float side,float wind,float draw){
 float along=q.y-ankle.y+.084*draw;
 float sweep=clamp(along*2.6,0.,1.);
 float sway=side*(.135*sweep+(.012+.034*sweep)*sin(17.*along+wind*side));
 float r=.017+.006*cos(27.*along-wind*1.6+side)+.038*sweep;
 float transverse=q.x-ankle.x-sway;
 float tip=length(vec2(transverse,min(0.,along)*.85));
 float tail=along-.82*(1.-draw);
 float twin=length(vec2(transverse-side*.052*sin(along*27.+wind),min(0.,along+.014)));
 return max(min(tip-r*(1.-draw),twin-r*.42*(1.-draw))+.009*draw,tail);
}
float reservoir(vec2 q){
 float time=phase.x, iris=path.y, collect=path.z, drain=path.w;
 float span=frameSize.x, height=frameSize.y;
 float a=q.x*8.3-time*1.1;
 float ripple=.044*sin(a)+.022*cos(14.*q.x+time*.75)+.009*sin(25.*q.x+time*1.3);
 vec2 eye=vec2(q.x-frameSize.z,q.y-frameSize.w);
 float slit=(iris*1.51-.25)*max(span,height)-length(vec2(eye.x*.88,eye.y*1.29+ripple));
 float tide=smoothstep(.0,.42,collect)*(1.-smoothstep(.42,.95,collect));
 float sideFlow=smoothstep(.26,.62,abs(q.x)/span);
 float shore=(1.19-.42*sideFlow)*height-.08*height*tide+ripple+.48*height*collect*collect;
 float curtain=joinMetal(slit,shore-q.y,.185);
 if(collect<.28)return curtain;
 float wind=time*2.2+collect*5.;
 float a1=feed(q,contact.xy,1.,wind,drain);
 float a2=feed(q,contact.zw,-1.,wind+.67,drain*drain);
 float streams=min(a1,a2)+.31*(1.-smoothstep(.28,.78,collect));
 return joinMetal(curtain,streams,.046);
}
void main(){
 float t=phase.x;
 vec2 p=pos;
 if(path.x>0.)p=vec2(pos.x*.25*frameSize.x,(pos.y*.5+.025)*frameSize.y)/path.x;
 vec2 wave=vec2(.024*sin(p.x*5.8+t*1.45)+.04*sin(p.x*3.2-t*1.15),
                .024*sin(p.y*5.2-t*1.65)+.029*sin(p.y*3.2+t*1.2));
 float dist=surface(p,wave,.018);
 float g=surface(p,wave,.345);
 vec2 gradient=vec2(dFdx(g),-dFdy(g))/px;
 if(path.x>0.){
  vec2 q=vec2(p.x*path.x,p.y*path.x+frameSize.y*.475);
  float plane=reservoir(q);
  float mixIn=smoothstep(0.,.19,path.y);
  vec2 delta=vec2(.002,0.);
  float gradX=reservoir(q+delta)-reservoir(q-delta);
  float gradY=reservoir(q+delta.yx)-reservoir(q-delta.yx);
  vec2 n=vec2(gradX,gradY)/.004;
  vec2 e=vec2(.003,0.);
  vec2 old=vec2(portalSample(p+e)-portalSample(p-e),portalSample(p+e.yx)-portalSample(p-e.yx))/.006;
  gradient=mix(old,n,mixIn);
  dist=mix(dist,plane,mixIn);
  wave+=mixIn*vec2(.1*sin(q.x*7.+t+q.y*11.),.075*cos(q.x*12.-.7*t+q.y*22.));
 }
 if(dist>px){outputColor=vec4(0.);return;}
 if(path.x==0.&&(opening>0.||phase.y>.79)){
  // Centre the slope on the pixel even when a reflection is very narrow.
  vec2 e=vec2(.003,0.);
  gradient=vec2(portalSample(p+e)-portalSample(p-e),portalSample(p+e.yx)-portalSample(p-e.yx))/.006;
 }
 if(phase.y==0.&&phase.w==1.){
  vec2 e=vec2(.006,0.);
  gradient=vec2(logo(p+e,.345)-logo(p-e,.345),logo(p+e.yx,.345)-logo(p-e.yx,.345))/.012;
 }
 float coverage=1.-smoothstep(-.72*px,.72*px,dist);
 float depth=max(.0001,-dist);
 float rim=1./(1.+depth*9.);
 vec2 tilt=vec2(.062*sin(t*.93)-pointer.x*.09,.043*cos(t*.77)-pointer.y*.07);
 vec2 roll=vec2(1.36*wave.x+.98*wave.y,1.52*wave.y-1.18*wave.x);
 vec3 normal=normalize(vec3(gradient*(.61+.48*rim)+roll+tilt,sqrt(.002+1.94*depth)));
 vec3 ray=reflect(vec3(0.,0.,-1.),normal);
 vec3 color=studio(normal,ray);
 // First meet the pilot as a virtual image in the curved surface.
 // The reflection passes out of view with the retracting liquid itself.
 if(path.x>0. && path.y<.67){
  vec2 uv=pos*vec2(.25,.5)*frameSize.xy;
  float sweep=smoothstep(.0,.106,path.y)+.97*smoothstep(.155,.27,path.y);
  uv+=vec2((1.-sweep)*(.86*frameSize.x+frameSize.y),.048*frameSize.y)+ray.xy*.052;
  vec2 mirror=vec2(.5)+uv*vec2(-1.,1.)/(frameSize.y*(1.49+.96*smoothstep(.04,.6,path.y)));
  if(all(greaterThan(mirror,vec2(0.)))&&all(lessThan(mirror,vec2(1.)))){
   vec4 img=texture(reflection,mirror);
   float grey=dot(img.rgb,vec3(.3,.56,.14));
   vec3 silver=vec3(.78,.89,1.03)*grey+vec3(max(0.,img.r-img.g),.0,.0);
   color=mix(color,silver+color*.18,.84*img.a);
  }
 }
 if(path.x==0.&&phase.y>.42&&phase.y<1.){
  vec2 eye=vec2(abs(p.x)-.263,p.y+.064+.015*sin(2.*t));
  float flash=lobe(phase.y-.64,.043)+lobe(phase.y-.86,.061);
  color+=vec3(1.,.011,.035)*flash*(.44*lobe(length(eye),.137)+1.7*lobe(length(eye*vec2(.58,1.)),.022));
 }
 outputColor=vec4(min(vec3(1.),color)*coverage,coverage);
}`;
function chromeSurface(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
 if(!gl)return fluidSurface(canvas);
 const program=gl.createProgram();
 const vertex=`#version 300 es
 out vec2 pos;
 void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);
  pos=p*vec2(2.,-1.);
 }`;
 function compile(type,code){
  const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 }
 try{
  compile(gl.VERTEX_SHADER,vertex);compile(gl.FRAGMENT_SHADER,metalShader);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 }catch(err){
  console.warn(err.message);const copy=canvas.cloneNode();canvas.replaceWith(copy);
  return fluidSurface(copy);
 }
 gl.useProgram(program);
 const mirror=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,mirror);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 let sampled=false;
 const opening=gl.getUniformLocation(program,'opening');
 const path=gl.getUniformLocation(program,'path'),contact=gl.getUniformLocation(program,'contact'),frame=gl.getUniformLocation(program,'frameSize');
 const phase=gl.getUniformLocation(program,'phase'),pointer=gl.getUniformLocation(program,'pointer'),px=gl.getUniformLocation(program,'px');
 canvas.dataset.renderer='webgl2';
 return (t,m,speed,x,y,fill,hole=0,flow=null)=>{
  if(flow){
   if(!sampled&&flow.likeness){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,flow.likeness);
    sampled=true
   }
   gl.uniform4fv(path,flow.path);gl.uniform4fv(contact,flow.contact);gl.uniform4fv(frame,flow.frame);
  }else gl.uniform4f(path,0,0,0,0);
  gl.uniform1f(opening,hole);
  canvas.hidden=fill<=0;
  if(fill<=0)return;
  const box=scale/dpr,r=Math.min([400,528,688][quality.level],Math.ceil(box*Math.min(2.4,devicePixelRatio*1.44)));
  if(flow){
   const k=Math.min(1,Math.sqrt(2100000*quality.density/(W*H)));
   const w=Math.round(W*k),h=Math.round(H*k);
   if(canvas.width!==w||canvas.height!==h){
    canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
   }
   gl.uniform1f(px,1/Math.min(w,h));
  }else if(canvas.width!==4*r||canvas.height!==2*r){
   canvas.width=4*r;canvas.height=2*r;gl.viewport(0,0,4*r,2*r);
   gl.uniform1f(px,1/r);
  }
  canvas.style.width=flow?'100%':box*4+'px';canvas.style.height=flow?'100%':box*2+'px';
  canvas.style.transform='translate(-50%,-50%) translateY('+(.015*box*Math.sin(t*1.25))+'px)';
  gl.uniform4f(phase,t,m,speed,fill);gl.uniform2f(pointer,x,y);
  gl.drawArrays(gl.TRIANGLES,0,3);
 };
}
