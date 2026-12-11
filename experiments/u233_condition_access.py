"""U233 inactive condition/access research overlay and pure snapshot review.

There are no world writers, action execution, resource debits, UI decisions, or
product database connections here. Synthetic snapshots are deliberately partial
research fixtures, not AssetInstance records or a runtime wire schema.
"""
from __future__ import annotations

from copy import deepcopy
import hashlib
import json
from pathlib import Path


BASIS = "8b0e41df771378bc30368836b22be1d40db86da7"
DATA = "docs/research-data/"
PINS = [
    ("u232", "u232-selected-static-load-package-v0.1-2026-12-04.json", "6603f4e96718c49361808ee3f9931fd12fbcd65b"),
    ("dictionary", "p2-logical-field-dictionary-draft-v0.1-2026-12-03.json", "b73b4780f1d5e1c5a4f9732e4ce6db161804c583"),
    ("u213", "u213-functional-contract-review-v0.1-2026-12-04.json", "ae91303da7f4152f0ad731400932e3b5c434e229"),
    ("u214", "u214-remaining-item-functional-contract-review-v0.1-2026-12-04.json", "8f192d85010110faa2f2a64110e9820090cc0bfd"),
    ("u220", "u220-water-treatment-capability-and-safety-invariants-v0.1-2026-12-04.json", "ec0ff072e5e8f8352b6910f77e24ac4a82053b72"),
    ("u222", "u222-cause-and-inquiry-hint-contract-v0.1-2026-12-04.json", "f7efdaf5e82c4091a30a2a1dcd26de19e7b90302"),
    ("u223", "u223-run-isolated-knowledge-and-debrief-contract-v0.1-2026-12-04.json", "83433ba08f1ea3101bc9c18af71e732e51b58731"),
]

# Roles describe the object's own condition, never overall action eligibility.
SELECTION = [
    ("bottled-water.500ml", ["contain_liquid"], False, "reclosable_origin_seal"),
    ("ready-food.dry-ration", ["protect_contents"], False, "one_way_package"),
    ("bedding.blanket", ["cover_body"], True, "not_required"),
    ("receiver.radio", ["receive_electronics"], False, "deferred_compartment"),
    ("light.flashlight", ["emit_light"], False, "deferred_compartment"),
    ("accessory.gloves", ["cover_hands"], True, "not_required"),
    ("bedding.mat", ["support_rest"], True, "not_required"),
    ("aid-kit.basic", ["retain_contents"], False, "reclosable"),
    ("carry-bag.daypack", ["retain_contents", "carry_support"], False, "reclosable"),
    ("battery.a", ["supply_energy"], False, "not_required"),
    ("water-container.bottle", ["contain_liquid"], False, "reclosable"),
    ("first-aid-tool.shears", ["cut_material"], False, "not_required"),
    ("dressing.roll", ["provide_dressing_material"], False, "deferred_packaging"),
]
FUNCTION_VALUES = ["serviceable", "limited", "failed"]
POSITIONS = ["closed", "partial", "open"]


class ContractError(ValueError):
    def __init__(self, code, detail=""):
        self.code = code
        super().__init__(code + (": " + detail if detail else ""))


def require(value, code, detail=""):
    if not value:
        raise ContractError(code, detail)


def encoded(value):
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, indent=2,
                       allow_nan=False) + "\n").encode("utf-8")


def same(a, b):
    return encoded(a) == encoded(b)


def exact_keys(value, keys, code):
    require(type(value) is dict and set(value) == set(keys), code)


def read_inputs(root):
    documents, pins = {}, []
    for key, name, expected in PINS:
        path = DATA + name
        raw = (Path(root) / path).read_bytes()
        blob = hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest()
        require(blob == expected, "INPUT_HASH", path)
        documents[key] = json.loads(raw)
        pins.append({"key": key, "path": path, "gitBlob": blob,
                     "sha256": hashlib.sha256(raw).hexdigest(), "byteLength": len(raw)})
    return documents, pins


