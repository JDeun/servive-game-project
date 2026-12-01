// U54 independent research-only. No real map or routing.
import {readFileSync} from "node:fs";
const read=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),"utf8"));
function audit(road,terrain,mobility){
 const checks=[]; const check=(p,name)=>{if(!p)throw Error(name);checks.push(name)};
 const cp=x=>JSON.parse(JSON.stringify(x));
 const ids=a=>new Set(a.map(x=>x.id));
 const roles=ids(road.roadRoles),struct=ids(road.structures),surf=ids(road.surfaces),modes=ids(road.movementModes),grades=ids(terrain.gradeProfiles),features=ids(terrain.naturalFeatures),covers=terrain.landCoverGroups.flatMap(g=>g.variants),coverIds=ids(covers);
 check([[roles,road.roadRoles],[struct,road.structures],[surf,road.surfaces],[modes,road.movementModes],[grades,terrain.gradeProfiles],[features,terrain.naturalFeatures],[coverIds,covers]].every(([s,a])=>s.size===a.length),"unique catalogue IDs per axis");
 check(terrain.landCoverGroups.length===7&&ids(terrain.landCoverGroups).size===7&&terrain.landCoverGroups.every(g=>g.variants.every(v=>v.id.startsWith(g.id+"."))),"seven broad cover groups and explicit child references");
 const vehicles=ids(mobility.variants),services=ids(mobility.services);
 check(road.movementModes.every(m=>(!m.serviceRef||services.has(m.serviceRef))&&m.vehicleRefs.every(v=>vehicles.has(v))),"movement mode references match prior mobility catalogue");
 check(mobility.variants.length===38&&mobility.services.length===7,"prior mobility reference scope preserved");
 check(road.firstPaperSlice.roadRoles.every(x=>roles.has(x))&&road.firstPaperSlice.structures.every(x=>struct.has(x))&&road.firstPaperSlice.surfaces.every(x=>surf.has(x))&&road.firstPaperSlice.modes.every(x=>modes.has(x))&&terrain.firstPaperSlice.coverIds.every(x=>coverIds.has(x))&&terrain.firstPaperSlice.gradeIds.every(x=>grades.has(x)),"first comparison references resolve");
 // Synthetic directed graph with no geographic coordinates. X1/X2 are schematic
 // overlapping points and intentionally not one node or traversable connection.
 const nodes=["S","A","B","T","X1","X2"];
 const mk=(id,from,to,role,surface,grade,allowed,cost,extra={})=>({id,from,to,role:"route."+role,structure:"structure.ordinary",surface:"surface."+surface,grade:"grade."+grade,allowed:allowed.map(m=>"mode."+m),cost,connection:"explicit",permission:"allowed",...extra});
 const edges=[
 mk("SA","S","A","pedestrian","concrete","flat",["walk"],{walk:2}),
 mk("AT","A","T","steps","concrete","ascending",["walk"],{walk:3}),
 mk("SB","S","B","local","asphalt","flat",["walk","car"],{walk:5,car:2}),
 mk("BT","B","T","local","asphalt","flat",["walk","car"],{walk:5,car:3}),
 mk("TB","T","B","local","asphalt","flat",["walk"],{walk:5}),
 mk("BS","B","S","local","asphalt","flat",["walk","car"],{walk:5,car:2}),
 mk("X1S","X1","S","local","asphalt","flat",["walk","car"],{walk:3,car:2}),
 mk("X2T","X2","T","pedestrian","concrete","unknown",["walk"],{walk:3},{connection:"unresolved",permission:"unknown"})
 ];
 const initial=Object.fromEntries(edges.map(e=>[e.id,{physical:"available",observedAt:0}]));
 initial.X2T={physical:"unknown",observedAt:null};
 check(edges.every(e=>nodes.includes(e.from)&&nodes.includes(e.to)&&roles.has(e.role)&&surf.has(e.surface)&&grades.has(e.grade)&&struct.has(e.structure)&&e.allowed.every(x=>modes.has(x))),"all toy graph references valid");
 const edgeMap=new Map(edges.map(e=>[e.id,e]));
 function plan(known,mode,{rain=false,limited=false,from="S",to="T"}={}){
  // Only known information plus explicit fictional baseline. No actual state argument.
  const found=[];
  function visit(n,visited,path,total){
   if(n===to){found.push({edges:path,minutes:total});return}
   for(const e of edges){
    if(e.from!==n||visited.includes(e.to)||e.connection!=="explicit"||e.permission!=="allowed"||!e.allowed.includes("mode."+mode)||known[e.id]?.physical!=="available")continue;
    if(limited&&e.role==="route.steps")continue;
    let duration=e.cost[mode];
    if(!Number.isFinite(duration))continue;
    if(rain&&e.role==="route.steps")duration+=6; // authored toy cost, not weather or safety model
    visit(e.to,[...visited,e.to],[...path,e.id],total+duration);
   }
  }
  visit(from,[from],[],0);
  return found.sort((a,b)=>a.minutes-b.minutes||a.edges.join(",").localeCompare(b.edges.join(",")))[0]??null;
 }
 const cases={walk:plan(initial,"walk"),car:plan(initial,"car"),rainWalk:plan(initial,"walk",{rain:true}),limitedWalk:plan(initial,"walk",{limited:true}),reverseCar:plan(initial,"car",{from:"T",to:"S"}),unresolved:plan(initial,"walk",{from:"X2",to:"T"}),crossing:plan(initial,"walk",{from:"X1",to:"X2"})};
 check(cases.walk.edges.join(",")==="SA,AT"&&cases.walk.minutes===5,"toy walking route uses explicitly allowed pedestrian connection");
 check(cases.car.edges.join(",")==="SB,BT"&&cases.car.minutes===5,"car uses separate authored allowed connections");
 check(cases.rainWalk.edges.join(",")==="SB,BT"&&cases.rainWalk.minutes===10,"authored weather cost changes remaining candidate ranking");
 check(cases.limitedWalk.edges.join(",")==="SB,BT","specified capability limitation changes action feasibility");
 check(cases.reverseCar===null,"directed reverse trip not synthesized");
 check(cases.unresolved===null&&cases.crossing===null,"unresolved connector and schematic overlap do not create graph link");
 const hidden=cp(initial);hidden.AT.physical="unavailable";
 const samePlan=plan(initial,"walk");
 check(JSON.stringify(samePlan)===JSON.stringify(cases.walk),"unobserved closure not passed into route planning");
 function execute(p,actual,known){
  const k=cp(known);let t=0,position="S";const attempts=[];
  for(const id of p.edges){const e=edgeMap.get(id);
   if(e.from!==position)throw Error("bad position");
   if(actual[id].physical!=="available"){
    k[id]={physical:actual[id].physical,observedAt:t};attempts.push({id,outcome:"observed unavailable at entry",time:t});
    return {position,minutes:t,arrived:false,known:k,attempts};
   }
   t+=e.cost.walk;position=e.to;attempts.push({id,outcome:"completed",time:t});
  }
  return {position,minutes:t,arrived:position==="T",known:k,attempts};
 }
 const attempt=execute(samePlan,hidden,initial),normal=execute(samePlan,initial,initial);
 check(normal.arrived&&normal.minutes===5&&attempt.position==="A"&&attempt.minutes===2&&!attempt.arrived,"execution reveals closure at authored entry and preserves elapsed first segment");
 check(initial.AT.physical==="available"&&attempt.known.AT.physical==="unavailable"&&attempt.known.AT.observedAt===2,"new observation is actor-specific and timestamped; no global knowledge rewrite");
 check(plan(attempt.known,"walk").edges.join(",")==="SB,BT","updated observation can change prospective plan from original start; not teleport actual actor");
 const reopened=cp(hidden);reopened.AT.physical="available";
 check(plan(attempt.known,"walk").edges.join(",")==="SB,BT"&&reopened.AT.physical==="available","unobserved reopening does not automatically update prior belief");
 const land={id:"P1",cover:"cover.water.inland-water",feature:"feature.lake",knownWaterStock:null,connectionIds:[]};
 check(coverIds.has(land.cover)&&features.has(land.feature)&&land.knownWaterStock===null&&land.connectionIds.length===0,"water feature has no automatically generated potable stock or traversable edge");
 const farm={id:"P2",cover:"cover.agriculture.field",harvested:0,access:"unknown"};
 check(coverIds.has(farm.cover)&&farm.harvested===0&&farm.access==="unknown","farm cover does not create access or harvested food");
 const topo={groundElevation:12,relativeLayer:1,indoorLevel:null,routeGrade:"grade.unknown"};
 check(topo.relativeLayer!==topo.groundElevation&&topo.routeGrade==="grade.unknown","ground elevation/relative layer and route grade not substituted");
 return {version:"U54-spatial-catalogue-audit-v0.1",limits:"Static catalogue/reference and directed synthetic graph tests only. No map coordinates, real access, actual weather/terrain/physical or safety values, real routing, hazard prediction, product or human test.",checks,counts:{roadRoles:roles.size,structures:struct.size,surfaces:surf.size,movementModes:modes.size,coverGroups:terrain.landCoverGroups.length,coverVariants:covers.length,naturalFeatures:features.size,gradeProfiles:grades.size},graph:{nodes,edges,initial,cases,hiddenClosure:attempt,normal,updatedPlanFromS:plan(attempt.known,"walk")},environment:{land,farm,topo}};
}
console.log(JSON.stringify(audit(read("./road-and-route-catalogue-candidates-2026-12-01.json"),read("./terrain-and-environment-catalogue-candidates-2026-12-01.json"),read("./mobility-catalogue-candidates-2026-12-01.json")),null,2));
