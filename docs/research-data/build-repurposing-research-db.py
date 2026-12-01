#!/usr/bin/env python3
"""Load the fixed U95 research supplement and check authored snapshots statically.

This is not an action engine, transition simulator, or product test. It reads the
pinned catalogue through a read-only connection and never rebuilds that database.
All generated data are portable: no absolute paths or execution timestamps.
"""

import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import sys
import tempfile


DATA_DIR = Path("docs/research-data")
INPUT_NAME = "repurposing-materials-and-processes-v0.1-2026-12-02.json"
DB_NAME = "repurposing-research-v0.1-2026-12-02.sqlite"
REPORT_NAME = "repurposing-research-validation-2026-12-02.json"
SCHEMA_NAME = "repurposing-research-schema.sql"
BASE_COMMIT = "0751275800882318a49f14cbd8dda8637b6efb72"
BASE_DB = "docs/research-data/catalogue-research-v0.3-2026-12-02.sqlite"
BASE_DB_SHA = "5add37495f6d8a85b2ddd836616570a20f936ce5aa267872dd1c64bbdd795f8e"
PREDECESSOR = "docs/research-data/item-repurposing-contracts-v0.1-2026-12-02.json"
PREDECESSOR_SHA = "8301987302e9ab8545dabeb8bbc431290a3bfe3bba3bb5337ec0c45852ef2816"
BASELINE_MANIFEST_SHA = "4d0a2e5a2dbf84c70d6fdc4f3b3ae4d75c29fc9c8fd48ef2d47110aff7080956"
COMPARTMENTS = (
    "originalRemaining", "workInProgress", "usableOutput", "installed",
    "recoveredLimited", "lossOrUnrecovered",
)
CANDIDATE_KEYS = {
    ("item_family", "recovered-material"),
    ("item_variant", "recovered-material.paper-fragment"),
    ("item_variant", "recovered-material.textile-fragment"),
}
SOURCE_IDS = {f"U95-S{i:02d}" for i in range(1, 5)}
NULL_PARAMETERS = {
    "durationSeconds", "yield", "effectAmount", "successProbability", "quantitativeToolWear",
}
TABLES = (
    "research_document", "definition_reference", "process_profile",
    "process_definition_ref", "paper_case", "case_snapshot",
)


class ValidationError(ValueError):
    pass


def require(condition, message):
    if not condition:
        raise ValidationError(message)


