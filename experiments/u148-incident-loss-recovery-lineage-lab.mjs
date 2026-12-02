// U148 research-only finite incident and repair transition lab.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const pins={
  "experiments/u127-nested-asset-content-and-attachment-results.json": "a4ccae75f198822ab6fea19c6c9e4614337d3a49",
  "experiments/u128-functional-repair-and-finite-input-results.json": "667107f06c947e01d510a940b6ab4caf17f28843",
  "experiments/u129-repurposing-salvage-space-results.json": "c5ea997d35b620c37d20721c836b98b748e60a50",
  "experiments/u147-dynamic-capacity-transition-results.json": "3c03438f78bf5c8c779f6beaf4234f06db513fee",
  "docs/research-data/canonical-world-interface-contract-v0.1-2026-12-02.json": "b9bef684a7db906fa608d12571d5a4ae4d040837"
};
function study(inputs,pins){
 const [u127,u128,u129,u147,contract]=inputs;
 const check=(v,m="assertion")=>{if(!v)throw Error(m)},cp=x=>JSON.parse(JSON.stringify(x)),cmp=(a,b)=>a<b?-1:a>b?1:0,own=(o,k)=>Object.hasOwn(o,k),sum=a=>a.reduce((x,y)=>x+y,0),uniq=a=>new Set(a).size===a.length;
 const canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort(cmp).map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",eq=(a,b)=>canon(a)===canon(b),keys=(x,k)=>x&&typeof x==="object"&&!Array.isArray(x)&&eq(Object.keys(x).sort(cmp),k.slice().sort(cmp));
 const safe=x=>typeof x==="string"&&/^[A-Za-z][A-Za-z0-9_.:-]{0,79}$/.test(x)&&!["constructor","prototype","__proto__"].includes(x),n=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000;
 const ground=()=>({kind:"ground"}),held=()=>({kind:"actor"}),inside=(parent,x,y)=>({kind:"inside",parent,x,y}),attached=()=>({kind:"attached",parent:"radio",slot:"cell"}),cargo=()=>({kind:"cargo",x:0,y:0}),H=(kind,ref)=>({kind,ref});
 const a=(kind,w,h,p,extra={})=>({kind,w,h,placement:p,condition:"intact",owner:"P",...extra});
 function initial(){
  const s={binding:"synthetic-u148-v1",revision:0,minute:0,assets:{
   bag:a("bag",3,3,held(),{limit:450,grid:[3,3],disabled:[],epoch:0}),
   bottle:a("bottle",1,1,inside("bag",0,0),{sealed:true}),
   blanket:a("blanket",2,1,inside("bag",1,0)),
   radio:a("radio",1,1,inside("bag",1,1)),
   cell:a("cell",1,1,attached()),
   crate:a("crate",2,1,cargo(),{limit:120,grid:[1,1],disabled:[]}),
   package:a("package",1,1,inside("crate",0,0)),
   tool:a("tool",1,1,ground())
  },vehicle:{operational:true,limit:300,grid:[2,2],disabled:[]},tokens:{},jobs:{},losses:{}};
  function root(root,count,mass,kind,holder){for(let i=0;i<count;i++){let k=root+":"+i;s.tokens[k]={root,mass,kind,holder:cp(holder)};}}
  for(let [k,count,m] of [["bag",5,20],["bottle",1,20],["blanket",6,30],["radio",1,80],["cell",1,30],["crate",3,50],["package",1,100],["tool",1,20]])root(k,count,m,"solid",H("asset",k));
  root("water",4,25,"liquid",H("asset","bottle"));root("patch",3,10,"repair_input",H("available","workbench"));return s;
 }
 const origin=initial(),roots=Object.keys(origin.tokens).sort(cmp),baseAssets=Object.keys(origin.assets).sort(cmp),total=sum(roots.map(k=>origin.tokens[k].mass));
 const children=(s,k)=>Object.keys(s.assets).filter(x=>["inside","attached"].includes(s.assets[x].placement.kind)&&s.assets[x].placement.parent===k);
 const owned=(s,k)=>roots.filter(x=>eq(s.tokens[x].holder,H("asset",k)));
 function mass(s,k){return sum(owned(s,k).map(x=>s.tokens[x].mass))+sum(children(s,k).map(x=>mass(s,x)));}
 const direct=(s,k)=>Object.keys(s.assets).filter(x=>s.assets[x].placement.kind===k),carry=s=>sum(direct(s,"actor").map(k=>mass(s,k))),payload=s=>sum(direct(s,"cargo").map(k=>mass(s,k))),liquid=s=>owned(s,"bottle").filter(x=>s.tokens[x].root==="water").length;
 const count=(s,k)=>roots.filter(x=>s.tokens[x].holder.kind===k).length;
 function cells(x,y,w,h){let z=[];for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)z.push(i+","+j);return z;}
 function validate(s){
  check(s.binding===origin.binding&&n(s.revision)&&n(s.minute)&&eq(Object.keys(s.tokens).sort(cmp),roots)&&baseAssets.every(k=>own(s.assets,k)),"binding/identity");
  function grid(d){check(Array.isArray(d.grid)&&d.grid.length===2&&d.grid.every(x=>n(x)&&x>=1&&x<=3)&&n(d.limit)&&Array.isArray(d.disabled)&&uniq(d.disabled)&&d.disabled.every(x=>cells(0,0,...d.grid).includes(x)),"capacity fields");}
  grid(s.vehicle);check(eq(s.vehicle.grid,[2,2])&&typeof s.vehicle.operational==="boolean","vehicle");
  const used=new Map();function occupy(k,cs){let q=used.get(k)??new Set();check(cs.every(c=>!q.has(c)),"overlap");for(let c of cs)q.add(c);used.set(k,q);}
  for(let [k,o] of Object.entries(s.assets)){
   check(safe(k)&&o.owner==="P"&&["intact","damaged","residue"].includes(o.condition),"asset fields");
   if(own(origin.assets,k)){let b=origin.assets[k];check(o.kind===b.kind&&o.w===b.w&&o.h===b.h,"definition identity");
    if(o.condition==="residue")check(k==="crate"&&!own(o,"grid")&&children(s,k).length===0,"residue contents");
    else if(b.grid){grid(o);check(eq(o.grid,b.grid),"nominal grid");}else check(!own(o,"grid"),"new container");
   }else check(k.startsWith("fragment:")&&o.kind==="fragment"&&o.w===1&&o.h===1&&o.condition==="damaged"&&owned(s,k).length===1&&s.tokens[owned(s,k)[0]].root==="crate","fragment identity");
   if(k==="bag")check(n(o.epoch)&&o.condition!=="residue","bag epoch");if(k==="bottle")check(typeof o.sealed==="boolean","seal");
   let p=o.placement;if(p.kind==="ground"||p.kind==="actor")check(keys(p,["kind"]),"direct placement");
   else if(p.kind==="inside"||p.kind==="cargo"){
    check(keys(p,p.kind==="inside"?["kind","parent","x","y"]:["kind","x","y"]),"placement keys");let d=p.kind==="inside"?s.assets[p.parent]:s.vehicle;
    check(d?.grid&&n(p.x)&&n(p.y)&&p.x+o.w<=d.grid[0]&&p.y+o.h<=d.grid[1],"nominal bounds");occupy(p.kind+":"+(p.parent??"V"),cells(p.x,p.y,o.w,o.h));
   }else if(p.kind==="attached"){check(k==="cell"&&eq(p,attached()),"attachment");occupy("attachment",["radio:cell"]);}
   else throw Error("placement");
   let c=k,seen=new Set();while(c!==null){check(own(s.assets,c)&&!seen.has(c),"cycle");seen.add(c);let p=s.assets[c].placement;c=["inside","attached"].includes(p.kind)?p.parent:null;}
  }
  let active=0,claims=new Set();
  for(let [k,j] of Object.entries(s.jobs)){
   check(safe(k)&&n(j.due)&&n(j.epoch)&&Array.isArray(j.inputs)&&j.inputs.length===2&&uniq(j.inputs)&&j.inputs.every(t=>s.tokens[t]?.root==="patch"),"job fields");
   const pending=["reserved","wip","paused_reserved","paused_wip"].includes(j.status);
   if(pending)active++;
   let h=j.status==="reserved"||j.status==="paused_reserved"?"reserved":j.status==="wip"||j.status==="paused_wip"||j.status==="abandoned_wip"?"wip":j.status==="completed"?"asset":j.status==="discarded"?"lost":null;
   check(h!==null||j.status==="cancelled_reservation","job state");
   // A cancelled reservation is history only; it has no current claim on the same tokens.
   if(h!==null)for(let t of j.inputs){check(!claims.has(t),"overlapping live/terminal claims");claims.add(t);let q=s.tokens[t].holder;
    check(h==="asset"?eq(q,H("asset","bag")):h==="lost"?q.kind==="lost"&&s.losses[q.ref]?.job===k:eq(q,H(h,k)),"job ownership");
   }
  }check(active<=1,"one active target");
  for(let k of roots){
   let t=s.tokens[k],b=origin.tokens[k],p=t.holder;check(t.root===b.root&&t.kind===b.kind&&t.mass===b.mass&&keys(p,["kind","ref"]),"origin/holder");
   if(p.kind==="asset"){
    check(own(s.assets,p.ref),"missing asset holder");
    check(t.root==="water"?p.ref==="bottle":t.root==="patch"?p.ref==="bag"&&claims.has(k):t.root==="crate"?p.ref==="crate"||p.ref.startsWith("fragment:"):p.ref===t.root,"wrong material holder");
   }else if(p.kind==="available")check(t.root==="patch"&&p.ref==="workbench"&&!claims.has(k),"free input");
   else if(p.kind==="reserved"||p.kind==="wip")check(t.root==="patch"&&claims.has(k)&&s.jobs[p.ref]?.inputs.includes(k),"orphan input");
   else if(p.kind==="lost")check(s.losses[p.ref]?.tokens.includes(k),"unrecorded loss");
   else throw Error("holder kind");
  }
  for(let [k,e] of Object.entries(s.losses))check(safe(k)&&["leak","break","discard"].includes(e.kind)&&e.tokens.length>0&&uniq(e.tokens)&&e.tokens.every(t=>eq(s.tokens[t]?.holder,H("lost",k))),"loss record");
  return true;
 }
 function deficit(s){
  validate(s);let d={};const add=(k,v)=>{if(v>0)d[k]=v;};
  add("actor:mass",carry(s)-650);add("vehicle:mass",payload(s)-s.vehicle.limit);
  for(let [k,o] of Object.entries(s.assets))if(o.grid){
   add(k+":mass",sum(children(s,k).map(c=>mass(s,c)))-o.limit);
   for(let c of children(s,k)){let a=s.assets[c],p=a.placement;if(p.kind==="inside")for(let cell of cells(p.x,p.y,a.w,a.h))if(o.disabled.includes(cell))add(k+":cell:"+cell,1);}
  }
  for(let k of direct(s,"cargo")){let a=s.assets[k],p=a.placement;for(let cell of cells(p.x,p.y,a.w,a.h))if(s.vehicle.disabled.includes(cell))add("vehicle:cell:"+cell,1);}
  return d;
 }
 function nonworse(b,a){let x=deficit(b),y=deficit(a);return Object.entries(y).every(([k,v])=>v<=(x[k]??0));}
 function place(s,k,p){
  check(own(s.assets,k)&&s.assets[k].placement.kind!=="attached","asset access/release");
  if(p.kind==="ground"||p.kind==="actor")check(keys(p,["kind"]),"direct destination");
  else if(p.kind==="inside"||p.kind==="cargo"){
   check(keys(p,p.kind==="inside"?["kind","parent","x","y"]:["kind","x","y"]),"destination schema");
   let a=s.assets[k],d=p.kind==="inside"?s.assets[p.parent]:s.vehicle;check(d?.grid&&n(p.x)&&n(p.y)&&p.x+a.w<=d.grid[0]&&p.y+a.h<=d.grid[1]&&!cells(p.x,p.y,a.w,a.h).some(x=>d.disabled.includes(x)),"destination mask/bounds");
  }else throw Error("destination kind");s.assets[k].placement=cp(p);
 }
 function lost(s,k,kind,tokens,job=null){check(!own(s.losses,k)&&tokens.length>0&&uniq(tokens)&&tokens.every(t=>own(s.tokens,t)&&s.tokens[t].holder.kind!=="lost"),"loss");for(let t of tokens)s.tokens[t].holder=H("lost",k);s.losses[k]={kind,tokens:tokens.slice().sort(cmp),job};}
 const active=s=>Object.entries(s.jobs).find(([_,j])=>["reserved","wip","paused_reserved","paused_wip"].includes(j.status));
 const ready=(s,j)=>s.assets.bag.condition==="damaged"&&s.assets.bag.epoch===j.epoch&&s.assets.tool.condition==="intact";
 function tick(s){
  s.minute++;let work=active(s);if(!work)return;let [k,j]=work;
  if(!["reserved","wip"].includes(j.status)||j.due>s.minute)return;
  if(!ready(s,j)){j.status="paused_"+j.status;return;}
  if(j.status==="reserved"){for(let t of j.inputs)s.tokens[t].holder=H("wip",k);j.status="wip";j.due=s.minute+1;}
  else{let d=cp(s);for(let t of j.inputs)d.tokens[t].holder=H("asset","bag");d.jobs[k].status="completed";d.assets.bag.condition="intact";d.assets.bag.limit=450;d.assets.bag.disabled=[];if(nonworse(s,d))Object.assign(s,d);else j.status="paused_wip";}
 }
 function breakCrate(s,k){check(s.assets.crate.condition!=="residue"&&children(s,"crate").length===0,"unload first");s.assets.crate.condition="residue";delete s.assets.crate.grid;delete s.assets.crate.limit;delete s.assets.crate.disabled;lost(s,k,"break",["crate:0"]);}
 function event(s,k,c){
  if(c.kind==="damage"){check(keys(c,["kind"]),"schema");s.assets.bag.condition="damaged";s.assets.bag.epoch++;s.assets.bag.limit=220;s.assets.bag.disabled=["2,0"];}
  else if(c.kind==="eject"){check(keys(c,["kind"])&&s.assets.bag.condition==="damaged"&&s.assets.blanket.placement.parent==="bag","ejection precondition");s.assets.blanket.placement=ground();s.assets.blanket.condition="damaged";}
  else if(c.kind==="puncture"){check(keys(c,["kind"]),"schema");s.assets.bottle.sealed=false;s.assets.bottle.condition="damaged";}
  else if(c.kind==="leak"){check(keys(c,["kind","units"])&&!s.assets.bottle.sealed&&n(c.units)&&c.units>0,"leak precondition");let ids=owned(s,"bottle").filter(t=>s.tokens[t].root==="water").slice(0,c.units);if(ids.length)lost(s,k,"leak",ids);}
  else if(c.kind==="accident"){check(keys(c,["kind"])&&s.assets.crate.placement.kind==="cargo"&&s.assets.package.placement.parent==="crate"&&s.assets.crate.condition!=="residue","accident precondition");s.vehicle.limit=100;s.vehicle.disabled=["1,0"];s.vehicle.operational=false;s.assets.package.placement=ground();s.assets.package.condition="damaged";breakCrate(s,k);}
  else if(c.kind==="tool_failure"||c.kind==="tool_recovery"){check(keys(c,["kind"]),"schema");s.assets.tool.condition=c.kind==="tool_failure"?"damaged":"intact";}
  else if(c.kind==="tick"){check(keys(c,["kind"]),"schema");tick(s);}
  else throw Error("unknown event");
 }
 function action(s,k,c){
  if(c.kind==="move"){check(keys(c,["kind","asset","to"]),"schema");place(s,c.asset,c.to);}
  else if(c.kind==="destroy"){check(keys(c,["kind"]),"schema");breakCrate(s,k);}
  else if(c.kind==="salvage"){check(keys(c,["kind"])&&s.assets.crate.condition==="residue","residue");let ts=owned(s,"crate");check(ts.length>=2,"retain last residue");let f="fragment:"+k;check(safe(f)&&!own(s.assets,f),"fragment");s.assets[f]=a("fragment",1,1,ground(),{condition:"damaged"});s.tokens[ts[0]].holder=H("asset",f);}
  else if(c.kind==="start"){check(keys(c,["kind","job"])&&safe(c.job)&&!own(s.jobs,c.job)&&!active(s)&&ready(s,{epoch:s.assets.bag.epoch}),"start conditions");let ts=roots.filter(t=>eq(s.tokens[t].holder,H("available","workbench"))).slice(0,2);check(ts.length===2,"input shortage");s.jobs[c.job]={status:"reserved",inputs:ts,epoch:s.assets.bag.epoch,due:s.minute+1};for(let t of ts)s.tokens[t].holder=H("reserved",c.job);}
  else if(["pause","resume","cancel","discard"].includes(c.kind)){check(keys(c,["kind","job"])&&own(s.jobs,c.job),"job");let j=s.jobs[c.job];
   if(c.kind==="pause"){check(["reserved","wip"].includes(j.status),"pause");j.status="paused_"+j.status;}
   else if(c.kind==="resume"){check(["paused_reserved","paused_wip"].includes(j.status)&&ready(s,j),"resume conditions");j.status=j.status.slice(7);j.due=s.minute+1;}
   else if(c.kind==="cancel"){check(["reserved","paused_reserved","wip","paused_wip"].includes(j.status),"cancel");if(["reserved","paused_reserved"].includes(j.status)){for(let t of j.inputs)s.tokens[t].holder=H("available","workbench");j.status="cancelled_reservation";}else j.status="abandoned_wip";}
   else{check(j.status==="abandoned_wip","discard actual WIP");lost(s,k,"discard",j.inputs,c.job);j.status="discarded";}
  }else throw Error("unknown action");
 }
 function session(){
  let state=initial(),journal=[],receipts=new Map();
  function submit(e){
   check(keys(e,["channel","id","revision","payload"])&&["actor","authority"].includes(e.channel)&&safe(e.id)&&n(e.revision),"envelope");
   let fp=canon(e),old=receipts.get(e.id);if(old)return old.fp===fp?cp(old.r):{status:"conflict",revision:state.revision};
   let r;if(e.revision!==state.revision)r={status:"stale",revision:state.revision};
   else{let d=cp(state);try{if(e.channel==="authority")event(d,e.id,e.payload);else action(d,e.id,e.payload);validate(d);
      if(e.channel==="actor")check(nonworse(state,d),"deficit worsened");for(let k of roots)if(state.tokens[k].holder.kind==="lost")check(eq(state.tokens[k].holder,d.tokens[k].holder),"terminal resurrection");
      d.revision++;state=d;journal.push(cp(e));r={status:"committed",revision:state.revision};
     }catch(err){r={status:"rejected",revision:state.revision,reason:String(err.message)};}}
   receipts.set(e.id,{fp,r:cp(r)});return cp(r);
  }return{submit,snapshot:()=>cp(state),journal:()=>cp(journal)};
 }
 const send=(s,channel,id,kind,extra={})=>s.submit({channel,id,revision:s.snapshot().revision,payload:{kind,...extra}}),E=(s,id,k,x)=>send(s,"authority",id,k,x),A=(s,id,k,x)=>send(s,"actor",id,k,x),ok=r=>r.status==="committed",no=r=>r.status==="rejected";
 const names=[],ck=(name,b)=>{check(b,name);names.push(name)},throws=f=>{try{f();return false}catch{return true}};
 function budget(s){let b={};for(let t of Object.values(s.tokens))b[t.holder.kind]=(b[t.holder.kind]??0)+t.mass;return b;}
 const report=s=>({carry:carry(s),waterUnits:liquid(s),cargoPayload:payload(s),assets:Object.keys(s.assets).length,deficits:deficit(s),massByState:budget(s)});
 ck("prior inputs",u127.passed===31&&u128.passed===33&&u129.passed===38&&u147.checks.passed===40&&contract.components.some(x=>x.name==="ResourceLedger"));
 ck("initial ledger",validate(origin)&&total===810&&carry(origin)===510&&payload(origin)===250&&eq(deficit(origin),{}));
 let s=session(),examples={initial:report(s.snapshot())},pre;
 ck("damage alone preserves contents",ok(E(s,"damage","damage"))&&carry(s.snapshot())===510&&liquid(s.snapshot())===4&&eq(deficit(s.snapshot()),{"bag:mass":190,"bag:cell:2,0":1}));examples.damage=report(s.snapshot());
 ck("explicit ejection preserves actual object",ok(E(s,"eject","eject"))&&carry(s.snapshot())===330&&eq(s.snapshot().assets.blanket.placement,ground())&&s.snapshot().assets.blanket.condition==="damaged"&&eq(deficit(s.snapshot()),{"bag:mass":10}));examples.ejection=report(s.snapshot());
 pre=s.snapshot();ck("repeat ejection and sealed leak rejected",no(E(s,"eject2","eject"))&&no(E(s,"sealed","leak",{units:2}))&&eq(pre,s.snapshot()));
 ck("puncture separate from leakage",ok(E(s,"puncture","puncture"))&&liquid(s.snapshot())===4&&carry(s.snapshot())===330);
 ck("actual leak updates mass and deficit",ok(E(s,"leak","leak",{units:2}))&&liquid(s.snapshot())===2&&carry(s.snapshot())===280&&budget(s.snapshot()).lost===50&&eq(deficit(s.snapshot()),{}));examples.leak=report(s.snapshot());
 let old={channel:"actor",id:"old",revision:s.snapshot().revision,payload:{kind:"move",asset:"blanket",to:inside("bag",1,0)}};
 ck("stale plan rejected",ok(E(s,"redamage","damage"))&&s.submit(old).status==="stale");
 pre=s.snapshot();ck("new placement in damaged cell rejected",no(A(s,"pickup","move",{asset:"blanket",to:inside("bag",1,0)}))&&eq(s.snapshot(),pre));
 ck("reservation not completion",ok(A(s,"start","start",{job:"J"}))&&count(s.snapshot(),"reserved")===2&&count(s.snapshot(),"available")===1&&s.snapshot().assets.bag.condition==="damaged");
 ck("target contention",no(A(s,"start2","start",{job:"K"})));
 ck("tick produces WIP",ok(E(s,"tick1","tick"))&&s.snapshot().minute===1&&count(s.snapshot(),"wip")===2);
 ck("pause retains WIP",ok(A(s,"pause","pause",{job:"J"}))&&ok(E(s,"tick2","tick"))&&s.snapshot().minute===2&&s.snapshot().jobs.J.status==="paused_wip"&&count(s.snapshot(),"wip")===2);
 ck("resume completes with same tokens",ok(A(s,"resume","resume",{job:"J"}))&&ok(E(s,"tick3","tick"))&&s.snapshot().jobs.J.status==="completed"&&count(s.snapshot(),"wip")===0&&count(s.snapshot(),"available")===1);
 ck("installed mass and contents not replenished",carry(s.snapshot())===300&&liquid(s.snapshot())===2&&eq(s.snapshot().assets.blanket.placement,ground())&&owned(s.snapshot(),"bag").filter(t=>s.snapshot().tokens[t].root==="patch").length===2);examples.repair=report(s.snapshot());
 ck("explicit damaged asset recovery",ok(A(s,"recover","move",{asset:"blanket",to:inside("bag",1,0)}))&&carry(s.snapshot())===480&&s.snapshot().assets.blanket.condition==="damaged");
 ck("leak bounded by remaining liquid",ok(E(s,"drain","leak",{units:999}))&&liquid(s.snapshot())===0&&carry(s.snapshot())===430&&budget(s.snapshot()).lost===100);
 ck("empty leak never creates water",ok(E(s,"empty","leak",{units:1}))&&liquid(s.snapshot())===0&&budget(s.snapshot()).lost===100&&Object.keys(s.snapshot().losses).length===2);
 let v=session();pre=v.snapshot();ck("loaded destruction refused",no(A(v,"destroy","destroy"))&&eq(pre,v.snapshot()));
 ck("compound accident preserves package and residue identities",ok(E(v,"crash","accident"))&&eq(v.snapshot().assets.package.placement,ground())&&v.snapshot().assets.package.condition==="damaged"&&v.snapshot().assets.crate.condition==="residue"&&payload(v.snapshot())===100&&budget(v.snapshot()).lost===50&&!v.snapshot().vehicle.operational);examples.accident=report(v.snapshot());
 ck("residue still occupies damaged cell",eq(deficit(v.snapshot()),{"vehicle:cell:1,0":1}));
 ck("fragment transfers existing material",ok(A(v,"fragment","salvage"))&&mass(v.snapshot(),"fragment:fragment")===50&&mass(v.snapshot(),"crate")===50&&payload(v.snapshot())===50&&Object.keys(v.snapshot().assets).length===9);
 pre=v.snapshot();ck("exhausted allowed salvage rejected",no(A(v,"fragment2","salvage"))&&eq(pre,v.snapshot()));
 ck("actual clear separate from destruction and repair",ok(A(v,"clear","move",{asset:"crate",to:ground()}))&&payload(v.snapshot())===0&&eq(deficit(v.snapshot()),{})&&!v.snapshot().vehicle.operational);examples.clear=report(v.snapshot());
 let t=session();check(ok(E(t,"damage","damage")));check(ok(A(t,"start","start",{job:"J"})));
 ck("cancel unused reservation releases input",ok(A(t,"cancel","cancel",{job:"J"}))&&count(t.snapshot(),"available")===3);
 ck("cancelled reservation history does not own reused inputs",ok(A(t,"restart","start",{job:"K"}))&&ok(E(t,"tick1","tick"))&&t.snapshot().jobs.K.status==="wip"&&count(t.snapshot(),"wip")===2);
 ck("tool loss pauses at due time",ok(E(t,"tool","tool_failure"))&&ok(E(t,"tick2","tick"))&&t.snapshot().jobs.K.status==="paused_wip"&&count(t.snapshot(),"wip")===2);
 ck("resume requires actual tool",no(A(t,"resume","resume",{job:"K"})));
 ck("new damage epoch blocks old completion",ok(E(t,"tool2","tool_recovery"))&&ok(E(t,"redamage","damage"))&&no(A(t,"staleResume","resume",{job:"K"}))&&count(t.snapshot(),"wip")===2);
 ck("abandon WIP not refundable",ok(A(t,"cancel2","cancel",{job:"K"}))&&count(t.snapshot(),"available")===1&&count(t.snapshot(),"wip")===2&&no(A(t,"shortage","start",{job:"L"})));
 ck("explicit WIP disposal lost not available",ok(A(t,"discard","discard",{job:"K"}))&&count(t.snapshot(),"wip")===0&&count(t.snapshot(),"available")===1&&budget(t.snapshot()).lost===20);examples.discard=report(t.snapshot());
 let z=session(),env={channel:"authority",id:"same",revision:0,payload:{kind:"damage"}},r=z.submit(env),after=z.snapshot();
 ck("exact retry and changed payload conflict",ok(r)&&eq(z.submit(env),r)&&eq(z.snapshot(),after)&&z.submit({...env,payload:{kind:"puncture"}}).status==="conflict");
 ck("actor cannot submit damage",no(A(z,"fake","damage"))&&eq(z.snapshot(),after));
 let b=cp(origin);b.tokens["water:0"].holder=H("lost","fake");ck("unrecorded loss rejected",throws(()=>validate(b)));
 b=cp(origin);b.tokens["patch:0"].holder=H("wip","fake");ck("orphan WIP rejected",throws(()=>validate(b)));
 b=cp(origin);b.tokens["crate:0"].holder=H("asset","radio");ck("wrong source holder rejected",throws(()=>validate(b)));
 function restore(j,snap){let f=session();for(let e of j)check(ok(f.submit(e)),"replay rejected");check(eq(f.snapshot(),snap),"snapshot differs from accepted replay");return f;}
 let replayed=0;for(let h of [s,v,t]){let j=cp(h.journal()),snap=cp(h.snapshot());check(eq(restore(j,snap).snapshot(),snap));replayed+=j.length;}
 ck("three accepted histories replay",replayed>0);
 b=s.snapshot();b.tokens["water:0"].holder=H("asset","bottle");b.losses.leak.tokens=b.losses.leak.tokens.filter(t=>t!=="water:0");
 ck("balanced tamper detected by trusted replay",validate(b)&&throws(()=>restore(s.journal(),b)));
 let matrix={total:0,conserved:0,replayMatches:0,rejections:0,unchangedOnReject:0};
 for(let m=0;m<32;m++){let f=session(),seq=[];if(m&1)seq.push(["authority","d","damage",{}]);if(m&2)seq.push(["authority","e","eject",{}]);if(m&4)seq.push(["authority","p","puncture",{}],["authority","l","leak",{units:2}]);if(m&8)seq.push(["authority","a","accident",{}]);if(m&16)seq.push(["actor","s","salvage",{}]);
  for(let [ch,k,kind,x] of seq){let before=f.snapshot();if(!ok(send(f,ch,k,kind,x))){matrix.rejections++;check(eq(before,f.snapshot()),"rejection mutation");matrix.unchangedOnReject++;}}
  let snap=f.snapshot();check(validate(snap)&&sum(Object.values(budget(snap)))===total,"conservation");matrix.conserved++;check(eq(restore(f.journal(),snap).snapshot(),snap));matrix.replayMatches++;matrix.total++;
 }
 ck("32 combined scenarios conserve ledger and replay",matrix.total===32&&matrix.conserved===32&&matrix.replayMatches===32&&matrix.rejections===matrix.unchangedOnReject);
 return {study:"U148",sourcePins:pins,execution:"isolated JavaScript, same stored function executed; source Git blob metadata checked; native Node CLI not executed",fixture:{assets:8,tokens:roots.length,accountedMass:total,units:"synthetic mass tokens, not real physical specifications"},examples,checks:{passed:names.length,total:names.length,names},matrix,replay:{histories:3,acceptedEvents:replayed},regression:{firstAttempt:"cancelled reservation history incorrectly treated as current WIP claim when tokens were reused",corrected:"cancelled_reservation distinct from abandoned_wip, no live claim from cancelled history; reused input regression checked"},limitations:["Separate authored state model using prior results, not imported U127/U128/U129/U147 or product Core.","Single stationary fictional actor/location; cargo payload only; no real accident physics or calibrated material, repair, leakage or time values.","Lost is out of recoverable account, not physical disappearance. No full residue removal, general recycling or WIP recovery recipe.","Trusted accepted journal replay only; no authenticated history, rejected receipt restoration, durable disk, scheduler, access delegation, concurrency or product integration."]};
}
const input=Object.entries(pins).map(([path,sha])=>{const b=readFileSync(new URL('../'+path,import.meta.url));if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('pin mismatch: '+path);return JSON.parse(b.toString('utf8'));});
console.log(JSON.stringify(study(input,pins),null,2));
