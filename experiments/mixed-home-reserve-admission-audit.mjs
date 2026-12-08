// Independent fictional H budget and partial-intake comparison. No runtime imports.
import {readFileSync} from "node:fs";
function compare(O,caps){
const Q=10080,N=80640,clamp=x=>Math.min(1000*Q,Math.max(0,x));
const D=new Map([["item_variant/bottled-water.500ml",{amount:500,water:500,kcal:0,mass:520,grid:[1,2],kind:"water"}],["item_variant/ready-food.dry-ration",{amount:280,water:0,kcal:1000,mass:300,grid:[1,1],kind:"food",opened:20}]]);
for(const c of O.releaseConfigurationCandidates){let v=c.values;if(c.typedKey.startsWith("item_variant/bottled-water."))D.set(c.typedKey,{amount:v.nominalContentMl,water:v.hydrationMl,kcal:v.gameKcal,mass:v.packedMassG,grid:v.packedGrid,kind:"water"});if(c.typedKey.startsWith("item_variant/ready-food."))D.set(c.typedKey,{amount:v.nominalContentG,water:v.hydrationMl,kcal:v.gameKcal,mass:v.packedMassG,grid:v.packedGrid,kind:"food",opened:v.quality.openedLossPointsPerHour})}
function build(profile,loss){let a=[];for(const e of profile.entries){let d=D.get(e.typedKey);if(!d)throw Error(e.typedKey);let n=e.carried+Math.floor((e.count-e.carried)*(100-loss)/100);for(let i=0;i<n;i++)a.push({...d,id:e.typedKey+"#"+i,carried:i<e.carried,left:d.amount,openAt:null,usedWaterQ:0,usedEnergyQ:0})}return a;}
function quality(l,m,poor){if(l.kind==="water")return 1000*Q;let closed=l.openAt===null?m:l.openAt;return Math.max(0,1000*Q-closed*(poor?70:14)-(l.openAt===null?0:(m-l.openAt)*l.opened*168));}
function sim(profile,{loss=5,needs=[400,420,300,200],blocked=false,poor=false}={}){
 let lots=build(profile,loss),opening=lots.map(l=>({id:l.id,n:l.amount,w:l.water*5040,e:l.kcal*5040}));let [w,f,fa,sl]=needs.map(x=>x*Q),hp=1000*Q,peak=[w,f,fa,sl],minHP=hp,elapsed=0,firstBlocked=null,job=null,requests=0,interruptions=0,totalWaterQ=0,totalEnergyQ=0,wasteW=0,wasteE=0,foodG=0,drinkMl=0,foodHydrationQ=0,qualityRejected=0;
 function candidates(kind,m){return lots.filter(l=>l.kind===kind&&l.left>0&&(l.carried||!blocked)&&quality(l,m,poor)>0).sort((a,b)=>(a.openAt===null)-(b.openAt===null)||Number(b.carried)-Number(a.carried)||(kind==="food"?b.water-a.water:0)||(a.id<b.id?-1:a.id>b.id?1:0))}
 for(let m=0;m<N;m++){
  let t=m%1440,sleep=t>=960,entry=t===959,pre=t>=930&&t<959;
  if(sleep||entry){if(job){interruptions++;job=null}}
  else if(!job){
   let goal=pre?150*Q:0,needF=pre?f>170*Q:f>=500*Q,needW=pre?w>170*Q:w>=250*Q;
   let kind=needF?"food":needW?"water":null;
   if(kind){let l=candidates(kind,m)[0];if(!l){firstBlocked={minute:m,kind};break}
    let need=kind==="food"?f:w,total=kind==="food"?l.kcal*5040:l.water*5040;
    let n=Math.min(l.left,Math.max(1,Math.floor((need-goal)*l.amount/total)));job={l,left:n};requests++;
   }
  }
  const oldSl=sl,damage=(w>=800*Q?40*168:0)+(f>=900*Q?10*168:0);
  hp=clamp(hp-damage);if(hp===0){elapsed=m+1;minHP=0;break}
  if(sleep&&w<=500*Q&&f<=500*Q&&!damage)hp=clamp(hp+10*168);
  w=clamp(w+7000);f=clamp(f+7000);fa=clamp(fa+(sleep?-50*168:20*168)+(!sleep&&oldSl>=800*Q?15*168:0));sl=clamp(sl+(sleep?-50*168:25*168));
  if(job){
   let l=job.l;if(quality(l,m+1,poor)<=0){qualityRejected++;job=null;firstBlocked={minute:m+1,kind:"quality"};elapsed=m+1;break;}
   const n=Math.min(l.kind==="water"?100:70,job.left);if(n>l.left)throw Error("bad slice");
   let start=l.amount-l.left,end=start+n,delta=total=>Math.floor(total*end/l.amount)-Math.floor(total*start/l.amount);
   let dw=delta(l.water*5040),de=delta(l.kcal*5040);
   wasteW+=Math.max(0,dw-w);wasteE+=Math.max(0,de-f);w=clamp(w-dw);f=clamp(f-de);l.usedWaterQ+=dw;l.usedEnergyQ+=de;totalWaterQ+=dw;totalEnergyQ+=de;
   if(l.kind==="water")drinkMl+=n;else{foodG+=n;foodHydrationQ+=dw;}
   if(l.openAt===null)l.openAt=m+1;l.left-=n;job.left-=n;if(!job.left)job=null;
  }
  peak=[Math.max(peak[0],w),Math.max(peak[1],f),Math.max(peak[2],fa),Math.max(peak[3],sl)];minHP=Math.min(minHP,hp);elapsed=m+1;
 }
 let balance=lots.every((l,i)=>{let k=l.amount-l.left;return opening[i].n===l.amount&&l.usedWaterQ===Math.floor(opening[i].w*k/l.amount)&&l.usedEnergyQ===Math.floor(opening[i].e*k/l.amount)&&l.left>=0});
 return{elapsed,firstBlocked,minHP:minHP/Q,peak:peak.map(x=>+(x/Q).toFixed(2)),drinkMl,foodG,gameKcal:totalEnergyQ/5040,foodHydrationMl:foodHydrationQ/5040,wasteWq:wasteW,wasteEq:wasteE,requests,interruptions,qualityRejected,unusedExpired:lots.filter(l=>l.kind==="food"&&l.left>0&&quality(l,elapsed,poor)===0).length,balance,externalInflow:0,exteriorMoves:0,remainingWaterMl:lots.filter(l=>l.kind==="water").reduce((n,l)=>n+l.left,0),remainingFoodKcal:lots.filter(l=>l.kind==="food").reduce((n,l)=>n+l.kcal-l.usedEnergyQ/5040,0),retainedBodies:lots.length};
}
const storage=O.mixedReserveProfiles.map(p=>{let a=build(p,0).filter(l=>!l.carried),massG=a.reduce((s,l)=>s+l.mass,0),points=a.reduce((s,l)=>s+l.grid[0]*l.grid[1],0);return{name:p.name,massG,points,bodies:a.length,cap:caps[p.name],fits:massG<=caps[p.name].massG&&points<=caps[p.name].points,sourceAgrees:massG===p.storageNominal.massG&&points===p.storageNominal.gridCells}});
const long=O.mixedReserveProfiles.find(p=>p.name==="long");
const positive=[[400,420,300,200],[500,280,400,200],[300,560,200,200]].map(needs=>sim(long,{needs}));
const negative=[sim(O.mixedReserveProfiles[0]),sim(O.mixedReserveProfiles[1]),sim(long,{blocked:true})],poor=sim(long,{poor:true});
const check={storage:storage.every(x=>x.fits&&x.sourceAgrees),samePoolDoubleRejected:2*storage[2].massG>caps.long.massG&&2*storage[2].points>caps.long.points,smallBoxNotWarehouse:storage[2].points>4*3,allLongFinish:positive.every(x=>x.elapsed===N&&x.minHP===1000&&!x.firstBlocked),finiteLots:[...positive,...negative,poor].every(x=>x.balance&&x.externalInflow===0&&x.exteriorMoves===0),foodWaterNotPhysical:positive.every(x=>x.foodHydrationMl===6750&&x.drinkMl+x.remainingWaterMl===120500),lowerReservesStop:negative.slice(0,2).every(x=>x.firstBlocked&&x.elapsed<N),accessStops:negative[2].firstBlocked&&negative[2].remainingWaterMl>0,poorSealedCase:poor.elapsed===N&&!poor.qualityRejected,emptyBodiesRetained:positive.every(x=>x.retainedBodies===235),energyBalance:positive.every(x=>Math.abs(x.gameKcal+x.remainingFoodKcal-120900)<1e-6)};
if(Object.values(check).some(x=>!x))throw Error(JSON.stringify(check));
return {storage,positive,negative,poor,check};
}
const input=JSON.parse(readFileSync(new URL("../docs/research-data/current-content-selection-overlay-v0.1-2026-12-08.json",import.meta.url),"utf8"));
const selection=JSON.parse(readFileSync(new URL("../docs/research-data/current-world-admission-selection-v0.1-2026-12-08.json",import.meta.url),"utf8"));
console.log(JSON.stringify(compare(input,selection.storagePolicy.caps),null,2));
