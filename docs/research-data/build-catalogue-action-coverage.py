#!/usr/bin/env python3
"""Materialize U96's authored catalogue/action coverage as a research supplement.

No action is executed and no game world is generated. A complete coverage row can
still say unresolved, delegated, excluded, or not applicable. The pinned source
catalogues are opened read-only and are never rebuilt by this tool.
"""

import argparse
from collections import Counter, defaultdict
import copy
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile


DATA = Path("docs/research-data")
INPUT = "catalogue-action-coverage-v0.1-2026-12-02.json"
OUTPUT = "catalogue-action-coverage-v0.1-2026-12-02.sqlite"
REPORT = "catalogue-action-coverage-validation-2026-12-02.json"
SCHEMA = "catalogue-action-coverage-schema.sql"
BASE_COMMIT = "34f65e6193752d4cec402dadfba8caa4efbcbfdc"
BASE_SHA = "5add37495f6d8a85b2ddd836616570a20f936ce5aa267872dd1c64bbdd795f8e"
U95_SHA = "817be9e7fa017786f065f64d1943345949e54f7997513801028dc26c9198ce41"
ACTIONS = {
    "retain", "original_use", "relocate", "transfer", "repurpose",
    "consume_input", "salvage", "release_recover", "clear_space", "discard",
    "repair", "destroy_clear",
}
STATUSES = {
    "conditional_candidate", "unresolved", "not_applicable", "scope_excluded",
    "context_delegate",
}
PARAMETERS = {
    "durationSeconds", "yield", "effectAmount", "successProbability",
    "quantitativeToolWear",
}
EXPECTED = {
    "definitions": 443, "items": 185, "vehicles": 39, "spatialTargets": 35,
    "actionTargets": 259, "actions": 12, "families": 55,
}
TABLES = (
    "research_document", "source_reference", "definition_reference",
    "action_definition", "decision_status", "action_profile", "action_rule", "profile_rule",
    "definition_binding", "target_override", "effective_decision", "scope_guard",
    "predecessor_link", "context_route",
)


class ValidationError(ValueError):
    pass


def require(condition, message):
    if not condition:
        raise ValidationError(message)


def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def rule_identifier(action_id, rule):
    """Content-address equal authored rules; assignment provenance stays separate."""
    raw = canonical({"actionId": action_id, "rule": rule}).encode("utf-8")
    return "rule." + hashlib.sha256(raw).hexdigest()[:24]


def typed(ref):
    require(isinstance(ref, dict) and set(("kind", "id")) <= set(ref),
            "Typed reference requires kind and id")
    require(isinstance(ref["kind"], str) and isinstance(ref["id"], str),
            "Typed reference kind/id must be strings")
    return ref["kind"], ref["id"]


def nonempty(value, label):
    require(isinstance(value, str) and bool(value.strip()), f"Empty {label}")


def passed(checks, check_id, detail):
    checks.append({"id": check_id, "status": "pass", "detail": detail})


def relative_source(root, value):
    p = Path(value)
    require(not p.is_absolute() and ".." not in p.parts,
            f"Source must be a repository-relative path: {value}")
    require((root / p).is_file(), f"Missing source: {value}")
    return root / p


def unique_rows(rows, key, label):
    result = {}
    require(isinstance(rows, list), f"{label} must be a list")
    for row in rows:
        k = key(row)
        require(k not in result, f"Duplicate {label}: {k}")
        result[k] = row
    return result


def expected_disposition(kind):
    if kind in {"item_variant", "vehicle_variant"}:
        return "item_vehicle_target"
    if kind in {"building_form", "building_zone"}:
        return "spatial_target"
    if kind == "facility":
        return "facility_context"
    if kind == "item_component":
        return "abstract_function_component"
    return "non_object_context"


def check_rule(rule, label):
    require(isinstance(rule, dict), f"Rule must be an object: {label}")
    require(set(rule) == {"status", "reason", "conditions", "effects", "unresolved"},
            f"Unexpected/missing rule fields: {label}")
    require(rule["status"] in STATUSES, f"Unknown decision status: {label}")
    nonempty(rule["reason"], f"rule reason {label}")
    for field in ("conditions", "effects", "unresolved"):
        require(isinstance(rule[field], list), f"Rule {field} must be a list: {label}")
        for text in rule[field]:
            nonempty(text, f"{label}/{field}")
    if rule["status"] == "conditional_candidate":
        require(rule["conditions"], f"Conditional candidate needs conditions: {label}")
    if rule["status"] == "unresolved":
        require(rule["unresolved"], f"Unresolved rule needs an explicit question: {label}")


