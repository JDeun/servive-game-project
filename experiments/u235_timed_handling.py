"""U235: inactive, single-actor handling/placement research comparator.

No scheduler, production API, planner, persistence, dynamic capacity or physiology.
The nested U234 state is the only graph/lot authority. Its elapsed counter is a
component of the outer attempt total, never an independently advanced world clock.
"""
from __future__ import annotations

from copy import deepcopy
import hashlib
import json
from pathlib import Path
import re

from u233_condition_access import (
    ContractError, encoded, exact_keys, preview_closure, require, review_access, same,
)
import u234_operation_binding as water

BASIS = "d1ba53371033d40b322c76ef3191c4450941d563"
PINS = [
    ("u231", "docs/research-data/u231-first-catalogue-configuration-selection-v0.1-2026-12-04.json", "3eff9a483c6c0ce07377801d242f80b0e44b7139"),
    ("u233", "docs/research-data/u233-minimum-condition-and-access-contract-v0.1-2026-12-04.json", "3658bb704ddb03e74872df125d042c5c9314b197"),
    ("u233_code", "experiments/u233_condition_access.py", "380fcab3a9ce8b76c087bb94ff3a8c3279924aeb"),
    ("u234", "docs/research-data/u234-minimum-operation-binding-v0.1-2026-12-04.json", "1d3be2212442f95e8f340ab0954dad091def7b45"),
    ("u234_code", "experiments/u234_operation_binding.py", "b701349a0094c4f7ce75ca2a9cb085ac2114f8ad"),
    ("stages", "docs/research-data/p2-selected-task-stage-contracts-draft-v0.1-2026-12-04.json", "71024654820e773dee1ca3a71f60b2d36bb554bc"),
    ("world", "docs/research-data/canonical-world-interface-contract-v0.1-2026-12-02.json", "b9bef684a7db906fa608d12571d5a4ae4d040837"),
    ("nested", "docs/109-nested-asset-content-and-attachment-action-study.md", "b8258a845773968952f5d4a8b4d5ef0d2be689ec"),
    ("capacity", "docs/129-dynamic-capacity-and-overload-transition-study.md", "55d5d760745c48fb3d74af6c32096f913eaab043"),
]
ASSET_ROWS = (("bag", 8), ("source", 0), ("destination", 10), ("kit", 7),
              ("shears", 11), ("roll", 12), ("ration", 1))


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
    selected = [{"assetId": asset, "source": {"key": "u231", "pointer": f"/configs/{index}"},
                 "original": deepcopy(docs["u231"]["configs"][index])} for asset, index in ASSET_ROWS]
    timed = []
    for i, p in enumerate(docs["u233"]["profiles"]):
        if p["endpoint"] is not None:
            for op in (["open_manual", "close_manual"] if p["endpoint"]["reclosable"] else ["open_manual"]):
                timed.append({"configurationId": p["configurationId"], "operation": op,
                              "source": {"key": "u233", "pointer": f"/profiles/{i}/endpoint"},
                              "attemptMinutes": 1, "timeEvidence": "new_U235_H_comparison_not_measurement",
                              "commitBoundaries": 1, "approved": False, "executionAllowed": False})
    return {
        "researchId": "U235", "schemaVersion": "U235.timed-handling.v0.1", "basisCommit": BASIS,
        "status": "inactive_research_candidate", "epistemic": "H", "pins": pins,
        "approved": False, "enabled": False, "spawnEnabled": False, "executionAllowed": False,
        "actualWorldRecords": 0, "gates": deepcopy(docs["u234"]["gates"]),
        "preservation": {"canonicalDefinitions": 443, "selectedConfigurations": 13,
                         "originalOperations": [deepcopy(b["original"]) for b in docs["u234"]["bindings"]],
                         "originalU234Prerequisites": deepcopy(docs["u234"]["chainPrerequisites"]),
                         "originalU234WholeChainMinutes": docs["u234"]["wholeChainDurationMinutes"]},
        "fixtureConfigurations": selected, "timedClosures": timed,
        "withdrawal": {"operation": "withdraw_to_surface", "attemptMinutes": 1,
                       "timeEvidence": "new_U235_H_comparison_not_measurement",
                       "targets": [a for a, _ in ASSET_ROWS if a != "bag"],
                       "sourceSpaces": ["bag_contents", "kit_contents"],
                       "destination": "work_surface", "explicitCoordinates": True,
                       "automaticRepacking": False, "reinsertOrReposition": "not_selected"},
        "spaces": {"bag_contents": {"grid": [6, 4], "parentAsset": "bag", "contentsLimitG": 8000,
                                     "source": {"key": "u231", "pointer": "/configs/8"}},
                   "kit_contents": {"grid": [2, 1], "parentAsset": "kit", "contentsLimitG": None,
                                     "source": {"key": "u231", "pointer": "/configs/7"}},
                   "work_surface": {"grid": [2, 2], "parentAsset": None, "contentsLimitG": None,
                                    "evidence": "new_U235_H_same_local_place_surface_not_map_or_furniture_definition"}},
        "waterSlots": {"source": {"space": "work_surface", "x": 0, "y": 0, "rotated": False},
                       "destination": {"space": "work_surface", "x": 1, "y": 0, "rotated": False}},
        "anchors": ["bag_anchor", "off_work"],
        "contextSemantics": {
            "handlingContexts": "Externally authored aggregate reach/permission for this target's opening or withdrawal, including its entire ancestor path; not per-owner or per-parent grants.",
            "waterContexts": "Separate externally authored aggregate contexts for the water operation, rechecked by U234.",
            "surfaceContext": "Externally authored access/permission for the selected local destination.",
            "ownership": "Preserved title labels, never an implicit permission calculator.",
            "actorHandling": "Explicit authored ready/blocked/unselected premise, not measured strength, hands or posture.",
        },
        "normalComparison": {"sourceMl": 500, "destinationMl": 550, "transferMl": 200,
                             "handlingAttempts": 5, "handlingMinutes": 5, "waterMinutes": 4,
                             "wholeSelectedChainMinutes": 9, "closingAndRestowingIncluded": False},
        "authoritySources": [{"key": "stages", "pointer": "/commonContract/requestIdentity"},
                             {"key": "stages", "pointer": "/commonContract/clock/timeMetrics"},
                             {"key": "stages", "pointer": "/commonContract/authorityAndReceipts/guardAtEveryUnit"}],
        "boundaries": [
            "Seven authored assets, not the U231 fourteen-asset battery-attachment fixture or all catalogue actions.",
            "Closed/partial to open commits once after one new H minute; internal begin/finish previews are unpublished. No sub-minute progress, newly committed partial opening, or separate verification phase.",
            "Boundary interruption keeps the previous closure and placement but consumes the attempted minute; system fault publishes neither that minute nor its draft.",
            "Existing partial and breached seal persist; closing never recreates origin seal. Closing a one-way ration is statically unsupported.",
            "Opening/withdrawal use manipulation access and mechanism/handling conditions, not every intrinsic functional role. No repair by opening or moving.",
            "Only explicitly authorized attempts selected. Physical access and social permission remain distinct; unauthorized action policy is unselected.",
            "Current rectangles checked without moving other items. Whole-subtree identity, owner, children, lots and total mass preserved.",
            "Work arrangement is derived from exact current placements and handling context before every U234 call; root placement alone is insufficient.",
            "One shared request namespace across handling and water. Published failure is memoized; a new actual attempt requires a new request ID.",
            "Outer attempt total equals paid handling records plus the U234 water attempt component. No world scheduler, waiting, physiology, UI, observation or durable crash-recovery claim.",
            "Integer-minute resolution does not establish measured rates; legacy one-tick withdrawal, five-minute acquire and four-minute tool-can-opening costs are not copied.",
            "Internal boundaries do not prescribe player click count. Plan/UX, restowing, dynamic damaged capacity, forced access and arbitrary destinations remain unselected.",
        ],
    }


