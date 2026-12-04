// U218 bounded review only. Run from repository root with Node 22.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
function build(s,pins,base){
 const must=(v,msg)=>{if(!v)throw Error(msg)};
 const {u212,u214,u215,u216,parent}=s,{T03,T06,kit,power}=u214.contracts;
 must(T03.part.id==="parts.specific"&&T06.newPart.id===T03.part.id&&T03.part.massG===30&&T06.coverMassG===20&&T03.bodyMassG+T03.part.massG===T03.assembledComparisonMassG&&T06.shellMassG+T06.coverMassG===T06.referenceDeviceBodyG,"component lineage");
 must(kit.innerGrid.join(",")==="2,1"&&kit.childCandidates.length===2&&kit.childCandidates.reduce((n,c)=>n+c.massG,kit.shellMassG)===kit.comparisonTotalMassG,"kit lineage");
 must(u212.energy.subunitsPerUnit===30&&parent.unitPolicy.implicitConversions===false&&parent.approved===false,"unit lineage");
 must(u215.relations.layout.states.rear_fold.cargoCells===14&&u215.relations.layout.states.parked_rest.restCells===6&&u216.selected[0].capacity===2,"layout lineage");
 const v=(id,definition,host,slot,massG,source)=>({id,definition,version:1,host,slot,massG,source,approved:false,enabled:false});
 const components=[v("U218.component.box-tab.A.v1","parts.specific","storage-box.box","closure_tab",T03.part.massG,{key:"u214",pointer:"/contracts/T03/part"}),v("U218.component.flashlight-cover.A.v1","parts.specific","light.flashlight","external_cover",T06.coverMassG,{key:"u214",pointer:"/contracts/T06/newPart"})];
 const unit=(resource,unit,quantaPerUnit)=>({resource,unit,quantaPerUnit,version:1});
 const pm=Object.entries(u212.energy.modes).map(([name,m])=>({id:"U212."+name,quantity:unit(m.resourceType,"abstract_portable_energy_unit",30),capacityQuanta:m.capacityUnits*30,costQuantaPerMinute:m.costSubunitsPerMinute,source:{key:"u212",pointer:"/energy/modes/"+name}}));
 for(const [i,m] of power.newModes.entries())pm.push({id:m.id,quantity:unit(m.resource,"abstract_portable_energy_unit",30),capacityQuanta:m.capacityUnits*30,costQuantaPerMinute:m.costSubunitsPerMinute,source:{key:"u214",pointer:"/contracts/power/newModes/"+i}});
 const vm=u215.configs.flatMap((c,i)=>c.propulsion?.resource?[{id:c.id,quantity:unit(c.propulsion.resource,c.propulsion.unit,1),capacityQuanta:c.propulsion.capacity,costQuantaPerMinute:c.propulsion.costPerMinute,source:{key:"u215",pointer:"/configs/"+i+"/propulsion"}}]:[]);
 const modes=[...pm,...vm];
 must(new Set(modes.map(m=>m.id)).size===modes.length&&modes.every(m=>Number.isSafeInteger(m.capacityQuanta)&&Number.isSafeInteger(m.costQuantaPerMinute)&&m.costQuantaPerMinute>0),"mode bounds");
 const cells=(x,y,w,h)=>Array.from({length:w*h},(_,i)=>`${x+i%w},${y+Math.floor(i/w)}`);
 const rear=cells(4,0,3,2),cargo=cells(0,0,4,2),all=[...cargo,...rear];
 const layout={kit:{grid:kit.innerGrid,allowed:cells(0,0,2,1),children:kit.childCandidates.map(c=>({definition:c.id,position:c.position,grid:c.grid,massG:c.massG})),shellMassG:kit.shellMassG},vehicle:{configuration:u215.relations.layout.config,compartmentGrid:[7,2],states:{passenger:{cargo,rest:[],seats:{driver:[],front:[],rear1:rear.filter((_,i)=>i<3),rear2:rear.filter((_,i)=>i>=3)}},rear_fold:{cargo:all,rest:[],seats:{driver:[],front:[]}},parked_rest:{cargo,rest:rear,seats:{}}},restFootprint:rear,loadingAccess:"actual_open_access_required",massLimits:"U215 original independent cargo/payload checks retained; not tested by cell checker"},facility:{source:u216.selected[0].id,grid:[2,2],storage:cells(0,0,2,2),restSlots:{rest1:cells(0,0,2,1),rest2:cells(0,1,2,1)},binding:"one selected fictional service pool only; not generic facility geometry or real site"}};
 return {schemaVersion:"0.1",researchId:"U218",basisCommit:base,approved:false,enabled:false,status:"bounded_review_candidates_not_frozen",pins,components,componentPolicy:{genericPackageMassG:250,genericPackageUnpacking:"deferred",actualAssetIds:null,exactVersionRequired:true,sourceIdentityPreserved:true},modes,quantityPolicy:{integerQuanta:true,conversion:"none",modeIsSeparateFromLedgerType:true,physicalUnits:false,actualBalances:null,sourceModeBindingRequired:true},layout,layoutPolicy:{cellsAreAbstract:true,rotation:"explicit_only",spaceNamespace:"per actual container or compartment or pool",claims:"actual unique asset/actor ID and reservation; same space may not be allocated twice; layout switch validates all surviving placements without auto move/eviction",actualInstances:null,actualPlacement:"P3",runtimeAtomicity:"P4/P5"},gaps:{G01:"selected component contracts authored; generic unpacking and actual instances deferred",G02:"selected exact typed scales authored; conversion, unsupported modes and runtime ledgers deferred",G03:"selected abstract occupancy authored; actual placement, mass/payload, entrances and persistence deferred",G04:"blocking",G05:"blocking",G06:"blocking",G07:"blocking"},preservation:{canonicalDefinitions:443,legacyRules:31,legacyCells:1119,productDevelopment:"frozen_U21",physicalDDL:"not_approved",P3:"blocked"}};
}
function validate(p){
 const results=[];const check=(id,actual,expected)=>{const pass=JSON.stringify(actual)===JSON.stringify(expected);results.push({id,actual,expected,pass});if(!pass)throw Error(id+" "+JSON.stringify(actual)+" != "+JSON.stringify(expected))};
 const [tab,cover]=p.components;
 function compatible(a,host,slot){return !!p.components.find(c=>a?.configuration===c.id&&a.version===c.version&&a.massG===c.massG&&a.definition===c.definition&&c.host===host&&c.slot===slot&&typeof a.id==="string"&&a.id.length>0&&typeof a.origin==="string"&&a.origin.length>0)}
 const asset=(c,id)=>({id,origin:"origin:"+id,configuration:c.id,version:c.version,massG:c.massG,definition:c.definition});
 function swap(state,oldA,newA,destination){if(!oldA||!newA||oldA.id===newA.id||!compatible(oldA,"light.flashlight","external_cover")||!compatible(newA,"light.flashlight","external_cover")||state.attached!==oldA.id||state.free!==newA.id||!destination?.accessible||destination.occupied||!destination.reserved)return {ok:false,state};return {ok:true,state:{attached:newA.id,free:null,destination:oldA.id,originOld:oldA.origin,originNew:newA.origin}}}
 check("C01_exact_tab",compatible(asset(tab,"a"),"storage-box.box","closure_tab"),true);
 check("C02_exact_cover",compatible(asset(cover,"b"),"light.flashlight","external_cover"),true);
 check("C03_cross_variant",compatible(asset(tab,"a"),"light.flashlight","external_cover"),false);
 check("C04_generic_package",compatible({id:"p",origin:"p",definition:"parts.specific",massG:250},"light.flashlight","external_cover"),false);
 check("C05_wrong_version",compatible({...asset(cover,"b"),version:2},"light.flashlight","external_cover"),false);
 check("C06_wrong_mass",compatible({...asset(cover,"b"),massG:30},"light.flashlight","external_cover"),false);
 check("C07_missing_origin",compatible({...asset(cover,"b"),origin:null},"light.flashlight","external_cover"),false);
 const a=asset(cover,"old"),b=asset(cover,"new"),st={attached:a.id,free:b.id},dest={accessible:true,occupied:false,reserved:true};
 check("C08_swap",swap(st,a,b,dest),{ok:true,state:{attached:"new",free:null,destination:"old",originOld:"origin:old",originNew:"origin:new"}});
 check("C09_block_no_destination",swap(st,a,b,{...dest,reserved:false}),{ok:false,state:st});
 check("C10_duplicate_asset",swap(st,a,a,dest),{ok:false,state:st});
 const same=(a,b)=>a&&b&&["resource","unit","quantaPerUnit","version"].every(k=>a[k]===b[k]);
 function debit(ledger,modeId,minutes){const m=p.modes.find(x=>x.id===modeId);if(!m||!same(ledger.quantity,m.quantity)||!ledger.boundModeIds?.includes(modeId)||!Number.isSafeInteger(ledger.balance)||ledger.balance<0||!Number.isSafeInteger(minutes)||minutes<=0)return null;const cost=minutes*m.costQuantaPerMinute;if(!Number.isSafeInteger(cost)||cost>ledger.balance)return null;return {...ledger,balance:ledger.balance-cost}}
 for(const m of p.modes){const ledger={quantity:m.quantity,balance:m.capacityQuanta,boundModeIds:[m.id]};check("Q_exact_"+m.id,debit(ledger,m.id,1)?.balance,m.capacityQuanta-m.costQuantaPerMinute);check("Q_insufficient_"+m.id,debit({...ledger,balance:m.costQuantaPerMinute-1},m.id,1),null)}
 const lamp=p.modes.find(x=>x.id==="U212.lamp"),radio=p.modes.find(x=>x.id==="U214-receiver-A"),phone=p.modes.find(x=>x.id==="U212.phone"),bev=p.modes.find(x=>x.id==="U215.configuration.microcar-bev.A"),assist=p.modes.find(x=>x.id==="U215.configuration.bicycle-assist.A");
 const l={quantity:lamp.quantity,balance:120,boundModeIds:[lamp.id,radio.id]};
 check("Q01_two_modes_one_type",debit(debit(l,lamp.id,1),radio.id,1).balance,117);
 check("Q02_wrong_kind",debit({...l,boundModeIds:[phone.id]},phone.id,1),null);
 check("Q03_scale_mismatch",debit({...l,quantity:{...l.quantity,quantaPerUnit:1}},lamp.id,1),null);
 check("Q04_unit_mismatch",debit({...l,quantity:{...l.quantity,unit:"Wh"}},lamp.id,1),null);
 check("Q05_fractional_time",debit(l,lamp.id,.5),null);
 check("Q06_unbound_mode",debit({...l,boundModeIds:[lamp.id]},radio.id,1),null);
 check("Q07_traction_not_assist",debit({quantity:bev.quantity,balance:40,boundModeIds:[assist.id]},assist.id,1),null);
 check("Q08_negative_balance",debit({...l,balance:-1},lamp.id,1),null);
 check("Q09_missing_mode",debit(l,"unsupported",1),null);
 check("Q10_overflow",debit(l,radio.id,Number.MAX_SAFE_INTEGER),null);
 function fits(claims,allowed){const ids=new Set(),used=new Set();for(const c of claims){if(!c.id||ids.has(c.id)||!Array.isArray(c.cells)||!c.cells.length||!c.reserved)return false;ids.add(c.id);for(const cell of c.cells){if(!allowed.includes(cell)||used.has(cell))return false;used.add(cell)}}return true}
 const cl=(id,cells)=>({id,cells,reserved:true}),k=p.layout.kit;
 check("S01_kit_two_children",fits([cl("shears",["0,0"]),cl("dressing",["1,0"])],k.allowed),true);
 check("S02_kit_collision",fits([cl("shears",["0,0"]),cl("dressing",["0,0"])],k.allowed),false);
 check("S03_out_of_bounds",fits([cl("x",["2,0"])],k.allowed),false);
 check("S04_duplicate_asset",fits([cl("x",["0,0"]),cl("x",["1,0"])],k.allowed),false);
 const V=p.layout.vehicle;
 function accepts(state,occupants,cargo,rest){const d=V.states[state];if(!d)return false;const ids=[...occupants,...cargo,...rest].map(x=>x.id);if(new Set(ids).size!==ids.length)return false;const seats=new Set(),seatClaims=[];for(const o of occupants){if(!o.id||!o.reserved||!Object.hasOwn(d.seats,o.seat)||seats.has(o.seat))return false;seats.add(o.seat);if(d.seats[o.seat].length)seatClaims.push(cl(o.id,d.seats[o.seat]))}if(rest.length>1||rest.some(x=>JSON.stringify([...x.cells].sort())!==JSON.stringify([...V.restFootprint].sort())||!x.cells.every(c=>d.rest.includes(c))))return false;if(cargo.some(x=>!x.cells.every(c=>d.cargo.includes(c))))return false;return fits([...seatClaims,...cargo,...rest],[...new Set([...d.cargo,...d.rest,...Object.values(d.seats).flat()])])}
 const occ=(id,seat)=>({id,seat,reserved:true}),load=cl("bag",["0,0"]),foldLoad=cl("box",["4,0"]),rest=cl("sleeper",V.restFootprint);
 check("S05_passenger",accepts("passenger",[occ("a","driver"),occ("b","rear1")],[load],[]),true);
 check("S06_fold_occupied_seat",accepts("rear_fold",[occ("b","rear1")],[load],[]),false);
 check("S07_fold_after_exit",accepts("rear_fold",[occ("a","driver")],[load,foldLoad],[]),true);
 check("S08_unfold_blocks_cargo",accepts("passenger",[occ("a","driver")],[load,foldLoad],[]),false);
 check("S09_rest_requires_parked_layout",accepts("rear_fold",[],[load],[rest]),false);
 check("S10_rest_cargo_collision",accepts("parked_rest",[],[foldLoad],[rest]),false);
 check("S11_rest_clear",accepts("parked_rest",[],[load],[rest]),true);
 check("S12_actor_cannot_drive_and_rest",accepts("parked_rest",[occ("sleeper","driver")],[load],[rest]),false);
 check("S13_unreserved",fits([{...load,reserved:false}],V.states.passenger.cargo),false);
 const F=p.layout.facility;
 check("S14_facility_two_rest",fits([cl("a",F.restSlots.rest1),cl("b",F.restSlots.rest2)],F.storage),true);
 check("S15_facility_rest_storage_collision",fits([cl("a",F.restSlots.rest1),cl("box",["0,0"])],F.storage),false);
 check("S16_facility_rest_and_storage",fits([cl("a",F.restSlots.rest1),cl("box",["0,1"])],F.storage),true);
 check("S17_no_double_reservation",fits([cl("a",F.restSlots.rest1),cl("b",F.restSlots.rest1)],F.storage),false);
 return results;
}
const saved=JSON.parse(fs.readFileSync("docs/research-data/u218-exact-component-quantity-and-occupancy-contract-v0.1-2026-12-04.json",'utf8'));
const input={};
for(const p of saved.pins){const b=fs.readFileSync(p.path);const h=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');assert.equal(h,p.gitBlob,p.path);input[p.key]=JSON.parse(b);}
const reconstructed=build(input,saved.pins,saved.basisCommit);
const {validation,...expected}=saved;
assert.deepEqual(reconstructed,expected);
assert.deepEqual(validate(reconstructed),validation.results);
assert.equal(validation.passed,validation.checks);
console.log('U218 '+validation.passed+'/'+validation.checks+' bounded comparisons; no runtime approval');
