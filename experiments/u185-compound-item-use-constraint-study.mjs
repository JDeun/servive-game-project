// U130 independent contract experiment; no actual product integration.
// U185 directly adapts pinned U130 source d4d4239f7220bb18b3183730750b95233fc893ef; synthetic generic use constraints only.
function study(){
 const clone=x=>JSON.parse(JSON.stringify(x)), assert=(ok,msg="expectation")=>{if(!ok)throw Error(msg)};
 class RuleFailure extends Error {}
 const guard=(ok,msg="game condition")=>{if(!ok)throw new RuleFailure(msg);};
 const sort=x=>Array.isArray(x)?x.map(sort):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])])):x;
 const eq=(a,b)=>JSON.stringify(sort(a))===JSON.stringify(sort(b));
 const has=(x,k)=>typeof k==="string"&&Object.hasOwn(x,k);
 const rooms={room:16,yard:7}, binding="U185-u130-use-constraint-fixture-v1";
 const defs={box:{slots:4,container:true,material:"paper",role:"cover"},book:{slots:2,material:"paper",read:true,role:"weight"},cloth:{slots:2,material:"textile",role:"cover"},jacket:{slots:2,host:"liner"},liner:{slots:1,part:"liner"},bottle:{slots:1,container:false},note:{slots:1,read:true},paperFragment:{slots:1,material:"paper"},textileFragment:{slots:1,material:"textile",role:"cover"},abstract:{slots:1},lamp:{slots:1}};
 const seedAssets={box:["box","room",4],book:["book","room",4],cloth:["cloth","room",4],jacket:["jacket","room",0],liner:["liner","jacket",0,"attached"],bottle:["bottle","room",0],note:["note","box",0,"contained"],abstract:["abstract","room",0],lamp:["lamp","yard",0]};
 const seedKnown=["box","book","cloth","jacket","bottle","abstract","lamp"];
 function asset(def,loc,rel="placed"){return{def,loc,rel,kind:"whole",slots:defs[def].slots,role:null,rev:0,owner:"shared",damaged:def==="jacket"||def==="lamp",wet:def==="jacket",content:def==="bottle"?2:0};}
 function initial(){const s={binding,t:0,rev:0,closed:false,assets:{},tokens:{},jobs:{},actors:{},journal:[],results:{},seq:0,waterSpent:0,useConstraints:{}};for(const [id,[def,loc,n,rel]] of Object.entries(seedAssets)){s.assets[id]=asset(def,loc,rel);for(let i=0;i<n;i++)s.tokens[id+"."+i]={root:id,material:defs[def].material,status:"held",holder:id};}for(const a of ["P","N"])s.actors[a]={place:"room",awake:true,tool:true,grant:true,known:[...seedKnown],learned:[],observed:{},viewRev:0};return s;}
 const children=(s,id)=>Object.keys(s.assets).filter(k=>s.assets[k].loc===id);
 function path(s,id){let seen=new Set(),out=[];while(has(s.assets,id)){assert(!seen.has(id),"cycle");seen.add(id);out.push(id);id=s.assets[id].loc;}assert(id===null||has(rooms,id),"location");return{ids:out,room:id};}
 const held=(s,id)=>Object.keys(s.tokens).filter(k=>s.tokens[k].status==="held"&&s.tokens[k].holder===id).sort();
 const wip=(s,id)=>Object.keys(s.tokens).filter(k=>s.tokens[k].status==="wip"&&s.tokens[k].holder===id).sort();
 const occ=(s,r)=>Object.values(s.assets).filter(a=>a.loc===r).reduce((n,a)=>n+a.slots,0);
 const active=j=>["queued","running","paused"].includes(j.status);
 const reserved=j=>["running","paused"].includes(j.status)&&j.locked;
 const sig=(s,ids)=>ids.map(id=>path(s,id).ids.map(k=>[k,s.assets[k].rev]));
 const clash=(s,a,b)=>a.some(x=>b.some(y=>path(s,x).ids.includes(y)||path(s,y).ids.includes(x)));
 function accessible(s,j,id){const a=s.assets[id],p=s.actors[j.actor];guard(a&&a.kind!=="spent"&&path(s,id).room===p.place&&p.awake&&p.grant,"access");guard(path(s,id).ids.every(k=>s.assets[k].owner==="shared"||s.assets[k].owner===j.actor),"permission");return a;}
 const touch=a=>a.rev++;
 function capacity(s,dest,slots){guard(has(rooms,dest)&&occ(s,dest)+slots<=rooms[dest],"capacity");}
 function noChildren(s,id){guard(!children(s,id).length,"contents");}
 function unassigned(a){guard(!a.role,"assigned role");}
 function know(s,actor,id){let p=s.actors[actor];if(!p.known.includes(id))p.known.push(id);}
 function constrained(s,id){return Object.values(s.useConstraints).some(x=>x.target===id&&x.active);}
 function observed(s,actor,id){let a=s.assets[id];know(s,actor,id);s.actors[actor].observed[id]={kind:a.kind,def:a.def,content:a.content,damaged:a.damaged,wet:a.wet,role:a.role,at:s.t};if(a.def==="bottle")s.actors[actor].observed[id].useStatus=constrained(s,id)?"held":"no_active_hold_observed";}
 function publicData(s,actor){const p=s.actors[actor];return{place:p.place,awake:p.awake,known:[...p.known],learned:[...p.learned],observed:clone(p.observed),closed:s.closed,jobs:Object.values(s.jobs).filter(j=>j.actor===actor).map(j=>({id:j.id,action:j.action,status:j.status,stage:j.stage,steps:registry[j.action].steps.length}))};}
 function view(s,actor){assert(has(s.actors,actor),"actor");return{now:s.t,viewRev:s.actors[actor].viewRev,...publicData(s,actor)};}
 const spec=(args,locks,steps)=>({args,locks,steps});
 // Data-only registry. Public input can select an action and references, never effect operations.
 const registry={
  inspect:spec(["target"],["target"],["observe"]),
  move:spec(["target","dest"],["target"],["move"]),
  withdraw:spec(["target","dest"],["target"],["withdraw"]),
  detach:spec(["target"],["target"],["detach"]),
  attach:spec(["target","host"],["target","host"],["attach"]),
  drink:spec(["target"],["target"],["drink"]),
  read:spec(["target"],["target"],["read"]),
  repurpose:spec(["target","role"],["target"],["role"]),
  release:spec(["target"],["target"],["release"]),
  salvage:spec(["target","dest"],["target"],["split","split"]),
  repair:spec(["target","source"],["target","source"],["allocate","repair"]),
  destroy:spec(["target"],["target"],["destroy"]),
  clear:spec(["target","dest"],["target"],["clear"])
 };
 // Stage operators share the only authoritative mutator. Registry entries cannot carry executable user input.
 const effects={
  observe(s,j){const a=accessible(s,j,j.args.target);observed(s,j.actor,j.args.target);const ids=children(s,j.args.target);for(const id of ids)observed(s,j.actor,id);s.actors[j.actor].observed[j.args.target].children=ids;},
  move(s,j){const a=accessible(s,j,j.args.target);unassigned(a);guard(a.rel==="placed"&&a.loc!==j.args.dest,"placement");capacity(s,j.args.dest,a.slots);a.loc=j.args.dest;touch(a);},
  withdraw(s,j){const a=accessible(s,j,j.args.target);guard(a.rel==="contained","not contained");unassigned(a);capacity(s,j.args.dest,a.slots);const parent=s.assets[a.loc];a.loc=j.args.dest;a.rel="placed";touch(a);touch(parent);},
  detach(s,j){const a=accessible(s,j,j.args.target);guard(a.rel==="attached","not attached");const p=s.assets[a.loc],r=path(s,j.args.target).room;capacity(s,r,a.slots);a.loc=r;a.rel="placed";touch(a);touch(p);},
  attach(s,j){const a=accessible(s,j,j.args.target),h=accessible(s,j,j.args.host);guard(j.args.target!==j.args.host&&a.rel==="placed"&&defs[a.def].part&&defs[a.def].part===defs[h.def].host&&!children(s,j.args.host).some(k=>s.assets[k].rel==="attached"),"compatibility");unassigned(a);a.loc=j.args.host;a.rel="attached";touch(a);touch(h);},
  drink(s,j){const a=accessible(s,j,j.args.target);guard(a.def==="bottle"&&a.content>0,"content");guard(!constrained(s,j.args.target),"use constraint");a.content--;s.waterSpent++;touch(a);},
  read(s,j){const a=accessible(s,j,j.args.target);guard(a.kind==="whole"&&defs[a.def].read&&!a.role,"read");let p=s.actors[j.actor];if(!p.learned.includes(j.args.target))p.learned.push(j.args.target);},
  role(s,j){const a=accessible(s,j,j.args.target);guard(["whole","fragment"].includes(a.kind)&&!a.role&&defs[a.def].role===j.args.role,"role");a.role=j.args.role;touch(a);},
  release(s,j){const a=accessible(s,j,j.args.target);guard(a.role,"role");a.role=null;touch(a);},
  split(s,j){const id=j.args.target,a=accessible(s,j,id),p=s.actors[j.actor];guard(p.tool&&["whole","partial","fragment"].includes(a.kind)&&a.rel==="placed","salvage");unassigned(a);noChildren(s,id);const k=held(s,id)[0];guard(k,"material");capacity(s,j.args.dest,1);const out="out:"+j.id+":"+j.stage;assert(!has(s.assets,out),"output identity");const material=s.tokens[k].material;assert(["paper","textile"].includes(material),"material");s.assets[out]=asset(material==="paper"?"paperFragment":"textileFragment",j.args.dest);s.assets[out].kind="fragment";s.assets[out].owner=a.owner;s.tokens[k].holder=out;if(!held(s,id).length){a.kind="spent";a.loc=null;a.slots=0;}else if(a.kind==="whole")a.kind="partial";touch(a);observed(s,j.actor,out);},
  allocate(s,j){const a=accessible(s,j,j.args.target),b=accessible(s,j,j.args.source),p=s.actors[j.actor];guard(p.tool&&a.kind==="whole"&&a.def==="jacket"&&a.damaged&&b.kind==="fragment"&&defs[b.def].material==="textile"&&b.rel==="placed","repair input");unassigned(a);unassigned(b);const k=held(s,j.args.source)[0];guard(k,"input");s.tokens[k].status="wip";s.tokens[k].holder=j.id;if(!held(s,j.args.source).length){b.kind="spent";b.loc=null;b.slots=0;}touch(b);},
  repair(s,j){const a=accessible(s,j,j.args.target);guard(s.actors[j.actor].tool&&a.kind==="whole"&&a.def==="jacket"&&a.damaged,"repair");const keys=wip(s,j.id);assert(keys.length===1,"wip");for(const k of keys){s.tokens[k].status="spent";s.tokens[k].holder=null;}a.damaged=false;touch(a);},
  destroy(s,j){const id=j.args.target,a=accessible(s,j,id);guard(a.rel==="placed"&&["whole","partial","fragment"].includes(a.kind)&&held(s,id).length,"destroy");unassigned(a);noChildren(s,id);for(const k of held(s,id)){s.tokens[k].status="lost";s.tokens[k].holder=null;}a.kind="residue";a.slots=Math.min(a.slots,2);touch(a);},
  clear(s,j){const a=accessible(s,j,j.args.target);guard(a.kind==="residue","not residue");effects.move(s,j);}
 };
 const terminal=(s,j,status)=>{for(const k of wip(s,j.id)){s.tokens[k].status="lost";s.tokens[k].holder=null;}j.status=status;j.locked=false;j.signature=null;};
 function validate(s){
  assert(s.binding===binding&&Number.isInteger(s.t)&&s.t>=0&&Number.isInteger(s.rev)&&s.rev>=0,"binding/clock");
  const src=initial().tokens;assert(eq(Object.keys(src).sort(),Object.keys(s.tokens).sort()),"source universe");
  for(const [k,t] of Object.entries(s.tokens)){assert(t.root===src[k].root&&t.material===src[k].material,"lineage");if(t.status==="held"){const a=s.assets[t.holder];assert(a&&["whole","partial","fragment"].includes(a.kind)&&defs[a.def].material===t.material,"material holder");}else if(t.status==="wip"){const j=s.jobs[t.holder];assert(j&&j.action==="repair"&&active(j)&&j.stage===1,"wip job");}else assert(["spent","lost"].includes(t.status)&&t.holder===null,"terminal token");}
  for(const [id,a] of Object.entries(s.assets)){assert(has(defs,a.def)&&Number.isInteger(a.rev)&&a.rev>=0&&["whole","partial","fragment","spent","residue"].includes(a.kind),"asset");if(a.kind==="spent"){assert(a.loc===null&&a.slots===0&&!held(s,id).length&&!children(s,id).length&&!a.role,"spent asset");continue;}assert(path(s,id).room!==null&&Number.isInteger(a.slots)&&a.slots>0,"asset location");if(a.rel==="contained")assert(s.assets[a.loc]?.kind==="whole"&&defs[s.assets[a.loc].def].container,"container");else if(a.rel==="attached")assert(s.assets[a.loc]?.kind==="whole"&&defs[a.def].part&&defs[a.def].part===defs[s.assets[a.loc].def].host,"attachment");else assert(a.rel==="placed"&&has(rooms,a.loc),"placed");if(a.role)assert(defs[a.def].role===a.role&&["whole","fragment"].includes(a.kind),"role");if(a.kind==="fragment"||a.kind==="partial")assert(held(s,id).length>0,"material");if(a.kind==="residue")assert(!held(s,id).length&&!children(s,id).length&&!a.role,"residue");}
  for(const [key,x] of Object.entries(s.useConstraints)){
   assert(x&&x.target==="bottle"&&idOk(x.causeId)&&key===JSON.stringify([x.target,x.causeId])&&typeof x.active==="boolean"&&Number.isSafeInteger(x.startedAt)&&x.startedAt>=0&&x.startedAt<=s.t&&(x.active?x.endedAt===null:Number.isSafeInteger(x.endedAt)&&x.endedAt>=x.startedAt&&x.endedAt<=s.t),"constraint ledger");
  }
  assert(s.assets.bottle.content+s.waterSpent===2&&s.assets.bottle.content>=0&&s.waterSpent>=0,"water conservation");for(const r of Object.keys(rooms))assert(occ(s,r)<=rooms[r],"capacity");
  let jobs=Object.values(s.jobs);assert(new Set(jobs.filter(active).map(j=>j.actor)).size===jobs.filter(active).length,"one job");for(const j of jobs){assert(has(registry,j.action)&&j.stage>=0&&j.stage<=registry[j.action].steps.length,"job stage");if(j.status==="done")assert(j.stage===registry[j.action].steps.length,"done");if(j.action==="repair"&&active(j)&&j.stage===1)assert(wip(s,j.id).length===1,"required wip");if(reserved(j))assert(j.signature&&j.locks.length,"lock");}
  const locks=jobs.filter(reserved);for(let i=0;i<locks.length;i++)for(let k=i+1;k<locks.length;k++)assert(!clash(s,locks[i].locks,locks[k].locks),"lock conflict");return s;
 }
 const idOk=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,40}$/.test(x);
 function shape(cmd,keys){return eq(Object.keys(cmd).sort(),[...keys].sort());}
 function publicAdmission(s,c){
  if(!has(s.actors,c.actor)||!idOk(c.id)||!["start","pause","resume","abandon"].includes(c.op))return false;
  const p=s.actors[c.actor],common=["actor","id","op","now","viewRev"];
  if(s.closed||c.now!==s.t||c.viewRev!==p.viewRev)return false;
  if(c.op==="start"){if(!shape(c,[...common,"action","args"])||!has(registry,c.action)||!c.args||typeof c.args!=="object"||Array.isArray(c.args))return false;let d=registry[c.action];if(!shape(c.args,d.args)||d.args.some(k=>typeof c.args[k]!=="string"))return false;if(d.locks.some(k=>!p.known.includes(c.args[k])))return false;if(has(c.args,"dest")&&!has(rooms,c.args.dest))return false;if(has(c.args,"role")&&!["cover","weight"].includes(c.args.role))return false;return !Object.values(s.jobs).some(j=>j.actor===c.actor&&active(j));}
  return shape(c,[...common,"job"])&&has(s.jobs,c.job)&&s.jobs[c.job].actor===c.actor&&({pause:["queued","running"],resume:["paused"],abandon:["queued","running","paused"]})[c.op].includes(s.jobs[c.job].status);
 }
 function step(s,j){
  const d=registry[j.action],p=s.actors[j.actor];guard(p.awake&&p.grant,"actor unavailable");
  // Consumed repair input stays reserved by ID even after tombstoning; stage 2 only needs target and WIP.
  const required=j.action==="repair"&&j.stage===1?[j.args.target]:j.locks;
  for(const id of required)accessible(s,j,id);
  if(!j.locked){guard(!Object.values(s.jobs).some(o=>o.id!==j.id&&reserved(o)&&clash(s,j.locks,o.locks)),"busy");j.locked=true;j.signature=sig(s,j.locks);}
  else guard(eq(j.signature,sig(s,j.locks)),"changed target");
  effects[d.steps[j.stage]](s,j);j.stage++;
  for(const id of required)observed(s,j.actor,id);
  if(j.stage===d.steps.length)terminal(s,j,"done");
  else if(j.action==="salvage"&&s.assets[j.args.target].kind==="spent")terminal(s,j,"exhausted");
  else {j.status="running";j.signature=sig(s,j.locks);}
 }
 function tick(s){s.t++;for(const id of Object.keys(s.jobs).sort((a,b)=>s.jobs[a].seq-s.jobs[b].seq)){const j=s.jobs[id];if(!["queued","running"].includes(j.status))continue;const d=clone(s);try{step(d,d.jobs[id]);validate(d);Object.assign(s,d);}catch(e){if(!(e instanceof RuleFailure))throw e;j.status="paused";if(!j.locked)j.signature=null;}}}
 function apply(s,c,channel){
  if(channel==="actor"){if(c.op==="start"){const id=c.actor+":"+c.id,d=registry[c.action];s.jobs[id]={id,actor:c.actor,action:c.action,args:clone(c.args),stage:0,status:"queued",locks:d.locks.map(k=>c.args[k]),locked:false,signature:null,seq:++s.seq};return{accepted:true,job:id};}let j=s.jobs[c.job];if(c.op==="pause")j.status="paused";else if(c.op==="resume")j.status=j.locked?"running":"queued";else terminal(s,j,"abandoned");return{accepted:true};}
  assert(!s.closed,"closed");if(c.op==="tick"){tick(s);return{accepted:true};}
  if(c.op==="close"){s.closed=true;for(const j of Object.values(s.jobs))if(active(j))terminal(s,j,"abandoned");return{accepted:true};}
  if(c.op==="env"){assert(has(s.actors,c.actor)&&["tool","awake","grant","place"].includes(c.field),"event");assert(c.field==="place"?has(rooms,c.value):typeof c.value==="boolean","event value");s.actors[c.actor][c.field]=c.value;return{accepted:true};}
  if(c.op==="hiddenOwner"){assert(has(s.assets,c.target)&&["P","N","shared"].includes(c.owner),"owner");s.assets[c.target].owner=c.owner;touch(s.assets[c.target]);return{accepted:true};}
  if(c.op==="useConstraint"){
   assert(shape(c,["id","op","target","causeId","transition","expectedAssetRevision"])&&c.target==="bottle"&&idOk(c.causeId)&&["start","release"].includes(c.transition),"constraint command");
   const a=s.assets[c.target],k=JSON.stringify([c.target,c.causeId]),prior=s.useConstraints[k];
   assert(c.expectedAssetRevision===a.rev,"stale asset revision");
   if(c.transition==="start"){
    assert(!prior,"cause already used");s.useConstraints[k]={target:c.target,causeId:c.causeId,active:true,startedAt:s.t,endedAt:null};
   }else{assert(prior?.active,"no matching active cause");prior.active=false;prior.endedAt=s.t;}
   touch(a);return{accepted:true};
  }
  throw Error("trusted operation");
 }
 function transact(s,c,channel="actor",opts={}){
  assert(["actor","trusted"].includes(channel),"channel");
  if(!c||typeof c!=="object"||!idOk(c.id)||channel==="actor"&&!has(s.actors,c.actor))return{state:s,result:{accepted:false}};
  const key=channel==="actor"?c.actor+":"+c.id:"trusted:"+c.id;
  if(has(s.results,key)){let prev=s.results[key];return{state:s,result:eq(prev.command,c)?clone(prev.result):{accepted:false}};}
  if(opts.expectedRevision!==undefined&&opts.expectedRevision!==s.rev)return{state:s,result:{accepted:false}};
  if(channel==="actor"&&!publicAdmission(s,c))return{state:s,result:{accepted:false}};
  const d=clone(s),before=Object.fromEntries(Object.keys(s.actors).map(a=>[a,publicData(s,a)]));
  const result=apply(d,c,channel);if(opts.fault==="after-effects")throw Error("injected fault");
  for(const a of Object.keys(d.actors))if(!eq(before[a],publicData(d,a)))d.actors[a].viewRev++;
  d.rev++;d.results[key]={command:clone(c),result:clone(result)};d.journal.push({channel,command:clone(c),result:clone(result)});
  validate(d);if(opts.fault==="before-publish")throw Error("injected fault");return{state:d,result:clone(result)};
 }
 function restore(raw){let v=JSON.parse(raw);validate(v);let s=initial();for(const e of v.journal){const next=transact(s,e.command,e.channel);assert(next.state!==s&&eq(next.result,e.result),"journal replay");s=next.state;}assert(eq(s,v),"snapshot replay");return s;}
 const rows=[];let boundaries=0,combos=0,faults=0;
 function test(name,fn){try{fn();rows.push({name,pass:true});}catch(e){rows.push({name,pass:false,error:String(e.message)});}}
 function fixture(){let s=initial(),n=0;const act=(actor,op,fields={},opts={})=>{const v=view(s,actor),c={actor,id:"r"+(++n),op,now:v.now,viewRev:v.viewRev,...fields};const x=transact(s,c,"actor",opts);s=x.state;return x.result;};const env=(op,fields={},opts={})=>{const x=transact(s,{id:"e"+(++n),op,...fields},"trusted",opts);s=x.state;return x.result;};const start=(action,args,actor="P")=>act(actor,"start",{action,args});const tick=()=>env("tick");const job=(action,args,actor="P")=>{let r=start(action,args,actor);assert(r.accepted,"admission");tick();return r.job;};return{get s(){return s},act,env,start,tick,job};}
 function rejected(fn){let b=false;try{fn();}catch{b=true;}assert(b,"expected error");}
 const status=(f,id)=>f.s.jobs[id].status;
 function fragment(f){let j=f.job("salvage",{target:"cloth",dest:"room"});f.tick();assert(status(f,j)==="done");return"out:"+j+":0";}
 test("A01 registry fixed step and argument contract",()=>{for(const d of Object.values(registry)){assert(d.steps.length&&d.steps.every(k=>has(effects,k))&&d.locks.every(k=>d.args.includes(k)));}});
 test("A02 unknown action and injected effects rejected",()=>{let f=fixture();assert(!f.start("unknown",{target:"book"}).accepted&&!f.start("drink",{target:"bottle",effect:"mint"}).accepted&&f.s.rev===0);});
 test("A03 unknown child cannot be targeted before inspection",()=>{let f=fixture();assert(!f.start("withdraw",{target:"note",dest:"room"}).accepted);f.job("inspect",{target:"box"});assert(f.start("withdraw",{target:"note",dest:"room"}).accepted);});
 test("A04 inspect costs time and private discovery",()=>{let f=fixture();let r=f.start("inspect",{target:"box"});assert(r.accepted&&f.s.t===0&&!view(f.s,"P").known.includes("note"));f.tick();assert(view(f.s,"P").known.includes("note")&&!view(f.s,"N").known.includes("note"));});
 test("A05 moving container keeps actual child",()=>{let f=fixture();f.job("move",{target:"box",dest:"yard"});assert(f.s.assets.note.loc==="box"&&path(f.s,"note").room==="yard");});
 test("A06 inspect withdraw preserves same child",()=>{let f=fixture();f.job("inspect",{target:"box"});f.job("withdraw",{target:"note",dest:"room"});assert(f.s.assets.note.loc==="room"&&children(f.s,"box").length===0);});
 test("A07 detach and attach same actual component",()=>{let f=fixture();f.job("inspect",{target:"jacket"});f.job("detach",{target:"liner"});assert(f.s.assets.liner.loc==="room"&&f.s.assets.jacket.wet);f.job("attach",{target:"liner",host:"jacket"});assert(f.s.assets.liner.loc==="jacket");});
 test("A08 content consumption leaves original packaging",()=>{let f=fixture();f.job("drink",{target:"bottle"});f.job("drink",{target:"bottle"});assert(f.s.assets.bottle.content===0&&f.s.assets.bottle.kind==="whole"&&f.s.waterSpent===2);});
 test("A09 competing consumption cannot exceed budget",()=>{let f=fixture();f.job("drink",{target:"bottle"});f.start("drink",{target:"bottle"});const n=f.start("drink",{target:"bottle"},"N");assert(n.accepted);f.tick();assert(f.s.waterSpent===2&&status(f,n.job)==="paused");});
 test("A10 role and release preserve tokens",()=>{let f=fixture();f.job("repurpose",{target:"cloth",role:"cover"});f.job("release",{target:"cloth"});assert(held(f.s,"cloth").length===4&&!f.s.assets.cloth.role);});
 test("A11 destructive action blocked by role",()=>{let f=fixture();f.job("repurpose",{target:"book",role:"weight"});let id=f.job("destroy",{target:"book"});assert(status(f,id)==="paused"&&held(f.s,"book").length===4);});
 test("A12 learned knowledge persists after destruction",()=>{let f=fixture();f.job("read",{target:"book"});f.job("destroy",{target:"book"});assert(f.s.actors.P.learned.includes("book")&&!f.s.actors.N.learned.includes("book")&&f.s.assets.book.kind==="residue");});
 test("A13 salvage output feeds actual repair",()=>{let f=fixture(),out=fragment(f);let id=f.job("repair",{target:"jacket",source:out});assert(wip(f.s,id).length===1&&f.s.assets[out].kind==="spent"&&f.s.assets.jacket.damaged);f.tick();assert(status(f,id)==="done"&&!f.s.assets.jacket.damaged&&f.s.assets.jacket.wet&&wip(f.s,id).length===0&&f.s.tokens["cloth.0"].status==="spent");});
 test("A14 paper fragment not textile repair input",()=>{let f=fixture();let j=f.job("salvage",{target:"book",dest:"room"});f.tick();let id=f.job("repair",{target:"jacket",source:"out:"+j+":0"});assert(status(f,id)==="paused"&&f.s.assets.jacket.damaged);});
 test("A15 pause retains WIP; resume does not allocate twice",()=>{let f=fixture(),out=fragment(f),j=f.job("repair",{target:"jacket",source:out});f.act("P","pause",{job:j});f.tick();assert(wip(f.s,j).length===1);f.act("P","resume",{job:j});f.tick();assert(status(f,j)==="done"&&f.s.tokens["cloth.0"].status==="spent");});
 test("A16 abandon terminalizes assigned WIP, no refund",()=>{let f=fixture(),out=fragment(f),j=f.job("repair",{target:"jacket",source:out});f.act("P","abandon",{job:j});assert(f.s.tokens["cloth.0"].status==="lost"&&f.s.assets.jacket.damaged&&f.s.assets[out].kind==="spent");});
 test("A17 destroyed source cannot mint salvage output",()=>{let f=fixture();f.job("destroy",{target:"cloth"});let j=f.job("salvage",{target:"cloth",dest:"room"});assert(status(f,j)==="paused"&&Object.keys(f.s.assets).length===9);});
 test("A18 abstract name cannot create material",()=>{let f=fixture();let j=f.job("salvage",{target:"abstract",dest:"room"});assert(status(f,j)==="paused"&&Object.keys(f.s.assets).length===9);});
 test("A19 residue remains until actual clear",()=>{let f=fixture();let n=occ(f.s,"room");f.job("destroy",{target:"cloth"});assert(occ(f.s,"room")===n);f.job("clear",{target:"cloth",dest:"yard"});assert(occ(f.s,"room")===n-2&&f.s.assets.cloth.loc==="yard");});
 test("A20 contents block destruction until withdrawn",()=>{let f=fixture();let j=f.job("destroy",{target:"box"});assert(status(f,j)==="paused"&&f.s.assets.note.loc==="box");f.act("P","abandon",{job:j});f.job("inspect",{target:"box"});f.job("withdraw",{target:"note",dest:"room"});f.job("destroy",{target:"box"});assert(f.s.assets.box.kind==="residue");});
 test("A21 output from partial source survives tool loss",()=>{let f=fixture();let j=f.job("salvage",{target:"cloth",dest:"room"});f.env("env",{actor:"P",field:"tool",value:false});f.tick();assert(status(f,j)==="paused"&&held(f.s,"cloth").length===3&&has(f.s.assets,"out:"+j+":0"));f.env("env",{actor:"P",field:"tool",value:true});f.act("P","resume",{job:j});f.tick();assert(status(f,j)==="done"&&held(f.s,"cloth").length===2);});
 test("A22 hidden owner does not alter public admission",()=>{let a=fixture(),b=fixture();b.env("hiddenOwner",{target:"cloth",owner:"N"});assert(eq(view(a.s,"P"),view(b.s,"P")));const x=a.start("salvage",{target:"cloth",dest:"room"}),y=b.start("salvage",{target:"cloth",dest:"room"});assert(x.accepted&&y.accepted);a.tick();b.tick();assert(a.s.jobs[x.job].stage===1&&b.s.jobs[y.job].stage===0&&status(b,y.job)==="paused");});
 test("A23 hidden reservation not exposed at admission",()=>{let f=fixture();let j=f.job("salvage",{target:"cloth",dest:"room"});f.act("P","pause",{job:j});const before=view(f.s,"N");let q=f.start("destroy",{target:"cloth"},"N");assert(q.accepted&&before.known.includes("cloth"));f.tick();assert(status(f,q.job)==="paused"&&held(f.s,"cloth").length===3);});
 test("A24 remote target queues without lock then blocks actual attempt",()=>{let f=fixture();let j=f.start("inspect",{target:"lamp"});assert(j.accepted&&!f.s.jobs[j.job].locked);f.tick();assert(status(f,j.job)==="paused"&&!f.s.jobs[j.job].locked);});
 test("A25 actor sleep prevents next committed stage",()=>{let f=fixture(),out=fragment(f),j=f.job("repair",{target:"jacket",source:out});f.env("env",{actor:"P",field:"awake",value:false});f.tick();assert(status(f,j)==="paused"&&f.s.assets.jacket.damaged&&wip(f.s,j).length===1);});
 test("A26 changed target signature cannot silently complete",()=>{let f=fixture(),out=fragment(f),j=f.job("repair",{target:"jacket",source:out});f.env("hiddenOwner",{target:"jacket",owner:"P"});f.tick();assert(status(f,j)==="paused"&&wip(f.s,j).length===1&&f.s.assets.jacket.damaged);});
 test("A27 read view no side effect and no private fields",()=>{let f=fixture();const b=clone(f.s),v=view(f.s,"P");v.known.push("fake");v.observed.fake={};assert(eq(b,f.s)&&!has(v,"rev")&&!has(v,"tokens")&&!has(v,"journal"));});
 test("A28 stale visible time and revision rejected",()=>{let f=fixture(),v=view(f.s,"P");f.tick();let c={actor:"P",id:"old",op:"start",now:v.now,viewRev:v.viewRev,action:"drink",args:{target:"bottle"}};assert(!transact(f.s,c).result.accepted);v=view(f.s,"P");f.start("inspect",{target:"box"});c={...c,now:v.now,viewRev:v.viewRev};assert(!transact(f.s,c).result.accepted);});
 test("A29 actor request namespaces and canonical retry",()=>{let s=initial(),c={id:"same",actor:"P",op:"start",now:0,viewRev:0,action:"drink",args:{target:"bottle"}};let a=transact(s,c),b=transact(a.state,{...c,actor:"N"}),retry=transact(b.state,sort(c));assert(a.result.accepted&&b.result.accepted&&retry.state===b.state&&eq(retry.result,a.result));assert(!transact(b.state,{...c,action:"read",args:{target:"book"}}).result.accepted);});
 test("A30 internal CAS independent from public view",()=>{let f=fixture();let old=f.s.rev;f.env("hiddenOwner",{target:"book",owner:"N"});const v=view(f.s,"P"),c={actor:"P",id:"a",op:"start",now:v.now,viewRev:v.viewRev,action:"inspect",args:{target:"box"}};assert(!transact(f.s,c,"actor",{expectedRevision:old}).result.accepted&&transact(f.s,c,"actor",{expectedRevision:f.s.rev}).result.accepted);});
 test("A31 injected commit faults preserve old snapshot",()=>{let f=fixture();f.start("salvage",{target:"cloth",dest:"room"});let s=f.s,b=clone(s),c={id:"fault",op:"tick"};for(const fault of ["after-effects","before-publish"]){rejected(()=>transact(s,c,"trusted",{fault}));assert(eq(s,b));faults++;}assert(eq(transact(s,c,"trusted").state,transact(s,c,"trusted").state));});
 test("A32 game failure commits elapsed time but not failed effect",()=>{let f=fixture();let j=f.start("destroy",{target:"box"});f.tick();assert(f.s.t===1&&f.s.jobs[j.job].stage===0&&held(f.s,"box").length===4&&status(f,j.job)==="paused");});
 test("A33 closure preserves earlier outputs, terminates WIP",()=>{let f=fixture(),out=fragment(f),j=f.job("repair",{target:"jacket",source:out});f.env("close");assert(f.s.closed&&status(f,j)==="abandoned"&&f.s.tokens["cloth.0"].status==="lost"&&has(f.s.assets,"out:P:r1:1"));rejected(()=>f.tick());});
 test("A34 replay at cross-family boundaries",()=>{let f=fixture();const ck=()=>{assert(eq(restore(JSON.stringify(f.s)),f.s));boundaries++;};ck();let j=f.start("salvage",{target:"cloth",dest:"room"});ck();f.tick();ck();f.tick();ck();let q=f.start("repair",{target:"jacket",source:"out:"+j.job+":0"});ck();f.tick();ck();f.act("P","pause",{job:q.job});ck();f.act("P","resume",{job:q.job});ck();f.tick();ck();f.job("inspect",{target:"box"});ck();f.job("withdraw",{target:"note",dest:"room"});ck();f.job("destroy",{target:"box"});ck();f.job("clear",{target:"box",dest:"yard"});ck();f.env("close");ck();});
 test("A35 balanced source tampering rejected by replay",()=>{let f=fixture();fragment(f);let v=clone(f.s);v.tokens["cloth.0"].holder="cloth";v.tokens["cloth.2"].holder="out:P:r1:0";rejected(()=>restore(JSON.stringify(v)));});
 test("A36 journal duplicates and view tampering rejected",()=>{let f=fixture();f.job("inspect",{target:"box"});let v=clone(f.s);v.journal.push(v.journal[0]);rejected(()=>restore(JSON.stringify(v)));v=clone(f.s);v.actors.N.known.push("note");rejected(()=>restore(JSON.stringify(v)));});
 test("A37 mixed action conditions",()=>{for(const tool of [false,true])for(const grant of [false,true])for(const owner of ["shared","N"])for(const actor of ["P","N"]){let f=fixture();f.env("env",{actor,field:"tool",value:tool});f.env("env",{actor,field:"grant",value:grant});f.env("hiddenOwner",{target:"cloth",owner});let j=f.job("salvage",{target:"cloth",dest:"room"},actor);let expected=tool&&grant&&(owner==="shared"||owner===actor);assert((f.s.jobs[j].stage===1)===expected);combos++;}});
 test("A38 ancestor and child competing operations",()=>{let f=fixture();f.job("inspect",{target:"box"},"N");let a=f.start("move",{target:"box",dest:"yard"}),b=f.start("withdraw",{target:"note",dest:"room"},"N");f.tick();assert(status(f,a.job)==="done"&&status(f,b.job)==="paused"&&f.s.assets.note.loc==="box");});
 test("A39 no public trusted event injection",()=>{let f=fixture();assert(!f.act("P","env",{field:"grant",value:true}).accepted&&!f.act("P","tick").accepted&&f.s.t===0);});
 test("A40 same material paper fragment cannot inherit book reading",()=>{let f=fixture();let j=f.job("salvage",{target:"book",dest:"room"});f.tick();let x=f.job("read",{target:"out:"+j+":0"});assert(status(f,x)==="paused"&&!f.s.actors.P.learned.length);});
 test("A41 unexpected stage fault aborts entire tick",()=>{let f=fixture();f.start("salvage",{target:"cloth",dest:"room"});const s=f.s,b=clone(s),old=effects.split;effects.split=()=>{throw Error("unexpected engine failure");};try{rejected(()=>transact(s,{id:"fault-step",op:"tick"},"trusted"));assert(eq(s,b));faults++;}finally{effects.split=old;}});
 test("A42 invalid effect draft fails validation rather than becoming a game pause",()=>{let f=fixture();f.start("drink",{target:"bottle"});const s=f.s,b=clone(s),old=effects.drink;effects.drink=(d,j)=>{old(d,j);d.waterSpent+=3;};try{rejected(()=>transact(s,{id:"invalid-draft",op:"tick"},"trusted"));assert(eq(s,b));faults++;}finally{effects.drink=old;}});
 test("A43 later tick engine fault preserves previous committed partial output",()=>{let f=fixture();let j=f.job("salvage",{target:"cloth",dest:"room"});const s=f.s,b=clone(s),old=effects.split;effects.split=()=>{throw Error("engine");};try{rejected(()=>transact(s,{id:"later-fault",op:"tick"},"trusted"));assert(eq(s,b)&&has(s.assets,"out:"+j+":0")&&held(s,"cloth").length===3);faults++;}finally{effects.split=old;}const result=transact(s,{id:"later-fault",op:"tick"},"trusted");assert(result.state.jobs[j].status==="done");});
 test("A44 missing WIP in successful allocation is a commit invariant failure",()=>{let f=fixture(),out=fragment(f);f.start("repair",{target:"jacket",source:out});let s=f.s,b=clone(s),old=effects.allocate;effects.allocate=()=>{};try{rejected(()=>transact(s,{id:"wip-fault",op:"tick"},"trusted"));assert(eq(s,b));faults++;}finally{effects.allocate=old;}});
 // U185: actual U130 item-specific action and trusted transaction path.
 function hold(f,causeId,transition="start",revision=f.s.assets.bottle.rev){
  return f.env("useConstraint",{target:"bottle",causeId,transition,expectedAssetRevision:revision});
 }
 const attempt=(f,actor="P")=>f.job("drink",{target:"bottle"},actor);
 test("C01 hidden restriction does not change public admission",()=>{const a=fixture(),b=fixture();hold(b,"a");assert(eq(view(a.s,"P"),view(b.s,"P")));const x=attempt(a),y=attempt(b);assert(status(a,x)==="done"&&status(b,y)==="paused"&&b.s.waterSpent===0);});
 test("C02 two active causes, clearing one leaves other",()=>{const f=fixture();hold(f,"a");hold(f,"b");hold(f,"a","release");assert(constrained(f.s,"bottle")&&f.s.assets.bottle.content===2);const j=attempt(f);assert(status(f,j)==="paused"&&f.s.waterSpent===0);});
 test("C03 last explicit release restores eligibility not stock",()=>{const f=fixture();attempt(f);hold(f,"a");hold(f,"b");hold(f,"a","release");hold(f,"b","release");assert(!constrained(f.s,"bottle")&&f.s.assets.bottle.content===1&&f.s.waterSpent===1);const j=attempt(f);assert(status(f,j)==="done"&&f.s.waterSpent===2);});
 test("C04 same transport retry no duplicate support",()=>{const s=initial(),cmd={id:"h",op:"useConstraint",target:"bottle",causeId:"a",transition:"start",expectedAssetRevision:0};const a=transact(s,cmd,"trusted"),b=transact(a.state,cmd,"trusted");assert(b.state===a.state&&eq(a.result,b.result)&&Object.keys(b.state.useConstraints).length===1);});
 test("C05 different transport ID cannot start same semantic cause twice",()=>{const f=fixture();hold(f,"a");const s=f.s,b=clone(s);rejected(()=>hold(f,"a"));assert(eq(f.s,b));});
 test("C06 stale release and wrong-cause release fail closed",()=>{const f=fixture();hold(f,"a");hold(f,"b");let b=clone(f.s);rejected(()=>hold(f,"a","release",1));rejected(()=>hold(f,"missing","release"));assert(eq(f.s,b)&&constrained(f.s,"bottle"));});
 test("C07 released cause identity cannot be reused",()=>{const f=fixture();hold(f,"a");hold(f,"a","release");const b=clone(f.s);rejected(()=>hold(f,"a"));assert(eq(f.s,b));});
 test("C08 inspect is actor-local; release does not rewrite older observations",()=>{const f=fixture();hold(f,"a");f.job("inspect",{target:"bottle"});assert(view(f.s,"P").observed.bottle.useStatus==="held"&&!Object.hasOwn(view(f.s,"N").observed,"bottle"));hold(f,"a","release");assert(view(f.s,"P").observed.bottle.useStatus==="held");f.job("inspect",{target:"bottle"});assert(view(f.s,"P").observed.bottle.useStatus==="no_active_hold_observed");});
 test("C09 new constraint before queued completion prevents debit",()=>{const f=fixture(),j=f.start("drink",{target:"bottle"}).job;hold(f,"a");f.tick();assert(status(f,j)==="paused"&&f.s.waterSpent===0&&f.s.assets.bottle.content===2);});
 test("C10 unrelated item action remains available",()=>{const f=fixture();hold(f,"a");const j=f.job("read",{target:"book"});assert(status(f,j)==="done"&&f.s.actors.P.learned.includes("book")&&constrained(f.s,"bottle"));});
 test("C11 actor channel cannot inject authority constraint",()=>{const s=initial(),x=transact(s,{id:"forge",actor:"P",op:"useConstraint",target:"bottle",causeId:"a",transition:"start",expectedAssetRevision:0});assert(!x.result.accepted&&x.state===s);});
 test("C12 save replay detects forged clearance even with conserved quantity",()=>{const f=fixture();hold(f,"a");hold(f,"b");hold(f,"a","release");assert(eq(restore(JSON.stringify(f.s)),f.s));const x=clone(f.s),k=JSON.stringify(["bottle","b"]);x.useConstraints[k].active=false;x.useConstraints[k].endedAt=x.t;rejected(()=>restore(JSON.stringify(x)));});
 test("C13 system fault rolls back entire uncommitted restriction",()=>{const f=fixture();const s=f.s,b=clone(s);rejected(()=>transact(s,{id:"fault-h",op:"useConstraint",target:"bottle",causeId:"a",transition:"start",expectedAssetRevision:0},"trusted",{fault:"after-effects"}));assert(eq(s,b));});
 let compoundCases=0,successfulCases=0,blockedCases=0;
 test("C14 all 32 combined access and use-state fixtures conserve and replay",()=>{for(const a of [false,true])for(const b of [false,true])for(const owner of ["shared","N"])for(const grant of [false,true])for(const actor of ["P","N"]){const f=fixture();if(a)hold(f,"a");if(b)hold(f,"b");f.env("hiddenOwner",{target:"bottle",owner});f.env("env",{actor,field:"grant",value:grant});const j=attempt(f,actor);const ok=!a&&!b&&grant&&(owner==="shared"||owner===actor);assert((status(f,j)==="done")===ok&&f.s.waterSpent===Number(ok)&&f.s.assets.bottle.content+f.s.waterSpent===2&&eq(restore(JSON.stringify(f.s)),f.s));compoundCases++;if(ok)successfulCases++;else blockedCases++;}assert(compoundCases===32);});
 test("C15 independent same-tick requests cannot create water",()=>{const f=fixture();attempt(f);hold(f,"a");hold(f,"b");hold(f,"a","release");hold(f,"b","release");let p=f.start("drink",{target:"bottle"}),n=f.start("drink",{target:"bottle"},"N");assert(p.accepted&&n.accepted);f.tick();assert(f.s.waterSpent===2&&f.s.assets.bottle.content===0&&[p.job,n.job].filter(j=>status(f,j)==="done").length===1);});
 return{study:"U185",basisStudy:"U130",binding,execution:"isolated JavaScript; same stored function body; native verification separate",registeredActions:Object.keys(registry),stageOperators:Object.keys(effects),named:rows.length,passed:rows.filter(x=>x.pass).length,failed:rows.filter(x=>!x.pass).length,replayBoundaries:boundaries,conditionCombinations:combos,faultVariants:faults,compoundMatrix:{cases:compoundCases,successfulCases,blockedCases},originalRegression:{count:44,passed:rows.slice(0,44).filter(x=>x.pass).length},newChecks:{count:rows.length-44,passed:rows.slice(44).filter(x=>x.pass).length},results:rows};
}
const result=study();
console.log(JSON.stringify(result,null,2));
if(result.failed)process.exitCode=1;
