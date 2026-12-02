// U151 bounded browser preflight. No participant data, external network or product edits.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
const here=dirname(fileURLToPath(import.meta.url));
const opts={};
for(let i=2;i<process.argv.length;i+=2){
 assert(['--playwright','--browser','--output','--previews','--port'].includes(process.argv[i])&&process.argv[i+1],'usage: node verify-review.mjs --playwright MODULE --browser EXECUTABLE --output JSON --previews DIRECTORY [--port 4186]');
 opts[process.argv[i]]=process.argv[i+1];
}
assert.equal(Number(process.versions.node.split('.')[0]),22,'use Node major22');
for(const k of ['--playwright','--browser','--output','--previews'])assert(opts[k],k+' required');
const port=Number(opts['--port']??4186);
assert(Number.isInteger(port)&&port>1024&&port<65536,'invalid test port');
const origin='http://127.0.0.1:'+port,url=origin+'/review/index.html';
const output=resolve(opts['--output']),previews=resolve(opts['--previews']);
assert(!existsSync(output),'refusing to overwrite existing result; preserve failures with another output filename');
const sha=b=>createHash('sha256').update(b).digest('hex');
const fingerprint=p=>{const b=readFileSync(p);return {bytes:b.length,sha256:sha(b),gitBlob:createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')};};
const scene=JSON.parse(readFileSync(join(here,'scene.json'),'utf8'));
const playwrightPackage=JSON.parse(readFileSync(join(dirname(resolve(opts['--playwright'])),'package.json'),'utf8')).version;
const sourcePaths=['index.html','review.css','review.mjs','server.mjs','scene.json','signal.wav','assets/style-a.png','assets/style-b.png','assets/style-c.png','verify-review.mjs'];
const sourcePins=sourcePaths.map(p=>({path:p,...fingerprint(join(here,p))}));
const startedUtc=new Date().toISOString(),checks=[],screenshots=[];
let server,browser,context,error=null,serverLog='',browserVersion=null;
const pageErrors=[],consoleErrors=[],externalRequests=[],storageWrites=[],failedRequests=[];
const check=(name,value,details={})=>{checks.push({name,pass:Boolean(value),...details});assert(value,name);};
const shared=page=>page.evaluate(()=>Object.fromEntries(['shared-information','location','clock','thought','sound-caption'].map(id=>[id,document.getElementById(id).textContent])));
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let currentShared,renderedSize;
async function loaded(page,id){
 await page.waitForFunction(v=>{const s=document.getElementById('scene'),i=document.getElementById('scene-image');return s?.dataset.variant===v&&s.getAttribute('aria-busy')==='false'&&i.complete&&i.naturalWidth>0;},id);
}
async function auditPage(page){
 page.on('pageerror',e=>pageErrors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});
 page.on('requestfailed',r=>failedRequests.push({path:new URL(r.url()).pathname,error:r.failure()?.errorText}));
 await page.exposeBinding('__u151StorageWrite',(_,type)=>storageWrites.push(type));
 await page.addInitScript(()=>{
  window.__u151Audio={playRequests:0,playingEvents:0,pauseEvents:0};
  for(const type of ['setItem','removeItem','clear']){
   const original=Storage.prototype[type];
   Storage.prototype[type]=function(...args){window.__u151StorageWrite(type);return original.apply(this,args);};
  }
  const original=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(...args){window.__u151Audio.playRequests++;return original.apply(this,args);};
  document.addEventListener('playing',()=>window.__u151Audio.playingEvents++,true);
  document.addEventListener('pause',()=>window.__u151Audio.pauseEvents++,true);
 });
}
try{
 const {chromium}=await import(pathToFileURL(resolve(opts['--playwright'])).href);
 server=spawn(process.execPath,[join(here,'server.mjs')],{env:{...process.env,U151_PORT:String(port)},stdio:['ignore','pipe','pipe']});
 server.stdout.on('data',x=>serverLog+=x);server.stderr.on('data',x=>serverLog+=x);
 let ready=false;
 for(let i=0;i<80;i++){
  if(server.exitCode!==null)throw Error('review server exited: '+serverLog);
  try{ready=(await fetch(url)).ok;}catch{}
  if(ready)break;
  await new Promise(r=>setTimeout(r,100));
 }
 check('local review server starts',ready);
 const outside=await fetch(origin+'/package.json'),post=await fetch(url,{method:'POST',body:'test'}),head=await fetch(url,{method:'HEAD'});
 check('server rejects non-allowlisted path and writes',outside.status===404&&post.status===405&&post.headers.get('allow')==='GET, HEAD'&&head.status===200&&await head.text()==='',{outsideStatus:outside.status,postStatus:post.status,headStatus:head.status});
 browser=await chromium.launch({headless:true,executablePath:resolve(opts['--browser']),args:['--no-sandbox']});
 browserVersion=browser.version();
 context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
 await context.route('**/*',route=>{
  const address=new URL(route.request().url());
  if(address.origin!==origin){externalRequests.push(route.request().url());return route.abort();}
  return route.continue();
 });
 const page=await context.newPage();await auditPage(page);
 await page.goto(url);await loaded(page,'a');
 currentShared=await shared(page);
 const expectedStrings=[
  ...scene.participant.facts.flatMap(f=>[f.text,f.source,f.observedAt]),
  scene.participant.title,scene.participant.report.text,scene.participant.report.source,
  scene.participant.report.attributedOriginalSource,scene.participant.report.claimedOriginalTime,
  scene.participant.report.receivedAt,scene.participant.report.currentStatus,scene.participant.readingNote
 ];
 check('complete authored facts, source and timestamps are present',expectedStrings.every(s=>currentShared['shared-information'].includes(s))&&currentShared.location===scene.participant.locationLabel&&currentShared.clock===scene.participant.clockLabel&&currentShared.thought===scene.participant.subjective.text&&currentShared['sound-caption']===scene.participant.soundCaption);
 check('default sound is off with no play request',await page.evaluate(()=>{const a=document.getElementById('signal');return !document.getElementById('sound-enabled').checked&&document.getElementById('play-sound').disabled&&a.paused&&!a.autoplay&&!a.loop&&a.currentTime===0&&window.__u151Audio.playRequests===0;}));
 const imageDetails=[];
 for(const v of scene.variants){
  await page.locator('#variant-controls button[data-variant="'+v.id+'"]').click();await loaded(page,v.id);
  const detail=await page.locator('#scene-image').evaluate(i=>({src:new URL(i.src).pathname,width:i.naturalWidth,height:i.naturalHeight,alt:i.alt}));
  imageDetails.push({id:v.id,...detail});
  assert(detail.width===1672&&detail.height===941&&detail.src==='/review/'+v.file&&detail.alt===scene.participant.imageAlt,'image source/dimensions/alt '+v.id);
  assert(exact(await shared(page),currentShared),'shared information changed '+v.id);
 }
 check('three original images load with identical full shared information',true,{images:imageDetails,sharedInformationSha256:sha(JSON.stringify(currentShared))});
 const b=page.locator('#variant-controls button[data-variant="b"]');await b.focus();await page.keyboard.press('Enter');await loaded(page,'b');
 const enter=await b.evaluate(el=>document.activeElement===el&&el.getAttribute('aria-pressed')==='true');
 await page.keyboard.press('Tab');await page.keyboard.press('Space');await loaded(page,'c');
 const keyboard=await page.evaluate(()=>document.activeElement?.dataset.variant==='c'&&document.querySelectorAll('#variant-controls [aria-pressed="true"]').length===1&&document.querySelector('#variant-controls [aria-pressed="true"]').dataset.variant==='c');
 check('keyboard Enter/Tab/Space retain focus and singular pressed state',enter&&keyboard);
 await page.locator('#sound-enabled').check();
 check('sound opt-in alone does not autoplay',await page.evaluate(()=>!document.getElementById('play-sound').disabled&&document.getElementById('signal').paused&&window.__u151Audio.playRequests===0));
 await page.locator('#play-sound').click();
 await page.waitForFunction(()=>window.__u151Audio.playingEvents>=1&&!document.getElementById('signal').paused);
 await page.locator('#stop-sound').click();
 check('explicit playback and stop operate in browser',await page.evaluate(()=>{const a=document.getElementById('signal');return window.__u151Audio.playRequests===1&&window.__u151Audio.playingEvents>=1&&a.paused&&a.currentTime===0&&document.getElementById('stop-sound').disabled;}));
 await page.locator('#play-sound').click();
 await page.waitForFunction(()=>window.__u151Audio.playingEvents>=2&&!document.getElementById('signal').paused);
 await page.locator('#sound-enabled').uncheck();
 check('muting stops playback and preserves all shared information',await page.evaluate(()=>document.getElementById('signal').paused&&document.getElementById('signal').currentTime===0&&document.getElementById('play-sound').disabled)&&exact(await shared(page),currentShared));
 const observedOrders=[];
 for(const order of ['abc','bca','cab','acb','cba','bac']){
  await page.goto(url+'?order='+order);await loaded(page,order[0]);
  const actual=await page.locator('#variant-controls button').evaluateAll(bs=>bs.map(b=>b.dataset.variant).join(''));
  assert.equal(actual,order);assert(exact(await shared(page),currentShared));
  observedOrders.push({requested:order,buttons:actual,firstImage:order[0]});
 }
 check('six preassigned orders start with the specified first style',true,{orders:observedOrders});
 await page.goto(url+'?order=not-a-valid-order');await loaded(page,'a');
 check('invalid order safely uses default ABC',await page.locator('#variant-controls button').evaluateAll(bs=>bs.map(b=>b.dataset.variant).join(''))==='abc');
 mkdirSync(previews,{recursive:true});
 const viewportRows=[];
 for(const vp of [{width:1280,height:900},{width:390,height:844},{width:320,height:800}]){
  await page.setViewportSize(vp);
  const result=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,sceneImageVisible:document.getElementById('scene-image').getBoundingClientRect().width>0}));
  assert(result.scrollWidth<=result.width&&result.sceneImageVisible);
  assert(exact(await shared(page),currentShared));
  viewportRows.push({...vp,...result});
  if(vp.width===1280||vp.width===390){
   const name=vp.width===1280?'review-desktop.png':'review-mobile.png',file=join(previews,name);
   await page.screenshot({path:file,fullPage:true});screenshots.push({path:'previews/'+name,...fingerprint(file),viewport:vp});
  }
 }
 check('desktop and two small viewports have no horizontal overflow',true,{viewports:viewportRows});
 await page.emulateMedia({reducedMotion:'reduce'});
 const reduced=await page.evaluate(()=>({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,animations:document.getAnimations().length,allDurationsZero:[...document.querySelectorAll('*')].every(el=>{const s=getComputedStyle(el);return s.animationDuration.split(',').every(d=>parseFloat(d)===0)&&s.transitionDuration.split(',').every(d=>parseFloat(d)===0);})}));
 check('reduced-motion mode remains static with identical information',reduced.matches&&reduced.animations===0&&reduced.allDurationsZero&&exact(await shared(page),currentShared),reduced);
 const board=await context.newPage();await auditPage(board);await board.setViewportSize({width:1920,height:620});
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 await board.setContent('<!doctype html><html lang="ko"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#f4f3ed;color:#263c37;font-family:system-ui,sans-serif;padding:30px}header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:22px}h1{margin:0;font-size:28px}header p{font-size:14px}main{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}figure{margin:0;background:#fff;border:1px solid #cfd8ca;border-radius:6px;overflow:hidden}figcaption{padding:15px 18px;font-size:19px;font-weight:600}img{width:100%;height:auto;display:block}footer{margin-top:20px;font-size:14px;line-height:1.6}</style><header><h1>ART02 · 같은 장면의 세 표현 표본</h1><p>제작자 검토용 · 참가자의 첫 응답 이후에만 공개</p></header><main>'+scene.variants.map(v=>'<figure><figcaption>'+escape(v.label)+'</figcaption><img alt="'+escape(scene.participant.imageAlt)+'" src="'+origin+'/review/'+v.file+'"></figure>').join('')+'</main><footer>직접 관측: 17:18 실내등 꺼짐·난방 중단. 전언: 18:00 이후 복구를 시도한다는 내용, 완료 미확인.<br>그림의 미세 윤곽·명도 차이는 남아 있습니다. 선호·분위기를 정보 이해와 분리해 검토합니다.</footer></html>');
 await board.waitForFunction(()=>[...document.images].length===3&&[...document.images].every(i=>i.complete&&i.naturalWidth===1672&&i.naturalHeight===941));
 const boardFile=join(previews,'style-board.png');await board.screenshot({path:boardFile,fullPage:true});screenshots.push({path:'previews/style-board.png',...fingerprint(boardFile),viewport:{width:1920,height:620},purpose:'owner comparison; original images rendered unchanged; show after first participant response'});
 check('owner comparison board renders all three original assets',true);
 check('no page errors, external requests or storage API writes',pageErrors.length===0&&consoleErrors.length===0&&externalRequests.length===0&&storageWrites.length===0&&failedRequests.length===0,{pageErrors,consoleErrors,externalRequests,storageWrites,failedRequests});
 for(const p of sourcePins)assert.equal(fingerprint(join(here,p.path)).sha256,p.sha256,'source changed during verification: '+p.path);
 check('all source files remain unchanged during verification',true);
}catch(e){error={name:e.name,message:e.message,stack:e.stack};}
finally{
 if(context)await context.close();
 if(browser)await browser.close();
 if(server){server.kill();await new Promise(r=>{if(server.exitCode!==null)r();else{server.once('exit',r);setTimeout(r,2000);}});}
 const report={study:'U151-browser-preflight',version:'u151-browser-preflight-v1',baselineCommit:scene.baselineCommit,startedUtc,endedUtc:new Date().toISOString(),status:error?'failed':'passed',runtime:{node:process.version,platform:process.platform,arch:process.arch,playwrightPackage,browserVersion,browser:'Chromium headless_shell1194 supplied executable',audioEvidence:'HTMLMediaElement play/playing/pause browser events only; physical listening not performed'},actualParticipants:0,humanObservationRecords:0,checks:{passed:checks.filter(c=>c.pass).length,total:checks.length,rows:checks},sourcePins,screenshots,observed:{pageErrors,consoleErrors,externalRequests,storageWrites,failedRequests},error,limitations:['Synthetic browser interaction and rendering are not human comprehension, preference, emotional response or assistive-technology evaluation.','A390pxviewport is not a real mobile device/touch/WebKit measurement.','Audio events establish software playback state, not physical loudness, audibility or comfort.','Same text/caption and coarse scene references do not establish perfectly controlled image geometry, luminance or causal style effects.','No product Core integration, human production-cost measurement, final rights sign-off or U21 release.']};
 mkdirSync(dirname(output),{recursive:true});writeFileSync(output,JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({status:report.status,passed:report.checks.passed,total:report.checks.total,output,screenshots:screenshots.map(s=>s.path),error:error?.message??null},null,2));
 if(error)process.exitCode=1;
}

