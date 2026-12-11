"""U234 inactive operation bindings and one bounded water-transfer fixture.

This is an in-memory research comparator, not an engine, scheduler, persistence
layer or playable action API. Opening/withdrawal are never executed here.
"""
from __future__ import annotations

from copy import deepcopy
import hashlib
import json
from pathlib import Path
import re

from u233_condition_access import (
    ContractError, encoded, exact_keys, require, review_access, review_function,
    same, validate_fixture_graph,
)

BASIS = "bbb1eb4dd29b77c132638b6e742f25777b1e5416"
PINS = [
    ("u232", "docs/research-data/u232-selected-static-load-package-v0.1-2026-12-04.json", "92eac10d52af6879205e6a0ec04d4b6547d17bfb"),
    ("u233", "docs/research-data/u233-minimum-condition-and-access-contract-v0.1-2026-12-04.json", "1e7f305b201f27fb16823f3d29c8d4c62a575dc0"),
    ("u233_code", "experiments/u233_condition_access.py", "aa09c7ee32d416a70afedbf032f5c3201368fe0a"),
    ("u213", "docs/research-data/u213-functional-contract-review-v0.1-2026-12-04.json", "7b6294f79728dc314ca233775200eaa7bdcd4663"),
    ("u213_code", "experiments/u213-functional-contract-review-lab.mjs", "18122b1fffe98757c7b968e77a80dc1d671482b3"),
    ("world", "docs/research-data/canonical-world-interface-contract-v0.1-2026-12-02.json", "b9bef684a7db906fa608d12571d5a4ae4d040837"),
    ("stages", "docs/research-data/p2-selected-task-stage-contracts-draft-v0.1-2026-12-04.json", "71024654820e773dee1ca3a71f60b2d36bb554bc"),
]
SOURCE_CONFIG = "U209.configuration.water-pack-500ml.v0.1"
DEST_CONFIG = "U209.configuration.reusable-water-bottle-750ml.v0.1"


def read_inputs(root):
    docs, pins = {}, []
    for key, path, expected in PINS:
        raw = (Path(root) / path).read_bytes()
        blob = hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest()
        require(blob == expected, "INPUT_HASH", path)
        docs[key] = json.loads(raw) if path.endswith(".json") else raw.decode()
        pins.append({"key": key, "path": path, "gitBlob": blob,
                     "sha256": hashlib.sha256(raw).hexdigest(), "byteLength": len(raw)})
    return docs, pins


