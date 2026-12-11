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
    "sourceBlob": "ddc6d4944ea0f05a18a6077e741e00c27aae0851",
    "resultBlob": "e36ed8f1e9e10abfb5ad31925140a0f81b0dc04e"
  },
  {
    "id": "165",
    "source": "experiments/u165-world-event-generation-study.mjs",
    "result": "experiments/u165-world-event-generation-results.json",
    "sourceBlob": "cbe79306b5413b81f5cb183192fda681c5ca2b99",
    "resultBlob": "ce952119d743a57c15f2ba41cc2ff57e3664a168"
  },
  {
    "id": "166",
    "source": "experiments/u166-integrated-macro-world-study.mjs",
    "result": "experiments/u166-integrated-macro-world-results.json",
    "sourceBlob": "557623f952d7454041d5ad0771d1dc4d3b17bc33",
    "resultBlob": "20cdb4393f66161ddaf8631e112de2fc20905d5b"
  },
  {
    "id": "167",
    "source": "experiments/u167-causal-and-exclusive-world-study.mjs",
    "result": "experiments/u167-causal-and-exclusive-world-results.json",
    "sourceBlob": "c5a61b14f8446faae598bfca44aeea71562d7d3e",
    "resultBlob": "8a9ce03d04ca8b171500d16a830034e037839ff7"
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
    "sourceBlob": "cbf4cc28323e3ac2fbbacd7bd7f7ff563c648712",
    "resultBlob": "d8c11aa8ca2d1501bfee44c746aabf8e1748e278"
  },
  {
    "id": "172",
    "source": "experiments/u172-hybrid-calendar-and-recurrence-study.mjs",
    "result": "experiments/u172-hybrid-calendar-and-recurrence-results.json",
    "sourceBlob": "8f836f597417f3e8d88279fe0e31b72df7514db4",
    "resultBlob": "94fc8f92e1204591365f70180a571dfd4d3399bb"
  },
  {
    "id": "173",
    "source": "experiments/u173-event-contract-coverage-and-dynamic-jobs-study.mjs",
    "result": "experiments/u173-event-contract-coverage-and-dynamic-jobs-results.json",
    "sourceBlob": "bc01ee41adf209ed42539d4a1db1c40041414b5d",
    "resultBlob": "fb96739fd07fbb6bfa658bca2ababdf8d62c984a"
  },
  {
    "id": "174",
    "source": "experiments/u174-domain-effects-and-dynamic-lifecycle-study.mjs",
    "result": "experiments/u174-domain-effects-and-dynamic-lifecycle-results.json",
    "sourceBlob": "cf13eba4d5120a7f9a2ba8c3f05297b90ea91365",
    "resultBlob": "a4ea03dd1a946b04715da8cac34fca718a230b09"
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
    "blob": "b855f16f7cec6285e31ba2d83e57d5c0bb6eb552"
  },
  {
    "path": "docs/research-data/world-event-generation-policy-v0.1-2026-12-03.json",
    "blob": "06cdd5cd7195f1e1fba8300a6869d46d5ddda375"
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
