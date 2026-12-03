function study(){
  const fixed=[{id:"begin",at:0},{id:"transition",at:8},{id:"end",at:16}];
  const regions=["A","B"],families=["outage","rain","supplyDelay"];
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  // Toy keyed mixer, only a deterministic comparison fixture, not a production RNG.
  function draw(seed,region,family,t,calendar){
    let h=2166136261;
    for(const c of JSON.stringify(["U161",seed,region,family,t,calendar]))h=Math.imul(h^c.charCodeAt(0),16777619);
    h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;
    return (h>>>0)&15;
  }
  function plan(seed,calendar="warm",order=regions,roll=draw,types=families){
    let out=[];
    for(const region of order)for(const family of types)for(let t=1;t<16;t+=2){
      const threshold=family==="rain"?(calendar==="warm"?3:1):family==="outage"?(region==="A"?2:1):1;
      if(roll(seed,region,family,t,calendar)>=threshold)continue;
      const duration=family==="outage"?4:family==="rain"?3:2;
      out.push({id:`${region}:${family}:${t}`,region,family,at:t,end:t+duration});
    }
    out.sort((a,b)=>a.at-b.at||(a.id<b.id?-1:a.id>b.id?1:0));
    let once=false;
    return out.filter(e=>e.family!=="supplyDelay"||(!once&&(once=true)));
  }
  function run(p,ends,resume=null){
    let state=resume?JSON.parse(JSON.stringify(resume)):{at:0,seen:[],active:[],history:[]};
    const transitions=p.flatMap(e=>[{...e,when:e.at,kind:"start"},{...e,when:e.end,kind:"end"}]).sort((a,b)=>a.when-b.when||(a.kind===b.kind?(a.id<b.id?-1:a.id>b.id?1:0):a.kind==="end"?-1:1));
    for(const until of ends){
      if(until<state.at)throw Error("backward clock");
      for(const e of transitions){
        if(e.when<=state.at||e.when>until)continue;
        const key=e.id+":"+e.kind;
        if(state.seen.includes(key))continue;
        state.seen.push(key);
        if(e.kind==="start")state.active.push(e.id);else state.active=state.active.filter(x=>x!==e.id);
        state.history.push(key);
      }
      state.at=until;
    }
    return state;
  }
  const fixture=(seed,r,f,t)=>new Set(["A:outage:3","A:rain:3","A:outage:5","B:supplyDelay:3","A:supplyDelay:7","B:outage:15"]).has(`${r}:${f}:${t}`)?0:15;
  const p=plan(0,"warm",regions,fixture);
  const tests={};
  function check(name,value){tests[name]=Boolean(value);}
  check("fixed_anchors_unchanged",eq(fixed,[{id:"begin",at:0},{id:"transition",at:8},{id:"end",at:16}]));
  check("zero_events_allowed",plan(0,"warm",regions,()=>15).length===0);
  check("single_event_global_cap",p.filter(e=>e.family==="supplyDelay").length===1&&p.some(e=>e.id==="B:supplyDelay:3"));
  check("repeatable_events",p.filter(e=>e.region==="A"&&e.family==="outage").length===2);
  check("simultaneous_events",p.filter(e=>e.at===3).length===3);
  check("overlap_preserved",run(p,[5]).active.includes("A:outage:3")&&run(p,[5]).active.includes("A:outage:5"));
  check("ending_one_episode_not_total_recovery",!run(p,[7]).active.includes("A:outage:3")&&run(p,[7]).active.includes("A:outage:5"));
  check("remaining_effect_after_fixed_end",run(p,[16]).active.includes("B:outage:15")&&!run(p,[19]).active.includes("B:outage:15"));
  check("no_duplicate_effect_transition",new Set(run(p,[19]).seen).size===2*p.length);
  check("split_clock_equivalence",eq(run(p,[19]),run(p,[1,3,5,7,8,12,16,19])));
  check("save_resume_equivalence",eq(run(p,[19]),run(p,[19],run(p,[5]))));
  check("same_time_revisit_no_extra_event",eq(run(p,[19]),run(p,[5,5,19])));
  const all=[];let stable=true,clock=true,cap=true,projection=true,restore=true;
  for(let seed=0;seed<256;seed++)for(const cal of ["warm","cold"]){
    const a=plan(seed,cal),b=plan(seed,cal,["B","A"],draw,[...families].reverse());
    stable&&=eq(a,b);clock&&=eq(run(a,[20]),run(a,[4,8,12,16,20]));
    restore&&=eq(run(a,[20]),run(a,[20],run(a,[9])));
    cap&&=a.filter(x=>x.family==="supplyDelay").length<=1;
    projection&&=eq(a.filter(x=>x.region==="A"),b.filter(x=>x.region==="A"));
    all.push({seed,cal,count:a.length,rain:a.filter(x=>x.family==="rain").length});
  }
  check("enumeration_order_independent_512",stable);
  check("clock_partition_independent_512",clock);
  check("restore_equivalent_512",restore);
  check("global_cap_512",cap);
  check("region_projection_independent_512",projection);
  const counts=all.map(x=>x.count);
  return {scope:"synthetic non-military environmental/service-event fixture; not calibrated, not engine integration",tests,passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,cases:all.length,counts:{min:Math.min(...counts),max:Math.max(...counts),zero:counts.filter(x=>x===0).length,warmRain:all.filter(x=>x.cal==="warm").reduce((s,x)=>s+x.rain,0),coldRain:all.filter(x=>x.cal==="cold").reduce((s,x)=>s+x.rain,0)},fixture:p};
}

const result=study();
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)throw Error('Study assertions failed');