def validate_contract(c, root):
    require(same(c, build_contract(root)), "CONTRACT_DRIFT")


def _int(value, low=0):
    require(type(value) is int and low <= value <= 2**53 - 1, "INTEGER")


def _rows(c):
    return {r["assetId"]: r["original"] for r in c["fixtureConfigurations"]}


def _context(context):
    exact_keys(context, ["physicalReach", "socialPermission"], "CONTEXT_KEYS")
    require(context["physicalReach"] in ["reachable", "unreachable", "unresolved"], "REACH_VALUE")
    require(context["socialPermission"] in ["granted", "denied", "unresolved"], "AUTHORITY_VALUE")


def _cells(c, asset_id, placement):
    width, height = _rows(c)[asset_id]["grid"]
    if placement["rotated"]:
        width, height = height, width
    return {(x, y) for x in range(placement["x"], placement["x"] + width)
            for y in range(placement["y"], placement["y"] + height)}


def _fits(c, asset_id, placement):
    width, height = c["spaces"][placement["space"]]["grid"]
    return all(0 <= x < width and 0 <= y < height for x, y in _cells(c, asset_id, placement))


def masses(c, s):
    rows = _rows(c)
    own = {a: row["bodyMassG"] for a, row in rows.items()}
    for v in s["water"]["vessels"].values():
        own[v["assetId"]] += v["amountMl"] * rows[v["assetId"]]["contentMassPerMl"]
    own["ration"] += s["rationContentG"]
    assets = {a["id"]: a for a in s["water"]["graph"]["assets"]}
    def subtree(asset_id):
        return own[asset_id] + sum(subtree(a["id"]) for a in assets.values()
                                   if a["parent"] is not None and a["parent"]["assetId"] == asset_id)
    sub = {a: subtree(a) for a in assets}
    return {"ownG": own, "subtreeG": sub, "totalG": sum(own.values()),
            "bagContentsG": sub["bag"] - own["bag"]}


