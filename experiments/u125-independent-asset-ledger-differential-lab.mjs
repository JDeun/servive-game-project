// U125 independent narrow candidate plus legacy differential harness; not a product engine.
import { readFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';
const fixture=JSON.parse(readFileSync(new URL('../scenarios/winter-demo.json',import.meta.url),'utf8'));
function lab(createEngine,fixture){
 const cp=x=>JSON.parse(JSON.stringify(x)),own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k),canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",eq=(a,b)=>canon(a)===canon(b),need=(v,m)=>{if(!v)throw Error(m)},int=(v,min=0)=>Number.isSafeInteger(v)&&v>=min;
 const checks=[],diff=[],examples=[];
 function test(id,fn){try{checks.push({id,pass:!!fn()})}catch(e){checks.push({id,pass:false,error:String(e)})}}
 // Narrow research authority; independent lot/instance operations. No legacy outcomes enter these functions.
 function candidate(input){
  const cfg=cp(input),binding=canon(cfg),events=cfg.events.slice().sort((a,b)=>a.at-b.at||(a.id<b.id?-1:a.id>b.id?1:0));
  const places=Object.keys(cfg.places);
  need(cfg.start==="H"&&!cfg.termination,"stationary duration fixture only");
  need(new Set(events.map(e=>e.id)).size===events.length,"event ids");
  need(events.every(e=>int(e.at,1)&&e.effects.every(x=>["stock","report","place","injury"].includes(x.type))),"unsupported fixture");
  const active=s=>s.instances.filter(x=>x.status==="held");
  const flat=s=>active(s).map(x=>({id:x.alias,kind:x.kind,x:x.x,y:x.y,charges:x.charges}));
  const lotKey=(source,p,k)=>canon([source,p,k]);
  const makeLot=(source,p,k,n)=>({id:lotKey(source,p,k),source,place:p,kind:k,initial:n,remaining:n,lost:0});
  function stock(s){
   const out=Object.fromEntries(places.map(p=>[p,{}]));
   for(const l of s.lots){out[l.place][l.kind]=(out[l.place][l.kind]??0)+l.remaining}
   return out;
  }
  function fits(bag){
   if(!Array.isArray(bag))return false;
   let grams=cfg.bag.g;const cells=new Set(),ids=new Set();
   for(const x of bag){if(typeof x.id!=="string"||!x.id||ids.has(x.id)||!own(cfg.items,x.kind))return false;ids.add(x.id);const d=cfg.items[x.kind];grams+=d.g;
    if(!int(x.x)||!int(x.y)||x.x+d.w>cfg.bag.w||x.y+d.h>cfg.bag.h||!int(x.charges)||x.charges>(d.charges??0))return false;
    for(let i=x.x;i<x.x+d.w;i++)for(let j=x.y;j<x.y+d.h;j++){const key=i+":"+j;if(cells.has(key))return false;cells.add(key)}
   }
   return int(grams)&&grams<=cfg.bag.maxG
  }
  function pack(rows,add,positions){
   let bag=cp(rows);
   for(const item of add){
    if(positions){bag.push({...item,x:0,y:0});continue}
    let found=null;for(let y=0;y<cfg.bag.h&&!found;y++)for(let x=0;x<cfg.bag.w&&!found;x++){let q={...item,x,y};if(fits([...bag,q]))found=q}
    need(found,"no space/weight");bag.push(found)
   }
   if(positions){need(Array.isArray(positions)&&positions.length===bag.length&&new Set(positions.map(x=>x.id)).size===bag.length,"layout");bag=bag.map(x=>{let p=positions.find(z=>z.id===x.id);need(p,"missing position");return {...x,x:p.x,y:p.y}})}
   need(fits(bag),"invalid packing");return bag
  }
  function validate(s){
   need(s.format==="u125-research-ledger-v0"&&s.binding===binding,"binding");
   need(int(s.now)&&s.now<=cfg.horizon&&int(s.seq)&&int(s.cursor)&&s.cursor===events.filter(e=>e.at<=s.now).length,"clock/cursor");
   need(["ACTIVE","TERMINAL"].includes(s.phase)&&s.phase===(s.now===cfg.horizon?"TERMINAL":"ACTIVE"),"phase");
   need(int(s.spent)&&s.spent<=cfg.budget&&int(s.injury),"spent/injury");
   need(new Set(s.lots.map(l=>l.id)).size===s.lots.length,"duplicate lot");
   // Bind the source budgets to the frozen configuration and applied prefix.
   // The actual allocation/depletion remains a separate invariant below.
   const expectedLots=places.flatMap(p=>Object.entries(cfg.places[p].stock??{}).map(([k,n])=>makeLot("initial",p,k,n)));
   for(const ev of events.slice(0,s.cursor))for(const [i,e] of ev.effects.entries()){
    if(e.type!=="stock")continue;
    const has=expectedLots.some(l=>l.place===e.place&&l.kind===e.item);
    if(e.delta>0||!has)expectedLots.push(makeLot("event:"+canon([ev.id,i]),e.place,e.item,Math.max(0,e.delta)));
   }
   const identity=l=>({id:l.id,source:l.source,place:l.place,kind:l.kind,initial:l.initial});
   need(eq(s.lots.map(identity),expectedLots.map(identity)),"source budget binding");
   need(new Set(s.instances.map(a=>a.id)).size===s.instances.length,"duplicate asset");
   need(fits(flat(s)),"bag");
   for(const a of s.instances){need(typeof a.id==="string"&&typeof a.alias==="string"&&own(cfg.items,a.kind)&&["held","consumed"].includes(a.status)&&int(a.charges)&&a.charges<=(cfg.items[a.kind].charges??0),"instance");
    if(a.origin!==null){const l=s.lots.find(l=>l.id===a.origin);need(l&&l.kind===a.kind,"origin")}
    else need(a.id.startsWith("prep:"),"unfunded instance");
   }
   for(const l of s.lots){
    need(places.includes(l.place)&&own(cfg.items,l.kind)&&int(l.initial)&&int(l.remaining)&&int(l.lost)&&l.id===lotKey(l.source,l.place,l.kind),"lot");
    need(l.initial===l.remaining+l.lost+s.instances.filter(a=>a.origin===l.id).length,"lot conservation")
   }
   need(new Set(s.applied.map(x=>x.key)).size===s.applied.length,"duplicate event effect");
   const expected=events.slice(0,s.cursor).flatMap(ev=>ev.effects.map((_,i)=>canon([ev.id,i])));need(eq(s.applied.map(x=>x.key),expected),"applied event effects");
   need(new Set(s.requests.map(x=>x.id)).size===s.requests.length,"duplicate request");
   need(s.requests.length===s.seq&&s.requests.every((x,i)=>x.seq===i&&typeof x.fingerprint==="string"&&["COMPLETED","FAILED","INTERRUPTED","INCOMPLETE"].includes(x.result)),"request records");
   return s
  }
  function prepare(rows){
   const instances=rows.map(([alias,kind,x,y],i)=>({id:"prep:"+i,alias,kind,x,y,charges:cfg.items[kind]?.charges??0,origin:null,status:"held"}));
   need(rows.every(row=>row.length===4&&own(cfg.items,row[1]))&&fits(instances.map(x=>({id:x.alias,kind:x.kind,x:x.x,y:x.y,charges:x.charges}))),"prepare packing");
   const spent=instances.reduce((n,x)=>n+cfg.items[x.kind].p,0);need(spent<=cfg.budget,"budget");
   const lots=places.flatMap(p=>Object.entries(cfg.places[p].stock??{}).map(([k,n])=>makeLot("initial",p,k,n)));
   const flags=Object.fromEntries(places.map(p=>[p,Object.fromEntries(["open","access","heat"].filter(k=>own(cfg.places[p],k)).map(k=>[k,cfg.places[p][k]]))]));
   return validate({format:"u125-research-ledger-v0",binding,now:0,seq:0,cursor:0,phase:"ACTIVE",spent,injury:cfg.initial.I,lots,instances,flags,observed:{},channels:{},reports:cp(cfg.initialReports??[]),applied:[],requests:[],journal:[]})
  }
  const available=s=>s.flags.H.open!==false&&s.flags.H.access!==false;
  function observeReports(s,ch){for(const r of Object.values(s.channels[ch]??{}))if(!s.reports.some(x=>x.id===r.id&&x.at===r.at))s.reports.push({...cp(r),receivedAt:s.now,channel:ch})}
  function observe(s,withStock=false,withReports=false){
   const f=s.flags.H,prev=s.observed.H;let o={at:s.now,open:f.open??true,heat:f.heat??null,access:f.access??true};
   if(withStock&&available(s)){o.stock=cp(stock(s).H);o.stockAt=s.now}
   else if(prev?.stock){o.stock=cp(prev.stock);o.stockAt=prev.stockAt}
   s.observed.H=o;if(withReports&&available(s))observeReports(s,"H")
  }
  function applyEffect(s,ev,e,i){
   const key=canon([ev.id,i]);need(!s.applied.some(a=>a.key===key),"event duplicate");let detail={key,event:ev.id,index:i,at:ev.at,type:e.type};
   if(e.type==="stock"){
    const matches=()=>s.lots.filter(l=>l.place===e.place&&l.kind===e.item);
    const before=matches().reduce((n,l)=>n+l.remaining,0);
    if(e.delta>0)s.lots.push(makeLot("event:"+key,e.place,e.item,e.delta));
    else{if(!matches().length)s.lots.push(makeLot("event:"+key,e.place,e.item,0));let n=Math.min(before,-e.delta);for(const l of matches()){let k=Math.min(l.remaining,n);l.remaining-=k;l.lost+=k;n-=k}}
    detail={...detail,place:e.place,kind:e.item,requested:e.delta,applied:matches().reduce((n,l)=>n+l.remaining,0)-before};
    s.journal.push({op:"event_stock",...detail});
   }else if(e.type==="place")s.flags[e.place][e.field]=e.value;
   else if(e.type==="injury")s.injury=Math.max(s.injury,e.level);
   else if(e.type==="report"){s.channels[e.channel]??={};s.channels[e.channel][e.report.id]={...cp(e.report),at:ev.at}}
   s.applied.push(detail);return e.type==="place"&&e.place==="H"
  }
  function dispatch(state,requestId,command){
   const s=cp(validate(state));need(typeof requestId==="string"&&requestId.length>0,"request ID");
   const fingerprint=canon(command),old=s.requests.find(x=>x.id===requestId);
   if(old)return {state:s,result:old.fingerprint===fingerprint?old.result:"ID_CONFLICT",reason:old.fingerprint===fingerprint?old.reason:null};
   need(s.phase==="ACTIVE","terminal");
   const bag=flat(s),by=id=>active(s).find(x=>x.alias===id),known=()=>need(s.observed.H?.open!==false&&s.observed.H?.access!==false,"known unavailable");
   let duration,facility=false,newBag=null,removed=[],out="COMPLETED",reason=null;const type=command.type;
   if(type==="wait"){need(int(command.minutes,1),"duration");duration=command.minutes}
   else if(type==="search"){known();facility=true;duration=10;if(cfg.places.H.dark){const x=by(command.id);need(x&&cfg.items[x.kind].tool==="light"&&x.charges>0,"light");x.charges--;s.journal.push({op:"charge",id:x.id,amount:1,at:s.now})}}
   else if(type==="radio"){duration=10;const x=by(command.id);need(x&&cfg.items[x.kind].tool==="radio"&&x.charges>0,"radio");x.charges--;s.journal.push({op:"charge",id:x.id,amount:1,at:s.now})}
   else if(type==="inspect"){duration=10}
   else if(type==="acquire"){
    known();need(cfg.places.H.distribution||s.observed.H?.stock,"known acquisition");facility=true;duration=5;
    need(Array.isArray(command.kinds)&&command.kinds.length&&command.kinds.every(k=>own(cfg.items,k)),"kinds");const used=new Set(bag.map(x=>x.id));
    const add=command.kinds.map((kind,i)=>{let j=i,alias="acq:"+s.seq+":"+j;while(used.has(alias))alias="acq:"+s.seq+":"+(++j);used.add(alias);return {id:alias,kind,charges:cfg.items[kind].charges??0}});
    newBag=pack(bag,add,command.positions);
   }else if(type==="repack"){duration=5;need(command.positions,"positions");newBag=pack(bag,[],command.positions)}
   else if(type==="consume"){need(Array.isArray(command.ids)&&command.ids.length&&new Set(command.ids).size===command.ids.length,"consume ids");removed=command.ids.map(by);need(removed.every(x=>x&&cfg.items[x.kind].effect),"consumable");duration=5*removed.length}
   else if(type==="aid"){const x=by(command.id);need(x&&cfg.items[x.kind].treat===1&&s.injury===1,"aid");removed=[x];duration=10}
   else throw Error("unsupported command");
   const hiddenClosed=facility&&!available(s);if(hiddenClosed)duration=1;
   const start=s.now;
   for(let elapsed=0;elapsed<duration&&s.now<cfg.horizon;elapsed++){
    s.now++;let localChange=false;
    while(s.cursor<events.length&&events[s.cursor].at===s.now){const ev=events[s.cursor++];for(const [i,e] of ev.effects.entries())localChange=applyEffect(s,ev,e,i)||localChange}
    if(localChange)observe(s);
    if(facility&&!hiddenClosed&&!available(s)){observe(s);out="INTERRUPTED";reason="FACILITY_UNAVAILABLE";break}
   }
   if(out==="COMPLETED"&&s.now-start<duration){out="INCOMPLETE";reason="HORIZON"}
   if(out==="COMPLETED"&&hiddenClosed){observe(s);out="FAILED"}
   if(out==="COMPLETED"){
    if(type==="search")observe(s,true,true);
    if(type==="inspect")observe(s,false,true);
    if(type==="radio")observeReports(s,"radio");
    if(type==="acquire"){
     const added=newBag.filter(x=>!bag.some(z=>z.id===x.id)),wanted={};for(const a of added)wanted[a.kind]=(wanted[a.kind]??0)+1;
     const current=stock(s).H;if(Object.entries(wanted).some(([k,n])=>(current[k]??0)<n))out="FAILED";
     else{
      // All debits are checked first; allocate individual units FIFO from finite sources.
      for(const [i,a] of added.entries()){
       const l=s.lots.find(l=>l.place==="H"&&l.kind===a.kind&&l.remaining>0);need(l,"debit precondition");l.remaining--;
       const id="asset:"+s.seq+":"+i;
       s.instances.push({id,alias:a.id,kind:a.kind,x:a.x,y:a.y,charges:a.charges,origin:l.id,status:"held"});
       s.journal.push({op:"materialize",id,lot:l.id,units:1,at:s.now})
      }
      for(const x of active(s)){const pos=newBag.find(p=>p.id===x.alias);x.x=pos.x;x.y=pos.y}
     }observe(s,true,true)
    }
    if(type==="repack")for(const x of active(s)){const p=newBag.find(y=>y.id===x.alias);x.x=p.x;x.y=p.y}
    if(type==="aid"&&s.injury!==1)out="FAILED";
    if(out==="COMPLETED"&&["consume","aid"].includes(type)){
     if(type==="aid")s.injury=0;
     for(const x of removed){x.status="consumed";s.journal.push({op:"consume",id:x.id,lot:x.origin,at:s.now})}
    }
   }
   if(s.now===cfg.horizon)s.phase="TERMINAL";
   s.requests.push({id:requestId,seq:s.seq++,fingerprint,result:out,reason});
   return {state:validate(s),result:out,reason}
  }
  const save=s=>JSON.stringify(validate(s)),restore=raw=>validate(JSON.parse(raw));
  const project=s=>({t:s.now,seq:s.seq,phase:s.phase,spent:s.spent,bag:flat(s),stock:stock(s),injury:s.injury,observed:cp(s.observed),reports:cp(s.reports),eventIndex:s.cursor});
  return {prepare,dispatch,save,restore,project}
 }
 const config=(extra={})=>{const q=cp(fixture);q.events=[];q.places.H.distribution=true;q.places.H.stock={food:2,water:2};return Object.assign(q,cp(extra))};
 const ev=(at,id,...effects)=>({at,id,effects}),stock=(place,item,delta)=>({type:"stock",place,item,delta}),close=()=>({type:"place",place:"H",field:"open",value:false});
 const prep=[["w","water",0,0],["r","radio",1,0],["f","food",3,0]];
 const legacyProjection=s=>({t:s.t,seq:s.seq,phase:s.phase,spent:s.spent,bag:cp(s.bag),stock:Object.fromEntries(Object.entries(s.world.places).map(([p,v])=>[p,v.stock])),injury:s.body.I,observed:cp(s.observed),reports:cp(s.reports),eventIndex:s.eventIndex});
 let compared=0;
 function paired(label,q,rows,commands,restoreEvery=false){
  const e=createEngine(q),n=candidate(q);let a=e.prepare(rows),b=n.prepare(rows);need(eq(legacyProjection(a),n.project(b)),label+" prepare");
  for(const [i,cmd] of commands.entries()){
   const oa=e.save(a),ob=n.save(b);let x,y,xe=false,ye=false;
   try{x=e.dispatch(a,cmd)}catch(z){xe=true}
   try{y=n.dispatch(b,"req-"+i,cmd)}catch(z){ye=true}
   need(xe===ye,label+" reject mismatch:"+i);
   need(e.save(a)===oa&&n.save(b)===ob,"mutation");
   if(xe){diff.push({label,index:i,command:cmd.type,result:"REJECTED_BOTH"});compared++;continue}
   need(x.state.outcome!=="DEAD","death outside scope");
   need(x.result===y.result&&(x.reason??null)===y.reason,label+" outcome mismatch:"+i);
   a=x.state;b=y.state;
   const actual=legacyProjection(a),pred=n.project(b);
   if(!eq(actual,pred)){const keys=Object.keys(actual).filter(k=>!eq(actual[k],pred[k]));throw Error(label+" projection "+i+" "+keys.join(","))}
   diff.push({label,index:i,command:cmd.type,result:x.result,end:a.t,held:a.bag.length,stockUnits:Object.values(pred.stock).reduce((n,p)=>n+Object.values(p).reduce((x,y)=>x+y,0),0)});compared++;
   if(restoreEvery){a=e.restore(e.save(a));b=n.restore(n.save(b));need(eq(legacyProjection(a),n.project(b)),"restore parity")}
  }
  return {a,b,n,e}
 }
 const simpleAcquire={type:"acquire",kinds:["food","water"]};
 test("D01_prepare_search_acquire_consume_repack",()=>{const p=paired("ordinary",config(),prep,[{type:"search"},simpleAcquire,{type:"repack",positions:[{id:"w",x:0,y:0},{id:"r",x:1,y:0},{id:"f",x:3,y:0},{id:"acq:1:0",x:4,y:0},{id:"acq:1:1",x:5,y:0}]},{type:"consume",ids:["w","f"]}],true);return p.a.bag.length===3});
 test("D02_insufficient_multi_acquire_atomic",()=>paired("shortage",config(),[],[{type:"acquire",kinds:["food","water","water","water"]}]).a.bag.length===0);
 test("D03_loss_at_completion",()=>paired("loss",config({events:[ev(5,"loss",stock("H","food",-2))]}),[],[simpleAcquire]).a.bag.length===0);
 test("D04_supply_at_completion",()=>paired("supply",config({events:[ev(5,"supply",stock("H","food",1))]}),[],[{type:"acquire",kinds:["food","food","food"]}]).a.bag.length===3);
 test("D05_close_at_completion",()=>paired("close",config({events:[ev(5,"close",close())]}),[],[simpleAcquire]).a.bag.length===0);
 test("D06_clamped_loss_order_and_zero_key",()=>{let p=paired("clamp",config({events:[ev(1,"z",stock("H","food",1)),ev(1,"a",stock("H","food",-5),stock("H","mat",-1))]}),[],[{type:"wait",minutes:1}]);let j=p.b.journal.filter(x=>x.op==="event_stock");examples.push({case:"clamped",entries:j});return j[0].applied===-2&&j[1].applied===0&&j[2].applied===1});
 test("D07_net_zero_events_preserve_distinct_sources",()=>{let p=paired("net-zero",config({events:[ev(1,"a",stock("H","food",-1)),ev(1,"b",stock("H","food",1))]}),[],[{type:"wait",minutes:1}]);return p.b.lots.filter(l=>l.place==="H"&&l.kind==="food").length===2&&p.b.journal.length===2});
 test("D08_consume_incomplete_horizon",()=>paired("consume-horizon",config({horizon:3}),prep,[{type:"consume",ids:["w","f"]}]).a.bag.length===3);
 test("D09_radio_charge_and_report",()=>paired("radio",config({events:[ev(5,"report",{type:"report",channel:"radio",report:{id:"r",text:"지원 예정",source:"broadcast"}})]}),[["r","radio",0,0]],[{type:"radio",id:"r"}]).a.reports.some(r=>r.id==="r"));
 test("D10_radio_charge_without_receipt_on_horizon",()=>{let p=paired("radio-horizon",config({horizon:3,events:[ev(2,"report",{type:"report",channel:"radio",report:{id:"r",text:"지원 예정",source:"broadcast"}})]}),[["r","radio",0,0]],[{type:"radio",id:"r"}]);return p.a.bag[0].charges===1&&!p.a.reports.some(r=>r.id==="r")});
 test("D11_dark_search_interrupted_charge",()=>{let q=config({events:[ev(3,"close",close())]});q.places.H.dark=true;let p=paired("dark-search",q,[["l","light",0,0]],[{type:"search",id:"l"}]);return p.a.bag[0].charges===1&&p.a.t===3});
 test("D12_aid_consumed_and_failed_after_condition_change",()=>{let q=config();q.initial.I=1;let p=paired("aid",q,[["a","aid",0,0]],[{type:"aid",id:"a"}]);q.events=[ev(10,"injury",{type:"injury",level:2})];let z=paired("aid-fail",q,[["a","aid",0,0]],[{type:"aid",id:"a"}]);return p.a.bag.length===0&&z.a.bag.length===1});
 test("D13_known_and_hidden_closure",()=>{let q=config({events:[ev(1,"close",close())]});let p=paired("known-closed",q,[],[{type:"wait",minutes:1},simpleAcquire]);let h=config();h.places.H.open=false;let z=paired("hidden-closed",h,[],[simpleAcquire]);return p.a.t===1&&z.a.t===1&&z.a.bag.length===0});
 test("D14_legacy_fixture_event_and_radio_sequence",()=>{let p=paired("actual-fixture",cp(fixture),[["r","radio",0,0]],[{type:"wait",minutes:20},{type:"radio",id:"r"},{type:"wait",minutes:15},{type:"wait",minutes:30}],true);return p.a.t===75&&p.a.world.places.M.stock.mat===1});
 test("D15_reject_bad_packing_and_missing_item",()=>{let p=paired("invalid",config(),prep,[{type:"repack",positions:prep.map(x=>({id:x[0],x:0,y:0}))},{type:"consume",ids:["missing"]},{type:"acquire",kinds:["mat","mat","mat","mat","mat"]}]);return p.a.t===0});
 test("D16_active_alias_collision_preserves_identity",()=>{let p=paired("alias-collision",config(),[["acq:0:0","food",0,0]],[{type:"acquire",kinds:["food","water"]}],true);return p.a.bag.length===3&&new Set(p.b.instances.map(x=>x.id)).size===3});
 test("D17_hidden_remote_stock_pair_same_public_observation",()=>{let q=config({events:[ev(1,"x",stock("C","food",1))]}),z=config({events:[ev(1,"x",stock("C","food",-1))]});let a=paired("remote-plus",q,[],[{type:"wait",minutes:1}]),b=paired("remote-minus",z,[],[{type:"wait",minutes:1}]);return eq(a.e.view(a.a),b.e.view(b.a))&&!eq(a.n.project(a.b).stock,b.n.project(b.b).stock)});
 test("D18_old_observation_not_refreshed_by_stock_event",()=>{let q=config({events:[ev(11,"loss",stock("H","food",-1))]});let p=paired("old-observation",q,[],[{type:"search"},{type:"wait",minutes:1}]);return p.a.observed.H.stock.food===2&&p.a.world.places.H.stock.food===1});
 test("D19_same_report_source_in_different_channels_existing_receipt_rule",()=>{let q=config({events:[ev(1,"report",{type:"report",channel:"H",report:{id:"x",text:"안내",source:"local"}},{type:"report",channel:"radio",report:{id:"x",text:"안내",source:"local"}})]});let p=paired("report-dedup",q,[["r","radio",0,0]],[{type:"inspect"},{type:"radio",id:"r"}]);return p.a.reports.filter(x=>x.id==="x").length===1});
 test("D20_candidate_exact_retry_no_effect_after_restore",()=>{let n=candidate(config()),s=n.prepare([]),a=n.dispatch(s,"A",simpleAcquire),b=n.dispatch(n.restore(n.save(a.state)),"A",simpleAcquire);return b.result===a.result&&eq(b.state,a.state)&&b.state.instances.length===2});
 test("D21_candidate_conflicting_request_rejected_no_effect",()=>{let n=candidate(config()),a=n.dispatch(n.prepare([]),"A",simpleAcquire),b=n.dispatch(a.state,"A",{type:"acquire",kinds:["water"]});return b.result==="ID_CONFLICT"&&eq(a.state,b.state)});
 test("D22_candidate_failed_request_replay_is_not_new_attempt",()=>{let q=config({events:[ev(7,"supply",stock("H","food",4))]}),n=candidate(q),a=n.dispatch(n.prepare([]),"A",{type:"acquire",kinds:["food","food","food"]});let b=n.dispatch(a.state,"B",{type:"wait",minutes:2});let z=n.dispatch(b.state,"A",{type:"acquire",kinds:["food","food","food"]});return a.result==="FAILED"&&z.result==="FAILED"&&eq(b.state,z.state)});
 test("D23_candidate_consumed_instance_origin_and_finite_budget",()=>{let n=candidate(config()),a=n.dispatch(n.prepare([]),"A",{type:"acquire",kinds:["food"]}),b=n.dispatch(a.state,"B",{type:"consume",ids:["acq:0:0"]});const x=b.state.instances[0],l=b.state.lots.find(l=>l.id===x.origin);return x.status==="consumed"&&l.remaining===1&&l.initial===2&&n.project(b.state).bag.length===0});
 test("D24_candidate_multiple_lots_fifo_preserve_depletion",()=>{let q=config({events:[ev(1,"supply",stock("H","food",2)),ev(2,"loss",stock("H","food",-1))]});let p=paired("fifo",q,[],[{type:"wait",minutes:2},{type:"acquire",kinds:["food","food"]}],true);let a=p.b.instances[0],b=p.b.instances[1];examples.push({case:"fifo",lots:p.b.lots.filter(l=>l.place==="H"&&l.kind==="food"),instances:p.b.instances});return a.origin!==b.origin});
 test("D25_candidate_reject_corrupt_snapshot",()=>{let n=candidate(config()),s=n.dispatch(n.prepare([]),"A",simpleAcquire).state;return [x=>x.lots[0].remaining++,x=>x.instances.push(cp(x.instances[0])),x=>x.instances[0].origin="missing",x=>x.requests.push(cp(x.requests[0])),x=>x.binding="other"].every(f=>{let z=cp(s);f(z);try{n.restore(JSON.stringify(z));return false}catch{return true}})});
 test("D26_candidate_event_not_replayed_after_restore",()=>{let q=config({events:[ev(1,"add",stock("H","food",1))]}),n=candidate(q),a=n.dispatch(n.prepare([]),"A",{type:"wait",minutes:1}),b=n.dispatch(n.restore(n.save(a.state)),"B",{type:"wait",minutes:1});return b.state.applied.length===1&&n.project(b.state).stock.H.food===3});
 let matrix=0;
 test("D27_same_input_matrix_stock_supply_loss_horizon",()=>{
  for(const n of [0,1,2,3])for(const delta of [-3,0,2])for(const at of [4,5,6])for(const horizon of [3,8]){
   let q=config({horizon,events:at<=horizon?[ev(at,"flow",stock("H","food",delta))]:[]});q.places.H.stock.food=n;
   paired("matrix-"+matrix,q,[],[{type:"acquire",kinds:["food","food"]}],true);matrix++;
  }return true
 });
 test("D28_forged_lot_budget_even_if_locally_balanced_rejected",()=>{
 let n=candidate(config()),s=n.prepare([]);s.lots[0].initial+=3;s.lots[0].remaining+=3;
 try{n.restore(JSON.stringify(s));return false}catch{return true}
 });
 test("D29_forged_lot_source_even_if_locally_balanced_rejected",()=>{
 let n=candidate(config()),s=n.prepare([]);s.lots.push({id:canon(["fabricated","H","food"]),source:"fabricated",place:"H",kind:"food",initial:5,remaining:5,lost:0});
 try{n.restore(JSON.stringify(s));return false}catch{return true}
 });
 return {research:"U125",scope:"independent stationary asset ledger versus actual legacy Core; scoped projections/outcomes, not full simulation or product migration",checks,passed:checks.filter(x=>x.pass).length,total:checks.length,comparedActions:compared,matrix,comparisons:diff,examples};
}
const report=lab(createEngine,fixture);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
