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
// U171 adapts U167 exact function; base blob 53994a0e6ffa1d81d619ac86d691e4fa0fe8c107.
// U172 adapts U171 exact function, blob 3535e31b4fe2da5bda7967d8eb52725b8fd85ed0; U170 day/interval model adapted.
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
 // M03 fixture policy: optional global-once civil aid-plan record, no military generation.
 function selectOptionalOnce(proposals){
   if(!Array.isArray(proposals)||new Set(proposals.map(x=>x.id)).size!==proposals.length||proposals.some(x=>typeof x.id!=="string"||!x.id||!Number.isSafeInteger(x.at)||x.at<0||!["A","B"].includes(x.region)||typeof x.eligible!=="boolean"))throw Error("invalid once proposals");
   const first=[...proposals].filter(x=>x.eligible).sort((a,b)=>a.at-b.at||ord(a.id,b.id))[0];
   return first?[cmd("optional-aid:"+first.id,first.at,"REC.aid_plan",first.region,"plan",{})]:[];
 }
 function schedule(episodes,extra=[]){
   const anchors=h.anchors.map(a=>({id:"macro:"+a.id,at:a.relativeMinute,phaseOrder:0,op:"anchor",anchorId:a.id}));
   const env=episodes.flatMap(e=>[cmd("env-start:"+e.episode,e.start,e.definitionId,e.scope,"start",{episode:e.episode,group:e.group}),cmd("env-end:"+e.episode,e.end,e.definitionId,e.scope,"end",{episode:e.episode,group:e.group})]);
   const all=[...anchors,...env,...extra].sort((a,b)=>a.at-b.at||a.phaseOrder-b.phaseOrder||ord(a.id,b.id));
   if(new Set(all.map(x=>x.id)).size!==all.length)throw Error("duplicate event id");
   return all;
 }
 // C3: a bounded, interface-neutral actor/observation adapter. No real-world physical efficacy or probability parameters.
 function newPeople(){
   const actor=(water,box)=>({alive:true,awake:true,attentive:true,location:"home",water,box,windowCovered:false,routeKnowledge:"unknown",limited:false,job:null,receipts:[],reports:[],outcomes:[]});
   return {actors:{P:actor(2,1),N:actor(1,0)},radio:{on:true,channel:"A",charge:3,location:"home"},claims:{},transmitted:[],privateExitBlocked:false};
 }
 const actionSpec={
   "drink":{minutes:2,guard:a=>a.water>0,target:"own-water"},
   "cover":{minutes:5,guard:a=>a.location==="home"&&a.box>0&&!a.windowCovered,target:"window"},
   "leave":{minutes:4,guard:a=>a.location==="home"&&a.routeKnowledge!=="blocked",target:"exit"},
   "inspect":{minutes:3,guard:a=>a.location==="home",target:"exit"},
   "listen":{minutes:2,guard:(a,v)=>a.location===v.radio.location&&v.radio.charge>0,target:"radio"},
   "rest":{minutes:10,guard:()=>true,target:"self"}
 };
 // U170 daily-cycle adapter: one clock, elapsed origin and frozen civil date distinct.
 const DAY=1440;
 function civilDay(s,t=s.now){return Math.floor((s.binding.dayOffset+Math.max(0,t))/DAY);}
 function civilDate(s,t=s.now){return new Date(Date.parse(s.binding.startDate+"T00:00:00Z")+civilDay(s,t)*86400000).toISOString().slice(0,10);}
 function seasonAt(s,t){const month=Number(civilDate(s,t).slice(5,7));return month===12||month<=2?"winter":month<=5?"spring":month<=8?"summer":"autumn";}
 function dailyBucket(s,id,d){return s.daily[id][d]??(s.daily[id][d]={aliveMinutes:0,activeMinutes:0,pausedMinutes:0,sleepMinutes:0,idleMinutes:0});}
 function advanceClock(s,to){
   if(!Number.isSafeInteger(to)||to<s.now)throw Error("clock");
   let t=Math.max(0,s.now);
   while(t<to){
     const d=civilDay(s,t),mid=(d+1)*DAY-s.binding.dayOffset;
     const next=Math.min(mid,to),dt=next-t;
     if(dt<=0)throw Error("calendar boundary");
     for(const id of Object.keys(s.people.actors).sort(ord)){
       const a=s.people.actors[id];if(!a.alive)continue;
       const b=dailyBucket(s,id,d);b.aliveMinutes+=dt;
       if(a.job?.paused){b.pausedMinutes+=dt;}
       else if(a.job){
         if(next>a.job.due)throw Error("unresolved job boundary");
         a.job.progress+=dt;b.activeMinutes+=dt;
       }else if(!a.awake)b.sleepMinutes+=dt;else b.idleMinutes+=dt;
     }
     // Entirely synthetic local comfort-service accounting, no real infrastructure or physiological model.
     if(Object.keys(s.service.active).length){
       const season=seasonAt(s,t),field=season==="summer"?"coolingUnserved":season==="winter"?"heatingUnserved":null;
       if(field)for(const region of ["A","B"]){if(!s.binding.localAlternative[region])s.civilComfort[region][field]+=dt;}
     }
     t=next;
   }
   s.now=to;
 }
 function dailyView(s,id){
   const a=s.people.actors[id];if(!a)throw Error("unknown actor");
   const counts=s.daily[id];
   const knownDays=new Set(Object.keys(counts).map(Number));
   for(const r of a.receipts)knownDays.add(civilDay(s,r.receivedAt));
   for(const o of a.outcomes)knownDays.add(civilDay(s,o.at));
   return [...knownDays].sort((x,y)=>x-y).map(d=>({day:d,closed:d<civilDay(s),...clone(counts[d]||{aliveMinutes:0,activeMinutes:0,pausedMinutes:0,sleepMinutes:0,idleMinutes:0}),receipts:a.receipts.filter(r=>civilDay(s,r.receivedAt)===d).map(r=>r.transmissionId),outcomes:a.outcomes.filter(o=>civilDay(s,o.at)===d).map(o=>({jobId:o.jobId,intent:o.intent,result:o.result}))}));
 }
 function actorView(s,id){
   const a=s.people.actors[id];if(!a)throw Error("unknown actor");
   const radio=a.location===s.people.radio.location?clone(s.people.radio):null;
   return {now:s.now,calendarDay:civilDay(s),date:civilDate(s),elapsedDay:Math.floor(Math.max(0,s.now)/DAY),daily:dailyView(s,id),alive:a.alive,awake:a.awake,location:a.location,water:a.water,box:a.box,windowCovered:a.windowCovered,routeKnowledge:a.routeKnowledge,limited:a.limited,job:clone(a.job),radio,knowledge:clone(a.reports),receipts:clone(a.receipts),outcomes:clone(a.outcomes)};
 }
 function situations(v){
   if(!v.alive)return [];
   const out=[];
   if(v.location==="home"&&!v.windowCovered)out.push({id:"window-condition",related:["cover"]});
   const latest=[...v.knowledge].sort((a,b)=>b.issuedAt-a.issuedAt||ord(a.reportId,b.reportId))[0];
   if(latest?.claim==="support_announced")out.push({id:"reported-support",related:["listen","inspect"]});
   return out.sort((a,b)=>ord(a.id,b.id));
 }
 function candidates(v){
   if(!v.alive||!v.awake||v.job)return [];
   const byIntent=new Map();
   const available=(id)=>{
     const a=actionSpec[id];if(!a||(v.limited&&id!=="rest")||(id==="listen"&&!v.radio)||!a.guard(v,v))return false;return true;
   };
   function add(id,origin){
     if(!available(id))return;
     const spec=actionSpec[id],k=key([id,"v1",spec.target]);
     const entry=byIntent.get(k)||{intent:id,target:spec.target,minutes:spec.minutes,certainty:id==="leave"&&v.routeKnowledge==="unknown"?"attempt_unknown":"known_available",origins:[]};
     if(!entry.origins.includes(origin))entry.origins.push(origin);
     entry.origins.sort(ord);byIntent.set(k,entry);
   }
   for(const id of Object.keys(actionSpec))add(id,"voluntary");
   for(const sit of situations(v))for(const id of sit.related)add(id,sit.id);
   return [...byIntent.values()].sort((a,b)=>ord(a.intent,b.intent));
 }
 function observationEvent(id,at,op,payload,phaseOrder){return {id,at,op,payload,phaseOrder};}
 function applyPeople(s,e){
   const q=e.payload||{},p=s.people,a=p.actors[q.actor];
   if(e.op==="actor-config"){
     if(!a)return "unknown_actor";
     if(!["awake","attentive","limited","alive"].includes(q.field)||typeof q.value!=="boolean")return "bad_actor_config";
     a[q.field]=q.value;
     if((q.field==="alive"||q.field==="awake")&&!q.value&&a.job){
       const j=a.job;a.outcomes.push({jobId:j.jobId,intent:j.intent,result:"interrupted",at:s.now,elapsed:s.now-j.startedAt,activeMinutes:j.progress});a.job=null;
     }
     return null;
   }
   if(e.op==="private-exit"){
     if(typeof q.blocked!=="boolean")return "invalid_private_state";
     p.privateExitBlocked=q.blocked;return null;
   }
   if(e.op==="claim"){
     if(typeof q.reportId!=="string"||Object.hasOwn(p.claims,q.reportId)||!["support_announced","support_cancelled"].includes(q.claim)||typeof q.channel!=="string")return "invalid_claim";
     if(q.supersedes!==null&&(!p.claims[q.supersedes]||p.claims[q.supersedes].issuedAt>=s.now))return "invalid_correction";
     p.claims[q.reportId]={reportId:q.reportId,claim:q.claim,channel:q.channel,issuedAt:s.now,supersedes:q.supersedes};return null;
   }
   if(e.op==="transmit"){
     const report=p.claims[q.reportId];if(!report)return "missing_claim";
     if(typeof q.transmissionId!=="string"||p.transmitted.includes(q.transmissionId))return "duplicate_transmission";
     p.transmitted.push(q.transmissionId);
     // One toy energy unit per explicit authorized transmission while radio is on, not a physical or continuous power model.
     if(!p.radio.on||p.radio.charge<=0)return null;
     p.radio.charge--;
     if(report.channel!==p.radio.channel)return null;
     for(const id of Object.keys(p.actors).sort(ord)){
       const a=p.actors[id];
       if(!a.alive||!a.awake||!a.attentive||a.location!==p.radio.location)continue;
       if(a.receipts.some(x=>x.transmissionId===q.transmissionId))continue;
       a.receipts.push({transmissionId:q.transmissionId,reportId:report.reportId,receivedAt:s.now});
       if(!a.reports.some(x=>x.reportId===report.reportId)){
         const knownSupersedes=report.supersedes&&a.reports.some(x=>x.reportId===report.supersedes)?report.supersedes:null;
         a.reports.push({reportId:report.reportId,claim:report.claim,issuedAt:report.issuedAt,supersedes:knownSupersedes});
       }
     }
     return null;
   }
   if(e.op==="intent-start"){
     if(!a)return "unknown_actor";
     const candidate=candidates(actorView(s,q.actor)).find(x=>x.intent===q.intent&&x.target===q.target);
     if(!candidate||typeof q.jobId!=="string"||!q.jobId||a.outcomes.some(x=>x.jobId===q.jobId))return "intent_not_available";
     a.job={jobId:q.jobId,intent:q.intent,target:q.target,startedAt:s.now,due:s.now+candidate.minutes,duration:candidate.minutes,progress:0,paused:false};return null;
   }
   if(e.op==="intent-pause"){
     if(!a?.job||a.job.jobId!==q.jobId||a.job.paused||a.job.progress>=a.job.duration||!a.receipts.some(r=>r.reportId===q.reportId&&r.receivedAt===s.now))return "pause_guard";
     a.job.paused=true;return null;
   }
   if(e.op==="intent-resume"){
     if(!a?.alive||!a.awake||!a.job?.paused||a.job.jobId!==q.jobId)return "resume_guard";
     a.job.paused=false;a.job.due=s.now+a.job.duration-a.job.progress;return null;
   }
   if(e.op==="intent-finish"){
     if(!a?.job||a.job.jobId!==q.jobId||a.job.paused||a.job.due!==s.now||a.job.progress!==a.job.duration)return "job_guard";
     const j=a.job;let result="completed";
     if(!a.alive||!a.awake)result="interrupted";
     else if(j.intent==="drink"){if(a.water>0)a.water--;else result="failed";}
     else if(j.intent==="cover"){if(a.location==="home"&&a.box>0&&!a.windowCovered){a.box--;a.windowCovered=true;}else result="failed";}
     else if(j.intent==="leave"){if(a.location!=="home")result="failed";else if(p.privateExitBlocked){a.routeKnowledge="blocked";result="blocked_on_attempt";}else{a.routeKnowledge="open";a.location="outside";}}
     else if(j.intent==="inspect"){a.routeKnowledge=p.privateExitBlocked?"blocked":"open";}
     else if(j.intent==="listen"){result="interval_completed";}
     else if(j.intent!=="rest")return "unsupported_action";
     a.outcomes.push({jobId:j.jobId,intent:j.intent,result,at:s.now,elapsed:s.now-j.startedAt,activeMinutes:j.progress});a.job=null;return null;
   }
   return "unsupported_people_event";
 }
 const peopleOps=new Set(["actor-config","private-exit","claim","transmit","intent-start","intent-pause","intent-resume","intent-finish"]);
 function initial(binding){return {binding,people:newPeople(),daily:{P:{},N:{}},civilComfort:{A:{coolingUnserved:0,heatingUnserved:0},B:{coolingUnserved:0,heatingUnserved:0}},now:-1,facts:clone(h.initialFacts),anchorLog:[],weather:{},service:{active:{},revision:0,level:1,repairUnits:1,usedRepairUnits:0},site:{damage:0,revision:0},stock:{source:5,site:0,person:0},supportPlan:"none",applied:{},journal:[],rejections:[],manifestKey:null,causal:{roots:{},blockers:Object.fromEntries(Object.keys(graph).map(n=>[n,{}])),effects:{},lot:{usable:5,lost:0}},control:{Z1:{value:"ordinary",revision:0},Z2:{value:"ordinary",revision:0}}};}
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
   }else if(peopleOps.has(e.op)){
     const reason=applyPeople(s,e);if(reason)return reject(reason);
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
     advanceClock(s,at);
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
   advanceClock(s,to);return s;
 }
 const binding=(seed,profile,calendar={})=>{
   const startDate=calendar.startDate??"2030-03-15",dayOffset=calendar.dayOffset??0,localAlternative=calendar.localAlternative??{A:false,B:true};
   if(!/^\d{4}-\d{2}-\d{2}$/.test(startDate)||!Number.isFinite(Date.parse(startDate+"T00:00:00Z"))||new Date(Date.parse(startDate+"T00:00:00Z")).toISOString().slice(0,10)!==startDate||!Number.isSafeInteger(dayOffset)||dayOffset<0||dayOffset>=DAY||typeof localAlternative.A!=="boolean"||typeof localAlternative.B!=="boolean")throw Error("invalid calendar binding");
   return {scenarioId:h.scenarioId,historyVersion:h.contentVersion,seed,profile,pins:clone(pins),slotMinutes:slot,startDate,dayOffset,localAlternative:clone(localAlternative),researchOnly:true};
 };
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
 // C3 events are authorized research fixtures on the SAME scheduler, not dynamic product requests.
 function c3fixture(blocked=true){
   const o=observationEvent;
   return [
     o("n-sleep",60,"actor-config",{actor:"N",field:"awake",value:false},4),
     o("report-1",61,"claim",{reportId:"report-1",claim:"support_announced",channel:"A",supersedes:null},4),
     o("tx-1",62,"transmit",{reportId:"report-1",transmissionId:"tx-1"},5),
     o("n-awake",63,"actor-config",{actor:"N",field:"awake",value:true},4),
     o("p-inattentive",63,"actor-config",{actor:"P",field:"attentive",value:false},4),
     o("report-2",64,"claim",{reportId:"report-2",claim:"support_cancelled",channel:"A",supersedes:"report-1"},4),
     o("tx-2",65,"transmit",{reportId:"report-2",transmissionId:"tx-2"},5),
     o("p-attentive",66,"actor-config",{actor:"P",field:"attentive",value:true},4),
     o("repeat-old",67,"transmit",{reportId:"report-1",transmissionId:"tx-3"},5),
     o("tx-empty",68,"transmit",{reportId:"report-2",transmissionId:"tx-4"},5),
     o("private-exit",69,"private-exit",{blocked},4),
     o("drink-start",70,"intent-start",{actor:"P",intent:"drink",target:"own-water",jobId:"j1"},6),
     o("drink-finish",72,"intent-finish",{actor:"P",jobId:"j1"},7),
     o("cover-start",73,"intent-start",{actor:"P",intent:"cover",target:"window",jobId:"j2"},6),
     o("cover-finish",78,"intent-finish",{actor:"P",jobId:"j2"},7),
     o("leave-start",79,"intent-start",{actor:"P",intent:"leave",target:"exit",jobId:"j3"},6),
     o("leave-finish",83,"intent-finish",{actor:"P",jobId:"j3"},7),
     o("n-limited",84,"actor-config",{actor:"N",field:"limited",value:true},4),
     o("n-terminal",85,"actor-config",{actor:"N",field:"alive",value:false},4)
   ];
 }
 const c3events=schedule(basePlan,[...fixture(),...c2fixture(),...c3fixture(true)]);
 const c3open=schedule(basePlan,[...fixture(),...c2fixture(),...c3fixture(false)]);
 const c3=t=>runTo(baseState,c3events,t);
 const v61=c3(61),v62=c3(62),v65=c3(65),v68=c3(68),v69=c3(69),v70=c3(70),v72=c3(72),v78=c3(78),v83=c3(83),v84=c3(84),v85=c3(85);
 const candidatesFor=(s,id)=>candidates(actorView(s,id));
 const allInitial=candidatesFor(runTo(baseState,c3events,0),"P");
 check("claim_not_personal_receipt",v61.people.claims["report-1"]&&!v61.people.actors.P.reports.length&&!v61.people.actors.N.reports.length);
 check("shared_radio_sleep_filters_receivers",v62.people.radio.charge===2&&v62.people.actors.P.reports.length===1&&v62.people.actors.N.reports.length===0);
 check("correction_receipt_per_actor",v65.people.actors.P.reports.length===1&&v65.people.actors.N.reports[0].claim==="support_cancelled"&&v65.people.actors.N.reports[0].supersedes===null);
 check("repeat_and_empty_power_not_new_claim",v68.people.radio.charge===0&&v68.people.actors.P.reports.length===1&&v68.people.actors.P.receipts.length===2&&v68.people.actors.N.reports.length===2);
 check("old_repeat_does_not_override_newer_correction",!situations(actorView(v68,"N")).some(s=>s.id==="reported-support"));
 check("all_voluntary_action_families_without_trigger",["drink","cover","leave","inspect","listen","rest"].every(id=>allInitial.some(a=>a.intent===id)));
 check("dedup_situational_and_voluntary_action",allInitial.filter(x=>x.intent==="cover").length===1&&allInitial.find(x=>x.intent==="cover").origins.length===2);
 check("candidate_read_has_no_state_change",eq(candidatesFor(v69,"P"),candidatesFor(v69,"P"))&&eq(v69,c3(69)));
 check("hidden_state_paired_candidates",eq(actorView(v69,"P"),actorView(runTo(baseState,c3open,69),"P"))&&eq(candidatesFor(v69,"P"),candidatesFor(runTo(baseState,c3open,69),"P")));
 check("unknown_not_impossible",candidatesFor(v69,"P").find(a=>a.intent==="leave")?.certainty==="attempt_unknown");
 check("one_active_job_no_new_foreground_intent",v70.people.actors.P.job?.intent==="drink"&&candidatesFor(v70,"P").length===0);
 check("action_cost_and_resource_commit_once",v70.people.actors.P.water===2&&v72.people.actors.P.water===1&&v72.people.actors.P.outcomes[0].elapsed===2);
 check("completion_recomputes_available_choices",v78.people.actors.P.windowCovered&&v78.people.actors.P.box===0&&!candidatesFor(v78,"P").some(x=>x.intent==="cover"));
 check("blocked_attempt_consumes_elapsed_time_and_learns",v83.people.actors.P.routeKnowledge==="blocked"&&v83.people.actors.P.outcomes.at(-1).elapsed===4&&!candidatesFor(v83,"P").some(a=>a.intent==="leave"));
 check("same_intent_can_have_different_authority_outcome",runTo(baseState,c3open,83).people.actors.P.location==="outside"&&v83.people.actors.P.location==="home");
 check("one_candidate_and_terminal_zero",eq(candidatesFor(v84,"N").map(x=>x.intent),["rest"])&&candidatesFor(v85,"N").length===0);
 check("actor_projection_excludes_internal_schedule",!Object.hasOwn(actorView(v69,"P"),"manifestKey")&&!Object.hasOwn(actorView(v69,"P"),"privateExitBlocked")&&!Object.hasOwn(actorView(v69,"P"),"facts"));
 check("observation_save_restore",eq(runTo(clone(c3(65)),c3events,finish),c3(finish)));
 check("same_time_stable_people_events",eq(runTo(baseState,[...c3events].reverse(),finish),c3(finish)));
 let paired=true,restore3=true,externals=true,c3cases=0;
 for(let seed=0;seed<16;seed++)for(const profile of ["warm","cool"]){
   const plan=envPlan(seed,profile),s0=initial(binding(seed,profile));
   const f1=schedule(plan,[...fixture(),...c2fixture(),...c3fixture(true)]),f2=schedule(plan,[...fixture(),...c2fixture(),...c3fixture(false)]);
   const l=runTo(s0,f1,69),r2=runTo(s0,f2,69),z1=runTo(s0,f1,finish),z2=runTo(s0,f2,finish);
   paired&&=eq(actorView(l,"P"),actorView(r2,"P"))&&eq(candidatesFor(l,"P"),candidatesFor(r2,"P"));
   restore3&&=eq(z1,runTo(clone(l),f1,finish));
   const ext=z=>z.journal.filter(x=>x.id.startsWith("macro:")||x.id.startsWith("env-"));
   externals&&=eq(ext(z1),ext(z2))&&eq(z1.facts,z2.facts)&&z1.people.actors.P.water===1&&z2.people.actors.P.water===1;
   c3cases++;
 }
 check("paired_hidden_truth_32",paired);
 check("c3_restore_32",restore3);
 check("external_schedule_independent_of_actor_outcome_32",externals);
 // C4 uses the same integrated scheduler and original pinned history.
 function c4fixture(){
   const o=observationEvent;
   return [
     o("p-long-start",20,"intent-start",{actor:"P",intent:"rest",target:"self",jobId:"daily-P"},6),
     o("n-long-start",20,"intent-start",{actor:"N",intent:"rest",target:"self",jobId:"daily-N"},6),
     o("private-change-c4",24,"private-exit",{blocked:true},4),
     o("c4-report",26,"claim",{reportId:"c4-report",claim:"support_announced",channel:"A",supersedes:null},4),
     o("c4-transmit",27,"transmit",{reportId:"c4-report",transmissionId:"c4-tx"},5),
     o("p-pause",27,"intent-pause",{actor:"P",jobId:"daily-P",reportId:"c4-report"},6),
     o("n-finish",30,"intent-finish",{actor:"N",jobId:"daily-N"},7),
     o("p-resume",30,"intent-resume",{actor:"P",jobId:"daily-P"},6),
     o("p-finish",33,"intent-finish",{actor:"P",jobId:"daily-P"},7)
   ];
 }
 const cal={startDate:"2030-08-31",dayOffset:1415,localAlternative:{A:false,B:true}};
 const c4base=initial(binding(0,"warm",cal)),c4events=schedule(basePlan,[...fixture(),...c4fixture()]);
 const c4=t=>runTo(c4base,c4events,t);
 const s25=c4(25),s27=c4(27),s30=c4(30),s33=c4(33),c4end=c4(finish);
 const p33=s33.people.actors.P,n33=s33.people.actors.N;
 check("calendar_midnight_distinct_from_elapsed",civilDate(s25)==="2030-09-01"&&civilDay(s25)===1&&actorView(s25,"P").elapsedDay===0);
 check("midnight_no_forced_job_stop",s25.people.actors.P.job.progress===5&&s25.people.actors.N.job.progress===5&&!s25.people.actors.P.job.paused);
 check("unknown_private_event_does_not_interrupt",c4(24).people.actors.P.job.progress===4&&!c4(24).people.actors.P.job.paused);
 check("observed_report_pauses_only_addressed_actor",s27.people.actors.P.job.paused&&s27.people.actors.P.job.progress===7&&!s27.people.actors.N.job.paused);
 check("pause_resume_retains_partial_progress",s30.people.actors.P.job.progress===7&&s30.people.actors.P.job.due===33&&s30.people.actors.N.job===null);
 check("parallel_action_time_not_summed",s33.now===33&&p33.outcomes[0].activeMinutes===10&&p33.outcomes[0].elapsed===13&&n33.outcomes[0].activeMinutes===10&&n33.outcomes[0].elapsed===10);
 check("daily_activity_split_and_no_double_charge",s33.daily.P[0].activeMinutes===5&&s33.daily.P[1].activeMinutes===5&&s33.daily.P[1].pausedMinutes===3&&s33.daily.N[0].activeMinutes===5&&s33.daily.N[1].activeMinutes===5);
 check("completion_receipt_belongs_to_actual_day",dailyView(s33,"P")[0].outcomes.length===0&&dailyView(s33,"P")[1].outcomes[0].jobId==="daily-P"&&dailyView(s33,"P")[1].receipts[0]==="c4-tx");
 check("daily_read_is_pure",eq(actorView(s33,"P"),actorView(s33,"P"))&&eq(s33,c4(33)));
 check("daily_projection_does_not_expose_unseen_truth",eq(actorView(c4(25),"P"),actorView(runTo(c4base,schedule(basePlan,[...fixture(),...c4fixture().map(e=>e.id==="private-change-c4"?{...e,payload:{blocked:false}}:e)]),25),"P")));
 check("midnight_restore_equivalence",eq(c4end,runTo(clone(s25),c4events,finish)));
 check("paused_restore_equivalence",eq(c4end,runTo(clone(s27),c4events,finish)));
 const sameNoMidnight=runTo(initial(binding(0,"warm",{...cal,dayOffset:0})),c4events,25);
 check("date_rollover_does_not_reset_stock",eq(c4(24).stock,{source:5,site:0,person:0})&&eq(s25.stock,{source:2,site:3,person:0})&&eq(s25.stock,sameNoMidnight.stock)&&s25.journal.filter(x=>x.id==="arrive").length===1);
 const props=[{id:"late",at:12,region:"A",eligible:true},{id:"early",at:10,region:"B",eligible:true},{id:"none",at:8,region:"A",eligible:false}];
 const once=selectOptionalOnce(props),onceState=runTo(baseState,schedule([],once),finish);
 check("global_once_selects_one_across_scopes",once.length===1&&once[0].scope==="B"&&onceState.supportPlan==="announced"&&onceState.journal.filter(x=>x.id.startsWith("optional-aid:")).length===1);
 check("global_once_order_independent",eq(once,selectOptionalOnce([...props].reverse())));
 check("global_once_zero_allowed",selectOptionalOnce(props.map(x=>({...x,eligible:false}))).length===0&&runTo(baseState,schedule([],[]),finish).supportPlan==="none");
 check("global_once_invalid_input_rejected",fails(()=>selectOptionalOnce([...props,props[0]])));
 const repeatPlan=envPlan(0,"warm",r.scopes,r.groups,(seed,k)=>k[4]==="duration"?0:0);
 check("repeat_environment_after_end",repeatPlan.some((a,i)=>repeatPlan.slice(i+1).some(b=>a.definitionId===b.definitionId&&a.scope===b.scope&&b.start>=a.end)));
 const summer=initial(binding(0,"warm",{startDate:"2030-07-01",localAlternative:{A:false,B:true}}));
 const winter=initial(binding(0,"warm",{startDate:"2030-01-01",localAlternative:{A:false,B:true}}));
 const spring=initial(binding(0,"warm",{startDate:"2030-04-01",localAlternative:{A:false,B:true}}));
 const alternate=initial(binding(0,"warm",{startDate:"2030-07-01",localAlternative:{A:true,B:false}}));
 const common=schedule(basePlan,fixture());
 const su=runTo(summer,common,20),wi=runTo(winter,common,20),sp=runTo(spring,common,20),alt=runTo(alternate,common,20);
 check("same_civil_outage_different_season_service_need",su.civilComfort.A.coolingUnserved===10&&su.civilComfort.A.heatingUnserved===0&&wi.civilComfort.A.heatingUnserved===10&&wi.civilComfort.A.coolingUnserved===0&&sp.civilComfort.A.heatingUnserved===0&&sp.civilComfort.A.coolingUnserved===0);
 check("same_season_different_local_function",su.civilComfort.B.coolingUnserved===0&&alt.civilComfort.A.coolingUnserved===0&&alt.civilComfort.B.coolingUnserved===10);
 check("season_region_effect_no_external_schedule_change",eq(su.anchorLog,wi.anchorLog)&&eq(su.journal,alt.journal)&&eq(su.facts,wi.facts));
 const terminalFixture=[observationEvent("terminal-start",20,"intent-start",{actor:"N",intent:"rest",target:"self",jobId:"terminal"},6),observationEvent("terminal-stop",25,"actor-config",{actor:"N",field:"alive",value:false},4),observationEvent("terminal-finish",30,"intent-finish",{actor:"N",jobId:"terminal"},7)];
 const terminal=runTo(c4base,schedule([],terminalFixture),33);
 check("terminal_stops_own_job_and_not_world",terminal.people.actors.N.outcomes[0].result==="interrupted"&&terminal.people.actors.N.outcomes[0].activeMinutes===5&&terminal.people.actors.N.job===null&&terminal.now===33&&terminal.rejections.some(x=>x.id==="terminal-finish"));
 const missingFinish=schedule([],c4fixture().filter(e=>e.id!=="n-finish"));
 check("missing_completion_boundary_rejected",fails(()=>runTo(c4base,missingFinish,finish)));
 let dailyStable=true,calendarInvariant=true,ledgerConserved=true,ownHiddenSafe=true,c4cases=0;
 const starts=["2030-03-31","2030-06-30","2030-09-30","2030-12-31"];
 for(let seed=0;seed<16;seed++)for(const profile of ["warm","cool"]){
   const b0=initial(binding(seed,profile,{startDate:starts[seed%4],dayOffset:1415,localAlternative:{A:seed%2===0,B:seed%2!==0}}));
   const evs=schedule(envPlan(seed,profile),[...fixture(),...c4fixture()]);
   const one=runTo(b0,evs,finish),split=runTo(clone(runTo(runTo(b0,evs,25),evs,27)),evs,finish),reverse=runTo(b0,[...evs].reverse(),finish);
   dailyStable&&=eq(one,split)&&eq(one,reverse);
   calendarInvariant&&=eq(one.anchorLog,h.anchors.map(x=>x.id))&&eq(one.facts,final.facts);
   ledgerConserved&&=Object.keys(one.daily).every(id=>Object.values(one.daily[id]).every(b=>b.aliveMinutes===b.activeMinutes+b.pausedMinutes+b.sleepMinutes+b.idleMinutes)&&Object.values(one.daily[id]).reduce((n,b)=>n+b.aliveMinutes,0)===finish)&&Object.values(one.stock).reduce((a,b)=>a+b,0)===5;
   const alternateEvents=schedule(envPlan(seed,profile),[...fixture(),...c4fixture().map(e=>e.id==="private-change-c4"?{...e,payload:{blocked:false}}:e)]);
   ownHiddenSafe&&=eq(actorView(runTo(b0,evs,25),"P"),actorView(runTo(b0,alternateEvents,25),"P"));
   c4cases++;
 }
 check("calendar_split_restore_order_32",dailyStable);
 check("fixed_history_calendar_invariant_32",calendarInvariant);
 check("daily_time_and_resource_conservation_32",ledgerConserved);
 check("daily_hidden_state_projection_32",ownHiddenSafe);
 const coverage=[
 ["M01","limited_pass","fixed_anchors_same_128"],
 ["M02","limited_pass","zero_optional_world_valid"],
 ["M03","limited_pass","synthetic global-once civilian plan selection, zero and repeat environment fixture; no production event frequencies"],
 ["M04","limited_pass","parallel_environment_groups"],
 ["M05","limited_pass","overlap_end_keeps_other_blocker"],
 ["M06","limited_pass","abstract game-only DAG diamond, semantic receipt and finite loss, independent blockers"],
 ["M07","limited_pass","stale_restore_rejected_no_effect"],
 ["M08","limited_pass","same generic civil service interruption, fictional local alternate-function and calendar-dependent unmet comfort minutes; no actual climate/region data"],
 ["M09","limited_pass","two_actor_outcome_variants_same_external_log_128"],
 ["M10","limited_pass","scope_projection_no_shared_budget_128"],
 ["M11","limited_pass","one_clock_partition_equal_128; serialized_restore_equal_128"],
 ["M12","limited_pass","one_end_and_residual_damage; environment_can_remain_after_end"],
 ["M13","limited_pass","per-actor claim/transmission/receipt, correction, paired hidden-state candidate/observation tests; bounded static intents"],
 ["M14","limited_pass","pre-batch revision validation; contradictory proposals rejected; equivalent proposals coalesced; independent scope"]
 ];
 return {scope:"P1-C4 extends U171 with U170 daily-cycle adapter, synthetic civil once/repeat and regional/seasonal state projection; no real-world physical, military or geographical model",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,pins,sourceDefinitions:definitions.size,sourceEffectContracts:Object.keys(c.effectContracts).length,typedSupportedDefinitions:supported.size,unsupportedDefinitions:definitions.size-supported.size,environmentDefinitionsExercised:[...seen].sort(ord),plans,environmentEpisodes:episodeCount,range:[min,max],plansWithEnvironmentResidualAfterEnd:postEndCount,coverage:coverage.map(([id,status,evidence])=>({id,status,evidence})),closure:"open",c4Cases:c4cases,c4Fixture:{dateAtMidnight:civilDate(s25),elapsedDayAtMidnight:actorView(s25,"P").elapsedDay,playerDaily:dailyView(s33,"P"),npcDaily:dailyView(s33,"N"),playerJob:p33.outcomes[0],npcJob:n33.outcomes[0],syntheticComfort:{summer:su.civilComfort,winter:wi.civilComfort,spring:sp.civilComfort,alternate:alt.civilComfort},onceCount:once.length},c3Cases:c3cases,c3Fixture:{initialCandidates:allInitial.map(x=>x.intent),beforeUnknownAttempt:candidatesFor(v69,"P"),finalPlayer:actorView(v83,"P"),finalNpcBeforeTerminal:actorView(v84,"N"),singleChoice:candidatesFor(v84,"N"),terminalChoiceCount:candidatesFor(v85,"N").length,radioCharge:v68.people.radio.charge},c2Cases:c2cases,c2Fixture:{diamond:s40.causal.roots.r1,afterRootEnd:s46.causal.blockers,lot:s49.causal.lot,control:s52.control,rejections:c2final.rejections,semanticReceiptCount:Object.keys(c2final.causal.effects).length},fixture:{after:{stock:after.stock,service:after.service,site:after.site,rejections:after.rejections},finalFacts:final.facts}};
}
const result=study(inputs,pins);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)throw Error("Hybrid calendar integration assertions failed");
