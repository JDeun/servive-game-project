#!/usr/bin/env python3
"""Build the U93 research overlay without changing the pinned U89 catalogue.

The output copies the existing research database and adds only three context
tables plus a coverage view. No game instances, inventory or spawn rules are
generated. --check-rejections exercises two invalid inputs against private
copies of an existing output before publishing the successful database.
"""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
import json
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import sys
import tempfile


BASE_COMMIT = "99b57fd23bc2919e5508bc181ccc895448a6ab6e"
BASE_DB_NAME = "catalogue-research-v0.2-2026-12-01.sqlite"
BASE_DB_SHA256 = "86b037e99b772479133f249cde6f2e88c9ccd61ede3b3d5d68a021a51e20149f"
BASE_DB_GIT_BLOB = "ef15cf383c0d208eae8d6d1cbf2e921bfbccbdcb"
CONTEXT_NAME = "facility-context-bindings-v0.1-2026-12-02.json"
DATA_DIRECTORY = Path("docs/research-data")
MODES = {"conditional_assets", "composite_facilities", "service_context", "unknown"}
ROLES = {
    "candidate_sale", "operating_equipment", "service_input", "loan_candidate",
    "child_function", "service_contract", "compatibility_target", "operating_space",
    "personal_allocation", "conditional_function",
}
WORLD_FIELDS = {
    "actualStock", "operatingState", "accessState", "ownerId", "serviceCapacity", "spawnProbability",
}
EXPECTED_MODE_COUNTS = {
    "conditional_assets": 6, "composite_facilities": 3, "service_context": 24, "unknown": 1,
}
BASELINE_SOURCE_SHA256 = {
    "building-facility-catalogue-candidates-2026-12-01.json": "18b36f281c96cb7a3a5cda76168f88cafcec9441f4d2a26897e9dd52a31f5976",
    "facility-distribution-candidates-2026-12-01.json": "b7013b931dfb9efbc633cc3752a7c14ef1629bfd6b438e8f71c7a954a6330dbd",
    "mobility-catalogue-candidates-2026-12-01.json": "017e225a0579ca61719ef8b1fdd7dc573ad955c15a78d0751e4d2ceafafa4332",
    "item-catalogue-candidates-v0.3-2026-12-01.json": "74699ec85c68b413eccffb5ccdd85478c4795308a76f4032de45a663ee007c68",
    "catalogue-research-extension-2026-12-01.json": "b979132e892909d151c2837b670259555dd8b447aa5717dcec6949e2159b73ae",
    "catalogue-functional-abstraction-v0.1-2026-12-01.json": "5cc0c53f042d890c6be1cab4ee75653796628dffa325d924f597811184a4b3d4",
}
ALLOWED_CONTEXT_KEYS = {
    "id", "facilityRef", "mode", "epistemic", "label", "rationale", "conditions",
    "unknownWorldState", "definitionRefs",
}
LEGACY_FILES = {
    "building-facility-catalogue-candidates-2026-12-01.json",
    "facility-distribution-candidates-2026-12-01.json",
    "mobility-catalogue-candidates-2026-12-01.json",
    "item-catalogue-candidates-v0.3-2026-12-01.json",
    "catalogue-research-extension-2026-12-01.json",
    "catalogue-specification-profiles-v0.1-2026-12-01.json",
    "catalogue-functional-abstraction-v0.1-2026-12-01.json",
    "catalogue-functional-abstraction-review-2026-12-01.json",
    "catalogue-research-schema.sql", "catalogue-research-profiles-schema.sql",
    "build-catalogue-research-db.py", "catalogue-research-2026-12-01.sqlite",
    BASE_DB_NAME, "catalogue-research-validation-2026-12-01.json",
    "catalogue-research-validation-v0.2-2026-12-01.json",
}