def validate(root, doc):
    checks = []
    require(doc["baseCommit"] == BASE_COMMIT, "Unexpected base commit")
    require(doc["epistemic"] == "H" and doc["runtimeAdoption"] is False,
            "Coverage must remain H/research-only")
    require(doc["expectedCoverage"] == EXPECTED, "Expected coverage boundary changed")
    require(set(doc["generalParameters"]) == PARAMETERS
            and all(v is None for v in doc["generalParameters"].values()),
            "General empirical/game parameters must remain explicitly null")
    for key, value in (("productFeatureFreeze", "U21"),
                       ("productionExclusion", "D24"),
                       ("functionalAbstraction", "D25")):
        require(doc["policy"].get(key) == value, f"Missing policy {key}/{value}")
    passed(checks, "research-boundary", "H, U21/D24/D25, no runtime adoption and five null general parameters")

    sources = {}
    source_json = {}
    for key, role in (("database", "base_catalogue"), ("supplement", "candidate_definitions"),
                      ("context", "facility_context")):
        entry = doc["baseline"][key]
        path = relative_source(root, entry["path"])
        require(digest(path) == entry["sha256"], f"Source hash mismatch: {key}")
        sources[key] = {**entry, "role": role}
        if key != "database":
            source_json[key] = json.loads(path.read_text(encoding="utf-8"))
    require(sources["database"]["sha256"] == BASE_SHA, "Base DB is not the pinned v0.3")
    require(sources["supplement"]["sha256"] == U95_SHA, "U95 supplement changed")
    for key in ("u94", "u95"):
        entry = doc["predecessorSources"][key]
        path = relative_source(root, entry["path"])
        require(digest(path) == entry["sha256"], f"Predecessor hash mismatch: {key}")
        sources[key] = {**entry, "role": "prior_authored_contract"}
        source_json[key] = json.loads(path.read_text(encoding="utf-8"))
    require(sources["u95"]["path"] == sources["supplement"]["path"],
            "U95 predecessor and candidate source must agree")
    passed(checks, "pinned-sources", "Five source roles verified by SHA-256; U95 source is reused, not independent evidence")

    uri = (root / sources["database"]["path"]).resolve().as_uri() + "?mode=ro"
    with sqlite3.connect(uri, uri=True) as conn:
        conn.row_factory = sqlite3.Row
        require(conn.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "Base DB integrity")
        require(not conn.execute("PRAGMA foreign_key_check").fetchall(), "Base DB foreign keys")
        definitions = {(r["kind"], r["legacy_id"]): {
            "kind": r["kind"], "id": r["legacy_id"], "name": r["name"], "origin": "base",
            "disposition": expected_disposition(r["kind"]),
        } for r in conn.execute("SELECT kind,legacy_id,name FROM definition")}
        relationships = [dict(r) for r in conn.execute("SELECT * FROM relationship")]
        guards = [dict(r) for r in conn.execute("SELECT id,target_kind,target_id,aspect,scope,reason FROM scope_override")]
    require(len(definitions) == 440, "Pinned base must have 440 definitions")
    candidates = source_json["supplement"]["candidateDefinitions"]
    require({typed(x) for x in candidates} == {
        ("item_family", "recovered-material"),
        ("item_variant", "recovered-material.paper-fragment"),
        ("item_variant", "recovered-material.textile-fragment"),
    } and len(candidates) == 3, "Unexpected U95 candidate definitions")
    for d in candidates:
        require(typed(d) not in definitions, "Candidate already exists in base DB")
        definitions[typed(d)] = {
            "kind": d["kind"], "id": d["id"], "name": d["name"], "origin": "u95",
            "disposition": expected_disposition(d["kind"]),
        }
    for d in candidates:
        require(typed(d["parentRef"]) in definitions, "Unknown candidate parent")
    passed(checks, "base-and-candidates", "Base 440 definitions preserved; three U95 candidates referenced separately")

    inventory = unique_rows(doc["definitionInventory"], typed, "definition inventory")
    require(inventory == definitions, "Definition inventory must exactly match all 443 names/origins/dispositions")
    classifications = {k: expected_disposition(k) for k, _ in definitions}
    require(doc["classificationByKind"] == classifications, "Kind classification is incomplete or incorrect")
    disposition_counts = dict(sorted(Counter(d["disposition"] for d in definitions.values()).items()))
    require(disposition_counts == {"abstract_function_component": 1, "facility_context": 55,
            "item_vehicle_target": 224, "non_object_context": 128, "spatial_target": 35},
            "Unexpected disposition totals")
    passed(checks, "complete-definition-classification", disposition_counts)

    action_rows = unique_rows(doc["actionDefinitions"], lambda r: r["id"], "action")
    status_rows = unique_rows(doc["statusDefinitions"], lambda r: r["id"], "status")
    require(set(action_rows) == ACTIONS and set(status_rows) == STATUSES, "Incomplete action/status axes")
    for r in action_rows.values():
        nonempty(r["label"], "action label"); nonempty(r["meaning"], "action meaning")
    for r in status_rows.values():
        nonempty(r["meaning"], "status meaning")
    profiles = unique_rows(doc["profiles"], lambda r: r["id"], "profile")
    allowed_target_kinds = {"item_variant", "vehicle_variant", "building_form", "building_zone"}
    for pid, p in profiles.items():
        nonempty(p["label"], "profile label")
        require(p["epistemic"] == "H", f"Profile epistemic: {pid}")
        require(p["targetKinds"] and len(p["targetKinds"]) == len(set(p["targetKinds"]))
                and set(p["targetKinds"]) <= allowed_target_kinds, f"Profile target kinds: {pid}")
        require(set(p["rules"]) == ACTIONS, f"Profile must cover all 12 actions: {pid}")
        for aid, rule in p["rules"].items():
            check_rule(rule, f"{pid}/{aid}")
    passed(checks, "profiles-and-decision-semantics", {"profiles": len(profiles), "actions": 12, "statuses": 5})

    parents = defaultdict(list)
    family_parents = defaultdict(list)
    for r in relationships:
        if r["type"] == "contains_variant":
            parents[(r["to_kind"], r["to_id"])].append((r["from_kind"], r["from_id"]))
        if r["type"] == "contains_family":
            family_parents[(r["to_kind"], r["to_id"])].append((r["from_kind"], r["from_id"]))
    for d in candidates:
        (parents if d["kind"] == "item_variant" else family_parents)[typed(d)].append(typed(d["parentRef"]))
    item_keys = {k for k in definitions if k[0] == "item_variant"}
    family_keys = {k for k in definitions if k[0] == "item_family"}
    require(set(parents) == item_keys and all(len(v) == 1 and v[0] in family_keys for v in parents.values()),
            "Every item must have exactly one known family parent")
    require(set(family_parents) == family_keys and all(len(v) == 1 and v[0] in definitions
            and v[0][0] == "item_category" for v in family_parents.values()), "Every family needs one category parent")
    family_bindings = unique_rows(doc["familyBindings"], lambda b: b["familyId"], "family binding")
    require(set(family_bindings) == {k[1] for k in family_keys}, "Missing/extra family binding")
    passed(checks, "complete-family-inheritance", {"items": len(item_keys), "families": len(family_keys), "fallback": False})

    bindings = {}
    for key in sorted(item_keys):
        family = parents[key][0][1]
        b = family_bindings[family]
        bindings[key] = {"profileId": b["profileId"], "bindingKind": "item_family",
                         "familyId": family, "reason": b["reason"]}
    for field, kind_set, binding_kind in (("vehicleBindings", {"vehicle_variant"}, "vehicle"),
            ("spatialBindings", {"building_form", "building_zone"}, "spatial")):
        entries = unique_rows(doc[field], lambda r: typed(r["target"]), field)
        require(set(entries) == {k for k in definitions if k[0] in kind_set}, f"Incomplete {field}")
        for key, row in entries.items():
            bindings[key] = {"profileId": row["profileId"], "bindingKind": binding_kind,
                             "familyId": None, "reason": row["reason"]}
    for key, b in bindings.items():
        require(b["profileId"] in profiles, f"Unknown bound profile: {key}")
        require(key[0] in profiles[b["profileId"]]["targetKinds"], f"Profile kind mismatch: {key}")
        nonempty(b["reason"], f"binding reason {key}")
    require(len(bindings) == 259, "Expected 259 item/vehicle/spatial bindings")
    passed(checks, "exact-target-bindings", {"items": 185, "vehicles": 39, "spatial": 35, "total": 259})

    overrides = defaultdict(list)
    for index, row in enumerate(doc["overrides"]):
        key = typed(row["target"])
        require(key in bindings, f"Unknown/non-action override target: {key}")
        nonempty(row["reason"], "override reason")
        require(isinstance(row["rules"], dict) and set(row["rules"]) <= ACTIONS,
                f"Unknown override action: {key}")
        require(row["rules"] or row.get("profileId"), f"Empty override: {key}")
        if row.get("profileId"):
            require(row["profileId"] in profiles and key[0] in profiles[row["profileId"]]["targetKinds"],
                    f"Invalid override profile: {key}")
        for aid, rule in row["rules"].items():
            check_rule(rule, f"override {index}/{key}/{aid}")
        overrides[key].append((index, row))
    actual_guards = unique_rows(doc["scopeGuards"], lambda x: x["id"], "scope guard")
    expected_guards = {g["id"]: {"id": g["id"], "target": {"kind": g["target_kind"], "id": g["target_id"]},
        "aspect": g["aspect"], "scope": g["scope"], "reason": g["reason"]} for g in guards}
    require(actual_guards == expected_guards, "Existing D24 scope guards changed or omitted")
    guards_by_target = defaultdict(list)
    for g in doc["scopeGuards"]:
        guards_by_target[typed(g["target"])].append(g["id"])

    effective = {}
    for key, b in sorted(bindings.items()):
        pid = b["profileId"]
        rules = copy.deepcopy(profiles[pid]["rules"])
        origins = {aid: {"bindingKind": b["bindingKind"], "familyId": b["familyId"],
                   "baseProfileId": pid, "profileId": pid, "overrideChain": []} for aid in ACTIONS}
        rule_ids = {aid: rule_identifier(aid, rules[aid]) for aid in ACTIONS}
        for index, override in overrides[key]:
            if override.get("profileId"):
                pid = override["profileId"]
                rules = copy.deepcopy(profiles[pid]["rules"])
                for aid in ACTIONS:
                    origins[aid]["profileId"] = pid
                    origins[aid]["overrideChain"].append({"index": index, "kind": "profile"})
                    rule_ids[aid] = rule_identifier(aid, rules[aid])
            for aid, rule in override["rules"].items():
                rules[aid] = copy.deepcopy(rule)
                origins[aid]["overrideChain"].append({"index": index, "kind": "rule"})
                rule_ids[aid] = rule_identifier(aid, rule)
        for aid in sorted(ACTIONS):
            effective[(key[0], key[1], aid)] = {"profileId": origins[aid]["profileId"],
                "rule": rules[aid], "ruleId": rule_ids[aid], "provenance": origins[aid],
                "scopeGuardIds": sorted(guards_by_target[key])}
    require(len(effective) == 3108, "Expected 259 x 12 effective decisions")
    for item in ("seed.crop", "seed.garden", "grow-tool.hand"):
        require(effective[("item_variant", item, "original_use")]["rule"]["status"] == "scope_excluded",
                f"D24 production original-use must remain excluded: {item}")
    passed(checks, "effective-rules-and-provenance", {"decisions": 3108, "overrides": len(doc["overrides"])})
    passed(checks, "existing-scope-guards", {"guards": 7, "productionItemOriginalUsesExcluded": 3})

    predecessor_profiles = {}
    for skey in ("u94", "u95"):
        field = doc["predecessorSources"][skey]["profilesKey"]
        predecessor_profiles[skey] = unique_rows(source_json[skey][field], lambda r: r["id"], f"{skey} profiles")
    seen_links = set()
    for row in doc["predecessorLinks"]:
        key, aid, skey = typed(row["target"]), row["actionId"], row["sourceKey"]
        require(key in definitions and aid in ACTIONS, f"Unknown prior-link target/action: {key}/{aid}")
        require(skey in predecessor_profiles and row["profileId"] in predecessor_profiles[skey],
                "Unknown predecessor profile")
        link_key = (key, aid, skey, row["profileId"], row["role"])
        require(link_key not in seen_links, "Duplicate predecessor link")
        seen_links.add(link_key)
        prior = predecessor_profiles[skey][row["profileId"]]
        if skey == "u94":
            refs = prior.get("supportDefinitionRefs", []) if row["role"] == "tool" else prior["definitionRefs"]
            require(row["role"] in {"subject", "input", "tool"}, "U94 prior-link role")
            require(key in {typed(r) for r in refs}, "Target not declared by U94 predecessor profile")
        else:
            role = "input" if row["role"] == "subject" else row["role"]
            require(any(typed(r) == key and r.get("role") == role for r in prior["definitionRefs"]),
                    "Target/role not declared by U95 predecessor profile")
        nonempty(row["note"], "prior-link note")
    passed(checks, "predecessor-target-roles", {"links": len(seen_links), "scope": "declared target/role, not execution evidence"})
    salvage_inputs = {typed(r["target"]) for r in doc["predecessorLinks"]
        if r["sourceKey"] == "u95" and r["role"] == "input"
        and predecessor_profiles["u95"][r["profileId"]].get("operation") == "material_transform"
        and r["actionId"] == "salvage"}
    destruction_inputs = {typed(r["target"]) for r in doc["predecessorLinks"]
        if r["sourceKey"] == "u95" and r["role"] == "input"
        and r["profileId"] == "process.quick-clear" and r["actionId"] == "destroy_clear"}
    conditional_salvage = {(k[0], k[1]) for k, r in effective.items()
        if k[2] == "salvage" and r["rule"]["status"] == "conditional_candidate"}
    conditional_destruction = {(k[0], k[1]) for k, r in effective.items()
        if k[2] == "destroy_clear" and r["rule"]["status"] == "conditional_candidate"}
    require(conditional_salvage <= salvage_inputs,
            "Conditional salvage lacks a matching U95 material-transform input link; tool/output links do not qualify")
    require(conditional_destruction <= destruction_inputs
            and conditional_destruction <= {("item_variant", "storage-box.box")},
            "Conditional destructive clearing lacks the explicit U95 box input contract")
    require(effective[("item_variant", "dressing.tape", "release_recover")]["rule"]["status"] == "unresolved"
            and effective[("item_variant", "maintenance.repair-tape", "release_recover")]["rule"]["status"] == "conditional_candidate",
            "Medical dressing tape recovery must remain unresolved rather than inherit repair-tape recovery")
    passed(checks, "conditional-material-actions-have-target-contracts", {
        "conditionalSalvageTargets": len(conditional_salvage),
        "conditionalDestroyClearTargets": len(conditional_destruction),
        "toolOutputReferencesDoNotEnableActions": True, "repairTapeExceptionDoesNotReachDressingTape": True})

    routes = unique_rows(doc["contextRouting"], lambda r: typed(r["target"]), "context route")
    require(set(routes) == {k for k in definitions if k[0] == "facility"}, "All 55 facilities need context routes")
    old_contexts = {typed(c["facilityRef"]): c for c in source_json["context"]["contexts"]}
    legacy_facilities = {(r["from_kind"], r["from_id"]): (r["to_kind"], r["to_id"])
                         for r in relationships if r["type"] == "legacy_profile"}
    for key, route in routes.items():
        nonempty(route["mode"], "context mode"); nonempty(route["note"], "context note")
        for ref in route["definitionRefs"]:
            require(typed(ref) in definitions, "Unknown context-route reference")
        if key in old_contexts:
            old = old_contexts[key]
            require(route["predecessorId"] == old["id"] and route["mode"] == old["mode"],
                    f"Existing U93 context route changed: {key}")
            require({typed(r) for r in route["definitionRefs"]} == {typed(r) for r in old["definitionRefs"]},
                    f"Existing U93 context references changed: {key}")
        else:
            require(key in legacy_facilities and route["predecessorId"] == legacy_facilities[key][1]
                    and {typed(r) for r in route["definitionRefs"]} == {legacy_facilities[key]}
                    and route["mode"].startswith("legacy_distribution"), f"Unknown legacy context route: {key}")
            if key[1] in {"facility.factory", "facility.farm", "facility.workshop"}:
                require(route["mode"] == "legacy_distribution_D24_filter",
                        f"Production distribution context must retain D24 filter: {key}")
    passed(checks, "complete-facility-routing", {"facilities": 55, "u93Contexts": 34, "legacyDistribution": 21})

    external = doc["externalCatalogues"]
    require(len(external) == 2 and len({e["path"] for e in external}) == 2, "Expected two external spatial catalogues")
    require(sum(sum(e["counts"].values()) for e in external) == 90, "Expected 90 external spatial-context entries")
    external_checks = []
    for row in external:
        require(row["disposition"] == "spatial_context_outside_database", "External catalogue must stay contextual")
        require(re.fullmatch(r"[0-9a-f]{40}", row["gitBlobSha"]) is not None, "Invalid external Git blob SHA")
        nonempty(row["note"], "external boundary note")
        path = root / row["path"]
        checked = False
        if path.is_file():
            raw = path.read_bytes()
            blob = hashlib.sha1(f"blob {len(raw)}\0".encode() + raw).hexdigest()
            require(blob == row["gitBlobSha"], "External local-file Git blob mismatch")
            checked = True
        external_checks.append({"path": row["path"], "entries": sum(row["counts"].values()),
                                "localBytesVerified": checked})
    passed(checks, "external-spatial-boundary", {"entries": 90, "notItemTargets": True, "sources": external_checks})

    examples = unique_rows(doc["examples"], lambda e: e["id"], "example")
    assertion_count = 0
    for example in examples.values():
        nonempty(example["label"], "example label")
        require(example["checks"], "Example requires a static status comparison")
        for check in example["checks"]:
            key = typed(check["target"]) + (check["actionId"],)
            require(key in effective, "Example refers to missing effective decision")
            require(effective[key]["rule"]["status"] == check["expectedStatus"],
                    f"Authored expected status mismatch: {example['id']}/{key}")
            assertion_count += 1
    passed(checks, "authored-status-comparisons", {"examples": len(examples), "comparisons": assertion_count,
            "actionEngineExecuted": False})

    counts = {
        **EXPECTED, "dispositions": disposition_counts, "profiles": len(profiles),
        "effectiveDecisions": len(effective), "statusCounts": dict(sorted(Counter(
            v["rule"]["status"] for v in effective.values()).items())),
        "objectStatusCounts": dict(sorted(Counter(v["rule"]["status"]
            for k, v in effective.items() if k[0] in {"item_variant", "vehicle_variant"}).items())),
        "spatialStatusCounts": dict(sorted(Counter(v["rule"]["status"]
            for k, v in effective.items() if k[0] in {"building_form", "building_zone"}).items())),
        "contextRoutes": len(routes), "scopeGuards": len(guards), "predecessorLinks": len(seen_links),
        "examples": len(examples), "staticStatusComparisons": assertion_count,
    }
    return {"sources": sources, "definitions": definitions, "profiles": profiles, "bindings": bindings,
            "effective": effective, "checks": checks, "counts": counts}


