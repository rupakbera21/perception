// Local viscoelastic sheet. Strain and thickness travel with the material,
// while the abrasion needed to see through it stays under the user's strokes.
function waterSurface(){
 const film=document.createElement('canvas'),ctx=film.getContext('2d');
 const S=3, size=1024, lut=new Uint32Array(size*64);
 const stencil=document.createElement('canvas'),mask=stencil.getContext('2d');
 let coverage;
 let texture,thick=false,data,rgba,n,rows,pitch,radius,reach,volume=0;
 let clear,dose,wide,open,vx,vy,ux,uy,gel,nx,ny,ng,relief,dx,dy,light;
 let tx=0,ty=0,last=-Infinity,expires=0,clock=0;
 // Different strip widths model the spectral edges of the studio reflection.
 for(let y=0;y<64;y++)for(let x=0;x<size;x++){
  const t=x/(size-1),d=y/63;
  const shine=(p,r)=>Math.exp(-(((t-p)/r)**2));
  const white=(.67+.43*d)*shine(.306,.012)+(.88+.26*d)*shine(.613,.018)
    +.82*shine(.655,.01)+1.15*shine(.723,.017)+.13*shine(.16,.07)+.36*shine(.444,.009)*d;
  const soft=shine(.514,.062)*(.06+.89*d*d)+shine(.699,.022)*(.49+.3*(1-d));
  const red=shine(.555,.032)+.46*shine(.715,.025);
  const gold=shine(.591,.019)+.52*shine(.693,.015);
  const violet=shine(.382,.036)+.54*shine(.636,.019);
  const aqua=shine(.345,.022)+.38*shine(.675,.012);
  const r=clamp(white+soft+.68*red+.73*gold+.19*violet);
  const g=clamp(white+.93*soft+.14*red+.65*gold+.38*aqua);
  const b=clamp(white+1.12*soft+.37*violet+.33*aqua+.045*red);
  const alpha=clamp((t-.045)*4)*clamp((.774-t)*18)*(.62+.35*clamp(white+soft+red+violet));
  lut[y*size+x]=(alpha*255<<24)|(b*255<<16)|(g*255<<8)|(r*255);
 }
 function resize(w,h,dpr){
  pitch=Math.max(4.4*dpr,w/336,h/287);
  n=Math.ceil(w/pitch)+4;rows=Math.ceil(h/pitch)+4;
  // Keep the fingertip compact even on wide displays. Integrate the
  // same rubbing effort across a narrower path on mouse and touch.
  radius=Math.max(7,Math.min(74*dpr,Math.max(36*dpr,w*.046))/pitch);
  reach=radius*2.32;
  [clear,dose,wide,open,vx,vy,ux,uy,gel,nx,ny,ng,relief,dx,dy,light]=Array.from({length:16},()=>new Float32Array(n*rows));
  stencil.width=n;stencil.height=rows;coverage=mask.createImageData(n,rows);
  texture=new Uint8ClampedArray(n*rows*4);film.width=n*S;film.height=rows*S;
  data=ctx.createImageData(n*S,rows*S);rgba=new Uint32Array(data.data.buffer);
  expires=volume=0;last=-Infinity;
 }
 function target(X,Y,now){
  const a=tx,b=ty;tx=X/pitch+2;ty=Y/pitch+2;
  const l=Math.hypot(tx-a,ty-b);
  if(now-last<390&&l>.009&&l<Math.max(n,rows)*.45){
   const count=Math.ceil(l/(radius*.16)),weight=l/count/radius;
   const fx=(tx-a)/l,fy=(ty-b)/l;
   for(let s=0;s<count;s++){
    let cx=a+(tx-a)*(s+.5)/count,cy=b+(ty-b)*(s+.5)/count;
    // A small transverse meander breaks up straight sweeps. Anchor the
    // deformation in sheet coordinates so reversing a stroke retraces it.
    const bend=.18*Math.sin((cx*1.8+cy*1.3)/radius+clock*.93)
              +.11*Math.sin((cy*2.6-cx*2.2)/radius-clock*.69);
    cx+=radius*fy*bend;cy+=radius*fx*bend;
    for(let j=Math.max(1,Math.floor(cy-reach));j<Math.min(rows-1,cy+reach);j++){
     const y=(j-cy)/radius;
     for(let u=Math.max(1,Math.floor(cx-reach));u<Math.min(n-1,cx+reach);u++){
      const x=(u-cx)/radius,q=x*x+y*y+.21*x*y*(x-y)/(1+x*x+y*y);
      if(q>=5.38)continue;
      const i=j*n+u;
      const mass=weight*(1-q/5.38)**2;
      // Lower the dose as well as the radius so tight loops remain local.
      if(q<1)dose[i]=Math.min(6,dose[i]+weight*.8*(1-q)**2);
      wide[i]=Math.min(6,wide[i]+mass*.332);
      // Neither a single full pass nor an immediate return can open the veil.
      const rub=Math.max(dose[i],wide[i]);
      if(thick&&rub>.42)open[i]=Math.max(open[i],ease((rub-.42)/.84));
      if(calm)continue;
      // Two counter-rotating eddies at the finger pull the edges back around
      // the wake. The centre sticks, the outer skirt rolls in the opposite direction.
      const side=x*fy-y*fx,forward=x*fx+y*fy;
      const k=mass*3.8/(1+2.7*q);
      const drag=1-1.6*side*side-.37*forward*forward;
      vx[i]+=k*(fx*drag-1.65*fy*side*forward-vx[i]);
      vy[i]+=k*(fy*drag+1.65*fx*side*forward-vy[i]);
      gel[i]=Math.min(2.6,gel[i]+mass*(.21+.58/(1+12*q)+.23*side));
     }
    }
   }
  }
  last=now;expires=now+(thick?7000:3700);
 }
 function sample(field,k,f,g){
  return (field[k]*(1-f)+field[k+1]*f)*(1-g)+(field[k+n]*(1-f)+field[k+n+1]*f)*g;
 }
 function tick(now,dt,viscous=false){
  thick=viscous;dt*=thick?.69:1.42;
  if(!expires)return false;
  if(now>expires){
   for(const a of [clear,dose,wide,open,vx,vy,ux,uy,gel,relief,dx,dy,light,rgba,texture])a.fill(0);
   expires=volume=0;return true;
  }
  clock+=dt;
  const relax=Math.exp(-dt*.86),inertia=Math.exp(-dt*3.9),drain=Math.exp(-dt*.8);
  const fade=Math.exp(-dt*.349),close=Math.exp(-dt*.51),follow=1-Math.exp(-dt*6.8);
  let peak=0,area=0;
  for(let j=1;j<rows-1;j++)for(let u=1,i=j*n+1;u<n-1;u++,i++){
   // Resting cells have no motion to backtrace. Clear the spare buffer
   // too, so switching buffers never brings an old displacement back.
   if(dose[i]+wide[i]+gel[i]+clear[i]+open[i]+Math.abs(vx[i])+Math.abs(vy[i])+Math.abs(ux[i])+Math.abs(uy[i])<.0001){
    nx[i]=ny[i]=ng[i]=0;
    continue
   }
   dose[i]*=fade;wide[i]*=fade;open[i]*=close;
   clear[i]+=(open[i]-clear[i])*follow;
   const r=clear[i];area+=r*r;if(r>peak)peak=r;
   if(calm)continue;
   // Backtrace the deformed sheet. Stored displacement exerts elastic recoil.
   const ax=vx[i]*5.4-ux[i]*.86,ay=vy[i]*5.4-uy[i]*.86;
   const p=Math.min(n-1.01,Math.max(0,u-ax*radius*dt)),q=Math.min(rows-1.01,Math.max(0,j-ay*radius*dt));
   const f=p%1,g=q%1,k=(q|0)*n+(p|0);
   nx[i]=sample(ux,k,f,g)*relax+ax*dt;
   ny[i]=sample(uy,k,f,g)*relax+ay*dt;
   ng[i]=sample(gel,k,f,g)*drain;
   vx[i]*=inertia;vy[i]*=inertia;
  }
  volume=ease((peak-.062)/.7)*(.42+.58*clamp(area/(radius*radius*1.5)));
  if(calm)return true;
  [ux,nx]=[nx,ux];[uy,ny]=[ny,uy];[gel,ng]=[ng,gel];
  for(let j=1;j<rows-1;j++)for(let u=1,i=j*n+1;u<n-1;u++,i++){
   const m=gel[i],x=ux[i],y=uy[i],r=clear[i];
   if(m+r+Math.abs(x)+Math.abs(y)<.007){relief[i]=0;continue}
   // Follow the old surface coordinates as they twist through the current ones.
   const a=u/radius-x*1.6,b=j/radius-y*1.6;
   const crease=Math.sin(3*b+2.1*a+clock*1.18+1.8*Math.sin(a*2.5-clock*.72));
   const strain=.87*x-.66*y+.58*(x+y)*crease;
   const roll=m*(.73+.43*crease+.23*Math.sin(6*a-3*b+clock))+Math.abs(strain)*.74;
   const depth=Math.max(0,roll)+r*6.4*(1+.17*crease);
   relief[i]=depth/(depth+1.04);
  }
  rgba.fill(0);texture.fill(0);
  const stride=film.width;
  for(let j=1;j<rows-1;j++)for(let u=1,i=j*n+1;u<n-1;u++,i++){
   const a=relief[i],b=relief[i+1],c=relief[i+n],d=relief[i+n+1];
   if(a+b+c+d<.03){dx[i]=dy[i]=light[i]=0;continue}
   const gx=b-relief[i-1],gy=c-relief[i-n],z=1/Math.sqrt(.0009+gx*gx+gy*gy);
   const bend=ease(a/.45)*(1-ease((a-.55)/.26));
   dx[i]=(ux[i]*.71+gx*z*.22)*pitch*radius*bend;
   dy[i]=(uy[i]*.71+gy*z*.22)*pitch*radius*bend;
   light[i]=bend*.24;
   texture[i*4]=128+110*(gx*z+.36*ux[i]);texture[i*4+1]=128+110*(gy*z+.36*uy[i]);
   texture[i*4+2]=a*255;texture[i*4+3]=255;
   const row=(clamp(.5+(.22*gx-.43*gy)*z)*63|0)*size;
   let k=(u+j*stride)*S;
   for(let yy=0;yy<S;yy++,k+=stride){
    const v=yy/S;
    let value=a+(c-a)*v,step=(b+(d-b)*v-value)/S;
    for(let xx=0;xx<S;xx++,value+=step)rgba[k+xx]=lut[row+(value*1023|0)];
   }
  }
  return true;
 }
 // Only deliberate rubbing clears the glass. Move its boundary with the
 // sheet so the circuit layer and the glass share a single moving edge.
 function seal(){
  for(const a of [dose,wide,open,clear])a.fill(0);
  volume=0;last=-Infinity;
 }
 function cutout(context){
  const pixels=coverage.data;
  for(let i=0;i<clear.length;i++){
   const r=clear[i];
   if(r<.028){pixels[4*i+3]=0;continue}
   const a=relief[i],flow=ux[i]*.052-uy[i]*.041;
   pixels[4*i+3]=255*ease((r-.028)/.14)*ease((a-.49+flow)/.21);
  }
  mask.putImageData(coverage,0,0);
  context.save();
  context.globalCompositeOperation='destination-in';
  context.drawImage(stencil,-2.5*pitch,-2.5*pitch,n*pitch,rows*pitch);
  context.restore()
 }
 function shimmer(context){
  if(calm)return;
  ctx.putImageData(data,0,0);
  context.drawImage(film,-2*pitch,-2*pitch,n*pitch,rows*pitch);
 }
 function at(X,Y){return (Math.floor(Y/pitch)+2)*n+Math.floor(X/pitch)+2}
 function upload(gl){
  if(upload.buffer!==texture||upload.gl!==gl){
   upload.buffer=texture;upload.gl=gl;upload.bytes=new Uint8Array(texture.buffer);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,rows,0,gl.RGBA,gl.UNSIGNED_BYTE,upload.bytes);
  }else if(expires||upload.active){
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,rows,gl.RGBA,gl.UNSIGNED_BYTE,upload.bytes);
  }
  upload.active=!!expires;
 }
 return {upload,resize,target,tick,at,shimmer,seal,cutout,get dx(){return dx},get dy(){return dy},get light(){return light},get clear(){return clear},get volume(){return volume}};
}

