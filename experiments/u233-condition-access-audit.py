#!/usr/bin/env python3
"""Reproduce U233's inactive contract and bounded synthetic counterexamples."""
from __future__ import annotations

import argparse
from collections import Counter
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import platform
import tempfile

from u233_condition_access import (
    BASIS, DATA, PINS, ContractError, build_contract, encoded, preview_closure,
    review_access, review_function, same, validate_contract, validate_fixture_graph,
    validate_snapshot,
)

ROOT = Path(__file__).resolve().parents[1]
CONTRACT_PATH = ROOT / DATA / "u233-minimum-condition-and-access-contract-v0.1-2026-12-04.json"
REPORT_PATH = ROOT / DATA / "u233-condition-access-audit-v0.1-2026-12-04.json"


def run():
    c = build_contract(ROOT)
    by_definition = {p["definitionRef"]["id"]: p for p in c["profiles"]}
    checks = []

    def check(name, condition):
        if not condition:
            raise AssertionError(name)
        checks.append({"id": name, "passed": True})

    def rejects(name, operation, code):
        try:
            operation()
        except ContractError as exc:
            check(name, exc.code == code)
        else:
            raise AssertionError(name + ": unexpectedly accepted")

    def state(definition, position="closed", mechanism="operable", seal="intact"):
        # All values are explicitly authored fixture inputs, not initial defaults.
        p = by_definition[definition]
        condition = {}
        if p["wetness"]["status"] == "selected":
            condition["wetness"] = "dry"
        if p["endpoint"] is not None:
            condition["closure"] = {"position": position, "mechanism": mechanism}
            if p["endpoint"]["originSealValues"]:
                condition["closure"]["originSeal"] = seal
        return {"configurationId": p["configurationId"],
                "functionalState": {role: "serviceable" for role in p["roleKeys"]},
                "condition": condition}

    def graph(bag_position="open", kit_position="open"):
        run_id = "fixture:U233-nested"
        def row(name, definition, parent, position="closed"):
            return {"id": name, "run": run_id,
                    "parent": None if parent is None else {"assetId": parent, "endpoint": "contents"},
                    "snapshot": state(definition, position)}
        return {"fixtureRun": run_id, "assets": [
            row("bag", "carry-bag.daypack", None, bag_position),
            row("kit", "aid-kit.basic", "bag", kit_position),
            row("roll", "dressing.roll", "kit"),
            row("radio", "receiver.radio", "bag"),
        ]}

    def access(g, target="roll", purpose="manipulate_exterior", reach="reachable", permission="granted"):
        return review_access(c, g, target, purpose, {"physicalReach": reach, "socialPermission": permission})

    check("selected_configurations_cover_exact_thirteen", len(by_definition) == 13 and len(c["profiles"]) == 13)
    check("five_endpoints_three_wetness_selections_fourteen_roles", (
        sum(p["endpoint"] is not None for p in c["profiles"]) == 5
        and sum(p["wetness"]["status"] == "selected" for p in c["profiles"]) == 3
        and sum(len(p["roleKeys"]) for p in c["profiles"]) == 14))
    check("two_old_closure_fields_preserved_with_separate_candidates", len(c["fieldSelections"]) == 2 and all(
        x["original"]["status"] == "deferred_operation" for x in c["fieldSelections"]))
    dispositions = Counter(x["disposition"] for x in c["preservation"]["operations"])
    check("all_twenty_three_operation_dispositions_remain_inactive", dict(dispositions) == {
        "static_candidate": 7, "deferred": 13, "unsupported_selected_configuration": 3} and all(
        x["approved"] is False and x["enabled"] is False and x["executionAllowed"] is False
        for x in c["preservation"]["operations"]))
    check("no_actual_state_defaults_or_gate_advance", all(p["actualInitialState"] is None for p in c["profiles"])
          and c["actualWorldRecords"] == 0 and c["gates"]["P3"] == "blocked" and c["gates"]["U21"] == "frozen")
    docs = {key: json.loads((ROOT / DATA / name).read_text()) for key, name, _ in PINS}
    refs = []
    for p in c["profiles"]:
        refs.extend([p["configurationSource"], p["conditionRequirementSource"]])
    refs.extend(x["source"] for x in c["fieldSelections"] + c["ownershipMappings"])
    for ref in refs:
        value = docs[ref["key"]]
        for token in ref["pointer"].split("/")[1:]:
            value = value[int(token)] if isinstance(value, list) else value[token]
    check("all_thirty_four_exact_source_pointers_resolve", len(refs) == 34)
    for definition in by_definition:
        validate_snapshot(c, state(definition))
    check("all_thirteen_explicit_synthetic_state_shapes_valid", True)

    wet = state("bedding.blanket")
    wet["condition"]["wetness"] = "wet"
    check("wet_serviceable_blanket_remains_valid_without_effect_claim", review_function(c, wet, "cover_body") == {
        "role": "cover_body", "conditionReview": "ready_for_other_checks", "executionAllowed": False})
    wet["functionalState"]["cover_body"] = "failed"
    wet["condition"]["wetness"] = "dry"
    check("dry_does_not_restore_failed_function", review_function(c, wet, "cover_body")["conditionReview"] == "unavailable_for_this_role")
    limited = state("carry-bag.daypack")
    limited["functionalState"]["carry_support"] = "limited"
    check("limited_carry_support_has_no_generic_multiplier_or_admission", review_function(c, limited, "carry_support")["conditionReview"] == "selected_rule_required")
    check("other_bag_function_remains_independent", review_function(c, limited, "retain_contents")["conditionReview"] == "ready_for_other_checks")
    invalid = state("bedding.blanket"); del invalid["condition"]["wetness"]
    rejects("missing_authoritative_wetness_is_not_actor_ignorance", lambda: validate_snapshot(c, invalid), "CONDITION_KEYS")
    invalid = state("bedding.blanket"); invalid["functionalState"]["cover_body"] = "unknown"
    rejects("actor_unknown_is_not_authoritative_function_value", lambda: validate_snapshot(c, invalid), "FUNCTION_VALUE")
    invalid = state("battery.a"); invalid["condition"]["wetness"] = "dry"
    rejects("unselected_wetness_not_silently_defaulted_to_dry", lambda: validate_snapshot(c, invalid), "CONDITION_KEYS")
    invalid = state("receiver.radio"); invalid["energyBalance"] = 0
    rejects("energy_ledger_cannot_be_duplicated_in_condition_state", lambda: validate_snapshot(c, invalid), "SNAPSHOT_KEYS")
    invalid = state("receiver.radio"); invalid["functionalState"]["receive_electronics"] = True
    rejects("boolean_not_a_function_state", lambda: validate_snapshot(c, invalid), "FUNCTION_VALUE")
    invalid = state("water-container.bottle"); invalid["condition"]["closure"]["locked"] = False
    rejects("unselected_lock_flag_not_accepted_as_an_implicit_variant", lambda: validate_snapshot(c, invalid), "CLOSURE_KEYS")
    invalid = state("bottled-water.500ml", position="open", seal="intact")
    rejects("open_cannot_retain_intact_origin_seal", lambda: validate_snapshot(c, invalid), "SEAL_POSITION")
    invalid = state("first-aid-tool.shears"); invalid["condition"]["treatmentUses"] = 3
    rejects("condition_model_cannot_create_care_uses", lambda: validate_snapshot(c, invalid), "CONDITION_KEYS")
    rejects("unknown_role_is_not_automatically_supported", lambda: review_function(c, state("receiver.radio"), "transmit"), "ROLE_UNKNOWN")

    water = state("bottled-water.500ml")
    original_water = deepcopy(water)
    partial = preview_closure(c, water, "begin_open")
    check("opening_committed_boundary_breaches_seal_before_full_access", partial["snapshot"]["condition"]["closure"] == {
        "position": "partial", "mechanism": "operable", "originSeal": "breached"})
    cancelled = preview_closure(c, partial["snapshot"], "cancel")
    check("cancelling_preserves_partial_opening", same(cancelled["snapshot"], partial["snapshot"]))
    opened = preview_closure(c, partial["snapshot"], "finish_open")
    reclosed = preview_closure(c, opened["snapshot"], "close")
    check("reclosing_does_not_restore_original_seal", reclosed["snapshot"]["condition"]["closure"] == {
        "position": "closed", "mechanism": "operable", "originSeal": "breached"})
    check("preview_does_not_mutate_input_or_other_function_states", same(water, original_water)
          and same(reclosed["snapshot"]["functionalState"], water["functionalState"]) and reclosed["executionAllowed"] is False)
    reclosed_again = preview_closure(c, reclosed["snapshot"], "close")
    check("repeat_close_has_no_new_boundary", reclosed_again["status"] == "stage_not_applicable" and same(reclosed_again["snapshot"], reclosed["snapshot"]))
    ration = preview_closure(c, state("ready-food.dry-ration"), "begin_open")["snapshot"]
    rejected_close = preview_closure(c, ration, "close")
    check("one_way_food_package_cannot_reclose_or_restore_preservation", rejected_close["status"] == "one_way_reclose_unsupported" and same(rejected_close["snapshot"], ration))
    jammed = state("carry-bag.daypack", mechanism="jammed")
    check("jammed_endpoint_requires_other_selected_work", preview_closure(c, jammed, "begin_open")["status"] == "mechanism_blocked")
    check("device_compartment_not_invented", preview_closure(c, state("receiver.radio"), "begin_open")["status"] == "endpoint_not_selected")
    check("closure_review_round_trip_preserves_partial_fact", same(preview_closure(c, json.loads(encoded(partial["snapshot"])), "cancel")["snapshot"], partial["snapshot"]))

    closed_bag = graph(bag_position="closed")
    check("carrying_closed_target_does_not_require_its_own_opening", access(closed_bag, "bag")["physical"] == "pass")
    check("withdrawal_through_closed_ancestor_is_blocked", access(closed_bag)["privateReasons"] == ["endpoint_not_open:bag"])
    closed_kit = graph(kit_position="closed")
    check("withdrawal_through_closed_inner_kit_is_blocked", access(closed_kit)["privateReasons"] == ["endpoint_not_open:kit"])
    check("moving_closed_kit_does_not_require_opening_that_kit", access(closed_kit, "kit")["physical"] == "pass")
    check("reaching_target_contents_checks_target_endpoint", access(closed_kit, "kit", "reach_contents")["physical"] == "blocked")
    check("all_open_ancestors_only_pass_physical_review", access(graph())["physical"] == "pass" and access(graph())["executionAllowed"] is False)
    partial_graph = graph(bag_position="partial")
    check("partial_opening_not_full_contents_access", access(partial_graph)["physical"] == "blocked")
    jammed_open = graph(); jammed_open["assets"][0]["snapshot"]["condition"]["closure"]["mechanism"] = "jammed"
    check("jammed_open_aperture_not_treated_as_closed", access(jammed_open)["physical"] == "pass")
    check("structural_mass_query_needs_no_opening", access(closed_bag, purpose="structural_query")["physical"] == "handling_not_required")
    check("existing_power_flow_not_stopped_by_storage_closure", access(closed_bag, "radio", "continue_existing_power_mode")["physical"] == "handling_not_required")
    check("new_radio_manipulation_requires_access", access(closed_bag, "radio")["physical"] == "blocked")
    check("unselected_battery_compartment_is_unresolved_not_open", access(graph(), "radio", "reach_contents")["physical"] == "unresolved")
    denied = access(graph(), permission="denied")
    check("social_denial_does_not_make_open_path_physically_impossible", denied["physical"] == "pass" and denied["socialPermission"] == "denied" and denied["unauthorizedActionPolicy"] == "not_selected")
    check("permission_does_not_override_unreachable_root", access(graph(), reach="unreachable")["physical"] == "blocked")
    check("unknown_external_reach_does_not_pass", access(graph(), reach="unresolved")["physical"] == "unresolved")
    check("review_is_explicitly_private_and_never_executes", denied["audience"] == "research_internal_only" and denied["executionAllowed"] is False)
    before = graph(); saved = deepcopy(before); access(before)
    check("access_review_has_no_snapshot_side_effects", same(before, saved))
    invalid_graph = graph(); invalid_graph["assets"].append(deepcopy(invalid_graph["assets"][0]))
    rejects("duplicate_asset_identity_rejected", lambda: validate_fixture_graph(c, invalid_graph), "ASSET_ID")
    invalid_graph = graph(); invalid_graph["assets"][1]["run"] = "fixture:another-run"
    rejects("cross_run_parent_graph_rejected", lambda: validate_fixture_graph(c, invalid_graph), "RUN_MISMATCH")
    invalid_graph = graph(); invalid_graph["assets"][1]["parent"]["assetId"] = "missing"
    rejects("unknown_ancestor_rejected", lambda: validate_fixture_graph(c, invalid_graph), "PARENT_UNKNOWN")
    invalid_graph = graph(); invalid_graph["assets"][0]["parent"] = {"assetId": "bag", "endpoint": "contents"}
    rejects("cyclic_containment_rejected", lambda: validate_fixture_graph(c, invalid_graph), "PARENT_CYCLE")
    invalid_graph = graph(); invalid_graph["assets"][2]["parent"] = {"assetId": "radio", "endpoint": "contents"}
    rejects("unselected_device_compartment_not_a_parent_route", lambda: validate_fixture_graph(c, invalid_graph), "PARENT_ENDPOINT_UNSELECTED")
    invalid_graph = graph(); invalid_graph["assets"][1]["snapshot"] = state("water-container.bottle", "open")
    rejects("liquid_endpoint_cannot_contain_an_asset_child", lambda: validate_fixture_graph(c, invalid_graph), "PARENT_CONTENT_KIND")
    invalid_graph = graph(); invalid_graph["assets"][3]["parent"] = {"assetId": "kit", "endpoint": "contents"}
    rejects("exact_kit_does_not_accept_radio_as_a_child", lambda: validate_fixture_graph(c, invalid_graph), "KIT_CHILD_CONFIGURATION")
    invalid_graph = graph(); extra = deepcopy(invalid_graph["assets"][2]); extra["id"] = "another-roll"; invalid_graph["assets"].append(extra)
    rejects("exact_kit_does_not_duplicate_its_selected_child_slot", lambda: validate_fixture_graph(c, invalid_graph), "KIT_CHILD_DUPLICATE")
    rejects("invalid_target_type_uses_named_rejection", lambda: access(graph(), []), "TARGET_UNKNOWN")
    rejects("invalid_purpose_type_uses_named_rejection", lambda: access(graph(), purpose={}), "PURPOSE_UNKNOWN")
    for key in ["roleKeys", "functionalStateValues", "positions"]:
        # Mutate the returned object itself: a deepcopy would hide shared-global
        # alias bugs in build_contract's reconstruction baseline.
        alias_probe = build_contract(ROOT)
        target = alias_probe["profiles"][0]
        if key == "positions":
            target = target["endpoint"]
        target[key].append("invented_value")
        rejects("returned_" + key + "_cannot_mutate_reconstruction_baseline", lambda: validate_contract(alias_probe, ROOT), "CONTRACT_DRIFT")
    check("mutating_returned_contract_does_not_change_next_build", same(c, build_contract(ROOT)))
    for key in ["approved", "enabled", "executionAllowed", "spawnEnabled"]:
        mutated = deepcopy(c); mutated[key] = True
        rejects("contract_rejects_" + key + "_promotion", lambda: validate_contract(mutated, ROOT), "CONTRACT_DRIFT")
    mutated = deepcopy(c); mutated["profiles"].pop()
    rejects("contract_rejects_missing_configuration", lambda: validate_contract(mutated, ROOT), "CONTRACT_DRIFT")
    mutated = deepcopy(c); mutated["profiles"][0]["actualInitialState"] = state("bottled-water.500ml")
    rejects("contract_rejects_actual_default_state_injection", lambda: validate_contract(mutated, ROOT), "CONTRACT_DRIFT")
    with tempfile.TemporaryDirectory(prefix="u233-source-audit-") as tmp:
        path = Path(tmp) / DATA / PINS[0][1]
        path.parent.mkdir(parents=True)
        path.write_bytes((ROOT / DATA / PINS[0][1]).read_bytes() + b" ")
        rejects("changed_pinned_source_bytes_rejected", lambda: build_contract(tmp), "INPUT_HASH")
    check("builder_reproduces_identical_contract_bytes", encoded(c) == encoded(build_contract(ROOT)))
    return c, {
        "researchId": "U233", "basisCommit": BASIS,
        "scope": "static selection plus synthetic read-only snapshot and candidate-boundary comparisons; no product execution or human playtest",
        "checks": checks, "passed": len(checks), "total": len(checks),
        "contractSha256": hashlib.sha256(encoded(c)).hexdigest(), "contractBytes": len(encoded(c)),
        "counts": {"inputPins": len(PINS), "sourcePointers": len(refs), "configurations": 13, "roleBindings": 14,
                   "wetnessSelections": 3, "closureEndpoints": 5, "priorClosureFieldsWithCandidate": 2,
                   "unchangedOperationRows": 23, "actualWorldRecords": 0},
        "approved": False, "executionAllowed": False,
        "limitations": ["no gameplay, actual actor/asset/lot/world writer, relational integration, timing, costs, or product DB",
                        "no physical containment/capacity/geometry validation beyond the selected access fixture links",
                        "no actor-facing projection or observed paid failure; private causes must not feed live menus",
                        "partial values are authored comparisons, not selected task stages or time measurements",
                        "numeric effects, actual state selection, broader variants, final adoption and P3 remain pending"],
        "nativeEnvironment": {"python": platform.python_version(), "comparisonExclusion": "Only this block is excluded from cross-runtime report equality."},
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--write-report", action="store_true")
    args = parser.parse_args()
    contract, report = run()
    if args.write_report:
        CONTRACT_PATH.write_bytes(encoded(contract))
        REPORT_PATH.write_bytes(encoded(report))
    else:
        if CONTRACT_PATH.read_bytes() != encoded(contract):
            raise AssertionError("committed contract differs from exact reconstruction")
        old = json.loads(REPORT_PATH.read_text())
        actual = deepcopy(report)
        old.pop("nativeEnvironment", None); actual.pop("nativeEnvironment", None)
        if not same(old, actual):
            raise AssertionError("committed report differs beyond environment metadata")
    print(json.dumps({"researchId": "U233", "passed": report["passed"], "total": report["total"],
                      "contractSha256": report["contractSha256"], "counts": report["counts"]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
