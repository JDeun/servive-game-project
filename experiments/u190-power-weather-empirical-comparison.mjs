// U190: reuse exact U183 fit/init/advance/metrics, no new physical hazard model.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const bytes=readFileSync(new URL("../experiments/u183-weather-generator-comparison-study.mjs",import.meta.url));
if(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex")!=="3b7144782d48e8e6f512168a9f3158a670a8782c")throw Error("generator pin mismatch");
function compare(data,source){
 const begin=source.indexOf("function study(){"),finish=source.indexOf(" const metricsKeys=",begin);
 if(begin<0||finish<0)throw Error("source boundary");
 const w=(0,eval)("("+source.slice(begin,finish)+"\nreturn {fit,init,advance,metrics,validRow,fixture,stations,split,start,end,methods};\n})")();
 const keys=["wetFraction","wetSpell","drySpell","wetLag1","tempAnomalyLag1","rainHumidityCorr","tempDailyChange","meanPrecip"];
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,round=n=>Math.round(n*10000)/10000;
 const reports=[];
 for(const [site,rows] of Object.entries(data)){
  if(!Array.isArray(rows)||rows.length!==w.end-w.start||!rows.every((r,i)=>r.d===w.start+i&&w.validRow(r)))throw Error("invalid full source series");
  const train=rows.filter(r=>r.d<w.split),hold=rows.filter(r=>r.d>=w.split);
  const model=w.fit(train,site),ref=w.metrics(hold,model);
  const methods=w.methods.map(method=>{
   const metrics=[],errors=[];let invalid=0,replay=true;
   for(let seed=0;seed<4;seed++){
    const initial=w.init(model,method,seed),all=w.advance(model,initial,hold.length);
    const a=w.advance(model,initial,365),b=w.advance(model,JSON.parse(JSON.stringify(a.state)),hold.length-365);
    replay&&=JSON.stringify(all.rows)===JSON.stringify([...a.rows,...b.rows])&&JSON.stringify(all.state)===JSON.stringify(b.state);
    const m=w.metrics(all.rows,model);metrics.push(m);invalid+=m.invalidRows;
    errors.push(Object.fromEntries(keys.map(k=>[k,Math.abs(m[k]-ref[k])])));
   }
   return {method,sequences:4,errors:Object.fromEntries(keys.map(k=>[k,round(avg(errors.map(m=>m[k])))])),monthlyTempMaeC:round(avg(metrics.map(m=>avg(m.monthlyTemp.map((v,i)=>Math.abs(v-ref.monthlyTemp[i])))))),invalidRows:invalid,partitionReplay:replay};
  });
  reports.push({site,trainingDays:train.length,holdoutDays:hold.length,reference:Object.fromEntries(keys.map(k=>[k,round(ref[k])])),methods});
 }
 return {status:reports.length?"preliminary_UTC_grid_heldout_comparison":"no_admitted_series",reports,generatedSequences:reports.length*5*4,generatedDays:reports.length*5*4*731,scope:"actual gridded reanalysis when supplied; UTC; not station observation or selected model; no raw data output"};
}
const data=JSON.parse(readFileSync(process.argv[2],"utf8"));
console.log(JSON.stringify(compare(data,bytes.toString("utf8"))));
