// H-only scope and home-reserve comparison, pinned 1e28505897ad206001e327a3b710f213b85170ed.
// Reproduce: node experiments/home-reserve-and-scope-design-audit.mjs
// No runtime imports or actual geography/ownership/NPC policy/clinical simulation.
function audit(){
const Q=10080,N=80640,days=56,arr=[16,20,32,44],D=[6600,1764],p=[500,280];
function budget({h=[165,67],loss=5,miss=[],delay={},heat=0,C=true,H=true}={}){
 const cut=n=>Math.floor(n*(100-loss)/100);
 let v=p.map((k,i)=>k*(3+(H?cut(h[i]):0)+(C?cut([168,84][i]):0))),init=v.slice(),min=v.slice(),first=[null,null];
 for(let d=0;d<days;d++){for(let i=0;i<arr.length;i++)if(!miss.includes(i)&&arr[i]+(delay[i]||0)===d){v[0]+=cut(168)*500;v[1]+=cut(84)*280}
 v[0]-=D[0]+(d<heat?720:0);v[1]-=D[1];for(let i=0;i<2;i++){min[i]=Math.min(min[i],v[i]);if(v[i]<0&&first[i]===null)first[i]=d+1;}}
 return{init,end:v,min,first};
}
const cases=Object.fromEntries([["normal",{loss:0}],["all5",{}],...arr.map((_,i)=>["missing"+i,{miss:[i]}]),["hot",{miss:[0],heat:14}],["delay",{miss:[0],delay:{1:2}}],["compound",{miss:[0],heat:14,delay:{1:2}}],["twoMissing",{miss:[0,1]}],["blockedC",{C:false}],["oldReserve",{h:[123,53],miss:[0]}],["oldReserveCompound",{h:[123,53],miss:[0],heat:14,delay:{1:2}}]].map(([k,v])=>[k,budget(v)]));
function reserve(d,loss){let nominal=[4*d,2*d],held=nominal.map(n=>1+Math.floor((n-1)*(100-loss)/100));return {nominal,held,massG:nominal[0]*520+nominal[1]*300,storageG:(nominal[0]-1)*520+(nominal[1]-1)*300,storageCells:(nominal[0]-1)*2+nominal[1]-1,end:held.map((n,i)=>n*p[i]-days*[2000,560][i])}}
function sim(d,loss,start=[400,420,300,200],blocked=false){
 let units=reserve(d,loss).held,cache=units.map(n=>n-1),held=[500,280],opened=[1,1],spent=[0,0],retrieval=0,job=null,needs=start.map(v=>v*Q),health=1000*Q,peak=needs.slice(),minHP=health,firstBlocked=null,death=null,foodOpenAt=null,qualityBlocked=false,maxAge=0,elapsed=0;
 const clamp=x=>Math.max(0,Math.min(1000*Q,x));
 for(let m=0;m<N;m++){
  let t=m%1440,sleep=t>=960,entry=t===959,k=sleep?"sleep":"quiet";
  if(sleep||entry)job=null;
  else if(!job){
   let pre=t>=930&&t<959,goal=(pre?150:0)*Q,threshold=[pre?170:250,pre?170:500];
   let i=needs[0]>=threshold[0]*Q?0:needs[1]>=threshold[1]*Q?1:-1;
   if(i!==-1){
    if(held[i]===0){
     if(cache[i]>0&&!blocked)job={type:"retrieve",i,left:1};
     else{firstBlocked=m;break}
    }else{
     const n=Math.min(held[i],Math.floor((needs[i]-goal)/(i===0?5040:18000)));
     if(n>0)job={type:"consume",i,left:n};
    }
   }
  }
  if(job?.type==="retrieve")k="work";
  let [w,f,fa,sl]=needs,damage=(w>=800*Q?40*168:0)+(f>=900*Q?10*168:0);health=clamp(health-damage);
  if(health===0){death=m+1;minHP=0;elapsed=m+1;break}
  if(k==="sleep"&&w<=500*Q&&f<=500*Q&&!damage)health=clamp(health+10*168);
  needs[0]=clamp(w+7000+(k==="work"?10*168:0));needs[1]=clamp(f+7000+(k==="work"?5*168:0));
  needs[2]=clamp(fa+(k==="sleep"?-50*168:k==="work"?35*168:20*168)+((k!=="sleep"&&sl>=800*Q)?15*168:0));
  needs[3]=clamp(sl+(k==="sleep"?-50*168:25*168));
  if(job?.type==="retrieve"){let i=job.i;cache[i]--;held[i]=p[i];opened[i]++;retrieval++;job=null}
  else if(job?.type==="consume"){let i=job.i,n=Math.min(i===0?100:70,job.left);if(i===1){if(foodOpenAt===null)foodOpenAt=m;maxAge=Math.max(maxAge,m-foodOpenAt)}
   held[i]-=n;spent[i]+=n;needs[i]=clamp(needs[i]-n*(i===0?5040:18000));job.left-=n;if(i===1&&held[i]===0)foodOpenAt=null;if(job.left===0)job=null;
  }
  // 44h is the same conservative audit-only bound as §33, not a safety rule.
  if(foodOpenAt!==null&&m-foodOpenAt>=44*60){qualityBlocked=true;elapsed=m+1;break}
  peak=peak.map((v,i)=>Math.max(v,needs[i]));minHP=Math.min(minHP,health);elapsed=m+1;
 }
 return{d,loss,start,stock:units,cache,held,spent,opened,retrieval,firstBlocked,death,elapsed,minHP:minHP/Q,peak:peak.map(v=>+(v/Q).toFixed(2)),maxAge,qualityBlocked,conserved:units.every((n,i)=>n*p[i]===cache[i]*p[i]+held[i]+spent[i]),externalInflow:0,exteriorMoves:0};
}
const profiles=[3,14,64].map(d=>reserve(d,5));
const single=[3,14,64].map(d=>sim(d,5));
const private3=[[400,420,300,200],[500,280,400,200],[300,560,200,200]].map(x=>sim(64,5,x));const inaccessible=sim(64,5,[400,420,300,200],true);
const checks={referenceDemand:D[0]*56===369600&&D[1]*56===98784,previousHStillSingleMiss:cases.oldReserve.min.every(x=>x>=0),oldCompoundFails:cases.oldReserveCompound.min.every(x=>x<0),singleMissing:arr.every((_,i)=>cases["missing"+i].min.every(x=>x>=0)),compound:cases.compound.min[0]===3720&&cases.compound.min[1]===1792,twoMiss:cases.twoMissing.min.every(x=>x<0),blockedC:cases.blockedC.min.every(x=>x<0),profileMass:profiles[2].massG===171520&&profiles[2].storageCells===637,loss:profiles[2].held.join()==="243,121",lowStockStops:single.slice(0,2).every(x=>x.firstBlocked!==null&&x.elapsed<N),stay:private3.every(x=>x.elapsed===N&&x.firstBlocked===null&&x.death===null&&!x.qualityBlocked&&x.minHP===1000),conservation:[...single,...private3,inaccessible].every(x=>x.conserved),noOutside:private3.every(x=>x.externalInflow===0&&x.exteriorMoves===0),accessMatters:inaccessible.firstBlocked!==null&&inaccessible.cache[0]>0,scope:28-2===26&&22-2===20&&18-2===16&&41-2===39&&42-2===40&&63-2===61,density:828-112===716,quota:(2200-2000)*56===11200&&(588-560)*56===1568};
if(Object.values(checks).some(x=>!x))throw Error(JSON.stringify(checks));
return{scope:"isolated authored design comparison, no actual world/NPC/runtime or real survival guidance",cases,profiles,single,private3,inaccessible,checks};
}
console.log(JSON.stringify(audit(), null, 2));
