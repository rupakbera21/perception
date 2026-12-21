// Browser-safe publishable key. Database policies enforce access independently.
const coreCloud=(()=>{
 const root='https://azukjaaylynlctwogust.supabase.co';
 const apikey='sb_publishable_gFRohEwP-byAYGJHTEWrXA_LFmZxHwX';
 async function request(path,{token,body,method=body?'POST':'GET',signal,headers={}}={}){
  const binary=body instanceof Blob;
  const res=await fetch(root+path,{method,signal,cache:'no-store',
   headers:{apikey,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':binary?body.type:'application/json'}:{}),...headers},
   body:binary?body:JSON.stringify(body)});
  const data=await res.text();
  let json;try{json=JSON.parse(data)}catch{}
  if(!res.ok)throw Object.assign(Error(json?.msg||json?.message||json?.error_description||'Request failed ('+res.status+')'),{status:res.status});
  return json
 }
 const live=signal=>request('/rest/v1/core_live?id=eq.1&select=revision,payload',{signal}).then(rows=>rows[0]);
 return {root,request,live,media:root+'/storage/v1/object/public/portfolio/'}
})();