def build_database(path, doc, state, input_sha, schema_path, builder_path):
    con = sqlite3.connect(path)
    try:
        con.executescript(schema_path.read_text(encoding="utf-8"))
        con.execute("INSERT INTO research_document VALUES(?,?,?,?,?,?,?,?,?)", (
            "U96", doc["version"], doc["baseCommit"], input_sha, digest(schema_path), digest(builder_path),
            "H", 0, canonical(doc)))
        for key, row in sorted(state["sources"].items()):
            con.execute("INSERT INTO source_reference VALUES(?,?,?,?)", (key, row["path"], row["sha256"], row["role"]))
        for _, row in sorted(state["definitions"].items()):
            con.execute("INSERT INTO definition_reference VALUES(?,?,?,?,?)",
                        tuple(row[k] for k in ("kind", "id", "name", "origin", "disposition")))
        for row in sorted(doc["actionDefinitions"], key=lambda r: r["id"]):
            con.execute("INSERT INTO action_definition VALUES(?,?,?)", (row["id"], row["label"], row["meaning"]))
        for row in sorted(doc["statusDefinitions"], key=lambda r: r["id"]):
            con.execute("INSERT INTO decision_status VALUES(?,?)", (row["id"], row["meaning"]))
        canonical_rules = {}
        for profile in state["profiles"].values():
            for aid, rule in profile["rules"].items():
                rid = rule_identifier(aid, rule)
                require(rid not in canonical_rules or canonical_rules[rid] == (aid, rule), "Canonical rule ID collision")
                canonical_rules[rid] = (aid, rule)
        for override in doc["overrides"]:
            for aid, rule in override["rules"].items():
                rid = rule_identifier(aid, rule)
                require(rid not in canonical_rules or canonical_rules[rid] == (aid, rule), "Canonical rule ID collision")
                canonical_rules[rid] = (aid, rule)
        for rid, (aid, rule) in sorted(canonical_rules.items()):
            con.execute("INSERT INTO action_rule VALUES(?,?,?,?,?)", (rid, aid, rule["status"], rule["reason"], canonical(rule)))
        for pid, row in sorted(state["profiles"].items()):
            con.execute("INSERT INTO action_profile VALUES(?,?,?,?)", (pid, row["label"], canonical(row["targetKinds"]), "H"))
            for aid, rule in sorted(row["rules"].items()):
                con.execute("INSERT INTO profile_rule VALUES(?,?,?)", (pid, aid, rule_identifier(aid, rule)))
        for key, row in sorted(state["bindings"].items()):
            con.execute("INSERT INTO definition_binding VALUES(?,?,?,?,?,?)", (*key, row["profileId"], row["bindingKind"], row["familyId"], canonical(row)))
        for index, row in enumerate(doc["overrides"]):
            con.execute("INSERT INTO target_override VALUES(?,?,?,?,?)", (index, *typed(row["target"]), row["reason"], row.get("profileId")))
        for key, row in sorted(state["effective"].items()):
            rule = row["rule"]
            con.execute("INSERT INTO effective_decision VALUES(?,?,?,?,?,?,?,?)", (*key, row["profileId"], rule["status"],
                row["ruleId"], canonical({"overrideChain": row["provenance"]["overrideChain"]}), canonical(row["scopeGuardIds"])))
        for row in sorted(doc["scopeGuards"], key=lambda r: r["id"]):
            con.execute("INSERT INTO scope_guard VALUES(?,?,?,?,?,?)", (row["id"], *typed(row["target"]), row["aspect"], row["scope"], row["reason"]))
        for index, row in enumerate(doc["predecessorLinks"]):
            con.execute("INSERT INTO predecessor_link VALUES(?,?,?,?,?,?,?,?)", (index, *typed(row["target"]), row["actionId"],
                        row["sourceKey"], row["profileId"], row["role"], row["note"]))
        for row in sorted(doc["contextRouting"], key=lambda r: typed(r["target"])):
            con.execute("INSERT INTO context_route VALUES(?,?,?,?,?)", (*typed(row["target"]), row["mode"], row["predecessorId"], canonical(row)))
        con.commit()
        require(con.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "Output DB integrity failed")
        require(not con.execute("PRAGMA foreign_key_check").fetchall(), "Output DB foreign-key failure")
        counts = {t: con.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0] for t in TABLES}
        con.execute("VACUUM")
        return counts
    finally:
        con.close()


