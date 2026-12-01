// U55 research-only; public classification columns and synthetic cases, not a real-map converter.
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),"utf8"));
function audit(r,cats){
 const checks=[];const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label)};
 const [b,road,terrain]=cats;
 const ids=a=>new Set(a.map(x=>x.id)),forms=ids(b.forms),fac=ids(b.facilityGroups.flatMap(g=>g.facilities)),roles=ids(road.roadRoles),surf=ids(road.surfaces),cover=ids(terrain.landCoverGroups.flatMap(g=>g.variants));
 const entries=r.sourceSchema.classColumns, mapped=entries.filter(x=>x.target!==null),review=entries.filter(x=>x.target===null);
 check(entries.length===41&&new Set(entries.map(x=>x.sourceLabel)).size===41,"41 public statistics classification columns transcribed uniquely");
 check(mapped.every(x=>cover.has(x.target)&&x.status==="coarse-candidate")&&review.every(x=>x.status==="review"),"explicit coarse mappings and review entries preserve source names");
 check(mapped.length+review.length===41,"source schema partition");
 check(Object.values(r.buildingForm).every(x=>forms.has(x))&&[r.currentUse,r.shop,r.amenity].every(m=>Object.values(m).every(x=>fac.has(x)))&&Object.values(r.highway).every(x=>roles.has(x))&&Object.values(r.surface).every(x=>surf.has(x)),"all crosswalk targets resolve in existing catalogues");
 const fixture=[
 {id:"synthetic:B1",tags:{building:"yes"}},
 {id:"synthetic:B2",tags:{building:"residential"}},
 {id:"synthetic:B3",tags:{building:"apartments"}},
 {id:"synthetic:B4",tags:{building:"warehouse","building:use":"residential"}},
 {id:"synthetic:B5",tags:{building:"hospital"}},
 {id:"synthetic:F1",tags:{shop:"convenience"}},
 {id:"synthetic:F2",tags:{shop:"supermarket"}},
 {id:"synthetic:F3",tags:{shop:"unsupported-example"}},
 {id:"synthetic:F4",tags:{shop:"convenience",amenity:"restaurant"}},
 {id:"synthetic:R1",tags:{highway:"residential",surface:"asphalt"}},
 {id:"synthetic:R2",tags:{highway:"footway",oneway:"yes",access:"private"}},
 {id:"synthetic:R3",tags:{highway:"unsupported-example",surface:"unsupported-example"}}
 ];
 function convert(x){
  const t=x.tags;const formsCandidate=t.building===undefined?null:(r.buildingForm[t.building]??"form.other-unknown");
  const evidence=[["building:use",r.currentUse],["shop",r.shop],["amenity",r.amenity]].filter(([key])=>t[key]!==undefined).map(([key,map])=>({key,value:t[key],candidate:map[t[key]]??null}));
  const possible=[...new Set(evidence.map(e=>e.candidate).filter(Boolean))];
  const facilityStatus=evidence.length===0?"no-current-use-evidence":evidence.some(e=>!e.candidate)||possible.length!==1?"review":"candidate";
  return {id:x.id,form:formsCandidate,facility:facilityStatus==="candidate"?possible[0]:null,facilityStatus,evidence,
    roadRole:t.highway===undefined?null:(r.highway[t.highway]??"route.unknown"),
    surface:t.highway===undefined?null:(r.surface[t.surface]??"surface.unknown"),
    sourceDirection:t.oneway??null,sourceAccess:t.access??null,
    sourceTags:{...t},operation:"unknown",permission:"unknown",stock:null,interior:null,actualEdges:[]};
 }
 function convertBatch(xs){return xs.map(convert).sort((a,b)=>a.id.localeCompare(b.id))}
 const out=convertBatch(fixture),by=Object.fromEntries(out.map(x=>[x.id,x]));
 check(by["synthetic:B1"].form==="form.other-unknown"&&by["synthetic:B2"].form==="form.other-unknown","generic building tags do not invent precise form");
 check(by["synthetic:B3"].form==="form.apartment-block"&&by["synthetic:B3"].facility===null,"original form not current facility");
 check(by["synthetic:B4"].form==="form.warehouse"&&by["synthetic:B4"].facility==="facility.home","repurposed use separated from physical form");
 check(by["synthetic:B5"].form==="form.institutional"&&by["synthetic:B5"].facility===null,"institutional form does not assert active medical service");
 check(by["synthetic:F1"].form===null&&by["synthetic:F1"].facility==="facility.convenience","POI alone does not invent building");
 check(by["synthetic:F3"].facilityStatus==="review"&&by["synthetic:F4"].facilityStatus==="review","unsupported and ambiguous use retained for review");
 check(by["synthetic:R1"].roadRole==="route.local"&&by["synthetic:R1"].surface==="surface.asphalt","road role and surface mapped independently");
 check(by["synthetic:R2"].surface==="surface.unknown"&&by["synthetic:R2"].sourceAccess==="private"&&by["synthetic:R2"].permission==="unknown","unknown surface and raw access/direction not auto-authorized");
 check(by["synthetic:R3"].roadRole==="route.unknown"&&by["synthetic:R3"].surface==="surface.unknown","unsupported road values retained as unknown");
 check(out.every(x=>x.operation==="unknown"&&x.stock===null&&x.interior===null&&x.actualEdges.length===0),"no actual operation stock interior or movement edge synthesized");
 check(JSON.stringify(out)===JSON.stringify(convertBatch([...fixture].reverse())),"deterministic output ordering in same authored snapshot");
 const raw={sourceId:"synthetic-source",snapshot:"fixture-v1",objects:out};
 const session={snapshot:raw.snapshot,assets:{X:{quantity:2,location:"fictional:P"}},state:{P:"closed"},observations:{A:{P:"open"},B:{}}};
 const before=JSON.stringify(raw);session.assets.X.quantity--;session.state.P="open";
 check(JSON.stringify(raw)===before&&session.assets.X.quantity===1,"fictional changes do not mutate source snapshot");
 check(session.observations.A.P==="open"&&!Object.hasOwn(session.observations.B,"P"),"separate actor observations");
 const candidateNew={...raw,snapshot:"fixture-v2"};check(session.snapshot!==candidateNew.snapshot,"new source snapshot does not silently rebind existing save");
 // Explicitly synthetic nodes/links, no conversion of real geometry or access.
 const nodes=new Set(["u1","u2","u3","x1","x2"]);
 const candidates=[
 {id:"link1",from:"u1",to:"u2",connection:"explicit",authorization:"authored",mode:"walk"},
 {id:"link2",from:"u2",to:"u3",connection:"explicit",authorization:"unknown",mode:"walk"},
 {id:"link3",from:"u2",to:"missing",connection:"explicit",authorization:"authored",mode:"walk"},
 {id:"link4",from:"x1",to:"x2",connection:"unresolved",authorization:"authored",mode:"walk"}
 ];
 const accepted=candidates.filter(x=>nodes.has(x.from)&&nodes.has(x.to)&&x.connection==="explicit"&&x.authorization==="authored");
 check(accepted.length===1&&accepted[0].id==="link1","unresolved connection, missing node and unknown permission held for review");
 check(!accepted.some(x=>x.from==="u2"&&x.to==="u1"),"no invented reverse connection");
 check(!r.acquisition.localGeometryAcquired&&r.acquisition.directOverpass.rawBytesObtained===0,"failed acquisition not counted as measured map sample");
 return {version:"U55-geodata-crosswalk-audit-v0.1",scope:"Public classification column inventory and authored synthetic fixtures only; no acquired local geometry, empirical feature coverage or actual routes.",checks,counts:{sourceClassColumns:entries.length,coarseCandidates:mapped.length,reviewColumns:review.length,distinctTargetCoverIds:new Set(mapped.map(x=>x.target)).size,syntheticObjects:fixture.length,syntheticAcceptedLinks:accepted.length,syntheticReviewLinks:candidates.length-accepted.length},reviewLabels:review.map(x=>x.sourceLabel),fixtures:out,syntheticLinkReview:{candidates,accepted},acquisition:r.acquisition};
}
console.log(JSON.stringify(audit(read("./geodata-crosswalk-candidates-2026-12-01.json"),["./building-facility-catalogue-candidates-2026-12-01.json","./road-and-route-catalogue-candidates-2026-12-01.json","./terrain-and-environment-catalogue-candidates-2026-12-01.json"].map(read)),null,2));
