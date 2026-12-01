// U50 independent research-only comparator. All conditions and task units are fictional.
function audit(){
 const checks=[]; const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label)};
 // Independent fictional capabilities; no clinical meaning or calibrated effect.
 function ability({reserve=4,move=3,hand=3,attention=3,access=true,matchedSupport=false}={}){
  const effectiveMove=access&&matchedSupport?Math.min(3,move+1):move;
  return {reserve,move,hand,attention,access,matchedSupport,effectiveMove,
  tasks:{walk:effectiveMove>=2,carryWork:effectiveMove>=2&&hand>=2,twoHandWork:hand>=2,readRecord:attention>=1}};
 }
 const abilities={baseline:ability(),leg:ability({move:1}),arm:ability({hand:1}),assisted:ability({move:1,matchedSupport:true}),inaccessibleSupport:ability({move:1,matchedSupport:true,access:false})};
 check(abilities.leg.reserve===abilities.arm.reserve&&abilities.leg.tasks.walk!==abilities.arm.tasks.walk,"same general reserve, different mobility task");
 check(abilities.leg.tasks.twoHandWork&&!abilities.arm.tasks.twoHandWork,"same reserve, distinct hand function");
 check(abilities.assisted.tasks.walk&&abilities.assisted.move===1&&!abilities.inaccessibleSupport.tasks.walk,"matched accessible support changes effective activity, not underlying impairment");
 check(abilities.leg.tasks.readRecord&&abilities.arm.tasks.readRecord,"limb limitation not global work or cognition penalty");
 // One causal channel once: a report/visible label is not another physical contribution.
 function penalties(records){
  const seen=new Map();
  for(const r of records){
   if(r.kind!=="world-effect")continue;
   const key=r.effectId+"|"+r.channel;
   if(seen.has(key)&&seen.get(key)!==r.amount)throw Error("inconsistent effect");
   seen.set(key,r.amount);
  }
  const p={move:0,hand:0};
  for(const [key,amount] of seen)p[key.split("|")[1]]+=amount;
  return p;
 }
 const effects=[{effectId:"injury-L:mobility",channel:"move",amount:2,kind:"world-effect"},{effectId:"injury-L:mobility",channel:"move",amount:2,kind:"world-effect"},{effectId:"injury-L:mobility",channel:"move",amount:2,kind:"observation"},{effectId:"injury-A:hand",channel:"hand",amount:2,kind:"world-effect"}];
 const penalty=penalties(effects);
 check(penalty.move===2&&penalty.hand===2,"same canonical physical effect not counted twice; independent channel retained");
 let inconsistent=false;try{penalties([...effects,{...effects[0],amount:1}])}catch(e){inconsistent=true}
 check(inconsistent,"contradictory duplicate effect requires explicit resolution");
 // Toy care transaction. M is a fictional task token, not a real medicine.
 function care({delivery=true,compatible=true,authorized=true,consent=true,interrupt=false,terminal=false,recoveryOpportunity=true}={}){
  const s={time:0,stock:0,source:2,used:0,reserved:0,alive:true,phase:"active",functionLimit:1,discomfort:"present",work:"none",progress:0,helperBlocks:0,history:[]};
  const snapshot=event=>{s.history.push({event,time:s.time,stock:s.stock,source:s.source,used:s.used,reserved:s.reserved,alive:s.alive,phase:s.phase,functionLimit:s.functionLimit,discomfort:s.discomfort,work:s.work,progress:s.progress,helperBlocks:s.helperBlocks})};
  if(delivery){s.source--;s.stock++;snapshot("delivered")}
  if(s.stock&&compatible&&authorized&&consent){s.reserved=1;s.work="reserved";snapshot("reserved")}
  else snapshot("unavailable-or-refused");
  for(let t=1;t<=4;t++){
   s.time=t;
   if(t===1&&s.work==="reserved"){
    s.reserved=0;s.stock--;s.used++;s.work="active";snapshot("committed-token");
   }
   if(s.work==="active"){s.progress++;s.helperBlocks++;}
   if(t===2&&terminal){s.alive=false;s.work=s.work==="active"?"interrupted":s.work;snapshot("explicit-terminal-event");break;}
   if(t===2&&interrupt&&s.work==="active"){s.work="interrupted";snapshot("interrupted-before-completion")}
   if(t===2&&s.work==="active"){s.work="completed";s.phase="controlled";s.discomfort="reduced";snapshot("authored-care-completed")}
   if(t===4&&s.phase==="controlled"&&recoveryOpportunity){s.phase="resolved";snapshot("authored-recovery-event")}
   snapshot("boundary");
  }
  return s;
 }
 const cases={complete:care(),noDelivery:care({delivery:false}),mismatch:care({compatible:false}),noAccess:care({authorized:false}),refused:care({consent:false}),interrupted:care({interrupt:true}),terminal:care({terminal:true}),noRecoveryOpportunity:care({recoveryOpportunity:false})};
 check(cases.complete.history[0].phase==="active"&&cases.complete.history[0].stock===1,"delivery alone has no care effect");
 const reserved=cases.complete.history.find(x=>x.event==="reserved");
 check(reserved.stock===1&&reserved.used===0&&reserved.reserved===1,"reservation no consumption");
 check(cases.complete.history.find(x=>x.event==="authored-care-completed").phase==="controlled"&&cases.complete.phase==="resolved","care completion and later authored recovery distinct");
 check(cases.complete.functionLimit===1&&cases.complete.discomfort==="reduced","resolved episode can retain functional limitation; symptom not cure");
 check(cases.noRecoveryOpportunity.phase==="controlled","later recovery not guaranteed by completed care");
 check([cases.mismatch,cases.noAccess,cases.refused].every(x=>x.stock===1&&x.used===0&&x.work==="none"&&x.phase==="active"),"incompatible, unauthorized or refused item use rejected without spending");
 check(cases.noDelivery.stock===0&&cases.noDelivery.source===2&&cases.noDelivery.phase==="active","no delivery no fictional care");
 check(cases.interrupted.progress===2&&cases.interrupted.used===1&&cases.interrupted.phase==="active"&&cases.interrupted.work==="interrupted","interruption preserves actual costs/progress but no completion");
 check(cases.terminal.time===2&&!cases.terminal.alive&&cases.terminal.phase==="active"&&cases.terminal.used===1,"terminal event at same boundary prevents care completion and future actions");
 check(cases.complete.helperBlocks===2&&cases.interrupted.helperBlocks===2&&cases.refused.helperBlocks===0,"actual helper time independent from patient recovery");
 check(Object.values(cases).every(x=>x.history.every(h=>h.source+h.stock+h.used===2&&h.reserved>=0&&h.reserved<=h.stock)),"finite fictional token conserved at each recorded step");
 // Authored environmental/exposure cases: not transmission, risk or disease model.
 function environment({exposure=false,onsetAt=null,restoredAt=2,symptomAt=null}={}){
  const s={time:0,service:"interrupted",exposures:[],condition:"none",observations:[],history:[]};
  for(let t=1;t<=4;t++){
   s.time=t;
   if(t===1&&exposure)s.exposures.push({id:"fictional-contact-1",time:t});
   if(t===restoredAt)s.service="available";
   if(t===onsetAt)s.condition="authored-illness-episode";
   if(t===symptomAt)s.observations.push({time:t,description:"reported discomfort; cause unconfirmed"});
   s.history.push(JSON.parse(JSON.stringify({...s,history:undefined})));
  }
  return s;
 }
 const env={exposureOnly:environment({exposure:true}),delayed:environment({exposure:true,onsetAt:3,symptomAt:4}),sameSymptom:environment({symptomAt:4}),noContact:environment()};
 check(env.exposureOnly.exposures.length===1&&env.exposureOnly.condition==="none","exposure does not imply illness");
 check(env.delayed.history[1].service==="available"&&env.delayed.exposures.length===1&&env.delayed.condition!=="none","restored service cannot erase past exposure or later authored onset");
 check(env.delayed.history[2].condition!=="none"&&env.delayed.history[2].observations.length===0,"world onset distinct from observed symptom");
 check(JSON.stringify(env.delayed.observations)===JSON.stringify(env.sameSymptom.observations)&&env.sameSymptom.condition!==env.delayed.condition,"same visible symptom need not reveal same underlying cause");
 check(env.noContact.service==="available"&&env.noContact.condition==="none","service interruption is not itself an illness generator");
 const publicView=s=>({service:s.service,observations:s.observations});
 check(JSON.stringify(publicView(env.delayed))===JSON.stringify(publicView(env.sameSymptom)),"public view cannot disclose hidden exposure/condition from identical observations");
 return {version:"U50-health-function-care-audit-v0.1",limits:"Hand-authored fictional task units, state transitions, abstract M tokens, fixed events and capability thresholds. No medical diagnosis, clinical treatment/recovery prediction, infection probability, safe behavior advice, product engine, participant or epidemiological validation.",checks,abilities,causalEffects:{input:effects,result:penalty},care:cases,environment:env};
}
console.log(JSON.stringify(audit(),null,2));
