// Research-only pin verification and source evaluation; not a production loader or security sandbox.
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=dirname(fileURLToPath(import.meta.url)),[tinyRoot,pathRoot]=process.argv.slice(2);
if(!tinyRoot||!pathRoot)throw Error('usage: node experiments/u132-upstream-scheduler-routing-lab.mjs TINYQUEUE_CHECKOUT NGRAPH_PATH_CHECKOUT');
const ownPins={
  "u102-turn-threshold-region-lab.mjs": "cf2f0251ec7139b6c26925f2dee7852bdce9c71d",
  "u130-integrated-action-registry-lab.mjs": "d4d4239f7220bb18b3183730750b95233fc893ef"
},pins={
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
const mods=Object.fromEntries(Object.entries(pins).map(([k,g])=>[k,Object.entries(g.files).map(([p,h])=>pinned(resolve(k==='tiny'?tinyRoot:pathRoot,p),h))]));
function load(mods){
 const strip=s=>s.replace(/^import .*;\r?$/gm,"").replace(/^export default /gm,"").replace(/^export \{.*\};\r?$/gm,"");
 const get=(s,expr)=>Function(strip(s)+"\nreturn "+expr+";")();
 const TinyQueue=get(mods.tiny[0],"TinyQueue"),NodeHeap=get(mods.path[0],"NodeHeap"),makeSearchStatePool=get(mods.path[1],"makeSearchStatePool"),heuristics=get(mods.path[2],"{l1,l2}"),defaultSettings=get(mods.path[3],"defaultSettings");
 const search=Function("NodeHeap","makeSearchStatePool","heuristics","defaultSettings",strip(mods.path[4])+"\nreturn aStarPathSearch;")(NodeHeap,makeSearchStatePool,heuristics,defaultSettings);
 return{TinyQueue,search};
}
function run(raw102,raw130,TinyQueue,search){
 const check=(v,m="expectation")=>{if(!v)throw Error(m);},copy=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
 const rows=[];let pairs=0,boundaries=0;
 const test=(name,f)=>{try{let detail=f();rows.push({name,pass:true,...(detail===undefined?{}:{detail})});}catch(e){rows.push({name,pass:false,error:String(e.message)});}};
 const reject=f=>{let bad=false;try{f();}catch{bad=true;}check(bad,"expected rejection");};
 function patch(s,a,b){check(s.includes(a)&&s.indexOf(a)===s.lastIndexOf(a),"anchor "+a.slice(0,80));return s.replace(a,b);}
 let original=raw102.slice(raw102.indexOf("export function runU102()"),raw102.indexOf("\nconst report=runU102();")).replace("export function","function");
 const base=Function(original+"\nreturn runU102();")();check(base.passed===13&&base.total===13,"U102 baseline");
 let src=patch(original,'const q=s.queue,actorIdx=','const q=s.queue; if(raw){for(let i=1;i<q.length;i++)assert(cmp(q[(i-1)>>1],q[i])<=0,"heap order before rebuild");} const pq=new TinyQueue(q,cmp); const actorIdx=');
 let lo=src.indexOf("  function pushExisting(e)"),hi=src.indexOf("  function predicted(x)");check(lo>0&&hi>lo,"heap anchors");
 src=src.slice(0,lo)+`  function pushExisting(e){pq.push(e);s.metrics.peakQueue=Math.max(s.metrics.peakQueue,pq.length);}
  function enqueue(e){assert(integer(e.at)&&e.at>s.now,"future only");pushExisting({...e,seq:s.seq++});}
  function pop(){return pq.pop();}
`+src.slice(hi);
 src=patch(src,'while(q.length&&q[0].at===t)','while(pq.length&&pq.peek().at===t)');
 src=patch(src,'(q.length&&q[0].at<=end?q[0].at:end)','(pq.length&&pq.peek().at<=end?pq.peek().at:end)');
 const tiny=Function("TinyQueue",src+"\nreturn runU102();")(TinyQueue);
 check(tiny.passed===13&&tiny.total===13,"tinyqueue regression");
 const extraSrc=patch(src,' return {tests,scales,passed:',` test("14_invalid_raw_heap",()=>{let input=fixture([actor(0,300,0)],[ev(1,"check",0),ev(2,"check",0),ev(3,"check",0)]),a=makeEngine(input,"event"),v=JSON.parse(a.save());[v.queue[0],v.queue[2]]=[v.queue[2],v.queue[0]];let bad=false;try{makeEngine(input,"event",JSON.stringify(v));}catch(e){bad=String(e).includes("heap order");}assert(bad,"corrupt queue accepted");return {negative:true};});
 return {tests,scales,passed:`);
 const extra=Function("TinyQueue",extraSrc+"\nreturn runU102();")(TinyQueue);
 test("Q01 full original/tinyqueue U102 reports identical",()=>{check(eq(base,tiny));});
 test("Q02 invalid saved heap rejected before heapify",()=>{check(extra.passed===14&&extra.total===14);});
 test("Q03 upstream constructor aliases array",()=>{let a=[3,1,2],q=new TinyQueue(a,(a,b)=>a-b);check(q.data===a&&a[0]===1&&q.pop()===1&&a.length===2);});
 test("Q04 explicit timestamp/priority/sequence order",()=>{let q=new TinyQueue([],(a,b)=>a.at-b.at||a.p-b.p||a.seq-b.seq);for(let e of [{at:2,p:0,seq:0},{at:1,p:1,seq:3},{at:1,p:0,seq:4},{at:1,p:1,seq:2}])q.push(e);check([q.pop().seq,q.pop().seq,q.pop().seq,q.pop().seq].join(",")==="4,2,3,0"&&q.pop()===undefined);});
 function graph(nodes,edges){let index=new Map(nodes.map(id=>[id,{id}])),adj=new Map(nodes.map(id=>[id,[]]));for(let e of edges){adj.get(e.from).push(e);if(e.to!==e.from)adj.get(e.to).push(e);}return{getNode:id=>index.get(id),forEachLinkedNode(id,visit,oriented){for(let e of adj.get(id)){if(e.from===id)visit(index.get(e.to),{fromId:e.from,toId:e.to,data:e});else if(!oriented)visit(index.get(e.from),{fromId:e.from,toId:e.to,data:e});}}};}
 const edge=(id,from,to,cost=1,status="open")=>({id,from,to,cost,status});
 function project(v){check(Array.isArray(v.nodes)&&v.nodes.length<=1000&&new Set(v.nodes).size===v.nodes.length&&v.nodes.every(n=>typeof n==="string"&&n.length>0),"nodes");let nodes=[...v.nodes].sort(order),known=new Set(nodes),ids=new Set(),map=new Map();check(Array.isArray(v.edges)&&v.edges.length<=10000,"edges");for(let e of v.edges){check(typeof e.id==="string"&&e.id.length>0&&!ids.has(e.id)&&known.has(e.from)&&known.has(e.to)&&e.from!==e.to&&Number.isSafeInteger(e.cost)&&e.cost>=1&&e.cost<=1000000&&["open","closed","unknown"].includes(e.status),"edge");ids.add(e.id);if(e.status!=="open")continue;let k=JSON.stringify([e.from,e.to]),old=map.get(k);if(!old||e.cost<old.cost||e.cost===old.cost&&order(e.id,old.id)<0)map.set(k,copy(e));}return{nodes,map,edges:[...map.values()].sort((a,b)=>order(a.from,b.from)||order(a.to,b.to)||order(a.id,b.id))};}
 function route(v,from,to){let g=project(v);if(!g.nodes.includes(from)||!g.nodes.includes(to))return{status:"unknown_endpoint",nodes:[],edges:[],cost:null};if(from===to)return{status:"found",nodes:[from],edges:[],cost:0};let r=search(graph(g.nodes,g.edges),{oriented:true,heuristic:()=>0,distance:(_a,_b,l)=>l.data.cost}).find(from,to);if(!r.length)return{status:"no_known_route",nodes:[],edges:[],cost:null};let ns=r.map(n=>n.id).reverse();check(ns[0]===from&&ns.at(-1)===to&&new Set(ns).size===ns.length,"path endpoints/cycle");let es=ns.slice(1).map((n,i)=>{let e=g.map.get(JSON.stringify([ns[i],n]));check(e,"path edge");return e;});return{status:"found",nodes:ns,edges:es.map(e=>e.id),cost:es.reduce((n,e)=>n+e.cost,0)};}
 function oracle(v,from,to){let g=project(v),ds=new Map(g.nodes.map(n=>[n,Infinity]));ds.set(from,0);for(let k=1;k<g.nodes.length;k++){let changed=false;for(let e of g.edges){let d=ds.get(e.from)+e.cost;if(d<ds.get(e.to)){ds.set(e.to,d);changed=true;}}if(!changed)break;}return Number.isFinite(ds.get(to))?ds.get(to):null;}
 const v0={nodes:["A","B","C","D"],edges:[edge("AB","A","B",2),edge("BC","B","C",2),edge("AC","A","C",9),edge("CD","C","D",1)]};
 test("P01 weighted directed path and reverse order normalization",()=>{check(eq(route(v0,"A","D"),{status:"found",nodes:["A","B","C","D"],edges:["AB","BC","CD"],cost:5}));check(route(v0,"D","A").status==="no_known_route");});
 test("P02 known closed route excluded",()=>{let v=copy(v0);v.edges[1].status="closed";check(route(v,"A","D").cost===10);});
 test("P03 unknown route and unknown endpoint distinguished",()=>{let v={nodes:["A","B"],edges:[edge("x","A","B",1,"unknown")]};check(route(v,"A","B").status==="no_known_route"&&route(v,"A","C").status==="unknown_endpoint");});
 test("P04 characterize blocked callback result and guard",()=>{let a=search(graph(["A","B"],[edge("AB","A","B")]),{oriented:true,blocked:()=>true}).find("A","B").map(n=>n.id);check(eq(a,["B"]),"pinned callback behavior differs "+JSON.stringify(a));check(route({nodes:["A","B"],edges:[edge("AB","A","B",1,"closed")]},"A","B").status==="no_known_route");return{raw:a,guarded:"no_known_route"};});
 test("P05 deterministic known parallel edge selection",()=>{let v={nodes:["A","B"],edges:[edge("z","A","B"),edge("a","A","B"),edge("closed","A","B",1,"closed"),edge("slow","A","B",3)]};check(eq(route(v,"A","B").edges,["a"])&&eq(route(v,"A","B"),route({nodes:v.nodes.slice().reverse(),edges:v.edges.slice().reverse()},"A","B")));});
 test("P06 invalid cost or duplicate edge rejected",()=>{for(let c of [0,-1,NaN,Infinity,1.5,1000001])reject(()=>route({nodes:["A","B"],edges:[edge("x","A","B",c)]},"A","B"));reject(()=>route({nodes:["A","B"],edges:[edge("x","A","B"),edge("x","B","A")]},"A","B"));});
 test("P07 same endpoint and read-only projection",()=>{let v=copy(v0),b=copy(v);check(route(v,"A","A").cost===0);route(v,"A","D");check(eq(v,b));});
 test("P08 seeded directed graphs vs relaxation oracle",()=>{let seed=19,rand=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;for(let t=0;t<24;t++){let nodes=Array.from({length:7},(_,i)=>"n"+i),edges=[];for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(i!==j&&rand()%5<2)edges.push(edge("e"+i+"_"+j,nodes[i],nodes[j],1+rand()%17,["open","open","closed","unknown"][rand()%4]));let v={nodes,edges};for(let a of nodes)for(let b of nodes){check(route(v,a,b).cost===oracle(v,a,b),"cost mismatch "+t+":"+a+":"+b);pairs++;}}return{pairs};});
 test("P09 equal cost route deterministic under insertion reversal",()=>{let v={nodes:["A","B","C","D"],edges:[edge("AB","A","B"),edge("BD","B","D"),edge("AC","A","C"),edge("CD","C","D")]};check(route(v,"A","D").cost===2&&eq(route(v,"A","D"),route({nodes:v.nodes.slice().reverse(),edges:v.edges.slice().reverse()},"A","D")));});
 const core=raw130.slice(raw130.indexOf("function study()"),raw130.indexOf("\nconst result=study();")),base130=Function(core+"\nreturn study();")();check(base130.passed===44&&base130.named===44,"U130 baseline");
 let ext=patch(core,'const rooms={room:16,yard:7}, binding="U130-v1-fixture";',`const rooms={room:16,yard:7,bridge:12,lane:12}, binding="U132-route-fixture";
 const routeDefs=[{id:"direct",from:"room",to:"yard",cost:1},{id:"via1",from:"room",to:"bridge",cost:1},{id:"via2",from:"bridge",to:"yard",cost:1},{id:"alt1",from:"room",to:"lane",cost:1},{id:"alt2",from:"lane",to:"yard",cost:1},{id:"back",from:"yard",to:"room",cost:1}];`);
 ext=patch(ext,'seq:0,waterSpent:0','seq:0,waterSpent:0,roadOpen:Object.fromEntries(routeDefs.map(e=>[e.id,true]))');
 ext=patch(ext,'learned:[],observed:{},viewRev:0','learned:[],observed:{},roads:Object.fromEntries(routeDefs.filter(e=>!e.id.startsWith("alt")).map(e=>[e.id,"open"])),viewRev:0');
 ext=patch(ext,'observed:clone(p.observed),closed:s.closed','observed:clone(p.observed),routes:{nodes:Object.keys(rooms).sort(),edges:routeDefs.filter(e=>has(p.roads,e.id)).map(e=>({...e,status:p.roads[e.id]}))},closed:s.closed');
 ext=patch(ext,'  inspect:spec(["target"]','  travel:spec(["edge"],[],["travel"]),\n  inspect:spec(["target"]');
 ext=patch(ext,' const effects={',' const effects={\n  travel(s,j){let p=s.actors[j.actor],e=routeDefs.find(x=>x.id===j.args.edge);guard(e&&p.place===e.from,"travel origin");if(!s.roadOpen[e.id]){let err=new RuleFailure("travel blocked");err.seenEdge=e.id;throw err;}p.place=e.to;p.roads[e.id]="open";},');
 ext=patch(ext,'if(d.locks.some(k=>!p.known.includes(c.args[k])))return false;','if(d.locks.some(k=>!p.known.includes(c.args[k])))return false;if(c.action==="travel"&&(!has(p.roads,c.args.edge)||p.roads[c.args.edge]!=="open"||!routeDefs.some(e=>e.id===c.args.edge&&e.from===p.place)))return false;');
 ext=patch(ext,'if(!(e instanceof RuleFailure))throw e;j.status="paused";','if(!(e instanceof RuleFailure))throw e;if(j.action==="travel"&&e.seenEdge===j.args.edge)s.actors[j.actor].roads[e.seenEdge]="closed";j.status="paused";');
 ext=patch(ext,'  if(c.op==="hiddenOwner"){','  if(c.op==="road"){assert(routeDefs.some(e=>e.id===c.edge)&&typeof c.open==="boolean","road");s.roadOpen[c.edge]=c.open;return{accepted:true};}\n  if(c.op==="roadReport"){assert(has(s.actors,c.actor)&&routeDefs.some(e=>e.id===c.edge)&&["open","closed","unknown"].includes(c.status),"road report");s.actors[c.actor].roads[c.edge]=c.status;return{accepted:true};}\n  if(c.op==="hiddenOwner"){');
 ext=patch(ext,'  assert(s.binding===binding&&','  assert(eq(Object.keys(s.roadOpen).sort(),routeDefs.map(e=>e.id).sort())&&Object.values(s.roadOpen).every(v=>typeof v==="boolean"),"road truth");for(const p of Object.values(s.actors))assert(Object.entries(p.roads).every(([id,v])=>has(s.roadOpen,id)&&["open","closed","unknown"].includes(v)),"road knowledge");\n  assert(s.binding===binding&&');
 const ext130=Function(ext+"\nreturn study();")();check(ext130.passed===44&&ext130.named===44,"U130 extension regression");
 const head=ext.slice(0,ext.indexOf(' test("A01 registry'));check(head.length>0&&head.length<ext.length,"engine boundary");
 const api=Function(head+"\nreturn {initial,transact,view,restore,eq};\n}\nreturn study();")();
 function fixture(){let s=api.initial(),n=0;const trust=(op,fields={})=>{let z=api.transact(s,{id:"e"+(++n),op,...fields},"trusted");s=z.state;return z.result;};const act=(a,fields)=>{let v=api.view(s,a),z=api.transact(s,{actor:a,id:"a"+(++n),now:v.now,viewRev:v.viewRev,...fields});s=z.state;return z.result;};const plan=(a,to)=>{let v=api.view(s,a);return route(v.routes,v.place,to);};return{get s(){return s;},trust,act,plan,submit:(a,edge)=>act(a,{op:"start",action:"travel",args:{edge}}),tick:()=>trust("tick"),view:a=>api.view(s,a)};}
 test("I01 U130 original and extension regression",()=>{check(base130.passed===44&&ext130.passed===44);});
 test("I02 hidden closure cannot change plan/admission",()=>{let a=fixture(),b=fixture();b.trust("road",{edge:"direct",open:false});check(api.eq(a.view("P"),b.view("P"))&&eq(a.plan("P","yard"),b.plan("P","yard")));check(a.submit("P","direct").accepted&&b.submit("P","direct").accepted);a.tick();b.tick();check(a.s.actors.P.place==="yard"&&b.s.actors.P.place==="room"&&b.s.t===1);});
 test("I03 observed local failure replans only observer",()=>{let f=fixture();f.trust("road",{edge:"direct",open:false});let j=f.submit("P","direct");f.tick();check(f.s.jobs[j.job].status==="paused"&&f.plan("P","yard").edges.join(",")==="via1,via2"&&f.plan("N","yard").edges[0]==="direct");f.act("P",{op:"abandon",job:j.job});f.submit("P","via1");f.tick();f.submit("P","via2");f.tick();check(f.s.actors.P.place==="yard"&&f.s.t===3);});
 test("I04 closure after admission revalidated",()=>{let f=fixture(),j=f.submit("N","direct");check(j.accepted&&f.s.t===0);f.trust("road",{edge:"direct",open:false});f.tick();check(f.s.jobs[j.job].status==="paused"&&f.s.actors.N.place==="room");});
 test("I05 unknown edge probe no free knowledge",()=>{let f=fixture(),v=f.view("N");check(!f.submit("N","alt1").accepted&&!f.submit("N","unknown").accepted&&api.eq(v,f.view("N")));f.trust("roadReport",{actor:"N",edge:"alt1",status:"open"});f.trust("roadReport",{actor:"N",edge:"alt2",status:"open"});check(f.view("P").routes.edges.every(e=>e.id!=="alt1")&&f.view("N").routes.edges.some(e=>e.id==="alt1"));});
 test("I06 reopening not automatically known",()=>{let f=fixture();f.trust("road",{edge:"direct",open:false});let j=f.submit("P","direct");f.tick();f.act("P",{op:"abandon",job:j.job});f.trust("road",{edge:"direct",open:true});check(f.plan("P","yard").edges[0]!=="direct");f.trust("roadReport",{actor:"P",edge:"direct",status:"open"});check(f.plan("P","yard").edges[0]==="direct");});
 test("I07 no teleport or actor trusted command",()=>{let f=fixture();check(!f.submit("P","via2").accepted&&!f.act("P",{op:"road",edge:"direct",open:false}).accepted&&f.s.actors.P.place==="room"&&f.s.t===0);});
 test("I08 movement shares prior asset action clock",()=>{let f=fixture();f.act("P",{op:"start",action:"drink",args:{target:"bottle"}});f.tick();f.submit("P","direct");f.tick();let r=f.act("P",{op:"start",action:"inspect",args:{target:"lamp"}});f.tick();check(f.s.t===3&&f.s.waterSpent===1&&f.s.assets.bottle.content===1&&f.s.assets.lamp.loc==="yard"&&f.s.jobs[r.job].status==="done"&&f.s.assets.note.loc==="box");});
 test("I09 sleeping actor no false closure observation",()=>{let f=fixture(),j=f.submit("P","direct");f.trust("env",{actor:"P",field:"awake",value:false});f.tick();check(f.s.jobs[j.job].status==="paused"&&f.s.actors.P.place==="room"&&f.view("P").routes.edges.find(e=>e.id==="direct").status==="open");});
 test("I10 journal replay across route failure and detour",()=>{let f=fixture(),ck=()=>{check(api.eq(api.restore(JSON.stringify(f.s)),f.s));boundaries++;};ck();f.trust("road",{edge:"direct",open:false});ck();let j=f.submit("P","direct");ck();f.tick();ck();f.act("P",{op:"abandon",job:j.job});ck();f.submit("P","via1");ck();f.tick();ck();f.submit("P","via2");ck();f.tick();ck();check(f.s.actors.P.place==="yard");f.trust("close");ck();});
 test("I11 forged road receipt rejected",()=>{let f=fixture(),s=copy(f.s);s.actors.P.roads.alt1="open";reject(()=>api.restore(JSON.stringify(s)));});
 test("I12 planning read-only without actual road truth",()=>{let f=fixture(),s=copy(f.s),v=f.view("P");f.plan("P","yard");check(api.eq(s,f.s)&&!Object.hasOwn(v,"roadOpen")&&!Object.hasOwn(v,"rev"));});
 return{study:"U132",execution:"isolated JS; pinned upstream module bodies with separate scopes",scheduler:{original:{passed:base.passed,total:base.total},tinyqueue:{passed:tiny.passed,total:tiny.total},extra:{passed:extra.passed,total:extra.total},identicalReport:eq(base,tiny),turns:tiny.turns,saveBoundaries:tiny.saveBoundaries,scales:tiny.scales},registry:{original:{passed:base130.passed,named:base130.named},extended:{passed:ext130.passed,named:ext130.named}},named:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).length,pathOraclePairs:pairs,routeReplayBoundaries:boundaries,results:rows};
}
const up=load(mods),result=run(own[0],own[1],up.TinyQueue,up.search);
console.log(JSON.stringify(result,null,2));
if(result.failed)process.exitCode=1;
