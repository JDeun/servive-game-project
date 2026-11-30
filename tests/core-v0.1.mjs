import { readFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';
function verify(createEngine,scenario,reference){
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),clone=x=>JSON.parse(JSON.stringify(x)),checks=[];
 const assert=(c,m)=>{if(!c)throw Error(m);checks.push(m)},reject=(f,m)=>{let r=false;try{f()}catch(e){r=true}assert(r,m)};
 const initial=[["w1","water",0,0],["w2","water",1,2],["f1","food",1,0],["f2","food",4,3],["b","blanket",2,1],["r","radio",4,0],["l","light",5,1],["g","gloves",3,3]];
 const positions=[["w1",2,0],["w2",3,0],["f1",0,3],["f2",1,3],["b",0,0],["r",0,2],["l",2,2],["g",3,2]].map(([id,x,y])=>({id,x,y}));
 const create=(extras=[],patch={})=>createEngine({...clone(scenario),...patch,events:[...scenario.events,...extras]});
 function run(e,bag=initial){let s=e.prepare(bag);return {get s(){return s},do(c){let r=e.dispatch(s,c);s=r.state;return r.result},until(t,type="wait"){if(t>s.t)this.do({type,minutes:t-s.t})},move(edge){return this.do({type:"move",edge})},eat(){return this.do({type:"consume",ids:["water","food"].map(k=>s.bag.find(x=>x.kind===k).id)})},acq(kinds,positions){return this.do({type:"acquire",kinds,positions})},summary(){let v=e.view(s),f=n=>(n/60).toFixed(2);return {t:s.t,outcome:s.outcome,location:s.loc,health:f(s.body.H),water:f(s.body.W),energy:f(s.body.N),stamina:f(s.body.S),thermal:f(s.body.T),injury:s.body.I,weight:(v.weightG/1000).toFixed(2),occupied:v.occupied,waterItems:s.bag.filter(x=>x.kind==="water").length,foodItems:s.bag.filter(x=>x.kind==="food").length,mat:s.bag.some(x=>x.kind==="mat"),radio:s.bag.find(x=>x.kind==="radio")?.charges??0,light:s.bag.find(x=>x.kind==="light")?.charges??0,lowestStamina:f(s.minimum.S),lowestThermal:f(s.minimum.T)}}}}
 const common=e=>{let a=run(e);a.do({type:"inspect"});a.do({type:"radio",id:"r"});a.move("CH");a.do({type:"search",id:"l"});a.move("CM");return a};
 const morning=a=>{a.until(780,"rest");a.until(840);a.acq(["water","food"]);a.until(900);a.eat();a.until(1440)};
 const matPos=a=>[...positions,{id:"acq:"+a.s.seq+":0",x:4,y:0}];
 const e=create(),a=common(e);a.until(105);a.acq(["mat"],matPos(a));a.move("HM");a.do({type:"radio",id:"r"});a.do({type:"setup"});a.until(180);a.eat();a.until(780,"rest");a.do({type:"inspect"});a.move("HM");a.until(840);a.acq(["water","food"]);a.move("HM");a.do({type:"setup"});a.until(900);a.eat();a.until(1440);
 const b=common(e);b.move("GM");b.until(180);b.eat();morning(b);
 const c=common(e);c.move("HM");c.move("HR");c.do({type:"inspect"});c.move("GR");c.eat();morning(c);
 const f=run(e,[]);f.until(1440);
 const minimal=run(e,[["w1","water",0,0],["f1","food",1,0],["b","blanket",2,0]]);minimal.do({type:"inspect"});minimal.do({type:"setup"});minimal.until(180);minimal.eat();minimal.until(780,"rest");minimal.until(1440);
 const cold=common(create([{at:960,id:"closeHeat",effects:[{type:"place",place:"G",field:"heat",value:false}]}]));cold.move("GM");cold.until(180);cold.eat();morning(cold);
 const d=common(create([{at:100,id:"blockGM",effects:[{type:"edge",edge:"GM",blocked:true}]}]));assert(d.move("GM")==="INTERRUPTED"&&d.s.t===100&&d.s.transit.elapsed===25,"mid-edge interruption");d.do({type:"retreat"});
 const actual={A_home:a.summary(),B_support:b.summary(),C_replan:c.summary(),D_interrupted:d.summary(),E_minimal:minimal.summary(),F_unprepared:f.summary(),B_heat_loss:cold.summary()};
 for(const [name,v] of Object.entries(actual)){let ref=reference.results.find(x=>x.name===name);assert(ref&&Object.keys(v).every(k=>v[k]===ref[k]),"reference parity "+name)}
 const s=e.prepare(initial),prev=e.save(s);assert(e.view(s).weightG===3500&&e.view(s).occupied===15&&s.spent===100,"load invariants");
 const w=e.dispatch(s,{type:"wait",minutes:30}).state;assert(e.save(s)===prev,"pure state transition");
 const w2=e.dispatch(e.dispatch(s,{type:"wait",minutes:15}).state,{type:"wait",minutes:15}).state;assert(eq(w.body,w2.body)&&eq(w.world,w2.world)&&w.eventIndex===w2.eventIndex,"time partition");
 assert(eq(e.restore(e.save(w)),w),"save restore");
 assert(eq(e.dispatch(w,{type:"inspect"}).state,e.dispatch(e.restore(e.save(w)),{type:"inspect"}).state),"continuation parity");
 reject(()=>e.restore(JSON.stringify({...w,version:"wrong"})),"save version mismatch");
 reject(()=>e.prepare([...initial,["dup","food",0,0]]),"overlap/budget rejection");
 reject(()=>e.dispatch(s,{type:"purchase"}),"no runtime purchase");
 reject(()=>e.dispatch(s,{type:"consume",ids:["missing"]}),"missing item");
 reject(()=>e.dispatch(s,{type:"consume",ids:["w1","w1"]}),"duplicate consumption");
 reject(()=>e.dispatch(s,{type:"wait",minutes:0}),"zero time");
 reject(()=>e.dispatch(s,{type:"move",edge:"GM"}),"nonincident edge");
 reject(()=>e.dispatch(f.s,{type:"wait",minutes:1}),"terminal immutable");
 assert(e.save(s)===prev,"rejected commands unchanged");
 const hidden=create([{at:1,id:"hidden",effects:[{type:"stock",place:"C",item:"water",delta:9}]}]);
 assert(eq(hidden.view(hidden.dispatch(hidden.prepare(initial),{type:"wait",minutes:1}).state),e.view(e.dispatch(s,{type:"wait",minutes:1}).state)),"remote stock noninterference");
 const fog=create([],{known:["H"]}),fs=fog.prepare(initial);assert(fog.view(fs).geo.length===1&&fog.view(fs).edges.length===0,"fog filters geography");reject(()=>fog.dispatch(fs,{type:"move",edge:"CH"}),"hidden destination deferred");
 const early=create([{at:1,id:"early",effects:[{type:"edge",edge:"CH",blocked:true}]}]);let eb=early.dispatch(early.prepare(initial),{type:"wait",minutes:1}).state;assert(!early.view(eb).edges.find(x=>x.id==="CH").observation,"unobserved block hidden");let fail=early.dispatch(eb,{type:"move",edge:"CH"});assert(fail.result==="FAILED"&&fail.state.t===2&&fail.state.loc==="H","hidden block costs attempt");reject(()=>early.dispatch(fail.state,{type:"move",edge:"CH"}),"known block");
 let full=common(e);full.until(105);reject(()=>full.acq(["mat"]),"fragmented packing");full.acq(["mat"],matPos(full));assert(full.s.world.places.M.stock.mat===0&&e.view(full.s).weightG===4300,"repacked mat acquisition");
 let empty=run(e,[]);empty.move("HM");empty.until(105);empty.acq(["mat"]);let n=empty.s.bag.length;assert(empty.acq(["mat"])==="FAILED"&&empty.s.bag.length===n&&empty.s.world.places.M.stock.mat===0,"no duplicate stock with space available");
 let two=e.prepare([["r1","radio",0,0],["r2","radio",2,0]]),used=e.dispatch(two,{type:"radio",id:"r1"}).state;assert(used.bag.find(x=>x.id==="r1").charges===1&&used.bag.find(x=>x.id==="r2").charges===2,"per-instance charges");
 const race=common(create([{at:108,id:"race",effects:[{type:"stock",place:"M",item:"mat",delta:-1}]}]));race.until(105);assert(race.acq(["mat"],matPos(race))==="FAILED"&&race.s.t===110&&race.s.bag.length===8,"stock revalidation atomic");
 let inj=run(create([{at:5,id:"injury",effects:[{type:"injury",level:1}]}]),[["kit","aid",0,0]]);inj.until(5);inj.do({type:"aid",id:"kit"});assert(inj.s.body.I===0&&inj.s.bag.length===0&&inj.s.body.H<6000,"aid");
 const tiny=create([],{horizon:3});let partial=tiny.dispatch(tiny.prepare([["w","water",0,0]]),{type:"consume",ids:["w"]}).state;assert(partial.outcome==="SURVIVED"&&partial.bag.length===1&&partial.t===3,"incomplete consumption no benefit");let tm=tiny.dispatch(tiny.prepare(initial),{type:"move",edge:"CH"}).state;assert(tm.outcome==="SURVIVED_IN_TRANSIT"&&tm.loc==="TRANSIT","terminal in transit");
 const alt={...clone(scenario),id:"generic",version:"2",start:"X",known:["X","Y"],places:{X:{thermal:0,rest:true,stock:{}},Y:{thermal:2,stock:{}}},edges:[{id:"xy",a:"X",b:"Y",minutes:5}],events:[],initialReports:[]};const g=createEngine(alt);assert(g.dispatch(g.prepare([]),{type:"move",edge:"xy"}).state.loc==="Y","data-only alternate graph");
 const narrow=create([],{bag:{...scenario.bag,maxG:1000}});reject(()=>narrow.prepare([["w","water",0,0]]),"weight limit independent of space and price");
 return {version:"core-v0.1",checkCount:checks.length,checks,referenceResults:actual}
}
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
console.log(JSON.stringify(verify(createEngine,read('../scenarios/winter-demo.json'),read('../experiments/mechanics-v0.1-results.json')),null,2));
