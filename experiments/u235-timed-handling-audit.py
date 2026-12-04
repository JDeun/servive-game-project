#!/usr/bin/env python3
"""Reproduce U235 bounded handling/placement comparisons and immutable artifacts."""
from __future__ import annotations

import argparse
from collections import Counter
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import platform

from u235_timed_handling import (
    ASSET_ROWS, BASIS, ContractError, arrangement, build_contract, encoded, masses,
    public_admission, read_inputs, same, transact, validate_contract, validate_state,
)

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = ROOT / "docs/research-data/u235-timed-handling-and-placement-v0.1-2026-12-04.json"
REPORT = ROOT / "docs/research-data/u235-timed-handling-audit-v0.1-2026-12-04.json"


def fresh(c, cc, source=500, destination=550):
    run_id = "fixture:U235-handling"
    def snapshot(config):
        p = next(p for p in cc["profiles"] if p["configurationId"] == config)
        condition = {}
        if p["endpoint"] is not None:
            condition["closure"] = {"position": "closed", "mechanism": "operable"}
            if p["endpoint"]["originSealValues"]:
                condition["closure"]["originSeal"] = "intact"
        return {"configurationId": config, "functionalState": {role: "serviceable" for role in p["roleKeys"]}, "condition": condition}
    configs = {r["assetId"]: r["original"]["config"] for r in c["fixtureConfigurations"]}
    graph = {"fixtureRun": run_id, "assets": []}
    placements = {}
    positions = {"source": (0, 0), "destination": (1, 0), "kit": (2, 0), "ration": (4, 0)}
    for asset_id, _ in ASSET_ROWS:
        parent = None if asset_id == "bag" else {"assetId": "kit" if asset_id in ["shears", "roll"] else "bag", "endpoint": "contents"}
        graph["assets"].append({"id": asset_id, "run": run_id, "parent": parent, "snapshot": snapshot(configs[asset_id])})
        if asset_id == "bag":
            placements[asset_id] = {"space": "bag_anchor", "x": None, "y": None, "rotated": False}
        elif asset_id in ["shears", "roll"]:
            placements[asset_id] = {"space": "kit_contents", "x": 0 if asset_id == "shears" else 1, "y": 0, "rotated": False}
        else:
            x, y = positions[asset_id]
            placements[asset_id] = {"space": "bag_contents", "x": x, "y": y, "rotated": False}
    def vessel(role, amount, capacity):
        return {"run": run_id, "assetId": role, "lotId": "fixture:lot:" + role, "sourceId": "fixture:origin:A",
                "quality": "fixture:unassessed-A", "kind": "fictional_water_A", "unit": "ml",
                "amountMl": amount, "capacityMl": capacity, "revision": 0}
    return {"water": {"fixtureRun": run_id, "actor": "fixture:actor", "graph": graph,
                      "vessels": {"source": vessel("source", source, 500), "destination": vessel("destination", destination, 750)},
                      "contexts": {r: {"physicalReach": "reachable", "socialPermission": "granted"} for r in ["source", "destination"]},
                      "workArrangement": "blocked", "interrupted": False,
                      "elapsedAttemptMinutes": 0, "job": None, "requests": {}, "effects": []},
            "placements": placements, "owners": {a: "fixture:owner:original" for a, _ in ASSET_ROWS},
            "handlingContexts": {a: {"physicalReach": "reachable", "socialPermission": "granted"} for a, _ in ASSET_ROWS},
            "surfaceContext": {"physicalReach": "reachable", "socialPermission": "granted"},
            "actorHandling": "ready", "rationContentG": 280, "elapsedAttemptMinutes": 0, "requests": {}}


def asset(s, name):
    return next(a for a in s["water"]["graph"]["assets"] if a["id"] == name)


def authored_position(s, name, position):
    closure = asset(s, name)["snapshot"]["condition"]["closure"]
    closure["position"] = position
    if "originSeal" in closure and position != "closed":
        closure["originSeal"] = "breached"


def authored_placement(s, name, space, x=None, y=None, rotated=False):
    """Fixture setup/external state change only; never a player relocation API."""
    s["placements"][name] = {"space": space, "x": x, "y": y, "rotated": rotated}
    parent = {"bag_contents": "bag", "kit_contents": "kit"}.get(space)
    asset(s, name)["parent"] = None if parent is None else {"assetId": parent, "endpoint": "contents"}