def _key(s, request_id):
    return json.dumps([s["water"]["fixtureRun"], s["water"]["actor"], request_id])


def _fingerprint(command):
    return encoded({k: v for k, v in command.items() if k != "requestId"}).decode()


def validate_state(c, cc, wc, s):
    exact_keys(s, ["water", "placements", "owners", "handlingContexts", "surfaceContext", "actorHandling",
                   "rationContentG", "elapsedAttemptMinutes", "requests"], "STATE_KEYS")
    assets = water.validate_state(wc, cc, s["water"])
    rows = _rows(c)
    require(set(assets) == set(rows), "FIXTURE_ASSETS")
    for key in ["placements", "owners", "handlingContexts"]:
        exact_keys(s[key], rows, "ASSET_MAP_KEYS")
    occupied = {space: set() for space in c["spaces"]}
    for asset_id, asset in assets.items():
        require(asset["snapshot"]["configurationId"] == rows[asset_id]["config"], "EXACT_CONFIGURATION")
        require(type(s["owners"][asset_id]) is str and bool(s["owners"][asset_id]), "OWNER_VALUE")
        _context(s["handlingContexts"][asset_id])
        p = s["placements"][asset_id]
        exact_keys(p, ["space", "x", "y", "rotated"], "PLACEMENT_KEYS")
        require(type(p["space"]) is str and p["space"] in list(c["spaces"]) + c["anchors"], "SPACE_UNKNOWN")
        require(type(p["rotated"]) is bool, "ROTATION_TYPE")
        if p["space"] in c["anchors"]:
            require(p["x"] is None and p["y"] is None and p["rotated"] is False, "ANCHOR_COORDINATES")
            require((asset_id == "bag") == (p["space"] == "bag_anchor"), "ANCHOR_ASSET")
            expected_parent = None
        else:
            _int(p["x"]); _int(p["y"])
            require(asset_id != "bag", "BAG_ANCHOR_REQUIRED")
            space = c["spaces"][p["space"]]
            expected_parent = None if space["parentAsset"] is None else {"assetId": space["parentAsset"], "endpoint": "contents"}
            require(_fits(c, asset_id, p), "PLACEMENT_BOUNDS")
            cells = _cells(c, asset_id, p)
            require(not cells.intersection(occupied[p["space"]]), "PLACEMENT_OVERLAP")
            occupied[p["space"]].update(cells)
            if p["space"] == "kit_contents":
                require(asset_id in ["shears", "roll"], "KIT_SLOT")
                require((p["x"], p["y"], p["rotated"]) == ((0 if asset_id == "shears" else 1), 0, False), "KIT_SLOT")
        require(same(asset["parent"], expected_parent), "PLACEMENT_PARENT_MISMATCH")
    _context(s["surfaceContext"])
    require(s["actorHandling"] in ["ready", "blocked", "unselected"], "HANDLING_VALUE")
    _int(s["rationContentG"]); require(s["rationContentG"] <= 280, "RATION_FIXTURE_AMOUNT")
    _int(s["elapsedAttemptMinutes"])
    require(masses(c, s)["bagContentsG"] <= c["spaces"]["bag_contents"]["contentsLimitG"], "BAG_CAPACITY")
    require(type(s["requests"]) is dict, "REQUEST_RECORD")
    handling_minutes, water_keys = 0, set()
    for key, record in s["requests"].items():
        exact_keys(record, ["fingerprint", "admission", "outcome", "minutes", "effectKey", "privateReasons"], "REQUEST_RECORD")
        try:
            namespace, payload = json.loads(key), json.loads(record["fingerprint"])
        except (ValueError, TypeError) as exc:
            raise ContractError("REQUEST_RECORD") from exc
        require(type(namespace) is list and len(namespace) == 3 and type(namespace[2]) is str
                and key == _key(s, namespace[2]) and type(payload) is dict, "REQUEST_RECORD")
        cmd = {**payload, "requestId": namespace[2]}
        require(public_admission(c, s, cmd) == "accepted", "REQUEST_PAYLOAD")
        require(type(record["privateReasons"]) is list and all(type(r) is str for r in record["privateReasons"]), "REQUEST_RECORD")
        if payload["domain"] == "handling":
            require(record["admission"] == "accepted" and record["outcome"] in ["applied", "not_completed"]
                    and type(record["minutes"]) is int and record["minutes"] == 1, "HANDLING_RECORD")
            effect = json.dumps([*namespace, c["schemaVersion"], "handling"])
            require(record["effectKey"] == (effect if record["outcome"] == "applied" else None), "EFFECT_RECORD")
            require(bool(record["privateReasons"]) == (record["outcome"] == "not_completed"), "HANDLING_RECORD")
            handling_minutes += record["minutes"]
        else:
            require(record["outcome"] == "water" and record["minutes"] == 0 and record["effectKey"] is None
                    and not record["privateReasons"], "WATER_RECORD")
            inner = s["water"]["requests"].get(key)
            require(inner is not None and inner["admission"] == record["admission"]
                    and inner["fingerprint"] == _fingerprint({k: v for k, v in cmd.items() if k != "domain"}), "WATER_REQUEST_LINK")
            water_keys.add(key)
    require(water_keys == set(s["water"]["requests"]), "WATER_REQUEST_LINK")
    require(s["elapsedAttemptMinutes"] == handling_minutes + s["water"]["elapsedAttemptMinutes"], "TIME_ACCOUNTING")
    return assets


