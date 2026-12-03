// Read-only native reproduction; requires checked-out pinned files. Node 22 recommended.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const suites=[
  {
    "id": "161",
    "source": "experiments/u161-world-event-overlay-study.mjs",
    "result": "experiments/u161-world-event-overlay-results.json",
    "sourceBlob": "3f9958ba1f0256484862f61ecb8bb804740b3b90",
    "resultBlob": "6b067c91df2b6e294379eb5fe93b01f3c7a4bb39"
  },
  {
    "id": "162",
    "source": "experiments/u162-fixed-war-history-audit.mjs",
    "result": "experiments/u162-fixed-war-history-results.json",
    "sourceBlob": "5856e0e41ddce40a9f72cd29e346a0e511ba1c75",
    "resultBlob": "f877fec4bb6b9838aee8538aaeca0317ebd6e0a3"
  },
  {
    "id": "163",
    "source": "experiments/u163-decision-density-time-study.mjs",
    "result": "experiments/u163-decision-density-time-results.json",
    "sourceBlob": "2b2eb54d66b83ee360950af9f87d5d9bfd42e003",
    "resultBlob": "d7639bc93eb91b1a36c2e54b45d02e9e8084d881"
  },
  {
    "id": "164",
    "source": "experiments/u164-world-event-catalogue-audit.mjs",
    "result": "experiments/u164-world-event-catalogue-results.json",
    "sourceBlob": "c2422124664ea1defac46fa35d5f92f202c58e64",
    "resultBlob": "e300a71b0b582354dc9eea85cb393657d2da4144"
  },
  {
    "id": "165",
    "source": "experiments/u165-world-event-generation-study.mjs",
    "result": "experiments/u165-world-event-generation-results.json",
    "sourceBlob": "7b2685111a0c0371c0d7406b99903fa45ede7e50",
    "resultBlob": "632f1273aedf2508449841deadd993e511725400"
  },
  {
    "id": "166",
    "source": "experiments/u166-integrated-macro-world-study.mjs",
    "result": "experiments/u166-integrated-macro-world-results.json",
    "sourceBlob": "bc28277bdba8adad3f252029e0f2bbf2467ea211",
    "resultBlob": "0d8fa9274c6020ae75339830ec685857e8506afc"
  },
  {
    "id": "167",
    "source": "experiments/u167-causal-and-exclusive-world-study.mjs",
    "result": "experiments/u167-causal-and-exclusive-world-results.json",
    "sourceBlob": "53994a0e6ffa1d81d619ac86d691e4fa0fe8c107",
    "resultBlob": "26a28a184348efd2f5ac885b6274e2bee275fffd"
  },
  {
    "id": "170",
    "source": "experiments/u170-hybrid-daily-turn-study.mjs",
    "result": "experiments/u170-hybrid-daily-turn-results.json",
    "sourceBlob": "0377e355fcf852b2f7c5aef0f786a85f80843523",
    "resultBlob": "7f55290d49bad5f555b2b983287fcc4cbb868fa2"
  },
  {
    "id": "171",
    "source": "experiments/u171-observation-and-choice-generation-study.mjs",
    "result": "experiments/u171-observation-and-choice-generation-results.json",
    "sourceBlob": "3535e31b4fe2da5bda7967d8eb52725b8fd85ed0",
    "resultBlob": "94c8f9f0a5747e3f832cc1da90ef5b7623f600f4"
  },
  {
    "id": "172",
    "source": "experiments/u172-hybrid-calendar-and-recurrence-study.mjs",
    "result": "experiments/u172-hybrid-calendar-and-recurrence-results.json",
    "sourceBlob": "47a25e4b75ca09d77ba6c75f3e1ccfb0a1b97272",
    "resultBlob": "5a8ae09e6d44339394391cde0ceae362eb4089bb"
  },
  {
    "id": "173",
    "source": "experiments/u173-event-contract-coverage-and-dynamic-jobs-study.mjs",
    "result": "experiments/u173-event-contract-coverage-and-dynamic-jobs-results.json",
    "sourceBlob": "755ea22c6eaede6204142205fa9999108eeddd76",
    "resultBlob": "55a6f5fa56476b84d1ce69e6e13d8075a08ef71c"
  },
  {
    "id": "174",
    "source": "experiments/u174-domain-effects-and-dynamic-lifecycle-study.mjs",
    "result": "experiments/u174-domain-effects-and-dynamic-lifecycle-results.json",
    "sourceBlob": "ed207d7d1bef1b9e48d75940569063eb7f009a53",
    "resultBlob": "ca29cd3598a92890cbb5b52d6627ea9599f8f542"
  }
];
const inputs=[
  {
    "path": "docs/research-data/war-kr-01-logical-history-v0.1-2026-12-03.json",
    "blob": "995b022960559eca58251f84e9028a089685b5c9"
  },
  {
    "path": "docs/research-data/war-kr-01-timed-history-v0.2-2026-12-03.json",
    "blob": "63feb0c9ccbb2c608f352acc78f4805edf04fe1d"
  },
  {
    "path": "docs/research-data/world-event-catalogue-v0.1-2026-12-03.json",
    "blob": "bcb1b6cb0f24dc88c33e0e09b166ac4626607576"
  },
  {
    "path": "docs/research-data/world-event-generation-policy-v0.1-2026-12-03.json",
    "blob": "a7649c166b0360302e98553a7456f290d3bb2cad"
  }
];
function read(path,blob){const b=readFileSync(new URL("../"+path,import.meta.url));const sha=createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");if(sha!==blob)throw Error("pin mismatch: "+path);return b;}
function canonical(v){if(Array.isArray(v))return v.map(canonical);if(v!==null&&typeof v==="object")return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));return v;}
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
for(const x of inputs)read(x.path,x.blob);
const results=[];
for(const x of suites){try{read(x.source,x.sourceBlob);const expected=JSON.parse(read(x.result,x.resultBlob));const p=spawnSync(process.execPath,[fileURLToPath(new URL("../"+x.source,import.meta.url))],{encoding:"utf8",timeout:180000,maxBuffer:16*1024*1024});if(p.error)throw p.error;if(p.status!==0)throw Error("exit "+p.status+": "+p.stderr.slice(0,1000));const v=JSON.parse(p.stdout);const match=equal(v,expected)&&v.passed===v.total;results.push({id:x.id,passed:v.passed,total:v.total,canonicalResultEqual:match,status:match?"native_reproduced":"mismatch"});}catch(e){results.push({id:x.id,status:"error",error:String(e)});}}
console.log(JSON.stringify({node:process.version,results},null,2));
if(results.some(x=>x.status!=="native_reproduced"))process.exitCode=1;