def encoded(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def typed(ref):
    return ref["kind"], ref["id"]


def nonnegative_integer(value):
    return type(value) is int and value >= 0


def passed(checks, name, detail):
    checks.append({"id": name, "status": "pass", "detail": detail})


def check_baseline(root, document):
    manifest = document["baselineReferences"]
    require(len(manifest) == 22, "Expected exactly 22 pinned working-copy research-data files")
    manifest_sha = hashlib.sha256(encoded(manifest).encode("utf-8")).hexdigest()
    require(manifest_sha == BASELINE_MANIFEST_SHA, "Pinned baseline manifest changed")
    current = {}
    for entry in manifest:
        path = root / entry["path"]
        require(path.is_file(), f"Missing baseline file: {entry['path']}")
        current[entry["path"]] = digest(path)
        require(current[entry["path"]] == entry["sha256"], f"Baseline hash mismatch: {entry['path']}")
    return current


def resolve_definitions(root, document, checks):
    candidates = {typed(d): d for d in document["candidateDefinitions"]}
    require(len(document["candidateDefinitions"]) == 3 and set(candidates) == CANDIDATE_KEYS,
            "Expected one recovered-material family and two variants")
    for definition in candidates.values():
        properties = definition["properties"]
        require(properties["epistemic"] == "H" and properties["runtimeAdoption"] is False,
                "Candidate must remain an H research candidate")
        require(properties["scope"] == "research_candidate", "Candidate scope changed")
        for key in ("physicalMass", "physicalDimensions", "actualMaterialSpecification",
                    "effectAmount", "successProbability", "generalYield"):
            require(properties[key] is None, f"Candidate empirical parameter must be null: {key}")
    refs = set(candidates)
    refs.update(typed(d["parentRef"]) for d in candidates.values())
    for profile in document["processProfiles"]:
        refs.update(typed(ref) for ref in profile["definitionRefs"])
    for case in document["paperCases"]:
        refs.update(typed(asset["definitionRef"]) for asset in case["assets"])
        if "recoveredPart" in case:
            refs.add(typed(case["recoveredPart"]["definitionRef"]))
    registry = {}
    base_uri = (root / BASE_DB).resolve().as_uri() + "?mode=ro"
    with sqlite3.connect(base_uri, uri=True) as base:
        base.row_factory = sqlite3.Row
        base_counts = dict(base.execute("SELECT kind, COUNT(*) FROM definition GROUP BY kind"))
        for key in sorted(refs):
            row = base.execute("SELECT * FROM definition WHERE kind=? AND legacy_id=?", key).fetchone()
            if key in candidates:
                require(row is None, f"New candidate collides with base definition: {key}")
                definition = candidates[key]
                registry[key] = {"origin": "candidate", "name": definition["name"],
                                 "parent": typed(definition["parentRef"]), "reference": definition}
            else:
                require(row is not None, f"Unknown typed definition reference: {key[0]}/{key[1]}")
                # Project only this reference. Category raw_json may contain many
                # children; copying it would silently duplicate unrelated definitions.
                reference = {"kind": key[0], "id": key[1], "name": row["name"],
                             "scope": row["scope"], "epistemic": row["epistemic"],
                             "baseSourceDocumentId": row["source_document_id"],
                             "baseJsonPointer": row["json_pointer"]}
                registry[key] = {"origin": "base", "name": row["name"],
                                 "parent": (None, None), "reference": reference}
    require(candidates[("item_family", "recovered-material")]["parentRef"] ==
            {"kind": "item_category", "id": "tools"}, "Family parent must be existing item_category/tools")
    for key, definition in candidates.items():
        parent = typed(definition["parentRef"])
        require(parent in registry, f"Unknown candidate parent: {parent}")
        if key[0] == "item_variant":
            require(parent == ("item_family", "recovered-material"), "Variant parent changed")
    passed(checks, "candidate_scope_and_nulls", "3 H candidates; empirical parameters remain null")
    passed(checks, "typed_definition_references", f"{len(registry)} unique typed references resolved; base/candidate origins separated")
    passed(checks, "candidate_parent_references", "Existing tools category and new family parents resolve")
    return registry, base_counts


def check_authored_assertions(case):
    states = {s["id"]: s for s in case["snapshots"]}
    count = 0
    for assertion in case["authoredChecks"]:
        kind = assertion["kind"]
        selected = [states[x] for x in assertion.get("snapshots", [])]
        state = states[assertion["snapshot"]] if "snapshot" in assertion else None
        if kind in ("budget_equal", "knowledge_equal", "contents_locations_equal"):
            field = {"budget_equal": "quantities", "knowledge_equal": "retainedKnowledgeIds",
                     "contents_locations_equal": "contentsLocations"}[kind]
            require(len(selected) > 1 and all(s[field] == selected[0][field] for s in selected),
                    f"Authored comparison failed: {case['id']}/{kind}")
        elif kind == "elapsed_equals":
            require(state["elapsedTicks"] == assertion["value"], "Authored elapsed time mismatch")
        elif kind == "reservation_released":
            require(state["activeReservation"] is False, "Cancelled preparation retains reservation")
        elif kind == "expected_quantities":
            require(state["quantities"] == assertion["value"], "Authored expected quantities mismatch")
        elif kind in ("tool_identity_preserved", "durable_identity_preserved"):
            field = "toolStates" if kind == "tool_identity_preserved" else "durableItemStates"
            require(len(selected) > 1 and all(assertion["assetId"] in s[field] for s in selected),
                    f"Authored item identity missing: {kind}")
        elif kind == "fresh_task_shortage":
            task, recovered = case["nextTask"], case["recoveredPart"]
            available = state["quantities"]["originalRemaining"]
            require(task["requiredCondition"] == "fresh" and task["compatibleAvailablePortions"] == available,
                    "Fresh task counts used portions as fresh")
            require(task["meetsRequirement"] is False and available < task["requiredPortions"],
                    "Authored fresh-material shortage mismatch")
            require(recovered["fresh"] is False and recovered["newWholeRoll"] is False and
                    recovered["physicalPerformance"] is None, "Used tape must not be refunded as a fresh roll")
        elif kind == "blocked_resume_preserves_workpiece":
            for before_id, after_id in assertion["pairs"]:
                before, after = states[before_id], states[after_id]
                require(after["stage"] == "resume_failed" and
                        not all(after["conditions"].values()), "Resume failure lacks a blocking condition")
                for field in ("quantities", "sourceLocation", "outputLocation", "retainedKnowledgeIds",
                              "toolStates", "contentsLocations", "durableItemStates",
                              "originalFunctionAvailable", "irreversibleChanged"):
                    require(before[field] == after[field], f"Blocked resume changes {field}")
                require(after["elapsedTicks"] - before["elapsedTicks"] == 1,
                        "Authored blocked-resume attempt cost mismatch")
        else:
            raise ValidationError(f"Unknown authored check: {kind}")
        count += 1
    return count


def validate_document(root, document, checks):
    require(document["version"] == "repurposing-materials-and-processes-v0.1" and
            document["baseCommit"] == BASE_COMMIT, "Document version/base commit mismatch")
    require(document["authoredDate"] == "2026-12-02", "Fixed research date mismatch")
    require(document["baseDatabase"] == {"path": BASE_DB, "sha256": BASE_DB_SHA}, "Base DB pin changed")
    predecessor = document["predecessorContract"]
    require(predecessor["path"] == PREDECESSOR and predecessor["sha256"] == PREDECESSOR_SHA and
            predecessor["historicalFileModified"] is False, "Predecessor contract pin changed")
    policy = document["policy"]
    require(policy["productFeatureFreeze"] == "U21" and policy["productionExclusion"] == "D24" and
            policy["functionalAbstraction"] == "D25", "Research boundary changed")
    for key in ("runtimeAdoption", "instanceGeneration", "copyWholeCatalogueDatabase", "crossMaterialExchange",
                "quantityGuaranteesShapeOrSuitability", "universalPartsSubstitution", "automaticCordageGauzeOrBlankPaper",
                "toolWearPolicySelected", "paperCaseNumbersAreEmpirical", "externalCodeCopied"):
        require(policy[key] is False, f"Research policy must remain false: {key}")
    require(tuple(policy["compartments"]) == COMPARTMENTS, "Material compartment contract changed")
    boundary = document["validationBoundary"]
    require(boundary["staticReferenceAndSnapshotChecksOnly"] is True and
            boundary["stateSimulatorExecuted"] is False and boundary["wholeCatalogueDatabaseRebuilt"] is False,
            "Static validation boundary changed")
    require(all(boundary[k] == 0 for k in ("gameCommandsExecuted", "productTestsExecuted",
                                           "observedParticipants", "worldInstancesCreated")),
            "Research must not claim engine or participant execution")
    passed(checks, "fixed_research_boundaries", "U21/D24/D25; static snapshots only; runtime/game/people counts zero")
    sources = document["evidenceSources"]
    require(len(sources) == 4 and {s["id"] for s in sources} == SOURCE_IDS, "Expected exactly four source records")
    require(all(s["url"].startswith("https://") and s["readScope"] and s["limit"] for s in sources),
            "Source scope/limitation metadata missing")
    passed(checks, "source_reference_shape", "4 source IDs and scope/limit metadata; source entailment is not checked by this program")
    old_contract = json.loads((root / PREDECESSOR).read_text(encoding="utf-8"))
    old_ids = {p["id"] for p in old_contract["profiles"]}
    require(set(predecessor["supplementedProfileIds"]) <= old_ids, "Unknown U94 profile link")
    passed(checks, "predecessor_links", "4 supplemented U94 profiles exist; historical records unchanged")
    registry, base_counts = resolve_definitions(root, document, checks)
    profiles = {p["id"]: p for p in document["processProfiles"]}
    require(len(profiles) == len(document["processProfiles"]) == 5, "Expected five unique process profiles")
    for profile in profiles.values():
        require(profile["epistemic"] == "H" and profile["runtimeAdoption"] is False and
                profile["executableRule"] is False, "Process must remain a non-executable H profile")
        require(set(profile["generalParameters"]) == NULL_PARAMETERS and
                all(v is None for v in profile["generalParameters"].values()), "General process parameters must remain null")
        require(profile["evidenceSourceIds"] and set(profile["evidenceSourceIds"]) <= SOURCE_IDS,
                "Unknown process source ID")
        ref_keys = [(r["kind"], r["id"], r["role"]) for r in profile["definitionRefs"]]
        require(len(ref_keys) == len(set(ref_keys)), "Duplicate process role reference")
        require(all(r["epistemic"] == "H" and r["condition"] for r in profile["definitionRefs"]),
                "Unconditional or non-H process mapping")
        require(profile["sameAssetCompatibleRolesAllowed"] is True and
                profile["physicalFeasibilityDistinctFromPermission"] is True, "Role/permission distinction lost")
    passed(checks, "process_scope_parameters_and_sources", "5 H/non-executable profiles; null parameters and explicit conditions/source IDs")
    cases = {c["id"]: c for c in document["paperCases"]}
    require(len(cases) == len(document["paperCases"]) == 6, "Expected six unique authored cases")
    all_snapshot_ids = set()
    assertion_count = 0
    for case in cases.values():
        require(case["epistemic"] == "H" and case["caseType"] == "authored_static_comparison" and
                case["generalRuleAdoption"] is False and case["executedInProduct"] is False and
                case["stateSimulatorExecuted"] is False and case["observedParticipants"] == 0,
                "Case must remain an authored H comparison")
        require(set(case["processIds"]) <= set(profiles) and case["primaryProcessId"] in case["processIds"],
                "Unknown case process reference")
        budget = case["materialBudget"]
        require(nonnegative_integer(budget["total"]) and budget["total"] > 0 and
                budget["realWorldMassEquivalent"] is None, "Invalid authored material budget")
        require(nonnegative_integer(case["priorSetupTimeTicks"]), "Invalid prior setup time")
        assets = {a["id"]: a for a in case["assets"]}
        require(len(assets) == len(case["assets"]) and case["sourceAssetId"] in assets,
                "Duplicate/missing case asset identity")
        source_ref = typed(assets[case["sourceAssetId"]]["definitionRef"])
        permitted_refs = {typed(r) for p in case["processIds"] for r in profiles[p]["definitionRefs"]
                          if r["role"] in ("input", "consumable")}
        require(source_ref in permitted_refs, "Source asset not mapped to an explicit process input")
        seen = {}
        for state in case["snapshots"]:
            require(state["id"] not in all_snapshot_ids, "Duplicate snapshot ID")
            all_snapshot_ids.add(state["id"])
            quantities = state["quantities"]
            require(set(quantities) == set(COMPARTMENTS) and all(nonnegative_integer(v) for v in quantities.values()),
                    f"Material budget has invalid compartments: {state['id']}")
            require(sum(quantities.values()) == budget["total"], f"Material budget growth/loss mismatch: {state['id']}")
            require(state["materialKind"] == budget["materialKind"] and state["unitId"] == budget["unitId"],
                    "Material budget changes unit or material kind")
            require(nonnegative_integer(state["elapsedTicks"]) and nonnegative_integer(state["totalSpentTicks"]) and
                    state["totalSpentTicks"] == case["priorSetupTimeTicks"] + state["elapsedTicks"],
                    "Snapshot elapsed/total time mismatch")
            require(type(state["originalFunctionAvailable"]) is bool and type(state["irreversibleChanged"]) is bool,
                    "Snapshot function flags must be booleans")
            require(set(state["conditions"]) == {"canAccess", "toolAvailable"} and
                    all(type(v) is bool for v in state["conditions"].values()), "Invalid access/tool conditions")
            if case["originalFunctionRestorationForbiddenAfterIrreversibleChange"] and state["irreversibleChanged"]:
                require(state["originalFunctionAvailable"] is False, "Original function restored after irreversible change")
            previous_id = state["previousSnapshotId"]
            if previous_id is not None:
                require(previous_id in seen, "Snapshot predecessor must be earlier in the same case")
                previous = seen[previous_id]
                require(previous["branch"] == state["branch"] and previous["elapsedTicks"] <= state["elapsedTicks"],
                        "Snapshot branch/time order mismatch")
                require(not previous["irreversibleChanged"] or state["irreversibleChanged"], "Irreversible history was reset")
                require(previous["retainedKnowledgeIds"] == state["retainedKnowledgeIds"],
                        "Authored physical transformation silently adds/removes learned knowledge")
            for field in ("toolStates", "contentsLocations", "durableItemStates"):
                require(set(state[field]) <= set(assets), f"Unknown asset in {field}")
            for tool_id, tool in state["toolStates"].items():
                require(assets[tool_id]["role"] == "tool" and tool["quantitativeWear"] is None,
                        "Support tool identity/wear contract mismatch")
            if quantities["usableOutput"]:
                require(state["outputLocation"] is not None, "Usable output has no location")
            seen[state["id"]] = state
        output = case.get("outputProfile")
        if output:
            output_assets = [a for a in assets.values() if a["role"] == "output"]
            require(len(output_assets) == 1, "Authored output identity missing")
            candidate = registry[typed(output_assets[0]["definitionRef"])]["reference"]
            properties = candidate["properties"]
            require(properties["materialKind"] == budget["materialKind"], "Output crosses material kinds")
            require(set(properties["requiredInstanceFields"]) <= set(output), "Output profile lacks required lineage/state fields")
            portion = output["originPortion"]
            require(output["originAssetId"] == portion["sourceAssetId"] == case["sourceAssetId"] and
                    portion["unitId"] == budget["unitId"] and portion["compartment"] == "usableOutput",
                    "Output portion does not trace the same source budget")
        if "recoveredPart" in case:
            part = case["recoveredPart"]
            portion = part["originPortion"]
            require(typed(part["definitionRef"]) == source_ref and
                    part["originAssetId"] == portion["sourceAssetId"] == case["sourceAssetId"] and
                    portion["unitId"] == budget["unitId"] and portion["compartment"] == "recoveredLimited",
                    "Recovered portion changes source identity or definition")
        assertion_count += check_authored_assertions(case)
    require(len(all_snapshot_ids) == 21, "Expected 21 explicit snapshots")
    passed(checks, "authored_case_declarations", "6 H authored comparisons; no engine, participant, or general-rule adoption")
    passed(checks, "material_budget_conservation", "21 static snapshots sum to their own same-material/unit authored budget; not a mass claim")
    passed(checks, "snapshot_order_and_time", "Predecessors stay in each branch; time is nondecreasing and includes prior setup")
    passed(checks, "irreversible_function_and_knowledge", "No authored original-function restoration; learned knowledge survives physical changes")
    passed(checks, "asset_output_and_recovery_lineage", "Existing support/durable/contents IDs, candidate output fields and same-source recovered tape resolve")
    passed(checks, "authored_comparison_assertions", f"{assertion_count} declared comparison assertions evaluated against supplied snapshots")
    for case in cases.values():
        if "continuationOf" not in case:
            continue
        continuation = case["continuationOf"]
        prior_case = cases[continuation["caseId"]]
        prior = next(s for s in prior_case["snapshots"] if s["id"] == continuation["snapshotId"])
        require(case["sourceAssetId"] == prior_case["sourceAssetId"] and case["materialBudget"] == prior_case["materialBudget"],
                "Continuation changes source/budget identity")
        profile_ref = case["outputProfileRef"]
        require(profile_ref == {"caseId": prior_case["id"], "field": "outputProfile", "outputAssetId": "P2"} and
                prior_case.get("outputProfile"), "Continuation output profile reference mismatch")
        for state in case["snapshots"]:
            if state["previousSnapshotId"] is None:
                for field in ("quantities", "elapsedTicks", "sourceLocation", "outputLocation", "retainedKnowledgeIds",
                              "originalFunctionAvailable", "irreversibleChanged"):
                    require(state[field] == prior[field], f"Continuation loses prior {field}")
    passed(checks, "continuation_preserves_prior_work", "RP06 starts from RP02 paused source/output/budget/time/knowledge; changed access/tool location are explicit")
    return registry, base_counts, assertion_count


def build_database(path, schema, document, registry, input_sha):
    with sqlite3.connect(path) as connection:
        connection.executescript(schema)
        connection.execute("INSERT INTO research_document VALUES (?,?,?,?,?,?,?,?,?,?,?)", (
            "U95", document["version"], document["authoredDate"], document["baseCommit"], input_sha,
            BASE_DB_SHA, PREDECESSOR_SHA, 0, encoded(document["evidenceSources"]),
            encoded(document["policy"]), encoded(document)))
        for (kind, identifier), ref in sorted(registry.items()):
            connection.execute("INSERT INTO definition_reference VALUES (?,?,?,?,?,?,?,?)", (
                kind, identifier, ref["origin"], ref["name"], "H", *ref["parent"], encoded(ref["reference"])))
        for profile in document["processProfiles"]:
            connection.execute("INSERT INTO process_profile VALUES (?,?,?,?,?,?,?)", (
                profile["id"], profile["label"], profile["operation"], "H", 0, 0, encoded(profile)))
            for ordinal, ref in enumerate(profile["definitionRefs"]):
                connection.execute("INSERT INTO process_definition_ref VALUES (?,?,?,?,?,?,?)", (
                    profile["id"], ordinal, ref["kind"], ref["id"], ref["role"], "H", ref["condition"]))
        for case in document["paperCases"]:
            budget = case["materialBudget"]
            connection.execute("INSERT INTO paper_case VALUES (?,?,?,?,?,?,?,?,?,?)", (
                case["id"], case["label"], case["primaryProcessId"], "H", budget["materialKind"],
                budget["unitId"], budget["total"], case["priorSetupTimeTicks"], encoded(case["processIds"]), encoded(case)))
            for ordinal, state in enumerate(case["snapshots"]):
                values = (state["id"], case["id"], ordinal, state["branch"], state["previousSnapshotId"],
                          state["stage"], state["elapsedTicks"], state["totalSpentTicks"], state["materialKind"],
                          state["unitId"], budget["total"], *(state["quantities"][k] for k in COMPARTMENTS),
                          int(state["originalFunctionAvailable"]), int(state["irreversibleChanged"]),
                          state["sourceLocation"], state["outputLocation"], encoded(state))
                connection.execute("INSERT INTO case_snapshot VALUES (" + ",".join("?" for _ in values) + ")", values)
        connection.commit()
        integrity = connection.execute("PRAGMA integrity_check").fetchall()
        foreign_keys = connection.execute("PRAGMA foreign_key_check").fetchall()
        require(integrity == [("ok",)], "Supplement SQLite integrity check failed")
        require(foreign_keys == [], "Supplement SQLite foreign-key check failed")
        counts = {table: connection.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0] for table in TABLES}
    return counts


