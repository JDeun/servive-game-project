// U187 synthetic daily references, exact pinned prior functions; no hazard or product model.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const c=JSON.parse(readFileSync(new URL("../docs/research-data/rolling-weather-worldview-contract-v0.1-2026-12-03.json",import.meta.url),"utf8"));
function read(p){const b=readFileSync(new URL("../"+p.path,import.meta.url));if(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==p.blob)throw Error("pin mismatch "+p.path);return b.toString("utf8");}
function extract(raw){
 const cut=(s,a,b)=>{const x=s.indexOf(a),y=s.indexOf(b,x+a.length);if(x<0||y<=x)throw Error("source boundary "+a);return s.slice(x,y);};
 const profile=JSON.parse(raw.profile),worldviews=JSON.parse(raw.worldviews),history=JSON.parse(raw.history),catalogue=JSON.parse(raw.catalogue),lc=JSON.parse(raw.local);
 const adapters=(0,eval)("("+cut(raw.localRunner,"function adapters(","\nfunction study(")+")");
 const ad=adapters(raw,profile,worldviews,history,catalogue);
 const local=(0,eval)("("+cut(raw.localRunner,"function study(c,profile,worldviews,history,catalogue,ad){",'\n ck("exact_region_tag_coverage"')+"\nreturn {local,input,eligibility};\n})")(lc,profile,worldviews,history,catalogue,ad);
 const weather=(0,eval)("("+cut(raw.weather,"function study(){"," function corr(")+"\nreturn {fixture,fit,init,advance,validRow,day,date,split,stations,vars};\n})")();
 return {profile,history,lc,ad,local,weather};
}
function study(c,x){
 const {profile,history,lc,ad,local,weather:w}=x,DAY=1440,eq=ad.eq,canon=ad.canon,clone=v=>JSON.parse(JSON.stringify(v));
 const tests={},ck=(id,v)=>{if(Object.hasOwn(tests,id))throw Error("duplicate check");tests[id]=!!v;},fails=f=>{try{f();return false}catch{return true}};
 const models=Object.fromEntries(c.ordinary.sources.map(st=>[st,w.fit(w.fixture(st).filter(r=>r.d<w.split),st)]));
 function begin(q,l,method,station){
  if(!c.ordinary.methods.includes(method)||!Object.hasOwn(models,station))throw Error("unapproved source or method");
  const loc=local.local(q,l),p=ad.compile(q);
  if(loc.status!=="research_L0_only"||loc.playable||loc.assetManifest!==null||loc.population!==null)throw Error("unsupported local profile");
  const d=w.day(p.calendar.startDate),model=models[station];
  if(!Number.isSafeInteger(d)||d<w.split)throw Error("outside fixture calendar");
  const binding={version:c.schemaVersion,local:loc.binding,origin:loc.origin,method,station,model:model.binding,weatherBlob:c.pins.weather.blob};
  const g=w.init(model,method,q.seed);g.nextDay=d;
  const first=w.advance(model,g,1);
  return {binding,local:loc,profile:p,model,initial:{binding,now:0,generatedDays:1,generator:first.state,current:first.rows[0]}};
 }
 const dateAt=(s,t)=>ad.at(s.profile,t);
 function validate(s,v){
  if(!v||!eq(Object.keys(v).sort(),["binding","current","generatedDays","generator","now"])||!eq(v.binding,s.binding)||!Number.isSafeInteger(v.now)||v.now<0)throw Error("binding/clock");
  const d=dateAt(s,v.now),g=v.generator;
  if(!g||g.binding!==s.model.binding||g.method!==s.binding.method||g.seed!==s.initial.generator.seed||!v.current||!w.validRow(v.current)||v.current.d!==w.day(d.date)||g.nextDay!==v.current.d+1||!eq(g.last,v.current)||v.generatedDays!==d.civilDay+1)throw Error("daily cursor");
  if(!Number.isSafeInteger(g.blockRemaining)||g.blockRemaining<0||g.blockRemaining>6||(g.blockRemaining===0?g.blockNext!==null:(!Number.isSafeInteger(g.blockNext)||g.blockNext<1||g.blockNext+g.blockRemaining>s.model.rows.length))||(g.method!=="block_7"&&g.blockRemaining!==0))throw Error("block cursor");
  return d;
 }
 function advanceTo(s,v,to){
  const a=validate(s,v);
  if(!Number.isSafeInteger(to)||to<v.now)throw Error("invalid progression");
  const n=dateAt(s,to).civilDay-a.civilDay;
  if(n<0||n>c.ordinary.maxAdvanceDays)throw Error("research batch cap");
  const state=clone(v);let rows=[];
  if(n){const z=w.advance(s.model,state.generator,n);rows=z.rows;state.generator=z.state;state.current=rows.at(-1);state.generatedDays+=n;}
  state.now=to;validate(s,state);
  return {state,append:rows.map(r=>({id:"daily-reference:"+w.date(r.d),scope:s.local.binding.environment.regionPresetId,date:w.date(r.d),vector:clone(r),kind:"synthetic_daily_reference"}))};
 }
 function restore(s,raw){
  const v=JSON.parse(raw);validate(s,v);let r=clone(s.initial);
  while(r.now<v.now)r=advanceTo(s,r,Math.min(v.now,r.now+700*DAY)).state;
  if(!eq(v,r))throw Error("deterministic snapshot mismatch");return r;
 }
 function calendarRead(s,v){const d=validate(s,v);return {now:v.now,date:d.date,season:d.season,elapsedDay:d.elapsedDay};}
 function authorityInput(s,v){
  const d=validate(s,v),regime=s.profile.overlay.climateRegime;
  return {date:d.date,season:d.season,ordinaryReference:clone(v.current),ordinarySourceStatus:"synthetic_only",climateRegime:regime,requirements:clone(s.profile.overlay.requirements),overlayValues:null,effectiveWeather:null,effectiveWeatherStatus:regime==="ordinary_baseline_requested"?"ordinary_empirical_source_unresolved":"unapproved_special_profile",domainState:null,playable:false};
 }
 const ls=["metro-core","rural-town"].map(id=>lc.layouts.find(l=>l.id===id)),req=(l,d,world,seed,offset)=>({...local.input(l,d,world,seed),dayOffset:offset});
 let partition=true,replay=true,appendOnly=true,hotBound=true,unchanged=true,dates=true;const longRuns=[];
 for(let i=0;i<ls.length;i++)for(const m of c.ordinary.methods){
  const l=ls[i],q=req(l,"2032-02-28","END-WAR-AFTERMATH",19+i,1439),s=begin(q,l,m,c.ordinary.sources[i]),to=731*DAY+2,cut=365*DAY+1;
  const original=canon(s.initial),full=advanceTo(s,s.initial,to),a=advanceTo(s,s.initial,cut),b=advanceTo(s,restore(s,JSON.stringify(a.state)),to),prefix=advanceTo(s,s.initial,history.durationDays*DAY),same=advanceTo(s,a.state,a.state.now);
  partition&&=eq(full.state,b.state)&&eq(full.append,[...a.append,...b.append]);replay&&=eq(full.state,restore(s,JSON.stringify(full.state)));
  appendOnly&&=new Set(full.append.map(r=>r.id)).size===full.append.length&&eq(prefix.append,full.append.slice(0,prefix.append.length))&&!same.append.length&&eq(same.state,a.state);
  hotBound&&=Math.abs(JSON.stringify(full.state).length-JSON.stringify(a.state).length)<512&&!Object.hasOwn(full.state,"history")&&!Object.hasOwn(full.state,"rows");
  unchanged&&=canon(s.initial)===original;
  dates&&=full.append[0].date==="2032-02-29"&&full.append.at(-1).date===dateAt(s,to).date&&full.state.generatedDays===full.append.length+1&&full.append.every((r,j)=>r.vector.d===s.initial.current.d+j+1&&w.validRow(r.vector));
  longRuns.push({layout:l.id,method:m,fixtureStation:c.ordinary.sources[i],elapsedMinutes:to,generatedDays:full.state.generatedDays,appendedDays:full.append.length,finalDate:dateAt(s,to).date,prefix56:prefix.append.length,hotCharacters365:JSON.stringify(a.state).length,hotCharacters731:JSON.stringify(full.state).length});
 }
 ck("two_existing_methods_two_layouts",longRuns.length===4);ck("full_vs_split_restore",partition&&replay);ck("append_prefix_unique",appendOnly);ck("hot_state_no_daily_array",hotBound);ck("no_input_mutation",unchanged);ck("civil_dates_and_leap_day",dates);
 const l=ls[0],q=req(l,"2030-07-15",null,27,600),s=begin(q,l,"block_7","L0-climate-A"),a=advanceTo(s,s.initial,839),b=advanceTo(s,a.state,840),d=advanceTo(s,b.state,900),baseline=advanceTo(s,s.initial,28*DAY);
 ck("within_day_no_redraw_and_single_midnight",!a.append.length&&eq(a.state.generator,s.initial.generator)&&b.append.length===1&&b.append[0].date==="2030-07-16"&&!d.append.length&&eq(d.state.generator,b.state.generator));
 ck("calendar_only_read",(()=>{const old=canon(b.state);return eq(Object.keys(calendarRead(s,b.state)).sort(),["date","elapsedDay","now","season"])&&canon(b.state)===old;})());
 const matrix=[];
 for(const p of profile.worldviewProfiles){
  const e=begin({...q,modeId:"endless",scenarioId:null,worldviewId:p.id},l,"block_7","L0-climate-A"),out=advanceTo(e,e.initial,28*DAY),v=authorityInput(e,out.state);
  matrix.push({id:p.id,regime:v.climateRegime,requirements:v.requirements.length,sameOrdinaryReference:eq(out.append,baseline.append)&&eq(e.initial.current,s.initial.current),sameRoles:eq(e.local.roleBindings,s.local.roleBindings),effectiveWeatherStatus:v.effectiveWeatherStatus,effectiveWeather:v.effectiveWeather,playable:v.playable});
 }
 ck("all_15_candidates_reference_invariant",matrix.length===15&&matrix.every(m=>m.sameOrdinaryReference&&m.sameRoles&&!m.playable&&m.effectiveWeather===null));
 const special=matrix.filter(m=>m.effectiveWeatherStatus==="unapproved_special_profile");
 ck("three_special_regimes_no_fallback",special.length===3&&special.every(m=>["END-LONG-COLD","END-LONG-HEAT","END-DARK-WINTER"].includes(m.id)));
 const cold=begin({...q,modeId:"endless",scenarioId:null,worldviewId:"END-LONG-COLD"},l,"block_7","L0-climate-A");
 ck("summer_date_not_renamed",authorityInput(cold,cold.initial).season==="summer"&&authorityInput(cold,cold.initial).effectiveWeather===null);
 ck("fixed_history_not_endless_deadline",s.local.origin.historyBlob===profile.pins.history.blob&&s.local.origin.fixedDurationCandidateDays===history.durationDays&&cold.local.origin.personalDeadline===null&&!Object.hasOwn(cold.local.origin,"historyBlob"));
 ck("mismatched_mode_method_seed_rejected",fails(()=>advanceTo(cold,s.initial,1))&&fails(()=>advanceTo(begin({...q,seed:28},l,"block_7","L0-climate-A"),s.initial,1))&&fails(()=>advanceTo(begin(q,l,"conditional_knn","L0-climate-A"),s.initial,1)));
 ck("actual_launch_method_station_rejected",fails(()=>begin({...q,researchOnly:false},l,"block_7","L0-climate-A"))&&fails(()=>begin(q,l,"independent","L0-climate-A"))&&fails(()=>begin(q,l,"block_7","real-station")));
 ck("invalid_time_and_batch_rejected",fails(()=>advanceTo(s,b.state,839))&&fails(()=>advanceTo(s,s.initial,1.5))&&fails(()=>advanceTo(s,s.initial,801*DAY)));
 const forged=clone(b.state);forged.current.rh=forged.current.rh===100?99:forged.current.rh+1;forged.generator.last=clone(forged.current);
 ck("replay_rejects_consistent_vector_change",fails(()=>restore(s,JSON.stringify(forged))));
 const missing=clone(b.state),cursor=clone(b.state);missing.generatedDays--;cursor.generator.nextDay++;
 ck("reject_bad_count_cursor",fails(()=>restore(s,JSON.stringify(missing)))&&fails(()=>restore(s,JSON.stringify(cursor))));
 const changed=clone(l);changed.places[0].roleSlots++;
 ck("layout_binding_rejects_changed_content",fails(()=>restore(begin(q,changed,"block_7","L0-climate-A"),JSON.stringify(b.state))));
 const other=begin({...q,seed:31},l,"block_7","L0-climate-A");
 ck("seed_changes_reference_not_history",!eq(advanceTo(other,other.initial,28*DAY).append,baseline.append)&&eq(other.local.origin,s.local.origin));
 return {scope:"actual prior function reuse; ordinary synthetic daily references and fixed calendar only, no actual weather, domain state, hazard or playable world",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,sourcePins:c.pins,longRuns,worldviewComparisons:matrix,boundaries:{start:calendarRead(s,s.initial),before:calendarRead(s,a.state),midnight:calendarRead(s,b.state),after:calendarRead(s,d.state)},playableWorlds:0,actualWeatherCalibrated:false};
}
const raw=Object.fromEntries(Object.entries(c.pins).map(([k,p])=>[k,read(p)]));
const result=study(c,extract(raw));
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)process.exitCode=1;
