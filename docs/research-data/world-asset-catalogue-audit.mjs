// U53 research-only structural catalogue audit.
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),"utf8"));
function audit(buildings,mobility,legacy,items){
 const checks=[];const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label)};
 const f=buildings.facilityGroups.flatMap(g=>g.facilities),fm=new Set(buildings.forms.map(x=>x.id)),zm=new Set(buildings.zones.map(x=>x.id)),fs=new Set(f.map(x=>x.id)),legacyIds=new Set(legacy.profiles.map(x=>x.id));
 const bm=new Set(mobility.bodies.map(x=>x.id)),pm=new Set(mobility.propulsion.map(x=>x.id)),vm=new Set(mobility.variants.map(x=>x.id)),sm=new Set(mobility.services.map(x=>x.id));
 const itemFamilies=new Set(items.categories.flatMap(c=>c.families.map(x=>x.id)));
 const itemVariants=items.categories.flatMap(c=>c.families.flatMap(x=>x.variants));
 check([ [fm,buildings.forms],[zm,buildings.zones],[fs,f],[bm,mobility.bodies],[pm,mobility.propulsion],[vm,mobility.variants],[sm,mobility.services] ].every(([s,a])=>s.size===a.length),"unique IDs in each catalogue");
 check(f.every(x=>zm.has(x.zoneCandidate)&&(!x.legacyProfile||legacyIds.has(x.legacyProfile))),"all facility references resolve");
 check([...legacyIds].every(x=>f.some(v=>v.legacyProfile===x))&&legacyIds.size===12,"all twelve previous qualitative facility profiles referenced");
 check(legacy.profiles.every(x=>x.families.every(id=>itemFamilies.has(id))),"all historical item-family references resolve in v0.3");
 check(itemVariants.length===167&&itemVariants.filter(x=>x.scope==="probe").length===20,"historical catalogue and probe count preserved");
 check(buildings.assemblies.every(x=>(x.formId===null||fm.has(x.formId))&&x.facilityIds.every(id=>fs.has(id))),"explicit example assemblies resolve");
 check(buildings.firstPaperSlice.forms.every(x=>fm.has(x))&&buildings.firstPaperSlice.facilities.every(x=>fs.has(x))&&mobility.firstPaperSlice.vehicleIds.every(x=>vm.has(x))&&mobility.firstPaperSlice.serviceIds.every(x=>sm.has(x)),"small comparison references resolve");
 check(mobility.variants.every(x=>bm.has(x.bodyId)&&pm.has(x.propulsionId)),"vehicle body and power references resolve");
 check(new Set(mobility.variants.map(v=>v.bodyId+"|"+v.propulsionId)).size===mobility.variants.length&&mobility.variants.length<bm.size*pm.size,"explicit combinations not Cartesian product");
 check(f.every(x=>x.scope==="later")&&mobility.variants.every(x=>x.scope==="later"),"all facilities and vehicles research-only");
 // Synthetic records with no real positions or facility inventory data.
 const b={id:"B1",formId:"form.mixed-use",facilities:[{id:"F1",def:"facility.home",zone:"Z1",state:"operating",owner:"A",assets:["X"]},{id:"F2",def:"facility.convenience",zone:"Z2",state:"closed",owner:"B",assets:["Y"]}],visible:{formId:"form.mixed-use",use:"not-confirmed"}};
 const before=JSON.parse(JSON.stringify(b));
 b.facilities[1].state="operating";
 check(b.formId===before.formId&&b.facilities[0].state===before.facilities[0].state,"one facility operation change does not change shell or neighbor");
 check(JSON.stringify(b.facilities.map(x=>x.assets))===JSON.stringify(before.facilities.map(x=>x.assets)),"operation update does not regenerate physical stock");
 const converted={id:"B2",formId:"form.institutional",facilities:[{id:"F3",def:"facility.school",state:"suspended",assets:["Z"]}]};
 converted.facilities.push({id:"F4",def:"facility.shelter",state:"planned",assets:[]});
 check(converted.facilities[1].state==="planned"&&converted.facilities[1].assets.length===0&&converted.facilities[0].assets[0]==="Z","new planned facility does not copy stock, grant service or change old assets");
 const visible=x=>JSON.stringify(x.visible);
 check(visible(b)===visible({...b,facilities:before.facilities}),"unobserved operating change not exposed by exterior view");
 check(buildings.assemblies.some(x=>x.formId===null&&x.facilityIds.includes("facility.bus-stop")),"open-air facility need not own a building");
 const lookup=(form,actualUse)=>({form:fm.has(form)?form:"form.other-unknown",use:fs.has(actualUse)?actualUse:"facility.unknown"});
 check(lookup("form.institutional",null).use==="facility.unknown","known structure does not establish current use");
 const vdef=id=>mobility.variants.find(x=>x.id===id);
 const ice=vdef("vehicle.suv-gasoline"),ev=vdef("vehicle.suv-bev"),sedan=vdef("vehicle.sedan-gasoline");
 check(ice.bodyId===ev.bodyId&&ice.propulsionId!==ev.propulsionId&&sedan.propulsionId===ice.propulsionId&&sedan.bodyId!==ice.bodyId,"body and energy independently classified");
 const vehicle={id:"V1",definitionId:ice.id,owner:"A",location:"L1",state:"unavailable",cargo:["X1"],passengers:[],energyKind:"toy-A",energy:2,optionalPowerOutput:false};
 const availableEnergy=(v,s)=>s.kind===v.energyKind&&s.operating&&s.access;
 check(!availableEnergy(vehicle,{kind:"toy-B",operating:true,access:true})&&!availableEnergy(vehicle,{kind:"toy-A",operating:false,access:true}),"fictional energy compatibility and actual supply status separate");
 check(vehicle.state==="unavailable"&&vehicle.energy===2,"positive stored energy does not imply vehicle operation");
 const service={id:"S1",type:"mobility.bus",state:"cancelled",assignedVehicleId:"V2"};
 const parkedBus={id:"V2",definitionId:"vehicle.bus-bev",state:"working",location:"L2",cargo:[]};
 check(parkedBus.state==="working"&&service.state==="cancelled","working vehicle does not guarantee scheduled service");
 check(!vehicle.optionalPowerOutput,"optional output not inferred from name or propulsion");
 const rename={...vehicle,label:"decorative alias"};
 check(rename.definitionId===vehicle.definitionId&&rename.energy===vehicle.energy&&rename.cargo===vehicle.cargo,"cosmetic name is not a new vehicle/stock");
 return {version:"U53-world-asset-catalogue-audit-v0.1",limits:"Static reference checks and synthetic state examples only; no product engine, real geography/indoor data, vehicle specifications, generation rates, safety estimates or participant validation.",checks,counts:{forms:fm.size,zoneTemplates:zm.size,facilityGroups:buildings.facilityGroups.length,facilityTemplates:fs.size,legacyProfiles:legacyIds.size,exampleAssemblies:buildings.assemblies.length,bodyProfiles:bm.size,propulsionProfiles:pm.size,vehicleVariants:vm.size,mobilityServices:sm.size,itemVariants:itemVariants.length},facilityGroups:buildings.facilityGroups.map(g=>({name:g.name,count:g.facilities.length})),examples:{before,after:b,converted,vehicle,service,parkedBus}};
}
console.log(JSON.stringify(audit(read("./building-facility-catalogue-candidates-2026-12-01.json"),read("./mobility-catalogue-candidates-2026-12-01.json"),read("./facility-distribution-candidates-2026-12-01.json"),read("./item-catalogue-candidates-v0.3-2026-12-01.json")),null,2));
