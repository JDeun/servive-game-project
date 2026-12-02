// U142: aggregate-only audit of three pinned public third-party cache files. No production GIS/identity/stock inference.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const pins=[
  {
    "role": "registry_cache",
    "path": "pilots/daechang-dong/buildhub_daechang.jsonl",
    "blob": "f68e595aee38bdd1be88e2e4078baada54bf3d96"
  },
  {
    "role": "geometry_cache",
    "path": "pilots/daechang-dong/vworld_daechang.json",
    "blob": "55645f9c70228829c22010af6cea62b89eb723cf"
  },
  {
    "role": "published_comparison",
    "path": "pilots/daechang-dong/daechang_joined.geojson",
    "blob": "c510d7822b8346822b071b70b4985d8e16723a66"
  }
];
function utf8(s){let b=[];for(const c of s){let n=c.codePointAt(0);if(n<128)b.push(n);else if(n<2048)b.push(192|n>>6,128|n&63);else if(n<65536){if(n>=55296&&n<=57343)throw Error("invalid Unicode");b.push(224|n>>12,128|n>>6&63,128|n&63)}else b.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|n&63)}return b}
function gitBlob(s){let body=utf8(s),b=utf8("blob "+body.length+"\0").concat(body),len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(len/2**(8*i))&255);let h=[0x67452301,0xefcdab89,0x98badcfe,0x10325476,0xc3d2e1f0],rot=(x,n)=>(x<<n)|(x>>>(32-n));for(let off=0;off<b.length;off+=64){let w=new Int32Array(80);for(let i=0;i<16;i++){let j=off+i*4;w[i]=b[j]<<24|b[j+1]<<16|b[j+2]<<8|b[j+3]}for(let i=16;i<80;i++)w[i]=rot(w[i-3]^w[i-8]^w[i-14]^w[i-16],1);let [a,c,d,e,f]=h;for(let i=0;i<80;i++){let g,k;if(i<20){g=(c&d)|(~c&e);k=0x5a827999}else if(i<40){g=c^d^e;k=0x6ed9eba1}else if(i<60){g=(c&d)|(c&e)|(d&e);k=0x8f1bbcdc}else{g=c^d^e;k=0xca62c1d6}let t=(rot(a,5)+g+f+k+w[i])|0;f=e;e=d;d=rot(c,30);c=a;a=t}h=h.map((x,i)=>(x+[a,c,d,e,f][i])|0)}return{blob:h.map(x=>(x>>>0).toString(16).padStart(8,"0")).join(""),bytes:body.length}}
function study(texts,pins){
 const must=(v,m)=>{if(!v)throw Error(m)},checks=[];
 const ck=(name,v)=>{must(v,name);checks.push(name)};
 ck("git-blob-known-empty",gitBlob("").blob==="e69de29bb2d1d6434b8b29ae775ad8c2e48c5391");
 let verified=texts.map((s,i)=>({...pins[i],...gitBlob(s)}));
 ck("three-utf8-text-blob-pins",verified.every((x,i)=>x.blob===pins[i].blob));
 const b=texts[0].trim().split(/\r?\n/).map(JSON.parse),v=JSON.parse(texts[1]),j=JSON.parse(texts[2]).features;
 const group=(xs,key)=>{const m=new Map;for(const x of xs){let k=key(x);if(!m.has(k))m.set(k,[]);m.get(k).push(x)}return m};
 const id=x=>{if(typeof x==="number"&&Number.isSafeInteger(x)&&x>=0)return String(x);if(typeof x==="string"&&/^\d+$/.test(x))return x;throw Error("invalid registry ID")};
 const bp=x=>{must(/^\d{5}$/.test(x.sigunguCd)&&/^\d{5}$/.test(x.bjdongCd)&&x.platGbCd==="0"&&/^\d{1,4}$/.test(x.bun)&&/^\d{1,4}$/.test(x.ji),"unsupported parcel encoding");return x.sigunguCd+x.bjdongCd+"1"+x.bun.padStart(4,"0")+x.ji.padStart(4,"0")};
 const vid=x=>{let k=x.properties?.bd_mgt_sn;must(typeof k==="string"&&/^\d{25}$/.test(k)&&k[10]==="1","unsupported geometry building key");return k};
 const vp=x=>vid(x).slice(0,19);
 function summarize(b,v,j){
  const bg=group(b,bp),vg=group(v,vp),bm=group(b,x=>id(x.mgmBldrgstPk)),vm=group(v,vid),jm=group(j,x=>id(x.properties.mgmBldrgstPk));
  let scope=new Set(b.map(x=>bp(x).slice(0,10))),matrix=Object.fromEntries(["1:1","1:N","N:1","N:N","1:0","N:0"].map(x=>[x,{parcels:0,registry:0,geometry:0,candidatePairs:0}]));
  for(let [k,bs] of bg){let vs=vg.get(k)??[],t=`${bs.length===1?"1":"N"}:${vs.length===0?"0":vs.length===1?"1":"N"}`,p=matrix[t];p.parcels++;p.registry+=bs.length;p.geometry+=vs.length;p.candidatePairs+=bs.length*vs.length}
  let published={validRegistryKey:0,validGeometryKey:0,sameParcel:0,oneToOneParcelCandidate:0,ambiguousParcelCandidate:0,exactGeometry:0,pnuMethod:0,roadMethod:0,multiFlag:0};
  for(let x of j){let p=x.properties,bs=bm.get(id(p.mgmBldrgstPk))??[],vs=vm.get(p.bd_mgt_sn)??[];if(bs.length)published.validRegistryKey++;if(vs.length)published.validGeometryKey++;if(bs.some(y=>bp(y)===p.pnu)&&vs.some(y=>vp(y)===p.pnu)){published.sameParcel++;if(bg.get(p.pnu)?.length===1&&vg.get(p.pnu)?.length===1)published.oneToOneParcelCandidate++;else published.ambiguousParcelCandidate++}if(vs.some(y=>JSON.stringify(y.geometry)===JSON.stringify(x.geometry)))published.exactGeometry++;if(p.match_via==="pnu")published.pnuMethod++;if(p.match_via==="road")published.roadMethod++;if(p.multi_pair===true)published.multiFlag++}
  const dates=b.map(x=>x.crtnDay).filter(x=>typeof x==="string"&&/^\d{8}$/.test(x)).sort();
  return {counts:{registry:b.length,geometry:v.length,published:j.length,registryParcels:bg.size,geometryParcels:vg.size,registryKeys:bm.size,geometryKeys:vm.size,geometryFeatureIds:new Set(v.map(x=>x.id)).size,publishedRegistryKeys:jm.size,registryScopeCodes:scope.size,geometryOutsideRegistryScope:v.filter(x=>!scope.has(vp(x).slice(0,10))).length,registryWithParcelCandidate:b.filter(x=>vg.has(bp(x))).length,geometryWithoutParcelCandidate:v.filter(x=>!bg.has(vp(x))).length,registryAbsentFromPublished:b.filter(x=>!jm.has(id(x.mgmBldrgstPk))).length},matrix,published,registryRecordDate:{count:dates.length,min:dates[0]??null,max:dates.at(-1)??null},actualSameEntityConfirmed:0}
 }
 const s=summarize(b,v,j),c=s.counts,m=s.matrix,p=s.published,ms=Object.values(m);
 ck("source-counts",c.registry===181&&c.geometry===377&&c.published===176);
 ck("source-identities-unique",c.registryKeys===c.registry&&c.geometryKeys===c.geometry&&c.geometryFeatureIds===c.geometry&&c.publishedRegistryKeys===c.published);
 ck("same-administrative-scope",c.registryScopeCodes===1&&c.geometryOutsideRegistryScope===0);
 ck("all-registry-numeric-ids-safe",b.every(x=>Number.isSafeInteger(x.mgmBldrgstPk)));
 ck("parcel-matrix-registry-conservation",ms.reduce((a,x)=>a+x.registry,0)===c.registry&&ms.reduce((a,x)=>a+x.parcels,0)===c.registryParcels);
 ck("parcel-matrix-geometry-conservation",ms.reduce((a,x)=>a+x.geometry,0)+c.geometryWithoutParcelCandidate===c.geometry);
 ck("candidate-partition",c.registryWithParcelCandidate===178&&m["1:1"].registry===72&&c.geometryWithoutParcelCandidate===43&&ms.reduce((a,x)=>a+x.candidatePairs,0)===358);
 ck("published-source-membership",p.validRegistryKey===176&&p.validGeometryKey===176&&p.exactGeometry===176);
 ck("published-methods-not-independent-truth",p.sameParcel===175&&p.oneToOneParcelCandidate===72&&p.ambiguousParcelCandidate===103&&p.roadMethod===1&&p.multiFlag===104);
 ck("permutation-invariance",JSON.stringify(s)===JSON.stringify(summarize([...b].reverse(),[...v].reverse(),[...j].reverse())));
 const rejects=f=>{try{f();return false}catch{return true}};
 ck("unsupported-land-type-rejected",rejects(()=>bp({...b[0],platGbCd:"2"})));
 ck("invalid-geometry-key-rejected",rejects(()=>vid({properties:{bd_mgt_sn:"bad"}})));
 ck("unsafe-numeric-id-rejected",rejects(()=>id(Number.MAX_SAFE_INTEGER+1)));
 const gate={scope:"same-administrative-code-cache; exact common bbox and acquisition timestamps unverified",sourceStates:{registry:"historical_cache_verified",geometry:"historical_cache_verified",osm:"missing",business:"missing"},rights:"unresolved",spatialGroundTruth:"missing",regionPackageStatus:"blocked",runBindingCreated:false,initialManifestCreated:false,actualAssetsCreated:0};
 ck("no-region-or-allocation-from-incomplete-sources",gate.regionPackageStatus==="blocked"&&!gate.runBindingCreated&&!gate.initialManifestCreated&&gate.actualAssetsCreated===0);
 return{study:"U142",sources:verified,summary:s,gate,checks:{passed:checks.length,total:checks.length,names:checks},execution:"same portable audit function in isolated JavaScript; native Node CLI not executed; UTF-8 connector text Git blob hashes recomputed",limitations:["third-party saved caches, not official live acquisition; original request time and response completeness unverified","PNU candidates not ground truth; no road-name join reproduction or GIS geometry validity","OSM and business rows absent; no actual L1/L2 package or product allocation"]};
}
if(process.argv.length!==5)throw Error('usage: node experiments/u142-building-source-conflation-lab.mjs registry.jsonl geometry.json published.geojson');
const texts=process.argv.slice(2).map((p,i)=>{const b=readFileSync(p);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==pins[i].blob)throw Error('source pin mismatch');return b.toString('utf8')});
console.log(JSON.stringify(study(texts,pins),null,2));