def build_contract(root):
    docs, pins = read_inputs(root)
    rows, profiles = docs["u232"]["operations"], docs["u233"]["profiles"]
    by_config = {p["configurationId"]: (i, p) for i, p in enumerate(profiles)}
    bindings = []
    for i, row in enumerate(rows):
        pi, p = by_config[row["configurationId"]]
        op = row["operation"]
        if row["disposition"] == "unsupported_selected_configuration":
            access, roles = "not_supported", []
        elif op in {"represent_optional_two_children", "validate_contents_placement"}:
            access, roles = "structural_query", []
        elif op in {"operate_receive_power_mode", "operate_lamp_power_mode"}:
            access, roles = "start_control_vs_continue_flow_must_be_separate", list(p["roleKeys"])
        elif op in {"supply_selected_A_mode", "receive_information", "illuminate", "apply_thermal_recovery"}:
            access, roles = "domain_context_not_general_handling", list(p["roleKeys"])
        elif op in {"transfer_water_A", "receive_water_A_transfer", "drink", "consume", "insert_or_withdraw"}:
            access, roles = "reach_contents", list(p["roleKeys"])
        else:
            access, roles = "manipulate_exterior_plus_domain_requirements", list(p["roleKeys"])
        bindings.append({"id": f"U234-B{i+1:02}", "source": {"key": "u232", "pointer": f"/operations/{i}"},
                         "original": deepcopy(row), "conditionSource": {"key": "u233", "pointer": f"/profiles/{pi}"},
                         "intrinsicRoleCandidates": roles, "accessRequirement": access,
                         "bindingGroup": "U234-water-A" if i in [0, 19] else None,
                         "remaining": deepcopy(row["blockers"]),
                         "status": "bounded_binding_candidate" if i in [0, 19] else "prerequisite_mapping_only",
                         "approved": False, "executionAllowed": False})
    liquid = docs["u213"]["contracts"]["liquid"]
    require(liquid["workUnit"] == {"amount": 100, "unit": "ml", "minutes": 1}, "SOURCE_CONTRACT")
    require(liquid["preparationMinutes"] == liquid["verificationMinutes"] == 1 and liquid["lossMl"] == 0, "SOURCE_CONTRACT")
    return {
        "researchId": "U234", "schemaVersion": "U234.operation-binding.v0.1", "basisCommit": BASIS,
        "status": "inactive_research_candidate", "epistemic": "H", "pins": pins,
        "approved": False, "enabled": False, "spawnEnabled": False, "executionAllowed": False,
        "actualWorldRecords": 0, "bindings": bindings, "gates": deepcopy(docs["u233"]["gates"]),
        "water": {"id": "U234-water-A", "bindingRows": ["U234-B01", "U234-B20"],
                  "meaning": "two ends of one atomic transfer, never independent source/sink actions",
                  "sourceConfiguration": SOURCE_CONFIG, "destinationConfiguration": DEST_CONFIG,
                  "source": {"key": "u213", "pointer": "/contracts/liquid"},
                  "preparationMinutes": liquid["preparationMinutes"], "workUnit": deepcopy(liquid["workUnit"]),
                  "verificationMinutes": liquid["verificationMinutes"], "lossMl": liquid["lossMl"],
                  "contentKind": "fictional_water_A", "unit": "ml", "sourceCapacityMl": 500, "destinationCapacityMl": 750,
                  "mixingPolicy": "existing distinct lots with same exact source/quality/kind/unit; empty destination lot explicitly supplied by fixture",
                  "reentryPolicy": {"status": "new_H_policy_using_prior_numeric_preparation_value", "workPause": "prepare_again_then_remaining_units",
                                    "prepareMinutes": liquid["preparationMinutes"], "verificationPause": "retry_verification_only_no_water_or_repreparation"},
                  "effectKey": ["fixtureRun", "jobId", "bindingVersion", "plan_unit", "unitIndex"],
                  "guardEachBoundary": ["exact_asset_lot_run_identity", "current_role_and_both_access_paths", "both_social_permissions",
                                        "explicit_work_arrangement", "current_source_quality_kind_unit", "current_amount_capacity", "boundary_interruption"],
                  "approval": False},
        "chainPrerequisites": [
            {"id": "open_ancestors", "durationMinutes": None, "status": "state_candidate_cost_deferred", "implemented": False},
            {"id": "withdraw_to_valid_work_placement", "durationMinutes": None, "status": "identity_placement_candidate_cost_deferred", "implemented": False},
            {"id": "open_both_contents_endpoints", "durationMinutes": None, "status": "state_candidate_cost_deferred", "implemented": False},
        ],
        "wholeChainDurationMinutes": None,
        "authoritySources": [
            {"key": "stages", "pointer": "/commonContract/requestIdentity"},
            {"key": "stages", "pointer": "/commonContract/authorityAndReceipts/guardAtEveryUnit"},
            {"key": "stages", "pointer": "/commonContract/clock/timeMetrics"},
            {"key": "world", "pointer": "/components/7"},
            {"key": "world", "pointer": "/phases/4"},
        ],
        "boundaries": [
            "No opening, withdrawal, actual placement, initial lots, other effects or implicit zero-duration prerequisites.",
            "First successful preparation binds actual asset/lot/source/quality identities; later boundaries reread current revisions and all guards.",
            "Same request preserves its original admission and returns latest own job status without replay; different payload under the same key conflicts. Valid rejected requests are recorded; actual new attempts use new control request IDs.",
            "One 100ml debit/credit plus committed work key and local attempt minutes publish together. System faults discard only unpublished draft.",
            "Local elapsedAttemptMinutes counts this synthetic water job only, not world time, waiting, physiology, or missing prerequisite durations.",
            "No public viewNow/viewRev, actual observation, scheduler, durable storage, migration or product authorization is implemented.",
            "Private reasons remain inside the fixture; U222 cause/inquiry and U223 run-isolated knowledge are unchanged.",
        ],
    }


def validate_contract(c, root):
    require(same(c, build_contract(root)), "CONTRACT_DRIFT")


