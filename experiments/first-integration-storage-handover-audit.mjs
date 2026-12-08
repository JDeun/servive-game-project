// H-only isolated comparison. Run from repository root: node experiments/first-integration-storage-handover-audit.mjs
import {readFileSync} from 'node:fs';
function audit(manifest,actor,c){
 const copy=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),checks=[];let caseId;
 const chk=(check,actual,expected)=>checks.push({caseId,check,actual,expected,passed:same(actual,expected)});
 const run=(id,f)=>{caseId=id;f()};
 const {P,NA,NB}=c.actors,{gloves,personalWater,sharedWater,box,bag}=c.objects,shared=c.comparisonInputs.sharedAuthority;
 const rows=Object.fromEntries(manifest.manifestInputs.mainMaterialUnits.map(x=>[x.unitAlias,x]));
 const anchors=Object.fromEntries(manifest.manifestInputs.packingCandidate.positions.filter(x=>!x.slotAlias.includes("purchase")).map(x=>[x.slotAlias,x.anchor]));
 const storage=c.destinations.storage,receive=c.destinations.playerReceive,npcReceive={parent:c.destinations.npcReceive.parent,endpoint:c.destinations.npcReceive.endpoint};
 function fixture(){
  const ids=[...new Set([...Object.keys(anchors),bag,box,personalWater,sharedWater,"C.food.stock.1"])];
  const items=Object.fromEntries(ids.map(id=>{const u=rows[id];if(!u)throw Error("unbound source "+id);return [id,{parent:u.physicalParentAlias,owner:u.ownerAlias,custodian:u.custodianAlias,source:u.sourceAlias,shape:u.packedOuterGrid,mass:u.derivedInitialMassG,water:u.waterContentMl,food:u.foodContentG,lot:u.waterContentMl>0?id+".contents":null,seal:u.waterContentMl>0?"intact":null,anchor:anchors[id]??(id===sharedWater?[0,0]:null),endpoint:null}]}));
  return {minute:0,terminal:false,seq:0,items,loc:{[P]:"H",[NA]:"H",[NB]:"G"},ready:{[P]:true,[NA]:true,[NB]:true},known:{[P]:[gloves,personalWater,sharedWater,box,bag,"p1","p2"],[NA]:[sharedWater,box,"p3"],[NB]:[]},boxUse:true,delegates:{[P]:true,[NA]:true},consents:{},jobs:[],receipts:{},needs:{[P]:400,[NA]:500,[NB]:600}};
 }
 const req=(kind,item,from,dest,proposal=null)=>({kind,item,from,dest,proposal});
 const put=()=>req("storage",gloves,bag,copy(storage)),get=()=>req("storage",gloves,box,{parent:bag,anchor:[2,1]}),gift=()=>req("handover",personalWater,NA+".possession",copy(receive),"p1"),claim=(d,p)=>req("handover",sharedWater,box,copy(d),p);
 const consent=(s,id,donor,to,item,dest)=>{s.consents[id]={donor,to,item,dest:copy(dest),status:"accepted",expires:s.minute+c.comparisonInputs.consentLifetimeMinutes}};
 function submit(s,who,id,r){
  const key=who+"/"+id,fp=JSON.stringify(r),prev=s.receipts[key];
  if(prev)return prev.fp===fp?copy(prev.public):{status:"conflict"};
  if(s.terminal||!s.known[who]||!s.known[who].includes(r.item)||(!s.known[who].includes(r.dest.parent)&&r.dest.parent!==who+".possession")||(r.proposal&&!s.known[who].includes(r.proposal))||!["storage","handover"].includes(r.kind)||s.jobs.some(j=>j.who===who&&j.status==="pending"))return {status:"rejected"};
  s.jobs.push({who,id,key,r:copy(r),seq:++s.seq,status:"pending"});s.receipts[key]={fp,public:{status:"pending"}};return {status:"pending"};
 }
 function blocked(s,parent,id,shape,anchor){
  const grid=parent===bag?[6,4]:parent===box?[4,3]:null;
  if(!grid||!Array.isArray(anchor)||anchor.length!==2||!anchor.every(Number.isInteger)||anchor.some(n=>n<0)||anchor[0]+shape[0]>grid[0]||anchor[1]+shape[1]>grid[1])return true;
  const cells=(a,b)=>{let out=[];for(let x=a[0];x<a[0]+b[0];x++)for(let y=a[1];y<a[1]+b[1];y++)out.push(x+","+y);return out};
  const target=cells(anchor,shape);
  return Object.entries(s.items).some(([k,v])=>k!==id&&v.parent===parent&&v.anchor&&cells(v.anchor,v.shape).some(k=>target.includes(k)));
 }
 function step(s){
  if(s.terminal)return s;const d=copy(s);
  const pending=d.jobs.filter(j=>j.status==="pending").sort((a,b)=>a.seq-b.seq);
  const foreground=new Set(pending.map(j=>j.who));
  for(const j of pending){
   const {who,r,key}=j,v=d.items[r.item];
   if(!v||[r.from,r.dest.parent].some(p=>[bag,box].includes(p)&&!d.items[p]))throw Error("fixture integrity: missing body or parent");
   let ok=d.ready[who]===true&&d.loc[who]==="H"&&v.parent===r.from&&r.item!==r.dest.parent;
   if(r.kind==="storage")ok=ok&&who===P&&v.owner===P&&v.custodian===P&&d.boxUse===true&&((r.from===bag&&r.dest.parent===box)||(r.from===box&&r.dest.parent===bag));
   else{
    const p=d.consents[r.proposal],donor=p?.donor;
    ok=ok&&!!p&&p.status==="accepted"&&d.minute+c.comparisonInputs.durationMinutes<p.expires&&p.to===who&&p.item===r.item&&same(p.dest,r.dest)&&v.owner===donor;
    if(donor===shared)ok=ok&&v.custodian===c.comparisonInputs.sharedCustody&&d.delegates[who]===true;
    else ok=ok&&v.custodian===donor&&d.ready[donor]===true&&d.loc[donor]==="H"&&!foreground.has(donor);
   }
   if(who===NA&&r.dest.parent===npcReceive.parent)ok=ok&&r.dest.endpoint===npcReceive.endpoint&&!Object.entries(d.items).some(([k,x])=>k!==r.item&&x.parent===r.dest.parent&&x.endpoint===r.dest.endpoint);
   else ok=ok&&((r.dest.parent===bag&&who===P)||(r.dest.parent===box&&r.kind==="storage"))&&!blocked(d,r.dest.parent,r.item,v.shape,r.dest.anchor);
   if(ok){v.parent=r.dest.parent;v.anchor=r.dest.anchor??null;v.endpoint=r.dest.endpoint??null;if(r.kind==="handover"){v.owner=who;v.custodian=who;d.consents[r.proposal].status="fulfilled"}}
   j.status=ok?"completed":"failed";d.receipts[key].public={status:ok?"completed":"not_completed"};
  }
  d.minute+=c.comparisonInputs.durationMinutes;return d;
 }
 const invariant=s=>[Object.keys(s.items).sort(),Object.values(s.items).map(x=>[x.source,x.lot,x.mass,x.water,x.food,x.seal]),s.needs];
 const status=(s,who,id)=>s.receipts[who+"/"+id].public.status;
 const giftConsent=s=>consent(s,"p1",NA,P,personalWater,receive);
 const sharedConsent=s=>{consent(s,"p2",shared,P,sharedWater,receive);consent(s,"p3",shared,NA,sharedWater,npcReceive)};
 run("S01_source_mapping",()=>{chk("shared_parent",rows[sharedWater].physicalParentAlias,box);chk("owner",rows[sharedWater].ownerAlias,shared);chk("lot",actor.intakeRestInputs.intakeSources.find(x=>x.bodyAlias===personalWater)?.lotAlias,personalWater+".contents");chk("mass",rows[personalWater].derivedInitialMassG,520);chk("manifest_approval",manifest.actualRunFactoryAdmissionAllowed,false);chk("actor_approval",actor.approved,false);chk("actual_world_count",actor.actualWorldObjectsCreated,0)});
 run("S02_store_retrieve",()=>{let s=fixture(),b=copy(s);chk("P0",submit(s,P,"put",put()).status,"pending");chk("no_time",s.minute,0);chk("no_move",s.items[gloves].parent,bag);s=step(s);chk("stored",s.items[gloves].parent,box);chk("owner",s.items[gloves].owner,P);chk("custodian",s.items[gloves].custodian,P);chk("shared_parent",s.items[sharedWater].parent,box);submit(s,P,"get",get());s=step(s);chk("retrieved",s.items[gloves].parent,bag);chk("elapsed",s.minute,2);chk("invariants",invariant(s),invariant(b))});
 run("S03_access_denied",()=>{let s=fixture();s.boxUse=false;let b=copy(s.items);chk("P0_same",submit(s,P,"put",put()).status,"pending");s=step(s);chk("denial",status(s,P,"put"),"not_completed");chk("unchanged",s.items,b);chk("elapsed",s.minute,1)});
 run("S04_occupied",()=>{let s=fixture(),r=put(),b=copy(s.items);r.dest.anchor=[0,0];submit(s,P,"put",r);s=step(s);chk("occupied",status(s,P,"put"),"not_completed");chk("no_repack",s.items,b)});
 run("S05_gift",()=>{let s=fixture(),b=copy(s);giftConsent(s);chk("consent_no_transfer",s.items,b.items);chk("consent_no_time",s.minute,0);submit(s,P,"gift",gift());s=step(s);chk("owner",s.items[personalWater].owner,P);chk("custodian",s.items[personalWater].custodian,P);chk("parent",s.items[personalWater].parent,bag);chk("consent_fulfilled",s.consents.p1.status,"fulfilled");chk("resources_and_needs",invariant(s),invariant(b))});
 for(const [id,mut] of [["S06_no_consent",s=>delete s.consents.p1],["S07_revoked",s=>s.consents.p1.status="withdrawn"],["S08_expired",s=>s.minute=2],["S09_remote",s=>s.loc[NA]="G"],["S10_interrupted",s=>s.ready[NA]=false],["S11_wrong_destination",s=>s.consents.p1.dest.anchor=[4,2]]])run(id,()=>{let s=fixture();giftConsent(s);mut(s);const b=copy(s.items),t=s.minute;chk("P0",submit(s,P,"gift",gift()).status,"pending");s=step(s);chk("failure",status(s,P,"gift"),"not_completed");chk("unchanged",s.items,b);chk("one_minute",s.minute,t+1)});
 for(const reverse of [false,true])run(reverse?"S13_reverse_competition":"S12_competition",()=>{let s=fixture(),b=copy(s);sharedConsent(s);let list=[[P,"p",claim(receive,"p2")],[NA,"n",claim(npcReceive,"p3")]];if(reverse)list.reverse();list.forEach(args=>submit(s,...args));s=step(s);chk("first_winner",s.items[sharedWater].owner,list[0][0]);chk("second_fails",status(s,list[1][0],list[1][1]),"not_completed");chk("one_clock",s.minute,1);chk("conservation",invariant(s),invariant(b))});
 run("S14_unknown_authority",()=>{let s=fixture();sharedConsent(s);delete s.delegates[P];submit(s,P,"claim",claim(receive,"p2"));s=step(s);chk("not_permission",status(s,P,"claim"),"not_completed");chk("shared_owner",s.items[sharedWater].owner,shared)});
 run("S15_retry",()=>{let s=fixture();submit(s,P,"put",put());chk("pending",submit(s,P,"put",put()).status,"pending");chk("one_job",s.jobs.length,1);chk("conflict",submit(s,P,"put",gift()).status,"conflict");chk("busy",submit(s,P,"new",gift()).status,"rejected");s=step(s);s.terminal=true;let b=copy(s);chk("terminal_retry",submit(s,P,"put",put()).status,"completed");chk("terminal_new",submit(s,P,"new",gift()).status,"rejected");chk("unchanged",s,b)});
 run("S16_rollback",()=>{let s=fixture();submit(s,P,"put",put());sharedConsent(s);submit(s,NA,"n",claim(npcReceive,"p3"));delete s.items[sharedWater];const b=copy(s);let fault=false;try{step(s)}catch(e){fault=String(e).includes("integrity")}chk("fault",fault,true);chk("rollback_all",s,b);chk("no_prior_draft_move",s.items[gloves].parent,bag)});
 run("S17_hidden_ref",()=>{let x=fixture(),y=fixture();delete y.items[personalWater];chk("known_same_admission",submit(x,P,"gift",gift()),submit(y,P,"gift",gift()));x=fixture();y=fixture();delete y.items[sharedWater];chk("unknown_same_admission",submit(x,NB,"x",claim(receive,"p2")),submit(y,NB,"x",claim(receive,"p2")));chk("unknown_no_job",x.jobs.length,0)});
 run("S18_C_stock",()=>{let s=fixture(),b=copy(s.items["C.food.stock.1"]);chk("no_automatic_supply",submit(s,P,"claim",req("handover","C.food.stock.1","place-role.C.finite-stock",receive,"p1")).status,"rejected");chk("stock_unchanged",s.items["C.food.stock.1"],b);chk("time",s.minute,0)});
 run("S19_missing_parent",()=>{let s=fixture();submit(s,P,"put",put());delete s.items[bag];const b=copy(s);let fault=false;try{step(s)}catch(e){fault=String(e).includes("integrity")}chk("fault",fault,true);chk("unchanged",s,b)});
 return {caseCount:new Set(checks.map(x=>x.caseId)).size,checkCount:checks.length,passed:checks.filter(x=>x.passed).length,failed:checks.filter(x=>!x.passed).length,checks,actualProductRuntimeExecuted:false,actualWorldObjectsCreated:0,geographicRequests:0};
}
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const r=audit(read(process.argv[2]??"docs/research-data/first-integration-manifest-and-s2-inputs-v0.1-2026-12-07.json"),read(process.argv[3]??"docs/research-data/first-integration-actor-and-purpose-inputs-v0.1-2026-12-07.json"),read(process.argv[4]??"docs/research-data/first-integration-storage-and-handover-inputs-v0.1-2026-12-08.json"));
console.log(JSON.stringify(r,null,2));
if(r.failed)process.exitCode=1;
