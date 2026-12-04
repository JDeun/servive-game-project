// U224 bounded synthetic audit; not product implementation.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
function audit(d,s){
 const out=[],C=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(C).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+C(x[k])).join(",")+"}",copy=x=>JSON.parse(JSON.stringify(x)),eq=(id,a,b)=>{const pass=C(a)===C(b);out.push({id,actual:a,expected:b,pass});if(!pass)throw Error(id+" "+C(a)+" != "+C(b));},need=(v,m)=>{if(!v)throw Error(m)},ids=new Set(s.u221.rows.map(x=>x.id)),idOf=x=>x.definition?.id||x.definitionId||x.id;
 eq("37_prior",ids.size,37);eq("all_routes",new Set(d.routes.map(x=>x.technique)).size,37);eq("routes_unchanged",d.routes.every(x=>s.u221.rows.some(y=>y.id===x.technique&&y.status===x.prior)),true);
 eq("ten_contracts",d.contracts.length,10);eq("unique_techniques",new Set(d.contracts.map(x=>x.technique)).size,10);
 eq("catalogue_refs",d.contracts.every(x=>ids.has(x.technique)&&x.items.every(p=>idOf(s.profiles.profiles[+p.pointer.split("/")[2]])===p.id)&&x.services.every(p=>s.u216.services[+p.pointer.split("/")[2]].id===p.id)),true);
 eq("evidence_refs",d.contracts.every(x=>x.evidence.every(id=>d.references.some(r=>r.id===id))),true);
 eq("no_approved_or_numeric_outcomes",d.contracts.every(x=>!x.approved&&!x.enabled&&x.actualTime===null&&x.actualCost===null&&x.actualProbability===null&&x.actualOutcome===null),true);
 eq("deferred_care",d.contracts.find(x=>x.id==="U224.care").disposition,"deferred_clinical_plan");
 eq("excluded_fish",d.routes.find(x=>x.technique==="food_acq.fish").disposition,"excluded_D24");eq("water_guard",s.u220.methods.find(x=>x.id==="U220.boil").supported,["ordinary_microbial_A"]);
 eq("tent_places",s.u213.contracts.tent.sleepingPlaces,2);eq("care_plan_deferred",s.u214.contracts.care.taskPlans.every(x=>!x.enabled),true);
 eq("prior_knowledge_boundary",s.u223.researchId,"U223");eq("prior_debrief",s.u222.researchId,"U222");
 const initial={run:"R",revision:0,time:0,inputs:{energy:3,soap:2},heat:false,thermalHistory:[],garment:{id:"coat",wet:"wet"},rain:true,zone:"usable",tent:{id:"tent",deployed:true,places:s.u213.contracts.tent.sleepingPlaces,occupants:[]},food:{id:"food",quality:"lost",prep:"raw",holds:["prior-hazard"],amount:2},cold:false,water:{purposeAllowed:false,holds:["all_use"]},path:{observed:"open",actual:"blocked"},health:"unchanged",signals:[],receipts:{},log:[]};
 function publicView(a){return {run:a.run,path:a.path.observed,garment:a.garment.wet,clock:a.time,observed:[]}}
 function apply(a,c){
   need(c.run===a.run,"wrong run");const fp=C(c);if(Object.hasOwn(a.receipts,c.id)){need(a.receipts[c.id].fp===fp,"conflict");return {state:a,receipt:a.receipts[c.id]}}
   need(c.rev===a.revision,"stale");const b=copy(a);let outcome="completed";
   switch(c.op){
    case "heat":need(b.inputs.energy>0,"no input");need(c.context==="supported_fixture","unselected context");b.inputs.energy--;b.heat=true;b.thermalHistory.push("support");break;
    case "rainEnd":b.rain=false;break;
    case "dry":need(c.garment===b.garment.id&&b.zone==="usable"&&c.completed&&c.selected,"drying precondition");b.garment.wet="dry";break;
    case "occupy":need(b.zone==="usable"&&b.tent.deployed&&!b.tent.occupants.includes(c.actor)&&b.tent.occupants.length<b.tent.places,"occupancy");b.tent.occupants.push(c.actor);break;
    case "pack":need(!b.tent.occupants.length,"occupied");b.tent.deployed=false;break;
    case "restoreCold":need(c.power===true,"power");b.cold=true;break;
    case "cook":need(c.compatible===true&&b.food.amount>0&&b.inputs.energy>0,"cook prerequisites");b.inputs.energy--;b.food.prep="prepared_fixture";break;
    case "wash":need(b.water.purposeAllowed&&!b.water.holds.length&&b.inputs.soap>0,"use not authorized");b.inputs.soap--;break;
    case "care":need(false,"clinical plan deferred");break;
    case "move":if(b.path.actual!=="open")outcome="attempt_unavailable";else outcome="arrived_fixture";break;
    case "signal":need(b.inputs.energy>0,"no input");b.inputs.energy--;b.signals.push({id:c.id,emitted:true,received:false,assistance:false});break;
    case "receive":{const x=b.signals.find(z=>z.id===c.signal);need(x&&!x.received&&c.authoredReceipt,"receipt");x.received=true;break}
    case "rest":need(b.zone==="usable"&&c.placeAvailable===true,"rest place");outcome="rest_opportunity";break;
    default:throw Error("unsupported");
   }
   // Unit costs are intentionally synthetic and not minute or clinical/physical parameters.
   b.time+=["rainEnd","restoreCold","receive"].includes(c.op)?0:1;b.revision++;const receipt={fp,outcome,revision:b.revision};b.receipts[c.id]=receipt;b.log.push(copy(c));return {state:b,receipt}
 }
 let a=copy(initial);const step=(id,op,args={})=>{const c={id,op,run:a.run,rev:a.revision,...args};const r=apply(a,c);a=r.state;return {c,r}};const reject=(id,op,args,error)=>{let msg=null;const before=C(a);try{apply(a,{id,op,run:a.run,rev:a.revision,...args})}catch(e){msg=e.message}eq(id,[msg,C(a)===before],[error,true])};
 eq("hidden_route_not_public",publicView(initial),publicView({...initial,path:{...initial.path,actual:"open"}}));
 reject("heat_unsupported","heat",{context:"unselected"},"unselected context");const h=step("h","heat",{context:"supported_fixture"});eq("heat_finite_and_no_medical",[a.heat,a.inputs.energy,a.health],[true,2,"unchanged"]);eq("repeat_heat_noop",apply(a,h.c).state,a);
 reject("same_id_conflict","heat",{...h.c,context:"different"},"conflict");
 step("rain","rainEnd");eq("rain_end_not_dry",[a.rain,a.garment.wet],[false,"wet"]);reject("unfinished_dry","dry",{garment:"coat",selected:true,completed:false},"drying precondition");step("dry","dry",{garment:"coat",selected:true,completed:true});eq("dry_same_asset",a.garment,{id:"coat",wet:"dry"});
 step("p1","occupy",{actor:"a"});step("p2","occupy",{actor:"b"});reject("third_occupant","occupy",{actor:"c"},"occupancy");reject("pack_occupied","pack",{},"occupied");eq("no_auto_heal_shelter",a.health,"unchanged");
 step("cold","restoreCold",{power:true});eq("cold_not_undo_loss",[a.cold,a.food.quality],[true,"lost"]);step("cook","cook",{compatible:true});eq("cook_no_generic_clear",[a.food.prep,a.food.quality,a.food.holds,a.food.amount,a.inputs.energy],["prepared_fixture","lost",["prior-hazard"],2,1]);
 reject("water_use_hold","wash",{},"use not authorized");eq("soap_not_consumed",a.inputs.soap,2);
 reject("care_not_activated","care",{},"clinical plan deferred");
 const m=step("move","move");eq("actual_route_recheck",m.r.receipt.outcome,"attempt_unavailable");eq("map_not_automatically_corrected",a.path.observed,"open");
 step("signal","signal");eq("emit_not_receive",[a.inputs.energy,a.signals[0]],[0,{id:"signal",emitted:true,received:false,assistance:false}]);reject("empty_power","signal",{},"no input");step("received","receive",{signal:"signal",authoredReceipt:true});eq("receipt_not_rescue",[a.signals[0].received,a.signals[0].assistance],[true,false]);
 step("rest","rest",{placeAvailable:true});eq("rest_not_heal",a.health,"unchanged");reject("stale_new","rest",{rev:0,placeAvailable:true},"stale");reject("old_run","rest",{run:"prior",placeAvailable:true},"wrong run");
 let replay=copy(initial);for(const c of a.log)replay=apply(replay,c).state;eq("replay",replay,a);eq("no_debrief_in_public",Object.hasOwn(publicView(a),"hint"),false);eq("finite_resources",a.inputs.energy>=0&&a.inputs.soap>=0,true);
 return out;
}
const d=JSON.parse(fs.readFileSync("docs/research-data/u224-representative-survival-technique-contracts-v0.1-2026-12-04.json",'utf8'));const s={};for(const p of d.pins){const b=fs.readFileSync(p.path);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),p.gitBlob,p.path);s[p.key]=JSON.parse(b);}assert.deepEqual(audit(d,s),d.validation.results);console.log('U224 '+d.validation.passed+'/'+d.validation.checks+' bounded comparisons');
