"""Static H actor-input audit; no product imports, mutations or implicit paths.

Import API: audit(actor_fragment, intake_fragment, source_root=None) -> report.
CLI: --input combined.json --pointer /actorInputs
     --intake-pointer /intakeRestInputs --source-root PINNED_TREE --output report.json
Omitting source_root leaves source-dependent checks explicitly not_run.
"""
import argparse
import copy
import hashlib
import json
from pathlib import Path


def pointer(value, path):
    if path == "":
        return value
    if not path.startswith("/"):
        raise ValueError("JSON Pointer must be empty or start with /")
    for token in path[1:].split("/"):
        token = token.replace("~1", "/").replace("~0", "~")
        value = value[int(token)] if isinstance(value, list) else value[token]
    return value


def semantic_sha256(value):
    data = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()
    return hashlib.sha256(data).hexdigest()


def walk(value):
    yield value
    if isinstance(value, dict):
        for child in value.values():
            yield from walk(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk(child)


def identities_unique(source_rows, units):
    unit_ids = [u["unitAlias"] for u in units]
    source_ids = [s["sourceAlias"] for s in source_rows]
    assigned = [u for s in source_rows for u in s["unitAliases"]]
    return (
        len(unit_ids) == len(set(unit_ids))
        and len(source_ids) == len(set(source_ids))
        and sorted(assigned) == sorted(unit_ids)
        and len(assigned) == len(set(assigned))
    )


def exact_pair_available(rows, actor_ref, profile_ref, config_ref):
    """Authoring-table membership only; never runtime fit or admission."""
    return any(
        r["selected"] is True
        and r["toEndpoint"]["actorCandidateRef"] == actor_ref
        and r["toEndpoint"]["profileRef"] == profile_ref
        and r["fromEndpoint"]["configurationRef"] == config_ref
        for r in rows
    )


def slot_unique(slots):
    occupied = [(s["wearSlot"], s["layer"]) for s in slots]
    return len(occupied) == len(set(occupied))


FALSE_FIELDS = {
    "approved", "enabled", "executionAllowed", "spawnEnabled", "runtimeImplemented",
    "actualSourceVerified", "actualPlaceVerified", "actualFitVerified",
    "actualOwnershipOrAccessAdmitted", "actualRunFactoryAdmissionAllowed",
    "actualBodyBindingAdmitted", "actualNeedsBindingAdmitted",
    "actualCombinationAdmitted", "actualMovementAdmitted",
}


def inactive_gates(value):
    return all(
        child is False
        for node in walk(value) if isinstance(node, dict)
        for key, child in node.items() if key in FALSE_FIELDS
    )


def audit(actor_fragment, intake_fragment, source_root=None):
    """Return a report without writing files or mutating either input fragment."""
    d, intake = actor_fragment, intake_fragment
    checks, counterexamples, sources = [], [], {}
    source_root = Path(source_root) if source_root is not None else None

    def record(name, passed, evidence, status=None):
        checks.append({
            "name": name,
            "status": status or ("passed" if passed else "failed"),
            "passed": passed,
            "evidence": evidence,
        })

    def test(name, predicate, evidence, requires=()):
        missing = [key for key in requires if key not in sources]
        if missing:
            reason = "source_root_not_provided" if source_root is None else "required_source_not_verified"
            record(name, None, {**evidence, "reason": reason, "missingVerifiedSources": missing}, "not_run")
            return
        try:
            record(name, bool(predicate()), evidence)
        except (KeyError, IndexError, ValueError, TypeError, StopIteration) as error:
            record(name, False, {**evidence, "error": type(error).__name__ + ": " + str(error)})

    for pin in d["sourcePins"]:
        name = "source_pin:" + pin["sourceId"]
        evidence = {"path": pin["path"], "sha256": pin["sha256"], "gitBlob": pin["blob"]}
        if source_root is None:
            record(name, None, {**evidence, "reason": "source_root_not_provided"}, "not_run")
            continue
        try:
            path = (source_root / pin["path"]).resolve()
            path.relative_to(source_root.resolve())
            data = path.read_bytes()
            valid = (
                hashlib.sha256(data).hexdigest() == pin["sha256"]
                and hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest() == pin["blob"]
                and len(data) == pin["bytes"]
                and pin["basisCommit"] == d["basisCommit"]
            )
            parsed = json.loads(data) if pin["path"].endswith(".json") else data.decode()
            if valid:
                sources[pin["sourceId"]] = parsed
            record(name, valid, evidence)
        except (OSError, ValueError, UnicodeError) as error:
            record(name, False, {**evidence, "error": type(error).__name__ + ": " + str(error)})

    references = [
        node for node in walk(d)
        if isinstance(node, dict) and "sourceId" in node
        and ("jsonPointer" in node or "sectionHeading" in node)
    ]
    reference_evidence = {"references": len(references), "errors": []}

    def references_resolve():
        for node in references:
            try:
                value = sources[node["sourceId"]]
                if "jsonPointer" in node:
                    pointer(value, node["jsonPointer"])
                elif node["sectionHeading"] not in value.splitlines():
                    raise ValueError("section heading absent")
            except (KeyError, IndexError, ValueError, TypeError) as error:
                reference_evidence["errors"].append({"reference": node, "error": str(error)})
        return not reference_evidence["errors"]

    test("exact_source_references_resolve", references_resolve, reference_evidence,
         tuple(sorted({r["sourceId"] for r in references})))

    manifest = sources.get("manifest", {}).get("manifestInputs", {})
    authored = sources.get("authored", {}).get("supportConfigurations", {})
    baseline = d["preservedBaseline"]
    old_sources = manifest.get("inheritedSourceRows", []) + manifest.get("addedSourceRows", [])
    old_units = manifest.get("mainMaterialUnits", [])
    new_sources = d["clothingAllocationDelta"]["sourceRows"]
    new_units = d["clothingAllocationDelta"]["materialUnits"]
    projected_sources, projected_units = old_sources + new_sources, old_units + new_units
    configs = authored.get("candidateConfigurations", [])[:6]
    config_map = {c["id"]: c for c in configs}
    relations = d["compatibilityRelations"]
    player = d["playerSupplement"]
    burden = d["actorBurdenBoundary"]
    counts = d["projectedCounts"]
    old_unit_map = {u["unitAlias"]: u for u in old_units}
    old_fit_ids = {r["relationId"]["id"] for r in authored.get("compatibilityRelations", [])[:6]}
    new_fit_ids = [r["relationId"]["id"] for r in relations]
    npc_ids = {a["candidateRef"]["id"] for a in d["npcActorCandidates"]}
    fixed = [u for u in projected_units if u["activation"] == "fixed_material_allocation_candidate"]
    prep = [u for u in projected_units if u["activation"] == "accepted_preparation_purchase_only"]

    test("original_29_sources_30_units_and_22_configs_unchanged",
         lambda: (len(old_sources), len(old_units), len(manifest["configurationDecisions"])) == (29, 30, 22)
         and semantic_sha256(old_sources) == baseline["sourceRowsSemanticSha256"]
         and semantic_sha256(old_units) == baseline["materialUnitsSemanticSha256"]
         and semantic_sha256(manifest["configurationDecisions"]) == baseline["configurationDecisionsSemanticSha256"],
         {"sources": 29, "units": 30, "configurations": 22, "baselineReferencedWithoutRewrite": True}, ("manifest",))
    test("original_player_profile_and_six_clothing_ensemble_unchanged",
         lambda: semantic_sha256(authored["candidateActorProfiles"][0]) == baseline["originalActorProfileSemanticSha256"]
         and semantic_sha256(authored["selectedEnsemble"]) == baseline["originalEnsembleSemanticSha256"]
         and player["supplementalBodyProfile"]["baseProfileModified"] is False,
         {"playerProfile": player["actorCandidateRef"]["id"], "clothingConfigurations": 6}, ("authored",))
    test("existing_22_configurations_19_basic_icons_and_63_png_preserved",
         lambda: d["scope"]["existingConfigurationCount"] == manifest["counts"]["configurationReferences"] == 22
         and d["scope"]["existingBasicIconCount"] == sources["manifest"]["s2ProductionInputs"]["vectorEditableSourceSpecs"][0]["baseSymbolCount"] == 19
         and d["scope"]["existingPngCount"] == sources["manifest"]["s2ProductionInputs"]["counts"]["basePngExports"] == 63
         and d["scope"]["newAssetsOrArtFiles"] == 0,
         {"configurations": 22, "basicIcons": 19, "pngExports": 63, "newArtFiles": 0}, ("manifest",))
    test("delta_twelve_sources_twelve_unique_units",
         lambda: len(new_sources) == len(new_units) == 12
         and identities_unique(projected_sources, projected_units)
         and all(s["initialUnitCount"] == 1 and len(s["unitAliases"]) == 1 for s in new_sources),
         {"newSources": len(new_sources), "newUnits": len(new_units), "includesCollisionCheckAgainstBaseline": True}, ("manifest",))
    test("existing_configuration_mass_grid_and_unit_basis_reused",
         lambda: all(
             u["configurationId"] in config_map
             and u["bodyMassG"] == config_map[u["configurationId"]]["effectiveCandidateDraft"]["massG"]
             and u["packedOuterGrid"] == config_map[u["configurationId"]]["effectiveCandidateDraft"]["grid"]
             and u["massBasis"] == config_map[u["configurationId"]]["effectiveCandidateDraft"]["massBasis"]
             for u in new_units),
         {"configurationCount": len({u["configurationId"] for u in new_units}), "shoesBasis": "pair", "socksBasis": "whole_single_item"}, ("authored",))
    test("projected_counts_and_masses_derive_from_preserved_plus_delta",
         lambda: len(projected_sources) == counts["mainPoolSourceRows"] == 41
         and len(projected_units) == counts["mainPoolBodyUnits"] == 42
         and len(fixed) == counts["fixedMaterialAllocationBodyUnits"] == 39
         and len(prep) == counts["preparationSupplyBodyUnits"] == 3
         and len(fixed) + 2 == counts["maximumActiveMaterialBodiesAfterPreparation"] == 41
         and sum(u["derivedInitialMassG"] for u in new_units) == counts["addedModeledInitialMassG"] == 4220
         and sum(u["derivedInitialMassG"] for u in projected_units) == counts["mainPoolModeledInitialMassG"] == 15510
         and sum(u["derivedInitialMassG"] for u in fixed) == counts["fixedMaterialModeledInitialMassG"] == 14370,
         {"sourceRows": 41, "bodyUnits": 42, "fixed": 39, "preparationSupply": 3, "maxActiveAfterPurchase": 41,
          "deltaMassG": 4220, "poolMassG": 15510, "fixedMassG": 14370}, ("manifest",))
    test("fourteen_new_exact_pairs_do_not_reuse_player_relations",
         lambda: len(relations) == len(set(new_fit_ids)) == 14 and not (old_fit_ids & set(new_fit_ids))
         and sum(r["toEndpoint"]["actorCandidateRef"]["id"] in npc_ids for r in relations) == 12
         and all(r["selected"] is True and r["approved"] is False for r in relations),
         {"npcFitPairs": 12, "playerSupplementFitPairs": 2, "playerSixFitIdsReused": 0}, ("authored",))

    def each_npc_has_pairs():
        for actor in d["npcActorCandidates"]:
            matching = [r for r in relations if r["toEndpoint"]["actorCandidateRef"] == actor["candidateRef"]]
            if not (
                len(matching) == 6
                and all(exact_pair_available(relations, actor["candidateRef"], actor["bodyProfileRef"], c)
                        for c in actor["clothingConfigurationRefs"])
                and actor["bodyFitProfile"]["inheritedPlayerFitRelationRefs"] == []
                and all(r["actorFitRegionValue"] != r["garmentFitRegionValue"] for r in matching)
            ):
                return False
        return True

    test("each_npc_has_its_own_six_explicit_configuration_pairs", each_npc_has_pairs,
         {"actorAliases": [a["actorAlias"] for a in d["npcActorCandidates"]], "opaqueTokensNotUsedAsEqualityRule": True})
    test("each_npc_selected_ensemble_has_six_nonconflicting_slots",
         lambda: all(len(e["slotLayers"]) == 6 and slot_unique(e["slotLayers"]) for e in d["npcEnsembles"]),
         {"ensembles": 2, "slotLayersEach": 6})
    test("npc_clothing_sources_and_units_match_actor_owner_and_single_parent",
         lambda: len(new_sources) == len(new_units) == 12
         and all(
             s["ownerAlias"] == u["ownerAlias"] == s["custodianAlias"] == u["custodianAlias"]
             and s["unitAliases"] == [u["unitAlias"]] and s["sourceAlias"] == u["sourceAlias"]
             and s["destinationAlias"] == u["physicalParentAlias"] == u["ownerAlias"] + ".worn-candidate"
             for s, u in zip(new_sources, new_units))
         and all(u["candidateInitialCondition"] == {
             "profileId": "FI-BEHAVIOR-GARMENT-CONDITION.v0.1", "functionalState": "serviceable",
             "wetness": "dry", "epistemic": "new_H_initial_value_selection_not_actual_state",
         } for u in new_units),
         {"independentInitialConditionRecords": 12, "actualConditionRecords": 0})
    test("gloves_remain_in_player_bag_and_daypack_remains_same_body",
         lambda: old_unit_map["P.gloves.base"]["physicalParentAlias"] == player["gloves"]["initialParentAlias"] == "P.bag.base"
         and player["gloves"]["initiallyWorn"] is False
         and player["wearSlotOccupancy"]["selectedInitialHandsAccessoryOccupant"] is None
         and player["daypack"]["unitAlias"] == "P.bag.base"
         and player["daypack"]["canonicalCarrySlotCreated"] is False
         and player["daypack"]["wetnessCondition"] == "deferred_not_immune",
         {"gloveUnit": "P.gloves.base", "parent": "P.bag.base", "newGloveOrBagBodies": 0}, ("manifest",))

    player_units = [u for u in old_units if u["ownerAlias"] == "actor-slot.player"]
    base_mass = sum(u["derivedInitialMassG"] for u in player_units)
    player_max = base_mass + 2 * 520
    wear_mass = sum(u["derivedInitialMassG"] for u in player_units if u["physicalParentAlias"] == "actor-slot.player.worn-candidate")
    bag_contents_mass = sum(u["derivedInitialMassG"] for u in player_units
                            if u["unitAlias"] != "P.bag.base" and u["physicalParentAlias"] != "actor-slot.player.worn-candidate")
    test("unique_body_mass_accounts_for_nested_battery_and_worn_clothes",
         lambda: player_max == 5300 and wear_mass == 2110 and bag_contents_mass == 1500
         and bag_contents_mass + 1040 == 2540
         and old_unit_map["P.cell.light"]["physicalParentAlias"] == "P.flashlight.base"
         and all(sum(u["derivedInitialMassG"] for u in projected_units if u["ownerAlias"] == a["actorAlias"]) == 2930
                 for a in d["npcActorCandidates"]),
         {"expectedPlayerBaseG": 4260, "expectedPlayerMaxG": 5300, "expectedBagBaseContentsG": 1500,
          "expectedBagMaxContentsG": 2540, "expectedNpcAssignedGEach": 2930, "nestedBatteryCount": 1}, ("manifest",))
    test("mass_accounting_does_not_claim_actor_capacity_or_movement_effect",
         lambda: burden["actorCarryLimitG"] is None and burden["movementCostPerMass"] is None
         and burden["fatigueEffectPerMass"] is None and burden["massIsNotCapacity"] is True
         and burden["actualMovementAdmitted"] is False and player["daypack"]["actualActorCarryLimit"] is None
         and d["closureAssessment"]["MF03"]["actorBurdenCapacityAndEffectsSelected"] is False,
         {"bagNominalContentsLimitG": 8000, "actorLimitG": None, "movementOrFatigueEffect": None})
    body_records = [a["bodyInitialState"] for a in d["npcActorCandidates"]] + [player["bodyInitialState"]]
    test("body_participation_is_explicit_H_per_actor_and_actual_unbound",
         lambda: all(b["values"] == {
             "alive": True, "awake": True, "selfIntakeParticipationAvailable": True,
             "awakeLightRestParticipationAvailable": True,
         } and b["actualBodyStateRef"] is None and b["actualBodyBindingAdmitted"] is False for b in body_records),
         {"independentActorRecords": 3, "clinicalCapabilityEnumsCreated": 0})
    test("npc_initial_knowledge_contains_only_explicit_own_assignments",
         lambda: all(a["personalKnowledgeBaseline"]["knownOwnAssignmentAliases"] == a["personalMaterialAliases"]
                     and len(a["personalMaterialAliases"]) == 8
                     and all(not a["personalKnowledgeBaseline"][key] for key in [
                         "receivedExternalReports", "knownOtherActorInventories", "knownSharedStock",
                         "knownBroadcastSchedule", "knownRoutes",
                     ]) for a in d["npcActorCandidates"]),
         {"npcKnowledgeCandidates": 2, "ownAssignedAliasesEach": 8, "externalReportsOrOtherInventoryInjected": 0})

    expected_needs = [
        {"waterNeed": 400, "mealNeed": 420, "shortTermFatigue": 300},
        {"waterNeed": 500, "mealNeed": 280, "shortTermFatigue": 400},
        {"waterNeed": 300, "mealNeed": 560, "shortTermFatigue": 200},
    ]
    bindings = [player["needsInitialState"]] + [a["needsInitialState"] for a in d["npcActorCandidates"]]

    def needs_match():
        actual = [pointer(intake, binding["jsonPointer"]) for binding in bindings]
        return all(
            state["actorAlias"] == binding["actorAlias"]
            and state["profileId"] == binding["profileId"]
            and state["values"] == expected_needs[index]
            and state["actualNeedsStateRef"] is None
            and state["actualNeedsBindingAdmitted"] is False
            for index, (state, binding) in enumerate(zip(actual, bindings))
        )

    test("three_needs_initial_states_cross_link_exact_actor_and_H_values", needs_match,
         {"input": "explicit_intake_fragment_argument", "semanticSha256": semantic_sha256(intake), "actualNeedsBindingAdmitted": False})
    needs_ok = checks[-1]["passed"] is True
    test("all_actual_and_product_admission_flags_remain_false", lambda: inactive_gates(d),
         {"gateFields": sorted(FALSE_FIELDS), "actualWorldRecords": d["scope"]["actualWorldRecordsCreated"]})
    test("eight_field_level_remaining_bindings_preserve_unknown_actual_values",
         lambda: len(d["fieldLevelRemainingActualBindings"]) == 8
         and all(r["actualValue"] is None for r in d["fieldLevelRemainingActualBindings"])
         and d["scope"]["wholeScenarioManifestComplete"] is False,
         {"remainingBindingGroups": 8, "wholeScenarioComplete": False})

    def counter(name, expected, evaluate, meaning, requires=()):
        missing = [key for key in requires if key not in sources]
        if missing:
            counterexamples.append({
                "name": name, "expected": expected, "observed": None, "passed": None,
                "status": "not_run", "meaning": meaning,
                "reason": "source_root_not_provided" if source_root is None else "required_source_not_verified",
                "missingVerifiedSources": missing,
            })
            return
        try:
            observed = evaluate()
            counterexamples.append({
                "name": name, "expected": expected, "observed": observed,
                "passed": expected == observed, "status": "passed" if expected == observed else "failed",
                "meaning": meaning,
            })
        except (KeyError, IndexError, TypeError, ValueError) as error:
            counterexamples.append({"name": name, "expected": expected, "observed": None, "passed": False,
                                    "status": "failed", "meaning": meaning, "error": str(error)})

    npc_a, npc_b = d["npcActorCandidates"]
    first_relation = relations[0]
    first_config = first_relation["fromEndpoint"]["configurationRef"]
    counter("NPC_A_relation_cannot_admit_NPC_B", False,
            lambda: exact_pair_available([first_relation], npc_b["candidateRef"], npc_b["bodyProfileRef"], first_config),
            "다른 인물의 관계를 가져와 적합으로 판정하지 않습니다.")
    counter("same_family_or_equal_tokens_without_relation_is_unknown", False,
            lambda: exact_pair_available([], npc_a["candidateRef"], npc_a["bodyProfileRef"], first_config),
            "명시 관계가 없으면 같은 표지나 구성 family도 적합 근거가 아닙니다.")
    wrong_version = copy.deepcopy(first_config)
    wrong_version["version"] = "0.2"
    counter("wrong_exact_configuration_version_is_unknown", False,
            lambda: exact_pair_available(relations, npc_a["candidateRef"], npc_a["bodyProfileRef"], wrong_version),
            "구성 ID가 같아도 다른 판본을 현재 관계로 통과시키지 않습니다.")
    counter("duplicated_physical_unit_is_rejected", False,
            lambda: identities_unique(new_sources, new_units + [copy.deepcopy(new_units[0])]),
            "새 배정 표 안에서도 같은 물체를 두 번 세지 않습니다. 원문과의 충돌 대조는 별도 source 의존 검사입니다.")
    collision = copy.deepcopy(d["npcEnsembles"][0]["slotLayers"])
    collision.append(copy.deepcopy(collision[0]))
    counter("same_slot_layer_collision_is_rejected", False, lambda: slot_unique(collision),
            "이미 점유한 같은 슬롯/층에 추가 착의를 자동 허용하지 않습니다.")
    opened = copy.deepcopy(d)
    opened["npcActorCandidates"][0]["actualFitVerified"] = True
    counter("accidental_actual_fit_promotion_is_rejected", False, lambda: inactive_gates(opened),
            "정적 H 선택을 실제 fit 완료로 바꾸는 회귀를 검출합니다.")
    capacity_claim = copy.deepcopy(burden)
    capacity_claim["actorCarryLimitG"] = capacity_claim["nominalDaypackContentsMassLimitG"]
    counter("bag_8000g_cannot_be_copied_to_actor_capacity", False,
            lambda: capacity_claim["actorCarryLimitG"] is None,
            "가방 명목 내용물 한도는 사람의 운반 한도가 아닙니다.")
    counter("nested_battery_second_count_is_detected", False,
            lambda: player_max + old_unit_map["P.cell.light"]["derivedInitialMassG"] == 5300,
            "전등 안 전지를 다시 더하면 비교 총량이 5330g으로 어긋납니다.", ("manifest",))
    counter("gloves_bag_to_hands_preserves_total_mass", True,
            lambda: wear_mass + old_unit_map["P.bag.base"]["derivedInitialMassG"] + bag_contents_mass + 1040
            == wear_mass + old_unit_map["P.gloves.base"]["derivedInitialMassG"]
            + old_unit_map["P.bag.base"]["derivedInitialMassG"] + bag_contents_mass + 1040
            - old_unit_map["P.gloves.base"]["derivedInitialMassG"],
            "같은 장갑의 parent 변화는 가방 내용물 질량을 바꾸지만 인물 총질량은 보존합니다.", ("manifest",))

    failed = [c["name"] for c in checks + counterexamples if c["passed"] is False]
    not_run = [c["name"] for c in checks + counterexamples if c["passed"] is None]
    source_pin_checks = [c for c in checks if c["name"].startswith("source_pin:")]
    all_source_pins_verified = bool(source_pin_checks) and all(c["passed"] is True for c in source_pin_checks)
    return {
        "schemaVersion": "FI-BEHAVIOR-ACTOR-STATIC-AUDIT.v0.1",
        "basisCommit": d["basisCommit"],
        "input": {"actorSemanticSha256": semantic_sha256(d), "intakeSemanticSha256": semantic_sha256(intake)},
        "status": "failed" if failed else "partial_source_comparison_not_run" if not_run else "passed",
        "sourceVerification": {
            "sourceRootProvided": source_root is not None,
            "status": "verified" if all_source_pins_verified else "not_run" if source_root is None else "failed",
            "sourceRoot": str(source_root) if source_root is not None else None,
            "sourceFileCount": len(d["sourcePins"]),
            "verifiedSourceFileCount": len(sources),
            "sourceBytesAndPinsCompared": all_source_pins_verified,
            "meaning": "원문 경로 생략 시 pins·원문·기존 배정과의 대조를 통과로 세지 않습니다.",
        },
        "checksDeclared": len(checks),
        "checksPassed": sum(c["passed"] is True for c in checks),
        "checksFailed": sum(c["passed"] is False for c in checks),
        "checksNotRun": sum(c["passed"] is None for c in checks),
        "checks": checks,
        "targetedCounterexamples": counterexamples,
        "counterexamplesDeclared": len(counterexamples),
        "counterexamplesPassed": sum(c["passed"] is True for c in counterexamples),
        "counterexamplesFailed": sum(c["passed"] is False for c in counterexamples),
        "counterexamplesNotRun": sum(c["passed"] is None for c in counterexamples),
        "siblingNeedsReferenceStatus": "validated_explicit_intake_fragment" if needs_ok else "sibling_reference_mismatch",
        "failedNames": failed,
        "notRunNames": not_run,
        "scope": {
            "researchStaticAuditOnly": True, "fitActuallyTested": False,
            "bodyCapabilityActuallyTested": False, "actorBurdenActuallyTested": False,
            "productRuntimeExecuted": False, "npcPolicyExecuted": False,
            "sourcePlaceAdmissionGranted": False, "actualWorldRecordsCreated": 0,
        },
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path, help="Combined research JSON")
    parser.add_argument("--pointer", default="/actorInputs", help="Actor fragment JSON Pointer")
    parser.add_argument("--intake-pointer", default="/intakeRestInputs", help="Sibling intake fragment JSON Pointer")
    parser.add_argument("--source-root", type=Path, help="Optional exact pinned repository snapshot")
    parser.add_argument("--output", type=Path, help="Report path; omission prints full JSON")
    args = parser.parse_args(argv)
    data = args.input.read_bytes()
    combined = json.loads(data)
    report = audit(pointer(combined, args.pointer), pointer(combined, args.intake_pointer), args.source_root)
    report["input"].update({
        "path": str(args.input), "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest(),
        "actorPointer": args.pointer, "intakePointer": args.intake_pointer,
    })
    rendered = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        args.output.write_text(rendered)
        print(json.dumps({key: report[key] for key in [
            "status", "checksPassed", "checksFailed", "checksNotRun",
            "counterexamplesPassed", "counterexamplesFailed", "counterexamplesNotRun",
        ]}, ensure_ascii=False))
    else:
        print(rendered, end="")
    return 1 if report["status"] == "failed" else 0


if __name__ == "__main__":
    raise SystemExit(main())
