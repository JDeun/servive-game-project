// Read-only candidate rule audit; not a runtime unlock engine.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const bytes=readFileSync(new URL("../docs/research-data/world-event-catalogue-v0.1-2026-12-03.json",import.meta.url));
if(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex")!=="bcb1b6cb0f24dc88c33e0e09b166ac4626607576")throw Error("catalogue pin mismatch");
const catalogue=JSON.parse(bytes.toString("utf8"));
const contract=JSON.parse(readFileSync(new URL("../docs/research-data/endless-mode-contract-v0.3-2026-12-03.json",import.meta.url),"utf8"));
if(contract.schemaVersion!=="0.3")throw Error("contract version mismatch");
function study(contract,catalogue){
 const u=contract.unlock,ps=u.profiles,tags=u.aftermathTags,contextIds=new Set(catalogue.definitions.filter(d=>d.effectRef==="context_only").map(d=>d.id)),tagIds=new Set(tags.map(t=>t.id)),families=new Set(u.scenarioFamilyRegistry.map(f=>f.id));
 const tests={},assert=(id,ok)=>{if(Object.hasOwn(tests,id))throw Error("duplicate test "+id);tests[id]=Boolean(ok);};
 const canon=x=>JSON.stringify(x);
 const ordered=x=>[...x].sort();
 const clauses=ps.flatMap(p=>p.qualifier.clauses.map((c,i)=>({p,c,i})));
 assert("profile_ids_unique",new Set(ps.map(p=>p.id)).size===ps.length&&ps.length===15);
 assert("all_inactive",ps.every(p=>p.status==="candidate_not_activated"));
 assert("all_require_success",ps.every(p=>p.qualifier.successRequired===true&&p.qualifier.clauses.length>0));
 assert("family_registry_unique",families.size===u.scenarioFamilyRegistry.length);
 assert("family_references_declared",clauses.every(({c})=>c.scenarioFamilies.length>0&&new Set(c.scenarioFamilies).size===c.scenarioFamilies.length&&c.scenarioFamilies.every(f=>families.has(f))));
 assert("context_refs_known_non_executable",contextIds.size===8&&clauses.every(({c})=>c.occurredContextIds.every(id=>contextIds.has(id))));
 assert("tag_refs_declared_unapproved",tagIds.size===tags.length&&tags.every(t=>t.status==="unapproved_authoring_tag")&&clauses.every(({c})=>c.aftermathTags.every(id=>tagIds.has(id))));
 assert("no_duplicate_rule_signatures",new Set(clauses.map(({c})=>canon([ordered(c.scenarioFamilies),ordered(c.occurredContextIds),ordered(c.aftermathTags)]))).size===clauses.length);
 assert("dominant_axes_present",ps.every(p=>p.dominantAxes.length>=2&&p.distinctChoices.length>=2));
 function qualify(p,r){
  if(r.modeId!=="scenario"||r.finalized!==true||r.eligibleSuccess!==true||!Number.isSafeInteger(r.finalizedAt)||r.finalizedAt<0||!(["SURVIVED","SURVIVED_IN_TRANSIT"].includes(r.outcome)||(r.outcome==="EVACUATED"&&r.evacuationCountsForUnlock===true)))return false;
  const has=(kind,id)=>r.records.some(f=>f.kind===kind&&f.id===id&&f.runId===r.runId&&f.committed===true&&f.approved===true&&Number.isSafeInteger(f.at)&&f.at>=0&&f.at<=r.finalizedAt);
  return p.qualifier.successRequired===true&&p.qualifier.clauses.some(c=>c.scenarioFamilies.includes(r.family)&&c.occurredContextIds.every(id=>has("context",id))&&c.aftermathTags.every(id=>has("aftermath",id)));
 }
 const copy=x=>JSON.parse(JSON.stringify(x)),positive=[];
 for(const {p,c,i} of clauses){
  const facts=[...c.occurredContextIds.map(id=>({kind:"context",id})),...c.aftermathTags.map(id=>({kind:"aftermath",id}))].map(x=>({...x,runId:"audit-run",committed:true,approved:true,at:3}));
  const r={runId:"audit-run",modeId:"scenario",family:c.scenarioFamilies[0],finalized:true,eligibleSuccess:true,finalizedAt:10,outcome:"SURVIVED",records:facts};
  const prefix=p.id+"#"+i;
  for(const fam of c.scenarioFamilies)assert(prefix+"_positive_"+fam,qualify(p,{...r,family:fam}));
  assert(prefix+"_failure",!qualify(p,{...r,outcome:"DEAD"}));
  assert(prefix+"_abandon",!qualify(p,{...r,outcome:"ABANDONED"}));
  assert(prefix+"_unfinalized",!qualify(p,{...r,finalized:false}));
  assert(prefix+"_not_eligible",!qualify(p,{...r,eligibleSuccess:false}));
  assert(prefix+"_wrong_mode",!qualify(p,{...r,modeId:"endless"}));
  assert(prefix+"_unknown_family",!qualify(p,{...r,family:"unknown"}));
  assert(prefix+"_evac_not_implicit",!qualify(p,{...r,outcome:"EVACUATED"}));
  assert(prefix+"_evac_explicit_fixture",qualify(p,{...r,outcome:"EVACUATED",evacuationCountsForUnlock:true}));
  for(let k=0;k<facts.length;k++){
   const without=copy(r);without.records.splice(k,1);
   assert(prefix+"_missing_"+k,!qualify(p,without));
   for(const [name,patch] of [["foreign",{runId:"other-run"}],["future",{at:11}],["unapproved",{approved:false}],["uncommitted",{committed:false}],["wrong_kind",{kind:"rumor"}]]){
    const changed=copy(r);Object.assign(changed.records[k],patch);
    assert(prefix+"_"+name+"_"+k,!qualify(p,changed));
   }
  }
  positive.push({profileId:p.id,clauseIndex:i,families:c.scenarioFamilies.length,requiredFacts:facts.length});
 }
 const byId=id=>ps.find(p=>p.id===id);
 const record=(kind,id,runId="combined")=>({kind,id,runId,committed:true,approved:true,at:1});
 const all={modeId:"scenario",runId:"combined",family:"war",finalized:true,eligibleSuccess:true,finalizedAt:10,outcome:"SURVIVED",records:[record("context","CON.nuclear_context"),record("aftermath","fictional_persistent_cold"),record("aftermath","fictional_persistent_power_disruption"),record("aftermath","fictional_persistent_comm_disruption")]};
 const nuclearOnly={...all,records:all.records.slice(0,1)};
 const bioOnly={...all,records:[record("context","CON.biological_context")]};
 const wouldQualify=ps.filter(p=>qualify(p,all)).map(p=>p.id);
 assert("nuclear_context_not_automatic_cold",qualify(byId("END-NUCLEAR-AFTERMATH"),nuclearOnly)&&!qualify(byId("END-LONG-COLD"),nuclearOnly));
 assert("biological_context_not_automatic_public_health",!qualify(byId("END-PUBLIC-HEALTH"),bioOnly));
 assert("curated_composite_requires_constituents",qualify(byId("END-DARK-WINTER"),all)&&byId("END-DARK-WINTER").compoundOf.every(id=>qualify(byId(id),all)));
 assert("composite_no_cross_run_facts",!qualify(byId("END-DARK-WINTER"),{...all,records:all.records.map((r,i)=>i===3?{...r,runId:"other"}:r)}));
 assert("multiple_distinct_eligibilities",["END-WAR-AFTERMATH","END-NUCLEAR-AFTERMATH","END-LONG-COLD","END-LONG-BLACKOUT","END-DARK-WINTER"].every(id=>wouldQualify.includes(id))&&wouldQualify.length===5);
 assert("candidate_eligibility_is_not_activation",ps.filter(p=>qualify(p,all)&&p.status==="activated").length===0);
 return {scope:"synthetic read-only rule-predicate and catalogue consistency audit; no actual event generation, finalized coordinator integration, profile grant writes, native execution or gameplay",profiles:ps.length,clauses:clauses.length,scenarioFamilyReferences:families.size,aftermathTagCandidates:tagIds.size,contextOnlyDefinitions:contextIds.size,tests,passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,positiveClauseCases:positive,compoundFixture:{eligibleCandidateIds:wouldQualify,launchable:0},priorityCounts:ps.reduce((a,p)=>(a[p.priority]=(a[p.priority]||0)+1,a),{})};
}
const result=study(contract,catalogue);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)process.exitCode=1;
