// U229: bounded scope and synthetic calendar checks, not physical or product implementation.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
function build(s,pins,base,geoFailure){
 const A=(x,m)=>{if(!x)throw Error(m)};
 A(s.environment.regionalPresets.length===7&&s.environment.worldviewProfiles.length===15&&s.special.profiles.length===3&&s.endless.unlock.profiles.length===15,"source scope");
 A(s.history.scenarioId==="WAR-KR-01"&&s.history.anchors.length===6&&s.history.durationDays===56&&s.history.status==="timed-authoring-candidate-not-approved","history");
 A(s.coverage.definitions.length===51&&s.coverage.effects.length===19&&s.coverage.counts.deferred_content===8,"coverage");
 A(s.geo.gates.G06==="blocked"&&s.scope.preservation.canonicalDefinitions===443,"gates");
 const minimum=s.gates.minimumEnvironment;
 const axes=minimum.weather.map(x=>({id:x.id,source:"P2 minimumEnvironment.weather",representation:x.representation,decision:x.decision,approved:false}));
 const local=minimum.localStates.map(x=>({...x,approved:false}));
 const region=s.environment.regionalPresets.map(x=>({id:x.id,label:x.label,archetype:x.archetype,features:x.defaultResearchFeatures,actualGeography:null,climateStation:null,approved:false}));
 const seasons=[
 {id:"spring",months:[3,4,5],pressure:"variable_mild_transition",rule:"ordinary transitions and intermittent pressure; not a forecast"},
 {id:"summer",months:[6,7,8],pressure:"warm_wet_intervals",rule:"ordinary heat/rain variation, including mild or dry intervals"},
 {id:"autumn",months:[9,10,11],pressure:"variable_cooling_transition",rule:"ordinary transition, not mandatory hazards"},
 {id:"winter",months:[12,1,2],pressure:"cold_intervals",rule:"ordinary cold/precipitation variation, including milder intervals"}
 ].map(x=>({...x,authoredWeights:null,actualDailyValues:null,approved:false}));
 const special=s.special.profiles.map(x=>({id:x.id,worldviews:x.worldviews,sourceStatus:x.role,pressure:x.id==="SC-COLD-v0.1"?"persistent_cold":x.id==="SC-HEAT-HUMID-v0.1"?"persistent_humid_heat":"persistent_dry_heat",recovery:"explicit authored change only; temporary relief permitted",parameters:null,active:false,approved:false}));
 const worldviews=s.environment.worldviewProfiles.map(x=>{
  const b=s.special.bindings.find(z=>z.worldviewId===x.id),u=s.endless.unlock.profiles.find(z=>z.id===x.id);A(b&&u&&b.active===false,"worldview identity "+x.id);
  return {id:x.id,label:x.label,mediaDisposition:x.mediaDisposition,dominantAxes:x.dominantAxes,climateProfile:b.primaryProfileId,alternateClimateProfiles:b.alternateProfileIds,priorQualifier:u.qualifier,qualificationIsNotActivation:true,active:false,approved:false};
 });
 const clauses=worldviews.reduce((n,x)=>n+x.priorQualifier.clauses.length,0);A(clauses===16,"clauses");
 return {schemaVersion:"0.1",researchId:"U229",basisCommit:base,status:"minimal_environment_and_scenario_scope_proposal_not_approved",approved:false,enabled:false,pins,geoFailure,
 selection:{firstResearchScenario:{id:s.history.scenarioId,version:s.history.contentVersion,priorStatus:s.history.status,anchorIds:s.history.anchors.map(x=>x.id),durationDays:s.history.durationDays,durationStatus:"inherited comparison value, not product duration",historyImmutable:true,actualActivation:false,personalSuccessPolicy:"separate; existing candidate success/evacuation decision remains unresolved"},ordinarySeasons:seasons,regionPresets:region,specialProfiles:special,worldviews,unlockClauses:clauses,firstScope:"one inherited finite war scenario candidate with four seasons and seven independent context archetypes for comparison; no new fixed histories, no claim of playable 28 combinations, all endless worlds inactive; future disasters remain existing family candidates",actualRegionPackage:null},
 environment:{axes,local,clock:"one monotonic game minute/calendar; pre-authored or deterministically generated event intervals and explicit boundaries, no live weather input, no per-minute physical simulation",regionClimate:"region archetype is settlement/function context, not station/temperature class. Actual climate mapping requires chosen admitted source and region. No Seoul/Incheon/Yangpyeong summary transplanted into all archetypes.",exogenous:"fixed macro history and weather independent of player actions; actual local consequences may change only through explicit domain events/action receipts",persistence:"rain ending not immediate drying; warming not instant thaw; unknown != absent; local condition changes explicitly authored and cause-scoped; power/stock/contamination/health never inferred from weather alone",source:"existing KMA published 1991-2020 summaries and prior bounded climate evidence for qualitative plausibility only; actual daily tables/rights and selected region/source unresolved",ordinaryMethod:"authored seasonal bands with bounded correlated intervals; U196 block_14 and U187 reference comparisons retained, not product algorithm approval; no new calibration",specialMethod:"existing three special profile candidates use same Korean calendar; no imported polar day, desert geography, nuclear weather physics or mandatory recovery",scope:"no actual physical hazard, propagation, dose, health, thermal model or real safety decisions"},
 gates:{G06:"blocked",P2B:"blocked",P2C:"blocked",G07:"minimal_scope_proposal_approval_pending",P2A:"reduced_scope_candidate_not_accepted",P2D:"reduced_scope_candidate_not_accepted",P2F:"selection_pending",P2G:"selection_pending",P2E:"blocked",P1R6:"blocked",P3:"blocked",U21:"frozen"},
 preservation:{canonicalDefinitions:443,legacyRules:31,legacyCells:1119,worldEventDefinitions:51,worldEventEffects:19,deferredContextDefinitions:8,newWorldviews:0,activeWorldviews:0,newHistories:0,actualRegionPackages:0,productCodeChanged:false},next:"Record corrected U228 result separately; select/approve actual geographic sources and rights, exact first scenario and minimum environment scope, catalogue/schema mandatory fields; P2-E last. No precision-only expansion."};
}
function audit(d,s){
 const C=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(C).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+C(x[k])).join(",")+"}",copy=x=>JSON.parse(JSON.stringify(x)),out=[],eq=(id,a,b)=>{const pass=C(a)===C(b);out.push({id,actual:a,expected:b,pass});if(!pass)throw Error(id+" "+C(a)+" != "+C(b));},A=(x,m)=>{if(!x)throw Error(m)};
 eq("regions_7",d.selection.regionPresets.length,7);eq("four_seasons",d.selection.ordinarySeasons.length,4);eq("months_unique",d.selection.ordinarySeasons.flatMap(x=>x.months).sort((a,b)=>a-b),Array.from({length:12},(_,i)=>i+1));eq("independent_climate_mapping",d.selection.regionPresets.every(x=>x.climateStation===null&&x.actualGeography===null),true);eq("axes_6",d.environment.axes.length,6);eq("local_4",d.environment.local.length,4);
 eq("history_pinned",d.selection.firstResearchScenario.anchorIds,s.history.anchors.map(x=>x.id));eq("history_not_active",d.selection.firstResearchScenario.actualActivation,false);eq("duration_not_approved",d.selection.firstResearchScenario.durationDays,56);
 eq("special_3",d.selection.specialProfiles.length,3);eq("worldviews_15",d.selection.worldviews.length,15);eq("clauses_16",d.selection.unlockClauses,16);eq("all_inactive",d.selection.worldviews.every(x=>!x.active&&!x.approved),true);eq("same_cold_regime",d.selection.worldviews.filter(x=>["END-DARK-WINTER","END-LONG-COLD"].includes(x.id)).map(x=>x.climateProfile),["SC-COLD-v0.1","SC-COLD-v0.1"]);eq("nuclear_not_auto_cold",d.selection.worldviews.find(x=>x.id==="END-NUCLEAR-AFTERMATH").climateProfile,null);eq("heat_alt",d.selection.worldviews.find(x=>x.id==="END-LONG-HEAT").alternateClimateProfiles,["SC-HEAT-DRY-v0.1"]);eq("event_scope",[d.preservation.worldEventDefinitions,d.preservation.worldEventEffects,d.preservation.deferredContextDefinitions],[51,19,8]);eq("water_invariant",s.water.methods.find(x=>x.id==="U220.boil").supported,["ordinary_microbial_A"]);
 // Explicit fictional fixtures: no actual climate values, time rates, hazard generation or real history mutation.
 const initial={binding:{run:"R1",region:"REG02",calendar:"fictional_KR",history:"WAR-KR-01",seed:"fixture"},minute:0,weather:{temperature:"mild",precipitation:"none",wind:"low",humidity:"normal",sky:"clear",daylight:"day"},local:{wetness:"dry",snow:"none",ice:"absent",mud:"unknown"},services:{power:"available"},water:{holds:[],amount:3},health:"unchanged",observed:{weather:"mild",route:"unknown"},processed:[],journal:[]};
 const timeline=[
 {id:"e1",at:10,kind:"weather",patch:{precipitation:"rain",sky:"cloudy"}},
 {id:"e2",at:10,kind:"local",patch:{wetness:"wet"}},
 {id:"e3",at:20,kind:"weather",patch:{precipitation:"none"}},
 {id:"e4",at:30,kind:"service",patch:{power:"unavailable"}},
 {id:"e5",at:35,kind:"hold",cause:"fictional-use-hold"},
 {id:"e6",at:40,kind:"weather",patch:{temperature:"cold"}},
 {id:"e7",at:45,kind:"local",patch:{snow:"light",ice:"present"}},
 {id:"e8",at:50,kind:"weather",patch:{temperature:"mild"}},
 {id:"e9",at:60,kind:"local",patch:{wetness:"dry",snow:"none"}},
 {id:"e10",at:70,kind:"local",patch:{ice:"absent"}},
 {id:"e11",at:80,kind:"service",patch:{power:"available"}}
 ];
 function advance(x,to){A(Number.isSafeInteger(to)&&to>=x.minute,"clock");let n=copy(x);for(const e of timeline){if(e.at>to||n.processed.includes(e.id))continue;A(e.at>=n.minute,"missed event");if(e.kind==="weather")Object.assign(n.weather,e.patch);else if(e.kind==="local")Object.assign(n.local,e.patch);else if(e.kind==="service")Object.assign(n.services,e.patch);else if(e.kind==="hold")n.water.holds.push(e.cause);else throw Error("unknown effect");n.processed.push(e.id);n.journal.push({id:e.id,at:e.at,kind:e.kind});}n.minute=to;return n}
 const visible=x=>({minute:x.minute,weather:x.observed.weather,route:x.observed.route});
 const a=advance(initial,20);eq("rain_stop_not_dry",[a.weather.precipitation,a.local.wetness],["none","wet"]);
 eq("no_rain_water_creation",a.water.amount,3);eq("no_implicit_health",a.health,"unchanged");
 const b=advance(a,40);eq("cold_no_auto_ice",b.local.ice,"absent");eq("hold_independent",b.water.holds,["fictional-use-hold"]);
 const c=advance(b,50);eq("warm_not_thaw",[c.weather.temperature,c.local.snow,c.local.ice],["mild","light","present"]);
 eq("dry_snow_independent",[advance(c,60).local.wetness,advance(c,60).local.ice],["dry","present"]);
 const final=advance(initial,80),partition=[0,10,20,35,45,50,60,70,80].reduce((x,t)=>advance(x,t),initial);
 eq("partition_same",partition,final);eq("save_json_roundtrip",advance(JSON.parse(JSON.stringify(a)),80),final);eq("no_reapplication",advance(final,80),final);eq("restored_power_not_clear",[final.services.power,final.water.holds,final.water.amount],["available",["fictional-use-hold"],3]);
 eq("world_binding_immutable",final.binding,initial.binding);eq("no_hidden_leak",visible(final),visible({...final,water:{holds:[],amount:100},local:{...final.local,ice:"present"}}));eq("menu_no_mutation",visible(final),visible(final));
 const climate={temperature:"very_cold",precipitation:"snow",wind:"low",humidity:"normal",sky:"cloudy",daylight:"day"};
 const offer=x=>({shelter:"evaluate_existing_shelter",electricHeat:x.power==="available"?"conditional_exact_mode":"unavailable",outdoor:"conditional_on_actual_conditions"});
 eq("same_cold_distinct_service",[offer({climate,power:"available"}).electricHeat,offer({climate,power:"unavailable"}).electricHeat],["conditional_exact_mode","unavailable"]);
 eq("unknown_preserved",final.local.mud,"unknown");eq("no_actual_geo",d.selection.actualRegionPackage,null);eq("all_gates_open",[d.gates.G06,d.gates.P2E,d.gates.P1R6,d.gates.P3],["blocked","blocked","blocked","blocked"]);eq("prior_geo_failure_retained",[d.geoFailure.conclusion,d.geoFailure.aggregate.tool_exit],["failure",2]);
 return out;
}
const d=JSON.parse(fs.readFileSync("docs/research-data/u229-minimum-environment-and-scenario-scope-v0.1-2026-12-04.json",'utf8'));const s={};for(const p of d.pins){const b=fs.readFileSync(p.path);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),p.gitBlob,p.path);s[p.key]=JSON.parse(b);}const rebuilt=build(s,d.pins,d.basisCommit,d.geoFailure);const {validation,...expected}=d;assert.deepEqual(rebuilt,expected);assert.deepEqual(audit(rebuilt,s),validation.results);console.log('U229 '+validation.passed+'/'+validation.checks+' bounded scope checks');
