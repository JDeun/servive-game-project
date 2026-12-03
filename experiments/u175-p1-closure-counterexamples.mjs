// Bounded counterexamples against pinned U174. Original source unchanged.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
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
const src=read("experiments/u174-domain-effects-and-dynamic-lifecycle-study.mjs","ed207d7d1bef1b9e48d75940569063eb7f009a53");
const marker="const worldEnd=h.anchors.at(-1).relativeMinute,finish=worldEnd+3*slot;";
const probeBody="\n {\n const probes=[];\n function record(id,expected,observed,pass,owner,severity){probes.push({id,expected,observed,pass:!!pass,owner,severity});}\n const b=initial(binding(0,\"warm\")),empty=schedule([],[]),z=runTo(b,empty,0);\n const death=observationEvent(\"death\",1,\"actor-config\",{actor:\"P\",field:\"alive\",value:false},4),revive=observationEvent(\"revive\",2,\"actor-config\",{actor:\"P\",field:\"alive\",value:true},4);\n const rev=runTo(b,schedule([],[death,revive]),2);\n record(\"C6-B01\",\"terminal actor cannot be revived by ordinary actor-config\",{alive:rev.people.actors.P.alive,choices:candidates(actorView(rev,\"P\")).length},!rev.people.actors.P.alive,\"P1 coordinator\",\"P0\");\n const req={requestId:\"audit-drink\",intent:\"drink\",target:\"own-water\",viewNow:0},started=submitResearchIntent(z,\"P\",req);\n const done=runTo(started.state,empty,2),wrong=clone(done);wrong.people.actors.N.outcomes.push(wrong.people.actors.P.outcomes.pop());\n let rejected=false;try{runTo(wrong,empty,3);}catch(e){rejected=true;}\n record(\"C6-B02\",\"completed dynamic receipt must remain bound to originating actor\",{rejected,requestStatus:requestStatus(wrong,\"P\",\"audit-drink\")?.status},rejected,\"P1 coordinator\",\"P0\");\n const dup=clone(done);dup.people.actors.P.outcomes.push(clone(dup.people.actors.P.outcomes[0]));\n let duplicateRejected=false;try{runTo(dup,empty,3);}catch(e){duplicateRejected=true;}\n record(\"C6-B03\",\"duplicate final job receipt rejected on restoration\",{duplicateRejected},duplicateRejected,\"P1 coordinator\",\"P0\");\n const stockEvents=[cmd(\"plan\",1,\"REC.aid_plan\",\"A\",\"plan\",{}),cmd(\"arrival1\",2,\"REC.aid_arrival\",\"site-A\",\"transfer\",{from:\"source\",to:\"site\",units:1,deliveryId:\"same-shipment\"}),cmd(\"arrival2\",3,\"REC.aid_arrival\",\"site-A\",\"transfer\",{from:\"source\",to:\"site\",units:1,deliveryId:\"same-shipment\"})];\n const stock=runTo(b,schedule([],stockEvents),3);\n record(\"C6-B04\",\"duplicate semantic shipment must not be committed twice even with different event IDs\",{source:stock.stock.source,site:stock.stock.site,committed:stock.journal.filter(x=>x.id.startsWith(\"arrival\")).length},stock.stock.site===1,\"P1 effect identity / P3 source ledger\",\"P0\");\n const missing=clone(started.state);missing.dynamicPending=[];\n record(\"C6-V01\",\"missing pending job completion rejected\",{rejected:fails(()=>runTo(missing,empty,1))},fails(()=>runTo(missing,empty,1)),\"P1 coordinator\",\"verified\");\n const switched=clone(started.state);switched.dynamicPending[0].payload.actor=\"N\";\n record(\"C6-V02\",\"wrong pending actor rejected\",{rejected:fails(()=>runTo(switched,empty,1))},fails(()=>runTo(switched,empty,1)),\"P1 coordinator\",\"verified\");\n record(\"C6-V03\",\"dynamic request leaves exogenous schedule unchanged\",{same:done.manifestKey===z.manifestKey,water:done.people.actors.P.water},done.manifestKey===z.manifestKey&&done.people.actors.P.water===1,\"P1 coordinator\",\"verified\");\n return {probes};\n }\n";
if(src.split(marker).length!==2)throw Error("marker mismatch");
const fn=src.slice(src.indexOf("function study(inputs,pins){"),src.lastIndexOf("\nconst result=")).replace(marker,marker+probeBody);
const result=(0,eval)("("+fn+")")(inputs,pins);
console.log(JSON.stringify(result,null,2));
if(result.probes.some(p=>!p.pass))process.exitCode=1;
