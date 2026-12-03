// U202 static audit only; no product or SQL execution.
import fs from 'node:fs';
import crypto from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function verify(a,c,u,old,dist,ctx,ext,mob){
 const C="core_candidate",K="conditional_candidate",R="reference_only",B="background_only",X="excluded_D24",O="output_only_candidate",key=x=>x.kind+"/"+x.id;
 const checks=[];const check=(id,condition)=>checks.push({id,passed:!!condition});
 const refs=new Set(c.definitionInventory.map(key)),rs=new Map(a.rows.map(x=>[key(x),x])),oldS=new Map(old.scope.definitionScope.map(x=>[key(x),x.scope]));
 const tierSet=new Set(Object.keys(a.policy.tiers)),counts={};for(const x of a.rows)counts[x.proposedTier]=(counts[x.proposedTier]||0)+1;
 check("all_443_typed_rows_exact_once",refs.size===443&&rs.size===443&&a.rows.length===443&&[...refs].every(x=>rs.has(x)));
 check("source_identity_and_original_scope_preserved",c.definitionInventory.every(x=>{const y=rs.get(key(x));return y.name===x.name&&y.origin===x.origin&&y.sourceDisposition===x.disposition&&y.previousU139Scope===oldS.get(key(x));}));
 check("valid_tiers_and_all_unapproved",a.rows.every(x=>tierSet.has(x.proposedTier)&&x.roleGroup&&x.reason&&x.nextWork&&x.representation&&!x.adopted&&!x.spawnEnabled&&!x.finalFieldsAssigned));
 check("counts_reconcile",JSON.stringify(counts)===JSON.stringify(a.summary.tiers)&&Object.values(counts).reduce((x,y)=>x+y,0)===443);
 check("all_vehicle_variants_reviewed",a.rows.filter(x=>x.kind==="vehicle_variant").length===39&&a.rows.filter(x=>x.kind==="vehicle_variant").every(x=>[C,K].includes(x.proposedTier)&&x.nextWork.includes("CAT-03")));
 check("explicit_vehicle_sources_only",new Set(mob.variants.map(x=>x.id).concat(ext.definitions.filter(x=>x.kind==="vehicle_variant").map(x=>x.id))).size===39&&a.rows.filter(x=>x.kind==="vehicle_variant").every(x=>mob.variants.some(v=>v.id===x.id)||ext.definitions.some(v=>v.kind==="vehicle_variant"&&v.id===x.id)));
 check("all_185_item_variants",a.rows.filter(x=>x.kind==="item_variant").length===185);
 check("D24_exclusions_retained",["seed.crop","seed.garden","grow-tool.hand"].every(id=>rs.get("item_variant/"+id).proposedTier===X)&&["building_form/form.agricultural","facility/facility.farm","building_zone/zone.production","distribution_profile/production"].every(k=>rs.get(k).proposedTier===B));
 check("restricted_equipment_scope_not_activated",a.rows.filter(x=>x.kind==="item_variant"&&(x.id.startsWith("regulated-equipment.")||x.id==="abstract-defense.placeholder")).every(x=>x.proposedTier===R));
 check("recovered_output_not_spawned",["recovered-material.paper-fragment","recovered-material.textile-fragment"].every(id=>rs.get("item_variant/"+id).proposedTier===O&&!rs.get("item_variant/"+id).spawnEnabled));
 check("metadata_not_assets",a.rows.filter(x=>["item_family","item_category","vehicle_body","powertrain","facility_group","facility_assembly","distribution_profile","mobility_service","item_component"].includes(x.kind)).every(x=>[R,B].includes(x.proposedTier)&&x.representation==="typed_reference"));
 check("unknown_spatial_not_auto_function",["building_form/form.other-unknown","building_zone/zone.unknown","facility/facility.unknown"].every(x=>rs.get(x).proposedTier===R));
 check("namespace_collision_preserved",refs.has("item_category/production")&&refs.has("distribution_profile/production")&&rs.get("item_category/production")!==rs.get("distribution_profile/production"));
 check("all_overlap_and_gap_refs_valid",a.overlaps.concat(a.gaps).every(x=>x.refs.length&&x.refs.every(k=>refs.has(k))));
 check("all_role_gap_refs_valid",a.roleCoverage.every(x=>x.existingRefs.length&&x.existingRefs.every(k=>refs.has(k))&&x.gapIds.every(id=>a.gaps.some(g=>g.id===id))));
 check("no_duplicate_gap_or_overlap_ids",new Set(a.gaps.map(x=>x.id)).size===a.gaps.length&&new Set(a.overlaps.map(x=>x.id)).size===a.overlaps.length);
 const f=new Set(c.familyBindings.map(x=>x.familyId)),l=new Set(dist.profiles.flatMap(x=>x.families)),ct=new Set(ctx.contexts.flatMap(x=>x.definitionRefs).flatMap(x=>x.kind==="item_family"?[x.id]:x.kind==="item_variant"&&f.has(x.id.split(".")[0])?[x.id.split(".")[0]]:[])),union=new Set([...l,...ct]);
 check("distribution_count_independent_recalculation",f.size===55&&l.size===37&&ct.size===24&&union.size===44&&a.summary.combinedDirectFamilyCount===union.size&&a.distributionGap.length===55&&new Set(a.distributionGap.map(x=>x.familyId)).size===55&&a.distributionGap.every(x=>f.has(x.familyId)&&x.linked===union.has(x.familyId)));
 check("distribution_links_exact",a.distributionGap.every(x=>JSON.stringify(x.legacyProfileIds)===JSON.stringify(dist.profiles.filter(p=>p.families.includes(x.familyId)).map(p=>p.id))&&JSON.stringify(x.contextRefs)===JSON.stringify(ctx.contexts.flatMap(p=>p.definitionRefs.filter(y=>y.kind==="item_family"&&y.id===x.familyId||y.kind==="item_variant"&&y.id.split(".")[0]===x.familyId).map(y=>({contextId:p.id,role:y.role,ref:{kind:y.kind,id:y.id}}))))));
 check("unresolved_historical_31_1119_preserved",u.rules.length===31&&u.rules.reduce((n,x)=>n+x.impact_count,0)===1119&&a.summary.unresolvedRules===31&&a.summary.unresolvedCells===1119);
 check("external_90_contexts_not_inventory",a.externalSpatialContext.length===2&&a.externalSpatialContext.reduce((n,x)=>n+x.expected,0)===90&&a.rows.length===443);
 check("no_scope_freeze_or_world_generation",a.policy.productFreeze===true&&a.policy.P3==="blocked"&&a.policy.allUnapproved===true);
 return {passed:checks.filter(x=>x.passed).length,total:checks.length,checks};
}
const a=read('docs/research-data/p2-catalogue-scope-audit-v0.1-2026-12-03.json');
for(const p of a.pins){const b=fs.readFileSync(p.path);const sha=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(sha!==p.blob)throw new Error('pin mismatch '+p.path);}
const inputs=[0,1,2,3,4,6,7].map(i=>read(a.pins[i].path));
const result=verify(a,...inputs);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total||JSON.stringify(result.checks)!==JSON.stringify(a.audit.checks))process.exitCode=1;
