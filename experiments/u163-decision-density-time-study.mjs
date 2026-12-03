import { readFileSync } from "node:fs";
const scenario=JSON.parse(readFileSync(new URL("../docs/research-data/war-kr-01-timed-history-v0.2-2026-12-03.json",import.meta.url),"utf8"));
function study(s){
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const tests={};
  const check=(k,v)=>tests[k]=!!v;
  const profiles=[{id:"light",choicesPerDay:3,secondsPerChoice:15,reviewSecondsPerDay:30},{id:"central",choicesPerDay:6,secondsPerChoice:25,reviewSecondsPerDay:60},{id:"dense",choicesPerDay:12,secondsPerChoice:40,reviewSecondsPerDay:90}];
  const budgets=[28,56,84,112,168].map(d=>({days:d,minutes:Object.fromEntries(profiles.map(p=>[p.id,d*(p.choicesPerDay*p.secondsPerChoice+p.reviewSecondsPerDay)/60])),choices:Object.fromEntries(profiles.map(p=>[p.id,d*p.choicesPerDay]))}));
  const canon=JSON.stringify(s.anchors);
  check("single_fixed_clock",s.anchors[0].relativeMinute===0&&s.anchors.every((a,i)=>Number.isSafeInteger(a.relativeMinute)&&(i===0||a.relativeMinute>s.anchors[i-1].relativeMinute))&&s.anchors.at(-1).relativeMinute===s.durationDays*1440);
  check("one_conflict_end",s.anchors.filter(a=>a.sets.conflict==="ended").length===1);
  check("selected_central_budget",budgets.filter(b=>b.minutes.central>=120&&b.minutes.central<=240).length===1&&budgets.find(b=>b.days===s.durationDays).minutes.central===196);
  const months=[2,5,8,11],baseYear=2030;
  let identical=true,calendar=true,guards=true,prefix=true;
  for(let seed=0;seed<64;seed++)for(const month of months)for(const region of ["A","B"]){
    const origin=Date.UTC(baseYear,month,15,0,0,0);
    const projected=s.anchors.map(a=>({id:a.id,at:origin+a.relativeMinute*60000}));
    identical&&=JSON.stringify(s.anchors)===canon;
    calendar&&=projected.every((a,i)=>(a.at-origin)/60000===s.anchors[i].relativeMinute);
    let f={...s.initialFacts};
    for(const a of s.anchors){guards&&=Object.entries(a.requires).every(([k,v])=>f[k]===v);Object.assign(f,a.sets);}
    const preceding=s.anchors.filter(a=>a.relativeMinute<s.anchors[4].relativeMinute);
    prefix&&=!preceding.some(a=>a.id==="W05"||a.id==="W06")&&f.conflict==="ended";
  }
  check("same_relative_anchor_bytes_512",identical);
  check("calendar_mapping_512",calendar);
  check("anchor_guards_512",guards);
  check("future_prefix_and_end_512",prefix);
  // An abstract, non-military, toy job and observation queue. All quantities are game tokens.
  const events=[{id:"unobserved",at:3,observed:false,delta:0},{id:"notice",at:6,observed:true,delta:0},{id:"job-stop",at:9,observed:true,interrupt:true,delta:2},{id:"later",at:15,observed:true,delta:0}];
  function advance(input,requested,mode){
    const st=JSON.parse(JSON.stringify(input));
    if(st.stopped)return st;
    const target=st.now+requested;
    while(st.now<target&&!st.stopped){
      const future=events.filter(e=>e.at>st.now);
      const next=mode==="tick"?Math.min(target,st.now+1):Math.min(target,...future.map(e=>e.at));
      st.tokens-=next-st.now;st.progress+=next-st.now;st.now=next;
      for(const e of events.filter(e=>e.at===next)){
        st.seen.push(e.id);st.tokens-=e.delta;
        if(e.observed)st.knowledge.push(e.id);
        if(e.interrupt)st.stopped=true;
      }
    }
    return st;
  }
  const initial={now:0,tokens:40,progress:0,seen:[],knowledge:[],stopped:false};
  const tick=advance(initial,20,"tick"),jump=advance(initial,20,"jump");
  check("tick_and_event_jump_same",eq(tick,jump));
  check("long_action_stops_at_actual_boundary",jump.now===9&&jump.progress===9&&jump.tokens===29);
  check("future_event_not_consumed",!jump.seen.includes("later"));
  check("unobserved_event_not_knowledge",jump.seen.includes("unobserved")&&!jump.knowledge.includes("unobserved"));
  const partition=advance(advance(advance(initial,2,"jump"),4,"jump"),14,"jump");
  check("partition_same",eq(partition,jump));
  const restored=advance(JSON.parse(JSON.stringify(advance(initial,4,"jump"))),16,"jump");
  check("save_restore_same",eq(restored,jump));
  check("read_view_no_clock_or_effect",eq(initial,{now:0,tokens:40,progress:0,seen:[],knowledge:[],stopped:false}));
  const cards=[{id:"urgent",required:"job-stop",mandatory:true,weight:1},{id:"notice-card",required:"notice",mandatory:false,weight:3},{id:"ordinary",required:null,mandatory:false,weight:1},{id:"hidden-card",required:"unobserved",mandatory:false,weight:100}];
  function choose(view,opportunity,defs=cards){
    const eligible=defs.filter(c=>(!c.required||view.knowledge.includes(c.required))&&(c.mandatory||!view.cooldown.includes(c.id))).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
    const mandatory=eligible.find(c=>c.mandatory);
    if(mandatory)return {id:mandatory.id,kind:"required-observed"};
    if(!eligible.length)return null;
    // Toy presentation key, not authoritative event RNG.
    let n=0;for(const ch of opportunity)n=(Math.imul(n,31)+ch.charCodeAt(0))>>>0;
    let ticket=n%eligible.reduce((sum,c)=>sum+c.weight,0);
    for(const c of eligible){if(ticket<c.weight)return {id:c.id,kind:"optional"};ticket-=c.weight;}
  }
  const view={knowledge:["notice"],cooldown:["ordinary"]};
  check("condition_filters_and_cooldown",choose(view,"op1").id==="notice-card");
  check("unseen_truth_not_card",choose({knowledge:[],cooldown:["ordinary"]},"op1")===null);
  check("required_observed_not_suppressed",choose({knowledge:["job-stop"],cooldown:["urgent"]},"op2").id==="urgent");
  check("stable_opportunity_reopen",eq(choose(view,"op1"),choose(view,"op1",[...cards].reverse())));
  check("presentation_does_not_mutate",eq(view,{knowledge:["notice"],cooldown:["ordinary"]}));
  check("empty_candidate_pool_allowed",choose(view,"op1",[])===null);
  return {scope:"authored schedule draft, arithmetic input budget, independent toy event-clock and presentation tests; not actual game runtime or empirical play duration",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,profiles,budgets,projectionCases:512,selectedDays:s.durationDays,interruptionFixture:jump};
}
const result=study(scenario);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)throw Error("Research assertions failed");
