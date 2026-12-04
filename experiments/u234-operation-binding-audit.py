#!/usr/bin/env python3
"""Bounded U234 comparisons, original U213 reproduction and artifact audit."""
from __future__ import annotations

import argparse
from collections import Counter
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import platform
import subprocess

from u233_condition_access import preview_closure
from u234_operation_binding import (
    BASIS, ContractError, DEST_CONFIG, SOURCE_CONFIG, build_contract, encoded,
    public_admission, public_view, read_inputs, same, transact, validate_contract,
    validate_state,
)

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = ROOT / "docs/research-data/u234-minimum-operation-binding-v0.1-2026-12-04.json"
REPORT = ROOT / "docs/research-data/u234-operation-binding-audit-v0.1-2026-12-04.json"


def run():
    c = build_contract(ROOT)
    inputs, _ = read_inputs(ROOT)
    cc = inputs["u233"]
    checks, examples = [], {}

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
            raise AssertionError(name + ": accepted")

    def snapshot(config, position="open"):
        p = next(p for p in cc["profiles"] if p["configurationId"] == config)
        closure = {"position": position, "mechanism": "operable"}
        if p["endpoint"]["originSealValues"]:
            closure["originSeal"] = "breached"
        return {"configurationId": config, "functionalState": {r: "serviceable" for r in p["roleKeys"]}, "condition": {"closure": closure}}

    def fresh(source=500, destination=550):
        run_id = "fixture:U234-water"
        graph = {"fixtureRun": run_id, "assets": [
            {"id": "bag", "run": run_id, "parent": None, "snapshot": snapshot("U231.daypack.A.v1")},
            {"id": "source", "run": run_id, "parent": {"assetId": "bag", "endpoint": "contents"}, "snapshot": snapshot(SOURCE_CONFIG)},
            {"id": "destination", "run": run_id, "parent": None, "snapshot": snapshot(DEST_CONFIG)},
        ]}
        def vessel(role, amount, capacity):
            return {"run": run_id, "assetId": role, "lotId": "fixture:lot:" + role, "sourceId": "fixture:origin:A",
                    "quality": "fixture:unassessed-A", "kind": "fictional_water_A", "unit": "ml",
                    "amountMl": amount, "capacityMl": capacity, "revision": 0}
        return {"fixtureRun": run_id, "actor": "fixture:actor", "graph": graph,
                "vessels": {"source": vessel("source", source, 500), "destination": vessel("destination", destination, 750)},
                "contexts": {r: {"physicalReach": "reachable", "socialPermission": "granted"} for r in ["source", "destination"]},
                "workArrangement": "explicit_fixture_ready", "interrupted": False,
                "elapsedAttemptMinutes": 0, "job": None, "requests": {}, "effects": []}

    def command(s, request_id, op="advance", units=2):
        r = {"run": s["fixtureRun"], "requestId": request_id, "op": op}
        if op == "start":
            r.update(sourceRef="observed:source", destinationRef="observed:destination", units=units)
        return r

    def step(s, request_id, op="advance", units=2, fault=None):
        return transact(c, cc, s, command(s, request_id, op, units), fault)[0]

    def prepared(s=None, units=2):
        return step(step(fresh() if s is None else s, "start", "start", units), "prepare")

    def one_done(s=None):
        return step(prepared(s), "work-0")

    def summary(s):
        return {"from": s["vessels"]["source"]["amountMl"], "to": s["vessels"]["destination"]["amountMl"],
                "minutes": s["elapsedAttemptMinutes"], "done": s["job"]["doneUnits"], "status": s["job"]["status"], "phase": s["job"]["phase"]}

    def set_closure(s, asset, value):
        row = next(a for a in s["graph"]["assets"] if a["id"] == asset)
        row["snapshot"]["condition"]["closure"]["position"] = value
        for v in s["vessels"].values():
            if v["assetId"] == asset:
                v["revision"] += 1

    # Original U213 executes unchanged, and its stored five water cases are the
    # historical oracle only for situations without new mid-work state changes.
    upstream = subprocess.run(["node", "experiments/u213-functional-contract-review-lab.mjs", "--check"],
                              cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    check("original_u213_native_reproduction", upstream == "32/32 cases; 144 conservation comparisons; byte-identical.")
    old = {r["id"]: r["expected"] for r in inputs["u213"]["validation"]["results"] if r["id"].startswith("W")}
    complete = step(step(one_done(), "work-1"), "verify")
    full = fresh(destination=650); full = step(one_done(full), "work-1")
    incompatible = fresh(); incompatible["vessels"]["destination"]["quality"] = "fixture:other-quality"
    incompatible = prepared(incompatible)
    inaccessible = fresh(); set_closure(inaccessible, "source", "closed"); inaccessible = prepared(inaccessible)
    interrupted = one_done(); interrupted["interrupted"] = True; interrupted = step(interrupted, "work-1")
    for name, s, stop in [("W01", complete, "completed"), ("W02", full, "work_blocked"),
                          ("W03", incompatible, "prepare_blocked"), ("W04", inaccessible, "prepare_blocked"),
                          ("W05", interrupted, "interrupted")]:
        result = summary(s)
        scalar = {k: result[k] for k in ["from", "to", "minutes", "done"]}
        scalar.update(occupied=result["to"], stop=stop, unit="ml")
        check("historical_water_" + name + "_exact_outcome", same(scalar, old[name]))
    examples["normal_200ml_water_subtask"] = summary(complete)
    check("all_23_original_dispositions_and_flags_unchanged", [b["original"] for b in c["bindings"]] == inputs["u232"]["operations"]
          and Counter(b["original"]["disposition"] for b in c["bindings"]) == {"static_candidate": 7, "deferred": 13, "unsupported_selected_configuration": 3})
    check("source_and_destination_are_one_binding", [b["id"] for b in c["bindings"] if b["bindingGroup"] == "U234-water-A"] == ["U234-B01", "U234-B20"])
    check("unselected_prerequisite_costs_are_not_zero", c["wholeChainDurationMinutes"] is None and all(
        p["durationMinutes"] is None and p["implemented"] is False for p in c["chainPrerequisites"]))
    refs = c["authoritySources"] + [c["water"]["source"]]
    for b in c["bindings"]:
        refs.extend([b["source"], b["conditionSource"]])
    for ref in refs:
        value = inputs[ref["key"]]
        for token in ref["pointer"].split("/")[1:]:
            value = value[int(token)] if isinstance(value, list) else value[token]
    check("all_52_binding_and_authority_pointers_resolve", len(refs) == 52)

    for target in ["source", "destination", "bag"]:
        s = fresh(); set_closure(s, target, "closed")
        p = prepared(s)
        check("closed_" + target + "_fails_after_prepare_without_automatic_opening", p["elapsedAttemptMinutes"] == 1 and p["job"]["doneUnits"] == 0 and p["job"]["status"] == "paused"
              and same(p["graph"], s["graph"]))
    a, b = fresh(), fresh(); set_closure(b, "source", "closed")
    cmd = command(a, "public-start", "start")
    check("same_public_view_same_admission_despite_hidden_closure", same(public_view(a), public_view(b)) and public_admission(public_view(a), cmd) == public_admission(public_view(b), cmd) == "accepted")
    a, ar = transact(c, cc, a, cmd); b, br = transact(c, cc, b, cmd)
    check("start_receipt_contains_no_private_access_reason", same(ar, br) and set(ar) == {"admission", "ownJobStatus"})
    wrong = command(fresh(), "bad", "start"); wrong["units"] = True
    bad, receipt = transact(c, cc, fresh(), wrong)
    check("invalid_public_request_spends_no_attempt_time", receipt["admission"] == "rejected_schema" and same(bad, fresh()))
    s = fresh(); s["workArrangement"] = "unselected"
    check("missing_work_placement_is_not_implicitly_ready", prepared(s)["job"]["status"] == "paused")

    for target in ["source", "destination", "bag"]:
        s = one_done(); set_closure(s, target, "closed"); stopped = step(s, "work-1")
        check("recheck_" + target + "_before_second_unit", summary(stopped) == {"from": 400, "to": 650, "minutes": 3, "done": 1, "status": "paused", "phase": "work"})
    s = one_done(); s["contexts"]["destination"]["socialPermission"] = "denied"
    check("permission_withdrawal_preserves_prior_transfer", summary(step(s, "work-1"))["done"] == 1 and step(s, "work-1")["elapsedAttemptMinutes"] == 3)
    for state_value in ["limited", "failed"]:
        s = one_done(); s["graph"]["assets"][2]["snapshot"]["functionalState"]["contain_liquid"] = state_value
        check("destination_" + state_value + "_requires_new_selected_rule", step(s, "work-1")["job"]["doneUnits"] == 1)
    for field, value in [("quality", "fixture:changed-quality"), ("sourceId", "fixture:other-source"), ("lotId", "fixture:replacement-lot")]:
        s = one_done(); s["vessels"]["source"][field] = value; s["vessels"]["source"]["revision"] += 1
        after = step(s, "work-1")
        check("midwork_" + field + "_change_cannot_rebind_or_reset", after["job"]["doneUnits"] == 1 and after["vessels"]["source"]["amountMl"] == 400
              and "bound_identity_or_lineage_changed" in after["job"]["privateReasons"])
    s = one_done(); s["vessels"]["source"]["revision"] += 5
    after = step(s, "work-1")
    check("revision_change_rechecks_current_state_without_public_stale_oracle", after["job"]["doneUnits"] == 2 and after["job"]["reviewedRevisions"]["source"] == 6)
    s = one_done(); s["vessels"]["source"]["assetId"] = "replacement-source"; s["graph"]["assets"][1]["id"] = "replacement-source"
    check("same_configuration_different_asset_not_same_bound_endpoint", step(s, "work-1")["job"]["doneUnits"] == 1)
    s = fresh(); s["vessels"]["source"]["run"] = "fixture:other-run"
    rejects("cross_run_lot_is_integrity_error", lambda: validate_state(c, cc, s), "LOT_RUN")
    s = fresh(); s["vessels"]["source"]["amountMl"] = 500.0
    rejects("fractional_or_float_quantity_not_integer_ml", lambda: validate_state(c, cc, s), "INTEGER")

    s = one_done(); set_closure(s, "destination", "closed"); paused = step(s, "work-1")
    set_closure(paused, "destination", "open")
    retried, result = transact(c, cc, paused, command(paused, "work-1"))
    check("retry_failed_attempt_does_not_become_success_after_repair", same(retried, paused) and result["ownJobStatus"] == "paused")
    reentry = step(paused, "resume", "resume")
    check("resume_control_does_not_move_water_or_reset_done_units", reentry["job"]["doneUnits"] == 1 and reentry["job"]["phase"] == "prepare" and reentry["elapsedAttemptMinutes"] == 3)
    resumed = step(step(step(reentry, "reprepare"), "remaining-work"), "verify")
    examples["closed_after_first_unit_then_reentered"] = summary(resumed)
    check("new_H_reprepare_cost_and_only_remaining_unit", summary(resumed) == {"from": 300, "to": 750, "minutes": 6, "done": 2, "status": "completed", "phase": "done"} and len(resumed["effects"]) == 2)
    for request_id in ["start", "remaining-work", "verify"]:
        cmd = command(resumed, request_id, "start" if request_id == "start" else "advance")
        replayed, receipt = transact(c, cc, resumed, cmd)
        check("retry_" + request_id + "_returns_latest_own_receipt_only", same(replayed, resumed) and receipt["ownJobStatus"] == "completed")
    conflict = command(resumed, "start", "start", units=1)
    after, receipt = transact(c, cc, resumed, conflict)
    check("same_request_different_payload_conflicts_without_effect", receipt["admission"] == "request_conflict" and same(after, resumed))

    before_verify = step(one_done(), "work-1")
    cancelled = step(before_verify, "cancel", "cancel")
    check("cancel_before_verification_keeps_water_and_no_verify_interval", cancelled["elapsedAttemptMinutes"] == 3 and cancelled["job"]["doneUnits"] == 2 and cancelled["vessels"]["destination"]["amountMl"] == 750)
    during_verify = deepcopy(before_verify); during_verify["interrupted"] = True
    interrupted_verify = step(during_verify, "verify")
    check("interruption_after_verify_interval_keeps_that_attempt_time", interrupted_verify["elapsedAttemptMinutes"] == 4 and interrupted_verify["job"]["status"] == "paused" and interrupted_verify["job"]["doneUnits"] == 2)
    interrupted_verify["interrupted"] = False
    verify_again = step(step(interrupted_verify, "resume-verify", "resume"), "verify-again")
    check("verification_retry_never_repeats_water_or_preparation", verify_again["elapsedAttemptMinutes"] == 5 and len(verify_again["effects"]) == 2 and verify_again["job"]["status"] == "completed")
    examples["verification_interrupted_then_retried"] = summary(verify_again)
    original = one_done()
    for fault in ["after_source_debit", "before_publish"]:
        saved = deepcopy(original)
        rejects("atomic_boundary_rollback_" + fault, lambda: step(original, "work-1", fault=fault), "INJECTED_SYSTEM_ERROR")
        check("prior_partial_state_preserved_" + fault, same(original, saved) and len(original["effects"]) == 1 and original["elapsedAttemptMinutes"] == 2)
    check("successful_retry_after_system_fault_applies_once", step(original, "work-1")["job"]["doneUnits"] == 2)
    restored = json.loads(encoded(resumed))
    replayed, _ = transact(c, cc, restored, command(restored, "start", "start"))
    check("json_fixture_round_trip_retains_request_identity", same(restored, replayed))

    for field, value, code in [("effects", [], "EFFECT_PROGRESS_MISMATCH"),
                               ("job_id", "fixture:job:replaced", "JOB_IDENTITY"),
                               ("binding", None, "BINDING_REQUIRED")]:
        corrupted = one_done()
        if field == "effects":
            corrupted["effects"] = value
        else:
            corrupted["job"]["id" if field == "job_id" else "binding"] = value
        rejects("partial_progress_rejects_corrupt_" + field, lambda: validate_state(c, cc, corrupted), code)
    corrupt_binding = one_done(); corrupt_binding["job"]["binding"]["source"]["quality"] = None
    rejects("binding_fields_require_explicit_typed_identity", lambda: validate_state(c, cc, corrupt_binding), "BINDING_VALUE")
    p = one_done(); p["interrupted"] = True; p = step(p, "interrupted-work")
    refused_command = command(p, "not-running")
    refused, refusal = transact(c, cc, p, refused_command)
    check("valid_rejection_records_request_without_world_effect", refusal["admission"] == "rejected_job_state"
          and refused["elapsedAttemptMinutes"] == p["elapsedAttemptMinutes"] and same(refused["vessels"], p["vessels"])
          and len(refused["requests"]) == len(p["requests"]) + 1)
    refused["interrupted"] = False
    runnable = step(step(refused, "resume-after-refusal", "resume"), "prepare-after-refusal")
    retry, receipt = transact(c, cc, runnable, refused_command)
    check("rejected_request_never_executes_after_job_becomes_runnable", receipt["admission"] == "rejected_job_state" and same(retry, runnable))
    check("new_request_can_attempt_remaining_unit_after_old_rejection", step(runnable, "new-valid-attempt")["job"]["doneUnits"] == 2)

    sealed = snapshot(SOURCE_CONFIG, "closed"); sealed["condition"]["closure"]["originSeal"] = "intact"
    partial = preview_closure(cc, sealed, "begin_open")["snapshot"]
    cancelled = preview_closure(cc, partial, "cancel")["snapshot"]
    check("prior_u233_partial_opening_survives_cancel_without_quantity_or_time", same(partial, cancelled) and cancelled["condition"]["closure"]["originSeal"] == "breached"
          and "elapsedAttemptMinutes" not in cancelled and "vessels" not in cancelled)
    mutated = deepcopy(c); mutated["water"]["workUnit"]["amount"] = 50
    rejects("unselected_subunit_rate_rejected", lambda: validate_contract(mutated, ROOT), "CONTRACT_DRIFT")
    mutated = deepcopy(c); mutated["chainPrerequisites"][0]["durationMinutes"] = 0
    rejects("unknown_opening_cost_cannot_become_free", lambda: validate_contract(mutated, ROOT), "CONTRACT_DRIFT")
    check("reconstructed_contract_bytes_identical", same(c, build_contract(ROOT)))
    return c, {"researchId": "U234", "basisCommit": BASIS, "checks": checks, "passed": len(checks), "total": len(checks),
               "contractSha256": hashlib.sha256(encoded(c)).hexdigest(), "contractBytes": len(encoded(c)),
               "counts": {"inputPins": len(c["pins"]), "sourcePointers": len(refs), "preservedOperations": 23, "waterBindings": 1,
                          "historicalWaterCases": 5, "actualWorldRecords": 0}, "examples": examples,
               "originalU213Reproduction": upstream, "approved": False, "executionAllowed": False,
               "limitations": ["one session actor and one in-memory fixture job; no general engine or multi-job request ledger",
                               "external work arrangement readiness is explicitly supplied, not actual placement/geometry validation",
                               "no opening/withdrawal execution or chosen duration; whole chain duration remains null",
                               "no actual scheduler, waiting/physiology, public view revisions, UI/LLM observation or persistent crash recovery",
                               "source fixture changes are trusted authored inputs; no source authenticity or arbitrary snapshot tamper detection",
                               "same-json restore is a fixture comparison, not product save validation"],
               "nativeEnvironment": {"python": platform.python_version(), "comparisonExclusion": "Only this metadata block is excluded from report equality."}}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--write-report", action="store_true")
    args = parser.parse_args()
    contract, report = run()
    if args.write_report:
        CONTRACT.write_bytes(encoded(contract)); REPORT.write_bytes(encoded(report))
    else:
        if CONTRACT.read_bytes() != encoded(contract):
            raise AssertionError("contract bytes differ")
        old, current = json.loads(REPORT.read_text()), deepcopy(report)
        old.pop("nativeEnvironment", None); current.pop("nativeEnvironment", None)
        if not same(old, current):
            raise AssertionError("report differs beyond environment metadata")
    print(json.dumps({"researchId": "U234", "passed": report["passed"], "total": report["total"],
                      "contractSha256": report["contractSha256"], "counts": report["counts"], "examples": report["examples"]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
