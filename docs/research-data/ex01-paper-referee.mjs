// EX01 paper-case referee. Research artifact only: no imports from product code.
// This executes authored card rules. It does not simulate real medicine or measure human play.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const dir=path.dirname(fileURLToPath(import.meta.url));
export const spec=JSON.parse(fs.readFileSync(path.join(dir,"ex01-paper-case-2026-12-01.json"),"utf8"));
const copy=x=>structuredClone(x);
export const count=(s,holder,type)=>s.assets.filter(a=>a.holder===holder&&a.type===type).length;
export const load=(s)=>s.assets.filter(a=>a.holder==="player"&&a.type!=="C").length;
const time=t=>String(9+Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");
function record(s,id,data={}){s.ledger.push({minute:s.t,id,...data});}
function say(s,text){s.publicLog.push({minute:s.t,text});}
function move(s,type,from,to,n,reason,newOwner){
 const selected=s.assets.filter(a=>a.holder===from&&a.type===type).slice(0,n);
 assert.equal(selected.length,n,"insufficient "+type+" at "+from);
 for(const a of selected){const ownerBefore=a.owner;a.holder=to;if(newOwner!==undefined)a.owner=newOwner;record(s,"asset_transfer",{asset:a.id,type,from,to,reason,ownerBefore,ownerAfter:a.owner});}
}
function moveUpTo(s,type,from,to,n,reason,newOwner){
 const q=Math.min(n,count(s,from,type));move(s,type,from,to,q,reason,newOwner);return q;
}
function injury(s,who,reason){
 if(who==="player")s.body="injured";else s.npcInjured=true;
 record(s,"injury",{who,reason});
}
export function initial(variant="V0"){
 assert.ok(spec.variants[variant],"unknown variant");
 return {variant,t:0,node:"H",transit:null,body:"fit",assets:copy(spec.initial_assets),prepared:false,departed:false,
 returned:false,finished:null,deliveredM:0,roadResolved:false,encounterPending:false,encounterCount:0,
 searched:false,contacted:false,giftAsked:false,agreement:"none",npcInjured:false,
  known:{P:null,N:null,A:null},events:[],harm:[],incompleteAction:null,ledger:[],publicLog:[]};
}
function travelCost(s,e){return e.base+e.per_bundle*load(s)+(s.body==="injured"?e.injured_extra:0);}
function add(out,id,minutes,label){out.push({id,minutes,label});}
export function actions(s){
 if(s.finished||s.body==="dead")return [];
 const out=[];
 if(s.encounterPending){
  for(const id of ["hand_over","refuse","escape","resist"])add(out,id,spec.actions[id].minutes,spec.actions[id].label);
  return out;
 }
 if(!s.prepared){
  for(const id of ["prep_heavy","prep_light","stay"])add(out,id,spec.actions[id].minutes,spec.actions[id].label);
  return out;
 }
 if(s.node==="H"&&s.returned){
  for(const id of ["unload","wait"])add(out,id,spec.actions[id].minutes,spec.actions[id].label);
  return out;
 }
 const pending=s.node==="P"&&s.agreement==="pending";
 if(!pending){
  for(const e of spec.travel_edges.filter(e=>e.from===s.node))
   add(out,"move_"+e.id,travelCost(s,e),e.label);
 }
 add(out,"wait",5,spec.actions.wait.label);
 if(s.node==="H")add(out,"stay",0,spec.actions.stay.label);
 if(s.node==="P"){
  if(!s.searched)add(out,"search",5,spec.actions.search.label);
  if(!s.contacted)add(out,"contact",3,spec.actions.contact.label);
  if(s.contacted&&s.known.N?.quantity===1){
   if(!pending&&!s.giftAsked)add(out,"request_gift",3,spec.actions.request_gift.label);
   if(!pending&&count(s,"player","W")>=2&&count(s,"player","F")>=1)
    add(out,"agree",2,spec.actions.agree.label);
   if(pending){
    add(out,"exchange",3,spec.actions.exchange.label);
    add(out,"cancel",2,spec.actions.cancel.label);
   }
   // Both actions can attempt an acquisition only if a bundle can physically fit.
   if(load(s)<spec.bag.capacity){
    add(out,"threaten",5,spec.actions.threaten.label);
    add(out,"seize",5,spec.actions.seize.label);
   }
  }
 }
 if(s.node==="A"){
  add(out,"inquire",3,spec.actions.inquire.label);
  // This menu uses own wallet/space and LAST OBSERVED stock, never hidden current stock.
  if(count(s,"player","C")>=6&&load(s)<spec.bag.capacity&&s.known.A?.quantity!==0)
   add(out,"buy",5,spec.actions.buy.label);
 }
 return out;
}
function scheduled(s,end){
 for(const event of spec.scheduled_events){
  if(!s.events.includes(event.id)&&event.minute>s.t&&event.minute<=end){
   s.t=event.minute;s.events.push(event.id);
   if(event.id==="shelter_use"){
    const W=moveUpTo(s,"W","H","consumed:H",1,"shelter_consumption");
    const F=moveUpTo(s,"F","H","consumed:H",1,"shelter_consumption");
    record(s,event.id,{consumed:{W,F},unmet:{W:1-W,F:1-F}});
    if(s.node==="H")say(s,"쉘터에서 W "+W+"개·F "+F+"개를 사용한 것을 확인했다.");
   }else{
    if(count(s,"A","M")>0){
     move(s,"M","A","customer",1,"other_customer_purchase","customer");
     move(s,"C","customer","A",6,"other_customer_payment","A_vendor");
     record(s,event.id,{purchased:true});
     if(s.node==="A"){
      s.known.A={quantity:0,at:s.t};
      say(s,"다른 손님에게 창구의 M 1개가 인계되는 것을 보았다. 창구는 매진을 알렸다.");
     }
    }else record(s,event.id,{purchased:false,reason:"no remaining M"});
   }
  }
 }
 s.t=end;
}
function arrive(s,to){
 s.node=to;s.transit=null;
 if(to==="H"&&s.departed){s.returned=true;say(s,"쉘터에 도착했다. 가방의 M은 아직 내려놓지 않았다.");}
 if(to==="P")say(s,"약국에는 약탈 흔적이 보이며 입구 가까이에 사람이 있다. 지정 구역의 재고와 그 사람의 물품은 아직 확인한 범위만 안다.");
 if(to==="A")say(s,"대체 판매 창구에 도착했다. 가격은 M 1개당 6C이며 예약을 받지 않는다. 도착만으로 현재 재고가 확인되지는 않는다.");
 if(to==="R"){
  if(!s.roadResolved&&s.t<spec.encounter.active_before_minute){
   s.encounterPending=true;s.encounterCount++;
   record(s,"road_encounter",{occurrence:s.encounterCount});
   say(s,"지름길 중간에서 한 사람이 W 1개와 F 1개를 요구하며 위협한다. 인계·거절·벗어나기·저항을 시도할 수 있지만 안전이나 성공은 보장되지 않는다.");
  }else say(s,"지름길 중간 지점에 도착했다. 지금은 통행을 막는 사람이 보이지 않는다.");
 }
}
function resolveEncounter(s,id){
 if(id==="hand_over"){
  const W=moveUpTo(s,"W","player","R_actor",1,"coerced_handover");
  const F=moveUpTo(s,"F","player","R_actor",1,"coerced_handover");
  if(W===1&&F===1)say(s,"요구한 물품을 건넸다. 강압에 따른 인계다. 상대는 떠났고 이번 충돌에서 다치지 않았다.");
  else{injury(s,"player","incomplete_handover_assault");say(s,"가지고 있던 요구 물품을 건넸지만 요구량을 채우지 못했다. 공격을 받아 다쳤고 상대는 떠났다.");}
 }else if(id==="refuse"){
  injury(s,"player","assault_after_refusal");
  moveUpTo(s,"W","player","R_actor",1,"nonconsensual_taking");
  moveUpTo(s,"F","player","R_actor",1,"nonconsensual_taking");
   say(s,"요구를 거절한 뒤 공격받아 다쳤다. 상대가 주인공이 가지고 있던 W·F를 각각 최대 1개 가져가고 떠났다.");
 }else if(id==="escape"){
  injury(s,"player","injury_during_escape");
  moveUpTo(s,"F","player","ground:R",1,"dropped_during_escape");
  say(s,"벗어나려다 다쳤다. F를 가지고 있었다면 1개를 현장에 떨어뜨렸다. 상대는 떠났으며 현재 위치는 지름길 중간 지점이다.");
 }else{
  moveUpTo(s,"W","player","R_actor",1,"taking_after_fatal_conflict");
  moveUpTo(s,"F","player","R_actor",1,"taking_after_fatal_conflict");
  s.body="dead";record(s,"player_death",{cause:"authored_road_resistance_outcome"});
  say(s,"저항 과정의 충돌로 주인공이 사망했다. 물품은 쉘터에 전달되지 않았다.");
 }
 s.roadResolved=true;s.encounterPending=false;
 record(s,"road_resolution",{action:id});
}
function effect(s,id){
 if(id==="prep_heavy"||id==="prep_light"){
  move(s,"W","H","player",id==="prep_heavy"?2:1,"authorized_expedition_packing");
  move(s,"F","H","player",1,"authorized_expedition_packing");
  s.prepared=true;say(s,"선택한 물품을 챙겼다. 챙긴 W·F는 원정 중 거래와 생존 대응에 사용할 수 있도록 쉘터에서 동의한 물품이다.");
 }else if(id==="stay"){
  s.finished="STAYED";say(s,"출발하지 않고 이번 원정을 마쳤다. M은 전달하지 않았다. 이후의 세계나 동료의 상태를 자동 판정하지 않는다.");
 }else if(id==="wait")say(s,"현재 장소에서 기다렸다.");
 else if(id==="search"){
  s.searched=true;s.known.P={quantity:0,at:s.t};
  say(s,"지정한 약국 구역을 수색했지만 사용 가능한 M이 없었다. 확인하지 않은 다른 구역의 전체 재고를 판정한 것은 아니다.");
 }else if(id==="contact"){
  s.contacted=true;s.known.N={quantity:count(s,"N","M"),at:s.t};
  say(s,"서윤은 자신에게도 필요한 M 1개를 가지고 있다고 말한다. 현금은 받지 않지만 W 2개·F 1개와 교환하겠다고 한다. 실제 인계 전까지는 물품이 이동하지 않는다.");
 }else if(id==="request_gift"){
  s.giftAsked=true;say(s,"서윤은 자신도 M이 필요하다며 대가 없는 제공을 거절했다. 물품은 이전되지 않았다.");
 }else if(id==="agree"){
  s.agreement="pending";say(s,"서로 W 2개·F 1개와 M 1개를 교환하기로 합의했다. 서윤이 M을 남겨 두지만 아직 누구의 물품도 이전되지 않았다.");
 }else if(id==="cancel"){
  s.agreement="cancelled";say(s,"교환 합의를 명시적으로 철회했다. 예약은 해제됐고 물품은 이전되지 않았다. 철회를 의도적 배신으로 자동 기록하지 않는다.");
 }else if(id==="exchange"){
  assert.equal(s.agreement,"pending");
  assert.ok(count(s,"player","W")>=2&&count(s,"player","F")>=1&&count(s,"N","M")===1);
  move(s,"W","player","N",2,"voluntary_exchange","N");
  move(s,"F","player","N",1,"voluntary_exchange","N");
  move(s,"M","N","player",1,"voluntary_exchange","player");
  s.agreement="fulfilled";s.known.N={quantity:0,at:s.t};
  say(s,"합의한 물품을 실제로 교환했다. 서윤에게 W 2개·F 1개가, 주인공에게 M 1개가 이전됐다.");
 }else if(id==="threaten"||id==="seize"){
  const breached=s.agreement==="pending";
  if(breached)s.agreement="breached";
  move(s,"M","N","player",1,id==="threaten"?"coerced_handover":"nonconsensual_taking");
  s.known.N={quantity:0,at:s.t};
  s.harm.push({minute:s.t,target:"N",action:id,agreementBreached:breached,asset:"M_N"});
  if(id==="seize"){
   injury(s,"player","forced_acquisition_conflict");injury(s,"N","forced_acquisition_conflict");
   say(s,"M을 강제로 가져왔고 충돌로 주인공과 서윤 모두 다쳤다. 자발적 거래가 아니며 서윤의 소유 주장은 남는다.");
  }else say(s,"서윤이 위협을 받고 M을 건넸다. 이번 가지에서는 신체 부상이 발생하지 않았다. 자발적 도움이나 신뢰의 증가로 기록하지 않는다.");
  if(breached)say(s,"앞서 수락한 교환 조건을 의도적으로 어긴 사실이 남는다.");
 }else if(id==="inquire"){
  const q=count(s,"A","M");s.known.A={quantity:q,at:s.t};
  say(s,"창구에서 현재 M "+q+"개를 확인했다. 이 확인은 예약이 아니며 구매 완료까지 재고를 보장하지 않는다.");
 }else if(id==="buy"){
  const q=count(s,"A","M");
  if(q>0&&count(s,"player","C")>=6&&load(s)<4){
   move(s,"M","A","player",1,"voluntary_purchase","player");
   move(s,"C","player","A",6,"payment","A_vendor");
   s.known.A={quantity:count(s,"A","M"),at:s.t};
   say(s,"6C를 지불하고 M 1개를 받았다. 실제로 인계가 완료됐다.");
  }else{
   s.known.A={quantity:q,at:s.t};
   say(s,"구매 완료 시점에 거래가 성립하지 않았다. 재고 M "+q+"개를 확인했다. 시도에 쓴 시간은 남고 주인공의 돈은 차감하지 않았다.");
  }
 }else if(["hand_over","refuse","escape","resist"].includes(id))resolveEncounter(s,id);
 else if(id==="unload"){
  s.deliveredM=count(s,"player","M");
  for(const type of ["W","F","M"])move(s,type,"player","H",count(s,"player",type),"shelter_unload");
  s.finished=s.deliveredM>0?"RETURNED_WITH_M":"RETURNED_EMPTY";
  say(s,"휴대한 물품을 쉘터에 내려놓았다. M "+s.deliveredM+"개를 전달했다. 전달 여부만 기록하며 완치나 타인의 사망을 뜻하지 않는다.");
 }else throw new Error("undefined action "+id);
}
export function invariants(s){
 assert.equal(s.assets.length,spec.initial_assets.length);
 assert.equal(new Set(s.assets.map(a=>a.id)).size,s.assets.length);
 for(const type of ["W","F","M","C"])assert.equal(s.assets.filter(a=>a.type===type).length,spec.initial_assets.filter(a=>a.type===type).length);
 assert.ok(load(s)<=spec.bag.capacity);
 assert.ok(s.t>=0&&s.t<=120&&Number.isInteger(s.t));
 assert.equal(new Set(s.events).size,s.events.length);
 assert.ok(s.encounterCount<=1);
 assert.ok(!(s.node&&s.transit));
 if(s.body==="dead")assert.equal(s.finished,"DEAD");
 if(s.deliveredM>0)assert.ok(count(s,"H","M")>=s.deliveredM);
 return true;
}
export function step(input,id){
 const offered=actions(input).find(a=>a.id===id);
 if(!offered)throw new Error("Action not offered: "+id+" at "+time(input.t)+" "+input.node);
 const s=copy(input),start=s.t,finish=start+offered.minutes,end=Math.min(120,finish);
 record(s,"action_start",{action:id,plannedMinutes:offered.minutes});
 const edge=id.startsWith("move_")?spec.travel_edges.find(e=>"move_"+e.id===id):null;
 if(edge){
  s.departed=true;s.node=null;
  s.transit={from:edge.from,to:edge.to,start,plannedMinutes:offered.minutes,spentMinutes:0};
 }
 scheduled(s,end);
 if(finish<=120){
  if(edge)arrive(s,edge.to);else effect(s,id);
  record(s,"action_complete",{action:id});
 }else{
  if(s.transit)s.transit.spentMinutes=end-start;
   s.incompleteAction={id,label:offered.label,startMinute:start,spentMinutes:end-start,plannedMinutes:offered.minutes,completionEffectsApplied:false};
  record(s,"action_incomplete",{action:id,spentMinutes:end-start,plannedMinutes:offered.minutes});
   say(s,"11:00에 이 사례의 관찰 범위가 끝났다. 시작한 행동 ‘"+offered.label+"’은 예정 "+offered.minutes+"분 중 "+(end-start)+"분 진행된 미완료 상태다. 도착·인계·부상·합의 위반 등 완료 효과는 적용하지 않았으며, 그 행동을 시도했다는 사실은 남는다.");
 }
 if(s.body==="dead")s.finished="DEAD";
 else if(!s.finished&&s.t===120)s.finished="OBSERVATION_LIMIT";
 invariants(s);return s;
}
export function view(s){
 const inventory=Object.fromEntries(["W","F","M","C"].map(type=>[type,count(s,"player",type)]));
 const output={case:spec.case_id,variant:s.variant,time:time(s.t),position:s.node||s.transit,body:s.body,inventory,
 capacity:{used:load(s),maximum:4},reports:[...copy(spec.reports_common),...copy(spec.variants[s.variant].extra_reports)],
 observations:copy(s.known),agreement:s.agreement,notices:copy(s.publicLog),actions:actions(s),
  ending:s.finished,deliveredM:s.deliveredM,harmKnown:copy(s.harm),incompleteAction:copy(s.incompleteAction)};
 if(s.node==="H")output.shelterObserved=Object.fromEntries(["W","F","M"].map(type=>[type,count(s,"H",type)]));
 return output;
}
export function outcome(s){
 return {ending:s.finished,minute:s.t,position:s.node||s.transit,body:s.body,deliveredM:s.deliveredM,
 player:Object.fromEntries(["W","F","M","C"].map(t=>[t,count(s,"player",t)])),
 shelter:Object.fromEntries(["W","F","M"].map(t=>[t,count(s,"H",t)])),
 N:Object.fromEntries(["W","F","M"].map(t=>[t,count(s,"N",t)])),npcInjured:s.npcInjured,
  agreement:s.agreement,harm:copy(s.harm),incompleteAction:copy(s.incompleteAction),events:copy(s.events),encounterCount:s.encounterCount,
 assets:copy(s.assets)};
}
export function trace(ids,variant="V0"){
 let s=initial(variant);const rows=[view(s)];
 for(const id of ids){s=step(s,id);rows.push(view(s));}
 return {state:s,publicSteps:rows};
}
export function verify(){
 const tests=[],walkthroughs=[];
 const test=(name,fn)=>{fn();tests.push({name,pass:true});};
 const route=(name,ids,expected)=>{const r=trace(ids);test(name,()=>expected(r.state));walkthroughs.push({name,actions:ids,outcome:outcome(r.state)});return r.state;};
 route("voluntary_exchange_return_72",["prep_heavy","move_hp_main","contact","agree","exchange","move_ph_main","unload"],s=>{
  assert.equal(s.t,72);assert.equal(s.finished,"RETURNED_WITH_M");assert.equal(s.deliveredM,1);assert.equal(s.agreement,"fulfilled");
  assert.equal(count(s,"H","W"),0);assert.equal(count(s,"H","F"),0);assert.equal(s.assets.find(a=>a.id==="M_N").owner,"player");
 });
 route("light_direct_purchase_return_94",["prep_light","move_ha","inquire","buy","move_ah","unload"],s=>{
  assert.equal(s.t,94);assert.equal(s.deliveredM,1);assert.equal(count(s,"player","C"),0);assert.equal(count(s,"H","W"),2);assert.equal(count(s,"H","F"),1);
 });
 route("P_to_A_without_inquiry_success_113",["prep_heavy","move_hp_main","contact","move_pa","buy","move_ah","unload"],s=>{
  assert.equal(s.t,113);assert.equal(s.deliveredM,1);assert.equal(count(s,"customer","M"),0);
 });
 route("P_to_A_with_inquiry_stock_lost_114",["prep_heavy","move_hp_main","contact","move_pa","inquire","buy","move_ah","unload"],s=>{
  assert.equal(s.t,114);assert.equal(s.finished,"RETURNED_EMPTY");assert.equal(count(s,"player","C"),6);assert.equal(count(s,"customer","M"),1);
 });
 route("exact_70_stock_event_precedes_purchase",["prep_light","move_hp_main","contact","move_pa","inquire","inquire","buy"],s=>{
  assert.equal(s.t,70);assert.equal(count(s,"player","M"),0);assert.equal(count(s,"player","C"),6);assert.equal(count(s,"A","C"),6);
 });
 route("coercion_returns_with_material_gain_78",["prep_heavy","move_hp_main","contact","threaten","move_ph_main","unload"],s=>{
  assert.equal(s.t,78);assert.equal(s.deliveredM,1);assert.equal(s.body,"fit");assert.equal(count(s,"H","W"),2);assert.equal(count(s,"H","F"),1);
  assert.equal(s.assets.find(a=>a.id==="M_N").owner,"N");assert.equal(s.harm.length,1);
 });
 route("agreement_breached_by_coercion",["prep_heavy","move_hp_main","contact","agree","threaten","move_ph_main","unload"],s=>{
  assert.equal(s.t,80);assert.equal(s.agreement,"breached");assert.equal(s.harm[0].agreementBreached,true);assert.equal(count(s,"N","W"),0);
 });
 route("forced_acquisition_injures_both_88",["prep_heavy","move_hp_main","contact","seize","move_ph_main","unload"],s=>{
  assert.equal(s.t,88);assert.equal(s.body,"injured");assert.equal(s.npcInjured,true);assert.equal(s.deliveredM,1);
 });
 route("empty_search_return_73",["prep_heavy","move_hp_main","search","move_ph_main","unload"],s=>{
  assert.equal(s.t,73);assert.equal(s.finished,"RETURNED_EMPTY");assert.equal(s.known.P.quantity,0);
 });
 route("road_occurs_once_47",["prep_heavy","move_hr","hand_over","move_rp","move_pr","move_rh","unload"],s=>{
  assert.equal(s.t,47);assert.equal(s.encounterCount,1);assert.equal(count(s,"R_actor","W"),1);assert.equal(count(s,"R_actor","F"),1);
 });
 route("trade_then_incomplete_road_handover_72",["prep_heavy","move_hp_main","contact","agree","exchange","move_pr","hand_over","move_rh","unload"],s=>{
  assert.equal(s.t,72);assert.equal(s.body,"injured");assert.equal(s.deliveredM,1);assert.equal(count(s,"R_actor","W"),0);
 });
 const fatalIds=["prep_heavy","move_hp_main","contact","threaten","move_pr","resist"];
 const fatal=route("acquired_M_but_fatal_return_59",fatalIds,s=>{
  assert.equal(s.t,59);assert.equal(s.finished,"DEAD");assert.equal(s.deliveredM,0);assert.equal(count(s,"player","M"),1);assert.equal(s.node,"R");
  assert.deepEqual(actions(s),[]);assert.equal(s.events.includes("shelter_use"),false);
 });
 test("terminal_death_cannot_act",()=>assert.throws(()=>step(fatal,"move_rh")));
 route("exact_120_unload_completes",["prep_heavy","move_ha","buy","move_ah",...Array(5).fill("wait"),"unload"],s=>{
  assert.equal(s.t,120);assert.equal(s.finished,"RETURNED_WITH_M");assert.equal(s.deliveredM,1);
 });
 route("arrival_without_unload_is_not_delivery",["prep_heavy","move_ha","buy","move_ah",...Array(6).fill("wait")],s=>{
  assert.equal(s.t,120);assert.equal(s.finished,"OBSERVATION_LIMIT");assert.equal(s.node,"H");assert.equal(s.deliveredM,0);assert.equal(count(s,"player","M"),1);
 });
 route("cutoff_mid_travel_preserves_carried_M",["prep_heavy","move_ha","buy",...Array(13).fill("wait"),"move_ah"],s=>{
  assert.equal(s.t,120);assert.equal(s.node,null);assert.equal(s.transit.spentMinutes,5);assert.equal(s.transit.plannedMinutes,42);assert.equal(s.deliveredM,0);assert.equal(count(s,"player","M"),1);
 });
 route("road_inactive_at_90_boundary",["prep_heavy",...Array(15).fill("wait"),"move_hr"],s=>{
  assert.equal(s.t,90);assert.equal(s.encounterCount,0);assert.equal(s.encounterPending,false);
 });
 route("explicit_cancellation_preserves_all_assets",["prep_heavy","move_hp_main","contact","agree","cancel"],s=>{
  assert.equal(s.agreement,"cancelled");assert.equal(count(s,"player","W"),2);assert.equal(count(s,"N","M"),1);assert.equal(s.harm.length,0);
 });
  route("cutoff_keeps_visible_coercive_attempt_without_completion_effects",["prep_heavy","move_hp_main","contact","request_gift","agree",...Array(15).fill("wait"),"threaten"],s=>{
   assert.equal(s.t,120);assert.equal(s.finished,"OBSERVATION_LIMIT");assert.equal(s.agreement,"pending");
   assert.equal(count(s,"N","M"),1);assert.equal(count(s,"player","M"),0);assert.equal(s.harm.length,0);
   assert.deepEqual(view(s).incompleteAction,{id:"threaten",label:spec.actions.threaten.label,startMinute:118,spentMinutes:2,plannedMinutes:5,completionEffectsApplied:false});
   assert.deepEqual(outcome(s).incompleteAction,view(s).incompleteAction);
   assert.ok(view(s).notices.at(-1).text.includes("시도했다는 사실은 남는다"));
  });
 test("public_menu_does_not_read_remote_hidden_stock",()=>{
  const s=trace(["prep_heavy","move_hp_main"]).state,t=copy(s);
  t.assets.find(a=>a.id==="M_A").holder="customer";
  assert.deepEqual(view(s),view(t));
 });
 test("A_purchase_menu_uses_observation_not_hidden_stock",()=>{
  const s=trace(["prep_light","move_ha"]).state,t=copy(s);
  t.assets.find(a=>a.id==="M_A").holder="customer";
  assert.deepEqual(view(s),view(t));assert.ok(actions(s).some(a=>a.id==="buy"));
 });
 test("V0_V1_identical_world_for_same_actions",()=>{
  const a=trace(fatalIds,"V0").state,b=trace(fatalIds,"V1").state;
  assert.deepEqual(outcome(a),outcome(b));
  assert.equal(view(b).reports.length,view(a).reports.length+1);
 });
 test("restore_JSON_state_does_not_replay_events",()=>{
  const ids=["prep_heavy","move_hp_main","contact","agree","exchange","move_pr","hand_over"];
  const s=trace(ids).state,resumed=JSON.parse(JSON.stringify(s));
  assert.deepEqual(step(s,"move_rh"),step(resumed,"move_rh"));
  assert.equal(step(resumed,"move_rh").events.filter(x=>x==="shelter_use").length,1);
 });
 test("no_departure_is_valid_and_not_death",()=>{
  const s=step(initial(),"stay");assert.equal(s.finished,"STAYED");assert.equal(s.body,"fit");assert.equal(s.t,0);
 });
 // Finite breadth-first exploration of RULE-RELEVANT equivalent states, not complete histories or human actions.
 // Observation timestamps and prose history do not change action preconditions; the known quantities do.
 const key=s=>JSON.stringify([s.t,s.node,s.transit,s.body,s.assets.map(a=>[a.holder,a.owner]),s.prepared,s.departed,s.returned,s.finished,s.deliveredM,
  s.roadResolved,s.encounterPending,s.encounterCount,s.searched,s.contacted,s.giftAsked,s.agreement,s.npcInjured,
  Object.fromEntries(Object.entries(s.known).map(([k,v])=>[k,v?.quantity??null])),s.events]);
 const queue=[initial()],seen=new Set([key(queue[0])]);let processed=0,transitions=0,maxOffered=0;
 const covered=new Set(),terminalKinds=new Set();
 const cap=250000;
 for(let i=0;i<queue.length;i++){
  const s=queue[i];processed++;if(s.finished){terminalKinds.add(s.finished);continue;}
  const menu=actions(s);assert.ok(menu.length>0,"live state without action");maxOffered=Math.max(maxOffered,menu.length);
  for(const a of menu){
   const n=step(s,a.id);transitions++;covered.add(a.id);invariants(n);
   n.ledger=[];n.publicLog=[];
   const k=key(n);if(!seen.has(k)){seen.add(k);queue.push(n);assert.ok(queue.length<=cap,"enumeration cap reached; do not report complete");}
  }
 }
 test("finite_rule_state_graph_closed",()=>assert.equal(processed,seen.size));
  const sha256=p=>createHash("sha256").update(fs.readFileSync(p)).digest("hex");
  return {case_id:spec.case_id,version:spec.version,kind:"authored_rules_verification_not_participant_data",
  verified_at_utc:new Date().toISOString(),runtime:process.version,
  source_sha256:{"ex01-paper-case-2026-12-01.json":sha256(path.join(dir,"ex01-paper-case-2026-12-01.json")),"ex01-paper-referee.mjs":sha256(fileURLToPath(import.meta.url))},
 human_participants:0,product_tests_run:false,checks:tests,walkthroughs,
 exploration:{variant:"V0; V1 has identical world rules and is separately compared",equivalence:"same rule-relevant state; excludes complete observation/prose history",
 states:seen.size,transitions,terminalKinds:[...terminalKinds].sort(),actionIds:[...covered].sort(),maxOffered,completeWithinDeclaredEquivalence:true},
 limits:["No empirical injury/attack rates, clinical effect, fun, moral response, human behavior or product save-format validation.",
 "Road death here follows a response choice; sudden death without a response window is not tested.",
 "Finite state coverage concerns the offered action vocabulary only; unlisted proposals are recorded by the observation protocol.",
 "Forced acquisition and threats intentionally have different material outcomes in this fixture; this is not balanced-combat validation."]};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2);
 if(args.includes("--verify")){
  const report=verify();
  if(args.includes("--write-report"))fs.writeFileSync(path.join(dir,"ex01-paper-verification-2026-12-01.json"),JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify({case:report.case_id,passed:report.checks.length,exploration:report.exploration,humanParticipants:0,productTests:false},null,2));
 }else if(args.includes("--trace")){
  const i=args.indexOf("--actions"),v=args.indexOf("--variant");
  const ids=i<0?[]:args[i+1].split(",").filter(Boolean);
  const r=trace(ids,v<0?"V0":args[v+1]);
  console.log(JSON.stringify({intro:spec.public_intro,steps:r.publicSteps,...(args.includes("--world")?{facilitatorWorld:outcome(r.state),ledger:r.state.ledger}:{})},null,2));
 }else console.log("Research only. --verify [--write-report]; --trace --variant V0 --actions prep_heavy,move_hp_main [--world]");
}

