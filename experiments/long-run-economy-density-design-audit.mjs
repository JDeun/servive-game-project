// Independent H design audit; pinned design basis 467d81355b43133b435a76a034b0ce5e11850165.
// No product runtime imports, actual map, actual assets, or NPC autonomy.
// Reproduce: node experiments/long-run-economy-density-design-audit.mjs
function audit(){
 const days=56,N=days*1440,Q=10080,arr=[16,20,32,44],pack=[500,280],H=[165,67],C=[168,84],daily=[6900,1764];
 const clamp=x=>Math.max(0,Math.min(1000*Q,x));
 function budget({h=H,loss=0,miss=[],delay={},Cok=true,Hok=true,heat=0}={}){
  const cut=n=>Math.floor(n*(100-loss)/100);
  let v=pack.map((p,j)=>p*(3+(Hok?cut(h[j]):0)+(Cok?cut(C[j]):0))),init=v.slice(),min=v.slice(),first=[null,null],prefix=[];
  for(let d=0;d<days;d++){for(let i=0;i<4;i++)if(!miss.includes(i)&&arr[i]+(delay[i]??0)===d)for(let j=0;j<2;j++)v[j]+=cut(C[j])*pack[j];v[0]-=daily[0]+(d<heat?720:0);v[1]-=daily[1];for(let j=0;j<2;j++){min[j]=Math.min(min[j],v[j]);if(first[j]===null&&v[j]<0)first[j]=d+1;}if([16,20,32,44,56].includes(d+1))prefix.push([d+1,...v]);}
  return{init,end:v,min,first,prefix};
 }
 const inputs=[["old_all",{h:[123,53]}],["old_5_missing_first",{h:[123,53],loss:5,miss:[0]}],["all",{}],["5_all",{loss:5}],...arr.map((_,i)=>[`5_missing_${i+1}`,{loss:5,miss:[i]}]),["5_first_missing_hot14",{loss:5,miss:[0],heat:14}],["5_first_missing_delay2",{loss:5,miss:[0],delay:{1:2}}],["5_first_missing_hot14_delay2",{loss:5,miss:[0],heat:14,delay:{1:2}}],["5_first_two_missing",{loss:5,miss:[0,1]}],["5_C_blocked",{loss:5,Cok:false}],["5_H_blocked",{loss:5,Hok:false}]];
 const cases=Object.fromEntries(inputs.map(([id,p])=>[id,budget(p)]));
 const spec=[{id:"P",need:[400,420,300,200],sleep:[960,1440],rest:511,walk:[[60,180],[360,480]],work:[[240,300],[660,720]],place:"H"},{id:"A",need:[500,280,400,200],sleep:[31,511],rest:635,walk:[[541,601],[819,939],[1119,1179]],work:[[999,1059],[1239,1299]],place:"H"},{id:"B",need:[300,560,200,200],sleep:[960,1440],rest:511,walk:[[60,180],[360,480]],work:[[240,300],[660,720]],place:"R"}];
 function kind(a,t){if(t>=a.sleep[0]&&t<a.sleep[1])return"sleep";if(t===a.sleep[0]-1)return"entry";if(t>=a.rest&&t<a.rest+124)return(t-a.rest)%31===0?"entry":"rest";if(a.walk.some(([s,e])=>t>=s&&t<e))return"walk";if(a.work.some(([s,e])=>t>=s&&t<e))return"work";return"quiet"}
 const schedules=spec.map(a=>Array.from({length:1440},(_,t)=>kind(a,t)));
 const counts=schedules.map(s=>Object.fromEntries(["quiet","entry","walk","work","rest","sleep"].map(k=>[k,s.filter(x=>x===k).length])));
 let overlaps=0;for(let t=0;t<1440;t++)if([0,1].filter(i=>["entry","rest","sleep"].includes(schedules[i][t])).length>1)overlaps++;
 function sim(a,s,preSleep){
  let [w,f,fa,sl]=a.need.map(x=>x*Q),hp=1000*Q;let max=[w,f,fa,sl],minHP=hp,damage=0,consW=0,consF=0,waterLeft=0,foodLeft=0,foodOpenAt=null,maxFoodOpenAge=0,wPacks=0,fPacks=0,wJobs=0,fJobs=0,eligible=0,job=null,eligibleByDay=[],lastDayE=0,packPrefix=[],activityBlocked=0,interruption=0,discard=0;
  for(let m=0;m<N;m++){
   let t=m%1440,d=Math.floor(m/1440),k=s[t],startW=w,startF=f,oldSl=sl,damageThis=(w>=800*Q?40*168:0)+(f>=900*Q?10*168:0);
   hp=clamp(hp-damageThis);damage+=damageThis;if(hp===0)break;
   if(fa>=900*Q&&["walk","work"].includes(k))activityBlocked++;
   w=clamp(w+7000+(k==="walk"?20*168:k==="work"?10*168:0));f=clamp(f+7000+(k==="walk"?10*168:k==="work"?5*168:0));
   sl=clamp(sl+(k==="sleep"?-50*168:25*168));
   let df=k==="rest"?-Q:k==="sleep"?-50*168:k==="walk"?50*168:k==="work"?35*168:20*168;
   if(["walk","work","quiet","entry"].includes(k)&&oldSl>=800*Q)df+=15*168;fa=clamp(fa+df);
   if(["rest","sleep"].includes(k)&&startW<=500*Q&&startF<=500*Q&&damageThis===0)eligible++;
   if(k==="sleep"&&startW<=500*Q&&startF<=500*Q&&damageThis===0)hp=clamp(hp+10*168);
   // At 56d maximum selected sealed Q loss is 112; 44h opened loss 880. This conservative case cutoff is not a new product quality guard.
   if(foodLeft>0&&m-foodOpenAt>=44*60){discard+=foodLeft;foodLeft=0;foodOpenAt=null;}
   if(k!=="quiet"&&job){interruption++;job=null;}
   if(k==="quiet"){
    let pre=preSleep&&t>=a.sleep[0]-30&&t<a.sleep[0]-1,wTarget=pre?150*Q:0,fTarget=pre?150*Q:0;
    if(!job){
     if(pre?w>wTarget+20*Q:w>=250*Q){
      if(waterLeft===0){waterLeft=500;wPacks++}let q=Math.min(waterLeft,500,Math.floor((w-wTarget)/5040));if(q>0){job={kind:"water",left:q};wJobs++;}
     }else if(pre?f>fTarget+20*Q:f>=500*Q){
      if(foodLeft===0){foodLeft=280;foodOpenAt=m;fPacks++}let q=Math.min(foodLeft,280,Math.floor((f-fTarget)/18000));if(q>0){job={kind:"food",left:q};fJobs++;}
     }
    }
    if(job){
     if(job.kind==="water"){const q=Math.min(100,job.left);waterLeft-=q;consW+=q;w=clamp(w-q*5040);job.left-=q;}
     else{const q=Math.min(70,job.left);foodLeft-=q;consF+=q;f=clamp(f-q*18000);job.left-=q;maxFoodOpenAge=Math.max(maxFoodOpenAge,m-foodOpenAt);if(foodLeft===0)foodOpenAt=null;}
     if(job.left===0)job=null;
    }
   }
   max=[Math.max(max[0],w),Math.max(max[1],f),Math.max(max[2],fa),Math.max(max[3],sl)];minHP=Math.min(minHP,hp);
   if(t===1439){eligibleByDay.push(eligible-lastDayE);lastDayE=eligible;packPrefix.push([wPacks+Math.ceil((d+1)*100/500),fPacks]);}
  }
  return{id:a.id,preSleep,max:max.map(x=>+(x/Q).toFixed(2)),minHP:minHP/Q,end:[w,f,fa,sl,hp].map(x=>+(x/Q).toFixed(2)),damage:damage/Q,consW,consF,waterLeft,foodLeft,wPacks,fPacks,wJobs,fJobs,eligible,eligiblePerDayMin:Math.min(...eligibleByDay),eligiblePerDayMax:Math.max(...eligibleByDay),maxFoodOpenAge,discard,activityBlocked,interruption,packPrefix};
 }
 const runs=spec.map((a,i)=>sim(a,schedules[i],true)),controls=spec.map((a,i)=>sim(a,schedules[i],false));
 // Conservative entitlement, not an actual delivery. 5% source floor; allocate each source equally at its available boundary, discard remainder from this proof.
 function entitlements(miss,delay={}){
  let v=[106,48],min=[Infinity,Infinity];for(let d=0;d<days;d++){
   for(let i=0;i<4;i++)if(!miss.includes(i)&&arr[i]+(delay[i]??0)===d){v[0]+=53;v[1]+=26}
   for(const x of runs)for(let j=0;j<2;j++)min[j]=Math.min(min[j],v[j]-x.packPrefix[d][j]);
  }return min;
 }
 const individual=arr.map((_,i)=>entitlements([i]));
 const delayedIndividual=entitlements([0],{1:2});
 const p=runs[0],physical={drink:runs.reduce((n,x)=>n+x.consW,0),food:runs.reduce((n,x)=>n+x.consF,0),waterPacks:runs.reduce((n,x)=>n+x.wPacks+Math.ceil(5600/500),0),foodPacks:runs.reduce((n,x)=>n+x.fPacks,0)};
 const power={radioMinutes:1680,lightMinutes:1680,requiredRadioCells:28,requiredLightCells:14,totalRequired:42,installed:2,proposedTotal:46,additional:44,replacements:40,replacementMinutes:80};
 const hygiene={water:16800,soapG:336,soapMinimum:4,soapSelected:6,soapAdditional:5,towelsAdditional:2,minutesPerActor:392};
 const mass={H:165*520+67*300,C:168*520+84*300,initialAll:336*520+154*300,withDaily:4260-820+5*520+3*300,twoEachAdditional:4260+2*520+2*300};
 const density={singleRequests:p.wJobs+p.fJobs+56*5+56*2,minutes:56+(p.wJobs+p.fJobs+56*5+56*2)*25/60,grouped:[4,5,6,7,8].map(n=>[n,n*56,56+n*56*25/60])};
 // Verify the two illustrative P-grid placements using existing orientation, not actual fit.
 const baseGrid=[[0,0,1,2],[1,0,1,1],[2,0,2,1],[1,1,1,1],[2,1,1,1],[0,2,1,2]];
 const validGrid=a=>{let set=new Set();for(let[x,y,w,h]of a)for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){let k=i+","+j;if(i<0||i>=6||j<0||j>=4||set.has(k))return false;set.add(k)}return true};
 const checks={
  clock:counts.every(c=>Object.values(c).reduce((a,b)=>a+b,0)===1440&&c.walk===240&&c.work===120&&c.rest===120&&c.sleep===480&&c.entry===5),
  slots:overlaps===0,oldDeficit:cases.old_5_missing_first.end[0]===-8900,
  revisedTotal:cases.all.init[0]===168000&&cases.all.init[1]===43120,
  oneMissing:arr.every((_,i)=>cases[`5_missing_${i+1}`].min.every(x=>x>=0)),
  twoMissingFails:cases["5_first_two_missing"].min.every(x=>x<0),
  cBlockedFails:cases["5_C_blocked"].min.every(x=>x<0),
  heatSingle:cases["5_first_missing_hot14"].min[0]===1020,
  compoundFails:cases["5_first_missing_hot14_delay2"].min[0]===-2880&&cases["5_first_missing_hot14_delay2"].end[0]>0,
  delay2:cases["5_first_missing_delay2"].min.every(x=>x>=0),
  survivalArithmetic:runs.every(x=>x.minHP===1000&&x.activityBlocked===0&&x.discard===0&&x.packPrefix.length===56),
  allocationPrefix:individual.every(v=>v.every(x=>x>=0))&&delayedIndividual.every(x=>x>=0),
  packConservation:runs.every(x=>x.wPacks*500===x.consW+x.waterLeft&&x.fPacks*280===x.consF+x.foodLeft+x.discard),
  conservativeHygiene:physical.waterPacks<=795&&physical.foodPacks<=382,
  gridTwo:validGrid([...baseGrid,[4,0,1,2],[5,0,1,2],[3,1,1,1],[1,2,1,1]]),
  gridDay:validGrid([...baseGrid,[4,0,1,2],[5,0,1,2],[1,2,1,2],[2,2,1,2],[3,1,1,1],[3,2,1,1]]),
  mass:mass.withDaily===6940&&mass.twoEachAdditional===5900,
  power:power.requiredRadioCells*120===1680*2&&power.requiredLightCells*120===1680&&power.totalRequired-power.installed===40,
  soap:hygiene.soapG===3*56*2&&hygiene.soapSelected*100>=hygiene.soapG,
  density:density.singleRequests===828&&density.minutes===401
 };
 if(Object.values(checks).some(v=>!v))throw Error(JSON.stringify({checks,individual,delayedIndividual,physical,density}));
 return{scope:"authored arithmetic and isolated minute comparison; not actual world/runtime, NPC autonomy, real physiology, route, product or approval",days,counts,overlaps,cases,runs:runs.map(({packPrefix,...x})=>x),controls:controls.map(({packPrefix,...x})=>x),individual,delayedIndividual,physical,power,hygiene,mass,density,checks};
}
console.log(JSON.stringify(audit(), null, 2));
