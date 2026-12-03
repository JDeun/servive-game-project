// U186 research-only, reuses exact bounded U182 and U145 function bodies.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const c=JSON.parse(readFileSync(new URL("../docs/research-data/local-functional-profile-contract-v0.1-2026-12-03.json",import.meta.url),"utf8"));
function read(p){const b=readFileSync(new URL("../"+p.path,import.meta.url));if(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==p.blob)throw Error("pin mismatch "+p.path);return b.toString("utf8");}
function adapters(source,profile,worldviews,history,catalogue){
 function cut(s,a,b){const x=s.indexOf(a),y=s.indexOf(b,x+a.length);if(x<0||y<=x)throw Error("source boundary "+a);return s.slice(x,y);}
 const cal=(0,eval)("(function(){"+cut(source.clock,"const DAY=1440;","function dailyBucket")+"\nreturn {DAY,civilDay,civilDate,seasonAt};})()");
 const compiler=(0,eval)("("+cut(source.compiler,"function study(c,w,h,calendar){"," const input=")+"\nreturn {compile,at};\n})")(profile,worldviews,history,cal);
 const helper=cut(source.allocator," const assert=(x,m="," const typed=");
 const match=cut(source.allocator," function rank("," // Exhaustive independent oracle");
 const graph=cut(source.allocator," function graph("," function legacy(");
 const binder=(0,eval)("(function(cat){"+helper+"\nconst typed=x=>x.kind+'/'+x.id,defs=new Set(cat.definitionInventory.map(typed));const references=r=>r&&defs.has(typed(r));\n"+match+graph+"\nreturn {bindRoles,allocate,graph,canon,eq};})")(catalogue);
 return {...compiler,...binder};
}
function study(c,profile,worldviews,history,catalogue,ad){
 const tests={},ck=(k,v)=>{if(Object.hasOwn(tests,k))throw Error("duplicate check");tests[k]=Boolean(v);};
 const clone=x=>JSON.parse(JSON.stringify(x)),cmp=(a,b)=>a<b?-1:a>b?1:0,unique=x=>new Set(x).size===x.length,typed=x=>x?.kind+"/"+x?.id,defs=new Set(catalogue.definitionInventory.map(typed)),fails=f=>{try{f();return false;}catch{return true;}};
 const {compile,at,bindRoles,eq,canon}=ad;
 const validId=x=>typeof x==="string"&&/^[A-Za-z][A-Za-z0-9_.:-]{0,99}$/.test(x)&&!["constructor","prototype","__proto__"].includes(x);
 const sortById=a=>[...a].sort((a,b)=>cmp(a.id,b.id));
 const normal=l=>({...clone(l),localFeatures:[...l.localFeatures].sort(cmp),nodes:sortById(l.nodes),edges:sortById(l.edges),places:sortById(l.places).map(p=>({...p,refs:[...p.refs].sort((a,b)=>cmp(typed(a),typed(b)))})),roles:sortById(l.roles)});
 function input(l,date,world=null,seed=19){return {modeId:world===null?"scenario":"endless",scenarioId:world===null?history.scenarioId:null,worldviewId:world,regionPresetId:l.regionPresetId,regionFixtureVersion:"L0-P2-01-fixture-v0.1",localFeatures:[...l.localFeatures],startDate:date,dayOffset:0,seed,researchOnly:true};}
 function local(q,l){
   const env=compile(q);
   if(l.level!=="L0"||l.regionPresetId!==env.regional.id||!eq([...l.localFeatures].sort(cmp),env.regional.localFeatures)||!validId(l.id)||l.regionId!=="fixture-"+l.id||l.source!=="explicit_fictional_layout_not_inferred_from_region"||!l.places.every(p=>p.synthetic===true&&p.formRef.kind==="building_form"&&defs.has(typed(p.formRef))&&unique(p.refs.map(typed)))||!unique(l.roles.map(r=>r.id)))throw Error("invalid local layout binding");
   const layout=normal(l),matched=bindRoles(layout,q.seed);
   if(matched.match.status!=="feasible")return {status:"unsupported_required_role",binding:null,roleBindings:[],assetManifest:null,population:null,playable:false};
   const roleBindings=matched.match.allocations.map(a=>({roleId:a.slotId,placeId:a.sourceId,facilityRef:clone(layout.roles.find(r=>r.id===a.slotId).ref),quantity:a.quantity}));
   return {status:"research_L0_only",binding:{environment:env.binding,layout:canon(layout),compilerPin:c.pins.compiler.blob,allocatorPin:c.pins.allocator.blob,contractVersion:c.schemaVersion},origin:env.origin,overlay:env.overlay,calendar:env.calendar,ordinaryClimate:env.ordinaryClimate,roleBindings,omittedRoles:matched.match.unfilled,reachable:matched.graph.reachable,excludedEdges:matched.graph.excludedEdges,capacity:matched.match.sources,assetManifest:null,population:null,playable:false};
 }
 function eligibility(local,roleId,proof,causes=[]){
   if(local.status!=="research_L0_only"||!validId(roleId)||!Array.isArray(causes)||!unique(causes.map(x=>x.causeId))||causes.some(x=>!validId(x.causeId)||typeof x.active!=="boolean"||!validId(x.targetRoleId)||!local.roleBindings.some(r=>r.roleId===x.targetRoleId))||!["candidate_prerequisites","unresolved",null].includes(proof))throw Error("invalid fixture evidence");
   if(!local.roleBindings.some(r=>r.roleId===roleId))return "unassigned";
   if(causes.some(x=>x.targetRoleId===roleId&&x.active))return "blocked_by_explicit_constraint";
   return proof==="candidate_prerequisites"?"candidate_for_domain_check":"unresolved";
 }
 ck("exact_region_tag_coverage",c.tagHints.length===profile.localFeatureTags.length&&unique(c.tagHints.map(t=>t.tag))&&c.tagHints.every(t=>profile.localFeatureTags.includes(t.tag)&&t.status==="authoring_hint_only"));
 ck("typed_hint_references",c.tagHints.every(t=>[...t.formCandidates,...t.facilityCandidates].every(r=>defs.has(typed(r)))));
 ck("seven_regions_nine_layouts",c.layouts.length===9&&unique(c.layouts.map(l=>l.id))&&new Set(c.layouts.map(l=>l.regionPresetId)).size===7&&profile.regionalPresets.every(r=>c.layouts.some(l=>l.regionPresetId===r.id)));
 ck("all_catalogue_refs_valid",c.layouts.every(l=>l.places.every(p=>defs.has(typed(p.formRef))&&p.refs.every(r=>defs.has(typed(r))))&&l.roles.every(r=>defs.has(typed(r.ref)))));
 const dates=[["2030-01-15","winter"],["2030-04-15","spring"],["2030-07-15","summer"],["2030-10-15","autumn"]];
 const rows=[],counts={scenario:0,endless:0},seeds=[19,23];
 let stable=true,invariants=true,reorder=true,allResearch=true,capacities=true,seasonCorrect=true,rolesIndependent=true;
 for(const l of c.layouts){
   const base=local(input(l,dates[0][0]),l);
   rows.push({layoutId:l.id,regionId:l.regionPresetId,places:l.places.length,roleCount:l.roles.length,assigned:base.roleBindings.length,omitted:base.omittedRoles,reachable:base.reachable.length,excludedEdges:base.excludedEdges,defaultUnresolved:base.roleBindings.every(r=>eligibility(base,r.roleId,null)==="unresolved")});
   for(const seed of seeds){
    const expected=local(input(l,dates[0][0],null,seed),l);
    for(const [date,season] of dates)for(const world of [null,...profile.worldviewProfiles.map(p=>p.id)]){
     const q=input(l,date,world,seed),x=local(q,l);
     counts[q.modeId]++;
     stable&&=x.status==="research_L0_only";
     rolesIndependent&&=eq(x.roleBindings,expected.roleBindings)&&eq(x.reachable,expected.reachable)&&eq(x.capacity,expected.capacity)&&eq(x.omittedRoles,expected.omittedRoles);
     invariants&&=x.origin.modeId===q.modeId&&(world===null?x.origin.historyBlob===profile.pins.history.blob:x.origin.worldviewId===world&&x.origin.personalDeadline===null)&&x.ordinaryClimate.weatherDistribution===null;
     const reversed={...l,localFeatures:[...l.localFeatures].reverse(),nodes:[...l.nodes].reverse(),edges:[...l.edges].reverse(),places:[...l.places].reverse().map(p=>({...p,refs:[...p.refs].reverse()})),roles:[...l.roles].reverse()};
     reorder&&=eq(x,local({...q,localFeatures:[...q.localFeatures].reverse()},reversed))&&eq(x,JSON.parse(JSON.stringify(x)));
     allResearch&&=!x.playable&&x.assetManifest===null&&x.population===null&&x.roleBindings.every(r=>eligibility(x,r.roleId,null)==="unresolved");
     capacities&&=x.capacity.every(s=>s.initial===s.remaining+x.roleBindings.filter(r=>r.placeId===s.id).reduce((n,r)=>n+r.quantity,0)&&s.remaining>=0)&&x.roleBindings.every(r=>x.reachable.includes(l.places.find(p=>p.id===r.placeId).connector));
     seasonCorrect&&=at(compile(q),0).season===season;
    }
   }
 }
 ck("matrix_expected_scope",counts.scenario===72&&counts.endless===1080);
 ck("all_explicit_fixture_roles_feasible",stable);
 ck("mode_and_season_do_not_redraw_local_structure",rolesIndependent);
 ck("history_and_endless_origin_preserved",invariants);
 ck("reordered_inputs_and_json_same",reorder);
 ck("no_default_stock_population_or_operating_services",allResearch);
 ck("role_capacity_and_reachable_connector_invariants",capacities);
 ck("calendar_reused_correctly",seasonCorrect);
 const l=c.layouts.find(x=>x.id==="metro-core"),q=input(l,"2030-07-15"),a=local(q,l);
 ck("same_region_local_profile_difference",(()=>{const b=c.layouts.find(x=>x.id==="metro-core-office"),x=local(input(b,q.startDate),b);return a.origin.historyBlob===x.origin.historyBlob&&a.binding.environment.regionPresetId===x.binding.environment.regionPresetId&&!eq(a.roleBindings,x.roleBindings)&&a.binding.layout!==x.binding.layout;})());
 const ruralA=rows.find(x=>x.layoutId==="rural-dispersed"),ruralB=rows.find(x=>x.layoutId==="rural-town");
 ck("same_rural_preset_different_authored_reach_and_roles",ruralA.assigned<ruralB.assigned&&ruralA.reachable<ruralB.reachable);
 ck("unknown_link_not_authorized",a.omittedRoles.includes("care")&&a.excludedEdges.includes("E23")&&!a.roleBindings.some(r=>r.roleId==="care"));
 const blocked=clone(l);blocked.roles.find(r=>r.id==="care").required=true;const fail=local(q,blocked);
 ck("required_unreachable_fails_without_manifest",fail.status==="unsupported_required_role"&&fail.binding===null&&fail.assetManifest===null&&fail.roleBindings.length===0);
 const capacity=clone(l);capacity.places.find(p=>p.id==="P2").roleSlots=0;capacity.roles.filter(r=>["daily-supply","local-support"].includes(r.id)).forEach(r=>r.required=true);
 ck("shared_place_capacity_conflict_atomic_failure",local(q,capacity).status==="unsupported_required_role");
 ck("bad_typed_form_and_unknown_facility_rejected",fails(()=>local(q,{...l,places:l.places.map((p,i)=>i? p:{...p,formRef:{kind:"facility",id:"facility.home"}})}))&&fails(()=>local(q,{...l,places:l.places.map((p,i)=>i?p:{...p,refs:[{kind:"facility",id:"facility.not-authored"}]})})));
 ck("real_or_rebound_layout_rejected",fails(()=>local(q,{...l,level:"L1"}))&&fails(()=>local(q,{...l,regionPresetId:"REG06"}))&&fails(()=>local(q,{...l,localFeatures:["coastal"]})));
 ck("seed_and_layout_content_in_binding",!eq(a.binding,local({...q,seed:23},l).binding)&&!eq(a.binding,local(q,{...l,places:l.places.map((p,i)=>i===1?{...p,roleSlots:2}:p)}).binding));
 const constraints=[{causeId:"c-one",targetRoleId:"daily-supply",active:true},{causeId:"c-two",targetRoleId:"daily-supply",active:true}];
 ck("structural_role_is_not_service",eligibility(a,"daily-supply",null)==="unresolved"&&eligibility(a,"care","candidate_prerequisites")==="unassigned");
 ck("explicit_prerequisite_only_candidate",eligibility(a,"daily-supply","candidate_prerequisites")==="candidate_for_domain_check");
 ck("multiple_causes_independent",eligibility(a,"daily-supply","candidate_prerequisites",constraints)==="blocked_by_explicit_constraint"&&eligibility(a,"daily-supply","candidate_prerequisites",constraints.map((x,i)=>({...x,active:i===1})))==="blocked_by_explicit_constraint");
 ck("removing_all_causes_does_not_create_evidence",eligibility(a,"daily-supply",null,constraints.map(x=>({...x,active:false})))==="unresolved");
 ck("unrelated_role_unchanged",eligibility(a,"local-support","candidate_prerequisites",constraints)==="candidate_for_domain_check");
 ck("invalid_constraint_duplicate_or_unknown_target_rejected",fails(()=>eligibility(a,"daily-supply",null,[constraints[0],constraints[0]]))&&fails(()=>eligibility(a,"daily-supply",null,[{...constraints[0],targetRoleId:"not-bound"}])));
 return {scope:"P2-03 research-only explicit fictional local layout binding using actual U182 compiler and U145 structural unit-role matcher; no real GIS, inventory, people, service operation, physical hazard or action simulation",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,sourcePins:c.pins,layoutCount:c.layouts.length,tagCount:c.tagHints.length,matrix:{seeds:seeds.length,dates:dates.length,...counts,total:counts.scenario+counts.endless},layouts:rows,eligibilityFixture:{default:eligibility(a,"daily-supply",null),candidate:eligibility(a,"daily-supply","candidate_prerequisites"),twoCauses:eligibility(a,"daily-supply","candidate_prerequisites",constraints),oneRemains:eligibility(a,"daily-supply","candidate_prerequisites",constraints.map((x,i)=>({...x,active:i===1}))),allRemovedWithoutProof:eligibility(a,"daily-supply",null,constraints.map(x=>({...x,active:false})))},playableWorlds:0,actualRegionPackages:0};
}
const raw=Object.fromEntries(Object.entries(c.pins).map(([k,p])=>[k,read(p)]));
const profile=JSON.parse(raw.profile),worldviews=JSON.parse(raw.worldviews),history=JSON.parse(raw.history),catalogue=JSON.parse(raw.catalogue);
const ad=adapters(raw,profile,worldviews,history,catalogue);
const result=study(c,profile,worldviews,history,catalogue,ad);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)process.exitCode=1;
