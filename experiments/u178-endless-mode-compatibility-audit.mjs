// Read-only audit, exact pinned sources; no product or U176 modification.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const pins={
  "history": {
    "path": "docs/research-data/war-kr-01-timed-history-v0.2-2026-12-03.json",
    "blob": "63feb0c9ccbb2c608f352acc78f4805edf04fe1d"
  },
  "catalogue": {
    "path": "docs/research-data/world-event-catalogue-v0.1-2026-12-03.json",
    "blob": "bcb1b6cb0f24dc88c33e0e09b166ac4626607576"
  },
  "policy": {
    "path": "docs/research-data/world-event-generation-policy-v0.1-2026-12-03.json",
    "blob": "a7649c166b0360302e98553a7456f290d3bb2cad"
  }
};
function read(path,blob){const b=readFileSync(new URL("../"+path,import.meta.url));if(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==blob)throw Error("pin mismatch "+path);return b.toString("utf8");}
const inputs=Object.fromEntries(Object.entries(pins).map(([k,p])=>[k,JSON.parse(read(p.path,p.blob))]));
const code=read("experiments/u176-p1-closure-remediation-study.mjs","2c486f70beb542120fa27c1a89226b467c612abd");
const marker="const worldEnd=h.anchors.at(-1).relativeMinute,finish=worldEnd+3*slot;",body="\n {\n const tests={},limitations={};\n const ck=(id,condition)=>{tests[id]=Boolean(condition);};\n const events=schedule(envPlan(0,\"warm\"),fixture()),start=initial(binding(0,\"warm\"));\n const years=[56,365,730],snapshots=years.map(days=>runTo(start,events,days*1440));\n const [atEnd,year1,year2]=snapshots;\n ck(\"same_fixed_history_after_end\",snapshots.every(z=>eq(z.anchorLog,h.anchors.map(x=>x.id))&&z.facts.conflict===\"ended\"));\n ck(\"one_world_clock_beyond_fixed_history\",year1.now===365*1440&&year2.now===730*1440);\n ck(\"long_horizon_save_restore_partition\",eq(year2,runTo(clone(year1),events,year2.now)));\n ck(\"no_automatic_stock_respawn_after_last_authored_event\",eq(year1.stock,year2.stock)&&eq(year1.transferReceipts,year2.transferReceipts)&&year2.stock.source+year2.stock.site+year2.stock.person===5);\n const req={requestId:\"long-horizon-drink\",intent:\"drink\",target:\"own-water\",viewNow:year1.now},pending=submitResearchIntent(year1,\"P\",req);\n const completed=runTo(pending.state,events,year1.now+2);\n ck(\"ordinary_dynamic_action_after_world_end\",pending.status===\"pending\"&&completed.people.actors.P.water===year1.people.actors.P.water-1&&requestStatus(completed,\"P\",req.requestId).status===\"final\");\n const extra=observationEvent(\"after-year-one\",year1.now+1,\"claim\",{reportId:\"late-civil-report\",claim:\"support_announced\",channel:\"A\",supersedes:null},4);\n let rejected=false,reason=null;try{runTo(year1,[...events,extra],year1.now+1);}catch(e){rejected=true;reason=String(e.message);}\n ck(\"fixed_manifest_rejects_appended_event_in_existing_mode\",rejected&&reason===\"manifest binding changed\");\n const points=snapshots.map((z,i)=>({elapsedDays:years[i],nowMinute:z.now,anchors:z.anchorLog.length,eventJournalEntries:z.journal.length,playerDailyRecords:Object.keys(z.daily.P).length,npcDailyRecords:Object.keys(z.daily.N).length,snapshotJsonCharacters:JSON.stringify(z).length,stock:clone(z.stock),playerWater:z.people.actors.P.water,playerAlive:z.people.actors.P.alive}));\n limitations.fixedManifestAppend={rejected,reason,interpretation:\"intentional scenario-mode binding; endless mode needs a different append-only schedule contract\"};\n limitations.exhaustion={observed:year2.people.actors.P.alive&&year2.people.actors.P.water===start.people.actors.P.water,interpretation:\"synthetic harness has no complete passive physiology/consumption; reaching 730 days is not evidence of survivability\"};\n limitations.storage={observed:points[2].playerDailyRecords>points[1].playerDailyRecords&&points[2].snapshotJsonCharacters>points[1].snapshotJsonCharacters,interpretation:\"daily records grow; no retention/compaction or performance benchmark\"};\n ck(\"audit_identifies_missing_physiology\",limitations.exhaustion.observed);\n ck(\"audit_identifies_unbounded_daily_record_growth\",limitations.storage.observed);\n return {tests,passed:Object.values(tests).filter(Boolean).length,total:Object.keys(tests).length,points,limitations};\n }\n";
if(code.split(marker).length!==2)throw Error("marker mismatch");
const f=code.slice(code.indexOf("function study(inputs,pins){"),code.lastIndexOf("\nconst result=")).replace(marker,marker+body);
const runtime=(0,eval)("("+f+")")(inputs,pins);
function inspectTermination(text){
 const fn=(0,eval)("(function(){"+text.replace(/^export /gm,"")+"\nreturn createTerminationPolicy;})()");
 const policy=fn({termination:{version:1,kind:"duration",deadline:1440}});
 let rejectsEndless=false,rejectsMissingDeadline=false;
 try{fn({termination:{version:1,kind:"endless"}});}catch(e){rejectsEndless=String(e.message).includes("version/kind");}
 try{fn({termination:{version:1,kind:"duration",deadline:null}});}catch(e){rejectsMissingDeadline=String(e.message).includes("deadline");}
 return {finiteDeadline:policy.deadline,finiteOutcome:policy.deadlineOutcome({t:1440,body:{H:1},transit:false}),rejectsEndless,rejectsMissingDeadline,interpretation:"current product policy is finite; a versioned new termination mode is required, not a giant deadline"};
}
const product=inspectTermination(read("src/simulation/termination.mjs","b54abaac4d6d89bc0b9f82810fd794fb2be72a90"));
const result={scope:"compatibility audit of U176 and existing finite termination policy; no endless engine implementation, no actual gameplay or real-world risk model",basisCommit:"f920af5a4c6478b974754a334e03b9f37db7d80f",sourceBlob:"2c486f70beb542120fa27c1a89226b467c612abd",terminationBlob:"b54abaac4d6d89bc0b9f82810fd794fb2be72a90",pins,...runtime,productTermination:product};
console.log(JSON.stringify(result,null,2));
if(runtime.passed!==runtime.total||!product.rejectsEndless||!product.rejectsMissingDeadline||product.finiteOutcome!=="SURVIVED")process.exitCode=1;
