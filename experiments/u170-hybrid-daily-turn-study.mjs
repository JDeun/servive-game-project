import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const bytes=readFileSync(new URL("../docs/research-data/war-kr-01-timed-history-v0.2-2026-12-03.json",import.meta.url));
if(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex")!=="63feb0c9ccbb2c608f352acc78f4805edf04fe1d")throw Error("history input pin changed");
const h=JSON.parse(bytes.toString("utf8"));
function study(h){
 const D=1440,clone=v=>JSON.parse(JSON.stringify(v)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const tests={};const ck=(k,v)=>tests[k]=!!v;
 function fails(f){try{f();return false;}catch{return true;}}
 function init(offset,events){
   if(!Number.isInteger(offset)||offset<0||offset>=D)throw Error("bad day offset");
   const schedule=[...events].sort((a,b)=>a.t-b.t||(a.id<b.id?-1:a.id>b.id?1:0));
   if(new Set(schedule.map(e=>e.id)).size!==schedule.length||schedule.some(e=>!Number.isSafeInteger(e.t)||e.t<=0))throw Error("bad schedule");
   return {now:0,offset,schedule,index:0,actors:{P:{minutes:0,energy:100000},N:{minutes:0,energy:100000}},job:null,completed:[],interrupts:[],actualEvents:[],knownEvents:[],daily:{},archive:[],status:"alive"};
 }
 const day=(s,t=s.now)=>Math.floor((s.offset+t)/D);
 const nextMidnight=s=>(day(s)+1)*D-s.offset;
 const elapsedDays=s=>Math.floor(s.now/D);
 function bucket(s,d){return s.daily[d]??(s.daily[d]={minutes:0,playerActive:0,npcMinutes:0,completed:[],known:[]});}
 function start(s,id,minutes,interruptible=true){
   if(s.status!=="alive"||s.job||!Number.isSafeInteger(minutes)||minutes<=0||s.completed.some(x=>x.id===id))throw Error("invalid action");
   const z=clone(s);z.job={id,remaining:minutes,progress:0,interruptible,paused:false};return z;
 }
 function resume(s){if(!s.job?.paused||s.status!=="alive")throw Error("no paused job");const z=clone(s);z.job.paused=false;return z;}
 function advance(s,limit,mode){
   if(!Number.isSafeInteger(limit)||limit<s.now||!["tick","jump"].includes(mode))throw Error("bad advance");
   const z=clone(s);let steps=0;
   if(z.status!=="alive"||!z.job||z.job.paused)return {state:z,steps};
   while(z.now<limit&&z.job&&!z.job.paused&&z.status==="alive"){
     const old=z.now,d=day(z),mid=nextMidnight(z);
     const boundary=Math.min(limit,mid,z.now+z.job.remaining,z.schedule[z.index]?.t??Infinity,mode==="tick"?z.now+1:Infinity);
     if(boundary<=old)throw Error("clock stalled");
     const dt=boundary-old,b=bucket(z,d);
     b.minutes+=dt;b.playerActive+=dt;b.npcMinutes+=dt;
     z.actors.P.minutes+=dt;z.actors.N.minutes+=dt;z.actors.P.energy-=dt;z.actors.N.energy-=dt;
     z.job.remaining-=dt;z.job.progress+=dt;z.now=boundary;steps++;
     // Half-open intervals: elapsed activity belongs to the old day, instantaneous events to their timestamp day.
     if(boundary===mid){z.archive.push({day:d,summary:clone(bucket(z,d))});}
     while(z.index<z.schedule.length&&z.schedule[z.index].t===boundary){
       const e=z.schedule[z.index++];z.actualEvents.push(e.id);
       if(e.observed){z.knownEvents.push(e.id);bucket(z,day(z)).known.push(e.id);}
       if(e.terminal){z.status="dead";z.interrupts.push({id:z.job.id,at:boundary,reason:"terminal"});}
       else if(e.observed&&e.interrupt&&z.job.interruptible&&z.status==="alive"){z.job.paused=true;z.interrupts.push({id:z.job.id,at:boundary,reason:e.id});}
     }
     if(z.status==="alive"&&z.job.remaining===0&&!z.job.paused){const rec={id:z.job.id,at:z.now,progress:z.job.progress};z.completed.push(rec);bucket(z,day(z)).completed.push(z.job.id);z.job=null;}
   }
   return {state:z,steps};
 }
 function view(s){return {now:s.now,calendarDay:day(s),elapsedDays:elapsedDays(s),completed:clone(s.completed),known:clone(s.knownEvents),archive:clone(s.archive),current:clone(s.daily[day(s)]??null),job:s.job?{id:s.job.id,progress:s.job.progress,paused:s.job.paused}:null,status:s.status};}
 const ev=[{id:"hidden",t:25,observed:false,interrupt:true},{id:"heard",t:60,observed:true,interrupt:true},{id:"after",t:100,observed:true,interrupt:false}];
 const initState=init(1410,ev),work=start(initState,"work",120);
 const a=advance(work,120,"jump"),b=advance(work,120,"tick"),s=a.state;
 ck("reading_no_time_or_mutation",eq(view(work),view(work))&&work.now===0&&work.job.progress===0);
 ck("single_clock_parallel_actor_time",s.actors.P.minutes===60&&s.actors.N.minutes===60&&s.now===60);
 ck("tick_vs_jump_before_interrupt",eq(a.state,b.state));
 ck("calendar_and_elapsed_day_distinct",day(s)===1&&elapsedDays(s)===0);
 ck("midnight_does_not_cancel_job",s.archive.length===1&&s.archive[0].summary.minutes===30&&s.job.progress===60&&s.job.remaining===60);
 ck("hidden_event_no_interrupt_or_leak",s.actualEvents.includes("hidden")&&!s.knownEvents.includes("hidden")&&s.interrupts.length===1);
 ck("observed_interrupt_stops_at_boundary",s.now===60&&s.job.paused&&s.job.remaining===60);
 ck("future_event_not_processed",!s.actualEvents.includes("after"));
 ck("paused_job_no_implicit_advance",eq(advance(s,120,"jump").state,s));
 const end=advance(resume(s),120,"jump").state,referenceEnd=advance(resume(b.state),120,"tick").state;
 ck("resume_preserves_work_progress",end.completed[0].progress===120&&end.completed[0].at===120&&end.job===null);
 ck("elapsed_cost_once",end.actors.P.energy===100000-120&&end.actors.N.energy===100000-120);
 ck("daily_totals_partition",Object.values(end.daily).reduce((n,x)=>n+x.minutes,0)===120&&end.daily[0].minutes===30&&end.daily[1].minutes===90);
 ck("resume_tick_jump_equal",eq(end,referenceEnd));
 const split=advance(advance(work,17,"jump").state,120,"jump").state;
 ck("command_partition_same",eq(split,s));
 ck("save_restore_cross_midnight_equal",eq(advance(clone(advance(work,30,"jump").state),120,"jump").state,s));
 const exact=advance(start(init(1430,[{id:"midnight",t:10,observed:true,interrupt:false}]),"exact",10),10,"jump").state;
 ck("midnight_instant_event_in_new_day",exact.daily[0].minutes===10&&exact.daily[1].known[0]==="midnight"&&exact.daily[1].completed[0]==="exact"&&exact.archive[0].summary.completed.length===0);
 const dead=advance(start(init(1430,[{id:"stop",t:10,observed:false,terminal:true}]),"unfinished",10),20,"jump").state;
 ck("terminal_precedes_completion",dead.now===10&&dead.status==="dead"&&dead.completed.length===0);
 ck("terminal_no_further_time",eq(advance(dead,30,"jump").state,dead));
 ck("no_free_action_execution",fails(()=>start(init(0,[]),"free",0)));
 ck("overlapping_active_intent_rejected",fails(()=>start(work,"second",1)));
 ck("invalid_clock_rejected",fails(()=>advance(work,-1,"jump")));
 const long=advance(start(init(1380,[]),"long",3000),3000,"jump").state;
 ck("multi_day_action_no_forced_stop",long.now===3000&&long.completed.length===1&&long.archive.length===3&&Object.values(long.daily).reduce((n,x)=>n+x.minutes,0)===3000);
 ck("archive_no_daily_double_debit",long.actors.P.energy===97000&&long.actors.N.energy===97000);
 const baseFacts=JSON.stringify(h.anchors);
 ck("fixed_history_uses_elapsed_minute",h.anchors[0].relativeMinute===0&&h.anchors.at(-1).relativeMinute===h.durationDays*D&&[0,360,1410].every(o=>h.anchors.every(x=>((o+x.relativeMinute)-o)===x.relativeMinute))&&JSON.stringify(h.anchors)===baseFacts);
 let same=true,conservation=true,archiveCorrect=true,readsEqual=true,tickSteps=0,jumpSteps=0,cases=0;
 for(let seed=0;seed<64;seed++){
   const offset=(seed*223)%D,span=200+seed*37;
   const events=[{id:"private",t:20+seed,observed:false,interrupt:false},{id:"public",t:80+seed,observed:true,interrupt:false}];
   const initial=start(init(offset,events),"job",span);
   const x=advance(initial,span,"tick"),y=advance(initial,span,"jump");
   tickSteps+=x.steps;jumpSteps+=y.steps;cases++;
   same&&=eq(x.state,y.state)&&eq(y.state,advance(clone(advance(initial,Math.floor(span/2),"jump").state),span,"jump").state);
   conservation&&=Object.values(y.state.daily).reduce((n,b)=>n+b.minutes,0)===span&&y.state.actors.P.minutes===span&&y.state.actors.N.minutes===span;
   archiveCorrect&&=y.state.archive.length===Math.floor((offset+span)/D)&&y.state.archive.every(a=>eq(a.summary,y.state.daily[a.day]));
   const alt=advance(start(init(offset,events.filter(e=>e.id!=="private")),"job",span),span,"jump").state;
   readsEqual&&=eq(view(alt),view(y.state));
 }
 ck("tick_jump_and_restore_64",same);
 ck("daily_ledger_conservation_64",conservation);
 ck("calendar_archive_boundaries_64",archiveCorrect);
 ck("hidden_truth_paired_view_64",readsEqual);
 return {scope:"synthetic minute-clock/actor accounting/day aggregation reference experiment; not actual physiology, war, UI, product integration or user-play measurement",passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,tests,cases,steps:{minuteTick:tickSteps,boundaryJump:jumpSteps},fixture:{interrupted:{now:s.now,job:s.job,calendarDay:day(s),elapsedDays:elapsedDays(s)},completed:end.completed,dayRecords:end.daily},durationCandidateDays:h.durationDays};
}
const result=study(h);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)throw Error("Hybrid time study assertions failed");
