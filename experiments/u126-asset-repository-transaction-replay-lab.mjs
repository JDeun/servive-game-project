// U126 compatibility spike: read-only actual legacy Core planning, private research repository. Not a production store.
import { readFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';
const fixture=JSON.parse(readFileSync(new URL('../scenarios/winter-demo.json',import.meta.url),'utf8'));
function lab(createEngine,fixture){
 const cp=x=>JSON.parse(JSON.stringify(x)),own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k),canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",eq=(a,b)=>canon(a)===canon(b),must=(x,m)=>{if(!x)throw Error(m)},int=(x,min=0)=>Number.isSafeInteger(x)&&x>=min;
 // Compatibility spike: actual Core plans a command on a detached legacy state.
 // This is not a second independent implementation of the command policy.
 function repository(config,approvedRows){
  const cfg=cp(config),rows=cp(approvedRows),engine=createEngine(cfg);
  const binding=canon({cfg,rows}),events=cfg.events.slice().sort((a,b)=>a.at-b.at||(a.id<b.id?-1:a.id>b.id?1:0));
  const places=Object.keys(cfg.places);
  const held=s=>s.assets.filter(a=>a.status==="held");
  const bag=s=>held(s).map(a=>({id:a.alias,kind:a.kind,x:a.x,y:a.y,charges:a.charges}));
  const lotID=(source,p,k)=>canon([source,p,k]);
  const makeLot=(source,p,k,n)=>({id:lotID(source,p,k),source,place:p,kind:k,budget:n,remaining:n,lost:0});
  function stocks(s){
   const out=Object.fromEntries(places.map(p=>[p,{}]));
   for(const l of s.lots)out[l.place][l.kind]=(out[l.place][l.kind]??0)+l.remaining;
   return out
  }
  function shellOf(state){const shell=cp(state);shell.bag=[];for(const p of places)shell.world.places[p].stock={};return shell}
  function hydrate(s){
   const x=cp(s.shell);must(x.bag.length===0&&places.every(p=>Object.keys(x.world.places[p].stock).length===0),"dual authority");
   x.bag=bag(s);const st=stocks(s);for(const p of places)x.world.places[p].stock=st[p];
   return x
  }
  function validate(s){
   must(s.format==="u126-research-v0"&&s.binding===binding&&int(s.revision),"binding/revision");
   must(s.revision===s.journal.length&&s.shell.seq===s.revision,"journal length");
   must(new Set(s.journal.map(j=>j.id)).size===s.journal.length,"request duplicates");
   must(s.journal.every((j,i)=>j.base===i&&j.id&&j.fingerprint===canon(j.command)),"request chain");
   must(new Set(s.lots.map(l=>l.id)).size===s.lots.length&&new Set(s.assets.map(a=>a.id)).size===s.assets.length,"duplicate identity");
   for(const l of s.lots){
    must(places.includes(l.place)&&own(cfg.items,l.kind)&&int(l.budget)&&int(l.remaining)&&int(l.lost)&&l.id===lotID(l.source,l.place,l.kind),"lot");
    must(l.budget===l.remaining+l.lost+s.assets.filter(a=>a.origin===l.id).length,"lot balance");
   }
   for(const a of s.assets){
    must(["held","consumed"].includes(a.status)&&own(cfg.items,a.kind)&&int(a.charges)&&a.charges<=(cfg.items[a.kind].charges??0),"asset");
    if(a.origin!==null){const l=s.lots.find(l=>l.id===a.origin);must(l&&l.kind===a.kind,"origin")}
   }
   const x=hydrate(s);engine.restore(engine.save(x));return s
  }
  function fresh(){
   const initial=engine.prepare(rows),lots=places.flatMap(p=>Object.entries(initial.world.places[p].stock).map(([k,n])=>makeLot("initial",p,k,n)));
   const assets=initial.bag.map((a,i)=>({id:"prep:"+i,alias:a.id,kind:a.kind,x:a.x,y:a.y,charges:a.charges,origin:null,status:"held"}));
   return validate({format:"u126-research-v0",binding,revision:0,shell:shellOf(initial),lots,assets,journal:[]})
  }
  function transact(state,req,faultAt=null){
   validate(state);
   must(req&&typeof req.id==="string"&&/^[A-Za-z0-9_-]{1,64}$/.test(req.id)&&int(req.expectedRevision)&&req.command&&typeof req.command==="object","request");
   const command=cp(req.command),fingerprint=canon(command),old=state.journal.find(x=>x.id===req.id);
   if(old)return {state:cp(state),status:old.fingerprint===fingerprint?"REPLAY":"ID_CONFLICT",outcome:old.fingerprint===fingerprint?cp(old.outcome):null};
   if(req.expectedRevision!==state.revision)return {state:cp(state),status:"STALE",outcome:null};
   const before=hydrate(state),plan=engine.dispatch(before,command),after=plan.state;
   // Execute typed asset effects on the unpublished draft. Any exception discards the draft.
   const d=cp(state),ops=[];let effects=0;
   function push(op){ops.push(op);effects++;if(faultAt===effects)throw Error("injected draft fault")}
   function matching(p,k){return d.lots.filter(l=>l.place===p&&l.kind===k)}
   function loss(p,k,n){
    let remaining=n;
    for(const l of matching(p,k)){const take=Math.min(l.remaining,remaining);l.remaining-=take;l.lost+=take;remaining-=take}
    return n-remaining
   }
   for(const ev of events.slice(before.eventIndex,after.eventIndex)){
    must(ev.at>before.t&&ev.at<=after.t,"event window");
    for(const [i,x] of ev.effects.entries())if(x.type==="stock"){
     const source="event:"+canon([ev.id,i]);
     let applied=0;
     if(x.delta>0){d.lots.push(makeLot(source,x.place,x.item,x.delta));applied=x.delta}
     else{
      if(!matching(x.place,x.item).length)d.lots.push(makeLot(source,x.place,x.item,0));
      applied=-loss(x.place,x.item,-x.delta)
     }
     push({op:"stock_event",source,place:x.place,kind:x.item,at:ev.at,requested:x.delta,applied})
    }
   }
   const prior=new Map(held(d).map(a=>[a.alias,a])),next=new Map(after.bag.map(a=>[a.id,a]));
   const additions=after.bag.filter(a=>!prior.has(a.id)),removals=held(d).filter(a=>!next.has(a.alias));
   const complete=plan.result==="COMPLETED";
   const expectedAdds=complete&&command.type==="acquire"?command.kinds:[];
   must(eq(additions.map(a=>a.kind),expectedAdds),"acquire plan");
   const expectedRemovals=complete&&command.type==="consume"?command.ids:complete&&command.type==="aid"?[command.id]:[];
   must(eq(removals.map(a=>a.alias).sort(),expectedRemovals.slice().sort()),"consume plan");
   for(const [i,a] of additions.entries()){
    const l=matching(before.loc,a.kind).find(l=>l.remaining>0);must(l,"source unavailable");
    l.remaining--;
    const id="asset:"+state.revision+":"+i;
    d.assets.push({id,alias:a.id,kind:a.kind,x:a.x,y:a.y,charges:a.charges,origin:l.id,status:"held"});
    push({op:"materialize",id,origin:l.id,units:1,at:after.t})
   }
   for(const a of removals){a.status="consumed";push({op:"consume",id:a.id,origin:a.origin,at:after.t})}
   for(const a of held(d)){
    const target=next.get(a.alias);must(target&&a.kind===target.kind,"instance kind");
    if(a.charges!==target.charges){must(target.charges===a.charges-1&&(command.type==="radio"||command.type==="search")&&a.alias===command.id,"charge change");a.charges=target.charges;push({op:"charge",id:a.id,amount:1,at:before.t})}
    if(a.x!==target.x||a.y!==target.y){must(complete&&["acquire","repack"].includes(command.type),"repack");a.x=target.x;a.y=target.y;push({op:"position",id:a.id,x:a.x,y:a.y,at:after.t})}
   }
   const outcome={result:plan.result,reason:plan.reason??null,start:before.t,end:after.t};
   d.shell=shellOf(after);d.revision++;
   d.journal.push({id:req.id,base:req.expectedRevision,command,fingerprint,outcome,ops});
   must(eq(hydrate(d),after),"legacy whole-state reconciliation");
   validate(d);
   if(faultAt==="before_publish")throw Error("injected commit fault");
   return {state:d,status:"COMMITTED",outcome:cp(outcome)}
  }
  function replay(records){
   let s=fresh();
   for(const record of records){const x=transact(s,{id:record.id,expectedRevision:record.base,command:record.command});must(x.status==="COMMITTED","replay commit");must(eq(x.state.journal.at(-1),record),"journal divergence");s=x.state}
   return s
  }
  function restore(raw){
   const loaded=JSON.parse(raw);validate(loaded);
   const verified=replay(loaded.journal);must(eq(verified,loaded),"snapshot divergence");
   return verified
  }
  return {fresh,transact,restore,save:s=>JSON.stringify(validate(s)),view:s=>cp(engine.view(hydrate(validate(s)))),privateLegacy:s=>hydrate(validate(s))}
 }
 const checks=[],comparisons=[];let faultCases=0;
 const test=(id,fn)=>{try{checks.push({id,pass:!!fn()})}catch(e){checks.push({id,pass:false,error:String(e)})}};
 const q=(extra={})=>{const s=cp(fixture);s.events=[];s.places.H.distribution=true;s.places.H.stock={food:2,water:2};return Object.assign(s,cp(extra))};
 const ev=(at,id,...effects)=>({at,id,effects}),stock=(place,item,delta)=>({type:"stock",place,item,delta});
 const req=(s,id,command)=>({id,expectedRevision:s.revision,command});
 const apply=(r,s,id,c)=>r.transact(s,req(s,id,c));
 const rejects=f=>{try{f();return false}catch{return true}};
 const standard=[["w","water",0,0],["r","radio",1,0],["f","food",3,0]];
 function pair(label,cfg,rows,commands){
  const r=repository(cfg,rows),e=createEngine(cfg);let s=r.fresh(),b=e.prepare(rows);must(eq(r.privateLegacy(s),b),"initial");
  for(const [i,command] of commands.entries()){
   const before=r.save(s),old=e.save(b),a=apply(r,s,"q"+i,command),x=e.dispatch(b,command);
   must(r.save(s)===before&&e.save(b)===old,"input changed");s=a.state;b=x.state;
   must(a.status==="COMMITTED"&&a.outcome.result===x.result&&a.outcome.reason===(x.reason??null)&&eq(r.privateLegacy(s),b)&&eq(r.view(s),e.view(b)),"state/outcome/projection");
   s=r.restore(r.save(s));comparisons.push({label,index:i,command:command.type,result:x.result,t:b.t,phase:b.phase,revision:s.revision})
  }return {r,s,b}
 }
 test("A01_prepare_and_real_full_state_parity",()=>{const p=pair("prepare",q(),standard,[]);return p.s.lots.length===9&&p.s.assets.length===3});
 test("A02_real_acquire_repack_consume",()=>{const p=pair("inventory",q(),[],[{type:"search"},{type:"acquire",kinds:["food","water"]},{type:"repack",positions:[{id:"acq:1:0",x:2,y:0},{id:"acq:1:1",x:3,y:0}]},{type:"consume",ids:["acq:1:0"]}]);return p.s.assets.some(a=>a.status==="consumed")});
 test("A03_actual_move_rest_setup_and_report",()=>{const p=pair("travel",cp(fixture),[["r","radio",0,0],["b","blanket",2,0]],[{type:"setup"},{type:"rest",minutes:10},{type:"move",edge:"HM"},{type:"radio",id:"r"},{type:"inspect"}]);return p.b.loc==="M"});
 test("A04_actual_interrupted_movement_and_retreat",()=>{const cfg=q({events:[ev(5,"block",{type:"edge",edge:"CH",blocked:true})]});const p=pair("retreat",cfg,[],[{type:"move",edge:"CH"},{type:"retreat"}]);return p.b.loc==="H"});
 test("A05_actual_death_no_acquire_effect",()=>{const cfg=q();cfg.initial.H=1;cfg.initial.W=0;const p=pair("death",cfg,[],[{type:"acquire",kinds:["food"]}]);return p.b.outcome==="DEAD"&&p.s.assets.length===0});
 test("A06_actual_abandon_and_terminal_retry",()=>{const p=pair("abandon",q(),[],[{type:"abandon"}]);const x=p.r.transact(p.s,{id:"q0",expectedRevision:0,command:{type:"abandon"}});return x.status==="REPLAY"&&eq(x.state,p.s)&&p.b.outcome==="ABANDONED"});
 test("A07_horizon_incomplete_consume",()=>{const p=pair("horizon",q({horizon:3}),standard,[{type:"consume",ids:["w"]}]);return p.b.phase==="TERMINAL"&&p.s.assets.every(a=>a.status==="held")});
 test("A08_closure_and_charge_cost_commit_together",()=>{const cfg=q({events:[ev(3,"close",{type:"place",place:"H",field:"open",value:false})]});cfg.places.H.dark=true;const p=pair("closure",cfg,[["l","light",0,0]],[{type:"search",id:"l"}]);return p.s.assets[0].charges===1&&p.b.t===3});
 test("A09_world_supply_and_materialization_same_commit",()=>{const cfg=q({events:[ev(5,"supply",stock("H","food",1))]});const p=pair("supply",cfg,[],[{type:"acquire",kinds:["food","food","food"]}]);return p.s.assets.length===3&&p.s.journal[0].ops.length===4&&new Set(p.s.assets.map(a=>a.origin)).size===2});
 test("A10_failed_acquire_commits_actual_time_and_loss_only",()=>{const cfg=q({events:[ev(5,"loss",stock("H","food",-2))]});const p=pair("loss",cfg,[],[{type:"acquire",kinds:["food","water"]}]);return p.s.assets.length===0&&p.s.journal[0].outcome.result==="FAILED"&&p.s.journal[0].ops.length===1});
 test("A11_actual_same_timestamp_order_clipped_and_net_zero",()=>{const cfg=q({events:[ev(1,"z",stock("H","food",1)),ev(1,"a",stock("H","food",-5)),ev(2,"b",stock("H","food",-1),stock("H","food",1))]});const p=pair("events",cfg,[],[{type:"wait",minutes:2}]);return eq(p.s.journal[0].ops.map(o=>o.applied),[-2,1,-1,1])});
 test("A12_actual_aid_and_failed_recheck",()=>{const cfg=q();cfg.initial.I=1;const a=pair("aid",cfg,[["a","aid",0,0]],[{type:"aid",id:"a"}]);cfg.events=[ev(10,"injury",{type:"injury",level:2})];const b=pair("aid-recheck",cfg,[["a","aid",0,0]],[{type:"aid",id:"a"}]);return a.s.assets[0].status==="consumed"&&b.s.assets[0].status==="held"});
 test("A13_duplicate_retry_after_restore_no_new_revision",()=>{const r=repository(q(),[]),s=r.fresh(),request=req(s,"a",{type:"acquire",kinds:["food"]});const x=r.transact(s,request),y=r.transact(r.restore(r.save(x.state)),request);return y.status==="REPLAY"&&eq(x.state,y.state)&&y.outcome.result==="COMPLETED"});
 test("A14_same_id_changed_payload_conflict",()=>{const r=repository(q(),[]),s=r.fresh(),x=apply(r,s,"a",{type:"acquire",kinds:["food"]}),y=r.transact(x.state,{id:"a",expectedRevision:0,command:{type:"acquire",kinds:["water"]}});return y.status==="ID_CONFLICT"&&eq(x.state,y.state)});
 test("A15_stale_internal_transaction_no_mutation",()=>{const r=repository(q(),[]),s=r.fresh(),x=apply(r,s,"a",{type:"wait",minutes:1}),y=r.transact(x.state,req(s,"b",{type:"acquire",kinds:["food"]}));return y.status==="STALE"&&eq(x.state,y.state)});
 test("A16_reject_invalid_command_without_commit",()=>{const r=repository(q(),standard),s=r.fresh(),b=r.save(s);return rejects(()=>apply(r,s,"a",{type:"consume",ids:["no-such"]}))&&r.save(s)===b});
 test("A17_fault_injection_each_effect_and_before_publish",()=>{const cfg=q({events:[ev(5,"supply",stock("H","food",1))]}),r=repository(cfg,[]),s=r.fresh(),b=r.save(s),request=req(s,"a",{type:"acquire",kinds:["food","food","food"]});const normal=r.transact(s,request);const positions=normal.state.journal[0].ops.map((o,i)=>i+1).concat("before_publish");for(const f of positions){if(!rejects(()=>r.transact(s,request,f))||r.save(s)!==b)return false;faultCases++}return eq(r.transact(s,request).state,normal.state)});
 test("A18_fault_at_consume_keeps_all_items_and_world_time",()=>{const r=repository(q(),standard),s=r.fresh(),b=r.save(s),request=req(s,"a",{type:"consume",ids:["w","f"]});for(const f of [1,2,"before_publish"]){if(!rejects(()=>r.transact(s,request,f))||r.save(s)!==b)return false;faultCases++}return r.transact(s,request).state.assets.filter(a=>a.status==="consumed").length===2});
 test("A19_fault_without_asset_effect_still_prevents_world_commit",()=>{const r=repository(q(),[]),s=r.fresh(),b=r.save(s);return rejects(()=>r.transact(s,req(s,"a",{type:"wait",minutes:1}),"before_publish"))&&r.save(s)===b});
 test("A20_replay_rejects_balanced_lot_counter_edit",()=>{const r=repository(q(),[]),s=apply(r,r.fresh(),"a",{type:"wait",minutes:1}).state,l=s.lots.find(x=>x.place==="H"&&x.kind==="food");l.remaining--;l.lost++;return rejects(()=>r.restore(JSON.stringify(s)))});
 test("A21_replay_rejects_preparation_asset_invention",()=>{const r=repository(q(),[]),s=r.fresh();s.assets.push({id:"prep:9",alias:"fake",kind:"food",x:0,y:0,charges:0,origin:null,status:"held"});return rejects(()=>r.restore(JSON.stringify(s)))});
 test("A22_replay_rejects_tampered_journal_and_shell",()=>{const r=repository(q(),[]),s=apply(r,r.fresh(),"a",{type:"acquire",kinds:["food"]}).state;return [x=>x.journal[0].ops[0].units=9,x=>x.journal[0].outcome.result="FAILED",x=>x.shell.body.W--,x=>x.assets[0].status="consumed"].every(f=>{const z=cp(s);f(z);return rejects(()=>r.restore(JSON.stringify(z)))})});
 test("A23_replay_binds_approved_preparation_and_configuration",()=>{const r=repository(q(),[]),s=r.fresh(),other=repository(q(),[["f","food",0,0]]),different=repository(q({horizon:100}),[]);return rejects(()=>other.restore(r.save(s)))&&rejects(()=>different.restore(r.save(s)))});
 test("A24_public_view_never_exposes_private_journal_or_lots",()=>{const r=repository(q(),[]),s=apply(r,r.fresh(),"a",{type:"acquire",kinds:["food"]}).state,v=r.view(s),b=r.save(s);v.bag[0].id="edited";return !["lots","assets","binding","journal","world","revision","configBinding"].some(k=>own(v,k))&&r.save(s)===b});
 test("A25_dual_authority_snapshot_rejected",()=>{const r=repository(q(),[]),s=r.fresh();s.shell.world.places.H.stock.food=2;return rejects(()=>r.restore(JSON.stringify(s)))});
 test("A26_failed_gameplay_attempt_replay_remains_failure",()=>{const cfg=q({events:[ev(7,"supply",stock("H","food",5))]}),r=repository(cfg,[]),s=r.fresh(),request=req(s,"a",{type:"acquire",kinds:["food","food","food"]});const x=r.transact(s,request),y=apply(r,x.state,"b",{type:"wait",minutes:2}),z=r.transact(y.state,request);return x.status==="COMMITTED"&&x.outcome.result==="FAILED"&&z.status==="REPLAY"&&z.outcome.result==="FAILED"&&eq(y.state,z.state)});
 return {research:"U126",scope:"compatibility adapter using actual Core for planning and separate lot/instance commit and replay; in-memory, not independent whole-engine parity or durable storage",checks,passed:checks.filter(x=>x.pass).length,total:checks.length,comparisons,faultCases};
}
const report=lab(createEngine,fixture);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