def rejection_checks(root, doc, valid_db, valid_report, builder_path, work):
    mutations = []
    missing = copy.deepcopy(doc); missing["familyBindings"].pop()
    mutations.append(("missing-family-binding", missing))
    unknown = copy.deepcopy(doc); unknown["vehicleBindings"][0]["target"]["id"] = "vehicle.unknown-u96-rejection"
    mutations.append(("unknown-typed-target", unknown))
    action = copy.deepcopy(doc); del action["profiles"][0]["rules"]["salvage"]
    mutations.append(("missing-action-decision", action))
    scope = copy.deepcopy(doc); scope["scopeGuards"].pop()
    mutations.append(("lost-existing-scope-guard", scope))
    output = work / "protected.sqlite"
    report = work / "protected-report.json"
    shutil.copyfile(valid_db, output)
    report.write_text(json.dumps(valid_report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    baseline = (digest(output), digest(report))
    results = []
    for name, bad in mutations:
        source = work / f"invalid-{name}.json"
        source.write_text(json.dumps(bad, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        result = subprocess.run([sys.executable, str(builder_path), "--repo-root", str(root),
            "--input", str(source), "--output", str(output), "--report", str(report), "--force"],
            capture_output=True, text=True, check=False)
        require(result.returncode == 2, f"Invalid input was not rejected with exit 2: {name}")
        require((digest(output), digest(report)) == baseline, f"Rejected input changed good output: {name}")
        results.append({"id": f"cli-reject-{name}", "status": "pass", "detail": {
            "exitCode": result.returncode, "diagnostic": result.stderr.strip(),
            "validDatabaseCopyUnchanged": True, "validPreRejectionReportCopyUnchanged": True}})
    return results


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo-root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--input", type=Path)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--report", type=Path)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--check-rejections", action="store_true")
    args = parser.parse_args(argv)
    root = args.repo_root.resolve()
    input_path = (args.input or root / DATA / INPUT).resolve()
    output_path = (args.output or root / DATA / OUTPUT).resolve()
    report_path = (args.report or root / DATA / REPORT).resolve()
    schema_path = root / DATA / SCHEMA
    builder_path = Path(__file__).resolve()
    try:
        require(len({input_path, output_path, report_path, schema_path.resolve(), builder_path}) == 5,
                "Input/output/report/schema/builder paths must be distinct")
        require(args.force or not output_path.exists() and not report_path.exists(), "Outputs exist; use --force")
        doc = json.loads(input_path.read_text(encoding="utf-8"))
        state = validate(root, doc)
        source_before = {s["path"]: digest(root / s["path"]) for s in state["sources"].values()}
        require(output_path not in {(root / p).resolve() for p in source_before}
                and report_path not in {(root / p).resolve() for p in source_before}, "Cannot overwrite source files")
        input_sha = digest(input_path)
        with tempfile.TemporaryDirectory(prefix="u96-action-coverage-") as temp:
            work = Path(temp)
            first = work / "first.sqlite"
            table_counts = build_database(first, doc, state, input_sha, schema_path, builder_path)
            passed(state["checks"], "sqlite-integrity-and-references", {"integrity": "ok", "foreignKeyErrors": 0, "tableCounts": table_counts})
            second = work / "second.sqlite"
            build_database(second, doc, state, input_sha, schema_path, builder_path)
            require(first.read_bytes() == second.read_bytes(), "Independent builds differ byte-for-byte")
            passed(state["checks"], "deterministic-rebuild", "Two fresh SQLite files from the same input/schema/builder are byte-identical")
            report = {
                "version": "catalogue-action-coverage-validation-v0.1", "authoredDate": doc["authoredDate"],
                "baseCommit": BASE_COMMIT, "status": "pass", "epistemic": "H",
                "boundary": "Static coverage, inheritance, references and SQLite materialization; no action engine, world instances or human tests.",
                "input": {"path": str(DATA / INPUT), "sha256": input_sha},
                "database": {"path": str(DATA / OUTPUT), "sha256": digest(first), "bytes": first.stat().st_size},
                "schema": {"path": str(DATA / SCHEMA), "sha256": digest(schema_path)},
                "builder": {"path": str(DATA / builder_path.name), "sha256": digest(builder_path)},
                "counts": state["counts"], "tableCounts": table_counts, "checks": state["checks"],
                "actualCliRejectionsRequested": args.check_rejections,
                "runtimeActionExecutions": 0, "worldInstancesCreated": 0,
            }
            if args.check_rejections:
                report["checks"].extend(rejection_checks(root, doc, first, copy.deepcopy(report), builder_path, work))
            source_after = {p: digest(root / p) for p in source_before}
            require(source_before == source_after, "A pinned source changed during building")
            passed(report["checks"], "source-preservation", {"uniqueFiles": len(source_before), "sha256Unchanged": True})
            report["checkCount"] = len(report["checks"])
            report["actualCliRejectionCount"] = sum(c["id"].startswith("cli-reject-") for c in report["checks"])
            output_path.parent.mkdir(parents=True, exist_ok=True)
            report_path.parent.mkdir(parents=True, exist_ok=True)
            staged_db = output_path.with_name(output_path.name + ".u96-tmp")
            staged_report = report_path.with_name(report_path.name + ".u96-tmp")
            try:
                shutil.copyfile(first, staged_db)
                staged_report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                os.replace(staged_db, output_path)
                os.replace(staged_report, report_path)
            finally:
                staged_db.unlink(missing_ok=True); staged_report.unlink(missing_ok=True)
        print(json.dumps({"status": "pass", "definitions": 443, "actionTargets": 259,
            "effectiveDecisions": 3108, "checks": report["checkCount"],
            "cliRejections": report["actualCliRejectionCount"], "databaseSha256": report["database"]["sha256"]}))
        return 0
    except (ValidationError, KeyError, TypeError, ValueError, OSError, sqlite3.Error) as exc:
        print(f"validation error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
