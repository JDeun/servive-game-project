// U106 independent research; no external or product dependencies.
export function runU106(){
 const clone=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),check=(v,m)=>{if(!v)throw Error(m)};
 const order={hazard:0,withdraw:0,terminal:0,request:1,relay:1,correct:1,complete:2,decide:3};
 const compare=(a,b)=>a.at-b.at||order[a.type]-order[b.type]||a.seq-b.seq;
 const actorIds=["P","A","B","C","D"];
 const binding={id:"run-u106",region:"region-A",mapVersion:"map-v1",scenario:"shared-water",seed:19};
 const edge=(s,a,b)=>s.edges.find(e=>e.from===a&&e.to===b);
 const person=(s,id)=>{const a=s.actors.find(x=>x.id===id);check(a,"unknown actor");return a;};
 const claim=(s,id)=>s.claims.find(x=>x.id===id);
 const received=(s,id,c)=>s.receipts.some(r=>r.actor===id&&r.claim===c);
 function report(s,id,author,value,at,kind="report"){
  check(!claim(s,id),"claim duplicate");s.claims.push({id,origin:id,author,scope:"shop.stock",value,at,kind});
  s.receipts.push({actor:author,claim:id,from:author,at});
 }
 function relay(s,e){
  if(!claim(s,e.claim)||!received(s,e.from,e.claim)){return "unreceived_or_absent";}
  if(s.receipts.some(r=>r.actor===e.to&&r.claim===e.claim&&r.from===e.from))return "duplicate_receipt";
  s.receipts.push({actor:e.to,claim:e.claim,from:e.from,at:s.now});return "received";
 }
 function belief(s,id){
  const removed=new Set(s.corrections.filter(x=>x.actor===id).map(x=>x.old));
  const roots=new Map();
  // A direct, current observation of this mutable scope can age out earlier
  // reports for this observer only. Raw receipts remain as historical evidence.
  const own=s.receipts.filter(r=>r.actor===id&&r.from===id).map(r=>claim(s,r.claim)).filter(c=>c&&c.author===id&&c.kind==="direct"&&!removed.has(c.origin));
  const latest=own.length?Math.max(...own.map(c=>c.at)):-1;
  for(const r of s.receipts.filter(r=>r.actor===id)){const c=claim(s,r.claim);if(c&&!removed.has(c.origin)&&c.at>=latest)roots.set(c.origin,c.value);}
  const v=[...roots.values()];return {status:v.includes(true)&&v.includes(false)?"conflict":v.includes(true)?"available_report":v.includes(false)?"empty_report":"unknown",roots:[...roots.keys()].sort()};
 }
 function view(s,id){
  const a=person(s,id);return clone({id,now:s.now,place:a.place,need:a.need,care:a.care,pace:a.pace,held:s.assets.filter(x=>x.holder==="actor:"+id).map(x=>x.id),belief:belief(s,id),intent:a.intent,promises:s.promises.filter(x=>x.from===id||x.to===id).map(p=>({id:p.id,from:p.from,to:p.to,status:p.status})),busy:a.busy,relations:s.edges.filter(x=>x.from===id)});
 }
 function select(v){
  const p=v.promises.find(x=>x.from===v.id&&x.status==="agreed"),options=[{kind:"idle",score:0}];
  if(p&&v.held.length)options.push({kind:"deliver",promise:p.id,asset:v.held[0],score:20+v.care});
  if(v.need>0&&!v.held.length&&v.belief.status==="available_report")options.push({kind:"seek",score:v.need*4-v.pace});
  if(v.need>0&&!v.held.length&&v.belief.status==="conflict")options.push({kind:"verify",score:v.need*3});
  options.sort((a,b)=>b.score-a.score||(a.kind<b.kind?-1:a.kind>b.kind?1:0));
  const prior=options.find(x=>x.kind===v.intent);return prior&&prior.kind!=="idle"&&options[0].score-prior.score<=2?prior:options[0];
 }
 function add(s,e){check(Number.isSafeInteger(e.at)&&e.at>s.now&&Object.hasOwn(order,e.type),"future event");s.queue.push({...clone(e),seq:s.seq++});}
 function log(s,event,result,extra={}){s.log.push({at:s.now,type:event.type,seq:event.seq,result,...extra});}
 function init(variant="normal"){
  const s={format:"u106-1",binding:clone(binding),phase:"active",now:0,seq:0,sites:{shelter:true,shop:true,other:true},actors:actorIds.map(id=>({id,place:"shelter",need:["A","B"].includes(id)?4:0,care:id==="A"?5:1,pace:id==="A"?2:4,busy:null,intent:null})),assets:[{id:"water-1",origin:"initial-1",holder:variant==="hidden_empty"?"other":"shop",charge:2}],claims:[],receipts:[],corrections:[],promises:[],edges:[],actions:[],queue:[],log:[]};
  report(s,"rumor","A",true,0);
  for(const id of ["B","D"])s.receipts.push({actor:id,claim:"rumor",from:"A",at:0});
  const events=[{type:"relay",at:1,from:"B",to:"C",claim:"rumor"},{type:"decide",at:1,id:"A"},{type:"decide",at:1,id:"B"},{type:"request",at:2,from:"C",to:"A",id:"promise1",consent:variant!=="refuse"},{type:"relay",at:2,from:"C",to:"A",claim:"rumor"},{type:"relay",at:6,from:"B",to:"C",claim:"direct-B-5"},{type:"correct",at:7,actor:"C",old:"rumor",new:"direct-B-5"},{type:"terminal",at:12,outcome:"success"}];
  if(variant==="blocked")events.push({type:"hazard",at:5,site:"shelter",interrupt:true});
  if(variant==="withdrawn")events.push({type:"withdraw",at:6,id:"promise1"});
  if(variant==="gameover")events.push({type:"terminal",at:4,outcome:"gameover"});
  for(const e of events)add(s,e);validate(s);return s;
 }
 function validate(s){
  check(s.format==="u106-1"&&eq(s.binding,binding)&&Number.isSafeInteger(s.now)&&s.now>=0&&Number.isSafeInteger(s.seq)&&["active","success","gameover"].includes(s.phase),"run binding/clock");
  const unique=(xs,key)=>new Set(xs.map(key)).size===xs.length;
  check(s.actors.length===5&&eq(s.actors.map(x=>x.id),actorIds)&&s.actors.every(x=>Object.hasOwn(s.sites,x.place)),"actor");
  check(s.assets.length===1&&s.assets[0].id==="water-1"&&s.assets[0].origin==="initial-1"&&s.assets[0].charge===2&&[...Object.keys(s.sites),...actorIds.map(id=>"actor:"+id)].includes(s.assets[0].holder),"asset conservation");
  check(unique(s.queue,e=>e.seq)&&s.queue.every(e=>Number.isSafeInteger(e.at)&&e.at>=s.now&&Object.hasOwn(order,e.type)&&e.seq<s.seq),"event queue");
  check(unique(s.claims,x=>x.id)&&s.receipts.every(r=>claim(s,r.claim)&&actorIds.includes(r.actor)&&actorIds.includes(r.from)&&r.at<=s.now),"evidence");
  check(unique(s.actions,x=>x.id)&&unique(s.promises,x=>x.id)&&unique(s.edges,x=>x.from+"|"+x.to),"unique records");
  for(const a of s.actors){const running=s.actions.filter(x=>x.actor===a.id&&x.status==="running");check(running.length<2&&((a.busy===null&&running.length===0)||(running.length===1&&running[0].id===a.busy)),"busy linkage");}
  for(const a of s.actions.filter(x=>x.status==="running"))check(s.queue.filter(e=>e.type==="complete"&&e.action===a.id).length===1,"missing completion");
  return true;
 }
 function relation(s,from,to,delta,reason,ref){
  if(s.edges.some(e=>e.from===from&&e.to===to&&e.effects.some(x=>x.ref===ref)))return;
  let e=edge(s,from,to);if(!e){e={from,to,reliability:0,affinity:0,effects:[]};s.edges.push(e);}
  e.reliability+=delta;e.affinity+=reason==="delivered"?1:0;e.effects.push({at:s.now,ref,reason});
 }
 function finish(s,a,status,reason){
  check(a.status==="running","not running");a.status=status;a.reason=reason;a.end=s.now;const p=person(s,a.actor);p.busy=null;p.intent=null;
  if(s.phase==="active"&&s.now<12)add(s,{type:"decide",at:s.now+1,id:a.actor});
 }
 function decide(s,e){
  const p=person(s,e.id);if(p.busy)return log(s,e,"busy",{actor:p.id});
  const v=view(s,p.id),r=select(v);p.intent=r.kind==="idle"?null:r.kind;
  log(s,e,r.kind,{actor:p.id,belief:v.belief.status,roots:v.belief.roots,score:r.score});
  if(r.kind==="idle")return;
  const a={id:"act:"+e.seq,actor:p.id,kind:r.kind,start:s.now,end:null,status:"running",reason:null,promise:r.promise??null,asset:r.asset??null};
  s.actions.push(a);p.busy=a.id;add(s,{type:"complete",at:s.now+(r.kind==="deliver"?3:p.pace),action:a.id});
 }
 function complete(s,e){
  const a=s.actions.find(x=>x.id===e.action);check(a,"unknown action");if(a.status!=="running")return log(s,e,"stale_completion",{actor:a.actor});
  const p=person(s,a.actor);
  if(["seek","verify"].includes(a.kind)){
   if(!s.sites.shop){finish(s,a,"failed","site_closed");log(s,e,"site_closed",{actor:p.id});return;}
   p.place="shop";const x=s.assets.find(x=>x.holder==="shop");
   if(a.kind==="seek"&&x)x.holder="actor:"+p.id;
   report(s,"direct-"+p.id+"-"+s.now,p.id,s.assets.some(x=>x.holder==="shop"),s.now,"direct");
   const ok=a.kind==="verify"||Boolean(x);finish(s,a,ok?"completed":"failed",ok?null:"empty");log(s,e,ok?(a.kind==="verify"?"verified":"acquired"):"empty",{actor:p.id,asset:x&&a.kind==="seek"?x.id:null});return;
  }
  const pr=s.promises.find(x=>x.id===a.promise),x=s.assets.find(x=>x.id===a.asset);
  check(pr&&x,"missing commitment/asset");
  const target=person(s,pr.to);
  if(pr.status!=="agreed"){finish(s,a,"failed","consent_withdrawn");log(s,e,"consent_withdrawn",{actor:p.id});return;}
  if(!s.sites[target.place]||x.holder!=="actor:"+p.id){pr.status="external_block";finish(s,a,"failed","external_block");log(s,e,"external_block",{actor:p.id});return;}
  p.place=target.place;x.holder="actor:"+target.id;pr.status="delivered";relation(s,target.id,p.id,2,"delivered",pr.id);
  finish(s,a,"completed",null);log(s,e,"delivered",{actor:p.id,target:target.id,asset:x.id});
 }
 function apply(s,e){
  if(e.type==="decide")return decide(s,e);
  if(e.type==="complete")return complete(s,e);
  if(e.type==="relay")return log(s,e,relay(s,e),{from:e.from,to:e.to,claim:e.claim});
  if(e.type==="request"){
   const v=view(s,e.to);check(!s.promises.some(p=>p.id===e.id),"duplicate commitment");
   const accept=e.consent===true&&v.care>=3;
   s.promises.push({id:e.id,from:e.to,to:e.from,status:accept?"agreed":"refused"});
   return log(s,e,accept?"agreed":"refused",{actor:e.to});
  }
  if(e.type==="withdraw"){
   const p=s.promises.find(p=>p.id===e.id);check(p,"missing promise");if(p.status==="agreed")p.status="withdrawn";return log(s,e,p.status,{promise:p.id});
  }
  if(e.type==="correct"){
   const a=claim(s,e.old),b=claim(s,e.new);
   if(a&&b&&a.scope===b.scope&&b.at>=a.at&&received(s,e.actor,a.id)&&received(s,e.actor,b.id)){
    s.corrections.push({actor:e.actor,old:a.origin,new:b.origin,at:s.now});return log(s,e,"accepted_local",{actor:e.actor});
   }return log(s,e,"not_received_or_invalid",{actor:e.actor});
  }
  if(e.type==="hazard"){s.sites[e.site]=false;return log(s,e,"closed",{site:e.site});}
  if(e.type==="terminal"){
   s.phase=e.outcome;
   for(const a of s.actions.filter(x=>x.status==="running")){a.status="cancelled";a.reason="run_ended";a.end=s.now;const p=person(s,a.actor);p.busy=null;p.intent=null;}
   return log(s,e,e.outcome);
  }
  throw Error("unsupported event");
 }
 function advance(input,duration){
  validate(input);check(Number.isSafeInteger(duration)&&duration>0,"positive turn");const s=clone(input),start=s.now,limit=start+duration;let interrupted=false;
  if(s.phase!=="active")return {state:s,turn:{start,end:start,status:"terminal"}};
  while(s.queue.length&&s.phase==="active"){
   s.queue.sort(compare);const next=s.queue[0];if(next.at>limit)break;
   const t=next.at;s.now=t;
   while(s.queue.length&&s.phase==="active"){s.queue.sort(compare);if(s.queue[0].at!==t)break;const e=s.queue.shift();apply(s,e);if(e.type==="hazard"&&e.interrupt)interrupted=true;}
   validate(s);if(interrupted)break;
  }
  if(s.phase==="active"&&!interrupted)s.now=limit;
  validate(s);return {state:s,turn:{start,end:s.now,status:s.phase!=="active"?"terminal":interrupted?"interrupted":"completed"}};
 }
 function save(s){validate(s);return JSON.stringify(s);}
 function restore(raw){const s=JSON.parse(raw);validate(s);return s;}
 function external(s,event){check(["gps","mapRefresh","reconnect"].includes(event.type),"unsupported external");return clone(s);}
 function run(variant,turns,restoreEach=false){let s=init(variant),trace=[];for(const dur of turns){const r=advance(s,dur);s=r.state;trace.push(r.turn);if(restoreEach)s=restore(save(s));}return {s,trace};}
 const tests=[];function test(id,fn){try{tests.push({id,status:"pass",details:fn()??{}})}catch(e){tests.push({id,status:"fail",reason:String(e)})}}
 const normal=run("normal",[1,1,1,2,1,1,5],true);
 const at=(s,type,result)=>s.log.find(e=>e.type===type&&e.result===result);
 test("01_turn_boundary_read_only",()=>{const s=init(),raw=save(s);for(let i=0;i<20;i++)view(s,"P");check(raw===save(s)&&s.now===0,"clock advanced");const r=advance(s,1);check(r.turn.end===1&&r.state.log.every(x=>x.at<=1),"turn overshoot");});
 test("02_fixed_region_across_gps_and_map_refresh",()=>{const s=advance(init(),3).state;for(const type of ["gps","mapRefresh","reconnect"])check(eq(external(s,{type,region:"region-B",mapVersion:"map-v2"}),s),"region reset");const bad=clone(s);bad.binding.region="region-B";let rejected=false;try{restore(JSON.stringify(bad))}catch(e){rejected=true}check(rejected,"changed binding restored");});
 test("03_actual_npc_competition",()=>{const s=normal.s;const a=at(s,"complete","acquired"),b=at(s,"complete","empty");check(a.actor==="A"&&a.at===3&&b.actor==="B"&&b.at===5&&s.assets.length===1,"race");return {winner:a.actor,winnerAt:a.at,loser:b.actor,loserAt:b.at};});
 test("04_hidden_state_does_not_change_initial_policy",()=>{const a=advance(init(),1).state,b=advance(init("hidden_empty"),1).state;check(eq(a.log,b.log)&&eq(view(a,"A"),view(b,"A")),"leak");const end=run("hidden_empty",[12]).s;check(!at(end,"complete","acquired")&&end.assets[0].holder==="other"&&at(end,"complete","empty"),"hidden failure");});
 test("05_promise_is_not_inventory_transfer",()=>{const s=advance(init(),2).state;check(s.promises[0].status==="agreed"&&s.assets[0].holder==="shop","early transfer");const x=advance(s,1).state;check(x.assets[0].holder==="actor:A"&&x.promises[0].status==="agreed","acquisition");});
 test("06_delivery_is_single_authoritative_transfer",()=>{const s=normal.s;check(s.assets[0].holder==="actor:C"&&s.assets[0].charge===2&&s.promises[0].status==="delivered"&&s.log.filter(e=>e.result==="delivered").length===1,"delivery");check(edge(s,"C","A").reliability===2&&!edge(s,"A","C"),"directed edge");return {holder:s.assets[0].holder,reliability:edge(s,"C","A").reliability};});
 test("07_refusal_not_implicit_consent",()=>{const s=run("refuse",[12]).s;check(s.promises[0].status==="refused"&&s.assets[0].holder==="actor:A"&&!edge(s,"C","A")&&!at(s,"complete","delivered"),"refusal");});
 test("08_withdrawal_at_execution",()=>{const s=run("withdrawn",[12]).s;check(s.promises[0].status==="withdrawn"&&s.assets[0].holder==="actor:A"&&at(s,"complete","consent_withdrawn")&&!edge(s,"C","A"),"withdraw");});
 test("09_interrupt_preserves_pending_events",()=>{const a=advance(init("blocked"),12);check(a.turn.end===5&&a.turn.status==="interrupted"&&a.state.queue.some(e=>e.type==="complete"&&e.at===7)&&!at(a.state,"complete","external_block"),"interrupt");const b=advance(restore(save(a.state)),7).state;check(b.promises[0].status==="external_block"&&b.assets[0].holder==="actor:A"&&!edge(b,"C","A"),"external failure not betrayal");return {stopAt:a.turn.end,pending:a.state.queue.length,promise:b.promises[0].status};});
 test("10_relay_cycle_deduplicates_origin",()=>{const s=advance(init(),2).state;check(belief(s,"A").roots.length===1&&belief(s,"C").roots.length===1&&belief(s,"D").roots.length===1,"dedup");});
 test("11_individual_correction_and_stale_information",()=>{const a=advance(init(),6).state,b=advance(a,1).state;check(belief(a,"C").status==="conflict"&&belief(b,"C").status==="empty_report"&&belief(b,"D").status==="available_report"&&b.claims.length>=3,"local correction");return {before:belief(a,"C").status,after:belief(b,"C").status,uninformed:belief(b,"D").status};});
 test("12_no_knowledge_of_unreceived_actual_result",()=>{const s=advance(init(),5).state;check(belief(s,"C").status==="available_report"&&belief(s,"B").status==="empty_report"&&belief(s,"D").roots.length===1,"knowledge leak");});
 test("13_direct_observation_ages_out_old_report",()=>{const s=normal.s;const b=s.log.find(e=>e.type==="decide"&&e.actor==="B"&&e.at===6);check(b.result==="idle"&&b.belief==="empty_report"&&s.receipts.some(r=>r.actor==="B"&&r.claim==="rumor")&&!s.log.some(e=>e.type==="decide"&&e.actor==="B"&&e.result==="verify"),"repeated verification");return b;});
 test("14_terminal_stops_world",()=>{const a=advance(init("gameover"),20),b=advance(a.state,50);check(a.turn.end===4&&a.state.phase==="gameover"&&eq(a.state,b.state)&&a.state.queue.length>0&&!a.state.log.some(e=>e.at>4),"terminal");});
 test("15_save_restore_all_turn_boundaries",()=>{let s=init(),count=0;while(s.phase==="active"){const a=advance(s,1).state,b=advance(restore(save(s)),1).state;check(eq(a,b),"restore divergence");s=a;count++;}check(eq(s,normal.s),"partition mismatch");return {boundaries:count};});
 test("16_repeat_and_turn_partition",()=>{const a=run("normal",[12]).s,b=run("normal",[3,2,7],true).s;check(eq(a,b)&&eq(a,normal.s),"partition determinism");});
 test("17_invalid_save_duplicate_asset_and_missing_completion",()=>{const a=advance(init(),1).state;let rejected=0;for(const mode of ["duplicate","missing"]){const b=clone(a);if(mode==="duplicate")b.assets.push(clone(b.assets[0]));else b.queue=b.queue.filter(e=>e.type!=="complete");try{restore(JSON.stringify(b))}catch(e){rejected++;}}check(rejected===2,"bad save accepted");});
 test("18_all_variants_finite_identity",()=>{const variants=["normal","hidden_empty","refuse","withdrawn","blocked","gameover"],rows=[];for(const variant of variants){let s=init(variant),steps=0;while(s.phase==="active"&&steps++<20){s=advance(s,3).state;validate(s);}check(s.phase!=="active"&&s.assets.length===1&&s.assets[0].charge===2,"resource/ending");rows.push({variant,end:s.now,outcome:s.phase,holder:s.assets[0].holder,promise:s.promises[0]?.status??null,edges:s.edges.length,processed:s.log.length});}return rows;});
 test("19_newer_report_can_reopen_uncertainty",()=>{const s=advance(init(),6).state;check(belief(s,"B").status==="empty_report","precondition");report(s,"later-report","D",true,6);check(relay(s,{from:"D",to:"B",claim:"later-report"})==="received","new report");const v=view(s,"B");check(v.belief.status==="conflict"&&select(v).kind==="verify"&&belief(s,"C").status==="conflict","new evidence");return {belief:v.belief.status,choice:select(v).kind};});
 return {tests,total:tests.length,passed:tests.filter(t=>t.status==="pass").length,normalTrace:normal.s.log,normalTurns:normal.trace};
}
const result=runU106();
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)process.exitCode=1;
