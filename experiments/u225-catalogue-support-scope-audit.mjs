// U225: deterministic static scope audit; no runtime approval.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
function build(s,pins,base){
 const must=(v,m)=>{if(!v)throw Error(m)},k=(kind,id)=>kind+"/"+id,ref=(key,pointer)=>({key,pointer}),index=(xs,fn)=>{const m=new Map();xs.forEach((x,i)=>{const id=fn(x);must(!m.has(id),"duplicate "+id);m.set(id,{x,i})});return m},counts=(xs,f)=>xs.reduce((o,x)=>(o[x[f]]=(o[x[f]]||0)+1,o),{});
 const p=s.parent,m=s.manifest,scope=s.scope,defs=index(p.tables.definitions,x=>k(x.value.kind,x.value.id)),review=index(m.records,x=>k(x.kind,x.id)),i13=index(s.u213.review,x=>x.id),i14=index(s.u214.review,x=>x.id),vehicles=index(s.u215.review,x=>x.id),facilities=index(s.u216.review,x=>x.id);
 must(defs.size===443&&scope.rows.length===443&&review.size===279&&i13.size+i14.size===185&&vehicles.size===39&&facilities.size===55,"source counts");
 const conditional={
 "midlayer.detachable-liner":"explicit compatible removable layer, no automatic thermal effect",
 "outerwear.field-shell":"narrow layer/repair comparison only",
 "leisure.book":"existing media/object and conditional repurposing; content not automatic",
 "paper-record.note":"existing T04 finite source-region comparison, no arbitrary yield",
 "paper-record.map":"actual readable map and observation reference; not omniscience",
 "signal.signal":"narrow signal role; exact device, input and receiver pending",
 "powered-storage.refrigerator":"physical representation only; power/capacity/active cooling deferred"};
 const special={
 "charging.charger":["operation_deferred","conversion/charging mode unselected; no automatic supply"],
 "charging.cable":["narrow_relation_only","explicit portable operation path, no universal charge path"],
 "charging.power-bank":["narrow_resource_only","stored energy, not generator or universal charger"],
 "communication.phone":["narrow_operation_only","selected external operation; charging/network service deferred"],
 "communication.radio":["operation_deferred","send/receive mode unselected; no receiver inheritance"],
 "light.lantern":["operation_deferred","exact energy/function mode unselected"],
 "cooking-energy.stove":["operation_deferred","cooking role; no space-heating authorization; selected heat and ignition contract needed"],
 "cooking-energy.fuel":["resource_only","finite typed resource; not an automatic heat source"],
 "maintenance.sewing":["operation_deferred","aggregate representation only; finite applications and sewing deferred"],
 "maintenance.supplies":["narrow_relation_only","selected T12 scope only; no generic repair"],
 "parts.common":["resource_only","finite explicit inputs, compatibility required"],
 "parts.specific":["narrow_relation_only","U218 selected tab/cover only; no implicit package unpacking"],
 "water-treatment.personal":["operation_deferred","exact device capabilities and inputs unknown; U220 no universal clearance"],
 "aid-kit.basic":["representation_only","explicit optional comparison; no treatment or default contents"],
 "storage-box.cooler":["representation_only","passive storage; no cooling rate or preservation guarantee"],
 "powered-storage.refrigerator":["operation_deferred","physical representation review only; active cooling, power and capacity deferred"],
 "paper-record.map":["narrow_reference_only","actual content and observation authority required"],
 "paper-record.note":["narrow_relation_only","selected finite source-region only"],
 "signal.signal":["operation_deferred","exact signaling device/input/receiver missing; no automatic rescue"],
 "outerwear.field-shell":["narrow_relation_only","selected slot/fit/repair scope only"],
 "midlayer.detachable-liner":["narrow_relation_only","exact selected detachable relation only"]};
 const tierMap={core_candidate:["core_representation_review","representation priority, not executable scope"],conditional_candidate:["defer_conditional","no default activation"],reference_only:["reference_only","no automatic asset or function"],background_only:["background_only","background or explicitly authored finite existing stock only; D24"],excluded_D24:["excluded_D24","historical definition retained, production excluded"],output_only_candidate:["output_only_review","explicit finite source and selected output only; no default spawn"]};
 const staticRows=scope.rows.map((r,i)=>{
  const id=k(r.kind,r.id),def=defs.get(id),q=review.get(id),tier=tierMap[r.proposedTier];must(def&&tier&&def.x.value.proposedTier===r.proposedTier&&r.adopted===false&&r.spawnEnabled===false,"definition "+id);must(!!q===["item_variant","vehicle_variant","facility"].includes(r.kind)&&(!q||q.x.tier===r.proposedTier),"review "+id);
  let [disposition,limit]=tier,detailRef=null,functionStatus="not_selected",reviewStatus=null;
  if(r.kind==="item_variant"){
   const a=i13.get(r.id),b=i14.get(r.id);must(!!a!==!!b,"item partition");const z=a||b;detailRef=ref(a?"u213":"u214","/review/"+z.i);reviewStatus=z.x.candidateStatus||z.x.status;
   if(r.proposedTier==="conditional_candidate"&&Object.hasOwn(conditional,r.id)){disposition="narrow_conditional_review";limit=conditional[r.id];}
   if(Object.hasOwn(special,r.id)){[functionStatus,limit]=special[r.id];}
  }else if(r.kind==="vehicle_variant"){
   const z=vehicles.get(r.id);must(z&&z.x.tier===r.proposedTier,"vehicle");detailRef=ref("u215","/review/"+z.i);reviewStatus=z.x.status;
   if(z.x.status==="selected_comparison_candidate"){disposition="core_configuration_review";functionStatus="narrow_configuration_only";limit="selected U215 configuration and typed mode only; actual assets, route, capacity and cost pending";}
   else if(z.x.status==="layout_only_propulsion_deferred"){disposition="layout_review_propulsion_deferred";functionStatus="operation_deferred";limit="layout comparison only; propulsion deferred";}
   else must(z.x.status==="conditional_unselected","vehicle status");
  }else if(r.kind==="facility"){
   const z=facilities.get(r.id);must(z&&z.x.tier===r.proposedTier,"facility");detailRef=ref("u216","/review/"+z.i);reviewStatus=z.x.status;if(r.proposedTier==="core_candidate"){disposition="core_context_review";limit="context and service requirements only; actual operator, assets, access and supply later";}
  }else if(["building_form","building_zone"].includes(r.kind)&&r.proposedTier==="core_candidate"){disposition="core_context_review";limit="abstract spatial role, not actual geometry or function";}
  return {key:id,kind:r.kind,id:r.id,sourceTier:r.proposedTier,priorScope:r.previousU139Scope,scopeRef:ref("scope","/rows/"+i),baseRef:ref("parent","/tables/definitions/"+def.i+"/value"),reviewRef:q?ref("manifest","/records/"+q.i):null,detailRef,reviewStatus,disposition,functionStatus,limit,approved:false,spawnEnabled:false,operationEnabled:false};
 });
 const selected=index(s.u216.selected,x=>x.service);
 const services=s.u216.services.map((x,i)=>{const q=selected.get(x.id);return {id:x.id,source:ref("u216","/services/"+i),candidate:q?ref("u216","/selected/"+q.i):null,disposition:q?"narrow_service_contract_review":"context_only_function_deferred",limit:q?"selected finite service contract only; no actual service":"context requirements only; no invented operation",approved:false,enabled:false}});
 const proposalsById={
 "fixture.sleep-surface":["abstract_role_review","existing rest/occupancy pools"],"fixture.work-surface":["abstract_role_review","existing task surface/space"],"fixture.storage":["abstract_role_review","existing storage/occupancy"],"fixture.door":["abstract_role_review","existing access boundary"],"fixture.window":["abstract_role_review","existing enclosure/light role"],"fixture.heating":["priority_configuration_gap","dedicated heat service; not cooking stove heating"],"fixture.cooling":["defer_specific_configuration","active cooling configuration pending"],"fixture.ventilation":["abstract_role_review","space/air context; no airflow simulation"],"fixture.cooking":["priority_configuration_gap","explicit compatible heat source and preparation role"],"fixture.sanitation":["abstract_role_review","sanitation context, water/access/equipment required"],"light.non-electric":["defer_specific_configuration","different finite light input; not selected"],"ignition.general":["priority_configuration_gap","explicit abstract ignition capability, no technique/procedure"],"maintenance.binding":["reuse_existing_role","existing tape/supplies; merge unless distinct role proven"],"power-source.portable":["defer_specific_configuration","storage versus conversion separate"],"hand-tool.cleaning":["reuse_existing_role","existing tool/cleaning supplies"],"thermal-device.portable":["priority_configuration_gap","dedicated portable thermal role and compatible finite input"]};
 const proposals=["fixtureProposals","portableProposals"].flatMap(table=>p.tables[table].map((row,i)=>{const v=row.value,q=proposalsById[v.proposalRef.id];must(q&&!defs.has(k(v.proposalRef.kind,v.proposalRef.id)),"proposal");return {kind:v.proposalRef.kind,id:v.proposalRef.id,source:ref("parent","/tables/"+table+"/"+i+"/value"),disposition:q[0],limit:q[1],registered:false,approved:false,spawnEnabled:false,enabled:false}}));
 const tasks=m.taskIndex.map((x,i)=>({id:x.id,source:ref("manifest","/taskIndex/"+i),candidate:x.candidate,disposition:x.candidate?"narrow_task_contract_review":"defer_care_plan",limit:x.candidate?"exact selected stages/participants only, no generic propagation":"selected care plan and authorized effect missing",approved:false,enabled:false}));
 const plans={
 "water.collect":["reuse_prior","u220","/policy","finite source and lot provenance; no rain=>potable"],
 "water.treat":["reuse_prior","u220","/methods","exact capability and applicability only; no universal clearance"],
 "water.store":["reuse_prior","u213","/contracts/liquid","container/lot capacity and actual transfer; no refill"],
 "fire.ignite":["priority_static_gap","parent","/tables/portableProposals","explicit selected abstract ignition role; no procedure"],
 "fire.heat":["bounded_contract_review","u224","/contracts/0","dedicated compatible heat context, no stove heating approval"],
 "fire.light":["reuse_prior","u214","/contracts/power","exact selected electrical mode only; others deferred"],
 "thermal.layer":["reuse_prior","u213","/contracts/wearable","slot/layer/fit/wetness only; effect pending"],
 "thermal.dry":["bounded_contract_review","u224","/contracts/1","explicit completion, same garment; rain end not dry"],
 "thermal.cool":["bounded_context_review","u216","/services","shade/rest and available thermal context; active cooling deferred"],
 "shelter.existing":["reuse_prior","u219","/policy","assessed usable zones, occupancy, independent hazards"],
 "shelter.portable":["bounded_contract_review","u224","/contracts/2","selected tent footprint and occupancy"],
 "shelter.relocate":["reuse_prior","u219","/policy","actual access and same actors/assets; destination capacity pending"],
 "food_acq.search":["bounded_context_review","u221","/rows","finite stock, discovery and transfer independent"],
 "food_acq.forage":["conditional_scenario_deferred","u221","/policy","D24 finite acquisition candidate; selected source and scenario required"],
 "food_acq.hunt":["conditional_scenario_deferred","u221","/policy","D24 finite acquisition candidate; no method or ecology model"],
 "food_acq.fish":["excluded_D24","u221","/policy","fishing/fisheries excluded in current scope"],
 "food_process.cook":["bounded_contract_review","u224","/contracts/3","actual compatible heat/vessel and finite lot, no generic safety"],
 "food_process.preserve":["defer_specific_method","u221","/policy","specific preservation support not selected"],
 "food_process.cold":["bounded_contract_review","u224","/contracts/4","storage/history, active fridge operation deferred"],
 "firstaid.assess":["bounded_context_review","u224","/contracts/6","observation and help request only; no diagnosis"],
 "firstaid.initial":["defer_care_plan","u214","/contracts/care","person/plan/tool/consent and authorized effect required"],
 "firstaid.evac":["bounded_context_review","u216","/selected","actual transport and receiving service; no invented treatment"],
 "hygiene.hands":["bounded_contract_review","u224","/contracts/5","purpose-authorized water and supplies, no universal clearance"],
 "hygiene.waste":["bounded_context_review","u221","/rows","finite placement and containment; no automatic deletion"],
 "hygiene.wound":["defer_care_plan","u214","/contracts/care","selected care plan and effect owner missing"],
 "navigation.orient":["bounded_context_review","u224","/contracts/7","readable map/observations, no automatically known route"],
 "navigation.detour":["bounded_contract_review","u224","/contracts/7","actual passage recheck"],
 "navigation.stay":["bounded_context_review","u221","/rows","conditional stay or relocate, no universal rule"],
 "tools.repair":["reuse_prior","u218","/components","exact components and tasks; no generic repair"],
 "tools.repurpose":["reuse_prior","u214","/contracts/T04","finite source/result lineage"],
 "tools.carry":["reuse_prior","u213","/contracts/carry","actual burden/capacity, not universal actor limit"],
 "communication.signal":["bounded_contract_review","u224","/contracts/8","emission/receipt/help independent; exact device pending"],
 "communication.report":["reuse_prior","u216","/selected","actual individual receipt, no global knowledge"],
 "communication.contact":["bounded_context_review","u221","/rows","actual counterpart and request; no guaranteed help"],
 "rest.sleep":["reuse_prior","u216","/selected","actual place/time/occupancy; no automatic full recovery"],
 "rest.pace":["bounded_contract_review","u224","/contracts/9","time and burden tradeoff"],
 "rest.stress":["reuse_prior","u222","/policy","observations and reflection separate; no automatic expertise"]};
 const old=index(s.u224.routes,x=>x.technique),techniques=s.u221.rows.map((x,i)=>{const q=plans[x.id],r=old.get(x.id);must(q&&r&&r.x.prior===x.status,"technique "+x.id);return {id:x.id,source:ref("u221","/rows/"+i),priorRoute:ref("u224","/routes/"+r.i),priorStatus:x.status,disposition:q[0],candidate:ref(q[1],q[2]),limit:q[3],approved:false,enabled:false}});
 must(proposals.length===16&&services.length===16&&tasks.length===12&&techniques.length===37&&Object.keys(plans).length===37,"aux counts");
 const summary={canonicalRows:staticRows.length,auxiliaryRows:81,totalRows:524,canonical:counts(staticRows,"disposition"),byKind:Object.fromEntries([...new Set(staticRows.map(x=>x.kind))].map(kind=>[kind,counts(staticRows.filter(x=>x.kind===kind),"disposition")])),services:counts(services,"disposition"),proposals:counts(proposals,"disposition"),tasks:counts(tasks,"disposition"),techniques:counts(techniques,"disposition")};
 const schemaMap=[
 ["scope/source",["ReviewPackage","SourcePin","ReviewRecord","FieldReview","Definition","EvidenceClaimAndReuse"],"typed ID/version/provenance, scope vs approval"],
 ["static configuration",["ItemProfile","QuantityAndMassProfile","AssemblyRepresentation","ResourcePortAndEndpoint","CompatibilityRelation","VehicleConfigurationAndLayout","FacilityAndServiceTemplate","TaskProposal"],"representation vs function, exact configuration, typed quantity, unknown vs unsupported"],
 ["runtime authority",["RunBinding","InitialManifest","AssetInstance","Lot","ResourceLedger","PlaceZoneServiceState","Actor","AccessAuthority","ActionDefinition","Job","Event","ReservationAndTransferReceipt","PartialOutputAndWIP"],"P3 actual finite world, P4/P5 actual authority and receipt"],
 ["knowledge/persistence",["Clock","Knowledge","RequestReceipt","CommitJournal","Cohort","SaveEnvelope"],"U222 cause/hint and U223 per-run knowledge; separate R09 profile progression"]
 ].map(([group,objects,requirement])=>({group,objects,requirement}));
 const gaps=[
 ["G01","bounded_candidate_not_frozen","U218 exact component, version, selected mass/compatibility and actual source binding"],
 ["G02","bounded_candidate_not_frozen","U218 typed resource scales; conversion/charging and unsupported modes deferred"],
 ["G03","bounded_candidate_not_frozen","U218 occupancy; actual geometry, access, mass/payload and atomic reservation later"],
 ["G04","bounded_candidate_not_frozen","U219 causes and durable authority, water lot/intake, U223 run isolation, actual transactions/save later"],
 ["G05","all_rows_dispositioned_proposal_approval_pending","Choose exact required fields and enabled capabilities; four priority unregistered roles, no automatic registration; user approval needed"],
 ["G06","blocking","Actual geographic source and reuse/redistribution rights, inherited rights counts not approval"],
 ["G07","blocking","Minimum environment/scenario and P1 R6 decision separate"]
 ].map(([id,status,remaining])=>({id,status,remaining}));
 return {schemaVersion:"0.1",researchId:"U225",basisCommit:base,status:"full_scope_disposition_proposal_not_approved_or_frozen",approved:false,enabled:false,pins,policy:{selection:"core is representation/context/configuration review, not launch scope; seven conditional narrow roles only; all disabled until exact selected configuration and approval",unknown:"absent, explicit null, ancestor null, unsupported and runtime-only distinct; no default safe/free/infinite",survival:"U219 hazards/U220 treatment guard/U222 inquiry/U223 isolation; unsupported effects and care remain deferred",scope:"no new canonical ID, physical DDL, world generation or product; D24-27/U21 maintained",next:"four priority roles and exact static fields; G06 rights and G07 minimum environment/scenario; P1 R6, P2-E last, P3 blocked"},staticRows,services,proposals,tasks,techniques,summary,schemaMap,gaps,preservation:{canonicalDefinitions:443,sourceRows:m.scope.baseRows,sourceTables:m.scope.baseTables,logicalObjects:s.dictionary.logicalObjects.length,logicalFields:s.dictionary.logicalObjects.reduce((n,x)=>n+x.fields.length,0),fieldPresence:counts(p.selectedFieldReview,"sourcePresence"),rights:p.legacyDatabaseAudit.rightsStatusCounts,originalDurationNulls:m.scope.originalDurationNulls,legacyRules:m.scope.legacyRulesUnresolved,legacyCells:m.scope.legacyCellsUnresolved,worldInstances:0,canonicalAdditions:0,physicalDDL:null,freeze:"blocked",P3:"blocked",P1R6:"blocked",U21:"frozen"}};
}
function audit(d,s){
 const out=[],canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",eq=(id,a,b)=>{const pass=canon(a)===canon(b);out.push({id,actual:a,expected:b,pass});if(!pass)throw Error(id+" "+canon(a)+" != "+canon(b));},ptr=r=>r.pointer.slice(1).split("/").reduce((o,k)=>o[k.replace(/~1/g,"/").replace(/~0/g,"~")],s[r.key]),R=id=>d.staticRows.find(x=>x.key===id),T=id=>d.techniques.find(x=>x.id===id);
 eq("canonical_count",d.staticRows.length,443);eq("typed_unique",new Set(d.staticRows.map(x=>x.key)).size,443);
 eq("canonical_lineage",d.staticRows.every(x=>{const a=ptr(x.baseRef),b=ptr(x.scopeRef);return a.kind===x.kind&&a.id===x.id&&a.proposedTier===x.sourceTier&&b.previousU139Scope===x.priorScope}),true);
 eq("direct_279",d.staticRows.filter(x=>x.reviewRef).length,279);eq("direct_lineage",d.staticRows.filter(x=>x.reviewRef).every(x=>ptr(x.reviewRef).id===x.id&&ptr(x.detailRef).id===x.id),true);
 eq("tiers_preserved",d.staticRows.reduce((o,x)=>(o[x.sourceTier]=(o[x.sourceTier]||0)+1,o),{}),s.scope.summary.tiers);
 eq("kind_counts",Object.fromEntries([...new Set(d.staticRows.map(x=>x.kind))].map(k=>[k,d.staticRows.filter(x=>x.kind===k).length])),Object.fromEntries(Object.entries(s.scope.summary.byKind).map(([k,v])=>[k,Object.values(v).reduce((a,b)=>a+b,0)])));
 eq("aux_81",d.services.length+d.proposals.length+d.tasks.length+d.techniques.length,81);eq("total_524",d.staticRows.length+d.summary.auxiliaryRows,524);
 eq("conditional_7",d.staticRows.filter(x=>x.disposition==="narrow_conditional_review").length,7);eq("conditional_88",d.staticRows.filter(x=>x.disposition==="defer_conditional").length,88);
 eq("vehicle_24",d.staticRows.filter(x=>x.disposition==="core_configuration_review").length,24);eq("hybrid_layout_2",d.staticRows.filter(x=>x.disposition==="layout_review_propulsion_deferred").map(x=>x.id).sort(),["vehicle.mpv-hev","vehicle.suv-hev"]);
 eq("output_no_spawn",d.staticRows.filter(x=>x.sourceTier==="output_only_candidate").every(x=>x.disposition==="output_only_review"&&!x.spawnEnabled),true);eq("D24_three",d.staticRows.filter(x=>x.disposition==="excluded_D24").length,3);
 eq("canonical_disabled",d.staticRows.every(x=>!x.approved&&!x.spawnEnabled&&!x.operationEnabled),true);
 eq("service_16",d.services.length,16);eq("service_10",d.services.filter(x=>x.candidate).length,10);eq("service_lineage",d.services.every(x=>ptr(x.source).id===x.id&&(!x.candidate||ptr(x.candidate).service===x.id)),true);
 eq("proposal_16",d.proposals.length,16);eq("no_registration",d.proposals.every(x=>!x.registered&&!R(x.kind+"/"+x.id)&&ptr(x.source).proposalRef.id===x.id),true);eq("priority_four",d.proposals.filter(x=>x.disposition==="priority_configuration_gap").map(x=>x.id).sort(),["fixture.cooking","fixture.heating","ignition.general","thermal-device.portable"]);
 eq("task_9_3",[d.tasks.filter(x=>x.candidate).length,d.tasks.filter(x=>!x.candidate).length],[9,3]);eq("task_lineage",d.tasks.every(x=>ptr(x.source).id===x.id),true);
 eq("technique_37",new Set(d.techniques.map(x=>x.id)).size,37);eq("technique_lineage",d.techniques.every(x=>ptr(x.source).id===x.id&&ptr(x.priorRoute).technique===x.id&&ptr(x.candidate)!==undefined),true);eq("no_unrouted",d.techniques.some(x=>x.disposition==="remaining_selection"),false);
 eq("fishing_excluded",T("food_acq.fish").disposition,"excluded_D24");eq("natural_acquisition",[T("food_acq.forage").disposition,T("food_acq.hunt").disposition],["conditional_scenario_deferred","conditional_scenario_deferred"]);eq("care_deferred",[T("firstaid.initial").disposition,T("hygiene.wound").disposition],["defer_care_plan","defer_care_plan"]);eq("water_guard",s.u220.methods.find(x=>x.id==="U220.boil").supported,["ordinary_microbial_A"]);
 for(const id of ["water-treatment.personal","powered-storage.refrigerator","cooking-energy.stove","charging.charger"])eq("deferred_"+id,R("item_variant/"+id).functionStatus,"operation_deferred");
 eq("all_aux_disabled",[...d.services,...d.proposals,...d.tasks,...d.techniques].every(x=>!x.approved&&!x.enabled),true);
 eq("schema_33",new Set(d.schemaMap.flatMap(x=>x.objects)).size,33);eq("schema_refs",d.schemaMap.flatMap(x=>x.objects).every(n=>s.dictionary.logicalObjects.some(x=>x.name===n)),true);eq("schema_289",d.preservation.logicalFields,289);
 eq("source_fields",d.preservation.fieldPresence,{present_candidate:312,explicit_null:47,absent:34});eq("rights",d.preservation.rights,{licensed:1,restricted:2,unknown:18});eq("legacy",[d.preservation.legacyRules,d.preservation.legacyCells,d.preservation.originalDurationNulls],[31,1119,36]);eq("source_tables_rows",[d.preservation.sourceTables,d.preservation.sourceRows],[43,1605]);
 eq("source_approval",s.manifest.approved,false);eq("freeze",[d.preservation.freeze,d.preservation.P3,d.preservation.P1R6],["blocked","blocked","blocked"]);eq("no_ddl_world",[d.preservation.physicalDDL,d.preservation.worldInstances,d.preservation.canonicalAdditions],[null,0,0]);eq("G05_open",d.gaps.find(x=>x.id==="G05").status,"all_rows_dispositioned_proposal_approval_pending");eq("G06_open",d.gaps.find(x=>x.id==="G06").status,"blocking");eq("feedback_boundary",[s.u222.researchId,s.u223.researchId],["U222","U223"]);
 return out;
}
const saved=JSON.parse(fs.readFileSync("docs/research-data/u225-catalogue-support-scope-disposition-v0.1-2026-12-04.json",'utf8'));const s={};for(const p of saved.pins){const b=fs.readFileSync(p.path);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),p.gitBlob,p.path);s[p.key]=JSON.parse(b);}const rebuilt=build(s,saved.pins,saved.basisCommit);const {validation,...expected}=saved;assert.deepEqual(rebuilt,expected);assert.deepEqual(audit(rebuilt,s),validation.results);console.log('U225 '+validation.passed+'/'+validation.checks+' static comparisons');
