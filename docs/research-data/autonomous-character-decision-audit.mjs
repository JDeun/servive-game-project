// U52 independent research-only; authored fictional decisions, not a psychological model or product NPC engine.
function audit(){
 const checks=[];const check=(ok,id)=>{if(!ok)throw Error(id);checks.push(id)};
 const clone=x=>JSON.parse(JSON.stringify(x));
 // Fictional authored reports. These are not a general truth-estimation system.
 const original={id:"R1",origin:"O1",scope:"contact-centre",issued:0,claim:"open",supersedes:null};
 const relayed={...original,id:"R2"};
 const correction={id:"R3",origin:"O2",scope:"contact-centre",issued:2,claim:"closed",supersedes:"R1"};
 const unrelated={id:"R4",origin:"O3",scope:"different-centre",issued:3,claim:"closed",supersedes:null};
 const contrary={id:"R5",origin:"O4",scope:"contact-centre",issued:1,claim:"closed",supersedes:null};
 function receive(actor,r,at,accepted=true){if(!actor.receipts.some(x=>x.id===r.id))actor.receipts.push({...r,received:at,accepted})}
 function belief(actor,scope){
  const entries=actor.receipts.filter(r=>r.scope===scope&&r.accepted);
  // One known common root per claim. Explicit accepted correction in this fixture
  // invalidates that earlier report family, not all independent evidence.
  const superseded=new Set(entries.filter(r=>r.supersedes).flatMap(r=>entries.filter(a=>a.id===r.supersedes).map(a=>a.origin)));
  const active=entries.filter(r=>!superseded.has(r.origin));
  const roots=[...new Set(active.map(r=>r.origin))].sort();
  const claims=[...new Set(active.map(r=>r.claim))].sort();
  return {state:claims.length===1?claims[0]:claims.length?"conflicting":"unknown",roots,claims};
 }
 const A={receipts:[]},B={receipts:[]},C={receipts:[]},D={receipts:[]};
 receive(A,original,0);receive(B,original,0);receive(C,original,0);receive(D,original,0);
 receive(A,relayed,1);receive(A,relayed,2);
 check(belief(A,"contact-centre").roots.length===1&&A.receipts.length===2,"known common origin not independent confirmation; duplicate receipt ID rejected");
 receive(A,correction,3);receive(A,unrelated,4);
 receive(B,correction,3,false);
 receive(C,contrary,2);
 check(belief(A,"contact-centre").state==="closed"&&A.receipts[0].claim==="open","accepted scoped correction updates belief but preserves raw history");
 check(belief(B,"contact-centre").state==="open"&&B.receipts.length===2,"received correction and accepted correction distinct");
 check(belief(C,"contact-centre").state==="conflicting","independent contrary report is not automatically true or false");
 check(belief(D,"contact-centre").state==="open"&&D.receipts.length===1,"no global knowledge synchronization");
 check(belief(A,"different-centre").state==="closed"&&belief(D,"different-centre").state==="unknown","belief scope maintained");
 // Four authored civil actions, arbitrary integer values. No actual risk estimates.
 const options=[
  {id:"stay",features:[3,0,0,1],cost:1},
  {id:"visit-contact-centre",features:[1,3,0,0],cost:2,requires:"open"},
  {id:"inquire",features:[2,0,2,0],cost:1},
  {id:"rest",features:[2,0,0,3],cost:1}
 ];
 const profiles={stability:[3,1,1,0],family:[1,4,1,0],information:[1,1,3,0],recovery:[1,1,1,4]};
 function decide({beliefState,weights,busy=false,canMove=true,intention=null,progress=false,lastNoProgress=null}){
  if(busy)return {chosen:null,reason:"busy"};
  const candidates=options.filter(x=>(!x.requires||x.requires===beliefState)&&(canMove||x.id!=="visit-contact-centre")&&x.id!==lastNoProgress);
  const scored=candidates.map(x=>({id:x.id,score:x.features.reduce((n,v,i)=>n+v*weights[i],0)-x.cost})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
  const prior=scored.find(x=>x.id===intention);
  if(progress&&prior&&scored[0].score-prior.score<=1)return {chosen:prior.id,reason:"retain-valid-intention",scored};
  return {chosen:scored[0]?.id??null,reason:"bounded-authored-choice",scored};
 }
 const choose=(p,b,extra={})=>decide({beliefState:b,weights:profiles[p],...extra});
 const choices={stability:choose("stability","open"),family:choose("family","open"),information:choose("information","open"),recovery:choose("recovery","open"),corrected:choose("family",belief(A,"contact-centre").state),unaware:choose("family",belief(D,"contact-centre").state),conflict:choose("family","conflicting"),busy:choose("family","open",{busy:true}),mobility:choose("family","open",{canMove:false}),noProgress:choose("information","open",{lastNoProgress:"inquire"}),retain:decide({beliefState:"open",weights:[2,1,1,1],intention:"inquire",progress:true}),invalidated:choose("family","closed",{intention:"visit-contact-centre",progress:true})};
 check(choices.stability.chosen==="stay"&&choices.family.chosen==="visit-contact-centre","same perceived facts, different value priorities produce different choice");
 check(choices.information.chosen==="inquire"&&choices.recovery.chosen==="rest","different goal weights permit verification or recovery");
 check(choices.corrected.chosen!=="visit-contact-centre"&&choices.unaware.chosen==="visit-contact-centre","same priorities, different received/accepted beliefs");
 check(!choices.conflict.scored.some(x=>x.id==="visit-contact-centre"),"conflicting belief not treated as certain precondition in this fixture");
 check(choices.busy.chosen===null&&!choices.mobility.scored.some(x=>x.id==="visit-contact-centre"),"busy and known capability constraints respected");
 check(choices.noProgress.chosen!=="inquire","bounded repeat suppression after identical unsuccessful inquiry");
 check(choices.retain.chosen==="inquire"&&choices.retain.reason==="retain-valid-intention","valid existing intention retained within toy switching margin");
 check(choices.invalidated.chosen!=="visit-contact-centre","invalidated prior plan not retained by inertia");
 // Private true state cannot enter choice; authored outcome is adjudicated separately.
 const perceivedInput={beliefState:"open",weights:profiles.family};
 function attempt(privateWorld,perceived){
  const selection=decide(perceived);
  if(selection.chosen!=="visit-contact-centre")throw Error("unexpected fixture choice");
  return {selection,elapsed:10,actual:privateWorld.access==="open"?"arrived-and-contact-requested":"arrived-but-access-denied",grantedSupport:0,observed:privateWorld.access==="open"?"access observed":"closure observed at arrival"};
 }
 const hiddenOpen=attempt({access:"open"},perceivedInput),hiddenClosed=attempt({access:"closed"},perceivedInput);
 check(JSON.stringify(hiddenOpen.selection)===JSON.stringify(hiddenClosed.selection),"unobserved world state cannot change perceived candidate ranking");
 check(hiddenOpen.actual!==hiddenClosed.actual&&hiddenClosed.elapsed===10&&hiddenClosed.grantedSupport===0,"actual attempt adjudicated separately; failed attempt preserves elapsed cost");
 // Directed commitments and a finite abstract item ledger.
 function agreement({accept=true,withdraw=false,available=true,interrupted=false,duplicate=false}={}){
  const s={time:0,commitment:"requested",stock:{giver:1,receiver:0},actualTransfer:0,activity:"idle",reasons:[],history:[]};
  const snap=event=>s.history.push({event,time:s.time,commitment:s.commitment,stock:{...s.stock},actualTransfer:s.actualTransfer,activity:s.activity});
  snap("request");
  if(!accept){s.commitment="declined";s.reasons.push("own plan");snap("response");return s}
  s.commitment="accepted";snap("response");
  if(withdraw){s.time=1;s.commitment="withdrawn";s.reasons.push("changed plan, notified");snap("withdrawal");return s}
  s.time=1;
  if(!available){s.commitment="unfulfilled";s.reasons.push("authored external interruption before transfer");snap("unavailable");return s}
  s.activity="transfer-in-progress";snap("start");
  s.time=2;
  if(interrupted){s.activity="idle";s.commitment="unfulfilled";s.reasons.push("authored interruption");snap("interrupted");return s}
  function finish(){if(s.commitment!=="accepted"||s.activity!=="transfer-in-progress"||s.stock.giver<1)return false;s.stock.giver--;s.stock.receiver++;s.actualTransfer++;s.commitment="fulfilled";s.activity="idle";snap("completed");return true}
  finish();if(duplicate)finish();
  return s;
 }
 const agreements={success:agreement({duplicate:true}),refusal:agreement({accept:false}),withdraw:agreement({withdraw:true}),unavailable:agreement({available:false}),interrupted:agreement({interrupted:true})};
 check(agreements.success.history.find(h=>h.event==="response").stock.giver===1,"agreement does not transfer item");
 check(agreements.success.actualTransfer===1&&agreements.success.stock.receiver===1,"only completed handover transfers once");
 check(agreements.refusal.commitment==="declined"&&agreements.refusal.actualTransfer===0,"refusal preserves property and own agency");
 check(agreements.withdraw.commitment==="withdrawn"&&agreements.unavailable.commitment==="unfulfilled"&&agreements.withdraw.actualTransfer===0,"withdrawal and external inability distinct; neither implies malicious intent");
 check(agreements.interrupted.time===2&&agreements.interrupted.actualTransfer===0,"interruption preserves elapsed cost with no completion");
 check(Object.values(agreements).every(s=>s.history.every(h=>h.stock.giver+h.stock.receiver===1)),"all toy histories conserve finite asset");
 check(JSON.stringify(decide(clone(perceivedInput)))===JSON.stringify(decide(perceivedInput)),"same stored decision input and rules replay deterministically");
 return {version:"U52-npc-decision-audit-v0.1",limits:"Authored fictional four-action scores, explicit accepted correction and commitment rules. No calibrated psychology, optimal behavior, clinical or safety predictions, general belief revision, actual NPC engine, LLM, human observation or performance benchmark.",checks,beliefs:{A:{...A,belief:belief(A,"contact-centre")},B:{...B,belief:belief(B,"contact-centre")},C:{...C,belief:belief(C,"contact-centre")},D:{...D,belief:belief(D,"contact-centre")}},profiles,options,choices,attempts:{hiddenOpen,hiddenClosed},agreements};
}
console.log(JSON.stringify(audit(),null,2));
