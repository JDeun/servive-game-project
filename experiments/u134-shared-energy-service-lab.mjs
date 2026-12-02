// Research-only pinned source runner; not a production loader/security sandbox.
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=dirname(fileURLToPath(import.meta.url)),[tinyRoot,pathRoot,graphRoot]=process.argv.slice(2);
if(!tinyRoot||!pathRoot||!graphRoot)throw Error('usage: node experiments/u134-shared-energy-service-lab.mjs TINYQUEUE_CHECKOUT NGRAPH_PATH_CHECKOUT GRAPHLIB_CHECKOUT');
const ownPins={
  "u102-turn-threshold-region-lab.mjs": "cf2f0251ec7139b6c26925f2dee7852bdce9c71d",
  "u130-integrated-action-registry-lab.mjs": "d4d4239f7220bb18b3183730750b95233fc893ef",
  "u132-upstream-scheduler-routing-lab.mjs": "7eb73a510f8c86ddb23099ffcd46c622bfe595e7",
  "u133-broadcast-energy-routing-lab.mjs": "f06dd967154b533f307ff20fbc1cb26a1fabbe49"
},upstreamPins={
  "tiny": {
    "repo": "mourner/tinyqueue",
    "ref": "6f4349d466d79c6ccd3d243f26356efd65ac5b05",
    "files": {
      "index.js": "813c9eb8539fcc78918e0835c852153a4a159478",
      "LICENSE": "2b7cd9d34ce49efe275c407edad891f7db085052"
    }
  },
  "path": {
    "repo": "anvaka/ngraph.path",
    "ref": "3dba5d04ace3317b487bee1f6e0e614ae57cd4f5",
    "files": {
      "a-star/NodeHeap.js": "10d2410e4db29f3d3f31d66581b007904927cf28",
      "a-star/makeSearchStatePool.js": "56477a3d88802dba157a701ca529d077126b8938",
      "a-star/heuristics.js": "049e733d7023d827938d6edc3107671ff956e72b",
      "a-star/defaultSettings.js": "39ca7f5522fdcdc91789dddc35c070947cff2c58",
      "a-star/a-star.js": "16fbc0726c282dbcc8551e4cdf2304a4b27532f1",
      "LICENSE": "bba5b4ae0346535e70a9589f9cbb0060119fef32"
    }
  }
},graphPin={
  "repo": "dagrejs/graphlib",
  "ref": "b68a0f9131f35ce08b59a66f37b90e7d2de792e6",
  "files": {
    "dist/graphlib.cjs": "efbf962fc3f719832ce43d32baea9ce25abb504a",
    "LICENSE": "7d7dd94248124266417a4438f2e8900578b637a8"
  }
};
function pinned(p,sha){let b=readFileSync(p);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('pin mismatch: '+p);return b.toString('utf8');}
const own=Object.entries(ownPins).map(([p,h])=>pinned(resolve(root,p),h));
const mods=Object.fromEntries(Object.entries(upstreamPins).map(([k,g])=>[k,Object.entries(g.files).map(([p,h])=>pinned(resolve(k==='tiny'?tinyRoot:pathRoot,p),h))]));
const graphFiles=Object.entries(graphPin.files).map(([p,h])=>pinned(resolve(graphRoot,p),h));
function run134(own,mods,graphFiles){
 const check=(v,m="expectation")=>{if(!v)throw Error(m);},copy=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const patch=(s,a,b)=>{check(s.includes(a)&&s.indexOf(a)===s.lastIndexOf(a),"anchor "+a.slice(0,100));return s.replace(a,b);};
 let m={exports:{}};Function("module","exports",graphFiles[0])(m,m.exports);const gl=m.exports;check(gl.version==="4.0.8","bundle version");
 const source=own[3].slice(own[3].indexOf("function run133(own,mods)"),own[3].indexOf("\nconst result=run133(own,mods);"));
 const prior=Function(patch(source,' return{study:"U133",',' return{extension:ext,route,TinyQueue:up.TinyQueue,study:"U133",')+"\nreturn run133;")()(own,mods);
 check(prior.passed===30&&prior.failed===0,"U133 regression");
 const route=prior.route,TinyQueue=prior.TinyQueue;
 // Positive facts only; quantitative allocation and consumption never happen in this evaluator.
 function closure(seeds,rules){const facts=new Set(seeds);for(let pass=0;pass<=rules.length;pass++){let changed=false;for(const r of rules)if(!facts.has(r.out)&&r.any.some(and=>and.every(x=>facts.has(x)))){facts.add(r.out);changed=true;}if(!changed)return [...facts].sort();}throw Error("positive closure bound");}
 function structural(rules){let g=new gl.Graph({directed:true});for(let r of rules){g.setNode(r.out);for(let and of r.any)for(let input of and)g.setEdge(input,r.out);}let scc=gl.alg.tarjan(g).map(c=>c.sort()).sort((a,b)=>a.join(",").localeCompare(b.join(",")));let topo=null;try{topo=gl.alg.topsort(g);}catch(e){if(e.name!=="CycleException")throw e;}return{scc,topo};}
 const rules=[
  {out:"supply",any:[["sourceOn","sourceHealthy","budget"]]},
  {out:"cool",any:[["supply","coldRequested","coldHealthy"]]},
  {out:"pump",any:[["supply","waterRequested","waterHealthy","raw","space"]]},
  {out:"tx",any:[["supply","txRequested","txHealthy"]]},
  {out:"light",any:[["supply","lightRequested","lightHealthy"]]},
  {out:"distribution",any:[["ready"],["pump"]]},
  {out:"radioPower",any:[["supply","radioLinked"],["localCell"]]}
 ];
 const cycleRules=[{out:"x",any:[["y"]]},{out:"y",any:[["x"],["seed"]]}];
 let ext=prior.extension;
 ext=patch(ext,'binding="U133-reception-fixture"','binding="U134-service-fixture"');
 ext=patch(ext,'cell:{slots:1,part:"cell"}}','cell:{slots:1,part:"cell"},facility:{slots:1,fixed:true}}');
 ext=patch(ext,'spare:["cell","lane",0]}','spare:["cell","lane",0],sitePower:["facility","lane",0],coldStore:["facility","lane",0],waterUnit:["facility","lane",0],txUnit:["facility","lane",0],lightUnit:["facility","lane",0]}');
 ext=patch(ext,'["box","book","cloth","jacket","bottle","abstract","lamp","radio1","radio2","cell1","cell2","spare"];','["box","book","cloth","jacket","bottle","abstract","lamp","radio1","radio2","cell1","cell2","spare","sitePower","coldStore","waterUnit","txUnit","lightUnit"];');
 ext=patch(ext,'listener:null}:{}),...(def==="cell"?{charge:0}:{})','listener:null,powerMode:"cell",gridConnected:false}:{}),...(def==="cell"?{charge:0}:{}),...(def==="facility"?{on:false}:{})');
 ext=patch(ext,'eventSeq:0,tx:{A:true,B:true}','eventSeq:0,tx:{A:true,B:true},site:{remaining:12,used:0,charged:{cell1:0,cell2:0,spare:0},priority:"communications",alloc:[],at:0,raw:4,ready:0,delivered:0,foodAge:0,maintenance:2,maintUsed:0,chargeTarget:null,chargeBy:null,txManaged:false}');
 ext=patch(ext,'receipts:[],attentive:true,viewRev:0','receipts:[],attentive:true,waterCollected:0,siteObservation:null,viewRev:0');
 ext=patch(ext,'receipts:clone(p.receipts),attentive:p.attentive,routes:','receipts:clone(p.receipts),attentive:p.attentive,waterCollected:p.waterCollected,siteObservation:clone(p.siteObservation),routes:');
 ext=patch(ext,'channel:a.channel,output:a.output}:{}),...(a.def==="cell"?{charge:a.charge}:{})','channel:a.channel,output:a.output,powerMode:a.powerMode}:{}),...(a.def==="cell"?{charge:a.charge}:{}),...(a.def==="facility"?{on:a.on}:{})');
 ext=patch(ext,'  configureRadio:spec(',`  configureFacility:spec(["target","mode"],["target"],["configureFacility"]),
  setPriority:spec(["target","policy"],["target"],["setPriority"]),
  gridLink:spec(["target","mode"],["target"],["gridLink"]),
  chargeRequest:spec(["target","host"],["target","host"],["chargeRequest"]),
  stopCharge:spec(["target"],["target"],["stopCharge"]),
  collectWater:spec(["target"],["target"],["collectWater"]),
  repairFacility:spec(["target","source"],["target","source"],["repairFacility"]),
  inspectSite:spec(["target"],["target"],["inspectSite"]),
  configureRadio:spec(`);
 ext=patch(ext,' const effects={',` const effects={
  configureFacility(s,j){let a=accessible(s,j,j.args.target);guard(a.def==="facility","facility");a.on=j.args.mode==="on";if(j.args.target==="txUnit")s.site.txManaged=true;touch(a);},
  setPriority(s,j){accessible(s,j,j.args.target);guard(j.args.target==="sitePower","operator");s.site.priority=j.args.policy;},
  gridLink(s,j){let a=accessible(s,j,j.args.target);guard(a.def==="radio"&&(j.args.mode==="cell"||path(s,j.args.target).room==="lane"),"link");a.powerMode=j.args.mode;a.gridConnected=j.args.mode==="grid";touch(a);},
  chargeRequest(s,j){let c=accessible(s,j,j.args.target);accessible(s,j,j.args.host);guard(j.args.host==="sitePower"&&c.def==="cell"&&c.rel==="placed"&&c.loc==="lane"&&(!s.site.chargeTarget||s.site.chargeTarget===j.args.target),"charge request");s.site.chargeTarget=j.args.target;s.site.chargeBy=j.actor;},
  stopCharge(s,j){accessible(s,j,j.args.target);guard(j.args.target==="sitePower","operator");s.site.chargeTarget=null;s.site.chargeBy=null;},
  collectWater(s,j){accessible(s,j,j.args.target);guard(j.args.target==="waterUnit"&&s.site.ready>0,"no output");s.site.ready--;s.site.delivered++;s.actors[j.actor].waterCollected++;},
  repairFacility(s,j){let a=accessible(s,j,j.args.target);accessible(s,j,j.args.source);guard(a.def==="facility"&&a.damaged&&j.args.source==="sitePower"&&s.site.maintenance>0&&s.actors[j.actor].tool,"repair");s.site.maintenance--;s.site.maintUsed++;a.damaged=false;touch(a);},
  inspectSite(s,j){accessible(s,j,j.args.target);guard(j.args.target==="sitePower","site");let z=s.site;s.actors[j.actor].siteObservation={at:s.t,remaining:z.remaining,ready:z.ready,allocation:clone(z.alloc),allocationAt:z.at,foodAge:z.foodAge};},`);
 ext=patch(ext,'guard(a.rel==="placed"&&a.loc!==j.args.dest,"placement")','guard(a.rel==="placed"&&a.loc!==j.args.dest&&!defs[a.def].fixed,"placement")');
 ext=patch(ext,'capacity(s,j.args.dest,a.slots);a.loc=j.args.dest;touch(a);},','capacity(s,j.args.dest,a.slots);disconnectSite(s,j.args.target);a.loc=j.args.dest;touch(a);},');
 ext=patch(ext,'unassigned(a);a.loc=j.args.host;a.rel="attached";touch(a);touch(h);','unassigned(a);disconnectSite(s,j.args.target);a.loc=j.args.host;a.rel="attached";touch(a);touch(h);');
 ext=patch(ext,'if(c.action==="configureRadio"&&',`if(c.action==="configureFacility"&&!["on","off"].includes(c.args.mode))return false;if(c.action==="gridLink"&&!["grid","cell"].includes(c.args.mode))return false;if(c.action==="setPriority"&&!["communications","preservation","water"].includes(c.args.policy))return false;if(c.action==="configureRadio"&&`);
 ext=patch(ext,'  if(c.op==="broadcast"){','  if(c.op==="facilityDamage"){assert(["sitePower","coldStore","waterUnit","txUnit","lightUnit"].includes(c.target)&&typeof c.damaged==="boolean","facility damage");s.assets[c.target].damaged=c.damaged;touch(s.assets[c.target]);return{accepted:true};}\n  if(c.op==="broadcast"){');
 ext=patch(ext,' function radioPhase(s,due){',` const cellCaps={cell1:3,cell2:2,spare:2};
 function disconnectSite(s,id){let a=s.assets[id];if(a.def==="radio")a.gridConnected=false;if(s.site.chargeTarget===id){s.site.chargeTarget=null;s.site.chargeBy=null;}}
 function servicePhase(s){
  let z=s.site;z.alloc=[];z.at=s.t;
  const requested=(id)=>s.assets[id].on,healthy=(id)=>!s.assets[id].damaged;
  let seeds=[];if(requested("sitePower"))seeds.push("sourceOn");if(healthy("sitePower"))seeds.push("sourceHealthy");if(z.remaining>0)seeds.push("budget");
  for(const [id,prefix] of [["coldStore","cold"],["waterUnit","water"],["txUnit","tx"],["lightUnit","light"]]){if(requested(id))seeds.push(prefix+"Requested");if(healthy(id))seeds.push(prefix+"Healthy");}
  if(z.raw>0)seeds.push("raw");if(z.ready<2)seeds.push("space");if(z.ready>0)seeds.push("ready");
  const possible=new Set(closure(seeds,rules));let capacity=possible.has("supply")?Math.min(3,z.remaining):0;
  const allocate=(load,units,mode,transfer=false)=>{if(units>capacity)return false;capacity-=units;z.remaining-=units;if(!transfer)z.used+=units;z.alloc.push({load,units,mode});return true;};
  const radioIds=["radio1","radio2"];
  const policies={communications:["txUnit",...radioIds,"coldStore","waterUnit","lightUnit","charge"],preservation:["coldStore","lightUnit","txUnit",...radioIds,"waterUnit","charge"],water:["waterUnit","coldStore","txUnit",...radioIds,"lightUnit","charge"]};
  let cold="off";
  for(const load of policies[z.priority]){
   if(load==="coldStore"&&possible.has("cool")){if(allocate(load,2,"full"))cold="full";else if(allocate(load,1,"limited"))cold="limited";}
   else if(load==="waterUnit"&&possible.has("pump")&&allocate(load,2,"produce")){z.raw--;z.ready++;}
   else if(load==="txUnit"&&z.txManaged&&possible.has("tx"))allocate(load,1,"transmit");
   else if(load==="lightUnit"&&possible.has("light"))allocate(load,1,"light");
   else if(radioIds.includes(load)){let r=s.assets[load];if(r.on&&!r.damaged&&r.powerMode==="grid"&&r.gridConnected&&path(s,load).room==="lane")allocate(load,1,"radio");}
   else if(load==="charge"&&z.chargeTarget){let id=z.chargeTarget,c=s.assets[id];if(c.def==="cell"&&c.rel==="placed"&&c.loc==="lane"&&c.charge<cellCaps[id]&&(c.owner==="shared"||c.owner===z.chargeBy)&&(s.assets.sitePower.owner==="shared"||s.assets.sitePower.owner===z.chargeBy)&&allocate("charge:"+id,1,"charge",true)){c.charge++;z.charged[id]++;touch(c);}}
  }
  z.foodAge+=cold==="full"?0:cold==="limited"?1:2;
 }
 function radioPhase(s,due){`);
 const before='let cellId=children(s,id).find(k=>s.assets[k].rel==="attached"&&s.assets[k].def==="cell");if(!cellId)continue;\n   let cell=s.assets[cellId];if(cell.charge<=0)continue;\n   cell.charge--;s.energyUsed[cellId]++;touch(cell);';
 ext=patch(ext,before,`if(radio.powerMode==="grid"){if(!radio.gridConnected||path(s,id).room!=="lane"||!s.site.alloc.some(x=>x.load===id&&x.mode==="radio"))continue;}
   else {let cellId=children(s,id).find(k=>s.assets[k].rel==="attached"&&s.assets[k].def==="cell");if(!cellId)continue;let cell=s.assets[cellId];if(cell.charge<=0)continue;cell.charge--;s.energyUsed[cellId]++;touch(cell);}`);
 ext=patch(ext,'if(!s.tx[e.channel]||e.channel!==radio.channel)continue;','if(!s.tx[e.channel]||(s.site.txManaged&&!s.site.alloc.some(x=>x.load==="txUnit"&&x.mode==="transmit"))||e.channel!==radio.channel)continue;');
 ext=patch(ext,'}}radioPhase(s,due);}','}}servicePhase(s);radioPhase(s,due);}');
 ext=patch(ext,'c.charge+s.energyUsed[id]===budget','c.charge<=cellCaps[id]&&c.charge+s.energyUsed[id]===budget+s.site.charged[id]');
 ext=patch(ext,'r.def==="radio"&&typeof r.on==="boolean"','r.def==="radio"&&["cell","grid"].includes(r.powerMode)&&typeof r.gridConnected==="boolean"&&(!r.gridConnected||r.powerMode==="grid"&&path(s,id).room==="lane")&&typeof r.on==="boolean"');
 ext=patch(ext,'  assert(s.binding===binding&&',`  let z=s.site,ints=[z.remaining,z.used,z.raw,z.ready,z.delivered,z.foodAge,z.maintenance,z.maintUsed,z.at,...Object.values(z.charged)];
  assert(ints.every(x=>Number.isSafeInteger(x)&&x>=0)&&eq(Object.keys(z.charged).sort(),["cell1","cell2","spare"]),"site state");
  assert(z.remaining+z.used+Object.values(z.charged).reduce((a,b)=>a+b,0)===12,"site energy conservation");
  assert(z.raw+z.ready+z.delivered===4&&z.ready<=2&&Object.values(s.actors).reduce((a,p)=>a+p.waterCollected,0)===z.delivered,"water service conservation");
  assert(z.maintenance+z.maintUsed===2&&z.at<=s.t&&["communications","preservation","water"].includes(z.priority)&&typeof z.txManaged==="boolean","site policy");
  assert(z.chargeTarget===null?z.chargeBy===null:has(cellCaps,z.chargeTarget)&&has(s.actors,z.chargeBy),"charge binding");
  assert(Array.isArray(z.alloc)&&new Set(z.alloc.map(x=>x.load)).size===z.alloc.length&&z.alloc.every(x=>Number.isInteger(x.units)&&x.units>0&&x.units<=2)&&z.alloc.reduce((a,x)=>a+x.units,0)<=3,"site allocation");
  for(const id of ["sitePower","coldStore","waterUnit","txUnit","lightUnit"]){let a=s.assets[id];assert(a.def==="facility"&&a.loc==="lane"&&a.rel==="placed"&&typeof a.on==="boolean","fixed facility");}
  assert(s.binding===binding&&`);
 check(ext.split('Object.keys(f.s.assets).length===14').length===3,"fixture count");ext=ext.replaceAll('Object.keys(f.s.assets).length===14','Object.keys(f.s.assets).length===19');
 const regression=Function("TinyQueue","closure","rules",ext+"\nreturn study();")(TinyQueue,closure,rules);check(regression.passed===44,"U130 extension "+JSON.stringify(regression.results.filter(r=>!r.pass)));
 const head=ext.slice(0,ext.indexOf(' test("A01 registry'));check(head.length>0);
 const api=Function("TinyQueue","closure","rules",head+"\nreturn {initial,transact,view,restore,eq};\n}\nreturn study();")(TinyQueue,closure,rules);
 const rows=[];let boundaries=0,combos=0;
 const test=(name,f)=>{try{let detail=f();rows.push({name,pass:true,...(detail===undefined?{}:{detail})});}catch(e){rows.push({name,pass:false,error:String(e.message)});}};
 const reject=f=>{let bad=false;try{f();}catch{bad=true;}check(bad,"expected rejection");};
 function fixture(){let s=api.initial(),n=0;
  const trust=(op,fields={},opts={})=>{let z=api.transact(s,{id:"e"+(++n),op,...fields},"trusted",opts);s=z.state;return z.result;};
  const act=(a,fields)=>{let v=api.view(s,a),z=api.transact(s,{actor:a,id:"a"+(++n),now:v.now,viewRev:v.viewRev,...fields});s=z.state;return z.result;};
  const start=(a,action,args)=>act(a,{op:"start",action,args}),tick=()=>trust("tick"),job=(a,action,args)=>{let j=start(a,action,args);check(j.accepted,"admission");tick();return j.job;};
  const at=(actor,place="lane")=>trust("env",{actor,field:"place",value:place});
  const config=(target,mode="on",a="P")=>job(a,"configureFacility",{target,mode});
  const priority=(policy,a="P")=>job(a,"setPriority",{target:"sitePower",policy});
  const send=(origin,when=s.t+1,status="closed")=>trust("broadcast",{origin,at:when,channel:"A",edge:"direct",status});
  const alloc=()=>Object.fromEntries(s.site.alloc.map(x=>[x.load,x]));
  const view=a=>api.view(s,a);
  return{get s(){return s;},trust,act,start,tick,job,at,config,priority,send,alloc,view,plan:a=>{let v=view(a);return route(v.routes,v.place,"yard");}};
 }
 function prepare(f,policy="communications"){f.at("P");f.at("N");f.priority(policy);f.config("coldStore");f.config("waterUnit");f.config("txUnit");f.config("lightUnit");}
 test("S01 actual pinned U133 and U130 regression",()=>check(prior.passed===30&&regression.passed===44));
 test("S02 actual Graphlib structure and topological order",()=>{let g=structural(rules);check(g.topo&&g.scc.every(x=>x.length===1)&&g.topo.indexOf("sourceOn")<g.topo.indexOf("supply")&&g.topo.indexOf("supply")<g.topo.indexOf("cool"));return{version:gl.version,components:g.scc.length};});
 test("S03 cyclic dependency not self-supporting; explicit seed allows closure",()=>{let g=structural(cycleRules);check(g.topo===null&&g.scc.some(x=>x.join(",")==="x,y"));check(!closure([],cycleRules).includes("x")&&closure(["seed"],cycleRules).includes("x"));});
 test("S04 alternative source and AND dependency",()=>{check(closure(["localCell"],rules).includes("radioPower")&&!closure(["sourceOn","sourceHealthy","coldRequested","coldHealthy"],rules).includes("cool")&&closure(["sourceOn","sourceHealthy","budget","coldRequested","coldHealthy"],rules).includes("cool"));});
 test("S05 installed facility is not automatically operating",()=>{let f=fixture();f.at("P");f.config("coldStore");check(f.s.site.remaining===12&&!f.alloc().coldStore&&f.s.site.foodAge===2);});
 test("S06 same proposals different power priorities",()=>{let a=fixture(),b=fixture();prepare(a,"communications");prepare(b,"water");a.config("sitePower");b.config("sitePower");check(a.alloc().txUnit.units===1&&a.alloc().coldStore.units===2&&!a.alloc().waterUnit&&b.alloc().waterUnit.units===2&&b.alloc().coldStore.mode==="limited"&&!b.alloc().txUnit);return{communications:a.s.site.alloc,water:b.s.site.alloc};});
 test("S07 source rate and total budget never exceeded",()=>{let f=fixture();prepare(f);f.config("sitePower");for(let i=0;i<7;i++){check(f.s.site.alloc.reduce((a,x)=>a+x.units,0)<=3&&f.s.site.remaining>=0);f.tick();}check(f.s.site.remaining===0&&f.s.site.used===12&&!f.s.site.alloc.length);});
 test("S08 independent loads under device damage",()=>{let f=fixture();prepare(f);f.trust("facilityDamage",{target:"coldStore",damaged:true});f.config("sitePower");check(!f.alloc().coldStore&&f.alloc().txUnit&&f.alloc().waterUnit&&f.s.assets.coldStore.damaged);});
 test("S09 power loss and restoration do not repair or reset food age",()=>{let f=fixture();f.at("P");f.config("coldStore");f.trust("facilityDamage",{target:"coldStore",damaged:true});f.config("sitePower");let age=f.s.site.foodAge;f.config("sitePower","off");f.config("sitePower");check(f.s.assets.coldStore.damaged&&!f.alloc().coldStore&&f.s.site.foodAge===age+4);});
 test("S10 actual repair consumes finite maintenance and keeps history",()=>{let f=fixture();f.at("P");f.config("coldStore");f.trust("facilityDamage",{target:"coldStore",damaged:true});f.config("sitePower");let age=f.s.site.foodAge;let j=f.job("P","repairFacility",{target:"coldStore",source:"sitePower"});check(f.s.jobs[j].status==="done"&&!f.s.assets.coldStore.damaged&&f.s.site.maintenance===1&&f.s.site.foodAge===age&&f.alloc().coldStore.mode==="full");});
 test("S11 repair without power not equivalent to service",()=>{let f=fixture();f.at("P");f.config("coldStore");f.trust("facilityDamage",{target:"coldStore",damaged:true});f.job("P","repairFacility",{target:"coldStore",source:"sitePower"});check(!f.s.assets.coldStore.damaged&&!f.alloc().coldStore&&f.s.site.remaining===12);});
 test("S12 raw water and actual collection separate",()=>{let f=fixture();f.at("P");f.config("waterUnit");f.config("sitePower");check(f.s.site.ready===1&&f.s.site.raw===3&&f.s.site.delivered===0);f.job("P","collectWater",{target:"waterUnit"});check(f.view("P").waterCollected===1&&f.s.site.delivered===1&&f.s.site.ready===1&&f.s.site.raw===2);});
 test("S13 shared water collection contention one actual unit",()=>{let f=fixture();f.at("P");f.at("N");f.config("waterUnit");f.config("sitePower");f.config("sitePower","off");let a=f.start("P","collectWater",{target:"waterUnit"}),b=f.start("N","collectWater",{target:"waterUnit"});f.tick();check(f.s.jobs[a.job].status==="done"&&f.s.jobs[b.job].status==="paused"&&f.s.site.delivered===1&&f.s.site.ready===0);});
 test("S14 full water tank stops input drain; empty raw never mints",()=>{let f=fixture();f.at("P");f.config("waterUnit");f.config("sitePower");f.tick();let b=f.s.site.remaining;f.tick();check(f.s.site.ready===2&&f.s.site.remaining===b);for(let i=0;i<4;i++)f.job("P","collectWater",{target:"waterUnit"});check(f.s.site.raw===0&&f.s.site.ready===0&&f.s.site.delivered===4);let e=f.s.site.remaining;f.tick();check(f.s.site.remaining===e);});
 test("S15 cell charge from one bounded source; no transfer at full",()=>{let f=fixture();f.at("P","room");f.job("P","configureRadio",{target:"radio1",power:"on",channel:"A",output:"speaker"});f.tick();f.job("P","detach",{target:"cell1"});f.job("P","move",{target:"cell1",dest:"lane"});f.at("P");f.config("sitePower");f.job("P","chargeRequest",{target:"cell1",host:"sitePower"});check(f.s.assets.cell1.charge===2&&f.s.site.charged.cell1===1);f.tick();check(f.s.assets.cell1.charge===3&&f.s.site.charged.cell1===2);let b=f.s.site.remaining;f.tick();check(f.s.site.remaining===b&&f.s.energyUsed.cell1===2);});
 test("S16 charger request cannot charge attached or remote cell",()=>{let f=fixture();f.at("P");f.config("sitePower");let j=f.job("P","chargeRequest",{target:"cell1",host:"sitePower"});check(f.s.jobs[j].status==="paused"&&f.s.site.charged.cell1===0&&f.s.site.chargeTarget===null);});
 test("S17 power-link actual location and exclusive source use",()=>{let f=fixture();f.job("P","move",{target:"radio1",dest:"lane"});f.at("P");f.job("P","gridLink",{target:"radio1",mode:"grid"});f.job("P","configureRadio",{target:"radio1",power:"on",channel:"A",output:"speaker"});check(f.s.energyUsed.cell1===0&&!f.alloc().radio1);f.config("sitePower");check(f.alloc().radio1.units===1&&f.s.energyUsed.cell1===0&&f.s.site.remaining===11);});
 test("S18 relocation breaks shared connection without silent cell fallback",()=>{let f=fixture();f.job("P","move",{target:"radio1",dest:"lane"});f.at("P");f.job("P","gridLink",{target:"radio1",mode:"grid"});f.job("P","configureRadio",{target:"radio1",power:"on",channel:"A",output:"speaker"});f.config("sitePower");let b=f.s.site.remaining;f.job("P","move",{target:"radio1",dest:"room"});check(!f.alloc().radio1&&f.s.site.remaining===b&&f.s.energyUsed.cell1===0);});
 test("S19 transmitter power changes actual remote reception without changing road",()=>{let a=fixture(),b=fixture();for(let f of [a,b]){f.at("P");f.config("txUnit");f.config("coldStore");f.config("lightUnit");f.at("P","room");f.job("P","configureRadio",{target:"radio1",power:"on",channel:"A",output:"headphones"});f.at("N");}a.priority("communications","N");b.priority("preservation","N");a.send("notice");b.send("notice");a.config("sitePower","on","N");b.config("sitePower","on","N");check(a.view("P").receipts.some(r=>r.origin==="notice")&&!b.view("P").receipts.length&&a.s.roadOpen.direct===b.s.roadOpen.direct&&a.plan("P").edges[0]==="via1"&&b.plan("P").edges[0]==="direct");return{communication:a.s.site.alloc,preservation:b.s.site.alloc};});
 test("S20 hidden allocation and inspection cost",()=>{let f=fixture();f.at("P");f.config("coldStore");f.config("sitePower");check(!Object.hasOwn(f.view("N"),"site")&&f.view("N").siteObservation===null);let j=f.job("P","inspectSite",{target:"sitePower"});check(f.s.jobs[j].status==="done"&&f.view("P").siteObservation!==null&&f.view("N").siteObservation===null&&f.view("P").siteObservation.allocationAt<f.view("P").siteObservation.at);});
 test("S21 fixed facility cannot move or forged public grid event",()=>{let f=fixture();f.at("P");let j=f.job("P","move",{target:"sitePower",dest:"room"});check(f.s.jobs[j].status==="paused"&&f.s.assets.sitePower.loc==="lane"&&!f.act("P",{op:"facilityDamage",target:"coldStore",damaged:true}).accepted);});
 test("S22 power and material state remain finite on abort",()=>{let f=fixture();f.at("P");f.config("coldStore");let j=f.start("P","configureFacility",{target:"sitePower",mode:"on"});let b=copy(f.s);reject(()=>f.trust("tick",{}, {fault:"before-publish"}));check(api.eq(b,f.s));f.tick();check(f.s.jobs[j.job].status==="done"&&f.s.site.remaining===10);});
 test("S23 saved balance/allocations and actual receipt replay",()=>{let f=fixture(),ck=()=>{check(api.eq(api.restore(JSON.stringify(f.s)),f.s));boundaries++;};ck();f.at("P");ck();f.config("waterUnit");ck();f.config("coldStore");ck();f.priority("water");ck();f.config("sitePower");ck();f.job("P","collectWater",{target:"waterUnit"});ck();f.trust("facilityDamage",{target:"coldStore",damaged:true});ck();f.job("P","repairFacility",{target:"coldStore",source:"sitePower"});ck();f.trust("close");ck();});
 test("S24 balanced energy forgery and water receipt forgery rejected by replay",()=>{let f=fixture();f.at("P");f.config("waterUnit");f.config("sitePower");let v=copy(f.s);v.site.remaining++;v.site.used--;reject(()=>api.restore(JSON.stringify(v)));v=copy(f.s);v.site.ready--;v.site.delivered++;v.actors.N.waterCollected++;reject(()=>api.restore(JSON.stringify(v)));});
 test("S25 closure stops consumption and supply",()=>{let f=fixture();prepare(f);f.config("sitePower");f.trust("close");let b=copy(f.s);reject(()=>f.tick());check(api.eq(b,f.s));});
 test("S26 source enabled, failed, priority combinations conserve",()=>{for(let on of [false,true])for(let damage of [false,true])for(let policy of ["communications","water","preservation"]){let f=fixture();prepare(f,policy);f.trust("facilityDamage",{target:"sitePower",damaged:damage});f.config("sitePower",on?"on":"off");check((f.s.site.alloc.length>0)===(on&&!damage)&&f.s.site.alloc.reduce((a,x)=>a+x.units,0)<=3&&f.s.site.remaining+f.s.site.used===12);combos++;}});
 test("S27 returning a relocated grid radio requires explicit reconnection",()=>{let f=fixture();f.job("P","move",{target:"radio1",dest:"lane"});f.at("P");f.job("P","gridLink",{target:"radio1",mode:"grid"});f.job("P","configureRadio",{target:"radio1",power:"on",channel:"A",output:"speaker"});f.config("sitePower");f.job("P","move",{target:"radio1",dest:"room"});f.at("P","room");let b=f.s.site.remaining;f.job("P","move",{target:"radio1",dest:"lane"});check(!f.alloc().radio1&&f.s.site.remaining===b&&f.s.energyUsed.cell1===0);f.at("P");f.job("P","gridLink",{target:"radio1",mode:"grid"});check(f.alloc().radio1.units===1);});
 test("S28 returning a moved charging cell does not revive a past request",()=>{let f=fixture();f.at("P","room");f.job("P","configureRadio",{target:"radio1",power:"on",channel:"A",output:"speaker"});f.tick();f.job("P","detach",{target:"cell1"});f.job("P","move",{target:"cell1",dest:"lane"});f.at("P");f.config("sitePower");f.job("P","chargeRequest",{target:"cell1",host:"sitePower"});check(f.s.assets.cell1.charge===2);f.job("P","move",{target:"cell1",dest:"room"});f.at("P","room");let b=f.s.site.remaining;f.job("P","move",{target:"cell1",dest:"lane"});check(f.s.site.chargeTarget===null&&f.s.assets.cell1.charge===2&&f.s.site.remaining===b);f.at("P");f.job("P","chargeRequest",{target:"cell1",host:"sitePower"});check(f.s.assets.cell1.charge===3);});
 test("S29 rollback preserves pending transmission and both energy sources",()=>{let f=fixture();f.at("P");f.config("txUnit");f.config("coldStore");f.at("P","room");f.job("P","configureRadio",{target:"radio1",power:"on",channel:"A",output:"headphones"});f.at("N");f.send("notice");f.start("N","configureFacility",{target:"sitePower",mode:"on"});let b=copy(f.s);reject(()=>f.trust("tick",{}, {fault:"before-publish"}));check(api.eq(b,f.s)&&f.s.broadcasts.length===1);f.tick();check(f.s.site.remaining===9&&f.s.energyUsed.cell1===2&&f.view("P").receipts.length===1&&!f.s.broadcasts.length);});
 return{study:"U134",execution:"isolated JS; actual pinned U133/U132/U130 and Graphlib bundle",graphlib:{bundleVersion:gl.version,manifestVersion:"4.0.9-pre",structure:structural(rules)},prior:{passed:prior.passed,named:prior.named},extended:{passed:regression.passed,named:regression.named,fixtureAdjustedAssertions:2},named:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).length,replayBoundaries:boundaries,conditionCombinations:combos,results:rows};
}
const result=run134(own,mods,graphFiles);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
