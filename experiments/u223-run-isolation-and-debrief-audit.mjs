// U223 synthetic isolation contract, not product save or security implementation.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
function audit(d,s){
 const out=[],canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}",copy=x=>JSON.parse(JSON.stringify(x)),ck=(id,a,b)=>{const pass=canon(a)===canon(b);out.push({id,actual:a,expected:b,pass});if(!pass)throw Error(id)},must=(v,m)=>{if(!v)throw Error(m)};
 ck("prior_reward_policy",s.progress.includes("ProfileProgress")&&s.progress.includes("PreparationBudget"),true);
 ck("prior_save_binding",s.binding.includes("RunBinding")&&s.save.includes("RunBinding"),true);
 ck("prior_actor_observation",s.knowledge.includes("발행·송신"),true);
 ck("prior_debrief",s.u222.researchId,"U222");ck("prior_technique_routes",s.u221.rows.length,37);
 const allow=["profileId","policyVersion","points","unlockIds","claimIds","terminalRefs"];
 const profile={profileId:"P1",policyVersion:"fixture",points:4,unlockIds:["bag-A"],claimIds:[],terminalRefs:[]};
 function validateProfile(p){must(canon(Object.keys(p).sort())===canon([...allow].sort()),"profile shape");must(typeof p.profileId==="string"&&typeof p.policyVersion==="string"&&Number.isSafeInteger(p.points)&&p.points>=0,"profile primitive");for(const k of ["unlockIds","claimIds","terminalRefs"]){must(Array.isArray(p[k])&&p[k].every(v=>typeof v==="string")&&new Set(p[k]).size===p[k].length,"profile ids")};return copy(p);}
 function newRun(p,c,used){p=validateProfile(p);must(!used.includes(c.runId),"run reused");must(typeof c.runId==="string"&&c.runId&&typeof c.seed==="string"&&typeof c.region==="string"&&typeof c.scenario==="string"&&typeof c.persona==="string","binding");must(Object.keys(c).every(k=>["runId","seed","region","scenario","persona"].includes(k)),"start input");return {binding:copy(c),status:"active",clock:0,world:{fixtureFact:"authored-"+c.seed,discovered:[]},actors:{hero:{id:c.runId+"/hero",skill:"baseline-"+c.persona,knowledge:["public-briefing"],revision:0},npc:{id:c.runId+"/npc",knowledge:[],relationship:"initial",revision:0}},assets:[c.runId+"/initial-bag"],cache:{},jobs:[],debrief:null,profileView:{points:p.points,unlockIds:copy(p.unlockIds)}};}
 function resume(saved,expected){must(canon(saved.binding)===canon(expected),"binding mismatch");must(saved.status==="active","terminal");return copy(saved)}
 function end(run){must(run.status==="active","terminal");return {...copy(run),status:"ended",debrief:{runId:run.binding.runId,reason:"fixture-terminal-reason",hint:"fixture-terminal-question",cause:"fixture-hidden-cause"}}}
 function view(r){must(r.status==="active","terminal actor view");return {runId:r.binding.runId,actorId:r.actors.hero.id,revision:r.actors.hero.revision,knowledge:copy(r.actors.hero.knowledge),skill:r.actors.hero.skill};}
 function endView(r){must(r.status==="ended"&&r.debrief?.runId===r.binding.runId,"not terminal");return copy(r.debrief);}
 function finishSession(r){must(r.status==="ended","not terminal");return {...copy(r),debrief:null};}
 function reward(p,claim){const n=validateProfile(p);must(Object.keys(claim).sort().join(",")==="claimId,eligible,points,terminalRef","claim fields");must(typeof claim.claimId==="string"&&typeof claim.terminalRef==="string"&&Number.isSafeInteger(claim.points)&&claim.points>=0&&typeof claim.eligible==="boolean","claim shape");if(!claim.eligible||n.claimIds.includes(claim.claimId))return n;must(!n.terminalRefs.includes(claim.terminalRef),"duplicate terminal reference");n.points+=claim.points;n.claimIds.push(claim.claimId);n.terminalRefs.push(claim.terminalRef);return n;}
 function reply(r,ctx,text){const now=view(r);must(ctx.runId===now.runId&&ctx.actorId===now.actorId&&ctx.revision===now.revision,"stale dialogue");return text}
 function action(r,intent){const v=view(r);must(intent.runId===v.runId&&intent.actorId===v.actorId,"foreign action");must(intent.observedTarget&&intent.actualInput&&intent.access,"execution guards");return "eligible";}
 const base={runId:"A",seed:"seed-1",region:"region-1",scenario:"scenario-1",persona:"persona-1"},r=newRun(profile,base,[]);r.actors.hero.knowledge.push("observed-water-hold");r.actors.hero.skill="learned-this-run";r.actors.hero.revision=1;r.actors.npc.knowledge.push("private-report");r.actors.npc.relationship="trusted";r.actors.npc.revision=1;r.world.discovered.push("warehouse");r.clock=20;r.jobs.push("unfinished-job");r.cache.secret="private-runtime-response";
 const same=resume(copy(r),base);ck("same_run_resume",same,r);ck("same_run_actor_knowledge",view(same).knowledge,["public-briefing","observed-water-hold"]);const oldContext=view(r),terminal=end(r);ck("terminal_debrief",endView(terminal).hint,"fixture-terminal-question");ck("terminal_read_only",endView(terminal),endView(terminal));
 const claim={claimId:"preexisting-achievement-fixture",eligible:true,points:2,terminalRef:"receipt-A"},p2=reward(profile,claim);
 ck("separate_progress",p2.points,6);ck("reward_repeat_noop",reward(p2,claim),p2);ck("profile_has_no_debrief",canon(p2).includes("fixture-terminal-question"),false);
 const clean=finishSession(terminal);ck("exit_debrief_clears",clean.debrief,null);
 const next=newRun(p2,{...base,runId:"B"},["A"]);ck("same_seed_world_fact",next.world.fixtureFact,r.world.fixtureFact);ck("same_seed_no_discovery",next.world.discovered,[]);ck("new_actor_id",next.actors.hero.id,"B/hero");ck("new_actor_baseline",view(next).knowledge,["public-briefing"]);ck("new_skill_baseline",view(next).skill,"baseline-persona-1");ck("new_npc",[next.actors.npc.knowledge,next.actors.npc.relationship],[[],"initial"]);ck("new_jobs_cache_clock",[next.jobs,next.cache,next.clock],[[],{},0]);ck("new_debrief",next.debrief,null);ck("new_assets",next.assets,["B/initial-bag"]);ck("new_progress_view",next.profileView,{points:6,unlockIds:["bag-A"]});
 ck("new_run_independent_prior_truth",newRun(p2,{...base,runId:"B"},["A"]),next);
 const reject=(id,fn,error)=>{let msg=null;try{fn()}catch(e){msg=e.message}ck(id,msg,error)};
 reject("reuse_run_id",()=>newRun(p2,base,["A"]),"run reused");
 reject("resume_foreign",()=>resume(r,next.binding),"binding mismatch");
 reject("resume_terminal",()=>resume(terminal,base),"terminal");
 reject("debrief_active",()=>endView(next),"not terminal");
 reject("debrief_after_exit",()=>endView(clean),"not terminal");
 reject("terminal_context",()=>view(terminal),"terminal actor view");
 reject("hint_profile_injection",()=>newRun({...p2,hints:[terminal.debrief.hint]},{...base,runId:"C"},["A","B"]),"profile shape");
 reject("notes_start_injection",()=>newRun(p2,{...base,runId:"C",notes:"manual"},["A","B"]),"start input");
 reject("old_reply",()=>reply(next,oldContext,"old advice"),"stale dialogue");
 reject("stale_actor_reply",()=>reply(next,{...view(next),revision:8},"wrong revision"),"stale dialogue");
 ck("current_reply",reply(next,view(next),"current authorized response"),"current authorized response");
 reject("foreign_action",()=>action(next,{runId:"A",actorId:"A/hero",observedTarget:true,actualInput:true,access:true}),"foreign action");
 reject("remembered_action_cannot_bypass",()=>action(next,{runId:"B",actorId:"B/hero",observedTarget:false,actualInput:true,access:true}),"execution guards");
 ck("legal_action_allowed",action(next,{runId:"B",actorId:"B/hero",observedTarget:true,actualInput:true,access:true}),"eligible");
 reject("claim_debrief_injection",()=>reward(p2,{...claim,hint:terminal.debrief.hint}),"claim fields");
 ck("all_examples_research_only",d.approved===false&&d.enabled===false,true);
 return out;
}
const d=JSON.parse(fs.readFileSync("docs/research-data/u223-run-isolated-knowledge-and-debrief-contract-v0.1-2026-12-04.json",'utf8'));const s={};for(const p of d.pins){const b=fs.readFileSync(p.path);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),p.gitBlob,p.path);s[p.key]=p.path.endsWith('.json')?JSON.parse(b):b.toString('utf8');}assert.deepEqual(audit(d,s),d.validation.results);console.log('U223 '+d.validation.passed+'/'+d.validation.checks+' synthetic isolation checks');