// Refract the composed scene, including live type and the separate GPU surfaces.
// Bake the optical profile once. Animate only its bounds and strength, avoiding
// a canvas readback or an encoded image upload on every pointer event.
function lensSurface(){
 const surface=document.querySelector('main'),map=$('lensMap'),warp=$('lensWarp');
 const tile=document.createElement('canvas'),s=320;
 tile.width=tile.height=s;
 const c=tile.getContext('2d'),field=c.createImageData(s,s);
 for(let j=0,k=0;j<s;j++)for(let i=0;i<s;i++,k+=4){
  const x=(i+.5)*2/s-1,y=(j+.5)*2/s-1;
  // Offset the axes independently. The two unequal shoulders pinch
  // on a diagonal and curl back into the wake instead of tracing a ring.
  const u=x+.144*Math.sin(5.3*y+1.4*x)+.057*Math.sin(8*y-3*x);
  const v=y+.126*Math.sin(4.1*x-2.3*y)-.064*Math.sin(6*x+5*y);
  const q=Math.hypot(u*(1+.18*v),v*(1-.23*u));
  const edge=1-ease((Math.max(Math.abs(x),Math.abs(y))-.61)/.385);
  const f=edge*(1-ease((q-.32)/.66))*(1.59*Math.exp(-q*q*6.2)+
    .38*Math.sin(23*q-.84)*Math.exp(-((q-.36)**2)*13)+.12);
  const curl=edge*(1-ease(q/.86))*.24;
  field.data[k]=128-253*(u*f-v*curl);
  field.data[k+1]=128-253*(v*f+u*curl);
  field.data[k+3]=255;
 }
 c.putImageData(field,0,0);map.setAttribute('href',tile.toDataURL());
 let x=0,y=0,a=0,b=0,pressure=0,stretch=0,stamp=-1000,active=false;
 function pull(X,Y,now){
  if(now-stamp>340){x=X;y=Y;a=X;b=Y}
  const speed=Math.hypot(X-a,Y-b)/Math.max(5,now-stamp);
  pressure=Math.min(1,pressure+Math.min(.42,.007*Math.hypot(X-a,Y-b)+.028*speed));
  a=X;b=Y;stamp=now;
 }
 function frame(now,dt,deep,off){
  if(calm)return;
  const t=dt*(deep?.58:1);
  if(off)pressure=0;
  if(now-stamp>42)pressure*=Math.exp(-4.7*t);
  const dx=a-x,dy=b-y,lag=1-Math.exp(-t*13);
  x+=lag*dx;y+=lag*dy;
  stretch+=(pressure-stretch)*(1-Math.exp(-t*16));
  if(off||stretch<.008&&pressure<.008){
   if(active)surface.style.filter='';
   active=false;stretch=0;return;
  }
  if(!active){surface.style.filter='url(#fluidLens)';active=true}
  const radius=Math.min(218,Math.max(75,innerWidth*.131),innerHeight*.29);
  const base=radius*(.68+.32*stretch);
  const drift=.085*stretch*Math.sin(now*.0034+dx*.005-dy*.004);
  const w=base*(1+drift)+Math.min(radius*.74,Math.abs(dx)*.53);
  const h=base*(1-drift)+Math.min(radius*.69,Math.abs(dy)*.53);
  map.setAttribute('x',x-w);map.setAttribute('y',y-h);
  map.setAttribute('width',w*2);map.setAttribute('height',h*2);
  const scale=radius*1.46*stretch*(deep?1-.73*water.volume:1);
  warp.setAttribute('scale',scale);
  // 8-bit neutral gray is 128/255. Remove the resulting half-step drift.
  const offset=-scale/510;
  $('neutral').setAttribute('dx',offset);$('neutral').setAttribute('dy',offset);
 }
 return {pull,frame}
}