def public_admission(c, s, command):
    if type(command) is not dict or command.get("domain") not in ["handling", "water"]:
        return "rejected_schema"
    if command.get("run") != s["water"]["fixtureRun"] or type(command.get("requestId")) is not str or not re.fullmatch(r"[A-Za-z0-9_.:-]{1,80}", command["requestId"]):
        return "rejected_schema"
    if command["domain"] == "water":
        # Syntax only: dynamic job-state rejection is memoized by U234 at execution.
        view = water.public_view(s["water"]); view["ownJobStatus"] = None
        return water.public_admission(view, {k: v for k, v in command.items() if k != "domain"})
    keys = {"domain", "run", "requestId", "op", "targetRef"}
    op, target = command.get("op"), command.get("targetRef")
    if type(target) is not str or target not in ["observed:" + a for a, _ in ASSET_ROWS]:
        return "rejected_schema"
    asset_id = target.removeprefix("observed:")
    if op == "withdraw_to_surface":
        keys.update(["sourceRef", "destination"])
        if set(command) != keys or asset_id not in c["withdrawal"]["targets"] or command["sourceRef"] not in ["observed:bag_contents", "observed:kit_contents"]:
            return "rejected_schema"
        p = command["destination"]
        if type(p) is not dict or set(p) != {"space", "x", "y", "rotated"} or p["space"] != "work_surface" or type(p["rotated"]) is not bool or any(type(p[k]) is not int or not 0 <= p[k] < 2 for k in ["x", "y"]):
            return "rejected_schema"
        return "accepted" if _fits(c, asset_id, p) else "rejected_schema"
    if set(command) != keys:
        return "rejected_schema"
    selected = any(r["configurationId"] == _rows(c)[asset_id]["config"] and r["operation"] == op for r in c["timedClosures"])
    return "accepted" if selected else "rejected_not_selected"


def arrangement(c, s):
    if s["actorHandling"] != "ready" or s["surfaceContext"] != {"physicalReach": "reachable", "socialPermission": "granted"}:
        return "blocked"
    for role, slot in c["waterSlots"].items():
        asset_id = s["water"]["vessels"][role]["assetId"]
        if not same(s["placements"][asset_id], slot):
            return "blocked"
    # Endpoint position, roles and both access paths are separately rechecked by U234.
    return "explicit_fixture_ready"


def _receipt(s, admission, outcome=None):
    return {"admission": admission, "ownHandlingOutcome": outcome,
            "ownWaterJobStatus": water.public_view(s["water"])["ownJobStatus"]}


