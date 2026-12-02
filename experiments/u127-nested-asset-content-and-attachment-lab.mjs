// U127 research-only authored relation/action fixture. Not product code or actual equipment instructions.
function lab(){
 const cp=x=>JSON.parse(JSON.stringify(x)),canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",eq=(a,b)=>canon(a)===canon(b),must=(v,m)=>{if(!v)throw Error(m)},own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k),int=(x,n=0)=>Number.isSafeInteger(x)&&x>=n;
 const defs={K1:{kind:"aid-kit.basic",mass:1,size:2,slots:4},G1:{kind:"first-aid-tool.shears",mass:1,size:1},D1:{kind:"dressing.roll",mass:1,size:1},P1:{kind:"carry-bag.daypack",mass:1,size:3,slots:8},C1:{kind:"storage-box.box",mass:2,size:3,slots:4},N1:{kind:"paper-record.map",mass:1,size:1},W1:{kind:"bottled-water.500ml",mass:2,size:1},B1:{kind:"bottled-water.500ml",mass:1,size:1,contentBudget:2},J1:{kind:"outerwear.field-shell",mass:2,size:2,attachment:"L1"},L1:{kind:"midlayer.detachable-liner",mass:1,size:1},T1:{kind:"bedding.tent",mass:3,size:3,slots:4},TW:{kind:"bottled-water.1l",mass:2,size:1},H1:{kind:"powered-storage.refrigerator",mass:5,size:4}};
 const loc=(type,id)=>({type,id}),names=["P","N"];
 const kinds=["slot","contained","attached"];
 function init(opts={}){
  const assets={};
  const locations={K1:loc("slot","floor"),G1:loc("contained","K1"),D1:loc("contained","K1"),P1:loc("slot","floor"),C1:loc("contained","P1"),N1:loc("contained","C1"),W1:loc("contained","C1"),B1:loc("slot","floor"),J1:loc("slot","floor"),L1:loc("attached","J1"),T1:loc("slot","floor"),TW:loc("contained","T1"),H1:loc("slot","floor")};
  for(const id of Object.keys(defs))assets[id]={id,owner:"P",loc:locations[id],rev:0,condition:id==="L1"?"wet":id==="T1"?"wet":"intact"};
  Object.assign(assets.B1,{remaining:2,spent:0});Object.assign(assets.T1,{installed:true,folded:false});
  const s={binding:"u127-fixed-authored-assets-v1",now:0,rev:0,seq:0,terminal:false,assets,slots:{floor:{cap:100,maxSize:100,blocked:false},receiving:{cap:1,maxSize:3,blocked:false},narrow:{cap:10,maxSize:2,blocked:false},wide:{cap:10,maxSize:6,blocked:false},work:{cap:10,maxSize:6,blocked:false}},actors:{P:{awake:true,inside:null,known:Object.keys(defs).filter(k=>!opts.unknown?.includes(k)),receipts:[]},N:{awake:true,inside:"T1",known:["T1","L1","K1"],receipts:[]}},jobs:[],history:[],ledger:[],events:[],applied:[],grants:opts.grants??[],functions:{cooling:{host:"H1",requires:"power",physicalComponent:null}}};
  return validate(s)
 }
 function chain(s,id){let a=s.assets[id],out=[],seen=new Set();while(a){must(!seen.has(a.id),"cycle");seen.add(a.id);out.push(a);if(a.loc.type==="slot")return out;a=s.assets[a.loc.id]}throw Error("missing parent")}
 const under=(s,id,parent)=>chain(s,id).some(a=>a.id===parent);
 const rootSlot=(s,id)=>chain(s,id).at(-1).loc.id;
 const children=(s,id,type)=>Object.values(s.assets).filter(a=>a.loc.type===type&&a.loc.id===id);
 const weight=(s,id)=>Object.values(s.assets).filter(a=>under(s,a.id,id)).reduce((n,a)=>n+defs[a.id].mass+(a.remaining??0),0);
 const occupancy=(s,slot)=>Object.values(s.assets).filter(a=>a.loc.type==="slot"&&a.loc.id===slot).length;
 function functionsOf(s,id){if(id==="J1")return {shell:true,linerContribution:children(s,id,"attached").some(a=>a.id==="L1")};if(id==="T1")return {shelter:s.assets.T1.installed&&!s.assets.T1.folded};if(id==="B1")return {contents:s.assets.B1.remaining>0,refillApproved:false};return {}}
 function validate(s){
  must(s.binding==="u127-fixed-authored-assets-v1"&&int(s.now)&&int(s.rev),"binding/time");
  must(eq(Object.keys(s.assets).sort(),Object.keys(defs).sort()),"fixed manifest");
  for(const [id,a] of Object.entries(s.assets)){
   must(a.id===id&&names.includes(a.owner)&&int(a.rev)&&kinds.includes(a.loc.type),"identity");
   if(a.loc.type==="slot")must(own(s.slots,a.loc.id),"slot");
   else{must(own(s.assets,a.loc.id),"parent");chain(s,id);if(a.loc.type==="contained")must(int(defs[a.loc.id].slots,1),"not container");else must(defs[a.loc.id].attachment===id,"not compatible attachment")}
   if(defs[id].slots)must(children(s,id,"contained").length<=defs[id].slots,"contained capacity");
  }
  for(const [id,l] of Object.entries(s.slots))must(int(l.cap)&&int(l.maxSize)&&occupancy(s,id)<=l.cap,"slot capacity");
  must(int(s.assets.B1.remaining)&&int(s.assets.B1.spent)&&s.assets.B1.remaining+s.assets.B1.spent===defs.B1.contentBudget,"content budget");
  const tent=s.assets.T1;
  must(typeof tent.installed==="boolean"&&typeof tent.folded==="boolean"&&!(tent.installed&&tent.folded),"tent flags");
  if(!tent.installed)must(names.every(n=>s.actors[n].inside!=="T1"),"occupant without installation");
  if(tent.folded)must(children(s,"T1","contained").length===0,"folded contents");
  must(new Set(s.jobs.map(j=>j.id)).size===s.jobs.length&&new Set(s.ledger.map(l=>l.actor+":"+l.id)).size===s.ledger.length,"request identity");
  const active=s.jobs.filter(j=>j.status==="active");must(new Set(active.map(j=>j.actor)).size===active.length&&active.every(j=>j.due>s.now&&j.index<j.steps.length),"active boundary");
  must(new Set(s.applied).size===s.applied.length,"duplicate event");
  if(s.terminal)must(!active.length,"terminal");
  return s
 }
 function visible(s,n){const p=s.actors[n];return {now:s.now,terminal:s.terminal,inside:p.inside,known:p.known.slice(),receipts:cp(p.receipts),tasks:s.jobs.filter(j=>j.actor===n).map(j=>({id:j.id,status:j.status,completed:j.index,results:cp(j.results)}))}}
 function schedule(s,at,op,args){const n=cp(s);must(int(at,1)&&at>n.now,"event time");n.events.push({id:"event:"+ ++n.seq,at,op,args:cp(args)});return validate(n)}
 const permitted=(s,n,id)=>s.assets[id].owner===n||s.grants.some(g=>g.actor===n&&g.asset===id);
 const wholePermitted=(s,n,id)=>Object.keys(s.assets).filter(x=>under(s,x,id)).every(x=>permitted(s,n,x));
 function finish(s,j,status){j.status=status;let l=s.ledger.find(l=>l.actor===j.actor&&l.id===j.request);l.status=status;s.history.push({type:"end",job:j.id,at:s.now,status,index:j.index})}
 function command(s,actor,id,steps){
  const d=cp(s);must(names.includes(actor)&&typeof id==="string"&&/^[A-Za-z0-9_-]{1,50}$/.test(id)&&Array.isArray(steps)&&steps.length>0&&steps.length<=5,"command");
  const fp=canon(steps),old=d.ledger.find(x=>x.actor===actor&&x.id===id);
  if(old)return {s:d,status:old.fp===fp?old.status:"ID_CONFLICT"};
  if(d.terminal||d.jobs.some(j=>j.actor===actor&&j.status==="active"))return {s:d,status:"REJECTED"};
  // This deliberately narrow admission verifies only known references, not actual inclusion/occupancy/permission.
  const allowed={withdraw:["op","asset","parent","dest"],move:["op","asset","dest"],detach:["op","asset","parent"],attach:["op","asset","parent"],consume:["op","asset","amount"],uninstall:["op","asset"],fold:["op","asset"],exit:["op","asset"],inspect:["op","asset"]};
  if(steps.some(st=>!own(allowed,st.op)||!eq(Object.keys(st).sort(),allowed[st.op].slice().sort())||!d.actors[actor].known.includes(st.asset)||(own(st,"parent")&&!d.actors[actor].known.includes(st.parent))||(own(st,"dest")&&!own(d.slots,st.dest))||(st.op==="consume"&&!int(st.amount,1))))return {s:d,status:"UNAVAILABLE_REFERENCE"};
  d.jobs.push({id:actor+":"+id,actor,request:id,seq:++d.seq,steps:cp(steps),index:0,status:"active",due:d.now+1,results:[]});
  d.ledger.push({actor,id,fp,status:"active"});d.rev++;return {s:validate(d),status:"active"}
 }
 function moveTo(s,id,dest){const a=s.assets[id],l=s.slots[dest];must(l&&!l.blocked&&defs[id].size<=l.maxSize,"destination/path");if(a.loc.type!=="slot"||a.loc.id!==dest)must(occupancy(s,dest)<l.cap,"destination capacity");a.loc=loc("slot",dest);a.rev++}
 function execute(s,j,st){
  const a=s.assets[st.asset],p=s.actors[j.actor];must(p.awake,"not awake");
  if(st.op==="inspect"){
   must(chain(s,a.id).every(x=>permitted(s,j.actor,x.id)),"no cooperative inspection access");
   const refs=children(s,a.id,"contained").concat(children(s,a.id,"attached")).map(a=>a.id);p.known=[...new Set([...p.known,...refs])];p.receipts.push({at:s.now,kind:"contents",asset:a.id,refs});return {op:"inspect",asset:a.id}
  }
  if(st.op==="exit"){must(p.inside===a.id,"not inside");p.inside=null;return {op:"exit",asset:a.id}}
  must(permitted(s,j.actor,a.id),"no cooperative permission");
  if(st.op==="withdraw"){
   must(a.loc.type==="contained"&&a.loc.id===st.parent&&permitted(s,j.actor,st.parent),"not contained/permission");must(wholePermitted(s,j.actor,a.id),"child permission");moveTo(s,a.id,st.dest)
  }else if(st.op==="move"){
   must(a.loc.type!=="attached"&&!a.installed&&wholePermitted(s,j.actor,a.id),"move relation");
   must(chain(s,a.id).every(x=>permitted(s,j.actor,x.id)),"parent access");moveTo(s,a.id,st.dest)
  }else if(st.op==="detach"){
   must(a.loc.type==="attached"&&a.loc.id===st.parent&&permitted(s,j.actor,st.parent),"no physical attachment");const dst=rootSlot(s,st.parent);moveTo(s,a.id,dst)
  }else if(st.op==="attach"){
   must(a.loc.type==="slot"&&defs[st.parent]?.attachment===a.id&&permitted(s,j.actor,st.parent)&&rootSlot(s,st.parent)===rootSlot(s,a.id),"attachment compatibility/access");a.loc=loc("attached",st.parent);a.rev++
  }else if(st.op==="consume"){
   must(own(a,"remaining")&&a.remaining>=st.amount,"content unavailable");a.remaining-=st.amount;a.spent+=st.amount;a.rev++
  }else if(st.op==="uninstall"){
   must(a.id==="T1"&&a.installed&&names.every(n=>s.actors[n].inside!==a.id)&&children(s,a.id,"contained").length===0,"occupied or contents");a.installed=false;a.rev++
  }else if(st.op==="fold"){
   must(a.id==="T1"&&!a.installed&&!a.folded&&children(s,a.id,"contained").length===0,"not foldable");a.folded=true;a.rev++
  }else throw Error("unsupported");
  return {op:st.op,asset:a.id}
 }
 function step(s,j){
  const d=cp(s),k=d.jobs.find(x=>x.id===j.id);let effect;
  try{effect=execute(d,k,k.steps[k.index]);}catch(e){finish(s,j,j.index?"partial":"failed");s.history.push({type:"internal_failure",job:j.id,at:s.now,reason:e.message});return s}
  k.results.push({...effect,at:d.now});k.index++;
  d.history.push({type:"effect",job:k.id,index:k.index-1,at:d.now,...effect});
  if(k.index===k.steps.length)finish(d,k,"completed");else k.due=d.now+1;
  return d
 }
 function advance(s,to){
  let d=cp(s);must(int(to)&&to>=d.now,"target");
  while(d.now<to&&!d.terminal){
   d.now++;
   for(const e of d.events.filter(e=>e.at===d.now&&!d.applied.includes(e.id))){
    if(e.op==="block")d.slots[e.args.slot].blocked=e.args.value;
    else if(e.op==="awake")d.actors[e.args.actor].awake=e.args.value;
    else if(e.op==="cancel"){const j=d.jobs.find(j=>j.id===e.args.job&&j.status==="active");if(j)finish(d,j,j.index?"partial":"cancelled")}
    else if(e.op==="terminal"){d.terminal=true;for(const j of d.jobs.filter(j=>j.status==="active"))finish(d,j,j.index?"partial":"cancelled")}
    else throw Error("event type");d.applied.push(e.id)
   }
   if(!d.terminal){
    const due=d.jobs.filter(j=>j.status==="active"&&j.due===d.now).sort((a,b)=>a.seq-b.seq).map(j=>j.id);
    for(const id of due){const j=d.jobs.find(j=>j.id===id);if(j.status==="active")d=step(d,j)}
   }
   d.rev++;validate(d)
  }return d
 }
 const W=(asset,parent,dest)=>({op:"withdraw",asset,parent,dest}),M=(asset,dest)=>({op:"move",asset,dest}),D=(asset,parent)=>({op:"detach",asset,parent}),C=(asset,amount)=>({op:"consume",asset,amount}),Q=(op,asset)=>({op,asset}),run=(s,id,steps,actor="P")=>command(s,actor,id,steps).s,job=(s,id,actor="P")=>s.jobs.find(j=>j.id===actor+":"+id),save=s=>JSON.stringify(validate(s)),restore=raw=>validate(JSON.parse(raw));
 const tests=[];const test=(id,f)=>{try{tests.push({id,pass:!!f()})}catch(e){tests.push({id,pass:false,error:String(e)})}};
 test("V201_partial_withdraw_first_preserved",()=>{let s=advance(run(init(),"a",[W("G1","K1","receiving"),W("D1","K1","receiving")]),2);return job(s,"a").status==="partial"&&s.assets.G1.loc.id==="receiving"&&s.assets.D1.loc.id==="K1"&&children(s,"K1","contained").length===1});
 test("V202_reopen_kit_does_not_respawn",()=>{let s=advance(run(init(),"a",[W("G1","K1","receiving")]),1);s=advance(run(s,"b",[Q("inspect","K1")]),2);return eq(s.actors.P.receipts.at(-1).refs,["D1"])&&Object.keys(s.assets).length===Object.keys(defs).length});
 test("V203_unknown_contents_not_empty_or_free_id",()=>{let s=init({unknown:["G1","D1"]}),v=visible(s,"P"),x=command(s,"P","a",[W("G1","K1","receiving")]);if(x.status!=="UNAVAILABLE_REFERENCE"||!eq(v,visible(x.s,"P")))return false;s=advance(run(s,"b",[Q("inspect","K1")]),1);return s.actors.P.known.includes("G1")&&s.actors.P.receipts.at(-1).refs.length===2});
 test("V204_loaded_box_mass_once",()=>weight(init(),"C1")===5&&weight(init(),"P1")===6);
 test("V205_narrow_path_fails_without_movement",()=>{let s=advance(run(init(),"a",[M("C1","narrow")]),1);return job(s,"a").status==="failed"&&s.assets.C1.loc.id==="P1"&&weight(s,"C1")===5});
 test("V206_loaded_box_move_preserves_descendant_ids",()=>{let s=advance(run(init(),"a",[M("C1","wide")]),1);return s.assets.C1.loc.id==="wide"&&s.assets.N1.loc.id==="C1"&&s.assets.W1.loc.id==="C1"&&weight(s,"C1")===5&&weight(s,"P1")===1});
 test("V207_withdraw_cannot_detach_liner",()=>{let s=advance(run(init(),"a",[W("L1","J1","wide")]),1);return job(s,"a").status==="failed"&&functionsOf(s,"J1").linerContribution});
 test("V208_move_cannot_detach_liner",()=>{let s=advance(run(init(),"a",[M("L1","wide")]),1);return job(s,"a").status==="failed"&&s.assets.L1.loc.type==="attached"});
 test("V209_detach_separate_from_transport_and_preserves_condition",()=>{let s=advance(run(init(),"a",[D("L1","J1"),M("L1","wide")]),1);return s.assets.L1.loc.type==="slot"&&s.assets.L1.loc.id==="floor"&&!functionsOf(s,"J1").linerContribution&&s.assets.L1.condition==="wet"&&job(s,"a").status==="active"});
 test("V210_detach_then_blocked_move_partial",()=>{let s=run(init(),"a",[D("L1","J1"),M("L1","wide")]);s=schedule(s,2,"block",{slot:"wide",value:true});s=advance(s,2);return job(s,"a").status==="partial"&&s.assets.L1.loc.id==="floor"&&!functionsOf(s,"J1").linerContribution});
 test("V211_compatible_reattach_no_new_asset",()=>{let s=advance(run(init(),"a",[D("L1","J1"),{op:"attach",asset:"L1",parent:"J1"}]),2);return functionsOf(s,"J1").linerContribution&&s.assets.L1.condition==="wet"&&Object.keys(s.assets).length===13});
 test("V212_abstract_dependency_not_recoverable_component",()=>{let s=advance(run(init(),"a",[D("L1","H1")]),1);return job(s,"a").status==="failed"&&s.functions.cooling.physicalComponent===null&&s.assets.L1.loc.id==="J1"});
 test("V213_partial_and_full_content_consumption_same_bottle",()=>{let s=advance(run(init(),"a",[C("B1",1),C("B1",1)]),1);if(s.assets.B1.remaining!==1||weight(s,"B1")!==2)return false;s=advance(s,2);return s.assets.B1.remaining===0&&s.assets.B1.spent===2&&weight(s,"B1")===1&&s.assets.B1.id==="B1"&&!functionsOf(s,"B1").refillApproved});
 test("V214_overconsumption_fails_without_new_container",()=>{let s=advance(run(init(),"a",[C("B1",3)]),1);return job(s,"a").status==="failed"&&s.assets.B1.remaining===2&&Object.keys(s.assets).length===13});
 test("V215_competing_consume_one_source",()=>{let s=init({grants:[{actor:"N",asset:"B1"}]});s.actors.N.known.push("B1");s=run(s,"a",[C("B1",2)]);s=run(s,"b",[C("B1",2)],"N");s=advance(s,1);return s.assets.B1.remaining===0&&job(s,"a").status==="completed"&&job(s,"b","N").status==="failed"});
 test("V216_transfer_custody_does_not_transfer_title",()=>{let s=init({grants:[{actor:"N",asset:"L1"},{actor:"N",asset:"J1"}]});s.actors.N.known.push("J1");s=advance(run(s,"a",[D("L1","J1"),M("L1","wide")],"N"),2);return s.assets.L1.owner==="P"&&s.assets.L1.loc.id==="wide"});
 test("V217_permission_checked_on_attempt_not_admission",()=>{let a=init(),b=init({grants:[{actor:"N",asset:"L1"},{actor:"N",asset:"J1"}]});for(const s of [a,b])s.actors.N.known.push("J1");const x=command(a,"N","a",[D("L1","J1")]),y=command(b,"N","a",[D("L1","J1")]);return x.status===y.status&&eq(visible(x.s,"N"),visible(y.s,"N"))&&job(advance(x.s,1),"a","N").status==="failed"&&job(advance(y.s,1),"a","N").status==="completed"});
 test("V218_occupied_tent_cannot_uninstall_or_fold",()=>{let s=advance(run(init(),"a",[Q("uninstall","T1")]),1);s=advance(run(s,"b",[Q("fold","T1")]),2);return job(s,"a").status==="failed"&&job(s,"b").status==="failed"&&functionsOf(s,"T1").shelter});
 test("V219_empty_occupant_but_contents_still_blocks",()=>{let s=advance(run(init(),"e",[Q("exit","T1")],"N"),1);s=advance(run(s,"a",[Q("uninstall","T1")]),2);return job(s,"a").status==="failed"&&s.assets.T1.installed});
 test("V220_tent_explicit_exit_withdraw_uninstall_fold",()=>{let s=advance(run(init(),"e",[Q("exit","T1")],"N"),1);s=advance(run(s,"a",[W("TW","T1","work"),Q("uninstall","T1"),Q("fold","T1")]),4);return s.assets.T1.folded&&!functionsOf(s,"T1").shelter&&s.assets.T1.condition==="wet"&&s.assets.TW.loc.id==="work"});
 test("V221_installed_tent_not_directly_relocated",()=>{let s=advance(run(init(),"a",[M("T1","wide")]),1);return job(s,"a").status==="failed"&&s.assets.T1.loc.id==="floor"});
 test("V222_cancel_after_first_actual_effect_keeps_that_effect",()=>{let s=run(init(),"a",[C("B1",1),C("B1",1)]);s=schedule(s,2,"cancel",{job:"P:a"});s=advance(s,4);return job(s,"a").status==="partial"&&s.assets.B1.remaining===1});
 test("V223_sleep_prevents_next_stage",()=>{let s=run(init(),"a",[D("L1","J1"),M("L1","wide")]);s=schedule(s,2,"awake",{actor:"P",value:false});s=advance(s,2);return job(s,"a").status==="partial"&&s.assets.L1.loc.id==="floor"});
 test("V224_replay_after_save_no_more_consumption",()=>{const st=[C("B1",1)];let s=restore(save(advance(run(init(),"a",st),1))),x=command(s,"P","a",st),y=command(s,"P","a",[C("B1",2)]);return x.status==="completed"&&eq(x.s,s)&&y.status==="ID_CONFLICT"&&eq(y.s,s)});
 test("V225_terminal_before_next_stage",()=>{let s=run(init(),"a",[D("L1","J1"),M("L1","wide")]);s=schedule(s,2,"terminal",{});s=advance(s,9);return s.now===2&&job(s,"a").status==="partial"&&s.assets.L1.loc.id==="floor"&&eq(s,advance(s,20))});
 test("V226_invalid_save_cycles_budgets_and_manifest",()=>{let s=init();return [x=>x.assets.C1.loc=loc("contained","C1"),x=>x.assets.B1.remaining++,x=>delete x.assets.G1,x=>x.assets.L1.loc=loc("attached","H1"),x=>x.assets.T1.installed=false].every(f=>{let d=cp(s);f(d);try{restore(JSON.stringify(d));return false}catch{return true}})});
 test("V227_read_projection_does_not_mutate",()=>{let s=init(),b=save(s),v=visible(s,"P");v.known.pop();return save(s)===b&&!own(v,"assets")&&!own(v,"history")});
 let boundaries=0;
 test("V228_restore_split_boundaries",()=>{const build=[()=>run(init(),"a",[W("G1","K1","receiving"),W("D1","K1","receiving")]),()=>run(init(),"a",[C("B1",1),C("B1",1)]),()=>schedule(run(init(),"a",[D("L1","J1"),M("L1","wide")]),2,"block",{slot:"wide",value:true}),()=>run(init(),"a",[M("C1","wide")])];return build.every(f=>{let a=f(),b=a;for(let t=1;t<=3;t++){b=advance(restore(save(b)),t);boundaries++}return eq(advance(a,3),b)})});
 let matrix=0;
 test("V229_destination_capacity_and_interruption_matrix",()=>{for(const cap of [0,1,2])for(const block of [false,true])for(const reverse of [false,true]){let s=init();s.slots.receiving.cap=cap;const ids=reverse?["D1","G1"]:["G1","D1"];s=run(s,"a",ids.map(id=>W(id,"K1","receiving")));if(block)s=schedule(s,2,"block",{slot:"receiving",value:true});s=advance(s,2);matrix++;const expected=Math.min(cap,block?1:2);if(occupancy(s,"receiving")!==expected||children(s,"K1","contained").length!==2-expected)return false}return true});
 test("V230_move_nested_container_requires_parent_access",()=>{
 let s=init({grants:[{actor:"N",asset:"C1"},{actor:"N",asset:"N1"},{actor:"N",asset:"W1"}]});s.actors.N.known.push("C1");
 s=advance(run(s,"a",[M("C1","wide")],"N"),1);
 return job(s,"a","N").status==="failed"&&s.assets.C1.loc.id==="P1";
 });
 test("V231_inspection_requires_cooperative_access_no_hidden_contents",()=>{
 let s=advance(run(init(),"a",[Q("inspect","K1")],"N"),1);
 return job(s,"a","N").status==="failed"&&s.actors.N.receipts.length===0&&!s.actors.N.known.includes("G1");
 });
 return {research:"U127",scope:"isolated authored V2 state/action contract, fixed identities and synthetic units, no actual Core integration or physical procedures",checks:tests,passed:tests.filter(t=>t.pass).length,total:tests.length,restoreBoundaries:boundaries,conditionMatrix:matrix};
}
const report=lab();
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
