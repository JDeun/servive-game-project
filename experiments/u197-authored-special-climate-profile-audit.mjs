// U197: static research audit only. Run from repository root: node experiments/u197-authored-special-climate-profile-audit.mjs
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function audit(c,s,w){
 const checks=[];const assert=(id,ok)=>{checks.push({id,passed:!!ok});};const rnd=x=>Math.round(x*10)/10;
 const original=w.unlock.profiles;const lookup=new Map(c.profiles.map(p=>[p.id,p]));const map=new Map(c.bindings.map(b=>[b.worldviewId,b]));
 const validProfile=p=>p.approved===false&&p.active===false&&p.monthly.length===12&&p.monthly.every((m,i)=>m.month===i+1&&Number.isFinite(m.authoredMidpointC)&&m.sourceRhPct>=0&&m.sourceRhPct<=100&&m.sourcePrecipMmDay>=0&&m.sourceWindMps>=0)&&p.distribution.precipitationPhase===null&&p.distribution.solarRadiation===null&&p.distribution.groundState===null&&p.distribution.intraday===null&&p.phasePolicy==="persistent_without_automatic_recovery";
 const validBindings=b=>b.length===15&&new Set(b.map(x=>x.worldviewId)).size===15&&original.every(x=>b.some(y=>y.worldviewId===x.id))&&b.every(x=>x.active===false&&(x.primaryProfileId===null||lookup.has(x.primaryProfileId))&&x.alternateProfileIds.every(y=>lookup.has(y)))&&b.filter(x=>x.regime==="authored_special_candidate").length===3&&b.filter(x=>x.regime==="ordinary_baseline_requested").every(x=>x.primaryProfileId===null&&x.alternateProfileIds.length===0);
 assert("15_original_worldviews",original.length===15);assert("16_original_unlock_clauses",original.reduce((n,x)=>n+x.qualifier.clauses.length,0)===16);
 assert("unique_profiles",lookup.size===3);assert("binding_coverage_and_inactive",validBindings(c.bindings));
 assert("same_cold_not_duplicate_penalty",map.get("END-LONG-COLD").primaryProfileId===map.get("END-DARK-WINTER").primaryProfileId);
 assert("heat_alternate_explicit_only",map.get("END-LONG-HEAT").alternateProfileIds.length===1&&lookup.get(map.get("END-LONG-HEAT").alternateProfileIds[0]).role==="unselected_comparison_alternative");
 for(const id of ["END-NUCLEAR-AFTERMATH","END-WATER-SCARCITY","END-FLOOD-AFTERMATH"])assert("ordinary_"+id,map.get(id).primaryProfileId===null);
 assert("no_approval",c.gates.approval===false&&c.gates.playable===false&&c.gates.effectiveWeather===null);
 assert("all_blockers_retained",["P2A","P2B","P2C","P2E","P3","P1R6"].every(k=>c.gates[k]==="blocked")&&c.gates.productFreeze===true);
 assert("no_unlock_or_history_change",c.policies.noNewWorldviews&&c.policies.noNewUnlockClauses&&c.policies.fixedRegionCalendarHistory);
 const diagnostics=[];
 for(const p of c.profiles){
  const report=s.comparison.reports.find(r=>r.site===p.site);
  assert(p.id+"_admitted_reference_summary",!!report&&report.trainingDays===2922&&report.holdoutDays===731);
  assert(p.id+"_profile_shape",validProfile(p));
  assert(p.id+"_training_anchors",p.monthly.every((m,i)=>m.sourceMidpointC===rnd((report.trainingSummary.months[i].meanTmin+report.trainingSummary.months[i].meanTmax)/2)&&m.authoredMidpointC===rnd((report.trainingSummary.months[i].meanTmin+report.trainingSummary.months[i].meanTmax)/2+p.offsetC)));
  assert(p.id+"_reference_axes",p.monthly.every((m,i)=>m.sourcePrecipMmDay===rnd(report.trainingSummary.months[i].meanPrecipMmDay)&&m.sourceRhPct===rnd(report.trainingSummary.months[i].meanRh)&&m.sourceWindMps===rnd(report.trainingSummary.months[i].meanWind)));
  const train=report.trainingSummary.months,hold=report.holdoutSummary.months;
  const errs=train.map((m,i)=>Math.abs((m.meanTmin+m.meanTmax-hold[i].meanTmin-hold[i].meanTmax)/2));
  const shifted=train.map((m,i)=>Math.abs(((m.meanTmin+p.offsetC)+(m.meanTmax+p.offsetC)-(hold[i].meanTmin+p.offsetC)-(hold[i].meanTmax+p.offsetC))/2));
  assert(p.id+"_constant_shift_does_not_improve_holdout",errs.every((x,i)=>Math.abs(x-shifted[i])<1e-9));
  assert(p.id+"_extrema_order_preserved_on_summary",train.concat(hold).every(m=>m.meanTmin<=m.meanTmax&&m.meanTmin+p.offsetC<=m.meanTmax+p.offsetC&&Math.abs((m.meanTmax-m.meanTmin)-((m.meanTmax+p.offsetC)-(m.meanTmin+p.offsetC)))<1e-9));
  const anchors=p.monthly.map(m=>m.authoredMidpointC);
  diagnostics.push({profileId:p.id,site:p.site,authoredMonthlyMinC:Math.min(...anchors),authoredMonthlyMaxC:Math.max(...anchors),existingSourceMonthlyHoldoutMAE_C:rnd(errs.reduce((a,b)=>a+b,0)/12),existingSourceMonthlyHoldoutMaxError_C:rnd(Math.max(...errs)),interpretation:"training-vs-historical-holdout summary difference only; no special-world generation or validation"});
 }
 assert("cold_monthly_midpoints_below_zero_not_daily_guarantee",c.profiles[0].monthly.every(m=>m.authoredMidpointC<0));
 assert("humid_smaller_seasonal_range",diagnostics[1].authoredMonthlyMaxC-diagnostics[1].authoredMonthlyMinC<diagnostics[2].authoredMonthlyMaxC-diagnostics[2].authoredMonthlyMinC);
 assert("dry_and_humid_precip_contrast",c.profiles[1].monthly.reduce((a,m)=>a+m.sourcePrecipMmDay,0)>c.profiles[2].monthly.reduce((a,m)=>a+m.sourcePrecipMmDay,0));
 assert("reject_duplicate_binding",!validBindings([...c.bindings.slice(1),c.bindings[1]]));
 assert("reject_unknown_profile",!validBindings(c.bindings.map((x,i)=>i===0?{...x,primaryProfileId:"unknown"}:x)));
 assert("reject_automatic_desert_in_water_scarcity",!validBindings(c.bindings.map(x=>x.worldviewId==="END-WATER-SCARCITY"?{...x,primaryProfileId:c.profiles[2].id}:x)));
 assert("reject_active_profile",!validProfile({...c.profiles[0],active:true}));
 assert("reject_missing_month",!validProfile({...c.profiles[0],monthly:c.profiles[0].monthly.slice(1)}));
 assert("reject_invented_precip_phase",!validProfile({...c.profiles[0],distribution:{...c.profiles[0].distribution,precipitationPhase:"snow"}}));
 assert("reject_automatic_recovery",!validProfile({...c.profiles[0],phasePolicy:"automatic"}));
 return {study:"U197",status:"isolated_static_summary_and_contract_audit_not_native_or_world_simulation",passed:checks.filter(x=>x.passed).length,total:checks.length,checks,diagnostics,newDailySeries:0,generatedGameWorlds:0,activeProfiles:0,independentStationValidation:false,nativeExecuted:false};
}
const c=read('docs/research-data/authored-special-climate-profile-contract-v0.1-2026-12-03.json');
const r=audit(c,read(c.pins.analogue.path),read(c.pins.worldviews.path));
const expected=read('docs/research-data/authored-special-climate-profile-audit-v0.1-2026-12-03.json');
if(JSON.stringify(r)!==JSON.stringify(expected)||r.passed!==r.total) {console.error(JSON.stringify(r,null,2));process.exitCode=1;} else console.log(JSON.stringify(r,null,2));
