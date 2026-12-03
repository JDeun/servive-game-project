// U203 static candidate audit; no product or SQL execution.
import fs from 'node:fs';
import crypto from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function verify(d,scope,cov,legacy){
 const checks=[];const a=(id,passed)=>checks.push({id,passed:!!passed});const rows=scope.rows.filter(x=>x.kind==="item_variant"),map=new Map(d.profiles.map(x=>[x.definition.id,x])),t=new Set(d.templates.map(x=>x.id));const core=d.profiles.filter(x=>x.tier==="core_candidate");
 a("185_exact_typed_identity",rows.length===185&&map.size===185&&d.profiles.length===185&&rows.every(x=>map.get(x.id)?.tier===x.proposedTier));
 a("all_templates_valid_inactive",d.profiles.every(x=>t.has(x.templateId)&&!x.approved&&!x.spawnEnabled));
 a("101_core_and_other_no_draft",core.length===101&&core.every(x=>x.draft)&&d.profiles.filter(x=>x.tier!=="core_candidate").every(x=>x.draft===null));
 a("63_conditional_2_output",d.profiles.filter(x=>x.tier==="conditional_candidate").length===63&&d.profiles.filter(x=>x.tier==="output_only_candidate").length===2);
 a("16_reference_3_excluded",d.profiles.filter(x=>x.tier==="reference_only").length===16&&d.profiles.filter(x=>x.tier==="excluded_D24").length===3&&d.profiles.filter(x=>["reference_only","excluded_D24"].includes(x.tier)).every(x=>x.templateId==="reference"));
 a("positive_grid_and_mass_basis",core.every(x=>x.draft.grid.length===2&&x.draft.grid.every(n=>Number.isInteger(n)&&n>0)&&x.draft.massBasis&&(x.draft.massG===null||Number.isInteger(x.draft.massG)&&x.draft.massG>0)));
 a("two_explicit_missing_masses",JSON.stringify(core.filter(x=>x.draft.massG===null).map(x=>x.definition.id).sort())===JSON.stringify(["aid-kit.basic","cooking-energy.fuel"]));
 const b=core.filter(x=>x.templateId==="water-pack");a("four_bottle_mass_splits",b.length===4&&b.every(x=>{const v=x.draft;return v.capacityMl===v.nominalContentMl&&v.totalPackedMassG===v.emptyMassG+v.nominalContentMl&&v.massBasis==="empty_container_plus_contents";}));
 a("empty_reusable_containers",["water-container.bottle","water-container.collapsible"].every(id=>map.get(id).draft.nominalContentMl===0&&map.get(id).draft.capacityMl>0));
 const foods=core.filter(x=>x.templateId==="food-pack");a("food_packaging_conserved",foods.length===13&&foods.every(x=>x.draft.nominalContentG>0&&x.draft.packagingMassG>=0&&x.draft.nominalContentG+x.draft.packagingMassG===x.draft.massG&&x.draft.actualFoodEffect===null));
 a("bag_capacity_separate_from_actor",core.filter(x=>x.templateId==="carry").length===5&&core.filter(x=>x.templateId==="carry").every(x=>x.draft.internalGrid.length===2&&x.draft.nominalCapacityG>0&&x.draft.actorCarryLimit===null&&x.draft.massBasis==="empty_container"));
 a("wearable_slots_mass",core.filter(x=>x.templateId==="wearable").every(x=>x.draft.wearSlot&&x.draft.layer&&x.draft.massG>0));
 a("no_inferred_power_compatibility",d.resources.every(x=>!x.accepted&&x.conversionRules===null&&x.compatibleEndpoints===null)&&core.filter(x=>x.templateId==="device").every(x=>x.draft.requiredPowerGroup===null&&x.draft.consumptionClass===null));
 a("fuel_not_electric",d.resources.some(x=>x.id==="cooking_fuel_group"&&x.unit==="abstract_fuel_unit")&&d.resources.filter(x=>x.id!=="cooking_fuel_group").every(x=>x.unit==="abstract_energy_unit"));
 a("aid_kit_not_food_or_free_uses",map.get("aid-kit.basic").templateId==="assembly"&&map.get("aid-kit.basic").draft.componentRefs===null&&map.get("aid-kit.basic").draft.massG===null&&map.get("aid-kit.basic").draft.nominalUseCount===null);
 a("passive_active_storage_distinct",map.get("storage-box.cooler").templateId==="passive-storage"&&map.get("storage-box.cooler").draft.storageMode==="passive_cold"&&map.get("powered-storage.refrigerator").templateId==="cold-storage");
 a("16_unregistered_supplements",d.supplements.length===16&&new Set(d.supplements.map(x=>x.kind+"/"+x.id)).size===16&&d.supplements.every(x=>!scope.rows.some(y=>y.kind===x.kind&&y.id===x.id)&&x.status==="proposed_unregistered_candidate"&&!x.approved&&!x.spawnEnabled));
 a("6_item_10_fixture_separate",d.supplements.filter(x=>x.kind==="fixture_template").length===10&&d.supplements.filter(x=>x.kind==="item_variant").length===6);
 a("legacy_values_unchanged",legacy.items.water.g===550&&legacy.bag.maxG===8000&&map.get("bottled-water.500ml").draft.totalPackedMassG===520);
 a("historical_443_31_1119_retained",cov.expectedCoverage.definitions===443&&cov.expectedCoverage.items===185&&cov.actionDefinitions.length===12&&scope.summary.unresolvedRules===31&&scope.summary.unresolvedCells===1119);
 a("gap_status_and_freeze",d.gapDisposition.length===7&&d.gapDisposition.every(x=>x.status==="partial_draft_not_closed")&&d.policy.P3==="blocked"&&!d.policy.scopeApproved);
 return {passed:checks.filter(x=>x.passed).length,total:checks.length,checks};
}
const d=read('docs/research-data/p2-item-functional-profile-draft-v0.1-2026-12-03.json');
for(const p of d.pins){const b=fs.readFileSync(p.path);const h=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(h!==p.blob)throw Error('pin mismatch '+p.path);}
const result=verify(d,read(d.pins[0].path),read(d.pins[2].path),read(d.pins[3].path));console.log(JSON.stringify(result,null,2));if(result.passed!==result.total||JSON.stringify(result.checks)!==JSON.stringify(d.audit.checks))process.exitCode=1;