def compact(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def digest_bytes(value):
    return hashlib.sha256(value).hexdigest()


def digest_file(path):
    return digest_bytes(path.read_bytes())


def require(condition, message):
    if not condition:
        raise ValueError(message)


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def quoted_identifier(name):
    return '"' + name.replace('"', '""') + '"'


def table_snapshot(connection, table_names):
    result = {}
    for name in sorted(table_names):
        rows = [compact(dict(row)) for row in connection.execute(
            f"SELECT * FROM {quoted_identifier(name)}")]
        rows.sort()
        result[name] = {"rows": len(rows), "sha256": digest_bytes(compact(rows).encode("utf-8"))}
    return result


def schema_snapshot(connection):
    return {row["name"]: dict(row) for row in connection.execute(
        "SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY name")}


def append_check(report, name, passed, details=None):
    item = {"name": name, "passed": bool(passed)}
    if details is not None:
        item["details"] = details
    report["checks"].append(item)
    require(passed, f"Check failed: {name}")


def validate_source_hashes(data, repo_root, report):
    entries = data.get("baselineReferences", [])
    expected = {str(DATA_DIRECTORY / name): sha for name, sha in BASELINE_SOURCE_SHA256.items()}
    require(isinstance(entries, list) and len(entries) == len(expected),
            "All six baseline source references are required")
    require({entry.get("path") for entry in entries} == set(expected),
            "Baseline source reference set changed")
    results = []
    for entry in entries:
        path = repo_root / entry["path"]
        content = path.read_bytes()
        sha256 = digest_bytes(content)
        blob = hashlib.sha1(f"blob {len(content)}\0".encode() + content).hexdigest()
        require(entry.get("gitCommit") == BASE_COMMIT and entry.get("sha256") == expected[entry["path"]]
                and sha256 == expected[entry["path"]] and entry.get("gitBlobSha") == blob,
                f"Pinned source hash mismatch: {entry['path']}")
        results.append({"path": entry["path"], "sha256": sha256, "gitBlobSha": blob})
    report["baselineSources"] = results
    append_check(report, "six_pinned_source_files_and_git_blob_hashes", True,
                 {"sourceCount": len(results)})
    return {entry["path"]: entry["sha256"] for entry in results}


def validate_contexts(data, connection, report):
    require(data.get("version") == "facility-context-bindings-v0.1", "Unsupported context version")
    require(data.get("baseCommit") == BASE_COMMIT, "Context baseCommit must match the pinned U92 head")
    require(data.get("epistemic") == "H", "Context document must remain an authored H")
    require(data.get("baseDatabase", {}).get("sha256") == BASE_DB_SHA256,
            "Context document must identify the pinned U89 database")
    require(data.get("baseDatabase", {}).get("gitBlobSha") == BASE_DB_GIT_BLOB,
            "Context document base database Git blob mismatch")
    policy = data.get("policy", {})
    require(policy.get("productFeatureFreeze") == "U21", "U21 research boundary is required")
    require(policy.get("functionalAbstraction") == "D25" and policy.get("productionExclusion") == "D24"
            and policy.get("runtimeAdoption") is False,
            "D25/D24 research-only policies must remain explicit")
    require(policy.get("instanceGeneration") is False and policy.get("noAutomaticInventory") is True,
            "Contexts must not generate stock or world instances")
    require(policy.get("quantityPolicy") == "authored_finite_instances_only_else_unknown",
            "Quantity/instance policy must preserve unassigned actual state")
    contexts = data.get("contexts")
    require(isinstance(contexts, list), "contexts must be an array")
    all_defs = {(row["kind"], row["legacy_id"]) for row in connection.execute(
        "SELECT kind,legacy_id FROM definition")}
    expected_gaps = {row[0] for row in connection.execute(
        "SELECT legacy_id FROM facility_functions WHERE legacy_profile_id IS NULL")}
    require(len(expected_gaps) == 34, "Pinned catalogue no longer has the expected 34 legacy gaps")
    expected_production = {row[0] for row in connection.execute(
        "SELECT legacy_id FROM facility_functions WHERE legacy_profile_id = 'production'")}
    legacy = data.get("legacyPolicy", {})
    require(all(legacy.get(key) is True for key in (
        "preserveOriginal12Profiles", "preserveOriginal21FacilityMappings",
        "legacyNullsRemainUnmodified", "allPriorMappingsAreCandidateOnly")),
        "Legacy mappings must remain unchanged authored candidates")
    production = legacy.get("productionProfile", {})
    require(set(production.get("facilityIds", [])) == expected_production,
            "D24 review must name all three legacy production-profile facilities")
    require(production.get("reviewFlag") == "requires_D24_filter",
            "Legacy production links must expose a D24 review flag")
    require(production.get("runtimeFilterImplemented") is False,
            "Research review does not implement a runtime scope filter")
    require(set(production.get("excludedActionDomains", [])) == {
        "crop_production", "fishing_and_aquaculture", "livestock_breeding_and_production",
        "continuous_self_sufficient_production_economy", "detailed_npc_production",
    }, "D24 excluded action domains must remain explicit")
    require(set(production.get("retainedAssetUses", [])) == {
        "authored_finite_existing_stock", "simple_repair", "cooking_and_preservation", "limited_crafting",
    }, "D24 must not exclude every use of a factory/farm/workshop asset")
    ids, facilities, references = set(), set(), []
    for index, context in enumerate(contexts):
        require(isinstance(context, dict) and set(context) == ALLOWED_CONTEXT_KEYS,
                f"Context {index}: unsupported or missing fields")
        require(nonempty(context.get("id")) and context["id"] not in ids,
                f"Context {index}: missing/duplicate id")
        ids.add(context["id"])
        ref = context["facilityRef"]
        require(isinstance(ref, dict) and set(ref) == {"kind", "id"} and ref["kind"] == "facility",
                f"Context {index}: facilityRef must be a typed facility reference")
        target = (ref["kind"], ref["id"])
        require(target in all_defs, f"Unknown facility definition: {target}")
        require(ref["id"] not in facilities, f"Duplicate facility context: {ref['id']}")
        facilities.add(ref["id"])
        require(context.get("epistemic") == "H", f"Context {context['id']} must remain H")
        require(context["mode"] in MODES, f"Context {context['id']}: unknown mode")
        require(nonempty(context["label"]) and nonempty(context["rationale"]),
                f"Context {context['id']}: label/rationale required")
        conditions = context["conditions"]
        require(isinstance(conditions, dict) and set(conditions) == {
            "regionalBinding", "seasonalVariation", "crisisPhase", "acquisitionBoundary",
        } and all(nonempty(value) for value in conditions.values()),
            f"Context {context['id']}: all four authored condition lenses are required")
        state = context["unknownWorldState"]
        require(isinstance(state, dict) and set(state) == WORLD_FIELDS
                and all(value is None for value in state.values()),
                f"Context {context['id']}: actual stock/state/capacity/probability must remain null")
        refs = context["definitionRefs"]
        require(isinstance(refs, list), f"Context {context['id']}: definitionRefs must be an array")
        unique_refs = set()
        for ri, item in enumerate(refs):
            require(isinstance(item, dict) and set(item) == {"kind", "id", "role", "condition", "epistemic"},
                    f"Context {context['id']}: invalid reference fields")
            target = (item["kind"], item["id"])
            require(target in all_defs, f"Unknown typed definition reference: {target}")
            require(item["epistemic"] == "H", f"Context reference {context['id']}/{ri} must remain H")
            require(item["role"] in ROLES and nonempty(item["condition"]),
                    f"Context {context['id']}: explicit role and condition required")
            unique = (*target, item["role"])
            require(unique not in unique_refs, f"Context {context['id']}: duplicate typed role reference")
            unique_refs.add(unique)
            require(target not in {("item_family", "seed"), ("item_family", "grow-tool")},
                    "New contexts must not reintroduce D24 production families")
            if context["mode"] == "composite_facilities":
                require(item["kind"] == "facility" and item["role"] == "child_function",
                        "Composite context must reference authored child functions, not flattened stock")
            references.append((context["id"], ri, item))
        if context["mode"] == "unknown":
            require(ref["id"] == "facility.unknown" and not refs,
                    "Unknown facility must retain unknown content with no inferred definition references")
        if ref["id"] == "facility.unknown":
            require(context["mode"] == "unknown", "Unknown facility must not imply an empty/known inventory")
    require(facilities == expected_gaps, f"Context coverage mismatch: missing={sorted(expected_gaps-facilities)}, extra={sorted(facilities-expected_gaps)}")
    counts = dict(Counter(context["mode"] for context in contexts))
    require(counts == EXPECTED_MODE_COUNTS, "The explicitly reviewed mode partition changed")
    unresolved = data.get("unresolvedBindings", [])
    for binding in unresolved:
        for ref in binding.get("targetDefinitionRefs", []):
            require(set(ref) == {"kind", "id"} and (ref["kind"], ref["id"]) in all_defs,
                    f"Unknown unresolved binding definition reference: {ref}")
    require(any(x.get("id") == "U93-U01-vehicle-fuel" and x.get("value") is None
                and x.get("substituteFamilyId") is None for x in unresolved),
            "Vehicle fuel catalogue gap must remain unresolved, without cooking-energy substitution")
    append_check(report, "exact_34_gap_coverage_and_typed_references", True,
                 {"contexts": len(contexts), "definitionReferences": len(references), "modeCounts": counts})
    append_check(report, "authored_H_null_world_state_and_no_generation", True,
                 {"unknownWorldFieldsPerContext": sorted(WORLD_FIELDS), "worldInstancesCreated": 0})
    append_check(report, "D24_legacy_review_and_unresolved_vehicle_fuel", True,
                 {"productionFacilityIds": sorted(expected_production), "runtimeScopeFilterImplemented": False})
    return contexts, references


def insert_contexts(connection, data, input_path, input_bytes, contexts, references):
    document_id = "U93-facility-contexts"
    connection.execute(
        "INSERT INTO context_document VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
        (document_id, 1, BASE_COMMIT, BASE_DB_SHA256, input_path.name, digest_bytes(input_bytes),
         data["authoredDate"], "H", compact(data["policy"]), compact(data["legacyPolicy"]),
         compact(data["unresolvedBindings"]), compact(data)))
    # All SQL values are bound parameters. The original definition/relationship rows are untouched.
    for index, context in enumerate(contexts):
        connection.execute(
            "INSERT INTO facility_context VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
            (context["id"], "facility", context["facilityRef"]["id"], context["mode"], "H",
             context["label"], context["rationale"], compact(context["conditions"]),
             compact(context["unknownWorldState"]), document_id, f"/contexts/{index}", compact(context)))
    for context_id, ordinal, item in references:
        connection.execute(
            "INSERT INTO context_definition_ref VALUES (?,?,?,?,?,?,?)",
            (context_id, ordinal, item["kind"], item["id"], item["role"], "H", item["condition"]))


def check_rejections(args, data, valid_db, report):
    results = []
    with tempfile.TemporaryDirectory(prefix="u93-context-rejections-") as temp_name:
        temp = Path(temp_name)
        existing = temp / "existing-output.sqlite"
        shutil.copyfile(valid_db, existing)
        before = digest_file(existing)
        cases = [
            ("unknown_typed_reference", "Unknown typed definition reference"),
            ("H_to_F_promotion", "must remain H"),
        ]
        for name, expected_error in cases:
            invalid = json.loads(json.dumps(data))
            if name == "unknown_typed_reference":
                target_context = next(c for c in invalid["contexts"] if c["definitionRefs"])
                target_context["definitionRefs"][0]["id"] = "U93.nonexistent-definition"
            else:
                invalid["contexts"][0]["epistemic"] = "F"
            fixture, child_report = temp / f"{name}.json", temp / f"{name}-report.json"
            fixture.write_text(json.dumps(invalid, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            command = [sys.executable, str(Path(__file__).resolve()), "--repo-root", str(args.repo_root),
                       "--base-db", str(args.base_db), "--contexts", str(fixture),
                       "--output", str(existing), "--report", str(child_report), "--force"]
            completed = subprocess.run(command, capture_output=True, text=True, timeout=30)
            child = json.loads(child_report.read_text(encoding="utf-8")) if child_report.exists() else {}
            after = digest_file(existing)
            passed = (completed.returncode != 0 and child.get("success") is False
                      and expected_error in child.get("error", "") and before == after)
            results.append({"name": name, "passed": passed, "returnCode": completed.returncode,
                            "expectedErrorFragment": expected_error, "reportedError": child.get("error"),
                            "existingOutputBeforeSha256": before, "existingOutputAfterSha256": after,
                            "existingOutputPreserved": before == after})
    report["rejectionChecks"] = results
    append_check(report, "invalid_input_rejection_preserves_existing_output", all(x["passed"] for x in results),
                 {"rejectionCases": len(results), "testedViaCli": True, "privateOutputCopiesOnly": True})


def write_report(path, report):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent,
                                     prefix=path.name + ".", suffix=".tmp", delete=False) as stream:
        temporary = Path(stream.name)
        json.dump(report, stream, ensure_ascii=False, indent=2)
        stream.write("\n")
    os.replace(temporary, path)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--repo-root", type=Path, required=True)
    parser.add_argument("--base-db", type=Path)
    parser.add_argument("--contexts", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--report", type=Path, required=True)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--check-rejections", action="store_true")
    args = parser.parse_args(argv)
    args.repo_root = args.repo_root.resolve()
    data_dir = args.repo_root / DATA_DIRECTORY
    args.base_db = (args.base_db or data_dir / BASE_DB_NAME).resolve()
    args.contexts = (args.contexts or data_dir / CONTEXT_NAME).resolve()
    output, report_path = args.output.resolve(), args.report.resolve()
    schema_path = Path(__file__).with_name("catalogue-research-context-schema.sql").resolve()
    report = {
        "schemaVersion": 1, "success": False, "purpose": "U93 research context overlay only",
        "baseCommit": BASE_COMMIT, "database": str(output), "baseDatabase": str(args.base_db),
        "contextInput": str(args.contexts), "checks": [], "rejectionChecks": [],
        "limitations": [
            "Contexts and definition references are authored H possibility/role mappings, not empirical distributions.",
            "No world assets, actual inventory, service capacity, spawn probability or game runtime are generated.",
            "The legacy production-profile warning is a research query annotation, not an implemented runtime filter.",
            "Passing database checks does not validate source entailment, user understanding, gameplay, safety or rights.",
            "Existing facility profiles and unresolved vehicle-fuel mapping are not silently replaced.",
        ],
    }
    source = destination = None
    temporary_db = temporary_report = None
    report_safe = False
    try:
        protected = {args.base_db, args.contexts, schema_path, Path(__file__).resolve()}
        protected.update((data_dir / name).resolve() for name in LEGACY_FILES)
        require(output != report_path, "Output database and report must use different paths")
        require(output not in protected and report_path not in protected,
                "Output/report must not replace an input or existing research artifact")
        report_safe = True
        require(args.force or not output.exists(), "Output exists; use --force for a research output replacement")
        base_before = digest_file(args.base_db)
        append_check(report, "pinned_base_database_hash", base_before == BASE_DB_SHA256,
                     {"sha256": base_before, "expectedSha256": BASE_DB_SHA256})
        source = sqlite3.connect(args.base_db.as_uri() + "?mode=ro", uri=True)
        source.row_factory = sqlite3.Row
        old_tables = [row[0] for row in source.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]
        require(len(old_tables) == 17, "Pinned base must retain its 17 tables")
        before_snapshot = table_snapshot(source, old_tables)
        old_schema = schema_snapshot(source)
        input_bytes = args.contexts.read_bytes()
        data = json.loads(input_bytes.decode("utf-8"))
        source_hashes = validate_source_hashes(data, args.repo_root, report)
        contexts, references = validate_contexts(data, source, report)
        report["authoredDate"] = data["authoredDate"]
        report["inputSha256"] = digest_bytes(input_bytes)
        report["contextModeCounts"] = dict(Counter(c["mode"] for c in contexts))
        report["facilityIds"] = sorted(c["facilityRef"]["id"] for c in contexts)
        report["definitionReferenceCount"] = len(references)
        output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=output.parent, prefix=output.name + ".", suffix=".tmp", delete=False) as stream:
            temporary_db = Path(stream.name)
        destination = sqlite3.connect(temporary_db)
        destination.row_factory = sqlite3.Row
        source.backup(destination)
        destination.execute("PRAGMA foreign_keys = ON")
        require(destination.execute("PRAGMA foreign_keys").fetchone()[0] == 1, "Foreign keys must be enabled")
        destination.executescript(schema_path.read_text(encoding="utf-8"))
        destination.execute("BEGIN")
        insert_contexts(destination, data, args.contexts, input_bytes, contexts, references)
        after_snapshot = table_snapshot(destination, old_tables)
        report["preservedBaseTables"] = {name: {"before": before_snapshot[name], "after": after_snapshot[name]}
                                          for name in old_tables}
        append_check(report, "all_17_base_tables_preserved", before_snapshot == after_snapshot,
                     {"tableCount": len(old_tables)})
        current_schema = schema_snapshot(destination)
        append_check(report, "existing_schema_objects_preserved", all(current_schema.get(k) == v for k, v in old_schema.items()),
                     {"baselineObjectCount": len(old_schema)})
        new_tables = set(row[0] for row in destination.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")) - set(old_tables)
        append_check(report, "only_three_research_context_tables_added", new_tables == {
            "context_document", "facility_context", "context_definition_ref"}, {"tables": sorted(new_tables)})
        fk_errors = [tuple(row) for row in destination.execute("PRAGMA foreign_key_check")]
        append_check(report, "foreign_key_check", not fk_errors, {"errors": fk_errors})
        integrity = [row[0] for row in destination.execute("PRAGMA integrity_check")]
        append_check(report, "sqlite_integrity_check", integrity == ["ok"], {"result": integrity})
        coverage = dict(destination.execute(
            "SELECT review_status,count(*) FROM facility_context_coverage GROUP BY review_status"))
        append_check(report, "coverage_preserves_legacy_and_flags_production", coverage == {
            "context_reviewed": 34, "legacy_mapped": 18, "legacy_scope_requires_review": 3}, coverage)
        report["coverageCounts"] = coverage
        report["legacyProfileCount"] = destination.execute(
            "SELECT count(*) FROM definition WHERE kind='distribution_profile'").fetchone()[0]
        report["legacyMappedFacilityCount"] = destination.execute(
            "SELECT count(*) FROM facility_functions WHERE legacy_profile_id IS NOT NULL").fetchone()[0]
        report["legacyNullFacilityCountPreserved"] = destination.execute(
            "SELECT count(*) FROM facility_functions WHERE legacy_profile_id IS NULL").fetchone()[0]
        report["definitionCount"] = destination.execute("SELECT count(*) FROM definition").fetchone()[0]
        report["facilityCount"] = destination.execute("SELECT count(*) FROM definition WHERE kind='facility'").fetchone()[0]
        append_check(report, "definition_counts_and_null_legacy_links_preserved",
                     (report["definitionCount"], report["facilityCount"], report["legacyProfileCount"],
                      report["legacyMappedFacilityCount"], report["legacyNullFacilityCountPreserved"]) == (440,55,12,21,34))
        destination.commit()
        destination.close()
        destination = None
        source.close()
        source = None
        if args.check_rejections:
            check_rejections(args, data, temporary_db, report)
        append_check(report, "base_database_file_unchanged", digest_file(args.base_db) == base_before,
                     {"beforeSha256": base_before, "afterSha256": digest_file(args.base_db)})
        append_check(report, "six_pinned_source_files_unchanged", all(
            digest_file(args.repo_root / path) == sha for path, sha in source_hashes.items()),
            {"sourceCount": len(source_hashes)})
        report["databaseSha256"] = digest_file(temporary_db)
        report["worldInstancesCreated"] = 0
        report["productTestsExecuted"] = 0
        report["observedParticipants"] = 0
        report["success"] = True
        # Validate report serialization/write permission before publishing the DB.
        report_path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=report_path.parent,
                                         prefix=report_path.name + ".", suffix=".tmp", delete=False) as stream:
            temporary_report = Path(stream.name)
            json.dump(report, stream, ensure_ascii=False, indent=2)
            stream.write("\n")
        os.replace(temporary_db, output)
        temporary_db = None
        os.replace(temporary_report, report_path)
        temporary_report = None
        print(json.dumps({"success": True, "contexts": len(contexts), "references": len(references),
                          "checks": len(report["checks"]), "rejections": len(report["rejectionChecks"]),
                          "databaseSha256": report["databaseSha256"]}, ensure_ascii=False))
        return 0
    except Exception as exc:
        report["success"] = False
        report["error"] = f"{type(exc).__name__}: {exc}"
        if report_safe:
            write_report(report_path, report)
        print(report["error"], file=sys.stderr)
        return 1
    finally:
        if destination is not None:
            destination.close()
        if source is not None:
            source.close()
        if temporary_db is not None and temporary_db.exists():
            temporary_db.unlink()
        if temporary_report is not None and temporary_report.exists():
            temporary_report.unlink()


if __name__ == "__main__":
    raise SystemExit(main())
