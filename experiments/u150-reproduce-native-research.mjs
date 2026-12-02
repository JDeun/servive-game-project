// U150: native, pinned research reproduction. No downloads, source edits or product changes.
// Emits aggregate provenance to stdout; only the authenticated U144 sample uses a temporary file.
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir,release} from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const baseline='66fb85973c28eaadbbf35587d0911c5a1d99d2cd';
const specs=[
  {
    "id": "U141",
    "script": "experiments/u141-historical-korean-osm-quality-lab.mjs",
    "scriptBlob": "750f72a5c3af09b42d3272526b1fd5b6d4b0ced0",
    "report": "experiments/u141-historical-korean-osm-quality-results.json",
    "reportBlob": "75846364c324baac9522287e2802f1013ce89d54",
    "checks": 12,
    "reportOnlyMetadata": []
  },
  {
    "id": "U142",
    "script": "experiments/u142-building-source-conflation-lab.mjs",
    "scriptBlob": "f0150944de5ab10b885d3cfe53b697e23b78d5d5",
    "report": "experiments/u142-building-source-conflation-results.json",
    "reportBlob": "37bc31775bee57eaa5642c3d38671ef407938269",
    "checks": 16,
    "reportOnlyMetadata": []
  },
  {
    "id": "U143",
    "script": "experiments/u143-business-address-candidate-lab.mjs",
    "scriptBlob": "88c2ff9cef0b0ae91f39365d9ab08e1573e4d3ce",
    "report": "experiments/u143-business-address-candidate-results.json",
    "reportBlob": "cdeac0fb40aa24ad2a579282f8e3a5626c952293",
    "checks": 14,
    "reportOnlyMetadata": []
  },
  {
    "id": "U144",
    "script": "experiments/u144-gis-region-gate-lab.py",
    "scriptBlob": "acc361e4ee43713785d0406e41fce091e689c010",
    "report": "experiments/u144-gis-region-gate-results.json",
    "reportBlob": "3321df6cf4e3998e271037fb2462b937402471c7",
    "checks": 19,
    "reportOnlyMetadata": []
  },
  {
    "id": "U145",
    "script": "experiments/u145-region-role-capacity-manifest-lab.mjs",
    "scriptBlob": "7fe759bddff0cf026aad54c5fd52c725f0e94069",
    "report": "experiments/u145-region-role-capacity-manifest-results.json",
    "reportBlob": "51ca8e69feaaf236f8bc49aad9d774d529528cb8",
    "checks": 24,
    "reportOnlyMetadata": []
  },
  {
    "id": "U146",
    "script": "experiments/u146-composite-allocation-lab.py",
    "scriptBlob": "d4a3a1756b0612ed7b7d50c44cd1897b235325e4",
    "report": "experiments/u146-composite-allocation-results.json",
    "reportBlob": "95b999774bf07849ee0e2380320e4e880d03f62d",
    "checks": 11,
    "reportOnlyMetadata": []
  },
  {
    "id": "U147",
    "script": "experiments/u147-dynamic-capacity-transition-lab.mjs",
    "scriptBlob": "ffcf1c19696a8e1f8121bd1073cb32214ba6e1ca",
    "report": "experiments/u147-dynamic-capacity-transition-results.json",
    "reportBlob": "3c03438f78bf5c8c779f6beaf4234f06db513fee",
    "checks": 40,
    "reportOnlyMetadata": []
  },
  {
    "id": "U148",
    "script": "experiments/u148-incident-loss-recovery-lineage-lab.mjs",
    "scriptBlob": "0fc1ffc3bb6d4c29648bd55be6ae3c059de810c5",
    "report": "experiments/u148-incident-loss-recovery-lineage-results.json",
    "reportBlob": "cfd3d61bca81ae66a2863ef203514f3ad083e99b",
    "checks": 39,
    "reportOnlyMetadata": []
  }
];
const hash=(x,algorithm='sha256')=>createHash(algorithm).update(x).digest('hex');
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const canonical=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canonical).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
const equal=(a,b)=>canonical(a)===canonical(b);
function differences(expected,actual,path=''){
 if(equal(expected,actual))return [];
 if(expected===null||actual===null||typeof expected!=='object'||typeof actual!=='object'||Array.isArray(expected)!==Array.isArray(actual))
  return [{path:path||'/',expected,actual}];
 const escape=k=>String(k).replaceAll('~','~0').replaceAll('/','~1');
 return [...new Set([...Object.keys(expected),...Object.keys(actual)])].sort().flatMap(k=>
  !Object.hasOwn(expected,k)?[{path:path+'/'+escape(k),kind:'unexpected',actual:actual[k]}]:
  !Object.hasOwn(actual,k)?[{path:path+'/'+escape(k),kind:'missing',expected:expected[k]}]:
  differences(expected[k],actual[k],path+'/'+escape(k)));
}
function compare(actual,saved,excluded=[]){
 const expected=Object.fromEntries(Object.entries(saved).filter(([k])=>!excluded.includes(k)));
 return {equal:equal(expected,actual),expectedCanonicalSha256:hash(canonical(expected)),actualCanonicalSha256:hash(canonical(actual)),expectedOnlyMetadata:excluded,differences:differences(expected,actual)};
}
function checkCounts(report){
 if(typeof report.passed==='number')return report;
 if(report.checks&&!Array.isArray(report.checks))return report.checks;
 return report.synthetic_checks??{};
}
function comparatorTests(){
 const names=[],ck=(name,value)=>{assert(value,name);names.push(name);};
 ck('object key order is immaterial',compare({b:2,a:1},{a:1,b:2}).equal);
 ck('array order is material',!compare({x:[2,1]},{x:[1,2]}).equal);
 ck('altered detail with same counts fails',!compare({passed:2,x:9},{passed:2,x:8}).equal);
 ck('missing field fails',!compare({x:1},{x:1,y:2}).equal);
 ck('extra actual field fails',!compare({x:1,y:2},{x:1}).equal);
 ck('number and boolean differ',!compare({x:true},{x:1}).equal);
 ck('only declared expected metadata omitted',compare({x:1},{x:1,execution:'past'},['execution']).equal);
 ck('actual metadata is never ignored',!compare({x:1,execution:'changed'},{x:1,execution:'past'},['execution']).equal);
 ck('top-level counts survive an array of check details',checkCounts({passed:2,total:2,checks:['a','b']}).passed===2);
 return {passed:names.length,total:names.length,names};
}
const optionNames=new Set(['--upstream-root','--osm','--map3d','--python','--gis-python']);
if(process.argv.includes('--help')){
 console.log('Node 22: node experiments/u150-reproduce-native-research.mjs [--upstream-root DIR] [--osm FILE] [--map3d CHECKOUT] [--python PYTHON] [--gis-python PYTHON]\nUpstream DIR contains yuka, tiny, path, graph checkouts at U140 pins. Unprovided external inputs are blocked, never substituted. Exit: 0 complete, 1 failed/mismatch, 2 partial/blocked. --self-test runs comparator checks only.');process.exit(0);
}
if(process.argv.includes('--self-test')){
 assert.equal(process.argv.length,3);console.log(JSON.stringify(comparatorTests(),null,2));process.exit(0);
}
const opts={};
for(let i=2;i<process.argv.length;i+=2){
 assert(optionNames.has(process.argv[i])&&process.argv[i+1]&&!process.argv[i+1].startsWith('--'),'unknown option or missing value');
 assert(!Object.hasOwn(opts,process.argv[i]),'duplicate option');
 opts[process.argv[i]]=process.argv[i+1];
}
assert.equal(Number(process.versions.node.split('.')[0]),22,'use Node major 22, matching unchanged U140 runner and existing CI');
const python=opts['--python']??'python',gisPython=opts['--gis-python']??python;
const upstream=opts['--upstream-root']?resolve(opts['--upstream-root']):null;
const map3d=opts['--map3d']?resolve(opts['--map3d']):null;
const osm=opts['--osm']?resolve(opts['--osm']):null;
const geometry=map3d?join(map3d,'pilots/daechang-dong/vworld_daechang.json'):null;
const pins=[];
function verify(file,expected,label=file){
 const bytes=readFileSync(file),actual=blob(bytes);
 assert.equal(actual,expected,'pin mismatch: '+label);
 pins.push({path:label,gitBlob:actual,bytes:bytes.length,sha256:hash(bytes)});
 return bytes;
}
function capture(command,label=command){
 const start=new Date().toISOString();
 const p=spawnSync(command[0],command.slice(1),{cwd:root,encoding:'utf8',shell:false,timeout:180000,maxBuffer:32*1024*1024,env:{...process.env,PYTHONDONTWRITEBYTECODE:'1',PYTHONOPTIMIZE:'0'}});
 const stdout=p.stdout??'',stderr=p.stderr??'';
 return {stdout,provenance:{command:label,startedUtc:start,exitCode:p.status,signal:p.signal??null,error:p.error?.message??null,stdoutBytes:Buffer.byteLength(stdout),stdoutSha256:hash(stdout),stderrBytes:Buffer.byteLength(stderr),stderrSha256:hash(stderr),stderr}};
}
const succeeded=x=>x.provenance.exitCode===0&&!x.provenance.error;
function execute(spec,command,label,kind='reproduction'){
 const captured=capture(command,label),savedBytes=readFileSync(resolve(root,spec.report));
 const row={id:spec.id,kind,script:spec.script,scriptBlob:spec.scriptBlob,expectedReport:spec.report,expectedReportBlob:spec.reportBlob,execution:captured.provenance};
 if(!succeeded(captured))return {...row,status:'failed_execution'};
 let actual;
 try{actual=JSON.parse(captured.stdout);}catch(e){return {...row,status:'failed_json',error:e.message};}
 if(actual===null||typeof actual!=='object'||Array.isArray(actual))return {...row,status:'failed_json_shape'};
 const saved=JSON.parse(savedBytes),comparison=compare(actual,saved,spec.reportOnlyMetadata);
 const counts=checkCounts(actual);
 row.checks={passed:counts.passed,total:counts.total??counts.named};
 const countMatch=row.checks.passed===spec.checks&&row.checks.total===spec.checks&&(counts.failed===undefined||counts.failed===0);
 row.comparison={...comparison,byteIdentical:Buffer.from(captured.stdout).equals(savedBytes),checkCountsMatch:countMatch};
 row.versions=actual.versions??null;
 row.historicalExecutionLiteral=actual.execution??null;
 if(kind==='additional_full_source_evidence'){
  const paths=comparison.differences.map(d=>d.path).sort();
  const scopeChange=equal(paths,['/full_native_audit','/mode'])&&actual.mode==='native_full_pinned_source'&&actual.full_native_audit?.records===377;
  row.status=scopeChange&&countMatch?'additional_evidence':'mismatch';
  row.actualReport=actual;
 }else row.status=comparison.equal&&countMatch?(spec.reportOnlyMetadata.length?'reproduced_declared_metadata_omission':'reproduced_exact_json'):'mismatch';
 return row;
}
const registerPath='docs/research-data/research-reproduction-and-release-gates-v0.1-2026-12-02.json';
const register=JSON.parse(verify(resolve(root,registerPath),'46ec60a26aed50936d1c6f73c32a3429f44ba02a',registerPath)).reproduction;
for(const [p,h] of Object.entries(register.localPins))verify(resolve(root,p),h,p);
for(const spec of specs){verify(resolve(root,spec.script),spec.scriptBlob,spec.script);verify(resolve(root,spec.report),spec.reportBlob,spec.report);}
const u140Script='experiments/u140-reproduce-research.mjs';
verify(resolve(root,u140Script),'45f0ae8043d2d8e68e9818042eda154ed947ac2c',u140Script);
const externalSources=[],controllers=[],runs=[];
const blocked=(spec,reason)=>({id:spec.id,kind:'reproduction',status:'blocked',reason,script:spec.script,scriptBlob:spec.scriptBlob,expectedReport:spec.report,expectedReportBlob:spec.reportBlob});
let roots={};
if(upstream){
 roots=Object.fromEntries(['yuka','tiny','path','graph'].map(k=>[k,join(upstream,k)]));
 for(const [k,g] of Object.entries(register.upstream)){
  const head=capture(['git','-C',roots[k],'rev-parse','HEAD']);
  assert(succeeded(head)&&head.stdout.trim()===g.commit,'upstream checkout commit mismatch: '+k);
  for(const [p,h] of Object.entries(g.files))verify(join(roots[k],p),h,'upstream/'+k+'/'+p);
  externalSources.push({key:k,repository:g.repo,commit:g.commit,files:g.files});
 }
 const old=capture([process.execPath,resolve(root,u140Script),...Object.values(roots)],['<node22>',u140Script,...Object.keys(roots).map(k=>'<upstream>/'+k)]);
 let output=null;try{output=JSON.parse(old.stdout);}catch{}
 controllers.push({id:'U140-original',status:succeeded(old)&&output?.allMatch===true?'passed':'failed_execution',execution:old.provenance,report:output});
}
for(const spec of register.results){
 if(spec.args.length&&!upstream){runs.push(blocked(spec,'Pinned upstream checkouts not supplied'));continue;}
 runs.push(execute(spec,[process.execPath,resolve(root,spec.script),...spec.args.map(k=>roots[k])],['<node22>',spec.script,...spec.args.map(k=>'<upstream>/'+k)]));
}
if(osm){
 verify(osm,'dfb864267ab332cbfeff2d13150e45aa7375d032','external/T-Design/openstreetmap.osm');
 externalSources.push({key:'osm',repository:'ahmedshingaly/T-Design',commit:'7e878c19ba0243c46e874bef7ac25e01592fb3f9',path:'openstreetmap.osm',blob:'dfb864267ab332cbfeff2d13150e45aa7375d032',attribution:'© OpenStreetMap contributors, ODbL; historical third-party snapshot'});
}
if(map3d){
 const files={'buildhub_daechang.jsonl':'f68e595aee38bdd1be88e2e4078baada54bf3d96','vworld_daechang.json':'55645f9c70228829c22010af6cea62b89eb723cf','daechang_joined.geojson':'c510d7822b8346822b071b70b4985d8e16723a66'};
 for(const [p,h] of Object.entries(files))verify(join(map3d,'pilots/daechang-dong',p),h,'external/map3d-korea/pilots/daechang-dong/'+p);
 externalSources.push({key:'map3d',repository:'urbantraverse/map3d-korea',commit:'6b82055b831847c22ef0f35bb23dbede78659a0b',files,scope:'historical third-party caches; source rights and common scope/time remain unapproved'});
}
let recoveredSample=null;
for(const spec of specs){
 if(spec.id==='U143'){
  runs.push(blocked(spec,'Original manually transcribed 23-row observation snapshot was not preserved; its bytes cannot be recovered/authenticated from aggregates. No replacement input constructed.'));continue;
 }
 if(spec.id==='U141'){
  runs.push(osm?execute(spec,[process.execPath,resolve(root,spec.script),osm],['<node22>',spec.script,'<osm-file>']):blocked(spec,'Pinned OSM file not supplied'));continue;
 }
 if(spec.id==='U142'){
  const names=['buildhub_daechang.jsonl','vworld_daechang.json','daechang_joined.geojson'];
  runs.push(map3d?execute(spec,[process.execPath,resolve(root,spec.script),...names.map(p=>join(map3d,'pilots/daechang-dong',p))],['<node22>',spec.script,...names.map(p=>'<map3d>/pilots/daechang-dong/'+p)]):blocked(spec,'Pinned map3d files not supplied'));continue;
 }
 if(spec.id==='U144'){
  if(!map3d){runs.push(blocked(spec,'Pinned full geometry source not supplied'));continue;}
  const temp=mkdtempSync(join(tmpdir(),'u150-sample-')),sample=join(temp,'sample.json');
  try{
   const recoveryCode="import importlib.util,json,sys; from pathlib import Path; s=importlib.util.spec_from_file_location('u144',sys.argv[1]); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); data=json.dumps(m.select_sample(m.source_rings(Path(sys.argv[2]))),separators=(',',':'),ensure_ascii=True).encode()+b'\\n'; Path(sys.argv[3]).write_bytes(data)";
   const recovery=capture([gisPython,'-c',recoveryCode,resolve(root,spec.script),geometry,sample],['<gis-python>','-c',recoveryCode,spec.script,'<map3d>/pilots/daechang-dong/vworld_daechang.json','<temporary-sample>']);
   if(!succeeded(recovery)){runs.push({...blocked(spec,'Sample reconstruction dependency or execution failure'),status:'failed_execution',execution:recovery.provenance});continue;}
   const bytes=readFileSync(sample),expected='f0b334589215232ef541de4a23f5d35a409151f58d08312cb9fae81c535656cb';
   assert.equal(hash(bytes),expected,'U144 sample differs from historical SHA256');
   recoveredSample={method:'original source_rings/select_sample; compact ensure_ascii JSON plus newline',bytes:bytes.length,sha256:hash(bytes),historicalSha256:expected,sha256Match:true,rawSampleCommitted:false,execution:recovery.provenance};
   runs.push(execute(spec,[gisPython,resolve(root,spec.script),'--sample',sample],['<gis-python>',spec.script,'--sample','<temporary-sample>']));
   runs.push(execute(spec,[gisPython,resolve(root,spec.script),'--source',geometry],['<gis-python>',spec.script,'--source','<map3d>/pilots/daechang-dong/vworld_daechang.json'],'additional_full_source_evidence'));
  }finally{rmSync(temp,{recursive:true,force:true});}
  continue;
 }
 const isPython=spec.id==='U146',args=isPython?[resolve(root,'scenarios/winter-demo.json')]:[];
 runs.push(execute(spec,[isPython?python:process.execPath,resolve(root,spec.script),...args],[isPython?'<python>':'<node22>',spec.script,...(isPython?['scenarios/winter-demo.json']:[])]));
}
const base=runs.filter(r=>r.kind==='reproduction'),failed=runs.filter(r=>r.status.startsWith('failed')||r.status==='mismatch');
const pythonVersion=capture([python,'--version'],['<python>','--version']);
const gisPythonVersion=capture([gisPython,'--version'],['<gis-python>','--version']);
const summary={historicalStudies:base.length,reproduced:base.filter(r=>r.status.startsWith('reproduced')).length,blocked:base.filter(r=>r.status==='blocked').length,failedOrMismatched:failed.length,additionalEvidence:runs.filter(r=>r.status==='additional_evidence').length,originalU140Controller:controllers[0]?.status??'not_run'};
const failedController=controllers.some(x=>x.status!=='passed');
const status=failed.length||failedController?'failed':summary.blocked?'partial_reproduction':'complete_reproduction';
const output={study:'U150-native-reproduction',baselineCommit:baseline,recordedUtc:new Date().toISOString(),status,runtime:{node:process.version,platform:process.platform,arch:process.arch,kernel:release(),python:pythonVersion.stdout.trim(),gisPython:gisPythonVersion.stdout.trim()},provenancePolicy:'Native child processes are observed here. Historical execution literals are retained unchanged and do not describe this run. No source/report metadata is rewritten. No numeric tolerance, array sorting or broad field exclusion.',comparatorTests:comparatorTests(),summary,pins,externalSources,recoveredSample,controllers,runs,gates:{G04:{status,historicalStudies:summary.historicalStudies,reproduced:summary.reproduced,blocked:summary.blocked,failedOrMismatched:summary.failedOrMismatched,originalU140Controller:summary.originalU140Controller},G02:'blocked: native geometry is not rights, synchronized source scope/time or physical-entity truth',G05:'not measured',G06:'not observed',G07:'not reviewed',G08:'not decided',G09:'not executed',G10:'not approved; U21 freeze retained'},limitations:['This reproduces bounded research fixtures; it does not integrate independent models into product Core.','U140 child suites overlap prior research; check counts are not summed into completion or coverage.','No device benchmarks, people observations, art/audio/rights review or release authorization.','Raw OSM, building/address records and temporary coordinate sample are not embedded in this report.']};
console.log(JSON.stringify(output,null,2));
process.exitCode=status==='failed'?1:status==='partial_reproduction'?2:0;