def _integer(x, minimum=0):
    require(type(x) is int and minimum <= x <= 2**53-1, "INTEGER")


def validate_state(c, condition_contract, s):
    exact_keys(s, ["fixtureRun", "actor", "graph", "vessels", "contexts", "workArrangement", "interrupted", "elapsedAttemptMinutes", "job", "requests", "effects"], "STATE_KEYS")
    require(type(s["fixtureRun"]) is str and s["fixtureRun"].startswith("fixture:"), "FIXTURE_SCOPE")
    require(s["graph"]["fixtureRun"] == s["fixtureRun"] and s["actor"] == "fixture:actor", "RUN_ACTOR")
    assets = validate_fixture_graph(condition_contract, s["graph"])
    exact_keys(s["vessels"], ["source", "destination"], "VESSEL_ROLES")
    exact_keys(s["contexts"], ["source", "destination"], "CONTEXT_ROLES")
    for role, config, capacity in [("source", SOURCE_CONFIG, 500), ("destination", DEST_CONFIG, 750)]:
        v = s["vessels"][role]
        exact_keys(v, ["run", "assetId", "lotId", "sourceId", "quality", "kind", "unit", "amountMl", "capacityMl", "revision"], "VESSEL_KEYS")
        require(v["run"] == s["fixtureRun"], "LOT_RUN")
        for key in ["assetId", "lotId", "sourceId", "quality", "kind", "unit"]:
            require(type(v[key]) is str and bool(v[key]), "VESSEL_TEXT")
        require(v["assetId"] in assets and assets[v["assetId"]]["snapshot"]["configurationId"] == config, "EXACT_CONFIGURATION")
        for key in ["amountMl", "capacityMl", "revision"]:
            _integer(v[key])
        require(v["capacityMl"] == capacity and v["amountMl"] <= capacity, "CAPACITY")
        review_access(condition_contract, s["graph"], v["assetId"], "reach_contents", s["contexts"][role])
    a, b = s["vessels"].values()
    require(a["assetId"] != b["assetId"] and a["lotId"] != b["lotId"], "DISTINCT_ENDPOINTS")
    require(type(s["interrupted"]) is bool, "INTERRUPT_TYPE")
    require(s["workArrangement"] in ["explicit_fixture_ready", "unselected", "blocked"], "WORK_ARRANGEMENT")
    _integer(s["elapsedAttemptMinutes"])
    require(type(s["requests"]) is dict and type(s["effects"]) is list, "LEDGER_SHAPE")
    accepted_starts = []
    for key, record in s["requests"].items():
        exact_keys(record, ["fingerprint", "admission"], "REQUEST_RECORD")
        require(type(key) is str and type(record["fingerprint"]) is str and record["admission"] in ["accepted", "rejected_job_state", "rejected_one_fixture_job"], "REQUEST_RECORD")
        try:
            namespace, payload = json.loads(key), json.loads(record["fingerprint"])
        except (ValueError, TypeError) as exc:
            raise ContractError("REQUEST_RECORD") from exc
        require(type(namespace) is list and len(namespace) == 3 and namespace[:2] == [s["fixtureRun"], s["actor"]] and type(namespace[2]) is str and type(payload) is dict, "REQUEST_RECORD")
        if record["admission"] == "accepted" and payload.get("op") == "start":
            accepted_starts.append((namespace[2], payload))
    require(all(type(key) is str for key in s["effects"]), "EFFECT_KEYS")
    require(len(s["effects"]) == len(set(s["effects"])), "DUPLICATE_EFFECT")
    if s["job"] is not None:
        j = s["job"]
        exact_keys(j, ["id", "requestedUnits", "doneUnits", "phase", "status", "binding", "privateReasons", "reviewedRevisions"], "JOB_KEYS")
        require(type(j["id"]) is str and len(accepted_starts) == 1 and j["id"] == "fixture:job:" + accepted_starts[0][0], "JOB_IDENTITY")
        _integer(j["requestedUnits"], 1); _integer(j["doneUnits"])
        require(j["requestedUnits"] <= 5 and j["doneUnits"] <= j["requestedUnits"], "JOB_AMOUNT")
        require(j["phase"] in ["prepare", "work", "verify", "done"] and j["status"] in ["running", "paused", "cancelled", "completed"], "JOB_STATE")
        require((j["status"] == "completed") == (j["phase"] == "done"), "JOB_COMPLETION")
        require(j["phase"] not in ["verify", "done"] or j["doneUnits"] == j["requestedUnits"], "JOB_COMPLETION")
        require(j["phase"] != "work" or j["doneUnits"] < j["requestedUnits"], "JOB_COMPLETION")
        require(j["requestedUnits"] == accepted_starts[0][1].get("units"), "JOB_AMOUNT")
        require(j["binding"] is not None or (j["phase"] == "prepare" and j["doneUnits"] == 0), "BINDING_REQUIRED")
        if j["binding"] is not None:
            exact_keys(j["binding"], ["source", "destination"], "BINDING_KEYS")
            for bound in j["binding"].values():
                exact_keys(bound, ["run", "assetId", "lotId", "sourceId", "quality", "kind", "unit"], "BINDING_KEYS")
                require(all(type(v) is str and bool(v) for v in bound.values()) and bound["run"] == s["fixtureRun"], "BINDING_VALUE")
            # Current identity/quality can change in a valid authored fixture.
            # Such changes fail at the paid boundary, not at public admission.
        expected_effects = [json.dumps([s["fixtureRun"], j["id"], c["schemaVersion"], "plan_unit", i]) for i in range(j["doneUnits"])]
        require(s["effects"] == expected_effects, "EFFECT_PROGRESS_MISMATCH")
    else:
        require(not s["effects"] and not accepted_starts, "ORPHAN_EFFECT")
    return assets


