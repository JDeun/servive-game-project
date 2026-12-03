// U194 pinned ordinary climate comparison; no hazard, world, or human impact model.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const b=readFileSync(new URL("../experiments/u183-weather-generator-comparison-study.mjs",import.meta.url));
if(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!=="3b7144782d48e8e6f512168a9f3158a670a8782c")throw Error("generator pin mismatch");
function compare(data,source){
 const a=source.indexOf("function study(){"),b=source.indexOf(" const metricsKeys=",a);
 if(a<0||b<=a)throw Error("source boundary");
 const w=(0,eval)("("+source.slice(a,b)+"\nreturn {fit,init,advance,metrics,validRow,fixture,stations,split,start,end};\n})")();
 const round=n=>Math.round(n*10000)/10000,mean=a=>a.reduce((n,v)=>n+v,0)/a.length;
 const mid=r=>(r.tmin+r.tmax)/2;
 const quant=(values,p)=>{const z=[...values].sort((a,b)=>a-b),v=(z.length-1)*p,i=Math.floor(v);return z[i]+(z[Math.min(i+1,z.length-1)]-z[i])*(v-i);};
 function spells(rows,threshold){
  const a=rows.map(r=>threshold===0?r.prcp>0:r.prcp>=threshold);
  let wet=0,dry=0,maxWet=0,maxDry=0,n=0;
  for(const t of a){if(t){wet++;dry=0;n++;maxWet=Math.max(maxWet,wet);}else{dry++;wet=0;maxDry=Math.max(maxDry,dry);}}
  return {thresholdMm:threshold,wetFraction:round(n/a.length),longestWetDays:maxWet,longestDryDays:maxDry};
 }
 const summary=rows=>{
  const m=Array.from({length:12},(_,i)=>{
   const rr=rows.filter(r=>new Date(r.d*86400000).getUTCMonth()===i);
   return {month:i+1,days:rr.length,meanTmin:round(mean(rr.map(r=>r.tmin))),meanTmax:round(mean(rr.map(r=>r.tmax))),midpointP05:round(quant(rr.map(mid),.05)),midpointP95:round(quant(rr.map(mid),.95)),meanPrecipMmDay:round(mean(rr.map(r=>r.prcp))),meanRh:round(mean(rr.map(r=>r.rh))),meanWind:round(mean(rr.map(r=>r.wind)))};
  });
  const centers=m.map(r=>(r.meanTmin+r.meanTmax)/2);
  return {days:rows.length,meanMidpointC:round(mean(rows.map(mid))),monthlyMidpointRangeC:round(Math.max(...centers)-Math.min(...centers)),midpointP05C:round(quant(rows.map(mid),.05)),midpointP95C:round(quant(rows.map(mid),.95)),meanPrecipMmDay:round(mean(rows.map(r=>r.prcp))),meanRh:round(mean(rows.map(r=>r.rh))),meanWind:round(mean(rows.map(r=>r.wind))),thresholdSensitivity:[0,.2,1].map(t=>spells(rows,t)),months:m};
 };
 const reports=[];
 for(const [site,rows] of Object.entries(data)){
  if(!Array.isArray(rows)||rows.length!==w.end-w.start||!rows.every((r,i)=>r.d===w.start+i&&w.validRow(r)))throw Error("invalid candidate series");
  const tr=rows.filter(r=>r.d<w.split),ho=rows.filter(r=>r.d>=w.split),model=w.fit(tr,site),truth=w.metrics(ho,model);
  const methods=["block_7","conditional_knn"].map(method=>{
    const errs=[];let invalid=0,replay=true;
    for(let seed=0;seed<4;seed++){
      const first=w.init(model,method,seed),all=w.advance(model,first,ho.length),a=w.advance(model,first,365),b=w.advance(model,JSON.parse(JSON.stringify(a.state)),ho.length-365);
      replay&&=JSON.stringify(all.rows)===JSON.stringify([...a.rows,...b.rows])&&JSON.stringify(all.state)===JSON.stringify(b.state);
      const m=w.metrics(all.rows,model);
      invalid+=m.invalidRows;
      const d={};for(const k of ["wetSpell","drySpell","wetLag1","tempAnomalyLag1","rainHumidityCorr","meanPrecip","tempDailyChange"])d[k]=Math.abs(m[k]-truth[k]);
      d.monthlyTempMaeC=mean(m.monthlyTemp.map((v,i)=>Math.abs(v-truth.monthlyTemp[i])));
      errs.push(d);
    }
    return {method,sequences:4,invalidRows:invalid,partitionReplay:replay,meanAbsoluteMetricErrors:Object.fromEntries(Object.keys(errs[0]).map(k=>[k,round(mean(errs.map(e=>e[k])))]))};
  });
  reports.push({site,trainingDays:tr.length,holdoutDays:ho.length,trainingSummary:summary(tr),holdoutSummary:summary(ho),methods});
 }
 return {study:"U194-compare",status:reports.length?"bounded_reference_comparison":"no_admitted_series",reports,generatedSequences:reports.length*8,generatedDays:reports.length*8*731,scope:"ordinary real grid climate only, UTC, no assigned fictional weather or actual station model"};
}
const source=b.toString("utf8");
console.log(JSON.stringify(compare(JSON.parse(readFileSync(process.argv[2],"utf8")),source)));
