// P2-01 read-only reference compiler; actual U176 calendar functions reused from pinned source.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const c=JSON.parse(readFileSync(new URL("../docs/research-data/world-environment-profile-contract-v0.1-2026-12-03.json",import.meta.url),"utf8"));
function read(p){const b=readFileSync(new URL("../"+p.path,import.meta.url));if(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==p.blob)throw Error("pin mismatch "+p.path);return b.toString("utf8");}
function getCalendar(src){
 const a=src.indexOf("const DAY=1440;"),b=src.indexOf("function dailyBucket",a);
 if(a<0||b<a)throw Error("calendar source changed");
 return (0,eval)("(function(){"+src.slice(a,b)+"\nreturn {DAY,civilDay,civilDate,seasonAt};})()");
}
function study(c,w,h,calendar){
 const tests={},ck=(id,v)=>{if(Object.hasOwn(tests,id))throw Error("duplicate test");tests[id]=Boolean(v);};
 const clone=x=>JSON.parse(JSON.stringify(x)),ord=(a,b)=>a<b?-1:a>b?1:0;
 function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x!==null&&typeof x==="object")return Object.fromEntries(Object.keys(x).sort(ord).map(k=>[k,canonical(x[k])]));return x;}
 const key=x=>JSON.stringify(canonical(x)),eq=(a,b)=>key(a)===key(b);
 const fails=fn=>{try{fn();return false;}catch{return true;}};
 const regionMap=new Map(c.regionalPresets.map(x=>[x.id,x])),worldMap=new Map(c.worldviewProfiles.map(x=>[x.id,x]));
 function validDate(d){return typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+"T00:00:00Z"))&&new Date(Date.parse(d+"T00:00:00Z")).toISOString().slice(0,10)===d;}
 function compile(q){
   if(!q||!eq(Object.keys(q).sort(ord),[...c.binding.required].sort(ord))||q.researchOnly!==true)throw Error("research-only exact binding");
   if(!regionMap.has(q.regionPresetId)||q.regionFixtureVersion!=="L0-P2-01-fixture-v0.1"||!validDate(q.startDate)||!Number.isSafeInteger(q.dayOffset)||q.dayOffset<0||q.dayOffset>=calendar.DAY||!Number.isSafeInteger(q.seed)||q.seed<0||!Array.isArray(q.localFeatures)||new Set(q.localFeatures).size!==q.localFeatures.length||q.localFeatures.some(x=>!c.localFeatureTags.includes(x)))throw Error("invalid region/calendar input");
   const r=regionMap.get(q.regionPresetId);
   let origin,overlay;
   if(q.modeId==="scenario"){
     if(q.scenarioId!==h.scenarioId||q.worldviewId!==null)throw Error("invalid scenario reference");
     origin={modeId:"scenario",scenarioId:h.scenarioId,historyVersion:h.contentVersion,historyBlob:c.pins.history.blob,fixedDurationCandidateDays:h.durationDays,approval:h.status};
     overlay={worldviewId:null,climateRegime:"ordinary_baseline_requested",requirements:[],values:null};
   }else if(q.modeId==="endless"){
     if(q.scenarioId!==null||!worldMap.has(q.worldviewId))throw Error("invalid endless reference");
     const p=worldMap.get(q.worldviewId);
     if(p.activation!=="candidate_not_activated")throw Error("unexpected activation");
     origin={modeId:"endless",worldviewId:p.id,sourceContractBlob:c.pins.worldviews.blob,sourceRuleRef:p.sourceRuleRef,personalDeadline:null,unlockStatus:"not_evaluated",activation:p.activation};
     overlay={worldviewId:p.id,climateRegime:p.climateRegime,requirements:[...p.dominantAxes].sort(ord).map(axis=>({axis,domain:c.axisToDomain[axis],status:"requires_authored_domain_profile",value:null})),values:null};
   }else throw Error("unknown mode");
   if(overlay.requirements.some(x=>!x.domain))throw Error("unbound axis");
   const binding={...clone(q),localFeatures:[...q.localFeatures].sort(ord),environmentContractVersion:c.schemaVersion,inputPins:clone(c.pins)};
   const regional={id:r.id,archetype:r.archetype,localFeatures:binding.localFeatures,level:"L0_research_fixture",actualGeography:null,population:null,assetCounts:null};
   const ordinaryClimate={status:"unresolved",sourcePeriod:c.climateEvidence.normalPeriod,stationBinding:null,monthlyNormals:null,realizedWeather:null,weatherDistribution:null};
   return {binding,origin,regional,ordinaryClimate,overlay,calendar:{zone:"Asia/Seoul",startDate:q.startDate,dayOffset:q.dayOffset,timeUnit:"simulated-minute"},playable:false,domainState:null};
 }
 function at(p,t){
   if(!Number.isSafeInteger(t)||t<0)throw Error("invalid time");
   const s={binding:{startDate:p.calendar.startDate,dayOffset:p.calendar.dayOffset},now:t};
   const date=calendar.civilDate(s,t);
   if(!validDate(date))throw Error("unsupported calendar range");
   return {civilDay:calendar.civilDay(s,t),date,season:calendar.seasonAt(s,t),elapsedDay:Math.floor(t/calendar.DAY),climateRegime:p.overlay.climateRegime,weather:null};
 }
 const input=(region,day,world=null)=>({modeId:world===null?"scenario":"endless",scenarioId:world===null?h.scenarioId:null,worldviewId:world,regionPresetId:region.id,regionFixtureVersion:"L0-P2-01-fixture-v0.1",localFeatures:[...region.defaultResearchFeatures],startDate:day,dayOffset:0,seed:17,researchOnly:true});
 ck("seven_reused_region_ids",regionMap.size===7&&c.regionalPresets.every((r,i)=>r.id==="REG0"+(i+1)));
 ck("fifteen_candidate_ids_match",worldMap.size===15&&w.unlock.profiles.length===15&&w.unlock.profiles.every(p=>worldMap.has(p.id)&&eq(p.dominantAxes,worldMap.get(p.id).dominantAxes)&&worldMap.get(p.id).activation===p.status));
 const used=new Set(w.unlock.profiles.flatMap(p=>p.dominantAxes));
 ck("all_used_axes_typed",[...used].every(x=>Object.hasOwn(c.axisToDomain,x)));
 ck("no_worldview_activations",c.worldviewProfiles.every(p=>p.activation==="candidate_not_activated"&&p.values===null));
 ck("climate_sample_summary_only",c.climateEvidence.summarySamples.length===3&&c.climateEvidence.status==="published_summary_transcribed_not_full_dataset"&&c.climateEvidence.summarySamples.every(x=>x.januaryMeanTempC<x.augustMeanTempC&&x.summerPrecipMm<=x.annualPrecipMm));
 const dates=[["2030-01-15","winter"],["2030-04-15","spring"],["2030-07-15","summer"],["2030-10-15","autumn"]];
 let cases=0,sameBaseline=true,correctSeason=true,correctFixed=true,correctEndless=true,zeroDomain=true,determinism=true;
 const counts={scenario:0,endless:0};
 for(const r of c.regionalPresets)for(const [date,season] of dates){
   const b=compile(input(r,date));
   for(const world of [null,...c.worldviewProfiles.map(p=>p.id)]){
     const q=input(r,date,world),x=compile(q),y=compile({...q,localFeatures:[...q.localFeatures].reverse()});
     const t=at(x,0);
     cases++;counts[q.modeId]++;
     sameBaseline&&=eq(x.regional,b.regional)&&eq(x.ordinaryClimate,b.ordinaryClimate)&&eq(x.calendar,b.calendar);
     correctSeason&&=t.season===season&&t.date===date&&t.elapsedDay===0;
     correctFixed&&=world!==null||x.origin.historyBlob===c.pins.history.blob&&x.origin.fixedDurationCandidateDays===h.durationDays;
     correctEndless&&=world===null||x.origin.personalDeadline===null&&x.origin.unlockStatus==="not_evaluated"&&!Object.hasOwn(x.origin,"historyBlob");
     zeroDomain&&=!x.playable&&x.domainState===null&&x.regional.assetCounts===null&&x.ordinaryClimate.monthlyNormals===null&&t.weather===null&&x.overlay.values===null&&x.overlay.requirements.every(p=>p.value===null);
     determinism&&=eq(x,y)&&eq(x,compile(clone(q)))&&eq(x.binding,clone(x.binding));
   }
 }
 ck("profile_matrix_expected_scope",cases===448&&counts.scenario===28&&counts.endless===420);
 ck("worldview_changes_do_not_modify_region_or_ordinary_climate",sameBaseline);
 ck("calendar_season_independent_of_worldview",correctSeason);
 ck("scenario_reference_invariant",correctFixed);
 ck("endless_candidate_not_fixed_history_or_grant",correctEndless);
 ck("no_generated_domain_state_or_weather",zeroDomain);
 ck("canonical_reordering_and_serialization",determinism);
 const r=c.regionalPresets[0],q=input(r,"2030-07-15"),a=compile(q),cold=compile({...q,modeId:"endless",scenarioId:null,worldviewId:"END-LONG-COLD"}),hot=compile({...q,modeId:"endless",scenarioId:null,worldviewId:"END-LONG-HEAT"}),dark=compile({...q,modeId:"endless",scenarioId:null,worldviewId:"END-DARK-WINTER"});
 ck("cold_regime_does_not_rename_summer",at(cold,0).season==="summer"&&at(cold,0).climateRegime==="authored_persistent_cold_candidate");
 ck("hot_cold_distinct_but_not_real_temperatures",at(hot,0).climateRegime==="authored_persistent_heat_candidate"&&eq(hot.ordinaryClimate,cold.ordinaryClimate));
 ck("compound_profile_explicit_not_cartesian",dark.overlay.climateRegime===cold.overlay.climateRegime&&dark.overlay.requirements.some(x=>x.axis==="power_access")&&new Set(dark.overlay.requirements.map(x=>x.axis)).size===dark.overlay.requirements.length);
 const coastal=compile({...q,localFeatures:["apartment","coastal"]});
 ck("coast_can_coexist_with_metropolitan",coastal.regional.id==="REG01"&&coastal.regional.localFeatures.includes("coastal")&&coastal.regional.localFeatures.includes("apartment"));
 const b=compile({...q,regionPresetId:"REG06",localFeatures:["town_center"]});
 ck("region_change_preserves_fixed_history",eq(a.origin,b.origin)&&!eq(a.regional,b.regional)&&eq(a.ordinaryClimate,b.ordinaryClimate));
 ck("seed_binding_not_world_state_generation",!eq(a.binding,compile({...q,seed:18}).binding)&&eq(a.origin,compile({...q,seed:18}).origin)&&eq(a.regional,compile({...q,seed:18}).regional));
 ck("reject_actual_launch_and_gps",fails(()=>compile({...q,researchOnly:false}))&&fails(()=>compile({...q,gps:[0,0]})));
 ck("reject_missing_region_and_real_package",fails(()=>compile({...q,regionPresetId:"unknown"}))&&fails(()=>compile({...q,regionFixtureVersion:"L1"})));
 ck("reject_wrong_mode_mixed_inputs",fails(()=>compile({...q,modeId:"endless"}))&&fails(()=>compile({...q,worldviewId:"END-LONG-COLD"}))&&fails(()=>compile({...q,modeId:"endless",scenarioId:null,worldviewId:"not-authored"})));
 ck("reject_invalid_local_tags_and_duplicates",fails(()=>compile({...q,localFeatures:["unknown"]}))&&fails(()=>compile({...q,localFeatures:["apartment","apartment"]})));
 ck("reject_bad_date_offset_and_elapsed",fails(()=>compile({...q,startDate:"2030-02-29"}))&&fails(()=>compile({...q,dayOffset:1440}))&&fails(()=>at(a,-1)));
 const leap=compile({...q,startDate:"2032-02-28",dayOffset:1439});
 ck("midnight_leap_day_elapsed_distinction",at(leap,1).date==="2032-02-29"&&at(leap,1).elapsedDay===0&&at(leap,1441).date==="2032-03-01"&&at(leap,1441).season==="spring");
 const end=compile({...q,startDate:"2030-12-31",dayOffset:1439});
 ck("year_rollover_without_run_reset",at(end,1).date==="2031-01-01"&&at(end,1).civilDay===1&&at(end,1).elapsedDay===0&&at(end,1).season==="winter");
 const year=compile({...q,startDate:"2031-03-01"});
 ck("two_year_calendar_across_leap_year",at(year,730*1440).date==="2033-02-28"&&at(year,730*1440).elapsedDay===730&&at(year,731*1440).date==="2033-03-01");
 const bad=clone(a.binding);bad.seed++;
 ck("binding_change_detectable_by_canonical_compare",!eq(a.binding,bad)&&eq(a.binding,clone(a.binding)));
 return {scope:"P2-01 research-only profile reference compiler and reuse of U176 civil calendar functions; no geographic generation, weather sampling, actual gameplay or unlock grants",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,referenceCounts:{regionalPresets:regionMap.size,worldviewCandidates:worldMap.size,usedAxes:used.size,climateSummarySamples:c.climateEvidence.summarySamples.length},matrix:{cases,...counts,distinctSeasonDates:dates.length},example:{ordinary:{calendar:at(a,0),requirements:a.overlay.requirements},cold:{calendar:at(cold,0),requirements:cold.overlay.requirements},compound:{calendar:at(dark,0),requirements:dark.overlay.requirements}},calendarCases:{leapDay:at(leap,1),spring:at(leap,1441),newYear:at(end,1),twoYear:at(year,731*1440)},playableProfiles:0};
}
const result=study(c,JSON.parse(read(c.pins.worldviews)),JSON.parse(read(c.pins.history)),getCalendar(read(c.pins.clock)));
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)process.exitCode=1;
