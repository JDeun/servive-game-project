// U120 isolated research model; not a product Core replacement.
function lab(){
const clone=x=>JSON.parse(JSON.stringify(x)), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b), must=(v,msg)=>{if(!v)throw Error(msg)};
const L=(kind,id)=>({kind,id});
function initial(cap=8){
 const A=(id,mass,loc,capacity=null,condition="ok")=>({id,mass,loc,capacity,condition,rev:0});
 return {binding:"synthetic-region:v1:seed17",now:0,seq:0,terminal:false,closed:false,actors:{P:{site:"hub",cap},N:{site:"hub",cap:20,consent:true},B:{site:"hub",cap:20}},assets:{
 box:A("box",1,L("place","hub"),10),a:A("a",2,L("asset","box")),b:A("b",3,L("asset","box")),
 pack:A("pack",1,L("actor","N"),10),aid:A("aid",2,L("asset","pack")),spare:A("spare",1,L("asset","pack")),
 torch:A("torch",2,L("actor","P"),null,"damaged"),part:A("part",1,L("actor","P")),secret:A("secret",1,L("place","far"))
 },tasks:{},locks:[],offers:{},queue:[],history:[],ledger:{},known:["box","a","b","aid","torch","part"]};
}
function root(s,id){
 let x=s.assets[id],seen=new Set();
 while(x){must(!seen.has(x.id),"containment cycle");seen.add(x.id);if(x.loc.kind!=="asset")return x;x=s.assets[x.loc.id];}
 throw Error("missing parent");
}
function owner(s,id){const r=root(s,id);return r.loc.kind==="actor"?r.loc.id:null}
function site(s,id){const r=root(s,id);return r.loc.kind==="place"?r.loc.id:r.loc.kind==="actor"?s.actors[r.loc.id]?.site:null}
function ancestor(s,a,b){let x=s.assets[b];const seen=new Set();while(x){if(x.id===a)return true;must(!seen.has(x.id),"cycle");seen.add(x.id);if(x.loc.kind!=="asset")return false;x=s.assets[x.loc.id]}return false}
function conflicts(s,a,b){return ancestor(s,a,b)||ancestor(s,b,a)}
function mass(s,id){return Object.values(s.assets).filter(x=>ancestor(s,id,x.id)).reduce((n,x)=>n+x.mass,0)}
function expectedLocks(t){return [...new Set(t.stages.slice(t.index).filter(x=>x.op!=="offer").map(x=>x.asset))].sort()}
function validate(s){
 must(s.binding==="synthetic-region:v1:seed17","binding");must(Number.isSafeInteger(s.now)&&s.now>=0,"time");
 const ids=Object.keys(s.assets).sort();must(same(ids,["a","aid","b","box","pack","part","secret","spare","torch"]),"asset identity");let fixed={a:2,aid:2,b:3,box:1,pack:1,part:1,secret:1,spare:1,torch:2};
 for(const [id,a] of Object.entries(s.assets)){must(a.id===id&&a.mass===fixed[id],"mass/identity");must(Number.isSafeInteger(a.rev)&&a.rev>=0,"asset revision");const loc=a.loc;must(["place","actor","asset","consumed"].includes(loc.kind),"location kind");if(loc.kind==="asset"){must(s.assets[loc.id]?.capacity!==null&&!!s.assets[loc.id],"parent not container");must(root(s,id).loc.kind!=="consumed","consumed parent")}if(loc.kind==="actor")must(!!s.actors[loc.id],"actor");if(loc.kind==="place")must(["hub","far"].includes(loc.id),"place");if(loc.kind==="consumed")must(!Object.values(s.assets).some(z=>z.loc.kind==="asset"&&z.loc.id===id),"consumed with contents");if(a.capacity!==null)must(mass(s,id)-a.mass<=a.capacity,"container capacity")}
 for(const [id,a] of Object.entries(s.actors)){must(["hub","far"].includes(a.site),"actor site");must(Object.values(s.assets).filter(x=>x.loc.kind==="actor"&&x.loc.id===id).reduce((n,x)=>n+mass(s,x.id),0)<=a.cap,"carry capacity")}
 const active=Object.values(s.tasks).filter(t=>t.status==="active");
 must(new Set(active.map(t=>t.actor)).size===active.length,"actor concurrent");
 const expected=active.flatMap(t=>expectedLocks(t).map(asset=>t.id+":"+asset)).sort();
 must(same(s.locks.map(l=>l.task+":"+l.asset).sort(),expected),"reservation mismatch");
 for(let i=0;i<s.locks.length;i++)for(let j=i+1;j<s.locks.length;j++){const a=s.locks[i],b=s.locks[j];if(a.task!==b.task)must(!conflicts(s,a.asset,b.asset),"overlapping locks")}
 must(new Set(s.queue.map(e=>e.seq)).size===s.queue.length,"queue seq duplicate");
 must(s.queue.every(e=>Number.isSafeInteger(e.at)&&e.at>=s.now&&e.seq<=s.seq),"queue boundary");
 for(const t of active)must(s.queue.filter(e=>e.kind==="stage"&&e.task===t.id&&e.index===t.index).length===1,"missing or duplicated stage");
 if(s.terminal)must(active.length===0&&s.locks.length===0,"terminal active");
 return s;
}
function enqueue(s,e){s.queue.push({...e,seq:++s.seq})}
function external(s,at,op,extra={}){const n=clone(s);enqueue(n,{kind:"external",at,op,...extra});return validate(n)}
function finish(s,t,status,reason){t.status=status;t.reason=reason;s.locks=s.locks.filter(l=>l.task!==t.id);if(t.offer){s.offers[t.offer].status=status} s.history.push({kind:"task_end",id:t.id,status,reason,at:s.now,completed:t.index})}
function cancelActor(s,actor,reason){for(const t of Object.values(s.tasks))if(t.actor===actor&&t.status==="active")finish(s,t,"cancelled",reason)}
function stage(s,op,asset){const a=s.assets[asset];return {op,asset,loc:clone(a.loc),rev:a.rev,root:root(s,asset).id,owner:owner(s,asset)}}
function begin(s,id,actor,stages,offer=null){
 must(!Object.values(s.tasks).some(t=>t.actor===actor&&t.status==="active"),"busy");
 const t={id,actor,site:s.actors[actor].site,stages,index:0,status:"active",offer};
 const wants=expectedLocks(t);
 must(!wants.some(asset=>s.locks.some(l=>conflicts(s,asset,l.asset))),"reserved");
 s.tasks[id]=t;s.locks.push(...wants.map(asset=>({task:id,asset})));
 enqueue(s,{kind:"stage",at:s.now+1,task:id,index:0});return t
}
function dispatch(state,cmd){
 let n=clone(state),fp=JSON.stringify(cmd),old=n.ledger[cmd.id];
 if(old)return {s:n,status:old.fp===fp?old.status:"id_conflict"};
 const record=(s,status)=>{s.ledger[cmd.id]={fp,status};return {s:validate(s),status}};
 if(n.terminal)return record(n,"terminal");
 if(!["P","N","B"].includes(cmd.actor)||typeof cmd.id!=="string"||!cmd.id)return record(n,"invalid");
 if(cmd.expectedNow!==undefined&&cmd.expectedNow!==n.now)return record(n,"stale");
 if(cmd.kind==="blocked")return record(n,"not_sent");
 try{
  if(cmd.kind==="cancel"){cancelActor(n,cmd.actor,"command");return record(n,"cancelled")}
  if(n.closed)throw Error("unavailable");
  if(cmd.kind==="collect"){
   must(Array.isArray(cmd.ids)&&cmd.ids.length>0&&new Set(cmd.ids).size===cmd.ids.length,"targets");
   must(cmd.ids.every(id=>n.assets[id]&&owner(n,id)===null&&site(n,id)===n.actors[cmd.actor].site),"unavailable");
   must(!cmd.ids.some((id,i)=>cmd.ids.some((other,j)=>i!==j&&conflicts(n,id,other))),"overlapping targets");
   begin(n,cmd.id,cmd.actor,cmd.ids.map(id=>stage(n,"transfer",id)));
  }else if(cmd.kind==="repair"){
   must(cmd.actor==="P"&&owner(n,"torch")==="P"&&owner(n,"part")==="P"&&n.assets.torch.condition==="damaged","unavailable");
   begin(n,cmd.id,cmd.actor,[stage(n,"consume","part"),stage(n,"repair","torch")]);
  }else if(cmd.kind==="contact_request"){
   must(cmd.actor==="P"&&n.known.includes(cmd.asset)&&cmd.asset==="aid"&&n.actors.N.site===n.actors.P.site,"unavailable");
   begin(n,cmd.id,"P",[{op:"offer",asset:cmd.asset}]);
  }else if(cmd.kind==="contact_accept"){
   const o=n.offers[cmd.offer];must(cmd.actor==="P"&&cmd.confirmed===true&&o?.status==="open"&&n.actors.N.consent&&owner(n,o.asset)==="N"&&site(n,o.asset)===n.actors.P.site,"unavailable");
   begin(n,cmd.id,"P",[stage(n,"transfer",o.asset)],cmd.offer);o.status="accepted";
  }else throw Error("invalid");
  return record(n,"started");
 }catch(e){return record(clone(state),["busy","reserved"].includes(e.message)?e.message:"rejected")}
}
function processStage(s,e){
 const t=s.tasks[e.task];if(t?.status!=="active"||t.index!==e.index)return s;
 const n=clone(s),nt=n.tasks[e.task],a=nt.stages[nt.index];
 try{
  must(!n.closed&&n.actors[nt.actor].site===nt.site,"access changed");
  if(a.op==="offer"){
   must(n.actors.N.consent&&owner(n,a.asset)==="N"&&site(n,a.asset)===nt.site,"offer unavailable");
   n.offers["offer:"+nt.id]={asset:a.asset,status:"open",from:"N",to:"P"};
  }else{
   const item=n.assets[a.asset];
   must(item.rev===a.rev&&same(item.loc,a.loc)&&root(n,a.asset).id===a.root&&owner(n,a.asset)===a.owner&&site(n,a.asset)===nt.site,"source changed");
   if(nt.offer)must(n.actors.N.consent&&n.offers[nt.offer]?.status==="accepted"&&a.owner==="N","consent changed");
   else must(a.owner===null||a.owner===nt.actor,"ownership");
   if(a.op==="transfer"){item.loc=L("actor",nt.actor);item.rev++}
   else if(a.op==="consume"){must(!Object.values(n.assets).some(x=>x.loc.kind==="asset"&&x.loc.id===item.id),"not empty");item.loc=L("consumed",nt.id);item.rev++}
   else if(a.op==="repair"){must(item.condition==="damaged","condition");item.condition="ok";item.rev++}
   else throw Error("unknown stage")
  }
  nt.index++;n.history.push({kind:"stage",task:nt.id,op:a.op,asset:a.asset,at:n.now});
  n.locks=n.locks.filter(l=>l.task!==nt.id||expectedLocks(nt).includes(l.asset));
  if(nt.index===nt.stages.length)finish(n,nt,"completed","ok");else enqueue(n,{kind:"stage",at:n.now+1,task:nt.id,index:nt.index});
  return validate(n);
 }catch(e){finish(s,t,"failed","recheck");return validate(s)}
}
function advance(s,to){
 let n=clone(s);must(Number.isSafeInteger(to)&&to>=n.now,"target");
 if(n.terminal)return n;
 let stopAt=null;
 while(n.queue.length){
  n.queue.sort((a,b)=>a.at-b.at||Number(a.kind==="stage")-Number(b.kind==="stage")||a.seq-b.seq);
  const e=n.queue[0];if(e.at>to||(stopAt!==null&&e.at>stopAt))break;
  n.queue.shift();n.now=e.at;
  if(e.kind==="stage")n=processStage(n,e);
  else{
   if(e.op==="move"){n.actors[e.actor].site=e.site;cancelActor(n,e.actor,"moved");if(e.actor==="P")stopAt=n.now}
   else if(e.op==="withdraw")n.actors.N.consent=false;
   else if(e.op==="close"){n.closed=true;for(const t of Object.values(n.tasks))if(t.status==="active")finish(n,t,"cancelled","closed");stopAt=n.now}
   else if(e.op==="interrupt"){cancelActor(n,e.actor,"interrupted");if(e.actor==="P")stopAt=n.now}
   else if(e.op==="seize"){n.assets[e.asset].loc=L("actor",e.actor);n.assets[e.asset].rev++}
   else if(e.op==="terminal"){n.terminal=true;for(const t of Object.values(n.tasks))if(t.status==="active")finish(n,t,"cancelled","terminal");}
   else throw Error("external type");
   n.history.push({kind:"external",op:e.op,at:n.now});validate(n);
  }
  if(n.terminal)return n;
 }
 n.now=stopAt??to;return validate(n);
}
const save=s=>JSON.stringify(validate(s)),restore=str=>validate(JSON.parse(str)),view=s=>({now:s.now,known:s.known.slice(),carried:Object.values(s.assets).filter(a=>owner(s,a.id)==="P").map(a=>a.id).sort()});
const send=(s,id,kind,extra={},actor="P")=>dispatch(s,{id,kind,actor,...extra});
const get=(s,id)=>s.tasks[id]?.status;
const offered=()=>advance(send(initial(),"o","contact_request",{asset:"aid"}).s,1);
const tests=[];const test=(id,fn)=>{try{tests.push({id,pass:!!fn()})}catch(e){tests.push({id,pass:false,error:String(e)})}};
test("I01_initial_mass_and_tree",()=>{const s=validate(initial());return mass(s,"box")===6&&mass(s,"pack")===4&&owner(s,"aid")==="N"});
test("I02_collect_partial_time_and_identity",()=>{let s=send(initial(),"x","collect",{ids:["a","b"]}).s;s=advance(s,1);return owner(s,"a")==="P"&&owner(s,"b")===null&&s.tasks.x.index===1&&s.locks.length===1&&s.now===1});
test("I03_collect_capacity_failure_preserves_first_stage",()=>{let s=advance(send(initial(5),"x","collect",{ids:["a","b"]}).s,2);return get(s,"x")==="failed"&&owner(s,"a")==="P"&&owner(s,"b")===null&&s.assets.b.rev===0&&s.locks.length===0});
test("I04_move_filled_container_preserves_child_identity",()=>{let s=advance(send(initial(20),"x","collect",{ids:["box"]}).s,1);return get(s,"x")==="completed"&&owner(s,"a")==="P"&&owner(s,"b")==="P"&&s.assets.a.loc.id==="box"&&mass(s,"box")===6&&s.assets.a.rev===0});
test("I05_container_capacity_failure_no_partial_move",()=>{let s=advance(send(initial(8),"x","collect",{ids:["box"]}).s,1);return get(s,"x")==="failed"&&owner(s,"box")===null&&owner(s,"a")===null&&s.assets.box.rev===0});
test("I06_parent_child_reservation_conflict_both_directions",()=>[["box","a"],["a","box"]].every(([first,second])=>{let s=send(initial(20),"x","collect",{ids:[first]}).s;let y=send(s,"y","collect",{ids:[second]},"B");return y.status==="reserved"&&y.s.locks.length===1}));
test("I07_disjoint_sibling_concurrent_tasks",()=>{let s=send(initial(),"x","collect",{ids:["a"]}).s;s=send(s,"y","collect",{ids:["b"]},"B").s;s=advance(s,1);return get(s,"x")==="completed"&&get(s,"y")==="completed"&&owner(s,"a")==="P"&&owner(s,"b")==="B"});
test("I08_same_actor_not_two_tasks",()=>{let s=send(initial(),"x","collect",{ids:["a"]}).s;return send(s,"y","collect",{ids:["b"]}).status==="busy"});
test("I09_cancel_keeps_completed_stage_and_releases_rest",()=>{let s=advance(send(initial(),"x","collect",{ids:["a","b"]}).s,1);s=send(s,"c","cancel").s;s=advance(s,2);return get(s,"x")==="cancelled"&&owner(s,"a")==="P"&&owner(s,"b")===null&&s.locks.length===0});
test("I10_reservation_is_not_protection_against_external_move",()=>{let s=send(initial(),"x","collect",{ids:["a"]}).s;s=external(s,1,"seize",{asset:"a",actor:"B"});s=advance(s,1);return get(s,"x")==="failed"&&owner(s,"a")==="B"&&s.locks.length===0});
test("I11_ancestor_move_invalidates_child_stage",()=>{let s=send(initial(),"x","collect",{ids:["a"]}).s;s=external(s,1,"seize",{asset:"box",actor:"B"});s=advance(s,1);return get(s,"x")==="failed"&&owner(s,"a")==="B"});
test("I12_repair_consumes_input_then_restores_function",()=>{let s=send(initial(),"x","repair").s;s=advance(s,1);if(s.assets.part.loc.kind!=="consumed"||s.assets.torch.condition!=="damaged")return false;s=advance(s,2);return get(s,"x")==="completed"&&s.assets.torch.condition==="ok"});
test("I13_repair_interrupted_no_refund_no_fake_repair",()=>{let s=advance(send(initial(),"x","repair").s,1);s=external(s,2,"interrupt",{actor:"P"});s=advance(s,9);return s.now===2&&get(s,"x")==="cancelled"&&s.assets.part.loc.kind==="consumed"&&s.assets.torch.condition==="damaged"&&s.locks.length===0});
test("I14_offer_is_not_transfer_or_reservation",()=>{let s=offered();return s.now===1&&s.offers["offer:o"].status==="open"&&owner(s,"aid")==="N"&&s.locks.length===0});
test("I15_confirmed_contact_accept_is_actual_scheduled_transfer",()=>{let s=offered();s=send(s,"c","contact_accept",{offer:"offer:o",confirmed:true}).s;if(owner(s,"aid")!=="N"||s.locks.length!==1)return false;s=advance(s,2);return owner(s,"aid")==="P"&&s.offers["offer:o"].status==="completed"&&s.assets.aid.rev===1});
test("I16_missing_confirmation_no_transfer_or_time",()=>{let s=offered(),x=send(s,"c","contact_accept",{offer:"offer:o"});return x.status==="rejected"&&x.s.now===1&&x.s.locks.length===0&&owner(x.s,"aid")==="N"});
test("I17_withdrawal_same_tick_precedes_contact_completion",()=>{let s=send(offered(),"c","contact_accept",{offer:"offer:o",confirmed:true}).s;s=external(s,2,"withdraw");s=advance(s,2);return get(s,"c")==="failed"&&owner(s,"aid")==="N"&&s.offers["offer:o"].status==="failed"});
test("I18_npc_moves_during_contact",()=>{let s=send(offered(),"c","contact_accept",{offer:"offer:o",confirmed:true}).s;s=external(s,2,"move",{actor:"N",site:"far"});s=advance(s,2);return get(s,"c")==="failed"&&site(s,"aid")==="far"&&owner(s,"aid")==="N"});
test("I19_blocked_unknown_ref_and_stale_have_no_world_effect",()=>{let s=initial();for(const [id,kind,extra] of [["a","blocked",{}],["b","contact_request",{asset:"secret"}],["c","contact_request",{asset:"aid",expectedNow:3}]])s=send(s,id,kind,extra).s;return s.now===0&&s.history.length===0&&Object.keys(s.tasks).length===0});
test("I20_duplicate_request_after_restore_not_rescheduled",()=>{let s=send(initial(),"x","collect",{ids:["a","b"]}).s;s=advance(s,1);s=restore(save(s));let y=send(s,"x","collect",{ids:["a","b"]});let z=send(y.s,"x","collect",{ids:["b"]});return y.status==="started"&&z.status==="id_conflict"&&same(z.s.queue,s.queue)&&z.s.now===1});
test("I21_terminal_stops_future_tasks",()=>{let s=advance(send(initial(),"x","collect",{ids:["a","b"]}).s,1);s=external(s,2,"terminal");s=advance(s,10);return s.terminal&&s.now===2&&owner(s,"a")==="P"&&owner(s,"b")===null&&s.locks.length===0&&same(s,advance(s,20))});
test("I22_same_time_close_precedes_completion",()=>{let s=send(initial(),"x","collect",{ids:["a"]}).s;s=external(s,1,"close");s=advance(s,3);return s.now===1&&get(s,"x")==="cancelled"&&owner(s,"a")===null});
test("I23_view_is_pure_and_secret_excluded",()=>{let s=initial(),before=save(s);let v=view(s);return !JSON.stringify(v).includes("secret")&&save(s)===before});
test("I24_save_rejects_cycles_duplicate_locks_missing_stage_binding",()=>{const bads=[s=>s.assets.box.loc=L("asset","box"),s=>s.locks.push({...s.locks[0]}),s=>s.queue=[],s=>s.binding="other",s=>delete s.assets.b];return bads.every(f=>{let s=send(initial(),"x","collect",{ids:["a"]}).s;f(s);try{restore(JSON.stringify(s));return false}catch{return true}})});
test("I25_overlapping_targets_in_one_task_rejected",()=>send(initial(20),"x","collect",{ids:["box","a"]}).status==="rejected");
test("I26_capacity_reservation_release_after_failure_allows_other",()=>{let s=advance(send(initial(5),"x","collect",{ids:["box"]}).s,1);s=send(s,"y","collect",{ids:["box"]},"B").s;s=advance(s,2);return get(s,"y")==="completed"&&owner(s,"box")==="B"});
test("I27_accepting_same_offer_twice_cannot_duplicate",()=>{let s=advance(send(offered(),"c","contact_accept",{offer:"offer:o",confirmed:true}).s,2);let y=send(s,"d","contact_accept",{offer:"offer:o",confirmed:true});return y.status==="rejected"&&y.s.assets.aid.rev===1&&y.s.now===2});
const scenarios=[
 ()=>send(initial(),"x","collect",{ids:["a","b"]}).s,
 ()=>send(initial(5),"x","collect",{ids:["a","b"]}).s,
 ()=>external(send(initial(),"x","repair").s,2,"interrupt",{actor:"P"}),
 ()=>external(send(initial(),"x","collect",{ids:["a","b"]}).s,2,"terminal"),
 ()=>external(send(offered(),"c","contact_accept",{offer:"offer:o",confirmed:true}).s,2,"withdraw"),
 ()=>send(offered(),"c","contact_accept",{offer:"offer:o",confirmed:true}).s
];
let boundaries=0;test("I28_json_restore_at_every_selected_event_boundary",()=>scenarios.every(f=>{let s=f();while(s.queue.length&&!s.terminal){const t=Math.min(...s.queue.map(e=>e.at));const a=advance(s,t),b=advance(restore(save(s)),t);boundaries++;if(!same(a,b))return false;s=a}return true}));
let matrix=0;test("I29_capacity_competition_matrix",()=>{for(let cap=3;cap<=10;cap++)for(const order of [["a","b"],["b","a"]])for(const seize of [false,true]){let s=send(initial(cap),"x","collect",{ids:order}).s;if(seize)s=external(s,2,"seize",{asset:order[1],actor:"B"});s=advance(s,2);validate(s);matrix++;if(s.locks.length||Object.keys(s.assets).length!==9||s.history.filter(e=>e.kind==="stage"&&e.task==="x").length!==s.tasks.x.index)return false}return true});
test("I30_turn_partition_same_for_uninterrupted_progress",()=>{const s=send(initial(),"x","collect",{ids:["a","b"]}).s;return same(advance(s,5),advance(advance(s,1),5))});
return {research:"U120",scope:"isolated synthetic JavaScript model; no existing Core import, LLM, production integration, actual disk or CI",checks:tests,passed:tests.filter(x=>x.pass).length,total:tests.length,restoreBoundaries:boundaries,capacityCompetitionVariants:matrix};
}
const report=lab();
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
