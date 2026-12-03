// Synthetic research only; no actual regional climate calibration.
function study(){
 const DAY=86400000,methods=["independent","joint_day","block_7","wet_dry_markov","conditional_knn"],vars=["tmin","tmax","prcp","rh","wind"],stations=["L0-climate-A","L0-climate-B"];
 const tests={},ck=(k,v)=>{if(Object.hasOwn(tests,k))throw Error("duplicate test");tests[k]=Boolean(v);};
 const clone=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),mean=a=>a.reduce((n,v)=>n+v,0)/a.length,round=n=>Math.round(n*10000)/10000;
 const day=s=>Date.parse(s+"T00:00:00Z")/DAY,date=n=>new Date(n*DAY).toISOString().slice(0,10),month=n=>Number(date(n).slice(5,7))-1;
 const md=n=>{const d=date(n);return day("2000-"+d.slice(5))-day("2000-01-01");};
 const distDay=(a,b)=>{const x=Math.abs(md(a)-md(b));return Math.min(x,366-x);};
 const std=a=>Math.sqrt(mean(a.map(x=>(x-mean(a))**2)))||1;
 function hash(x){let z=2166136261;for(const ch of JSON.stringify(x)){z^=ch.charCodeAt(0);z=Math.imul(z,16777619);}z^=z>>>16;z=Math.imul(z,0x85ebca6b);z^=z>>>13;z=Math.imul(z,0xc2b2ae35);return (z^(z>>>16))>>>0;}
 const u=(...a)=>hash(a)/4294967296;
 const pick=(a,...k)=>{if(!a.length)throw Error("empty pool");return a[Math.floor(u(...k)*a.length)];};
 const noise=(...k)=>u(...k,"a")+u(...k,"b")+u(...k,"c")+u(...k,"d")-2;
 const bound=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 const start=day("2011-01-01"),split=day("2019-01-01"),end=day("2021-01-01"),days=end-split;
 // Artificial correlated daily vectors. No real station, climate or hazard data.
 function fixture(station){
  const out=[];let wet=false,residual=0;const j=stations.indexOf(station);
  for(let d=start;d<end;d++){
   const annual=Math.cos(2*Math.PI*(md(d)-205)/366),summer=(annual+1)/2;
   wet=u("fixture",station,d,"wet")<(wet?0.64+0.14*summer:0.12+0.17*summer);
   residual=0.72*residual+3*noise("fixture",station,d,"temperature");
   const avg=11+13*annual+3*j+residual-(wet?1.4:0);
   const span=3.4+2.1*(1-summer)+(wet?0:1.7)+1.1*noise("fixture",station,d,"span");
   const row={d,tmin:round(avg-span),tmax:round(avg+span),prcp:wet?round(0.2+18*u("fixture",station,d,"amount")**2):0,rh:round(bound(52+8*summer+24*Number(wet)+9*noise("fixture",station,d,"rh"),0,100)),wind:round(Math.max(0,1.5+0.7*Number(wet)+0.9*noise("fixture",station,d,"wind")))};
   out.push(row);
  }
  return out;
 }
 function validRow(r){return Number.isSafeInteger(r.d)&&vars.every(v=>typeof r[v]==="number"&&Number.isFinite(r[v]))&&r.tmin<=r.tmax&&r.prcp>=0&&r.rh>=0&&r.rh<=100&&r.wind>=0;}
 const wet=r=>r.prcp>0; // synthetic trace convention, not production threshold
 const center=r=>(r.tmin+r.tmax)/2;
 const vec=r=>[center(r),r.tmax-r.tmin,Math.log1p(r.prcp),r.rh,r.wind];
 function fit(rows,station){
  if(!rows.length||rows.some((r,i)=>!validRow(r)||r.d<start||r.d>=split||(i>0&&r.d<=rows[i-1].d)))throw Error("invalid or held-out input");
  const pools=Array.from({length:12},()=>[]),pairs=Array.from({length:12},()=>[]),blocks=Array.from({length:12},()=>[]);
  for(let i=0;i<rows.length;i++){
   const r=rows[i],m=month(r.d);pools[m].push(i);
   if(i>0&&rows[i-1].d+1===r.d)pairs[m].push(i);
   if(i+6<rows.length&&rows.slice(i,i+7).every((x,k)=>x.d===r.d+k))blocks[m].push(i);
  }
  if(pools.some(a=>!a.length)||pairs.some(a=>!a.length)||blocks.some(a=>!a.length))throw Error("incomplete seasonal support");
  const norms=pools.map(a=>{const v=a.map(i=>vec(rows[i]));return {mean:[0,1,2,3,4].map(k=>mean(v.map(x=>x[k]))),std:[0,1,2,3,4].map(k=>std(v.map(x=>x[k])))};});
  const normalized=(r)=>{const n=norms[month(r.d)];return vec(r).map((x,k)=>(x-n.mean[k])/n.std[k]);};
  const features=rows.map(normalized);
  const binding=JSON.stringify({version:"u183-synthetic-v1",station,trainStart:date(rows[0].d),trainEnd:date(rows.at(-1).d),trainingSignature:hash(rows),fields:vars});
  return {rows,pools,pairs,blocks,norms,normalized,features,binding,station};
 }
 function init(model,method,seed){
  if(!methods.includes(method)||!Number.isSafeInteger(seed)||seed<0)throw Error("invalid generator binding");
  return {binding:model.binding,method,seed,nextDay:split,last:null,blockNext:null,blockRemaining:0};
 }
 function advance(model,state,n){
  if(state.binding!==model.binding||!methods.includes(state.method)||!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(state.nextDay)||state.nextDay<split)throw Error("invalid generation state");
  const s=clone(state),rows=[];
  for(let q=0;q<n;q++){
   const d=s.nextDay,m=month(d),k=[s.seed,s.method,model.station,d],pool=model.pools[m];
   const select=(a,label)=>pick(a,...k,label);
   let r;
   if(s.method==="independent"){
    r={d};for(const v of vars)r[v]=model.rows[select(pool,v)][v];
   }else{
    let idx;
    if(s.method==="joint_day")idx=select(pool,"joint");
    else if(s.method==="block_7"){
     if(s.blockRemaining===0){
      const candidates=model.blocks[m].filter(i=>distDay(model.rows[i].d,d)<=15);
      if(!candidates.length)throw Error("empty seasonal block");
      s.blockNext=select(candidates,"block");s.blockRemaining=7;
     }
     idx=s.blockNext++;s.blockRemaining--;if(!s.blockRemaining)s.blockNext=null;
    }else if(s.method==="wet_dry_markov"){
     if(!s.last)idx=select(pool,"initial");
     else{
      const options=model.pairs[m].filter(i=>wet(model.rows[i-1])===wet(s.last));
      if(!options.length)throw Error("no conditional sample");
      // Empirical two-state conditional transition and full-vector resampling.
      idx=select(options,"conditional");
     }
    }else{
     if(!s.last)idx=select(pool,"initial");
     else{
      const target=model.normalized(s.last);
      const candidates=model.pairs[m].map(i=>({i,distance:model.features[i-1].reduce((z,v,j)=>z+(v-target[j])**2,0)})).sort((a,b)=>a.distance-b.distance||a.i-b.i).slice(0,8);
      // Rank-weighted nearest-neighbour sample, simplified research version.
      const weights=candidates.map((_,i)=>1/(i+1)),total=weights.reduce((a,b)=>a+b,0);
      let draw=u(...k,"rank")*total;idx=candidates.at(-1).i;
      for(let i=0;i<candidates.length;i++){draw-=weights[i];if(draw<0){idx=candidates[i].i;break;}}
     }
    }
    r={...model.rows[idx],d};
   }
   rows.push(r);s.last=r;s.nextDay++;
  }
  return {state:s,rows};
 }
 function corr(a,b){
  const x=mean(a),y=mean(b),aa=a.reduce((n,v)=>n+(v-x)**2,0),bb=b.reduce((n,v)=>n+(v-y)**2,0);
  if(!aa||!bb)return 0;
  return a.reduce((n,v,i)=>n+(v-x)*(b[i]-y),0)/Math.sqrt(aa*bb);
 }
 function spells(a,kind){const lengths=[];let n=0;for(const x of a){if(x===kind)n++;else if(n){lengths.push(n);n=0;}}if(n)lengths.push(n);return lengths.length?mean(lengths):0;}
 function metrics(rows,model){
  const w=rows.map(r=>Number(wet(r))),t=rows.map(r=>center(r)-model.norms[month(r.d)].mean[0]),h=rows.map(r=>r.rh),rain=rows.map(r=>r.prcp);
  return {wetFraction:mean(w),wetSpell:spells(w,1),drySpell:spells(w,0),wetLag1:corr(w.slice(0,-1),w.slice(1)),tempAnomalyLag1:corr(t.slice(0,-1),t.slice(1)),rainHumidityCorr:corr(rain,h),tempDailyChange:mean(t.slice(1).map((x,i)=>Math.abs(x-t[i]))),meanPrecip:mean(rain),invalidRows:rows.filter(r=>!validRow(r)).length,monthlyTemp:Array.from({length:12},(_,m)=>mean(rows.filter(r=>month(r.d)===m).map(center)))};
 }
 const metricsKeys=["wetFraction","wetSpell","drySpell","wetLag1","tempAnomalyLag1","rainHumidityCorr","tempDailyChange","meanPrecip"];
 const resultRows=[],reference=[];
 let replay=true,deterministic=true,sourceTrainingOnly=true,datesCorrect=true,validJoint=true,nonMutating=true;
 for(const station of stations){
  const all=fixture(station),train=all.filter(r=>r.d<split),hold=all.filter(r=>r.d>=split);
  const model=fit(train,station),ref=metrics(hold,model);
  reference.push({station,trainingDays:train.length,holdoutDays:hold.length,metrics:Object.fromEntries(metricsKeys.map(k=>[k,round(ref[k])]))});
  ck(station+"_training_separate",train.at(-1).d<hold[0].d&&train.length===2922&&hold.length===731);
  ck(station+"_reject_holdout_in_fit",(()=>{try{fit(all,station);return false;}catch{return true;}})());
  ck(station+"_missing_or_invalid_not_zero_filled",(()=>{try{fit([{...train[0],prcp:null},...train.slice(1)],station);return false;}catch{return true;}})());
  for(const method of methods){
   const runs=[],errors=[];
   for(let seed=0;seed<8;seed++){
    const state=init(model,method,seed),before=JSON.stringify(state),full=advance(model,state,days);
    const left=advance(model,state,425),right=advance(model,clone(left.state),days-425);
    replay&&=eq(full.rows,[...left.rows,...right.rows])&&eq(full.state,right.state);
    deterministic&&=eq(full,advance(model,state,days));
    nonMutating&&=before===JSON.stringify(state);
    datesCorrect&&=full.rows.length===731&&full.rows.every((r,i)=>r.d===split+i)&&full.rows.some(r=>date(r.d)==="2020-02-29");
    if(method!=="independent")validJoint&&=full.rows.every(validRow);
    const m=metrics(full.rows,model);runs.push(m);
    errors.push(Object.fromEntries(metricsKeys.map(k=>[k,Math.abs(m[k]-ref[k])])));
   }
   const avg=Object.fromEntries(metricsKeys.map(k=>[k,round(mean(runs.map(m=>m[k])))]));
   resultRows.push({station,method,runs:runs.length,means:avg,meanAbsoluteErrors:Object.fromEntries(metricsKeys.map(k=>[k,round(mean(errors.map(e=>e[k])))])),monthlyTempMaeC:round(mean(runs.map(m=>mean(m.monthlyTemp.map((v,i)=>Math.abs(v-ref.monthlyTemp[i])))))),invalidRows:runs.reduce((n,m)=>n+m.invalidRows,0)});
  }
  const altered=clone(train);altered[0].rh=round(bound(altered[0].rh+1,0,100));
  const other=fit(altered,station);
  ck(station+"_reject_changed_training_binding",(()=>{try{advance(other,init(model,"block_7",0),1);return false;}catch{return true;}})());
  sourceTrainingOnly&&=model.rows.every(r=>r.d<split)&&model.pairs.every(a=>a.every(i=>model.rows[i-1].d+1===model.rows[i].d))&&model.blocks.every(a=>a.every(i=>model.rows[i+6].d-model.rows[i].d===6));
 }
 ck("all_methods_partition_save_restore",replay);ck("all_methods_same_seed_same_sequence",deterministic);ck("all_methods_no_input_mutation",nonMutating);ck("calendar_leap_day_and_sequence",datesCorrect);ck("train_only_contiguous_pairs_and_blocks",sourceTrainingOnly);ck("joint_methods_preserve_valid_vectors",validJoint);
 const overview=methods.map(method=>{const r=resultRows.filter(x=>x.method===method);return {method,generatedSequences:r.reduce((n,x)=>n+x.runs,0),averageAbsError:Object.fromEntries(metricsKeys.map(k=>[k,round(mean(r.map(x=>x.meanAbsoluteErrors[k])))])),monthlyTempMaeC:round(mean(r.map(x=>x.monthlyTempMaeC))),invalidRows:r.reduce((n,x)=>n+x.invalidRows,0)};});
 ck("all_five_methods_evaluated",overview.length===5&&overview.every(x=>x.generatedSequences===16));
 ck("independent_physical_constraint_counterexample",overview.find(x=>x.method==="independent").invalidRows>0);
 return {scope:"synthetic correlated weather vectors, no Korean station calibration, forecast, actual risk, physiological or military model; not full Richardson or published kNN implementation",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,design:{train:"2011-2018 (synthetic)",holdout:"2019-2020 (synthetic)",stations,seedsPerStation:8,daysPerSequence:days,generatedSequences:80,generatedDays:80*days,fields:vars,threshold:"prcp>0 only in synthetic fixture",blockLength:7,k:8},reference,overview,perStation:resultRows};
}
const result=study();
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)process.exitCode=1;
