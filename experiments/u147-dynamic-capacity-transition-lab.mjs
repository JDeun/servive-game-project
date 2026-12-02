// U147 research-only dynamic capacity and identity preservation; no product runtime.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const pins={
  "src/simulation/core.mjs": "ef0b09239ff53f98191ae87ab2f31bc7cb4b79c0",
  "docs/research-data/canonical-world-interface-contract-v0.1-2026-12-02.json": "b9bef684a7db906fa608d12571d5a4ae4d040837",
  "experiments/u127-nested-asset-content-and-attachment-results.json": "a4ccae75f198822ab6fea19c6c9e4614337d3a49",
  "experiments/u146-composite-allocation-results.json": "95b999774bf07849ee0e2380320e4e880d03f62d"
};
function study(inputs,pins){
 const [core,contractText,nestedText,allocationText]=inputs,contract=JSON.parse(contractText),nested=JSON.parse(nestedText),allocation=JSON.parse(allocationText);
 const fail=m=>{throw Error(m)},assert=(v,m="assert")=>{if(!v)fail(m)},copy=x=>JSON.parse(JSON.stringify(x)),cmp=(a,b)=>a<b?-1:a>b?1:0,own=(o,k)=>Object.hasOwn(o,k);
 const canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort(cmp).map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}";
 const eq=(a,b)=>canon(a)===canon(b),sum=a=>a.reduce((x,y)=>x+y,0),int=x=>Number.isSafeInteger(x)&&x>=0&&x<=1000000,unique=a=>new Set(a).size===a.length;
 const keys=(o,ks)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&eq(Object.keys(o).sort(cmp),ks.slice().sort(cmp));
 const validId=s=>typeof s==="string"&&/^[A-Za-z][A-Za-z0-9_.:-]{0,79}$/.test(s)&&!["constructor","prototype","__proto__"].includes(s);
 const g=(place="A")=>({kind:"ground",place}),ac=actor=>({kind:"actor",actor}),co=(parent,x,y)=>({kind:"inside",parent,x,y}),at=(parent,slot)=>({kind:"attached",parent,slot}),cargo=(vehicle,x,y)=>({kind:"cargo",vehicle,x,y}),seat=(vehicle,seat)=>({kind:"seat",vehicle,seat});
 const asset=(id,owner,mass,w,h,placement,extra={})=>({id,owner,mass,w,h,placement,condition:"intact",...extra});
 function initial(){return {binding:"synthetic-u147-v1",revision:0,actors:{P:{bodyMass:1000,comfort:500,hard:650,location:g()},N:{bodyMass:900,comfort:400,hard:500,location:seat("V","passenger")}},vehicles:{V:{place:"A",owner:"P",seats:["driver","passenger"],disabledSeats:[],payloadLimit:3000,w:2,h:2,disabledCargo:[],operational:true}},assets:{
 bag:asset("bag","P",100,3,3,ac("P"),{container:{w:3,h:3,limit:500,disabled:[]}}),
 box:asset("box","P",50,1,2,co("bag",0,0),{container:{w:1,h:1,limit:150,disabled:[]}}),
 water:asset("water","P",120,1,1,co("box",0,0)),
 blanket:asset("blanket","P",180,2,1,co("bag",1,0)),
 radio:asset("radio","P",80,1,1,co("bag",1,1),{slots:["cell"]}),
 cell:asset("cell","P",30,1,1,at("radio","cell"),{compatible:["radio:cell"]}),
 crate:asset("crate","P",250,2,1,cargo("V",0,0)),
 other:asset("other","N",40,1,1,ac("N"))
 }};}
 const base=initial(),assetIds=Object.keys(base.assets).sort(cmp),actorIds=Object.keys(base.actors).sort(cmp),vehicleIds=Object.keys(base.vehicles).sort(cmp);
 function cells(x,y,w,h){let out=[];for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)out.push(a+","+b);return out;}
 function mask(m,w,h){assert(Array.isArray(m)&&unique(m)&&m.every(c=>cells(0,0,w,h).includes(c)),"invalid mask");}
 function validate(s){
  assert(s.binding===base.binding&&int(s.revision)&&eq(Object.keys(s.assets).sort(cmp),assetIds)&&eq(Object.keys(s.actors).sort(cmp),actorIds)&&eq(Object.keys(s.vehicles).sort(cmp),vehicleIds),"identity/binding");
  const placed=new Map(),usedSeats=new Set();
  const occupy=(k,cs)=>{let u=placed.get(k)??new Set();assert(cs.every(c=>!u.has(c)),"structural overlap");cs.forEach(c=>u.add(c));placed.set(k,u);};
  for(let [k,v] of Object.entries(s.vehicles)){
   const o=base.vehicles[k];assert(["A","B"].includes(v.place)&&v.owner===o.owner&&eq(v.seats,o.seats)&&v.w===o.w&&v.h===o.h&&int(v.payloadLimit)&&typeof v.operational==="boolean","vehicle fields");
   assert(Array.isArray(v.disabledSeats)&&unique(v.disabledSeats)&&v.disabledSeats.every(x=>v.seats.includes(x)),"seat mask");mask(v.disabledCargo,v.w,v.h);
  }
  for(let [k,a] of Object.entries(s.actors)){
   assert(a.bodyMass===base.actors[k].bodyMass&&int(a.comfort)&&int(a.hard)&&a.comfort<=a.hard,"actor capacity");
   let p=a.location;
   if(p.kind==="ground")assert(keys(p,["kind","place"])&&["A","B"].includes(p.place),"actor ground");
   else{assert(keys(p,["kind","vehicle","seat"])&&p.kind==="seat"&&own(s.vehicles,p.vehicle)&&s.vehicles[p.vehicle].seats.includes(p.seat),"actor seat");let z=p.vehicle+":"+p.seat;assert(!usedSeats.has(z),"duplicate seat");usedSeats.add(z);}
  }
  for(let [k,a] of Object.entries(s.assets)){
   let o=base.assets[k];assert(a.id===k&&a.owner===o.owner&&a.mass===o.mass&&a.w===o.w&&a.h===o.h&&["intact","damaged"].includes(a.condition)&&eq(a.slots??[],o.slots??[])&&eq(a.compatible??[],o.compatible??[]),"asset immutable fields");
   assert(Boolean(a.container)===Boolean(o.container),"container kind");
   if(a.container){assert(a.container.w===o.container.w&&a.container.h===o.container.h&&int(a.container.limit),"container limit");mask(a.container.disabled,a.container.w,a.container.h);}
   let p=a.placement;
   if(p.kind==="ground")assert(keys(p,["kind","place"])&&["A","B"].includes(p.place),"asset ground");
   else if(p.kind==="actor")assert(keys(p,["kind","actor"])&&own(s.actors,p.actor),"actor placement");
   else if(p.kind==="inside"||p.kind==="cargo"){
    assert(keys(p,p.kind==="inside"?["kind","parent","x","y"]:["kind","vehicle","x","y"]),"grid placement");
    let d=p.kind==="inside"?s.assets[p.parent]?.container:s.vehicles[p.vehicle];assert(d&&int(p.x)&&int(p.y)&&p.x+a.w<=d.w&&p.y+a.h<=d.h,"nominal bounds");
    occupy(p.kind+":"+(p.parent??p.vehicle),cells(p.x,p.y,a.w,a.h));
   }else if(p.kind==="attached"){
    assert(keys(p,["kind","parent","slot"])&&s.assets[p.parent]?.slots?.includes(p.slot)&&a.compatible?.includes(p.parent+":"+p.slot),"attachment");occupy("attach:"+p.parent,[p.slot]);
   }else fail("placement kind");
   let cur=k,seen=new Set();while(cur!==undefined){assert(!seen.has(cur)&&own(s.assets,cur),"cycle/missing ancestor");seen.add(cur);let p=s.assets[cur].placement;cur=["inside","attached"].includes(p.kind)?p.parent:undefined;}
  }return true;
 }
 const children=(s,k)=>Object.values(s.assets).filter(a=>["inside","attached"].includes(a.placement.kind)&&a.placement.parent===k).map(a=>a.id);
 function treeMass(s,k){return s.assets[k].mass+sum(children(s,k).map(c=>treeMass(s,c)));}
 function carried(s,k){return sum(Object.values(s.assets).filter(a=>a.placement.kind==="actor"&&a.placement.actor===k).map(a=>treeMass(s,a.id)));}
 function actorPlace(s,k){let p=s.actors[k].location;return p.kind==="ground"?p.place:s.vehicles[p.vehicle].place;}
 function rootPlace(s,k){let p=s.assets[k].placement;return p.kind==="ground"?p.place:p.kind==="actor"?actorPlace(s,p.actor):p.kind==="cargo"?s.vehicles[p.vehicle].place:rootPlace(s,p.parent);}
 function load(s,k){return sum(Object.entries(s.actors).filter(([_,a])=>a.location.kind==="seat"&&a.location.vehicle===k).map(([id,a])=>a.bodyMass+carried(s,id)))+sum(Object.values(s.assets).filter(a=>a.placement.kind==="cargo"&&a.placement.vehicle===k).map(a=>treeMass(s,a.id)));}
 function deficits(s){
  validate(s);let d={};const plus=(k,n)=>{if(n>0)d[k]=n;};
  for(let k of actorIds)plus("actor:"+k+":hardMass",carried(s,k)-s.actors[k].hard);
  for(let k of assetIds){let a=s.assets[k];if(!a.container)continue;plus("container:"+k+":mass",treeMass(s,k)-a.mass-a.container.limit);
   for(let c of children(s,k)){let item=s.assets[c],p=item.placement;if(p.kind!=="inside")continue;for(let xy of cells(p.x,p.y,item.w,item.h))if(a.container.disabled.includes(xy))plus("container:"+k+":disabledCell:"+xy,1);}
  }
  for(let k of vehicleIds){let v=s.vehicles[k];plus("vehicle:"+k+":payload",load(s,k)-v.payloadLimit);
   for(let a of Object.values(s.actors))if(a.location.kind==="seat"&&a.location.vehicle===k&&v.disabledSeats.includes(a.location.seat))plus("vehicle:"+k+":disabledSeat:"+a.location.seat,1);
   for(let a of Object.values(s.assets)){let p=a.placement;if(p.kind==="cargo"&&p.vehicle===k)for(let xy of cells(p.x,p.y,a.w,a.h))if(v.disabledCargo.includes(xy))plus("vehicle:"+k+":disabledCargo:"+xy,1);}
  }return d;
 }
 function walking(s,k){let a=s.actors[k],m=carried(s,k);return a.location.kind!=="ground"?"not_on_foot":m>a.hard?"blocked_overload":m>a.comfort?"burdened":"normal";}
 function driving(s,k,a){let v=s.vehicles[k];if(!v||!eq(s.actors[a].location,seat(k,"driver")))return "not_driver";if(!v.operational)return "disabled_vehicle";return Object.keys(deficits(s)).some(x=>x.startsWith("vehicle:"+k+":"))?"blocked_capacity":"allowed";}
 function access(s,a,k){assert(own(s.assets,k)&&rootPlace(s,k)===actorPlace(s,a),"not local");let t=s.assets[k];while(true){assert(t.owner===a,"permission");let p=t.placement;
  if(p.kind==="actor")assert(p.actor===a,"actor custody");if(p.kind==="cargo")assert(s.vehicles[p.vehicle].owner===a,"vehicle custody");
  if(!["inside","attached"].includes(p.kind))break;t=s.assets[p.parent];}}
 function destination(s,a,k,p){
  assert(p&&typeof p==="object","destination");
  if(p.kind==="ground")assert(keys(p,["kind","place"])&&p.place===actorPlace(s,a),"ground destination");
  else if(p.kind==="actor")assert(keys(p,["kind","actor"])&&p.actor===a,"actor destination");
  else if(p.kind==="inside"||p.kind==="attached"){assert(keys(p,p.kind==="inside"?["kind","parent","x","y"]:["kind","parent","slot"]),"parent destination");access(s,a,p.parent);
   if(p.kind==="inside"){let t=s.assets[k],c=s.assets[p.parent].container;assert(c&&int(p.x)&&int(p.y)&&p.x+t.w<=c.w&&p.y+t.h<=c.h&&!cells(p.x,p.y,t.w,t.h).some(x=>c.disabled.includes(x)),"disabled or out-of-bounds destination cell");}
  }else if(p.kind==="cargo"){assert(keys(p,["kind","vehicle","x","y"]),"cargo schema");let v=s.vehicles[p.vehicle],t=s.assets[k];assert(v&&v.owner===a&&v.place===actorPlace(s,a)&&int(p.x)&&int(p.y)&&p.x+t.w<=v.w&&p.y+t.h<=v.h&&!cells(p.x,p.y,t.w,t.h).some(x=>v.disabledCargo.includes(x)),"cargo access/mask");}
  else fail("destination kind");
 }
 function nonworsening(before,after){let x=deficits(before),y=deficits(after);return Object.entries(y).every(([k,n])=>n<=(x[k]??0));}
 function shock(s,e){
  if(e==="bag_damage"){s.assets.bag.condition="damaged";s.assets.bag.container.limit=300;s.assets.bag.container.disabled=["2,0"];}
  else if(e==="fatigue"){s.actors.P.comfort=350;s.actors.P.hard=450;}
  else if(e==="vehicle_damage"){s.vehicles.V.payloadLimit=2200;s.vehicles.V.disabledSeats=["driver"];s.vehicles.V.disabledCargo=["1,0"];}
  else if(e==="vehicle_failure")s.vehicles.V.operational=false;
  else if(e==="bag_recovery"){s.assets.bag.condition="intact";s.assets.bag.container.limit=500;s.assets.bag.container.disabled=[];}
  else if(e==="rest_recovery"){s.actors.P.comfort=500;s.actors.P.hard=650;}
  else if(e==="vehicle_recovery"){s.vehicles.V.payloadLimit=3000;s.vehicles.V.disabledSeats=[];s.vehicles.V.disabledCargo=[];s.vehicles.V.operational=true;}
  else fail("event not authored");
 }
 function act(s,a,c){
  assert(own(s.actors,a)&&c&&typeof c==="object","actor request");
  if(["move","detach","attach"].includes(c.kind)){
   assert(keys(c,["kind","asset","to"]),"asset schema");access(s,a,c.asset);let p=s.assets[c.asset].placement;
   if(c.kind==="detach")assert(p.kind==="attached"&&c.to.kind!=="attached","detach requires attachment");
   else if(c.kind==="attach")assert(p.kind!=="attached"&&c.to.kind==="attached","attach requires free part");
   else assert(p.kind!=="attached"&&c.to.kind!=="attached","explicit detach/attach");
   destination(s,a,c.asset,c.to);s.assets[c.asset].placement=copy(c.to);
  }else if(c.kind==="repack"){
   assert(keys(c,["kind","container","placements"])&&Array.isArray(c.placements)&&c.placements.length>0&&unique(c.placements.map(x=>x.asset)),"repack schema");access(s,a,c.container);
   for(let x of c.placements){assert(keys(x,["asset","x","y"]),"repack entry");access(s,a,x.asset);let p=s.assets[x.asset].placement;assert(p.kind==="inside"&&p.parent===c.container,"existing contents only");let d=co(c.container,x.x,x.y);destination(s,a,x.asset,d);s.assets[x.asset].placement=d;}
  }else if(c.kind==="board"){
   assert(keys(c,["kind","vehicle","seat"])&&s.actors[a].location.kind==="ground","board state");let v=s.vehicles[c.vehicle];assert(v&&v.owner===a&&v.place===actorPlace(s,a)&&v.seats.includes(c.seat)&&!v.disabledSeats.includes(c.seat),"board permission/seat");s.actors[a].location=seat(c.vehicle,c.seat);
  }else if(c.kind==="unboard"){assert(keys(c,["kind"])&&s.actors[a].location.kind==="seat","unboard state");s.actors[a].location=g(actorPlace(s,a));}
  else if(c.kind==="walk"){assert(keys(c,["kind","to"])&&["A","B"].includes(c.to)&&c.to!==actorPlace(s,a)&&["normal","burdened"].includes(walking(s,a)),"walk capacity");s.actors[a].location=g(c.to);}
  else if(c.kind==="drive"){assert(keys(c,["kind","vehicle","to"])&&["A","B"].includes(c.to)&&c.to!==actorPlace(s,a)&&driving(s,c.vehicle,a)==="allowed","drive capacity");s.vehicles[c.vehicle].place=c.to;}
  else fail("unknown command");
 }
 function session(){
  let state=initial(),journal=[],receipts=new Map();
  function submit(env){
   assert(keys(env,["channel","id","expectedRevision","actor","payload"])&&["actor","event"].includes(env.channel)&&validId(env.id)&&int(env.expectedRevision),"envelope");
   assert(env.channel==="actor"?own(state.actors,env.actor):env.actor==="authority","channel");
   let k=env.channel+":"+env.actor+":"+env.id,fp=canon(env),prev=receipts.get(k);if(prev)return prev.fp===fp?copy(prev.receipt):{status:"conflict",revision:state.revision};
   let r;
   if(env.expectedRevision!==state.revision)r={status:"stale",revision:state.revision};
   else{let draft=copy(state);try{if(env.channel==="event")shock(draft,env.payload);else act(draft,env.actor,env.payload);validate(draft);
     if(env.channel==="actor")assert(nonworsening(state,draft),"capacity deficit worsened");
     draft.revision++;state=draft;journal.push(copy(env));r={status:"committed",revision:state.revision};
    }catch(e){r={status:"rejected",revision:state.revision,reason:String(e.message)};}}
   receipts.set(k,{fp,receipt:copy(r)});return copy(r);
  }return{submit,snapshot:()=>copy(state),journal:()=>copy(journal),receiptCount:()=>receipts.size};
 }
 const E=(s,id,payload,rev=s.snapshot().revision)=>s.submit({channel:"event",actor:"authority",id,expectedRevision:rev,payload}),A=(s,id,payload,rev=s.snapshot().revision,actor="P")=>s.submit({channel:"actor",actor,id,expectedRevision:rev,payload});
 const move=(asset,to)=>({kind:"move",asset,to}),ok=x=>x.status==="committed",no=x=>x.status==="rejected",checks=[],ck=(name,v)=>{assert(v,name);checks.push(name)},reject=f=>{try{f();return false}catch{return true}};
 ck("pinned prior contract and legacy constraints",core.includes("cfg.bag.maxG")&&core.includes("cells.has(cell)")&&contract.components.some(x=>x.name==="AssetInstance")&&nested.passed===31&&allocation.checks.passed===11);
 ck("initial shape and one-count nested mass",validate(base)&&treeMass(base,"bag")===560&&treeMass(base,"box")===170&&treeMass(base,"radio")===110&&carried(base,"P")===560&&load(base,"V")===1190&&sum(Object.values(base.assets).map(a=>a.mass))===850);
 ck("comfort distinct from hard limit",eq(deficits(base),{})&&walking(base,"P")==="burdened");
 let s=session(),snap=s.snapshot();
 ck("trusted damage preserves assets",ok(E(s,"damage","bag_damage"))&&eq(Object.keys(s.snapshot().assets),Object.keys(snap.assets))&&eq(deficits(s.snapshot()),{"container:bag:mass":160,"container:bag:disabledCell:2,0":1}));
 ck("fatigue reduces carry cap without deletion",ok(E(s,"fatigue","fatigue"))&&deficits(s.snapshot())["actor:P:hardMass"]===110&&walking(s.snapshot(),"P")==="blocked_overload");
 let before=s.snapshot();ck("overload walk denied",no(A(s,"walk",{kind:"walk",to:"B"}))&&eq(before,s.snapshot()));
 ck("new placement on damaged cell denied",no(A(s,"blocked",move("radio",co("bag",2,0))))&&eq(before,s.snapshot()));
 ck("explicit set-down resolves deficits and preserves owner",ok(A(s,"drop",move("blanket",g())))&&eq(deficits(s.snapshot()),{})&&s.snapshot().assets.blanket.owner==="P"&&treeMass(s.snapshot(),"bag")===380&&walking(s.snapshot(),"P")==="burdened");
 ck("reacquisition cannot worsen deficit",no(A(s,"pickup",move("blanket",co("bag",1,0))))&&eq(s.snapshot().assets.blanket.placement,g()));
 ck("capacity recovery does not auto-pickup",ok(E(s,"repair","bag_recovery"))&&ok(E(s,"rest","rest_recovery"))&&eq(s.snapshot().assets.blanket.placement,g())&&walking(s.snapshot(),"P")==="normal");
 ck("explicit reacquisition same identity",ok(A(s,"pickup2",move("blanket",co("bag",1,0))))&&treeMass(s.snapshot(),"bag")===560);
 let q=session();ck("loaded box preserves child placement and mass",ok(A(q,"boxout",move("box",g())))&&eq(q.snapshot().assets.water.placement,co("box",0,0))&&treeMass(q.snapshot(),"box")===170&&carried(q.snapshot(),"P")===390);
 before=q.snapshot();ck("cycle denied",no(A(q,"cycle",move("box",co("box",0,0))))&&eq(before,q.snapshot()));
 ck("foreign custody denied",no(A(q,"other",move("other",g())))&&eq(before,q.snapshot()));
 ck("generic move cannot detach",no(A(q,"cell-move",move("cell",g())))&&eq(before,q.snapshot()));
 ck("detach and reattach same component",ok(A(q,"detach",{kind:"detach",asset:"cell",to:g()}))&&treeMass(q.snapshot(),"radio")===80&&ok(A(q,"attach",{kind:"attach",asset:"cell",to:at("radio","cell")}))&&treeMass(q.snapshot(),"radio")===110);
 ck("structural overlap denied",no(A(q,"collision",move("radio",co("bag",1,0)))));
 let rep=session();ck("batch repack unchanged mass",ok(A(rep,"repack",{kind:"repack",container:"bag",placements:[{asset:"box",x:2,y:1},{asset:"blanket",x:0,y:0},{asset:"radio",x:1,y:1}]}))&&treeMass(rep.snapshot(),"bag")===560);
 before=rep.snapshot();ck("invalid batch repack atomic",no(A(rep,"badpack",{kind:"repack",container:"bag",placements:[{asset:"box",x:0,y:0},{asset:"blanket",x:0,y:0}]}))&&eq(before,rep.snapshot()));
 let v=session();ck("board couples carried mass and payload",ok(A(v,"board",{kind:"board",vehicle:"V",seat:"driver"}))&&load(v.snapshot(),"V")===2750&&driving(v.snapshot(),"V","P")==="allowed");
 ck("vehicle shock retains occupants and cargo",ok(E(v,"damage","vehicle_damage"))&&eq(deficits(v.snapshot()),{"vehicle:V:payload":550,"vehicle:V:disabledSeat:driver":1,"vehicle:V:disabledCargo:1,0":1})&&eq(v.snapshot().actors.P.location,seat("V","driver")));
 before=v.snapshot();ck("drive blocked without ejection",no(A(v,"drive",{kind:"drive",vehicle:"V",to:"B"}))&&eq(before,v.snapshot()));
 ck("unload decreases load without seat repair",ok(A(v,"unload",move("crate",g())))&&load(v.snapshot(),"V")===2500&&deficits(v.snapshot())["vehicle:V:payload"]===300&&driving(v.snapshot(),"V","P")==="blocked_capacity");
 ck("explicit exit resolves seat and payload",ok(A(v,"exit",{kind:"unboard"}))&&load(v.snapshot(),"V")===940&&eq(deficits(v.snapshot()),{}));
 ck("disabled seat denies new boarding",no(A(v,"reboard",{kind:"board",vehicle:"V",seat:"driver"})));
 ck("repair does not reload cargo",ok(E(v,"repair","vehicle_recovery"))&&eq(v.snapshot().assets.crate.placement,g())&&ok(A(v,"board2",{kind:"board",vehicle:"V",seat:"driver"})));
 ck("mechanical failure independently blocks driving",ok(E(v,"failure","vehicle_failure"))&&driving(v.snapshot(),"V","P")==="disabled_vehicle"&&no(A(v,"drive2",{kind:"drive",vehicle:"V",to:"B"})));
 ck("repaired vehicle moves passengers and descendants together",ok(E(v,"repair2","vehicle_recovery"))&&ok(A(v,"drive3",{kind:"drive",vehicle:"V",to:"B"}))&&actorPlace(v.snapshot(),"P")==="B"&&actorPlace(v.snapshot(),"N")==="B"&&rootPlace(v.snapshot(),"water")==="B"&&rootPlace(v.snapshot(),"crate")==="A");
 let t=session(),env={channel:"actor",actor:"P",id:"proposal",expectedRevision:0,payload:move("blanket",g())};
 ck("capacity shock invalidates stale proposal",ok(E(t,"fatigue","fatigue"))&&t.submit(env).status==="stale"&&eq(t.snapshot().assets.blanket.placement,co("bag",1,0)));
 let sr=t.submit(env),rc=t.receiptCount();ck("retry stable and conflicting payload rejected",eq(sr,t.submit(env))&&t.receiptCount()===rc&&t.submit({...env,payload:move("box",g())}).status==="conflict");
 let evt={channel:"event",actor:"authority",id:"damage",expectedRevision:t.snapshot().revision,payload:"bag_damage"},first=t.submit(evt),after=t.snapshot();
 ck("event retry idempotent",ok(first)&&eq(t.submit(evt),first)&&eq(t.snapshot(),after));
 ck("unknown actor patch rejected",no(A(t,"patch",{kind:"setCapacity",hard:9999}))&&eq(t.snapshot(),after));
 let old=copy(base);old.assets.radio.placement=co("bag",0,0);ck("overlap corruption rejected",reject(()=>validate(old)));
 old=copy(base);old.assets.box.placement=co("box",0,0);ck("cycle corruption rejected",reject(()=>validate(old)));
 old=copy(base);delete old.assets.water;ck("unexplained missing identity rejected",reject(()=>validate(old)));
 old=copy(base);old.actors.P.location=seat("V","passenger");ck("duplicate seat structural error",reject(()=>validate(old)));
 let x=copy(base),y=copy(base);x.assets.bag.container.limit=300;y.actors.P.comfort=350;y.actors.P.hard=450;
 ck("separate deficit vectors cannot net a new overload",!nonworsening(x,y));
 // The first draft of this test omitted the lowered comfort limit; reject such malformed fixture.
 let invalid=copy(base);invalid.actors.P.hard=450;ck("comfort greater than hard limit is invalid input",reject(()=>validate(invalid)));
 let z=session();assert(ok(A(z,"board",{kind:"board",vehicle:"V",seat:"driver"})));assert(ok(E(z,"v","vehicle_damage")));assert(ok(A(z,"u",move("crate",g()))));assert(ok(A(z,"exit",{kind:"unboard"})));assert(ok(E(z,"b","bag_damage")));assert(ok(E(z,"f","fatigue")));assert(ok(A(z,"drop",move("blanket",g()))));
 let end=z.snapshot(),log=z.journal(),restore=session();for(let e of JSON.parse(JSON.stringify(log)))assert(ok(restore.submit(e)),"replay");
 ck("committed journal deterministic replay",eq(end,restore.snapshot())&&log.length===7&&end.revision===7);
 let matrix={total:0,committed:0,rejected:0,conservation:0,unchangedOnReject:0};
 const events=["bag_damage","fatigue","vehicle_damage"],actions=[move("blanket",g()),move("box",g()),move("radio",co("bag",2,0)),{kind:"walk",to:"B"},{kind:"board",vehicle:"V",seat:"driver"}];
 for(let boarded of [false,true])for(let m=0;m<8;m++)for(let c of actions){
  let u=session();if(boarded)assert(ok(A(u,"initial-board",{kind:"board",vehicle:"V",seat:"driver"})));for(let i=0;i<3;i++)if(m&(1<<i))assert(ok(E(u,"shock"+i,events[i])));
  let pre=u.snapshot(),r=A(u,"act",c),post=u.snapshot();matrix.total++;
  if(ok(r)){matrix.committed++;assert(nonworsening(pre,post),"deficit worsened");}else{matrix.rejected++;assert(eq(pre,post),"failed changed state");matrix.unchangedOnReject++;}
  assert(eq(Object.keys(post.assets).sort(cmp),assetIds)&&sum(Object.values(post.assets).map(a=>a.mass))===850&&validate(post),"conservation");matrix.conservation++;
 }
 ck("80 condition action combinations preserve assets and rejection atomicity",matrix.total===80&&matrix.conservation===80&&matrix.unchangedOnReject===matrix.rejected);
 return {study:"U147",sourcePins:pins,execution:"isolated JavaScript same stored function executed; source Git blob metadata checked; native Node CLI not executed",fixture:{assets:8,actors:2,vehicles:1,assetMass:850,units:"synthetic mass units; not realistic loads or calibrated limits"},examples:{nestedInitial:{bag:560,box:170,radio:110},combinedShock:{bagContentExcess:160,actorHardExcess:110,disabledOccupiedCells:1},afterSetDown:{bagMass:380,actorLoad:380,deficits:0},vehicle:{boardedPayload:2750,afterDamageExcess:550,afterUnloadPayload:2500,afterExitPayload:940},journalReplay:{committed:log.length,finalRevision:end.revision}},checks:{passed:checks.length,total:checks.length,names:checks},matrix,limitations:["Fixed asset identities and immutable test mass only; no consumption, spill, destructive loss, actual physiology, timed travel, physical load calibration or global recovery planning.","Stationary co-location/owner-only access and synthetic A/B movement; not real access, consent, traffic or route verification.","Authority vs actor channel is a trusted harness boundary, not authentication. Committed journal replay only; rejected receipt persistence, disk/CAS/crash and real product integration not tested.","Componentwise no-worsening is a proposed conservative policy; complex multi-stage recovery, shared capacity, and bag damage movement rule require separate design. All action exceptions are treated as rejected in this lab, not a production system-error classification."]};
}
const inputs=Object.entries(pins).map(([path,sha])=>{const b=readFileSync(new URL('../'+path,import.meta.url));if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('pin mismatch: '+path);return b.toString('utf8');});
console.log(JSON.stringify(study(inputs,pins),null,2));
