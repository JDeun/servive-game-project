// U101 independent research; no product dependencies.
export function runU101(){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const order=(a,b)=>a.at-b.at||a.priority-b.priority||a.seq-b.seq;
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function queueRun(n,kind,seed=17){
  let rng=seed>>>0,seq=0,comparisons=0,peak=0,pushes=0,pops=0,shiftedSlots=0,arr=[],last=null;
  const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng;};
  const cmp=(a,b)=>{comparisons++;return order(a,b);};
  function push(e){
   pushes++;
   if(kind==="heap"){
    let i=arr.length;arr.push(e);
    while(i>0){let p=(i-1)>>1;if(cmp(arr[p],e)<=0)break;arr[i]=arr[p];i=p;}arr[i]=e;
   }else if(kind==="sorted_insert"){
    let lo=0,hi=arr.length;while(lo<hi){const m=(lo+hi)>>1;if(cmp(arr[m],e)<=0)lo=m+1;else hi=m;}
    shiftedSlots+=arr.length-lo;arr.splice(lo,0,e);
   }else arr.push(e);
   peak=Math.max(peak,arr.length);
  }
  function pop(){
   pops++;
   if(kind==="heap"){
    const top=arr[0],tail=arr.pop();if(arr.length){let i=0;while(i*2+1<arr.length){let c=i*2+1;if(c+1<arr.length&&cmp(arr[c+1],arr[c])<0)c++;if(cmp(tail,arr[c])<=0)break;arr[i]=arr[c];i=c;}arr[i]=tail;}return top;
   }
   if(kind==="sort_each")arr.sort(cmp);
   shiftedSlots+=arr.length-1;return arr.shift();
  }
  for(let i=0;i<n;i++)push({at:1+(rand()%Math.max(1,n>>2)),priority:rand()%4,seq:seq++,depth:0});
  const trace=[];
  while(arr.length){
   const e=pop();assert(!last||order(last,e)<0,"queue order");last=e;
   trace.push([e.at,e.priority,e.seq,e.depth]);
   if(e.depth<2&&e.seq%3===0)push({at:e.at+1+rand()%19,priority:rand()%4,seq:seq++,depth:e.depth+1});
  }
  return {trace,comparisons,peak,pushes,pops,shiftedSlots};
 }
 const queues=[];
 for(const n of [32,256,2048,8192]){
  const a=queueRun(n,"sort_each"),b=queueRun(n,"sorted_insert"),c=queueRun(n,"heap");
  assert(equal(a.trace,b.trace)&&equal(a.trace,c.trace),"queue trace "+n);
  queues.push({initial:n,processed:a.pops,peak:a.peak,sort_each:{comparisons:a.comparisons,shifted_slots:a.shiftedSlots},sorted_insert:{comparisons:b.comparisons,shifted_slots:b.shiftedSlots},heap:{comparisons:c.comparisons,shifted_slots:c.shiftedSlots},trace_equal:true});
 }
 function makeWorld(n,h,seed=19){
  let r=seed>>>0;const rand=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r;};
  const actors=Array.from({length:n},(_,id)=>({id,region:id%20,energy:120+rand()%200,rate:1+rand()%4,last:0,lowAt:null}));
  const events=[];let seq=0;
  for(let i=0;i<n;i++){
   const count=3+(i%3);
   for(let j=0;j<count;j++){
    const at=1+rand()%h;
    events.push({at,seq:seq++,id:i,type:j===0?"rate":j===1?"restore":j===2?"move":"observe",value:1+rand()%20});
   }
  }
  events.sort((a,b)=>a.at-b.at||a.seq-b.seq);
  return {actors,events};
 }
 function worldRun(input,h,mode,checkpoint=null){
  let a=input.actors.map(x=>({...x})),events=input.events,idx=0,now=0,updates=0,thresholdEvents=[],obs=[],activeRegion=0;
  function update(x,t){
   if(t===x.last)return;
   assert(t>x.last,"clock reversal");
   updates++;
   const old=x.energy,dt=t-x.last;
   if(old>40&&old-x.rate*dt<=40){const at=x.last+Math.ceil((old-40)/x.rate);if(x.lowAt===null)x.lowAt=at;thresholdEvents.push([at,x.id]);}
   x.energy=Math.max(0,old-x.rate*dt);x.last=t;
  }
  function event(e){
   const x=a[e.id];update(x,e.at);
   if(e.type==="rate")x.rate=1+e.value%4;
   if(e.type==="restore")x.energy=Math.min(320,x.energy+e.value*5);
   if(e.type==="move")x.region=e.value%20;
   if(e.type==="observe")obs.push([e.at,x.id,x.energy,x.region,x.lowAt]);
  }
  function snap(){
   const s=JSON.parse(JSON.stringify({a,idx,now,updates,thresholdEvents,obs,activeRegion}));
   a=s.a;idx=s.idx;now=s.now;updates=s.updates;thresholdEvents=s.thresholdEvents;obs=s.obs;activeRegion=s.activeRegion;
  }
  if(mode==="tick"||mode==="hybrid"){
   for(let t=1;t<=h;t++){
    now=t;
    if(t%120===0)activeRegion=(activeRegion+1)%20;
    for(const x of a)if(mode==="tick"||x.region===activeRegion)update(x,t);
    while(idx<events.length&&events[idx].at===t)event(events[idx++]);
    if(checkpoint===t)snap();
   }
  }else{
   while(idx<events.length){
    const e=events[idx++];now=e.at;event(e);
    if(checkpoint===idx)snap();
   }
   now=h;
  }
  for(const x of a)update(x,h);
  thresholdEvents.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);
  return {actors:a,thresholdEvents,obs,updates,processed:idx};
 }
 const worlds=[];
 for(const [n,h] of [[100,1440],[1000,1440],[5000,1440]]){
  const input=makeWorld(n,h);
  const a=worldRun(input,h,"tick"),b=worldRun(input,h,"lazy"),c=worldRun(input,h,"hybrid");
  const projection=x=>({actors:x.actors,thresholdEvents:x.thresholdEvents,obs:x.obs,processed:x.processed});
  assert(equal(projection(a),projection(b))&&equal(projection(a),projection(c)),"world equivalence "+n);
  const resumed=worldRun(input,h,"lazy",Math.floor(input.events.length/2));assert(equal(b,resumed),"snapshot JSON "+n);
  worlds.push({actors:n,minutes:h,events:input.events.length,threshold_crossings:a.thresholdEvents.length,observations:a.obs.length,tick_updates:a.updates,lazy_updates:b.updates,hybrid_updates:c.updates,identical:true,json_checkpoint_equal:true});
 }
 // A threshold with a causal consequence must execute at crossing, not just be reconstructed at the end.
 // Counterexample: energy starts 50, rate 2, threshold 40 at minute 5;
 // rescue attempt at 8 is blocked by a threshold-triggered incapacity.
 function causal(mode){
  let energy=50,incapacitated=false,success=null,at=null;
  if(mode==="tick"){for(let t=1;t<=8;t++){energy-=2;if(energy<=40&&!incapacitated){incapacitated=true;at=t;}if(t===8)success=!incapacitated;}}
  if(mode==="unsafe_lazy"){success=!incapacitated;energy-=16;if(energy<=40){incapacitated=true;at=8;}}
  if(mode==="boundary_event"){const crossing=Math.ceil((energy-40)/2);if(crossing<=8){incapacitated=true;at=crossing;}energy-=16;success=!incapacitated;}
  return {energy,incapacitated,at,success};
 }
 const threshold={tick:causal("tick"),unsafe_lazy:causal("unsafe_lazy"),boundary_event:causal("boundary_event")};
 assert(!equal(threshold.tick,threshold.unsafe_lazy)&&equal(threshold.tick,threshold.boundary_event),"threshold counterexample");
 // Cross-region transfer is a transaction in the authoritative world. A stale aggregate cannot
 // be materialized as stock when activating a region.
 function regionTest(){
  const s={assets:[{id:"a",region:"A",charge:2},{id:"b",region:"A",charge:1},{id:"c",region:"B",charge:0}],active:"A",history:[]};
  const count=region=>s.assets.filter(x=>x.region===region).length;
  const oldB=count("B");
  const x=s.assets.find(x=>x.id==="a");x.region="B";s.history.push({id:"a",from:"A",to:"B",at:7});
  s.active="B";
  const currentB=count("B");
  assert(oldB===1&&currentB===2&&s.assets.length===3&&new Set(s.assets.map(x=>x.id)).size===3&&x.charge===2,"region identity");
  return {beforeB:oldB,afterB:currentB,total:3,charge:2,stale_aggregate_rejected:true};
 }
 const region=regionTest();
 return {queues,worlds,threshold,region,checks:{queue_trace_cases:queues.length,world_equivalence_cases:worlds.length,checkpoint_cases:worlds.length,causal_counterexample:1,region_identity_case:1}};
}
console.log(JSON.stringify(runU101(),null,2));
