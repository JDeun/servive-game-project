// U123 read-only research bridge. Does not change the legacy Core or accept a new product save.
import { readFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';
const fixture=JSON.parse(readFileSync(new URL('../scenarios/winter-demo.json',import.meta.url),'utf8'));
function lab(createEngine,fixture){
 const cp=x=>JSON.parse(JSON.stringify(x)), canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",eq=(a,b)=>canon(a)===canon(b),must=(x,m)=>{if(!x)throw Error(m)};
 // A research-only reversible view of a validated legacy save. No new runtime/save format.
 function project(engine,state){
  const s=engine.restore(engine.save(state)),shell=cp(s),lots=[],items=[];
  for(const x of s.bag)items.push({id:x.id,definition:x.kind,location:{kind:"actor",id:"player"},legacy:cp(x),provenance:"unknown_legacy"});
  shell.bag=[];
  for(const [place,v] of Object.entries(s.world.places)){
   for(const [kind,count] of Object.entries(v.stock))lots.push({place,kind,count,provenance:"unknown_legacy"});
   shell.world.places[place].stock={};
  }
  return {format:"u123-readonly-bridge-v0",shell,items,lots};
 }
 function invert(engine,p){
  must(p.format==="u123-readonly-bridge-v0","format");
  const s=cp(p.shell);must(s.bag.length===0&&Object.values(s.world.places).every(v=>Object.keys(v.stock).length===0),"dual authority");
  const seen=new Set();for(const x of p.items){must(x.location.kind==="actor"&&x.location.id==="player"&&x.id===x.legacy.id&&x.definition===x.legacy.kind&&!seen.has(x.id)&&x.provenance==="unknown_legacy","item");seen.add(x.id);s.bag.push(cp(x.legacy))}
  const lotKeys=new Set();for(const l of p.lots){const k=canon([l.place,l.kind]);must(Object.hasOwn(s.world.places,l.place)&&typeof l.kind==="string"&&!["__proto__","prototype","constructor"].includes(l.kind)&&Number.isSafeInteger(l.count)&&l.count>=0&&!lotKeys.has(k)&&l.provenance==="unknown_legacy","lot");lotKeys.add(k);s.world.places[l.place].stock[l.kind]=l.count;}
  return engine.restore(engine.save(s));
 }
 const checks=[],traces=[];const test=(id,f)=>{try{checks.push({id,pass:!!f()})}catch(e){checks.push({id,pass:false,error:String(e)})}};
 const e=createEngine(fixture),start=e.prepare([["water","water",0,0],["radio","radio",1,0]]);
 const act=(engine,s,c)=>engine.dispatch(s,c).state;
 const at20=act(e,start,{type:"wait",minutes:20});
 const heard=act(e,at20,{type:"radio",id:"radio"});
 const at45=act(e,heard,{type:"wait",minutes:15});
 const consumed=act(e,start,{type:"consume",ids:["water"]});
 const moved=act(e,start,{type:"move",edge:"HM"});
 const abandoned=act(e,start,{type:"abandon"});
 const short=cp(fixture);short.events=[{at:5,id:"block",effects:[{type:"edge",edge:"CH",blocked:true}]}];const se=createEngine(short),interrupted=act(se,se.prepare([]),{type:"move",edge:"CH"});
 const small=cp(fixture);small.events=[];small.places.H.distribution=true;small.places.H.stock={food:2};const ae=createEngine(small),searched=act(ae,ae.prepare([]),{type:"search"}),acquired=act(ae,searched,{type:"acquire",kinds:["food"]});
 const snapshots=[["prepare",e,start],["publication_without_receipt",e,at20],["radio_received",e,heard],["stock_consumed",e,at45],["item_consumed",e,consumed],["moved",e,moved],["abandoned",e,abandoned],["interrupted",se,interrupted],["stock_observed",ae,searched],["acquired",ae,acquired]];
 for(const [name,engine,s] of snapshots){
  const p=project(engine,s),b=invert(engine,cp(p));
  test("B_roundtrip_"+name,()=>eq(s,b)&&eq(engine.view(s),engine.view(b)));
  traces.push({name,t:s.t,phase:s.phase,location:s.loc,bagCount:s.bag.length,lotCount:p.lots.length,lotUnits:p.lots.reduce((n,l)=>n+l.count,0),reportCount:s.reports.length});
 }
 test("B11_publication_does_not_equal_receipt",()=>at20.world.channels.radio.unconfirmedR&&at20.reports.every(r=>r.id!=="unconfirmedR")&&heard.reports.some(r=>r.id==="unconfirmedR"&&r.receivedAt===30));
 test("B12_keep_legacy_radio_charges_not_fabricated_cells",()=>{let p=project(e,heard);return p.items.find(i=>i.id==="radio").legacy.charges===1&&p.items.length===heard.bag.length&&p.items.every(i=>i.provenance==="unknown_legacy")});
 test("B13_aggregate_stock_zero_and_unknown_provenance",()=>{let p=project(e,at45);return p.lots.some(l=>l.place==="C"&&l.kind==="water"&&l.count===0)&&p.lots.every(l=>l.provenance==="unknown_legacy")&&!p.items.some(i=>i.location.kind==="place")});
 test("B14_preserve_consumed_item_absence_no_reconstruction",()=>!project(e,consumed).items.some(i=>i.id==="water"));
 test("B15_stock_acquisition_counts_preserved",()=>{let p=project(ae,acquired);return p.lots.find(l=>l.place==="H"&&l.kind==="food").count===1&&p.items.filter(i=>i.definition==="food").length===1});
 test("B16_source_state_unchanged_and_no_hidden_state_in_legacy_view",()=>{const b=e.save(heard);project(e,heard);return b===e.save(heard)&&!Object.hasOwn(e.view(heard),"world")&&!Object.hasOwn(e.view(heard),"configBinding")});
 test("B17_reject_corrupt_projection",()=>{const p=project(e,heard);return [x=>x.items.push(cp(x.items[0])),x=>x.lots.push(cp(x.lots[0])),x=>x.lots[0].count=-1,x=>x.shell.world.places.H.stock={food:1},x=>x.items[0].legacy.charges=999,x=>x.shell.configBinding="different"].every(f=>{let q=cp(p);f(q);try{invert(e,q);return false}catch{return true}})});
 test("B18_legacy_save_unchanged_reject_new_format",()=>{try{e.restore(JSON.stringify(project(e,heard)));return false}catch{return true}});
 test("B19_continuation_parity_actual_core",()=>snapshots.filter(([n,en,s])=>s.phase==="ACTIVE"&&!s.transit).every(([n,en,s])=>eq(en.dispatch(s,{type:"wait",minutes:1}),en.dispatch(invert(en,project(en,s)),{type:"wait",minutes:1}))));
 test("B20_interrupted_retreat_continuation_parity",()=>eq(se.dispatch(interrupted,{type:"retreat"}),se.dispatch(invert(se,project(se,interrupted)),{type:"retreat"})));
 return {research:"U123",scope:"read-only actual legacy Core save representation bridge; no new save format adopted, no live migration or product changes",checks,passed:checks.filter(x=>x.pass).length,total:checks.length,snapshots:traces};
}
const report=lab(createEngine,fixture);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
