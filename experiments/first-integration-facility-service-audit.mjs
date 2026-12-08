// H-only facility/service comparison; not a game runtime.
// Repository root: node experiments/first-integration-facility-service-audit.mjs
import {readFileSync} from 'node:fs';
function audit(manifest,actor,npc,hand,c){
 const cp=x=>JSON.parse(JSON.stringify(x)),eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y),checks=[];let caseId;const ck=(name,actual,expected)=>checks.push({caseId,name,passed:eq(actual,expected),actual,expected}),run=(id,f)=>{caseId=id;f()};
 const [P,A,B]=c.comparison.actors,ids=[P,A,B],CC=c.comparison.C,GG=c.comparison.G,defs=Object.fromEntries(["C","G","M","H","R"].map(role=>[c.comparison[role].service,{role,kind:c.roles[role].services[0]}]));
 const body=manifest.manifestInputs.mainMaterialUnits.find(x=>x.unitAlias===CC.asset),lot=actor.intakeRestInputs.intakeSources.find(x=>x.bodyAlias===CC.asset),needs=actor.intakeRestInputs.needsComparison.initialStates,rest=actor.intakeRestInputs.restPositions;
 function fixture(){
  if(!body||!lot)throw Error("integrity: C source binding");
  const slots=Object.fromEntries(ids.map((who,i)=>[who,{loc:c.comparison.initialRoles[i],inside:true,ready:true,known:[],reports:{},needs:cp(needs.find(x=>x.actorAlias===who).values),job:null,receivedEndpoint:null}]));
  return {minute:0,terminal:false,seq:0,slots,service:Object.fromEntries(Object.entries(defs).map(([id,d])=>[id,{role:d.role,operating:null,provider:null,authority:false,allowed:[],offers:[],requiresPower:false}])),positions:Object.fromEntries(rest.map(x=>[x.positionAlias,{role:x.placeRole,occupant:null,reservation:null,grants:[],mat:x.matAlias,blanket:x.blanketAlias}])),asset:{id:body.unitAlias,source:body.sourceAlias,lot:lot.lotAlias,owner:body.ownerAlias,custodian:body.custodianAlias,parent:body.physicalParentAlias,mass:body.derivedInitialMassG,amount:lot.initialAmount,condition:"H.qualified.fixture",endpoint:lot.fixtureConditionCandidate.endpointPosition},power:{H:true,C:true,G:true,M:true,R:true},providerReports:{},bagBlocked:false,receipts:{},claims:[],clinicalEffects:0,stockCreated:0};
 }
 function variant(role,receivers=[P]){
  const s=fixture(),service=c.comparison[role].service,z=s.service[service];z.operating=true;z.provider=B;z.authority=true;z.allowed=[...receivers];z.offers=[...receivers];
  s.slots[B].loc=role;
  for(const who of receivers){s.slots[who].loc=role;s.slots[who].known.push(service)}
  if(role==="G")s.providerReports[B]={[GG.claim.id]:cp(GG.claim)};
  return s;
 }
 const physical=s=>[s.asset.id,s.asset.source,s.asset.lot,s.asset.mass,s.asset.amount,s.asset.condition,s.asset.endpoint],need=s=>ids.map(w=>s.slots[w].needs),status=(s,w,id)=>s.receipts[w+"/"+id]?.public.status;
 const request=(role)=>({service:c.comparison[role].service});
 function submit(s,who,id,req){
  const key=who+"/"+id,fp=JSON.stringify(req),old=s.receipts[key];
  if(old)return old.fp===fp?cp(old.public):{status:"conflict"};
  const a=s.slots[who];if(s.terminal||!a||a.job||!a.known.includes(req.service)||!defs[req.service]||Object.keys(req).length!==1)return {status:"rejected"};
  a.job={key,seq:++s.seq,service:req.service};s.receipts[key]={fp,public:{status:"pending"}};return {status:"pending"};
 }
 function validate(s){
  if(!s.asset||s.asset.id!==body.unitAlias||s.asset.source!==body.sourceAlias||s.asset.lot!==lot.lotAlias||s.asset.amount!==lot.initialAmount||s.asset.mass!==body.derivedInitialMassG)throw Error("integrity: source or body");
  for(const [id,d] of Object.entries(defs)){if(!s.service[id]||s.service[id].role!==d.role)throw Error("integrity: service row");}
  for(const x of rest){let p=s.positions[x.positionAlias];if(!p||p.mat!==x.matAlias||p.blanket!==x.blanketAlias)throw Error("integrity: rest row")}
 }
 function step(s,event={}){
  if(s.terminal)return s;
  const d=cp(s);validate(d);
  if(event.close)d.service[event.close].operating=false;
  if(event.withdraw){const [service,who]=event.withdraw;d.service[service].offers=d.service[service].offers.filter(x=>x!==who)}
  if(event.revoke)d.service[event.revoke].authority=false;
  if(event.providerLeaves)d.slots[B].loc=event.providerLeaves;
  if(event.providerInterrupted)d.slots[B].ready=false;
  if(event.powerOff)d.power[event.powerOff]=false;
  if(event.removeRow)delete d.service[event.removeRow];
  if(event.removeAsset)delete d.asset;
  validate(d);
  const pending=ids.filter(w=>d.slots[w].job).sort((x,y)=>d.slots[x].job.seq-d.slots[y].job.seq),busy=new Set(pending),used=new Set();
  d.minute+=c.comparison.serviceMinutes;
  for(const who of pending){
   const u=d.slots[who],j=u.job,z=d.service[j.service],def=defs[j.service],provider=d.slots[z.provider];
   let ok=u.ready&&u.inside&&u.loc===def.role&&z.operating===true&&!!provider&&z.provider!==who&&provider.ready&&provider.inside&&provider.loc===def.role&&z.authority===true&&z.allowed.includes(who)&&!busy.has(z.provider)&&!used.has(z.provider)&&(!z.requiresPower||d.power[def.role]===true);
   let effect=null;
   if(ok&&def.role==="C"){
    const asset=d.asset,dest=who===P?CC.playerEndpoint:who===A?CC.npcEndpoint:null;
    ok=!!dest&&z.offers.includes(who)&&asset.owner===CC.owner&&asset.custodian===CC.owner&&asset.parent===body.physicalParentAlias&&((who===P&&!d.bagBlocked)||(who===A&&u.receivedEndpoint===null));
    if(ok){asset.owner=who;asset.custodian=who;asset.parent=dest.parent;u.receivedEndpoint=cp(dest);effect="body_received"}
   }else if(ok&&def.role==="G"){
    const report=d.providerReports[z.provider]?.[GG.claim.id];
    ok=!!report&&eq(report,GG.claim);
    if(ok){if(!u.reports[report.id]){u.reports[report.id]=cp(report);effect="claim_received"}else effect="existing_claim"}
   }else if(ok&&def.role==="M"){effect="contact_acknowledged";}
   else if(ok&&["H","R"].includes(def.role)){
    const p=d.positions[c.comparison[def.role].position];
    if(!p.grants.includes(who))p.grants.push(who);effect="permission_granted";
   }
   if(ok){used.add(z.provider);d.claims.push({who,service:j.service,effect,minute:d.minute});}
   d.receipts[j.key].public=ok?{status:"completed",effect}:{status:"not_completed"};u.job=null;
  }
  if(event.terminal)d.terminal=true;
  validate(d);return d;
 }
 const action=(s,who,id,role)=>{submit(s,who,id,request(role));return s};
 run("F01_source_roles",()=>{const s=fixture();ck("roles",manifest.manifestInputs.placePurposeRoles.map(x=>x.role),["H","C","M","G","R"]);ck("finite_C",[s.asset.amount,s.asset.mass],[280,300]);ck("source",[s.asset.id,s.asset.source,s.asset.lot],[CC.asset,"source.C.food",CC.lot]);ck("conditional_care_inactive",manifest.manifestInputs.conditionalCareBranch.selectedForDefaultMaterialPool,false);ck("initial_operator_null",Object.values(s.service).every(x=>x.provider===null&&x.operating===null),true);ck("existing_npc_count",manifest.manifestInputs.authoredActorRoleBindings.length,3);ck("no_extra_staff",Object.keys(s.slots),ids);ck("prior_audits",[npc.verification.failed,hand.verification.failed],[0,0]);ck("positions",Object.keys(s.positions).sort(),["H.rest.position.1","R.rest.position.1"]);});
 run("F02_explicit_C_transfer",()=>{let s=variant("C"),b=cp(s);ck("admit",submit(s,P,"take",request("C")).status,"pending");ck("no_time",s.minute,0);ck("no_move_on_offer",s.asset,b.asset);s=step(s);ck("owner",s.asset.owner,P);ck("custodian",s.asset.custodian,P);ck("parent",s.asset.parent,CC.playerEndpoint.parent);ck("exact_endpoint",s.slots[P].receivedEndpoint,CC.playerEndpoint);ck("physical_identity",physical(s),physical(b));ck("no_need_effect",need(s),need(b));ck("receipt",s.receipts[P+"/take"].public,{status:"completed",effect:"body_received"});ck("minute",s.minute,1)});
 run("F03_no_default_operator",()=>{let s=fixture();s.slots[P].loc="C";s.slots[P].known.push(CC.service);ck("same_known_admission",submit(s,P,"claim",request("C")).status,"pending");s=step(s);ck("neutral",status(s,P,"claim"),"not_completed");ck("stock_preserved",s.asset.owner,CC.owner)});
 for(const [id,mut,event] of [["F04_closed",s=>{}, {close:CC.service}],["F05_no_delegation",s=>{}, {revoke:CC.service}],["F06_offer_withdrawn",s=>{}, {withdraw:[CC.service,P]}],["F07_provider_leaves",s=>{}, {providerLeaves:"G"}],["F08_provider_interrupted",s=>{}, {providerInterrupted:true}],["F09_exterior",s=>s.slots[P].inside=false,{}],["F10_access_denied",s=>s.service[CC.service].allowed=[],{}],["F11_destination_occupied",s=>s.bagBlocked=true,{}]])run(id,()=>{let s=variant("C");mut(s);const b=cp(s.asset);ck("P0_pending",submit(s,P,"claim",request("C")).status,"pending");s=step(s,event);ck("no_completion",status(s,P,"claim"),"not_completed");ck("no_transfer",s.asset,b);ck("elapsed",s.minute,1)});
 run("F12_competition",()=>{for(const order of [[P,A],[A,P]]){let s=variant("C",[P,A]),b=physical(s);for(const w of order)action(s,w,"claim","C");s=step(s);ck("first_"+order[0],s.asset.owner,order[0]);ck("second_"+order[1],status(s,order[1],"claim"),"not_completed");ck("same_body_"+order[0],physical(s),b);ck("single_minute_"+order[0],s.minute,1);ck("only_one_receipt_"+order[0],s.claims.length,1)}});
 run("F13_revisit_no_restock",()=>{let s=step(action(variant("C",[P,A]),P,"take","C")),b=physical(s);s=step(s,{close:CC.service});s.service[CC.service].operating=true;s.slots[P].loc="H";s.slots[P].loc="C";s=step(action(s,A,"later","C"));ck("no_restock",s.asset.owner,P);ck("no_second_body",status(s,A,"later"),"not_completed");ck("identity",physical(s),b);ck("no_created",s.stockCreated,0)});
 run("F14_G_private_claim",()=>{let s=variant("G"),b=cp(s.asset);s=step(action(s,P,"ask","G"));ck("received",s.slots[P].reports[GG.claim.id],GG.claim);ck("not_shared",s.slots[A].reports,{});ck("stock_unchanged",s.asset,b);ck("source_not_promotion",s.slots[P].reports[GG.claim.id].origin,GG.claim.origin);s=step(action(s,P,"again","G"));ck("dedupe",Object.keys(s.slots[P].reports),[GG.claim.id]);ck("duplicate_receipt",s.receipts[P+"/again"].public.effect,"existing_claim");});
 run("F15_G_no_report",()=>{let s=variant("G");s.providerReports={};s=step(action(s,P,"ask","G"));ck("no_fabrication",status(s,P,"ask"),"not_completed");ck("no_private_record",s.slots[P].reports,{})});
 run("F16_H_R_permission",()=>{for(const role of ["H","R"]){let s=variant(role),b=need(s),ref=c.comparison[role].position;s=step(action(s,P,"permission",role),{powerOff:role});ck(role+"_permission",s.positions[ref].grants,[P]);ck(role+"_not_occupancy",s.positions[ref].occupant,null);ck(role+"_not_reservation",s.positions[ref].reservation,null);ck(role+"_no_recovery",need(s),b);ck(role+"_other_place",s.positions[c.comparison[role==="H"?"R":"H"].position].grants,[])}});
 run("F17_M_contact_only",()=>{let s=variant("M"),b=need(s);s=step(action(s,P,"help","M"));ck("contact",s.receipts[P+"/help"].public.effect,"contact_acknowledged");ck("no_treatment",s.clinicalEffects,0);ck("no_kit",s.stockCreated,0);ck("no_recovery",need(s),b)});
 run("F18_manual_not_grid",()=>{let s=step(action(variant("C"),P,"claim","C"),{powerOff:"C"});ck("manual_explicit_no_grid_dependency",status(s,P,"claim"),"completed");s=variant("C");s.service[CC.service].requiresPower=true;s=step(action(s,P,"claim","C"),{powerOff:"C"});ck("hypothetical_dependency_blocked",status(s,P,"claim"),"not_completed")});
 run("F19_hidden_truth_and_retry",()=>{let x=variant("C"),y=variant("C");y.service[CC.service].authority=false;ck("same_known_admission",submit(x,P,"x",request("C")),submit(y,P,"x",request("C")));ck("same_retry",submit(x,P,"x",request("C")).status,"pending");ck("conflict",submit(x,P,"x",request("G")).status,"conflict");ck("one_job",x.seq,1);x=step(x,{terminal:true});let b=cp(x);ck("final_retry",submit(x,P,"x",request("C")).status,"completed");ck("terminal_new",submit(x,P,"new",request("C")).status,"rejected");ck("terminal_unchanged",eq(x,b),true);ck("no_future",eq(step(x),x),true)});
 run("F20_unknown_and_integrity",()=>{let x=fixture(),y=fixture();delete y.service[CC.service];ck("unknown_same",submit(x,P,"x",request("C")),submit(y,P,"x",request("C")));ck("no_time",y.minute,0);for(const event of [{removeRow:CC.service},{removeAsset:true}]){let s=action(variant("C"),P,"claim","C"),b=cp(s);let fault=false;try{step(s,event)}catch(e){fault=String(e).includes("integrity")}ck("fault_"+Object.keys(event)[0],fault,true);ck("rollback_"+Object.keys(event)[0],eq(s,b),true)}});
 return {caseCount:new Set(checks.map(x=>x.caseId)).size,checkCount:checks.length,passed:checks.filter(x=>x.passed).length,failed:checks.filter(x=>!x.passed).length,checks,actualProductRuntimeExecuted:false,actualWorldObjectsCreated:0,actualNpcInstancesCreated:0,geographicRequests:0,llmCalls:0};
}
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const result=audit(read(process.argv[2]??"docs/research-data/first-integration-manifest-and-s2-inputs-v0.1-2026-12-07.json"),read(process.argv[3]??"docs/research-data/first-integration-actor-and-purpose-inputs-v0.1-2026-12-07.json"),read(process.argv[4]??"docs/research-data/first-integration-npc-autonomy-inputs-v0.1-2026-12-08.json"),read(process.argv[5]??"docs/research-data/first-integration-storage-and-handover-inputs-v0.1-2026-12-08.json"),read(process.argv[6]??"docs/research-data/first-integration-facility-service-inputs-v0.1-2026-12-08.json"));
console.log(JSON.stringify(result,null,2));
if(result.failed)process.exitCode=1;
