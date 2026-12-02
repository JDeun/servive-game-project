// Research-only fixed-source runner, not a product loader or security sandbox.
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=dirname(fileURLToPath(import.meta.url)),[tinyRoot,pathRoot,graphRoot]=process.argv.slice(2);
if(!tinyRoot||!pathRoot||!graphRoot)throw Error('usage: node experiments/u136-population-lod-and-aggregate-lab.mjs TINYQUEUE_CHECKOUT NGRAPH_PATH_CHECKOUT GRAPHLIB_CHECKOUT');
const ownPins={
  "u102-turn-threshold-region-lab.mjs": "cf2f0251ec7139b6c26925f2dee7852bdce9c71d",
  "u130-integrated-action-registry-lab.mjs": "d4d4239f7220bb18b3183730750b95233fc893ef",
  "u132-upstream-scheduler-routing-lab.mjs": "7eb73a510f8c86ddb23099ffcd46c622bfe595e7",
  "u133-broadcast-energy-routing-lab.mjs": "f06dd967154b533f307ff20fbc1cb26a1fabbe49",
  "u134-shared-energy-service-lab.mjs": "fef37905ffea96ab0adbbb438e161782aac040d5",
  "u135-long-horizon-economy-lab.mjs": "fe40cf41f9ddb6d8cae30e25e977311f50a77edd"
},upstreamPins={
  "tiny": {
    "repo": "mourner/tinyqueue",
    "ref": "6f4349d466d79c6ccd3d243f26356efd65ac5b05",
    "files": {
      "index.js": "813c9eb8539fcc78918e0835c852153a4a159478",
      "LICENSE": "2b7cd9d34ce49efe275c407edad891f7db085052"
    }
  },
  "path": {
    "repo": "anvaka/ngraph.path",
    "ref": "3dba5d04ace3317b487bee1f6e0e614ae57cd4f5",
    "files": {
      "a-star/NodeHeap.js": "10d2410e4db29f3d3f31d66581b007904927cf28",
      "a-star/makeSearchStatePool.js": "56477a3d88802dba157a701ca529d077126b8938",
      "a-star/heuristics.js": "049e733d7023d827938d6edc3107671ff956e72b",
      "a-star/defaultSettings.js": "39ca7f5522fdcdc91789dddc35c070947cff2c58",
      "a-star/a-star.js": "16fbc0726c282dbcc8551e4cdf2304a4b27532f1",
      "LICENSE": "bba5b4ae0346535e70a9589f9cbb0060119fef32"
    }
  }
},graphPin={
  "repo": "dagrejs/graphlib",
  "ref": "b68a0f9131f35ce08b59a66f37b90e7d2de792e6",
  "files": {
    "dist/graphlib.cjs": "efbf962fc3f719832ce43d32baea9ce25abb504a",
    "LICENSE": "7d7dd94248124266417a4438f2e8900578b637a8"
  }
};
function pinned(p,sha){let b=readFileSync(p);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('pin mismatch: '+p);return b.toString('utf8');}
const own=Object.entries(ownPins).map(([p,h])=>pinned(resolve(root,p),h));
const mods=Object.fromEntries(Object.entries(upstreamPins).map(([k,g])=>[k,Object.entries(g.files).map(([p,h])=>pinned(resolve(k==='tiny'?tinyRoot:pathRoot,p),h))]));
const graphFiles=Object.entries(graphPin.files).map(([p,h])=>pinned(resolve(graphRoot,p),h));
function run136(own,mods,graphFiles){
 const check=(v,m="expectation")=>{if(!v)throw Error(m);},copy=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const patch=(s,a,b)=>{check(s.includes(a)&&s.indexOf(a)===s.lastIndexOf(a),"anchor "+a.slice(0,100));return s.replace(a,b);};
 const source=own[5].slice(own[5].indexOf("function run135("),own[5].indexOf("\nconst result=run135(own,mods,graphFiles);"));
 const previous=Function(patch(source,' return{study:"U135",',' return{extension:ext,route,TinyQueue,closure,rules,study:"U135",')+"\nreturn run135;")()(own,mods,graphFiles);
 check(previous.passed===29&&previous.failed===0,"U135 regression");
 const {route,TinyQueue,closure,rules}=previous;
 let ext=patch(previous.extension,'binding="U135-economy-fixture"','binding="U136-lod-fixture"');
 ext=patch(ext,'const s={econ:econInitial(),binding','const s={lod:lodInitial(),econ:econInitial(),binding');
 ext=patch(ext,'economy:econView(s,actor),routes:','economy:econView(s,actor),residentObservations:clone(s.lod.known[actor]),routes:');
 ext=patch(ext,'  inspectStock:spec(',`  identifyResident:spec(["place"],[],["identifyResident"]),
  meetResident:spec(["resident"],[],["meetResident"]),
  discoverResident:spec(["place"],[],["discoverResident"]),
  inspectStock:spec(`);
 ext=patch(ext,' const effects={',` const effects={
  identifyResident(s,j){let z=s.lod,p=s.actors[j.actor],b=z.cohorts[j.args.place];guard(z.enabled&&p.place===j.args.place&&b&&b.some(x=>x>0),"resident unavailable");let h=b.findLastIndex(x=>x>0);b[h]--;let id="resident-"+(++z.serial);assert(!has(z.residents,id),"resident id");z.residents[id]={id,place:p.place,hunger:h,sourceRegion:p.place,created:s.t,contacts:[]};recordEncounter(s,j.actor,id);},
  discoverResident(s,j){let z=s.lod,p=s.actors[j.actor];guard(z.enabled&&p.place===j.args.place,"resident unavailable");let r=Object.values(z.residents).filter(r=>r.place===p.place&&!has(z.known[j.actor],r.id)).sort((a,b)=>a.id<b.id?-1:1)[0];guard(r,"resident unavailable");recordEncounter(s,j.actor,r.id);},
  meetResident(s,j){let r=s.lod.residents[j.args.resident];guard(s.lod.enabled&&r&&r.place===s.actors[j.actor].place,"resident unavailable");recordEncounter(s,j.actor,r.id);},`);
 ext=patch(ext,'if(econActions.includes(c.action)&&!econAdmission(s,c))return false;',`if(["identifyResident","discoverResident"].includes(c.action)&&(!s.lod.enabled||!has(rooms,c.args.place)||p.place!==c.args.place))return false;if(c.action==="meetResident"&&(!s.lod.enabled||!has(s.lod.known[c.actor],c.args.resident)))return false;if(econActions.includes(c.action)&&!econAdmission(s,c))return false;`);
 ext=patch(ext,'const due=takeDue(s);aidPhase(s);for','const due=takeDue(s);aidPhase(s);lodMovePhase(s);for');
 ext=patch(ext,'radioPhase(s,due);economyPhase(s);}','radioPhase(s,due);economyPhase(s);lodFoodPhase(s);}');
 ext=patch(ext,'  if(c.op==="activateEconomy"){',`  if(c.op==="activateLOD"){assert(s.econ.enabled&&!s.lod.enabled,"enable LOD once after economy");s.lod.enabled=true;return{accepted:true};}
  if(c.op==="schedulePopulationMove"){let z=s.lod,e=routeDefs.find(x=>x.id===c.edge);assert(z.enabled&&idOk(c.event)&&!has(z.events,"event:"+c.event)&&e&&Number.isSafeInteger(c.at)&&c.at>s.t&&["cohort","resident"].includes(c.kind),"population move");if(c.kind==="cohort")assert(Number.isSafeInteger(c.count)&&c.count>0&&c.count<=12,"population count");else assert(has(z.residents,c.resident),"resident reference");z.events["event:"+c.event]={id:"event:"+c.event,edge:c.edge,kind:c.kind,count:c.kind==="cohort"?c.count:1,resident:c.kind==="resident"?c.resident:null,at:c.at,moved:0,status:"scheduled"};return{accepted:true};}
  if(c.op==="activateEconomy"){`);
 ext=patch(ext,' function validate(s){\n  validateEconomy(s);',' function validate(s){\n  validateEconomy(s);validateLOD(s);');
 ext=patch(ext,' const econActions=[',` const hungerBins=()=>Array(21).fill(0);
 function lodInitial(){let c=Object.fromEntries(Object.keys(rooms).map(p=>[p,hungerBins()]));c.room[0]=2;c.room[2]=1;c.yard[0]=2;c.yard[2]=2;c.bridge[1]=2;c.lane[1]=3;return{enabled:false,cohorts:c,residents:{},serial:0,known:{P:{},N:{}},events:{},spent:[]};}
 function recordEncounter(s,a,id){let z=s.lod,r=z.residents[id];r.contacts.push({actor:a,at:s.t});z.known[a][id]={id,place:r.place,at:s.t};}
 function lodMovePhase(s){let z=s.lod;if(!z.enabled)return;let q=new TinyQueue(Object.values(z.events).filter(e=>e.status==="scheduled").slice(),(a,b)=>a.at-b.at||(a.id<b.id?-1:a.id>b.id?1:0));while(q.length&&q.peek().at<=s.t){let m=q.pop();assert(m.at===s.t,"population move clock");let e=routeDefs.find(r=>r.id===m.edge);if(s.roadOpen[e.id]){if(m.kind==="cohort"){let a=z.cohorts[e.from],b=z.cohorts[e.to];for(let h=20;h>=0&&m.moved<m.count;h--){let n=Math.min(a[h],m.count-m.moved);a[h]-=n;b[h]+=n;m.moved+=n;}}else{let r=z.residents[m.resident];if(r.place===e.from){r.place=e.to;m.moved=1;}}}m.status=m.moved===m.count?"done":m.moved?"partial":"failed";}}
 function lodFoodPhase(s){let z=s.lod;if(!z.enabled)return;
  for(let place of Object.keys(z.cohorts).sort()){
   let prior=z.cohorts[place],next=hungerBins(),shifted=hungerBins();for(let h=0;h<=20;h++)shifted[Math.min(20,h+1)]+=prior[h];
   let local=Object.values(z.residents).filter(r=>r.place===place).sort((a,b)=>a.id<b.id?-1:1);for(let r of local)r.hunger=Math.min(20,r.hunger+1);
   let food=Object.values(s.econ.tokens).filter(t=>t.loc==="stock:"+place&&t.kind==="food"),i=0;
   const consume=(mode,id)=>{let t=food[i++];assert(t&&t.loc==="stock:"+place,"finite cohort food");t.loc="consumed";z.spent.push({token:t.id,place,at:s.t,mode,resident:id});};
   // Each updated person's bin is evaluated once; reductions go into a separate output.
   const grouped=Array.from({length:21},()=>[]);for(let r of local)grouped[r.hunger].push(r);
   for(let h=20;h>=0;h--){if(h>=3){for(let r of grouped[h])if(i<food.length){consume("resident",r.id);r.hunger=Math.max(0,h-5);}
     let n=Math.min(shifted[h],food.length-i);for(let k=0;k<n;k++)consume("cohort",null);next[Math.max(0,h-5)]+=n;next[h]+=shifted[h]-n;
    }else next[h]+=shifted[h];}
   z.cohorts[place]=next;
  }
 }
 function lodSummary(s){let z=s.lod,out={};for(let place of Object.keys(z.cohorts)){let bins=z.cohorts[place].slice();for(let r of Object.values(z.residents))if(r.place===place)bins[r.hunger]++;out[place]={bins,pop:bins.reduce((n,x)=>n+x,0),unmet:bins.slice(3).reduce((n,x)=>n+x,0),stock:count(s,"stock:"+place,"food")};}return out;}
 function detail(s,id){let r=s.lod.residents[id];return r.place===s.actors.P.place?"local-identified":"remote-identified";}
 function validateLOD(s){let z=s.lod,seed=lodInitial();assert(typeof z.enabled==="boolean"&&(!z.enabled||s.econ.enabled),"lod flag");assert(eq(Object.keys(z.cohorts).sort(),Object.keys(seed.cohorts).sort()),"cohort regions");let population=0;for(let b of Object.values(z.cohorts)){assert(Array.isArray(b)&&b.length===21&&b.every(x=>Number.isSafeInteger(x)&&x>=0),"bins");population+=b.reduce((a,b)=>a+b,0);}
  assert(Number.isInteger(z.serial)&&z.serial>=0&&z.serial===Object.keys(z.residents).length&&population+z.serial===12,"population conservation");
  for(let [id,r] of Object.entries(z.residents)){assert(id===r.id&&/^resident-[1-9][0-9]*$/.test(id)&&Number(id.slice(9))<=z.serial&&has(rooms,r.place)&&has(rooms,r.sourceRegion)&&Number.isInteger(r.hunger)&&r.hunger>=0&&r.hunger<=20&&Number.isInteger(r.created)&&r.created>=0&&r.created<=s.t&&Array.isArray(r.contacts)&&r.contacts.length>0,"resident identity");for(let x of r.contacts)assert(has(s.actors,x.actor)&&Number.isInteger(x.at)&&x.at>=r.created&&x.at<=s.t,"encounter");}
  for(let a of ["P","N"])for(let [id,r] of Object.entries(z.known[a]))assert(r.id===id&&has(z.residents,id)&&has(rooms,r.place)&&Number.isInteger(r.at)&&z.residents[id].contacts.some(c=>c.actor===a&&c.at===r.at),"private encounter");
  let spentIds=new Set();for(let x of z.spent){assert(!spentIds.has(x.token)&&s.econ.tokens[x.token]?.kind==="food"&&s.econ.tokens[x.token].loc==="consumed"&&has(rooms,x.place)&&Number.isInteger(x.at)&&x.at>0&&x.at<=s.t&&(x.mode==="cohort"?x.resident===null:x.mode==="resident"&&has(z.residents,x.resident)),"lod food ledger");spentIds.add(x.token);}
  for(let [id,m] of Object.entries(z.events)){assert(id===m.id&&routeDefs.some(e=>e.id===m.edge)&&["cohort","resident"].includes(m.kind)&&Number.isInteger(m.count)&&m.count>0&&m.count<=12&&(m.kind==="resident"?m.count===1&&has(z.residents,m.resident):m.resident===null)&&Number.isInteger(m.moved)&&m.moved>=0&&m.moved<=m.count&&Number.isInteger(m.at)&&(m.status==="scheduled"?m.at>s.t&&m.moved===0:m.at<=s.t&&(m.status==="done"?m.moved===m.count:m.status==="partial"?m.moved>0&&m.moved<m.count:m.status==="failed"&&m.moved===0)),"population move ledger");}
 }
 const econActions=[`);
 const regression=Function("TinyQueue","closure","rules","route",ext+"\nreturn study();")(TinyQueue,closure,rules,route);check(regression.passed===44&&regression.named===44,"disabled compatibility "+JSON.stringify(regression.results.filter(r=>!r.pass)));
 const head=ext.slice(0,ext.indexOf(' test("A01 registry'));check(head.length>0&&head.length<ext.length);
 const api=Function("TinyQueue","closure","rules","route",head+"\nreturn {initial,transact,view,restore,eq,chooseNPC,count,lodSummary,detail};\n}\nreturn study();")(TinyQueue,closure,rules,route);
 const rows=[];let boundaries=0;const scales=[];
 const test=(name,f)=>{try{let detail=f();rows.push({name,pass:true,...(detail===undefined?{}:{detail})});}catch(e){rows.push({name,pass:false,error:String(e.message)});}};
 const reject=f=>{let b=false;try{f();}catch{b=true;}check(b,"expected rejection");};
 function fixture(auto=false,lod=true){let s=api.initial(),n=0;
  const trust=(op,fields={},opts={})=>{let r=api.transact(s,{id:"e"+(++n),op,...fields},"trusted",opts);s=r.state;return r.result;};
  const act=(a,fields)=>{let v=api.view(s,a),r=api.transact(s,{id:"a"+(++n),actor:a,now:v.now,viewRev:v.viewRev,...fields});s=r.state;return r.result;};
  const start=(a,action,args={})=>act(a,{op:"start",action,args}),tick=()=>trust("tick"),job=(a,action,args={})=>{let r=start(a,action,args);check(r.accepted,"admission");tick();return r.job;};
  const at=(a,place)=>trust("env",{actor:a,field:"place",value:place}),move=(event,edge,count,when=s.t+1)=>trust("schedulePopulationMove",{event,edge,count,at:when,kind:"cohort"}),residentMove=(event,edge,resident,when=s.t+1)=>trust("schedulePopulationMove",{event,edge,resident,at:when,kind:"resident"});
  trust("activateEconomy",{auto});if(lod)trust("activateLOD");return{get s(){return s;},trust,act,start,tick,job,at,move,residentMove,view:a=>api.view(s,a),summary:()=>api.lodSummary(s),stock:(loc,k="food")=>api.count(s,loc,k)};
 }
 const status=(f,j)=>f.s.jobs[j].status;
 const population=f=>Object.values(f.summary()).reduce((n,r)=>n+r.pop,0);
 const activeKnown=f=>Object.keys(f.s.lod.residents);
 test("L01 existing U135 actual runner and disabled U130 compatibility",()=>check(previous.passed===29&&regression.passed===44));
 test("L02 explicit activation preserves anonymous population and original economy",()=>{let f=fixture();check(population(f)===12&&activeKnown(f).length===0&&Object.keys(f.s.econ.tokens).length===20&&!f.view("P").residentObservations["resident-1"]);reject(()=>f.trust("activateLOD"));});
 test("L03 view and planning do not materialize population or advance time",()=>{let f=fixture(),b=copy(f.s);for(let i=0;i<20;i++){f.view("P");f.view("N");}check(api.eq(b,f.s));});
 test("L04 explicit encounter atomically removes one anonymous unit",()=>{let f=fixture(),j=f.start("P","identifyResident",{place:"room"});check(j.accepted&&activeKnown(f).length===0);f.tick();let r=f.s.lod.residents["resident-1"];check(status(f,j.job)==="done"&&r.created===1&&r.contacts.length===1&&population(f)===12&&f.s.lod.cohorts.room.reduce((a,b)=>a+b,0)===2&&f.view("P").residentObservations[r.id].at===1&&!f.view("N").residentObservations[r.id]);});
 test("L05 same identified person reencountered, not duplicated or anonymized",()=>{let f=fixture();f.job("P","identifyResident",{place:"room"});f.job("P","travel",{edge:"direct"});check(api.detail(f.s,"resident-1")==="remote-identified");f.job("P","travel",{edge:"back"});f.job("P","meetResident",{resident:"resident-1"});check(activeKnown(f).length===1&&f.s.lod.residents["resident-1"].contacts.length===2&&api.detail(f.s,"resident-1")==="local-identified"&&population(f)===12);});
 test("L06 two encounters compete for one remaining anonymous resident",()=>{let f=fixture();f.at("P","bridge");f.at("N","bridge");f.job("P","identifyResident",{place:"bridge"});let a=f.start("P","identifyResident",{place:"bridge"}),b=f.start("N","identifyResident",{place:"bridge"});f.tick();check(status(f,a.job)==="done"&&status(f,b.job)==="paused"&&activeKnown(f).length===2&&population(f)===12);});
 test("L07 known reference and current location checked separately",()=>{let f=fixture();f.job("P","identifyResident",{place:"room"});check(!f.start("N","meetResident",{resident:"resident-1"}).accepted);f.residentMove("r","direct","resident-1");f.tick();let old=f.view("P").residentObservations["resident-1"];check(old.place==="room"&&f.s.lod.residents["resident-1"].place==="yard");let j=f.job("P","meetResident",{resident:"resident-1"});check(status(f,j)==="paused"&&f.s.lod.residents["resident-1"].contacts.length===1);});
 test("L08 actual scheduled background migration keeps total and checks route",()=>{let f=fixture();f.move("one","direct",2);check(f.summary().room.pop===3);f.tick();check(f.summary().room.pop===1&&f.summary().yard.pop===6&&population(f)===12);f.move("two","back",3);f.trust("road",{edge:"back",open:false});f.tick();check(f.s.lod.events["event:two"].status==="failed"&&f.summary().yard.pop===6);});
 test("L09 same tick moves compete for actual remaining population",()=>{let f=fixture();f.move("a","direct",2);f.move("b","via1",2);f.tick();check(f.s.lod.events["event:a"].moved===2&&f.s.lod.events["event:b"].moved===1&&f.s.lod.events["event:b"].status==="partial"&&population(f)===12);});
 test("L10 remote cohort consumes actual U135 stock without player action",()=>{let f=fixture();let n=f.stock("stock:yard");f.tick();check(f.stock("stock:yard")<n&&f.s.lod.spent.some(x=>x.place==="yard")&&f.s.actors.P.place==="room");});
 test("L11 individual actions and cohort cannot consume same shared lot",()=>{let f=fixture();f.at("P","lane");f.tick();let j=f.job("P","takeStock",{place:"lane",kind:"food"});check(status(f,j)==="done"&&f.stock("stock:lane")===0&&!f.s.lod.spent.some(x=>x.place==="lane")&&f.stock("actor:P")===3);});
 test("L12 arriving aid consumed once across original and cohort ledgers",()=>{let f=fixture();f.trust("announceAid",{aid:"r",dest:"yard",units:3});f.trust("dispatchAid",{aid:"r",at:1});f.tick();check(f.s.econ.aid.r.arrived===3&&f.stock("outside")===1&&new Set(f.s.lod.spent.map(x=>x.token)).size===f.s.lod.spent.length&&Object.keys(f.s.econ.tokens).length===20);});
 test("L13 promotion without personal grant preserves aggregate demand and inventory",()=>{let a=fixture(),b=fixture();a.tick();b.job("P","identifyResident",{place:"room"});for(let i=0;i<12;i++){a.tick();b.tick();check(api.eq(a.summary(),b.summary()),"aggregate mismatch "+i);}check(activeKnown(b).length===1&&population(b)===12&&a.stock("actor:P")===b.stock("actor:P"));});
 test("L14 existing important NPC remains exact and expiry happens remotely",()=>{let f=fixture();let o=f.job("P","offerTrade",{recipient:"N",give:"food",want:"supply"});f.job("N","acceptTrade",{offer:o});f.job("N","travel",{edge:"direct"});let held=f.stock("actor:N");for(let i=0;i<4;i++)f.tick();check(f.s.actors.N.place==="yard"&&f.s.econ.offers[o].status==="expired"&&f.stock("actor:N")===held&&f.s.jobs[o].actor==="P");});
 test("L15 identified remote residents retain contacts and continue hunger",()=>{let f=fixture();f.job("P","identifyResident",{place:"room"});f.residentMove("r","direct","resident-1");f.tick();let before=copy(f.s.lod.residents["resident-1"]);for(let i=0;i<6;i++)f.tick();let r=f.s.lod.residents["resident-1"];check(r.place==="yard"&&r.created===before.created&&same(r.contacts,before.contacts)&&r.hunger>before.hunger);});
 test("L16 snapshot replay across promote/migrate/reencounter",()=>{let f=fixture(),ck=()=>{check(api.eq(api.restore(JSON.stringify(f.s)),f.s));boundaries++;};ck();f.job("P","identifyResident",{place:"room"});ck();f.residentMove("r","direct","resident-1");ck();f.tick();ck();f.job("P","travel",{edge:"direct"});ck();f.job("P","meetResident",{resident:"resident-1"});ck();f.move("m","back",2);ck();f.tick();ck();f.trust("close");ck();});
 test("L17 population and balanced ledger forgery rejected",()=>{let f=fixture();f.job("P","identifyResident",{place:"room"});let v=copy(f.s);v.lod.cohorts.room[0]++;reject(()=>api.restore(JSON.stringify(v)));v=copy(f.s);v.lod.residents["resident-1"].hunger=20;reject(()=>api.restore(JSON.stringify(v)));});
 test("L18 tick rollback includes promotion migration and food",()=>{let f=fixture();f.move("m","direct",1);f.start("P","identifyResident",{place:"room"});let b=copy(f.s);reject(()=>f.trust("tick",{}, {fault:"before-publish"}));check(api.eq(b,f.s));f.tick();check(population(f)===12&&activeKnown(f).length===1&&f.s.lod.events["event:m"].moved===1);});
 test("L19 closure stops background simulation, pending event preserved",()=>{let f=fixture();f.move("m","direct",1,3);f.trust("close");let b=copy(f.s);reject(()=>f.tick());check(api.eq(b,f.s));});
 test("L20 public input cannot inject population or probe unknown IDs",()=>{let f=fixture();check(!f.act("P",{op:"activateLOD"}).accepted&&!f.act("P",{op:"schedulePopulationMove",event:"x",edge:"direct",kind:"cohort",count:1,at:1}).accepted&&!f.start("P","meetResident",{resident:"resident-99"}).accepted);});
 // Independent homogeneous reference, not the product or the full U135 policy. State visits are counts, not timings.
 function scale(n,horizon,seed){
  const R=20,H=21,rand=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const persons=Array.from({length:n},(_,i)=>({id:i,region:rand()%R,hunger:rand()%H})),bins=Array.from({length:R},()=>Array(H).fill(0));
  for(let p of persons)bins[p.region][p.hunger]++;
  let inventory=bins.map(b=>Math.floor(b.reduce((a,b)=>a+b,0)*2.5)),stockA=inventory.slice(),stockB=inventory.slice(),outside=inventory.map(x=>Math.floor(x/3)),extA=outside.slice(),extB=outside.slice(),usedA=0,usedB=0,individualVisits=0,binVisits=0;
  const summary=()=>{let b=Array.from({length:R},()=>Array(H).fill(0));for(let p of persons)b[p.region][p.hunger]++;return b;};
  for(let t=1;t<=horizon;t++){
   for(let r=0;r<R;r++)if((t+r)%7===0){let a=Math.min(extA[r],3),b=Math.min(extB[r],3);extA[r]-=a;extB[r]-=b;stockA[r]+=a;stockB[r]+=b;}
   // Per-person oracle assigns once at updated hunger ordered by urgency then stable ID.
   let buckets=Array.from({length:R},()=>Array.from({length:H},()=>[]));
   for(let p of persons){p.hunger=Math.min(20,p.hunger+1);buckets[p.region][p.hunger].push(p);individualVisits++;}
   for(let r=0;r<R;r++)for(let h=20;h>=3;h--)for(let p of buckets[r][h])if(stockA[r]>0){stockA[r]--;usedA++;p.hunger=Math.max(0,h-5);}
   // Aggregate kernel has the same single-stage policy with separate shifted/output bins.
   for(let r=0;r<R;r++){let shifted=Array(H).fill(0),next=Array(H).fill(0);for(let h=0;h<H;h++){shifted[Math.min(20,h+1)]+=bins[r][h];binVisits++;}for(let h=20;h>=0;h--){let k=h>=3?Math.min(shifted[h],stockB[r]):0;stockB[r]-=k;usedB+=k;next[Math.max(0,h-5)]+=k;next[h]+=shifted[h]-k;}bins[r]=next;}
   check(same(summary(),bins)&&same(stockA,stockB)&&same(extA,extB)&&usedA===usedB,"scale mismatch "+n+" "+t);
  }
  const total=inventory.reduce((a,b)=>a+b,0)+outside.reduce((a,b)=>a+b,0);check(stockB.reduce((a,b)=>a+b,0)+extB.reduce((a,b)=>a+b,0)+usedB===total,"scale finite budget");
  let individualBytes=JSON.stringify({persons,stock:stockA,external:extA,consumed:usedA}).length,aggregateBytes=JSON.stringify({bins,stock:stockB,external:extB,consumed:usedB}).length;
  return{population:n,regions:R,horizon,individualTransitionVisits:individualVisits,binTransitionVisits:binVisits,individualSnapshotAsciiBytes:individualBytes,aggregateSnapshotAsciiBytes:aggregateBytes,consumed:usedA,unmet:bins.reduce((n,b)=>n+b.slice(3).reduce((a,b)=>a+b,0),0),allTurnDistributionsMatch:true};
 }
 // Separate, deterministic high hunger test without repeatedly allocating to a reduced bin.
 test("L21 average-only demand loses threshold distribution",()=>{let a=[0,6],b=[3,3];check(a.reduce((x,y)=>x+y,0)===b.reduce((x,y)=>x+y,0)&&a.filter(h=>h>=3).length===1&&b.filter(h=>h>=3).length===2);});
 test("L22 100 to 10000 anonymous individuals vs bins, 30/90 turns and two seeds",()=>{for(let n of [100,1000,5000,10000])for(let h of [30,90])for(let seed of [19,42])scales.push({...scale(n,h,seed),seed});return{cases:scales.length,totalTurnComparisons:scales.reduce((n,r)=>n+r.horizon,0)};});
 // Fix L15 fixture by testing a known actual remote arrival after high hunger; no multiple same-tick feed.
 test("L23 very hungry residents and cohorts may consume at most once per tick",()=>{let f=fixture();f.at("P","yard");for(let i=0;i<18;i++)f.tick();f.job("P","identifyResident",{place:"yard"});let id="resident-1",h=f.s.lod.residents[id].hunger;check(h>=15);f.trust("announceAid",{aid:"late",dest:"yard",units:4});f.trust("dispatchAid",{aid:"late",at:f.s.t+1});f.tick();let received=f.s.lod.spent.filter(x=>x.at===f.s.t&&x.resident===id);check(received.length===1&&f.s.lod.residents[id].hunger===Math.min(20,h+1)-5);});
 test("L24 a second observer discovers the same existing resident without creating another",()=>{let f=fixture();f.job("P","identifyResident",{place:"room"});check(!f.view("N").residentObservations["resident-1"]);f.job("N","discoverResident",{place:"room"});check(activeKnown(f).length===1&&population(f)===12&&f.view("N").residentObservations["resident-1"].id==="resident-1"&&f.s.lod.residents["resident-1"].contacts.length===2);f.job("N","meetResident",{resident:"resident-1"});check(activeKnown(f).length===1&&f.s.lod.residents["resident-1"].contacts.length===3);});
 test("L25 private discovery admits on public place, not hidden resident existence",()=>{let a=fixture(),b=fixture();a.job("P","identifyResident",{place:"room"});b.tick();check(api.eq(a.view("N"),b.view("N")));let x=a.start("N","discoverResident",{place:"room"}),y=b.start("N","discoverResident",{place:"room"});check(x.accepted&&y.accepted);a.tick();b.tick();check(status(a,x.job)==="done"&&status(b,y.job)==="paused"&&activeKnown(a).length===1&&activeKnown(b).length===0&&population(a)===12&&population(b)===12);});
 return{study:"U136",execution:"isolated JS, actual pinned U135 and inherited upstream modules",prior:{passed:previous.passed,named:previous.named},extended:{passed:regression.passed,named:regression.named,lodEnabled:false,economyEnabled:false},named:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).length,replayBoundaries:boundaries,scaleCases:scales.length,scales,results:rows};
}
const result=run136(own,mods,graphFiles);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
