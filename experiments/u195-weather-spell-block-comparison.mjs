// U195 ordinary climate sequence diagnostic, no hazard or special climate calibration.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const bytes=readFileSync(new URL("../experiments/u183-weather-generator-comparison-study.mjs",import.meta.url));
if(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex")!=="3b7144782d48e8e6f512168a9f3158a670a8782c")throw Error("generator pin mismatch");
function compare(data,source,digest){
 const folds=[{id:"F17",split:"2017-01-01",end:"2019-01-01"},{id:"F19",split:"2019-01-01",end:"2021-01-01"}],lengths=[7,14,28,56],thresholds=[0,.2,1],methods=[...lengths.map(length=>({id:"block_"+length,length,method:"block_7"})),{id:"conditional_knn",length:7,method:"conditional_knn"}];
 const c=(v)=>JSON.parse(JSON.stringify(v)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),round=x=>x===null?null:Math.round(x*10000)/10000,avg=a=>a.length?a.reduce((n,x)=>n+x,0)/a.length:null,month=d=>new Date(d*86400000).getUTCMonth(),day=s=>Date.parse(s+"T00:00:00Z")/86400000,mid=r=>(r.tmin+r.tmax)/2;
 const ck=(ok,m)=>{if(!ok)throw Error(m);};
 function api(split,length){
  const a=source.indexOf("function study(){"),b=source.indexOf(" const metricsKeys=",a);
  ck(a>=0&&b>a,"source boundary");
  let body=source.slice(a,b);
  const replace=(old,newValue)=>{ck(body.split(old).length===2,"source patch "+old);body=body.replace(old,newValue);};
  if(split!=="2019-01-01")replace('split=day("2019-01-01")','split=day('+JSON.stringify(split)+')');
  if(length!==7){
   replace("i+6<rows.length","i+"+(length-1)+"<rows.length");
   replace("rows.slice(i,i+7)","rows.slice(i,i+"+length+")");
   replace("s.blockRemaining=7;","s.blockRemaining="+length+";");
   replace('version:"u183-synthetic-v1"','version:"u195-block-'+length+'"');
  }
  return (0,eval)("("+body+"\nreturn {fit,init,advance,metrics,validRow,fixture,stations,start,split,end};\n})")();
 }
 function corr(a,b){
  const x=avg(a),y=avg(b);if(a.length<2||a.length!==b.length)return null;
  let aa=0,bb=0,ab=0;
  for(let i=0;i<a.length;i++){const u=a[i]-x,v=b[i]-y;aa+=u*u;bb+=v*v;ab+=u*v;}
  return aa>0&&bb>0?ab/Math.sqrt(aa*bb):null;
 }
 const lag=(a,k)=>corr(a.slice(0,-k),a.slice(k));
 function quant(a,p){if(!a.length)return null;const z=[...a].sort((x,y)=>x-y),i=(z.length-1)*p,j=Math.floor(i);return z[j]+(z[Math.min(j+1,z.length-1)]-z[j])*(i-j);}
 function spells(rows,t){
  const bits=rows.map(r=>Number(t===0?r.prcp>0:r.prcp>=t));
  const runs=[[],[]];let n=1;
  for(let i=1;i<bits.length;i++){if(bits[i]===bits[i-1])n++;else{runs[bits[i-1]].push(n);n=1;}}
  runs[bits.at(-1)].push(n);
  return {wetFraction:avg(bits),wetMean:avg(runs[1]),dryMean:avg(runs[0]),wetMax:Math.max(0,...runs[1]),dryMax:Math.max(0,...runs[0]),wetP95:quant(runs[1],.95),dryP95:quant(runs[0],.95),wetLag1:lag(bits,1),wetLag7:lag(bits,7),wetLag14:lag(bits,14)};
 }
 function metrics(rows,model){
  const an=rows.map(r=>mid(r)-model.norms[month(r.d)].mean[0]),rain=rows.map(r=>r.prcp);
  return {thresholds:thresholds.map(t=>({threshold:t,...spells(rows,t)})),other:{tempLag1:lag(an,1),tempLag7:lag(an,7),tempLag14:lag(an,14),meanPrecip:avg(rain),prcpP95:quant(rain,.95),prcpP99:quant(rain,.99),rhCorr:corr(rain,rows.map(r=>r.rh)),tempDailyChange:avg(an.slice(1).map((v,i)=>Math.abs(v-an[i])))},monthly:Array.from({length:12},(_,m)=>avg(rows.filter(r=>month(r.d)===m).map(mid)))};
 }
 const rounded=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,round(v)]));
 function err(a,b){return a===null||b===null?null:Math.abs(a-b);}
 const summarize=arr=>Object.fromEntries(Object.keys(arr[0]).map(k=>{const a=arr.map(x=>x[k]).filter(x=>x!==null);return[k,{mae:round(avg(a)),defined:a.length}]}));
 const tests={};
 let reports=[],generated=0,sequences=0;
 const apis=new Map();
 for(const f of folds)for(const l of lengths)apis.set(f.id+":"+l,api(f.split,l));
 const initialApi=apis.get("F19:7");
 for(const [site,rows] of Object.entries(data)){
  ck(Array.isArray(rows)&&rows.length===3653&&rows.every((r,i)=>r.d===initialApi.start+i&&initialApi.validRow(r)),"invalid input series");
  const sourceDigest=digest(JSON.stringify(rows.map(r=>[r.d,r.tmin,r.tmax,r.prcp,r.rh,r.wind])));
  for(const f of folds){
   const train=rows.filter(r=>r.d<day(f.split)),hold=rows.filter(r=>r.d>=day(f.split)&&r.d<day(f.end));
   ck(train.at(-1).d+1===hold[0].d&&hold.length===day(f.end)-day(f.split),"partition");
   const baseModel=apis.get(f.id+":7").fit(train,site),truth=metrics(hold,baseModel),out=[];
   for(const m of methods){
    const w=apis.get(f.id+":"+m.length),model=w.fit(train,site),errors=thresholds.map(()=>[]),other=[],replay=[];
    let invalid=0;
    for(let seed=0;seed<4;seed++){
     const initial=w.init(model,m.method,seed),all=w.advance(model,initial,hold.length);
     const p=w.advance(model,initial,365),q=w.advance(model,c(p.state),hold.length-365);
     replay.push(eq(all.rows,[...p.rows,...q.rows])&&eq(all.state,q.state));
     invalid+=all.rows.filter((r,i)=>!w.validRow(r)||r.d!==hold[i].d).length;
     const v=metrics(all.rows,model);
     for(let j=0;j<thresholds.length;j++){
      const t=truth.thresholds[j],z=v.thresholds[j];errors[j].push(Object.fromEntries(Object.keys(t).filter(k=>k!=="threshold").map(k=>[k,err(z[k],t[k])])));
     }
     other.push({...Object.fromEntries(Object.keys(truth.other).map(k=>[k,err(v.other[k],truth.other[k])])),monthlyMidpointMae:avg(v.monthly.map((x,i)=>err(x,truth.monthly[i])).filter(x=>x!==null))});
     generated+=all.rows.length;sequences++;
    }
    out.push({method:m.id,sequences:4,invalidRows:invalid,replay:replay.every(Boolean),thresholdErrors:thresholds.map((t,j)=>({threshold:t,metrics:summarize(errors[j])})),otherErrors:summarize(other)});
   }
   reports.push({site,normalizedSeriesSHA256:sourceDigest,fold:f.id,trainDays:train.length,holdoutDays:hold.length,reference:{thresholds:truth.thresholds.map(rounded),other:rounded(truth.other),monthly:truth.monthly.map(round)},methods:out});
  }
 }
 const sample=[{prcp:0},{prcp:.05},{prcp:1},{prcp:0},{prcp:2},{prcp:3}];
 tests.exactThresholdSemantics=spells(sample,0).wetMax===2&&spells(sample,.2).wetFraction===.5&&spells(sample,1).wetMax===2;
 tests.degenerateSeriesUnknownNotZero=spells([{prcp:0},{prcp:0}],1).wetMean===null&&spells([{prcp:0},{prcp:0}],1).wetLag1===null;
 tests.allValid=reports.every(r=>r.methods.every(m=>m.invalidRows===0));
 tests.allReplay=reports.every(r=>r.methods.every(m=>m.replay));
 tests.allExpectedFolds=reports.length===Object.keys(data).length*2;
 tests.accounting=sequences===Object.keys(data).length*2*5*4&&generated===Object.keys(data).length*5*4*(730+731);
 // Assert block-length/source changes invalidate serialized continuation binding.
 const fixtures=initialApi.fixture(initialApi.stations[0]).filter(r=>r.d<initialApi.split),model7=initialApi.fit(fixtures,"pin-check"),w14=apis.get("F19:14"),model14=w14.fit(fixtures,"pin-check");
 let rejected=false;try{w14.advance(model14,initialApi.init(model7,"block_7",0),1);}catch{rejected=true;}
 tests.crossLengthRestoreRejected=rejected;
 // Aggregate across site/fold means with equal site/fold weighting; counts retain defined-pair denominator.
 function aggregateMs(ms){
  return Object.fromEntries(Object.keys(ms[0]).map(k=>{
   const a=ms.map(m=>m[k]).filter(x=>x.mae!==null);
   const total=a.reduce((n,x)=>n+x.defined,0);
   return [k,{mae:round(avg(a.map(x=>x.mae))),definedSiteFolds:a.length,definedSeedPairs:total}];
  }));
 }
 const aggregate=reports.length?methods.map(m=>{const a=reports.map(r=>r.methods.find(z=>z.method===m.id));return {method:m.id,siteFolds:a.length,invalidRows:a.reduce((n,x)=>n+x.invalidRows,0),replay:a.every(x=>x.replay),thresholdErrors:thresholds.map((t,j)=>({threshold:t,metrics:aggregateMs(a.map(x=>x.thresholdErrors[j].metrics))})),otherErrors:aggregateMs(a.map(x=>x.otherErrors))};}):[];
 return {study:"U195-compare",status:reports.length?"bounded_reanalysis_sensitivity":"no_admitted_series",scope:"ordinary daily UTC grid climate; no forecast, fictional climate settings, physical hazard or personal effects",folds,methods:methods.map(m=>m.id),thresholds,tests,passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,sites:Object.keys(data).length,generatedSequences:sequences,generatedDays:generated,reports,aggregate};
}
const source=bytes.toString("utf8");
const result=compare(JSON.parse(readFileSync(process.argv[2],"utf8")),source,s=>createHash("sha256").update(s).digest("hex"));
console.log(JSON.stringify(result));
if(result.passed!==result.total)process.exitCode=1;
