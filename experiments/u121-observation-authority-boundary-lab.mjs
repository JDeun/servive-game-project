// U121 isolated research contract; synthetic data only; not production authorization.
function lab(){
const copy=x=>JSON.parse(JSON.stringify(x)), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b), must=(x,m)=>{if(!x)throw Error(m)};
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const actors=["P","N","B"];
const canonical=x=>JSON.stringify(Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])));
function initial(opts={}){
 const s={binding:"U121-fixed-region-v1",now:0,worldRev:0,seq:0,terminal:false,
   actual:{asset:{id:"aid1",owner:opts.owner??"store",rev:0},door:opts.door??true,consent:opts.consent??true,npcPresent:opts.npcPresent??true,foreignLock:opts.foreignLock??false},
   actors:Object.fromEntries(actors.map(id=>[id,{rev:0,location:"hub",receipts:id==="B"?[]:[{id:"r0:"+id,origin:"broadcast_1",topic:"store_supply",claim:"available",at:0}],observations:[],tasks:[],offers:[]} ])),
   jobs:[],lock:null,ledger:[],queue:[],history:[]};
 return validate(s);
}
function publicCore(s,id){
 const a=s.actors[id];must(a,"actor");
 return {run:s.binding,now:s.now,terminal:s.terminal,location:a.location,receipts:copy(a.receipts),observations:copy(a.observations),tasks:copy(a.tasks),offers:copy(a.offers),inventory:s.actual.asset.owner===id?["aid1"]:[]}
}
function view(s,id){return {...publicCore(s,id),viewRev:s.actors[id].rev}}
function visibleData(s,id){const {now,...data}=publicCore(s,id);return data}
function mutate(s,fn){
 const before=Object.fromEntries(actors.map(id=>[id,JSON.stringify(visibleData(s,id))]));
 fn(s);
 s.worldRev++;
 for(const id of actors)if(before[id]!==JSON.stringify(visibleData(s,id)))s.actors[id].rev++;
 return s;
}
function validate(s){
 must(s.binding==="U121-fixed-region-v1","binding");
 must(Number.isSafeInteger(s.now)&&s.now>=0&&Number.isSafeInteger(s.worldRev)&&s.worldRev>=0,"clock");
 must(s.actual.asset.id==="aid1"&&["store","P","N","B","lost"].includes(s.actual.asset.owner)&&Number.isSafeInteger(s.actual.asset.rev)&&s.actual.asset.rev>=0,"asset");
 must(["door","consent","npcPresent","foreignLock"].every(k=>typeof s.actual[k]==="boolean"),"actual");
 must(s.lock===null||s.jobs.some(j=>j.id===s.lock&&j.status==="active"&&j.reserved===true),"orphan lock");
 must(s.jobs.filter(j=>j.reserved&&j.status==="active").length===(s.lock===null?0:1),"lock count");
 for(const id of actors){
  const a=s.actors[id];must(a&&Number.isSafeInteger(a.rev)&&a.rev>=0,"view rev");must(a.rev<=s.worldRev,"view rev bound");
  must(new Set(a.receipts.map(r=>r.id)).size===a.receipts.length,"receipt duplicate");
  must(a.tasks.filter(t=>t.status==="pending").length<=1,"one active task");
 }
 must(new Set(s.jobs.map(j=>j.id)).size===s.jobs.length,"job id");
 must(new Set(s.ledger.map(l=>l.actor+":"+l.id)).size===s.ledger.length,"ledger key");
 must(new Set(s.queue.map(e=>e.seq)).size===s.queue.length&&s.queue.every(e=>Number.isSafeInteger(e.at)&&e.at>=s.now&&e.seq<=s.seq),"queue");
 for(const j of s.jobs){
  const t=s.actors[j.actor].tasks.find(t=>t.id===j.id);must(t,"job projection");
  must(j.status==="active"?t.status==="pending":t.status!=="pending","task projection");
  if(j.status==="active"){must(s.queue.filter(e=>e.kind==="finish"&&e.job===j.id).length===1,"finish missing");must(s.queue.filter(e=>e.kind==="check"&&e.job===j.id).length===(j.checked?0:1),"check missing")}
 }
 if(s.terminal)must(s.lock===null&&s.jobs.every(j=>j.status!=="active"),"terminal");
 return s;
}
function enqueue(s,event){s.queue.push({...event,seq:++s.seq})}
function schedule(s,at,op,args={}){
 const n=copy(s);mutate(n,()=>enqueue(n,{kind:"external",at,op,args}));return validate(n)
}
// Strict small command shape, not a general wire protocol. Only actor/session binding supplied by app.
function normalize(raw){
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
 const ks=Object.keys(raw);if(!ks.every(k=>["id","kind","ref","viewRev","viewNow","confirmed"].includes(k)))return null;
 if(typeof raw.id!=="string"||!/^[A-Za-z0-9_-]{1,48}$/.test(raw.id)||!Number.isSafeInteger(raw.viewRev)||raw.viewRev<0||!Number.isSafeInteger(raw.viewNow)||raw.viewNow<0)return null;
 if(!["search","ask","accept","blocked","cancel"].includes(raw.kind))return null;
 if(["search","ask","accept"].includes(raw.kind)&&typeof raw.ref!=="string")return null;
 if(raw.kind==="accept"&&raw.confirmed!==true)return null;
 if(raw.kind!=="accept"&&own(raw,"confirmed"))return null;
 if(["blocked","cancel"].includes(raw.kind)&&own(raw,"ref"))return null;
 return {id:raw.id,kind:raw.kind,viewRev:raw.viewRev,viewNow:raw.viewNow,...(own(raw,"ref")?{ref:raw.ref}:{}),...(raw.kind==="accept"?{confirmed:true}:{})};
}
function statusOf(s,actor,id){const l=s.ledger.find(x=>x.actor===actor&&x.id===id);return l?{id,status:l.status}:null}
function complete(s,j,outcome,detail){
 const a=s.actors[j.actor],t=a.tasks.find(x=>x.id===j.id);
 j.status="finished";j.reserved=false;if(s.lock===j.id)s.lock=null;
 t.status=outcome;t.endedAt=s.now;t.result=detail;
 const l=s.ledger.find(x=>x.actor===j.actor&&x.id===j.request);l.status=outcome;
 if(j.kind==="accept"){const o=a.offers.find(o=>o.id===j.ref);o.status=outcome==="completed"?"fulfilled":outcome}
 s.history.push({kind:"job_end",id:j.id,outcome,at:s.now,internalReason:j.reason??null});
}
function submit(state,actor,raw){
 const s=copy(state),cmd=normalize(raw);
 const result=(status,id=cmd?.id??null)=>({s,response:{id,status}});
 if(!actors.includes(actor)||!cmd)return result("invalid");
 const fp=canonical(cmd),previous=s.ledger.find(x=>x.actor===actor&&x.id===cmd.id);
 if(previous)return result(previous.fp===fp?previous.status:"id_conflict");
 // Rejections are not in-world speech; record only request bookkeeping, not public/authority mutation.
 const record=status=>{s.ledger.push({actor,id:cmd.id,fp,status});return result(status)};
 const p=view(s,actor);
 if(p.terminal)return record("terminal");
 if(cmd.viewRev!==p.viewRev||cmd.viewNow!==p.now)return record("stale_view");
 if(cmd.kind==="blocked")return record("not_sent");
 const pending=p.tasks.find(x=>x.status==="pending");
 if(cmd.kind==="cancel"){
  if(!pending)return record("no_pending");
  mutate(s,()=>{const j=s.jobs.find(j=>j.id===pending.id);j.reason="player_cancel";complete(s,j,"cancelled","cancelled");s.ledger.push({actor,id:cmd.id,fp,status:"cancelled"})});
  return result("cancelled");
 }
 if(pending)return record("busy");
 // Admission uses only actor's observable projection. No actual stock/door/consent/lock.
 const known=p.receipts.some(r=>r.topic==="store_supply")||p.observations.some(o=>o.topic==="store_supply");
 if(cmd.kind==="search"&&(!known||cmd.ref!=="reported_supply"))return record("unavailable_reference");
 if(cmd.kind==="ask"&&(!known||cmd.ref!=="npc_supply"))return record("unavailable_reference");
 if(cmd.kind==="accept"&&!p.offers.some(o=>o.id===cmd.ref&&o.status==="open"))return record("unavailable_reference");
 mutate(s,()=>{
  const id=actor+":"+cmd.id;
  const j={id,actor,request:cmd.id,kind:cmd.kind,ref:cmd.ref,started:s.now,status:"active",checked:false,reserved:false,assetRev:null,reason:null};
  s.jobs.push(j);s.actors[actor].tasks.push({id,kind:cmd.kind,status:"pending",started:s.now});
  if(cmd.kind==="accept")s.actors[actor].offers.find(o=>o.id===cmd.ref).status="pending";
  s.ledger.push({actor,id:cmd.id,fp,status:"pending"});
  enqueue(s,{kind:"check",at:s.now+1,job:id});enqueue(s,{kind:"finish",at:s.now+2,job:id});
 });
 validate(s);return result("pending");
}
function release(s,j){if(s.lock===j.id)s.lock=null;j.reserved=false}
function check(s,j){
 j.checked=true;
 if(j.kind==="ask"){j.reason="defer_contact";return}
 const a=s.actual;
 const accessible=j.kind==="search"?a.door&&a.asset.owner==="store":a.npcPresent&&a.consent&&a.asset.owner==="N";
 if(!accessible||a.foreignLock||s.lock!==null){j.reason="not_available_at_attempt";return}
 s.lock=j.id;j.reserved=true;j.assetRev=a.asset.rev;j.reason="reserved";
}
function finish(s,j){
 const a=s.actual,observer=s.actors[j.actor];
 if(j.kind==="ask"){
  // NPC utterance, not a proof about world state or the NPC's private motivation.
  if(a.npcPresent&&a.consent&&a.asset.owner==="N"){
   const id="offer:"+j.id;observer.offers.push({id,status:"open",topic:"aid"});
   complete(s,j,"completed","offer_received");
  }else complete(s,j,"failed","no_agreement");
  return;
 }
 const eligible=j.kind==="search"?a.door&&a.asset.owner==="store":a.npcPresent&&a.consent&&a.asset.owner==="N";
 const ok=j.reserved&&s.lock===j.id&&a.asset.rev===j.assetRev&&eligible&&!a.foreignLock;
 if(ok){
  a.asset.owner=j.actor;a.asset.rev++;
  if(j.kind==="search")observer.observations.push({topic:"store_supply",result:"obtained",at:s.now});
  complete(s,j,"completed","obtained");
 }else{
  // Only an attempted, bounded observation is exposed. No hidden owner, lock or true cause.
  if(j.kind==="search")observer.observations.push({topic:"store_supply",result:"not_obtained",at:s.now});
  j.reason="authority_recheck_failed";complete(s,j,"failed","not_obtained");
 }
}
function advance(state,to){
 const s=copy(state);must(Number.isSafeInteger(to)&&to>=s.now,"target");
 if(s.terminal)return s;
 const rank={external:0,check:1,finish:2};
 while(s.queue.length){
  s.queue.sort((a,b)=>a.at-b.at||rank[a.kind]-rank[b.kind]||a.seq-b.seq);
  const e=s.queue[0];if(e.at>to)break;
  mutate(s,()=>{
   s.queue.shift();s.now=e.at;
   if(e.kind==="external"){
    const x=e.args;
    if(e.op==="asset_move"){s.actual.asset.owner=x.owner;s.actual.asset.rev++}
    else if(e.op==="door"){s.actual.door=x.value}
    else if(e.op==="consent"){s.actual.consent=x.value}
    else if(e.op==="npc_present"){s.actual.npcPresent=x.value}
    else if(e.op==="foreign_lock"){s.actual.foreignLock=x.value}
    else if(e.op==="receipt"){const a=s.actors[x.actor];if(!a.receipts.some(r=>r.id===x.report.id))a.receipts.push(copy(x.report))}
    else if(e.op==="terminal"){s.terminal=true;for(const j of s.jobs.filter(j=>j.status==="active")){j.reason="terminal";complete(s,j,"cancelled","terminal")}}
    else throw Error("external op");
    s.history.push({kind:"external",op:e.op,at:s.now});
   }else{const j=s.jobs.find(j=>j.id===e.job);if(j?.status==="active"){if(e.kind==="check")check(s,j);else finish(s,j)}}
  });
  validate(s);if(s.terminal)return s;
 }
 if(s.now!==to)mutate(s,()=>{s.now=to});return validate(s)
}
function immediate(state,op,args){return advance(schedule(state,state.now,op,args),state.now)}
const save=s=>JSON.stringify(validate(s)),restore=s=>validate(JSON.parse(s));
const cmd=(s,actor,id,kind,ref)=>({id,kind,viewRev:view(s,actor).viewRev,viewNow:s.now,...(ref===undefined?{}:{ref}),...(kind==="accept"?{confirmed:true}:{})});
const send=(s,actor,id,kind,ref)=>submit(s,actor,cmd(s,actor,id,kind,ref));
const openOffer=()=>advance(send(initial({owner:"N"}),"P","o","ask","npc_supply").s,2);
const report=(id,origin,claim)=>({id,origin,topic:"store_supply",claim,at:0});
const tests=[];const test=(id,fn)=>{try{tests.push({id,pass:!!fn()})}catch(e){tests.push({id,pass:false,error:String(e)})}};
const pairs=[
 {owner:"store"},{owner:"B"},{owner:"lost"},{door:false},{foreignLock:true},{consent:false},{npcPresent:false}
];
let pairedPrefixes=0;
test("K01_hidden_world_variants_identical_admission_and_prefix",()=>pairs.every(opts=>{
 let a=initial(),b=initial(opts);if(!same(view(a,"P"),view(b,"P")))return false;
 let ca=send(a,"P","x","search","reported_supply"),cb=send(b,"P","x","search","reported_supply");
 if(!same(ca.response,cb.response)||!same(view(ca.s,"P"),view(cb.s,"P")))return false;
 pairedPrefixes++;
 return same(view(advance(ca.s,1),"P"),view(advance(cb.s,1),"P"))
}));
test("K02_actual_attempt_success_or_failure_only_after_same_duration",()=>{
 let a=advance(send(initial(),"P","x","search","reported_supply").s,2),b=advance(send(initial({owner:"B"}),"P","x","search","reported_supply").s,2);
 return a.now===b.now&&a.actual.asset.owner==="P"&&b.actual.asset.owner==="B"&&view(a,"P").tasks[0].status==="completed"&&view(b,"P").tasks[0].result==="not_obtained"
});
test("K03_failure_reason_does_not_expose_hidden_owner_or_lock",()=>{
 const results=[{owner:"B"},{owner:"lost"},{door:false},{foreignLock:true}].map(o=>view(advance(send(initial(o),"P","x","search","reported_supply").s,2),"P"));
 return results.every(v=>same(v,results[0]))&&!JSON.stringify(results).includes("authority_recheck")
});
test("K04_hidden_same_tick_change_does_not_change_view_token",()=>{
 let s=initial(),v=view(s,"P"),w=s.worldRev;s=immediate(s,"asset_move",{owner:"B"});return s.worldRev>w&&same(v,view(s,"P"))
});
test("K05_hidden_same_tick_change_does_not_reject_old_public_request",()=>{
 let s=initial(),c=cmd(s,"P","x","search","reported_supply");s=immediate(s,"asset_move",{owner:"B"});return submit(s,"P",c).response.status==="pending"
});
test("K06_public_same_tick_receipt_invalidates_old_view",()=>{
 let s=initial(),c=cmd(s,"P","x","search","reported_supply");s=immediate(s,"receipt",{actor:"P",report:report("r2","official_2","unknown")});return s.now===0&&submit(s,"P",c).response.status==="stale_view"
});
test("K07_other_actor_receipt_does_not_change_player_view",()=>{
 let s=initial(),v=view(s,"P");s=immediate(s,"receipt",{actor:"N",report:report("r2","official_2","unknown")});return same(v,view(s,"P"))&&view(s,"N").receipts.length===2
});
test("K08_own_inventory_changes_invalidate_view_same_tick",()=>{
 let s=initial(),c=cmd(s,"P","x","search","reported_supply");s=immediate(s,"asset_move",{owner:"P"});return view(s,"P").inventory.length===1&&submit(s,"P",c).response.status==="stale_view"
});
test("K09_target_revision_rechecked_after_reservation",()=>{
 let s=advance(send(initial(),"P","x","search","reported_supply").s,1);if(s.lock!=="P:x")return false;
 s=schedule(s,2,"asset_move",{owner:"B"});s=advance(s,2);return s.actual.asset.owner==="B"&&s.lock===null&&statusOf(s,"P","x").status==="failed"
});
test("K10_unrelated_internal_revision_does_not_abort_transfer",()=>{
 let s=advance(send(initial(),"P","x","search","reported_supply").s,1);s=immediate(s,"receipt",{actor:"N",report:report("n2","s2","uncertain")});s=advance(s,2);return s.actual.asset.owner==="P"&&statusOf(s,"P","x").status==="completed"
});
test("K11_foreign_lock_appears_after_reservation",()=>{
 let s=advance(send(initial(),"P","x","search","reported_supply").s,1);s=schedule(s,2,"foreign_lock",{value:true});s=advance(s,2);return s.actual.asset.owner==="store"&&s.lock===null&&statusOf(s,"P","x").status==="failed"
});
test("K12_competing_attempts_no_free_lock_disclosure_or_duplicate",()=>{
 let s=send(initial(),"P","p","search","reported_supply").s;let y=send(s,"N","n","search","reported_supply");if(y.response.status!=="pending")return false;s=advance(y.s,2);return s.actual.asset.owner==="P"&&statusOf(s,"P","p").status==="completed"&&statusOf(s,"N","n").status==="failed"&&s.lock===null
});
test("K13_npc_refusal_or_absence_not_revealed_before_contact",()=>{
 const base=initial({owner:"N"}),vars=[initial({owner:"N",consent:false}),initial({owner:"N",npcPresent:false}),initial({owner:"B"})];
 const a=send(base,"P","o","ask","npc_supply");
 return vars.every(s=>{const b=send(s,"P","o","ask","npc_supply");return same(a.response,b.response)&&same(view(advance(a.s,1),"P"),view(advance(b.s,1),"P"))&&view(advance(b.s,2),"P").tasks[0].result==="no_agreement"})
});
test("K14_offer_does_not_transfer_or_reserve",()=>{let s=openOffer();return s.actual.asset.owner==="N"&&s.lock===null&&view(s,"P").offers.length===1});
test("K15_accept_after_hidden_withdrawal_same_admission",()=>{
 let a=openOffer(),b=immediate(a,"consent",{value:false});const ref=a.actors.P.offers[0].id,c=cmd(a,"P","x","accept",ref);
 const x=submit(a,"P",c),y=submit(b,"P",c);
 return same(x.response,y.response)&&same(view(x.s,"P"),view(y.s,"P"))&&advance(x.s,4).actual.asset.owner==="P"&&advance(y.s,4).actual.asset.owner==="N"
});
test("K16_withdrawal_at_completion_prevents_transfer",()=>{
 let s=openOffer();s=send(s,"P","x","accept",s.actors.P.offers[0].id).s;s=advance(s,3);s=schedule(s,4,"consent",{value:false});s=advance(s,4);
 return s.actual.asset.owner==="N"&&s.lock===null&&statusOf(s,"P","x").status==="failed"
});
test("K17_missing_confirmation_and_invalid_reference_no_effect",()=>{
 let s=openOffer(),before=view(s,"P"),c=cmd(s,"P","x","accept",s.actors.P.offers[0].id);delete c.confirmed;
 let x=submit(s,"P",c),y=send(x.s,"P","y","search","secret_asset");
 return x.response.status==="invalid"&&y.response.status==="unavailable_reference"&&same(before,view(y.s,"P"))&&y.s.actual.asset.owner==="N"
});
test("K18_blocked_input_no_world_time_or_public_revision",()=>{
 let s=initial(),x=send(s,"P","x","blocked");return x.response.status==="not_sent"&&s.worldRev===x.s.worldRev&&same(view(s,"P"),view(x.s,"P"))
});
test("K19_request_replay_returns_final_result_after_restore",()=>{
 let s=initial(),c=cmd(s,"P","x","search","reported_supply");s=submit(s,"P",c).s;s=advance(s,2);s=restore(save(s));
 const x=submit(s,"P",c);return x.response.status==="completed"&&same(s,x.s)
});
test("K20_key_order_invariant_replay_and_changed_body_conflict",()=>{
 let s=initial(),c=cmd(s,"P","x","search","reported_supply");s=submit(s,"P",c).s;
 const reversed=Object.fromEntries(Object.entries(c).reverse());const y=submit(s,"P",reversed),z=submit(s,"P",{...c,kind:"ask",ref:"npc_supply"});
 return y.response.status==="pending"&&z.response.status==="id_conflict"&&same(y.s,s)&&same(z.s,s)
});
test("K21_actor_scoped_request_ids",()=>{
 let s=initial();s=send(s,"P","x","search","reported_supply").s;let y=send(s,"N","x","search","reported_supply");return y.response.status==="pending"&&y.s.jobs.length===2
});
test("K22_cancel_releases_lock_and_stale_event_does_not_transfer",()=>{
 let s=advance(send(initial(),"P","x","search","reported_supply").s,1);s=send(s,"P","c","cancel").s;s=advance(s,2);
 return s.actual.asset.owner==="store"&&s.lock===null&&statusOf(s,"P","x").status==="cancelled"
});
test("K23_terminal_precedes_completion_and_replay_stops",()=>{
 let s=send(initial(),"P","x","search","reported_supply").s;s=schedule(s,2,"terminal");s=advance(s,8);return s.now===2&&s.actual.asset.owner==="store"&&s.lock===null&&same(s,advance(s,10))
});
test("K24_view_is_pure_and_excludes_global_revision",()=>{
 const s=initial(),before=save(s),v=view(s,"P");return !own(v,"worldRev")&&!own(v,"actual")&&!own(v,"lock")&&save(s)===before
});
test("K25_same_source_receipts_not_independent_or_truth",()=>{
 let s=initial();s=immediate(s,"receipt",{actor:"P",report:report("r1","broadcast_1","available")});s=immediate(s,"receipt",{actor:"P",report:report("r2","broadcast_1","available")});
 return view(s,"P").receipts.length===3&&new Set(view(s,"P").receipts.map(r=>r.origin)).size===1&&s.actual.asset.owner==="store"
});
test("K26_strict_input_rejects_arbitrary_patch_and_invalid_revision",()=>{
 let s=initial(),c=cmd(s,"P","x","search","reported_supply");return submit(s,"P",{...c,patch:{owner:"P"}}).response.status==="invalid"&&submit(s,"P",{...c,viewRev:-1}).response.status==="invalid"&&s.actual.asset.owner==="store"
});
test("K27_invalid_save_guard_examples",()=>{
 const s=advance(send(initial(),"P","x","search","reported_supply").s,1);
 return [x=>x.binding="other",x=>x.lock="bogus",x=>x.queue=[],x=>x.actors.P.rev=x.worldRev+1,x=>x.actual.asset.owner="unknown"].every(f=>{let x=copy(s);f(x);try{restore(JSON.stringify(x));return false}catch{return true}})
});
let restored=0;
test("K28_restore_selected_event_boundaries",()=>{
 const builds=[()=>send(initial(),"P","x","search","reported_supply").s,()=>send(initial({owner:"B"}),"P","x","search","reported_supply").s,()=>{let s=send(initial(),"P","x","search","reported_supply").s;return schedule(s,2,"asset_move",{owner:"B"})},()=>{let s=openOffer();return send(s,"P","x","accept",s.actors.P.offers[0].id).s},()=>{let s=openOffer();s=send(s,"P","x","accept",s.actors.P.offers[0].id).s;return schedule(s,4,"consent",{value:false})}];
 return builds.every(f=>{let s=f();while(s.queue.length&&!s.terminal){const t=Math.min(...s.queue.map(e=>e.at)),a=advance(s,t),b=advance(restore(save(s)),t);restored++;if(!same(a,b))return false;s=a}return true})
});
let combinations=0;
test("K29_finite_cross_product_of_hidden_state_and_recheck",()=>{
 for(const owner of ["store","B","lost"])for(const door of [true,false])for(const foreignLock of [true,false])for(const moved of [true,false]){
  let s=initial({owner,door,foreignLock});let a=send(s,"P","x","search","reported_supply");if(a.response.status!=="pending")return false;s=a.s;if(moved)s=schedule(s,2,"asset_move",{owner:"B"});s=advance(s,2);combinations++;
  if(s.now!==2||s.lock!==null||!["completed","failed"].includes(statusOf(s,"P","x").status))return false;
  if((owner==="store"&&door&&!foreignLock&&!moved)!==(s.actual.asset.owner==="P"))return false;
 }return true
});
test("K30_hidden_event_time_split_does_not_change_final_view_token",()=>{
 let a=initial(),b=schedule(initial(),1,"asset_move",{owner:"B"});
 return same(view(advance(a,3),"P"),view(advance(b,3),"P"))
});
test("K31_old_time_rejected_even_when_visible_data_revision_unchanged",()=>{
 let s=initial(),c=cmd(s,"P","x","search","reported_supply"),v=view(s,"P").viewRev;
 s=advance(s,3);return view(s,"P").viewRev===v&&submit(s,"P",c).response.status==="stale_view"
});
test("K32_hidden_intermediate_event_does_not_leak_via_pending_or_final_failure",()=>{
 let a=send(initial({owner:"B"}),"P","x","search","reported_supply").s;
 let b=schedule(a,1,"asset_move",{owner:"lost"});
 return same(view(advance(a,2),"P"),view(advance(b,2),"P"))
});
return {research:"U121",scope:"independent synthetic JS; actor-visible projection and hidden authority; no product Core import, actual LLM, real persistence, classifier or timing side-channel test",checks:tests,passed:tests.filter(t=>t.pass).length,total:tests.length,pairedPrefixes,restoreBoundaries:restored,hiddenStateCombinations:combinations};
}
const report=lab();
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
