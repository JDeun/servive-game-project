// U102 isolated research; no product dependencies.
export function runU102(){
 const assert=(c,m)=>{if(!c)throw Error(m)},clone=x=>JSON.parse(JSON.stringify(x)),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const integer=(v,min=0)=>Number.isSafeInteger(v)&&v>=min;
 const threshold=40;
 const cmp=(a,b)=>a.at-b.at||(a.type==="threshold"?0:1)-(b.type==="threshold"?0:1)||(a.type==="threshold"&&b.type==="threshold"?a.id-b.id:0)||a.seq-b.seq;
 function makeEngine(input,mode,raw=null){
  const s=raw?JSON.parse(raw):{format:"u102-1",mode,now:0,seq:0,regions:input.regions,actors:clone(input.actors).map(x=>({...x,last:0,rev:0,low:x.energy<=threshold})),assets:clone(input.assets),queue:[],crossings:[],observations:[],checks:[],metrics:{updates:0,stale:0,scheduled:0,validThresholds:0,peakQueue:0,actorVisits:0,assetVisits:0}};
  assert(s.format==="u102-1"&&s.mode===mode,"snapshot format");
  const q=s.queue,actorIdx=Array.from({length:s.regions},()=>new Set()),assetIdx=Array.from({length:s.regions},()=>new Set());
  const regionOK=r=>integer(r)&&r<s.regions;
  const actor=id=>{assert(integer(id)&&s.actors[id]?.id===id,"actor ID");return s.actors[id];};
  const asset=id=>{assert(integer(id)&&s.assets[id]?.id===id,"asset ID");return s.assets[id];};
  const E=(x,t)=>Math.max(0,x.energy-x.rate*(t-x.last));
  for(const x of s.actors){assert(regionOK(x.region),"actor region");actorIdx[x.region].add(x.id);}
  for(const x of s.assets){assert(regionOK(x.region),"asset region");assetIdx[x.region].add(x.id);}
  function pushExisting(e){
   let i=q.length;q.push(e);
   while(i){const p=(i-1)>>1;if(cmp(q[p],e)<=0)break;q[i]=q[p];i=p;}q[i]=e;
   s.metrics.peakQueue=Math.max(s.metrics.peakQueue,q.length);
  }
  function enqueue(e){assert(integer(e.at)&&e.at>s.now,"future only");pushExisting({...e,seq:s.seq++});}
  function pop(){
   const head=q[0],tail=q.pop();
   if(q.length){let i=0;while(2*i+1<q.length){let c=2*i+1;if(c+1<q.length&&cmp(q[c+1],q[c])<0)c++;if(cmp(tail,q[c])<=0)break;q[i]=q[c];i=c;}q[i]=tail;}return head;
  }
  function predicted(x){return !x.low&&x.rate>0?x.last+Math.ceil((x.energy-threshold)/x.rate):null;}
  function schedule(x){
   if(mode!=="event")return;const at=predicted(x);
   if(at!==null){assert(at>s.now,"prediction not future");enqueue({type:"threshold",id:x.id,at,rev:x.rev});s.metrics.scheduled++;}
  }
  if(!raw){for(const e of input.events)enqueue(e);for(const x of s.actors)schedule(x);}
  function validate(){
   assert(integer(s.now)&&integer(s.seq)&&integer(s.regions,1),"clock");
   assert(s.actors.every((x,i)=>x.id===i&&integer(x.energy)&&integer(x.rate)&&integer(x.last)&&x.last<=s.now&&integer(x.rev)&&x.low===(E(x,s.now)<=threshold)),"actor state");
   assert(s.assets.every((x,i)=>x.id===i&&integer(x.charge)&&integer(x.revision)&&typeof x.origin==="string"),"asset state");
   const seen=new Set(),valid=new Map();
   for(let i=0;i<q.length;i++){
    const e=q[i];assert(integer(e.at)&&e.at>s.now&&integer(e.seq)&&e.seq<s.seq&&!seen.has(e.seq),"pending event");
    seen.add(e.seq);if(i)assert(cmp(q[(i-1)>>1],e)<=0,"heap order");
    if(e.type==="threshold"){
     const x=actor(e.id);assert(integer(e.rev)&&e.rev<=x.rev,"prediction revision");
     if(e.rev===x.rev){assert(e.at===predicted(x),"prediction time");valid.set(x.id,(valid.get(x.id)||0)+1);}
    }
   }
   if(mode==="event")for(const x of s.actors)assert((valid.get(x.id)||0)===(predicted(x)===null?0:1),"missing or duplicate valid prediction");
   for(let r=0;r<s.regions;r++){
    const a=s.actors.filter(x=>x.region===r).map(x=>x.id).sort((a,b)=>a-b),b=s.assets.filter(x=>x.region===r).map(x=>x.id).sort((a,b)=>a-b);
    assert(equal(a,[...actorIdx[r]].sort((a,b)=>a-b))&&equal(b,[...assetIdx[r]].sort((a,b)=>a-b)),"region index");
   }
  }
  validate();
  function materialize(x,t){
   if(x.last===t)return;
   assert(t>x.last,"time reversal");
   x.energy=E(x,t);x.last=t;s.metrics.updates++;
  }
  function crossing(x){
   assert(!x.low&&x.energy<=threshold,"bad crossing");
   x.low=true;s.crossings.push([s.now,x.id]);
   if(x.id===0)return true;return false;
  }
  function currentRegion(r,count){
   const ids=(rows,index,k)=>{
    if(mode==="event"){if(count)s.metrics[k]+=index[r].size;return [...index[r]].sort((a,b)=>a-b);}
    if(count)s.metrics[k]+=rows.length;return rows.filter(x=>x.region===r).map(x=>x.id);
   };
   return {region:r,actors:ids(s.actors,actorIdx,"actorVisits"),assets:ids(s.assets,assetIdx,"assetVisits")};
  }
  function changeRegion(x,r,index){
   assert(regionOK(r),"destination region");
   assert(index[x.region].delete(x.id),"index old membership");x.region=r;index[r].add(x.id);
  }
  function external(e){
   if(e.type==="assetMove"){const x=asset(e.id);changeRegion(x,e.value,assetIdx);x.revision++;return;}
   const x=actor(e.id);
   if(mode==="event"){materialize(x,s.now);assert(x.low===(x.energy<=threshold),"missed threshold");}
   if(e.type==="rate"||e.type==="restore"){
    if(e.type==="rate"){assert(integer(e.value),"rate");x.rate=e.value;}
    else {assert(integer(e.value),"restore");x.energy=Math.min(320,x.energy+e.value);}
    x.low=x.energy<=threshold;x.rev++;schedule(x);
   }else if(e.type==="move")changeRegion(x,e.value,actorIdx);
   else if(e.type==="observe")s.observations.push({at:s.now,id:x.id,energy:x.energy,low:x.low,...currentRegion(x.region,true)});
   else if(e.type==="check")s.checks.push([s.now,x.id,!x.low]);
   else throw Error("unknown external event");
  }
  function atTime(t){
   s.now=t;let interrupt=false;
   if(mode==="tick"){
    for(const x of s.actors){materialize(x,t);if(!x.low&&x.energy<=threshold)interrupt=crossing(x)||interrupt;}
   }
   while(q.length&&q[0].at===t){
    const e=pop();
    if(e.type==="threshold"){
     const x=actor(e.id);
     if(e.rev!==x.rev){s.metrics.stale++;continue;}
     assert(mode==="event"&&predicted(x)===t,"invalid current prediction");
     materialize(x,t);interrupt=crossing(x)||interrupt;s.metrics.validThresholds++;
    }else external(e);
   }
   return interrupt;
  }
  function advance(duration){
   assert(integer(duration,1),"positive action duration");
   const start=s.now,end=start+duration;assert(integer(end),"turn horizon");
   while(s.now<end){
    const t=mode==="tick"?s.now+1:(q.length&&q[0].at<=end?q[0].at:end);
    if(atTime(t))return {start,end:s.now,status:"interrupted",reason:"player_threshold"};
   }
   return {start,end:s.now,status:"completed"};
  }
  function projection(){
   return {now:s.now,actors:s.actors.map(x=>({id:x.id,region:x.region,energy:E(x,s.now),rate:x.rate,low:x.low,rev:x.rev})),assets:clone(s.assets),crossings:clone(s.crossings),checks:clone(s.checks),observations:clone(s.observations),active:currentRegion(s.actors[0].region,false)};
  }
  function view(){const x=s.actors[0];return {now:s.now,energy:E(x,s.now),low:x.low,...currentRegion(x.region,false)};}
  function save(){validate();return JSON.stringify(s);}
  return {advance,projection,view,save,metrics:()=>clone(s.metrics)};
 }
 const actor=(id,energy=100,rate=1,region=0)=>({id,energy,rate,region});
 const asset=(id,region,charge)=>({id,region,charge,revision:0,origin:"origin:"+id});
 const ev=(at,type,id,value=0)=>({at,type,id,value});
 const fixture=(actors,events,assets=[asset(0,0,2),asset(1,1,1)],regions=3)=>({regions,actors,assets,events});
 function pair(input,turns,expected=null){
  let t=makeEngine(input,"tick"),d=makeEngine(input,"event"),boundaries=0;
  const outcomes=[];
  for(const dur of turns){
   const before=d.save();d.view();d.view();assert(d.save()===before,"view advanced time or mutated state");
   const a=t.advance(dur),b=d.advance(dur);assert(equal(a,b),"turn outcome mismatch "+JSON.stringify([a,b]));
   assert(equal(t.projection(),d.projection()),"turn projection mismatch "+b.end);
   outcomes.push(b);const raw=d.save();d=makeEngine(input,"event",raw);
   assert(equal(t.projection(),d.projection()),"restore mismatch");boundaries++;
  }
  const p=d.projection();if(expected)expected(p,outcomes,d.metrics());
  return {outcomes,boundaries,metrics:d.metrics(),tickMetrics:t.metrics(),projection:p};
 }
 const tests=[];
 function test(id,fn){try{const r=fn();tests.push({id,status:"pass",...r});}catch(e){tests.push({id,status:"fail",reason:String(e)});}}
 const summarize=r=>({turns:r.outcomes.length,saveBoundaries:r.boundaries,stale:r.metrics.stale,thresholds:r.metrics.validThresholds});
 test("01_no_time_without_command",()=>{const x=makeEngine(fixture([actor(0,50,2)],[ev(8,"check",0)]),"event");const s=x.save();for(let i=0;i<20;i++)x.view();assert(x.save()===s&&x.view().now===0,"clock");return {turns:0,saveBoundaries:0};});
 test("02_rate_change_invalidates_prediction",()=>summarize(pair(fixture([actor(0,50,2)],[ev(2,"rate",0,1),ev(5,"check",0),ev(8,"check",0)]),[12,2],(p,o,m)=>{assert(o[0].end===8&&o[0].status==="interrupted"&&equal(p.crossings,[[8,0]])&&equal(p.checks,[[5,0,true],[8,0,false]])&&m.stale>=1,"rate invalidation");})));
 test("03_restore_invalidates_prediction",()=>summarize(pair(fixture([actor(0,50,2)],[ev(3,"restore",0,20),ev(5,"check",0),ev(15,"check",0)]),[7,10,2],(p,o,m)=>{assert(o[0].end===7&&o[1].end===15&&equal(p.crossings,[[15,0]])&&m.stale===1,"restore");})));
 test("04_same_time_threshold_precedes_recovery",()=>summarize(pair(fixture([actor(0,50,2)],[ev(5,"restore",0,20),ev(5,"check",0)]),[12,3],(p,o)=>{assert(o[0].end===5&&o[0].status==="interrupted"&&p.checks[0][2]===true&&equal(p.crossings,[[5,0]]),"same time");})));
 test("05_repeated_crossing_after_recovery",()=>summarize(pair(fixture([actor(0,50,2)],[ev(7,"restore",0,10),ev(10,"check",0)]),[15,15,2],(p,o)=>{assert(equal(p.crossings,[[5,0],[10,0]])&&o[0].end===5&&o[1].end===10,"repeat");})));
 test("06_npc_threshold_no_player_interrupt",()=>summarize(pair(fixture([actor(0,300,0),actor(1,50,2,1)],[ev(8,"check",1)]),[10],(p,o)=>{assert(o[0].status==="completed"&&equal(p.crossings,[[5,1]])&&!p.checks[0][2],"npc");})));
 test("07_same_time_npc_order",()=>summarize(pair(fixture([actor(0,300,0),actor(1,50,2,1),actor(2,45,1,2)],[ev(5,"check",2),ev(5,"check",1)]),[5],(p,o)=>{assert(equal(p.crossings,[[5,1],[5,2]])&&p.checks.every(x=>!x[2]),"tie");})));
 test("08_future_events_preserved_after_interrupt",()=>summarize(pair(fixture([actor(0,50,2)],[ev(9,"assetMove",0,1),ev(9,"observe",0)]),[12,3,2],(p,o)=>{assert(o[0].end===5&&o[1].end===8&&o[2].end===10&&p.assets[0].region===1&&p.observations[0].at===9,"future");})));
 test("09_region_depart_return_identity",()=>summarize(pair(fixture([actor(0,300,0),actor(1,100,0,1)],[ev(1,"observe",0),ev(2,"move",0,1),ev(3,"assetMove",0,1),ev(4,"observe",0),ev(5,"move",0,0),ev(6,"observe",0),ev(7,"move",0,1)]),[2,2,2,1],(p,o)=>{assert(equal(p.observations.map(x=>x.assets),[[0],[0,1],[]])&&equal(p.active.assets,[0,1])&&p.assets[0].charge===2&&p.assets[0].origin==="origin:0"&&p.assets.length===2,"region");})));
 test("10_zero_rate_then_resume",()=>summarize(pair(fixture([actor(0,50,2)],[ev(1,"rate",0,0),ev(7,"rate",0,2),ev(11,"check",0)]),[6,10,2],(p,o,m)=>{assert(equal(p.crossings,[[11,0]])&&m.stale===1&&o[1].end===11,"zero");})));
 test("11_initial_low_can_recover",()=>summarize(pair(fixture([actor(0,39,1)],[ev(2,"restore",0,8)]),[3,10],(p,o)=>{assert(equal(p.crossings,[[7,0]])&&o[0].status==="completed"&&o[1].end===7,"initial low");})));
 test("12_missing_prediction_restore_rejected",()=>{const input=fixture([actor(0,50,2)],[]),a=makeEngine(input,"event"),s=JSON.parse(a.save());s.queue=[];let rejected=false;try{makeEngine(input,"event",JSON.stringify(s));}catch(e){rejected=String(e).includes("prediction");}assert(rejected,"missing prediction accepted");return {negative:true};});
 function randomWorld(n,h,seed){
  let r=seed>>>0;const rand=()=>r=(Math.imul(r,1664525)+1013904223)>>>0;
  const actors=Array.from({length:n},(_,id)=>actor(id,50+rand()%251,rand()%5,id%20));
  const assets=Array.from({length:n*2},(_,id)=>asset(id,id%20,rand()%4));
  const events=[];
  for(let i=0;i<n;i++){for(const type of ["rate","restore","move","observe","check"]){events.push(ev(1+rand()%h,type,i,type==="rate"?rand()%5:type==="restore"?20+rand()%120:rand()%20));}}
  for(let i=0;i<n;i++)events.push(ev(1+rand()%h,"assetMove",i,rand()%20));
  events.sort((a,b)=>a.at-b.at);
  return fixture(actors,events,assets,20);
 }
 function workload(n,h,seed){
  const input=randomWorld(n,h,seed),t=makeEngine(input,"tick");let d=makeEngine(input,"event"),now=0,turns=0,saves=0;
  while(now<h){
   const duration=Math.min(31+turns%37,h-now),a=t.advance(duration),b=d.advance(duration);
   assert(equal(a,b)&&equal(t.projection(),d.projection()),"scale mismatch "+n+"/"+seed+"/"+now);
   now=b.end;turns++;
   if(turns%7===0||now===h){d=makeEngine(input,"event",d.save());assert(equal(t.projection(),d.projection()),"scale restore");saves++;}
  }
  const a=t.metrics(),b=d.metrics();
  return {actors:n,assets:n*2,regions:20,minutes:h,externalEvents:input.events.length,seed,turns,saveBoundaries:saves,crossings:d.projection().crossings.length,tickUpdates:a.updates,eventUpdates:b.updates,tickActorVisits:a.actorVisits,indexActorVisits:b.actorVisits,tickAssetVisits:a.assetVisits,indexAssetVisits:b.assetVisits,scheduled:b.scheduled,stale:b.stale,validThresholds:b.validThresholds,peakQueue:b.peakQueue,identical:true};
 }
 const scales=[];
 test("13_generated_worlds",()=>{for(const [n,h,seed] of [[100,1440,19],[1000,1440,23],[100,1440,42]])scales.push(workload(n,h,seed));return {worlds:scales.length,turns:scales.reduce((s,x)=>s+x.turns,0),saveBoundaries:scales.reduce((s,x)=>s+x.saveBoundaries,0)};});
 return {tests,scales,passed:tests.filter(t=>t.status==="pass").length,total:tests.length,turns:tests.reduce((s,t)=>s+(t.turns||0),0),saveBoundaries:tests.reduce((s,t)=>s+(t.saveBoundaries||0),0)};
}
const report=runU102();
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
