import { readFileSync } from "node:fs";
const catalog=JSON.parse(readFileSync(new URL("../docs/research-data/world-event-catalogue-v0.1-2026-12-03.json",import.meta.url),"utf8"));
function audit(c){
 const tests={};const ck=(k,v)=>{tests[k]=!!v;};
 const d=c.definitions, modes=c.authority.originModes;
 ck("unique_definition_ids",new Set(d.map(x=>x.id)).size===d.length);
 ck("all_families_referenced",d.every(x=>Object.hasOwn(c.familyNames,x.family))&&Object.keys(c.familyNames).every(k=>d.some(x=>x.family===k)));
 ck("effect_refs_resolve",d.every(x=>Object.hasOwn(c.effectContracts,x.effectRef)));
 ck("all_effect_contracts_used",Object.keys(c.effectContracts).every(k=>d.some(x=>x.effectRef===k)));
 ck("origin_modes_resolve",d.every(x=>Object.hasOwn(modes,x.origin)));
 ck("guards_nonempty",d.every(x=>x.guardDescription.length>0));
 // Q1-51 P0 보충(2026-12-11): 세 필드는 null이 아니라 구조화된 저작 바인딩 객체다.
 // "보정된 실측 확률 없음"은 유지된다 — group_draw의 perWeek는 generation
 // 그룹 가중치/100에서 파생된 주 1회 그룹 추첨 몫이고, weather_derived의
 // per14DayBlock은 basis에 '가정'으로 명시된 계획 사전확률이며, 나머지
 // 4종 kind는 독립 추첨이 없어 perWeek null이다. 실측 확률 보정은 없다.
 const probKinds=new Set(["authored_record","group_draw","weather_derived","action_receipt","explicit_authorized_transition","release_of_exact_cause"]);
 const durationKinds=new Set(["timed_review","instant_record","committed_action_receipt_stage","selected_interval","until_authorized_review","instant_transition","durable_transition","instant_once","until_authorized_release","until_arrival_or_cancellation","instant_transfer"]);
 const noDrawKinds=new Set(["authored_record","action_receipt","explicit_authorized_transition","release_of_exact_cause"]);
 const probOk=x=>{
   const o=x.occurrenceProbability;
   if(!o||typeof o!=="object"||!probKinds.has(o.kind)||typeof o.basis!=="string"||!o.basis.length)return false;
   if(noDrawKinds.has(o.kind))return o.perWeek===null&&typeof o.perRunAdmission==="string";
   if(o.kind==="group_draw")return o.perWeek&&["early","middle","late"].every(k=>typeof o.perWeek[k]==="number"&&o.perWeek[k]>=0&&o.perWeek[k]<=1);
   if(o.kind==="weather_derived")return typeof o.per14DayBlock==="number"&&o.per14DayBlock>=0&&o.per14DayBlock<=1&&o.basis.includes("가정");
   return false;
 };
 const durOk=x=>{
   const v=x.durationDistribution;
   if(!v||typeof v!=="object"||!durationKinds.has(v.kind)||typeof v.basis!=="string"||!v.basis.length)return false;
   if(v.kind==="timed_review")return Array.isArray(v.tierMinutes)&&Array.isArray(v.tierWeights);
   return true;
 };
 const maxOk=x=>{
   const m=x.maxOccurrences;
   return !!m&&typeof m==="object"&&(m.value===null||(Number.isSafeInteger(m.value)&&m.value>=0))&&typeof m.scope==="string"&&typeof m.basis==="string"&&m.basis.length>0;
 };
 ck("no_calibrated_probabilities",d.every(x=>probOk(x)&&durOk(x)&&maxOk(x)));
 ck("all_research_only",d.every(x=>x.implementationStatus==="research_only"));
 ck("military_context_no_direct_effects_or_geography",d.filter(x=>x.family==="CON").length===7&&d.filter(x=>x.family==="CON").every(x=>x.origin==="authored_context"&&x.scope==="fictional_zone"&&x.effectRef==="context_only"&&x.phase==="active"&&x.rateStatus==="authored_only"));
 ck("derived_and_actor_results_not_independent_draws",d.filter(x=>["state_transition","actor_result"].includes(x.origin)).every(x=>x.rateStatus==="not_independent_draw"));
 ck("information_separate",c.authority.informationRecords.length===4&&!d.some(x=>c.authority.informationRecords.includes(x.id)));
 // A tiny generic transaction reference, using abstract quantities and scopes only.
 const initial={conflict:"active",active:{},damage:0,revision:0,applied:[],stock:{source:5,site:0,person:0},plan:"none",control:{},reports:[],receipts:{}};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function commit(state,cmd){
   const reject=reason=>({accepted:false,reason,state});
   if(state.applied.includes(cmd.key))return {accepted:true,duplicate:true,state};
   const s=clone(state);
   switch(cmd.kind){
     case "start":
       if(s.active[cmd.episode])return reject("episode_exists");
       s.active[cmd.episode]={target:cmd.target,root:cmd.root};s.revision++;break;
     case "end":
       if(!s.active[cmd.episode])return reject("episode_missing");
       delete s.active[cmd.episode];s.revision++;break;
     case "damage":
       if(cmd.units<=0||!Number.isInteger(cmd.units))return reject("invalid_units");
       s.damage+=cmd.units;s.revision++;break;
     case "repair":
       if(cmd.expectedRevision!==s.revision)return reject("stale_revision");
       if(Object.keys(s.active).length)return reject("active_blocker");
       if(cmd.units<=0||cmd.units>s.damage)return reject("invalid_repair");
       s.damage-=cmd.units;s.revision++;break;
     case "plan":s.plan=cmd.status;break;
     case "transfer":
       if(!Object.hasOwn(s.stock,cmd.from)||!Object.hasOwn(s.stock,cmd.to)||cmd.from===cmd.to||!Number.isInteger(cmd.units)||cmd.units<=0||s.stock[cmd.from]<cmd.units)return reject("invalid_transfer");
       s.stock[cmd.from]-=cmd.units;s.stock[cmd.to]+=cmd.units;break;
     case "control":
       if(!cmd.scope||!cmd.value)return reject("invalid_control");
       s.control[cmd.scope]=cmd.value;break;
     case "issue":
       s.reports.push({id:cmd.report,claim:cmd.claim});break;
     case "receive":
       if(!s.reports.some(r=>r.id===cmd.report))return reject("report_missing");
       s.receipts[cmd.actor]=[...new Set([...(s.receipts[cmd.actor]||[]),cmd.report])];break;
     case "world_fact":return reject("fixed_fact_write");
     default:return reject("unknown_command");
   }
   s.applied.push(cmd.key);return {accepted:true,state:s};
 }
 function doIt(s,cmd){const v=commit(s,cmd);if(!v.accepted)throw Error(v.reason);return v.state;}
 const a=doIt(initial,{kind:"start",key:"a",episode:"e1",target:"serviceA",root:"r1"});
 const b=doIt(a,{kind:"start",key:"b",episode:"e2",target:"serviceA",root:"r2"});
 const aEnd=doIt(b,{kind:"end",key:"c",episode:"e1"});
 ck("overlap_independent_roots",Object.keys(b.active).length===2);
 ck("ending_one_episode_preserves_other",!aEnd.active.e1&&aEnd.active.e2.target==="serviceA");
 const dmg=doIt(aEnd,{kind:"damage",key:"loss1",units:3});
 ck("same_effect_duplicate_no_double_loss",commit(dmg,{kind:"damage",key:"loss1",units:3}).duplicate&&commit(dmg,{kind:"damage",key:"loss1",units:3}).state.damage===3);
 const clear=doIt(dmg,{kind:"end",key:"d",episode:"e2"});
 ck("event_end_not_auto_repair",clear.damage===3&&Object.keys(clear.active).length===0);
 const plannedRevision=clear.revision;
 const newDamage=doIt(clear,{kind:"damage",key:"loss2",units:2});
 ck("stale_repair_rejected",commit(newDamage,{kind:"repair",key:"repair1",expectedRevision:plannedRevision,units:2}).reason==="stale_revision");
 ck("active_blocker_repair_rejected",commit(dmg,{kind:"repair",key:"repair2",expectedRevision:dmg.revision,units:1}).reason==="active_blocker");
 const repaired=doIt(newDamage,{kind:"repair",key:"repair3",expectedRevision:newDamage.revision,units:2});
 ck("partial_repair_preserves_residual",repaired.damage===3);
 ck("fixed_fact_write_denied",commit(repaired,{kind:"world_fact",key:"f",value:"ended"}).reason==="fixed_fact_write");
 const plan=doIt(initial,{kind:"plan",key:"p",status:"announced"});
 ck("aid_plan_no_stock_creation",eq(plan.stock,initial.stock));
 const delivery=doIt(plan,{kind:"transfer",key:"delivery",from:"source",to:"site",units:3});
 const distribution=doIt(delivery,{kind:"transfer",key:"distribution",from:"site",to:"person",units:2});
 ck("aid_stock_conserved",eq(distribution.stock,{source:2,site:1,person:2})&&Object.values(distribution.stock).reduce((x,y)=>x+y,0)===5);
 ck("insufficient_aid_rejected_atomically",commit(distribution,{kind:"transfer",key:"excess",from:"site",to:"person",units:2}).state===distribution);
 const cancel=doIt(distribution,{kind:"plan",key:"cancel",status:"cancelled"});
 ck("plan_cancellation_not_retroactive",eq(cancel.stock,distribution.stock));
 const r=doIt(initial,{kind:"issue",key:"issue",report:"r1",claim:"reported_service_change"});
 ck("issuance_not_receipt",r.reports.length===1&&Object.keys(r.receipts).length===0);
 const p=doIt(r,{kind:"receive",key:"receive",report:"r1",actor:"P"});
 ck("individual_receipt_only",eq(p.receipts,{P:["r1"]})&&p.conflict==="active");
 ck("missing_report_rejected",!commit(p,{kind:"receive",key:"bad",report:"unknown",actor:"N"}).accepted);
 const ctl=doIt(doIt(initial,{kind:"control",key:"ctl1",scope:"fictional-A",value:"restricted"}),{kind:"control",key:"ctl2",scope:"fictional-A",value:"ordinary"});
 ck("one_control_value_per_scope",eq(ctl.control,{"fictional-A":"ordinary"}));
 ck("after_end_residual_damage",clone({...repaired,conflict:"ended"}).damage===3);
 ck("save_replay_idempotent",commit(clone(distribution),{kind:"transfer",key:"distribution",from:"site",to:"person",units:2}).duplicate);
 ck("no_forced_initial_events",Object.keys(initial.active).length===0);
 const totals=Object.fromEntries(Object.keys(c.familyNames).map(k=>[k,d.filter(x=>x.family===k).length]));
 const origins=Object.fromEntries(Object.keys(modes).map(k=>[k,d.filter(x=>x.origin===k).length]));
 return {scope:"catalogue validation and generic synthetic state transactions; not product integration, stochastic calibration, actual military model, or full P1-C",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,definitionCount:d.length,familyCounts:totals,originCounts:origins,effectContractCount:Object.keys(c.effectContracts).length,informationRecordKinds:c.authority.informationRecords.length,unresolvedOccurrenceProbabilities:d.filter(x=>x.occurrenceProbability===null).length,boundOccurrenceProbabilities:d.filter(x=>x.occurrenceProbability!==null).length,allResearchOnly:d.every(x=>x.implementationStatus==="research_only")};
}
const result=audit(catalog);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)throw Error("Catalogue research audit failed");