def check_cli_rejections(root, input_document, valid_db, temp_dir):
    results = []
    for name, fragment in (("unknown_typed_id", "Unknown typed definition reference"),
                           ("material_budget_growth", "Material budget")):
        bad = json.loads(json.dumps(input_document))
        if name == "unknown_typed_id":
            bad["processProfiles"][0]["definitionRefs"][0]["id"] = "unknown.u95-rejection-only"
        else:
            bad["paperCases"][0]["snapshots"][0]["quantities"]["usableOutput"] += 1
        bad_path = temp_dir / f"{name}.json"
        bad_path.write_text(json.dumps(bad, ensure_ascii=False), encoding="utf-8")
        existing = temp_dir / f"{name}.sqlite"
        existing_report = temp_dir / f"{name}-report.json"
        shutil.copyfile(valid_db, existing)
        existing_report.write_text('{"preservationMarker":true}\n', encoding="utf-8")
        before, report_before = digest(existing), digest(existing_report)
        command = [sys.executable, str(Path(__file__).resolve()), "--repo-root", str(root),
                   "--input", str(bad_path), "--output", str(existing), "--report", str(existing_report), "--force"]
        process = subprocess.run(command, capture_output=True, text=True, timeout=30, check=False)
        require(process.returncode != 0 and fragment in process.stderr,
                f"CLI rejection failed: {name}; {process.stderr.strip()}")
        require(digest(existing) == before and digest(existing_report) == report_before,
                f"Rejected input changed existing normal output: {name}")
        results.append({"id": name, "exitCode": process.returncode, "expectedErrorFragment": fragment,
                        "observedError": process.stderr.strip(), "existingValidDatabaseUnchanged": True,
                        "existingReportMarkerUnchanged": True, "reportFixtureMeaning": "Synthetic preservation marker; the database fixture is an actual validated output copy.", "databaseSha256Before": before,
                        "databaseSha256After": digest(existing), "reportMarkerSha256Before": report_before,
                        "reportMarkerSha256After": digest(existing_report), "fixtureStoredInRepository": False})
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo-root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--input", type=Path)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--report", type=Path)
    parser.add_argument("--force", action="store_true", help="Replace only validated supplementary output")
    parser.add_argument("--check-rejections", action="store_true", help="Run two invalid-input CLI checks in a private temporary directory")
    args = parser.parse_args()
    root = args.repo_root.resolve()
    def destination(path, default):
        result = path if path is not None else DATA_DIR / default
        return (root / result).resolve() if not result.is_absolute() else result.resolve()
    input_path = destination(args.input, INPUT_NAME)
    output_path = destination(args.output, DB_NAME)
    report_path = destination(args.report, REPORT_NAME)
    schema_path = root / DATA_DIR / SCHEMA_NAME
    document = json.loads(input_path.read_text(encoding="utf-8"))
    checks = []
    before = check_baseline(root, document)
    passed(checks, "baseline_hashes_before", "22 pinned files present in this working copy match before reading/loading; this is not the full remote research-data inventory")
    protected = {root / entry["path"] for entry in document["baselineReferences"]}
    protected |= {input_path, schema_path.resolve(), Path(__file__).resolve(), root / DATA_DIR / INPUT_NAME}
    require(output_path not in protected and report_path not in protected and output_path != report_path,
            "Output path would overwrite protected input or another output")
    require(output_path.suffix == ".sqlite" and report_path.suffix == ".json", "Output file type mismatch")
    if not args.force:
        require(not output_path.exists() and not report_path.exists(), "Output exists; use --force to replace validated supplementary output")
    registry, base_counts, assertions = validate_document(root, document, checks)
    input_sha = digest(input_path)
    schema = schema_path.read_text(encoding="utf-8")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    # The database is built and validated before replacement. Invalid inputs do
    # not touch an existing normal database or report.
    with tempfile.TemporaryDirectory(prefix="u95-static-", dir=output_path.parent) as temporary:
        temp_dir = Path(temporary)
        built = temp_dir / DB_NAME
        table_counts = build_database(built, schema, document, registry, input_sha)
        passed(checks, "supplement_table_counts", table_counts)
        passed(checks, "sqlite_integrity", "PRAGMA integrity_check returned ok")
        passed(checks, "sqlite_foreign_keys", "PRAGMA foreign_key_check returned zero rows")
        rebuilt = temp_dir / "repeat.sqlite"
        build_database(rebuilt, schema, document, registry, input_sha)
        require(digest(built) == digest(rebuilt), "Same input/schema did not reproduce byte-identical SQLite")
        passed(checks, "deterministic_rebuild", "Two fresh loads of the same input/schema produced identical SQLite bytes")
        rejections = check_cli_rejections(root, document, built, temp_dir) if args.check_rejections else []
        for rejection in rejections:
            passed(checks, "cli_reject_" + rejection["id"], "Actual CLI rejected input and preserved a validated database copy and a synthetic report marker")
        after = check_baseline(root, document)
        require(before == after, "Pinned working-copy baseline files changed during supplementary build")
        passed(checks, "baseline_hashes_after", "All 22 pinned working-copy file hashes unchanged after loading and checks; remote tree preservation is checked separately")
        base_ref_count = sum(r["origin"] == "base" for r in registry.values())
        report = {
            "version": "repurposing-research-validation-v0.1", "authoredDate": "2026-12-02",
            "baseCommit": BASE_COMMIT, "status": "static_research_validation_passed",
            "input": {"path": str(DATA_DIR / INPUT_NAME), "sha256": input_sha},
            "schema": {"path": str(DATA_DIR / SCHEMA_NAME), "sha256": digest(schema_path)},
            "builder": {"path": str(DATA_DIR / Path(__file__).name), "sha256": digest(Path(__file__))},
            "output": {"path": str(DATA_DIR / DB_NAME), "sha256": digest(built), "bytes": built.stat().st_size},
            "counts": {"tables": len(TABLES), "tableRows": table_counts,
                       "baseDatabaseDefinitionRows": sum(base_counts.values()), "baseDatabaseRowsByKind": base_counts,
                       "referencedExistingDefinitions": base_ref_count, "newCandidateDefinitions": 3,
                       "candidateFamilies": 1, "candidateVariants": 2, "processProfiles": 5,
                       "processDefinitionRefOccurrences": sum(len(p["definitionRefs"]) for p in document["processProfiles"]),
                       "authoredPaperCases": 6, "staticSnapshots": 21, "declaredComparisonAssertions": assertions,
                       "sourceRecords": 4, "preservedBaselineFiles": 22, "staticCheckRecords": len(checks),
                       "actualCliRejectionCases": len(rejections)},
            "checks": checks, "cliRejectionCases": rejections,
            "baselineIntegrity": [{"path": entry["path"], "sha256Before": before[entry["path"]],
                                   "sha256After": after[entry["path"]], "unchanged": True}
                                  for entry in document["baselineReferences"]],
            "execution": {"portableCommand": "python docs/research-data/build-repurposing-research-db.py --repo-root . --check-rejections",
                          "regenerateExistingSupplement": "add --force", "sourceEntailmentAutomaticallyChecked": False,
                          "externalCodeCopied": False, "absoluteExecutionPathsStoredInDatabase": False,
                          "executionTimestampsStoredInDatabase": False, "productTestsExecuted": 0,
                          "stateSimulatorExecuted": False, "gameCommandsExecuted": 0, "observedParticipants": 0,
                          "wholeCatalogueDatabaseRebuilt": False, "baselineDatabaseModified": False,
                          "baselinePreservationScope": "22 pinned files present in this working copy; not the full remote research-data inventory. Remote tree preservation is checked separately.",
                          "remoteTreePreservationCheckedByThisBuilder": False},
            "limits": ["Only authored references, constraints and snapshots were checked; no action execution or generated transitions.",
                       "Case budgets/ticks are authored integers, not real-world mass, empirical yield, physical safety or original-game values.",
                       "Four source records are checked structurally; their claims and interpretation require the accompanying research review.",
                       "The base catalogue still has 440 definitions, 183 item variants and 54 item families; the three candidates are a separate supplement."]}
        # Serialize before replacement; keep the staged report on its target
        # filesystem so os.replace is atomic even when destinations differ.
        staged_report = None
        try:
            with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=report_path.parent,
                                             prefix="u95-report-", suffix=".json", delete=False) as handle:
                json.dump(report, handle, ensure_ascii=False, indent=2)
                handle.write("\n")
                staged_report = Path(handle.name)
            os.replace(built, output_path)
            os.replace(staged_report, report_path)
        finally:
            if staged_report is not None and staged_report.exists():
                staged_report.unlink()
    print(json.dumps({"status": "ok", "tables": len(TABLES), "rows": table_counts,
                      "staticCheckRecords": len(checks), "cliRejectionCases": len(rejections),
                      "databaseSha256": digest(output_path)}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except (ValidationError, KeyError, TypeError, ValueError, OSError, sqlite3.Error, StopIteration) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        raise SystemExit(2)