def public_view(s):
    # Narrow fixture view: no private access, quantities, revisions or causes.
    return {"run": s["fixtureRun"], "sourceRef": "observed:source", "destinationRef": "observed:destination",
            "ownJobStatus": None if s["job"] is None else s["job"]["status"]}


def public_admission(view, command):
    if type(command) is not dict or command.get("op") not in ["start", "advance", "resume", "cancel"]:
        return "rejected_schema"
    keys = ["run", "requestId", "op"] + (["sourceRef", "destinationRef", "units"] if command["op"] == "start" else [])
    if set(command) != set(keys) or command["run"] != view["run"]:
        return "rejected_schema"
    if type(command["requestId"]) is not str or not re.fullmatch(r"[A-Za-z0-9_.:-]{1,80}", command["requestId"]):
        return "rejected_schema"
    if command["op"] == "start":
        if command["sourceRef"] != view["sourceRef"] or command["destinationRef"] != view["destinationRef"] or type(command["units"]) is not int or not 1 <= command["units"] <= 5:
            return "rejected_schema"
        if view["ownJobStatus"] is not None:
            return "rejected_one_fixture_job"
    return "accepted"


def _identity(s):
    keys = ["run", "assetId", "lotId", "sourceId", "quality", "kind", "unit"]
    return {role: {k: v[k] for k in keys} for role, v in s["vessels"].items()}


def _guard(c, cc, s, phase):
    reasons = []
    if s["interrupted"]:
        reasons.append("boundary_interrupted")
    if s["workArrangement"] != "explicit_fixture_ready":
        reasons.append("work_arrangement_not_ready")
    j = s["job"]
    if j["binding"] is not None and not same(j["binding"], _identity(s)):
        reasons.append("bound_identity_or_lineage_changed")
    for role, v in s["vessels"].items():
        a = next(x for x in s["graph"]["assets"] if x["id"] == v["assetId"])
        if review_function(cc, a["snapshot"], "contain_liquid")["conditionReview"] != "ready_for_other_checks":
            reasons.append(role + "_condition_rule_required")
        access = review_access(cc, s["graph"], v["assetId"], "reach_contents", s["contexts"][role])
        if access["physical"] != "pass" or access["socialPermission"] != "granted":
            reasons.append(role + "_access_or_authority")
        if v["kind"] != c["water"]["contentKind"] or v["unit"] != c["water"]["unit"]:
            reasons.append(role + "_content_or_unit")
    src, dst = s["vessels"]["source"], s["vessels"]["destination"]
    if src["sourceId"] != dst["sourceId"] or src["quality"] != dst["quality"]:
        reasons.append("incompatible_lineage_or_quality")
    if phase == "work":
        amount = c["water"]["workUnit"]["amount"]
        if src["amountMl"] < amount or dst["amountMl"] + amount > dst["capacityMl"]:
            reasons.append("insufficient_amount_or_capacity")
    return reasons


