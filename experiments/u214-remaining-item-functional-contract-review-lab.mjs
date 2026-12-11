// U214 isolated research, from repository root: node experiments/u214-remaining-item-functional-contract-review-lab.mjs --check
import fs from "node:fs";
import crypto from "node:crypto";
const pins=[
  {
    "key": "items",
    "path": "docs/research-data/p2-item-functional-profile-draft-v0.1-2026-12-03.json",
    "gitBlob": "a913966a366330fa4f105cb033709b9a09acf74c"
  },
  {
    "key": "tasks",
    "path": "docs/research-data/p2-action-task-and-outcome-bindings-draft-v0.1-2026-12-03.json",
    "gitBlob": "500bee7b8ad2f7c2ce2f2446e2a14031012c6369"
  },
  {
    "key": "resource",
    "path": "docs/research-data/p2-item-field-and-shared-resource-contract-v0.1-2026-12-03.json",
    "gitBlob": "02edce5c622601f1a107f1eb4c76c5eb0c0cddb8"
  },
  {
    "key": "config",
    "path": "docs/research-data/p2-selected-item-configuration-decisions-v0.1-2026-12-03.json",
    "gitBlob": "0721e9bf06e2d0acad497f74752b465dd20bce47"
  },
  {
    "key": "package",
    "path": "docs/research-data/p2-catalogue-review-package-v0.3-2026-12-04.json",
    "gitBlob": "7f75fdbffc6b184c69ccbf0cfb624022594dd968"
  },
  {
    "key": "u212",
    "path": "docs/research-data/u212-power-mode-and-catalogue-coverage-v0.1-2026-12-04.json",
    "gitBlob": "7b5242f03459f8221cc18ed594ba8fd4b9d287b4"
  },
  {
    "key": "u213",
    "path": "docs/research-data/u213-functional-contract-review-v0.1-2026-12-04.json",
    "gitBlob": "c91a1a047078bca89886c290c4c800536fb20ae8"
  }
];
const basis="75223ee471c9431435f25614f01a3f757001e2ef";
function build(input,pins,basis){
 const {items,tasks,resource,config,package:parent,u212,u213}=input;
 const assert=(v,msg)=>{if(!v)throw Error(msg);},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 // Leaf-level diff; arrays compare as one leaf. Closed parent delta (PR #24,
 // commit 2fd9a29) — same rule as U213: only approved/spawnEnabled false->true
 // and a draft effect added where the parent has none. Any other difference fails.
 const leafDiffs=(cur,par,path,out)=>{
   if(same(cur,par))return;
   if(cur&&par&&typeof cur==="object"&&typeof par==="object"&&!Array.isArray(cur)&&!Array.isArray(par)){
     for(const k of new Set([...Object.keys(cur),...Object.keys(par)]))leafDiffs(cur[k],par[k],path+"."+k,out);
   }else out.push({path,parentValue:par,currentValue:cur});
 };
 const allowedDelta=(d)=>{
   if((d.path===".approved"||d.path===".spawnEnabled")&&d.parentValue===false&&d.currentValue===true)return true;
   if((d.path===".draft.actualEffect"||d.path===".draft.actualFoodEffect")&&(d.parentValue===null||d.parentValue===undefined)&&d.currentValue!==null&&d.currentValue!==undefined&&typeof d.currentValue==="object")return true;
   return false;
 };
 const profiles=new Map(items.profiles.map((p,i)=>[p.definition.id,{p,i}]));
 const parentProfiles=new Map(parent.tables.itemProfiles.map((p,i)=>[p.value.definition.id,{p,i}]));
 const prior=new Set(u213.review.map(x=>x.id)),routes=new Map(u212.groups.flatMap(g=>g.entries).map(x=>[x.definitionId,x]));
 assert(profiles.size===185&&items.profiles.length===185&&prior.size===75&&routes.size===185&&parent.tables.definitions.length===443,"base coverage");
 const axes={reference:["reference_only_or_D24_excluded","no active gameplay definition from reference tier"],permission:["credential/eligibility","actual issuer scope, current authorization, possession separate from access; no normal purchase system"],assembly:["physical representation","shell and actual children or one aggregate; finite use"],"personal-care":["care eligibility and continuity","person/plan/access/fit and actual finite source; no clinical parameter"],"energy-store":["typed energy","finite capacity and current balance; exact port only"],"energy-interface":["explicit relation","connector/converter not source; conversion and charge mode must be selected"],device:["mode and condition","power, function, place, use, output/observations separated"],tool:["task/capability","specific target relation, access, condition, committed work, wear"],media:["content or memento","actual readable content and provenance; no automatic knowledge or morale"],consumable:["finite quantity","asset_count versus contents/unit; use, waste, effect authority"],material:["finite input/output","origin, selected compatibility, balance, residual and loss; output-only not spawn"],"water-treatment":["selected processing","input condition, capability, actual finite resource, observed output; no potable guarantee"]};
 const review=[];
 const parentDelta=[];
 for(const [id,{p,i}] of profiles){
   const parentProfile=parentProfiles.get(id)?.p.value;
   const diffs=[];leafDiffs(p,parentProfile,"",diffs);
   for(const d of diffs)assert(allowedDelta(d),"parent profile non-allowed delta "+id+" "+d.path+" "+JSON.stringify(d.parentValue)+" -> "+JSON.stringify(d.currentValue));
   if(diffs.length)parentDelta.push({definitionId:id,sourcePointer:"/profiles/"+i,parentPointer:"/tables/itemProfiles/"+parentProfiles.get(id).i+"/value",changes:diffs.map(d=>({field:d.path.replace(/^\./,""),parentPresent:d.parentValue!==undefined,parentValue:d.parentValue===undefined?null:d.parentValue,currentValue:d.currentValue}))});
   assert(routes.get(id)?.tier===p.tier&&routes.get(id)?.originalStatus===p.status,"source/profile drift "+id);
   if(prior.has(id))continue;
   assert(axes[p.templateId],"unknown template "+p.templateId);
   review.push({id,template:p.templateId,tier:p.tier,originalStatus:p.status,sourcePointer:"/profiles/"+i,parentPointer:"/tables/itemProfiles/"+parentProfiles.get(id).i+"/value",axis:axes[p.templateId][0],rule:axes[p.templateId][1],status:p.tier==="core_candidate"?"family_contract_candidate":p.tier==="conditional_candidate"?"conditional_unselected":p.tier==="output_only_candidate"?"explicit_output_only":p.tier==="reference_only"?"reference_only":"excluded_D24",approved:false,enabled:false});
 }
 const count=(xs,key)=>xs.reduce((o,x)=>(o[x[key]]=(o[x[key]]||0)+1,o),{});
 const tiers=count(review,"tier"),templates=count(review,"template");
 assert(review.length===110&&Object.keys(templates).length===12&&same(tiers,{reference_only:16,conditional_candidate:38,core_candidate:51,excluded_D24:3,output_only_candidate:2}),"remaining scope "+JSON.stringify(tiers));
 assert(new Set([...prior,...review.map(x=>x.id)]).size===185&&review.every(x=>!prior.has(x.id)),"partition");
 assert(parentDelta.length===36,"parent delta profile count");
 const u213DeltaIds=new Set((u213.parentDelta?.changes||[]).map(x=>x.definitionId));
 assert(same([...parentDelta.map(x=>x.definitionId)].sort(),[...u213DeltaIds].sort()),"u214 parent delta set must equal u213 parentDelta set");
 const parentDeltaInLayer=parentDelta.filter(e=>!prior.has(e.definitionId));
 assert(parentDeltaInLayer.length===6,"parent delta profiles in this layer");
 const parentDeltaFieldCounts={};
 for(const e of parentDelta)for(const c of e.changes)parentDeltaFieldCounts[c.field]=(parentDeltaFieldCounts[c.field]||0)+1;
 const parentDeltaRecord={basis:{commit:"2fd9a290604bc2d06b47204213cab5b987b23a22",pullRequest:24,approval:{decision:"D2-A",decisionDateKst:"2026-12-11",record:{key:"p0effects",path:"docs/research-data/p0-item-effect-definitions-v0.1-2026-12-11.json",id:"P0-ITEM-EFFECT-DEFINITIONS-2026-12-11"}}},changedProfiles:parentDelta.length,changedProfilesInThisLayer:parentDeltaInLayer.length,unchangedProfiles:items.profiles.length-parentDelta.length,fieldCounts:parentDeltaFieldCounts,allowedDeltaKinds:["approved false->true","spawnEnabled false->true","draft.actualEffect/draft.actualFoodEffect absent-or-null->value"],note:"Parent package v0.3 (2026-12-04 history document) is byte-unchanged; its approved flags were not rewritten. All 185 profiles were compared; 36 differ from the parent only by the closed delta above (the same 36 recorded in U213 /parentDelta), of which 6 fall in this layer's 110 remaining profiles.",changes:parentDelta};
 assert(tasks.taskCards.length===12&&tasks.taskCards.every(t=>Object.values(t.durationParameters.values).every(x=>x===null)),"source task nulls");
 const get=(id)=>{const v=profiles.get(id);assert(v,"unknown definition "+id);return {id,pointer:"/profiles/"+v.i,value:v.p};};
 const cfg=(id)=>{const j=config.representationConfigurations.findIndex(x=>x.id===id);assert(j>=0,"config missing "+id);return {id,pointer:"/representationConfigurations/"+j};};
 const pair=(id,ids)=>{const i=tasks.taskCards.findIndex(t=>t.id===id);assert(i>=0,"task not found");const t=tasks.taskCards[i];for(const ref of ids)assert(t.canonicalParticipants.some(x=>x.definitionRef.id===ref),"not task participant "+ref);assert(parent.tables.taskCards.some(x=>same(x.value,t)),"parent task drift "+id);return {id,pointer:"/taskCards/"+i,participants:ids.map(x=>({id:x,pointer:get(x).pointer}))};};
 const core=(template)=>review.filter(x=>x.template===template&&x.tier==="core_candidate").map(x=>({id:x.id,pointer:x.sourcePointer,draft:get(x.id).value.draft}));
 const shears=get("first-aid-tool.shears"),roll=get("dressing.roll"),kit=get("aid-kit.basic"),sewing=get("maintenance.sewing");
 const opt=config.optionalCompositionCandidates.find(x=>x.id==="U209.configuration.aid-kit-two-child-comparison.v0.1");
 assert(opt&&opt.genericDefault===false&&opt.childNominalMassSubtotal.value===130&&shears.value.draft.massG===100&&roll.value.draft.massG===30&&sewing.value.draft.massG===120&&kit.value.draft.grid.join(",")==="2,2","assembly lineage");
 const endpoints=resource.resourceContract.endpointChoices;
 const endpoint=(id,port,role)=>{const j=endpoints.findIndex(x=>x.definitionRef.id===id&&x.port===port&&x.role===role);assert(j>=0&&endpoints[j].enabled===false,"source endpoint "+id);return {id,pointer:"/resourceContract/endpointChoices/"+j,port,role};};
 const e1=endpoint("battery.a","port.A","source"),e2=endpoint("battery.b","port.B","source"),e3=endpoint("receiver.radio","port.A","consumer"),e4=endpoint("light.headlamp","port.B","consumer");
 assert(u212.energy.subunitsPerUnit===30&&u212.energy.modes.lamp.capacityUnits===4&&get("battery.b").value.draft.capacityUnits===8,"energy lineage");
 const contracts={
   kit:{id:"U214-kit-two-child-A",priorConfig:cfg("U209.configuration.kit-explicit-shell.v0.1"),priorOptionalId:opt.id,definition:kit.pointer,representation:"explicit_assembly",genericDefault:false,outerGrid:[2,2],innerGrid:[2,1],shellMassG:40,childCandidates:[{id:shears.id,pointer:shears.pointer,grid:[1,1],massG:100,position:[0,0]},{id:roll.id,pointer:roll.pointer,grid:[1,1],massG:30,position:[1,0]}],comparisonTotalMassG:170,basis:"new authored shell/inner capacity H; named optional composition only. No clinical kit recommendation, actual child IDs or generated inventory.",approved:false},
   sewing:{id:"U214-sewing-aggregate-A",priorConfig:cfg("U209.configuration.sewing-aggregate.v0.1"),definition:sewing.pointer,comparisonMassG:120,grid:[1,1],capacity:4,unit:"authored_application",cost:1,actualRemaining:null,selectedTarget:{id:"top.casual",pointer:get("top.casual").pointer,feature:"non-load-bearing cosmetic seam A"},effect:"limited seam status only; not restoration of warmth/protection or structural condition",time:{prepare:1,work:2,verify:1},rule:"no child extraction or refill, no count=4 inferred for actual asset; aggregate mass remains reference only",approved:false},
   T03:{...pair("U207-T03",["hand-tool.driver","storage-box.box"]),variant:"fictional removable non-structural tab A",part:{id:"parts.specific",pointer:get("parts.specific").pointer,configuration:"new individual tab subvariant, not generic package",massG:30},bodyMassG:320,assembledComparisonMassG:350,sourceBoxMassG:get("storage-box.box").value.draft.massG,time:{prepare:1,work:2,verify:1},effect:"move same attached asset to reserved accessible destination; box closure limited; contents unchanged",rule:"no effect for dependency-only reference; no actual tool procedure; attached mass counted once",approved:false},
   T04:{...pair("U207-T04",["hand-tool.cut","paper-record.note","recovered-material.paper-fragment"]),variant:"fictional paper note A, two authored 10g regions",sourceBudgetG:20,workUnitG:10,outputsPerWork:1,lossG:0,time:{prepare:1,workPerUnit:1,verify:1},rule:"output IDs reserved once per source region; source remaining decreases, information source becomes incomplete on first irreversible commit; old observation remains; no generic yield from any note/book, no input/output spawn from name",approved:false},
   T06:{...pair("U207-T06",["parts.specific","hand-tool.driver","light.flashlight"]),variant:"fictional external cover A, not electrical or source component",newPart:{id:"parts.specific",pointer:get("parts.specific").pointer,configuration:"new individual cover 20g H; original 250g generic package reference preserved and cannot be automatically unpacked"},shellMassG:180,coverMassG:20,referenceDeviceBodyG:200,cellExcluded:true,time:{prepare:1,detach:1,attach:1,verify:1},rule:"two actual compatible covers, old to explicit destination, new existing asset attached. No deletion, charge change, or light restoration implied. Partial after detach persists. Generic tool or common part not interchangeable.",approved:false},
   T08:{...pair("U207-T08",["hygiene.toothbrush","hygiene.toothpaste"]),variant:"fictional personal-hygiene activity only",sourceUnit:"authored_application",pasteCapacity:6,actualRemaining:null,costApplications:1,waterMl:100,waterRef:"U213 fictional water_A quantity only; eligibility and allocation explicitly selected; not recommendation",time:{prepare:1,work:2,verify:1},effect:"completed hygiene activity receipt only; no disease/health or physiological benefit amount",rule:"actual owner/access/personal fit, available selected water & paste; debit both at work commit; no medication, method or recommended quantity",approved:false},
   T12:{...pair("U207-T12",["maintenance.supplies","hand-tool.general","hand-tool.plier"]),variant:"fictional plier A limited service feature",inputUnit:"authored_application",capacity:4,cost:1,actualRemaining:null,time:{prepare:1,work:2,verify:1},effect:"limited_service status; no structural capacity or all-damage restoration",rule:"exact selected tool/target/input capability, actual work authority; no real repair instructions",approved:false},
   care:{conditionalProfiles:review.filter(x=>x.template==="personal-care").map(x=>({id:x.id,pointer:x.sourcePointer})),taskPlans:["U207-T09","U207-T10","U207-T11"].map(id=>{const i=tasks.taskCards.findIndex(x=>x.id===id);assert(i>=0,"care task");return {id,pointer:"/taskCards/"+i,status:"deferred_requires_authored_plan",enabled:false};}),required:["person_and_plan","actor_authority","consent_or_authored_access","actual_tool_and_inputs","service_condition","effect_owner"],rule:"no procedure, dosing, therapeutic effect or medical success rates; missing plan means no effect and no activation; medication properties remain unselected",approved:false},
   tools:{profiles:core("tool").map(x=>({id:x.id,pointer:x.pointer,capability:x.draft.capabilityRef,massG:x.draft.massG,grid:x.draft.grid})),rule:"tool capability role is not universal compatibility; exact task+configuration and actual state, work time and finite wear; original taskRequirements null retained",approved:false},
   consumables:{profiles:core("consumable").map(x=>({id:x.id,pointer:x.pointer,referenceMassG:x.draft.massG,referencePackageAmount:x.draft.nominalAmount,massBasis:x.draft.massBasis,role:x.draft.role,quantityDisposition:x.draft.massBasis==="packed_lot_total"?"body_and_content_configuration_needed":"asset_or_whole_package_candidate_not_dose_or_use_count",effect:null,approved:false})),rule:"pack count is not number of uses; distinguish body, actual finite contents, used/disposed state and explicit output; original compatibility/effect unknown",approved:false},
   materials:{profiles:review.filter(x=>x.template==="material").map(x=>({id:x.id,pointer:x.sourcePointer,tier:x.tier,rule:x.tier==="output_only_candidate"?"only authored transformation of actual source; no independent initial spawn":"selected source+unit+role+finite amount, no generic repair currency"})),rule:"actual output, WIP, consumption, remaining and loss disjoint; no positive budget from definition or dependency",approved:false},
   power:{prior:"U212",unit:"typed abstract energy / 30 integer subunits",newModes:[{id:"U214-headlamp-B",source:e2,consumer:e4,resource:"electric_B",capacityUnits:8,costSubunitsPerMinute:1,configuration:"one separately counted B-cell slot; body mass 110g selected excluding cell as new H, loaded comparison170g"},{id:"U214-receiver-A",source:e1,consumer:e3,resource:"electric_A",capacityUnits:4,costSubunitsPerMinute:2,configuration:"one separately counted A-cell slot; body mass250g excluding cell H, loaded comparison280g"}],boundary:"exact new H paths, not inherited authorization or generic port equality; only hands-free light or receiver function availability; no battery lifetime/specification inference; lamp/phone U212 unchanged; lantern/send_receive radio, stove, charge conversion, phone charging and conditional devices deferred",approved:false},
   mediaAccess:{media:review.filter(x=>x.template==="media").map(x=>({id:x.id,pointer:x.sourcePointer,status:"conditional_unselected"})),permission:review.filter(x=>x.template==="permission").map(x=>({id:x.id,pointer:x.sourcePointer,status:"conditional_unselected"})),rules:["actual content, access and literacy/context precede individual observation; not automatic map truth","same claim repeat is not independent knowledge","destroying physical record does not erase previously acquired memories, but new reads require actual source","credential possession is not authorization; voucher/cash do not introduce normal shop economy","keepsake or book morale/learning effect requires authored event and actual engagement"],approved:false},
   waterTreatment:{profiles:review.filter(x=>x.template==="water-treatment").map(x=>({id:x.id,pointer:x.sourcePointer})),status:"deferred_selected_input_resource_effect_required",rule:"no safe-drinking status, efficacy, real treatment recipe or conversion from possession",approved:false}
 };
 const cases=[];function test(id,observed,expected){const pass=same(observed,expected);cases.push({id,observed,expected,pass});assert(pass,id+" "+JSON.stringify(observed));}
 // Whole child placement model: one asset ID, no kit count or mass duplication.
 function kitMass(children){if(new Set(children.map(x=>x.asset)).size!==children.length)throw Error("duplicate child");if(children.length>2||children.some(x=>!["shears","roll"].includes(x.type)))return null;return 40+children.reduce((s,x)=>s+(x.type==="shears"?100:30),0);}
 const childA={asset:"G1",type:"shears"},childB={asset:"D1",type:"roll"};
 test("K01",kitMass([childA,childB]),170);test("K02",kitMass([childB]),70);test("K03",kitMass([]),40);test("K04",kitMass([childA,childB,{asset:"X",type:"roll"}]),null);
 let duplicateRejected=false;try{kitMass([childA,childA]);}catch{duplicateRejected=true;}test("K05",duplicateRejected,true);
 function finite(s,opts){const {accessible=true,compatible=true,blocked=false,verifyInterrupted=false}=opts;let out={...s,minutes:1,completed:false};if(!accessible||!compatible||s.remaining<1||s.feature!=="needs_service")return out;out.minutes=3;if(blocked)return out;out.remaining--;out.feature="limited_service";if(!verifyInterrupted){out.minutes++;out.completed=true;}return out;}
 const fs={remaining:2,feature:"needs_service",otherDamage:"unchanged"};
 test("M01",finite(fs,{}),{remaining:1,feature:"limited_service",otherDamage:"unchanged",minutes:4,completed:true});
 test("M02",finite(fs,{blocked:true}),{...fs,minutes:3,completed:false});
 test("M03",finite(fs,{verifyInterrupted:true}),{remaining:1,feature:"limited_service",otherDamage:"unchanged",minutes:3,completed:false});
 test("M04",finite({...fs,remaining:0},{}),{...fs,remaining:0,minutes:1,completed:false});
 test("M05",finite(fs,{compatible:false}),{...fs,minutes:1,completed:false});
 test("M06",finite({...fs,feature:"limited_service"},{}),{...fs,feature:"limited_service",minutes:1,completed:false});
 function detach(s,{accessible=true,physical=true,destination=true,blocked=false}={}){if(!accessible||!physical||!destination||s.partPlacement!=="attached")return {...s,minutes:1};if(blocked)return {...s,minutes:3};return {...s,partPlacement:"reserved_destination",closure:"limited",minutes:4};}
 const box={partId:"tab1",partPlacement:"attached",closure:"intact",contents:["item1"],bodyMass:320,partMass:30};
 test("D01",detach(box),{...box,partPlacement:"reserved_destination",closure:"limited",minutes:4});test("D02",detach(box,{physical:false}),{...box,minutes:1});test("D03",detach(box,{destination:false}),{...box,minutes:1});test("D04",detach(box,{blocked:true}),{...box,minutes:3});
 function cut(s,{regions=2,interruptAfter=null,accessible=true}={}){let out={...s,outputs:[...s.outputs],minutes:1,done:0};if(!accessible)return out;for(let i=0;i<regions;i++){if(out.remaining<10)break;out.minutes++;if(interruptAfter===out.done)break;const id="noteA:region:"+out.outputs.length;if(out.outputs.some(x=>x.id===id))throw Error("duplicate region");out.outputs.push({id,source:"noteA",massG:10});out.remaining-=10;out.contentComplete=false;out.done++;}if(out.done===regions)out.minutes++;return out;}
 const paper={remaining:20,outputs:[],contentComplete:true,priorObservation:"claim1"};
 const partial=cut(paper,{interruptAfter:1});
 test("P01",partial,{...paper,remaining:10,outputs:[{id:"noteA:region:0",source:"noteA",massG:10}],contentComplete:false,minutes:3,done:1});
 const full=cut(partial,{regions:1});
 test("P02",full,{...paper,remaining:0,outputs:[{id:"noteA:region:0",source:"noteA",massG:10},{id:"noteA:region:1",source:"noteA",massG:10}],contentComplete:false,minutes:3,done:1});
 test("P03",cut(paper,{accessible:false}),{...paper,minutes:1,done:0});test("P04",full.remaining+full.outputs.reduce((s,x)=>s+x.massG,0),20);test("P05",cut(full,{regions:1}).outputs,full.outputs);
 function replace(s,{compatible=true,oldDestination=true,interruptAt=null}={}){let out={...s,minutes:1,complete:false};if(!compatible||!oldDestination||s.newPlacement!=="inventory")return out;if(s.oldPlacement==="attached"){out.minutes++;if(interruptAt==="detach")return out;out.oldPlacement="reserved_destination";out.cover="absent";}out.minutes++;if(interruptAt==="attach")return out;out.newPlacement="attached";out.cover="limited_replaced";if(interruptAt==="verify")return out;out.minutes++;out.complete=true;return out;}
 const lamp={oldId:"old",newId:"new",oldPlacement:"attached",newPlacement:"inventory",cover:"damaged",energy:3,lightingFault:"unchanged"};
 test("X01",replace(lamp),{...lamp,oldPlacement:"reserved_destination",newPlacement:"attached",cover:"limited_replaced",minutes:4,complete:true});
 const half=replace(lamp,{interruptAt:"attach"});
 test("X02",half,{...lamp,oldPlacement:"reserved_destination",cover:"absent",minutes:3,complete:false});
 test("X03",replace(half),{...lamp,oldPlacement:"reserved_destination",newPlacement:"attached",cover:"limited_replaced",minutes:3,complete:true});
 test("X04",replace(lamp,{compatible:false}),{...lamp,minutes:1,complete:false});
 test("X05",replace(lamp,{interruptAt:"verify"}),{...lamp,oldPlacement:"reserved_destination",newPlacement:"attached",cover:"limited_replaced",minutes:3,complete:false});
 function hygiene(s,{access=true,fit=true,blocked=false,verifyInterrupted=false}={}){let out={...s,minutes:1,receipt:false};if(!access||!fit||s.paste<1||s.water<100)return out;out.minutes=3;if(blocked)return out;out.paste--;out.water-=100;out.activityCommitted=true;if(!verifyInterrupted){out.minutes++;out.receipt=true;}return out;}
 const hy={paste:2,water:150,activityCommitted:false,health:"unchanged"};
 test("H01",hygiene(hy),{paste:1,water:50,activityCommitted:true,health:"unchanged",minutes:4,receipt:true});test("H02",hygiene({...hy,water:50}),{...hy,water:50,minutes:1,receipt:false});test("H03",hygiene(hy,{fit:false}),{...hy,minutes:1,receipt:false});test("H04",hygiene(hy,{blocked:true}),{...hy,minutes:3,receipt:false});test("H05",hygiene(hy,{verifyInterrupted:true}),{paste:1,water:50,activityCommitted:true,health:"unchanged",minutes:3,receipt:false});
 function powered({mode,resource,balance,minutes,breakAt=null}){const m=contracts.power.newModes.find(x=>x.id===mode);assert(m,"mode");let left=balance,done=0;if(resource!==m.resource)return {left,done,debit:0};while(done<minutes&&(breakAt===null||done<breakAt)&&left>=m.costSubunitsPerMinute){left-=m.costSubunitsPerMinute;done++;}return {left,done,debit:balance-left};}
 test("E01",powered({mode:"U214-headlamp-B",resource:"electric_B",balance:8,minutes:5}),{left:3,done:5,debit:5});
 test("E02",powered({mode:"U214-headlamp-B",resource:"electric_A",balance:8,minutes:5}),{left:8,done:0,debit:0});
 test("E03",powered({mode:"U214-receiver-A",resource:"electric_A",balance:5,minutes:5}),{left:1,done:2,debit:4});
 test("E04",powered({mode:"U214-receiver-A",resource:"electric_A",balance:20,minutes:5,breakAt:2}),{left:16,done:2,debit:4});
 function receive({power,on,channel,signal,accessible,awake,known}){return power&&on&&channel&&signal&&accessible&&awake?[...new Set([...known,"claim_A"])]:known;}
 const rx={power:true,on:true,channel:true,signal:true,accessible:true,awake:true,known:[]};
 test("I01",receive(rx),["claim_A"]);test("I02",receive({...rx,awake:false}),[]);test("I03",receive({...rx,channel:false}),[]);test("I04",receive({...rx,known:["claim_A"]}),["claim_A"]);test("I05",receive({...rx,power:false}),[]);
 let sweep=0;
 for(const remaining of [0,1,2,4])for(const accessible of [false,true])for(const compatible of [false,true])for(const blocked of [false,true])for(const verifyInterrupted of [false,true]){const v=finite({...fs,remaining},{accessible,compatible,blocked,verifyInterrupted});assert(v.remaining>=0&&remaining-v.remaining===(accessible&&compatible&&!blocked&&remaining>0?1:0)&&v.otherDamage==="unchanged","finite sweep");sweep++;}
 for(const source of [0,1,5,8,120])for(const duration of [1,2,7])for(const breakAt of [null,0,1])for(const mode of contracts.power.newModes){const v=powered({mode:mode.id,resource:mode.resource,balance:source,minutes:duration,breakAt});assert(v.left>=0&&v.left+v.debit===source&&v.done<=duration&&v.debit===v.done*mode.costSubunitsPerMinute,"energy sweep");sweep++;}
 const previousSelected=[...u213.scope.selectedNewTaskVariants,"U207-T01","U207-T07"].sort(),newSelected=["U207-T03","U207-T04","U207-T06","U207-T08","U207-T12"],selectedTasks=[...previousSelected,...newSelected].sort();
 assert(new Set(selectedTasks).size===9,"task coverage");
 return {schemaVersion:"0.1",researchId:"U214",basisCommit:basis,sourcePins:pins,epistemic:"H",approved:false,enabled:false,scope:{sourceProfiles:185,priorU213:75,current:110,partitionTotal:185,templates:12,allTemplates:22,tiers,byTemplate:templates,canonicalDefinitions:443,unregisteredCandidates:16,legacyRulesUnresolved:31,legacyCellsUnresolved:1119,originalDurationNulls:36,newSelectedTaskVariants:newSelected,selectedTaskVariantsAcrossU210U213U214:selectedTasks,deferredTasks:["U207-T09","U207-T10","U207-T11"]},review,contracts,parentDelta:parentDeltaRecord,overlay:{parentPackage:{id:parent.packageId,pinKey:"package"},previous:["u212","u213"],indexes:review.map(x=>({id:x.id,template:x.template,sourcePointer:x.sourcePointer,parentPointer:x.parentPointer})),taskIndex:newSelected.map(x=>({id:x,pointer:"/contracts/"+x.replace("U207-","")})),packageBodyRebuilt:false,parentFileByteUnchanged:true,parentDeltaRecordedAt:"/parentDelta",disposition:"pinned supplementary layer; source field values and historical 43 tables unchanged; parent v0.3 byte-unchanged, 36-profile closed delta (6 in this layer) recorded at /parentDelta"},validation:{environment:"isolated JavaScript comparisons; native Node CLI not run yet",namedCases:cases.length,passed:cases.filter(x=>x.pass).length,propertySweep:sweep,results:cases,limitations:"finite counter/identity/quantity and receive-gate fixtures only; no actual scheduler, physical packing geometry, physical treatment, transaction/receipt idempotency, real devices, gameplay or people"}};
}
const inputs={};
for(const pin of pins){const b=fs.readFileSync(pin.path);const sha=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");if(sha!==pin.gitBlob)throw Error("source blob mismatch "+pin.path);inputs[pin.key]=JSON.parse(b);}
const result=build(inputs,pins,basis);
const bytes=JSON.stringify(result,null,2)+"\n";
if(process.argv.includes("--check")){if(fs.readFileSync("docs/research-data/u214-remaining-item-functional-contract-review-v0.1-2026-12-04.json","utf8")!==bytes)throw Error("reproduction mismatch");console.log(result.validation.passed+"/"+result.validation.namedCases+" named cases; "+result.validation.propertySweep+" property combinations; byte-identical");}else process.stdout.write(bytes);
