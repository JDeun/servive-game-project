import { readFileSync } from "node:fs";
const c=JSON.parse(readFileSync(new URL("../docs/research-data/world-event-catalogue-v0.1-2026-12-03.json",import.meta.url),"utf8"));
const p=JSON.parse(readFileSync(new URL("../docs/research-data/world-event-generation-policy-v0.1-2026-12-03.json",import.meta.url),"utf8"));
function study(c,p){
 const tests={};const check=(k,v)=>tests[k]=!!v;
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const r=p.testRecipe,ids=new Set(c.definitions.map(x=>x.id));
 check("all_catalogue_rows_covered",p.rows.length===c.definitions.length&&new Set(p.rows.map(x=>x.definitionId)).size===ids.size&&p.rows.every(x=>ids.has(x.definitionId)));
 check("effect_and_scope_preserved",p.rows.every(x=>{const d=c.definitions.find(y=>y.id===x.definitionId);return x.effectRef===d.effectRef&&x.scope===d.scope&&x.phaseGuard===d.phase;}));
 check("military_context_not_environment_draw",p.rows.filter(x=>x.definitionId.startsWith("CON.")).length===7&&p.rows.filter(x=>x.definitionId.startsWith("CON.")).every(x=>x.route==="fictional_context"&&x.probabilityPolicy==="authored_fact_only"&&x.finalWeight!==null&&x.finalWeight.value===0&&x.finalWeight.kind==="not_weighted"));
 check("natural_context_not_weather_draw",p.rows.find(x=>x.definitionId==="ENV.earthquake_context").route==="natural_context");
 check("derived_not_independent",p.rows.filter(x=>["actor_outcome","authority_transition"].includes(x.route)).every(x=>x.probabilityPolicy==="not_an_independent_draw"));
 // Q1-51 P0 보충(2026-12-11): finalWeight/finalDuration은 null이 아니라
 // 구조화된 저작 바인딩 객체다. "생산 가중치 미해결" 상태 문자열은 그대로다 —
 // Q1 바인딩은 저작 완료이지 생산 승인·보정된 실측 가중치가 아니며, 정책은
 // 여전히 research-only이다. group_weight 값은 generation 그룹 가중치에서,
 // block_share 값은 14일 블록 계획 사전확률(가정)에서 온다.
 const fwKinds=new Set(["not_weighted","group_weight","block_share_per_14day_block","outcome_weight_as_planned","outcome_weight_cancelled"]);
 const fdKinds=new Set(["timed_review","instant_record","committed_action_receipt_stage","selected_interval","until_authorized_review","instant_transition","durable_transition","timed_active_episode","instant_once","until_authorized_release","until_arrival_or_cancellation","instant_transfer"]);
 check("production_values_bound_as_q1_authoring",p.rows.every(x=>x.finalWeight!==null&&Number.isSafeInteger(x.finalWeight.value)&&x.finalWeight.value>=0&&fwKinds.has(x.finalWeight.kind)&&typeof x.finalWeight.basis==="string"&&x.finalWeight.basis.length>0&&x.finalDuration!==null&&fdKinds.has(x.finalDuration.kind)&&typeof x.finalDuration.basis==="string"&&x.finalDuration.basis.length>0)&&p.status.includes("production weights unresolved"));
 function classify(v){if(!v||v.weight===null||v.eligible===null)return "unresolved";if(!v.eligible)return "ineligible";return v.weight===0?"explicit_zero":"eligible";}
 function validate(profile,groups,denom){
   if(!Number.isSafeInteger(denom)||denom<=0||(denom&(denom-1))!==0)throw Error("bad denominator");
   const all=groups.flatMap(g=>g.members);if(new Set(all).size!==all.length)throw Error("duplicate group member");
   for(const g of groups){
     let sum=0;
     for(const id of g.members){
       const x=profile[id];if(classify(x)==="unresolved")throw Error("unresolved recipe");
       if(typeof x.eligible!=="boolean"||!Number.isInteger(x.weight)||x.weight<0||(!x.eligible&&x.weight!==0)||!Array.isArray(x.durations)||!x.durations.length||!x.durations.every(d=>Number.isSafeInteger(d)&&d>0))throw Error("invalid weight or duration");
       sum+=x.weight;
     }
     if(sum>denom)throw Error("mass overflow");
   }
 }
 function fails(f){try{f();return false;}catch{return true;}}
 function draw(seed,key,denom){
   let h=2166136261;
   for(const ch of JSON.stringify(["U165",seed,key]))h=Math.imul(h^ch.charCodeAt(0),16777619);
   h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;
   return (h>>>0)&(denom-1);
 }
 function plan(seed,profileName,scopeList=r.scopes,groupList=r.groups,roll=draw,override=null){
   const profile=override||r.profiles[profileName];validate(profile,groupList,r.denominator);
   const episodes=[],decisions=[],sort=(a,b)=>a<b?-1:a>b?1:0;
   for(const scope of [...scopeList].sort(sort)){
     for(const g of [...groupList].sort((a,b)=>sort(a.id,b.id))){
       let until=0;
       for(let t=0;t<r.horizon;t++){
         if(t<until){decisions.push({scope,group:g.id,t,status:"suppressed_active_episode"});continue;}
         const key=[profileName,scope,g.id,t,"occurrence"];
         let ticket=roll(seed,key,r.denominator);
         if(!Number.isSafeInteger(ticket)||ticket<0||ticket>=r.denominator)throw Error("invalid draw");
         let selected=null;
         for(const id of [...g.members].sort(sort)){
           const q=profile[id];if(classify(q)!=="eligible")continue;
           if(ticket<q.weight){selected=id;break;}
           ticket-=q.weight;
         }
         if(!selected){decisions.push({scope,group:g.id,t,status:"no_occurrence"});continue;}
         const ds=profile[selected].durations;
         // For the fixture, use explicit integer duration selection via a bounded rank;
         // no assertion of uniformity for non-power-of-two lengths.
         const d=ds[roll(seed,[profileName,scope,g.id,t,"duration",selected],16)%ds.length];
         until=t+d;
         episodes.push({id:JSON.stringify([scope,g.id,t,selected]),scope,group:g.id,definitionId:selected,start:t,end:until});
         decisions.push({scope,group:g.id,t,status:"selected",definitionId:selected});
       }
     }
   }
   episodes.sort((a,b)=>a.start-b.start||sort(a.id,b.id));
   return {episodes,decisions};
 }
 check("fixture_profiles_valid",Object.values(r.profiles).every(v=>{validate(v,r.groups,r.denominator);return true;}));
 check("unresolved_ineligible_and_zero_distinct",classify({eligible:true,weight:null})==="unresolved"&&classify({eligible:false,weight:0})==="ineligible"&&classify({eligible:true,weight:0})==="explicit_zero");
 const bad=JSON.parse(JSON.stringify(r.profiles.warm));bad["ENV.heat"].weight=null;
 check("unresolved_recipe_rejected",fails(()=>plan(1,"warm",r.scopes,r.groups,draw,bad)));
 const over=JSON.parse(JSON.stringify(r.profiles.warm));over["ENV.heavy_rain"].weight=16;
 check("overflow_rejected_not_normalized",fails(()=>plan(1,"warm",r.scopes,r.groups,draw,over)));
 const invalid=JSON.parse(JSON.stringify(r.profiles.warm));invalid["ENV.snow"].weight=1;
 check("ineligible_nonzero_rejected",fails(()=>plan(1,"warm",r.scopes,r.groups,draw,invalid)));
 const no=plan(0,"warm",r.scopes,r.groups,()=>15);
 check("no_occurrence_valid_all_groups",no.episodes.length===0&&no.decisions.every(d=>d.status==="no_occurrence"));
 const fixture=plan(0,"warm",r.scopes,r.groups,(seed,key,denom)=>key[4]==="duration"?1:0);
 check("independent_groups_simultaneous",fixture.episodes.filter(e=>e.scope==="A"&&e.start===0).length===3);
 check("persistent_episode_suppresses_group_only",fixture.decisions.some(d=>d.status==="suppressed_active_episode")&&fixture.episodes.some(e=>e.scope==="A"&&e.start===2));
 function noOverlap(ep){return ep.every((a,i)=>ep.slice(i+1).every(b=>a.scope!==b.scope||a.group!==b.group||a.end<=b.start||b.end<=a.start));}
 check("exclusive_group_never_overlaps",noOverlap(fixture.episodes));
 check("repeat_after_episode_end",fixture.episodes.filter(e=>e.scope==="A"&&e.group==="precipitation").length>1);
 const counts=[],byProfile={warm:0,cool:0};
 let order=true,exclusive=true,eligibility=true,keys=true,projection=true;
 for(let seed=0;seed<256;seed++)for(const name of ["warm","cool"]){
   const a=plan(seed,name);
   const b=plan(seed,name,[...r.scopes].reverse(),[...r.groups].reverse().map(g=>({...g,members:[...g.members].reverse()})));
   order&&=eq(a,b);
   exclusive&&=noOverlap(a.episodes);
   eligibility&&=a.episodes.every(e=>classify(r.profiles[name][e.definitionId])==="eligible");
   keys&&=new Set(a.episodes.map(e=>e.id)).size===a.episodes.length;
   projection&&=eq(a.episodes.filter(e=>e.scope==="A"),plan(seed,name,["A"]).episodes);
   counts.push(a.episodes.length);byProfile[name]+=a.episodes.length;
 }
 check("enumeration_order_independent_512",order);
 check("exclusive_episodes_512",exclusive);
 check("eligible_only_512",eligibility);
 check("unique_episode_keys_512",keys);
 check("scope_projection_512_for_no_cross_scope_budget",projection);
 // Generic receipt gate: no physical or operational event effect logic.
 const byId=new Map(p.rows.map(x=>[x.definitionId,x]));
 function admit(ledger,request){
   const row=byId.get(request.definitionId);
   if(!row||row.route!==request.route||typeof request.authorityId!=="string"||!request.authorityId||typeof request.scope!=="string"||!request.scope)return {status:"invalid_route_or_authority",ledger};
   if(row.route==="environment_recipe")return {status:"scheduled_recipe_only",ledger};
   if(row.route==="fictional_context"&&request.phase!=="active")return {status:"phase_rejected",ledger};
   if(["fictional_context","natural_context"].includes(row.route)&&request.payload?.effect!==undefined)return {status:"context_cannot_write_effect",ledger};
   const key=JSON.stringify([request.definitionId,request.scope,request.authorityId]);
   function canonical(v){if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==="object")return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));return v;}
   const fingerprint=JSON.stringify(canonical(request));
   if(Object.hasOwn(ledger,key))return {status:ledger[key]===fingerprint?"replay":"payload_conflict",ledger};
   return {status:"accepted_for_downstream_validation",ledger:{...ledger,[key]:fingerprint}};
 }
 const req={definitionId:"REC.aid_arrival",route:"authority_transition",authorityId:"fixture-cause-1",scope:"synthetic-site",phase:"active",payload:{units:1,source:"toy"}};
 const a=admit({},req);
 check("derived_requires_matching_authority_route",admit({}, {...req,route:"environment_recipe"}).status==="invalid_route_or_authority"&&admit({}, {...req,authorityId:""}).status==="invalid_route_or_authority");
 check("receipt_first_admission",a.status==="accepted_for_downstream_validation");
 check("receipt_reorder_replay",admit(a.ledger,{...req,payload:{source:"toy",units:1}}).status==="replay");
 check("same_key_different_payload_rejected",admit(a.ledger,{...req,payload:{units:2,source:"toy"}}).status==="payload_conflict");
 check("restore_receipt_replay",admit(JSON.parse(JSON.stringify(a.ledger)),req).status==="replay");
 const ctx={definitionId:"CON.air_conflict_context",route:"fictional_context",authorityId:"authored-fiction-marker",scope:"abstract-fiction",phase:"active",payload:{label:"fictional context"}};
 check("authored_context_is_record_only",admit({},ctx).status==="accepted_for_downstream_validation"&&admit({}, {...ctx,payload:{effect:"change_state"}}).status==="context_cannot_write_effect");
 check("context_phase_guard",admit({}, {...ctx,phase:"ended"}).status==="phase_rejected");
 return {scope:"synthetic environment-only categorical plan, generic receipt admission, catalogue coverage; not real weather, war or physical effects, not production implementation",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,definitionCount:p.rows.length,routeCounts:p.routeCounts,generatedCases:counts.length,syntheticCounts:{min:Math.min(...counts),max:Math.max(...counts),zero:counts.filter(x=>x===0).length,totalsByProfile:byProfile},fixtureSimultaneous:fixture.episodes.filter(e=>e.scope==="A"&&e.start===0).map(e=>e.definitionId),productionWeightsBound:p.rows.filter(x=>x.finalWeight!==null).length,productionWeightsResolved:0};
}
const result=study(c,p);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)throw Error("World event generation research failed");