def _receipt(s, admission="accepted"):
    return {"admission": admission, "ownJobStatus": None if s["job"] is None else s["job"]["status"]}


def transact(c, cc, state, command, fault=None):
    """One synthetic control/boundary; no real elapsed-time advancement API."""
    validate_state(c, cc, state)
    require(fault in [None, "after_source_debit", "before_publish"], "FAULT_KIND")
    # A canonical request fingerprint excludes its transport key. This fixture
    # has one session actor and one job; it is not a full request ledger service.
    if type(command) is dict and type(command.get("requestId")) is str:
        key = json.dumps([state["fixtureRun"], state["actor"], command["requestId"]])
        fp = encoded({k: v for k, v in command.items() if k != "requestId"}).decode()
        if key in state["requests"]:
            record = state["requests"][key]
            admission = record["admission"] if record["fingerprint"] == fp else "request_conflict"
            return state, _receipt(state, admission)
    admission = public_admission(public_view(state), command)
    def record_rejection(reason):
        rejected = deepcopy(state)
        rejected["requests"][key] = {"fingerprint": fp, "admission": reason}
        validate_state(c, cc, rejected)
        if fault == "before_publish":
            raise ContractError("INJECTED_SYSTEM_ERROR")
        return rejected, _receipt(rejected, reason)
    if admission != "accepted":
        if admission == "rejected_one_fixture_job":
            return record_rejection(admission)
        return state, _receipt(state, admission)
    d = deepcopy(state)
    op = command["op"]
    if op == "start":
        d["job"] = {"id": "fixture:job:" + command["requestId"], "requestedUnits": command["units"], "doneUnits": 0,
                    "phase": "prepare", "status": "running", "binding": None, "privateReasons": [], "reviewedRevisions": {}}
    else:
        j = d["job"]
        if j is None or j["status"] in ["completed", "cancelled"]:
            return record_rejection("rejected_job_state")
        if op == "cancel":
            j["status"] = "cancelled"
        elif op == "resume":
            if j["status"] != "paused":
                return record_rejection("rejected_job_state")
            if j["phase"] == "work":
                j["phase"] = "prepare"  # Explicit new H reentry policy.
            j["status"] = "running"
        else:
            if j["status"] != "running":
                return record_rejection("rejected_job_state")
            phase = j["phase"]
            minutes = c["water"][{"prepare": "preparationMinutes", "verify": "verificationMinutes"}[phase]] if phase != "work" else c["water"]["workUnit"]["minutes"]
            d["elapsedAttemptMinutes"] += minutes
            j["reviewedRevisions"] = {role: v["revision"] for role, v in d["vessels"].items()}
            j["privateReasons"] = _guard(c, cc, d, phase)
            if j["privateReasons"]:
                j["status"] = "paused"
            elif phase == "prepare":
                if j["binding"] is None:
                    j["binding"] = _identity(d)
                j["phase"] = "work"
            elif phase == "work":
                unit_key = json.dumps([d["fixtureRun"], j["id"], c["schemaVersion"], "plan_unit", j["doneUnits"]])
                require(unit_key not in d["effects"], "DUPLICATE_EFFECT")
                src, dst = d["vessels"]["source"], d["vessels"]["destination"]
                total = src["amountMl"] + dst["amountMl"]
                src["amountMl"] -= c["water"]["workUnit"]["amount"]
                if fault == "after_source_debit":
                    raise ContractError("INJECTED_SYSTEM_ERROR")
                dst["amountMl"] += c["water"]["workUnit"]["amount"]
                src["revision"] += 1; dst["revision"] += 1
                require(src["amountMl"] + dst["amountMl"] == total, "CONSERVATION")
                d["effects"].append(unit_key); j["doneUnits"] += 1
                j["phase"] = "verify" if j["doneUnits"] == j["requestedUnits"] else "work"
            else:
                j["phase"] = "done"; j["status"] = "completed"
    d["requests"][key] = {"fingerprint": fp, "admission": "accepted"}
    validate_state(c, cc, d)
    if fault == "before_publish":
        raise ContractError("INJECTED_SYSTEM_ERROR")
    return d, _receipt(d)
