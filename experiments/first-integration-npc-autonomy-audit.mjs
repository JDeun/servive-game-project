// H-only policy and bounded slice/clock comparison; not product runtime.
// Run from repository root: node experiments/first-integration-npc-autonomy-audit.mjs
import {readFileSync} from 'node:fs';
function audit(manifest,actor,handover,mobility,c){
 const cp=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),checks=[];let caseId;
 const ck=(name,actual,expected)=>checks.push({caseId,name,actual,expected,passed:eq(actual,expected)});
 const run=(id,f)=>{caseId=id;f()};
 const P="actor-slot.player",A="actor-slot.npc-A",B="actor-slot.npc-B",ids=[P,A,B],npcs=[A,B],shared="H.water.shared.contents",spot="H.rest.position.1",own=(who,k)=>({[P]:"P",[A]:"NA",[B]:"NB"}[who]+"."+k+".base.contents");
 const unitRules=Object.fromEntries(actor.intakeRestInputs.intakeContract.selectedUnits.map(x=>[x.purpose,x]));
 const priorNeeds=actor.intakeRestInputs.needsComparison.initialStates,priorSources=actor.intakeRestInputs.intakeSources,unitRows=Object.fromEntries(manifest.manifestInputs.mainMaterialUnits.map(x=>[x.unitAlias,x]));
 const init=()=>{const slots=Object.fromEntries(priorNeeds.map(x=>[x.actorAlias,{needs:cp(x.values),loc:x.actorAlias===B?"G":"H",alive:true,awake:true,ready:true,known:{},failed:{},next:null,job:null,receipt:[],decisionCount:0}]));const lots={};
  for(const x of priorSources.filter(x=>[P,A,B,"owner-slot.H.shared"].includes(x.ownerAlias)&&!x.bodyAlias.startsWith("PREP."))){const u=unitRows[x.bodyAlias];if(!u)throw Error("integrity: source binding");lots[x.lotAlias]={body:x.bodyAlias,source:x.sourceAlias,owner:x.ownerAlias,unit:x.unit,amount:x.initialAmount,initial:x.initialAmount,consumed:0,seal:x.fixtureConditionCandidate.originSeal,endpoint:x.fixtureConditionCandidate.endpointPosition,place:x.ownerAlias==="owner-slot.H.shared"?"H":null,granted:[]};if(ids.includes(x.ownerAlias))slots[x.ownerAlias].known[x.lotAlias]={kind:x.unit==="mL"?"drink":"eat",amount:x.initialAmount,own:true,token:1,place:null};}
  const row=actor.intakeRestInputs.restPositions.find(x=>x.positionAlias===spot);
  if(!row||row.selectedPositionCapacity!==1)throw Error("integrity: rest source");
  return {minute:0,terminal:false,seq:0,slots,lots,position:{id:spot,loc:row.placeRole,occupant:null,granted:[]},journal:[],stockGranted:0};
 };
 const proposal=(kind,ref,amount,token)=>({kind,ref,amount,token});
 const remember=(s,who,ref,record)=>{const p=s.slots[who];const old=p.known[ref];if(old&&record.token<=old.token)return;p.known[ref]=cp(record)};
 const grantShared=(s,who,amount,token=1)=>{s.lots[shared].granted.push(who);remember(s,who,shared,{kind:"drink",amount,own:false,place:"H",token})};
 const grantRest=(s,who,token=1)=>{s.position.granted.push(who);remember(s,who,spot,{kind:"rest",amount:1,own:false,place:"H",token})};
 function project(s,who){const x=s.slots[who];return {who,needs:cp(x.needs),loc:x.loc,alive:x.alive,awake:x.awake,ready:x.ready,known:cp(x.known),failed:cp(x.failed),busy:!!x.job,template:cp(c.policy.npcTemplates[who]??null)}}
 function choose(view){if(view.busy||!view.alive||!view.awake||!view.ready||!view.template)return null;const list=[],needByKind={drink:"waterNeed",eat:"mealNeed",rest:"shortTermFatigue"};
  for(const [ref,k] of Object.entries(view.known)){const kind=k.kind,field=needByKind[kind];if(!field||(!k.own&&k.place!==view.loc)||!(k.amount>0)||view.failed[kind+"/"+ref]===k.token||view.needs[field]<c.policy.minimumNeedPoints)continue;
   const amount=kind==="rest"?c.policy.requestPortions.rest:Math.min(k.amount,c.policy.requestPortions[kind]);
   const score=view.needs[field]+view.template.needBias[kind]-(k.own?0:c.policy.sharedPreferencePenalty);
   list.push({score,own:k.own,p:proposal(kind,ref,amount,k.token)});
  }
  list.sort((x,y)=>y.score-x.score||c.policy.stableTieOrder.indexOf(x.p.kind)-c.policy.stableTieOrder.indexOf(y.p.kind)||Number(y.own)-Number(x.own)||(x.p.ref<y.p.ref?-1:x.p.ref>y.p.ref?1:0));
  return list[0]?.p??null;
 }
 function validate(s){for(const x of priorSources.filter(x=>[P,A,B,"owner-slot.H.shared"].includes(x.ownerAlias)&&!x.bodyAlias.startsWith("PREP."))){const l=s.lots[x.lotAlias];if(!l||l.body!==x.bodyAlias||l.source!==x.sourceAlias||!Number.isSafeInteger(l.amount)||l.amount<0||l.amount+l.consumed!==l.initial||l.initial!==x.initialAmount)throw Error("integrity: finite lot");}
  if(!s.position||s.position.id!==spot)throw Error("integrity: rest position");if(s.position.occupant&&(!s.slots[s.position.occupant]?.job||s.slots[s.position.occupant].job.p.kind!=="rest"))throw Error("integrity: occupant");
 }
 function start(s,who,p){const x=s.slots[who];if(x.job||!x.alive||!x.awake||!x.ready||!p||!x.known[p.ref]||!["drink","eat","rest"].includes(p.kind)||x.known[p.ref].kind!==p.kind||!Number.isSafeInteger(p.amount)||p.amount<1||p.token!==x.known[p.ref].token)return false;if(p.kind==="rest"?p.amount>30:p.amount>(p.kind==="drink"?500:280))return false;x.job={p:cp(p),seq:++s.seq,done:0,entered:false};return true;}
 function finish(s,who,status){const x=s.slots[who],j=x.job;if(!j)return;const p=j.p;x.receipt.push({kind:p.kind,ref:p.ref,status,committed:j.done,minute:s.minute});if(status==="not_completed")x.failed[p.kind+"/"+p.ref]=p.token;
  if(p.kind==="rest"&&s.position.occupant===who)s.position.occupant=null;
  s.journal.push({phase:"P4",actor:who,status,kind:p.kind,minute:s.minute,committed:j.done});x.job=null;}
 function step(s,command={kind:"wait"},events={}){
  if(s.terminal)return s;
  if(!command||!["wait","action"].includes(command.kind))return s;
  const d=cp(s);validate(d);
  if(command.kind==="action"&&!start(d,P,command.p))return s;
  for(const who of npcs){const x=d.slots[who],p=x.next;x.next=null;if(p)start(d,who,p);}
  d.minute++;
  if(events.interrupt){for(const who of events.interrupt){d.slots[who].ready=false;if(d.slots[who].job)finish(d,who,"interrupted");}}
  if(events.removeLot)delete d.lots[events.removeLot];
  validate(d);
  const jobs=ids.filter(who=>d.slots[who].job).sort((x,y)=>d.slots[x].job.seq-d.slots[y].job.seq);
  for(const who of jobs){const x=d.slots[who],j=x.job,p=j.p;
   if(!x.alive||!x.awake||!x.ready){finish(d,who,"interrupted");continue}
   if(p.kind==="rest"){
    const r=d.position;if(r.id!==p.ref)throw Error("integrity: rest ref");
    if(x.loc!==r.loc||!r.granted.includes(who)||(r.occupant!==null&&r.occupant!==who)){finish(d,who,"not_completed");continue}
    if(!j.entered){r.occupant=who;j.entered=true;continue}
    x.needs.shortTermFatigue=Math.max(0,x.needs.shortTermFatigue-5);j.done++;if(j.done===p.amount)finish(d,who,"completed");
   }else{
    const l=d.lots[p.ref],rule=unitRules[p.kind];if(!l)throw Error("integrity: lot ref");const n=Math.min(rule.maximumPerMinute,p.amount-j.done);
    if(l.unit!==rule.unit||!(l.owner===who||(l.place===x.loc&&l.granted.includes(who)))||l.amount<n){finish(d,who,"not_completed");continue}
    l.amount-=n;l.consumed+=n;j.done+=n;x.needs[rule.needsField]=Math.max(0,x.needs[rule.needsField]-n*rule.pointsPerQuantity);
    if(p.kind==="drink"&&l.seal==="intact")l.seal="breached";
    l.endpoint=p.kind==="drink"?"closed":"open";
    const old=x.known[p.ref];if(old)remember(d,who,p.ref,{...old,amount:l.amount,token:old.token+1});
    if(j.done===p.amount)finish(d,who,"completed");
   }
  }
  if(events.terminal){d.terminal=true;for(const who of ids)d.slots[who].next=null;validate(d);return d}
  for(const receipt of events.deliver??[])remember(d,receipt.who,receipt.ref,receipt.record);
  const next=npcs.map(who=>[who,project(d,who)]).map(([who,view])=>[who,choose(view)]);
  for(const [who,p] of next){const x=d.slots[who];if(!x.job&&x.alive&&x.awake&&x.ready){x.decisionCount++;x.next=p;if(p)d.journal.push({phase:"P6",actor:who,kind:p.kind,ref:p.ref,minute:d.minute});}}
  validate(d);return d;
 }
 function advance(s,n){for(let i=0;i<n;i++)s=step(s);return s}
 function response(view,request){if(!view.template||!request.delivered||request.donor!==view.who||request.kind!=="request_item"||request.ref!==own(view.who,"water")||request.wholeBody!==true||request.recipient===view.who||!ids.includes(request.recipient))return "not_applicable";
  const l=view.known[request.ref];if(!l?.own||l.amount<0)return "refuse";
  const rest=Object.entries(view.known).filter(([ref,k])=>ref!==request.ref&&k.own&&k.kind==="drink").reduce((n,[ref,k])=>n+k.amount,0);
  const required=Math.max(0,view.template.minimumPersonalWaterReserveMl-view.template.cooperativeBias);
  return rest>=required&&view.needs.waterNeed<=c.policy.minimumNeedPoints?"accept_candidate":"refuse";
 }
 const noOtherNeeds=(s,who)=>{s.slots[who].needs={waterNeed:0,mealNeed:0,shortTermFatigue:0}};
 const sharedCase=(actual=100)=>{let s=init();noOtherNeeds(s,A);noOtherNeeds(s,B);s.slots[A].needs.waterNeed=500;s.slots[A].known[own(A,"water")].amount=0;
  // A's zero private estimate is authored; actual own amount remains unmodified.
  s.lots[shared].amount=actual;s.lots[shared].consumed=s.lots[shared].initial-actual;
  grantShared(s,A,100);grantShared(s,P,100);return s};
 const pAct=(kind,ref,amount,token)=>({kind:"action",p:proposal(kind,ref,amount,token)});
 run("N01_prior_baseline",()=>{const s=init();ck("A_need",s.slots[A].needs,{waterNeed:500,mealNeed:280,shortTermFatigue:400});ck("B_need",s.slots[B].needs,{waterNeed:300,mealNeed:560,shortTermFatigue:200});ck("private_initial_A",Object.keys(s.slots[A].known).sort(),[own(A,"food"),own(A,"water")].sort());ck("private_initial_B",Object.keys(s.slots[B].known).sort(),[own(B,"food"),own(B,"water")].sort());ck("locations",ids.map(x=>s.slots[x].loc),["H","H","G"]);ck("shared_original",s.lots[shared].amount,500);ck("prior_handover",handover.verification.failed,0);ck("prior_mobility",mobility.verification.failed,0);ck("manifest_unapproved",manifest.actualRunFactoryAdmissionAllowed,false)});
 run("N02_pure_initial_selection",()=>{let s=init(),b=cp(s);ck("A_drink",choose(project(s,A)),proposal("drink",own(A,"water"),200,1));ck("B_eat",choose(project(s,B)),proposal("eat",own(B,"food"),140,1));ck("pure",eq(s,b),true);ck("no_time",s.minute,0)});
 run("N03_next_interval_and_shared_clock",()=>{let s=init();s=step(s);ck("P6_only",s.slots[A].next.kind,"drink");ck("first_minute_no_debit",s.lots[own(A,"water")].amount,500);s=step(s);ck("both_slice_one",[s.lots[own(A,"water")].amount,s.lots[own(B,"food")].amount],[400,210]);ck("own_needs",[s.slots[A].needs.waterNeed,s.slots[B].needs.mealNeed],[400,420]);ck("busy_not_replaced",s.slots[A].job.done,100);ck("no_next_while_busy",s.slots[A].next,null);s=step(s);ck("both_complete",[s.slots[A].receipt.at(-1).committed,s.slots[B].receipt.at(-1).committed],[200,140]);ck("one_world_clock",s.minute,3);ck("player_unchanged",s.slots[P].needs,priorNeeds[0].values);ck("shared_unchanged",s.lots[shared].amount,500)});
 run("N04_hidden_stock_same_policy",()=>{let x=sharedCase(100),y=sharedCase(0);ck("same_projection",project(x,A),project(y,A));ck("same_proposal",choose(project(x,A)),choose(project(y,A)));x=step(x);y=step(y);ck("same_queue",x.slots[A].next,y.slots[A].next);x=step(x);y=step(y);ck("world_results_differ",[x.slots[A].receipt.at(-1).status,y.slots[A].receipt.at(-1).status],["completed","not_completed"]);ck("need_delta",[x.slots[A].needs.waterNeed,y.slots[A].needs.waterNeed],[400,500]);ck("hidden_cause_not_receipt",Object.keys(y.slots[A].receipt.at(-1)).sort(),["committed","kind","minute","ref","status"])});
 run("N05_player_npc_compete",()=>{let s=step(sharedCase(100));s=step(s,pAct("drink",shared,100,1));ck("P_wins",s.slots[P].needs.waterNeed,300);ck("A_loses",s.slots[A].needs.waterNeed,500);ck("finite_zero",s.lots[shared].amount,0);ck("one_minute",s.minute,2);ck("no_grant",s.stockGranted,0);ck("loser_neutral",s.slots[A].receipt.at(-1).status,"not_completed")});
 run("N06_two_npcs_compete",()=>{let s=sharedCase(100);s.slots[B].loc="H";s.slots[B].needs.waterNeed=500;s.slots[B].known[own(B,"water")].amount=0;grantShared(s,B,100);s=step(s);ck("both_propose",npcs.map(x=>s.slots[x].next.ref),[shared,shared]);s=step(s);ck("stable_order",npcs.map(x=>s.slots[x].receipt.at(-1).status),["completed","not_completed"]);ck("one_stock",s.lots[shared].amount,0);ck("single_time",s.minute,2)});
 run("N07_no_remote_or_unknown_grant",()=>{let s=sharedCase(100);delete s.slots[A].known[shared];ck("unknown_not_candidate",choose(project(s,A)),null);s=sharedCase(100);s.slots[A].loc="G";ck("remote_not_candidate",choose(project(s,A)),null);s=sharedCase(100);s.lots[shared].granted=[];s=step(step(s));ck("known_not_permission",s.slots[A].receipt.at(-1).status,"not_completed");ck("stock_unchanged",s.lots[shared].amount,100)});
 run("N08_failed_retry_evidence",()=>{let s=step(step(sharedCase(0)));ck("failed_once",s.slots[A].receipt.length,1);ck("suppressed",s.slots[A].next,null);s=advance(s,3);ck("no_loop",s.slots[A].receipt.length,1);s=step(s,{kind:"wait"},{deliver:[{who:A,ref:shared,record:{kind:"drink",amount:100,own:false,place:"H",token:2}}]});ck("new_evidence_reopens",s.slots[A].next.token,2);ck("other_private_unchanged",s.slots[B].known[shared]??null,null);s=step(s);ck("new_attempt_still_neutral",s.slots[A].receipt.length,2);ck("no_generated_stock",s.lots[shared].amount,0)});
 run("N09_rest_entry_and_contention",()=>{let s=init();noOtherNeeds(s,A);noOtherNeeds(s,B);s.slots[A].needs.shortTermFatigue=400;grantRest(s,A);grantRest(s,P);s=step(s);ck("A_proposes_rest",s.slots[A].next.kind,"rest");s=step(s,pAct("rest",spot,2,1));ck("P_occupies",s.position.occupant,P);ck("entry_no_recovery",s.slots[P].needs.shortTermFatigue,300);ck("A_failed",s.slots[A].receipt.at(-1).status,"not_completed");s=advance(s,2);ck("P_rest_effect",s.slots[P].needs.shortTermFatigue,290);ck("A_not_recovered",s.slots[A].needs.shortTermFatigue,400);ck("released",s.position.occupant,null);ck("minute",s.minute,4)});
 run("N10_npc_rest",()=>{let s=init();noOtherNeeds(s,A);noOtherNeeds(s,B);s.slots[A].needs.shortTermFatigue=400;grantRest(s,A);s=step(s);s=step(s);ck("entry_only",s.slots[A].needs.shortTermFatigue,400);ck("occupant",s.position.occupant,A);s=advance(s,2);ck("npc_recovery",s.slots[A].needs.shortTermFatigue,390);ck("released",s.position.occupant,null);ck("P_unchanged",s.slots[P].needs.shortTermFatigue,300)});
 run("N11_partial_interrupt",()=>{let s=advance(init(),2);const n=s.lots[own(A,"water")].amount;s=step(s,{kind:"wait"},{interrupt:[A]});ck("prior_slice_retained",s.lots[own(A,"water")].amount,n);ck("prior_effect",s.slots[A].needs.waterNeed,400);ck("receipt",s.slots[A].receipt.at(-1).status,"interrupted");ck("no_new_proposal",s.slots[A].next,null);ck("B_independent",s.slots[B].receipt.at(-1).status,"completed")});
 run("N12_terminal_stop",()=>{let s=advance(init(),2);s=step(s,{kind:"wait"},{terminal:true,deliver:[{who:A,ref:shared,record:{kind:"drink",amount:100,own:false,place:"H",token:1}}]});ck("terminal_P4_preserved",s.slots[A].receipt.at(-1).status,"completed");ck("P5_skipped",s.slots[A].known[shared]??null,null);ck("queue_empty",npcs.map(x=>s.slots[x].next),[null,null]);ck("no_future",eq(step(s),s),true)});
 run("N13_rollback_and_partition",()=>{let s=advance(init(),1),b=cp(s),fault=false;try{step(s,{kind:"wait"},{removeLot:own(B,"food")})}catch(e){fault=String(e).includes("integrity")}ck("missing_row_fault",fault,true);ck("draft_unchanged",eq(s,b),true);let x=advance(init(),7),y=advance(advance(init(),3),4);ck("partition_same",eq(x,y),true);ck("clock",x.minute,7);ck("finite_conservation",Object.values(x.lots).every(l=>l.amount+l.consumed===l.initial),true)});
 run("N14_persona_local_variation",()=>{let s=init();let view=project(s,A);view.needs={waterNeed:400,mealNeed:410,shortTermFatigue:0};ck("A_tie_order",choose(view).kind,"drink");view.template=cp(c.policy.npcTemplates[B]);ck("same_state_B_bias",choose(view).kind,"eat");ck("stable_original_template",c.policy.npcTemplates[A].motivationCandidate,"PERS02")});
 run("N15_response_boundary",()=>{let s=init(),view=project(s,A);const request={kind:"request_item",delivered:true,donor:A,recipient:P,ref:own(A,"water"),wholeBody:true};ck("own_need_refusal",response(view,request),"refuse");ck("undelivered",response(view,{...request,delivered:false}),"not_applicable");view.needs.waterNeed=100;ck("only_bottle_refusal",response(view,request),"refuse");view.known["comparison.other.known.water"]={kind:"drink",own:true,amount:200,token:1};ck("cooperation_candidate",response(view,request),"accept_candidate");view.template=cp(c.policy.npcTemplates[B]);ck("higher_reserve_refusal",response(view,request),"refuse");ck("no_actual_transfer",s.lots[own(A,"water")].owner,A);ck("no_time",s.minute,0)});
 run("N16_no_same_phase_recursion",()=>{let s=init();s=step(s,{kind:"wait"},{deliver:[{who:A,ref:shared,record:{kind:"drink",amount:100,own:false,place:"H",token:1}}]});ck("at_most_one_each",npcs.every(x=>s.journal.filter(y=>y.phase==="P6"&&y.actor===x&&y.minute===1).length<=1),true);ck("new_knowledge_only_A",s.slots[B].known[shared]??null,null);ck("no_effect_yet",s.lots[own(A,"water")].amount,500);ck("not_product",c.productRuntimeImplemented,false)});
 run("N17_partial_shortage",()=>{let s=sharedCase(150);s.slots[A].known[shared].amount=200;s=step(s);s=step(s);ck("slice_100",s.lots[shared].amount,50);s=step(s);ck("no_automatic_50",s.lots[shared].amount,50);ck("committed_100_only",s.slots[A].receipt.at(-1).committed,100);ck("effect_once",s.slots[A].needs.waterNeed,400)});
 return {caseCount:new Set(checks.map(x=>x.caseId)).size,checkCount:checks.length,passed:checks.filter(x=>x.passed).length,failed:checks.filter(x=>!x.passed).length,checks,actualProductRuntimeExecuted:false,actualWorldObjectsCreated:0,actualNpcInstancesCreated:0,geographicRequests:0,llmCalls:0};
}
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const result=audit(read(process.argv[2]??"docs/research-data/first-integration-manifest-and-s2-inputs-v0.1-2026-12-07.json"),read(process.argv[3]??"docs/research-data/first-integration-actor-and-purpose-inputs-v0.1-2026-12-07.json"),read(process.argv[4]??"docs/research-data/first-integration-storage-and-handover-inputs-v0.1-2026-12-08.json"),read(process.argv[5]??"docs/research-data/first-integration-mobility-and-burden-inputs-v0.1-2026-12-08.json"),read(process.argv[6]??"docs/research-data/first-integration-npc-autonomy-inputs-v0.1-2026-12-08.json"));
console.log(JSON.stringify(result,null,2));
if(result.failed)process.exitCode=1;
