// Bounded OSM XML research parser; not a general XML parser, production routing engine or license clearance.
// Do not commit the third-party XML or output contributor metadata, feature IDs, addresses, names or coordinates.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const external={
  "repo": "ahmedshingaly/T-Design",
  "commit": "7e878c19ba0243c46e874bef7ac25e01592fb3f9",
  "path": "openstreetmap.osm",
  "blob": "dfb864267ab332cbfeff2d13150e45aa7375d032"
},ownPins={
  "docs/research-data/geodata-crosswalk-candidates-2026-12-01.json": "6ee98b311bdc983b36f969a25b9ffbbf4b82cffc",
  "docs/research-data/catalogue-action-coverage-v0.1-2026-12-02.json": "c5c151bb1f112fa7deb93573e46066eef5d757ec",
  "docs/research-data/road-and-route-catalogue-candidates-2026-12-01.json": "540988d4ceb2926064d0bce9f36f3a4f8551f2b8"
};
function pinned(path,sha){let b=readFileSync(path);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('pin mismatch: '+path);return b.toString('utf8');}
if(process.argv.length!==3)throw Error('usage: node experiments/u141-historical-korean-osm-quality-lab.mjs /path/to/pinned/openstreetmap.osm');
const raw=pinned(process.argv[2],external.blob),inputs=Object.entries(ownPins).map(([p,h])=>pinned(new URL('../'+p,import.meta.url),h));
function study(raw,inputs){
 const [cross,cat,roadCatalogue]=inputs.map(JSON.parse);
 const assert=(v,m="expectation")=>{if(!v)throw Error(m);},own=(o,k)=>Object.hasOwn(o,k),order=(a,b)=>a<b?-1:a>b?1:0;
 const allowed=new Set(["highway","building","building:part","shop","amenity","access","foot","oneway","surface","bridge","tunnel","layer","area","type"]);
 const idOk=s=>typeof s==="string"&&/^-?[1-9]\d*$/.test(s);
 const count=(xs,f)=>xs.filter(f).length,sortObject=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>order(a,b)));
 function parse(text){
  assert(typeof text==="string"&&text.length<3000000&&!/<!DOCTYPE|<!ENTITY/i.test(text),"unsupported XML");
  const index={node:new Map(),way:new Map(),relation:new Map()},stack=[];let bounds=null,header=null,rootClosed=false,last=0;
  const parseAttrs=s=>{const m=new Map();let end=0;for(let r of s.matchAll(/([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)){assert(!s.slice(end,r.index).trim()&&!m.has(r[1]),"bad attr");m.set(r[1],r[2]??r[3]);end=r.index+r[0].length;}assert(!s.slice(end).trim(),"bad attr tail");return m;};
  for(let z of text.matchAll(/<(?:[^<>"']|"[^"]*"|'[^']*')+>/g)){
   assert(!text.slice(last,z.index).trim(),"unexpected text");last=z.index+z[0].length;
   let token=z[0];if(token.startsWith("<?xml ")){assert(!header&&!stack.length,"xml decl");continue;}
   const m=token.match(/^<(\/?)([A-Za-z_][\w:.-]*)([\s\S]*?)(\/?)>$/);assert(m,"unsupported token");const [,closing,name,attr,self]=m,top=stack.at(-1);
   if(closing){assert(!self&&!attr.trim()&&top?.type===name,"mismatched close");stack.pop();if(name==="osm")rootClosed=true;continue;}
   assert(!rootClosed,"trailing element");
   const a=parseAttrs(attr);
   if(name==="osm"){assert(!top&&!header&&!self&&a.get("version")==="0.6","osm root");header={odbl:/opendatacommons\.org\/licenses\/odbl\/1-0/.test(a.get("license")??""),attribution:/openstreetmap\.org\/copyright/.test(a.get("attribution")??"")};stack.push({type:"osm"});continue;}
   assert(header&&top,"missing root");
   if(name==="bounds"){assert(top.type==="osm"&&self&&!bounds,"bounds");bounds=Object.fromEntries(["minlat","minlon","maxlat","maxlon"].map(k=>[k,Number(a.get(k))]));assert(Object.values(bounds).every(Number.isFinite)&&bounds.minlat<bounds.maxlat&&bounds.minlon<bounds.maxlon,"bounds invalid");continue;}
   if(own(index,name)){assert(top.type==="osm"&&idOk(a.get("id"))&&!index[name].has(a.get("id")),"typed object identity");let o={type:name,id:a.get("id"),tags:new Map(),refs:[],members:[]};
    if(name==="node"){o.lat=Number(a.get("lat"));o.lon=Number(a.get("lon"));assert(a.has("lat")&&a.has("lon")&&Number.isFinite(o.lat)&&Number.isFinite(o.lon)&&Math.abs(o.lat)<=90&&Math.abs(o.lon)<=180,"coordinate");}
    // Keep only edit timestamps; contributor names/IDs, changesets, addresses and names never copied into parsed records.
    const ts=a.get("timestamp");if(ts&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(ts))o.timestamp=ts;
    index[name].set(o.id,o);if(!self)stack.push(o);continue;
   }
   if(name==="tag"){assert(own(index,top.type)&&self&&a.has("k")&&a.has("v"),"tag parent");let k=a.get("k");if(allowed.has(k)){assert(!top.tags.has(k),"duplicate selected tag");top.tags.set(k,a.get("v"));}continue;}
   if(name==="nd"){assert(top.type==="way"&&self&&idOk(a.get("ref")),"way ref");top.refs.push(a.get("ref"));continue;}
   if(name==="member"){assert(top.type==="relation"&&self&&own(index,a.get("type"))&&idOk(a.get("ref")),"relation ref");top.members.push({type:a.get("type"),id:a.get("ref")});continue;}
   throw Error("unsupported element");
  }
  assert(!text.slice(last).trim()&&rootClosed&&!stack.length&&header&&bounds,"incomplete XML");
  return{index,bounds,header};
 }
 const roadRefs=new Set(roadCatalogue.roadRoles.map(x=>x.id)),defs=new Set(cat.definitionInventory.map(x=>x.kind+"/"+x.id));
 const lookup=(o,k)=>typeof k==="string"&&own(o,k)?o[k]:null;
 const roadRole=o=>lookup(cross.highway,o.tags.get("highway"));
 const formRole=o=>lookup(cross.buildingForm,o.tags.get("building"));
 const facilityRefs=o=>[lookup(cross.shop,o.tags.get("shop")),lookup(cross.amenity,o.tags.get("amenity"))].filter(Boolean);
 function isComplete(w,I){return w.refs.length>=2&&w.refs.every(x=>I.node.has(x));}
 function polygon(w,I){if(!isComplete(w,I)||w.refs.length<4||w.refs[0]!==w.refs.at(-1)||new Set(w.refs.slice(0,-1)).size<3)return null;let points=w.refs.map(k=>{let p=I.node.get(k);return[p.lon,p.lat]});let x0=points[0][0],y0=points[0][1],area=0;for(let i=0;i<points.length-1;i++)area+=(points[i][0]-x0)*(points[i+1][1]-y0)-(points[i+1][0]-x0)*(points[i][1]-y0);if(!Number.isFinite(area)||Math.abs(area)<1e-16)return null;return points;}
 function contains(pt,poly){
  // Basic planar ring candidate only; exact boundary/holes and invalid topology deferred.
  let inside=false;for(let i=0,j=poly.length-2;i<poly.length-1;j=i++){let [a,b]=poly[i],[c,d]=poly[j];let v=(pt[0]-a)*(d-b)-(pt[1]-b)*(c-a);if(Math.abs(v)<1e-12&&pt[0]>=Math.min(a,c)-1e-10&&pt[0]<=Math.max(a,c)+1e-10&&pt[1]>=Math.min(b,d)-1e-10&&pt[1]<=Math.max(b,d)+1e-10)return "boundary";if((b>pt[1])!==(d>pt[1])&&pt[0]<(c-a)*(pt[1]-b)/(d-b)+a)inside=!inside;}return inside?"inside":"outside";
 }
 function topology(ws){
  // Only node identity is a junction; no connection by proximity or segment intersection. No routing/access assertions.
  const adj=new Map(),edgeSet=new Set(),usage=new Map();let repeated=0;
  for(let w of ws){for(let n of new Set(w.refs))usage.set(n,(usage.get(n)??0)+1);for(let i=1;i<w.refs.length;i++){let a=w.refs[i-1],b=w.refs[i];if(a===b){repeated++;continue;}let k=a<b?a+"|"+b:b+"|"+a;edgeSet.add(k);if(!adj.has(a))adj.set(a,new Set());if(!adj.has(b))adj.set(b,new Set());adj.get(a).add(b);adj.get(b).add(a);}}
  let seen=new Set(),sizes=[];for(let id of adj.keys())if(!seen.has(id)){let q=[id];seen.add(id);for(let i=0;i<q.length;i++)for(let next of adj.get(q[i]))if(!seen.has(next)){seen.add(next);q.push(next);}sizes.push(q.length);}
  return{nodes:adj.size,undirectedSegments:edgeSet.size,components:sizes.length,largestComponentNodes:Math.max(0,...sizes),sharedWayNodes:[...usage.values()].filter(v=>v>1).length,repeatedAdjacentRefs:repeated};
 }
 function summarize(parsed){
  const I=parsed.index,ns=[...I.node.values()],ws=[...I.way.values()],rs=[...I.relation.values()],all=[...ns,...ws,...rs],timestamps=all.map(x=>x.timestamp).filter(Boolean).sort();
  let missingWays=0,missingWayRefs=0,missingRelations=0,missingRelationRefs=0;
  for(let w of ws){let n=count(w.refs,id=>!I.node.has(id));missingWayRefs+=n;if(n)missingWays++;}
  for(let r of rs){let n=count(r.members,x=>!I[x.type].has(x.id));missingRelationRefs+=n;if(n)missingRelations++;}
  const waysRoad=ws.filter(w=>w.tags.has("highway")&&w.tags.get("highway")!=="no"),completeRoad=waysRoad.filter(w=>isComplete(w,I)&&w.tags.get("area")!=="yes"),mappedRoad=completeRoad.filter(w=>roadRole(w)!==null),roadTypeCounts={};
  for(let w of waysRoad){let role=roadRole(w)??"review";roadTypeCounts[role]=(roadTypeCounts[role]??0)+1;}
  const buildings=ws.filter(w=>w.tags.has("building")&&w.tags.get("building")!=="no"),poly=buildings.map(w=>({w,p:polygon(w,I)})).filter(x=>x.p);
  const mappedBuildings=count(buildings,w=>formRole(w)!==null);
  const tagged=all.filter(o=>o.tags.has("shop")||o.tags.has("amenity")),mappedFacilities=tagged.filter(o=>facilityRefs(o).length>0);
  const points=ns.filter(o=>o.tags.has("shop")||o.tags.has("amenity"));
  let insideOne=0,insideMany=0,onBoundary=0,uncontained=0;
  for(let o of points){let hits=0,boundary=false;for(let p of poly){let c=contains([o.lon,o.lat],p.p);if(c==="inside")hits++;if(c==="boundary")boundary=true;}if(boundary)onBoundary++;else if(hits===1)insideOne++;else if(hits>1)insideMany++;else uncontained++;}
  const b=parsed.bounds;
  return{header:parsed.header,boundsInBroadSouthKoreaRange:b.minlat>=33&&b.maxlat<=39&&b.minlon>=124&&b.maxlon<=132,objects:{node:ns.length,way:ws.length,relation:rs.length,total:all.length},editTimestamp:{present:timestamps.length,earliest:timestamps[0]??null,latest:timestamps.at(-1)??null,acquisitionTimeKnown:false},references:{ways:ws.length,totalWayNodeRefs:ws.reduce((n,x)=>n+x.refs.length,0),waysWithMissingNodes:missingWays,missingWayNodeRefs:missingWayRefs,relations:rs.length,totalRelationMemberRefs:rs.reduce((n,x)=>n+x.members.length,0),relationsWithMissingMembers:missingRelations,missingRelationMemberRefs:missingRelationRefs},roads:{taggedWays:waysRoad.length,completeLinearWays:completeRoad.length,excludedIncompleteOrArea:waysRoad.length-completeRoad.length,mappedAllTagged:count(waysRoad,w=>roadRole(w)!==null),reviewAllTagged:count(waysRoad,w=>roadRole(w)===null),mappedCompleteLinear:mappedRoad.length,roleCounts:sortObject(roadTypeCounts),explicitAccessTag:count(waysRoad,w=>w.tags.has("access")),explicitFootTag:count(waysRoad,w=>w.tags.has("foot")),explicitOnewayTag:count(waysRoad,w=>w.tags.has("oneway")),explicitSurfaceTag:count(waysRoad,w=>w.tags.has("surface")),topology:topology(completeRoad),actualModeAccessVerified:0},buildings:{taggedWays:buildings.length,structuralRings:poly.length,reviewRings:buildings.length-poly.length,formMapped:mappedBuildings,formReview:buildings.length-mappedBuildings,actualOperationKnown:0,fullGeometryValidityVerified:0},facilities:{taggedObjects:tagged.length,contextMapped:mappedFacilities.length,contextReview:tagged.length-mappedFacilities.length,coTaggedBuildingWays:count(buildings,w=>w.tags.has("shop")||w.tags.has("amenity")),pointObjects:points.length,containment:{singleRingCandidate:insideOne,multipleRingCandidates:insideMany,boundaryReview:onBoundary,noCandidate:uncontained},actualSameEntityVerified:0,actualStockOrOperationKnown:0},package:{approvedProductRegion:false,liveRoutingGenerated:false,rawRepublished:false,personOrAddressRecordsOutput:0}};
 }
 const parsed=parse(raw),actual=summarize(parsed),rows=[];
 const test=(name,f)=>{try{f();rows.push({name,pass:true});}catch(e){rows.push({name,pass:false,error:String(e.message)});}},reject=f=>{let b=false;try{f();}catch{b=true;}assert(b,"expected rejection");};
 const fixture=(inner)=>`<?xml version="1.0"?><osm version="0.6" license="http://opendatacommons.org/licenses/odbl/1-0/" attribution="http://www.openstreetmap.org/copyright"><bounds minlat="35" maxlat="36" minlon="127" maxlon="128"/>${inner}</osm>`;
 const n=(id,x,y,body="")=>`<node id="${id}" lon="${x}" lat="${y}">${body}</node>`,w=(id,refs,body="")=>`<way id="${id}">${refs.map(k=>`<nd ref="${k}"/>`).join("")}${body}</way>`,tag=(k,v)=>`<tag k="${k}" v="${v}"/>`;
 test("G01 actual fixed OSM object counts and license",()=>assert(actual.header.odbl&&actual.header.attribution&&actual.boundsInBroadSouthKoreaRange&&actual.objects.node===2647&&actual.objects.way===453&&actual.objects.relation===104&&actual.objects.total===3204));
 test("G02 source catalogue crosswalk exact typed targets",()=>{assert(Object.values(cross.highway).every(x=>roadRefs.has(x))&&Object.values(cross.buildingForm).every(x=>defs.has("building_form/"+x))&&[...Object.values(cross.shop),...Object.values(cross.amenity)].every(x=>defs.has("facility/"+x)));});
 test("G03 actual way/road/building partitions and explicit unknowns",()=>{assert(actual.roads.taggedWays>0&&actual.roads.completeLinearWays+actual.roads.excludedIncompleteOrArea===actual.roads.taggedWays&&actual.roads.mappedAllTagged+actual.roads.reviewAllTagged===actual.roads.taggedWays&&actual.buildings.structuralRings+actual.buildings.reviewRings===actual.buildings.taggedWays&&actual.buildings.formMapped+actual.buildings.formReview===actual.buildings.taggedWays&&actual.roads.actualModeAccessVerified===0);});
 test("G04 actual facility containment partition not identity",()=>{assert(actual.facilities.taggedObjects>0&&actual.facilities.contextMapped+actual.facilities.contextReview===actual.facilities.taggedObjects&&Object.values(actual.facilities.containment).reduce((a,b)=>a+b,0)===actual.facilities.pointObjects&&actual.facilities.actualSameEntityVerified===0&&actual.facilities.actualStockOrOperationKnown===0);});
 test("G05 actual topology graph accounting",()=>{let g=actual.roads.topology;assert(g.nodes>0&&g.undirectedSegments>0&&g.components>0&&g.largestComponentNodes<=g.nodes&&g.sharedWayNodes<=g.nodes);});
 test("G06 typed OSM IDs may coincide across object kinds",()=>{let p=parse(fixture(n(1,127.1,35.1)+n(2,127.2,35.2)+w(1,[1,2],tag("highway","residential"))));assert(p.index.node.has("1")&&p.index.way.has("1"));reject(()=>parse(fixture(n(1,127.1,35.1)+n(1,127.2,35.2))));});
 test("G07 crossing without shared node not connected; shared node connected",()=>{let nodes=n(1,127.1,35.1)+n(2,127.3,35.3)+n(3,127.1,35.3)+n(4,127.3,35.1),r=tag("highway","residential");let a=summarize(parse(fixture(nodes+w(1,[1,2],r)+w(2,[3,4],r)))),b=summarize(parse(fixture(nodes+w(1,[1,2],r)+w(2,[2,4],r))));assert(a.roads.topology.components===2&&b.roads.topology.components===1);});
 test("G08 missing node excludes entire candidate way; relation missing tracked",()=>{let r=summarize(parse(fixture(n(1,127.1,35.1)+w(1,[1,2],tag("highway","residential"))+'<relation id="1"><member type="way" ref="2" role=""/></relation>')));assert(r.references.missingWayNodeRefs===1&&r.references.missingRelationMemberRefs===1&&r.roads.completeLinearWays===0);});
 test("G09 missing access or direction not treated as verified",()=>{let r=summarize(parse(fixture(n(1,127.1,35.1)+n(2,127.2,35.2)+w(1,[1,2],tag("highway","residential")))));assert(r.roads.explicitAccessTag===0&&r.roads.explicitOnewayTag===0&&r.roads.actualModeAccessVerified===0);});
 test("G10 ambiguous containment and unclosed building not silently matched",()=>{let nodes=n(1,127.1,35.1)+n(2,127.3,35.1)+n(3,127.3,35.3)+n(4,127.1,35.3)+n(5,127.2,35.2,tag("shop","clothes")),r=tag("building","yes");let a=summarize(parse(fixture(nodes+w(1,[1,2,3,4,1],r)+w(2,[1,2,3,4,1],r)+w(3,[1,2,3,4],r))));assert(a.buildings.structuralRings===2&&a.buildings.reviewRings===1&&a.facilities.containment.multipleRingCandidates===1&&a.facilities.actualSameEntityVerified===0);});
 test("G11 malformed/unsafe XML or duplicate selected tag rejected",()=>{reject(()=>parse('<!DOCTYPE x>'+fixture("")));reject(()=>parse(fixture(n(1,127.1,35.1,tag("highway","x")+tag("highway","y")))));reject(()=>parse(fixture(n(1,999,35.1))));reject(()=>parse(fixture(w(1,[1,2])).slice(0,-6)));});
 test("G12 actual order-independent aggregate, no world data or IDs emitted",()=>{let perm={...parsed,index:Object.fromEntries(Object.entries(parsed.index).map(([k,v])=>[k,new Map([...v].reverse())]))};assert(JSON.stringify(summarize(perm))===JSON.stringify(actual)&&actual.package.personOrAddressRecordsOutput===0&&!actual.package.approvedProductRegion&&!actual.package.liveRoutingGenerated);});
 return{study:"U141",execution:"isolated JS; actual historical OSM XML and existing crosswalk/catalogue bodies; aggregate-only, no product region",actual,named:rows.length,passed:count(rows,x=>x.pass),failed:count(rows,x=>!x.pass),results:rows};
}
const result=study(raw,inputs);console.log(JSON.stringify({...result,external,ownPins},null,2));if(result.failed)process.exitCode=1;