def build_contract(root):
    docs, pins = read_inputs(root)
    parent = docs["u232"]
    original = {row["definitionRef"]["id"]: (i, row)
                for i, row in enumerate(parent["configurations"])}
    require(set(original) == {row[0] for row in SELECTION}, "CONFIG_COVERAGE")
    requirements = {row["configurationId"]: i for i, row in enumerate(parent["conditionRequirements"])}
    profiles = []
    for definition, roles, wetness, closure in SELECTION:
        index, config = original[definition]
        selected = closure in {"reclosable", "reclosable_origin_seal", "one_way_package"}
        endpoint = None
        if selected:
            endpoint = {"id": "contents", "model": closure,
                        "representation": "body_feature_no_independent_asset",
                        "contentsKind": "lot" if definition in {"bottled-water.500ml", "ready-food.dry-ration", "water-container.bottle"} else "assets",
                        "allowedChildConfigurations": [original[x][1]["id"] for x in ["first-aid-tool.shears", "dressing.roll"]] if definition == "aid-kit.basic" else None,
                        "lock": "absent_in_this_fictional_selection",
                        "openingMethod": "manual_qualitative_no_tool_or_time_selected",
                        "positions": list(POSITIONS), "mechanismValues": ["operable", "jammed"],
                        "reclosable": closure != "one_way_package",
                        "originSealValues": ["intact", "breached"] if closure == "reclosable_origin_seal" else None}
        profiles.append({
            "configurationId": config["id"], "definitionRef": deepcopy(config["definitionRef"]),
            "conditionRequirementSource": {"key": "u232", "pointer": f"/conditionRequirements/{requirements[config['id']]}"},
            "configurationSource": {"key": "u232", "pointer": f"/configurations/{index}"},
            "status": "selected_research_candidate", "epistemic": "H", "approved": False,
            "roleKeys": list(roles), "functionalStateValues": list(FUNCTION_VALUES),
            "wetness": {"status": "selected" if wetness else "deferred_not_immune",
                        "values": ["dry", "wet"] if wetness else None,
                        "effect": "not_selected"},
            "closureStatus": "selected_candidate" if selected else closure,
            "endpoint": endpoint, "actualInitialState": None,
        })
    field_selections = []
    for i, row in enumerate(parent["fieldRows"]):
        if row["raw"]["definition"] in {"carry-bag.daypack", "water-container.bottle"} and row["raw"]["field"] == "closure":
            field_selections.append({"configurationId": row["configurationId"], "field": "closure",
                                     "source": {"key": "u232", "pointer": f"/fieldRows/{i}"},
                                     "original": deepcopy(row["raw"]), "candidateEndpoint": "contents",
                                     "status": "selected_research_candidate", "approved": False})
    require(len(field_selections) == 2, "FIELD_COVERAGE")
    ownership = [
        ("AssetInstance", "functionalState", "role-scoped object condition; no global usable or durability percentage"),
        ("AssetInstance", "condition", "selected wetness and endpoint position/mechanism/origin seal; no resource or permission copy"),
        ("AssetInstance", "placement", "one physical parent/location; ancestor access depends on the requested purpose"),
        ("Lot", "qualityBin", "contents quality and contamination remain with their existing domain; closure never clears them"),
        ("AccessAuthority", "physicalAccessState", "derived review from current placement/endpoints/context; not a second stored writer"),
        ("AccessAuthority", "permissionScope", "social permission separate from physical reach; unauthorized action rules remain deferred"),
    ]
    mappings = []
    for name, field, rule in ownership:
        oi, obj = next((i, x) for i, x in enumerate(docs["dictionary"]["logicalObjects"]) if x["name"] == name)
        fi = next(i for i, x in enumerate(obj["fields"]) if x["field"] == field)
        mappings.append({"logicalObject": name, "field": field, "rule": rule,
                         "source": {"key": "dictionary", "pointer": f"/logicalObjects/{oi}/fields/{fi}"}})
    return {
        "researchId": "U233", "schemaVersion": "U233.condition-access.v0.1", "basisCommit": BASIS,
        "status": "inactive_minimum_static_selection_proposal", "epistemic": "H",
        "approved": False, "enabled": False, "executionAllowed": False, "spawnEnabled": False,
        "actualWorldRecords": 0, "pins": pins, "profiles": profiles, "fieldSelections": field_selections,
        "ownershipMappings": mappings, "gates": deepcopy(parent["gates"]),
        "preservation": {"parentPackage": pins[0], "definitionCount": len(parent["definitions"]),
                         "originalFieldRows": len(parent["fieldRows"]), "originalConditionRequirements": len(requirements),
                         "operations": deepcopy(parent["operations"]), "legacyUnresolvedRules": 31,
                         "legacyUnresolvedCells": 1119, "legacyNullDurations": 36},
        "accessPurposes": {
            "manipulate_exterior": "reachable root plus every containing ancestor endpoint open; target own closure not required",
            "reach_contents": "same ancestor path plus selected target contents endpoint open",
            "structural_query": "no manipulation access requirement; does not expose hidden contents to an actor",
            "continue_existing_power_mode": "no handling-access requirement; power/source/mode/time/output conditions remain elsewhere",
        },
        "invariants": [
            "authoritative missing/unknown condition values are integrity errors; actor ignorance is separate Knowledge",
            "serviceable is one object-side condition only; limited has no default multiplier or permission",
            "failed is role-specific, never automatic deletion, dropping, spill or loss of other roles",
            "wetness has no automatic failure, drying, repair, mass change or thermal effect",
            "partial opening is a qualitative snapshot; stage time, tools, cost and commits are not selected here",
            "reclosing preserves a breached origin seal; one-way packaging cannot be reclosed",
            "endpoint movement cannot change lots, resource balances, child identities, permissions or health",
            "the five chosen endpoints are fictional unlocked variants; missing/deferred endpoints do not inherit them",
            "physical access and social permission are reported separately; neither authorizes product execution",
            "private review reasons are not player menu output; live observation, paid failure and debrief need P4/P5 integration",
            "U222 cause plus inquiry and U223 run-isolated knowledge remain unchanged",
        ],
        "remaining": [
            "U234 minimum operation bindings and explicit remaining prerequisites, including staged closure work and finite quantity links",
            "device battery compartments, dressing packaging, care taskRequirements, numeric wetness/health/thermal effects",
            "actual instance state, contentsRef, computedMass, occupancy, actor fit, costs, output and authority/knowledge integration",
            "P2-F/G final adoption and package integration; G06/G07/P1R6; P2-E last; P3/U21 retained",
        ],
    }


