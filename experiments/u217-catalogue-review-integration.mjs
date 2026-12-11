// U217: run from repository root. --check or --materialize.
import fs from "node:fs";
import crypto from "node:crypto";
const pins=[
  {
    "key": "parent",
    "path": "docs/research-data/p2-catalogue-review-package-v0.3-2026-12-04.json",
    "gitBlob": "7f75fdbffc6b184c69ccbf0cfb624022594dd968"
  },
  {
    "key": "dictionary",
    "path": "docs/research-data/p2-logical-field-dictionary-draft-v0.1-2026-12-03.json",
    "gitBlob": "b73b4780f1d5e1c5a4f9732e4ce6db161804c583"
  },
  {
    "key": "u212",
    "path": "docs/research-data/u212-power-mode-and-catalogue-coverage-v0.1-2026-12-04.json",
    "gitBlob": "7b5242f03459f8221cc18ed594ba8fd4b9d287b4"
  },
  {
    "key": "u213",
    "path": "docs/research-data/u213-functional-contract-review-v0.1-2026-12-04.json",
    "gitBlob": "7b6294f79728dc314ca233775200eaa7bdcd4663"
  },
  {
    "key": "u214",
    "path": "docs/research-data/u214-remaining-item-functional-contract-review-v0.1-2026-12-04.json",
    "gitBlob": "af934f0ec9fc6678fb6911e9129ee8cbdc63717c"
  },
  {
    "key": "u215",
    "path": "docs/research-data/u215-vehicle-configuration-contract-review-v0.1-2026-12-04.json",
    "gitBlob": "c2c75a9b74ab15a7e70b8977c7d97fb43cde82f5"
  },
  {
    "key": "u216",
    "path": "docs/research-data/u216-facility-service-and-emp-contract-review-v0.1-2026-12-04.json",
    "gitBlob": "7548120d332a2e0b5f285ea098f2d01d3adb3a94"
  },
  {
    "key": "register",
    "path": "docs/research-data/p1-research-closure-register-v0.60-2026-12-04.json",
    "gitBlob": "b5267a423d6239e28a3b7dffaded8f977db051e1"
  }
];
const basis="d5ad43eea14181b434afdc06127869f904e009c5";
function depsOf(input,pins){
 const m=new Map();function add(p,why){const hash=p.gitBlob||p.gitBlobSha||p.blob;if(!p.path||!hash)throw Error("missing pin "+why);
  const old=m.get(p.path);
  if(!old){m.set(p.path,{path:p.path,gitBlob:hash,from:[why],...(p.sha256?{sha256:p.sha256}:{}),...(p.byteLength!==undefined?{byteLength:p.byteLength}:{})});return;}
  if(old.gitBlob===hash){old.from.push(why);if(p.sha256)old.sha256=p.sha256;if(p.byteLength!==undefined)old.byteLength=p.byteLength;return;}
  // Pin conflict for one path (PR #24: the items file changed after v0.3 was
  // frozen, so the parent's and u212's historical pins hold the old blob while
  // u213/u214 hold the new one). The file on disk decides: the hash matching
  // the disk blob is current and is what gets verified; the other hash is kept
  // as a superseded historical pin, never silently dropped. If neither hash
  // matches disk, the conflict is genuine and still fails.
  const b=fs.readFileSync(p.path);
  const disk=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
  if(disk!==hash&&disk!==old.gitBlob)throw Error("pin conflict, neither matches disk "+p.path);
  const superseded=disk===hash
    ?{gitBlob:old.gitBlob,sha256:old.sha256,byteLength:old.byteLength,from:old.from.slice()}
    :{gitBlob:hash,sha256:p.sha256,byteLength:p.byteLength,from:[why]};
  if(!old.supersededPins)old.supersededPins=[];
  old.supersededPins.push(superseded);
  if(disk===hash){old.gitBlob=hash;delete old.sha256;delete old.byteLength;if(p.sha256)old.sha256=p.sha256;if(p.byteLength!==undefined)old.byteLength=p.byteLength;}
  old.from.push(why);}
 for(const p of pins)add(p,"direct:"+p.key);for(const p of input.parent.sourcePins)add(p,"U210:"+p.sourceId);for(const k of ["u212","u213","u214","u215","u216"])for(const p of input[k].sourcePins)add(p,k);
 return [...m.values()].sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
}
function ptr(o,s){if(s==="")return o;if(typeof s!=="string"||!s.startsWith("/"))throw Error("invalid pointer");for(const k of s.slice(1).split("/").map(k=>k.replace(/~1/g,"/").replace(/~0/g,"~"))){if(!o||typeof o!=="object"||!Object.hasOwn(o,k))throw Error("missing pointer "+s);o=o[k]}return o}
function verifyRaw(p,raw,deltaIds){
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),a=(x,m)=>{if(!x)throw Error(m)};let rows=0,contexts=0,fields=0,overlays=0,directAbsent=0,nullAncestor=0;
 // Same closed parent delta as U213 (PR #24): an itemProfiles row sourced from
 // "items" may differ from the frozen v0.3 value only for a profile in the
 // U213-recorded delta set, and only by approved/spawnEnabled false->true or
 // a draft effect added where the parent has none.
 const leafDiffs=(cur,par,path,out)=>{
   if(eq(cur,par))return;
   if(cur&&par&&typeof cur==="object"&&typeof par==="object"&&!Array.isArray(cur)&&!Array.isArray(par)){
     for(const k of new Set([...Object.keys(cur),...Object.keys(par)]))leafDiffs(cur[k],par[k],path+"."+k,out);
   }else out.push({path,parentValue:par,currentValue:cur});
 };
 const allowedDelta=(d)=>{
   if((d.path===".approved"||d.path===".spawnEnabled")&&d.parentValue===false&&d.currentValue===true)return true;
   if((d.path===".draft.actualEffect"||d.path===".draft.actualFoodEffect")&&(d.parentValue===null||d.parentValue===undefined)&&d.currentValue!==null&&d.currentValue!==undefined&&typeof d.currentValue==="object")return true;
   return false;
 };
 for(const [k,rs] of Object.entries(p.tables))for(const r of rs){const cur=ptr(raw[r.source.sourceId],r.source.jsonPointer);
   if(!eq(r.value,cur)){
     a(r.source.sourceId==="items"&&k==="itemProfiles"&&deltaIds.has(r.value.definition.id),"row drift "+k+"/"+r.key);
     const diffs=[];leafDiffs(cur,r.value,"",diffs);
     for(const d of diffs)a(allowedDelta(d),"row non-allowed delta "+k+"/"+r.key+" "+d.path);
   }
   rows++}
 for(const [k,r] of Object.entries(p.contextContracts)){a(eq(r.value,ptr(raw[r.source.sourceId],r.source.jsonPointer)),"context drift "+k);contexts++}
 for(const f of p.selectedFieldReview){const x=ptr(raw[f.source.sourceId],f.source.jsonPointer);if(f.sourcePresence==="absent"){a(f.sourceValue===null&&(x===null||(x&&typeof x==="object"&&!Object.hasOwn(x,f.field))),"absent drift "+f.cellId);if(x===null)nullAncestor++;else directAbsent++}else if((f.field==="actualEffect"||f.field==="actualFoodEffect")&&f.sourcePresence==="explicit_null"&&f.sourceValue===null&&x!==null&&typeof x==="object"){a(deltaIds.has(f.cellId.split(":")[0].replace("item_variant/","")),"field delta not in U213 parentDelta "+f.cellId)}else a(eq(x,f.sourceValue)&&(f.sourcePresence==="explicit_null"?x===null:x!==null),"field drift "+f.cellId);fields++;for(const o of f.candidateOverlays||[]){a(eq(o.value,ptr(raw[o.source.sourceId],o.source.jsonPointer)),"overlay drift "+f.cellId);overlays++}}
 a(rows===1605&&contexts===22&&fields===393&&overlays===12&&directAbsent===12&&nullAncestor===22,"raw totals");return {rows,contexts,fields,overlays,directAbsent,nullAncestor}
}
function build(input,pins,basis,deps){
 const {parent:p,dictionary:d,u212,u213,u214,u215,u216,register}=input,A=(v,m)=>{if(!v)throw Error(m)},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),q=(key,pointer)=>({key,pointer});
 const ix=(xs,key)=>{const m=new Map();for(const [i,x] of xs.entries()){const k=key(x);A(typeof k==="string"&&!m.has(k),"duplicate/invalid ID "+k);m.set(k,{x,i})}return m};
 const count=(xs,k)=>xs.reduce((o,x)=>(o[x[k]]=(o[x[k]]||0)+1,o),{});
 const canon=ix(p.tables.definitions,x=>x.value.kind+"/"+x.value.id);
 A(canon.size===443&&Object.keys(p.tables).length===43&&ix(Object.values(p.tables).flat(),x=>x.key).size===1605&&Object.keys(p.contextContracts).length===22,"parent counts");
 A(d.logicalObjects.length===33&&d.logicalObjects.reduce((n,x)=>n+x.fields.length,0)===289,"dictionary");
 A(p.readiness.freeze==="blocked"&&p.readiness.explicitApproval===false&&register.gates.find(x=>x.id==="R6")?.status==="blocked","freeze");
 for(const k of ["u212","u213","u214","u215"])A(input[k].approved===false&&input[k].enabled===false,"layer activation "+k);
 const ip=ix(p.tables.itemProfiles,x=>x.value.definition.id),vp=ix(p.tables.vehicleProfiles,x=>x.value.vehicleId),fp=ix(p.tables.facilityProfiles,x=>x.value.facilityRef.id),i12=ix(u212.groups.flatMap(x=>x.entries),x=>x.definitionId),i13=ix(u213.review,x=>x.id),i14=ix(u214.review,x=>x.id),i15=ix(u215.review,x=>x.id),i16=ix(u216.review,x=>x.id);
 A(ip.size===185&&vp.size===39&&fp.size===55&&i12.size===185&&i13.size===75&&i14.size===110&&i15.size===39&&i16.size===55,"coverage counts");
 const records=[];
 for(const [id,{x,i}] of ip){const a=i13.get(id),b=i14.get(id);A(!!a!==!!b,"item partition "+id);const t=a||b,z=t.x,v=x.value,layer=a?"u213":"u214",source=a?z.source.pointer:z.sourcePointer,par=a?z.parent.pointer:z.parentPointer;
 A(z.tier===v.tier&&z.template===v.templateId&&z.originalStatus===v.status&&i12.get(id)?.x.tier===v.tier&&canon.get("item_variant/"+id)?.x.value.proposedTier===v.tier,"item lineage "+id);
 A(z.approved===false&&z.enabled===false&&source===x.source.jsonPointer&&par==="/tables/itemProfiles/"+i+"/value"&&eq(ptr(p,par),v),"item locator "+id);
 records.push({kind:"item_variant",id,tier:v.tier,base:q("parent",par),review:q(layer,"/review/"+t.i),source:{sourceId:x.source.sourceId,pointer:source},activation:"review_only",approved:false})}
 const resources=ix(p.tables.resourceTypes,x=>x.value.id),ports=ix(p.tables.portGroups,x=>x.value.id);A(resources.size===11&&ports.size===11,"resource types");
 for(const [id,{x,i}] of vp){const t=i15.get(id),z=t.x,v=x.value;A(z.tier===v.tier&&canon.get("vehicle_variant/"+id)?.x.value.proposedTier===v.tier&&z.approved===false&&z.enabled===false&&z.sourcePointer===x.source.jsonPointer&&z.parentPointer==="/tables/vehicleProfiles/"+i+"/value","vehicle lineage "+id);
 const j=z.configurationRef?u215.configs.findIndex(c=>c.id===z.configurationRef):-1;A((v.tier==="core_candidate")===(j>=0),"vehicle selection "+id);if(j>=0){const c=u215.configs[j],m=c.propulsion;A(c.vehicleRef===id&&c.approved===false&&c.enabled===false&&c.actualManifest===null&&c.actualSource===null,"vehicle activation "+id);if(m?.resource)A(resources.get(m.resource)?.x.value.unit===m.unit&&ports.get(m.port)?.x.value.resourceType===m.resource,"vehicle unit "+id)}
 records.push({kind:"vehicle_variant",id,tier:v.tier,base:q("parent",z.parentPointer),review:q("u215","/review/"+t.i),source:{sourceId:x.source.sourceId,pointer:z.sourcePointer},configuration:j<0?null:q("u215","/configs/"+j),activation:"review_only",approved:false})}
 for(const [id,{x,i}] of fp){const t=i16.get(id),z=t.x,v=x.value;A(z.tier===v.tier&&canon.get("facility/"+id)?.x.value.proposedTier===v.tier&&z.approved===false&&z.enabled===false&&z.actualWorldState===null&&z.sourcePointer===x.source.jsonPointer&&z.packagePointer==="/tables/facilityProfiles/"+i+"/value","facility lineage "+id);A(eq(z.serviceRefs,v.serviceRequirementRefs)&&eq(z.fixtureRefs,v.fixtureProposalRefs),"facility refs "+id);records.push({kind:"facility",id,tier:v.tier,base:q("parent",z.packagePointer),review:q("u216","/review/"+t.i),source:{sourceId:x.source.sourceId,pointer:z.sourcePointer},activation:"review_only",approved:false})}
 A(records.length===279&&ix(records,x=>x.kind+"/"+x.id).size===279,"typed records");
 const sp=ix(p.tables.serviceRequirements,x=>x.value.id),fx=ix(p.tables.fixtureProposals,x=>x.value.proposalRef.id);
 const support=[...u216.services.map((z,i)=>{const t=sp.get(z.id);A(t&&z.sourcePointer===t.x.source.jsonPointer&&z.packagePointer==="/tables/serviceRequirements/"+t.i+"/value"&&z.approved===false&&z.enabled===false,"service "+z.id);return {kind:"service_requirement",id:z.id,review:q("u216","/services/"+i),base:q("parent",z.packagePointer),activation:"review_only"}}),...u216.fixtures.map((z,i)=>{const t=fx.get(z.id);A(t&&z.sourcePointer===t.x.source.jsonPointer&&z.approved===false&&z.enabled===false&&z.registration==="unregistered_candidate"&&!canon.has("fixture_template/"+z.id),"fixture "+z.id);return {kind:"fixture_candidate",id:z.id,review:q("u216","/fixtures/"+i),base:q("parent","/tables/fixtureProposals/"+t.i+"/value"),activation:"unregistered"}})];
 A(support.length===26&&ix(support,x=>x.kind+"/"+x.id).size===26,"support count");
 for(const z of u216.review)A(z.serviceRefs.every(x=>sp.has(x))&&z.fixtureRefs.every(x=>fx.has(x)),"facility support "+z.id);
 for(const z of u216.selected)A(z.approved===false&&z.enabled===false&&sp.has(z.service)&&z.facilities.every(x=>fp.has(x)),"selected service "+z.id);
 const st=ix(p.selectedTaskStageReview.taskContracts,x=>x.sourceTaskRef),t13=ix(u213.packageOverlay.newTaskIndex,x=>x.id),t14=ix(u214.overlay.taskIndex,x=>x.id);let nulls=0;
 const taskIndex=p.tables.taskCards.map(({value:v,source},i)=>{const id=v.id;for(const x of Object.values(v.durationParameters.values)){A(x===null,"source duration "+id);nulls++}A(v.approved===false&&v.enabled===false,"source task activation");
 const c=[st.has(id)?q("parent","/selectedTaskStageReview/taskContracts/"+st.get(id).i):null,t13.has(id)?q("u213",t13.get(id).x.pointer):null,t14.has(id)?q("u214",t14.get(id).x.pointer):null].filter(Boolean);A(c.length<=1,"duplicate task candidate");if(c.length){const z=ptr(input[c[0].key],c[0].pointer);A(z.approved===false,"task approval");if(c[0].key==="parent")A(z.sourceTaskRef===id&&z.enabled===false,"stage reference");if(c[0].key==="u213")A(z.taskPointer===source.jsonPointer,"task ref");if(c[0].key==="u214")A(z.id===id&&z.pointer===source.jsonPointer,"task ref")}return {id,base:q("parent","/tables/taskCards/"+i+"/value"),candidate:c[0]||null,status:c.length?"narrow_unapproved_candidate":"deferred_requires_care_plan",approved:false,enabled:false}});
 A(taskIndex.length===12&&nulls===36&&taskIndex.filter(x=>x.candidate).length===9&&taskIndex.filter(x=>!x.candidate).map(x=>x.id).join(",")==="U207-T09,U207-T10,U207-T11","task counts");
 let cells=0;for(const {value:v} of p.tables.legacyActionReconciliation){A(v.sourceStatus==="unresolved"&&v.resultingSourceStatus==="unresolved"&&v.legacyMatrixCellsResolved===0,"legacy resolution");cells+=v.sourceImpactCount}A(p.tables.legacyActionReconciliation.length===31&&cells===1119,"legacy counts");
 const presence=count(p.selectedFieldReview,"sourcePresence");A(presence.present_candidate===312&&presence.explicit_null===47&&presence.absent===34,"presence");
 const absence=p.selectedFieldReview.filter(x=>x.sourcePresence==="absent").map(x=>{const m=x.source.jsonPointer.match(/^\/profiles\/(\d+)\/draft$/);A(m,"absence pointer");const row=p.tables.itemProfiles.find(z=>z.source.jsonPointer==="/profiles/"+m[1]);A(row,"absence profile");const v=row.value.draft;A(v===null||(v&&typeof v==="object"&&!Object.hasOwn(v,x.field)),"absence value");return {cellId:x.cellId,source:x.source,detail:v===null?"ancestor_draft_null":"field_key_absent",sourcePresence:"absent",value:null}});
 A(absence.filter(x=>x.detail==="ancestor_draft_null").length===22&&absence.filter(x=>x.detail==="field_key_absent").length===12,"absence split");
 A(u212.energy.subunitsPerUnit===30,"energy scale");for(const m of u214.contracts.power.newModes)A(resources.get(m.resource)?.x.value.unit==="abstract_energy_unit","portable unit");
 for(const m of u215.relations.supply.resources)A(resources.get(m.resource)?.x.value.unit===m.unit,"supply unit");
 A(u216.emp.contextId==="CON.emp_context"&&u216.emp.originalEffect==="context_only"&&u216.emp.originalStatus==="deferred_content"&&u216.emp.approved===false&&u216.emp.enabled===false&&u216.emp.damageProbabilities===null,"EMP activation");
 let power=0;for(const x of u212.comparison.results){const m=u212.energy.modes[x.kind],i=x.input;A(m&&i.balance>=0&&i.balance<=m.capacityUnits*30,"U212 fixture");let remaining=i.balance,minutes=0,stop="completed";while(minutes<i.n){if(!i.pathValid||(i.breakAt!==null&&minutes>=i.breakAt)){stop="path_unavailable";break}if(remaining<m.costSubunitsPerMinute){stop="insufficient_energy";break}remaining-=m.costSubunitsPerMinute;minutes++}const actual={minutes,debit:i.balance-remaining,remaining,stop,destinationCredit:0};A(eq(actual,x.observed)&&eq([minutes,actual.debit,remaining,stop],x.expected)&&x.pass,"U212 replay "+x.id);power++}A(power===12,"U212 count");
 const history=["u213","u214","u215","u216"].map(k=>{const v=input[k].validation,n=v.namedCases??v.named;A(v.passed===n&&v.results.length===n&&v.results.every(z=>z.pass&&eq(z.actual??z.observed,z.expected)),"historical result "+k);return {layer:k,named:n,recordedPass:v.passed,rerunHere:false}});
 const part=u214.contracts.T03.part,cover=u214.contracts.T06.newPart;
 A(part.id===cover.id&&part.massG===30&&cover.configuration.includes("20g")&&!Object.hasOwn(cover,"massG")&&ip.get(part.id).x.value.draft.massG===250,"part identity and missing typed field");
 const gaps=[
 {id:"G01",owner:"CAT-02/05 DB-01",evidence:[q("u214","/contracts/T03/part"),q("u214","/contracts/T06/newPart")],finding:"30g tab and 20g cover share parts.specific (250g package reference); cover 20g appears only in prose, not typed massG. Need exact versioned variant IDs, typed mass/compatibility and actual source; no implied unpacking."},
 {id:"G02",owner:"DB-01/02 CAT-02/03",evidence:[q("u212","/energy"),q("u214","/contracts/power"),q("u215","/powerSemantics")],finding:"Portable 30 subunits versus vehicle typed integer units. Need resource kind/unit/exact scale/mode/version; no implicit conversion."},
 {id:"G03",owner:"CAT-02/05 DB-02",evidence:[q("u214","/contracts/kit"),q("u215","/relations/layout"),q("u216","/selected/0")],finding:"Exact kit, seat, cargo, rest-pool slot and geometry/occupancy/reservation semantics; nominal counts are not usable geometry. Actual placement later."},
 {id:"G04",owner:"CAT-05 DB-02 P4/P5",evidence:[q("u214","/contracts/T04"),q("u216","/emp")],finding:"Persist source-region identities after output transfer, event/request ID plus fingerprint, per-function condition and cause-scoped restoration. Fixture results not durable authority. EMP original context remains deferred."},
 {id:"G05",owner:"P2-F",evidence:[q("parent","/readiness"),q("u214","/contracts/care"),q("u215","/overlay/remaining"),q("u216","/overlay/remaining")],finding:"Select supported scope; resolve or defer conditional variants, two hybrid modes, three care plans, refrigeration/cooking/repair and 16 unregistered additions."},
 {id:"G06",owner:"P2-B/C F/G",evidence:[q("parent","/legacyDatabaseAudit/rightsStatusCounts")],finding:"Actual geography and reuse/redistribution rights; source metadata equality is not approval."},
 {id:"G07",owner:"P2-A/D P1 R6",evidence:[q("register","/gates")],finding:"Minimum environment scope and fixed history/content approvals remain separate; P2-E last and P3 blocked."}
 ].map(x=>({...x,status:"blocking"}));for(const g of gaps)for(const x of g.evidence)ptr(input[x.key],x.pointer);
 const extensions=[["QuantityAndMassProfile",["resourceKind","unitScaleNumerator","unitScaleDenominator","massInclusionBasis"]],["VehicleConfigurationAndLayout",["layoutId","cargoGrid","cargoMassBasis","payloadMassLimit","payloadInclusionBasis","seatSlotIds","restSlotIds","loadingAccess"]],["CompatibilityRelation",["exactVariantVersion","sourceConfigurationRef","destinationConfigurationRef","resourceKind","quantityScale","supportedFunctionRef"]],["AssetInstance",["configurationRef","activeLayoutRef","actualOccupancyRef","perFunctionConditionRef"]],["PlaceZoneServiceState",["operationCauseRefs","sharedSpacePoolRef","activeEquipmentRefs"]],["Event",["eventFingerprint","authoredConsequenceRef","restoreCauseRef"]],["PartialOutputAndWIP",["sourceRegionId","committedRegionRefs"]]].map(([object,fields])=>{A(d.logicalObjects.some(x=>x.name===object),"dictionary object");return {object,candidateFields:fields,status:"unapproved_extension_not_dictionary_replacement"}});
 return {schemaVersion:"0.4",researchId:"U217",packageId:"U217.layered-catalogue-review.2026-12-04",basisCommit:basis,status:"integrated_review_candidate_freeze_blocked",approved:false,enabled:false,sourcePins:pins,dependencyPins:deps,loadContract:{parentKey:"parent",layerKeys:["u212","u213","u214","u215","u216"],mode:"immutable parent and supplements; exact key+pointer; no automatic overwrite or activation",materialize:"--materialize emits manifest, parent, dictionary, and full supplements"},scope:{canonicalDefinitions:443,baseTables:43,baseRows:1605,contexts:22,selectedFieldRows:393,logicalObjects:33,logicalFields:289,typedReviewRecords:279,items:185,vehicles:39,facilities:55,supportRecords:26,serviceTypes:16,fixtureCandidates:10,itemTiers:count(records.filter(x=>x.kind==="item_variant"),"tier"),vehicleTiers:count(records.filter(x=>x.kind==="vehicle_variant"),"tier"),facilityTiers:count(records.filter(x=>x.kind==="facility"),"tier"),taskCandidates:9,deferredTasks:3,originalDurationNulls:36,legacyRulesUnresolved:31,legacyCellsUnresolved:1119,unregisteredCandidates:16},records,support,taskIndex,fieldPresence:presence,absenceDetail:absence,unitPolicy:{sourceUnitsPreserved:true,implicitConversions:false,portableSubunitsPerUnit:30,vehicle:"typed original units",approved:false},logicalSchemaExtensionCandidates:extensions,gaps,readiness:{freeze:"blocked",P2E:"blocked",P1R6:"blocked",P3:"blocked",productFreeze:"U21",approvalRequired:true},validation:{environment:"isolated connector JS and pinned source-value/metadata comparisons; native reproduction pending at commit",directSourceVerification:{rows:1605,contexts:22,fields:393,overlays:12,directAbsent:12,nullAncestor:22},dependencyPaths:deps.length,independentU212Arithmetic:power,historicalNamedCaseRecords:history,limits:"No native byte rehash or historical lab replay in connector execution; no product/SQLite rerun/rights/actual geography"}}
}
function run(input,pins,basis,deps){
 const out=build(input,pins,basis,deps),checks=[];
 function reject(id,change){const undo=change();let message=null;try{build(input,pins,basis,deps)}catch(e){message=String(e.message)}finally{undo()}if(!message)throw Error("accepted mutation "+id);checks.push({id,rejected:true,reason:message})}
 function set(o,k,v){const old=o[k];o[k]=v;return()=>{o[k]=old}}
 reject("N01_duplicate_item",()=>{const a=input.u213.review;a.push(a[0]);return()=>a.pop()});
 reject("N02_bad_pointer",()=>set(input.u213.review[0].source,"pointer","/profiles/99999"));
 reject("N03_raw_duration",()=>{const x=input.parent.tables.taskCards[0].value.durationParameters.values;return set(x,Object.keys(x)[0],0)});
 reject("N04_approval",()=>set(input.u214,"approved",true));
 reject("N05_wrong_resource_unit",()=>set(input.u215.configs.find(x=>x.propulsion?.resource).propulsion,"unit","ml"));
 reject("N06_EMP_activation",()=>set(input.u216.emp,"enabled",true));
 reject("N07_false_legacy_resolution",()=>set(input.parent.tables.legacyActionReconciliation[0].value,"legacyMatrixCellsResolved",1));
 out.validation.negativeChecks=checks;out.validation.negativePassed=checks.length;return out
}
const input={};for(const p of pins){const b=fs.readFileSync(p.path);if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==p.gitBlob)throw Error("direct pin "+p.path);input[p.key]=JSON.parse(b);}
const deps=depsOf(input,pins);for(const p of deps){const b=fs.readFileSync(p.path);if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==p.gitBlob)throw Error("dependency pin "+p.path);if(p.sha256&&crypto.createHash("sha256").update(b).digest("hex")!==p.sha256)throw Error("SHA256 "+p.path);if(p.byteLength!==undefined&&p.byteLength!==b.length)throw Error("length "+p.path);}
const raw={};for(const p of input.parent.sourcePins.filter(p=>["scope","items","itemFields","vehicles","facilities","tasks","world"].includes(p.sourceId)))raw[p.sourceId]=JSON.parse(fs.readFileSync(p.path,"utf8"));
verifyRaw(input.parent,raw,new Set((input.u213.parentDelta?.changes||[]).map(x=>x.definitionId)));
const result=run(input,pins,basis,deps),out=JSON.stringify(result,null,2)+"\n";
if(process.argv.includes("--check")){if(fs.readFileSync("docs/research-data/p2-catalogue-review-package-v0.4-2026-12-04.json","utf8")!==out)throw Error("reproduction mismatch");console.log(JSON.stringify({dependencies:deps.length,rows:result.scope.baseRows,records:result.scope.typedReviewRecords,negative:result.validation.negativePassed,byteIdentical:true}));}
else if(process.argv.includes("--materialize"))process.stdout.write(JSON.stringify({manifest:result,parent:input.parent,supplements:Object.fromEntries(result.loadContract.layerKeys.map(k=>[k,input[k]])),dictionary:input.dictionary},null,2)+"\n");else process.stdout.write(out);