def handle(s, request_id, target="bag", op="open_manual", source="bag_contents", x=0, y=0, rotated=False):
    cmd = {"domain": "handling", "run": s["water"]["fixtureRun"], "requestId": request_id,
           "op": op, "targetRef": "observed:" + target}
    if op == "withdraw_to_surface":
        cmd.update(sourceRef="observed:" + source, destination={"space": "work_surface", "x": x, "y": y, "rotated": rotated})
    return cmd


def water_command(s, request_id, op="advance", units=2):
    cmd = {"domain": "water", "run": s["water"]["fixtureRun"], "requestId": request_id, "op": op}
    if op == "start":
        cmd.update(sourceRef="observed:source", destinationRef="observed:destination", units=units)
    return cmd


def run():
    c = build_contract(ROOT)
    inputs, _ = read_inputs(ROOT)
    cc, wc = inputs["u233"], inputs["u234"]
    checks, examples = [], {}
    def check(name, result):
        if not result:
            raise AssertionError(name)
        checks.append({"id": name, "passed": True})
    def rejects(name, operation, code):
        try:
            operation()
        except ContractError as exc:
            check(name, exc.code == code)
        else:
            raise AssertionError(name + ": accepted")
    def tx(s, cmd, fault=None):
        return transact(c, cc, wc, s, cmd, fault)
    def h(s, request_id, target="bag", op="open_manual", **kw):
        return tx(s, handle(s, request_id, target, op, **kw))[0]
    def w(s, request_id, op="advance", units=2):
        return tx(s, water_command(s, request_id, op, units))[0]
    def ready():
        s = fresh(c, cc)
        for cmd in [handle(s, "open-bag"), handle(s, "withdraw-source", "source", "withdraw_to_surface"),
                    handle(s, "withdraw-destination", "destination", "withdraw_to_surface", x=1),
                    handle(s, "open-source", "source"), handle(s, "open-destination", "destination")]:
            s = tx(s, cmd)[0]
        return s
    def summary(s):
        j = s["water"]["job"]
        return {"minutes": s["elapsedAttemptMinutes"], "waterMinutes": s["water"]["elapsedAttemptMinutes"],
                "sourceMl": s["water"]["vessels"]["source"]["amountMl"], "destinationMl": s["water"]["vessels"]["destination"]["amountMl"],
                "bagContentsG": masses(c, s)["bagContentsG"], "totalMassG": masses(c, s)["totalG"],
                "jobStatus": None if j is None else j["status"], "doneUnits": None if j is None else j["doneUnits"]}

    validate_contract(c, ROOT)
    check("nine_exact_source_pins", len(c["pins"]) == 9)
    refs = [r["source"] for r in c["fixtureConfigurations"] + c["timedClosures"]] + [r["source"] for r in c["spaces"].values() if "source" in r] + c["authoritySources"]
    for ref in refs:
        node = inputs[ref["key"]]
        for token in ref["pointer"].strip("/").split("/"):
            node = node[int(token)] if isinstance(node, list) else node[token]
    check("all_source_pointers_resolve", len(refs) == 21)
    check("all_23_operation_dispositions_preserved", Counter(r["disposition"] for r in c["preservation"]["originalOperations"]) == {"static_candidate": 7, "deferred": 13, "unsupported_selected_configuration": 3})
    check("historical_untimed_contract_not_rewritten", c["preservation"]["originalU234WholeChainMinutes"] is None and all(r["durationMinutes"] is None and not r["implemented"] for r in c["preservation"]["originalU234Prerequisites"]))
    check("five_endpoints_nine_timed_directions_are_new_H", len(c["timedClosures"]) == 9 and len({r["configurationId"] for r in c["timedClosures"]}) == 5 and all(r["attemptMinutes"] == 1 and r["timeEvidence"].startswith("new_U235_H") for r in c["timedClosures"]))
    check("inactive_approval_and_gate_boundaries", not any(c[k] for k in ["approved", "enabled", "spawnEnabled", "executionAllowed", "actualWorldRecords"]) and c["gates"] == wc["gates"])
    f = fresh(c, cc); validate_state(c, cc, wc, f)
    check("seven_asset_fixture_mass_counts_descendants_once", len(f["water"]["graph"]["assets"]) == 7 and masses(c, f)["totalG"] == 2290 and masses(c, f)["bagContentsG"] == 1640 and masses(c, f)["subtreeG"]["kit"] == 170)
    original = deepcopy(f); opened = h(f, "open-bag")
    check("closed_bag_exterior_opens_without_circular_access", asset(opened, "bag")["snapshot"]["condition"]["closure"]["position"] == "open" and opened["elapsedAttemptMinutes"] == 1)
    check("transaction_does_not_mutate_input_or_other_assets", same(f, original) and all(same(asset(f, a), asset(opened, a)) for a, _ in ASSET_ROWS if a != "bag"))

    for name in ["bag", "source", "destination", "kit", "ration"]:
        s = fresh(c, cc)
        if name != "bag": authored_position(s, "bag", "open")
        out, receipt = tx(s, handle(s, "open:" + name, name))
        check("selected_open_" + name, receipt["ownHandlingOutcome"] == "applied" and out["elapsedAttemptMinutes"] == 1 and asset(out, name)["snapshot"]["condition"]["closure"]["position"] == "open")
    for name in ["bag", "source", "destination", "kit"]:
        s = fresh(c, cc); authored_position(s, "bag", "open"); authored_position(s, name, "open")
        out, receipt = tx(s, handle(s, "close:" + name, name, "close_manual"))
        check("selected_close_" + name, receipt["ownHandlingOutcome"] == "applied" and out["elapsedAttemptMinutes"] == 1 and asset(out, name)["snapshot"]["condition"]["closure"]["position"] == "closed")
    s = fresh(c, cc); s["water"]["interrupted"] = True
    out = h(s, "interrupt-bag")
    check("interrupt_before_closure_commit_keeps_closed_and_paid_minute", same(asset(s, "bag"), asset(out, "bag")) and out["elapsedAttemptMinutes"] == 1)
    examples["opening_interrupted_before_commit"] = summary(out)
    s = fresh(c, cc); authored_position(s, "bag", "open"); authored_position(s, "source", "partial"); s["water"]["interrupted"] = True
    out = h(s, "interrupt-partial", "source")
    check("existing_partial_breached_seal_survives_interruption", same(asset(s, "source"), asset(out, "source")) and asset(out, "source")["snapshot"]["condition"]["closure"]["originSeal"] == "breached")
    out["water"]["interrupted"] = False
    completed = h(out, "finish-existing-partial", "source")
    check("partial_can_complete_with_one_new_attempt", asset(completed, "source")["snapshot"]["condition"]["closure"]["position"] == "open" and completed["elapsedAttemptMinutes"] == 2)
    closed = h(completed, "close-source", "source", "close_manual")
    check("close_does_not_restore_origin_seal", asset(closed, "source")["snapshot"]["condition"]["closure"] == {"position": "closed", "mechanism": "operable", "originSeal": "breached"})
    s = ready(); s["water"]["interrupted"] = True
    out = h(s, "interrupt-close", "source", "close_manual")
    check("interrupted_close_keeps_open_not_invented_partial_close", same(asset(s, "source"), asset(out, "source")) and out["elapsedAttemptMinutes"] == 6)
    s = fresh(c, cc); authored_position(s, "bag", "open"); authored_position(s, "ration", "open")
    out, receipt = tx(s, handle(s, "reclose-ration", "ration", "close_manual"))
    check("one_way_ration_reclose_statically_unsupported", receipt["admission"] == "rejected_not_selected" and same(s, out))
    s = fresh(c, cc); asset(s, "bag")["snapshot"]["functionalState"]["carry_support"] = "failed"
    out = h(s, "failed-carry-open")
    check("failed_carry_role_does_not_block_or_heal_closure", asset(out, "bag")["snapshot"]["condition"]["closure"]["position"] == "open" and asset(out, "bag")["snapshot"]["functionalState"]["carry_support"] == "failed")
    s = fresh(c, cc); authored_position(s, "bag", "open"); asset(s, "bag")["snapshot"]["condition"]["closure"]["mechanism"] = "jammed"
    moved = h(s, "open-jammed-withdraw", "source", "withdraw_to_surface")
    jammed = h(moved, "jammed-close", "bag", "close_manual")
    check("jammed_open_endpoint_allows_access_but_no_closure_motion", moved["placements"]["source"]["space"] == "work_surface" and asset(jammed, "bag")["snapshot"]["condition"]["closure"]["position"] == "open" and jammed["elapsedAttemptMinutes"] == 2)
    s = fresh(c, cc); s["handlingContexts"]["bag"]["socialPermission"] = "denied"
    out, receipt = tx(s, handle(s, "denied-open"))
    record = next(iter(out["requests"].values()))
    check("permission_failure_is_separate_from_physical_reach", record["privateReasons"] == ["authorized_policy_not_ready"] and receipt["ownHandlingOutcome"] == "not_completed")
    check("receipt_excludes_private_causes_mass_and_revisions", set(receipt) == {"admission", "ownHandlingOutcome", "ownWaterJobStatus"})

    kit = h(opened, "withdraw-kit", "kit", "withdraw_to_surface")
    check("closed_kit_moves_whole_subtree_and_outer_footprint", kit["placements"]["kit"]["space"] == "work_surface" and asset(kit, "kit")["snapshot"]["condition"]["closure"]["position"] == "closed" and all(same(asset(kit, a), asset(opened, a)) and same(kit["placements"][a], opened["placements"][a]) for a in ["shears", "roll"]) and masses(c, kit)["bagContentsG"] == 1470 and masses(c, kit)["totalG"] == 2290)
    blocked = h(kit, "full-destination", "source", "withdraw_to_surface")
    check("full_destination_keeps_old_location_prior_opening_and_time", same(blocked["placements"], kit["placements"]) and same(blocked["water"]["graph"], kit["water"]["graph"]) and blocked["elapsedAttemptMinutes"] == 3)
    examples["kit_occupies_surface_then_water_withdrawal_fails"] = summary(blocked)
    check("no_automatic_repacking_or_owner_change", same(blocked["owners"], f["owners"]) and same(blocked["placements"], kit["placements"]))
    s = h(opened, "closed-kit-child", "shears", "withdraw_to_surface", source="kit_contents")
    check("nested_child_requires_kit_and_bag_access", s["placements"]["shears"]["space"] == "kit_contents" and s["elapsedAttemptMinutes"] == 2)
    s = h(s, "open-kit", "kit"); asset(s, "shears")["snapshot"]["functionalState"]["cut_material"] = "failed"
    out = h(s, "withdraw-failed-shears", "shears", "withdraw_to_surface", source="kit_contents")
    check("failed_tool_can_be_withdrawn_without_repair_or_new_identity", asset(out, "shears")["parent"] is None and asset(out, "shears")["snapshot"]["functionalState"]["cut_material"] == "failed" and masses(c, out)["totalG"] == 2290 and masses(c, out)["subtreeG"]["kit"] == 70)
    command = handle(opened, "stale-space", "source", "withdraw_to_surface")
    check("public_admission_does_not_disclose_current_occupancy", public_admission(c, opened, command) == public_admission(c, kit, command) == "accepted")
    out, receipt = tx(kit, command)
    check("current_occupancy_rechecked_at_paid_boundary", receipt["ownHandlingOutcome"] == "not_completed" and out["elapsedAttemptMinutes"] == 3)
    s = deepcopy(opened); authored_placement(s, "source", "off_work")
    out = tx(s, handle(s, "stale-source", "source", "withdraw_to_surface"))[0]
    check("changed_source_placement_not_silently_retargeted", out["placements"]["source"]["space"] == "off_work" and next(iter(list(out["requests"].values())[1:]))["privateReasons"] == ["source_placement_changed"])
    s = deepcopy(opened); s["surfaceContext"]["physicalReach"] = "unreachable"
    out = h(s, "unreachable-surface", "source", "withdraw_to_surface")
    check("destination_reach_is_required_independent_of_fit", same(out["placements"], s["placements"]) and out["elapsedAttemptMinutes"] == 2)
    s = deepcopy(opened); s["actorHandling"] = "unselected"
    out = h(s, "unselected-handling", "source", "withdraw_to_surface")
    check("missing_handling_capacity_not_defaulted_to_ready", same(out["placements"], s["placements"]))
    s = h(opened, "rotated-source", "source", "withdraw_to_surface", rotated=True)
    out = h(s, "rotated-destination", "destination", "withdraw_to_surface", y=1, rotated=True)
    check("explicit_rotated_fit_preserves_other_placements", all(same(out["placements"][a], opened["placements"][a]) for a in ["bag", "kit", "shears", "roll", "ration"]) and out["placements"]["destination"] == {"space": "work_surface", "x": 0, "y": 1, "rotated": True})
    check("geometric_fit_alone_not_selected_water_slot_arrangement", arrangement(c, out) == "blocked")

    moved = h(opened, "move-once", "source", "withdraw_to_surface")
    retry, receipt = tx(moved, handle(moved, "move-once", "source", "withdraw_to_surface"))
    check("same_handling_request_has_no_second_time_or_effect", same(retry, moved) and receipt["ownHandlingOutcome"] == "applied")
    conflict, receipt = tx(moved, handle(moved, "move-once", "source", "withdraw_to_surface", x=1))
    check("same_id_different_destination_conflicts", same(conflict, moved) and receipt["admission"] == "request_conflict")
    conflict, receipt = tx(moved, water_command(moved, "move-once", "start"))
    check("handling_and_water_share_request_namespace", same(conflict, moved) and receipt["admission"] == "request_conflict")
    retry_state = deepcopy(blocked); authored_placement(retry_state, "kit", "off_work")
    retry = tx(retry_state, handle(retry_state, "full-destination", "source", "withdraw_to_surface"))[0]
    check("paid_failure_retry_remains_failed_after_space_clears", same(retry, retry_state))
    new = h(retry, "new-withdraw-attempt", "source", "withdraw_to_surface")
    check("new_request_can_use_newly_available_destination", new["placements"]["source"]["space"] == "work_surface" and new["elapsedAttemptMinutes"] == 4)
    for bad in [handle(f, "bad-coordinate", "source", "withdraw_to_surface", y=1),
                {**handle(f, "bool-coordinate", "source", "withdraw_to_surface"), "destination": {"space": "work_surface", "x": True, "y": 0, "rotated": False}},
                {**handle(f, "wrong-run"), "run": "fixture:another"},
                {**handle(f, "unknown-target"), "targetRef": "observed:another"}]:
        out, receipt = tx(f, bad)
        check("static_admission_" + bad["requestId"], same(out, f) and receipt["admission"] == "rejected_schema")
    for fault, cmd in [("after_placement", handle(opened, "move-fault", "source", "withdraw_to_surface")),
                       ("before_publish", handle(opened, "open-fault", "source"))]:
        before = deepcopy(opened)
        rejects("draft_fault_" + fault, lambda: tx(opened, cmd, fault), "INJECTED_SYSTEM_ERROR")
        check("input_unchanged_" + fault, same(before, opened))
        restored = tx(opened, cmd)[0]
        check("same_request_after_unpublished_fault_can_execute_" + fault, restored["elapsedAttemptMinutes"] == 2)

    ready_state = ready()
    check("five_real_prerequisites_cost_five_minutes", ready_state["elapsedAttemptMinutes"] == 5 and arrangement(c, ready_state) == "explicit_fixture_ready" and masses(c, ready_state)["bagContentsG"] == 470)
    normal = w(ready_state, "water-start", "start")
    for step in ["prepare", "unit-0", "unit-1", "verify"]: normal = w(normal, "water:" + step)
    check("normal_chain_200ml_costs_nine_selected_minutes", summary(normal) == {"minutes": 9, "waterMinutes": 4, "sourceMl": 300, "destinationMl": 750, "bagContentsG": 470, "totalMassG": 2290, "jobStatus": "completed", "doneUnits": 2})
    examples["normal_five_prerequisites_then_200ml"] = summary(normal)
    check("water_bridge_keeps_current_graph_placement_owner_and_lot_ids", same(normal["placements"], ready_state["placements"]) and same(normal["water"]["graph"], ready_state["water"]["graph"]) and same(normal["owners"], ready_state["owners"]) and all(normal["water"]["vessels"][r]["lotId"] == f["water"]["vessels"][r]["lotId"] for r in ["source", "destination"]))
    s = fresh(c, cc); s["water"]["workArrangement"] = "explicit_fixture_ready"
    out = w(w(s, "false-ready-start", "start"), "false-ready-prepare")
    check("caller_ready_flag_cannot_bypass_actual_placement", out["water"]["workArrangement"] == "blocked" and out["water"]["job"]["status"] == "paused" and out["water"]["job"]["doneUnits"] == 0)
    for cmd in [handle(out, "late-open-bag"), handle(out, "late-withdraw-source", "source", "withdraw_to_surface"),
                handle(out, "late-withdraw-destination", "destination", "withdraw_to_surface", x=1),
                handle(out, "late-open-source", "source"), handle(out, "late-open-destination", "destination")]:
        out = tx(out, cmd)[0]
    out = w(out, "late-resume", "resume")
    for step in ["prepare", "unit-0", "unit-1", "verify"]: out = w(out, "late:" + step)
    check("failed_preparation_then_real_prerequisites_preserves_paid_failure", out["elapsedAttemptMinutes"] == 10 and out["water"]["elapsedAttemptMinutes"] == 5 and out["water"]["job"]["status"] == "completed" and out["water"]["vessels"]["destination"]["amountMl"] == 750)
    retry, receipt = tx(out, water_command(out, "false-ready-prepare"))
    check("old_failed_preparation_retry_cannot_restart_finished_chain", same(retry, out) and receipt["ownWaterJobStatus"] == "completed")
    s = ready(); authored_placement(s, "destination", "off_work")
    out = w(w(s, "offwork-start", "start"), "offwork-prepare")
    check("root_elsewhere_is_not_the_work_surface", out["water"]["job"]["status"] == "paused" and out["elapsedAttemptMinutes"] == 6)
    s = ready(); authored_position(s, "destination", "closed")
    out = w(w(s, "closed-start", "start"), "closed-prepare")
    check("actual_placement_does_not_replace_endpoint_guard", arrangement(c, s) == "explicit_fixture_ready" and out["water"]["job"]["status"] == "paused")
    s = ready(); asset(s, "source")["snapshot"]["functionalState"]["contain_liquid"] = "failed"
    out = w(w(s, "failed-role-start", "start"), "failed-role-prepare")
    check("open_failed_vessel_still_fails_water_function_guard", out["water"]["job"]["status"] == "paused")
    first = w(w(w(ready(), "partial-start", "start"), "partial-prepare"), "partial-first-unit")
    s = deepcopy(first); authored_placement(s, "destination", "off_work")
    paused = w(s, "changed-placement-unit")
    check("placement_rechecked_after_each_committed_water_unit", paused["water"]["job"]["status"] == "paused" and paused["water"]["job"]["doneUnits"] == 1 and paused["water"]["vessels"]["source"]["amountMl"] == 400 and paused["elapsedAttemptMinutes"] == 8)
    examples["placement_changed_after_first_100ml"] = summary(paused)
    s = h(first, "paid-close-midwater", "destination", "close_manual")
    s = w(s, "closed-midwater-attempt")
    s = h(s, "paid-reopen", "destination")
    s = w(s, "resume-water", "resume")
    for step in ["reprepare", "last-unit", "reverify"]: s = w(s, "resume:" + step)
    check("paid_reopening_and_repreparation_preserve_first_unit", s["elapsedAttemptMinutes"] == 13 and s["water"]["elapsedAttemptMinutes"] == 6 and s["water"]["job"]["status"] == "completed" and s["water"]["vessels"]["destination"]["amountMl"] == 750)
    examples["closed_midwater_then_paid_reopened_and_resumed"] = summary(s)
    cancelled = w(first, "cancel-water", "cancel")
    check("cancel_keeps_openings_placements_first_water_and_time", cancelled["elapsedAttemptMinutes"] == first["elapsedAttemptMinutes"] and same(cancelled["placements"], first["placements"]) and same(cancelled["water"]["graph"], first["water"]["graph"]) and same(cancelled["water"]["vessels"], first["water"]["vessels"]))
    retry, receipt = tx(normal, water_command(normal, "water:unit-0"))
    check("old_water_request_returns_latest_status_without_reexecution", same(retry, normal) and receipt["ownWaterJobStatus"] == "completed")
    refused = w(paused, "refused-advance")
    authored_placement(refused, "destination", "work_surface", 1, 0)
    resumed = w(w(refused, "refused-resume", "resume"), "refused-reprepare")
    retry, receipt = tx(resumed, water_command(resumed, "refused-advance"))
    check("water_valid_rejection_remains_memoized_through_bridge", same(retry, resumed) and receipt["admission"] == "rejected_job_state")
    before = deepcopy(first)
    rejects("water_fault_discards_entire_outer_boundary", lambda: tx(first, water_command(first, "water-fault"), "after_source_debit"), "INJECTED_SYSTEM_ERROR")
    check("water_fault_keeps_prior_handling_water_and_time", same(before, first))
    restored = json.loads(encoded(first))
    continued = w(restored, "restore-next")
    direct = w(first, "restore-next")
    check("json_roundtrip_boundary_continues_same_fixture", same(continued, direct))

    invalid = deepcopy(f); invalid["placements"]["source"]["x"] = 1
    rejects("actual_overlap_not_repaired_by_packing_search", lambda: validate_state(c, cc, wc, invalid), "PLACEMENT_OVERLAP")
    invalid = deepcopy(f); invalid["placements"]["source"]["space"] = "work_surface"
    rejects("graph_and_placement_cannot_describe_two_locations", lambda: validate_state(c, cc, wc, invalid), "PLACEMENT_PARENT_MISMATCH")
    invalid = deepcopy(f); asset(invalid, "source")["run"] = "fixture:other"
    rejects("cross_run_asset_rejected", lambda: validate_state(c, cc, wc, invalid), "RUN_MISMATCH")
    invalid = deepcopy(normal); invalid["elapsedAttemptMinutes"] += 1
    rejects("total_clock_cannot_double_count_or_invent_interval", lambda: validate_state(c, cc, wc, invalid), "TIME_ACCOUNTING")
    invalid = deepcopy(opened); invalid["requests"].clear()
    rejects("deleting_handling_receipt_without_time_rejected", lambda: validate_state(c, cc, wc, invalid), "TIME_ACCOUNTING")
    invalid = deepcopy(normal); invalid["requests"] = {k: v for k, v in invalid["requests"].items() if json.loads(v["fingerprint"])["domain"] != "water"}
    rejects("unlinked_inner_water_ledger_rejected", lambda: validate_state(c, cc, wc, invalid), "WATER_REQUEST_LINK")
    invalid = deepcopy(c); invalid["timedClosures"][0]["attemptMinutes"] = 0
    rejects("unselected_free_opening_contract_rejected", lambda: validate_contract(invalid, ROOT), "CONTRACT_DRIFT")
    invalid = deepcopy(c); invalid["spaces"]["work_surface"]["grid"] = [3, 2]
    rejects("unselected_surface_expansion_rejected", lambda: validate_contract(invalid, ROOT), "CONTRACT_DRIFT")
    check("reconstruction_returns_independent_objects", same(c, build_contract(ROOT)))

    report = {"researchId": "U235", "basisCommit": BASIS, "checks": checks, "passed": len(checks), "total": len(checks),
              "contractSha256": hashlib.sha256(encoded(c)).hexdigest(), "contractBytes": len(encoded(c)),
              "counts": {"inputPins": len(c["pins"]), "sourcePointers": len(refs), "fixtureAssets": 7,
                         "preservedConfigurations": 13, "preservedOperations": 23, "closureEndpoints": 5,
                         "timedClosureDirections": 9, "actualWorldRecords": 0},
              "examples": examples, "approved": False, "enabled": False, "executionAllowed": False,
              "limitations": ["New one-minute handling H values and 2x2 fictional surface, not measured timings or final balance.",
                              "Seven-asset subset, not complete U231 attachment/loadout integration or general insertion/repacking.",
                              "One closure commit boundary; no sub-minute progress/new committed partial opening/verification stage.",
                              "Fixture-authored access, permission, actor ability and external changes; no full physical/observation model.",
                              "One actor/one U234 water job and in-memory request history; no scheduler, physiology, persistence, concurrency or arbitrary-state authenticity proof.",
                              "Total counts committed attempt intervals, including closing when executed. Normal nine-minute example excludes optional closing/restowing. No waiting/world time, external fixture-change duration or UI-click claim.",
                              "Fixed nominal geometry/capacity only; dynamic damage, equipment slots and arbitrary destinations deferred."],
              "nativeEnvironment": {"python": platform.python_version(), "comparisonExclusion": "Only this metadata block is excluded from report equality."}}
    return c, report


def main():
    parser = argparse.ArgumentParser(); parser.add_argument("--write-report", action="store_true")
    args = parser.parse_args()
    contract, report = run()
    if args.write_report:
        CONTRACT.write_bytes(encoded(contract)); REPORT.write_bytes(encoded(report))
    else:
        if CONTRACT.read_bytes() != encoded(contract): raise AssertionError("contract bytes differ")
        old, current = json.loads(REPORT.read_text()), deepcopy(report)
        old.pop("nativeEnvironment", None); current.pop("nativeEnvironment", None)
        if not same(old, current): raise AssertionError("report differs beyond environment metadata")
    print(json.dumps({k: report[k] for k in ["researchId", "passed", "total", "contractSha256", "counts", "examples"]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
