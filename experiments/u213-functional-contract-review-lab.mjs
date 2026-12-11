// U213 isolated candidate validation. Run from repo root: node experiments/u213-functional-contract-review-lab.mjs --check
import fs from "node:fs";
import crypto from "node:crypto";
const pins = [
  {
    "key": "items",
    "path": "docs/research-data/p2-item-functional-profile-draft-v0.1-2026-12-03.json",
    "gitBlob": "7638d7f99d1ed47a64c981dea1134b42b65bae65"
  },
  {
    "key": "p0effects",
    "path": "docs/research-data/p0-item-effect-definitions-v0.1-2026-12-11.json",
    "gitBlob": "27fb6c9cb63d8bcc913e6facf8e3282dc612b14b"
  },
  {
    "key": "config",
    "path": "docs/research-data/p2-selected-item-configuration-decisions-v0.1-2026-12-03.json",
    "gitBlob": "0721e9bf06e2d0acad497f74752b465dd20bce47"
  },
  {
    "key": "tasks",
    "path": "docs/research-data/p2-action-task-and-outcome-bindings-draft-v0.1-2026-12-03.json",
    "gitBlob": "500bee7b8ad2f7c2ce2f2446e2a14031012c6369"
  },
  {
    "key": "parent",
    "path": "docs/research-data/p2-catalogue-review-package-v0.3-2026-12-04.json",
    "gitBlob": "7f75fdbffc6b184c69ccbf0cfb624022594dd968"
  },
  {
    "key": "dictionary",
    "path": "docs/research-data/p2-logical-field-dictionary-draft-v0.1-2026-12-03.json",
    "gitBlob": "b73b4780f1d5e1c5a4f9732e4ce6db161804c583"
  },
  {
    "key": "u212",
    "path": "docs/research-data/u212-power-mode-and-catalogue-coverage-v0.1-2026-12-04.json",
    "gitBlob": "7b5242f03459f8221cc18ed594ba8fd4b9d287b4"
  }
];
const basis = "38a5bc27b45058dcdcab84e7f0b1d8398b7b82e3";
function build(input,pins,basis){
 const {items,config,tasks,parent,dictionary,u212,p0effects}=input;
 const assert=(v,msg)=>{if(!v)throw Error(msg);};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 // Leaf-level diff between a current profile and its parent v0.3 value.
 // Arrays compare as one leaf: any array difference is a non-allowed delta.
 const leafDiffs=(cur,par,path,out)=>{
   if(same(cur,par))return;
   if(cur&&par&&typeof cur==="object"&&typeof par==="object"&&!Array.isArray(cur)&&!Array.isArray(par)){
     for(const k of new Set([...Object.keys(cur),...Object.keys(par)]))leafDiffs(cur[k],par[k],path+"."+k,out);
   }else out.push({path,parentValue:par,currentValue:cur});
 };
 // Closed parent delta (PR #24, commit 2fd9a29): the only permitted differences
 // from the 2026-12-04 parent package are an approval/spawn flip false->true,
 // and a draft effect value added where the parent has none (absent key or null).
 // Any other field difference fails. The 36 profile ids are NOT hardcoded here;
 // they are derived from the diff and must equal the D2-A approved RC2 set.
 const allowedDelta=(d)=>{
   if((d.path===".approved"||d.path===".spawnEnabled")&&d.parentValue===false&&d.currentValue===true)return true;
   if((d.path===".draft.actualEffect"||d.path===".draft.actualFoodEffect")&&(d.parentValue===null||d.parentValue===undefined)&&d.currentValue!==null&&d.currentValue!==undefined&&typeof d.currentValue==="object")return true;
   return false;
 };
 const selected=["food-pack","water-pack","food-bundle","cooking-resource","wearable","carry","rest","container","passive-storage","cold-storage"];
 const axes={"food-pack":["content_g","package_identity","preparation","quality_history","food_effect_deferred"],"water-pack":["container_identity","content_ml","closure","quality_provenance","partial_transfer"],"food-bundle":["selected_component_manifest","no_default_contents","conditional"],"cooking-resource":["typed_fuel","explicit_heat_source","finite_debit","configuration_pending"],wearable:["body_slot","layer","fit","wetness","condition","functional_limits"],carry:["internal_grid","contents_mass","actual_total_load","dynamic_capacity","access"],rest:["packed_vs_deployed","space_claim","occupancy","interrupt","recovery_deferred"],container:["capacity_kind","body_vs_contents","access","placement","actual_content"],"passive-storage":["passive_only","actual_contents","quality_history","effect_deferred"],"cold-storage":["active_power_mode","actual_contents","capacity","effect_deferred"]};
 const map=new Map(items.profiles.map((p,i)=>[p.definition.id,{p,i}]));
 assert(map.size===185&&items.profiles.length===185,"185 unique profiles");
 assert(parent.tables.itemProfiles.length===185&&parent.tables.definitions.length===443,"parent table count");
 const pr=new Map(parent.tables.itemProfiles.map((x,i)=>[x.value.definition.id,{x,i}]));
 const u212rows=u212.groups.flatMap(x=>x.entries);
 assert(u212rows.length===185&&new Set(u212rows.map(x=>x.definitionId)).size===185,"U212 coverage");
 const routes=new Map(u212rows.map(x=>[x.definitionId,x]));
 const review=items.profiles.flatMap((p,i)=>selected.includes(p.templateId)?[{
   id:p.definition.id,template:p.templateId,tier:p.tier,originalStatus:p.status,
   source:{key:"items",pointer:"/profiles/"+i},parent:{key:"parent",pointer:"/tables/itemProfiles/"+pr.get(p.definition.id).i+"/value"},
   reviewAxes:axes[p.templateId],candidateStatus:p.tier==="core_candidate"?"family_rule_candidate_only":"conditional_variant_unselected",
   sourceDraftPreserved:true,approved:false,enabled:false
 }]:[]);
 assert(review.length===75&&review.filter(x=>x.tier==="core_candidate").length===50&&review.filter(x=>x.tier==="conditional_candidate").length===25,"focus counts");
 const parentDelta=[];
 for(const {p,i} of map.values()){
   const parentProfile=pr.get(p.definition.id)?.x.value;
   const diffs=[];leafDiffs(p,parentProfile,"",diffs);
   for(const d of diffs)assert(allowedDelta(d),"parent profile non-allowed delta "+p.definition.id+" "+d.path+" "+JSON.stringify(d.parentValue)+" -> "+JSON.stringify(d.currentValue));
   if(diffs.length)parentDelta.push({definitionId:p.definition.id,sourcePointer:"/profiles/"+i,parentPointer:"/tables/itemProfiles/"+pr.get(p.definition.id).i+"/value",changes:diffs.map(d=>({field:d.path.replace(/^\./,""),parentPresent:d.parentValue!==undefined,parentValue:d.parentValue===undefined?null:d.parentValue,currentValue:d.currentValue}))});
   assert(routes.get(p.definition.id)?.tier===p.tier&&routes.get(p.definition.id)?.originalStatus===p.status,"U212 lineage mismatch");
 }
 assert(parentDelta.length===36,"parent delta profile count");
 const p0Ids=p0effects.effects.map(x=>x.item_variant);
 assert(p0Ids.length===36&&new Set(p0Ids).size===36,"P0 effect set size");
 assert(same([...parentDelta.map(x=>x.definitionId)].sort(),[...p0Ids].sort()),"parent delta set must equal P0 D2-A RC2 set");
 const parentDeltaFieldCounts={};
 for(const e of parentDelta)for(const c of e.changes)parentDeltaFieldCounts[c.field]=(parentDeltaFieldCounts[c.field]||0)+1;
 const parentDeltaRecord={basis:{commit:"2fd9a290604bc2d06b47204213cab5b987b23a22",pullRequest:24,approval:{decision:"D2-A",decisionDateKst:"2026-12-11",record:{key:"p0effects",path:"docs/research-data/p0-item-effect-definitions-v0.1-2026-12-11.json",id:"P0-ITEM-EFFECT-DEFINITIONS-2026-12-11"}}},changedProfiles:parentDelta.length,unchangedProfiles:items.profiles.length-parentDelta.length,fieldCounts:parentDeltaFieldCounts,allowedDeltaKinds:["approved false->true","spawnEnabled false->true","draft.actualEffect/draft.actualFoodEffect absent-or-null->value"],note:"Parent package v0.3 (2026-12-04 history document) is byte-unchanged; its approved flags were not rewritten. The 36 profiles differ from it only by the closed delta above. The P0 overlay approves the same 36 item_variant ids (D2-A); its 12 consume entries are not asserted byte-equal to the profile draft effects, because 6 of them differ by exactly one extra display field present in the profile draft.",changes:parentDelta};
 assert(tasks.taskCards.length===12&&tasks.taskCards.every(t=>Object.values(t.durationParameters.values).every(x=>x===null)),"original task times");
 assert(parent.selectedTaskStageReview&&parent.readiness.freeze==="blocked","parent status");
 assert(u212.comparison.passCount===12&&u212.energy.modes.lamp.capacityUnits===4&&u212.energy.modes.phone.capacityUnits===12,"U212 supplement");
 const get=(id)=>{const v=map.get(id);assert(v?.p.draft&&v.p.tier==="core_candidate","missing core draft "+id);return {definitionId:id,pointer:"/profiles/"+v.i+"/draft",parentPointer:"/tables/itemProfiles/"+pr.get(id).i+"/value/draft",d:v.p.draft};};
 const getCfg=id=>{const j=config.representationConfigurations.findIndex(x=>x.id===id);assert(j>=0,"missing config "+id);return {id,pointer:"/representationConfigurations/"+j};};
 const liquids=items.profiles.filter(p=>p.templateId==="water-pack"||["water-container.bottle","water-container.collapsible"].includes(p.definition.id)).map(p=>{const x=get(p.definition.id),d=x.d;assert(d.capacityMl>0&&d.emptyMassG>=0,"liquid profile");return {definitionId:x.definitionId,sourcePointer:x.pointer,capacityMl:d.capacityMl,shellMassG:d.emptyMassG,grid:d.grid,nominalReferenceMl:d.nominalContentMl,representation:"one_body_plus_actual_content_lot",selectedLiquid:"fictional_water_A_only",actualQuantity:null,actualQuality:null,massBasis:"comparison only: authored water_A 1 g/ml; no other liquid conversion",closure:"selected close/open role requires actual configuration and permission",approved:false};});
 assert(liquids.length===6,"water configurations");
 const clothes=items.profiles.filter(p=>p.templateId==="wearable"&&p.tier==="core_candidate").map(p=>{const x=get(p.definition.id),d=x.d;return {definitionId:x.definitionId,sourcePointer:x.pointer,slot:d.wearSlot,layer:d.layer,thermalClass:d.thermalClass,weatherCover:d.weatherCover,fitRequirement:"actual supported fit required; unknown is not compatible",stateAxes:["wetness","condition","placement"],numericEffect:null,approved:false};});
 assert(clothes.length===17,"wearables");
 const bags=items.profiles.filter(p=>p.templateId==="carry"&&p.tier==="core_candidate").map(p=>{const x=get(p.definition.id),d=x.d;return {definitionId:x.definitionId,sourcePointer:x.pointer,bodyMassG:d.massG,outerGrid:d.grid,internalGrid:d.internalGrid,nominalContentsMassLimitG:d.nominalCapacityG,capacityInterpretation:"new H: contents mass excluding bag body, not actor limit",handling:d.handling,actualCapacity:null,actorLimit:null,approved:false};});
 assert(bags.length===5,"bags");
 const prepared=get("prepared-food.meal"),utensil=get("cookware.utensil"),vessel=get("cookware.vessel"),tent=get("bedding.tent"),sewing=get("maintenance.sewing"),tape=get("maintenance.repair-tape"),daypack=get("carry-bag.daypack");
 assert(prepared.d.nominalContentG===360&&vessel.d.capacityKind==="ml"&&vessel.d.capacity===null&&utensil.d.capabilityRef==="food_handling","T02 exact sources");
 const foodTask=tasks.taskCards.findIndex(x=>x.id==="U207-T02"),tapeTask=tasks.taskCards.findIndex(x=>x.id==="U207-T05");
 assert(foodTask===1&&tapeTask===4,"task index");
 for(const [id,idx] of [["U207-T02",foodTask],["U207-T05",tapeTask]])assert(parent.tables.taskCards.some(x=>x.value.id===id&&same(x.value,tasks.taskCards[idx])),"task parent mismatch "+id);
 const contracts={
   liquid:{id:"U213-water-transfer-A",kind:"selected_compatible_liquid_transfer",configs:liquids,existingConfigurations:[getCfg("U209.configuration.water-pack-500ml.v0.1"),getCfg("U209.configuration.reusable-water-bottle-750ml.v0.1")],selectedTransfer:"500ml bottle to 750ml reusable bottle; exact water_A, source and destination distinct; actual compatibility/access/closure guard; no mixing of incompatible provenance or quality; source amount and quality lineage conserved; no auto drinking or safety",workUnit:{amount:100,unit:"ml",minutes:1},preparationMinutes:1,verificationMinutes:1,lossMl:0,lossBasis:"controlled fictional exact variant, not empirical; spill variants unselected",approved:false},
   food:{id:"U213-T02-prepared-portion-A",taskPointer:"/taskCards/"+foodTask,participants:[prepared,utensil,vessel].map(({definitionId,pointer})=>({definitionId,pointer})),selectedVariant:"one prepared homogeneous food_A lot, one food_handling utensil, one selected vessel; same origin and quality preserved; destination lot shares source origin, no creation from reference quantity",amountPerWorkG:100,occupiedVolumePerWorkMl:120,vesselCapacityMl:600,volumeBasis:"H exact food_A portion footprint only; independent from grams, no general density conversion",requestedWorkUnits:2,preparationMinutes:1,workMinutesPerUnit:1,verificationMinutes:1,normalTotalMinutes:4,lossG:0,lossBasis:"only selected no-loss variant",noConsumption:true,toolRole:"reusable intact selected utensil; no automatic wear restoration",approved:false},
   wearable:{id:"U213-wearable-family-A",configs:clothes,selectedLayerRule:"one item per supported slot/layer, e.g. torso base/mid/outer and feet base/footwear; fit and placement verified; no universal multilayer compatibility or unstated thermal summation",exampleIds:["top.casual","midlayer.fleece","outerwear.rain","outerwear.insulated","accessory.socks","shoes.hike"],wetnessAndCondition:"independent state; dry does not repair, changing clothing never transfers condition to actor or creates item; exact effects deferred",approved:false},
   carry:{id:"U213-carry-family-A",configs:bags,rule:"nominal internal grid and contents mass limit distinct from worn total actor mass; nested content mass once per ancestor and once in total; new placement must satisfy capacity; loss of capacity leaves existing contents with explicit deficit, no automatic drop; recovery does not collect dropped items",references:["docs/129-dynamic-capacity-and-overload-transition-study.md","docs/32-condition-dependent-load-study.md"],approved:false},
   tent:{id:"U213-tent-aggregate-A",sourcePointer:tent.pointer,previous:getCfg("U209.configuration.tent-packed-deployed-aggregate.v0.1"),bodyMassG:tent.d.massG,packedGrid:tent.d.grid,siteFootprint:[2,2],siteUnit:"fictional shelter-site cell, not inventory grid/m2",sleepingPlaces:2,spaceBasis:"authored comparison only",deploy:{prepareMinutes:1,workMinutes:3,verifyMinutes:1,totalMinutes:5},pack:{prepareMinutes:1,workMinutes:2,verifyMinutes:1,totalMinutes:4},rule:"one aggregate identity; deployment requires exclusive footprint claim, occupancy limited to 2 distinct actors; deployed shelter persists on interruption; packing requires all occupants leave, no automatic eviction or deletion; warmth/rest effects deferred; no component generation",approved:false},
   closureRepair:{id:"U213-T05-daypack-closure-A",taskPointer:"/taskCards/"+tapeTask,participants:[{definitionId:daypack.definitionId,pointer:daypack.pointer},{definitionId:tape.definitionId,pointer:tape.pointer}],variant:"explicit fictional non-load-bearing closure tab only; temporary closure support, not strap, fabric strength, load capacity or full restoration",sourceUnit:"one authored repair-tape package with finite application counter, 3 initial maximum applications as H; actual remaining runtime; no physical material/length conversion",sourceCapacityApplications:3,costApplications:1,prepareMinutes:1,workMinutes:2,verifyMinutes:1,normalTotalMinutes:4,workCommit:"whole 2-minute unit; no effect/debit on blocked work commit, prior actual time remains; verify does not reapply",effect:"closure limited_temp_support; residual structural damage unchanged",approved:false},
   sewingDisposition:{sourcePointer:sewing.pointer,status:"aggregate representation preserved; finite use and selected sewing task deferred",approved:false},
   coldDisposition:{passive:"existing cooler grid/role preserved; no cold-duration assumption",active:"refrigerator configuration and power demand remain deferred; no generic room cooling",cooking:"fuel source/heat interface/preparation effect remains deferred",approved:false}
 };
 const cases=[];function check(id,actual,expected){const pass=same(actual,expected);cases.push({id,actual,expected,pass});assert(pass,id+" "+JSON.stringify(actual));}
 function transfer(kind,x){
   const g=kind==="food"?100:100,vol=kind==="food"?120:100,unit=kind==="food"?"g":"ml";
   let from=x.from,to=x.to,occupied=x.occupied,minutes=0,done=0,stop="completed";
   if(!x.knownValid||x.sameAsset)return {from,to,occupied,minutes,done,stop:"rejected",unit};
   minutes++;
   if(!x.actualAccess||!x.compatible)return {from,to,occupied,minutes,done,stop:"prepare_blocked",unit};
   for(let k=0;k<x.units;k++){minutes++;if(k===x.interruptAt){stop="interrupted";break;}if(from<g||occupied+vol>x.capacity){stop="work_blocked";break;}from-=g;to+=g;occupied+=vol;done++;}
   if(done===x.units){if(x.interruptVerify){stop="verification_interrupted";}else minutes++;}
   return {from,to,occupied,minutes,done,stop,unit};
 }
 const f={from:360,to:0,occupied:0,capacity:600,units:2,knownValid:true,sameAsset:false,actualAccess:true,compatible:true,interruptAt:-1,interruptVerify:false};
 const fx=(over={})=>transfer("food",{...f,...over});
 check("F01",fx(),{from:160,to:200,occupied:240,minutes:4,done:2,stop:"completed",unit:"g"});
 check("F02",fx({interruptAt:1}),{from:260,to:100,occupied:120,minutes:3,done:1,stop:"interrupted",unit:"g"});
 check("F03",fx({occupied:450}),{from:260,to:100,occupied:570,minutes:3,done:1,stop:"work_blocked",unit:"g"});
 check("F04",fx({from:150}),{from:50,to:100,occupied:120,minutes:3,done:1,stop:"work_blocked",unit:"g"});
 check("F05",fx({interruptVerify:true}),{from:160,to:200,occupied:240,minutes:3,done:2,stop:"verification_interrupted",unit:"g"});
 check("F06",fx({sameAsset:true}),{from:360,to:0,occupied:0,minutes:0,done:0,stop:"rejected",unit:"g"});
 const w={...f,from:500,to:550,occupied:550,capacity:750,units:2};
 const wx=(over={})=>transfer("water",{...w,...over});
 check("W01",wx(),{from:300,to:750,occupied:750,minutes:4,done:2,stop:"completed",unit:"ml"});
 check("W02",wx({to:650,occupied:650}),{from:400,to:750,occupied:750,minutes:3,done:1,stop:"work_blocked",unit:"ml"});
 check("W03",wx({compatible:false}),{from:500,to:550,occupied:550,minutes:1,done:0,stop:"prepare_blocked",unit:"ml"});
 check("W04",wx({actualAccess:false}),{from:500,to:550,occupied:550,minutes:1,done:0,stop:"prepare_blocked",unit:"ml"});
 check("W05",wx({interruptAt:1}),{from:400,to:650,occupied:650,minutes:3,done:1,stop:"interrupted",unit:"ml"});
 function wear(list,addition){const defs=new Map(clothes.map(c=>[c.definitionId,c]));const d=defs.get(addition.id);if(!d||addition.fit!=="compatible"||list.some(a=>a.asset===addition.asset||((defs.get(a.id)?.slot===d.slot)&&(defs.get(a.id)?.layer===d.layer))))return list;return [...list,addition];}
 const baseWear=[{id:"top.casual",asset:"shirt",fit:"compatible",wetness:"dry",condition:"intact"},{id:"midlayer.fleece",asset:"fleece",fit:"compatible",wetness:"wet",condition:"intact"}];
 const rain={id:"outerwear.rain",asset:"rain",fit:"compatible",wetness:"dry",condition:"intact"};
 check("C01",wear(baseWear,rain),[...baseWear,rain]);
 check("C02",wear([...baseWear,rain],{...rain,id:"outerwear.insulated",asset:"coat"}),[...baseWear,rain]);
 check("C03",wear(baseWear,{...rain,fit:"unknown"}),baseWear);
 check("C04",wear(baseWear,{...rain,asset:"shirt"}),baseWear);
 const feet=[{id:"accessory.socks",asset:"socks",fit:"compatible"}],shoe={id:"shoes.hike",asset:"shoes",fit:"compatible"};
 check("C05",wear(feet,shoe),[...feet,shoe]);
 function load({body,contents,capacity,hard,disabledOccupied=0,nominalInvalid=false}){const total=body+contents;return {total,contentDeficit:Math.max(0,contents-capacity),actorDeficit:Math.max(0,total-hard),disabledOccupied,structureValid:!nominalInvalid};}
 check("B01",load({body:650,contents:7500,capacity:8000,hard:8000}),{total:8150,contentDeficit:0,actorDeficit:150,disabledOccupied:0,structureValid:true});
 check("B02",load({body:650,contents:7500,capacity:6000,hard:8000,disabledOccupied:1}),{total:8150,contentDeficit:1500,actorDeficit:150,disabledOccupied:1,structureValid:true});
 check("B03",load({body:650,contents:5500,capacity:6000,hard:8000}),{total:6150,contentDeficit:0,actorDeficit:0,disabledOccupied:0,structureValid:true});
 check("B04",load({body:650,contents:100,capacity:8000,hard:8000,nominalInvalid:true}),{total:750,contentDeficit:0,actorDeficit:0,disabledOccupied:0,structureValid:false});
 function shelter(s,op,actor){if(op==="deploy"){if(s.deployed||s.freeCells<4)return s;return {...s,deployed:true,freeCells:s.freeCells-4};}if(op==="enter"){if(!s.deployed||s.occupants.length>=2||s.occupants.includes(actor))return s;return {...s,occupants:[...s.occupants,actor]};}if(op==="leave"){return {...s,occupants:s.occupants.filter(x=>x!==actor)};}if(op==="pack"&&s.deployed&&!s.occupants.length)return {...s,deployed:false,freeCells:s.freeCells+4};return s;}
 const s={asset:"same_tent",deployed:false,freeCells:5,occupants:[]},sd={...s,deployed:true,freeCells:1},s1={...sd,occupants:["a"]},s2={...sd,occupants:["a","b"]};
 check("S01",shelter(s,"deploy"),sd);check("S02",shelter({...s,freeCells:3},"deploy"),{...s,freeCells:3});check("S03",shelter(sd,"enter","a"),s1);check("S04",shelter(s1,"enter","b"),s2);check("S05",shelter(s2,"enter","c"),s2);check("S06",shelter(s2,"pack"),s2);check("S07",shelter(shelter(shelter(s2,"leave","a"),"leave","b"),"pack"),s);
 function repair(s,{block=false,verifyInterrupted=false}={}){if(s.closure!=="loose"||s.remaining<1)return {...s,minutes:1,completed:false};if(block)return {...s,minutes:3,completed:false};return {...s,closure:"limited_temp_support",remaining:s.remaining-1,minutes:verifyInterrupted?3:4,completed:!verifyInterrupted};}
 const rs={closure:"loose",remaining:2,structuralDamage:"unchanged"};
 check("R01",repair(rs),{closure:"limited_temp_support",remaining:1,structuralDamage:"unchanged",minutes:4,completed:true});
 check("R02",repair(rs,{block:true}),{...rs,minutes:3,completed:false});
 check("R03",repair(rs,{verifyInterrupted:true}),{closure:"limited_temp_support",remaining:1,structuralDamage:"unchanged",minutes:3,completed:false});
 check("R04",repair({...rs,remaining:0}),{...rs,remaining:0,minutes:1,completed:false});
 check("R05",repair({...rs,closure:"limited_temp_support"}),{...rs,closure:"limited_temp_support",minutes:1,completed:false});
 for(const x of cases.filter(x=>/^[FW]/.test(x.id)))assert(x.pass,"transfer check");
 // Exact independent conservation audit, using inputs that are otherwise identical.
 let sweep=0;
 for(const kind of ["food","water"])for(const from of [0,50,100,180,360,500])for(const occupied of [0,120,480,600])for(const interruptAt of [-1,0,1]){
   const x={...f,from,to:0,occupied,capacity:600,interruptAt};const y=transfer(kind,x);
   assert(y.from+y.to===from&&y.from>=0&&y.occupied<=600&&y.done<=2&&y.to===y.done*100,"sweep conservation");sweep++;
 }
 const dictNames=Array.isArray(dictionary.logicalObjects)?dictionary.logicalObjects.map(x=>x.id||x.name||x.objectId||x.object):Object.keys(dictionary.logicalObjects);
 assert(dictNames.length===33,"dictionary object count");
 const byTemplate=Object.fromEntries(selected.map(t=>[t,{total:review.filter(x=>x.template===t).length,core:review.filter(x=>x.template===t&&x.tier==="core_candidate").length,conditional:review.filter(x=>x.template===t&&x.tier==="conditional_candidate").length}]));
 return {schemaVersion:"0.1",researchId:"U213",basisCommit:basis,sourcePins:pins,epistemic:"H",approved:false,enabled:false,
 scope:{originalProfiles:185,selectedProfiles:75,core:50,conditional:25,templates:10,untouchedProfiles:110,canonicalDefinitions:443,legacyRulesUnresolved:31,legacyCellsUnresolved:1119,originalTaskCards:12,originalNullDurationFields:36,selectedNewTaskVariants:["U207-T02","U207-T05"],selectionIsNotAdoption:true,byTemplate},review,contracts,parentDelta:parentDeltaRecord,
 packageOverlay:{parent:{key:"parent",packageId:parent.packageId},dictionary:{key:"dictionary",logicalObjectNames:dictNames},priorSupplement:{key:"u212",path:"docs/research-data/u212-power-mode-and-catalogue-coverage-v0.1-2026-12-04.json",energyModeCaseCount:12,coverage:185,approved:false},newReviewIndex:review.map(x=>({definitionId:x.id,sourcePointer:x.source.pointer,parentPointer:x.parent.pointer,contractFamily:x.template})),newTaskIndex:[{id:"U207-T02",pointer:"/contracts/food"},{id:"U207-T05",pointer:"/contracts/closureRepair"}],status:"layered review supplement; not replacement full package, no DDL or runtime activation; parent v0.3 byte-unchanged, 36-profile closed delta recorded at /parentDelta",parentFileByteUnchanged:true,parentDeltaRecordedAt:"/parentDelta"},
 validation:{environment:"isolated JS; exact source values from pinned connector reads, native blob rehash pending",namedCases:cases.length,passed:cases.filter(c=>c.pass).length,conservationSweep:sweep,results:cases,limits:"selected arithmetic and small state transitions, not game simulation, clock/scheduler, physical measurement, clinical effect, save/replay, full capacity geometry, or human testing"}};
}
const inputs={};
for(const p of pins){
 const bytes=fs.readFileSync(p.path);
 const actual=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
 if(actual!==p.gitBlob) throw Error("source blob mismatch "+p.path);
 inputs[p.key]=JSON.parse(bytes);
}
const result=build(inputs,pins,basis);
const target="docs/research-data/u213-functional-contract-review-v0.1-2026-12-04.json";
const serialized=JSON.stringify(result,null,2)+"\n";
if(process.argv.includes("--check")){
 if(fs.readFileSync(target,"utf8")!==serialized)throw Error("reproduction mismatch");
 console.log(result.validation.namedCases+"/"+result.validation.passed+" cases; "+result.validation.conservationSweep+" conservation comparisons; byte-identical.");
}else process.stdout.write(serialized);
