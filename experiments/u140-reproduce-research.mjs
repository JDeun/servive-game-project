// Read-only research runner. Requires trusted, pinned local upstream checkouts.
// No automatic downloads, package installs, product changes or report overwrites.
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const register=JSON.parse(readFileSync(resolve(root,"docs/research-data/research-reproduction-and-release-gates-v0.1-2026-12-02.json"),'utf8'));
const suiteSpecs=register.reproduction.results;
const roots=Object.fromEntries(['yuka','tiny','path','graph'].map((k,i)=>[k,process.argv[i+2]?resolve(process.argv[i+2]):null]));
if(Object.values(roots).some(v=>!v)||process.argv.length!==6)throw Error('usage: node experiments/u140-reproduce-research.mjs YUKA_CHECKOUT TINYQUEUE_CHECKOUT NGRAPH_PATH_CHECKOUT GRAPHLIB_CHECKOUT');
if(Number(process.versions.node.split('.')[0])!==22)throw Error('use the same Node major version as the existing CI (22)');
function verifyPin(file,expected){const bytes=readFileSync(file);const actual=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(actual!==expected)throw Error('pin mismatch: '+file);}
function verifyReport(actual,saved,spec){
 const canon=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canon).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}";
 if(!actual||typeof actual!=="object"||Array.isArray(actual)||!saved||typeof saved!=="object"||Array.isArray(saved))throw Error(spec.id+" non-object report");
 const expected=Object.fromEntries(Object.entries(saved).filter(([k])=>!spec.reportOnlyMetadata.includes(k)));
 if(actual.passed!==spec.checks||(actual.named??actual.total)!==spec.checks||actual.failed!==undefined&&actual.failed!==0)throw Error(spec.id+" failed check counts");
 if(canon(actual)!==canon(expected))throw Error(spec.id+" structural report mismatch");
 return{id:spec.id,passed:actual.passed,total:actual.named??actual.total,structuralMatch:true};
}
for(const [p,h] of Object.entries(register.reproduction.localPins))verifyPin(resolve(root,p),h);
for(const [k,g] of Object.entries(register.reproduction.upstream))for(const [p,h] of Object.entries(g.files))verifyPin(resolve(roots[k],p),h);
const results=[];
for(const spec of suiteSpecs){const run=spawnSync(process.execPath,[resolve(root,spec.script),...spec.args.map(k=>roots[k])],{cwd:root,encoding:'utf8',shell:false,timeout:180000,maxBuffer:16*1024*1024});
if(run.error||run.status!==0)throw Error(spec.id+' execution failed: '+(run.error?.message??run.stderr?.slice(-2000)??run.status));
const actual=JSON.parse(run.stdout),saved=JSON.parse(readFileSync(resolve(root,spec.report),'utf8'));results.push(verifyReport(actual,saved,spec));}
console.log(JSON.stringify({study:'U140-native-reproduction',runtime:process.version,platform:process.platform,arch:process.arch,results,allMatch:results.every(x=>x.structuralMatch)},null,2));
