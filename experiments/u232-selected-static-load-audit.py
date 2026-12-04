#!/usr/bin/env python3
"""U232 native research audit; never loads a product or creates run assets.

The package and this report are regenerated only with --write-report. Normal
execution compares the committed artifacts and fails on changed input bytes,
schema drift, a missed rejection, or a failed relational round trip.
"""
from __future__ import annotations

import argparse
from collections import Counter
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import sqlite3
import sys
import tempfile

from u232_selected_static_package import (
    ValidationError, admit_operation, build_package, export_package, load_package,
)


ROOT = Path(__file__).resolve().parents[1]
PACKAGE_PATH = ROOT / "docs/research-data/u232-selected-static-load-package-v0.1-2026-12-04.json"
REPORT_PATH = ROOT / "docs/research-data/u232-selected-static-load-audit-v0.1-2026-12-04.json"
BASIS = "21c1563895f0617b09b30707db32f7f974219868"


def encoded(value):
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, indent=2,
                       allow_nan=False) + "\n").encode("utf-8")


def digest(value):
    return hashlib.sha256(encoded(value)).hexdigest()


def read(name):
    return json.loads((ROOT / "docs/research-data" / name).read_text(encoding="utf-8"))


def config(package, definition):
    return next(x for x in package["configurations"] if x["definitionRef"]["id"] == definition)


def field(package, definition, name):
    return next(x for x in package["fieldRows"]
                if x["raw"]["definition"] == definition and x["raw"]["field"] == name)


