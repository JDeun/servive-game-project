// U122 isolated integrated reference; synthetic assets and conditions, not a product engine.
function lab(){
const cp=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),must=(v,m)=>{if(!v)throw Error(m)},names=["P","N","B"],L=(kind,id)=>({kind,id}),own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const defs={pack:[1,12],radio:[1,2],cell:[1,null],tool:[2,null],part:[1,null],box:[1,10],aid:[2,null],water:[3,null]};
function initial(o={}){
 const assets={};for(const [id,[mass,cap]] of Object.entries(defs)){assets[id]={id,mass,cap,rev:0,loc:({pack:L("actor","P"),radio:L("asset","pack"),cell:L("asset","radio"),tool:L("actor","P"),part:L("actor","P"),box:L("place","store"),aid:L("asset","box"),water:L("asset","box")})[id]}}
 Object.assign(assets.radio,{on:true,channel:"A",output:"speaker"});assets.cell.energy=o.power??8;assets.tool.condition="damaged";
 if(o.radio)Object.assign(assets.radio,o.radio);if(o.aidOwner)assets.aid.loc=L("actor",o.aidOwner);
 const actors=Object.fromEntries(names.map(id=>[id,{id,site:id==="B"?"far":"hub",cap:id==="P"?(o.cap??10):20,awake:true,attentive:true,viewRev:0,receipts:[],tasks:[],offers:[],attempted:false}]));
 if(o.actor)Object.assign(actors[o.actor.id],o.actor.patch);
 if(o.known)for(const a of o.known)actors[a].receipts.push({id:"r1",at:0,mode:"report",claim:"available",refs:["box","aid","water"],origin:"old-report",source:"주민 보고"});
 const s={binding:"U122-fixed-region-v1",now:0,worldRev:0,seq:0,terminal:false,door:o.door??true,consent:o.consent??true,tx:true,auto:o.auto??false,assets,actors,jobs:[],locks:[],ledger:[],changes:[],applied:[],history:[],broadcasts:[{at:1,channel:"A",origin:"news-1",source:"지역 방송",claim:"available",refs:["aid","box"]},{at:2,channel:"A",origin:"news-2",source:"지역 방송",claim:"available",refs:["water"]},{at:3,channel:"A",origin:"news-3",source:"지역 방송",claim:"uncertain",refs:["aid"]},{at:6,channel:"A",origin:"news-1",source:"지역 방송",claim:"available",refs:["aid","box"]}],initialEnergy:assets.cell.energy,energyUsed:0};
 return validate(s)
}
function chain(s,id){let a=s.assets[id],out=[],seen=new Set();while(a){must(!seen.has(a.id),"cycle");seen.add(a.id);out.push(a);if(a.loc.kind!=="asset")return out;a=s.assets[a.loc.id]}throw Error("parent missing")}
function root(s,id){return chain(s,id).at(-1)}
function owner(s,id){const r=root(s,id);return r.loc.kind==="actor"?r.loc.id:null}
function site(s,id){const r=root(s,id);return r.loc.kind==="actor"?s.actors[r.loc.id].site:r.loc.kind==="place"?r.loc.id:null}
function isUnder(s,id,parent){return chain(s,id).some(a=>a.id===parent)}
function conflict(s,a,b){return isUnder(s,a,b)||isUnder(s,b,a)}
function total(s,id){return Object.values(s.assets).filter(a=>isUnder(s,a.id,id)).reduce((x,a)=>x+a.mass,0)}
function carried(s,a){return Object.values(s.assets).filter(x=>x.loc.kind==="actor"&&x.loc.id===a).reduce((n,x)=>n+total(s,x.id),0)}
function signature(s,id){return chain(s,id).map(a=>[a.id,a.rev,a.loc.kind,a.loc.id])}
function receipt(a,fields){a.receipts.push({id:"r"+(a.receipts.length+1),...cp(fields)})}
function visible(s,id){const a=s.actors[id];return {site:a.site,awake:a.awake,attentive:a.attentive,cap:a.cap,terminal:s.terminal,receipts:a.receipts.map(({origin,...r})=>r),inventory:Object.values(s.assets).filter(x=>owner(s,x.id)===id).map(x=>cp(x)),tasks:cp(a.tasks),offers:cp(a.offers)}}
function view(s,id){return {run:s.binding,now:s.now,viewRev:s.actors[id].viewRev,...visible(s,id)}}
function mutate(s,fn){const prior=Object.fromEntries(names.map(n=>[n,JSON.stringify(visible(s,n))]));fn();s.worldRev++;for(const n of names)if(prior[n]!==JSON.stringify(visible(s,n)))s.actors[n].viewRev++}
function validate(s){
 must(s.binding==="U122-fixed-region-v1"&&Number.isSafeInteger(s.now)&&s.now>=0,"binding/time");
 must(same(Object.keys(s.assets).sort(),Object.keys(defs).sort()),"identity");
 for(const [id,a] of Object.entries(s.assets)){must(a.id===id&&a.mass===defs[id][0]&&a.cap===defs[id][1]&&Number.isSafeInteger(a.rev)&&a.rev>=0,"asset");must(["actor","asset","place","consumed"].includes(a.loc.kind),"loc");if(a.loc.kind==="asset"){must(s.assets[a.loc.id]&&s.assets[a.loc.id].cap!==null&&root(s,id).loc.kind!=="consumed","parent")}if(a.loc.kind==="actor")must(names.includes(a.loc.id),"owner");if(a.loc.kind==="place")must(["hub","store","far"].includes(a.loc.id),"site");if(a.cap!==null)must(total(s,id)-a.mass<=a.cap,"container capacity");if(a.loc.kind==="consumed")must(total(s,id)===a.mass,"consumed contents");}
 for(const id of names){const a=s.actors[id];must(carried(s,id)<=a.cap&&a.tasks.filter(t=>t.status==="pending").length<=1,"actor capacity/activity");must(new Set(a.receipts.map(r=>r.id)).size===a.receipts.length&&Number.isSafeInteger(a.viewRev)&&a.viewRev<=s.worldRev,"receipts/revision")}
 must(s.assets.cell.energy>=0&&Number.isSafeInteger(s.assets.cell.energy)&&s.initialEnergy===s.assets.cell.energy+s.energyUsed,"energy");
 const active=s.jobs.filter(j=>j.status==="active");must(new Set(active.map(j=>j.actor)).size===active.length,"active");
 must(new Set(s.jobs.map(j=>j.id)).size===s.jobs.length,"job ids");must(new Set(s.ledger.map(l=>l.actor+":"+l.id)).size===s.ledger.length,"request ids");
 must(same(s.locks.map(l=>l.job+":"+l.asset).sort(),active.filter(j=>j.reserved).map(j=>j.id+":"+j.reserved.asset).sort()),"locks");
 for(let i=0;i<s.locks.length;i++)for(let j=i+1;j<s.locks.length;j++)must(!conflict(s,s.locks[i].asset,s.locks[j].asset),"ancestor lock");
 must(new Set(s.applied).size===s.applied.length,"events");
 for(const j of s.jobs){const t=s.actors[j.actor].tasks.find(t=>t.id===j.id);must(t&&(j.status==="active"?t.status==="pending":t.status!=="pending"),"task public status");if(j.status==="active")must(Number.isSafeInteger(j.due)&&j.due>s.now,"due");}
 if(s.terminal)must(!active.length&&!s.locks.length,"terminal");
 return s
}
function schedule(state,at,op,args={}){let s=cp(state);must(Number.isSafeInteger(at)&&at>s.now,"event at");s.changes.push({id:"e"+(++s.seq),at,op,args:cp(args)});return validate(s)}
function knownRefs(a){return new Set(a.receipts.flatMap(r=>r.refs))}
function result(s,id,status){return {s,response:{id,status}}}
function normalize(c){
 if(!c||typeof c!=="object"||Array.isArray(c)||!Object.keys(c).every(k=>["id","kind","refs","ref","target","confirmed","viewNow","viewRev"].includes(k)))return null;
 if(typeof c.id!=="string"||!/^[A-Za-z0-9_-]{1,40}$/.test(c.id)||!Number.isSafeInteger(c.viewNow)||c.viewNow<0||!Number.isSafeInteger(c.viewRev)||c.viewRev<0)return null;
 const common={id:c.id,kind:c.kind,viewNow:c.viewNow,viewRev:c.viewRev};
 const noExtra=(allowed)=>Object.keys(c).every(k=>["id","kind","viewNow","viewRev",...allowed].includes(k));
 switch(c.kind){
 case "collect":if(!noExtra(["refs"])||!Array.isArray(c.refs)||!c.refs.length||c.refs.length>2||c.refs.some(x=>typeof x!=="string")||new Set(c.refs).size!==c.refs.length)return null;return {...common,refs:c.refs.slice()};
 case "repair":case "cancel":case "blocked":return noExtra([])?common:null;
 case "ask":return noExtra(["ref","target"])&&c.ref==="aid"&&names.includes(c.target)?{...common,ref:c.ref,target:c.target}:null;
 case "accept":return noExtra(["ref","confirmed"])&&typeof c.ref==="string"&&c.confirmed===true?{...common,ref:c.ref,confirmed:true}:null;
 case "relay":return noExtra(["ref","target"])&&typeof c.ref==="string"&&names.includes(c.target)?{...common,ref:c.ref,target:c.target}:null;
 default:return null;
 }
}
function release(s,j){s.locks=s.locks.filter(l=>l.job!==j.id);j.reserved=null}
function end(s,j,status){
 release(s,j);j.status="done";const t=s.actors[j.actor].tasks.find(x=>x.id===j.id);t.status=status;t.end=s.now;
 const l=s.ledger.find(l=>l.actor===j.actor&&l.id===j.request);l.status=status;
 if(j.kind==="accept")s.actors[j.actor].offers.find(o=>o.id===j.ref).status=status==="completed"?"fulfilled":status;
 s.history.push({kind:"end",job:j.id,at:s.now,status,completed:j.index})
}
function submitInner(s,id,raw){
 const c=normalize(raw);if(!names.includes(id)||!c)return {id:c?.id??null,status:"invalid"};
 const fp=JSON.stringify(c),old=s.ledger.find(l=>l.actor===id&&l.id===c.id);if(old)return {id:c.id,status:fp===old.fp?old.status:"id_conflict"};
 const rec=status=>{s.ledger.push({actor:id,id:c.id,fp,status});return {id:c.id,status}};
 const a=s.actors[id],p=view(s,id);
 if(s.terminal)return rec("terminal");
 if(c.viewNow!==s.now||c.viewRev!==p.viewRev)return rec("stale");
 if(c.kind==="blocked")return rec("not_sent");
 const pending=s.jobs.find(j=>j.actor===id&&j.status==="active");
 if(c.kind==="cancel"){if(!pending)return rec("no_pending");end(s,pending,"cancelled");return rec("cancelled")}
 if(pending)return rec("busy");
 let stages=[];
 // Admission references ONLY this actor's public observations/own inventory and explicit choices.
 if(c.kind==="collect"){
 const known=knownRefs(a);if(c.refs.some(r=>!["box","aid","water"].includes(r)||!known.has(r))||(c.refs.includes("box")&&c.refs.length>1))return rec("unavailable_reference");
 if(a.site!=="store")stages.push({op:"travel"});stages.push(...c.refs.map(asset=>({op:"transfer",asset})));
 }else if(c.kind==="repair"){
 const ownIds=new Set(p.inventory.map(x=>x.id));if(!ownIds.has("tool")||!ownIds.has("part")||p.inventory.find(x=>x.id==="tool").condition!=="damaged")return rec("unavailable_reference");stages=[{op:"consume",asset:"part"},{op:"repair",asset:"tool"}];
 }else if(c.kind==="ask"){
 if(c.target===id||!knownRefs(a).has("aid"))return rec("unavailable_reference");stages=[{op:"offer",asset:"aid",target:c.target}];
 }else if(c.kind==="accept"){
 const o=p.offers.find(o=>o.id===c.ref&&o.status==="open");if(!o)return rec("unavailable_reference");stages=[{op:"transfer",asset:o.asset,target:o.from}];
 }else if(c.kind==="relay"){
 if(c.target===id||!a.receipts.some(r=>r.id===c.ref))return rec("unavailable_reference");stages=[{op:"relay",ref:c.ref,target:c.target}];
 }
 const j={id:id+":"+c.id,seq:++s.seq,request:c.id,actor:id,kind:c.kind,ref:c.ref??null,stages,index:0,phase:"check",due:s.now+1,status:"active",reserved:null};
 s.jobs.push(j);a.tasks.push({id:j.id,kind:c.kind,status:"pending",start:s.now,done:[]});if(c.kind==="accept")a.offers.find(o=>o.id===c.ref).status="pending";
 return rec("pending")
}
function submit(state,id,raw){
 const s=cp(state);let response;const before=JSON.stringify(s);
 // Rejected requests may add bookkeeping; they must not alter viewRev or the authoritative clock.
 const snapshot=Object.fromEntries(names.map(n=>[n,JSON.stringify(visible(s,n))]));
 response=submitInner(s,id,raw);
 if(names.some(n=>snapshot[n]!==JSON.stringify(visible(s,n)))){s.worldRev++;for(const n of names)if(snapshot[n]!==JSON.stringify(visible(s,n)))s.actors[n].viewRev++}
 validate(s);return {s,response}
}
function eligible(s,j,step){
 const id=step.asset;if(!s.actors[j.actor].awake)return false;if(step.op==="transfer"){
 if(j.kind==="collect")return s.door&&s.actors[j.actor].site==="store"&&site(s,id)==="store"&&owner(s,id)===null;
 return s.consent&&s.actors[step.target].awake&&s.actors[step.target].site===s.actors[j.actor].site&&owner(s,id)===step.target;
 }
 if(step.op==="consume")return owner(s,id)===j.actor&&s.assets[id].loc.kind!=="consumed";
 if(step.op==="repair")return owner(s,id)===j.actor&&s.assets[id].condition==="damaged";
 return false
}
function advanceStage(s,j){
 const st=j.stages[j.index],t=s.actors[j.actor].tasks.find(t=>t.id===j.id);
 const fail=()=>end(s,j,t.done.some(x=>x!=="travelled")?"partial":"failed");
 if(st.op==="travel"){
 if(!s.actors[j.actor].awake){fail();return}
 s.actors[j.actor].site="store";j.index++;t.done.push("travelled");if(j.index===j.stages.length)end(s,j,"completed");else{j.phase="check";j.due=s.now+1}return;
 }
 if(st.op==="offer"){
 if(s.actors[j.actor].site===s.actors[st.target].site&&s.actors[j.actor].awake&&s.actors[st.target].awake&&s.consent&&owner(s,st.asset)===st.target){
 const id="offer:"+j.id;s.actors[j.actor].offers.push({id,from:st.target,asset:st.asset,status:"open"});t.done.push("offer_received");j.index++;end(s,j,"completed")
 }else fail();return
 }
 if(st.op==="relay"){
 const from=s.actors[j.actor],to=s.actors[st.target],r=from.receipts.find(x=>x.id===st.ref);
 if(!r||from.site!==to.site||!from.awake||!to.awake||!to.attentive){fail();return}
 receipt(to,{at:s.now,mode:"relay",claim:r.claim,refs:r.refs,source:r.source,origin:r.origin,via:j.actor});t.done.push("relayed");j.index++;end(s,j,"completed");return
 }
 if(j.phase==="check"){
 if(eligible(s,j,st)&&!s.locks.some(l=>conflict(s,l.asset,st.asset))){
 j.reserved={asset:st.asset,sig:signature(s,st.asset)};s.locks.push({job:j.id,asset:st.asset});
 }
 // Do not publish actual reservation status; even a failed check waits until scheduled attempt completion.
 j.phase="finish";j.due=s.now+1;return
 }
 let ok=j.reserved&&same(j.reserved.sig,signature(s,st.asset))&&eligible(s,j,st);
 if(ok&&st.op==="transfer"&&carried(s,j.actor)+total(s,st.asset)>s.actors[j.actor].cap)ok=false;
 if(!ok){if(j.kind==="collect")receipt(s.actors[j.actor],{at:s.now,mode:"attempt",claim:"not_obtained",refs:[st.asset],origin:"attempt:"+j.id+":"+j.index,source:"직접 시도"});fail();return}
 const x=s.assets[st.asset];
 if(st.op==="transfer"){x.loc=L("actor",j.actor);x.rev++}
 else if(st.op==="consume"){x.loc=L("consumed",j.id);x.rev++}
 else if(st.op==="repair"){x.condition="ok";x.rev++}
 s.history.push({kind:"stage",job:j.id,op:st.op,asset:st.asset,at:s.now});release(s,j);t.done.push(st.op+":"+st.asset);j.index++;
 if(j.index===j.stages.length)end(s,j,"completed");else{j.phase="check";j.due=s.now+1}
}
function receive(s){
 const r=s.assets.radio,b=s.assets.cell;
 if(!r.on||b.energy<=0||b.loc.kind!=="asset"||b.loc.id!=="radio")return;
 b.energy--;s.energyUsed++; // energy change does not move the battery or revoke transfer reservation
 if(!s.tx)return;
 for(const msg of s.broadcasts.filter(x=>x.at===s.now&&x.channel===r.channel)){
 for(const n of names){const a=s.actors[n];if(!a.awake||!a.attentive||a.site!==site(s,"radio")||(r.output==="headphones"&&owner(s,"radio")!==n))continue;
 receipt(a,{at:s.now,mode:"broadcast",claim:msg.claim,refs:msg.refs,source:msg.source,origin:msg.origin});
 }}
}
function policy(s){
 const n=s.actors.N;if(!s.auto||n.attempted||!n.awake||s.jobs.some(j=>j.actor==="N"&&j.status==="active"))return;
 const last=n.receipts.filter(r=>r.refs.includes("aid")).at(-1);
 if(last?.claim==="available"){
 const response=submitInner(s,"N",{id:"auto-aid",kind:"collect",refs:["aid"],viewNow:s.now,viewRev:n.viewRev});
 if(response.status==="pending")n.attempted=true
 }
}
function external(s,e){
 const x=e.args;
 if(e.op==="moveAsset"){const a=s.assets[x.id];a.loc=cp(x.loc);a.rev++}
 else if(e.op==="actor"){Object.assign(s.actors[x.id],x.patch);if(own(x.patch,"site"))for(const j of s.jobs.filter(j=>j.actor===x.id&&j.status==="active"))end(s,j,"cancelled")}
 else if(e.op==="door")s.door=x.value;
 else if(e.op==="consent")s.consent=x.value;
 else if(e.op==="radio"){Object.assign(s.assets.radio,x.patch);s.assets.radio.rev++}
 else if(e.op==="tx")s.tx=x.value;
 else if(e.op==="terminal"){s.terminal=true;for(const j of s.jobs.filter(j=>j.status==="active"))end(s,j,"cancelled")}
 else throw Error("external op");
 s.applied.push(e.id)
}
function advance(state,to){
 const s=cp(state);must(Number.isSafeInteger(to)&&to>=s.now,"target");
 while(s.now<to&&!s.terminal){
 mutate(s,()=>{
 s.now++;
 for(const e of s.changes.filter(e=>e.at===s.now&&!s.applied.includes(e.id)))external(s,e);
 if(!s.terminal){
 const due=s.jobs.filter(j=>j.status==="active"&&j.due===s.now).sort((a,b)=>a.seq-b.seq);
 for(const j of due)if(j.status==="active")advanceStage(s,j);
 receive(s);policy(s);
 }
 });validate(s);
 }return s
}
const save=s=>JSON.stringify(validate(s)),restore=str=>validate(JSON.parse(str)),cmd=(s,a,id,kind,extra={})=>({id,kind,viewNow:s.now,viewRev:s.actors[a].viewRev,...extra}),send=(s,a,id,kind,extra={})=>submit(s,a,cmd(s,a,id,kind,extra));
const task=(s,a,id)=>s.actors[a].tasks.find(x=>x.id===a+":"+id);
const count=(s,a,mode)=>s.actors[a].receipts.filter(r=>!mode||r.mode===mode).length;
const T=[];const test=(id,f)=>{try{T.push({id,pass:!!f()})}catch(e){T.push({id,pass:false,error:String(e)})}};
test("M01_initial_nested_asset_and_energy",()=>{const s=initial();return total(s,"pack")===3&&carried(s,"P")===6&&total(s,"box")===6&&owner(s,"cell")==="P"});
test("M02_same_broadcast_shared_speaker_but_not_remote",()=>{const s=advance(initial(),1);return count(s,"P","broadcast")===1&&count(s,"N","broadcast")===1&&count(s,"B")===0&&s.energyUsed===1});
test("M03_headphones_awake_attention_and_channel",()=>[{radio:{output:"headphones"}},{actor:{id:"N",patch:{awake:false}}},{actor:{id:"N",patch:{attentive:false}}},{radio:{channel:"B"}},{power:0}].every(o=>count(advance(initial(o),1),"N")===0));
test("M04_actual_receipt_drives_npc_policy",()=>{let a=advance(initial({auto:true}),1),b=advance(initial({auto:true,radio:{output:"headphones"}}),1);return !!task(a,"N","auto-aid")&&!task(b,"N","auto-aid")});
test("M05_npc_auto_policy_not_omniscient",()=>{let a=advance(initial({auto:true}),1),b=advance(initial({auto:true,aidOwner:"B"}),1);return same(view(a,"N"),view(b,"N"))&&task(advance(a,4),"N","auto-aid").status==="completed"&&task(advance(b,4),"N","auto-aid").status==="failed"});
test("M06_hidden_resource_same_admission_and_attempt_prefix",()=>{let a=initial({known:["P"]}),b=initial({known:["P"],aidOwner:"B"});const x=send(a,"P","c","collect",{refs:["aid"]}),y=send(b,"P","c","collect",{refs:["aid"]});return same(x.response,y.response)&&same(view(advance(x.s,2),"P"),view(advance(y.s,2),"P"))&&owner(advance(x.s,3),"aid")==="P"&&owner(advance(y.s,3),"aid")==="B"});
test("M07_remote_action_does_not_reserve_before_onsite",()=>{let s=send(initial({known:["P"]}),"P","c","collect",{refs:["aid"]}).s;s=advance(s,1);return s.actors.P.site==="store"&&s.locks.length===0&&advance(s,2).locks.length===1});
test("M08_unheard_reference_cannot_be_requested_for_free",()=>{let s=initial(),x=send(s,"P","c","collect",{refs:["water"]});return x.response.status==="unavailable_reference"&&same(view(x.s,"P"),view(s,"P"))&&s.now===0});
test("M09_mid_broadcast_travel_changes_listener_not_owner",()=>{let s=advance(initial({known:["P"]}),1);s=send(s,"P","c","collect",{refs:["aid"]}).s;s=advance(s,2);return count(s,"P","broadcast")===2&&count(s,"N","broadcast")===1&&site(s,"radio")==="store"});
test("M10_npc_wins_competition_after_earlier_receipt_policy",()=>{let s=advance(initial({auto:true}),1);s=send(s,"P","p","collect",{refs:["aid"]}).s;s=advance(s,4);return owner(s,"aid")==="N"&&task(s,"P","p").status==="failed"&&task(s,"N","auto-aid").status==="completed"&&s.locks.length===0});
test("M11_missing_npc_reception_changes_competition_result",()=>{let s=advance(initial({auto:true,radio:{output:"headphones"}}),1);s=send(s,"P","p","collect",{refs:["aid"]}).s;s=advance(s,4);return owner(s,"aid")==="P"&&!task(s,"N","auto-aid")});
test("M12_capacity_partial_retains_first_item",()=>{let s=send(initial({known:["P"],cap:10}),"P","c","collect",{refs:["aid","water"]}).s;s=advance(s,5);return owner(s,"aid")==="P"&&owner(s,"water")===null&&task(s,"P","c").status==="partial"&&s.locks.length===0});
test("M13_whole_container_transfer_preserves_children",()=>{let s=send(initial({known:["P"],cap:20}),"P","c","collect",{refs:["box"]}).s;s=advance(s,3);return owner(s,"box")==="P"&&owner(s,"aid")==="P"&&s.assets.aid.loc.id==="box"&&s.assets.water.rev===0&&total(s,"box")===6});
test("M14_parent_child_competition_resolved_at_attempt",()=>{let s=initial({known:["P","N"],cap:20});s=send(s,"P","p","collect",{refs:["box"]}).s;let y=send(s,"N","n","collect",{refs:["aid"]});s=advance(y.s,3);return y.response.status==="pending"&&owner(s,"aid")==="P"&&task(s,"N","n").status==="failed"});
test("M15_independent_siblings_can_be_reserved_and_transferred",()=>{let s=initial({known:["P","N"]});s=send(s,"P","p","collect",{refs:["aid"]}).s;s=send(s,"N","n","collect",{refs:["water"]}).s;s=advance(s,2);if(s.locks.length!==2)return false;s=advance(s,3);return owner(s,"aid")==="P"&&owner(s,"water")==="N"});
test("M16_external_ancestor_move_invalidates_child_reservation",()=>{let s=send(initial({known:["P"]}),"P","c","collect",{refs:["aid"]}).s;s=schedule(s,3,"moveAsset",{id:"box",loc:L("actor","B")});s=advance(s,3);return owner(s,"aid")==="B"&&task(s,"P","c").status==="failed"&&s.locks.length===0});
test("M17_repair_partial_consumption_survives_cancel",()=>{let s=send(initial(),"P","r","repair").s;s=advance(s,2);if(s.assets.part.loc.kind!=="consumed"||s.assets.tool.condition!=="damaged")return false;s=send(s,"P","x","cancel").s;s=advance(s,4);return s.assets.part.loc.kind==="consumed"&&s.assets.tool.condition==="damaged"&&s.locks.length===0});
test("M18_completed_repair_not_repeated_after_replay",()=>{let s=initial(),c=cmd(s,"P","r","repair");s=submit(s,"P",c).s;s=advance(s,4);const x=submit(restore(save(s)),"P",c);return x.response.status==="completed"&&s.assets.tool.condition==="ok"&&same(x.s,s)});
test("M19_timed_relay_no_free_information_before_delivery",()=>{let s=advance(initial({radio:{output:"headphones"}}),1);let id=s.actors.P.receipts[0].id;s=send(s,"P","r","relay",{ref:id,target:"N"}).s;if(count(s,"N"))return false;s=advance(s,2);return count(s,"N","relay")===1&&s.actors.N.receipts[0].origin===s.actors.P.receipts[0].origin&&s.actors.N.receipts[0].via==="P"});
test("M20_relay_requires_actual_contact_and_attention",()=>{let s=advance(initial({radio:{output:"headphones"}}),1);s=send(s,"P","r","relay",{ref:s.actors.P.receipts[0].id,target:"N"}).s;s=schedule(s,2,"actor",{id:"N",patch:{awake:false}});s=advance(s,2);return count(s,"N","relay")===0&&task(s,"P","r").status==="failed"});
test("M21_relay_can_enable_npc_policy_on_later_boundary",()=>{let s=advance(initial({auto:true,radio:{output:"headphones"}}),1);s=send(s,"P","r","relay",{ref:s.actors.P.receipts[0].id,target:"N"}).s;s=advance(s,2);return !!task(s,"N","auto-aid")&&task(s,"N","auto-aid").start===2});
test("M22_rebroadcast_same_origin_not_independent_truth",()=>{let s=advance(initial(),6);return s.actors.P.receipts.filter(r=>r.origin==="news-1").length===2&&owner(s,"aid")===null});
test("M23_battery_transfer_with_radio_changes_reception_no_new_power",()=>{let s=initial();s=schedule(s,2,"moveAsset",{id:"pack",loc:L("actor","B")});s=advance(s,2);return owner(s,"radio")==="B"&&owner(s,"cell")==="B"&&s.assets.cell.energy===6&&count(s,"B","broadcast")===1&&count(s,"P","broadcast")===1});
test("M24_consent_offer_then_actual_transfer",()=>{let s=initial({known:["P"],aidOwner:"N"});s=send(s,"P","o","ask",{ref:"aid",target:"N"}).s;s=advance(s,1);if(owner(s,"aid")!=="N"||s.locks.length)return false;s=send(s,"P","a","accept",{ref:s.actors.P.offers[0].id,confirmed:true}).s;s=advance(s,3);return owner(s,"aid")==="P"&&task(s,"P","a").status==="completed"});
test("M25_hidden_withdrawal_admission_same_and_rechecked",()=>{let a=initial({known:["P"],aidOwner:"N"});a=advance(send(a,"P","o","ask",{ref:"aid",target:"N"}).s,1);let b=schedule(a,2,"consent",{value:false});const c=cmd(a,"P","a","accept",{ref:a.actors.P.offers[0].id,confirmed:true});const x=submit(a,"P",c),y=submit(b,"P",c);return same(x.response,y.response)&&same(view(advance(x.s,2),"P"),view(advance(y.s,2),"P"))&&owner(advance(x.s,3),"aid")==="P"&&owner(advance(y.s,3),"aid")==="N"});
test("M26_hidden_event_does_not_change_public_revision_at_same_tick",()=>{let a=initial({radio:{on:false}}),b=schedule(a,1,"moveAsset",{id:"aid",loc:L("actor","B")});return same(view(advance(a,3),"P"),view(advance(b,3),"P"))});
test("M27_new_received_fact_makes_old_request_stale",()=>{let s=initial({known:["P"]}),c=cmd(s,"P","x","collect",{refs:["aid"]});s=advance(s,1);return submit(s,"P",c).response.status==="stale"});
test("M28_terminal_cancels_reservations_stops_broadcast_and_energy",()=>{let s=send(initial({known:["P"]}),"P","c","collect",{refs:["aid"]}).s;s=advance(s,2);s=schedule(s,3,"terminal");s=advance(s,8);return s.now===3&&s.locks.length===0&&s.energyUsed===2&&owner(s,"aid")===null&&same(s,advance(s,10))});
test("M29_policy_uses_latest_received_claim_not_hidden_truth",()=>{let s=initial({auto:true,radio:{on:false}});s=schedule(s,3,"radio",{patch:{on:true}});s=advance(s,3);return s.actors.N.receipts.at(-1).claim==="uncertain"&&!task(s,"N","auto-aid")});
test("M30_public_projection_no_hidden_source_or_lock_and_read_pure",()=>{let s=initial(),before=save(s),v=view(s,"P");return !own(v,"worldRev")&&!own(v,"broadcasts")&&!own(v,"locks")&&v.receipts.every(r=>!own(r,"origin"))&&save(s)===before});
let boundaries=0;
test("M31_restore_and_turn_partition_selected_paths",()=>{
 const builders=[()=>send(initial({known:["P"]}),"P","c","collect",{refs:["aid","water"]}).s,()=>initial({auto:true}),()=>send(initial(),"P","r","repair").s,()=>schedule(initial({auto:true}),2,"moveAsset",{id:"pack",loc:L("actor","B")})];
 return builders.every(f=>{const seed=f(),full=advance(seed,7);let s=seed;for(let k=1;k<=7;k++){s=advance(restore(save(s)),k);boundaries++;}return same(s,full)})
});
let matrix=0;
test("M32_reception_competition_and_hidden_availability_matrix",()=>{
 for(const output of ["speaker","headphones"])for(const awake of [true,false])for(const hidden of [null,"B"])for(const power of [0,1,3]){
  let s=initial({auto:true,radio:{output},actor:{id:"N",patch:{awake}},aidOwner:hidden,power});s=advance(s,1);const nheard=power>0&&output==="speaker"&&awake;if(!!task(s,"N","auto-aid")!==nheard)return false;
  if(power>0)s=send(s,"P","p","collect",{refs:["aid"]}).s;s=advance(s,4);matrix++;validate(s);
  const expect=hidden?"B":power>0?(nheard?"N":"P"):null;
  if(owner(s,"aid")!==expect||s.locks.length||s.history.filter(e=>e.kind==="stage"&&e.asset==="aid"&&e.op==="transfer").length>1)return false;
 }return true
});
test("M33_sleep_during_repair_prevents_consumption",()=>{let s=send(initial(),"P","r","repair").s;s=schedule(s,2,"actor",{id:"P",patch:{awake:false}});s=advance(s,2);return owner(s,"part")==="P"&&task(s,"P","r").status==="failed"&&s.locks.length===0});
test("M34_sleeping_donor_at_completion_prevents_transfer",()=>{let s=advance(send(initial({known:["P"],aidOwner:"N"}),"P","o","ask",{ref:"aid",target:"N"}).s,1);s=send(s,"P","a","accept",{ref:s.actors.P.offers[0].id,confirmed:true}).s;s=schedule(s,3,"actor",{id:"N",patch:{awake:false}});s=advance(s,3);return owner(s,"aid")==="N"&&task(s,"P","a").status==="failed"&&s.locks.length===0});
test("M35_travel_only_failure_not_partial_acquisition",()=>{let s=advance(send(initial({known:["P"],aidOwner:"B"}),"P","c","collect",{refs:["aid"]}).s,3);return task(s,"P","c").status==="failed"&&same(task(s,"P","c").done,["travelled"])&&s.actors.P.site==="store"});
return {research:"U122",scope:"independent integrated synthetic reference model, one clock and state; no previous module import, product Core, LLM, real hardware, disk or CI",checks:T,passed:T.filter(x=>x.pass).length,total:T.length,restoreBoundaries:boundaries,conditionMatrix:matrix};
}
const report=lab();
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
