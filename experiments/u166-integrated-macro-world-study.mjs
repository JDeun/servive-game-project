import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const pins={
  "history": {
    "path": "docs/research-data/war-kr-01-timed-history-v0.2-2026-12-03.json",
    "blob": "63feb0c9ccbb2c608f352acc78f4805edf04fe1d"
  },
  "catalogue": {
    "path": "docs/research-data/world-event-catalogue-v0.1-2026-12-03.json",
    "blob": "b855f16f7cec6285e31ba2d83e57d5c0bb6eb552"
  },
  "policy": {
    "path": "docs/research-data/world-event-generation-policy-v0.1-2026-12-03.json",
    "blob": "06cdd5cd7195f1e1fba8300a6869d46d5ddda375"
  }
};
const inputs={};
for(const [key,pin] of Object.entries(pins)){
 const bytes=readFileSync(new URL("../"+pin.path,import.meta.url));
 const blob=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
 if(blob!==pin.blob)throw Error("Pinned input changed: "+pin.path);
 inputs[key]=JSON.parse(bytes.toString("utf8"));
}
function study(inputs,pins){
 const {history:h,catalogue:c,policy:p}=inputs;
 const r=p.testRecipe,slot=10080; // Explicit synthetic integration adapter, not a climate or conflict rate.
 const clone=x=>JSON.parse(JSON.stringify(x));
 const ord=(a,b)=>a<b?-1:a>b?1:0;
 function canonical(v){if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==="object")return Object.fromEntries(Object.keys(v).sort(ord).map(k=>[k,canonical(v[k])]));return v;}
 const key=v=>JSON.stringify(canonical(v)),eq=(a,b)=>key(a)===key(b);
 const tests={};function check(k,v){tests[k]=Boolean(v);}
 function fails(f){try{f();return false;}catch{return true;}}
 const definitions=new Map(c.definitions.map(d=>[d.id,d])),routes=new Map(p.rows.map(d=>[d.definitionId,d]));
 function validateInputs(h,c,p){
   if(p.basisCatalogueBlob!==pins.catalogue.blob||h.status!=="timed-authoring-candidate-not-approved"||c.status!=="research-candidate-not-executable"||!p.status.includes("production weights unresolved"))throw Error("input binding");
   if(!Array.isArray(h.anchors)||h.anchors.length!==6||h.anchors.some((a,i)=>a.order!==i||!Number.isSafeInteger(a.relativeMinute)||(i===0?a.relativeMinute!==0:a.relativeMinute<=h.anchors[i-1].relativeMinute))||h.anchors.at(-1).relativeMinute!==h.durationDays*1440)throw Error("anchor order");
   if(new Set(c.definitions.map(d=>d.id)).size!==c.definitions.length||p.rows.length!==c.definitions.length||new Set(p.rows.map(d=>d.definitionId)).size!==p.rows.length)throw Error("catalogue coverage");
   // Q1-51 P0 보충(2026-12-11): finalWeight/finalDuration은 null이 아니라
   // 구조화된 저작 바인딩 객체다. 값은 저작 바인딩이지 생산 승인·보정 실측값이
   // 아니며 정책 status는 여전히 "production weights unresolved"이다.
   const q1FwKinds=new Set(["not_weighted","group_weight","block_share_per_14day_block","outcome_weight_as_planned","outcome_weight_cancelled"]);
   const q1FdKinds=new Set(["timed_review","instant_record","committed_action_receipt_stage","selected_interval","until_authorized_review","instant_transition","durable_transition","timed_active_episode","instant_once","until_authorized_release","until_arrival_or_cancellation","instant_transfer"]);
   const q1WeightOk=w=>w!==null&&typeof w==="object"&&Number.isSafeInteger(w.value)&&w.value>=0&&q1FwKinds.has(w.kind)&&typeof w.basis==="string"&&w.basis.length>0;
   const q1DurationOk=v=>v!==null&&typeof v==="object"&&q1FdKinds.has(v.kind)&&typeof v.basis==="string"&&v.basis.length>0;
   for(const row of p.rows){const def=c.definitions.find(d=>d.id===row.definitionId);if(!def||row.scope!==def.scope||row.lifecycle!==def.lifecycle||row.phaseGuard!==def.phase||row.effectRef!==def.effectRef||!Object.hasOwn(c.effectContracts,row.effectRef)||!q1WeightOk(row.finalWeight)||!q1DurationOk(row.finalDuration))throw Error("policy mismatch");}
   const groupIds=p.testRecipe.groups.flatMap(g=>g.members);
   if(new Set(groupIds).size!==groupIds.length||!eq([...groupIds].sort(ord),p.rows.filter(d=>d.route==="environment_recipe").map(d=>d.definitionId).sort(ord)))throw Error("group coverage");
   if(!Number.isSafeInteger(p.testRecipe.denominator)||p.testRecipe.denominator<=0||p.testRecipe.denominator>0x40000000||(p.testRecipe.denominator&(p.testRecipe.denominator-1))!==0)throw Error("bad denominator");
   for(const profile of Object.values(p.testRecipe.profiles))for(const g of p.testRecipe.groups){let sum=0;for(const id of g.members){const x=profile[id];if(!x||typeof x.eligible!=="boolean"||!Number.isSafeInteger(x.weight)||x.weight<0||(!x.eligible&&x.weight!==0)||!Array.isArray(x.durations)||!x.durations.length||!x.durations.every(d=>Number.isSafeInteger(d)&&d>0))throw Error("invalid recipe");sum+=x.weight;}if(sum>p.testRecipe.denominator)throw Error("overflow");}
 }
 validateInputs(h,c,p);
 check("pinned_input_crossrefs_and_all_51_routes",definitions.size===51&&routes.size===51&&Object.keys(c.effectContracts).length===19);
 check("mismatched_route_input_rejected",fails(()=>{const bad=clone(p);bad.rows[0].effectRef="bad";validateInputs(h,c,bad);}));
 check("unresolved_recipe_rejected",fails(()=>{const bad=clone(p);bad.testRecipe.profiles.warm["ENV.heat"].weight=null;validateInputs(h,c,bad);}));
 // U165's keyed mixer and categorical group planner adapted to an explicit simulated-minute adapter.
 function draw(seed,k,denom){let v=2166136261;for(const ch of JSON.stringify(["U165",seed,k]))v=Math.imul(v^ch.charCodeAt(0),16777619);v^=v>>>16;v=Math.imul(v,0x7feb352d);v^=v>>>15;v=Math.imul(v,0x846ca68b);v^=v>>>16;return (v>>>0)&(denom-1);}
 function envPlan(seed,name,scopeList=r.scopes,groupList=r.groups,roll=draw){
   const profile=r.profiles[name];if(!profile)throw Error("unknown profile");
   const episodes=[];
   for(const scope of [...scopeList].sort(ord))for(const g of [...groupList].sort((a,b)=>ord(a.id,b.id))){
     let until=0;
     for(let t=0;t<r.horizon;t++){
       if(t<until)continue;
       let ticket=roll(seed,[name,scope,g.id,t,"occurrence"],r.denominator),selected=null;
       if(!Number.isSafeInteger(ticket)||ticket<0||ticket>=r.denominator)throw Error("bad draw");
       for(const id of [...g.members].sort(ord)){const q=profile[id];if(!q.eligible||q.weight===0)continue;if(ticket<q.weight){selected=id;break;}ticket-=q.weight;}
       if(selected===null)continue;
       const ds=profile[selected].durations,d=ds[roll(seed,[name,scope,g.id,t,"duration",selected],16)%ds.length];
       until=t+d;
       episodes.push({episode:key([r.id,scope,g.id,t,selected]),definitionId:selected,scope,group:g.id,start:t*slot,end:until*slot});
     }
   }
   return episodes.sort((a,b)=>a.start-b.start||ord(a.episode,b.episode));
 }
 const supported=new Set([...p.rows.filter(d=>d.route==="environment_recipe").map(d=>d.definitionId),"SVC.power_interruption","PHY.structural_damage","REC.partial_restoration","REC.aid_plan","REC.aid_arrival","REC.aid_distribution","REC.support_cancellation"]);
 const scopeRegistry={region:["A","B"],service:["svc-A"],site:["site-A"]};
 function cmd(id,at,definitionId,scope,op,payload){return {id,at,phaseOrder:op==="end"?1:2,definitionId,scope,op,payload};}
 function fixture(withDistribution=true){
   const a=[
    cmd("block-1-start",10,"SVC.power_interruption","svc-A","start",{episode:"block-1"}),
    cmd("block-2-start",12,"SVC.power_interruption","svc-A","start",{episode:"block-2"}),
    cmd("block-1-end",15,"SVC.power_interruption","svc-A","end",{episode:"block-1"}),
    cmd("block-2-end",20,"SVC.power_interruption","svc-A","end",{episode:"block-2"}),
    cmd("stale-repair",21,"REC.partial_restoration","svc-A","repair",{expectedRevision:3,units:1}),
    cmd("valid-repair",22,"REC.partial_restoration","svc-A","repair",{expectedRevision:4,units:1}),
    cmd("physical-state",23,"PHY.structural_damage","site-A","damage",{units:2}),
    cmd("plan",24,"REC.aid_plan","A","plan",{}),
    cmd("arrive",25,"REC.aid_arrival","site-A","transfer",{from:"source",to:"site",units:3}),
    cmd("cancel",27,"REC.support_cancellation","A","cancel",{})
   ];
   if(withDistribution)a.push(cmd("distribute",26,"REC.aid_distribution","site-A","transfer",{from:"site",to:"person",units:2}),cmd("overdraw",28,"REC.aid_distribution","site-A","transfer",{from:"site",to:"person",units:2}));
   return a;
 }
 function schedule(episodes,extra=[]){
   const anchors=h.anchors.map(a=>({id:"macro:"+a.id,at:a.relativeMinute,phaseOrder:0,op:"anchor",anchorId:a.id}));
   const env=episodes.flatMap(e=>[cmd("env-start:"+e.episode,e.start,e.definitionId,e.scope,"start",{episode:e.episode,group:e.group}),cmd("env-end:"+e.episode,e.end,e.definitionId,e.scope,"end",{episode:e.episode,group:e.group})]);
   const all=[...anchors,...env,...extra].sort((a,b)=>a.at-b.at||a.phaseOrder-b.phaseOrder||ord(a.id,b.id));
   if(new Set(all.map(x=>x.id)).size!==all.length)throw Error("duplicate event id");
   return all;
 }
 function initial(binding){return {binding,now:-1,facts:clone(h.initialFacts),anchorLog:[],weather:{},service:{active:{},revision:0,level:1,repairUnits:1,usedRepairUnits:0},site:{damage:0,revision:0},stock:{source:5,site:0,person:0},supportPlan:"none",applied:{},journal:[],rejections:[]};}
 function apply(state,e,manifest){
   const reject=reason=>({status:"rejected",reason,state});
   const fp=key(e);
   if(Object.hasOwn(state.applied,e.id))return state.applied[e.id]===fp?{status:"replay",state}:reject("payload_conflict");
   if(!manifest.has(e.id)||manifest.get(e.id)!==fp)return reject("not_authorized");
   if(e.at!==state.now)return reject("clock_mismatch");
   const s=clone(state);
   if(e.op==="anchor"){
     const a=h.anchors.find(x=>x.id===e.anchorId);
     if(!a||e.at!==a.relativeMinute||s.anchorLog.length!==a.order||!Object.entries(a.requires).every(([k,v])=>s.facts[k]===v)||!Object.keys(a.sets).every(k=>Object.hasOwn(h.initialFacts,k)))return reject("anchor_guard");
     Object.assign(s.facts,a.sets);s.anchorLog.push(a.id);
   }else{
     const d=definitions.get(e.definitionId),route=routes.get(e.definitionId);
     if(!d||!route||!supported.has(d.id))return reject("unsupported_definition");
     if(!scopeRegistry[d.scope]?.includes(e.scope))return reject("invalid_scope");
     if(d.phase==="active"&&s.facts.conflict!=="active")return reject("phase_guard");
     const q=e.payload||{};
     if(route.route==="environment_recipe"&&d.effectRef==="weather_episode"){
       if(!["start","end"].includes(e.op)||route.exclusiveGroup!==q.group||typeof q.episode!=="string")return reject("invalid_weather");
       if(e.op==="start"){
         if(Object.hasOwn(s.weather,q.episode)||Object.values(s.weather).some(v=>v.scope===e.scope&&v.group===q.group))return reject("exclusive_group");
         s.weather[q.episode]={scope:e.scope,group:q.group,definitionId:d.id};
       }else{const active=s.weather[q.episode];if(!active||active.scope!==e.scope||active.group!==q.group||active.definitionId!==d.id)return reject("episode_missing");delete s.weather[q.episode];}
     }else if(d.id==="SVC.power_interruption"){
       if(d.effectRef!=="service_constraint"||typeof q.episode!=="string")return reject("invalid_service");
       if(e.op==="start"){if(Object.hasOwn(s.service.active,q.episode))return reject("episode_exists");s.service.active[q.episode]=true;}
       else if(e.op==="end"){if(!Object.hasOwn(s.service.active,q.episode))return reject("episode_missing");delete s.service.active[q.episode];}else return reject("invalid_op");
       s.service.revision++;
     }else if(d.id==="PHY.structural_damage"){
       if(e.op!=="damage"||!Number.isSafeInteger(q.units)||q.units<=0)return reject("invalid_damage");
       s.site.damage+=q.units;s.site.revision++;
     }else if(d.id==="REC.partial_restoration"){
       if(e.op!=="repair"||q.expectedRevision!==s.service.revision)return reject("stale_revision");
       if(Object.keys(s.service.active).length)return reject("active_blocker");
       if(!Number.isSafeInteger(q.units)||q.units<=0||q.units>s.service.repairUnits||s.service.level+q.units>3)return reject("repair_budget");
       s.service.level+=q.units;s.service.repairUnits-=q.units;s.service.usedRepairUnits+=q.units;s.service.revision++;
     }else if(d.id==="REC.aid_plan"){
       if(e.op!=="plan"||s.supportPlan!=="none")return reject("invalid_plan");s.supportPlan="announced";
     }else if(d.id==="REC.support_cancellation"){
       if(e.op!=="cancel"||s.supportPlan!=="announced")return reject("invalid_cancel");s.supportPlan="cancelled";
     }else if(d.id==="REC.aid_arrival"||d.id==="REC.aid_distribution"){
       const pair=d.id==="REC.aid_arrival"?["source","site"]:["site","person"];
       if(e.op!=="transfer"||q.from!==pair[0]||q.to!==pair[1]||!Number.isSafeInteger(q.units)||q.units<=0||s.stock[q.from]<q.units)return reject("invalid_transfer");
       if(d.id==="REC.aid_arrival"&&s.supportPlan!=="announced")return reject("arrival_without_plan");
       s.stock[q.from]-=q.units;s.stock[q.to]+=q.units;
     }else return reject("unsupported_effect");
   }
   s.applied[e.id]=fp;s.journal.push({id:e.id,at:e.at});return {status:"committed",state:s};
 }
 function runTo(state,events,to){
   if(!Number.isSafeInteger(to)||to<state.now)throw Error("backward clock");
   const manifest=new Map(events.map(e=>[e.id,key(e)]));let s=clone(state);
   for(const e of events){if(e.at<=state.now||e.at>to)continue;s.now=e.at;const result=apply(s,e,manifest);s=result.state;if(result.status==="rejected")s.rejections.push({id:e.id,at:e.at,reason:result.reason});}
   s.now=to;return s;
 }
 const binding=(seed,profile)=>({scenarioId:h.scenarioId,historyVersion:h.contentVersion,seed,profile,pins:clone(pins),slotMinutes:slot,researchOnly:true});
 const worldEnd=h.anchors.at(-1).relativeMinute,finish=worldEnd+3*slot;
 const basePlan=envPlan(0,"warm"),all=schedule(basePlan,fixture()),baseState=initial(binding(0,"warm"));
 const until=t=>runTo(baseState,all,t);
 const before=until(-1),at0=until(0),middle=until(15),clear=until(20),stale=until(21),repaired=until(22),after=until(28),ended=until(worldEnd),final=until(finish);
 check("anchor_at_zero_before_environment",before.facts.conflict==="not_started"&&at0.facts.conflict==="active"&&at0.journal[0].id==="macro:W01");
 check("overlap_end_keeps_other_blocker",Object.keys(middle.service.active).length===1&&middle.service.active["block-2"]);
 check("episode_end_not_full_restoration",Object.keys(clear.service.active).length===0&&clear.service.level===1);
 check("stale_restore_rejected_no_effect",stale.rejections.some(x=>x.id==="stale-repair"&&x.reason==="stale_revision")&&eq(stale.service,clear.service));
 check("partial_restore_debits_finite_budget",repaired.service.level===2&&repaired.service.repairUnits===0&&repaired.service.usedRepairUnits===1);
 check("finite_support_plan_and_transfer",eq(until(24).stock,{source:5,site:0,person:0})&&eq(after.stock,{source:2,site:1,person:2})&&after.supportPlan==="cancelled");
 check("overdraw_rejected_atomically",after.rejections.some(x=>x.id==="overdraw"&&x.reason==="invalid_transfer")&&eq(until(27).stock,after.stock));
 check("termination_announcement_is_not_end",until(h.anchors[4].relativeMinute).facts.conflict==="active");
 check("one_end_and_residual_damage",ended.facts.conflict==="ended"&&ended.site.damage===2&&final.site.damage===2&&eq(final.anchorLog,h.anchors.map(a=>a.id)));
 const mf=new Map(all.map(e=>[e.id,key(e)])),arrival=all.find(e=>e.id==="arrive");
 check("receipt_replay_no_double_transfer",apply(after,arrival,mf).status==="replay"&&eq(apply(after,arrival,mf).state,after));
 check("receipt_payload_conflict",apply(after,{...arrival,payload:{...arrival.payload,units:4}},mf).reason==="payload_conflict");
 const fake=cmd("fake",after.now,"REC.aid_arrival","site-A","transfer",{from:"source",to:"site",units:1});
 check("unknown_authority_rejected",apply(after,fake,mf).reason==="not_authorized");
 const unsupported=cmd("unsupported",after.now,"HLT.health_burden","A","start",{episode:"x"});
 check("unsupported_definition_fails_closed",apply(after,unsupported,new Map([[unsupported.id,key(unsupported)]])).reason==="unsupported_definition");
 const overwrite={id:"forged-anchor",at:after.now,phaseOrder:0,op:"anchor",anchorId:"W06"};
 check("overlay_cannot_force_anchor",apply(after,overwrite,new Map([[overwrite.id,key(overwrite)]])).reason==="anchor_guard");
 const noPlan=envPlan(0,"warm",r.scopes,r.groups,()=>15),quiet=runTo(baseState,schedule(noPlan),finish);
 check("zero_optional_world_valid",noPlan.length===0&&quiet.anchorLog.length===6&&quiet.facts.conflict==="ended");
 const simultaneous=envPlan(0,"warm",r.scopes,r.groups,(seed,k)=>k[4]==="duration"?1:0);
 check("parallel_environment_groups",simultaneous.filter(e=>e.scope==="A"&&e.start===0).length===3&&Object.keys(runTo(baseState,schedule(simultaneous),0).weather).length===6);
 const seen=new Set();let independent=true,replayed=true,partitioned=true,stableAnchors=true,scopeInvariant=true,actionIndependent=true,conserved=true,environmentExclusive=true,validJournal=true;
 let plans=0,episodeCount=0,min=Infinity,max=0,postEndCount=0;
 for(let seed=0;seed<64;seed++)for(const profile of ["warm","cool"]){
   const a=envPlan(seed,profile),b=envPlan(seed,profile,[...r.scopes].reverse(),[...r.groups].reverse().map(g=>({...g,members:[...g.members].reverse()})));
   independent&&=eq(a,b);scopeInvariant&&=eq(a.filter(e=>e.scope==="A"),envPlan(seed,profile,["A"]));
   const events=schedule(a,fixture()),s0=initial(binding(seed,profile)),one=runTo(s0,events,finish);
   const split=runTo(runTo(runTo(runTo(s0,events,15),events,h.anchors[3].relativeMinute),events,worldEnd),events,finish);
   const resume=runTo(clone(runTo(s0,events,25)),events,finish);
   partitioned&&=eq(one,split);replayed&&=eq(one,resume);stableAnchors&&=eq(one.anchorLog,h.anchors.map(x=>x.id))&&eq(one.facts,final.facts);
   const alternative=runTo(s0,schedule(a,fixture(false)),finish);
   const externalLog=s=>s.journal.filter(x=>x.id.startsWith("macro:")||x.id.startsWith("env-"));
   actionIndependent&&=eq(externalLog(one),externalLog(alternative))&&one.stock.person===2&&alternative.stock.person===0;
   conserved&&=Object.values(one.stock).reduce((x,y)=>x+y,0)===5&&one.service.repairUnits+one.service.usedRepairUnits===1;
   environmentExclusive&&=a.every((x,i)=>a.slice(i+1).every(y=>x.scope!==y.scope||x.group!==y.group||x.end<=y.start||y.end<=x.start));
   validJournal&&=new Set(one.journal.map(x=>x.id)).size===one.journal.length&&one.rejections.length===2&&Object.keys(one.weather).length===0;
   for(const e of a)seen.add(e.definitionId);
   if(a.some(e=>e.start<worldEnd&&e.end>worldEnd))postEndCount++;
   plans++;episodeCount+=a.length;min=Math.min(min,a.length);max=Math.max(max,a.length);
 }
 check("reversed_iteration_same_plan_128",independent);
 check("one_clock_partition_equal_128",partitioned);
 check("serialized_restore_equal_128",replayed);
 check("fixed_anchors_same_128",stableAnchors);
 check("scope_projection_no_shared_budget_128",scopeInvariant);
 check("two_actor_outcome_variants_same_external_log_128",actionIndependent);
 check("finite_ledgers_128",conserved);
 check("exclusive_environment_group_128",environmentExclusive);
 check("journal_unique_and_expected_rejections_128",validJournal);
 check("all_six_environment_definitions_exercised",seen.size===6);
 check("environment_can_remain_after_end",postEndCount>0);
 const coverage=[
 ["M01","limited_pass","fixed_anchors_same_128"],
 ["M02","limited_pass","zero_optional_world_valid"],
 ["M03","partial","environment repeat via U165 planner; global optional single-occurrence constraint not integrated"],
 ["M04","limited_pass","parallel_environment_groups"],
 ["M05","limited_pass","overlap_end_keeps_other_blocker"],
 ["M06","not_run","shared-cause effect identity and derived dependency rules not implemented"],
 ["M07","limited_pass","stale_restore_rejected_no_effect"],
 ["M08","partial","environment profiles differ; no season-to-service/asset effect integration"],
 ["M09","limited_pass","two_actor_outcome_variants_same_external_log_128"],
 ["M10","limited_pass","scope_projection_no_shared_budget_128"],
 ["M11","limited_pass","one_clock_partition_equal_128; serialized_restore_equal_128"],
 ["M12","limited_pass","one_end_and_residual_damage; environment_can_remain_after_end"],
 ["M13","not_run","actual per-actor observation and card projection next"],
 ["M14","not_run","same-time exclusive authority proposals need deterministic rejection/resolution"]
 ];
 return {scope:"P1-C1 integrated research harness; pinned existing data, synthetic environment and civil service/asset/aid transactions only; no military event generation or real geography",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,pins,sourceDefinitions:definitions.size,sourceEffectContracts:Object.keys(c.effectContracts).length,typedSupportedDefinitions:supported.size,unsupportedDefinitions:definitions.size-supported.size,environmentDefinitionsExercised:[...seen].sort(ord),plans,environmentEpisodes:episodeCount,range:[min,max],plansWithEnvironmentResidualAfterEnd:postEndCount,coverage:coverage.map(([id,status,evidence])=>({id,status,evidence})),closure:"open",fixture:{after:{stock:after.stock,service:after.service,site:after.site,rejections:after.rejections},finalFacts:final.facts}};
}
const result=study(inputs,pins);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)throw Error("Integrated research assertions failed");
