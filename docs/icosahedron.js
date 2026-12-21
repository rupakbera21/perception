// Local canvas adaptation of the Icosahedron setting from Framer AsciiHero.
// https://framer.com/m/AsciiHero-pvQb7d.js@KNfGpIgfyzZLwQmuoUMn
// Use the same perspective, spin axes and directional lights with a dot
// screen in place of text. No React, Framer runtime or GPU readback needed.
function icosahedron(){
 const phi=(1+Math.sqrt(5))/2;
 const unit=1.5/Math.hypot(1,phi);
 const points=[];
 for(const s of [-1,1])for(const t of [-phi,phi]){
  points.push([0,s,t],[s,t,0],[t,0,s]);
 }
 const adjacent=(a,b)=>Math.abs((a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2-4)<1e-5;
 const faces=[];
 for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){
  if(!adjacent(points[i],points[j]))continue;
  for(let k=j+1;k<12;k++){
   if(adjacent(points[i],points[k])&&adjacent(points[j],points[k]))faces.push([i,j,k]);
  }
 }
 const dotTile=document.createElement('canvas');
 const tile=dotTile.getContext('2d');
 const camera=4.6;
 let lastSize=0,aimX=.2,aimY=.05,x=.2,y=.05;
 function steer(u,v){aimX=u-.5;aimY=v-.5}
 function reset(){aimX=x=.2;aimY=y=.05}
 function paint(context,w,h,density,time,dt,still,q=0){
  const lag=1-Math.exp(-dt*2.95);
  x+=(aimX-x)*lag;y+=(aimY-y)*lag;
  const rot=still?.6:time*.24+q*q*6.8;
  const ax=rot*1.6+1.1*(still?.05:y),ay=rot+1.4*(still?.2:x);
  const cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay);
  const arc=ease(q/.33),sweep=ease((q-.33)/.67);
  const base=Math.min(h*.68,w*.82),span=base*(1+12*sweep*sweep);
  const X0=w*(.5+.28*arc-.28*sweep)-(w*.6+base*6.2)*sweep**3;
  const Y0=h*(.455-.24*arc+.26*sweep)+(h*.5+base*4.7)*sweep**3;
  const focal=span/(2*Math.tan(Math.PI/9));
  const size=Math.max(3,Math.round(Math.min(5.5*density,Math.max(3*density,span/129))));
  if(lastSize!==size){
   lastSize=size;dotTile.width=size;dotTile.height=size;
   tile.fillStyle='#f1f4ff';tile.beginPath();
   tile.arc(size/2,size/2,size*.419,0,2*Math.PI);tile.fill();
  }
  // Sweep a strip of reflected starlight across the faces as the lens passes.
  const foil=context.createLinearGradient(0,0,w*.38,h);
  const offset=.87*sweep-.19;
  for(const [at,color] of [[0,'#0b1020'],[.07,'#424861'],[.12,'#fafbff'],[.14,'#abc3e9'],[.20,'#060818'],[.30,'#37091e'],[.32,'#ff3859'],[.34,'#310821'],[.45,'#030611']])
   foil.addColorStop(clamp(offset+at),color);
  const projection=points.map(([a,b,c])=>{
   const X=unit*(cy*a+sy*c),Z=unit*(cy*c-sy*a);
   const Y=unit*b*cx-Z*sx,z=Z*cx+unit*b*sx;
   const q=focal/(camera-z);
   return {X,Y,z,u:X0+X*q,v:Y0-Y*q};
  });
  context.clearRect(0,0,w,h);
  const pattern=context.createPattern(dotTile,'repeat');
  context.fillStyle=pattern;
  for(const [i,j,k] of faces){
   const a=projection[i],b=projection[j],c=projection[k];
   // Each face centre is parallel to the outward normal on a regular solid.
   let nx=a.X+b.X+c.X,ny=a.Y+b.Y+c.Y,nz=a.z+b.z+c.z;
   const len=Math.hypot(nx,ny,nz);
   nx/=len;ny/=len;nz/=len;
   if(camera*nz<=len/3)continue;
   const key=Math.max(0,(2*nx+2*ny+3*nz)/Math.sqrt(17));
   const rim=Math.max(0,(-3*nx-ny-2*nz)/Math.sqrt(14));
   const glint=Math.pow(Math.max(0,.261*nx+.261*ny+.929*nz),28);
   context.globalAlpha=Math.min(1,.105+.68*key+.44*rim+.32*glint);
   context.beginPath();context.moveTo(a.u,a.v);context.lineTo(b.u,b.v);
   context.lineTo(c.u,c.v);context.closePath();
   if(arc>0){
    const light=context.globalAlpha;
    context.fillStyle=foil;context.globalAlpha=arc*(.46+.52*light);context.fill();
    context.fillStyle=pattern;context.globalAlpha=light*(1-.78*arc)
   }
   context.fill();context.strokeStyle="#a9c5fa";context.lineWidth=density*.64;context.stroke();
  }
  context.globalAlpha=1;
 }
 return {paint,steer,reset};
}
