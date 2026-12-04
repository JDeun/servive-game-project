// U216 isolated research, repo root: node experiments/u216-facility-service-and-emp-contract-review-lab.mjs --check
import fs from "node:fs";
import crypto from "node:crypto";
const pins=[
  {
    "key": "f",
    "path": "docs/research-data/p2-facility-fixture-and-distribution-draft-v0.1-2026-12-03.json",
    "gitBlob": "ba1284f1cbf167b9ba534e428e3a72044903ffc5"
  },
  {
    "key": "p",
    "path": "docs/research-data/p2-catalogue-review-package-v0.3-2026-12-04.json",
    "gitBlob": "7f75fdbffc6b184c69ccbf0cfb624022594dd968"
  },
  {
    "key": "e",
    "path": "docs/research-data/world-event-catalogue-v0.1-2026-12-03.json",
    "gitBlob": "bcb1b6cb0f24dc88c33e0e09b166ac4626607576"
  },
  {
    "key": "c",
    "path": "docs/research-data/world-event-execution-coverage-v0.2-2026-12-03.json",
    "gitBlob": "ba7b705a3a4fb3b990e122b62fcb2691376b3847"
  },
  {
    "key": "d",
    "path": "docs/research-data/p2-logical-field-dictionary-draft-v0.1-2026-12-03.json",
    "gitBlob": "b73b4780f1d5e1c5a4f9732e4ce6db161804c583"
  },
  {
    "key": "v",
    "path": "docs/research-data/u215-vehicle-configuration-contract-review-v0.1-2026-12-04.json",
    "gitBlob": "1930626df203ae5241c40982dcdd72ccd0abaa47"
  }
];
const basis="3f4dbb7bf430faefe20f5b8429055cc59353442b";
function build(input,pins,basis){
 const {f,p,e,c,d,v}=input,a=(x,m)=>{if(!x)throw Error(m)},eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const idx=(xs,key)=>new Map(xs.map((x,i)=>[key(x),{x,i}]));
 const fp=idx(p.tables.facilityProfiles,x=>x.value.facilityRef.id),fa=idx(p.tables.facilityActionRoutes,x=>x.value.definitionRef.id),sp=idx(p.tables.serviceRequirements,x=>x.value.id),sr=idx(p.tables.serviceActionRoutes,x=>x.value.sourceServiceRequirementRef),fx=idx(p.tables.fixtureProposals,x=>x.value.proposalRef.id),fr=idx(p.tables.fixtureActionRoutes,x=>x.value.proposalRef.id),def=idx(p.tables.definitions.filter(x=>x.value.kind==="facility"),x=>x.value.id);
 a(fp.size===55&&fa.size===55&&def.size===55&&sp.size===16&&sr.size===16&&fx.size===10&&fr.size===10&&f.facilityProfiles.length===55&&f.serviceRequirementProfiles.length===16&&f.fixtureProposals.length===10,"counts");
 a(p.tables.definitions.length===443&&v.scope.vehicles===39,"catalogue preserved");
 const services=f.serviceRequirementProfiles.map((x,i)=>{a(eq(x,sp.get(x.id).x.value)&&sr.has(x.id),"service "+x.id);return {id:x.id,sourcePointer:"/serviceRequirementProfiles/"+i,packagePointer:"/tables/serviceRequirements/"+sp.get(x.id).i+"/value",requires:x.requires,finiteInputs:x.finiteInputs,actualCapacity:null,actualRate:null,approved:false,enabled:false}});
 const fixtures=f.fixtureProposals.map((x,i)=>{const id=x.proposalRef.id;a(eq(x,fx.get(id).x.value)&&fr.has(id)&&!x.canonicalRegistration,"fixture "+id);return {id,sourcePointer:"/fixtureProposals/"+i,role:x.role,services:x.serviceRequirementRefs,requires:x.requirements,registration:"unregistered_candidate",actualConfiguration:null,approved:false,enabled:false}});
 const review=f.facilityProfiles.map((x,i)=>{const id=x.facilityRef.id,pp=fp.get(id),ar=fa.get(id);a(pp&&ar&&eq(x,pp.x.value)&&ar.x.value.inheritedTier===x.tier&&def.get(id).x.value.proposedTier===x.tier,"profile "+id);a(x.serviceRequirementRefs.every(id=>sp.has(id))&&x.fixtureProposalRefs.every(id=>fx.has(id)),"refs "+id);return {id,tier:x.tier,sourcePointer:"/facilityProfiles/"+i,packagePointer:"/tables/facilityProfiles/"+pp.i+"/value",actionRoutePointer:"/tables/facilityActionRoutes/"+ar.i+"/value",zoneCandidate:x.mainZoneCandidateRef,serviceRefs:x.serviceRequirementRefs,fixtureRefs:x.fixtureProposalRefs,roleLinks:x.roleLinks.length,supplyBridgeRefs:x.supplyBridgeRefs,vehicleInterfaceRefs:x.vehicleInterfaceRefs,reviewAxes:["place_and_zone","actual_installations","access_and_authority","function_specific_condition","stock_and_source_ledger","operator_and_service","individual_observation"],status:x.tier==="core_candidate"?"functional_contract_candidate":x.tier==="conditional_candidate"?"conditional_unselected":x.tier,actualWorldState:null,approved:false,enabled:false}});
 const tiers=review.reduce((o,x)=>(o[x.tier]=(o[x.tier]||0)+1,o),{});a(tiers.core_candidate===36&&tiers.conditional_candidate===16&&tiers.background_only===2&&tiers.reference_only===1,"tiers");
 const em=e.definitions.find(x=>x.id==="CON.emp_context"),ec=c.definitions.find(x=>x.id===em?.id);a(em?.effectRef==="context_only"&&ec?.status==="deferred_content","EMP source");
 const existing=["SVC.power_interruption","SVC.water_interruption","SVC.communication_interruption"].map(id=>{const x=e.definitions.find(x=>x.id===id);a(x?.effectRef==="service_constraint","service event");return id});
 const dictionaryNames=["FacilityAndServiceTemplate","PlaceZoneServiceState","AssetInstance","ResourceLedger","AccessAuthority","ReservationAndTransferReceipt","Job","Knowledge"];
 const mappings=d.logicalObjects.filter(x=>dictionaryNames.includes(x.name)).map(x=>({name:x.name,fields:x.fields.map(y=>y.name||y.field||y.id)}));a(mappings.length===8,"dict");
 const common={approved:false,enabled:false,epistemic:"H",noActualWorldInstance:true};
 const candidate=(id,facilities,service,contract)=>{for(const x of facilities)a(fp.has(x),"facility "+x);a(sp.has("service-requirements."+service),"service "+service);return {id,facilities,service:"service-requirements."+service,...contract,...common}};
 const selected=[
 candidate("U216.rest-pool",["facility.home","facility.hotel","facility.shelter"],"rest",{capacity:2,unit:"authored_rest_place",rule:"actual selected rest positions shared with storage occupancy; reserve then use; no guaranteed recovery; no automatic beds"}),
 candidate("U216.storage-pool",["facility.convenience","facility.warehouse","facility.distribution"],"storage",{capacity:8,unit:"fictional_slot",rule:"actual item IDs and ownership, placement only; no generation or replenishment; geometry/weight constraints remain independent"}),
 candidate("U216.water-allocation",["facility.shelter","facility.utility-service"],"water",{capacity:600,unit:"ml",commit:100,rule:"synthetic source plus actual compatible receiving vessel; source debit and receiver credit, no water quality/safety claim; no automatic water on reopening"}),
 candidate("U216.fuel-allocation",["facility.fuel-service"],"fuel",{vehicleContract:"U215",rule:"exact resource, equipment, access, allocated source, destination capacity; no conversion; retain source balance during outage"}),
 candidate("U216.charge-allocation",["facility.charge-service"],"charge",{vehicleContract:"U215",rule:"only previously allocated same-type fictional source; actual selected interface and service availability; no site to traction conversion assumed"}),
 candidate("U216.information-receipt",["facility.library","facility.civic","facility.bus-terminal"],"information",{rule:"actual published content and accessible medium, person-specific receipt; physical record remains independent of network service; no automatic knowledge"}),
 candidate("U216.parking",["facility.parking","facility.warehouse"],"parking",{capacity:2,unit:"fictional_vehicle_position",rule:"actual vehicle IDs and space/access; shared occupancy; no vehicle spawned by vacant position"}),
 candidate("U216.loan",["facility.bicycle-rental"],"loan",{rule:"same actual vehicle ID and authority; checkout/return require eligible operation and capacity; no automatic repair, charge or duplicate"}),
 candidate("U216.repair",["facility.repair","facility.workshop"],"repair",{rule:"exact compatible authorized task, available operator, actual finite input; no universal repair or effect"}),
 candidate("U216.transport",["facility.bus-stop","facility.bus-terminal","facility.rail-station","facility.ferry-terminal"],"transport",{rule:"actual transport service and operator/vehicle/route/seat/energy/authority; schedule is claim only; no service from station existence"})
 ];
 const emp={contextId:em.id,originalEffect:em.effectRef,originalStatus:ec.status,proposalStatus:"authored_fictional_consequence_contract_candidate_not_implemented",evidence:[{publisher:"US DOE",date:"2016-07-18",url:"https://www.energy.gov/oe/articles/understanding-risks-associated-electromagnetic-pulses",scope:"potential grid instability and equipment damage, general context only"},{publisher:"US DOE",date:"2019-03-26",url:"https://www.energy.gov/articles/president-trump-signs-executive-order-resilience-against-electromagnetic-pulses",scope:"general disruption, degradation and damage of technology and infrastructure"}],rules:["fixed authored fictional event may reference abstract local consequences; D27 macro history unchanged, D26 region binding unchanged","no real geographic impact, attack model, susceptibility ranking, field strength, radius, device class damage rate or weapon effects estimation","distinguish function support, intrinsic current state, external prerequisites, actual balance, access and observation","fictional authored per-instance/function state transitions, not blanket deletion; no class-specific real vulnerability assumptions","same event identity is applied once; independent outage, interruption, degraded, failed states; overlapping causes are tracked separately","recovery of supply does not repair damaged devices or refill storage; explicit selected recovery or repair and actual input needed","stored resources and physical asset IDs remain unless separately authored authorized losses; no inferred drain or destruction","civil service interruption uses existing service constraint concepts; actual device effect is new deferred P4/P5 candidate; preserve original coverage"],serviceContextRefs:existing,occurrenceProbability:null,damageProbabilities:null,realExposureModel:null,approved:false,enabled:false};
 const tests=[];function test(id,actual,expected){const pass=eq(actual,expected);tests.push({id,actual,expected,pass});a(pass,id+" "+JSON.stringify(actual))}
 // Explicit functional event fixture; arbitrary fictional device keys, not a physical model.
 const initial={devices:{d1:{id:"d1",support:true,condition:"normal",balance:5},d2:{id:"d2",support:true,condition:"normal",balance:3},d3:{id:"d3",support:true,condition:"normal",balance:4}},serviceCauses:{power:[],network:[]},applied:[],stock:10};
 function event(s,ev){if(s.applied.includes(ev.id))return s;const n=JSON.parse(JSON.stringify(s));for(const [id,state] of Object.entries(ev.changes||{})){a(n.devices[id]&&["normal","interrupted","degraded","failed"].includes(state),"bad authored state");n.devices[id].condition=state}for(const [service,cause] of ev.add||[]){a(n.serviceCauses[service],"bad service");if(!n.serviceCauses[service].includes(cause))n.serviceCauses[service].push(cause)}for(const [service,cause] of ev.remove||[]){a(n.serviceCauses[service],"bad recovery");n.serviceCauses[service]=n.serviceCauses[service].filter(x=>x!==cause)}n.applied.push(ev.id);return n}
 function avail(s,id,requires=[]){const x=s.devices[id];return x.support&&["normal","degraded"].includes(x.condition)&&x.balance>0&&requires.every(k=>s.serviceCauses[k].length===0)}
 const ev={id:"fictional-E1",changes:{d2:"failed",d3:"interrupted"},add:[["power","E1"],["network","E1"]]},hit=event(initial,ev);
 test("E01",Object.values(hit.devices).map(x=>x.condition),["normal","failed","interrupted"]);test("E02",Object.values(hit.devices).map(x=>x.balance),[5,3,4]);test("E03",hit.stock,10);test("E04",event(hit,ev),hit);test("E05",avail(hit,"d1"),true);test("E06",avail(hit,"d1",["network"]),false);test("E07",avail(hit,"d2"),false);test("E08",avail(hit,"d3"),false);
 const recovered=event(hit,{id:"fictional-R1",remove:[["power","E1"],["network","E1"]]});test("E09",avail(recovered,"d1",["network"]),true);test("E10",avail(recovered,"d2"),false);test("E11",avail(recovered,"d3"),false);
 const reset=event(recovered,{id:"fictional-R2",changes:{d3:"normal"}});test("E12",avail(reset,"d3"),true);
 const overlap=event(hit,{id:"ordinary-outage",add:[["power","other"]]}),one=event(overlap,{id:"restore-one",remove:[["power","E1"]]});test("E13",one.serviceCauses.power,["other"]);test("E14",avail(one,"d1",["power"]),false);
 test("E15",initial.devices.d2.condition,"normal");test("E16",Object.keys(reset.devices),["d1","d2","d3"]);
 function service({exists,support,operation,equipment,rights,operator,source,requiresOperator=true,requiresSource=true}){return !!(exists&&support&&operation&&equipment&&rights&&(!requiresOperator||operator)&&(!requiresSource||source))}
 const svc={exists:true,support:true,operation:true,equipment:true,rights:true,operator:true,source:true};
 test("S01",service(svc),true);for(const [i,k] of ["support","operation","equipment","rights","operator","source"].entries())test("S0"+(i+2),service({...svc,[k]:false}),false);test("S08",service({...svc,operator:false,source:false,requiresOperator:false,requiresSource:false}),true);
 function transfer(s,{units=3,stopAt=null,rights=true,operating=true,compatible=true}={}){let src=s.src,dst=s.dst,done=0,elapsed=0;if(!rights||!operating||!compatible)return {...s,done,elapsed};for(let i=0;i<units;i++){elapsed++;if(stopAt===i||src<100||dst+100>s.cap)break;src-=100;dst+=100;done++}return {...s,src,dst,done,elapsed}}
 const water={src:600,dst:200,cap:500};test("W01",transfer(water),{...water,src:300,dst:500,done:3,elapsed:3});test("W02",transfer(water,{stopAt:1}),{...water,src:500,dst:300,done:1,elapsed:2});test("W03",transfer(water,{operating:false}),{...water,done:0,elapsed:0});test("W04",transfer({...water,dst:450}),{...water,dst:450,done:0,elapsed:1});
 function reserve(s,id){return s.occupied.includes(id)||s.occupied.length>=s.capacity?s:{...s,occupied:[...s.occupied,id]}}
 const pool={capacity:2,occupied:["a"]};test("P01",reserve(pool,"b"),{capacity:2,occupied:["a","b"]});test("P02",reserve(pool,"a"),pool);const full=reserve(pool,"b");test("P03",reserve(full,"c"),full);
 function loan(s,action){if(action==="out"&&s.operating&&s.authorized&&s.state==="available")return {...s,state:"loaned"};if(action==="return"&&s.authorized&&s.room&&s.state==="loaned")return {...s,state:"available"};return s}
 const bike={id:"bike1",state:"available",condition:"worn",balance:0,operating:true,authorized:true,room:true};const out=loan(bike,"out");test("B01",out,{...bike,state:"loaned"});test("B02",loan(out,"out"),out);test("B03",loan(out,"return"),bike);test("B04",loan({...out,room:false},"return"),{...out,room:false});
 let sweep=0;for(const src of [0,50,100,250,600])for(const dst of [0,100,350,450,500])for(const stopAt of [null,0,1,2]){const x=transfer({src,dst,cap:500},{stopAt});a(x.src+x.dst===src+dst&&x.src>=0&&x.dst<=500&&x.dst-dst===100*x.done,"transfer conservation");sweep++}
 return {schemaVersion:"0.1",researchId:"U216",basisCommit:basis,sourcePins:pins,scope:{facilities:55,tiers,services:16,fixtureCandidates:10,supplyBridges:3,vehicleInterfaces:5,canonicalDefinitions:443,unregisteredCandidates:16,legacyRulesUnresolved:31,legacyCellsUnresolved:1119},review,services,fixtures,selected,emp,logicalMapping:mappings,overlay:{parentPackage:p.packageId,packageRebuilt:false,originalEventCoverageUnchanged:true,facilityIndex:review.map(x=>({id:x.id,sourcePointer:x.sourcePointer,packagePointer:x.packagePointer})),remaining:["actual facility/service layout/stock and finite source bindings","conditional 16 and unregistered fixture approval","full service/asset event integration P4/P5 and tests","native reproduction and DB-03 integration","geodata and reuse rights"]},validation:{environment:"isolated JS with pinned connector data; native CLI not executed",named:tests.length,passed:tests.filter(x=>x.pass).length,waterSweep:sweep,results:tests,limits:"authored synthetic state transitions only, no real EMP exposure, infrastructure dependency map, damage probabilities, physical measurements, actual scheduler, integrated save or product tests"}}
}
const inputs={};for(const p of pins){const b=fs.readFileSync(p.path);if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==p.gitBlob)throw Error("source blob mismatch "+p.path);inputs[p.key]=JSON.parse(b);}
const result=build(inputs,pins,basis),out=JSON.stringify(result,null,2)+"\n";if(process.argv.includes("--check")){if(fs.readFileSync("docs/research-data/u216-facility-service-and-emp-contract-review-v0.1-2026-12-04.json","utf8")!==out)throw Error("reproduction mismatch");console.log(result.validation.passed+"/"+result.validation.named+" named, "+result.validation.waterSweep+" conservation comparisons; byte-identical");}else process.stdout.write(out);
