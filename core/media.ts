// Files stay private until the catalog points at them. Never forward a browser token to Storage as service_role.
const origins = new Set(['https://rupakbera.vercel.app','https://rupakbera21.github.io','https://perception-omega.vercel.app']);
const types:Record<string,string> = {png:'image/png',jpg:'image/jpeg',webp:'image/webp',mp3:'audio/mpeg',wav:'audio/wav'};
const limit=40*1024*1024;
function signature(bytes:Uint8Array,ext:string){
 const is=(offset:number,s:string)=>Array.from(s).every((c,i)=>bytes[offset+i]===c.charCodeAt(0));
 const n=bytes.length;
 if(n<16)return false;
 switch(ext){
  case 'png':return is(0,'\x89PNG\r\n\x1a\n')&&is(12,'IHDR')&&is(n-8,'IEND');
  case 'jpg':return is(0,'\xff\xd8\xff')&&is(n-2,'\xff\xd9');
  case 'webp':return is(0,'RIFF')&&is(8,'WEBP')&&is(12,'VP8');
  case 'wav':return is(0,'RIFF')&&is(8,'WAVE');
  case 'mp3':{
   let pos=0;
   if(is(0,'ID3')){
    if(bytes[3]<2||bytes[3]>4||bytes.slice(6,10).some(v=>v>127))return false;
    pos=10+bytes.slice(6,10).reduce((s,v)=>128*s+v,0);
   }
   for(let i=pos;i<Math.min(n-3,pos+4096);i++){
    if(bytes[i]===255&&(bytes[i+1]&0xe6)===0xe2&&(bytes[i+2]&0xf0)!==0xf0&&(bytes[i+2]&12)!==12)return true;
   }
  }
 }
 return false;
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get('origin')||'';
 const method=req.method;
 const cors=new Headers({'Vary':'Origin','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
 const done=(status:number)=>new Response(null,{status,headers:cors});
 if(origin&&!origins.has(origin))return done(403);
 if(origin)cors.set('Access-Control-Allow-Origin',origin);
 if(method==='OPTIONS'){
  cors.set('Access-Control-Allow-Headers','authorization,apikey,content-type,range');
  cors.set('Access-Control-Allow-Methods','GET, HEAD, POST, OPTIONS');
  return done(204)
 }
 const name=new URL(req.url).pathname.split('/').pop()||'';
 if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}[.](jpg|png|webp|mp3|wav)$/.test(name))return done(404);
 const ext=name.split('.')[1],mime=types[ext];
 const root=Deno.env.get('SUPABASE_URL')!, key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
 const auth={apikey:key,Authorization:'Bearer '+key};
 const path='/core-vault/'+name;
 try{
  if(method==='GET'||method==='HEAD'){
   const check=await fetch(root+'/rest/v1/rpc/core_media_visible',{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify({filename:name})});
   if(!check.ok||await check.json()!==true)return done(404);
   const headers=new Headers(auth),range=req.headers.get('range');
   if(range&&/^bytes=\d*-\d*$/.test(range))headers.set('Range',range);
   const r=await fetch(root+'/storage/v1/object/authenticated'+path,{method,headers});
   if(!r.ok)return done(r.status===416?416:404);
   for(const k of ['content-range','content-length','accept-ranges'])if(r.headers.has(k))cors.set(k,r.headers.get(k)!);
   cors.set('Content-Type',mime);
   return new Response(method==='HEAD'?null:r.body,{status:r.status,headers:cors})
  }
  if(method!=='POST'||!origin)return done(403);
  const token=req.headers.get('authorization');
  if(!token?.startsWith('Bearer '))return done(401);
  const permission=await fetch(root+'/rest/v1/rpc/core_authorized',{method:'POST',headers:{
   apikey:Deno.env.get('SUPABASE_ANON_KEY')!,Authorization:token,'Content-Type':'application/json'},body:'{}'});
  if(!permission.ok||await permission.json()!==true)return done(403);
  const type=req.headers.get('content-type');
  if(type!==mime&&!(ext==='wav'&&type==='audio/x-wav'))return done(415);
  if(!req.body||Number(req.headers.get('content-length'))>limit)return done(413);
  const chunks:Uint8Array[]=[];let n=0;
  for await(const chunk of req.body){
   n+=chunk.length;if(n>limit)return done(413);chunks.push(chunk)
  }
  const bytes=new Uint8Array(n);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
  chunks.length=0;
  if(!signature(bytes,ext))return done(415);
  const result=await fetch(root+'/storage/v1/object'+path,{method:'POST',headers:{...auth,'Content-Type':mime,'x-upsert':'false'},body:bytes});
  await result.body?.cancel();
  return done(result.ok?204:409)
 }catch{return done(503)}
});
