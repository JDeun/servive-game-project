// U48 research-only; all units and timelines are fictional.
function audit(){
 const checks=[]; const check=(ok,id)=>{if(!ok)throw Error(id);checks.push(id)};
 function support({people=4,sleep=6,water=4,sanitation=4,heat=4,access=4}={}){
  const demands={sleep:people,water:people,sanitation:people,heat:people};
  const supply={sleep,water,sanitation,heat};
  const fulfilled=Object.fromEntries(Object.entries(supply).map(([k,v])=>[k,Math.min(v,access,people)]));
  const unmet=Object.fromEntries(Object.entries(demands).map(([k,v])=>[k,v-fulfilled[k]]));
  return {people,access,supply,fulfilled,unmet};
 }
 const shelters={working:support(),waterShort:support({water:2}),crowded:support({people:6,access:6}),restricted:support({access:2}),cold:support({heat:0})};
 check(shelters.working.unmet.water===0&&shelters.working.fulfilled.sleep===4,"available space and services can meet four authored needs");
 check(shelters.waterShort.unmet.water===2&&shelters.waterShort.unmet.sleep===0,"same beds, fewer water services");
 check(shelters.crowded.unmet.sleep===0&&shelters.crowded.unmet.sanitation===2,"all beds occupied does not imply adequate service");
 check(shelters.restricted.fulfilled.sleep===2&&shelters.restricted.supply.sleep===6,"access distinct from nominal physical space");
 check(shelters.cold.unmet.heat===4&&shelters.cold.unmet.water===0,"one service can fail while another works");
 check(Object.values(shelters).every(s=>Object.keys(s.supply).every(k=>s.fulfilled[k]+s.unmet[k]===s.people&&s.fulfilled[k]<=s.supply[k])),"per-service demand and allocation partition");

 // Abstract load tokens and cargo-space units are intentionally not real weight/volume/safety ratings.
 const items={W:{load:2,space:2},M:{load:1,space:1},K:{load:1,space:1},F:{load:3,space:3},L:{load:2,space:2,installed:true}};
 const vehicle={seats:3,payload:12,space:6,energy:5};
 const actors={P:{load:3,carry:2,consent:true},C:{load:3,carry:1,consent:true},D:{load:3,carry:2,consent:false}};
 function fit(passengers,cargo,v=vehicle){
  const ppl=passengers.reduce((n,id)=>n+actors[id].load,0);
  const load=cargo.reduce((n,id)=>n+items[id].load,0);
  const space=cargo.reduce((n,id)=>n+items[id].space,0);
  const reasons=[];
  if(new Set(passengers).size!==passengers.length||new Set(cargo).size!==cargo.length)reasons.push("duplicate");
  if(passengers.length>v.seats)reasons.push("seats");
  if(ppl+load>v.payload)reasons.push("load");
  if(space>v.space)reasons.push("space");
  if(cargo.some(id=>items[id].installed))reasons.push("installed");
  return {eligible:!reasons.length,passengers,cargo,peopleLoad:ppl,cargoLoad:load,cargoSpace:space,reasons};
 }
 const loads={two:fit(["P","C"],["W","M","K"]),three:fit(["P","C","D"],["W","M","K"]),space:fit(["P"],["W","F"],{...vehicle,space:4}),installed:fit(["P","C"],["L"]),seat:fit(["P","C","D"],[],{...vehicle,seats:2}),duplicate:fit(["P"],["M","M"])};
 check(loads.two.eligible&&loads.two.peopleLoad+loads.two.cargoLoad===10,"two occupants and assigned cargo fit authored limits");
 check(!loads.three.eligible&&loads.three.reasons.includes("load"),"adding a passenger can reduce remaining cargo allowance");
 check(!loads.space.eligible&&loads.space.reasons.includes("space")&&!loads.space.reasons.includes("load"),"cargo space can bind independently of load");
 check(!loads.seat.eligible&&loads.seat.reasons.includes("seats")&&!loads.seat.reasons.includes("load"),"seat count independently constrains");
 check(!loads.installed.eligible&&loads.installed.reasons.includes("installed"),"installed asset cannot be loaded without separate removal action");
 check(!loads.duplicate.eligible,"same instance cannot be loaded twice");
 const routes={H_Q:{car:{time:20,energy:3},walk:{time:45,energy:0}},Q_B:{car:{time:15,energy:2},walk:{time:30,energy:0}}};
 function trip({broken=false,admission=2,thirdConsent=false,initialEnergy=5}={}){
  let time=0,energy=initialEnergy,vehicleAt="H",working=true;
  const people={P:"H",C:"H",D:"H"};
  const assets={W:"H",M:"H",K:"H",F:"H",L:"H-installed"};
  const history=[];
  function snap(event){history.push({event,time,energy,vehicleAt,working,people:{...people},assets:{...assets}})}
  const invited=["P","C","D"].filter(id=>id==="D"?thirdConsent:actors[id].consent);
  const boarding=fit(invited,["W","M","K"]);
  if(!boarding.eligible){snap("loading-rejected");return {time,energy,vehicleAt,working,people,assets,history,boarding,admitted:[]}}
  invited.forEach(id=>people[id]="car");
  ["W","M","K"].forEach(id=>assets[id]="car");
  time+=5;snap("load-and-board");
  for(const [a,b,key] of [["H","Q","H_Q"],["Q","B","Q_B"]]){
   const leg=routes[key].car;
   if(working&&energy>=leg.energy){
    energy-=leg.energy;time+=leg.time;vehicleAt=b;snap("car-arrive-"+b);
    if(b==="Q"&&broken){working=false;snap("authored-failure-at-Q")}
   }else{
    // Fallback only defined from Q in this test. Failure at H means no onward movement.
    if(a!=="Q"){snap("insufficient-energy-at-H");return {time,energy,vehicleAt,working,people,assets,history,boarding,admitted:[]}}
    if(assets.M!=="car"||assets.K!=="car"||items.M.load+items.K.load>actors.P.carry)throw Error("bad carry");
    invited.forEach(id=>people[id]="Q");
    assets.M="P";assets.K="P";time+=5;snap("unload-selected-at-Q");
    time+=routes[key].walk.time;
    invited.forEach(id=>people[id]="B-exterior");
    snap("walk-arrive-B");break;
   }
  }
  if(vehicleAt==="B"){invited.forEach(id=>people[id]="B-exterior");time+=2;snap("alight-B")}
  const admitted=invited.slice(0,admission);
  admitted.forEach(id=>people[id]="B-shelter");
  time+=5;snap("separate-admission");
  return {time,energy,vehicleAt,working,people,assets,history,boarding,admitted};
 }
 const trips={normal:trip(),broken:trip({broken:true}),onePlace:trip({admission:1}),none:trip({admission:0}),thirdConsent:trip({thirdConsent:true}),lowEnergy:trip({initialEnergy:2}),secondLegEnergy:trip({initialEnergy:4})};
 check(trips.normal.time===47&&trips.normal.vehicleAt==="B"&&trips.normal.energy===0,"normal vehicle itinerary consumes time and energy");
 check(trips.normal.people.D==="H"&&trips.normal.people.P==="B-shelter","autonomous companion refusal preserved");
 check(trips.normal.assets.F==="H"&&trips.normal.assets.L==="H-installed"&&trips.normal.assets.W==="car","arrival does not move left-behind or parked cargo into shelter");
 check(trips.broken.time===65&&trips.broken.vehicleAt==="Q"&&trips.broken.energy===2&&!trips.broken.working,"failure at defined waypoint changes mode and retains spent costs");
 check(trips.broken.assets.W==="car"&&trips.broken.assets.M==="P"&&trips.broken.assets.K==="P","only explicitly unloaded items follow actor");
 check(trips.onePlace.admitted.length===1&&trips.onePlace.people.C==="B-exterior"&&trips.onePlace.vehicleAt==="B","arrival and admission separated; other person not auto-admitted");
 check(trips.none.admitted.length===0&&trips.none.people.P==="B-exterior","physical arrival is not settlement");
 check(trips.thirdConsent.time===0&&!trips.thirdConsent.boarding.eligible&&trips.thirdConsent.people.D==="H","agreement alone does not remove cargo/load constraint");
 check(trips.lowEnergy.vehicleAt==="H"&&trips.lowEnergy.energy===2&&trips.lowEnergy.people.P==="car","untraversed leg does not consume energy or grant arrival");
 check(trips.secondLegEnergy.vehicleAt==="Q"&&trips.secondLegEnergy.energy===1&&trips.secondLegEnergy.assets.W==="car","insufficient next-leg energy can require mode switch");
 check(Object.values(trips).every(t=>Object.keys(t.assets).sort().join(",")==="F,K,L,M,W"&&Object.values(t.assets).every(x=>["H","H-installed","car","P"].includes(x))),"every defined asset retains exactly one location reference");
 check(Object.values(trips).every(t=>t.history.every((h,i)=>h.energy>=0&&(i===0||h.time>=t.history[i-1].time&&h.energy<=t.history[i-1].energy))),"elapsed time monotone and no free refueling");
 return {version:"U48-shelter-mobility-relocation-v0.1",limits:"Hand-authored abstract support units, loads, space, times and routes. No real occupancy, safe vehicle limits, physiological rates, traffic, probabilities, product execution or human observations. No complete pathfinding/packing/clinical/engineering model.",checks,shelters,items,vehicle,actors,loads,routes,trips};
}
console.log(JSON.stringify(audit(),null,2));