def validate_contract(contract, root):
    # Exact reconstruction rejects unknown schema changes, accidental activation,
    # reordered/extra configurations, and source drift before fixture review.
    require(same(contract, build_contract(root)), "CONTRACT_DRIFT")


def profile(contract, config_id):
    rows = [row for row in contract["profiles"] if row["configurationId"] == config_id]
    require(len(rows) == 1, "CONFIG_UNKNOWN", str(config_id))
    return rows[0]


def validate_snapshot(contract, snapshot):
    exact_keys(snapshot, ["configurationId", "functionalState", "condition"], "SNAPSHOT_KEYS")
    p = profile(contract, snapshot["configurationId"])
    exact_keys(snapshot["functionalState"], p["roleKeys"], "FUNCTION_KEYS")
    require(all(type(v) is str and v in FUNCTION_VALUES for v in snapshot["functionalState"].values()), "FUNCTION_VALUE")
    keys = ([] if p["wetness"]["status"] != "selected" else ["wetness"]) + ([] if p["endpoint"] is None else ["closure"])
    exact_keys(snapshot["condition"], keys, "CONDITION_KEYS")
    if "wetness" in keys:
        require(snapshot["condition"]["wetness"] in ["dry", "wet"], "WETNESS_VALUE")
    if p["endpoint"]:
        c, e = snapshot["condition"]["closure"], p["endpoint"]
        exact_keys(c, ["position", "mechanism"] + (["originSeal"] if e["originSealValues"] else []), "CLOSURE_KEYS")
        require(c["position"] in POSITIONS and c["mechanism"] in e["mechanismValues"], "CLOSURE_VALUE")
        if e["originSealValues"]:
            require(c["originSeal"] in e["originSealValues"], "SEAL_VALUE")
            require(c["originSeal"] != "intact" or c["position"] == "closed", "SEAL_POSITION")
    return p


def review_function(contract, snapshot, role):
    p = validate_snapshot(contract, snapshot)
    require(role in p["roleKeys"], "ROLE_UNKNOWN")
    state = snapshot["functionalState"][role]
    return {"role": role, "conditionReview": {
        "serviceable": "ready_for_other_checks", "limited": "selected_rule_required", "failed": "unavailable_for_this_role"
    }[state], "executionAllowed": False}


def preview_closure(contract, snapshot, action):
    """Pure candidate successor for boundary comparisons, not a committed action."""
    p = validate_snapshot(contract, snapshot)
    require(action in ["begin_open", "finish_open", "close", "cancel"], "ACTION_UNKNOWN")
    out = deepcopy(snapshot)
    result = {"snapshot": out, "executionAllowed": False, "status": "unchanged"}
    if p["endpoint"] is None:
        result["status"] = "endpoint_not_selected"
        return result
    c = out["condition"]["closure"]
    if action == "cancel":
        return result  # Cancellation never rolls back a committed partial fact.
    if c["mechanism"] == "jammed":
        result["status"] = "mechanism_blocked"
        return result
    if action == "close" and not p["endpoint"]["reclosable"]:
        result["status"] = "one_way_reclose_unsupported"
        return result
    expected = {"begin_open": ["closed"], "finish_open": ["partial"], "close": ["partial", "open"]}[action]
    if c["position"] not in expected:
        result["status"] = "stage_not_applicable"
        return result
    c["position"] = {"begin_open": "partial", "finish_open": "open", "close": "closed"}[action]
    if "originSeal" in c and action != "close":
        c["originSeal"] = "breached"
    validate_snapshot(contract, out)
    result["status"] = "candidate_boundary_only"
    return result