def transact(c, cc, wc, state, command, fault=None):
    validate_state(c, cc, wc, state)
    require(fault in [None, "after_placement", "after_source_debit", "before_publish"], "FAULT_KIND")
    if type(command) is dict and type(command.get("requestId")) is str:
        key, fp = _key(state, command["requestId"]), _fingerprint(command)
        if key in state["requests"]:
            record = state["requests"][key]
            if fp != record["fingerprint"]:
                return state, _receipt(state, "request_conflict")
            return state, _receipt(state, record["admission"], None if record["outcome"] == "water" else record["outcome"])
    admission = public_admission(c, state, command)
    if admission != "accepted":
        return state, _receipt(state, admission)
    d = deepcopy(state)
    d["water"]["workArrangement"] = arrangement(c, d)
    record = {"fingerprint": fp, "admission": "accepted", "outcome": "water", "minutes": 0,
              "effectKey": None, "privateReasons": []}
    if command["domain"] == "water":
        require(fault != "after_placement", "FAULT_KIND")
        before = d["water"]["elapsedAttemptMinutes"]
        d["water"], receipt = water.transact(wc, cc, d["water"], {k: v for k, v in command.items() if k != "domain"}, fault=fault)
        record["admission"] = receipt["admission"]
        d["elapsedAttemptMinutes"] += d["water"]["elapsedAttemptMinutes"] - before
    else:
        require(fault != "after_source_debit", "FAULT_KIND")
        asset_id = command["targetRef"].removeprefix("observed:")
        assets = {a["id"]: a for a in d["water"]["graph"]["assets"]}
        target = assets[asset_id]
        d["elapsedAttemptMinutes"] += 1
        record.update(minutes=1, outcome="not_completed")
        reasons = record["privateReasons"]
        if d["water"]["interrupted"]:
            reasons.append("boundary_interrupted")
        if d["actorHandling"] != "ready":
            reasons.append("actor_handling_not_ready")
        access = review_access(cc, d["water"]["graph"], asset_id, "manipulate_exterior", d["handlingContexts"][asset_id])
        if access["physical"] != "pass":
            reasons.append("physical_access_not_ready")
        if access["socialPermission"] != "granted":
            reasons.append("authorized_policy_not_ready")
        if command["op"] == "withdraw_to_surface":
            p = command["destination"]
            if d["placements"][asset_id]["space"] != command["sourceRef"].removeprefix("observed:"):
                reasons.append("source_placement_changed")
            if d["surfaceContext"]["physicalReach"] != "reachable":
                reasons.append("destination_not_reachable")
            if d["surfaceContext"]["socialPermission"] != "granted":
                reasons.append("destination_permission_not_granted")
            cells = _cells(c, asset_id, p)
            if any(a != asset_id and current["space"] == p["space"] and cells.intersection(_cells(c, a, current)) for a, current in d["placements"].items()):
                reasons.append("destination_occupied")
            if not reasons:
                target["parent"] = None
                d["placements"][asset_id] = deepcopy(p)
                if fault == "after_placement":
                    raise ContractError("INJECTED_SYSTEM_ERROR")
        else:
            snap = target["snapshot"]
            closure = snap["condition"]["closure"]
            if command["op"] == "open_manual":
                first = "begin_open" if closure["position"] == "closed" else "finish_open"
                result = preview_closure(cc, snap, first)
                if result["status"] == "candidate_boundary_only" and result["snapshot"]["condition"]["closure"]["position"] == "partial":
                    result = preview_closure(cc, result["snapshot"], "finish_open")
            else:
                result = preview_closure(cc, snap, "close")
            if result["status"] != "candidate_boundary_only":
                reasons.append(result["status"])
            if not reasons:
                target["snapshot"] = result["snapshot"]
        if not reasons:
            record.update(outcome="applied", effectKey=json.dumps([d["water"]["fixtureRun"], d["water"]["actor"], command["requestId"], c["schemaVersion"], "handling"]))
    d["requests"][key] = record
    d["water"]["workArrangement"] = arrangement(c, d)
    validate_state(c, cc, wc, d)
    require(masses(c, d)["totalG"] == masses(c, state)["totalG"], "MASS_CONSERVATION")
    require(same(d["owners"], state["owners"]), "OWNERSHIP_CONSERVATION")
    if fault == "before_publish":
        raise ContractError("INJECTED_SYSTEM_ERROR")
    return d, _receipt(d, record["admission"], None if record["outcome"] == "water" else record["outcome"])
