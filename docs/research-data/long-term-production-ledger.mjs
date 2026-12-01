// U45 standalone research ledger. Run: node docs/research-data/long-term-production-ledger.mjs
// Not imported by the product. All parameters are fictional.
function auditProduction(){
 const checks=[];
 function check(test,label){if(!test)throw new Error(label);checks.push(label)}
 const policies={collect:Array(8).fill("collect"),grow:["plant","tend","harvest","plant","tend","harvest","collect","collect"]};
 function food({initial=6,cache=12,harvests=[9,9],aid={},policy="grow"}={}){
  let stock=initial,ext=cache,seeds=2,crop=null,received=0,produced=0,aidReceived=0,consumed=0,unmet=0,planted=0;
  const history=[];
  for(let t=1;t<=8;t++){
   const supply=aid[t]??0;stock+=supply;aidReceived+=supply;
   const action=policies[policy][t-1];let got=0,output=0;
   if(action==="collect"){got=Math.min(3,ext);ext-=got;stock+=got;received+=got}
   if(action==="plant"){if(crop||seeds===0)throw Error("plant unavailable");seeds--;crop={start:t,tended:false,index:planted++}}
   if(action==="tend"){if(!crop||t!==crop.start+1)throw Error("tending unavailable");crop.tended=true}
   if(action==="harvest"){if(!crop||!crop.tended||t<crop.start+2)throw Error("harvest unavailable");output=harvests[crop.index];crop=null;stock+=output;produced+=output}
   const used=Math.min(3,stock);stock-=used;consumed+=used;unmet+=3-used;
   if(stock<0||ext<0||seeds<0||stock+consumed!==initial+received+produced+aidReceived||ext+received!==cache||seeds+planted!==2)throw Error("ledger invariant");
   history.push({t,action,aid:supply,received:got,harvest:output,consumed:used,stock,cache:ext,seeds,unmet,crop:crop?{...crop}:null});
  }
  return {input:{initial,cache,harvests,aid,policy},history,total:{stock,cache:ext,seeds,received,produced,aidReceived,consumed,unmet,planted}};
 }
 const foodCases={collect:food({policy:"collect"}),grow:food(),low:food({initial:3}),bridge:food({initial:3,aid:{2:3}}),failedHarvest:food({harvests:[0,9]})};
 const g=foodCases.grow,c=foodCases.collect,l=foodCases.low,b=foodCases.bridge,f=foodCases.failedHarvest;
 check(Object.values(foodCases).every(x=>x.history.length===8),"five fixed policies/scenarios run for eight periods");
 check(c.total.cache===0&&c.total.unmet===6&&c.total.stock===0,"finite cache runs out; unmet need remains");
 check(g.total.produced===18&&g.total.unmet===0&&g.total.stock===6&&g.total.cache===6,"production with bridge stock preserves some external cache");
 check(g.history[0].harvest===0&&g.history[1].harvest===0&&g.history[2].harvest===9,"harvest only after plant/tend and elapsed periods");
 check(l.total.unmet===3&&l.history[1].unmet===3&&l.total.stock===6,"low initial stock leaves an early unmet need despite later harvest");
 check(b.total.unmet===0&&b.total.aidReceived===3&&b.total.stock===6,"explicit bridge delivery prevents the modeled shortfall");
 check(f.total.unmet===9&&f.total.produced===9&&f.total.stock===6,"failed first harvest not silently replaced; later food does not erase unmet need");
 check(g.total.seeds===0&&g.total.planted===2,"production does not create next-cycle seed");
 check(Object.values(foodCases).every(x=>x.total.consumed+x.total.unmet===24),"demand partition and finite resource ledger");

 function skill({teach=false,pass=true,parts=4}={}){
  let trained=false,available=parts,output=0;const history=[];
  for(let t=1;t<=4;t++){
   const aPresent=t===1;
   const action=t===1?(teach?"teach-and-assess":"expert-task"):(trained?"basic-task":"unavailable");
   let made=0;
   if(action==="teach-and-assess")trained=pass;
   if(action==="expert-task")made=Math.min(2,available);
   if(action==="basic-task")made=Math.min(1,available);
   available-=made;output+=made;
   history.push({t,aPresent,action,aBlocks:t===1?1:0,bBlocks:action==="teach-and-assess"||action==="basic-task"?1:0,trained,made,parts:available,output});
  }
  return {input:{teach,pass,parts},history,total:{output,remainingParts:available,trained}};
 }
 const skills={direct:skill(),teach:skill({teach:true}),failCheck:skill({teach:true,pass:false}),noParts:skill({teach:true,parts:0})};
 check(skills.direct.history[0].output===2&&skills.teach.history[0].output===0,"education consumes current work opportunity");
 check(skills.teach.history[0].aBlocks===1&&skills.teach.history[0].bBlocks===1,"teacher and learner both occupy one block");
 check(skills.teach.history[1].output===1&&skills.teach.total.output===3&&skills.direct.total.output===2,"skill redundancy can help after specialist leaves; horizon matters");
 check(skills.failCheck.total.output===0&&skills.noParts.total.output===0,"training without passed assessment or parts does not produce output");
 check(Object.values(skills).every(x=>x.total.output+x.total.remainingParts===x.input.parts),"abstract repair parts accounted for");

 function service({ready=true,verified=true,capacity=4,input=5,staff=4,access=4,need=4,report=false}={}){
  const possible=ready&&verified?Math.min(capacity,input,staff):0;
  const delivered=Math.min(possible,access,need);
  return {ready,verified,capacity,input,staff,access,need,report,possible,delivered,remainingInput:input-delivered,unmet:need-delivered};
 }
 const services={full:service(),noInput:service({input:0}),shortStaff:service({staff:2}),limitedAccess:service({access:1}),onlyReport:service({ready:false,report:true}),unverified:service({verified:false}),noStaff:service({staff:0})};
 check(services.full.delivered===4&&services.full.remainingInput===1,"nominal restoration still bounded by inputs, labor and demand");
 check(services.noInput.delivered===0&&services.noStaff.delivered===0,"repaired equipment without inputs or labor produces no delivered service");
 check(services.shortStaff.delivered===2&&services.limitedAccess.possible===4&&services.limitedAccess.delivered===1,"capacity and actually received service are distinct");
 check(services.onlyReport.delivered===0&&services.unverified.delivered===0,"report and unverified repair do not confer service");
 check(Object.values(services).every(s=>s.delivered+s.remainingInput===s.input&&s.delivered+s.unmet===s.need),"service token conservation and need partition");
 return {version:"U45-paper-v0.1",disclaimer:"Fictional abstract periods, units, work blocks and fixed policies; no actual physiology, agricultural yields, technical safety, participant results or product engine validation.",checks,foodCases,skills,services};
}
console.log(JSON.stringify(auditProduction(), null, 2));
