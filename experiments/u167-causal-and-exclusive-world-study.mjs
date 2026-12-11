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
// U167 is an adapted copy of the exact U166 research function; its original remains unchanged.
// Base U166 blob: bc28277bdba8adad3f252029e0f2bbf2467ea211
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
 const supported=new Set([...p.rows.filter(d=>d.route==="environment_recipe").map(d=>d.definitionId),"SVC.power_interruption","PHY.structural_damage","REC.partial_restoration","REC.aid_plan","REC.aid_arrival","REC.aid_distribution","REC.support_cancellation","PHY.stock_quality_loss","GOV.local_control_change"]);
 const scopeRegistry={region:["A","B"],service:["svc-A","fn-A","fn-B","fn-C","fn-D","fn-E"],site:["site-A"],asset:["lot-X"],fictional_zone:["Z1","Z2"]};
 // Abstract game-only DAG: no real infrastructure correspondence or physical failure model.
 const graph={"fn-A":["fn-B","fn-C"],"fn-B":["fn-D"],"fn-C":["fn-D"],"fn-D":[],"fn-E":[]};
 function inspectGraph(g){
   const done=new Set(),visiting=new Set();
   function visit(n){if(visiting.has(n))throw Error("dependency_cycle");if(done.has(n))return;if(!Object.hasOwn(g,n))throw Error("unknown_node");visiting.add(n);for(const child of g[n])visit(child);visiting.delete(n);done.add(n);}
   for(const n of Object.keys(g).sort(ord))visit(n);
   return true;
 }
 inspectGraph(graph);
 function propagation(g,start){
   inspectGraph(g);if(!Object.hasOwn(g,start))throw Error("unknown_root_node");
   const pending=[start],visited=new Set(),parents={};
   while(pending.length){const n=pending.shift();if(visited.has(n))continue;visited.add(n);for(const child of [...g[n]].sort(ord)){parents[child]=[...new Set([...(parents[child]||[]),n])].sort(ord);pending.push(child);}}
   return {nodes:[...visited].sort(ord),parents};
 }
 function rootEffectKey(root,node){return key([root,"constraint",node]);}
 function recordSemantic(s,id,payload){s.causal.effects[id]=key(payload);}
 function rootChange(s,e,q){
   if(typeof q.root!=="string"||!q.root||!Object.hasOwn(graph,e.scope))return "invalid_root";
   if(e.op==="cause-start"){
     if(Object.hasOwn(s.causal.roots,q.root))return "root_identity_used";
     const reached=propagation(graph,e.scope);s.causal.roots[q.root]={origin:e.scope,active:true,nodes:reached.nodes,parents:reached.parents};
     for(const node of reached.nodes){const id=rootEffectKey(q.root,node);recordSemantic(s,id,{root:q.root,node,kind:"constraint"});s.causal.blockers[node][q.root]=true;}
   }else if(e.op==="cause-end"){
     const root=s.causal.roots[q.root];if(!root||!root.active||root.origin!==e.scope)return "root_not_active";
     for(const node of root.nodes)delete s.causal.blockers[node][q.root];root.active=false;
   }else return "invalid_root_op";
   return null;
 }
 function controlReason(s,e,manifest){
   if(!manifest.has(e.id)||manifest.get(e.id)!==key(e))return "not_authorized";
   const d=definitions.get(e.definitionId),q=e.payload||{},target=s.control[e.scope];
   if(!d||d.id!=="GOV.local_control_change"||d.effectRef!=="exclusive_control"||!target||e.op!=="control"||!["ordinary","restricted"].includes(q.value))return "invalid_control";
   if(q.expectedRevision!==target.revision)return "stale_control_revision";
   return null;
 }
 function recordAlias(s,e,reason){s.applied[e.id]=key(e);s.journal.push({id:e.id,at:e.at,disposition:reason});}

 function cmd(id,at,definitionId,scope,op,payload){return {id,at,phaseOrder:op==="end"||op==="cause-end"?1:op==="control"?3:2,definitionId,scope,op,payload};}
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
 function initial(binding){return {binding,now:-1,facts:clone(h.initialFacts),anchorLog:[],weather:{},service:{active:{},revision:0,level:1,repairUnits:1,usedRepairUnits:0},site:{damage:0,revision:0},stock:{source:5,site:0,person:0},supportPlan:"none",applied:{},journal:[],rejections:[],manifestKey:null,causal:{roots:{},blockers:Object.fromEntries(Object.keys(graph).map(n=>[n,{}])),effects:{},lot:{usable:5,lost:0}},control:{Z1:{value:"ordinary",revision:0},Z2:{value:"ordinary",revision:0}}};}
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
       if(d.effectRef!=="service_constraint")return reject("invalid_service");
       if(e.scope!=="svc-A"){
         const reason=rootChange(s,e,q);if(reason)return reject(reason);
       }else{
       if(typeof q.episode!=="string")return reject("invalid_service");
       if(e.op==="start"){if(Object.hasOwn(s.service.active,q.episode))return reject("episode_exists");s.service.active[q.episode]=true;}
       else if(e.op==="end"){if(!Object.hasOwn(s.service.active,q.episode))return reject("episode_missing");delete s.service.active[q.episode];}else return reject("invalid_op");
       s.service.revision++;
       }
     }else if(d.id==="PHY.stock_quality_loss"){
       if(d.effectRef!=="asset_condition"||e.op!=="quality-loss"||typeof q.root!=="string"||!Number.isSafeInteger(q.units)||q.units<=0)return reject("invalid_loss");
       const identity=key([q.root,"quality-loss",e.scope]),payload={root:q.root,target:e.scope,units:q.units};
       if(Object.hasOwn(s.causal.effects,identity)){
         if(s.causal.effects[identity]!==key(payload))return reject("semantic_payload_conflict");
         recordAlias(s,e,"semantic_replay");return {status:"committed",state:s};
       }
       const root=s.causal.roots[q.root];if(!root?.active)return reject("unknown_or_inactive_root");
       if(s.causal.lot.usable<q.units)return reject("loss_budget");
       s.causal.lot.usable-=q.units;s.causal.lot.lost+=q.units;recordSemantic(s,identity,payload);
     }else if(d.id==="GOV.local_control_change"){
       const reason=controlReason(s,e,manifest);if(reason)return reject(reason);
       s.control[e.scope]={value:q.value,revision:s.control[e.scope].revision+1};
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
   const sorted=[...events].sort((a,b)=>a.at-b.at||a.phaseOrder-b.phaseOrder||ord(a.id,b.id));
   if(new Set(sorted.map(e=>e.id)).size!==sorted.length)throw Error("duplicate manifest identity");
   if(sorted.some(e=>!Number.isSafeInteger(e.at)||e.at<0||!Number.isSafeInteger(e.phaseOrder)))throw Error("invalid manifest event");
   const manifest=new Map(sorted.map(e=>[e.id,key(e)])),fingerprint=key(sorted);
   let s=clone(state);
   if(s.manifestKey!==null&&s.manifestKey!==fingerprint)throw Error("manifest binding changed");
   s.manifestKey=fingerprint;
   const due=sorted.filter(e=>e.at>state.now&&e.at<=to);
   function reject(e,reason){s.rejections.push({id:e.id,at:e.at,reason});}
   function single(e){const result=apply(s,e,manifest);s=result.state;if(result.status==="rejected")reject(e,result.reason);}
   for(let i=0;i<due.length;){
     const at=due[i].at,phase=due[i].phaseOrder,batch=[];
     while(i<due.length&&due[i].at===at&&due[i].phaseOrder===phase)batch.push(due[i++]);
     s.now=at;
     if(phase!==3){for(const e of batch)single(e);continue;}
     // All valid exclusive proposals are checked on the same pre-batch snapshot.
     const snapshot=clone(s),byScope={};
     for(const e of batch){
       const reason=controlReason(snapshot,e,manifest);
       if(reason){reject(e,reason);continue;}
       (byScope[e.scope]??=[]).push(e);
     }
     for(const scope of Object.keys(byScope).sort(ord)){
       const group=byScope[scope];
       if(new Set(group.map(e=>e.payload.value)).size>1){for(const e of group)reject(e,"exclusive_batch_conflict");continue;}
       const first=group[0];single(first);
       if(!Object.hasOwn(s.applied,first.id))throw Error("control batch commit failed");
       for(const alias of group.slice(1))recordAlias(s,alias,"equivalent_proposal");
     }
   }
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
 // C2 fixture: abstract cause identity and exclusive non-military administrative status.
 function c2fixture(){
   return [
     cmd("root-r1",40,"SVC.power_interruption","fn-A","cause-start",{root:"r1"}),
     cmd("root-r2",41,"SVC.power_interruption","fn-B","cause-start",{root:"r2"}),
     cmd("loss-r1-path1",42,"PHY.stock_quality_loss","lot-X","quality-loss",{root:"r1",units:2}),
     cmd("loss-r1-path2",42,"PHY.stock_quality_loss","lot-X","quality-loss",{root:"r1",units:2}),
     cmd("loss-r1-conflict",43,"PHY.stock_quality_loss","lot-X","quality-loss",{root:"r1",units:3}),
     cmd("loss-unknown",44,"PHY.stock_quality_loss","lot-X","quality-loss",{root:"missing",units:1}),
     cmd("loss-r2",45,"PHY.stock_quality_loss","lot-X","quality-loss",{root:"r2",units:1}),
     cmd("end-r1",46,"SVC.power_interruption","fn-A","cause-end",{root:"r1"}),
     cmd("root-reuse",47,"SVC.power_interruption","fn-A","cause-start",{root:"r1"}),
     cmd("end-r2",48,"SVC.power_interruption","fn-B","cause-end",{root:"r2"}),
     cmd("loss-late",49,"PHY.stock_quality_loss","lot-X","quality-loss",{root:"r1",units:2}),
     cmd("control-a",50,"GOV.local_control_change","Z1","control",{value:"restricted",expectedRevision:0}),
     cmd("control-b",50,"GOV.local_control_change","Z1","control",{value:"ordinary",expectedRevision:0}),
     cmd("control-c",50,"GOV.local_control_change","Z2","control",{value:"restricted",expectedRevision:0}),
     cmd("control-eq1",51,"GOV.local_control_change","Z1","control",{value:"restricted",expectedRevision:0}),
     cmd("control-eq2",51,"GOV.local_control_change","Z1","control",{value:"restricted",expectedRevision:0}),
     cmd("control-stale",52,"GOV.local_control_change","Z1","control",{value:"restricted",expectedRevision:0}),
     cmd("control-valid",52,"GOV.local_control_change","Z1","control",{value:"ordinary",expectedRevision:1})
   ];
 }
 const c2events=schedule(basePlan,[...fixture(),...c2fixture()]);
 const c2=t=>runTo(baseState,c2events,t),s40=c2(40),s42=c2(42),s46=c2(46),s49=c2(49),s50=c2(50),s51=c2(51),s52=c2(52),c2final=c2(finish);
 check("dag_cycle_rejected",fails(()=>inspectGraph({"a":["b"],"b":["a"]})));
 check("dag_unknown_node_rejected",fails(()=>inspectGraph({"a":["b"]})));
 check("diamond_deduplicates_root_effect",Object.keys(s40.causal.effects).length===4&&eq(s40.causal.roots.r1.parents["fn-D"],["fn-B","fn-C"])&&Object.keys(s40.causal.blockers["fn-D"]).length===1);
 check("unconnected_function_unchanged",Object.keys(s40.causal.blockers["fn-E"]).length===0);
 check("separate_effect_id_same_semantic_loss_applies_once",eq(s42.causal.lot,{usable:3,lost:2})&&s42.journal.some(x=>x.id==="loss-r1-path2"&&x.disposition==="semantic_replay"));
 check("semantic_payload_conflict_rejected",c2(43).rejections.some(x=>x.id==="loss-r1-conflict"&&x.reason==="semantic_payload_conflict")&&eq(c2(43).causal.lot,s42.causal.lot));
 check("unknown_root_rejected",c2(44).rejections.some(x=>x.id==="loss-unknown"&&x.reason==="unknown_or_inactive_root"));
 check("independent_roots_remain_after_one_ends",eq(Object.keys(s46.causal.blockers["fn-D"]),["r2"])&&Object.keys(s46.causal.blockers["fn-A"]).length===0);
 check("root_identity_cannot_restart",c2(47).rejections.some(x=>x.id==="root-reuse"&&x.reason==="root_identity_used"));
 check("root_end_preserves_loss_and_late_alias",Object.values(s49.causal.blockers).every(x=>Object.keys(x).length===0)&&eq(s49.causal.lot,{usable:2,lost:3})&&s49.journal.some(x=>x.id==="loss-late"&&x.disposition==="semantic_replay"));
 check("exclusive_batch_conflict_preserves_prior_value",eq(s50.control.Z1,{value:"ordinary",revision:0})&&s50.rejections.filter(x=>x.reason==="exclusive_batch_conflict").length===2);
 check("independent_control_scope_commits",eq(s50.control.Z2,{value:"restricted",revision:1}));
 check("equivalent_proposals_commit_once",eq(s51.control.Z1,{value:"restricted",revision:1})&&s51.journal.some(x=>x.id==="control-eq2"&&x.disposition==="equivalent_proposal"));
 check("stale_control_not_conflicting_with_valid_proposal",eq(s52.control.Z1,{value:"ordinary",revision:2})&&s52.rejections.some(x=>x.id==="control-stale"&&x.reason==="stale_control_revision"));
 check("manifest_change_after_restore_rejected",fails(()=>runTo(clone(s49),c2events.filter(x=>x.id!=="control-a"),finish)));
 check("duplicate_manifest_id_rejected",fails(()=>runTo(baseState,[...c2events,c2events[0]],finish)));
 check("same_manifest_reordered_allowed",eq(c2final,runTo(baseState,[...c2events].reverse(),finish)));
 check("c2_partition_restore_equal",eq(c2final,runTo(clone(c2(46)),c2events,finish)));
 check("c2_preserves_fixed_end_and_finite_ledgers",eq(c2final.facts,final.facts)&&c2final.causal.lot.usable+c2final.causal.lot.lost===5&&eq(c2final.stock,final.stock));
 let batchStable=true,allReplays=true,causalConserved=true,c2cases=0;
 for(let seed=0;seed<32;seed++)for(const profile of ["warm","cool"]){
   const events=schedule(envPlan(seed,profile),[...fixture(),...c2fixture()]),s0=initial(binding(seed,profile));
   const one=runTo(s0,events,finish),reverse=runTo(s0,[...events].reverse(),finish),restored=runTo(clone(runTo(s0,events,50)),events,finish);
   batchStable&&=eq(one,reverse);allReplays&&=eq(one,restored);causalConserved&&=eq(one.causal.lot,{usable:2,lost:3})&&eq(one.control,s52.control)&&eq(one.facts,final.facts);
   c2cases++;
 }
 check("c2_order_independent_64",batchStable);
 check("c2_restore_equal_64",allReplays);
 check("c2_cause_and_control_invariants_64",causalConserved);
 const coverage=[
 ["M01","limited_pass","fixed_anchors_same_128"],
 ["M02","limited_pass","zero_optional_world_valid"],
 ["M03","partial","environment repeat via U165 planner; global optional single-occurrence constraint not integrated"],
 ["M04","limited_pass","parallel_environment_groups"],
 ["M05","limited_pass","overlap_end_keeps_other_blocker"],
 ["M06","limited_pass","abstract game-only DAG diamond, semantic receipt and finite loss, independent blockers"],
 ["M07","limited_pass","stale_restore_rejected_no_effect"],
 ["M08","partial","environment profiles differ; no season-to-service/asset effect integration"],
 ["M09","limited_pass","two_actor_outcome_variants_same_external_log_128"],
 ["M10","limited_pass","scope_projection_no_shared_budget_128"],
 ["M11","limited_pass","one_clock_partition_equal_128; serialized_restore_equal_128"],
 ["M12","limited_pass","one_end_and_residual_damage; environment_can_remain_after_end"],
 ["M13","not_run","actual per-actor observation and card projection next"],
 ["M14","limited_pass","pre-batch revision validation; contradictory proposals rejected; equivalent proposals coalesced; independent scope"]
 ];
 return {scope:"P1-C2 extends U166 integrated research harness; abstract game-only dependency DAG, semantic receipt and exclusive status batches; no military events, actual infrastructure or real geography",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,pins,sourceDefinitions:definitions.size,sourceEffectContracts:Object.keys(c.effectContracts).length,typedSupportedDefinitions:supported.size,unsupportedDefinitions:definitions.size-supported.size,environmentDefinitionsExercised:[...seen].sort(ord),plans,environmentEpisodes:episodeCount,range:[min,max],plansWithEnvironmentResidualAfterEnd:postEndCount,coverage:coverage.map(([id,status,evidence])=>({id,status,evidence})),closure:"open",c2Cases:c2cases,c2Fixture:{diamond:s40.causal.roots.r1,afterRootEnd:s46.causal.blockers,lot:s49.causal.lot,control:s52.control,rejections:c2final.rejections,semanticReceiptCount:Object.keys(c2final.causal.effects).length},fixture:{after:{stock:after.stock,service:after.service,site:after.site,rejections:after.rejections},finalFacts:final.facts}};
}
const result=study(inputs,pins);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)throw Error("Causal and exclusive integration assertions failed");
