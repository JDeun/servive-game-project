// U143: bounded address-candidate audit. Never log row-level identities, addresses or geometry.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const pins=[
  {
    "role": "registry",
    "path": "pilots/daechang-dong/buildhub_daechang.jsonl",
    "blob": "f68e595aee38bdd1be88e2e4078baada54bf3d96"
  },
  {
    "role": "geometry",
    "path": "pilots/daechang-dong/vworld_daechang.json",
    "blob": "55645f9c70228829c22010af6cea62b89eb723cf"
  }
];
function audit(registry,geometry,rows){
 const checks=[],assert=(x,msg)=>{if(!x)throw Error(msg)},check=(name,v)=>{assert(v,name);checks.push(name)};
 const key=(road,num)=>{if(typeof road!=="string"||typeof num!=="string")return null;let m=num.trim().match(/^(\d{1,5})(?:-(\d{1,5}))?$/);return m&&/^[가-힣0-9·.]+(?:로|길)$/u.test(road.trim().normalize("NFC"))&&Number(m[1])>0?road.trim().normalize("NFC")+" "+Number(m[1])+(Number(m[2]??0)?"-"+Number(m[2]):""):null};
 const vkey=x=>key(x.properties.rd_nm,x.properties.buld_no);
 const bkey=x=>{let m=(x.newPlatPlc??"").trim().match(/(?:^|\s)([가-힣0-9·.]+(?:로|길))\s+(\d+(?:-\d+)?)(?=\s|,|\(|$)/u);return m?key(m[1],m[2]):null};
 const bpnu=x=>{assert(/^\d{5}$/.test(x.sigunguCd)&&/^\d{5}$/.test(x.bjdongCd)&&x.platGbCd==="0"&&/^\d{1,4}$/.test(x.bun)&&/^\d{1,4}$/.test(x.ji),"unsupported parcel encoding");return x.sigunguCd+x.bjdongCd+"1"+x.bun.padStart(4,"0")+x.ji.padStart(4,"0")};
 const vpnu=x=>{let n=x.properties.bd_mgt_sn;assert(typeof n==="string"&&/^\d{25}$/.test(n)&&n[10]==="1","unsupported geometry key");return n.slice(0,19)};
 const group=(xs,f)=>{let m=new Map;for(let x of xs){let k=f(x);if(!k)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(x)}return m};
 function summarize(b,v,rows){
  assert(Array.isArray(rows)&&rows.every(x=>x===null||(Array.isArray(x)&&x.length===2&&key(...x))),"address record invalid or masked record not null");
  let vm=group(v,vkey),bm=group(b,bkey),rowsByKey=group(rows,x=>x===null?null:key(...x)),rowCounts={},keyCounts={},parcelRowCounts={},parcelKeyCounts={},geometryIds=new Set(),registryIds=new Set(),pairs=0,agree=0,disagree=0;
  const inc=(obj,k,n=1)=>obj[k]=(obj[k]??0)+n,card=n=>n===0?"0":n===1?"1":"N",sorted=obj=>Object.fromEntries(Object.entries(obj).sort(([a],[b])=>a.localeCompare(b,"en")));
  for(let [k,rs] of rowsByKey){let bs=bm.get(k)??[],vs=vm.get(k)??[],type=card(vs.length)+":"+card(bs.length),n=0;
   inc(rowCounts,type,rs.length);inc(keyCounts,type);
   for(let x of vs){geometryIds.add(x.id);for(let y of bs){pairs++;if(vpnu(x)===bpnu(y)){agree++;n++}else disagree++}}
   for(let y of bs)registryIds.add(y.mgmBldrgstPk);
   let s=!bs.length?"no_registry":!n?"no_shared_pnu":n===1?"one_shared_pnu":"multiple_shared_pnu";inc(parcelRowCounts,s,rs.length);inc(parcelKeyCounts,s);
  }
  let masked=rows.filter(x=>x===null).length,agreement=0,disagreement=0;
  for(let x of b){let k=bkey(x);if(!k)continue;let n=key("가상로",String(x.naMainBun)+"-"+String(x.naSubBun));if(n&&k.endsWith(" "+n.split(" ")[1]))agreement++;else disagreement++}
  return{source:{registryRecords:b.length,geometryRecords:v.length,registryAddressKeys:bm.size,geometryAddressKeys:vm.size,registryMissing:b.filter(x=>!bkey(x)).length,geometryMissing:v.filter(x=>!vkey(x)).length,registryRoadNumberAgreement:agreement,registryRoadNumberDisagreement:disagreement,registryScopeCodes:new Set(b.map(x=>bpnu(x).slice(0,10))).size,geometryOutsideRegistryScope:v.filter(x=>!new Set(b.map(x=>bpnu(x).slice(0,10))).has(vpnu(x).slice(0,10))).length},observations:{rows:rows.length,masked,readable:rows.length-masked,distinctReadableKeys:rowsByKey.size},rowCounts:sorted(rowCounts),keyCounts:sorted(keyCounts),parcelRowCounts:sorted(parcelRowCounts),parcelKeyCounts:sorted(parcelKeyCounts),candidateGeometryObjects:geometryIds.size,candidateRegistryObjects:registryIds.size,crossSourceAddressPairs:pairs,pnuAgreement:agree,pnuDisagreement:disagree,confirmedPhysicalIdentity:0};
 }
 const r=summarize(registry,geometry,rows);
 check("source-counts",r.source.registryRecords===181&&r.source.geometryRecords===377);
 check("unique-source-identities",new Set(registry.map(x=>x.mgmBldrgstPk)).size===181&&new Set(geometry.map(x=>x.id)).size===377&&new Set(geometry.map(x=>x.properties.bd_mgt_sn)).size===377);
 check("same-legal-district-code",r.source.registryScopeCodes===1&&r.source.geometryOutsideRegistryScope===0);
 check("address-normalization-and-registry-number-crosscheck",r.source.registryAddressKeys===171&&r.source.geometryAddressKeys===193&&r.source.registryMissing===2&&r.source.geometryMissing===0&&r.source.registryRoadNumberAgreement===179&&r.source.registryRoadNumberDisagreement===0);
 check("observation-partition",r.observations.rows===23&&r.observations.readable===21&&r.observations.masked===2&&r.observations.distinctReadableKeys===12);
 check("row-partition",r.rowCounts["1:1"]===12&&r.rowCounts["N:1"]===7&&r.rowCounts["1:0"]===2&&Object.values(r.rowCounts).reduce((a,b)=>a+b,0)===21);
 check("distinct-address-partition",r.keyCounts["1:1"]===7&&r.keyCounts["N:1"]===4&&r.keyCounts["1:0"]===1);
 check("no-duplicate-candidate-assets",r.candidateGeometryObjects===19&&r.candidateRegistryObjects===11);
 check("parcel-crosscheck-does-not-disambiguate",r.crossSourceAddressPairs===18&&r.pnuAgreement===18&&r.pnuDisagreement===0&&r.parcelKeyCounts.multiple_shared_pnu===4);
 check("input-permutation-invariance",JSON.stringify(r)===JSON.stringify(summarize([...registry].reverse(),[...geometry].reverse(),[...rows].reverse())));
 check("main-subnumber-distinct",key("가상로","0001-0000")===key("가상로","1")&&key("가상로","1-2")!==key("가상로","1"));
 check("masked-invalid-not-resolved",key("가상로","**")===null&&key("가상로","0")===null&&key("가상로","1층")===null);
 check("no-inferred-identity",r.confirmedPhysicalIdentity===0);
 const gate={osm:"not_acquired",officialBusinessCsv:"not_acquired",businessObservation:"third_party_mixed_source_display_rows",geometryAndRegistry:"historical_cache",commonSnapshot:"not_verified",rights:"not_approved",regionPackage:"blocked",runBindingCreated:false,initialManifestCreated:false,actualAssetsCreated:0};
 check("no-promotion-of-incomplete-evidence",gate.regionPackage==="blocked"&&!gate.runBindingCreated&&!gate.initialManifestCreated&&gate.actualAssetsCreated===0);
 return{study:"U143",summary:r,checks:{passed:checks.length,total:checks.length,names:checks},gate};
}
if(process.argv.length!==5)throw Error('usage: node experiments/u143-business-address-candidate-lab.mjs registry.jsonl geometry.json observations.json');
const texts=process.argv.slice(2,4).map((p,i)=>{const b=readFileSync(p);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==pins[i].blob)throw Error('source pin mismatch');return b.toString('utf8')});
const observations=JSON.parse(readFileSync(process.argv[4],'utf8'));
console.log(JSON.stringify(audit(texts[0].trim().split(/\r?\n/).map(JSON.parse),JSON.parse(texts[1]),observations),null,2));
