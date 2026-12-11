// U215, from repo root: node experiments/u215-vehicle-configuration-contract-review-lab.mjs --check
import fs from "node:fs";
import crypto from "node:crypto";
const pins=[
  {
    "key": "v",
    "path": "docs/research-data/p2-vehicle-functional-profile-draft-v0.1-2026-12-03.json",
    "gitBlob": "4757cc06e3d314ce1a587901c3d7178f5c9dbe2f"
  },
  {
    "key": "res",
    "path": "docs/research-data/p2-item-field-and-shared-resource-contract-v0.1-2026-12-03.json",
    "gitBlob": "02edce5c622601f1a107f1eb4c76c5eb0c0cddb8"
  },
  {
    "key": "parent",
    "path": "docs/research-data/p2-catalogue-review-package-v0.3-2026-12-04.json",
    "gitBlob": "7f75fdbffc6b184c69ccbf0cfb624022594dd968"
  },
  {
    "key": "dict",
    "path": "docs/research-data/p2-logical-field-dictionary-draft-v0.1-2026-12-03.json",
    "gitBlob": "b73b4780f1d5e1c5a4f9732e4ce6db161804c583"
  },
  {
    "key": "items",
    "path": "docs/research-data/u214-remaining-item-functional-contract-review-v0.1-2026-12-04.json",
    "gitBlob": "0ccd54d1f6b5f79e86b023a49c64f1acf6562593"
  }
];
const basis="95382e5851f753b272f2cc0658c352775fe40191";
function build(input,pins,basis){
 const {v,res,parent,dict,items}=input, a=(x,m)=>{if(!x)throw Error(m)}, eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const map=(arr,key)=>new Map(arr.map((x,i)=>[key(x),{x,i}]));
 const bs=map(v.bodyProfiles,x=>x.bodyId),ps=map(v.powerProfiles,x=>x.powertrainId),vs=map(parent.tables.vehicleProfiles,x=>x.value.vehicleId),rt=map(parent.tables.vehicleActionRoutes,x=>x.value.definitionRef.id),vb=map(res.resourceContract.vehicleBindings,x=>x.id),rp=map(res.resourceContract.powertrainProfiles,x=>x.id),defs=map(parent.tables.definitions.filter(x=>x.value.kind==="vehicle_variant"),x=>x.value.id);
 a(bs.size===19&&ps.size===9&&vs.size===39&&rt.size===39&&vb.size===39&&defs.size===39&&v.vehicleProfiles.length===39,"scope");
 a(parent.tables.definitions.length===443&&items.scope.partitionTotal===185&&v.representativeConfigurations.length===11&&v.representativeConfigurations.reduce((s,x)=>s+x.facts.length,0)===43&&v.sourceBoundaryNotes.length===4,"source facts");
 for(const [k,{x,i}] of bs)a(eq(x,parent.tables.vehicleBodies[i].value),"body "+k);
 for(const [k,{x,i}] of ps)a(eq(x,parent.tables.vehiclePowers[i].value)&&eq(x.resourceTypes,rp.get(k).x.resourceTypes)&&eq(x.portGroups,rp.get(k).x.portGroups),"power "+k);
 const l=(seats,grid,cargo,payload,operator,states)=>({seats,grid,cargoKg:cargo,payloadKg:payload,operator,states,approved:false});
 const layouts={"body.handcart":l(0,[6,4],70,70,"external",["loaded","unloaded"]),"body.bicycle":l(1,[2,2],12,120,"rider",["ride_ready","parked"]),"body.scooter":l(1,[2,3],15,120,"rider",["ride_ready","parked"]),"body.motorcycle":l(2,[3,2],20,200,"rider",["ride_ready","parked"]),"body.microcar":l(4,[4,2],60,380,"driver",["passenger"]),"body.sedan":l(5,[5,3],100,470,"driver",["passenger"]),"body.suv":l(5,[6,3],150,540,"driver",["passenger"]),"body.mpv":l(7,[6,3],180,680,"driver",["passenger_rows"]),"body.passenger-van":l(9,[6,4],200,900,"driver",["passenger_rows"]),"body.cargo-van":l(2,[8,5],500,750,"driver",["loading","cargo_secured"]),"body.light-truck":l(2,[8,5],600,850,"driver",["cab_and_bed"])};
 const m=(resource,port,cap,cost,mode,activity=false)=>({resource,port,capacity:cap,costPerMinute:cost,mode,actorActivityRequired:activity,actualBalance:null,externalOutput:"unselected",approved:false});
 const modes={"power.human":m(null,null,null,null,"activity",true),"power.assist-electric":m("vehicle_assist_electric","port.assist",12,1,"pedal_assist",true),"power.gasoline":m("vehicle_gasoline","port.gasoline",30,2,"propulsion"),"power.diesel":m("vehicle_diesel","port.diesel",36,2,"propulsion"),"power.lpg":m("vehicle_lpg","port.lpg",30,2,"propulsion"),"power.bev":m("vehicle_traction_electric","port.traction",40,2,"electric")};
 const review=[],configs=[];
 for(const [i,p] of v.vehicleProfiles.entries()){
  const id=p.vehicleId,b=bs.get(p.bodyId),w=ps.get(p.propulsionId),q=vb.get(id),route=rt.get(id),par=vs.get(id);a(b&&w&&q&&route&&par&&eq(p,par.x.value),"profile "+id);
  a(q.x.bodyId===p.bodyId&&q.x.propulsionId===p.propulsionId&&q.x.tier===p.tier&&defs.get(id).x.value.proposedTier===p.tier&&route.x.value.inheritedTier===p.tier,"binding "+id);
  a(eq(route.x.value.resourceTypeRefs,w.x.resourceTypes)&&eq(route.x.value.portGroupRefs,w.x.portGroups),"route "+id);
  a(p.approved===false&&p.spawnEnabled===false&&Object.values(p.capacityAndConsumption).slice(1).every(x=>x===null),"original "+id);
  const row={id,tier:p.tier,bodyId:p.bodyId,powerId:p.propulsionId,sourcePointer:"/vehicleProfiles/"+i,parentPointer:"/tables/vehicleProfiles/"+par.i+"/value",bodyPointer:"/bodyProfiles/"+b.i,powerPointer:"/powerProfiles/"+w.i,bindingPointer:"/resourceContract/vehicleBindings/"+q.i,routePointer:"/tables/vehicleActionRoutes/"+route.i+"/value",representativeRefs:p.representativeConfigurationRefs,reviewAxes:["configuration_layout","seat_cargo_payload","condition_access","typed_energy_or_activity","partial_travel","parking_storage_rest","service_supply"],configurationRef:null,status:"conditional_unselected",approved:false,enabled:false};
  if(p.tier==="core_candidate"){
   a(layouts[p.bodyId],"layout missing "+id);const layout={...layouts[p.bodyId],states:[...layouts[p.bodyId].states]};let mode=modes[p.propulsionId]?{...modes[p.propulsionId]}:null;
   if(id==="vehicle.sedan-hev"){a(v.representativeConfigurations.find(x=>x.id==="U205-R03")?.facts.some(f=>f.field==="propulsionFuel"&&f.value==="gasoline"),"HEV reference");mode={...m("vehicle_gasoline","port.gasoline",30,1,"hybrid_propulsion"),basis:"R03 fuel identity only; no general HEV fuel or efficiency inheritance"};}
   if(id==="vehicle.microcar-bev")layout.states.push("rear_fold","parked_rest");
   if(id==="vehicle.bicycle-folding-human")layout.states.push("folded_cargo");
   if(mode?.resource){const resource=res.resourceContract.resources.find(x=>x.id===mode.resource);a(resource&&res.resourceContract.ports.find(x=>x.id===mode.port)?.resourceType===mode.resource,"typed port");mode.unit=resource.unit;}
   const configId="U215.configuration."+id.slice(8)+".A";
   configs.push({id:configId,vehicleRef:id,sourcePointer:row.sourcePointer,layout,propulsion:mode,scope:"exact named fictional candidate, not default inheritance or actual specification",actualManifest:null,actualSource:null,status:mode?"comparison_candidate":"layout_only_propulsion_deferred",approved:false,enabled:false});row.configurationRef=configId;row.status=mode?"selected_comparison_candidate":"layout_only_propulsion_deferred";
  }
  review.push(row);
 }
 a(review.filter(x=>x.tier==="core_candidate").length===26&&review.filter(x=>x.tier==="conditional_candidate").length===13&&configs.filter(x=>x.propulsion).length===24,"selection");
 const cfg=id=>{const x=configs.find(x=>x.vehicleRef===id);a(x,"config "+id);return x};
 const states={passenger:{seats:["driver","front","rear1","rear2"],cargoCells:8,restCells:0,driver:true},rear_fold:{seats:["driver","front"],cargoCells:14,restCells:0,driver:true},parked_rest:{seats:[],cargoCells:8,restCells:6,restPlaces:1,driver:false}};
 const relations={layout:{config:cfg("vehicle.microcar-bev").id,reference:"U205-R01 fold support and 4-seat base only",states,rule:"same shared compartment; actual occupants/cargo/rest occupancy must fit; no safety or recovery guarantee",approved:false},folding:{config:cfg("vehicle.bicycle-folding-human").id,massKg:12,foldedGrid:[2,2],rule:"H footprint; same ID; no rider before folding; contained cannot move as vehicle; unload then unfold",approved:false},supply:{resources:["vehicle_gasoline","vehicle_diesel","vehicle_lpg","vehicle_traction_electric"].map(resource=>({resource,unit:res.resourceContract.resources.find(x=>x.id===resource).unit,amount:2,minutes:1,loss:0})),rule:"same typed actual allocated source to destination; finite ledger and rights, operational equipment, no generic site conversion. preserve partial commit.",approved:false},aux:{config:cfg("vehicle.suv-bev").id,reference:"R04 listed V2L only for representative trim",resource:"vehicle_traction_electric",costPerMinute:1,rule:"stationary, explicit working interface and rights; same traction ledger, only auxiliary availability; no destination credit/conversion/physical output specification",approved:false},travel:{fixtureMinutes:5,rule:"route-specific time; fictional fixture only; actual driver/operation/route/rights/capacity and typed source; prior progress and debits persist, no arrival until completion; public candidate cannot leak hidden truth",approved:false}};
 const serviceInterfaces=parent.tables.vehicleInterfaces.map((x,i)=>({id:x.value.id,pointer:"/tables/vehicleInterfaces/"+i+"/value",requirements:x.value.requirements,approved:false}));a(serviceInterfaces.length===5,"interfaces");
 const names=["VehicleConfigurationAndLayout","AssetInstance","ResourceLedger","AccessAuthority","ReservationAndTransferReceipt","PlaceZoneServiceState","Job","Knowledge"];
 const mapping=dict.logicalObjects.filter(x=>names.includes(x.name)).map(x=>({name:x.name,fields:x.fields.map(f=>f.name||f.field||f.id)}));a(mapping.length===8,"dict");
 const tests=[];function test(id,actual,expected){const pass=eq(actual,expected);tests.push({id,actual,expected,pass});a(pass,id+" "+JSON.stringify(actual));}
 function change(s,next){const d=states[next];return !d||!s.parked||!s.access||s.occupants.some(x=>!d.seats.includes(x.seat))||s.cargo>d.cargoCells||s.rest>d.restCells?s:{...s,layout:next}}
 const car={id:"car1",parked:true,access:true,layout:"passenger",occupants:[{id:"a",seat:"driver"},{id:"b",seat:"rear1"}],cargo:4,rest:0};
 test("L01",change(car,"rear_fold"),car);const front={...car,occupants:[car.occupants[0]]};test("L02",change(front,"rear_fold"),{...front,layout:"rear_fold"});const loaded={...front,layout:"rear_fold",cargo:12};test("L03",change(loaded,"passenger"),loaded);test("L04",change(front,"parked_rest"),front);const empty={...front,occupants:[]};test("L05",change(empty,"parked_rest"),{...empty,layout:"parked_rest"});test("L06",change({...empty,parked:false},"parked_rest"),{...empty,parked:false});
 function deficit(s){return {cargo:Math.max(0,s.cargo-s.limit),payload:Math.max(0,s.people+s.carried+s.cargo-s.payload),cells:Math.max(0,s.cells-s.usable),seats:s.disabled}}
 const cap={cargo:60,limit:60,people:260,carried:30,payload:380,cells:8,usable:8,disabled:0};test("C01",deficit(cap),{cargo:0,payload:0,cells:0,seats:0});test("C02",deficit({...cap,limit:50,payload:330,usable:6,disabled:1}),{cargo:10,payload:20,cells:2,seats:1});test("C03",deficit({...cap,cargo:40,limit:50,payload:330,cells:6,usable:6}),{cargo:0,payload:0,cells:0,seats:0});
 function treeMass(ns,root){const by=new Map(ns.map(x=>[x.id,x]));a(by.size===ns.length,"duplicate");const seen=new Set();function walk(id){a(by.has(id)&&!seen.has(id),"cycle");seen.add(id);return by.get(id).mass+ns.filter(x=>x.parent===id).reduce((s,x)=>s+walk(x.id),0)}return walk(root)}
 test("C04",treeMass([{id:"bag",parent:null,mass:1},{id:"box",parent:"bag",mass:2},{id:"food",parent:"box",mass:3}],"bag"),6);let cyc=false;try{treeMass([{id:"a",parent:"b",mass:1},{id:"b",parent:"a",mass:1}],"a")}catch{cyc=true}test("C05",cyc,true);
 function fold(s,op){if(op==="fold"&&s.mode==="ready"&&!s.rider&&!s.parent)return {...s,mode:"folded"};if(op==="load"&&s.mode==="folded"&&!s.parent&&s.access&&s.room)return {...s,parent:"car1"};if(op==="unload"&&s.parent==="car1"&&s.access)return {...s,parent:null};if(op==="unfold"&&s.mode==="folded"&&!s.parent&&s.access)return {...s,mode:"ready"};return s}
 const bike={id:"bike1",mode:"ready",rider:false,parent:null,access:true,room:true},inside=fold(fold(bike,"fold"),"load");test("B01",inside,{...bike,mode:"folded",parent:"car1"});test("B02",fold(inside,"unfold"),inside);test("B03",fold(fold(inside,"unload"),"unfold"),bike);test("B04",fold({...bike,rider:true},"fold"),{...bike,rider:true});
 function travel(s,{minutes=5,breakAt=null,route=true,rights=true,working=true,activity=true,capacity=true,driver=true,resource=s.resource}={}){
  const m=cfg(s.vehicleRef).propulsion;if(!m||!route||!rights||!working||!activity||!capacity||!driver||s.folded||s.inCargo||m.resource!==resource)return {...s,elapsed:0,stop:"blocked"};
  a(s.progress>=0&&s.progress<=minutes,"progress");if(m.resource)a(Number.isInteger(s.balance)&&s.balance>=0&&s.balance<=m.capacity,"balance");
  let done=s.progress,left=s.balance,elapsed=0;
  while(done<minutes){let stop=null;if(breakAt!==null&&elapsed>=breakAt)stop="interrupted";else if(m.resource&&left<m.costPerMinute)stop="depleted";if(stop)return {...s,balance:left,progress:done,elapsed,location:done>0?"in_transit":s.location,stop};if(m.resource)left-=m.costPerMinute;done++;elapsed++}
  return {...s,balance:left,progress:done,elapsed,location:"destination",stop:"completed"}
 }
 const start={vehicleRef:"vehicle.microcar-bev",resource:"vehicle_traction_electric",balance:15,progress:0,location:"origin",folded:false,inCargo:false};
 test("T01",travel(start),{...start,balance:5,progress:5,elapsed:5,location:"destination",stop:"completed"});const mid=travel(start,{breakAt:2});test("T02",mid,{...start,balance:11,progress:2,elapsed:2,location:"in_transit",stop:"interrupted"});test("T03",travel(mid),{...mid,balance:5,progress:5,elapsed:3,location:"destination",stop:"completed"});test("T04",travel({...start,balance:3}),{...start,balance:1,progress:1,elapsed:1,location:"in_transit",stop:"depleted"});
 for(const [id,opt] of [["T05",{rights:false}],["T06",{resource:"portable_electric"}],["T08",{driver:false}],["T11",{capacity:false}],["T12",{route:false}]])test(id,travel(start,opt),{...start,elapsed:0,stop:"blocked"});
 const hybrid={...start,vehicleRef:"vehicle.suv-hev"};test("T07",travel(hybrid),{...hybrid,elapsed:0,stop:"blocked"});
 const human={...start,vehicleRef:"vehicle.bicycle-human",resource:null,balance:null};test("T09",travel(human),{...human,progress:5,elapsed:5,location:"destination",stop:"completed"});test("T10",travel({...human,folded:true}),{...human,folded:true,elapsed:0,stop:"blocked"});
 function supply(s,{units=3,interruptAt=null,access=true,operating=true,compatible=true,parked=true}={}){let source=s.source,dest=s.dest,done=0,elapsed=0;if(!access||!operating||!compatible||!parked||s.srcType!==s.dstType||!relations.supply.resources.some(x=>x.resource===s.srcType))return {...s,done,elapsed,stop:"blocked"};for(let i=0;i<units;i++){elapsed++;if(interruptAt===i)return {...s,source,dest,done,elapsed,stop:"interrupted"};if(source<2||dest+2>s.capacity)return {...s,source,dest,done,elapsed,stop:"capacity_or_source"};source-=2;dest+=2;done++}return {...s,source,dest,done,elapsed,stop:"completed"}}
 const fuel={srcType:"vehicle_gasoline",dstType:"vehicle_gasoline",source:7,dest:24,capacity:30};
 test("F01",supply(fuel),{...fuel,source:1,dest:30,done:3,elapsed:3,stop:"completed"});test("F02",supply({...fuel,source:3}),{...fuel,source:1,dest:26,done:1,elapsed:2,stop:"capacity_or_source"});test("F03",supply({...fuel,dest:29}),{...fuel,dest:29,done:0,elapsed:1,stop:"capacity_or_source"});test("F04",supply(fuel,{interruptAt:1}),{...fuel,source:5,dest:26,done:1,elapsed:2,stop:"interrupted"});test("F05",supply({...fuel,srcType:"cooking_fuel_group"}),{...fuel,srcType:"cooking_fuel_group",done:0,elapsed:0,stop:"blocked"});test("F06",supply(fuel,{operating:false}),{...fuel,done:0,elapsed:0,stop:"blocked"});
 const electric={srcType:"vehicle_traction_electric",dstType:"vehicle_traction_electric",source:10,dest:38,capacity:40};test("F07",supply(electric),{...electric,source:8,dest:40,done:1,elapsed:2,stop:"capacity_or_source"});test("F08",supply({...electric,srcType:"site_electric"}),{...electric,srcType:"site_electric",done:0,elapsed:0,stop:"blocked"});
 function aux(s,n,{parked=true,interfacePresent=true,rights=true}={}){if(s.vehicleRef!=="vehicle.suv-bev"||!parked||!interfacePresent||!rights||s.resource!=="vehicle_traction_electric")return {...s,operatingMinutes:0};const used=Math.min(s.balance,n);return {...s,balance:s.balance-used,operatingMinutes:used}}
 const suv={...start,vehicleRef:"vehicle.suv-bev",balance:10};test("A01",aux(suv,3),{...suv,balance:7,operatingMinutes:3});test("A02",travel(aux(suv,3)),{...suv,balance:1,operatingMinutes:3,progress:3,location:"in_transit",elapsed:3,stop:"depleted"});test("A03",aux(start,3),{...start,operatingMinutes:0});test("A04",aux(suv,3,{interfacePresent:false}),{...suv,operatingMinutes:0});
 function functions(s){return {move:s.permission&&s.propulsion&&s.driver&&s.route,unload:s.permission&&s.cargoAccess,rest:s.permission&&s.parked&&s.restConfigured&&s.restVacant&&s.environment,service:s.permission&&s.equipment&&s.operator&&s.inputs}}
 const fn={permission:true,propulsion:false,driver:true,route:true,cargoAccess:true,parked:true,restConfigured:false,restVacant:true,environment:true,equipment:true,operator:false,inputs:true};test("S01",functions(fn),{move:false,unload:true,rest:false,service:false});test("S02",functions({...fn,restConfigured:true}),{move:false,unload:true,rest:true,service:false});test("S03",functions({...fn,permission:false}),{move:false,unload:false,rest:false,service:false});
 let travelSweep=0,supplySweep=0;
 for(const balance of [0,1,2,5,10,20,40])for(const minutes of [1,3,5])for(const breakAt of [null,0,1,3]){const x=travel({...start,balance},{minutes,breakAt});a(x.balance>=0&&x.balance+2*x.elapsed===balance&&x.progress===x.elapsed&&(x.location==="destination")===(x.progress===minutes),"travel conservation");travelSweep++}
 for(const source of [0,1,2,3,6,10])for(const dest of [0,25,28,29,30])for(const interruptAt of [null,0,1,2]){const x=supply({...fuel,source,dest},{interruptAt});a(x.source+x.dest===source+dest&&x.source>=0&&x.dest<=30&&x.dest-dest===2*x.done,"supply conservation");supplySweep++}
 return {schemaVersion:"0.1",researchId:"U215",basisCommit:basis,sourcePins:pins,epistemic:"H",approved:false,enabled:false,scope:{vehicles:39,bodies:19,powers:9,core:26,conditional:13,selectedLayoutCandidates:26,selectedPropulsionCandidates:24,deferredCorePropulsion:2,representativeConfigurations:11,publishedClaims:43,referenceLinkedVariants:8,canonicalDefinitions:443,unregisteredCandidates:16,legacyRulesUnresolved:31,legacyCellsUnresolved:1119},review,layouts,configs,relations,layoutSemantics:"all kg/grid/seats are authored gameplay comparison candidates only; payload includes occupants and carried trees plus distinct cargo, excludes baseline vehicle body, installed equipment and abstract propulsion mass; external cart operator excluded. Exact configuration binding, no universal inheritance or conversion of physical specifications; actual occupancy and geometry/rights pending",powerSemantics:"capacity and demand in separate typed fictional units per selected operating minute; no physical units or range conversion; no auto fallback, refill, charge, or real-world performance; actual balance unknown",serviceInterfaces,fieldOwnership:v.fieldOwnership.map((x,i)=>({field:x.field,owner:x.owner,sourcePointer:"/fieldOwnership/"+i})),logicalMapping:mapping,overlay:{parentPackageId:parent.packageId,status:"supplementary pinned review layer; package body unchanged",vehicleIndex:review.map(x=>({id:x.id,sourcePointer:x.sourcePointer,parentPointer:x.parentPointer,configurationRef:x.configurationRef})),sourceConflictsPreserved:v.sourceBoundaryNotes.map((x,i)=>({id:x.id,pointer:"/sourceBoundaryNotes/"+i})),packageRebuilt:false,remaining:["conditional13 and two core hybrid modes","actual route costs and geometry/occupancy; field authority and transactions","specific rest/repair/aux conversion; facility services and actual rights","approved integration and native reproduction"]},validation:{environment:"isolated JS with pinned connector data; native CLI not run",namedCases:tests.length,passed:tests.filter(x=>x.pass).length,travelSweep,supplySweep,results:tests,limits:"fixture arithmetic and state comparisons only; no actual world/route/geometry/scheduler/transaction/durable save/vehicle measurement/human testing"}}
}
const inputs={};
for(const p of pins){const b=fs.readFileSync(p.path);if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==p.gitBlob)throw Error("source blob mismatch "+p.path);inputs[p.key]=JSON.parse(b);}
const result=build(inputs,pins,basis),out=JSON.stringify(result,null,2)+"\n";
if(process.argv.includes("--check")){if(fs.readFileSync("docs/research-data/u215-vehicle-configuration-contract-review-v0.1-2026-12-04.json","utf8")!==out)throw Error("reproduction mismatch");console.log(result.validation.passed+"/"+result.validation.namedCases+" cases; "+(result.validation.travelSweep+result.validation.supplySweep)+" conservation comparisons; byte-identical");}else process.stdout.write(out);
