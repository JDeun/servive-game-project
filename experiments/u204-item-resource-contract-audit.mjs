// U204 static data-contract audit, not product runtime.
import fs from 'node:fs';
import crypto from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function verify(d,old,scope,mob,ext){
 const checks=[];const a=(id,pass)=>checks.push({id,passed:!!pass});
 const mp=new Map(old.profiles.map(x=>[x.definition.id,x])),tm=new Map(old.templates.map(x=>[x.id,x])),c=old.profiles.filter(x=>x.draft),raw=[];
 for(const p of c)for(const k of tm.get(p.templateId).requiredFieldKeys)if(!Object.hasOwn(p.draft,k)||p.draft[k]===null)raw.push({itemId:p.definition.id,field:k,originalStatus:Object.hasOwn(p.draft,k)?"explicit_null":"absent"});
 const key=x=>x.itemId+"/"+x.field,cs=new Map(d.fieldCells.map(x=>[key(x),x]));
 const ov=new Map(d.overlays.map(x=>[key(x),x]));
 const resources=new Map(d.resourceContract.resources.map(x=>[x.id,x])),ports=new Map(d.resourceContract.ports.map(x=>[x.id,x]));
 const pwr=new Map(d.resourceContract.powertrainProfiles.map(x=>[x.id,x]));
 const vehicles=d.resourceContract.vehicleBindings, vmap=new Map(vehicles.map(x=>[x.id,x]));
 a("actual_102_field_cells_16_absent_86_null",raw.length===102&&raw.filter(x=>x.originalStatus==="absent").length===16&&raw.filter(x=>x.originalStatus==="explicit_null").length===86);
 a("all_field_cells_exact_once",cs.size===102&&d.fieldCells.length===102&&raw.every(x=>cs.get(key(x))?.originalStatus===x.originalStatus));
 a("old_30_complete_key_rows_not_validation",d.originalAudit.completeInOldRequiredKeyTest===30&&c.filter(p=>tm.get(p.templateId).requiredFieldKeys.every(k=>Object.hasOwn(p.draft,k)&&p.draft[k]!==null)).length===30);
 a("field_dispositions_accounted",Object.values(d.fieldDispositionCounts).reduce((n,v)=>n+v,0)===102&&d.fieldCells.every(x=>x.owner&&x.reason&&x.disposition));
 a("overlay_exact_unapproved_existing_items",ov.size===d.overlays.length&&d.overlays.every(x=>mp.has(x.itemId)&&mp.get(x.itemId).draft&&!x.approval&&cs.has(key(x))));
 a("written_disposition_matches_overlay",d.fieldCells.every(x=>(x.disposition==="candidate_value_written")===ov.has(key(x))));
 a("runtime_fields_not_authored_default",d.fieldCells.filter(x=>["contentsRef","originRef","computedMass"].includes(x.field)).every(x=>x.disposition==="move_to_dynamic_contract"&&!ov.has(key(x))));
 a("task_refs_not_auto_approved",d.fieldCells.filter(x=>["taskRequirements","compatibleTaskRefs"].includes(x.field)).every(x=>x.disposition==="CAT05_action_binding"));
 a("empty_containers_use_original_volume",["water-container.bottle","water-container.collapsible"].every(id=>ov.get(id+"/capacity").value===mp.get(id).draft.capacityMl&&ov.get(id+"/capacityKind").value==="ml"&&mp.get(id).draft.nominalContentMl===0));
 a("all_food_and_wearable_schema_candidates",c.filter(x=>x.templateId==="food-pack").every(x=>ov.get(x.definition.id+"/qualitySchema")?.value==="food_condition_v0.1")&&c.filter(x=>x.templateId==="wearable").every(x=>ov.has(x.definition.id+"/fitClass")));
 a("tent_and_kit_components_still_review",["aid-kit.basic","maintenance.sewing","bedding.tent"].every(id=>cs.get(id+"/componentRefs").disposition==="assembly_or_deployment_review"));
 a("assembly_case_refs_resolve",d.assemblyRules.cases.every(x=>mp.has(x.ref)&&(x.existingExampleRefs||[]).every(id=>mp.has(id))));
 a("11_resource_types_11_ports",resources.size===11&&ports.size===11&&d.resourceContract.ports.every(x=>resources.has(x.resourceType)&&!x.approved));
 a("old_resources_preserved",old.resources.every(x=>resources.get(x.id)?.unit===x.unit));
 a("all_nine_original_powertrains",pwr.size===9&&mob.propulsion.every(x=>pwr.has(x.id)));
 a("powertrain_resource_and_port_refs",d.resourceContract.powertrainProfiles.every(x=>x.resourceTypes.every(id=>resources.has(id))&&x.portGroups.every(id=>ports.has(id)&&x.resourceTypes.includes(ports.get(id).resourceType))&&!x.approved&&x.actualCapacity===null&&x.consumption===null));
 a("39_original_vehicle_bindings",vehicles.length===39&&vmap.size===39&&scope.rows.filter(x=>x.kind==="vehicle_variant").every(x=>vmap.get(x.id)?.tier===x.proposedTier)&&mob.variants.every(x=>vmap.get(x.id)?.bodyId===x.bodyId&&vmap.get(x.id)?.propulsionId===x.propulsionId));
 const fold="vehicle.bicycle-folding-human";a("folding_extension_pins",ext.relationships.filter(x=>x.from.id===fold&&["vehicle_body","vehicle_powertrain"].includes(x.type)).every(x=>(x.type==="vehicle_body"?vmap.get(fold).bodyId:vmap.get(fold).propulsionId)===x.to.id));
 a("vehicle_profile_not_runtime",vehicles.every(x=>pwr.has(x.propulsionId)&&x.resourceProfileRef===x.propulsionId&&!x.approved&&!x.spawnEnabled&&x.capacityAndConsumption===null&&x.seatCargoHandling===null));
 a("hybrid_explicit_fuel_required",pwr.get("power.hev").unresolvedFuelProfile&&pwr.get("power.phev").unresolvedFuelProfile&&pwr.get("power.hev").portGroups.length===0);
 a("no_external_power_default",d.resourceContract.powertrainProfiles.every(x=>x.externalOutputCapability===null));
 a("human_not_fuel",pwr.get("power.human").resourceTypes.length===0&&pwr.get("power.human").portGroups.length===0);
 a("endpoint_refs_exact_and_inactive",d.resourceContract.endpointChoices.every(x=>mp.has(x.definitionRef.id)&&ports.has(x.port)&&!x.enabled&&!x.approval&&x.rate===null));
 a("cooking_distinct_vehicle_resource",resources.get("cooking_fuel_group").unit==="abstract_fuel_unit"&&d.resourceContract.powertrainProfiles.every(x=>!x.resourceTypes.includes("cooking_fuel_group")));
 a("charging_interface_no_wildcard",d.resourceContract.interfaceCandidates.every(x=>x.input===null&&x.output===null));
 a("no_scope_or_new_definition_activation",d.policy.P3==="blocked"&&d.policy.U21&&!d.policy.scopeApproved&&scope.summary.unresolvedRules===31&&scope.summary.unresolvedCells===1119);
 return {passed:checks.filter(x=>x.passed).length,total:checks.length,checks};
}
const d=read('docs/research-data/p2-item-field-and-shared-resource-contract-v0.1-2026-12-03.json');for(const p of d.pins){const b=fs.readFileSync(p.path);const h=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(h!==p.blob)throw Error('pin mismatch '+p.path);}
const result=verify(d,...d.pins.slice(0,4).map(p=>read(p.path)));console.log(JSON.stringify(result,null,2));if(result.passed!==result.total||JSON.stringify(result.checks)!==JSON.stringify(d.audit.checks))process.exitCode=1;
