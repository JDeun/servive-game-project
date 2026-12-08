// Isolated fictional design checks, no game runtime imports.
import {readFileSync} from "node:fs";
function audit(L){
 const check={};
 const selected=new Map(L.rows.map(x=>[x.typedKey.split("/")[1],x.values]));
 const meal=selected.get("prepared-food.meal"),Q=10080,step=168;
 function decay(q,minutes,cold){return Math.max(0,q-minutes*(cold?meal.quality.coldPointsPerHour:meal.quality.ordinaryPointsPerHour)*step)}
 const initial=1000*Q,normal=decay(initial,1440,true),off=decay(initial,1440,false),outage=decay(decay(initial,720,true),720,false),restored=decay(outage,720,true);
 check.coldVsOff=normal===808*Q&&off===40*Q;
 check.restoreNoReset=outage===424*Q&&restored===328*Q&&restored<outage;
 check.partition=decay(initial,120,true)===decay(decay(initial,60,true),60,true);
 check.qualityClamp=decay(initial,3000,false)===0;
 check.rawAndWaterConserve=L.recipes.every(x=>x.rawG+x.waterMl===x.outputG&&x.waterMl===x.hydrationMl);
 check.energyConserve=L.recipes.every(x=>{let a=selected.get(x.rawId);return a.gameKcalPotential*x.rawG===x.gameKcal*a.nominalContentG});
 check.vesselGuard=L.recipes.every(x=>x.occupiedMl<=selected.get("cookware.vessel").capacityMl);
 check.singlePurpose=L.recipes.every(x=>x.totalMinutes>0&&!Object.keys(x).some(k=>/prepMinutes|workMinutes|verifyMinutes|finishMinutes/.test(k)));
 check.fuelMass=selected.get("cooking-energy.fuel").shellMassG+selected.get("cooking-energy.fuel").contentMassPerQuantumG*selected.get("cooking-energy.fuel").capacityQuanta===selected.get("cooking-energy.fuel").fullMassG;
 let raw=980,water=1000,fuel=4,wip=null,output=null,seen=new Set(),elapsed=0;const R=L.recipes[0];
 function start(id){if(seen.has(id)||wip||output||raw<R.rawG||water<R.waterMl||fuel<R.fuelQuanta)return false;seen.add(id);raw-=R.rawG;water-=R.waterMl;fuel-=R.fuelQuanta;wip={g:R.outputG,remaining:R.totalMinutes,ready:false};return true}
 function advance(n){if(!wip||output)return false;let t=Math.min(n,wip.remaining);wip.remaining-=t;elapsed+=t;return true}
 function complete(){if(!wip||wip.remaining||output)return false;output={g:wip.g,ready:true};wip=null;return true}
 check.startOnce=start("a")&&!start("a")&&raw+water+wip.g===1980&&fuel===2&&!output;
 advance(4);check.partialNoOutput=!complete()&&wip.remaining===6&&fuel===2&&raw+water+wip.g===1980;
 const cost=Math.ceil(wip.remaining/5);fuel-=cost;advance(6);check.resumeConserve=complete()&&!complete()&&fuel===0&&elapsed===10&&raw+water+output.g===1980;
 const o=selected.get("hand-tool.can-opener"),policy=L.scope.openingPolicy;
 check.noMicroOpening=policy.separateOpeningAction===false&&policy.prepareWorkVerify===false&&policy.separateOpeningTime===false&&policy.toolWearCounter===false&&o.openingDurations===null&&o.wearCounter===null&&o.standaloneAction===false;
 check.tankMass=selected.get("water-container.tank").fullMassG===selected.get("water-container.tank").bodyMassG+selected.get("water-container.tank").capacityMl;
 check.beverage=L.beverage.status==="registration_candidate_not_registered"&&L.beverage.newDefinitionsIfApproved===2&&!L.beverage.approved;
 if(Object.values(check).some(v=>!v))throw Error(JSON.stringify(check));
 return {checks:check,quality:{normal:normal/Q,off:off/Q,outage:outage/Q,restored:restored/Q},scope:"isolated arithmetic and simplified action conservation, not actual game/runtime or food safety"};
}
const L=JSON.parse(readFileSync(new URL("../docs/research-data/household-food-preparation-selection-v0.1-2026-12-08.json",import.meta.url),"utf8"));
console.log(JSON.stringify(audit(L),null,2));
