// Research-only pinned source runner; not a production loader/security sandbox.
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=dirname(fileURLToPath(import.meta.url)),[tinyRoot,pathRoot,graphRoot]=process.argv.slice(2);
if(!tinyRoot||!pathRoot||!graphRoot)throw Error('usage: node experiments/u135-long-horizon-economy-lab.mjs TINYQUEUE_CHECKOUT NGRAPH_PATH_CHECKOUT GRAPHLIB_CHECKOUT');
const ownPins={
  "u102-turn-threshold-region-lab.mjs": "cf2f0251ec7139b6c26925f2dee7852bdce9c71d",
  "u130-integrated-action-registry-lab.mjs": "d4d4239f7220bb18b3183730750b95233fc893ef",
  "u132-upstream-scheduler-routing-lab.mjs": "7eb73a510f8c86ddb23099ffcd46c622bfe595e7",
  "u133-broadcast-energy-routing-lab.mjs": "f06dd967154b533f307ff20fbc1cb26a1fabbe49",
  "u134-shared-energy-service-lab.mjs": "fef37905ffea96ab0adbbb438e161782aac040d5"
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
function run135(own,mods,graphFiles){
 const check=(x,m="expectation")=>{if(!x)throw Error(m);},copy=x=>JSON.parse(JSON.stringify(x));
 const patch=(s,a,b)=>{check(s.includes(a)&&s.indexOf(a)===s.lastIndexOf(a),"anchor "+a.slice(0,100));return s.replace(a,b);};
 const source=own[4].slice(own[4].indexOf("function run134("),own[4].indexOf("\nconst result=run134(own,mods,graphFiles);"));
 const previous=Function(patch(source,' return{study:"U134",',' return{extension:ext,route,TinyQueue,closure,rules,study:"U134",')+"\nreturn run134;")()(own,mods,graphFiles);
 check(previous.passed===29&&previous.failed===0,"U134 regression");
 const {route,TinyQueue,closure,rules}=previous;
 let ext=patch(previous.extension,'binding="U134-service-fixture"','binding="U135-economy-fixture"');
 ext=patch(ext,'function initial(){const s={binding','function initial(){const s={econ:econInitial(),binding');
 ext=patch(ext,' function publicData(s,actor){',' function publicData(s,actor){');
 ext=patch(ext,'siteObservation:clone(p.siteObservation),routes:','siteObservation:clone(p.siteObservation),economy:econView(s,actor),routes:');
 ext=patch(ext,'id:j.id,action:j.action,status:j.status,stage:j.stage,steps:registry[j.action].steps.length','id:j.id,action:j.action,args:clone(j.args),status:j.status,stage:j.stage,failedAt:j.failedAt??null,steps:registry[j.action].steps.length');
 ext=patch(ext,'  configureFacility:spec(',`  inspectStock:spec(["place"],[],["inspectStock"]),
  takeStock:spec(["place","kind"],[],["takeStock"]),
  eatFood:spec([],[],["eatFood"]),
  joinShelter:spec(["place"],[],["joinShelter"]),
  leaveShelter:spec([],[],["leaveShelter"]),
  setRation:spec(["place","policy"],[],["setRation"]),
  claimRation:spec(["place"],[],["claimRation"]),
  offerTrade:spec(["recipient","give","want"],[],["offerTrade"]),
  acceptTrade:spec(["offer"],[],["acceptTrade"]),
  settleTrade:spec(["offer"],[],["settleTrade"]),
  withdrawTrade:spec(["offer"],[],["withdrawTrade"]),
  configureFacility:spec(`);
 ext=patch(ext,' const effects={',` const effects={
  inspectStock(s,j){guard(s.actors[j.actor].place===j.args.place,"location");let z=s.econ;z.evidence[j.actor].push({origin:"inspect:"+j.id,place:j.args.place,food:count(s,"stock:"+j.args.place,"food"),supply:count(s,"stock:"+j.args.place,"supply"),at:s.t,issued:s.t,mode:"direct"});},
  takeStock(s,j){guard(s.actors[j.actor].place===j.args.place,"location");let t=pick(s,"stock:"+j.args.place,j.args.kind);guard(t,"stock empty");t.loc="actor:"+j.actor;},
  eatFood(s,j){let t=pick(s,"actor:"+j.actor,"food");guard(t,"no food");t.loc="consumed";s.econ.hunger[j.actor]=Math.max(0,s.econ.hunger[j.actor]-5);},
  joinShelter(s,j){let z=s.econ,g=z.groups[j.args.place];guard(g&&s.actors[j.actor].place===j.args.place&&g.open&&z.members[j.actor]!==j.args.place,"shelter");guard(Object.values(z.members).filter(x=>x===j.args.place).length<g.cap,"no place");z.members[j.actor]=j.args.place;},
  leaveShelter(s,j){guard(s.econ.members[j.actor]!==null,"membership");s.econ.members[j.actor]=null;},
  setRation(s,j){let g=s.econ.groups[j.args.place];guard(g&&g.operator===j.actor&&s.actors[j.actor].place===j.args.place,"operator");g.ration=j.args.policy;},
  claimRation(s,j){let z=s.econ,g=z.groups[j.args.place];guard(g&&g.ration==="open"&&z.members[j.actor]===j.args.place&&s.actors[j.actor].place===j.args.place,"ration entitlement");let t=pick(s,"group:"+j.args.place,"food");guard(t,"no ration");t.loc="actor:"+j.actor;},
  offerTrade(s,j){let z=s.econ,p=s.actors[j.actor],q=s.actors[j.args.recipient];guard(q&&q.awake&&q.place===p.place&&pick(s,"actor:"+j.actor,j.args.give),"offer");assert(!has(z.offers,j.id),"offer id");z.offers[j.id]={id:j.id,from:j.actor,to:j.args.recipient,give:j.args.give,want:j.args.want,status:"proposed",place:p.place,expires:s.t+5,created:s.t};},
  acceptTrade(s,j){let o=s.econ.offers[j.args.offer],p=s.actors[j.actor];guard(o&&o.to===j.actor&&o.status==="proposed"&&s.t<=o.expires&&p.place===o.place&&s.actors[o.from].place===o.place&&s.actors[o.from].awake&&pick(s,"actor:"+j.actor,o.want),"accept");o.status="accepted";},
  settleTrade(s,j){let o=s.econ.offers[j.args.offer];guard(o&&o.from===j.actor&&o.status==="accepted"&&s.t<=o.expires&&s.actors[o.from].place===o.place&&s.actors[o.to].place===o.place&&s.actors[o.to].awake,"settle");let a=pick(s,"actor:"+o.from,o.give),b=pick(s,"actor:"+o.to,o.want);guard(a&&b,"actual stock");a.loc="actor:"+o.to;b.loc="actor:"+o.from;o.status="committed";o.settled=s.t;o.units=[a.id,b.id];},
  withdrawTrade(s,j){let o=s.econ.offers[j.args.offer];guard(o&&[o.from,o.to].includes(j.actor)&&["proposed","accepted"].includes(o.status)&&s.t<=o.expires,"withdraw");o.status="withdrawn";},`);
 ext=patch(ext,'if(c.action==="configureFacility"&&',`if(econActions.includes(c.action)&&!econAdmission(s,c))return false;if(c.action==="configureFacility"&&`);
 ext=patch(ext,'if(j.action==="travel"&&e.seenEdge===j.args.edge)directRoad(s,j.actor,e.seenEdge,"closed");j.status="paused";','if(j.action==="travel"&&e.seenEdge===j.args.edge)directRoad(s,j.actor,e.seenEdge,"closed");j.failedAt=s.t;j.status="paused";');
 ext=patch(ext,'function tick(s){s.t++;const due=takeDue(s);for','function tick(s){autoPlan(s);s.t++;const due=takeDue(s);aidPhase(s);for');
 ext=patch(ext,'servicePhase(s);radioPhase(s,due);}','servicePhase(s);radioPhase(s,due);economyPhase(s);}');
 ext=patch(ext,'  if(c.op==="facilityDamage"){',`  if(c.op==="activateEconomy"){assert(!s.econ.enabled&&typeof c.auto==="boolean","enable once");s.econ.enabled=true;s.econ.auto=c.auto;return{accepted:true};}
  if(c.op==="announceAid"){assert(s.econ.enabled&&idOk(c.aid)&&!has(s.econ.aid,c.aid)&&has(rooms,c.dest)&&Number.isSafeInteger(c.units)&&c.units>0&&c.units<=20,"aid announcement");s.econ.aid[c.aid]={id:c.aid,dest:c.dest,units:c.units,at:null,status:"announced",arrived:0};return{accepted:true};}
  if(c.op==="dispatchAid"){let a=s.econ.aid[c.aid];assert(s.econ.enabled&&a&&a.status==="announced"&&Number.isSafeInteger(c.at)&&c.at>s.t,"dispatch");a.at=c.at;a.status="scheduled";return{accepted:true};}
  if(c.op==="stockReport"){let z=s.econ;assert(z.enabled&&has(s.actors,c.actor)&&idOk(c.origin)&&has(rooms,c.place)&&[c.food,c.supply,c.issued].every(x=>Number.isSafeInteger(x)&&x>=0)&&c.issued<=s.t,"report");let a=z.evidence[c.actor];let old=a.find(r=>r.origin===c.origin);if(old){assert(old.place===c.place&&old.food===c.food&&old.supply===c.supply&&old.issued===c.issued,"origin conflict");return{accepted:true};}a.push({origin:c.origin,place:c.place,food:c.food,supply:c.supply,at:s.t,issued:c.issued,mode:"report"});return{accepted:true};}
  if(c.op==="facilityDamage"){`);
 ext=patch(ext,'if(!c||typeof c!=="object"||!idOk(c.id)||channel==="actor"&&!has(s.actors,c.actor))','if(!c||typeof c!=="object"||!idOk(c.id)||channel==="actor"&&(!has(s.actors,c.actor)||c.id.startsWith("ecoauto-")))');
 ext=patch(ext,' function validate(s){',' function validate(s){\n  validateEconomy(s);');
 ext=patch(ext,' const rooms={room:16,yard:7,bridge:12,lane:12}, binding="U135-economy-fixture";',` const rooms={room:16,yard:7,bridge:12,lane:12}, binding="U135-economy-fixture";
 const econActions=["inspectStock","takeStock","eatFood","joinShelter","leaveShelter","setRation","claimRation","offerTrade","acceptTrade","settleTrade","withdrawTrade"];
 const econSeeds=[["actor:P","food",2],["actor:N","food",1],["actor:P","supply",1],["actor:N","supply",2],["stock:room","food",3],["stock:yard","food",2],["stock:lane","food",1],["stock:lane","supply",1],["group:room","food",2],["group:yard","food",1],["outside","food",4]];
 function econInitial(){let tokens={},n=0;for(let [loc,kind,qty] of econSeeds)for(let i=0;i<qty;i++){let id="lot-"+(++n);tokens[id]={id,kind,origin:loc,loc,age:0};}return{enabled:false,auto:false,tokens,hunger:{P:0,N:0},evidence:{P:[],N:[]},members:{P:null,N:null},groups:{room:{cap:2,open:true,ration:"open",operator:"P"},yard:{cap:1,open:true,ration:"open",operator:"N"}},offers:{},aid:{},autoHistory:[]};}
 function pick(s,loc,kind){return Object.values(s.econ.tokens).find(x=>x.loc===loc&&x.kind===kind);}
 function count(s,loc,kind){return Object.values(s.econ.tokens).filter(x=>x.loc===loc&&x.kind===kind).length;}
 function econView(s,a){let z=s.econ;return{enabled:z.enabled,hunger:z.hunger[a],pack:{food:count(s,"actor:"+a,"food"),supply:count(s,"actor:"+a,"supply")},evidence:clone(z.evidence[a]),member:z.members[a],offers:Object.values(z.offers).filter(o=>[o.from,o.to].includes(a)).map(o=>{let v=clone(o);delete v.units;return v;})};}
 function econAdmission(s,c){let z=s.econ,p=s.actors[c.actor],a=c.args;if(!z.enabled)return false;let kind=k=>["food","supply"].includes(k);if(["inspectStock","takeStock","joinShelter","setRation","claimRation"].includes(c.action)&&(!has(rooms,a.place)||a.place!==p.place))return false;if(c.action==="takeStock"&&!kind(a.kind))return false;if(c.action==="setRation"&&!["open","closed"].includes(a.policy))return false;if(c.action==="offerTrade"&&(!has(s.actors,a.recipient)||a.recipient===c.actor||!kind(a.give)||!kind(a.want)||a.give===a.want))return false;if(["acceptTrade","settleTrade","withdrawTrade"].includes(c.action)&&!econView(s,c.actor).offers.some(o=>o.id===a.offer))return false;return true;}
 function aidPhase(s){let z=s.econ;if(!z.enabled)return;let q=new TinyQueue(Object.values(z.aid).filter(x=>x.status==="scheduled").slice(),(a,b)=>a.at-b.at||(a.id<b.id?-1:a.id>b.id?1:0));while(q.length&&q.peek().at<=s.t){let a=q.pop();assert(a.at===s.t,"aid clock");for(let i=0;i<a.units;i++){let t=pick(s,"outside","food");if(!t)break;t.loc="stock:"+a.dest;a.arrived++;}a.status=a.arrived===a.units?"arrived":a.arrived?"partial":"failed";}}
 function economyPhase(s){let z=s.econ;if(!z.enabled)return;for(let t of Object.values(z.tokens)){if(t.kind!=="food"||["outside","consumed","lost"].includes(t.loc))continue;let cold=s.site.alloc.find(a=>a.load==="coldStore");t.age+=t.loc==="stock:lane"?(cold?.mode==="full"?0:cold?.mode==="limited"?1:2):1;if(t.age>=24)t.loc="lost";}for(let a of Object.keys(s.actors))z.hunger[a]=Math.min(20,z.hunger[a]+1);for(let o of Object.values(z.offers))if(["proposed","accepted"].includes(o.status)&&s.t>=o.expires)o.status="expired";}
 function chooseNPC(v){if(!v.economy.enabled||!v.awake||v.closed)return null;let z=v.economy;let j=v.jobs.find(j=>["queued","running","paused"].includes(j.status));if(j)return j.status==="paused"?{op:"abandon",job:j.id}:null;
  if(z.hunger<3)return null;
  if(z.pack.food)return{op:"start",action:"eatFood",args:{}};
  let latest={};for(let e of z.evidence){let old=latest[e.place];if(!old||e.issued>old.issued||e.issued===old.issued&&e.mode==="direct"&&old.mode!=="direct")latest[e.place]=e;}
  let here=latest[v.place],failed=v.jobs.some(j=>j.action==="takeStock"&&j.args.place===v.place&&j.failedAt!==null&&j.failedAt>=(here?.at??-1));
  if(!here)return{op:"start",action:"inspectStock",args:{place:v.place}};
  if(here.food>0&&!failed)return{op:"start",action:"takeStock",args:{place:v.place,kind:"food"}};
  for(let k of Object.keys(latest).sort()){if(k===v.place||latest[k].food<=0)continue;if(v.jobs.some(j=>j.action==="takeStock"&&j.args.place===k&&j.failedAt!==null&&j.failedAt>=latest[k].at))continue;let r=route(v.routes,v.place,k);if(r.status==="found"&&r.edges.length)return{op:"start",action:"travel",args:{edge:r.edges[0]}};}
  return null;
 }
 function autoPlan(s){let z=s.econ;if(!z.enabled||!z.auto)return;let v=view(s,"N"),p=chooseNPC(v);if(!p)return;let c={actor:"N",id:"ecoauto-"+(s.t+1),now:v.now,viewRev:v.viewRev,...p};assert(publicAdmission(s,c),"auto admission");apply(s,c,"actor");z.autoHistory.push({at:s.t,proposal:clone(p)});}
 function validateEconomy(s){let z=s.econ,seed=econInitial();assert(typeof z.enabled==="boolean"&&typeof z.auto==="boolean"&&(!z.auto||z.enabled),"econ flag");assert(eq(Object.keys(z.tokens).sort(),Object.keys(seed.tokens).sort()),"econ token universe");for(let [k,t] of Object.entries(z.tokens)){let b=seed.tokens[k];assert(t.id===k&&t.kind===b.kind&&t.origin===b.origin&&Number.isSafeInteger(t.age)&&t.age>=0,"token lineage");assert(["outside","consumed","lost","actor:P","actor:N","stock:room","stock:yard","stock:bridge","stock:lane","group:room","group:yard"].includes(t.loc),"econ location");if(t.kind==="supply")assert(t.age===0&&t.loc!=="consumed"&&t.loc!=="lost","supply state");}
  for(let a of ["P","N"]){assert(Number.isInteger(z.hunger[a])&&z.hunger[a]>=0&&z.hunger[a]<=20&&(z.members[a]===null||has(z.groups,z.members[a])),"actor economy");assert(Array.isArray(z.evidence[a])&&new Set(z.evidence[a].map(r=>r.origin)).size===z.evidence[a].length,"evidence");for(let r of z.evidence[a])assert(has(rooms,r.place)&&["direct","report"].includes(r.mode)&&[r.food,r.supply,r.at,r.issued].every(x=>Number.isSafeInteger(x)&&x>=0)&&r.issued<=r.at&&r.at<=s.t,"evidence row");}
  assert(eq(Object.keys(z.groups).sort(),Object.keys(seed.groups).sort()),"groups");for(let [k,g] of Object.entries(z.groups))assert(g.cap===seed.groups[k].cap&&g.operator===seed.groups[k].operator&&typeof g.open==="boolean"&&["open","closed"].includes(g.ration)&&Object.values(z.members).filter(x=>x===k).length<=g.cap,"group capacity");
  for(let [k,o] of Object.entries(z.offers)){assert(o.id===k&&has(s.actors,o.from)&&has(s.actors,o.to)&&o.from!==o.to&&["food","supply"].includes(o.give)&&["food","supply"].includes(o.want)&&o.give!==o.want&&has(rooms,o.place)&&["proposed","accepted","committed","withdrawn","expired"].includes(o.status)&&Number.isInteger(o.created)&&o.expires===o.created+5,"offer");if(o.status==="committed")assert(o.units?.length===2&&o.units[0]!==o.units[1]&&o.units.every(id=>has(z.tokens,id))&&o.settled<=s.t,"trade effect");}
  for(let [k,a] of Object.entries(z.aid))assert(a.id===k&&has(rooms,a.dest)&&Number.isInteger(a.units)&&a.units>0&&a.units<=20&&Number.isInteger(a.arrived)&&a.arrived>=0&&a.arrived<=a.units&&["announced","scheduled","arrived","partial","failed"].includes(a.status)&&(a.status==="announced"?a.at===null:a.status==="scheduled"?a.at>s.t:Number.isSafeInteger(a.at)&&a.at<=s.t),"aid");
  assert(Object.values(z.aid).reduce((n,a)=>n+a.arrived,0)===Object.values(z.tokens).filter(t=>t.origin==="outside"&&t.loc!=="outside").length,"external source ledger");
 }`);
 // route function and original site dependencies remain supplied from prior runner.
 const regression=Function("TinyQueue","closure","rules","route",ext+"\nreturn study();")(TinyQueue,closure,rules,route);check(regression.passed===44,"U130 extended regression "+JSON.stringify(regression.results.filter(r=>!r.pass)));
 const head=ext.slice(0,ext.indexOf(' test("A01 registry'));check(head.length>0&&head.length<ext.length);
 const api=Function("TinyQueue","closure","rules","route",head+"\nreturn {initial,transact,view,restore,eq,chooseNPC,count};\n}\nreturn study();")(TinyQueue,closure,rules,route);
 const rows=[];let replay=0,cycles=0;
 const test=(name,f)=>{try{let detail=f();rows.push({name,pass:true,...(detail===undefined?{}:{detail})});}catch(e){rows.push({name,pass:false,error:String(e.message)});}};
 const reject=f=>{let b=false;try{f();}catch{b=true;}check(b,"expected rejection");};
 function fixture(auto=false){let s=api.initial(),n=0;
  const trust=(op,fields={},opts={})=>{let r=api.transact(s,{id:"e"+(++n),op,...fields},"trusted",opts);s=r.state;return r.result;};
  const act=(a,fields)=>{let v=api.view(s,a),r=api.transact(s,{id:"a"+(++n),actor:a,now:v.now,viewRev:v.viewRev,...fields});s=r.state;return r.result;};
  const start=(a,action,args={})=>act(a,{op:"start",action,args}),tick=()=>trust("tick"),job=(a,action,args={})=>{let r=start(a,action,args);check(r.accepted,"admission");tick();return r.job;};
  const at=(a,place)=>trust("env",{actor:a,field:"place",value:place});
  const stock=(loc,k="food")=>api.count(s,loc,k),view=a=>api.view(s,a),proposal=a=>api.chooseNPC(view(a));
  const aid=(id,units,dest="room",when=s.t+1)=>{trust("announceAid",{aid:id,dest,units});trust("dispatchAid",{aid:id,at:when});};
  trust("activateEconomy",{auto});return{get s(){return s;},trust,act,start,tick,job,at,stock,view,proposal,aid};
 }
 const status=(f,j)=>f.s.jobs[j].status;
 test("E01 actual U134 and optional extension regression",()=>check(previous.passed===29&&regression.passed===44));
 test("E02 announcements and schedules never create stock before arrival",()=>{let f=fixture(),n=f.stock("stock:room");f.trust("announceAid",{aid:"a",dest:"room",units:3});check(f.stock("stock:room")===n&&f.stock("outside")===4);f.trust("dispatchAid",{aid:"a",at:2});f.tick();check(f.stock("stock:room")===n);f.tick();check(f.stock("stock:room")===n+3&&f.stock("outside")===1&&f.s.econ.aid.a.status==="arrived");});
 test("E03 same-time aid competes for finite external stock",()=>{let f=fixture();f.aid("b",3);f.aid("a",3);f.tick();check(f.s.econ.aid.a.arrived===3&&f.s.econ.aid.b.arrived===1&&f.s.econ.aid.b.status==="partial"&&f.stock("outside")===0);reject(()=>f.trust("dispatchAid",{aid:"a",at:2}));});
 test("E04 late further aid cannot replenish an exhausted source",()=>{let f=fixture();f.aid("a",4);f.tick();f.aid("b",2);f.tick();check(f.s.econ.aid.b.status==="failed"&&f.stock("outside")===0);});
 test("E05 local inspect and collection preserve identity and private evidence",()=>{let f=fixture();let n=f.stock("stock:room");f.job("P","inspectStock",{place:"room"});check(f.view("P").economy.evidence[0].food===n&&!f.view("N").economy.evidence.length);let id=Object.values(f.s.econ.tokens).find(t=>t.loc==="stock:room"&&t.kind==="food").id;f.job("P","takeStock",{place:"room",kind:"food"});check(f.s.econ.tokens[id].loc==="actor:P"&&f.stock("stock:room")===n-1&&f.view("P").economy.evidence[0].food===n);});
 test("E06 consumption and hunger are actual events, not elapsed time alone",()=>{let f=fixture();for(let i=0;i<5;i++)f.tick();let n=f.stock("actor:P");f.job("P","eatFood");check(f.stock("actor:P")===n-1&&f.stock("consumed")===1&&f.view("P").economy.hunger===1&&f.view("N").economy.hunger===6);});
 test("E07 same last stock unit cannot be acquired twice",()=>{let f=fixture();f.at("P","lane");f.at("N","lane");let a=f.start("P","takeStock",{place:"lane",kind:"food"}),b=f.start("N","takeStock",{place:"lane",kind:"food"});f.tick();check(status(f,a.job)==="done"&&status(f,b.job)==="paused"&&f.stock("stock:lane")===0);});
 test("E08 groups require actual membership and local presence",()=>{let f=fixture();let j=f.job("P","claimRation",{place:"room"});check(status(f,j)==="paused"&&f.stock("group:room")===2);f.act("P",{op:"abandon",job:j});f.job("P","joinShelter",{place:"room"});f.job("P","claimRation",{place:"room"});check(f.stock("group:room")===1&&f.view("P").economy.member==="room"&&f.stock("actor:P")===3);});
 test("E09 capacity and departure preserve private and common assets",()=>{let f=fixture();f.at("P","yard");f.at("N","yard");f.job("P","joinShelter",{place:"yard"});let j=f.job("N","joinShelter",{place:"yard"});check(status(f,j)==="paused"&&f.s.econ.members.N===null);f.act("N",{op:"abandon",job:j});let q=f.stock("actor:P"),r=f.stock("group:yard");f.job("P","leaveShelter");f.job("N","joinShelter",{place:"yard"});check(f.s.econ.members.P===null&&f.s.econ.members.N==="yard"&&f.stock("actor:P")===q&&f.stock("group:yard")===r);});
 test("E10 ration policy may deny actual distribution",()=>{let f=fixture();f.job("N","joinShelter",{place:"room"});f.job("P","setRation",{place:"room",policy:"closed"});let j=f.job("N","claimRation",{place:"room"});check(status(f,j)==="paused"&&f.stock("group:room")===2);});
 test("E11 offer and consent are not transfer; settlement is atomic",()=>{let f=fixture();let p=f.stock("actor:P"),n=f.stock("actor:N","supply");let o=f.job("P","offerTrade",{recipient:"N",give:"food",want:"supply"});check(f.stock("actor:P")===p&&f.stock("actor:N","supply")===n);f.job("N","acceptTrade",{offer:o});check(f.s.econ.offers[o].status==="accepted"&&f.stock("actor:P")===p);f.job("P","settleTrade",{offer:o});check(f.s.econ.offers[o].status==="committed"&&f.stock("actor:P")===p-1&&f.stock("actor:N","supply")===n-1&&f.stock("actor:P","supply")===2);});
 test("E12 offer refusal by withdrawal prevents settlement",()=>{let f=fixture();let o=f.job("P","offerTrade",{recipient:"N",give:"food",want:"supply"});f.job("N","withdrawTrade",{offer:o});let j=f.job("P","settleTrade",{offer:o});check(status(f,j)==="paused"&&f.stock("actor:P")===2&&f.stock("actor:N","supply")===2);});
 test("E13 actual location rechecked after consent",()=>{let f=fixture();let o=f.job("P","offerTrade",{recipient:"N",give:"food",want:"supply"});f.job("N","acceptTrade",{offer:o});f.at("N","yard");let j=f.job("P","settleTrade",{offer:o});check(status(f,j)==="paused"&&f.stock("actor:P")===2&&f.stock("actor:N","supply")===2);});
 test("E14 expiry and repeated settlement cannot transfer again",()=>{let f=fixture();let o=f.job("P","offerTrade",{recipient:"N",give:"food",want:"supply"});for(let i=0;i<5;i++)f.tick();check(f.s.econ.offers[o].status==="expired");let j=f.job("N","acceptTrade",{offer:o});check(status(f,j)==="paused");let g=fixture();o=g.job("P","offerTrade",{recipient:"N",give:"food",want:"supply"});g.job("N","acceptTrade",{offer:o});g.job("P","settleTrade",{offer:o});let p=g.stock("actor:P");j=g.job("P","settleTrade",{offer:o});check(status(g,j)==="paused"&&g.stock("actor:P")===p);});
 test("E15 actual travel keeps carried lots and membership separate",()=>{let f=fixture();f.job("P","joinShelter",{place:"room"});let ids=Object.values(f.s.econ.tokens).filter(t=>t.loc==="actor:P").map(t=>t.id);f.job("P","travel",{edge:"direct"});check(f.s.actors.P.place==="yard"&&f.s.econ.members.P==="room"&&ids.every(k=>f.s.econ.tokens[k].loc==="actor:P"));let j=f.job("P","claimRation",{place:"yard"});check(status(f,j)==="paused");});
 test("E16 private report cannot mint stock or change other actor",()=>{let f=fixture(),b=f.stock("stock:yard");f.trust("stockReport",{actor:"N",origin:"heard",place:"yard",food:99,supply:0,issued:0});check(f.stock("stock:yard")===b&&!f.view("P").economy.evidence.length&&f.view("N").economy.evidence[0].food===99);});
 test("E17 automatic NPC advances only on tick and acts through registry",()=>{let f=fixture(true),before=f.stock("stock:room");for(let i=0;i<13;i++){f.view("P");f.view("N");f.tick();}check(f.s.t===13&&f.stock("consumed")>0&&f.stock("stock:room")<before&&f.s.econ.autoHistory.some(x=>x.proposal.action==="takeStock"));return{history:f.s.econ.autoHistory,roomFood:f.stock("stock:room"),consumed:f.stock("consumed")};});
 test("E18 same private knowledge yields same policy despite hidden stock changes",()=>{let a=fixture(),b=fixture();b.aid("x",3,"yard");a.tick();b.tick();for(let i=0;i<3;i++){a.tick();b.tick();}check(JSON.stringify(a.proposal("N"))===JSON.stringify(b.proposal("N"))&&a.stock("stock:yard")!==b.stock("stock:yard"));});
 test("E19 received alternative site report changes local relocation proposal",()=>{let f=fixture();f.job("N","eatFood");for(let i=0;i<3;i++)f.job("P","takeStock",{place:"room",kind:"food"});f.job("N","inspectStock",{place:"room"});f.trust("stockReport",{actor:"N",origin:"yard",place:"yard",food:2,supply:0,issued:f.s.t});check(f.proposal("N")?.action==="travel"&&f.proposal("N").args.edge==="direct");});
 test("E20 facility cooling changes actual per-lot age, not stored quantity",()=>{let a=fixture(),b=fixture();for(let f of [a,b]){f.at("P","lane");f.job("P","configureFacility",{target:"coldStore",mode:"on"});}a.job("P","configureFacility",{target:"sitePower",mode:"on"});b.tick();let x=Object.values(a.s.econ.tokens).find(t=>t.origin==="stock:lane"&&t.kind==="food"),y=b.s.econ.tokens[x.id];check(x.age===2&&y.age===4&&x.loc===y.loc);});
 test("E21 long horizon finite depletion and no stock regeneration",()=>{let f=fixture(true);f.aid("r",4,"room",4);let initial=Object.keys(f.s.econ.tokens).length;for(let i=0;i<40;i++){f.tick();check(Object.keys(f.s.econ.tokens).length===initial&&f.s.econ.hunger.N<=20);cycles++;}check(f.stock("outside")===0&&f.stock("consumed")>0&&f.stock("lost")>0&&f.stock("stock:room")===0);return{ticks:f.s.t,foodConsumed:f.stock("consumed"),foodLost:f.stock("lost"),totalTokens:initial};});
 test("E22 no age or actions on close/read",()=>{let f=fixture(true);let b=copy(f.s);f.view("N");check(api.eq(b,f.s));f.trust("close");b=copy(f.s);reject(()=>f.tick());check(api.eq(b,f.s));});
 test("E23 failed transaction rolls back actual arrival and auto decisions",()=>{let f=fixture(true);f.aid("a",2);let b=copy(f.s);reject(()=>f.trust("tick",{}, {fault:"before-publish"}));check(api.eq(b,f.s));f.tick();check(f.s.econ.aid.a.arrived===2);});
 test("E24 deterministic replay across arrival and automatic depletion",()=>{let f=fixture(true),ck=()=>{check(api.eq(api.restore(JSON.stringify(f.s)),f.s));replay++;};ck();f.aid("a",3,"yard",2);ck();for(let i=0;i<12;i++){f.tick();ck();}f.trust("close");ck();});
 test("E25 balanced forgery of a lot or receipt rejected by replay",()=>{let f=fixture();f.aid("a",2);f.tick();let v=copy(f.s),t=Object.values(v.econ.tokens).find(t=>t.origin==="outside"&&t.loc==="stock:room");t.loc="actor:N";reject(()=>api.restore(JSON.stringify(v)));v=copy(f.s);v.econ.evidence.N.push({origin:"fake",place:"room",food:100,supply:0,at:1,issued:0,mode:"report"});reject(()=>api.restore(JSON.stringify(v)));});
 test("E26 public command cannot inject aid or reserved automatic id",()=>{let f=fixture();check(!f.act("P",{op:"announceAid",aid:"x",dest:"room",units:3}).accepted);let v=f.view("P");let r=api.transact(f.s,{actor:"P",id:"ecoauto-3",op:"start",action:"eatFood",args:{},now:v.now,viewRev:v.viewRev});check(!r.result.accepted&&r.state===f.s);});
 test("E27 exhausted seller stock after acceptance prevents both transfers",()=>{let f=fixture();let o=f.job("P","offerTrade",{recipient:"N",give:"food",want:"supply"});f.job("N","acceptTrade",{offer:o});f.job("P","eatFood");f.job("P","eatFood");let n=f.stock("actor:N","supply"),p=f.stock("actor:P","supply"),j=f.job("P","settleTrade",{offer:o});check(status(f,j)==="paused"&&f.stock("actor:P")===0&&f.stock("actor:N","supply")===n&&f.stock("actor:P","supply")===p);});
 test("E28 replay across actual bilateral trade consent and settlement",()=>{let f=fixture(),ck=()=>{check(api.eq(api.restore(JSON.stringify(f.s)),f.s));replay++;};ck();let o=f.job("P","offerTrade",{recipient:"N",give:"food",want:"supply"});ck();f.job("N","acceptTrade",{offer:o});ck();f.job("P","settleTrade",{offer:o});ck();check(f.s.econ.offers[o].status==="committed"&&f.stock("actor:P","supply")===2);});
 test("E29 hidden alternative stock does not change informed hungry NPC route proposal",()=>{let a=fixture(),b=fixture();for(let f of [a,b]){f.job("N","eatFood");for(let i=0;i<3;i++)f.job("P","takeStock",{place:"room",kind:"food"});f.job("N","inspectStock",{place:"room"});f.trust("stockReport",{actor:"N",origin:"heard",place:"yard",food:2,supply:0,issued:f.s.t});}b.aid("secret",3,"yard");a.tick();b.tick();check(a.stock("stock:yard")!==b.stock("stock:yard")&&api.eq(a.view("N"),b.view("N")));check(a.proposal("N")?.action==="travel"&&api.eq(a.proposal("N"),b.proposal("N")));});
 return{study:"U135",execution:"isolated JS, pinned U134 runner and existing upstream modules",prior:{passed:previous.passed,named:previous.named},extended:{passed:regression.passed,named:regression.named,economyEnabled:false},named:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).length,replayBoundaries:replay,longHorizonTicks:cycles,results:rows};
}
const result=run135(own,mods,graphFiles);console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
