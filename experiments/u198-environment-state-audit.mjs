// U198 isolated synthetic research audit. No product runtime or empirical inputs.
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function runAudit(c,prior){
 const checks=[];const ok=(id,x)=>checks.push({id,passed:!!x});
 const throws=(fn)=>{try{fn();return false;}catch{return true;}};
 const clone=o=>JSON.parse(JSON.stringify(o)); const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const names=c.surface.pools;const sum=p=>names.reduce((n,k)=>n+p[k],0);
 const num=x=>typeof x==="number"&&Number.isFinite(x);const qty=x=>Number.isSafeInteger(x)&&x>=0;
 const initial=(scope,p)=>{if(!scope||!p||!names.every(k=>qty(p[k])))throw Error("unknown_or_invalid_pool");return {scope,pools:Object.fromEntries(names.map(k=>[k,p[k]])),in:0,out:0,lastTime:-1,lastOrder:-1,receipts:{}};};
 const event=(id,t,order,kind,amount,scope="runA/cellA")=>({scope,id,t,order,kind,amount,evidence:"authored_synthetic"});
 const step=(s,e)=>{
   if(e.scope!==s.scope||typeof e.id!=="string"||!e.id||!qty(e.t)||!qty(e.order)||!qty(e.amount)||e.amount===0||e.evidence!=="authored_synthetic"||!Object.hasOwn(c.surface.events,e.kind))throw Error("invalid_event");
   const sig=JSON.stringify([e.scope,e.id,e.t,e.order,e.kind,e.amount,e.evidence]);
   if(Object.hasOwn(s.receipts,e.id)){if(s.receipts[e.id]===sig)return clone(s);throw Error("receipt_conflict");}
   if(e.t<s.lastTime||(e.t===s.lastTime&&e.order<=s.lastOrder))throw Error("unordered");
   const [from,to]=c.surface.events[e.kind];if(!names.every(k=>qty(s.pools[k]))||from!==null&&s.pools[from]<e.amount)throw Error("unknown_or_overdrawn");
   const n=clone(s);if(from===null)n.in+=e.amount;else n.pools[from]-=e.amount;if(to===null)n.out+=e.amount;else n.pools[to]+=e.amount;
   if(!qty(n.in)||!qty(n.out)||!names.every(k=>qty(n.pools[k])))throw Error("overflow");
   n.lastTime=e.t;n.lastOrder=e.order;Object.defineProperty(n.receipts,e.id,{value:sig,enumerable:true,writable:true,configurable:true});return n;
 };
 const seq=(s,es)=>es.reduce(step,s);
 const zero={snow:0,surfaceWater:0,ice:0,soilWater:0};
 const base=initial("runA/cellA",zero);
 const es=[event("s1",10,0,"snowfall",12),event("m1",20,0,"melt",5),event("f1",30,0,"freeze",3),event("t1",40,0,"thaw",2),event("r1",40,1,"rain",4),event("i1",50,0,"infiltrate",2),event("d1",60,0,"drain",2),event("e1",70,0,"evaporate",1),event("p1",80,0,"removeSnow",3),event("g1",90,0,"soilDrain",1)];
 const states=es.map((_,i)=>seq(base,es.slice(0,i+1)));const end=states.at(-1);
 ok("prior_three_candidates_unchanged_inactive",equal(c.scope.unchangedProfiles,prior.profiles.map(p=>p.id))&&prior.profiles.every(p=>!p.active&&!p.approved));
 ok("scope_no_activation",c.scope.activeProfiles===0&&c.scope.effectiveWeather===null&&c.scope.P3==="blocked"&&c.scope.P2E==="blocked"&&c.scope.productFreeze===true);
 ok("snowfall_addition",states[0].pools.snow===12&&states[0].in===12);
 ok("no_event_no_implicit_melt",equal(seq(states[0],[]),states[0]));
 ok("melt_transfers_only",states[1].pools.snow===7&&states[1].pools.surfaceWater===5&&sum(states[1].pools)===12);
 ok("freeze_does_not_add_water",states[2].pools.ice===3&&states[2].pools.surfaceWater===2&&sum(states[2].pools)===12);
 ok("thaw_residual_ice",states[3].pools.ice===1&&states[3].pools.surfaceWater===4);
 ok("rain_independent",states[4].pools.surfaceWater===8&&states[4].in===16);
 ok("infiltration_is_transfer",states[5].pools.soilWater===2&&sum(states[5].pools)===16);
 ok("drain_removes_only_surface",states[6].pools.surfaceWater===4&&states[6].out===2);
 ok("explicit_evaporation",states[7].pools.surfaceWater===3&&states[7].out===3);
 ok("snow_removal_not_drinking_stock",states[8].pools.snow===4&&states[8].out===6&&!Object.hasOwn(states[8],"drinkableStock"));
 ok("soil_residual",end.pools.soilWater===1&&end.out===7);
 ok("balance_all_intermediate_states",states.every(s=>sum(s.pools)===sum(base.pools)+s.in-s.out));
 ok("exact_replay_idempotent",equal(step(end,es[0]),end));
 ok("conflicting_replay_rejected",throws(()=>step(end,{...es[0],amount:13})));
 ok("out_of_order_rejected",throws(()=>step(end,event("late",5,0,"rain",1))));
 ok("same_minute_explicit_order_rejected",throws(()=>step(states[3],event("same",40,0,"rain",1))));
 ok("wrong_scope_rejected",throws(()=>step(end,event("other",100,0,"rain",1,"runA/cellB"))));
 ok("overdraw_rejected",throws(()=>step(base,event("bad",1,0,"melt",1))));
 ok("missing_pool_not_zero",throws(()=>initial("runA/cellA",{...zero,ice:null})));
 ok("negative_amount_rejected",throws(()=>step(base,event("bad",1,0,"rain",-1))));
 ok("unknown_weather_daily_not_transfer_evidence",throws(()=>step(base,{...es[0],evidence:"daily_aggregate"})));
 ok("failed_event_no_mutation",equal(base,initial("runA/cellA",zero)));
 ok("partition_and_restore_all_boundaries",Array.from({length:es.length+1},(_,i)=>equal(seq(clone(seq(base,es.slice(0,i))),es.slice(i)),end)).every(Boolean));
 const b=initial("runA/cellB",zero),bEnd=seq(b,[event("s1",10,0,"snowfall",12,"runA/cellB"),event("m1",20,0,"melt",5,"runA/cellB"),event("d1",30,0,"drain",5,"runA/cellB")]);
 ok("same_snow_different_explicit_local_transition",bEnd.pools.snow===7&&bEnd.pools.ice===0&&bEnd.pools.surfaceWater===0&&states[2].pools.ice===3&&states[2].pools.surfaceWater===2);
 ok("scope_replay_identity_separate",bEnd.receipts.s1!==end.receipts.s1);
 function thermal(T,d,inp){
   const {outside,C,H,Qpassive,Qequipment,serviceAvailable,evidence}=inp;
   if(![T,d,outside,C,H,Qpassive,Qequipment].every(num)||d<0||C<=0||H<=0||typeof serviceAvailable!=="boolean"||evidence!=="authored_synthetic"||(!serviceAvailable&&Qequipment!==0))throw Error("unadmitted_thermal_input");
   const equilibrium=outside+(Qpassive+Qequipment)/H;return equilibrium+(T-equilibrium)*Math.exp(-H*d/C);
 }
 const envelope={outside:-10,C:8,H:1,Qpassive:0,Qequipment:0,serviceAvailable:false,evidence:"authored_synthetic"};
 const damaged={...envelope,C:2};
 const intactT=thermal(18,4,envelope),damagedT=thermal(18,4,damaged);
 ok("thermal_lag_not_equal_to_outside",intactT>-10&&intactT<18);
 ok("smaller_time_constant_faster_change",damagedT<intactT&&damagedT>-10);
 ok("thermal_partition_replay",Math.abs(thermal(thermal(18,1,envelope),3,envelope)-intactT)<1e-12);
 ok("thermal_zero_duration",Math.abs(thermal(18,0,envelope)-18)<1e-12);
 ok("thermal_unknown_state_rejected",throws(()=>thermal(null,4,envelope)));
 ok("thermal_invalid_parameters_rejected",throws(()=>thermal(18,4,{...envelope,C:0}))&&throws(()=>thermal(18,4,{...envelope,H:0})));
 ok("thermal_no_equipment_without_service",throws(()=>thermal(18,4,{...envelope,Qequipment:3})));
 ok("thermal_explicit_passive_gain_separate",thermal(18,4,{...envelope,Qpassive:3})>intactT);
 ok("thermal_changed_inputs_split",Math.abs(thermal(thermal(18,2,envelope),2,{...envelope,outside:0})-thermal(18,4,envelope))>1);
 function light(astronomy,sky,scene,artificial){
   if(typeof astronomy!=="boolean"||![sky,scene].every(x=>num(x)&&x>=0&&x<=1)||typeof artificial!=="boolean")return null;
   return {astronomicalDaylight:astronomy,relativeDaylightPotential:(astronomy?1:0)*sky*scene,artificialAvailable:artificial};
 }
 ok("daylight_transmission_separate_from_duration",light(true,.2,1,false).relativeDaylightPotential<light(true,1,1,false).relativeDaylightPotential&&light(true,.2,1,false).astronomicalDaylight===true);
 ok("night_lamp_independent",light(false,1,1,true).relativeDaylightPotential===0&&light(false,1,1,true).artificialAvailable);
 ok("missing_attenuation_not_assumed_clear",light(true,null,1,false)===null);
 ok("artificial_unavailable_not_implied_by_daylight",light(true,1,1,false).artificialAvailable===false);
 ok("invalid_transmission_rejected",light(true,1.2,1,false)===null);
 ok("no_energy_or_health_output",!Object.hasOwn(light(true,1,1,true),"solarPower")&&!Object.hasOwn(end,"health"));
 return {study:"U198",status:"isolated_synthetic_conservation_ordering_thermal_and_light_audit_not_calibration",passed:checks.filter(x=>x.passed).length,total:checks.length,checks,fixture:{surface:{initial:base.pools,input:end.in,output:end.out,final:end.pools,totalRemaining:sum(end.pools),intermediate:states.map((s,i)=>({event:es[i].kind,pools:s.pools,in:s.in,out:s.out})),partitionBoundaries:es.length+1},thermal:{initialC:18,outsideC:-10,hours:4,slowZoneTimeConstantHours:8,fastZoneTimeConstantHours:2,slowZoneEndC:+intactT.toFixed(3),fastZoneEndC:+damagedT.toFixed(3),units:"illustrative only; not actual building parameters"},light:{clear:light(true,1,1,false),dim:light(true,.2,1,false),nightLamp:light(false,1,1,true)}},newObservationRows:0,newGameWorlds:0,nativeExecuted:false,approved:false};
}
const c=read('docs/research-data/surface-light-indoor-environment-contract-v0.1-2026-12-03.json'); const result=runAudit(c,read(c.pins[0].path));
if(JSON.stringify(result)!==JSON.stringify(read('docs/research-data/surface-light-indoor-environment-results-v0.1-2026-12-03.json'))||result.passed!==result.total){console.error(JSON.stringify(result,null,2));process.exitCode=1;}else console.log(JSON.stringify(result,null,2));
