// U124 read-only action ledger reconciliation. Actual Core is unchanged.
import { readFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';
const fixture=JSON.parse(readFileSync(new URL('../scenarios/winter-demo.json',import.meta.url),'utf8'));
function lab(createEngine,fixture){
 const cp=x=>JSON.parse(JSON.stringify(x)), canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",eq=(a,b)=>canon(a)===canon(b),must=(x,m)=>{if(!x)throw Error(m)}, own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const checks=[],traces=[];
 const test=(id,fn)=>{try{checks.push({id,pass:!!fn()})}catch(e){checks.push({id,pass:false,error:String(e)})}};
 const config=(extra={})=>{const q=cp(fixture);q.events=[];q.places.H.distribution=true;q.places.H.stock={food:2,water:2};return Object.assign(q,cp(extra))};
 const event=(at,id,...effects)=>({at,id,effects});
 const stock=(place,item,delta)=>({type:"stock",place,item,delta});
 const close=(place)=>({type:"place",place,field:"open",value:false});
 const counts=bag=>{const z={};for(const x of bag)z[x.kind]=(z[x.kind]??0)+1;return z};
 const physical=(s)=>Object.fromEntries(Object.entries(s.world.places).map(([p,x])=>[p,cp(x.stock)]));
 const sums=(s,cfg)=>Object.fromEntries(Object.keys(cfg.items).map(kind=>[kind,s.bag.filter(x=>x.kind===kind).length+Object.values(s.world.places).reduce((n,p)=>n+(p.stock[kind]??0),0)]));
 function compareTransition(cfg,engine,before,command,outcome,label){
  const after=outcome.state,complete=outcome.result==="COMPLETED";
  const oldBy=new Map(before.bag.map(x=>[x.id,x])),newBy=new Map(after.bag.map(x=>[x.id,x]));
  const added=after.bag.filter(x=>!oldBy.has(x.id)),removed=before.bag.filter(x=>!newBy.has(x.id));
  const projected=physical(before),eventRows=[],inputFlow={},spentUnits={};
  const ordered=cfg.events.slice().sort((a,b)=>a.at-b.at||(a.id<b.id?-1:a.id>b.id?1:0));
  const selected=ordered.slice(before.eventIndex,after.eventIndex);
  must(selected.every(e=>e.at>before.t&&e.at<=after.t),"event window");
  must(after.eventIndex===ordered.filter(e=>e.at<=after.t).length,"event cursor");
  for(const ev of selected)for(const [effectIndex,x] of ev.effects.entries())if(x.type==="stock"){
   const prev=projected[x.place][x.item]??0,next=Math.max(0,prev+x.delta),actualDelta=next-prev;
   projected[x.place][x.item]=next;
   inputFlow[x.item]=(inputFlow[x.item]??0)+actualDelta;
   eventRows.push({event:ev.id,effectIndex,at:ev.at,place:x.place,kind:x.item,requested:x.delta,applied:actualDelta,clipped:x.delta!==actualDelta});
  }
  let expectedAdded={},expectedRemoved=[];
  if(complete&&command.type==="acquire"){
   expectedAdded=counts(command.kinds.map(kind=>({kind})));
   for(const [kind,n] of Object.entries(expectedAdded)){must((projected[before.loc][kind]??0)>=n,"acquire without expected stock");projected[before.loc][kind]-=n}
  }
  if(complete&&command.type==="consume")expectedRemoved=command.ids.slice();
  if(complete&&command.type==="aid")expectedRemoved=[command.id];
  must(eq(counts(added),expectedAdded),"added quantity");
  must(eq(removed.map(x=>x.id).sort(),expectedRemoved.slice().sort()),"removed identity");
  for(const x of removed)spentUnits[x.kind]=(spentUnits[x.kind]??0)+1;
  for(const x of after.bag){
   const old=oldBy.get(x.id);
   if(!old){must(x.charges===(cfg.items[x.kind].charges??0),"initial legacy charges");continue}
   must(x.kind===old.kind,"kind mutation");
   const charge=old.charges-((command.type==="radio"||command.type==="search"&&cfg.places[before.loc]?.dark)&&command.id===old.id?1:0);
   must(x.charges===charge,"charge delta");
   if(!complete||!["repack","acquire"].includes(command.type))must(x.x===old.x&&x.y===old.y,"unexpected repack");
  }
  must(eq(projected,physical(after)),"stock projection");
  const oldSum=sums(before,cfg),newSum=sums(after,cfg);
  for(const kind of Object.keys(cfg.items))must(newSum[kind]===oldSum[kind]+(inputFlow[kind]??0)-(spentUnits[kind]??0),"conservation "+kind);
  must(after.spent===before.spent,"preparation points changed");
  must(new Set(after.bag.map(x=>x.id)).size===after.bag.length,"duplicate ID");
  must(eq(engine.restore(engine.save(after)),after),"actual save roundtrip");
  const v=engine.view(after);must(eq(v.bag,after.bag)&&!own(v,"world")&&!own(v,"configBinding"),"projection boundary");
  traces.push({label,command:command.type,result:outcome.result,reason:outcome.reason??null,start:before.t,end:after.t,events:eventRows,added:added.map(x=>({id:x.id,kind:x.kind,sourcePlace:before.loc,origin:"unknown_legacy_unit"})),removed:removed.map(x=>({id:x.id,kind:x.kind})),chargeChanges:after.bag.filter(x=>oldBy.has(x.id)&&x.charges!==oldBy.get(x.id).charges).map(x=>({id:x.id,before:oldBy.get(x.id).charges,after:x.charges})),stock:physical(after),observedStock:after.observed[after.loc]?.stock??null,reportIds:after.reports.map(x=>x.id),phase:after.phase});
  return after;
 }
 function step(cfg,e,s,cmd,label){const snapshot=e.save(s),out=e.dispatch(s,cmd);must(e.save(s)===snapshot,"input mutated");return {s:compareTransition(cfg,e,s,cmd,out,label),out}}
 function setup(cfg,rows=[]){const e=createEngine(cfg);return [e,e.prepare(rows)]}
 const prepRows=[["w","water",0,0],["r","radio",1,0],["f","food",3,0]];
 test("L01_prepare_budget_grid_and_finite_initial_stock",()=>{const q=config(),[e,s]=setup(q,prepRows);return s.t===0&&s.spent===35&&e.view(s).weightG===1750&&eq(counts(s.bag),{water:1,radio:1,food:1})&&eq(physical(s),Object.fromEntries(Object.entries(q.places).map(([p,v])=>[p,v.stock??{}])))});
 test("L02_prepare_rejects_invalid_grid_or_budget",()=>{const q=config({budget:10}),e=createEngine(q);return [[["r","radio",0,0]],[["w","water",0,0],["w","water",1,0]]].every(rows=>{try{e.prepare(rows);return false}catch{return true}})});
 test("L03_search_observes_without_transfer",()=>{const q=config(),[e,s]=setup(q);const x=step(q,e,s,{type:"search"},"search");return x.s.t===10&&eq(x.s.observed.H.stock,{food:2,water:2})&&eq(physical(x.s),physical(s))});
 test("L04_acquire_multi_and_repeated_kind_atomic",()=>{const q=config(),[e,s]=setup(q);let x=step(q,e,s,{type:"acquire",kinds:["food","food","water"]},"acquire-multi");return x.out.result==="COMPLETED"&&x.s.t===5&&eq(counts(x.s.bag),{food:2,water:1})&&x.s.world.places.H.stock.food===0&&x.s.world.places.H.stock.water===1});
 test("L05_shortage_no_partial_grant",()=>{const q=config(),[e,s]=setup(q);let x=step(q,e,s,{type:"acquire",kinds:["food","water","water","water"]},"shortage");return x.out.result==="FAILED"&&x.s.t===5&&x.s.bag.length===0&&eq(physical(s),physical(x.s))});
 test("L06_stock_loss_at_completion_precedes_acquire",()=>{const q=config({events:[event(5,"loss",stock("H","food",-2))]}),[e,s]=setup(q);let x=step(q,e,s,{type:"acquire",kinds:["food","water"]},"stock-loss-at-completion");return x.out.result==="FAILED"&&x.s.bag.length===0&&x.s.world.places.H.stock.food===0&&x.s.world.places.H.stock.water===2});
 test("L07_replenishment_at_completion_available_once",()=>{const q=config({events:[event(5,"supply",stock("H","food",1))]}),[e,s]=setup(q);let x=step(q,e,s,{type:"acquire",kinds:["food","food","food"]},"supply-at-completion");return x.out.result==="COMPLETED"&&x.s.bag.length===3&&x.s.world.places.H.stock.food===0});
 test("L08_closure_at_completion_preserves_stock_no_transfer",()=>{const q=config({events:[event(5,"close",close("H"))]}),[e,s]=setup(q);let x=step(q,e,s,{type:"acquire",kinds:["food"]},"closure");return x.out.result==="INTERRUPTED"&&x.s.bag.length===0&&eq(physical(s),physical(x.s))&&x.s.t===5});
 test("L09_repack_no_id_or_charge_change",()=>{const q=config(),[e,s]=setup(q,prepRows);let x=step(q,e,s,{type:"repack",positions:[{id:"w",x:4,y:0},{id:"r",x:0,y:0},{id:"f",x:2,y:0}]},"repack");return x.s.t===5&&x.s.bag.find(x=>x.id==="r").charges===2&&eq(x.s.bag.map(x=>x.id),s.bag.map(x=>x.id))});
 test("L10_consume_multi_removes_exact_ids",()=>{const q=config(),[e,s]=setup(q,prepRows);let x=step(q,e,s,{type:"consume",ids:["w","f"]},"consume");return x.s.t===10&&eq(x.s.bag.map(x=>x.id),["r"])});
 test("L11_horizon_before_consume_completion_no_removal",()=>{const q=config({horizon:3}),[e,s]=setup(q,prepRows);let x=step(q,e,s,{type:"consume",ids:["w","f"]},"consume-horizon");return x.out.result==="INCOMPLETE"&&x.s.t===3&&x.s.bag.length===3&&x.s.phase==="TERMINAL"});
 test("L12_aid_completed_only_removes_selected_item",()=>{const q=config();q.initial.I=1;const [e,s]=setup(q,[["a","aid",0,0],["f","food",1,0]]);let x=step(q,e,s,{type:"aid",id:"a"},"aid");return x.out.result==="COMPLETED"&&x.s.body.I===0&&eq(x.s.bag.map(x=>x.id),["f"])});
 test("L13_changed_injury_aid_fails_without_removal",()=>{const q=config({events:[event(10,"injury",{type:"injury",level:2})]});q.initial.I=1;const [e,s]=setup(q,[["a","aid",0,0]]);let x=step(q,e,s,{type:"aid",id:"a"},"aid-recheck");return x.out.result==="FAILED"&&x.s.body.I===2&&x.s.bag.length===1});
 test("L14_radio_charge_spent_and_received_report_not_stock",()=>{const q=config({events:[event(5,"report",{type:"report",channel:"radio",report:{id:"r",text:"지원 예정",source:"broadcast"}})]}),[e,s]=setup(q,[["r","radio",0,0]]);let x=step(q,e,s,{type:"radio",id:"r"},"radio");return x.s.t===10&&x.s.bag[0].charges===1&&x.s.reports.some(r=>r.id==="r"&&r.receivedAt===10)&&eq(physical(s),physical(x.s))});
 test("L15_radio_horizon_spends_charge_without_receiving",()=>{const q=config({horizon:3,events:[event(2,"report",{type:"report",channel:"radio",report:{id:"r",text:"지원 예정",source:"broadcast"}})]}),[e,s]=setup(q,[["r","radio",0,0]]);let x=step(q,e,s,{type:"radio",id:"r"},"radio-horizon");return x.out.result==="INCOMPLETE"&&x.s.bag[0].charges===1&&!x.s.reports.some(r=>r.id==="r")&&x.s.phase==="TERMINAL"});
 test("L16_dark_search_spends_light_charge_on_interruption",()=>{const q=config({events:[event(3,"close",close("H"))]});q.places.H.dark=true;const [e,s]=setup(q,[["l","light",0,0]]);let x=step(q,e,s,{type:"search",id:"l"},"dark-search-closure");return x.out.result==="INTERRUPTED"&&x.s.bag[0].charges===1&&x.s.t===3&&x.s.observed.H.open===false});
 test("L17_same_timestamp_order_and_clamped_loss_actual_delta",()=>{const q=config({events:[event(1,"z",stock("H","food",1)),event(1,"a",stock("H","food",-5))]}),[e,s]=setup(q);let x=step(q,e,s,{type:"wait",minutes:1},"clamped-loss");const rows=traces.at(-1).events;return x.s.world.places.H.stock.food===1&&rows[0].event==="a"&&rows[0].requested===-5&&rows[0].applied===-2&&rows[0].clipped&&rows[1].applied===1});
 test("L18_net_zero_event_pair_not_no_activity",()=>{const q=config({events:[event(1,"a",stock("H","food",-1)),event(1,"b",stock("H","food",1))]}),[e,s]=setup(q);let x=step(q,e,s,{type:"wait",minutes:1},"net-zero");return eq(physical(x.s),physical(s))&&traces.at(-1).events.length===2});
 test("L19_explicit_zero_key_preserved",()=>{const q=config({events:[event(1,"loss",stock("H","mat",-1))]}),[e,s]=setup(q);let x=step(q,e,s,{type:"wait",minutes:1},"zero-key");return own(x.s.world.places.H.stock,"mat")&&x.s.world.places.H.stock.mat===0&&traces.at(-1).events[0].applied===0});
 test("L20_remote_hidden_stock_pair_identical_public_view",()=>{const q=config({events:[event(1,"x",stock("C","food",1))]}),p=config({events:[event(1,"x",stock("C","food",-1))]});const [e,s]=setup(q),[f,b]=setup(p);const a=step(q,e,s,{type:"wait",minutes:1},"remote-add"),z=step(p,f,b,{type:"wait",minutes:1},"remote-remove");return eq(e.view(a.s),f.view(z.s))&&!eq(physical(a.s),physical(z.s))});
 test("L21_failed_request_with_hidden_stock_same_cost_and_public_failure",()=>{const q=config(),p=config();q.places.H.stock={food:0,water:2};p.places.H.stock={food:1,water:2};const [e,s]=setup(q),[f,b]=setup(p);const a=step(q,e,s,{type:"acquire",kinds:["food","food"]},"hidden-shortage-0"),z=step(p,f,b,{type:"acquire",kinds:["food","food"]},"hidden-shortage-1");return a.out.result===z.out.result&&a.s.t===5&&z.s.t===5&&a.s.bag.length===0&&z.s.bag.length===0&&a.s.observed.H.stock.food===0&&z.s.observed.H.stock.food===1});
 test("L22_invalid_packing_no_time_or_stock_mutation",()=>{const q=config(),[e,s]=setup(q,prepRows);const old=e.save(s);try{e.dispatch(s,{type:"repack",positions:s.bag.map(x=>({id:x.id,x:0,y:0}))});return false}catch{return e.save(s)===old}});
 test("L23_snapshot_after_acquisition_continuation_conserves",()=>{const q=config(),[e,s]=setup(q);let x=step(q,e,s,{type:"acquire",kinds:["food"]},"restore-acquire");let y=e.restore(e.save(x.s));const cmd={type:"consume",ids:[y.bag[0].id]};let a=step(q,e,x.s,cmd,"consume-original"),b=step(q,e,y,cmd,"consume-restored");return eq(a.out,b.out)});
 test("L24_real_fixture_supply_and_depletion_trace",()=>{const q=cp(fixture),[e,s]=setup(q,[["r","radio",0,0]]);let x=step(q,e,s,{type:"wait",minutes:20},"legacy-t20");x=step(q,e,x.s,{type:"radio",id:"r"},"legacy-radio");x=step(q,e,x.s,{type:"wait",minutes:15},"legacy-t45");x=step(q,e,x.s,{type:"wait",minutes:30},"legacy-t75");return x.s.t===75&&x.s.world.places.C.stock.water===0&&x.s.world.places.M.stock.mat===1&&x.s.bag[0].charges===1});
 return {research:"U124",scope:"read-only action/event ledger reconciliation on actual legacy Core; no replacement engine, live migration, product/DB changes or full regression",checks,passed:checks.filter(x=>x.pass).length,total:checks.length,traces};
}
const report=lab(createEngine,fixture);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
