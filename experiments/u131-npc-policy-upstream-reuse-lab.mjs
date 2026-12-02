// U131 research-only: pinned source loading, not a product loader or security sandbox.
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=dirname(fileURLToPath(import.meta.url)), yukaRoot=process.argv[2];
if(!yukaRoot)throw Error('usage: node experiments/u131-npc-policy-upstream-reuse-lab.mjs YUKA_CHECKOUT');
const pins={
  "src/core/Logger.js": "cc6a50710cb303e76cf05439520b20f4637b157f",
  "src/goal/Goal.js": "b103b7507df7e626ef21994b3a4590ba3b5ea8a5",
  "src/goal/CompositeGoal.js": "71d7623c512f13207081abb6fcc50ffd9a2ed8de",
  "src/goal/GoalEvaluator.js": "2fcd07bd37e808fb4a5150f791596d31150e1140",
  "src/goal/Think.js": "0ace44379fa071415ee76a491838af02e62dee42",
  "LICENSE": "ae665aadbb9b0cd884d8d72556dce0689db9a611"
};
function pinned(path,sha){const b=readFileSync(path);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('pin mismatch: '+path);return b.toString('utf8');}
const raw=pinned(resolve(root,'u130-integrated-action-registry-lab.mjs'),'d4d4239f7220bb18b3183730750b95233fc893ef');
const modules=Object.entries(pins).map(([p,h])=>pinned(resolve(yukaRoot,p),h));
const upstream=Function(modules.slice(0,-1).map(x=>x.replace(/^import .*;\r?$/gm,'').replace(/^export .*;\r?$/gm,'')).join('\n')+'\nreturn {Think,GoalEvaluator};')();
function runStudy(raw,Think,GoalEvaluator){
 const copy=x=>JSON.parse(JSON.stringify(x)),check=(x,m="expectation")=>{if(!x)throw Error(m);};
 const extract=s=>s.slice(s.indexOf("function study()"),s.indexOf("\nconst result=study();"));
 const before=Function(extract(raw)+"\nreturn study();")();
 check(before.named===44&&before.failed===0,"U130 regression");
 let body=extract(raw);
 const edit=(a,b)=>{check(body.includes(a)&&body.indexOf(a)===body.lastIndexOf(a),"ambiguous patch: "+a.slice(0,70));body=body.replace(a,b);};
 edit('learned:[],observed:{},viewRev:0','learned:[],observed:{},reports:[],needs:{thirst:5,material:3},viewRev:0');
 edit('observed:clone(p.observed),closed:s.closed','observed:clone(p.observed),reports:clone(p.reports),needs:clone(p.needs),closed:s.closed');
 edit('id:j.id,action:j.action,status:j.status,stage:j.stage,steps:registry[j.action].steps.length','id:j.id,action:j.action,args:clone(j.args),status:j.status,stage:j.stage,failedAt:j.failedAt??null,finishedAt:j.finishedAt??null,steps:registry[j.action].steps.length');
 edit('j.status=status;j.locked=false;j.signature=null;','j.status=status;j.finishedAt=s.t;j.locked=false;j.signature=null;');
 edit('if(!(e instanceof RuleFailure))throw e;j.status="paused";','if(!(e instanceof RuleFailure))throw e;j.failedAt=s.t;j.status="paused";');
 edit('  if(c.op==="hiddenOwner"){','  if(c.op==="receive"){assert(has(s.actors,c.actor)&&typeof c.origin==="string"&&/^[A-Za-z0-9_-]{1,40}$/.test(c.origin)&&Number.isInteger(c.issued)&&c.issued>=0&&c.issued<=s.t&&["available","empty","unknown"].includes(c.claim)&&(c.replaces===null||typeof c.replaces==="string"&&c.replaces!==c.origin),"report");let p=s.actors[c.actor],old=p.reports.find(r=>r.origin===c.origin);let row={origin:c.origin,issued:c.issued,claim:c.claim,replaces:c.replaces,received:s.t};if(old){assert(old.issued===row.issued&&old.claim===row.claim&&old.replaces===row.replaces,"origin conflict");return{accepted:true};}p.reports.push(row);return{accepted:true};}\n  if(c.op==="need"){assert(has(s.actors,c.actor)&&["thirst","material"].includes(c.need)&&Number.isInteger(c.value)&&c.value>=0&&c.value<=10,"need");s.actors[c.actor].needs[c.need]=c.value;return{accepted:true};}\n  if(c.op==="hiddenOwner"){');
 // Successful drinking changes the actor's own authored need, not the world's independent source budget.
 edit('a.content--;s.waterSpent++;touch(a);','a.content--;s.waterSpent++;s.actors[j.actor].needs.thirst=Math.max(0,s.actors[j.actor].needs.thirst-5);touch(a);');
 // Re-run existing tests on the narrow research extension, then expose original engine functions.
 const extended=Function(body+"\nreturn study();")();
 check(extended.named===44&&extended.failed===0,"extended U130 regression");
 const head=body.slice(0,body.indexOf(' test("A01 registry'));
 check(head.length>0&&head.length<body.length,"test boundary");
 const engine=Function(head+"\nreturn {initial,transact,view,restore,eq,held,registry};\n}\nreturn study();")();
 const {initial,transact,view,restore,eq,held}=engine;
 const order=(a,b)=>a<b?-1:a>b?1:0;
 function belief(v){
  const direct=v.observed.bottle,dt=direct?.at??-1;
  const rows=v.reports.filter(r=>r.issued>dt);
  const replaced=new Set(rows.filter(r=>r.replaces!==null&&v.reports.some(old=>old.origin===r.replaces&&old.issued<r.issued)).map(r=>r.replaces));
  const live=rows.filter(r=>!replaced.has(r.origin));
  const values=new Set(live.map(r=>r.claim).filter(c=>c!=="unknown"));
  const last=Math.max(dt,...live.map(r=>r.received),-1);
  if(live.length){if(values.size!==1||live.some(r=>r.claim==="unknown"))return{value:"unknown",last,origins:live.map(r=>r.origin).sort()};return{value:[...values][0],last,origins:live.map(r=>r.origin).sort()};}
  return{value:direct?(direct.content>0?"available":"empty"):"unknown",last,origins:[]};
 }
 function candidates(v){
  if(v.closed||!v.awake)return[];
  const b=belief(v),list=[];
  const canRetry=(action,target,stamp)=>!v.jobs.some(j=>j.action===action&&j.args.target===target&&j.failedAt!==null&&j.failedAt>=stamp&&["paused","abandoned"].includes(j.status));
  if(v.needs.thirst>0&&v.known.includes("bottle")){
   if(b.value==="available"&&canRetry("drink","bottle",b.last))list.push({id:"drink",score:30+v.needs.thirst,args:{target:"bottle"}});
   else if(b.value!=="empty"&&canRetry("inspect","bottle",b.last))list.push({id:"inspect",score:20+v.needs.thirst,args:{target:"bottle"}});
  }
  if(v.needs.material>0&&v.known.includes("cloth")&&!v.jobs.some(j=>j.action==="salvage"&&j.args.target==="cloth"&&(j.status==="done"||j.stage>0))&&canRetry("salvage","cloth",v.observed.cloth?.at??-1))list.push({id:"salvage",score:10+v.needs.material,args:{target:"cloth",dest:"room"}});
  return list;
 }
 const selectRef=cs=>[...cs].sort((a,b)=>b.score-a.score||order(a.id,b.id))[0]?.id??null;
 class Evaluator extends GoalEvaluator{constructor(id){super(1);this.id=id;}calculateDesirability(o){return o.scores[this.id];}setGoal(o){o.choice=this.id;}}
 let yukaCalls=0;
 function selectYuka(cs){
  if(!cs.length)return null;
  check(cs.every(c=>Number.isFinite(c.score))&&new Set(cs.map(c=>c.id)).size===cs.length,"candidate contract");
  const lo=Math.min(...cs.map(c=>c.score)),hi=Math.max(...cs.map(c=>c.score));
  const owner={uuid:"local-evaluator",scores:Object.fromEntries(cs.map(c=>[c.id,hi===lo?1:(c.score-lo)/(hi-lo)])),choice:null};
  const brain=new Think(owner);
  for(const id of cs.map(c=>c.id).sort(order).reverse())brain.addEvaluator(new Evaluator(id));
  brain.arbitrate();yukaCalls++;return owner.choice;
 }
 function decide(v,select=selectYuka){
  if(v.closed||!v.awake)return null;
  const active=v.jobs.find(j=>["queued","running","paused"].includes(j.status));
  if(active){
   if(active.status==="paused")return{op:"abandon",job:active.id};
   // Keep existing non-urgent work; only an authored critical thirst may preempt salvage.
   if(active.action==="salvage"&&v.needs.thirst>=9&&belief(v).value==="available")return{op:"abandon",job:active.id};
   return null;
  }
  const cs=candidates(v),chosen=cs.find(c=>c.id===select(cs));
  return chosen?{op:"start",action:chosen.id,args:copy(chosen.args)}:null;
 }
 function fixture(select=selectYuka){let s=initial(),n=0;
  const actor=(a,fields)=>{const v=view(s,a),c={actor:a,id:"a"+(++n),now:v.now,viewRev:v.viewRev,...fields},r=transact(s,c);s=r.state;return r.result;};
  const trusted=(op,fields={})=>{const r=transact(s,{id:"e"+(++n),op,...fields},"trusted");s=r.state;return r.result;};
  const receive=(a,origin,claim,issued=s.t,replaces=null)=>trusted("receive",{actor:a,origin,claim,issued,replaces});
  const policy=(a="N")=>{let p=decide(view(s,a),select);return p?{proposal:p,result:actor(a,p)}:{proposal:null,result:null};};
  return{get s(){return s;},actor,trusted,receive,policy,tick:()=>trusted("tick"),view:a=>view(s,a)};
 }
 let rows=[],boundaries=0,combos=0;const test=(name,fn)=>{try{fn();rows.push({name,pass:true});}catch(e){rows.push({name,pass:false,error:String(e.message)});}};
 const bad=fn=>{let x=false;try{fn();}catch{x=true;}check(x,"expected rejection");};
 test("N01 pinned U130 original and extended regressions",()=>check(before.passed===44&&extended.passed===44));
 test("N02 actual upstream arbitration parity with negative and tied scores",()=>{for(const x of [-3,0,5])for(const y of [-3,0,5])for(const z of [-3,0,5]){let cs=[{id:"drink",score:x},{id:"inspect",score:y},{id:"salvage",score:z}];check(selectYuka(cs)===selectRef(cs));check(selectYuka(cs.slice().reverse())===selectRef(cs));combos+=2;}});
 test("N03 empty candidates produce no goal",()=>check(selectYuka([])===null&&selectRef([])===null));
 test("N04 private report alters only receiving NPC belief",()=>{let f=fixture();f.receive("N","r1","available");check(belief(f.view("N")).value==="available"&&belief(f.view("P")).value==="unknown");check(decide(f.view("N")).action==="drink"&&decide(f.view("P")).action==="inspect");});
 test("N05 hidden owner never changes same projected proposal",()=>{let f=fixture(),g=fixture();f.receive("N","r1","available");g.receive("N","r1","available");g.trusted("hiddenOwner",{target:"bottle",owner:"P"});check(eq(f.view("N"),g.view("N"))&&eq(decide(f.view("N")),decide(g.view("N"))));check(f.policy().result.accepted&&g.policy().result.accepted);f.tick();g.tick();check(f.s.waterSpent===1&&g.s.waterSpent===0);});
 test("N06 delivery duplicate origin no extra belief or view revision",()=>{let f=fixture();f.receive("N","r1","available");let v=f.view("N");f.receive("N","r1","available");check(eq(v,f.view("N"))&&f.s.actors.N.reports.length===1);});
 test("N07 conflicting independent origins require inspection",()=>{let f=fixture();f.receive("N","r1","available");f.receive("N","r2","empty");check(belief(f.view("N")).value==="unknown"&&decide(f.view("N")).action==="inspect");});
 test("N08 correction only recipient and original evidence preserved",()=>{let f=fixture();f.receive("P","r1","available");f.receive("N","r1","available");f.tick();f.receive("N","r2","empty",1,"r1");check(belief(f.view("P")).value==="available"&&belief(f.view("N")).value==="empty"&&f.s.actors.N.reports.length===2);});
 test("N09 actual inspection supersedes older report for observer only",()=>{let f=fixture();f.receive("N","r1","empty");f.actor("N",{op:"start",action:"inspect",args:{target:"bottle"}});f.tick();check(belief(f.view("N")).value==="available"&&f.s.actors.N.reports.length===1&&belief(f.view("P")).value==="unknown");});
 test("N10 newer report can reopen uncertainty with contrary reports",()=>{let f=fixture();f.actor("N",{op:"start",action:"inspect",args:{target:"bottle"}});f.tick();f.tick();f.receive("N","r2","empty");f.receive("N","r3","available");check(belief(f.view("N")).value==="unknown");});
 test("N11 same-origin conflicting content rejected atomically",()=>{let f=fixture();f.receive("N","r1","available");let b=copy(f.s);bad(()=>f.receive("N","r1","empty"));check(eq(b,f.s));});
 test("N12 two actors compete for one remaining unit on same actual engine",()=>{let f=fixture();f.actor("P",{op:"start",action:"drink",args:{target:"bottle"}});f.tick();f.receive("N","r1","available");f.actor("P",{op:"start",action:"drink",args:{target:"bottle"}});let q=f.policy();f.tick();check(f.s.waterSpent===2&&f.s.jobs[q.result.job].status==="paused");});
 test("N13 failure is not global truth and bounded replan",()=>{let f=fixture();f.receive("N","r1","available");f.trusted("hiddenOwner",{target:"bottle",owner:"P"});let q=f.policy();f.tick();check(f.s.jobs[q.result.job].status==="paused"&&belief(f.view("N")).value==="available"&&!f.s.actors.N.observed.bottle);check(f.policy().proposal.op==="abandon");let r=f.policy();check(r.proposal.action==="inspect");f.tick();check(f.s.jobs[r.result.job].status==="paused");f.policy();check(f.policy().proposal.action==="salvage");});
 test("N14 new evidence permits new attempt after failure",()=>{let f=fixture();f.receive("N","r1","available");f.trusted("hiddenOwner",{target:"bottle",owner:"P"});f.policy();f.tick();f.policy();f.tick();f.receive("N","r2","available");f.trusted("hiddenOwner",{target:"bottle",owner:"shared"});let q=f.policy();check(q.proposal.action==="drink");f.tick();check(f.s.waterSpent===1);});
 test("N15 own needs decrease only after actual drink",()=>{let f=fixture();f.receive("N","r1","available");f.policy();check(f.view("N").needs.thirst===5);f.tick();check(f.view("N").needs.thirst===0&&f.view("P").needs.thirst===5);});
 test("N16 intent retained while salvage active and mild thirst",()=>{let f=fixture();f.trusted("need",{actor:"N",need:"thirst",value:0});let a=f.policy();check(a.proposal.action==="salvage");f.tick();f.receive("N","r1","available");f.trusted("need",{actor:"N",need:"thirst",value:6});check(f.policy().proposal===null);f.tick();check(f.s.jobs[a.result.job].status==="done"&&held(f.s,"cloth").length===2);});
 test("N17 critical thirst preempts without undoing actual salvage",()=>{let f=fixture();f.trusted("need",{actor:"N",need:"thirst",value:0});let a=f.policy();f.tick();f.receive("N","r1","available");f.trusted("need",{actor:"N",need:"thirst",value:9});check(f.policy().proposal.op==="abandon");check(f.s.jobs[a.result.job].status==="abandoned"&&held(f.s,"cloth").length===3);check(f.policy().proposal.action==="drink");f.tick();check(f.s.waterSpent===1);});
 test("N18 closed or asleep NPC no new proposal",()=>{let f=fixture();f.trusted("env",{actor:"N",field:"awake",value:false});check(f.policy().proposal===null);f.trusted("env",{actor:"N",field:"awake",value:true});f.trusted("close");check(f.policy().proposal===null);});
 test("N19 policy cannot mutate its supplied view or authority",()=>{let f=fixture();f.receive("N","r1","available");let s=copy(f.s),v=f.view("N"),b=copy(v);decide(v);check(eq(v,b)&&eq(f.s,s)&&!Object.hasOwn(v,"tokens")&&!Object.hasOwn(v,"rev"));});
 test("N20 fixed policy reference and Yuka full trace equivalence",()=>{let a=fixture(selectRef),b=fixture(selectYuka);for(const f of [a,b]){f.receive("N","r1","available");for(let i=0;i<5;i++){f.policy();f.tick();}f.trusted("close");}check(eq(a.s,b.s));});
 test("N21 replay across report decision failure recovery and completion",()=>{let f=fixture();const ck=()=>{check(eq(restore(JSON.stringify(f.s)),f.s));boundaries++;};ck();f.receive("N","r1","available");ck();f.trusted("hiddenOwner",{target:"bottle",owner:"P"});ck();f.policy();ck();f.tick();ck();f.policy();ck();f.tick();ck();f.receive("N","r2","available");ck();f.trusted("hiddenOwner",{target:"bottle",owner:"shared"});ck();f.policy();ck();f.tick();ck();f.trusted("close");ck();});
 test("N22 forged private receipt rejected by replay",()=>{let f=fixture();f.receive("N","r1","available");let b=copy(f.s);b.actors.P.reports.push(copy(b.actors.N.reports[0]));bad(()=>restore(JSON.stringify(b)));});
 test("N23 actor cannot inject report or need via public API",()=>{let f=fixture();check(!f.actor("N",{op:"receive",origin:"r1",issued:0,claim:"available",replaces:null}).accepted&&!f.actor("N",{op:"need",need:"thirst",value:0}).accepted&&f.s.rev===0);});
 test("N24 independent contradictory report does not auto grant a resource",()=>{let f=fixture();f.receive("N","r1","available");f.receive("N","r2","empty");f.policy();f.tick();check(f.s.waterSpent===0&&f.view("N").needs.thirst===5);});
 return{study:"U131",execution:"isolated JavaScript; pinned U130 source + pinned upstream Yuka module bodies",originalRegression:{passed:before.passed,named:before.named},extendedRegression:{passed:extended.passed,named:extended.named},named:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).length,replayBoundaries:boundaries,arbitrationComparisons:combos,yukaArbitrateCalls:yukaCalls,results:rows};
}
const result=runStudy(raw,upstream.Think,upstream.GoalEvaluator);
console.log(JSON.stringify(result,null,2));
if(result.failed)process.exitCode=1;
