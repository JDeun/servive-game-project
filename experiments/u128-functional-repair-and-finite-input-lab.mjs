// U128 research-only synthetic functional recovery and finite-input fixture. Not actual repair instructions.
function lab(){
 const cp=x=>JSON.parse(JSON.stringify(x)), canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",eq=(a,b)=>canon(a)===canon(b),must=(v,m)=>{if(!v)throw Error(m)},int=(x,n=0)=>Number.isSafeInteger(x)&&x>=n,own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const names=["P","N"];
 // All amounts, functions and durations are synthetic gameplay labels.
 const recipes={
  jacket:{target:"jacket",cost:1,source:"material",stages:["allocate","finish"],eligible:a=>a.tear==="open"},
  bagTemp:{target:"bag",cost:2,source:"material",stages:["allocate","finish"],eligible:a=>a.baseLimit<4&&!a.temporary},
  bagFull:{target:"bag",cost:4,source:"material",stages:["allocate","finish"],eligible:a=>a.baseLimit<a.normalLimit},
  lamp:{target:"lamp",cost:1,source:"material",stages:["allocate","finish"],eligible:a=>a.emissionFault},
  tent:{target:"tent",cost:2,source:"material",stages:["allocate","finish"],eligible:a=>a.structureFault},
  swap:{target:"cart",stages:["detach","attach"],eligible:a=>a.module==="old"},
  kit:{target:"kit",stages:["restock"],eligible:a=>a.supply<2},
  lampCharge:{target:"lamp",stages:["charge"],eligible:a=>a.charge<a.capacity},
  cellCharge:{target:"cell",stages:["charge"],eligible:a=>a.rechargeable&&a.charge<a.capacity}
 };
 const assetNames=["jacket","bag","lamp","fridge","cart","old","spare","bad","kit","tent","cell"];
 const rootBudgets={material:7,energy:5,supply:2};
 function init(o={}){
  const assets={
   jacket:{tear:"open",wet:true,insulation:"degraded",rev:0},
   bag:{baseLimit:2,normalLimit:6,temporary:null,contents:["food1"],rev:0},
   lamp:{charge:0,capacity:3,emissionFault:true,rev:0},
   fridge:{power:false,coolingFault:true,lightingOK:true,foodAge:7,rev:0},
   cart:{module:"old",cargo:["box1"],mobilityFault:true,rev:0},
   old:{location:"cart",compatible:true,condition:"damaged",rev:0},
   spare:{location:"bench",compatible:true,condition:"intact",rev:0},
   bad:{location:"bench",compatible:false,condition:"intact",rev:0},
   kit:{supply:0,toolFault:true,rev:0},
   tent:{structureFault:true,wet:true,installed:false,rev:0},
   cell:{charge:1,capacity:2,rated:5,rechargeable:true,rev:0}
  };
  for(const id of Object.keys(o.assets??{}))Object.assign(assets[id],cp(o.assets[id]));
  return validate({binding:"u128-authored-repair-v1",now:0,seq:0,terminal:false,
   assets,actors:{P:{awake:true,skill:2,tool:true,access:true,known:Object.keys(recipes),observations:[]},N:{awake:true,skill:2,tool:true,access:true,known:Object.keys(recipes),observations:[]}},
   units:Object.fromEntries(Object.entries(rootBudgets).map(([id,n])=>[id,Array.from({length:n},(_,i)=>({id:id+":"+i,status:"available",work:null}))])),
   jobs:[],ledger:[],events:[],applied:[],history:[],bench:{open:true,oldSpace:true},initialCharges:{lamp:assets.lamp.charge,cell:assets.cell.charge},initialKit:assets.kit.supply});
 }
 const available=(s,k)=>s.units[k].filter(u=>u.status==="available");
 const getJob=(s,id)=>s.jobs.find(j=>j.id===id);
 const effect=(s,j,op,detail={})=>s.history.push({type:"effect",job:j.id,stage:j.index,at:s.now,op,...cp(detail)});
 function capabilities(s,id){const a=s.assets[id];switch(id){
  case "jacket":return {shellClosed:a.tear==="closed",wet:a.wet,insulation:a.insulation};
  case "bag":return {carryLimit:Math.max(a.baseLimit,a.temporary&&a.temporary.until>s.now?a.temporary.limit:0),normalLimit:a.normalLimit};
  case "lamp":return {emission:!a.emissionFault&&a.charge>0};
  case "fridge":return {cooling:a.power&&!a.coolingFault,lighting:a.power&&a.lightingOK};
  case "cart":return {storage:a.module!==null&&s.assets[a.module].condition==="intact",mobility:!a.mobilityFault};
  case "kit":return {supply:a.supply,toolOK:!a.toolFault};
  case "tent":return {structureOK:!a.structureFault,wet:a.wet,installed:a.installed};
  default:return {}
 }}
 function validate(s){
  must(s.binding==="u128-authored-repair-v1"&&int(s.now)&&int(s.seq),"binding/time");
  must(eq(Object.keys(s.assets).sort(),assetNames.slice().sort()),"manifest");
  for(const a of Object.values(s.assets))must(int(a.rev),"asset rev");
  for(const [k,n] of Object.entries(rootBudgets)){
   const us=s.units[k];must(Array.isArray(us)&&us.length===n&&eq(us.map(u=>u.id),Array.from({length:n},(_,i)=>k+":"+i)),"source identity/budget");
   for(const u of us){must(["available","wip","spent","lost"].includes(u.status),"allocation status");
    if(u.status==="available")must(u.work===null,"available owner");
    else{const j=getJob(s,u.work);must(j,"allocation work");if(u.status==="wip")must(k==="material"&&["active","paused"].includes(j.status)&&j.index===1,"orphan wip")}
   }
  }
  const {lamp,cell,bag,cart,kit}=s.assets;
  for(const a of [lamp,cell])must(int(a.charge)&&int(a.capacity)&&a.charge<=a.capacity,"charge");
  must(cell.capacity<=cell.rated,"rated capacity");
  must(int(bag.baseLimit)&&bag.baseLimit<=bag.normalLimit&&(!bag.temporary||int(bag.temporary.until)&&bag.temporary.limit<=bag.normalLimit),"carry");
  must(cart.module===null||["old","spare","bad"].includes(cart.module),"cart module");
  for(const id of ["old","spare","bad"])must(["bench","cart"].includes(s.assets[id].location)&&((s.assets[id].location==="cart")===(cart.module===id)),"part identity");
  if(cart.module)must(s.assets[cart.module].compatible,"incompatible installed module");
  must(int(kit.supply)&&kit.supply<=2,"kit supply");
  const energySpent=s.units.energy.filter(u=>u.status==="spent").length,supplySpent=s.units.supply.filter(u=>u.status==="spent").length;
  must(lamp.charge+cell.charge===s.initialCharges.lamp+s.initialCharges.cell+energySpent,"energy balance");
  must(kit.supply===s.initialKit+supplySpent,"supply balance");
  must(new Set(s.jobs.map(j=>j.id)).size===s.jobs.length&&new Set(s.ledger.map(l=>l.actor+":"+l.id)).size===s.ledger.length,"ids");
  const busy=s.jobs.filter(j=>["active","paused"].includes(j.status));
  must(new Set(busy.map(j=>j.target)).size===busy.length,"target work overlap");
  must(new Set(s.jobs.filter(j=>j.status==="active").map(j=>j.actor)).size===s.jobs.filter(j=>j.status==="active").length,"actor busy");
  for(const j of s.jobs){
   const r=recipes[j.recipe];must(r&&j.target===r.target&&int(j.index)&&j.index<=r.stages.length,"job shape");
   if(j.status==="active")must(j.due>s.now&&j.index<r.stages.length,"due");
   if(j.status==="completed")must(j.index===r.stages.length,"completion");
   const w=s.units.material.filter(u=>u.status==="wip"&&u.work===j.id);
   if(r.cost&&j.index===1&&["active","paused"].includes(j.status))must(w.length===r.cost,"wip funding");
  }
  // Cross-check the authored finite-input allocation against the committed stage effects.
  const claims=new Map();
  function claim(id,source,job,status){
   const u=s.units[source].find(x=>x.id===id);
   must(u&&!claims.has(id)&&u.work===job&&u.status===status,"effect allocation");
   claims.set(id,{source,job,status})
  }
  for(const j of s.jobs){
   const r=recipes[j.recipe],effects=s.history.filter(h=>h.type==="effect"&&h.job===j.id);
   if(r.cost){
    const a=effects.filter(h=>h.op==="allocate"),b=effects.filter(h=>h.op==="repair");
    must(a.length===(j.index>=1?1:0)&&b.length===(j.index>=2?1:0),"repair stage history");
    if(a.length){
     must(Array.isArray(a[0].units)&&a[0].units.length===r.cost,"allocation history");
     if(b.length)must(eq(a[0].units,b[0].units)&&b[0].target===j.target,"repair source history");
     const st=j.status==="completed"?"spent":["active","paused"].includes(j.status)?"wip":"lost";
     for(const id of a[0].units)claim(id,"material",j.id,st)
    }
   }else if(["lampCharge","cellCharge"].includes(j.recipe)){
    const c=effects.filter(h=>h.op==="charge");must(c.length===(j.index===1?1:0),"charge history");
    if(c.length){must(c[0].target===j.target&&Array.isArray(c[0].units)&&c[0].units.length>0,"charge source history");for(const id of c[0].units)claim(id,"energy",j.id,"spent")}
   }else if(j.recipe==="kit"){
    const a=effects.filter(h=>h.op==="restock");must(a.length===(j.index===1?1:0),"restock history");if(a.length)claim(a[0].unit,"supply",j.id,"spent")
   }
  }
  for(const us of Object.values(s.units))for(const u of us)must((u.status==="available")===!claims.has(u.id),"unrecorded input allocation");
  must(new Set(s.applied).size===s.applied.length,"events");
  if(s.terminal)must(s.jobs.every(j=>!["active","paused"].includes(j.status))&&!s.units.material.some(u=>u.status==="wip"),"terminal");
  return s
 }
 function schedule(s,at,op,args){const d=cp(s);must(int(at,1)&&at>d.now,"event time");d.events.push({id:"event:"+ ++d.seq,at,op,args:cp(args)});return validate(d)}
 const projection=(s,n)=>({now:s.now,terminal:s.terminal,known:cp(s.actors[n].known),observations:cp(s.actors[n].observations),jobs:s.jobs.filter(j=>j.actor===n).map(j=>({id:j.id,recipe:j.recipe,index:j.index,status:j.status}))});
 function settleWip(s,j){for(const u of s.units.material.filter(u=>u.work===j.id&&u.status==="wip"))u.status="lost"}
 function stop(s,j,status){j.status=status;if(["failed","abandoned","terminal"].includes(status))settleWip(s,j);s.history.push({type:"stop",job:j.id,at:s.now,status,index:j.index})}
 function submit(s,actor,id,command){
  const d=cp(s),a=d.actors[actor];must(a&&typeof id==="string"&&/^[A-Za-z0-9_-]{1,64}$/.test(id),"request");
  const fp=canon(command),prior=d.ledger.find(l=>l.actor===actor&&l.id===id);
  if(prior)return {s:d,result:prior.fp===fp?"REPLAY":"ID_CONFLICT"};
  if(d.terminal)return {s:d,result:"REJECTED"};
  if(command.kind==="start"){
   if(!eq(Object.keys(command).sort(),(command.recipe==="swap"?["kind","part","recipe"]:["kind","recipe"]).sort())||!a.known.includes(command.recipe)||!own(recipes,command.recipe)||(command.recipe==="swap"&&!["spare","bad"].includes(command.part)))return {s:d,result:"REJECTED"};
   const r=recipes[command.recipe];
   // Internal work-ownership conflict is decided at submission in this local cooperative fixture.
   if(d.jobs.some(j=>j.actor===actor&&j.status==="active")||d.jobs.some(j=>j.target===r.target&&["active","paused"].includes(j.status)))return {s:d,result:"BUSY"};
   const j={id:actor+":"+id,actor,recipe:command.recipe,target:r.target,part:command.part??null,index:0,status:"active",due:d.now+1,seq:++d.seq,targetRev:null};
   d.jobs.push(j);
  }else if(["pause","resume","abandon"].includes(command.kind)){
   if(!eq(Object.keys(command).sort(),["job","kind"]))return {s:d,result:"REJECTED"};
   const j=getJob(d,command.job);if(!j||j.actor!==actor)return {s:d,result:"REJECTED"};
   if(command.kind==="pause"){if(j.status!=="active")return {s:d,result:"REJECTED"};stop(d,j,"paused")}
   if(command.kind==="resume"){if(j.status!=="paused"||d.jobs.some(k=>k.actor===actor&&k.status==="active"))return {s:d,result:"REJECTED"};j.status="active";j.due=d.now+1}
   if(command.kind==="abandon"){if(!["paused","active"].includes(j.status))return {s:d,result:"REJECTED"};stop(d,j,"abandoned")}
  }else return {s:d,result:"REJECTED"};
  d.ledger.push({actor,id,fp});return {s:validate(d),result:"ACCEPTED"}
 }
 function checkCommon(s,j){const a=s.actors[j.actor];must(a.awake&&a.access&&s.bench.open&&a.tool&&a.skill>=1,"support unavailable")}
 function allocate(s,j,r){must(r.eligible(s.assets[j.target]),"target not eligible");const us=available(s,r.source);must(us.length>=r.cost,"insufficient material");for(const u of us.slice(0,r.cost)){u.status="wip";u.work=j.id}j.targetRev=s.assets[j.target].rev;effect(s,j,"allocate",{units:us.slice(0,r.cost).map(u=>u.id)})}
 function repairFinish(s,j,r){
  const a=s.assets[j.target];must(a.rev===j.targetRev&&r.eligible(a),"target changed");
  const us=s.units.material.filter(u=>u.work===j.id&&u.status==="wip");must(us.length===r.cost,"wip unavailable");
  for(const u of us)u.status="spent";
  if(j.recipe==="jacket")a.tear="closed";
  else if(j.recipe==="bagTemp")a.temporary={limit:4,until:s.now+3};
  else if(j.recipe==="bagFull"){a.baseLimit=a.normalLimit;a.temporary=null}
  else if(j.recipe==="lamp")a.emissionFault=false;
  else if(j.recipe==="tent")a.structureFault=false;
  a.rev++;effect(s,j,"repair",{target:j.target,units:us.map(u=>u.id)})
 }
 function runStage(s,j){
  const r=recipes[j.recipe],stage=r.stages[j.index],a=s.assets[j.target];checkCommon(s,j);
  if(stage==="allocate")allocate(s,j,r);
  else if(stage==="finish")repairFinish(s,j,r);
  else if(stage==="detach"){
   must(a.module==="old"&&s.bench.oldSpace,"old destination unavailable");
   const spare=s.assets[j.part];must(spare.compatible&&spare.location==="bench"&&spare.condition==="intact","replacement unavailable");
   s.assets.old.location="bench";s.assets.old.rev++;a.module=null;a.rev++;j.targetRev=a.rev;effect(s,j,"detach",{part:"old"});
  }else if(stage==="attach"){
   const p=s.assets[j.part];must(a.module===null&&a.rev===j.targetRev&&p.compatible&&p.location==="bench"&&p.condition==="intact","replacement changed");
   a.module=j.part;a.rev++;p.location="cart";p.rev++;effect(s,j,"attach",{part:j.part});
  }else if(stage==="charge"){
   must(r.eligible(a),"charge unsupported");const count=Math.min(a.capacity-a.charge,available(s,"energy").length);must(count>0,"no energy");
   const us=available(s,"energy").slice(0,count);for(const u of us){u.status="spent";u.work=j.id}a.charge+=count;a.rev++;effect(s,j,"charge",{target:j.target,units:us.map(u=>u.id)})
  }else if(stage==="restock"){
   must(r.eligible(a)&&available(s,"supply").length,"no supply");const u=available(s,"supply")[0];u.status="spent";u.work=j.id;a.supply++;a.rev++;effect(s,j,"restock",{unit:u.id})
  }else throw Error("stage");
 }
 function advance(s,to){
  let d=cp(s);must(int(to)&&to>=d.now,"time");
  while(d.now<to&&!d.terminal){
   d.now++;
   // Authored per-tick background change; repair does not reset age.
   d.assets.fridge.foodAge++;
   const bt=d.assets.bag.temporary;if(bt&&bt.until<=d.now){d.assets.bag.temporary=null;d.assets.bag.rev++;d.history.push({type:"expiry",at:d.now,asset:"bag"})}
   for(const e of d.events.filter(e=>e.at===d.now&&!d.applied.includes(e.id))){
    const x=e.args;
    if(e.op==="support")Object.assign(d.actors[x.actor],x.patch);
    else if(e.op==="bench")Object.assign(d.bench,x);
    else if(e.op==="asset"){Object.assign(d.assets[x.id],x.patch);d.assets[x.id].rev++}
    else if(e.op==="power")d.assets.fridge.power=x.value;
    else if(e.op==="pause"){const j=getJob(d,x.job);if(j?.status==="active")stop(d,j,"paused")}
    else if(e.op==="terminal"){d.terminal=true;for(const j of d.jobs.filter(j=>["active","paused"].includes(j.status)))stop(d,j,"terminal")}
    else throw Error("event");
    d.applied.push(e.id)
   }
   if(!d.terminal){
    const due=d.jobs.filter(j=>j.status==="active"&&j.due===d.now).sort((a,b)=>a.seq-b.seq).map(j=>j.id);
    for(const id of due){
     const j=getJob(d,id),next=cp(d),k=getJob(next,id);
     try{runStage(next,k);k.index++;if(k.index===recipes[k.recipe].stages.length)stop(next,k,"completed");else k.due=next.now+1;d=next}
     catch(e){stop(d,j,j.index>0?"paused":"failed");d.history.push({type:"internal_failure",job:j.id,at:d.now,reason:e.message})}
    }
   }validate(d)
  }return d
 }
 const start=(s,id,recipe,actor="P",part=null)=>submit(s,actor,id,{kind:"start",recipe,...(recipe==="swap"?{part}: {})}).s;
 const control=(s,id,kind,job,actor="P")=>submit(s,actor,id,{kind,job}).s;
 const save=s=>JSON.stringify(validate(s)),restore=x=>validate(JSON.parse(x)),status=(s,id,actor="P")=>getJob(s,actor+":"+id)?.status,
 qty=(s,source,st)=>s.units[source].filter(u=>u.status===st).length;
 const checks=[];const test=(id,f)=>{try{checks.push({id,pass:!!f()})}catch(e){checks.push({id,pass:false,error:String(e)})}};
 test("R01_distinct_fault_and_external_support",()=>{let s=init();return !capabilities(s,"lamp").emission&&!capabilities(s,"fridge").cooling&&s.assets.lamp.emissionFault&&s.assets.fridge.coolingFault});
 test("R02_jacket_repair_preserves_wet_and_insulation",()=>{let s=advance(start(init(),"a","jacket"),2);return s.assets.jacket.tear==="closed"&&s.assets.jacket.wet&&s.assets.jacket.insulation==="degraded"&&qty(s,"material","spent")===1});
 test("R03_allocate_not_completed_repair",()=>{let s=advance(start(init(),"a","jacket"),1);return s.assets.jacket.tear==="open"&&qty(s,"material","wip")===1&&qty(s,"material","spent")===0});
 test("R04_pause_keeps_work_and_resume_without_double_debit",()=>{let s=advance(start(init(),"a","tent"),1);s=control(s,"p","pause","P:a");s=advance(s,4);if(qty(s,"material","wip")!==2||!s.assets.tent.structureFault)return false;s=control(s,"r","resume","P:a");s=advance(s,5);return status(s,"a")==="completed"&&!s.assets.tent.structureFault&&s.assets.tent.wet&&qty(s,"material","spent")===2&&qty(s,"material","available")===5});
 test("R05_abandon_allocated_input_no_refund",()=>{let s=advance(start(init(),"a","tent"),1);s=control(s,"b","abandon","P:a");return status(s,"a")==="abandoned"&&qty(s,"material","lost")===2&&qty(s,"material","available")===5&&s.assets.tent.structureFault});
 test("R06_pause_before_allocate_no_cost",()=>{let s=start(init(),"a","tent");s=control(s,"p","pause","P:a");s=control(s,"b","abandon","P:a");return qty(s,"material","available")===7&&qty(s,"material","lost")===0});
 test("R07_same_target_paused_work_blocks_second_work",()=>{let s=advance(start(init(),"a","tent"),1);s=control(s,"p","pause","P:a");return submit(s,"N","b",{kind:"start",recipe:"tent"}).result==="BUSY"});
 test("R08_material_competition_conserves_source",()=>{let s=init();s=start(s,"a","bagFull");s=start(s,"b","tent","N");s=advance(s,2);return status(s,"a")==="completed"&&status(s,"b","N")==="completed"&&qty(s,"material","spent")===6&&qty(s,"material","available")===1});
 test("R09_insufficient_remaining_material_no_partial_debit",()=>{let s=advance(start(init(),"a","bagFull"),2);s=advance(start(s,"b","tent"),4);s=advance(start(s,"c","lamp"),6);s=advance(start(s,"d","jacket"),7);return status(s,"d")==="failed"&&qty(s,"material","spent")===7&&qty(s,"material","wip")===0});
 test("R10_temporary_recovery_limit_and_expiry",()=>{let s=advance(start(init(),"a","bagTemp"),2);if(capabilities(s,"bag").carryLimit!==4||s.assets.bag.baseLimit!==2||!eq(s.assets.bag.contents,["food1"]))return false;s=advance(s,5);return capabilities(s,"bag").carryLimit===2&&s.assets.bag.temporary===null&&qty(s,"material","spent")===2});
 test("R11_full_recovery_does_not_replenish_material",()=>{let s=advance(start(init(),"a","bagFull"),2);return capabilities(s,"bag").carryLimit===6&&qty(s,"material","spent")===4&&eq(s.assets.bag.contents,["food1"])});
 test("R12_charging_broken_lamp_not_repair",()=>{let s=advance(start(init(),"a","lampCharge"),1);return s.assets.lamp.charge===3&&s.assets.lamp.emissionFault&&!capabilities(s,"lamp").emission&&qty(s,"energy","spent")===3});
 test("R13_repair_empty_lamp_not_charge",()=>{let s=advance(start(init(),"a","lamp"),2);return !s.assets.lamp.emissionFault&&s.assets.lamp.charge===0&&!capabilities(s,"lamp").emission&&qty(s,"energy","available")===5});
 test("R14_repair_then_charge_restores_conditionally",()=>{let s=advance(start(init(),"a","lamp"),2);s=advance(start(s,"b","lampCharge"),3);return capabilities(s,"lamp").emission&&qty(s,"material","spent")===1&&qty(s,"energy","spent")===3});
 test("R15_power_return_does_not_fix_cooling_or_age",()=>{let s=advance(schedule(init(),1,"power",{value:true}),1);return !capabilities(s,"fridge").cooling&&capabilities(s,"fridge").lighting&&s.assets.fridge.foodAge===8});
 test("R16_replacement_preserves_old_part_cargo_and_mobility",()=>{let s=advance(start(init(),"a","swap","P","spare"),2);return s.assets.cart.module==="spare"&&s.assets.old.location==="bench"&&s.assets.old.condition==="damaged"&&capabilities(s,"cart").storage&&!capabilities(s,"cart").mobility&&eq(s.assets.cart.cargo,["box1"])});
 test("R17_wrong_part_not_automatic_replacement",()=>{let s=advance(start(init(),"a","swap","P","bad"),1);return status(s,"a")==="failed"&&s.assets.cart.module==="old"&&s.assets.bad.location==="bench"});
 test("R18_detached_module_remains_after_interruption",()=>{let s=advance(start(init(),"a","swap","P","spare"),1);s=control(s,"p","pause","P:a");s=advance(s,3);return s.assets.cart.module===null&&s.assets.old.location==="bench"&&s.assets.spare.location==="bench"&&!capabilities(s,"cart").storage});
 test("R19_resume_replacement_rechecks_real_part",()=>{let s=advance(start(init(),"a","swap","P","spare"),1);s=control(s,"p","pause","P:a");s=schedule(s,2,"asset",{id:"spare",patch:{condition:"damaged"}});s=advance(s,2);s=control(s,"r","resume","P:a");s=advance(s,3);return status(s,"a")==="paused"&&s.assets.cart.module===null&&s.assets.old.location==="bench"});
 test("R20_no_space_for_old_part_no_detachment",()=>{let s=schedule(start(init(),"a","swap","P","spare"),1,"bench",{oldSpace:false});s=advance(s,1);return s.assets.cart.module==="old"&&status(s,"a")==="failed"});
 test("R21_kit_restock_preserves_tool_fault",()=>{let s=advance(start(init(),"a","kit"),1);return s.assets.kit.supply===1&&s.assets.kit.toolFault&&qty(s,"supply","spent")===1});
 test("R22_charge_capacity_not_rated_capacity",()=>{let s=advance(start(init(),"a","cellCharge"),1);return s.assets.cell.charge===2&&s.assets.cell.capacity===2&&s.assets.cell.rated===5&&qty(s,"energy","spent")===1});
 test("R23_nonrechargeable_declared_variant_rejected",()=>{let s=advance(start(init({assets:{cell:{rechargeable:false}}}),"a","cellCharge"),1);return status(s,"a")==="failed"&&s.assets.cell.charge===1&&qty(s,"energy","spent")===0});
 test("R24_tool_loss_pause_then_resume_preserve_material",()=>{let s=start(init(),"a","jacket");s=schedule(s,2,"support",{actor:"P",patch:{tool:false}});s=advance(s,2);if(status(s,"a")!=="paused"||qty(s,"material","wip")!==1)return false;s=schedule(s,3,"support",{actor:"P",patch:{tool:true}});s=advance(s,3);s=control(s,"r","resume","P:a");s=advance(s,4);return status(s,"a")==="completed"&&qty(s,"material","spent")===1});
 test("R25_target_revision_changed_cannot_blindly_finish",()=>{let s=start(init(),"a","jacket");s=schedule(s,2,"asset",{id:"jacket",patch:{insulation:"worse"}});s=advance(s,2);s=control(s,"r","resume","P:a");s=advance(s,3);return status(s,"a")==="paused"&&s.assets.jacket.tear==="open"&&qty(s,"material","wip")===1});
 test("R26_duplicate_request_and_resume_no_effect",()=>{let s=advance(start(init(),"a","jacket"),1);s=restore(save(s));let x=submit(s,"P","a",{kind:"start",recipe:"jacket"});let y=submit(s,"P","a",{kind:"start",recipe:"tent"});return x.result==="REPLAY"&&y.result==="ID_CONFLICT"&&eq(x.s,s)&&eq(y.s,s)});
 test("R27_terminal_closes_wip_without_refund",()=>{let s=start(init(),"a","tent");s=schedule(s,2,"terminal",{});s=advance(s,8);return s.now===2&&status(s,"a")==="terminal"&&qty(s,"material","lost")===2&&s.assets.tent.structureFault&&eq(s,advance(s,10))});
 test("R28_save_rejects_source_identity_and_orphan_wip",()=>{const s=advance(start(init(),"a","tent"),1);return [x=>x.units.material.push({id:"fake",status:"available",work:null}),x=>x.units.material[0].work="absent",x=>x.units.material[1].status="spent",x=>x.assets.cell.charge=5,x=>x.assets.spare.location="cart"].every(f=>{let d=cp(s);f(d);try{restore(JSON.stringify(d));return false}catch{return true}})});
 test("R29_projection_does_not_expose_internal_budget",()=>{let s=init(),before=save(s),v=projection(s,"P");v.known.pop();return save(s)===before&&!own(v,"units")&&!own(v,"assets")&&!own(v,"events")});
 let boundaries=0;
 test("R30_saved_boundary_and_split_turn_parity",()=>{const paths=[()=>start(init(),"a","jacket"),()=>start(init(),"a","bagTemp"),()=>start(init(),"a","swap","P","spare"),()=>schedule(start(init(),"a","tent"),2,"support",{actor:"P",patch:{tool:false}})];return paths.every(f=>{const a=f();let b=cp(a);for(let t=1;t<=5;t++){b=advance(restore(save(b)),t);boundaries++}return eq(advance(a,5),b)})});
 let matrix=0;
 test("R31_competition_and_support_change_matrix",()=>{for(const first of ["jacket","bagFull"])for(const other of ["lamp","tent"])for(const loseTool of [false,true])for(const closeBench of [false,true]){
  let s=start(start(init(),"a",first),"b",other,"N");if(loseTool)s=schedule(s,2,"support",{actor:"P",patch:{tool:false}});if(closeBench)s=schedule(s,2,"bench",{open:false});s=advance(s,2);matrix++;
  if(qty(s,"material","spent")+qty(s,"material","wip")!==recipes[first].cost+recipes[other].cost||status(s,"a")!==(!loseTool&&!closeBench?"completed":"paused")||status(s,"b","N")!==(!closeBench?"completed":"paused"))return false;
 }return true});
 test("R32_completed_repair_cannot_refund_spent_material_in_snapshot",()=>{
 let s=advance(start(init(),"a","jacket"),2),u=s.units.material.find(u=>u.status==="spent");u.status="available";u.work=null;
 try{restore(JSON.stringify(s));return false}catch{return true}
 });
 test("R33_energy_consumption_must_reference_actual_charge_work",()=>{
 let s=advance(start(init(),"a","lampCharge"),1);s=advance(start(s,"b","jacket"),3);s.units.energy.find(u=>u.status==="spent").work="P:b";
 try{restore(JSON.stringify(s));return false}catch{return true}
 });
 return {research:"U128",scope:"isolated authored functional repair, finite input and component-state contract; all quantities abstract, no physical procedures or product integration",checks,passed:checks.filter(x=>x.pass).length,total:checks.length,restoreBoundaries:boundaries,conditionMatrix:matrix};
}
const report=lab();
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
