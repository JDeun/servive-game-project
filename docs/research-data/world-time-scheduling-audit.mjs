// U49 research-only. All periods and coefficients are illustrative.
import {readFileSync} from "node:fs";
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
function audit(old,cat){
 const checks=[];const check=(x,label)=>{if(!x)throw Error(label);checks.push(label)};
 const flatten=c=>c.categories.flatMap(g=>g.families.flatMap(f=>f.variants)),before=flatten(old),after=flatten(cat),map=new Map(after.map(v=>[v.id,v]));
 const ids=new Set(before.map(v=>v.id)),added=after.filter(v=>!ids.has(v.id));
 check(before.length===159&&before.every(v=>JSON.stringify(v)===JSON.stringify(map.get(v.id))),"all previous 159 variants unchanged");
 check(map.size===after.length&&new Set(cat.categories.flatMap(g=>g.families.map(f=>f.id))).size===cat.categories.flatMap(g=>g.families).length,"unique family and variant IDs");
 check(after.filter(v=>v.scope==="probe").length===20&&added.every(v=>v.scope==="later"),"20 prior probe preserved; additions later");
 check(cat.fieldSupplyPolicy.candidateIds.length===added.length&&cat.fieldSupplyPolicy.candidateIds.every(id=>!ids.has(id)&&map.has(id)),"field supply references resolve");
 check(cat.medicalComparisonCandidates.every(id=>map.has(id))&&cat.refinementPolicy.every(x=>x.legacy.every(id=>map.has(id))),"previous medical and refinement references retained");
 // All periods, energy/pressure/quality/progress values are fictional. No biological calibration.
 function init({pActivity="sleep",wakeAt2=false,stopJobAt3=false,record=false}={}){
  return {t:0,options:{pActivity,wakeAt2,stopJobAt3,record},weather:"dry",power:true,lotQuality:20,actors:{P:{activity:pActivity,end:4,stamina:2,pressure:6,receipts:[]},C:{activity:"work",end:3,stamina:6,pressure:2,receipts:[]}},job:{input:0,wip:1,output:0,worked:0,status:"active"},recordings:[],events:[],history:[]};
 }
 const clone=x=>JSON.parse(JSON.stringify(x));
 function advance(s,target){
  if(!Number.isInteger(target)||target<s.t||target>8)throw Error("invalid target");
  while(s.t<target){
   // Integrate [t,t+1) with previously valid state; then boundary events -> interruption -> completion -> new actions.
   const p=s.actors.P,c=s.actors.C;
   for(const a of [p,c]){
    if(a.activity==="sleep"||a.activity==="rest")a.stamina=Math.min(6,a.stamina+1);
    if(a.activity==="work")a.stamina=Math.max(0,a.stamina-1);
    a.pressure=a.activity==="sleep"?Math.max(0,a.pressure-1):a.pressure+1;
   }
   if(c.activity==="work")s.job.worked++;
   s.lotQuality=Math.max(0,s.lotQuality-(s.power?1:3));
   s.t++;
   if(s.t===2){s.weather="rain";s.events.push("rain@2");if(s.options.wakeAt2&&p.activity==="sleep"){p.activity="idle";p.end=null;s.events.push("P sleep interrupted@2")}}
   if(s.t===3){s.power=false;s.events.push("power lost@3");if(s.options.stopJobAt3&&c.activity==="work"){c.activity="idle";c.end=null;s.job.status="interrupted";s.events.push("work interrupted before completion@3")}}
   if(s.t===4){
    // Independent battery-powered receiving channel in toy example; no reliance on failed grid power.
    for(const [id,a] of Object.entries(s.actors))if(a.activity==="listen"){a.receipts.push("bulletin@4");s.events.push(id+" received@4")}
    if(s.options.record)s.recordings.push("bulletin@4");
   }
   if(s.t===5){s.weather="dry";s.events.push("rain ends@5")}
   for(const [id,a] of Object.entries(s.actors))if(a.end===s.t){
    if(id==="C"&&a.activity==="work"){s.job.wip=0;s.job.output=1;s.job.status="completed"}
    s.events.push(id+" completed "+a.activity+"@"+s.t);a.activity="idle";a.end=null;
   }
   // explicit schedules, only if actor is idle and role is accepted in this fictional card
   if(s.t===3&&c.activity==="idle"){c.activity="listen";c.end=5}
   if(s.t===4&&p.activity==="idle"){p.activity="listen";p.end=5}
   s.history.push({t:s.t,weather:s.weather,power:s.power,lotQuality:s.lotQuality,P:clone(p),C:clone(c),job:clone(s.job)});
  }
  return s;
 }
 const run=(opts,target=8)=>advance(init(opts),target);
 const sleep=run(),rest=run({pActivity:"rest"}),interrupted=run({wakeAt2:true}),jobStop=run({stopJobAt3:true}),recorded=run({record:true});
 const split=advance(clone(advance(init(),3)),8);
 check(JSON.stringify(sleep)===JSON.stringify(split),"split advancement and serialized checkpoint match full advancement in toy model");
 check(sleep.history[3].P.stamina===rest.history[3].P.stamina&&sleep.history[3].P.pressure===2&&rest.history[3].P.pressure===10,"rest and sleep can restore immediate capacity equally but differ in sleep pressure");
 check(interrupted.history[1].P.activity==="idle"&&interrupted.history[3].P.pressure===6,"interruption keeps elapsed sleep, awake time not counted as sleep");
 check(sleep.history[2].job.output===1&&sleep.history[2].P.activity==="sleep","NPC completes work while protagonist sleeps on one clock");
 check(sleep.history[2].job.worked===3&&jobStop.history[2].job.worked===3&&jobStop.job.output===0&&jobStop.job.wip===1,"external interruption at completion boundary preserves progress but withholds output");
 check([sleep,rest,interrupted,jobStop,recorded].every(s=>s.job.input+s.job.wip+s.job.output===1),"abstract job token has one state; no duplicate input/output");
 check(sleep.actors.P.receipts.length===0&&sleep.actors.C.receipts.length===1,"bulletin before completion/start boundary received only by actual listener");
 check(recorded.recordings.length===1&&recorded.actors.P.receipts.length===0,"device record is not automatic personal knowledge");
 check(sleep.history[2].lotQuality===17&&sleep.history[3].lotQuality===14&&sleep.lotQuality===2,"cold storage loss changes prospectively at power boundary");
 check([sleep,rest,interrupted,jobStop,recorded].every(s=>s.t===8&&s.history.length===8),"world elapsed once, not once per actor");
 function walk({rainAt=99,closedAt=99}={}){
  let t=0,progress=0,status="moving",trace=[];
  while(status==="moving"&&t<8){
   const speed=t>=rainAt?1:2;progress=Math.min(6,progress+speed);t++;
   // Same-time closure blocks arrival/completion in this particular authored rule.
   if(t===closedAt)status="interrupted";else if(progress===6)status="arrived";
   trace.push({t,progress,status});
  }
  return {t,progress,status,trace};
 }
 const routes={dry:walk(),mixed:walk({rainAt:2}),wet:walk({rainAt:0}),closed:walk({closedAt:2}),closedAtArrival:walk({closedAt:3})};
 check(routes.dry.t===3&&routes.mixed.t===4&&routes.wet.t===6,"weather changes only remaining movement cost, not elapsed progress");
 check(routes.closed.status==="interrupted"&&routes.closed.t===2&&routes.closed.progress===4,"closure preserves prior movement progress");
 check(routes.closedAtArrival.status==="interrupted"&&routes.closedAtArrival.progress===6,"authored boundary closure withholds arrival despite completed distance");
 // Authored climate/garment comparison: appearance/provenance not physical capability.
 const garment=(physical,style,origin)=>({physical,style,origin});
 const sameA=garment({warmth:2,heatBurden:2,space:3},"ordinary","commercial"),sameB=garment({warmth:2,heatBurden:2,space:3},"field-style","commercial"),sameC=garment({warmth:2,heatBurden:2,space:3},"field-style","institution-issued");
 const light=garment({warmth:1,heatBurden:1,space:2},"outdoor","commercial");
 const physicalOutcome=(g,climate)=>climate==="cold"?g.physical.warmth:-g.physical.heatBurden;
 check(["cold","hot"].every(k=>physicalOutcome(sameA,k)===physicalOutcome(sameB,k)&&physicalOutcome(sameB,k)===physicalOutcome(sameC,k)),"same physical profile invariant to styling and origin");
 check(physicalOutcome(sameA,"cold")>physicalOutcome(light,"cold")&&physicalOutcome(sameA,"hot")<physicalOutcome(light,"hot"),"fictional warm garment ranking reverses with climate");
 const counts={categories:cat.categories.length,families:cat.categories.flatMap(g=>g.families).length,variants:after.length,added:added.length,probe:20,later:after.length-20};
 return {version:"U49-clock-and-field-supply-audit-v0.1",limits:"Toy discrete periods and arbitrary integer states, fixed authored actions, no real physiological/weather/ration/engineering/safety coefficients. Not a product test or human observation.",checks,counts,added:added.map(v=>v.id),clock:{sleep,rest,interrupted,jobStop,recorded,splitMatches:true},routes,garmentComparison:{sameA,sameB,sameC,light}};
}
console.log(JSON.stringify(audit(read("./item-catalogue-candidates-v0.2-2026-12-01.json"),read("./item-catalogue-candidates-v0.3-2026-12-01.json")),null,2));
