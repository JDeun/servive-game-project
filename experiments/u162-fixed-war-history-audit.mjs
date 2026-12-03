import { readFileSync } from "node:fs";
const scenario=JSON.parse(readFileSync(new URL("../docs/research-data/war-kr-01-logical-history-v0.1-2026-12-03.json",import.meta.url),"utf8"));

function audit(s){
  const tests={};
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const check=(k,v)=>{tests[k]=!!v;};
  const fs=Object.keys(s.initialFacts);
  function at(n){
    let f={...s.initialFacts};
    for(const a of s.anchors.filter(x=>x.order<=n)){
      if(!Object.entries(a.requires).every(([k,v])=>f[k]===v))throw Error("guard "+a.id);
      for(const [k,v] of Object.entries(a.sets)){if(!fs.includes(k))throw Error("unknown fact");f[k]=v;}
    }
    return f;
  }
  function overlay(facts,local,patch){
    if(Object.keys(patch).some(k=>fs.includes(k)))return {accepted:false,facts,local};
    return {accepted:true,facts,local:{...local,...patch}};
  }
  function publishable(v){
    return v.anchors.every((a,i)=>Number.isSafeInteger(a.relativeMinute)&&a.relativeMinute>=0&&(i===0?a.relativeMinute===0:a.relativeMinute>v.anchors[i-1].relativeMinute))&&Number.isSafeInteger(v.durationDays)&&v.durationDays>0&&v.durationDays*1440===v.anchors.at(-1).relativeMinute;
  }
  check("single_scenario",typeof s.scenarioId==="string"&&!Object.hasOwn(s,"branches"));
  check("unique_anchor_ids",new Set(s.anchors.map(x=>x.id)).size===s.anchors.length);
  check("strict_ordinal_order",s.anchors.every((a,i)=>a.order===i));
  check("clock_origin_fixed",s.anchors[0].relativeMinute===0);
  check("unknown_times_explicit",s.anchors.slice(1).every(a=>a.relativeMinute===null)&&s.durationDays===null);
  check("unresolved_cannot_publish",!publishable(s));
  const invalid={...s,durationDays:1,anchors:s.anchors.map((a,i)=>({...a,relativeMinute:i===5?1440:0}))};
  check("non_increasing_schedule_rejected",!publishable(invalid));
  // Arbitrary validation-only dates; never part of authored history.
  const testFixture={...s,durationDays:1,anchors:s.anchors.map((a,i)=>({...a,relativeMinute:i*288}))};
  check("valid_synthetic_schedule_accepted",publishable(testFixture));
  check("all_guards_satisfied",s.anchors.every(a=>!!at(a.order)));
  check("before_outbreak",at(-1).conflict==="not_started");
  check("one_outbreak_one_end",s.anchors.filter(a=>a.sets.conflict==="active").length===1&&s.anchors.filter(a=>a.sets.conflict==="ended").length===1);
  check("announcement_not_end",at(4).conflict==="active"&&at(4).terminationAgreement==="announced");
  check("fixed_end_effective",at(5).conflict==="ended"&&at(5).terminationAgreement==="effective");
  check("support_policy_not_delivery",at(3).supportFramework==="announced"&&!Object.hasOwn(at(3),"inventory"));
  check("no_forced_local_effects",s.anchors.every(a=>Object.keys(a.sets).every(k=>fs.includes(k))));
  const final=at(5);let invariant=true;let localDifference=false;
  for(let seed=0;seed<64;seed++)for(const season of ["spring","summer","autumn","winter"])for(const region of ["urban","rural"]){
    const local={service:seed%2===0?"limited":"operating",region,season};
    const outcome=overlay(final,local,{remainingDamage:seed%3,personalAlive:seed%2===0});
    invariant&&=outcome.accepted&&eq(outcome.facts,final);
    localDifference||=outcome.local.remainingDamage>0;
  }
  check("fixed_history_overlay_independence_512",invariant&&localDifference);
  check("overlay_cannot_reopen_war",!overlay(final,{}, {conflict:"active"}).accepted);
  check("overlay_cannot_cancel_agreement",!overlay(final,{}, {terminationAgreement:"none"}).accepted);
  check("zero_optional_overlay_valid",overlay(final,{},{}).accepted);
  check("residual_damage_preserved_after_end",overlay(final,{damage:3},{}).local.damage===3);
  check("personal_death_not_world_end",overlay(at(2),{},{personalAlive:false}).facts.conflict==="active");
  check("world_end_not_personal_recovery",overlay(final,{personalInjured:true},{}).local.personalInjured===true);
  check("future_anchor_not_in_prefix",at(3).terminationAgreement==="none");
  return {status:"logical-draft-audit",scope:"static logical transitions and synthetic projection only; no real elapsed timeline, no engine integration, no attack or casualty model",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,projectionCases:512,anchorCount:s.anchors.length,unresolvedAnchorTimes:s.anchors.filter(a=>a.relativeMinute===null).length,publicationReady:publishable(s),fixedEndFacts:final};
}

const result=audit(scenario);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total||result.publicationReady)throw Error("Logical draft audit failed");