def validate_fixture_graph(contract, graph):
    """Only declared synthetic fixture fields; no product placement parser."""
    exact_keys(graph, ["fixtureRun", "assets"], "GRAPH_KEYS")
    require(type(graph["fixtureRun"]) is str and graph["fixtureRun"].startswith("fixture:"), "FIXTURE_SCOPE")
    require(type(graph["assets"]) is list, "GRAPH_KEYS")
    by_id = {}
    for row in graph["assets"]:
        exact_keys(row, ["id", "run", "parent", "snapshot"], "ASSET_KEYS")
        require(type(row["id"]) is str and bool(row["id"]) and row["id"] not in by_id, "ASSET_ID")
        require(row["run"] == graph["fixtureRun"], "RUN_MISMATCH")
        validate_snapshot(contract, row["snapshot"])
        by_id[row["id"]] = row
    for row in by_id.values():
        seen = {row["id"]}
        current = row
        while current["parent"] is not None:
            parent = current["parent"]
            exact_keys(parent, ["assetId", "endpoint"], "PARENT_KEYS")
            require(type(parent["assetId"]) is str and parent["assetId"] in by_id, "PARENT_UNKNOWN")
            require(type(parent["endpoint"]) is str, "PARENT_ENDPOINT")
            require(parent["assetId"] not in seen, "PARENT_CYCLE")
            seen.add(parent["assetId"])
            current = by_id[parent["assetId"]]
            p = profile(contract, current["snapshot"]["configurationId"])
            require(p["endpoint"] is not None and parent["endpoint"] == p["endpoint"]["id"], "PARENT_ENDPOINT_UNSELECTED")
            require(p["endpoint"]["contentsKind"] == "assets", "PARENT_CONTENT_KIND")
        # The exact optional kit contains at most one of each selected child.
        if row["parent"] is not None:
            p = profile(contract, by_id[row["parent"]["assetId"]]["snapshot"]["configurationId"])
            allowed = p["endpoint"]["allowedChildConfigurations"]
            if allowed is not None:
                require(row["snapshot"]["configurationId"] in allowed, "KIT_CHILD_CONFIGURATION")
                peers = [r for r in by_id.values() if r["parent"] == row["parent"] and r["snapshot"]["configurationId"] == row["snapshot"]["configurationId"]]
                require(len(peers) == 1, "KIT_CHILD_DUPLICATE")
    return by_id


def review_access(contract, graph, target_id, purpose, context):
    """Internal snapshot review only; never feed private causes into player UI."""
    by_id = validate_fixture_graph(contract, graph)
    require(type(target_id) is str and target_id in by_id, "TARGET_UNKNOWN")
    require(type(purpose) is str and purpose in contract["accessPurposes"], "PURPOSE_UNKNOWN")
    exact_keys(context, ["physicalReach", "socialPermission"], "CONTEXT_KEYS")
    require(context["physicalReach"] in ["reachable", "unreachable", "unresolved"], "REACH_VALUE")
    require(context["socialPermission"] in ["granted", "denied", "unresolved"], "AUTHORITY_VALUE")
    result = {"physical": "pass", "socialPermission": context["socialPermission"],
              "privateReasons": [], "executionAllowed": False,
              "unauthorizedActionPolicy": "not_selected", "audience": "research_internal_only"}
    if purpose in ["structural_query", "continue_existing_power_mode"]:
        result["physical"] = "handling_not_required"
        return result
    if context["physicalReach"] != "reachable":
        result["physical"] = "blocked" if context["physicalReach"] == "unreachable" else "unresolved"
        result["privateReasons"].append("root_physical_reach_" + context["physicalReach"])
    current = by_id[target_id]
    endpoints = []
    if purpose == "reach_contents":
        p = profile(contract, current["snapshot"]["configurationId"])
        if p["endpoint"] is None:
            if result["physical"] != "blocked":
                result["physical"] = "unresolved"
            result["privateReasons"].append("target_endpoint_not_selected")
        else:
            endpoints.append(current)
    while current["parent"] is not None:
        current = by_id[current["parent"]["assetId"]]
        endpoints.append(current)
    for row in endpoints:
        if row["snapshot"]["condition"]["closure"]["position"] != "open":
            result["physical"] = "blocked"
            result["privateReasons"].append("endpoint_not_open:" + row["id"])
    return result
