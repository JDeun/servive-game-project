// U220 synthetic state invariants only; no physical treatment or product implementation.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
function build(s,pins,base,evidence){
 const A=(v,m)=>{if(!v)throw Error(m)};
 A(s.civil.principles.some(x=>x.includes("universal clearance"))&&s.u219.policy.environment.includes("radiological")&&s.u219.approved===false,"prior guard");
 const defs=["water-treatment.personal","water-treatment.station","cooking-energy.stove","cookware.vessel","bottled-water.1l","bottled-water.200ml","bottled-water.2l","bottled-water.500ml","water-container.bottle","water-container.collapsible","water-container.tank"];
 const refs=defs.map(id=>{const i=s.profiles.profiles.findIndex(x=>(x.definition?.id||x.definitionId||x.id)===id);A(i>=0,"definition "+id);const x=s.profiles.profiles[i];return {id,pointer:"/profiles/"+i,status:x.status??null,originalDraftPresent:x.draft!==null}});
 const personal=s.profiles.profiles[183];A(personal.draft.compatibleInput===null&&personal.draft.requiredResource===null&&s.profiles.profiles[184].draft===null,"unapproved compatibility");
 A(s.u213.contracts.liquid.configs.length===6&&s.u219.initial.targets.source.assessment==="unknown","lineage");
 const methods=[
 {id:"U220.boil",supported:["ordinary_microbial_A"],requires:"selected fictional heat/vessel/task contract (not yet approved)",status:"conditional_research_only"},
 {id:"U220.improvised_filter",supported:["visible_sediment_A"],requires:"selected fictional generic clarification; no construction procedure",status:"conditional_research_only"},
 {id:"U220.portable_filter_unverified",supported:[],requires:"exact product/configuration and contaminant compatibility evidence",status:"deferred"},
 {id:"U220.disinfectant_unverified",supported:[],requires:"exact selected product and capability contract",status:"deferred"},
 {id:"U220.melt",supported:[],requires:"selected fictional phase-change action",status:"conditional_research_only"},
 {id:"U220.collect",supported:[],requires:"actual selected source and available lot",status:"conditional_research_only"},
 {id:"U220.station_unverified",supported:[],requires:"explicit functioning facility and evaluation; no generic clearance",status:"deferred"}
 ].map(x=>({...x,approved:false,enabled:false,noUniversalPotability:true,prohibitedGenericClearance:["radiological","chemical","biological_uncharacterized","unknown"],parameters:null}));
 const types=["visible_sediment_A","ordinary_microbial_A","biological_uncharacterized","chemical","radiological","unknown"];
 return {schemaVersion:"0.1",researchId:"U220",basisCommit:base,approved:false,enabled:false,status:"priority_water_treatment_invariants_candidate",pins,evidence,refs,methods,types,policy:{priority:"required regression gate before P2-F/G/E and P4/P5 acceptance; authoring candidate, not product approval",waterSourceKinds:["public_supply","surface_water","well","rain","dew","snow_or_ice","stored_water"],sourceIdentity:"source/lot/revision/collection and storage history; source type alone never establishes potable status",ordinaryVsCbrn:"ordinary microbial hazard distinguished from uncharacterized biological hazard; no pathogen or agent-specific rates/effects",appearance:"clarity independent of hidden hazards and assessment; no player access to authority state without evidence",treatment:"only exact reviewed capabilities may mark matching selected hazard addressed; no implicit potable status, no generic clearance, no automatic treatment from collection/melting; authored assessment/actual remaining restrictions separate",advisories:["boil_water_candidate","do_not_drink","do_not_use"],advisoryScope:"cause-, target-, purpose- and revision-scoped; public notice and individual receipt separate; generic treatment does not remove no-use or no-drink restrictions",riskChoice:"propose explicit warning/confirmation for unsupported or unknown intake; preserve agency if selected later; no authored health effect or real dose/medical calculation in this study",scope:"synthetic rules only; no practical filter recipe, specific decontamination method, real hazard performance, concentration, duration, dosage, attack, or contaminated-water safety advice",preservation:"U219 holds/cause clearance; U184 P3-P4 water-lot binding still open; P2-F/G/E, P1 R6, P3 and U21 unchanged; no catalogue definitions added"},gates:{G04:"prior U219 bounded",G05:"priority water subset authored; remaining full support disposition open",G06:"blocking",G07:"blocking",P3:"blocked",P1R6:"blocked",definitions:443,legacyRules:31,legacyCells:1119}};
}
function run(p){
 const canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",copy=x=>JSON.parse(JSON.stringify(x)),tests=[],assert=(id,a,b)=>{const pass=canon(a)===canon(b);tests.push({id,actual:a,expected:b,pass});if(!pass)throw Error(id)};
 const lot=(hazards=[],extra={})=>({id:"lot-A",origin:"source-A",revision:1,quantity:5,appearance:"clear",hazards:hazards.map((kind,i)=>({id:"cause-"+i,kind,active:true})),holds:[],assessment:"unknown",...extra});
 const active=x=>x.hazards.filter(h=>h.active).map(h=>h.kind);
 const usable=x=>x.quantity>0&&x.assessment==="assessed_candidate"&&active(x).length===0&&!x.holds.length;
 function treat(x,id,fixture){const m=p.methods.find(z=>z.id===id);if(!m||m.status==="deferred"||fixture!==true||x.holds.some(h=>h.purpose==="all_use"))return {status:"blocked",lot:x};const y=copy(x);for(const h of y.hazards)if(h.active&&m.supported.includes(h.kind))h.active=false;if(id==="U220.improvised_filter"&&active(x).includes("visible_sediment_A"))y.appearance="clear";y.revision++;y.assessment="review_required";return {status:"synthetic_comparison",lot:y};}
 function assess(x,scope){if(scope!=="authored_assessment"||active(x).length||x.holds.length)return null;return {...x,assessment:"assessed_candidate",revision:x.revision+1};}
 function release(x,cause,authority){if(authority!=="authored_assessment"||!x.holds.some(h=>h.id===cause))return null;return {...copy(x),holds:x.holds.filter(h=>h.id!==cause),assessment:"review_required",revision:x.revision+1};}
 const boil="U220.boil",filter="U220.improvised_filter";
 for(const kind of p.types){
  const x=lot([kind],{appearance:"cloudy"}),b=treat(x,boil,true),f=treat(x,filter,true);
  assert("boil_"+kind,active(b.lot),kind==="ordinary_microbial_A"?[]:[kind]);assert("clarify_"+kind,active(f.lot),kind==="visible_sediment_A"?[]:[kind]);assert("no_auto_safe_boil_"+kind,usable(b.lot),false);assert("no_auto_safe_filter_"+kind,usable(f.lot),false);
 }
 const mixed=lot(["visible_sediment_A","ordinary_microbial_A","chemical","radiological"],{appearance:"cloudy"}),filtered=treat(mixed,filter,true).lot,boiled=treat(filtered,boil,true).lot;
 assert("mixed_clarity_not_safety",[filtered.appearance,active(boiled),usable(boiled)],["clear",["chemical","radiological"],false]);
 assert("repeated_boiling_no_clear",active(treat(boiled,boil,true).lot),["chemical","radiological"]);
 assert("assessment_cannot_override_hazard",assess(boiled,"authored_assessment"),null);
 assert("source_lineage_quantity_preserved",[boiled.id,boiled.origin,boiled.quantity],[mixed.id,mixed.origin,mixed.quantity]);
 assert("unsupported_filter",treat(mixed,"U220.portable_filter_unverified",true),{status:"blocked",lot:mixed});
 assert("unsupported_disinfectant",treat(mixed,"U220.disinfectant_unverified",true),{status:"blocked",lot:mixed});
 assert("unsupported_station",treat(mixed,"U220.station_unverified",true),{status:"blocked",lot:mixed});
 assert("no_heat_binding",treat(mixed,boil,false),{status:"blocked",lot:mixed});
 assert("no_method",treat(mixed,"generic_purify",true),{status:"blocked",lot:mixed});
 const unknown=lot(["unknown"]),ice=treat(unknown,"U220.melt",true).lot,collected=treat(unknown,"U220.collect",true).lot;
 assert("melt_not_clear",active(ice),["unknown"]);assert("collect_not_clear",active(collected),["unknown"]);
 const microbial=treat(lot(["ordinary_microbial_A"]),boil,true).lot;assert("ordinary_selected_assessment",usable(assess(microbial,"authored_assessment")),true);
 const hold=lot(["ordinary_microbial_A"],{holds:[{id:"official-no-drink",purpose:"drink"},{id:"local-other",purpose:"drink"}]});
 const h=treat(hold,boil,true).lot;assert("hold_survives_treatment",[h.holds.length,usable(h)], [2,false]);assert("generic_release_blocked",release(h,"official-no-drink","generic_treatment"),null);
 const one=release(h,"official-no-drink","authored_assessment");assert("other_hold_survives",[one.holds.length,usable(one)],[1,false]);
 const two=release(one,"local-other","authored_assessment");assert("release_not_assessment",usable(two),false);
 assert("no_use_blocks_action",treat(lot([], {holds:[{id:"x",purpose:"all_use"}]}),boil,true).status,"blocked");
 const safe=lot([],{id:"sealed-prior",origin:"prior-stock",assessment:"assessed_candidate"}),source=lot(["radiological"],{id:"source-current"});assert("different_lot_same_world",[usable(safe),usable(source)],[true,false]);
 const knowledge={lotId:"lot-A",revision:1,observed:"clear"},actual=treat(mixed,filter,true).lot;assert("knowledge_not_authority",[knowledge.revision,actual.revision,knowledge.observed,usable(actual)],[1,2,"clear",false]);
 assert("unknown_clear_appearance_not_safe",usable(lot([],{appearance:"clear"})),false);
 assert("all_methods_research_only",p.methods.every(m=>!m.approved&&!m.enabled&&m.parameters===null),true);
 return tests;
}
const saved=JSON.parse(fs.readFileSync("docs/research-data/u220-water-treatment-capability-and-safety-invariants-v0.1-2026-12-04.json",'utf8'));const input={};for(const p of saved.pins){const b=fs.readFileSync(p.path);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),p.gitBlob,p.path);input[p.key]=JSON.parse(b);}
const rebuilt=build(input,saved.pins,saved.basisCommit,saved.evidence);const {validation,...expected}=saved;assert.deepEqual(rebuilt,expected);assert.deepEqual(run(rebuilt),validation.results);assert.equal(validation.passed,validation.checks);console.log('U220 '+validation.passed+'/'+validation.checks+' synthetic invariant checks');
