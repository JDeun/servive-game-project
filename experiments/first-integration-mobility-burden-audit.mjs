// Isolated H mobility comparison, not a game runtime.
// Run from repository root: node experiments/first-integration-mobility-burden-audit.mjs
import {readFileSync} from 'node:fs';
function audit(manifest,actor,handover,c){
 const cp=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),checks=[];let caseId;
 const check=(name,actual,expected)=>checks.push({caseId,name,actual,expected,passed:eq(actual,expected)});
 const run=(id,fn)=>{caseId=id;fn()};
 const P="actor-slot.player",bag="P.bag.base",glove="P.gloves.base",bottle="NA.water.base",box="H.storage.box",edge=c.fixture.route,gate=c.fixture.entry;
 const roots=new Set([P+".carry-candidate",P+".worn-candidate",P+".hand.fixture","actor-slot.npc-A.possession","place-role.H.shared-storage","preparation.supply"]);
 const supported=new Set([P+".carry-candidate",P+".worn-candidate",P+".hand.fixture"]);
 const rows=manifest.manifestInputs.mainMaterialUnits.filter(x=>x.unitAlias.startsWith("P.")||[bottle,box,"H.water.shared","PREP.water.500.1","PREP.water.500.2"].includes(x.unitAlias));
 const mk=()=>({minute:0,terminal:false,position:{kind:"place",id:edge.from},items:Object.fromEntries(rows.map(x=>[x.unitAlias,{parent:x.physicalParentAlias,owner:x.ownerAlias,custodian:x.custodianAlias,mass:x.derivedInitialMassG,source:x.sourceAlias,water:x.waterContentMl,food:x.foodContentG}])),profile:cp(c.fixture.carryProfiles.normal),alive:true,awake:true,ready:true,route:{id:edge.id,open:true},gate:{id:gate.id,physical:true,permission:true},known:[edge.id,gate.id],job:null,trip:null,receipts:{},observations:[],stockGranted:0,serviceUse:0});
 function chain(s,id){let seen=new Set([id]),parents=[];let row=s.items[id];if(!row)throw Error("integrity: missing asset");
  while(true){let p=row.parent;if(roots.has(p)){parents.push(p);return parents}if(seen.has(p)||!s.items[p])throw Error("integrity: invalid parent graph");seen.add(p);parents.push(p);row=s.items[p]}
 }
 function mass(s){let carried=0,contents=0;for(const [id,row] of Object.entries(s.items)){if(!Number.isSafeInteger(row.mass)||row.mass<0)throw Error("integrity: mass");const ch=chain(s,id);if(supported.has(ch.at(-1)))carried+=row.mass;if(ch.includes(bag))contents+=row.mass}
  return {carried,contents};
 }
 function burden(s){const v=mass(s),p=s.profile;if(!p||!Number.isSafeInteger(p.comfortG)||!Number.isSafeInteger(p.hardG)||p.comfortG<0||p.hardG<p.comfortG)throw Error("integrity: capacity");return v.carried>p.hardG?"blocked":v.carried>p.comfortG?"burdened":"withinComfort"}
 const stock=s=>Object.entries(s.items).map(([id,x])=>[id,x.mass,x.source,x.water,x.food]);
 const req=(kind,ref)=>({kind,ref});
 const travel=()=>req("travel",edge.id),resume=()=>req("resume",edge.id),enter=()=>req("enter",gate.id);
 const place=(s,id)=>s.position.kind==="place"&&s.position.id===id;
 function submit(s,id,r){const fp=JSON.stringify(r),previous=s.receipts[id];if(previous)return previous.fp===fp?cp(previous.public):{status:"conflict"};
  if(s.terminal||s.job||!s.known.includes(r.ref)||!["travel","resume","enter"].includes(r.kind))return {status:"rejected"};
  if(r.kind==="travel"&&(r.ref!==edge.id||!place(s,edge.from)))return {status:"rejected"};
  if(r.kind==="resume"&&(r.ref!==edge.id||s.position.kind!=="transit"||s.trip?.status!=="interrupted"||s.trip.edge!==r.ref))return {status:"rejected"};
  if(r.kind==="enter"&&(r.ref!==gate.id||!place(s,gate.from)))return {status:"rejected"};
  s.job={id,r:cp(r)};s.receipts[id]={fp,public:{status:"pending"}};return {status:"pending"};
 }
 const done=(s,status)=>{s.receipts[s.job.id].public={status};s.job=null};
 function step(s,event={}){
  if(s.terminal||!s.job)return s;
  const d=cp(s),r=d.job.r,isTravel=r.kind!=="enter";
  if(isTravel&&(!d.route||d.route.id!==edge.id))throw Error("integrity: route");
  if(!isTravel&&(!d.gate||d.gate.id!==gate.id))throw Error("integrity: gate");
  if(!d.items[bag]||!d.items["P.cell.light"])throw Error("integrity: required body");
  const b=burden(d),participates=()=>d.alive&&d.awake&&d.ready;
  const priorProgressAllowed=participates()&&b!=="blocked"&&(isTravel?d.route.open:true);
  if(isTravel&&priorProgressAllowed){
   if(r.kind==="travel"&&!d.trip){d.trip={edge:edge.id,progress:0,status:"moving"};d.position={kind:"transit",edge:edge.id}}
   if(!d.trip||d.trip.edge!==edge.id||d.position.kind!=="transit")throw Error("integrity: journey");
   d.trip.status="moving";
   d.trip.progress=Math.min(edge.workQuanta,d.trip.progress+c.fixture.progressPerMinute[b]);
  }
  if("profile" in event)d.profile=cp(event.profile);
  if("routeOpen" in event&&d.route)d.route.open=event.routeOpen;
  if("ready" in event)d.ready=event.ready;
  if("alive" in event)d.alive=event.alive;
  if("entryPhysical" in event&&d.gate)d.gate.physical=event.entryPhysical;
  if("entryPermission" in event&&d.gate)d.gate.permission=event.entryPermission;
  if(event.removeBody)delete d.items[event.removeBody];
  if(event.removeBody||!d.items[bag]||!d.items["P.cell.light"])throw Error("integrity: body removed from fixture");
  const nowBurden=burden(d);
  d.minute++;
  if(isTravel){
   if(!priorProgressAllowed||!participates()||nowBurden==="blocked"||!d.route.open){
    if(d.trip){d.trip.status="interrupted";d.position={kind:"transit",edge:edge.id};}
    done(d,d.trip?"interrupted":"not_completed");
   }else if(d.trip.progress===edge.workQuanta){d.trip.status="arrived";d.position={kind:"place",id:edge.to};d.observations.push({kind:"arrival",place:edge.to,minute:d.minute});done(d,"completed")}
   else d.receipts[d.job.id].public={status:"moving"};
  }else{
   if(priorProgressAllowed&&participates()&&nowBurden!=="blocked"&&d.gate.physical===true&&d.gate.permission===true){d.position={kind:"place",id:gate.to};d.observations.push({kind:"entry",place:gate.to,minute:d.minute});done(d,"completed")}
   else done(d,"not_completed");
  }
  return d;
 }
 function finish(s){let n=0;while(s.job&&n++<20)s=step(s);if(s.job)throw Error("unbounded fixture");return s}
 const give=s=>{s.items[bottle].parent=bag;s.items[bottle].owner=P;s.items[bottle].custodian=P};
 const buy=s=>{for(const id of ["PREP.water.500.1","PREP.water.500.2"]){s.items[id].parent=bag;s.items[id].owner=P;s.items[id].custodian=P}};
 const depart=s=>{submit(s,"travel",travel());return s};
 const arrive=()=>finish(depart(mk()));
 const status=(s,id)=>s.receipts[id]?.public.status;
 run("M01_source_and_mass",()=>{let s=mk();check("base_carry",mass(s).carried,4260);check("base_contents_including_cell",mass(s).contents,1500);check("max_bag",actor.actorInputs.actorBurdenBoundary.actorComparisons[0].maximumBagContentsG,2540);check("original_capacity_unbound",actor.actorInputs.actorBurdenBoundary.actorCarryLimitG,null);check("prior_handover_scope",handover.verification.failed,0);check("manifest_actual",manifest.actualRunFactoryAdmissionAllowed,false);check("actual_profile",c.actualBindings.capacity,null)});
 run("M02_store_hand_gift_buy",()=>{let s=mk(),b=stock(s);s.items[glove].parent=P+".hand.fixture";check("hand_total",mass(s),{carried:4260,contents:1400});s.items[glove].parent=box;check("store_total",mass(s),{carried:4160,contents:1400});s.items[glove].parent=bag;give(s);check("gift_total",mass(s),{carried:4780,contents:2020});check("unchanged_stock",stock(s),b);s=mk();buy(s);check("purchase_total",mass(s),{carried:5300,contents:2540});check("nominal_bag_not_actor_limit",burden(s),"burdened")});
 run("M03_normal_and_burdened",()=>{let a=arrive(),b=mk();give(b);b=finish(depart(b));check("normal_minutes",a.minute,3);check("burdened_minutes",b.minute,6);check("same_progress",a.trip.progress,b.trip.progress);check("outside_only",a.position.id,gate.from);check("no_service",a.serviceUse,0);check("arrival_not_entry",a.observations.map(x=>x.kind),["arrival"])});
 run("M04_equal_threshold",()=>{let s=mk();s.profile={comfortG:4260,hardG:4260};check("equality",burden(s),"withinComfort");s=finish(depart(s));check("allowed",status(s,"travel"),"completed")});
 run("M05_same_load_tired",()=>{let s=mk();s.profile=cp(c.fixture.carryProfiles.tired);check("same_load_burdened",burden(s),"burdened");s=finish(depart(s));check("minutes",s.minute,6)});
 run("M06_block_depart",()=>{let s=mk();give(s);s.profile=cp(c.fixture.carryProfiles.tired);const b=stock(s);check("hard",burden(s),"blocked");check("P0_no_hidden_truth",submit(s,"travel",travel()).status,"pending");s=step(s);check("status",status(s,"travel"),"not_completed");check("still_origin",s.position.id,edge.from);check("no_drop",stock(s),b);check("elapsed",s.minute,1)});
 run("M07_dynamic_speed",()=>{let s=depart(mk());s=step(s,{profile:c.fixture.carryProfiles.tired});check("first_prior_interval",s.trip.progress,4);s=step(s);check("next_slower",s.trip.progress,6);s=finish(s);check("total",s.minute,5)});
 run("M08_midroute_hard_loss",()=>{let s=depart(mk()),b=stock(s);s=step(s,{profile:c.fixture.carryProfiles.severe});check("interrupt",status(s,"travel"),"interrupted");check("progress_retained",s.trip.progress,4);check("transit_not_origin",s.position.kind,"transit");check("stock_retained",stock(s),b);check("no_auto_resume",step(s),s);s.profile=cp(c.fixture.carryProfiles.normal);check("explicit_resume",submit(s,"resume",resume()).status,"pending");s=finish(s);check("arrival_after_remaining",s.minute,3);check("old_receipt",status(s,"travel"),"interrupted");check("new_receipt",status(s,"resume"),"completed")});
 run("M09_closure_at_endpoint",()=>{let s=depart(mk());s=step(step(s));s=step(s,{routeOpen:false});check("full_progress",s.trip.progress,12);check("not_arrived",s.position.kind,"transit");check("no_arrival_record",s.observations,[]);check("interrupted",status(s,"travel"),"interrupted");s.route.open=true;submit(s,"resume",resume());s=step(s);check("recheck_minute",s.minute,4);check("no_extra_progress",s.trip.progress,12);check("arrival",s.position.id,edge.to)});
 run("M10_initial_closure",()=>{let a=mk(),b=mk();b.route.open=false;check("same_admission",submit(a,"travel",travel()),submit(b,"travel",travel()));b=step(b);check("not_started",b.position.id,edge.from);check("no_trip",b.trip,null);check("neutral_failure",status(b,"travel"),"not_completed")});
 run("M11_entry_success",()=>{let s=arrive();check("enter_P0",submit(s,"enter",enter()).status,"pending");check("still_exterior",s.position.id,gate.from);s=step(s);check("inside",s.position.id,gate.to);check("time",s.minute,4);check("no_stock_grant",s.stockGranted,0);check("no_service",s.serviceUse,0)});
 run("M12_entry_denials",()=>{for(const event of [{entryPhysical:false},{entryPermission:false},{ready:false}]){let s=arrive();submit(s,"enter",enter());s=step(s,event);check("denied_"+Object.keys(event)[0],status(s,"enter"),"not_completed");check("exterior_"+Object.keys(event)[0],s.position.id,gate.from);check("no_entry_record_"+Object.keys(event)[0],s.observations.map(x=>x.kind),["arrival"])}});
 run("M13_no_remote_entry_or_replan",()=>{let s=mk();check("no_remote_entry",submit(s,"e",enter()).status,"rejected");depart(s);s=step(s,{routeOpen:false});check("no_teleport",submit(s,"t2",travel()).status,"rejected");check("no_other_edge",submit(s,"reroute",req("resume","fiction.other")).status,"rejected");check("same_position",s.position.kind,"transit")});
 run("M14_unknown_refs",()=>{let a=mk(),b=mk();a.known=[];b.known=[];delete b.route;check("unknown_same_rejection",submit(a,"t",travel()),submit(b,"t",travel()));check("no_clock",b.minute,0)});
 run("M15_integrity_rollback",()=>{for(const [name,mut] of [["route",s=>delete s.route],["profile",s=>s.profile=null],["inverted_profile",s=>s.profile={comfortG:5000,hardG:4000}],["missing_cell",s=>delete s.items["P.cell.light"]],["cycle",s=>s.items[bag].parent=glove]]){let s=depart(mk());mut(s);const before=cp(s);let fault=false;try{step(s)}catch(e){fault=String(e).includes("integrity")}check("fault_"+name,fault,true);check("rollback_"+name,eq(s,before),true)}let s=depart(mk()),b=cp(s);let fault=false;try{step(s,{removeBody:glove})}catch(e){fault=String(e).includes("integrity")}check("P2_fault",fault,true);check("P1_draft_not_committed",eq(s,b),true)});
 run("M16_read_retry_terminal",()=>{let s=depart(mk());check("pending",submit(s,"travel",travel()).status,"pending");check("no_elapsed",s.minute,0);check("conflict",submit(s,"travel",enter()).status,"conflict");s=step(s);let b=cp(s);check("moving_receipt",submit(s,"travel",travel()).status,"moving");check("no_extra_progress",eq(s,b),true);check("busy",submit(s,"other",enter()).status,"rejected");s=finish(s);s.terminal=true;check("terminal_replay",submit(s,"travel",travel()).status,"completed");check("new_rejected",submit(s,"enter",enter()).status,"rejected");check("terminal_step",step(s),s)});
 run("M17_partition_and_death",()=>{let s=depart(mk());s=step(s);s=step(s);s=step(s,{alive:false});check("death_blocks_endpoint",s.position.kind,"transit");check("progress_preserved",s.trip.progress,12);check("no_arrival",s.observations,[]);check("elapsed",s.minute,3);check("old_result",status(s,"travel"),"interrupted")});
 return {caseCount:new Set(checks.map(x=>x.caseId)).size,checkCount:checks.length,passed:checks.filter(x=>x.passed).length,failed:checks.filter(x=>!x.passed).length,checks,actualProductRuntimeExecuted:false,actualWorldObjectsCreated:0,geographicRequests:0};
}
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const result=audit(read(process.argv[2]??"docs/research-data/first-integration-manifest-and-s2-inputs-v0.1-2026-12-07.json"),read(process.argv[3]??"docs/research-data/first-integration-actor-and-purpose-inputs-v0.1-2026-12-07.json"),read(process.argv[4]??"docs/research-data/first-integration-storage-and-handover-inputs-v0.1-2026-12-08.json"),read(process.argv[5]??"docs/research-data/first-integration-mobility-and-burden-inputs-v0.1-2026-12-08.json"));
console.log(JSON.stringify(result,null,2));
if(result.failed)process.exitCode=1;
