// U56 research-only; use lawfully obtained pinned files. Outputs aggregate counts only.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const manifest=[
  {
    "id": "KR-A",
    "repository": "urbantraverse/map3d-korea",
    "commit": "6b82055b831847c22ef0f35bb23dbede78659a0b",
    "path": "pilots/daechang-dong/daechang_joined.geojson",
    "blob": "c510d7822b8346822b071b70b4985d8e16723a66",
    "scope": "published joined building sample; publisher describes pilot 2026-07-09; original acquisition timestamps not independently verified"
  },
  {
    "id": "KR-B",
    "repository": "urbantraverse/map3d-korea",
    "commit": "6b82055b831847c22ef0f35bb23dbede78659a0b",
    "path": "pilots/munhwa-dong/munhwa_joined_v2.geojson",
    "blob": "e2f0d81aec5a17fe0e303ff215f6951dc44f8179",
    "scope": "published joined building sample v2; not the v3 or legacy result; original acquisition timestamps not independently verified"
  },
  {
    "id": "OSM-H",
    "repository": "tyrasd/osmtogeojson",
    "commit": "c97381a0c86c0a021641dd47d7bea01fb5514716",
    "path": "test-cli/data/map.json",
    "blob": "1c9725f2007be8fc3e143a4619d33fc306935280",
    "scope": "historical Overpass-format test fixture with OSM timestamp/copyright; not Korea and not live data"
  }
];
const policy={
  "registeredPurpose": {
    "단독주택": "facility.home",
    "공동주택": "facility.home",
    "업무시설": "facility.office",
    "종교시설": "facility.religious"
  },
  "note": "Conservative exact string crosswalk to registered-purpose context only. No physical form, active operation, stock, occupancy, access, interior or rights inferred. Broad 근린생활/노유자/교육연구 not enough to assign specific functions. Not empirical mapping accuracy."
};
const args=process.argv.slice(2);
if(args.length!==3)throw Error("Provide three lawfully acquired files in KR-A KR-B OSM-H order");
const inputs=args.map((path,i)=>{const b=readFileSync(path);const gitBlob=createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");if(gitBlob!==manifest[i].blob)throw Error("Pinned blob mismatch: "+manifest[i].id);return JSON.parse(b.toString("utf8"))});
const load=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),"utf8"));
function audit(samples,building,crosswalk,policy){
 const checks=[];const check=(v,n)=>{if(!v)throw Error(n);checks.push(n)};
 const count=a=>Object.fromEntries([...a.reduce((m,v)=>m.set(String(v),(m.get(String(v))??0)+1),new Map())].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"en")));
 const present=x=>x!==undefined&&x!==null&&x!=="";
 const ids=new Set(building.facilityGroups.flatMap(g=>g.facilities.map(x=>x.id)));
 check(Object.values(policy.registeredPurpose).every(id=>ids.has(id)),"registered-purpose targets resolve in existing catalogue");
 function identity(rows,key){const vals=rows.map(r=>r[key]).filter(present);const counts=Object.values(count(vals));return {present:vals.length,unique:counts.length,duplicateGroups:counts.filter(n=>n>1).length,rowsInDuplicateGroups:counts.filter(n=>n>1).reduce((s,n)=>s+n,0)}}
 function geometry(g){
  if(!g||!["Polygon","MultiPolygon"].includes(g.type)||!Array.isArray(g.coordinates))return {ok:false,rings:0,positions:0,nonzeroRings:0,orientationMismatches:0};
  const polys=g.type==="Polygon"?[g.coordinates]:g.coordinates;
  let ok=polys.length>0,rings=0,positions=0,nonzeroRings=0,orientationMismatches=0;
  for(const poly of polys){
   if(!Array.isArray(poly)||poly.length===0){ok=false;continue}
   for(let i=0;i<poly.length;i++){
    const ring=poly[i];rings++;
    if(!Array.isArray(ring)||ring.length<4){ok=false;continue}
    positions+=ring.length;
    if(!ring.every(x=>Array.isArray(x)&&x.length>=2&&x.every(Number.isFinite)&&Math.abs(x[0])<=180&&Math.abs(x[1])<=90)){ok=false;continue}
    if(JSON.stringify(ring[0])!==JSON.stringify(ring[ring.length-1])){ok=false;continue}
    // Translated coordinates reduce floating point cancellation; planar sign only, not measured area.
    let signed=0;const [ox,oy]=ring[0];
    for(let k=1;k<ring.length;k++)signed+=(ring[k-1][0]-ox)*(ring[k][1]-oy)-(ring[k][0]-ox)*(ring[k-1][1]-oy);
    if(signed!==0){nonzeroRings++;if((i===0&&signed<0)||(i>0&&signed>0))orientationMismatches++}
   }
  }
  return {ok,rings,positions,nonzeroRings,orientationMismatches};
 }
 function korean(fc,id){
  check(fc.type==="FeatureCollection"&&Array.isArray(fc.features),id+" parsed FeatureCollection");
  const rows=fc.features.map(x=>x.properties??{}),geoms=fc.features.map(x=>geometry(x.geometry));
  const main=rows.map(x=>x.mainPurps),mapped=main.map(x=>policy.registeredPurpose[x]??null);
  const n=rows.length,unknown=mapped.filter(x=>!x).length;
  const fcount=count(mapped.map(x=>x??"review"));
  check(Object.values(fcount).reduce((s,n)=>s+n,0)===n,id+" registered-purpose classification partition");
  check(rows.length===geoms.length,id+" per-record geometry checks");
  const miss=Object.fromEntries(["mainPurps","strct","useAprYear","grndFlr","ugrndFlr","totArea","height_m","match_via"].map(k=>[k,{absent:rows.filter(x=>!present(x[k])).length,zero:rows.filter(x=>x[k]===0).length}]));
  return {records:n,geometryTypes:count(fc.features.map(x=>x.geometry?.type??"null")),geometryChecks:{structuralPass:geoms.filter(x=>x.ok).length,structuralReview:geoms.filter(x=>!x.ok).length,rings:geoms.reduce((s,g)=>s+g.rings,0),positions:geoms.reduce((s,g)=>s+g.positions,0),zeroAreaRings:geoms.reduce((s,g)=>s+g.rings-g.nonzeroRings,0),orientationMismatches:geoms.reduce((s,g)=>s+g.orientationMismatches,0),identicalGeometryTextExtraRecords:n-new Set(fc.features.map(x=>JSON.stringify(x.geometry))).size},registeredPurpose:count(main.map(x=>present(x)?x:"missing")),candidateContext:fcount,mapped:n-unknown,review:unknown,exactFormAssigned:0,currentOperationKnown:0,missing:miss,identity:{parcel:identity(rows,"pnu"),registry:identity(rows,"mgmBldrgstPk"),spatial:identity(rows,"bd_mgt_sn")},multiPairFlag:rows.filter(x=>x.multi_pair===true).length,matchVia:count(rows.map(x=>x.match_via??"missing"))};
 }
 const krA=korean(samples[0],"KR-A"),krB=korean(samples[1],"KR-B");
 function crossOverlap(a,b,key){const aSet=new Set(a.features.map(x=>x.properties[key]).filter(present));return new Set(b.features.map(x=>x.properties[key]).filter(v=>present(v)&&aSet.has(v))).size}
 const crossSampleOverlap=Object.fromEntries(["pnu","mgmBldrgstPk","bd_mgt_sn"].map(k=>[k,crossOverlap(samples[0],samples[1],k)]));
 check(krA.records===176&&krB.records===199,"pinned sample record counts");
 check(krA.identity.registry.unique===176&&krB.identity.registry.unique===199,"registry identifiers distinct within each joined file");
 check(krA.identity.parcel.unique<krA.records&&krB.identity.parcel.unique<krB.records,"parcel IDs are not unique building identifiers");
 check(krA.exactFormAssigned+krB.exactFormAssigned===0,"registered use not converted into physical form");
 const osm=samples[2];
 check(osm.version===0.6&&Array.isArray(osm.elements)&&osm.osm3s?.timestamp_osm_base==="2014-03-13T12:44:02Z","historical Overpass fixture metadata");
 const nodes=osm.elements.filter(x=>x.type==="node"),ways=osm.elements.filter(x=>x.type==="way"),relations=osm.elements.filter(x=>x.type==="relation");
 const nodeIds=new Set(nodes.map(n=>n.id)),wayIds=new Set(ways.map(n=>n.id)),relIds=new Set(relations.map(n=>n.id));
 const roads=ways.filter(x=>x.tags?.highway),buildings=ways.filter(x=>x.tags?.building),poi=osm.elements.filter(x=>x.tags?.amenity||x.tags?.shop);
 const missingWayRefs=ways.reduce((s,w)=>s+(w.nodes??[]).filter(id=>!nodeIds.has(id)).length,0);
 const missingRelationMembers=relations.reduce((s,r)=>s+(r.members??[]).filter(m=>!(m.type==="node"?nodeIds:m.type==="way"?wayIds:m.type==="relation"?relIds:new Set()).has(m.ref)).length,0);
 const roadNodeMembership=new Map();
 for(const w of roads)for(const n of new Set(w.nodes??[]))roadNodeMembership.set(n,(roadNodeMembership.get(n)??0)+1);
 const tagCounts=(a,k)=>count(a.map(x=>x.tags?.[k]??"missing"));
 const roadMapped=roads.filter(w=>Object.hasOwn(crosswalk.highway,w.tags.highway)).length;
 const buildingMapped=buildings.filter(w=>Object.hasOwn(crosswalk.buildingForm,w.tags.building)).length;
 // Closed way is not necessarily a valid polygon; no graph or permission inferred.
 const osmStats={nodeCount:nodes.length,wayCount:ways.length,relationCount:relations.length,distinctTypeIds:nodeIds.size+wayIds.size+relIds.size,roads:{ways:roads.length,roleMapped:roadMapped,roleReview:roads.length-roadMapped,roleTags:tagCounts(roads,"highway"),surfaceTags:tagCounts(roads,"surface"),accessPresent:roads.filter(w=>present(w.tags.access)).length,onewayPresent:roads.filter(w=>present(w.tags.oneway)).length,explicitSharedNodeCount:[...roadNodeMembership.values()].filter(n=>n>1).length,gameEdgesGenerated:0},buildings:{ways:buildings.length,formMapped:buildingMapped,formReview:buildings.length-buildingMapped,formTags:tagCounts(buildings,"building"),closedNodeRefSequence:buildings.filter(w=>w.nodes?.length>=4&&w.nodes[0]===w.nodes[w.nodes.length-1]).length},poiTaggedObjects:poi.length,missingWayNodeReferences:missingWayRefs,missingRelationMemberReferences:missingRelationMembers,allNodeCoordinatesFinite:nodes.every(n=>Number.isFinite(n.lat)&&Number.isFinite(n.lon)),timestamp:osm.osm3s.timestamp_osm_base,sourceAttribution:"© OpenStreetMap contributors, ODbL 1.0",koreanSample:false};
 check(osmStats.distinctTypeIds===osm.elements.length,"unique typed OSM element IDs");
 check(roads.length===8&&buildings.length===9,"historical fixture candidate counts");
 check(roadMapped+osmStats.roads.roleReview===roads.length&&buildingMapped+osmStats.buildings.formReview===buildings.length,"OSM role and form partitions");
 check(osmStats.roads.gameEdgesGenerated===0,"no actual movement or access graph inferred from historical sample");
 return {version:"U56-public-geodata-sample-audit-v0.1",scope:"Three pinned public files read and parsed; derived Korean building join samples and historical non-Korean Overpass test fixture. Aggregate counts, no individual IDs, coordinates, names, or property-level rows. No empirical truth accuracy, actual GIS topology/CRS conversion, local road/POI/DEM acquisition, access/safety/stock inference, product or participant validation.",checks,krA,krB,crossSampleOverlap,combined:{records:krA.records+krB.records,mapped:krA.mapped+krB.mapped,review:krA.review+krB.review,structuralPass:krA.geometryChecks.structuralPass+krB.geometryChecks.structuralPass,yearMissing:krA.missing.useAprYear.absent+krB.missing.useAprYear.absent,multiPairFlag:krA.multiPairFlag+krB.multiPairFlag,parcelGroupsWithinFiles:krA.identity.parcel.unique+krB.identity.parcel.unique},osm:osmStats};
}
console.log(JSON.stringify({manifest,policy,...audit(inputs,load("./building-facility-catalogue-candidates-2026-12-01.json"),load("./geodata-crosswalk-candidates-2026-12-01.json"),policy)},null,2));