def audit(package):
    results = []
    u231 = read("u231-first-catalogue-configuration-selection-v0.1-2026-12-04.json")
    parent = read("p2-catalogue-review-package-v0.3-2026-12-04.json")
    connection = load_package(package, ROOT)

    def equal(name, actual, expected):
        if encoded(actual) != encoded(expected):
            raise AssertionError(f"{name}: {actual!r} != {expected!r}")
        results.append({"id": name, "pass": True, "actual": actual, "expected": expected})

    def reject(name, change):
        candidate = deepcopy(package)
        change(candidate)
        before = digest(export_package(connection))
        try:
            load_package(candidate, ROOT, connection=connection)
        except ValidationError as error:
            code = error.code
        else:
            raise AssertionError(f"{name}: invalid package accepted")
        if digest(export_package(connection)) != before:
            raise AssertionError(f"{name}: prior package changed after rejection")
        results.append({"id": name, "pass": True, "rejectionCode": code,
                        "previousPackagePreserved": True})

    equal("full_definition_values_match_pinned_parent",
          sorted([x["value"] for x in package["definitions"]], key=lambda x: (x["kind"], x["id"])),
          sorted([x["value"] for x in parent["tables"]["definitions"]], key=lambda x: (x["kind"], x["id"])))
    # Keep large original values out of the result file after checking them.
    results[-1].update(actual="443 exact canonical definition values", expected="443 exact canonical definition values")
    equal("typed_definitions", len(package["definitions"]), 443)
    equal("selected_configurations", len(package["configurations"]), 13)
    equal("selected_templates", len(package["templates"]), 11)
    equal("original_template_field_rows", len(package["fieldRows"]), 73)
    equal("original_field_presence",
          dict(Counter(x["raw"]["sourcePresence"] for x in package["fieldRows"])),
          {"present_candidate": 54, "explicit_null": 15, "absent": 4})
    equal("field_dispositions_preserved",
          dict(Counter(x["raw"]["status"] for x in package["fieldRows"])), u231["fieldCounts"])
    equal("shared_condition_requirements", len(package["conditionRequirements"]), 13)
    equal("context_rows", len(package["contexts"]), 15)
    equal("reference_services", len(package["services"]), 8)
    equal("context_service_edges", sum(len(x["raw"]["serviceRefs"]) for x in package["contexts"]), 18)
    equal("selected_component_edges", len(package["edges"]), 4)
    equal("operation_dispositions", len(package["operations"]), 23)
    equal("operation_disposition_counts", dict(Counter(x["disposition"] for x in package["operations"])),
          {"static_candidate": 7, "deferred": 13, "unsupported_selected_configuration": 3})
    equal("source_document_count", len(package["inputs"]), 18)
    equal("source_reference_occurrences", len(package["sourceReferences"]), 180)

    # Explicitly reproduce the old namespace gap rather than relying on U231's
    # historical 42 checks, which did not traverse these source references.
    old_keys = {x["key"] for x in u231["pins"]}
    old_missing = []
    def walk(value, at=""):
        if isinstance(value, dict):
            if set(value) == {"key", "pointer"} and value["key"] not in old_keys:
                old_missing.append(at)
            for key, child in value.items():
                walk(child, at + "/" + key.replace("~", "~0").replace("/", "~1"))
        elif isinstance(value, list):
            for i, child in enumerate(value):
                walk(child, at + "/" + str(i))
    walk(u231)
    equal("inherited_missing_pin_reproduced", old_missing, ["/configs/4/mode/source"])
    scoped_parents = {x["targetBlob"] for x in package["bindings"] if x["key"] == "parent"}
    equal("different_parent_scopes_retained", len(scoped_parents), 2)
    equal("sqlite_foreign_keys", connection.execute("PRAGMA foreign_key_check").fetchall(), [])
    equal("sqlite_integrity", connection.execute("PRAGMA integrity_check").fetchone()[0], "ok")
    equal("sqlite_round_trip", digest(export_package(connection)), digest(package))
    equal("deterministic_rebuild", digest(build_package(ROOT)), digest(package))
    equal("valid_replacement_round_trip",
          digest(export_package(load_package(deepcopy(package), ROOT, connection=connection))), digest(package))

    # Values with different meanings must survive the DB round trip unchanged.
    equal("false_is_a_selected_value", field(package, "battery.a", "chargeable")["raw"]["value"], False)
    equal("zero_is_a_nominal_reference", config(package, "water-container.bottle")["raw"]["nominalContentMl"], 0)
    equal("empty_list_is_scoped_na", field(package, "bedding.mat", "componentRefs")["raw"]["value"], [])
    equal("derived_mass_stays_null", field(package, "aid-kit.basic", "computedMass")["raw"]["value"], None)
    equal("runtime_contents_stay_null", field(package, "water-container.bottle", "contentsRef")["raw"]["value"], None)
    energy = [config(package, x)["raw"].get("mode", config(package, x)["raw"])["quantity"]
              for x in ["receiver.radio", "light.flashlight", "battery.a"]]
    equal("exact_selected_energy_types", energy, [{"resource": "electric_A", "unit": "abstract_portable_energy_unit", "quantaPerUnit": 30, "version": 1}] * 3)
    legacy_resource = read("p2-item-field-and-shared-resource-contract-v0.1-2026-12-03.json")["resourceContract"]["resources"][0]
    equal("historical_unit_literal_not_overwritten", legacy_resource["unit"], "abstract_energy_unit")

    # Every declared operation remains a review record. A selected field value
    # or arithmetically valid power mode must never grant game execution.
    before_admission = digest(export_package(connection))
    changes_before = connection.total_changes
    decisions = [admit_operation(connection, x["configurationId"], x["operation"]) for x in package["operations"]]
    equal("all_review_operations_denied", [x["allowed"] for x in decisions], [False] * 23)
    equal("denial_reason_counts", dict(Counter(x["reason"] for x in decisions)),
          {"candidate_not_approved_or_integrated": 7, "unselected_operation": 13, "unsupported_selected_configuration": 3})
    equal("unknown_operation_denied",
          admit_operation(connection, config(package, "battery.a")["id"], "invented-operation")["reason"],
          "unknown_operation_unselected")
    equal("unknown_configuration_denied", admit_operation(connection, "invented-configuration", "drink")["reason"], "unknown_configuration")
    equal("admission_queries_write_nothing", [digest(export_package(connection)), connection.total_changes - changes_before], [before_admission, 0])

    reject("unknown_schema_version", lambda p: p.update(schemaVersion="U232.static-review.v999"))
    reject("duplicate_definition", lambda p: p["definitions"].append(deepcopy(p["definitions"][0])))
    reject("duplicate_configuration", lambda p: p["configurations"].append(deepcopy(p["configurations"][0])))
    reject("wrong_definition_kind", lambda p: config(p, "dressing.roll")["definitionRef"].update(kind="vehicle_variant"))
    reject("missing_template", lambda p: config(p, "dressing.roll").update(templateId="unregistered-template"))
    reject("missing_structural_mass", lambda p: config(p, "dressing.roll")["raw"].pop("bodyMassG"))
    reject("boolean_mass", lambda p: config(p, "dressing.roll")["raw"].update(bodyMassG=True))
    reject("negative_mass", lambda p: config(p, "dressing.roll")["raw"].update(bodyMassG=-1))
    reject("fractional_grid", lambda p: config(p, "bedding.mat")["raw"].update(grid=[2, 2.5]))
    reject("zero_grid", lambda p: config(p, "bedding.mat")["raw"].update(grid=[2, 0]))
    reject("overfilled_nominal_liquid", lambda p: config(p, "bottled-water.500ml")["raw"].update(nominalContentMl=501))
    reject("density_used_for_other_liquid", lambda p: config(p, "bottled-water.500ml")["raw"].update(contentKind="another_liquid"))
    reject("second_cell_slot", lambda p: config(p, "receiver.radio")["raw"]["slot"].update(count=2))
    reject("different_cell_definition", lambda p: config(p, "receiver.radio")["raw"]["slot"].update(required="battery.b"))
    reject("wrong_energy_resource", lambda p: config(p, "battery.a")["raw"]["quantity"].update(resource="electric_B"))
    reject("wrong_energy_unit", lambda p: config(p, "battery.a")["raw"]["quantity"].update(unit="abstract_energy_unit"))
    reject("wrong_energy_scale", lambda p: config(p, "battery.a")["raw"]["quantity"].update(quantaPerUnit=1))
    reject("wrong_energy_version", lambda p: config(p, "battery.a")["raw"]["quantity"].update(version=2))
    reject("unsafe_integer_quanta", lambda p: config(p, "battery.a")["raw"].update(capacityQuanta=9007199254740992))
    reject("fractional_quanta", lambda p: config(p, "battery.a")["raw"].update(capacityQuanta=119.5))
    reject("string_quanta", lambda p: config(p, "battery.a")["raw"].update(capacityQuanta="120"))
    reject("unknown_kit_child", lambda p: config(p, "aid-kit.basic")["raw"]["children"][0].update(definition="unregistered.shears"))
    reject("overlapping_kit_children", lambda p: config(p, "aid-kit.basic")["raw"]["children"][1].update(position=[0, 0]))
    reject("kit_child_out_of_bounds", lambda p: config(p, "aid-kit.basic")["raw"]["children"][1].update(position=[2, 0]))
    reject("child_mass_mismatch", lambda p: config(p, "aid-kit.basic")["raw"]["children"][0].update(massG=101))
    reject("missing_required_template_field", lambda p: p["fieldRows"].remove(field(p, "bedding.mat", "restRole")))
    reject("absent_changed_to_null", lambda p: field(p, "water-container.bottle", "contentsRef")["raw"].update(sourcePresence="explicit_null"))
    reject("false_changed_to_zero", lambda p: field(p, "battery.a", "chargeable")["raw"].update(value=0))
    reject("derived_mass_materialized", lambda p: field(p, "aid-kit.basic", "computedMass")["raw"].update(value=170))
    reject("runtime_lot_materialized", lambda p: field(p, "water-container.bottle", "contentsRef")["raw"].update(value="lot-001"))
    reject("shared_condition_omitted", lambda p: p["conditionRequirements"].pop())
    reject("unknown_service_reference", lambda p: next(x for x in p["contexts"] if x["raw"]["serviceRefs"])["raw"]["serviceRefs"].append("service-requirements.unregistered"))
    reject("unknown_context_zone", lambda p: next(x for x in p["contexts"] if x["raw"]["zone"])["raw"].update(zone="zone.unregistered"))
    reject("config_approval_injected", lambda p: config(p, "battery.a")["raw"].update(approved=True))
    reject("config_activation_injected", lambda p: config(p, "battery.a")["raw"].update(enabled=True))
    reject("config_spawn_injected", lambda p: config(p, "battery.a")["raw"].update(spawnEnabled=True))
    reject("actual_asset_injected", lambda p: config(p, "battery.a")["raw"].update(actualInstance="asset-001"))
    reject("actual_place_injected", lambda p: p["contexts"][0]["raw"].update(actualPlace="place-001"))
    reject("missing_source_alias", lambda p: p["bindings"].remove(next(x for x in p["bindings"] if x["key"] == "u212")))
    reject("unresolvable_source_pointer", lambda p: p["sourceReferences"][0].update(pointer="/not/a/real/field"))
    reject("source_digest_changed", lambda p: p["inputs"][0].update(sha256="0" * 64))
    reject("operation_execution_injected", lambda p: p["operations"][0].update(executionAllowed=True))
    reject("operation_blockers_erased", lambda p: p["operations"][0].update(blockers=[]))
    reject("unselected_operation_added", lambda p: p["operations"].append({**deepcopy(p["operations"][0]), "operation": "invented-operation"}))
    reject("package_approval_injected", lambda p: p.update(approved=True))
    reject("p3_gate_promoted", lambda p: p["gates"].update(P3="approved"))
    reject("service_capacity_materialized", lambda p: p["services"][0]["value"].update(actualCapacity=10))
    reject("condition_model_silently_selected", lambda p: p["conditionRequirements"][0].update(status="selected"))

    def swap_scoped_parent(p):
        parents = [x for x in p["bindings"] if x["key"] == "parent"]
        parents[0]["targetBlob"] = parents[1]["targetBlob"]
    reject("parent_alias_scope_collision", swap_scoped_parent)

    # Exercise SQLite's actual checked columns and foreign keys independently of
    # the JSON validator, then prove redundant relational/JSON forms agree.
    def sql_reject(name, statement, parameters=()):
        prior = digest(export_package(connection))
        try:
            connection.execute(statement, parameters)
        except sqlite3.IntegrityError:
            connection.rollback()
        else:
            connection.rollback()
            raise AssertionError(name + ": SQLite accepted invalid relational data")
        equal(name, digest(export_package(connection)), prior)

    sql_reject("sql_duplicate_configuration", "INSERT INTO configurations SELECT * FROM configurations LIMIT 1")
    sql_reject("sql_unknown_child_reference", "UPDATE edges SET to_configuration=? WHERE id=?", ("unknown-configuration", package["edges"][0]["id"]))
    sql_reject("sql_activation_rejected", "UPDATE configurations SET enabled=1 WHERE id=?", (package["configurations"][0]["id"],))
    sql_reject("sql_fractional_mass_rejected", "UPDATE configurations SET body_mass=0.5 WHERE id=?", (package["configurations"][0]["id"],))

    def relational_drift(name, statement, parameters=()):
        prior = digest(export_package(connection))
        connection.execute(statement, parameters)
        try:
            export_package(connection)
        except ValidationError as error:
            if error.code != "SQL_CONSTRAINT":
                raise
        else:
            raise AssertionError(name + ": drift hidden by row JSON export")
        finally:
            connection.rollback()
        equal(name, digest(export_package(connection)), prior)

    relational_drift("typed_mass_json_drift_detected", "UPDATE configurations SET body_mass=body_mass+1 WHERE id=?", (package["configurations"][0]["id"],))
    relational_drift("typed_child_json_drift_detected", "UPDATE edges SET to_configuration=? WHERE id=?", (config(package, "bedding.mat")["id"], package["edges"][0]["id"]))
    relational_drift("missing_context_service_edge_detected", "DELETE FROM context_services WHERE context_key=?", ("facility/facility.convenience",))

    # The trigger fires only after input validation and prior table replacement,
    # so this checks actual SQL transaction rollback, not merely early rejection.
    before = digest(export_package(connection))
    connection.execute("CREATE TEMP TRIGGER u232_late_abort BEFORE INSERT ON operations BEGIN SELECT RAISE(ABORT, 'U232 late SQL failure'); END")
    try:
        load_package(package, ROOT, connection=connection)
    except (ValidationError, sqlite3.IntegrityError) as error:
        if "U232 late SQL failure" not in str(error):
            raise AssertionError("late SQL test failed for an unrelated reason") from error
    else:
        raise AssertionError("late SQL abort was not triggered")
    equal("late_sql_abort_preserves_prior_package", digest(export_package(connection)), before)
    connection.execute("DROP TRIGGER u232_late_abort")
    equal("connection_reusable_after_rollback",
          digest(export_package(load_package(package, ROOT, connection=connection))), before)

    # Corrupt actual input bytes in an isolated temporary tree. Do not mutate the
    # checkout or merely change a claimed hash in the selected package.
    with tempfile.TemporaryDirectory(prefix="u232-pins-") as temp:
        scratch = Path(temp)
        target = "docs/research-data/u212-power-mode-and-catalogue-coverage-v0.1-2026-12-04.json"
        for item in package["inputs"]:
            destination = scratch / item["path"]
            destination.parent.mkdir(parents=True, exist_ok=True)
            if item["path"] == target:
                destination.write_bytes((ROOT / item["path"]).read_bytes() + b"\n")
            else:
                destination.write_bytes((ROOT / item["path"]).read_bytes())
        try:
            load_package(package, scratch)
        except ValidationError as error:
            if error.code != "INPUT_HASH":
                raise AssertionError("actual-byte corruption did not reach the hash check") from error
            results.append({"id": "changed_actual_source_bytes_rejected", "pass": True, "rejectionCode": error.code})
        else:
            raise AssertionError("changed actual source bytes accepted")

    table_names = [x[0] for x in connection.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")]
    counts = {name: connection.execute('SELECT COUNT(*) FROM "' + name + '"').fetchone()[0] for name in table_names}
    for forbidden in ["actor", "asset_instance", "lot", "resource_ledger", "job", "run_binding", "initial_manifest"]:
        if forbidden in table_names:
            raise AssertionError(f"runtime table unexpectedly created: {forbidden}")
    equal("product_runtime_records_created", 0, 0)
    connection.close()
    return {
        "schemaVersion": "0.1", "researchId": "U232", "date": "2026-12-04", "timezone": "Asia/Seoul",
        "basisCommit": BASIS, "scope": "native_in_memory_static_review_load_not_product_database_or_action_execution",
        "packageSha256": digest(package), "packageBytes": len(encoded(package)),
        "checks": len(results), "passed": len(results), "results": results,
        "database": {"storage": "SQLite :memory: research projection", "tables": len(table_names),
                     "rowCounts": counts, "integrityCheck": "ok", "foreignKeyViolations": 0,
                     "lateSqlRollbackVerified": True, "productDatabaseChanged": False, "actualWorldInstances": 0},
        "nativeEnvironment": {"python": sys.version.split()[0], "sqlite": sqlite3.sqlite_version,
                              "comparisonExclusion": "Only this environment block is excluded from cross-runtime report equality."},
        "approved": False, "enabled": False, "P2F": "not_frozen", "P2G": "not_frozen", "P2E": "blocked", "P3": "blocked",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-report", action="store_true")
    args = parser.parse_args()
    package = build_package(ROOT)
    if not args.write_report:
        if PACKAGE_PATH.read_bytes() != encoded(package):
            raise AssertionError("committed package differs from pinned-source deterministic rebuild")
        package = json.loads(PACKAGE_PATH.read_text(encoding="utf-8"))
    report = audit(package)
    if args.write_report:
        for path, value in [(PACKAGE_PATH, package), (REPORT_PATH, report)]:
            temporary = path.with_suffix(".json.tmp")
            temporary.write_bytes(encoded(value))
            temporary.replace(path)
    else:
        expected = json.loads(REPORT_PATH.read_text(encoding="utf-8"))
        expected.pop("nativeEnvironment")
        actual = deepcopy(report)
        actual.pop("nativeEnvironment")
        if encoded(expected) != encoded(actual):
            raise AssertionError("native audit report differs outside the declared environment block")
    print("U232_RESULT " + json.dumps({"checks": report["checks"], "passed": report["passed"],
          "packageSha256": report["packageSha256"], "tables": report["database"]["tables"],
          "rows": sum(report["database"]["rowCounts"].values()),
          "python": sys.version.split()[0], "sqlite": sqlite3.sqlite_version,
          "productRuntime": False, "approved": False}, sort_keys=True))


if __name__ == "__main__":
    main()
