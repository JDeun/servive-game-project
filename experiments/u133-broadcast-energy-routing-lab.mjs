// Research-only, pinned local source evaluation. Not a product loader/security sandbox.
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=dirname(fileURLToPath(import.meta.url)),[tinyRoot,pathRoot]=process.argv.slice(2);
if(!tinyRoot||!pathRoot)throw Error('usage: node experiments/u133-broadcast-energy-routing-lab.mjs TINYQUEUE_CHECKOUT NGRAPH_PATH_CHECKOUT');
const ownPins={
  "u102-turn-threshold-region-lab.mjs": "cf2f0251ec7139b6c26925f2dee7852bdce9c71d",
  "u130-integrated-action-registry-lab.mjs": "d4d4239f7220bb18b3183730750b95233fc893ef",
  "u132-upstream-scheduler-routing-lab.mjs": "7eb73a510f8c86ddb23099ffcd46c622bfe595e7"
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
};
function pinned(p,sha){let b=readFileSync(p);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('pin mismatch: '+p);return b.toString('utf8');}
const own=Object.entries(ownPins).map(([p,h])=>pinned(resolve(root,p),h));
const mods=Object.fromEntries(Object.entries(upstreamPins).map(([k,g])=>[k,Object.entries(g.files).map(([p,h])=>pinned(resolve(k==='tiny'?tinyRoot:pathRoot,p),h))]));
function run133(own,mods){
 const check=(v,m="expectation")=>{if(!v)throw Error(m);},copy=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const patch=(s,a,b)=>{check(s.includes(a)&&s.indexOf(a)===s.lastIndexOf(a),"anchor: "+a.slice(0,90));return s.replace(a,b);};
 const source=own[2].slice(own[2].indexOf("function load(mods)"),own[2].indexOf("\nconst up=load(mods),result="));
 const lib=Function(patch(source,' return{study:"U132",',' return{extension:ext,route,study:"U132",')+"\nreturn {load,run};")(),up=lib.load(mods),prior=lib.run(own[0],own[1],up.TinyQueue,up.search);
 check(prior.passed===25&&prior.failed===0,"U132 regression");
 const route=prior.route;let ext=prior.extension;
 ext=patch(ext,'binding="U132-route-fixture"','binding="U133-reception-fixture"');
 ext=patch(ext,'abstract:{slots:1},lamp:{slots:1}}','abstract:{slots:1},lamp:{slots:1},radio:{slots:1,host:"cell"},cell:{slots:1,part:"cell"}}');
 ext=patch(ext,'lamp:["lamp","yard",0]}','lamp:["lamp","yard",0],radio1:["radio","room",0],cell1:["cell","radio1",0,"attached"],radio2:["radio","bridge",0],cell2:["cell","radio2",0,"attached"],spare:["cell","lane",0]}');
 ext=patch(ext,'const seedKnown=["box","book","cloth","jacket","bottle","abstract","lamp"];','const seedKnown=["box","book","cloth","jacket","bottle","abstract","lamp","radio1","radio2","cell1","cell2","spare"];');
 ext=patch(ext,'content:def==="bottle"?2:0};','content:def==="bottle"?2:0,...(def==="radio"?{on:false,channel:"A",output:"speaker",listener:null}:{}),...(def==="cell"?{charge:0}:{})};');
 ext=patch(ext,'roadOpen:Object.fromEntries(routeDefs.map(e=>[e.id,true]))','roadOpen:Object.fromEntries(routeDefs.map(e=>[e.id,true])),energyUsed:{cell1:0,cell2:0,spare:0},broadcasts:[],origins:{},eventSeq:0,tx:{A:true,B:true}');
 ext=patch(ext,'for(const a of ["P","N"])s.actors[a]=','s.assets.cell1.charge=3;s.assets.cell2.charge=2;s.assets.spare.charge=2;for(const a of ["P","N"])s.actors[a]=');
 ext=patch(ext,'roads:Object.fromEntries(routeDefs.filter(e=>!e.id.startsWith("alt")).map(e=>[e.id,"open"])),viewRev:0','roads:Object.fromEntries(routeDefs.filter(e=>!e.id.startsWith("alt")).map(e=>[e.id,"open"])),roadDirect:{},receipts:[],attentive:true,viewRev:0');
 ext=patch(ext,'role:a.role,at:s.t};','role:a.role,at:s.t,...(a.def==="radio"?{on:a.on,channel:a.channel,output:a.output}:{}),...(a.def==="cell"?{charge:a.charge}:{})};');
 ext=patch(ext,'observed:clone(p.observed),routes:','observed:clone(p.observed),receipts:clone(p.receipts),attentive:p.attentive,routes:');
 ext=patch(ext,'  travel:spec(["edge"],[],["travel"]),','  configureRadio:spec(["target","power","channel","output"],["target"],["configureRadio"]),\n  relay:spec(["recipient","origin"],[],["relay"]),\n  travel:spec(["edge"],[],["travel"]),');
 ext=patch(ext,' const effects={',' const effects={\n  configureRadio(s,j){let a=accessible(s,j,j.args.target);guard(a.def==="radio","radio");a.on=j.args.power==="on";a.channel=j.args.channel;a.output=j.args.output;a.listener=a.output==="headphones"?j.actor:null;touch(a);},\n  relay(s,j){let p=s.actors[j.actor],q=s.actors[j.args.recipient],r=p.receipts.find(x=>x.origin===j.args.origin);guard(q&&q.awake&&q.attentive&&q.place===p.place&&r,"relay unavailable");receive(s,j.args.recipient,r,"relay",j.actor);},');
 ext=patch(ext,'p.place=e.to;p.roads[e.id]="open";','p.place=e.to;directRoad(s,j.actor,e.id,"open");');
 ext=patch(ext,'if(c.action==="travel"&&(!has(p.roads,c.args.edge)','if(c.action==="configureRadio"&&(!["on","off"].includes(c.args.power)||!["A","B"].includes(c.args.channel)||!["speaker","headphones"].includes(c.args.output)))return false;if(c.action==="relay"&&(!has(s.actors,c.args.recipient)||c.args.recipient===c.actor||!p.receipts.some(r=>r.origin===c.args.origin)))return false;if(c.action==="travel"&&(!has(p.roads,c.args.edge)');
 ext=patch(ext,'if(j.action==="travel"&&e.seenEdge===j.args.edge)s.actors[j.actor].roads[e.seenEdge]="closed";','if(j.action==="travel"&&e.seenEdge===j.args.edge)directRoad(s,j.actor,e.seenEdge,"closed");');
 ext=patch(ext,' function tick(s){',` function rebuildRoad(p,id){
  const direct=p.roadDirect[id],rows=p.receipts.filter(r=>r.edge===id&&(!direct||r.issued>direct.at));
  const latest=rows.length?Math.max(...rows.map(r=>r.issued)):null;
  const values=new Set(rows.filter(r=>r.issued===latest).map(r=>r.status));
  if(values.size)p.roads[id]=values.size===1?[...values][0]:"unknown";
  else if(direct)p.roads[id]=direct.status;
 }
 function directRoad(s,actor,id,status){let p=s.actors[actor];p.roadDirect[id]={status,at:s.t};p.roads[id]=status;rebuildRoad(p,id);}
 function receive(s,actor,msg,mode,via){let p=s.actors[actor];if(p.receipts.some(r=>r.origin===msg.origin))return;let {origin,issued,edge,status}=msg;p.receipts.push({origin,issued,edge,status,received:s.t,mode,via});rebuildRoad(p,edge);}
 function takeDue(s){
  let queue=new TinyQueue(s.broadcasts.slice(),(a,b)=>a.at-b.at||a.seq-b.seq),due=[];
  while(queue.length&&queue.peek().at<=s.t){let e=queue.pop();assert(e.at===s.t,"stale broadcast");due.push(e);}
  s.broadcasts=queue.data.slice().sort((a,b)=>a.at-b.at||a.seq-b.seq);return due;
 }
 function radioPhase(s,due){
  for(let id of Object.keys(s.assets).sort()){let radio=s.assets[id];if(radio.def!=="radio"||!radio.on||radio.damaged)continue;
   let cellId=children(s,id).find(k=>s.assets[k].rel==="attached"&&s.assets[k].def==="cell");if(!cellId)continue;
   let cell=s.assets[cellId];if(cell.charge<=0)continue;
   cell.charge--;s.energyUsed[cellId]++;touch(cell);
   let room=path(s,id).room;
   for(let e of due){if(!s.tx[e.channel]||e.channel!==radio.channel)continue;let msg=s.origins[e.origin];
    for(let a of Object.keys(s.actors).sort()){let p=s.actors[a];if(p.place===room&&p.awake&&p.attentive&&(radio.output==="speaker"||radio.listener===a))receive(s,a,msg,"radio",id);}
   }
  }
 }
 function tick(s){`);
 // Drain due entries before stage validation, but deliver only after action phase.
 ext=patch(ext,'function tick(s){s.t++;for','function tick(s){s.t++;const due=takeDue(s);for');
 ext=patch(ext,'if(!j.locked)j.signature=null;}}}\n function apply','if(!j.locked)j.signature=null;}}radioPhase(s,due);}\n function apply');
 ext=patch(ext,'["tool","awake","grant","place"].includes(c.field)','["tool","awake","grant","place","attentive"].includes(c.field)');
 ext=patch(ext,'  if(c.op==="road"){','  if(c.op==="broadcast"){assert(idOk(c.origin)&&Number.isSafeInteger(c.at)&&c.at>s.t&&["A","B"].includes(c.channel)&&routeDefs.some(e=>e.id===c.edge)&&["open","closed","unknown"].includes(c.status),"broadcast");let old=s.origins[c.origin];if(old){assert(old.edge===c.edge&&old.status===c.status,"origin conflict");}else{s.origins[c.origin]={origin:c.origin,issued:s.t,edge:c.edge,status:c.status};}s.broadcasts.push({at:c.at,seq:++s.eventSeq,channel:c.channel,origin:c.origin});s.broadcasts.sort((a,b)=>a.at-b.at||a.seq-b.seq);return{accepted:true};}\n  if(c.op==="transmitter"){assert(["A","B"].includes(c.channel)&&typeof c.on==="boolean","transmitter");s.tx[c.channel]=c.on;return{accepted:true};}\n  if(c.op==="road"){');
 ext=patch(ext,'  assert(s.binding===binding&&',`  for(const [id,budget] of Object.entries({cell1:3,cell2:2,spare:2})){let c=s.assets[id];assert(c?.def==="cell"&&Number.isInteger(c.charge)&&c.charge>=0&&Number.isInteger(s.energyUsed[id])&&s.energyUsed[id]>=0&&c.charge+s.energyUsed[id]===budget,"energy conservation");}
  assert(eq(Object.keys(s.energyUsed).sort(),["cell1","cell2","spare"]),"energy sources");
  for(let id of ["radio1","radio2"]){let r=s.assets[id];assert(r.def==="radio"&&typeof r.on==="boolean"&&["A","B"].includes(r.channel)&&["speaker","headphones"].includes(r.output)&&(r.output==="speaker"?r.listener===null:has(s.actors,r.listener)),"radio config");assert(children(s,id).filter(k=>s.assets[k].rel==="attached").length<=1,"one cell");}
  assert(Number.isSafeInteger(s.eventSeq)&&s.eventSeq>=0&&typeof s.tx.A==="boolean"&&typeof s.tx.B==="boolean","event state");
  let seen=new Set();for(let e of s.broadcasts){assert(Number.isSafeInteger(e.at)&&e.at>s.t&&Number.isSafeInteger(e.seq)&&e.seq>0&&e.seq<=s.eventSeq&&!seen.has(e.seq)&&["A","B"].includes(e.channel)&&has(s.origins,e.origin),"pending broadcast");seen.add(e.seq);}
  for(let [id,m] of Object.entries(s.origins))assert(m.origin===id&&Number.isSafeInteger(m.issued)&&m.issued>=0&&m.issued<=s.t&&routeDefs.some(e=>e.id===m.edge)&&["open","closed","unknown"].includes(m.status),"message");
  for(let p of Object.values(s.actors)){assert(typeof p.attentive==="boolean"&&new Set(p.receipts.map(r=>r.origin)).size===p.receipts.length,"receipt");for(let r of p.receipts){let m=s.origins[r.origin];assert(m&&r.edge===m.edge&&r.status===m.status&&r.issued===m.issued&&r.received>=r.issued&&r.received<=s.t&&["radio","relay"].includes(r.mode),"receipt lineage");}}
  assert(s.binding===binding&&`);
 check(ext.split('Object.keys(f.s.assets).length===9').length===3,"fixture count anchors");ext=ext.replaceAll('Object.keys(f.s.assets).length===9','Object.keys(f.s.assets).length===14');
 const regression=Function("TinyQueue",ext+"\nreturn study();")(up.TinyQueue);check(regression.passed===44&&regression.named===44,"extended regression "+JSON.stringify(regression.results.filter(r=>!r.pass)));
 const head=ext.slice(0,ext.indexOf(' test("A01 registry'));check(head.length>0&&head.length<ext.length);
 const api=Function("TinyQueue",head+"\nreturn {initial,transact,view,restore,eq};\n}\nreturn study();")(up.TinyQueue);
 const rows=[];let boundaries=0,combinations=0;
 const test=(name,f)=>{try{let detail=f();rows.push({name,pass:true,...(detail===undefined?{}:{detail})});}catch(e){rows.push({name,pass:false,error:String(e.message)});}};
 const reject=f=>{let bad=false;try{f();}catch{bad=true;}check(bad,"expected rejection");};
 function fixture(){let s=api.initial(),n=0;
  const trust=(op,fields={},opts={})=>{let z=api.transact(s,{id:"e"+(++n),op,...fields},"trusted",opts);s=z.state;return z.result;};
  const act=(a,fields)=>{let v=api.view(s,a),z=api.transact(s,{actor:a,id:"a"+(++n),now:v.now,viewRev:v.viewRev,...fields});s=z.state;return z.result;};
  const start=(a,action,args)=>act(a,{op:"start",action,args}),tick=()=>trust("tick"),job=(a,action,args)=>{let j=start(a,action,args);check(j.accepted,"admission");tick();return j.job;};
  const config=(a="P",target="radio1",power="on",channel="A",output="speaker")=>job(a,"configureRadio",{target,power,channel,output});
  const send=(origin="msg",at=s.t+1,channel="A",edge="direct",status="closed")=>trust("broadcast",{origin,at,channel,edge,status});
  const env=(actor,field,value)=>trust("env",{actor,field,value});
  const plan=(a,to="yard")=>{let v=api.view(s,a);return route(v.routes,v.place,to);};
  return{get s(){return s;},trust,act,start,tick,job,config,send,env,plan,view:a=>api.view(s,a),receipts:a=>api.view(s,a).receipts};
 }
 test("C01 pinned U132 and extended U130 regressions",()=>check(prior.passed===25&&regression.passed===44));
 test("C02 silent power-off broadcast provides no knowledge",()=>{let f=fixture();f.send();f.tick();check(!f.receipts("P").length&&!f.receipts("N").length&&f.s.assets.cell1.charge===3);});
 test("C03 speaker both actors receive, one energy unit",()=>{let f=fixture();f.send();f.config();check(f.receipts("P").length===1&&f.receipts("N").length===1&&f.s.assets.cell1.charge===2&&f.s.energyUsed.cell1===1);});
 test("C04 headphones receive only configured listener",()=>{let f=fixture();f.send();f.config("P","radio1","on","A","headphones");check(f.receipts("P").length===1&&!f.receipts("N").length&&f.s.assets.cell1.charge===2);});
 test("C05 channel mismatch consumes energy but not message",()=>{let f=fixture();f.send();f.config("P","radio1","on","B");check(!f.receipts("P").length&&!f.receipts("N").length&&f.s.assets.cell1.charge===2);});
 test("C06 sleeping or inattentive actor misses broadcast",()=>{let f=fixture();f.env("N","awake",false);f.send();f.config();check(f.receipts("P").length===1&&!f.receipts("N").length);let g=fixture();g.env("N","attentive",false);g.send();g.config();check(!g.receipts("N").length&&g.receipts("P").length===1);});
 test("C07 remote actor cannot hear speaker",()=>{let f=fixture();f.env("N","place","yard");f.send();f.config();check(!f.receipts("N").length&&f.receipts("P").length===1);});
 test("C08 disabled transmitter and silent powered interval",()=>{let f=fixture();f.trust("transmitter",{channel:"A",on:false});f.send();f.config();check(!f.receipts("P").length&&f.s.assets.cell1.charge===2);f.tick();check(f.s.assets.cell1.charge===1);});
 test("C09 last energy unit receives, later parts missed",()=>{let f=fixture();f.config();f.send("one",2);f.send("two",3);f.send("three",4);f.tick();f.tick();f.tick();check(f.receipts("P").map(r=>r.origin).join(",")==="one,two"&&f.s.assets.cell1.charge===0&&f.s.energyUsed.cell1===3);});
 test("C10 later power-on does not backfill expired broadcast",()=>{let f=fixture();f.send();f.tick();f.config();check(!f.receipts("P").length);f.send("msg");f.tick();check(f.receipts("P").length===1&&f.receipts("P")[0].issued===0&&f.receipts("P")[0].received===3);});
 test("C11 duplicate origin rebroadcast not independent evidence",()=>{let f=fixture();f.send();f.config();f.send("msg");f.tick();check(f.receipts("P").length===1&&f.s.energyUsed.cell1===2);let b=copy(f.s);reject(()=>f.send("msg",f.s.t+1,"A","direct","open"));check(api.eq(b,f.s));});
 test("C12 two receivers same origin dedup and separate energy",()=>{let f=fixture();f.env("N","place","bridge");f.job("N","move",{target:"radio2",dest:"room"});f.env("N","place","room");f.config("N","radio2");f.send();f.config();check(f.receipts("P").length===1&&f.receipts("N").length===1&&f.s.energyUsed.cell1===1&&f.s.energyUsed.cell2===2);});
 test("C13 detach cell preserves actual depleted charge and prevents draw",()=>{let f=fixture();f.config();f.job("P","detach",{target:"cell1"});check(f.s.assets.cell1.loc==="room"&&f.s.assets.cell1.charge===2&&f.s.energyUsed.cell1===1);f.send();f.tick();check(!f.receipts("P").length);});
 test("C14 same cell reattach resumes remaining energy",()=>{let f=fixture();f.config();f.job("P","detach",{target:"cell1"});f.send();f.job("P","attach",{target:"cell1",host:"radio1"});check(f.s.assets.cell1.loc==="radio1"&&f.s.assets.cell1.charge===1&&f.receipts("P").length===1);});
 test("C15 radio relocation preserves attached battery and changes audience",()=>{let f=fixture();f.config();f.env("N","place","yard");f.send();f.job("P","move",{target:"radio1",dest:"yard"});check(f.s.assets.cell1.loc==="radio1"&&f.s.assets.cell1.charge===1&&!f.receipts("P").length&&f.receipts("N").length===1);});
 test("C16 real closure and selective reception change routes",()=>{let f=fixture();f.trust("road",{edge:"direct",open:false});f.send();f.config("P","radio1","on","A","headphones");check(f.plan("P").edges.join(",")==="via1,via2"&&f.plan("N").edges.join(",")==="direct");let p=f.start("P","travel",{edge:f.plan("P").edges[0]}),n=f.start("N","travel",{edge:f.plan("N").edges[0]});f.tick();check(f.s.jobs[p.job].status==="done"&&f.s.jobs[n.job].status==="paused"&&f.s.actors.P.place==="bridge"&&f.s.actors.N.place==="room"&&f.receipts("N").length===0);return {P:"bridge",N:"room",clock:f.s.t};});
 test("C17 same truth but unreceived information leaves route unchanged",()=>{let a=fixture(),b=fixture();b.trust("road",{edge:"direct",open:false});b.send();check(api.eq(a.view("N"),b.view("N"))&&eq(a.plan("N"),b.plan("N")));a.tick();b.tick();check(api.eq(a.view("N"),b.view("N")));});
 test("C18 relay is a timed action not auto knowledge",()=>{let f=fixture();f.send();f.config("P","radio1","on","A","headphones");let j=f.start("P","relay",{recipient:"N",origin:"msg"});check(j.accepted&&!f.receipts("N").length);f.tick();check(f.receipts("N")[0].mode==="relay"&&f.receipts("N")[0].via==="P"&&f.plan("N").edges[0]==="via1"&&f.s.t===2);});
 test("C19 receiver moves or sleeps after relay admission",()=>{let f=fixture();f.send();f.config("P","radio1","on","A","headphones");let j=f.start("P","relay",{recipient:"N",origin:"msg"});f.env("N","place","yard");f.tick();check(f.s.jobs[j.job].status==="paused"&&!f.receipts("N").length);});
 test("C20 cannot relay unreceived origin or inject trusted send",()=>{let f=fixture();check(!f.start("P","relay",{recipient:"N",origin:"msg"}).accepted&&!f.act("P",{op:"broadcast",origin:"x",at:1,channel:"A",edge:"direct",status:"closed"}).accepted);});
 test("C21 earlier radio claim cannot override newer direct observation",()=>{let f=fixture();f.send("old",3,"A","direct","open");f.trust("road",{edge:"direct",open:false});let j=f.start("P","travel",{edge:"direct"});f.tick();f.act("P",{op:"abandon",job:j.job});f.config();f.tick();check(f.receipts("P").length===1&&f.plan("P").edges[0]==="via1");});
 test("C22 newer conflicting claims make route uncertain, no actual mutation",()=>{let f=fixture();f.send("a",1,"A","direct","open");f.send("b",1,"A","direct","closed");f.config();check(f.view("P").routes.edges.find(e=>e.id==="direct").status==="unknown"&&f.s.roadOpen.direct===true);});
 test("C23 later issued new report updates only listener",()=>{let f=fixture();f.send();f.config("P","radio1","on","A","headphones");f.send("new",2,"A","direct","open");f.tick();check(f.plan("P").edges[0]==="direct"&&f.receipts("N").length===0&&f.receipts("P").length===2);});
 test("C24 projection and planning read only",()=>{let f=fixture();f.send();let b=copy(f.s),v=f.view("P");f.plan("P");check(api.eq(b,f.s)&&!Object.hasOwn(v,"origins")&&!Object.hasOwn(v,"broadcasts")&&!Object.hasOwn(v,"energyUsed"));});
 test("C25 deterministic restore across schedule, receipt, relay, travel",()=>{let f=fixture(),ck=()=>{check(api.eq(api.restore(JSON.stringify(f.s)),f.s));boundaries++;};ck();f.trust("road",{edge:"direct",open:false});ck();f.send();ck();f.config("P","radio1","on","A","headphones");ck();let j=f.start("P","relay",{recipient:"N",origin:"msg"});ck();f.tick();ck();check(f.s.jobs[j.job].status==="done");f.start("P","travel",{edge:"via1"});ck();f.tick();ck();f.start("P","travel",{edge:"via2"});ck();f.tick();ck();f.trust("close");ck();});
 test("C26 balanced energy tamper and forged receipt rejected",()=>{let f=fixture();f.send();f.config("P","radio1","on","A","headphones");let v=copy(f.s);v.assets.cell1.charge++;v.energyUsed.cell1--;reject(()=>api.restore(JSON.stringify(v)));v=copy(f.s);v.actors.N.receipts.push(copy(v.actors.P.receipts[0]));reject(()=>api.restore(JSON.stringify(v)));});
 test("C27 failed commit does not consume power or deliver",()=>{let f=fixture();f.send("x",2);f.config();let b=copy(f.s);reject(()=>f.trust("tick",{}, {fault:"before-publish"}));check(api.eq(b,f.s));f.tick();check(f.receipts("P").length===1&&f.s.energyUsed.cell1===2);});
 test("C28 close stops future broadcasts and power",()=>{let f=fixture();f.config();f.send();f.trust("close");let b=copy(f.s);reject(()=>f.tick());check(api.eq(b,f.s)&&f.s.broadcasts.length===1&&!f.receipts("P").length);});
 test("C29 channel attention awake transmitter output condition matrix",()=>{for(const awake of [false,true])for(const attentive of [false,true])for(const match of [false,true])for(const tx of [false,true])for(const output of ["speaker","headphones"]){let f=fixture();f.env("N","awake",awake);f.env("N","attentive",attentive);f.trust("transmitter",{channel:"A",on:tx});f.send();f.config("P","radio1","on",match?"A":"B",output);check((f.receipts("N").length===1)===(awake&&attentive&&match&&tx&&output==="speaker")&&f.s.energyUsed.cell1===1);combinations++;}});
 test("C30 ordinary item action and reception share a tick",()=>{let f=fixture();f.config();f.send();f.job("P","drink",{target:"bottle"});check(f.s.t===2&&f.s.waterSpent===1&&f.s.energyUsed.cell1===2&&f.receipts("P").length===1);});
 return{study:"U133",execution:"isolated JavaScript, actual pinned U132 runner, U130 extension, tinyqueue/ngraph.path",prior:{passed:prior.passed,named:prior.named,routePairs:prior.pathOraclePairs},extended:{passed:regression.passed,named:regression.named,fixtureAdjustedAssertions:2},named:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).length,replayBoundaries:boundaries,conditionCombinations:combinations,results:rows};
}
const result=run133(own,mods);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
