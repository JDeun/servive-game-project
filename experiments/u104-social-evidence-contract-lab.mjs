// U104 isolated research; authored baseline, no upstream code/dependencies.
export function runU104(){
 const copy=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),need=(v,m)=>{if(!v)throw Error(m)};
 const actors=["A","B","C","D"],hasActor=a=>actors.includes(a),edgeKey=(a,b)=>a+"->"+b,clamp=x=>Math.max(-10,Math.min(10,x));
 const init=()=>({format:"u104-1",now:0,claims:[],receipts:[],corrections:[],outcomes:[],edges:{},promises:[],water:{A:2,B:0,C:0,D:0}});
 const edge=(s,a,b)=>s.edges[edgeKey(a,b)]??{information:0,reliability:0,affinity:0};
 const seen=(s,a,id)=>s.receipts.some(r=>r.actor===a&&r.claim===id);
 const claim=(s,id)=>s.claims.find(c=>c.id===id);
 const tick=(s,t)=>{need(Number.isSafeInteger(t)&&t>=s.now,"time reversal");s.now=t;};
 function receive(s,actor,id,from,t){
  need(hasActor(actor)&&hasActor(from)&&claim(s,id),"bad receipt");
  need(seen(s,from,id),"sender did not receive");
  tick(s,t);if(actor===from)return false;
  if(s.receipts.some(r=>r.actor===actor&&r.claim===id&&r.from===from))return false;
  s.receipts.push({actor,claim:id,from,at:t});return true;
 }
 function publish(s,{id,author,key,value,origin,at,kind="report"}){
  need(hasActor(author)&&typeof id==="string"&&!claim(s,id)&&typeof key==="string"&&typeof value==="boolean"&&typeof origin==="string","bad claim");
  need(["report","direct"].includes(kind),"claim kind");
  // Only the fixture author creates a claim. Same root/scope is one evidence source,
  // even if multiple relays or rephrasings are logged.
  const existing=s.claims.find(c=>c.origin===origin&&c.key===key);
  need(!existing||(existing.value===value&&existing.author===author),"origin reused with incompatible claim");
  tick(s,at);s.claims.push({id,author,key,value,origin,at,kind});
  s.receipts.push({actor:author,claim:id,from:author,at});
 }
 function correct(s,{actor,oldId,newId,accept,at}){
  const a=claim(s,oldId),b=claim(s,newId);
  need(a&&b&&seen(s,actor,oldId)&&seen(s,actor,newId)&&a.key===b.key&&oldId!==newId&&b.at>=a.at&&a.origin!==b.origin,"correction requires received matching scope");
  tick(s,at);if(s.corrections.some(x=>x.actor===actor&&x.oldOrigin===a.origin&&x.newOrigin===b.origin&&x.key===a.key))return false;
  s.corrections.push({actor,oldOrigin:a.origin,newOrigin:b.origin,key:a.key,accept:!!accept,at});return true;
 }
 function view(s,actor,key){
  need(hasActor(actor),"unknown actor");
  const superseded=new Set(s.corrections.filter(x=>x.actor===actor&&x.key===key&&x.accept).map(x=>x.oldOrigin));
  const evidence=new Map();
  for(const r of s.receipts.filter(x=>x.actor===actor)){
   const c=claim(s,r.claim);if(c.key!==key||superseded.has(c.origin))continue;
   const weight=r.from===actor&&c.kind==="direct"?100:Math.max(1,Math.min(99,50+5*edge(s,actor,r.from).information));
   const current=evidence.get(c.origin);
   if(!current||weight>current.weight)evidence.set(c.origin,{origin:c.origin,value:c.value,weight});
  }
  const records=[...evidence.values()].sort((a,b)=>a.origin<b.origin?-1:a.origin>b.origin?1:0);
  const yes=records.filter(x=>x.value).length,no=records.filter(x=>!x.value).length;
  return {key,status:yes&&no?"conflict":yes?"reported_true":no?"reported_false":"unknown",roots:records};
 }
 function outcome(s,{id,observer,target,kind,at}){
  need(hasActor(observer)&&hasActor(target)&&observer!==target&&["verified_report","contradicted_report","help_received","commitment_kept","external_block","confirmed_breach","refused_request"].includes(kind),"bad outcome");
  tick(s,at);const prior=s.outcomes.find(e=>e.id===id&&e.observer===observer);
  if(prior){need(prior.target===target&&prior.kind===kind,"conflicting replay");return false;}
  s.outcomes.push({id,observer,target,kind,at});const k=edgeKey(observer,target),e={...edge(s,observer,target)};
  if(kind==="verified_report")e.information=clamp(e.information+1);
  if(kind==="contradicted_report")e.information=clamp(e.information-1);
  if(kind==="help_received")e.affinity=clamp(e.affinity+2);
  if(kind==="commitment_kept")e.reliability=clamp(e.reliability+2);
  if(kind==="confirmed_breach")e.reliability=clamp(e.reliability-2);
  s.edges[k]=e;return true;
 }
 function promise(s,{id,from,to,at}){need(hasActor(from)&&hasActor(to)&&from!==to&&!s.promises.some(p=>p.id===id),"promise");tick(s,at);s.promises.push({id,from,to,state:"agreed"});}
 function resolve(s,id,result,at){
  need(["delivered","external_block","withdrawn","confirmed_breach"].includes(result),"result");tick(s,at);
  const p=s.promises.find(p=>p.id===id);need(p,"unknown promise");if(p.state!=="agreed"){need(p.state===result,"conflicting resolution");return false;}
  if(result==="delivered"){need(s.water[p.from]>=1,"no water");s.water[p.from]--;s.water[p.to]++;outcome(s,{id:"promise:"+id,observer:p.to,target:p.from,kind:"commitment_kept",at});}
  else if(result==="external_block"||result==="confirmed_breach")outcome(s,{id:"promise:"+id,observer:p.to,target:p.from,kind:result,at});
  p.state=result;return true;
 }
 const decide=(v)=>v.status==="reported_true"?"seek":v.status==="reported_false"?"alternative":"verify";
 const save=s=>JSON.stringify(s);
 function restore(raw){const s=JSON.parse(raw);need(s.format==="u104-1"&&Number.isSafeInteger(s.now)&&s.now>=0,"format");need(new Set(s.claims.map(c=>c.id)).size===s.claims.length,"duplicate claims");for(const r of s.receipts)need(claim(s,r.claim)&&hasActor(r.actor)&&hasActor(r.from)&&r.at<=s.now,"receipt ref");for(const c of s.corrections)need(s.claims.some(x=>x.origin===c.oldOrigin&&x.key===c.key)&&s.claims.some(x=>x.origin===c.newOrigin&&x.key===c.key),"correction ref");need(actors.every(a=>Number.isSafeInteger(s.water[a])&&s.water[a]>=0)&&Object.values(s.water).reduce((a,b)=>a+b,0)===2,"resource invariant");return s;}
 const tests=[];const test=(id,fn)=>{try{tests.push({id,status:"pass",details:fn()??{}})}catch(e){tests.push({id,status:"fail",reason:String(e)})}};
 const report=(s,id="r1",author="A",key="shop.water.available",value=true,origin="origin1",at=1,kind="report")=>publish(s,{id,author,key,value,origin,at,kind});
 const basic=()=>{const s=init();report(s);return s;};
 test("01_relay_cycle_not_independent",()=>{const s=basic();receive(s,"B","r1","A",2);receive(s,"C","r1","B",3);receive(s,"A","r1","C",4);receive(s,"B","r1","C",5);need(view(s,"B","shop.water.available").roots.length===1&&view(s,"A","shop.water.available").roots.length===1,"duplicate root");});
 test("02_rephrasing_same_origin_not_independent",()=>{const s=basic();report(s,"r2","A","shop.water.available",true,"origin1",2);receive(s,"B","r1","A",3);receive(s,"B","r2","A",4);need(view(s,"B","shop.water.available").roots.length===1,"duplicate evidence");});
 test("03_unreceived_claim_cannot_be_relayed",()=>{const s=basic();let rejected=false;try{receive(s,"D","r1","B",2)}catch(e){rejected=true}need(rejected&&view(s,"D","shop.water.available").status==="unknown","knowledge leak");});
 test("04_conflicting_independent_roots",()=>{const s=basic();report(s,"r2","C","shop.water.available",false,"origin2",2);receive(s,"B","r1","A",3);receive(s,"B","r2","C",4);const b=view(s,"B","shop.water.available");need(b.status==="conflict"&&b.roots.length===2&&decide(b)==="verify","conflict");return b;});
 test("05_correction_receipt_and_acceptance_local",()=>{const s=basic();receive(s,"B","r1","A",2);receive(s,"D","r1","A",2);report(s,"r2","A","shop.water.available",false,"origin2",3);receive(s,"B","r2","A",4);receive(s,"C","r1","A",4);receive(s,"C","r2","A",4);correct(s,{actor:"B",oldId:"r1",newId:"r2",accept:true,at:5});correct(s,{actor:"C",oldId:"r1",newId:"r2",accept:false,at:5});need(view(s,"B","shop.water.available").status==="reported_false"&&view(s,"C","shop.water.available").status==="conflict"&&view(s,"D","shop.water.available").status==="reported_true","global correction");return {B:"reported_false",C:"conflict",D:"reported_true",rawClaims:s.claims.length};});
 test("06_correction_scope_mismatch_rejected",()=>{const s=basic();report(s,"r2","A","clinic.water.available",false,"origin2",2);let rejected=false;try{correct(s,{actor:"A",oldId:"r1",newId:"r2",accept:true,at:3})}catch(e){rejected=true}need(rejected,"scope leak");});
 test("07_hidden_world_does_not_enter_view",()=>{const s=basic();receive(s,"B","r1","A",2);const a=view(s,"B","shop.water.available");const world1={stock:1},world2={stock:0};need(decide(a)==="seek"&&decide(copy(a))==="seek"&&world1.stock!==world2.stock,"hidden decision");need(view(s,"D","shop.water.available").status==="unknown","hidden actor");});
 test("08_directed_context_relationships",()=>{const s=init();outcome(s,{id:"e1",observer:"B",target:"A",kind:"help_received",at:1});outcome(s,{id:"e2",observer:"B",target:"A",kind:"contradicted_report",at:2});need(eq(edge(s,"B","A"),{information:-1,reliability:0,affinity:2})&&eq(edge(s,"A","B"),{information:0,reliability:0,affinity:0}),"edge dimensions");return edge(s,"B","A");});
 test("09_outcome_replay_no_double_effect",()=>{const s=init(),e={id:"e",observer:"B",target:"A",kind:"help_received",at:1};need(outcome(s,e)&&!outcome(s,e)&&edge(s,"B","A").affinity===2,"duplicate effect");});
 test("10_external_failure_not_breach",()=>{const s=init();promise(s,{id:"p",from:"A",to:"B",at:1});resolve(s,"p","external_block",2);need(edge(s,"B","A").reliability===0&&s.water.A===2&&s.water.B===0,"external failure punished");});
 test("11_promise_is_not_delivery_and_replay_conserves",()=>{const s=init();promise(s,{id:"p",from:"A",to:"B",at:1});need(s.water.A===2&&s.water.B===0,"early delivery");need(resolve(s,"p","delivered",3)&&!resolve(s,"p","delivered",3)&&s.water.A===1&&s.water.B===1&&edge(s,"B","A").reliability===2,"double delivery");});
 test("12_confirmed_breach_separate_from_refusal",()=>{const s=init();outcome(s,{id:"e",observer:"B",target:"A",kind:"refused_request",at:1});promise(s,{id:"p",from:"A",to:"B",at:2});resolve(s,"p","confirmed_breach",3);need(edge(s,"B","A").reliability===-2&&edge(s,"B","A").information===0&&s.water.A===2,"breach dimensions");});
 test("13_trust_weight_not_truth_override",()=>{const s=basic();for(let i=0;i<3;i++)outcome(s,{id:"e"+i,observer:"B",target:"A",kind:"verified_report",at:2+i});report(s,"r2","C","shop.water.available",false,"origin2",5);receive(s,"B","r1","A",6);receive(s,"B","r2","C",7);const b=view(s,"B","shop.water.available");need(b.status==="conflict"&&b.roots.find(x=>x.origin==="origin1").weight===65&&decide(b)==="verify","trust overrides truth");});
 test("14_save_restore_and_continue",()=>{const s=basic();receive(s,"B","r1","A",2);promise(s,{id:"p",from:"A",to:"B",at:3});const a=restore(save(s)),b=copy(s);resolve(a,"p","delivered",4);resolve(b,"p","delivered",4);need(eq(a,b)&&eq(view(a,"B","shop.water.available"),view(b,"B","shop.water.available")),"restore");});
 test("15_reject_invalid_resource_snapshot",()=>{const s=init();s.water.B=1;let rejected=false;try{restore(save(s))}catch(e){rejected=true}need(rejected,"duplicated resource");});
 return {tests,passed:tests.filter(t=>t.status==="pass").length,total:tests.length};
}
const r=runU104();
console.log(JSON.stringify(r,null,2));
if(r.passed!==r.total)process.exitCode=1;
