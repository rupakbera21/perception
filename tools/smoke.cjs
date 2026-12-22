const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
let p=await b.newPage({viewport:{width:1180,height:780},reducedMotion:'reduce'});p.setDefaultTimeout(18000);
// Production assets and security headers, isolated fake auth/storage. No credentials or live writes.
const read=name=>fs.readFileSync('docs/'+name+'.js','utf8');
function fixture(name,key,end){
 const src=read(name);
 return require('node:vm').runInNewContext(src.slice(0,src.indexOf(end)+end.length)+';'+key,{works:[]})
}
const seed={works:fixture('archive','works','];'),playlist:fixture('score','playlist','];'),topics:fixture('lettering','topics','};'),settings:{title:'Portfolio',quote:'Test introduction',contact:'https://github.com/',metrics:true}};
const files=new Map(),events=[],errors=[],hist=[{revision:1,saved:new Date(),payload:seed}];
const live=()=>{let r=structuredClone(hist.at(-1));for(let k of ['works','playlist'])r.payload[k]=r.payload[k].filter(v=>!v.hidden);return r};
p.on('console',msg=>{if(/violates|Content Security Policy|Refused to/i.test(msg.text()))errors.push(msg.text().slice(0,140))});
const headers=Object.fromEntries(JSON.parse(fs.readFileSync('docs/vercel.json')).headers[0].headers.map(h=>[h.key,h.value]));
let mfa=false,holdCore;
p.on('pageerror',e=>{errors.push(e);console.log(e.message,e.stack?.slice(0,240))});
p.on('dialog',d=>d.accept());
await p.route('**/*',async r=>{
 const req=r.request(),url=new URL(req.url()),path=url.pathname.slice(1),method=req.method();
 const respond=json=>r.fulfill({json,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type, apikey, Prefer','Access-Control-Allow-Methods':'*'}});
 if(method==='OPTIONS')return respond({});
 if(url.host==='test.local'){
  if(path==='core.js'&&holdCore)await holdCore;
  if(path==='')return r.fulfill({path:'docs/index.html',headers});
  if(path&&!path.includes('..')&&fs.existsSync('docs/'+path))return r.fulfill({path:'docs/'+path,headers});


  return r.fulfill({status:404})
 }
 if(path==='rest/v1/core_live')return respond([live()]);
 if(path==='rest/v1/rpc/security_overview')return respond({sessions:1,blocked:0,saves:2,factors:mfa?1:0});
 if(path==='auth/v1/factors')return respond({id:'factor',totp:{secret:'offline-test'}});
 if(path==='auth/v1/factors/factor/challenge')return respond({id:'challenge'});
 if(path==='auth/v1/factors/factor/verify'){
  assert.equal(req.postDataJSON().challenge_id,'challenge');mfa=true;return respond({access_token:'test',refresh_token:'refreshed',expires_at:Date.now()/1000+3600})
 }
 if(path==='auth/v1/user')return respond({factors:mfa?[{id:'factor',factor_type:'totp',status:'verified'}]:[]});
 if(path.startsWith('auth/'))return respond({access_token:'test',expires_at:Date.now()/1000+3600});
 if(path==='rest/v1/core_history'){
  assert.equal(req.headers().authorization,'Bearer test');
  if(method==='POST'){let row=req.postDataJSON();assert.equal(row.revision,hist.length+1);hist.push({...row,saved:new Date()});return respond([hist.at(-1)])}
  if(url.searchParams.has('revision'))return respond([hist[Number(url.searchParams.get('revision').slice(3))-1]]);
  return respond([...hist].reverse())
 }
 if(path==='rest/v1/rpc/core_metrics')return respond({live:0,visitors:0,views:0,duration:0,errors:0});
 if(path.startsWith('storage/v1/object/sign/'))return respond({});
 if(method==='POST'&&path.startsWith('functions/v1/media/')){files.set(path.split('/').pop(),req.postDataBuffer());return respond({})}
 if(path.startsWith('functions/v1/media/'))return r.fulfill({path:path.endsWith('mp3')?'docs/audio/digitaldeath.mp3':'docs/art/covers/notice.webp',headers:{'Access-Control-Allow-Origin':'*'}});
 if(path==='functions/v1/collect'){events.push(JSON.parse(req.postData()));return respond({})}
 if(url.host==='api.github.com')return respond({name:'Test',description:'Full description',language:'JS'});
 return r.abort()
});
const button=name=>p.getByRole('button',{name,exact:true}).first().click(),label=name=>p.getByLabel(name).first(),shot=async n=>{await p.waitForTimeout(200);};
try{
async function login(code=false){
 await p.fill('#email','example@example.org');
 if(code){await p.click('#submit');await p.locator('#secret').fill('123456')}else{await p.click('#change');await p.fill('#secret','test')}
 await p.click('#submit');
 if(mfa){await p.locator('#secretLabel span').filter({hasText:'Authenticator code'}).waitFor();assert(await p.isHidden('#station'));await p.fill('#secret','123456');await p.click('#submit')}
 await p.waitForSelector('.tiles')
}
await p.goto('https://test.local/core.html');await shot('lock');await login(true);await shot('desk');
await button('Projects');assert.equal(await p.locator('.row').count(),seed.works.length);
await button('+ Add project');await label('GitHub repository').fill('https://github.com/test/test');
await button('Fill from GitHub');
await p.locator('#warning').filter({hasText:'Review the details before publishing.'}).waitFor();
assert.equal(await label('Project title').inputValue(),'Test');
await label('Drop a cover').setInputFiles('docs/art/covers/notice.webp');
await label('What problem').fill('Question?');await label('How it works').fill('Details');
// Wait for the committed revision to render before the next action.
const revisionReady=n=>p.locator('#version').filter({hasText:'R'+String(n).padStart(3,'0')+' '}).waitFor();
const publishButton=async name=>{const next=hist.length+1;await button(name);await revisionReady(next)};
const save=async(publishes=true)=>{
 const next=hist.length+1;
 assert.deepEqual(await p.locator('#fields :invalid').evaluateAll(els=>els.map(e=>e.labels?.[0]?.firstChild?.textContent)),[]);await p.click('#save');await p.locator('#drawer').waitFor({state:'hidden'});if(publishes)await revisionReady(next)};
await save();assert.equal(live().payload.works.length,seed.works.length+1);
await publishButton('Hide');assert.equal(live().payload.works.length,seed.works.length);await publishButton('Show');
await p.setViewportSize({width:390,height:844});await shot('works');
await button('Soundscape');await button('+ Add track');
await label('Track title').fill('Audio sample');await label('Artist').fill('Artist');
await label('Credit or mention').fill('Used with permission');await label('Drop audio').setInputFiles('docs/audio/digitaldeath.mp3');
await p.waitForSelector('.drop canvas:visible');await shot('audio');await save();
assert.equal(live().payload.playlist.length,4);assert.equal(files.size,2);
await button('Q&A');await button('Edit');await label('Reply').fill('Test reply');await save();
await button('Settings');await button('Edit settings');await label('Page title').fill('New portfolio');await save();
await button('Set up authenticator');await p.locator('#fields input[autocomplete=one-time-code]').fill('123456');await save(false);assert(mfa);console.log('MFA enrollment OK');
await p.reload();await login();console.log('password + second factor OK');await button('System');await publishButton('Restore');assert.equal(live().payload.settings.title,seed.settings.title);
console.log('Core OK',hist.length,files.size);
// Inspect the actual closed root only in this isolated test page.
await p.addInitScript(()=>{
 const attach=Element.prototype.attachShadow;
 Element.prototype.attachShadow=function(init){
  const root=attach.call(this,init);
  if(this.id==='ownerHost')window.testCore=root;
  return root
 }
});
await p.goto('https://test.local/index.html');await p.click('#silent');await p.click('#skip');await p.waitForTimeout(800);
await p.waitForSelector('#selector button',{state:'attached'});
assert.equal(await p.locator('#selector button').count(),seed.works.length+1);
assert.equal(await p.evaluate(()=>typeof mercuryFlight),'function');
assert.equal(await p.evaluate(()=>typeof skyMotion),'function');
await p.evaluate(()=>voyage.go(4.22,true));
await p.waitForFunction(()=>Math.abs(voyage.position-4.22)<.01);
await p.emulateMedia({reducedMotion:'no-preference'});
const pixels=p.locator('#newPixels[d]');
const settled=()=>pixels.waitFor({state:'detached'});
const sweep=async()=>{await pixels.waitFor({state:'attached'});await settled()};
const enterOwner=async()=>{
 await p.click('#jump');await p.click('#north');
 await p.waitForSelector('#owner[open] #ownerHost:not([inert])');
 assert(await p.evaluate(()=>!testCore.host.shadowRoot&&!testCore.getElementById('email').value&&testCore.getElementById('station').hidden))
};
const resumed=async()=>{
 await p.waitForSelector('#owner',{state:'hidden'});
 assert.equal(p.url(),'https://test.local/index.html');
 assert(await p.evaluate(()=>!testCore.host.isConnected&&!testCore.getElementById('email')?.value&&pausedAt===null&&Math.abs(voyage.position-4.22)<.01&&window.sameDocument))
};
const unlock=async()=>{
 const submit=async(id,value)=>p.evaluate(([id,value])=>{
  testCore.getElementById(id).value=value;testCore.getElementById('submit').click()
 },[id,value]);
 await submit('email','example@example.org');
 await p.waitForFunction(()=>!testCore.getElementById('secretLabel').hidden);
 await submit('secret','12345678');
 await p.waitForFunction(()=>testCore.querySelector('#secretLabel span').textContent==='Authenticator code');
 assert(await p.evaluate(()=>testCore.getElementById('station').hidden));
 await submit('secret','123456');
 await p.waitForFunction(()=>testCore.querySelector('.tiles')!==null)
};
const nav=name=>p.evaluate(name=>Array.from(testCore.querySelectorAll('#nav button')).find(b=>b.textContent===name).click(),name);
await p.evaluate(()=>{
 window.sameDocument=true;
 const path=document.getElementById('newPixels');
 new MutationObserver(()=>{
  if(path.getAttribute('d')?.startsWith('M0 0h'+innerWidth+'v'))window.fromTop=true
 }).observe(path,{attributes:true})
});
let releaseCore;
holdCore=new Promise(resolve=>releaseCore=resolve);
await p.click('#jump');await p.click('#north');
await p.goBack();
await p.waitForFunction(()=>pausedAt===null&&!document.getElementById('menu').open);
releaseCore();
await resumed();
await p.click('#jump');await p.click('#north');
await pixels.waitFor({state:'attached'});
const frozen=await p.evaluate(()=>sceneNow());
await p.setViewportSize({width:390,height:800});await settled();
assert.equal(await p.evaluate(()=>sceneNow()),frozen);
assert(!await p.evaluate(()=>window.fromTop));
await unlock();assert.equal(await pixels.count(),0);
await nav('Projects');await sweep();
await nav('Projects');assert.equal(await pixels.count(),0);
await nav('Analytics');await pixels.waitFor({state:'attached'});await nav('Settings');
await settled();assert.equal(await p.evaluate(()=>testCore.getElementById('title').textContent),'Settings');
await p.evaluate(()=>{window.fromTop=false;testCore.querySelector('header a').click()});
await p.waitForFunction(()=>window.fromTop);await resumed();
console.log('Same-document star, MFA, tabs, reverse Exit and scene resume OK');
await p.goForward();await resumed();
await enterOwner();await p.goBack();await resumed();
await p.emulateMedia({reducedMotion:'reduce'});
await enterOwner();await unlock();await nav('Sign out');await resumed();
await p.waitForFunction(()=>!history.state?.owner);
await enterOwner();await unlock();
await nav('Overview');assert.equal(await pixels.count(),0);
await p.evaluate(()=>{Date.now=()=>new Date().getTime()+31*60000;document.dispatchEvent(new Event('visibilitychange'))});
await resumed();
console.log('Forward, browser Back, reduced motion and idle lock OK');
assert.equal(errors.length,0);console.log('Public OK');
}catch(e){console.error(e,await p.locator('#warning').textContent({timeout:100}).catch(()=>''));await shot('err');process.exitCode=1}finally{await b.close()}
})()
