// Design-only deterministic arithmetic reference; not a production game engine.
// Run: node experiments/mechanics-v0.1.mjs
function mechanicsCheck(){
 const UNIT=60,CAP=6000,END=1440;
 const item={water:{p:10,g:550,w:1,h:2},food:{p:10,g:300,w:1,h:1},blanket:{p:20,g:600,w:2,h:2},radio:{p:15,g:250,w:2,h:1,charges:2},light:{p:15,g:200,w:1,h:2,charges:2},gloves:{p:10,g:100,w:1,h:1},mat:{p:20,g:800,w:2,h:3},aid:{p:15,g:300,w:1,h:2}};
 const edges={CH:30,CM:15,HM:15,GM:75,HR:60,GR:60};
 const initial=[["w1","water",0,0],["w2","water",1,2],["f1","food",1,0],["f2","food",4,3],["b","blanket",2,1],["r","radio",4,0],["l","light",5,1],["g","gloves",3,3]];
 const reordered=[["w1","water",2,0],["w2","water",3,0],["f1","food",0,3],["f2","food",1,3],["b","blanket",0,0],["r","radio",0,2],["l","light",2,2],["g","gloves",3,2],["m","mat",4,0]];
 const normalEvents=[{t:20,id:"broadcast"},{t:45,id:"consumeC"},{t:70,id:"cancelR"},{t:75,id:"matM"},{t:180,id:"openG"},{t:840,id:"rationM"},{t:840,id:"rationG"}];
 const results=[],checks=[];
 function assert(x,msg){if(!x)throw Error(msg);checks.push(msg)}
 function reject(fn,msg){let rejected=false;try{fn()}catch(e){rejected=true}assert(rejected,msg)}
 function clone(x){return JSON.parse(JSON.stringify(x))}
 function mass(b){return 650+b.reduce((a,x)=>a+item[x[1]].g,0)}
 function cost(b){return b.reduce((a,x)=>a+item[x[1]].p,0)}
 function area(b){return b.reduce((a,x)=>a+item[x[1]].w*item[x[1]].h,0)}
 function fit(b){let cells=new Set(),ids=new Set();for(const [id,k,x,y] of b){let it=item[k];if(!it||ids.has(id)||!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+it.w>6||y+it.h>4)return false;ids.add(id);for(let i=x;i<x+it.w;i++)for(let j=y;j<y+it.h;j++){let z=i+","+j;if(cells.has(z))return false;cells.add(z)}}return mass(b)<=8000}
 function place(b,id,k){for(let y=0;y<4;y++)for(let x=0;x<6;x++){let next=[...b,[id,k,x,y]];if(fit(next))return next}return null}
 const clamp=x=>Math.max(0,Math.min(CAP,x));
 function has(s,k){return s.bag.some(x=>x[1]===k)}
 function begin(name,bag=initial,extras=[]){if(!fit(bag)||cost(bag)>100)throw Error("illegal prepare");return {name,t:0,loc:"H",H:6000,W:3900,N:3600,S:5400,T:4800,I:0,bag:clone(bag),setup:false,radio:has({bag},"radio")?2:0,light:has({bag},"light")?2:0,stock:{C:{water:1,food:1},M:{mat:0,water:0,food:0},G:{water:0,food:0}},seen:["planR"],knownGeo:["H","C","M","G","R"],events:[...normalEvents,...extras].sort((a,b)=>a.t-b.t||a.id.localeCompare(b.id)),eventIndex:0,opened:false,heat:false,canceled:false,broadcast:false,blocked:false,transit:null,outcome:null,spent:cost(bag),min:{W:3900,N:3600,S:5400,T:4800,H:6000},trace:[]}}
 function thermal(s,activity){if(activity==="move"||s.loc==="TRANSIT")return -18;if(s.loc==="H")return -9+(s.setup?((has(s,"blanket")?6:0)+(has(s,"mat")?4:0)):0);if(s.loc==="G")return s.heat?8:-6;if(s.loc==="M")return -3;if(s.loc==="C")return -6;return -18}
 function applyEvent(s,e){if(e.id==="broadcast")s.broadcast=true;else if(e.id==="consumeC"){s.stock.C.water=Math.max(0,s.stock.C.water-1);s.stock.C.food=Math.max(0,s.stock.C.food-1)}else if(e.id==="cancelR")s.canceled=true;else if(e.id==="matM")s.stock.M.mat=1;else if(e.id==="openG"){s.opened=true;s.heat=true}else if(e.id==="rationM"||e.id==="rationG"){let k=e.id==="rationM"?"M":"G";s.stock[k].water++;s.stock[k].food++}else if(e.id==="blockGM"){s.blocked=true;if(s.transit&&s.transit.edge==="GM"&&!s.transit.returning){s.transit.interrupted=true;s.seen.push("local_block_GM")}}else if(e.id==="closeHeat"){s.heat=false;if(s.loc==="G")s.seen.push("local_heat_stopped")}else if(e.id==="injury"){s.I=1;s.seen.push("local_injury")}}
 function tick(s,activity){if(s.outcome||s.t>=END)return false;let rate={wait:[3,2,5],rest:[2,2,12],work:[4,3,-6],move:[5,4,-(12+Math.ceil(2*mass(s.bag)/1000))]}[activity];if(!rate)throw Error("unknown activity");
 const damage=(s.W===0?12:0)+(s.N===0?5:0)+(s.T===0?12:s.T<20*UNIT?8:0)+(activity==="move"&&s.S===0?6:0)+3*s.I;
 Object.assign(s,{H:clamp(s.H-damage),W:clamp(s.W-rate[0]),N:clamp(s.N-rate[1]),S:clamp(s.S+rate[2]),T:clamp(s.T+thermal(s,activity))});
 for(let k of Object.keys(s.min))s.min[k]=Math.min(s.min[k],s[k]);
 s.t++;if(s.transit&&activity==="move")s.transit.elapsed++;
 while(s.eventIndex<s.events.length&&s.events[s.eventIndex].t===s.t)applyEvent(s,s.events[s.eventIndex++]);
 if(s.H===0)s.outcome="DEAD";return !s.outcome}
 function advance(s,n,activity){if(!Number.isInteger(n)||n<=0||s.outcome)throw Error("invalid advance");let start=s.t;for(let i=0;i<n&&s.t<END&&!s.outcome;i++){tick(s,activity);if(s.transit?.interrupted&&!s.transit.returning)break}return s.t-start===n&&!s.outcome&&!s.transit?.interrupted}
 function finalize(s){if(!s.outcome&&s.t===END)s.outcome=s.transit?"SURVIVED_IN_TRANSIT":"SURVIVED"}
 function record(s,label){s.trace.push({t:s.t,loc:s.loc,label,H:s.H,W:s.W,N:s.N,S:s.S,T:s.T,g:mass(s.bag),area:area(s.bag),radio:s.radio,light:s.light,outcome:s.outcome})}
 function task(s,label,n,act="work",complete=()=>{}){if(s.transit)throw Error("must resolve transit");let ok=advance(s,n,act);if(ok)complete();finalize(s);record(s,label);return ok}
 function until(s,t,act="wait"){if(s.t<t&&!s.outcome)task(s,act+" until "+t,t-s.t,act)}
 function duration(s,base){let grams=mass(s.bag),fS=s.S<25*UNIT?125:100,fI=100+15*s.I;return Math.max(1,Math.ceil(base*(100000+12*grams)*fS*fI/(142000*10000)))}
 function move(s,to){if(s.transit||s.outcome)throw Error("in transit/finished");let k=[s.loc,to].sort().join("");if(!edges[k])throw Error("no edge");if(k==="GM"&&s.seen.includes("local_block_GM"))return false;
 let from=s.loc,n=duration(s,edges[k]);s.setup=false;s.transit={from,to,edge:k,duration:n,elapsed:0,interrupted:false,returning:false};s.loc="TRANSIT";const ok=advance(s,n,"move");
 if(ok){s.loc=to;s.transit=null;if(to==="M"){if(s.canceled)s.seen.push("cancelR");s.seen.push("planG")}if(to==="G"&&s.opened)s.seen.push("openG")}finalize(s);record(s,from+">"+to);return ok}
 function retreat(s){if(!s.transit?.interrupted||s.outcome)throw Error("not interrupted");let tr=s.transit,n=tr.elapsed;tr.returning=true;tr.interrupted=false;tr.elapsed=0;tr.duration=n;let ok=advance(s,n,"move");if(ok){s.loc=tr.from;s.transit=null}finalize(s);record(s,"retreat");return ok}
 function consume(s,w=1,f=1){if(!Number.isInteger(w)||!Number.isInteger(f)||w+f<1||w<0||f<0)throw Error("bad consume");if(s.bag.filter(x=>x[1]==="water").length<w||s.bag.filter(x=>x[1]==="food").length<f)throw Error("missing consumable");
 return task(s,"consume",5*(w+f),"work",()=>{for(let [k,q] of [["water",w],["food",f]])for(let i=0;i<q;i++)s.bag.splice(s.bag.findIndex(x=>x[1]===k),1);s.W=clamp(s.W+30*UNIT*w);s.N=clamp(s.N+28*UNIT*f)})}
 function radio(s){if(s.radio<=0||!has(s,"radio"))throw Error("no radio charge");s.radio--;return task(s,"radio",10,"work",()=>{if(s.broadcast)s.seen.push(s.canceled?"cancelR":"unconfirmedR")})}
 function inspect(s){return task(s,"inspect "+s.loc,10,"work",()=>{if(s.loc==="R"&&s.canceled)s.seen.push("cancelR");if(s.loc==="G"&&s.opened)s.seen.push("openG")})}
 function searchC(s){if(s.loc!=="C"||s.light<=0)throw Error("not accessible or no light");s.light--;return task(s,"search C",10,"work",()=>{s.seen.push("C_stock_"+s.stock.C.water+"_"+s.stock.C.food)})}
 function acquire(s,kinds,custom){if(s.loc!=="M"&&s.loc!=="G")throw Error("not distribution");let stock=s.stock[s.loc],counts={};for(let k of kinds)counts[k]=(counts[k]||0)+1;for(let [k,n] of Object.entries(counts))if((stock[k]||0)<n)throw Error("missing stock "+k);
 let b=custom?clone(custom):clone(s.bag);if(!custom){for(let [i,k] of kinds.entries()){b=place(b,"a_"+s.t+"_"+i+"_"+k,k);if(!b)throw Error("cannot fit")}}
 const old=s.bag.map(x=>x[0]+":"+x[1]).sort(),next=b.map(x=>x[0]+":"+x[1]);if(!old.every(x=>next.includes(x))||b.length!==s.bag.length+kinds.length||!fit(b))throw Error("invalid acquisition");
 let added=b.filter(x=>!s.bag.some(y=>y[0]===x[0])).map(x=>x[1]).sort();if(added.join()!==[...kinds].sort().join())throw Error("invalid item transfer");
 return task(s,"acquire "+kinds.join("+"),5,"work",()=>{for(let [k,n] of Object.entries(counts)){if(stock[k]<n)throw Error("stock changed");stock[k]-=n}s.bag=b})}
 function setup(s){if(s.loc!=="H"||!has(s,"blanket")&&!has(s,"mat"))throw Error("no shelter equipment");return task(s,"setup",30,"work",()=>{s.setup=true})}
 function aid(s){if(!has(s,"aid")||s.I!==1)throw Error("no minor injury treatment");return task(s,"aid",10,"work",()=>{s.bag.splice(s.bag.findIndex(x=>x[1]==="aid"),1);s.I=0})}
 function common(name,extras=[]){let s=begin(name,initial,extras);inspect(s);radio(s);move(s,"C");searchC(s);move(s,"M");if(s.t!==75||!s.seen.includes("C_stock_0_0")||!s.seen.includes("cancelR"))throw Error("common trace");return s}
 function morningG(s){until(s,780,"rest");until(s,840);acquire(s,["water","food"]);until(s,900);consume(s);until(s,END)}
 function summary(s){const round=x=>(x/60).toFixed(2);return {name:s.name,t:s.t,outcome:s.outcome,location:s.loc,health:round(s.H),water:round(s.W),energy:round(s.N),stamina:round(s.S),thermal:round(s.T),injury:s.I,weight:(mass(s.bag)/1000).toFixed(2),occupied:area(s.bag),waterItems:s.bag.filter(x=>x[1]==="water").length,foodItems:s.bag.filter(x=>x[1]==="food").length,mat:has(s,"mat"),radio:s.radio,light:s.light,lowestStamina:round(s.min.S),lowestThermal:round(s.min.T),trace:s.trace}}
 assert(fit(initial)&&cost(initial)===100&&mass(initial)===3500&&area(initial)===15,"initial load 100P/3500g/15 cells");
 assert(!place(initial,"m","mat")&&fit(reordered)&&mass(reordered)===4300&&area(reordered)===21,"fragmentation vs valid rearrangement");
 assert(!fit([...initial,["w1","food",0,3]])&&!fit([["out","water",5,3]])&&!fit([["a","food",0,0],["b","food",0,0]]),"duplicate ID, boundary and overlap rejected");
 reject(()=>begin("illegal",reordered),"over-budget preparation rejected");
 let a=common("A_home");until(a,105);acquire(a,["mat"],reordered);move(a,"H");radio(a);setup(a);until(a,180);consume(a);until(a,780,"rest");inspect(a);move(a,"M");until(a,840);acquire(a,["water","food"]);move(a,"H");setup(a);until(a,900);consume(a);until(a,END);
 assert(a.outcome==="SURVIVED"&&a.loc==="H"&&mass(a.bag)===3450&&area(a.bag)===18&&a.stock.M.mat===0&&a.stock.M.water===0&&a.stock.M.food===0&&a.spent===100,"A reaches endpoint with conserved inventory and initial spend");
 let b=common("B_support");move(b,"G");until(b,180);consume(b);morningG(b);
 assert(b.outcome==="SURVIVED"&&b.loc==="G"&&mass(b.bag)===2650&&area(b.bag)===12&&b.stock.G.water===0&&b.stock.G.food===0&&b.spent===100,"B reaches endpoint with conserved inventory and initial spend");
 let c=common("C_replan");move(c,"H");move(c,"R");inspect(c);move(c,"G");consume(c);morningG(c);
 assert(c.outcome==="SURVIVED"&&c.loc==="G"&&c.min.S<b.min.S,"C failed subgoal and recovered with extra fatigue");
 let f=begin("F_unprepared",[]);until(f,END);
 assert(f.outcome==="DEAD"&&f.t<END,"unprepared wait leads to state-based failure");
 let interrupted=common("D_interrupted",[{t:100,id:"blockGM"}]);let h0=interrupted.S;assert(!move(interrupted,"G")&&interrupted.t===100&&interrupted.transit.elapsed===25&&interrupted.S<h0,"local mid-action interruption retains elapsed time and fatigue");retreat(interrupted);assert(interrupted.t===125&&interrupted.loc==="M"&&!interrupted.transit,"retreat costs elapsed traversal time, no teleport");
 let x=begin("split_wait"),y=begin("one_wait");until(x,15);until(x,30);until(y,30);assert(["H","W","N","S","T","t"].every(k=>x[k]===y[k])&&x.eventIndex===y.eventIndex,"30 vs 15+15 same activity and same external events");
 let v=begin("aid_test",[["kit","aid",0,0]],[{t:5,id:"injury"}]);until(v,5);assert(v.I===1,"fictional injury event applies");aid(v);assert(v.I===0&&!has(v,"aid")&&v.H<6000,"minor injury treatment consumes item and does not undo health loss");
 let cold=common("B_heat_loss",[{t:960,id:"closeHeat"}]);move(cold,"G");until(cold,180);consume(cold);morningG(cold);assert(cold.T<b.T,"service loss changes thermal outcome under same behavior");
 let minimal=begin("E_minimal",[["w1","water",0,0],["f1","food",1,0],["b","blanket",2,0]]);inspect(minimal);setup(minimal);until(minimal,180);consume(minimal);until(minimal,780,"rest");until(minimal,END);assert(minimal.outcome==="SURVIVED"&&minimal.H<a.H,"minimal wait is viable but incurs modeled health cost");
 let q=begin("invalid_actions",[]);reject(()=>consume(q),"consumption without item rejected");reject(()=>radio(q),"radio without charge rejected");reject(()=>acquire(q,["water"]),"acquisition outside distribution rejected");assert(q.t===0&&q.spent===0,"invalid actions do not advance time");
 for(let s of [a,b,c,f,interrupted,cold,minimal]){assert(fit(s.bag)&&s.spent<=100&&Object.values(s.stock).every(x=>Object.values(x).every(n=>Number.isInteger(n)&&n>=0)),"state/inventory invariants: "+s.name);results.push(summary(s))}
 return {version:"mechanics-v0.1",checks,results,items:item,edges};
}
const report = mechanicsCheck();
console.log(JSON.stringify(report, null, 2));
