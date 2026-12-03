// U196 frozen same-provider temporal validation of ordinary weather references.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const c=JSON.parse(readFileSync(new URL("../docs/research-data/weather-external-period-validation-contract-v0.1-2026-12-03.json",import.meta.url),"utf8"));
function read(p){const b=readFileSync(new URL("../"+p.path,import.meta.url));if(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==p.blob)throw Error("pin mismatch "+p.path);return b.toString("utf8");}
function adaptComparator(src){
 const a=src.indexOf("function compare(data,source,digest){"),b=src.indexOf("\nconst source=bytes.toString",a);
 if(a<0||b<=a)throw Error("comparator boundary");
 let body=src.slice(a,b);
 const rep=(old,n)=>{if(body.split(old).length!==2)throw Error("patch mismatch "+old);body=body.replace(old,n);};
 rep('folds=[{id:"F17",split:"2017-01-01",end:"2019-01-01"},{id:"F19",split:"2019-01-01",end:"2021-01-01"}],lengths=[7,14,28,56]','folds=[{id:"F21",split:"2021-01-01",end:"2025-01-01"}],lengths=[7,14,28]');
 rep('if(split!=="2019-01-01")replace(\'split=day("2019-01-01")\',\'split=day(\'+JSON.stringify(split)+\')\');','if(split!=="2019-01-01")replace(\'split=day("2019-01-01")\',\'split=day(\'+JSON.stringify(split)+\')\');\n  replace(\'end=day("2021-01-01")\',\'end=day("2025-01-01")\');');
 rep('apis.get("F19:7")','apis.get("F21:7")');
 rep('rows.length===3653','rows.length===5114');
 rep('const p=w.advance(model,initial,365),q=w.advance(model,c(p.state),hold.length-365);','const p=w.advance(model,initial,731),q=w.advance(model,c(p.state),hold.length-731);');
 rep('reports.length===Object.keys(data).length*2','reports.length===Object.keys(data).length');
 rep('sequences===Object.keys(data).length*2*5*4&&generated===Object.keys(data).length*5*4*(730+731)','sequences===Object.keys(data).length*4*4&&generated===Object.keys(data).length*4*4*1461');
 rep('apis.get("F19:14")','apis.get("F21:14")');
 rep('study:"U195-compare",status:reports.length?"bounded_reanalysis_sensitivity"','study:"U196-compare",status:reports.length?"bounded_external_period_validation"');
 return (0,eval)("("+body+")");
}
function run(data,source,compareSource,digest,expected){
 const normalized=a=>digest(JSON.stringify(a.map(r=>[r.d,r.tmin,r.tmax,r.prcp,r.rh,r.wind])));
 const cut=Date.parse("2021-01-01T00:00:00Z")/86400000,first=Date.parse("2011-01-01T00:00:00Z")/86400000;
 const bySite={},admission=[];
 for(const site of Object.keys(expected).sort()){
  const rows=data[site];
  if(!rows){admission.push({site,status:"missing_source"});continue;}
  if(!Array.isArray(rows)||rows.length!==5114||rows.some((r,i)=>r.d!==first+i||!["tmin","tmax","prcp","rh","wind"].every(k=>Number.isFinite(r[k]))||r.tmin>r.tmax||r.prcp<0||r.rh<0||r.rh>100||r.wind<0)){admission.push({site,status:"series_invalid"});continue;}
  const train=rows.filter(r=>r.d<cut),hold=rows.filter(r=>r.d>=cut),actual=normalized(train);
  if(train.length!==3653||hold.length!==1461||actual!==expected[site]){
    admission.push({site,status:"frozen_training_mismatch",trainDays:train.length,evaluationDays:hold.length,actualTrainingSHA256:actual,expectedTrainingSHA256:expected[site]});continue;
  }
  bySite[site]=rows;
  admission.push({site,status:"exact_frozen_training_match",trainingSHA256:actual,evaluationSHA256:normalized(hold),trainDays:train.length,evaluationDays:hold.length});
 }
 const unexpected=Object.keys(data).filter(k=>!Object.hasOwn(expected,k));
 if(unexpected.length)throw Error("unexpected input site");
 const result=adaptComparator(compareSource)(bySite,source,digest);
 const requiredMetrics=[["wetMean","threshold1"],["dryMean","threshold1"],["dryMax","threshold1"],["tempLag1","other"],["tempLag7","other"],["monthlyMidpointMae","other"],["prcpP95","other"]];
 const complete=Object.keys(expected).length===6&&admission.every(a=>a.status==="exact_frozen_training_match")&&result.sites===6&&result.passed===result.total&&result.generatedSequences===96&&result.generatedDays===140256&&result.aggregate.every(a=>a.invalidRows===0&&a.replay);
 const metrics=result.aggregate.map(a=>({method:a.method,metrics:Object.fromEntries(requiredMetrics.map(([k,group])=>[k,group==="other"?a.otherErrors[k]:a.thresholdErrors.find(t=>t.threshold===1).metrics[k]]))}));
 const fullyDefined=complete&&metrics.length===4&&metrics.every(m=>Object.values(m.metrics).every(x=>x.mae!==null&&x.definedSiteFolds===6&&x.definedSeedPairs===24));
 const dominance=[];
 if(fullyDefined){
  for(const a of metrics)for(const b of metrics){
   if(a===b)continue;
   const keys=Object.keys(a.metrics);
   if(keys.every(k=>a.metrics[k].mae<=b.metrics[k].mae)&&keys.some(k=>a.metrics[k].mae<b.metrics[k].mae))dominance.push({dominant:a.method,dominated:b.method});
  }
 }
 return {...result,admission,protocol:{frozenTrainingSites:Object.keys(expected).length,complete,fullyDefined,primaryMetrics:metrics,dominance,decision:!fullyDefined?"incomplete_reference_evidence_no_selection":dominance.some(x=>x.dominated==="block_14")?"review_dominant_candidate_no_automatic_switch":"retain_provisional_block14_bounded_temporal_comparison_complete",comparisonBasis:"predeclared axes, no weighted score; rounding at U195 reported precision; no independent station validation or product approval"}};
}
const previous=JSON.parse(read(c.pins.previous));
const expected=Object.fromEntries(previous.sourceConsistency.rawHashes.map(x=>[x.site,x.normalizedSeriesSHA256]));
if(JSON.stringify(expected)!==JSON.stringify(c.source.expectedTrainingNormalizedSHA256))throw Error("frozen protocol pin mismatch");
const result=run(JSON.parse(readFileSync(process.argv[2],"utf8")),read(c.pins.u183),read(c.pins.u195),s=>createHash("sha256").update(s).digest("hex"),expected);
console.log(JSON.stringify(result));
if(result.passed!==result.total)process.exitCode=1;
