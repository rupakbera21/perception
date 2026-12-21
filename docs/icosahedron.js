// Local canvas adaptation of the Icosahedron setting from Framer AsciiHero.
// https://framer.com/m/AsciiHero-pvQb7d.js@KNfGpIgfyzZLwQmuoUMn
// Opaque silver facets with a moving studio reflection.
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
 const camera=4.6;
 let aimX=.2,aimY=.05,x=.2,y=.05;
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
  const projection=points.map(([a,b,c])=>{
   const X=unit*(cy*a+sy*c),Z=unit*(cy*c-sy*a);
   const Y=unit*b*cx-Z*sx,z=Z*cx+unit*b*sx;
   const q=focal/(camera-z);
   return {X,Y,z,u:X0+X*q,v:Y0-Y*q};
  });
  context.clearRect(0,0,w,h);
  context.save();
  context.globalAlpha=1;
  context.lineJoin='round';
  for(const [i,j,k] of faces){
   const a=projection[i],b=projection[j],c=projection[k];
   // Each face centre is parallel to the outward normal on a regular solid.
   let nx=a.X+b.X+c.X,ny=a.Y+b.Y+c.Y,nz=a.z+b.z+c.z;
   const len=Math.hypot(nx,ny,nz);
   nx/=len;ny/=len;nz/=len;
   if(camera*nz<=len/3)continue;
   // Project a strip light onto each plane. Changing the viewing angle
   // moves the highlight continuously as the solid passes the camera.
   const key=Math.max(0,-.5*nx+.72*ny+.48*nz);
   const rim=Math.max(0,.92*nx-.38*ny);
   const edge=1-nz;
   const light=.055+.47*key+.19*rim+.12*edge*edge;
   const center=(a.u+b.u+c.u)/3,mid=(a.v+b.v+c.v)/3;
   const rx=2*nx*nz,ry=2*ny*nz;
   const shift=ry*.64+rx*.32+.13*nz;
   const dx=span*(.28-.42*nx),dy=span*(.75+.24*ny);
   const metal=context.createLinearGradient(center-dx*(.5+shift),mid-dy*(.5+shift),
     center+dx*(.5-shift),mid+dy*(.5-shift));
   function shade(intensity){
    const v=Math.min(1,intensity);
    return 'rgb('+Math.round(247*v)+','+Math.round(252*v+2)+','+Math.min(255,Math.round(260*v+9))+')';
   }
   metal.addColorStop(0,shade(.64*light));
   metal.addColorStop(.24,shade(1.18*light));
   metal.addColorStop(.43,shade(.73*light));
   metal.addColorStop(.59,shade(light+.38+.17*key));
   metal.addColorStop(.66,shade(light+.16));
   metal.addColorStop(.84,shade(.5*light));
   metal.addColorStop(1,shade(.82*light));
   context.beginPath();context.moveTo(a.u,a.v);context.lineTo(b.u,b.v);
   context.lineTo(c.u,c.v);context.closePath();
   // Overlap shared edges by a device pixel to seal antialiased seams.
   context.fillStyle=metal;context.fill();
   context.strokeStyle=metal;context.lineWidth=1.6;context.stroke();
   context.lineWidth=Math.max(.65,density*(.46+1.3*sweep));
   context.strokeStyle=shade(.37+.52*light+.2*edge);context.stroke();
  }
  context.restore();
 }
 return {paint,steer,reset};
}
