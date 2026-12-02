// U145 research-only finite unit-slot allocation and L0 projection. No geographic or product data generation.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const pins={
  "experiments/u139-scenario-catalogue-manifest-results.json": "6987662bcdca2ba09b5cec896b1ff25ae7072f0b",
  "experiments/u141-historical-korean-osm-quality-results.json": "75846364c324baac9522287e2802f1013ce89d54",
  "experiments/u144-gis-region-gate-results.json": "3321df6cf4e3998e271037fb2462b937402471c7",
  "docs/research-data/catalogue-action-coverage-v0.1-2026-12-02.json": "c5c151bb1f112fa7deb93573e46066eef5d757ec",
  "scenarios/winter-demo.json": "92b7090521100f0b73f389bba15ee586fcf16a83",
  "scenarios/winter-disruption-demo.json": "1231bd528c343ba1a31e2acc0ff80c0225ee45d2",
  "scenarios/winter-evacuation-demo.json": "f3fc1c2070263cb125e5819210609e4cb81e8311"
};
function study(inputs,pins){
 const [prior,osm,gis,cat,...scenarios]=inputs;
 const assert=(x,m="assertion")=>{if(!x)throw Error(m)},clone=x=>JSON.parse(JSON.stringify(x)),cmp=(a,b)=>a<b?-1:a>b?1:0;
 const canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort(cmp).map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}";
 const eq=(a,b)=>canon(a)===canon(b),uniq=x=>new Set(x).size===x.length,sum=xs=>xs.reduce((a,b)=>a+b,0);
 const id=x=>typeof x==="string"&&/^[A-Za-z][A-Za-z0-9_.:-]{0,99}$/.test(x)&&!["constructor","prototype","__proto__"].includes(x),qty=x=>Number.isSafeInteger(x)&&x>=0&&x<=10000;
 const typed=x=>x.kind+"/"+x.id,defs=new Set(cat.definitionInventory.map(typed)),scope=new Map(prior.scope.definitions?.map(x=>[typed(x),x.scope])??[]);
 const references=r=>r&&defs.has(typed(r));
 function rank(seed,a,b){let h=2166136261;for(let c of seed+"|"+a+"|"+b)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}
 // Capacitated bipartite matching. Each slot requests one indivisible unit of the SAME resource class.
 // No commitment occurs until mandatory feasibility is known. Optional augmenting paths may move,
 // but never unfill, a mandatory slot. Seed only orders equivalent feasible candidates.
 function allocate(spec,{greedyOptional=false}={}){
  assert(qty(spec.seed)&&Array.isArray(spec.sources)&&Array.isArray(spec.slots)&&spec.sources.length<=200&&spec.slots.length<=400,"bounded solver input");
  const sources=spec.sources.slice().sort((a,b)=>cmp(a.id,b.id)),slots=spec.slots.slice();
  assert(uniq(sources.map(s=>s.id))&&sources.every(s=>id(s.id)&&qty(s.capacity)),"invalid source");
  const sm=new Map(sources.map(s=>[s.id,s])),sl=new Map(slots.map(s=>[s.id,s]));
  assert(uniq(slots.map(s=>s.id))&&slots.every(s=>id(s.id)&&typeof s.required==="boolean"&&Array.isArray(s.accepts)&&uniq(s.accepts)&&s.accepts.every(x=>sm.has(x))),"invalid slot");
  const members=new Map(sources.map(s=>[s.id,new Set()])),assigned=new Map();let visitedEdges=0,reassignments=0;
  const ordered=s=>s.accepts.slice().sort((a,b)=>rank(spec.seed,s.id,a)-rank(spec.seed,s.id,b)||cmp(a,b));
  function augment(root,allowReassign){
   const queue=[root.id],seenSlots=new Set(queue),from=new Map();
   for(let i=0;i<queue.length;i++)for(let sourceId of ordered(sl.get(queue[i]))){
    visitedEdges++;if(visitedEdges>32000000)throw Error("search bound exceeded");
    if(from.has(sourceId)||assigned.get(queue[i])===sourceId)continue;
    from.set(sourceId,queue[i]);
    if(members.get(sourceId).size<sm.get(sourceId).capacity){
     let current=sourceId;
     while(current!==undefined){
      const slotId=from.get(current),old=assigned.get(slotId);
      assert(slotId!==undefined,"broken residual path");
      if(old!==undefined){members.get(old).delete(slotId);reassignments++;}
      members.get(current).add(slotId);assigned.set(slotId,current);current=old;
     }
     return true;
    }
    if(allowReassign)for(let member of [...members.get(sourceId)].sort(cmp))if(!seenSlots.has(member)){seenSlots.add(member);queue.push(member);}
   }
   return false;
  }
  const required=slots.filter(x=>x.required).sort((a,b)=>a.accepts.length-b.accepts.length||cmp(a.id,b.id)),optional=slots.filter(x=>!x.required).sort((a,b)=>cmp(a.id,b.id));
  let feasible=true;for(let s of required)if(!augment(s,true)){feasible=false;break;}
  if(!feasible){assigned.clear();for(let m of members.values())m.clear();}
  else for(let s of optional)augment(s,!greedyOptional);
  const allocations=[...assigned].sort(([a],[b])=>cmp(a,b)).map(([slotId,sourceId])=>({slotId,sourceId,quantity:1}));
  const result={status:feasible?"feasible":"infeasible",allocations,unfilled:slots.map(x=>x.id).filter(x=>!assigned.has(x)).sort(cmp),sources:sources.map(s=>({id:s.id,initial:s.capacity,remaining:s.capacity-members.get(s.id).size})),visitedEdges,reassignments};
  assert(uniq(allocations.map(a=>a.slotId))&&allocations.every(a=>sl.get(a.slotId).accepts.includes(a.sourceId)),"invalid match");
  for(let s of result.sources)assert(s.initial===s.remaining+sum(allocations.filter(a=>a.sourceId===s.id).map(a=>a.quantity))&&s.remaining>=0,"conservation");
  assert(feasible?required.every(s=>assigned.has(s.id)):allocations.length===0,"required atomicity");
  return result;
 }
 // Exhaustive independent oracle for bounded small unit-slot cases.
 function oracle(spec){
  const slots=spec.slots,sources=new Map(spec.sources.map(s=>[s.id,s.capacity]));let best=-1;
  function walk(i,n){if(i===slots.length){best=Math.max(best,n);return;}let s=slots[i];if(!s.required)walk(i+1,n);
   for(let k of s.accepts)if(sources.get(k)>0){sources.set(k,sources.get(k)-1);walk(i+1,n+1);sources.set(k,sources.get(k)+1);}
  }
  walk(0,0);return best;
 }
 // Abstract graph: only explicit allowed links participate. Geometry proximity is not an edge.
 function graph(nodes,edges,start){
  assert(uniq(nodes)&&nodes.every(id)&&nodes.includes(start),"graph nodes");
  assert(uniq(edges.map(e=>e.id))&&edges.every(e=>id(e.id)&&nodes.includes(e.a)&&nodes.includes(e.b)&&e.a!==e.b&&["allowed","unknown","blocked"].includes(e.access)),"graph edges");
  let adj=new Map(nodes.map(n=>[n,[]]));
  for(let e of edges)if(e.access==="allowed"){adj.get(e.a).push(e.b);if(!e.oneway)adj.get(e.b).push(e.a);}
  let q=[start],seen=new Set(q);for(let i=0;i<q.length;i++)for(let n of adj.get(q[i]))if(!seen.has(n)){seen.add(n);q.push(n)}
  return{reachable:[...seen].sort(cmp),excludedEdges:edges.filter(e=>e.access!=="allowed").map(e=>e.id).sort(cmp)};
 }
 function bindRoles(world,seed){
  const ns=world.nodes.map(n=>n.id),reach=graph(ns,world.edges,world.start),accessible=new Set(reach.reachable);
  assert(uniq(world.places.map(p=>p.id))&&world.places.every(p=>id(p.id)&&ns.includes(p.connector)&&qty(p.roleSlots)&&p.refs.every(references)&&p.synthetic===true),"place admission");
  assert(world.roles.every(r=>r.ref.kind==="facility"&&references(r.ref)),"typed role");
  let sources=world.places.filter(p=>accessible.has(p.connector)).map(p=>({id:p.id,capacity:p.roleSlots}));
  let slots=world.roles.map(r=>({id:r.id,required:r.required,accepts:world.places.filter(p=>accessible.has(p.connector)&&p.refs.some(x=>typed(x)===typed(r.ref))).map(p=>p.id)}));
  return{graph:reach,match:allocate({seed,sources,slots})};
 }
 function legacy(m,s){
  assert(m.binding.scenarioId===s.id&&m.sourceClass==="synthetic_existing_scenario"&&m.population.player===1&&m.population.additionalActors===0&&m.population.anonymous===0,"legacy baseline");
  const places=m.places.slice().sort((a,b)=>cmp(a.id,b.id)),ns=places.map(p=>p.id);
  assert(places.every(p=>p.actualGeographicFacility===false&&p.refs.every(references)&&p.refs.filter(x=>x.kind==="building_zone").length===1),"legacy typed place");
  const zones=places.map(p=>({id:"zone:"+p.id,place:p.id,definition:p.refs.find(x=>x.kind==="building_zone"),fictional:true,layout:"abstract_function_zone",actualFloorPlan:false}));
  assert(eq(m.edges.slice().sort((a,b)=>cmp(a.id,b.id)),s.edges.slice().sort((a,b)=>cmp(a.id,b.id))),"legacy edges");
  const g=graph(ns,m.edges.map(e=>({id:e.id,a:e.a,b:e.b,access:"allowed",oneway:false})),m.start);
  const lots=m.initialLots.map(l=>{assert(ns.includes(l.place)&&references(l.definitionCandidate)&&l.unit==="legacy_bundle"&&qty(l.quantity)&&l.quantity===s.places[l.place].stock[l.legacyKind],"legacy stock");return{lotId:"lot:"+l.sourceId,sourceId:l.sourceId,locationRef:"zone:"+l.place,definition:l.definitionCandidate,quantity:l.quantity,unit:l.unit}});
  assert(uniq(lots.map(l=>l.sourceId))&&lots.length===sum(Object.values(s.places).map(p=>Object.keys(p.stock??{}).length)),"source coverage");
  let expectedPending=[],expectedLoss=[];
  for(let e of s.events)for(let [i,x] of e.effects.entries())if(x.type==="stock"){let k="event:"+e.id+":"+i;if(x.delta>0)expectedPending.push([k,e.at,x.place,x.item,x.delta]);if(x.delta<0)expectedLoss.push([k,e.at,x.place,x.item,-x.delta]);}
  assert(eq(expectedPending.sort((a,b)=>cmp(a[0],b[0])),m.externalLots.map(l=>[l.sourceId,l.at,l.destination,l.legacyKind,l.quantity]).sort((a,b)=>cmp(a[0],b[0])))&&m.externalLots.every(l=>l.actualArrival===false),"pending source mapping");
  assert(eq(expectedLoss.sort((a,b)=>cmp(a[0],b[0])),m.scheduledLossRequests.map(l=>[l.eventKey,l.at,l.place,l.legacyKind,l.requestedLoss]).sort((a,b)=>cmp(a[0],b[0])))&&m.scheduledLossRequests.every(l=>l.applied===null),"loss request mapping");
  assert(m.preparation.selection===null,"no automatic purchases");
  return{kind:"L0_legacy_research_projection",scenario:s.id,places:ns,zones,edges:clone(m.edges),reachable:g.reachable,initialLots:lots,pending:clone(m.externalLots),lossRequests:clone(m.scheduledLossRequests),preparation:clone(m.preparation),population:clone(m.population)};
 }
 const legacyRuns=scenarios.map(s=>legacy(prior.manifests.find(m=>m.binding.scenarioId===s.id),s));
 const facility=x=>({kind:"facility",id:x}),item=x=>({kind:"item_variant",id:x});
 const world={level:"L0",regionId:"synthetic-u145",nodes:[{id:"N0"},{id:"N1"},{id:"N2"},{id:"N3"},{id:"N4"}],
  edges:[{id:"E01",a:"N0",b:"N1",access:"allowed",oneway:false},{id:"E12",a:"N1",b:"N2",access:"allowed",oneway:false},{id:"E23",a:"N2",b:"N3",access:"unknown",oneway:false},{id:"E34",a:"N3",b:"N4",access:"blocked",oneway:false}],
  start:"N0",places:[{id:"P0",connector:"N0",roleSlots:1,refs:[facility("facility.home")],synthetic:true},{id:"P1",connector:"N1",roleSlots:1,refs:[facility("facility.convenience"),facility("facility.community")],synthetic:true},{id:"P2",connector:"N2",roleSlots:1,refs:[facility("facility.convenience")],synthetic:true},{id:"P3",connector:"N3",roleSlots:1,refs:[facility("facility.shelter")],synthetic:true}],
  roles:[{id:"home",required:true,ref:facility("facility.home")},{id:"retail",required:true,ref:facility("facility.convenience")},{id:"support",required:true,ref:facility("facility.community")},{id:"shelter",required:false,ref:facility("facility.shelter")}]
 };
 const stock={seed:19,sources:[{id:"waterA",capacity:1,definition:item("bottled-water.500ml"),zone:"zone:P1"},{id:"waterB",capacity:1,definition:item("bottled-water.500ml"),zone:"zone:P1"},{id:"foodA",capacity:1,definition:item("ready-food.dry-ration"),zone:"zone:P2"}],
  slots:[{id:"a-required-water",required:true,accepts:["waterA","waterB"],zone:"zone:P1",definition:item("bottled-water.500ml")},{id:"b-optional-water",required:false,accepts:["waterA"],zone:"zone:P1",definition:item("bottled-water.500ml")},{id:"c-required-food",required:true,accepts:["foodA"],zone:"zone:P2",definition:item("ready-food.dry-ration")},{id:"d-optional-food",required:false,accepts:["foodA"],zone:"zone:P2",definition:item("ready-food.dry-ration")}]};
 function stockAllocate(spec){
  const sm=new Map(spec.sources.map(x=>[x.id,x]));
  assert(spec.sources.every(s=>s.definition.kind==="item_variant"&&references(s.definition)&&/^zone:P[0-2]$/.test(s.zone)),"source type/location");
  assert(spec.slots.every(s=>references(s.definition)&&s.accepts.every(k=>sm.has(k)&&sm.get(k).zone===s.zone&&typed(sm.get(k).definition)===typed(s.definition))),"cross-location or incompatible source");
  return allocate(spec);
 }
 // Fictional population is authored separately; one player consumes a place seat. Reserve = unassigned
 // abstract population budget, not existing real inhabitants or a duplicated live actor.
 function population(spec){
  assert(qty(spec.budget)&&spec.slots.length<=spec.budget&&spec.slots.filter(s=>s.id==="player"&&s.required).length===1,"population budget/player");
  const r=allocate(spec);if(r.status!=="feasible")return{status:r.status,materialized:[],unassignedBudget:spec.budget,assignment:r};
  return{status:r.status,materialized:r.allocations.map(a=>({actorId:"actor:"+a.slotId,seat:a.sourceId})),unassignedBudget:spec.budget-r.allocations.length,assignment:r};
 }
 const seats={seed:19,budget:4,sources:[{id:"homeSeat",capacity:1},{id:"supportSeat",capacity:1},{id:"retailSeat",capacity:1}],
  slots:[{id:"player",required:true,accepts:["homeSeat"]},{id:"npc-a",required:true,accepts:["supportSeat","retailSeat"]},{id:"npc-b",required:false,accepts:["supportSeat"]},{id:"npc-c",required:false,accepts:["homeSeat"]}]};
 function compileSynthetic(w,stock,seats,seed){
  assert(w.level==="L0","no real package without admission");
  const roles=bindRoles(w,seed);
  if(roles.match.status!=="feasible")return{status:"unsupported_required_role",binding:null,manifest:null};
  const items=stockAllocate({...stock,seed}),people=population({...seats,seed});
  if(items.status!=="feasible"||people.status!=="feasible")return{status:"unsupported_required_allocation",binding:null,manifest:null};
  const manifest={roles:roles.match.allocations,omittedRoles:roles.match.unfilled,reachable:roles.graph.reachable,stock:items.allocations.map(a=>({assetId:"asset:"+a.slotId,...a,placement:stock.slots.find(s=>s.id===a.slotId).zone,definition:stock.sources.find(s=>s.id===a.sourceId).definition})),stockBalances:items.sources,unfilledStock:items.unfilled,actors:people.materialized,unassignedPopulationBudget:people.unassignedBudget};
  const normalized={...w,nodes:w.nodes.slice().sort((a,b)=>cmp(a.id,b.id)),edges:w.edges.slice().sort((a,b)=>cmp(a.id,b.id)),places:w.places.map(p=>({...p,refs:p.refs.slice().sort((a,b)=>cmp(typed(a),typed(b)))})).sort((a,b)=>cmp(a.id,b.id)),roles:w.roles.slice().sort((a,b)=>cmp(a.id,b.id))};
  const normSpec=s=>({sources:s.sources.slice().sort((a,b)=>cmp(a.id,b.id)),slots:s.slots.map(x=>({...x,accepts:x.accepts.slice().sort(cmp)})).sort((a,b)=>cmp(a.id,b.id)),...(s.budget===undefined?{}:{budget:s.budget})});
  const binding={regionId:w.regionId,regionCanonical:canon(normalized),recipeCanonical:canon({stock:normSpec(stock),seats:normSpec(seats)}),manifestCanonical:canon(manifest),catalogueBlob:pins["docs/research-data/catalogue-action-coverage-v0.1-2026-12-02.json"],generatorVersion:"u145-unit-capacity-lab-v1",seed};
  return{status:"research_L0_only",binding,manifest};
 }
 const checkRows=[];const ck=(name,ok)=>{assert(ok,name);checkRows.push(name)},reject=f=>{try{f();return false}catch{return true}};
 ck("actual catalog typed 443 definitions",defs.size===443);
 ck("historical actual source not eligible for real region",osm.actual.objects.total===3204&&osm.actual.roads.topology.components===4&&osm.actual.roads.actualModeAccessVerified===0&&osm.actual.references.relationsWithMissingMembers===91&&gis.actual_evidence_gate.L1.admission==="blocked"&&gis.actual_evidence_gate.L2.admission==="blocked");
 ck("legacy 3 scenario projections preserve authored stocks, events, population and graph",legacyRuns.length===3&&legacyRuns.every(x=>x.places.length===5&&x.zones.length===5&&x.edges.length===6&&x.reachable.length===5&&sum(x.initialLots.map(l=>l.quantity))===2&&x.population.additionalActors===0));
 ck("legacy pending not initialized",eq(legacyRuns.map(x=>sum(x.pending.map(y=>y.quantity))),[5,3,5])&&legacyRuns.every(x=>sum(x.lossRequests.map(y=>y.requestedLoss))===2&&x.initialLots.filter(l=>l.quantity===0).length===5));
 const role=bindRoles(world,19);ck("explicit connectors and unknown/blocked edges",eq(role.graph.reachable,["N0","N1","N2"])&&eq(role.graph.excludedEdges,["E23","E34"]));
 ck("capacity-aware role assignment and optional scarcity",role.match.status==="feasible"&&role.match.allocations.length===3&&eq(role.match.unfilled,["shelter"])&&role.match.allocations.find(a=>a.slotId==="retail").sourceId==="P2");
 ck("oneway graph no reverse link",eq(graph(["A","B"],[{id:"AB",a:"A",b:"B",access:"allowed",oneway:true}],"B").reachable,["B"]));
 let missing=clone(world);missing.roles.find(r=>r.id==="shelter").required=true;let fail=compileSynthetic(missing,stock,seats,19);
 ck("missing required role atomically rejects no fallback",fail.status==="unsupported_required_role"&&fail.manifest===null&&fail.binding===null);
 ck("real level cannot bypass evidence",reject(()=>compileSynthetic({...world,level:"L1"},stock,seats,19)));
 let bad=clone(stock);bad.slots[0].zone="zone:P2";ck("no teleportation of initial stock",reject(()=>stockAllocate(bad)));
 bad=clone(stock);bad.slots[0].definition=item("ready-food.dry-ration");ck("no cross-definition substitution",reject(()=>stockAllocate(bad)));
 bad=clone(stock);bad.sources[0].capacity=-1;ck("negative source budget rejected",reject(()=>stockAllocate(bad)));
 let impossible=clone(stock);impossible.sources.find(x=>x.id==="foodA").capacity=0;fail=compileSynthetic(world,impossible,seats,19);ck("required stock shortage rolls back entire manifest",fail.status==="unsupported_required_allocation"&&fail.manifest===null);
 let over=clone(seats);over.budget=3;ck("population budget validated",reject(()=>population(over)));
 const pop=population(seats);ck("explicit actor and seat conservation",pop.materialized.length===3&&pop.unassignedBudget===1&&uniq(pop.materialized.map(a=>a.actorId))&&pop.materialized.some(a=>a.actorId==="actor:player"));
 let empty=clone(seats);empty.sources.find(x=>x.id==="homeSeat").capacity=0;let pf=population(empty);ck("required player capacity failure atomic",pf.status==="infeasible"&&pf.materialized.length===0&&pf.unassignedBudget===4);
 const result=compileSynthetic(world,stock,seats,19);
 ck("synthetic package only, finite stock and actor placement",result.status==="research_L0_only"&&result.manifest.stock.length===3&&result.manifest.actors.length===3&&eq(result.manifest.unfilledStock,["d-optional-food"])&&result.manifest.stockBalances.every(x=>x.remaining===0));
 const permutation=x=>({...x,sources:x.sources.slice().reverse(),slots:x.slots.slice().reverse().map(s=>({...s,accepts:s.accepts.slice().reverse()}))});
 const w2={...world,nodes:world.nodes.slice().reverse(),edges:world.edges.slice().reverse(),places:world.places.slice().reverse().map(p=>({...p,refs:p.refs.slice().reverse()})),roles:world.roles.slice().reverse()};
 ck("canonical binding and manifest permutation invariant",eq(result,compileSynthetic(w2,permutation(stock),permutation(seats),19)));
 let changed=clone(world);changed.edges.find(e=>e.id==="E23").access="blocked";ck("same ID content change changes binding even if allocation unchanged",!eq(result.binding,compileSynthetic(changed,stock,seats,19).binding));
 ck("seed change is binding change",!eq(result.binding,compileSynthetic(world,stock,seats,20).binding));
 let wins=0,ties=0,reassignmentCases=0;
 for(let seed=0;seed<128;seed++){let spec={...stock,seed},a=allocate(spec),b=allocate(spec,{greedyOptional:true});
  assert(a.status==="feasible"&&a.allocations.length===3&&a.allocations.length>=b.allocations.length,"comparison");if(a.allocations.length>b.allocations.length)wins++;else ties++;if(a.reassignments>0)reassignmentCases++;
 }
 ck("optional augmenting paths repair greedy allocation",wins>0&&wins+ties===128);
 let rnd=0x1234abcd;const next=n=>{rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;return (rnd>>>8)%n};
 let cases={total:0,feasible:0,infeasible:0,optionalSlotsFilled:0,greedyStrictlyWorse:0,permutationMatches:0};
 for(let i=0;i<512;i++){
  const sourceN=1+next(4),slotN=1+next(7),sources=Array.from({length:sourceN},(_,j)=>({id:"S"+j,capacity:next(4)})),slots=Array.from({length:slotN},(_,j)=>({id:"T"+j,required:next(3)===0,accepts:sources.filter(()=>next(2)===1).map(s=>s.id)})),spec={seed:i,sources,slots};
  const exact=oracle(spec),a=allocate(spec),b=allocate(spec,{greedyOptional:true});cases.total++;
  assert((exact<0?a.status==="infeasible":a.status==="feasible"&&a.allocations.length===exact),"oracle mismatch");
  assert(eq(a,allocate(permutation(spec))),"allocation permutation mismatch");cases.permutationMatches++;
  if(exact<0)cases.infeasible++;else {cases.feasible++;cases.optionalSlotsFilled+=a.allocations.length-slots.filter(s=>s.required).length;if(a.allocations.length>b.allocations.length)cases.greedyStrictlyWorse++;}
 }
 ck("512 exhaustive-oracle comparisons and input permutations",cases.total===512&&cases.feasible+cases.infeasible===512&&cases.permutationMatches===512);
 const scaleSpec={seed:19,sources:Array.from({length:100},(_,i)=>({id:"S"+i,capacity:3})),slots:Array.from({length:360},(_,i)=>({id:"T"+i,required:i<150,accepts:Array.from({length:5},(_,k)=>"S"+((i*7+k*13)%100))}))};
 const scale=allocate(scaleSpec);ck("bounded larger unit-slot fixture",scale.status==="feasible"&&scale.allocations.length===300&&scale.unfilled.length===60&&scale.sources.every(s=>s.remaining===0));
 ck("no silent legacy modifications",legacyRuns.every(x=>x.population.player===1&&x.preparation.selection===null));
 const synthetic={...result.manifest};
 return{study:"U145",sourcePins:pins,execution:"same audit function executed in isolated JavaScript; native Node CLI not run; input Git blob metadata checked",actualGeographicEvidence:{kind:"prior_pinned_aggregates_only",historicalOSMObjects:osm.actual.objects.total,structuralComponents:osm.actual.roads.topology.components,unresolvedRelations:osm.actual.references.relationsWithMissingMembers,actualAccessVerified:osm.actual.roads.actualModeAccessVerified,L1:gis.actual_evidence_gate.L1.admission,L2:gis.actual_evidence_gate.L2.admission,actualRegionPackageCreated:false,actualAssetCreated:false},legacy:legacyRuns.map(x=>({scenario:x.scenario,places:x.places.length,zones:x.zones.length,edges:x.edges.length,reachable:x.reachable.length,initialLots:x.initialLots.length,initialUnits:sum(x.initialLots.map(l=>l.quantity)),pendingUnits:sum(x.pending.map(y=>y.quantity)),lossRequests:sum(x.lossRequests.map(y=>y.requestedLoss)),player:x.population.player,additionalActors:x.population.additionalActors})),synthetic:{roleGraph:role.graph,manifest:synthetic,bindingMethod:"canonical full-content equality, not cryptographic digest; tested only in memory"},comparison:{seeds:128,augmentingBetter:wins,ties,reassignmentCases,oracle:cases,largerFixture:{sources:100,slots:360,mandatory:150,matched:scale.allocations.length,unfilled:scale.unfilled.length,visitedEdges:scale.visitedEdges,reassignments:scale.reassignments}},checks:{passed:checkRows.length,total:checkRows.length,names:checkRows},limitations:["Only L0 authored topology/abstract zone and homogeneous unit slots; no geometric connector discovery, actual building interiors, real inventory or population inference.","Bipartite capacity solver does not handle joint multi-resource, mass/volume/grid packing or cross-stage global feasibility; slot compatibility and seats authored.","No actual GIS rerun, product runtime/save/CI, performance benchmark, or distribution realism; historical geography is an input gate only."]};
}
const inputs=Object.entries(pins).map(([path,sha])=>{const b=readFileSync(new URL('../'+path,import.meta.url));if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('pin mismatch: '+path);return JSON.parse(b.toString('utf8'));});
console.log(JSON.stringify(study(inputs,pins),null,2));
