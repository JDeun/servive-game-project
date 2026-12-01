// U51 research-only administrative/stock/service checks. No hazard or infection dynamics.
function audit(){
 const checks=[];const check=(x,label)=>{if(!x)throw Error(label);checks.push(label)};
 // Fictional administrative state only. No hazard dispersion, exposure or pathogen simulation.
 const make=()=>({assessment:"unassessed",access:"restricted",history:["past authored health episode"],personalState:"follow-up-needed",stock:{held:3,available:2,used:0},issued:[],receipts:{P:[],C:[]}});
 const clone=x=>JSON.parse(JSON.stringify(x));
 const s=make();
 const issue=(id,kind,scope,at)=>s.issued.push({id,kind,scope,at});
 const receive=(actor,id)=>{const msg=s.issued.find(x=>x.id===id);if(!msg)throw Error("unknown notice");if(!s.receipts[actor].some(x=>x.id===id))s.receipts[actor].push({...msg})};
 const currentNotice=actor=>[...s.receipts[actor]].sort((a,b)=>b.at-a.at)[0]??null;
 issue("n1","restriction-notice","fictional-place-A",1);receive("P","n1");
 issue("n2","reassessment-notice","fictional-place-A",2);
 const initial=clone(s);
 check(s.assessment==="unassessed"&&s.access==="restricted","uncertain assessment and access restriction independent");
 check(s.receipts.C.length===0&&currentNotice("P").id==="n1","issuing a new notice does not deliver it to anyone");
 check(s.stock.available===2&&s.stock.held===3,"physical held stock differs from available stock");
 // A fictional assessment and an independently authored release event.
 s.assessment="assessment-recorded";
 check(s.access==="restricted","assessment completion does not itself grant access");
 s.access="permitted-for-authored-use";
 issue("n3","permission-notice","fictional-place-A",3);receive("C","n3");
 receive("C","n1");
 check(currentNotice("C").id==="n3"&&currentNotice("P").id==="n1","late older notice does not supersede newer dated notice; actor-specific receipts");
 check(s.personalState==="follow-up-needed"&&s.history.length===1,"permission update does not erase health history");
 check(s.stock.held===3&&s.stock.available===2,"permission does not automatically release held goods");
 s.stock.available=3; // separate authored stock assessment, physical stock unchanged
 check(s.stock.held===3&&s.stock.available===3,"availability change without creating physical stock");
 s.stock.available--;s.stock.held--;s.stock.used++;
 check(s.stock.held+s.stock.used===3,"actual usage consumes one unit; availability update does not mint goods");
 const notices={initial,final:clone(s),latest:{P:currentNotice("P"),C:currentNotice("C")}};
 // Shared finite service capacity, not epidemiology. Distinct pre-assigned requested and completed work.
 function services({capacity=3,routine=2,newNeed=2,completeRoutine=2,completeNew=1}={}){
  if([capacity,routine,newNeed,completeRoutine,completeNew].some(n=>!Number.isInteger(n)||n<0)||completeRoutine>routine||completeNew>newNeed||completeRoutine+completeNew>capacity)throw Error("invalid authored allocation");
  return {capacity,routine,newNeed,completeRoutine,completeNew,unmetRoutine:routine-completeRoutine,unmetNew:newNeed-completeNew,unused:capacity-completeRoutine-completeNew};
 }
 const serviceCases={ordinary:services({newNeed:0,completeNew:0}),shared:services(),expanded:services({capacity:4,completeNew:2}),reduced:services({capacity:2,completeRoutine:1,completeNew:1}),notDelivered:services({capacity:4,completeRoutine:2,completeNew:0})};
 check(serviceCases.shared.unmetNew===1&&serviceCases.shared.unmetRoutine===0,"ordinary and added care demand coexist");
 check(serviceCases.reduced.unmetRoutine===1&&serviceCases.reduced.unmetNew===1,"capacity shortage can leave both types unmet");
 check(serviceCases.notDelivered.unused===2&&serviceCases.notDelivered.unmetNew===2,"nominal capacity is not actual service received");
 check(Object.values(serviceCases).every(x=>x.completeRoutine+x.unmetRoutine===x.routine&&x.completeNew+x.unmetNew===x.newNeed&&x.completeRoutine+x.completeNew+x.unused===x.capacity),"requested and completed service ledger conservation");
 let rejected=false;try{services({capacity:2,completeRoutine:2,completeNew:1})}catch(e){rejected=true}
 check(rejected,"reject oversubscribed completed service");
 // Same published summary, different authored internal situations. No infection status inferred.
 const report={scope:"fictional-district-A",observedAt:4,description:"additional care requests reported; assessment pending"};
 const variants=[{internal:"authored noninfectious incident",reports:[report]},{internal:"authored infectious illness episode",reports:[report]}];
 const view=x=>({reports:clone(x.reports)});
 check(JSON.stringify(view(variants[0]))===JSON.stringify(view(variants[1])),"identical reports do not disclose hidden cause");
 // Support notice and actual delivery distinguished, no behavior or infection rate calculated.
 const support={announced:2,dispatched:0,received:0,used:0,source:2};
 const before=clone(support);
 check(before.announced===2&&before.received===0,"announced support is not received");
 support.source--;support.dispatched++;
 check(support.received===0&&support.dispatched===1,"dispatch is not delivery");
 support.dispatched--;support.received++;
 support.received--;support.used++;
 check(support.source+support.dispatched+support.received+support.used===2&&support.used===1,"support units conserved; actual use distinct");
 return {version:"U51-public-health-response-audit-v0.1",limits:"Abstract fictional administrative/stock/health-service accounting and information checks only. No agent properties, release, spread, transmission, dose, protection efficacy, real locations, operational thresholds, clinical outcomes, allocation optimization, product engine or participant validation.",checks,notices,serviceCases,observed:view(variants[0]),support:{before,after:support}};
}
console.log(JSON.stringify(audit(),null,2));
