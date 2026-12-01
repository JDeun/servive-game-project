#!/usr/bin/env python3
"""Build an offline research SQLite catalogue from authored JSON candidates.

Python standard library only. This does not load or modify the product runtime,
download evidence, create world instances, infer physical specifications, or
generate inventory. The JSON report describes data-integrity checks, not game
validation, real-world verification, or approval of a product database engine.

Example (run explicitly after the extension JSON is final):
  python3 docs/research-data/build-catalogue-research-db.py \
    --repo-root . --output /tmp/catalogue-research.sqlite \
    --report /tmp/catalogue-research-report.json
"""

import argparse
from collections import Counter, defaultdict
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import sys
import tempfile


BASE_COMMIT = "f238d7a96bb73b44134e412e90f12c871e87d16e"
DATA_DIRECTORY = Path("docs/research-data")
BASE_FILES = {
    "base.items": "item-catalogue-candidates-v0.3-2026-12-01.json",
    "base.buildings": "building-facility-catalogue-candidates-2026-12-01.json",
    "base.mobility": "mobility-catalogue-candidates-2026-12-01.json",
    "base.distribution": "facility-distribution-candidates-2026-12-01.json",
}
# Exact Git blobs independently checked against BASE_COMMIT. A new baseline
# needs its own verified manifest; a caller cannot relabel changed local bytes.
BASE_BLOB_SHAS = {
    "base.items": "89163a8259ddc4e20b36d79f6edd179418364813",
    "base.buildings": "9a92aec60fd94fd64e042e4a46441e0371c7be16",
    "base.mobility": "a6284e0c5149324bb16835c946810e6b4561fe52",
    "base.distribution": "ce32965dfdcea2ba1bc69d74b150fd22d41ad31c",
}
EXTENSION_FILE = "catalogue-research-extension-2026-12-01.json"
KINDS = {
    "item_category", "item_family", "item_variant", "item_component",
    "building_form", "building_zone", "facility_group", "facility",
    "facility_assembly", "vehicle_body", "powertrain", "vehicle_variant",
    "mobility_service", "distribution_profile",
}
EPISTEMIC = {"F", "I", "H", "V"}
REQUIRED_PRODUCTION_EXCLUSIONS = {
    ("building_form", "form.agricultural"),
    ("facility", "facility.farm"),
    ("item_variant", "seed.crop"),
    ("item_variant", "seed.garden"),
    ("item_variant", "grow-tool.hand"),
}
PHYSICAL_PREFIXES = (
    "mass", "weight", "length", "width", "height", "diameter", "volume",
    "capacity", "range", "power", "seat", "fuel", "energy", "speed",
    "load", "cargo", "temperature", "lifetime", "dimension",
)
COMBAT_FIELDS = {
    "damage", "accuracy", "penetration", "rateoffire", "muzzlevelocity",
    "effectivecombatrange",
}


def compact(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def text_field(obj, key):
    value = obj.get(key)
    require(isinstance(value, str) and value.strip(), f"Missing or invalid string: {key}")
    return value


def resolve_pointer(document, pointer):
    """Resolve a JSON Pointer without guessing missing keys or array positions."""
    if pointer == "":
        return document
    require(pointer.startswith("/"), f"Invalid JSON Pointer: {pointer}")
    value = document
    for part in pointer[1:].split("/"):
        token = part.replace("~1", "/").replace("~0", "~")
        value = value[int(token)] if isinstance(value, list) else value[token]
    return value


def numeric(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def field_name(path):
    return re.sub(r"[^a-z0-9]", "", re.split(r"[./]", path)[-1].lower())


def physical_field(path):
    return field_name(path).startswith(PHYSICAL_PREFIXES)


def property_leaves(value, prefix=""):
    if isinstance(value, dict):
        for key, child in value.items():
            yield from property_leaves(child, f"{prefix}.{key}" if prefix else key)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            yield from property_leaves(child, f"{prefix}/{index}")
    else:
        yield prefix, value


class Importer:
    def __init__(self, connection, repo_root, base_commit):
        self.db = connection
        self.repo_root = repo_root
        self.base_commit = base_commit
        self.documents = {}
        self.input_summaries = []
        self.expected_counts = defaultdict(Counter)
        self.pending_relationships = []
        self.pending_selections = []

    def source(self, source_id, path, origin):
        raw_bytes = path.read_bytes()
        try:
            relative_path = path.relative_to(self.repo_root).as_posix()
        except ValueError:
            relative_path = str(path)
        sha = hashlib.sha256(raw_bytes).hexdigest()
        git_blob_sha = hashlib.sha1(
            b"blob " + str(len(raw_bytes)).encode("ascii") + b"\0" + raw_bytes).hexdigest()
        expected_git_blob_sha = BASE_BLOB_SHAS.get(source_id) if origin == "repository_snapshot" else None
        summary = {
            "id": source_id, "path": relative_path, "origin": origin,
            "gitCommit": self.base_commit if origin == "repository_snapshot" else None,
            "baseCommit": self.base_commit, "sha256": sha,
            "gitBlobSha": git_blob_sha, "expectedGitBlobSha": expected_git_blob_sha,
            "byteCount": len(raw_bytes), "version": None,
        }
        # Keep a failed source comparison visible in the failure report too.
        self.input_summaries.append(summary)
        if origin == "repository_snapshot":
            require(self.base_commit == BASE_COMMIT,
                    "Repository snapshots require the verified BASE_COMMIT manifest")
            require(expected_git_blob_sha is not None,
                    f"No verified Git blob manifest entry for {source_id}")
            require(git_blob_sha == expected_git_blob_sha,
                    f"Git blob mismatch for {relative_path}: expected {expected_git_blob_sha}, got {git_blob_sha}")
        raw_text = raw_bytes.decode("utf-8")
        obj = json.loads(raw_text, parse_constant=lambda value: (_ for _ in ()).throw(
            ValueError(f"Non-finite JSON number in {path}: {value}")))
        require(isinstance(obj, dict), f"Document root must be an object: {path}")
        summary["version"] = obj.get("version")
        status = obj.get("status", obj.get("disclaimer"))
        self.db.execute(
            "INSERT INTO source_document (id, repository, path, origin_kind, git_commit, "
            "base_commit, sha256, byte_count, format_version, status, raw_json) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (source_id, "JDeun/servive-game-project", relative_path, origin,
             self.base_commit if origin == "repository_snapshot" else None,
             self.base_commit, sha, len(raw_bytes), obj.get("version"), status, raw_text))
        self.documents[source_id] = obj
        return obj

    def definition(self, kind, obj, source_id, pointer):
        require(kind in KINDS, f"Unknown definition kind: {kind}")
        legacy_id = text_field(obj, "id")
        # The seven legacy assemblies have no name; their original ID is a label,
        # not an invented real building name. The unmodified row is retained.
        name = obj.get("name", legacy_id if kind == "facility_assembly" else None)
        require(isinstance(name, str) and name.strip(), f"Definition has no name: {kind}/{legacy_id}")
        properties = obj.get("properties", {})
        require(isinstance(properties, dict), f"properties must be an object: {kind}/{legacy_id}")
        properties = dict(properties)
        structural = {"id", "name", "kind", "scope", "description", "specStatus", "properties",
                      "families", "variants", "facilities"}
        for key, value in obj.items():
            if key not in structural:
                require(key not in properties or properties[key] == value,
                        f"Conflicting property {key}: {kind}/{legacy_id}")
                properties[key] = value
        if kind == "mobility_service" and obj.get("kind") not in (None, "mobility_service"):
            properties["serviceKind"] = obj["kind"]
        spec_status = obj.get("specStatus", properties.get("specStatus"))
        require(spec_status is None or isinstance(spec_status, str),
                f"specStatus must be text or null: {kind}/{legacy_id}")
        self.db.execute(
            "INSERT INTO definition (kind, legacy_id, name, scope, description, spec_status, "
            "properties_json, source_document_id, json_pointer, raw_json) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (kind, legacy_id, name, obj.get("scope"), obj.get("description"), spec_status,
             compact(properties), source_id, pointer, compact(obj)))
        self.expected_counts[source_id][kind] += 1

    def relation(self, relation_type, origin, target, source_id, pointer,
                 relation_id=None, properties=None, epistemic="H", evidence_ids=()):
        require(epistemic in EPISTEMIC, f"Unknown epistemic code: {epistemic}")
        require(isinstance(properties or {}, dict), "Relationship properties must be an object")
        relation_id = relation_id or f"{source_id}:{pointer}:{relation_type}"
        self.pending_relationships.append((
            relation_id, relation_type, origin[0], origin[1], target[0], target[1],
            epistemic, compact(properties or {}), source_id, pointer,
            compact(resolve_pointer(self.documents[source_id], pointer)), list(evidence_ids)))

    def select(self, selector, kind, legacy_id, source_id, pointer):
        self.pending_selections.append((f"{source_id}:{pointer}", selector, kind, legacy_id,
                                        source_id, pointer, compact(legacy_id)))

    def import_items(self):
        source_id = "base.items"
        data = self.documents[source_id]
        for ci, category in enumerate(data["categories"]):
            cp = f"/categories/{ci}"
            self.definition("item_category", category, source_id, cp)
            for fi, family in enumerate(category["families"]):
                fp = f"{cp}/families/{fi}"
                self.definition("item_family", family, source_id, fp)
                self.relation("contains_family", ("item_category", category["id"]),
                              ("item_family", family["id"]), source_id, fp)
                for vi, variant in enumerate(family["variants"]):
                    vp = f"{fp}/variants/{vi}"
                    self.definition("item_variant", variant, source_id, vp)
                    self.relation("contains_variant", ("item_family", family["id"]),
                                  ("item_variant", variant["id"]), source_id, vp)
        for index, legacy_id in enumerate(data.get("medicalComparisonCandidates", [])):
            self.select("medicalComparisonCandidates", "item_variant", legacy_id, source_id,
                        f"/medicalComparisonCandidates/{index}")
        for index, legacy_id in enumerate(data.get("fieldSupplyPolicy", {}).get("candidateIds", [])):
            self.select("fieldSupplyPolicy.candidateIds", "item_variant", legacy_id, source_id,
                        f"/fieldSupplyPolicy/candidateIds/{index}")
        for pi, policy in enumerate(data.get("refinementPolicy", [])):
            for li, legacy_id in enumerate(policy.get("legacy", [])):
                self.select(f"refinementPolicy.{pi}.legacy", "item_variant", legacy_id, source_id,
                            f"/refinementPolicy/{pi}/legacy/{li}")

    def import_buildings(self):
        source_id = "base.buildings"
        data = self.documents[source_id]
        for key, kind in (("forms", "building_form"), ("zones", "building_zone")):
            for index, obj in enumerate(data[key]):
                self.definition(kind, obj, source_id, f"/{key}/{index}")
        for gi, group in enumerate(data["facilityGroups"]):
            gp = f"/facilityGroups/{gi}"
            self.definition("facility_group", group, source_id, gp)
            for fi, facility in enumerate(group["facilities"]):
                fp = f"{gp}/facilities/{fi}"
                target = ("facility", facility["id"])
                self.definition("facility", facility, source_id, fp)
                self.relation("contains_facility", ("facility_group", group["id"]), target, source_id, fp)
                if facility.get("zoneCandidate") is not None:
                    self.relation("zone_candidate", target, ("building_zone", facility["zoneCandidate"]),
                                  source_id, f"{fp}/zoneCandidate")
                if facility.get("legacyProfile") is not None:
                    self.relation("legacy_profile", target, ("distribution_profile", facility["legacyProfile"]),
                                  source_id, f"{fp}/legacyProfile")
        for index, assembly in enumerate(data["assemblies"]):
            ap = f"/assemblies/{index}"
            target = ("facility_assembly", assembly["id"])
            self.definition("facility_assembly", assembly, source_id, ap)
            if assembly.get("formId") is not None:
                self.relation("assembly_form", target, ("building_form", assembly["formId"]),
                              source_id, f"{ap}/formId")
            for fi, facility_id in enumerate(assembly["facilityIds"]):
                self.relation("assembly_facility", target, ("facility", facility_id),
                              source_id, f"{ap}/facilityIds/{fi}")
        for key, kind in (("forms", "building_form"), ("facilities", "facility")):
            for index, legacy_id in enumerate(data.get("firstPaperSlice", {}).get(key, [])):
                self.select(f"firstPaperSlice.{key}", kind, legacy_id, source_id,
                            f"/firstPaperSlice/{key}/{index}")
        for index, legacy_id in enumerate(data.get("legacyDistribution", {}).get("profileIds", [])):
            self.select("legacyDistribution.profileIds", "distribution_profile", legacy_id, source_id,
                        f"/legacyDistribution/profileIds/{index}")

    def import_mobility(self):
        source_id = "base.mobility"
        data = self.documents[source_id]
        for key, kind in (("bodies", "vehicle_body"), ("propulsion", "powertrain"),
                          ("variants", "vehicle_variant"), ("services", "mobility_service")):
            for index, obj in enumerate(data[key]):
                pointer = f"/{key}/{index}"
                self.definition(kind, obj, source_id, pointer)
                if kind == "vehicle_variant":
                    self.relation("vehicle_body", (kind, obj["id"]), ("vehicle_body", obj["bodyId"]),
                                  source_id, f"{pointer}/bodyId")
                    self.relation("vehicle_powertrain", (kind, obj["id"]), ("powertrain", obj["propulsionId"]),
                                  source_id, f"{pointer}/propulsionId")
        for key, kind in (("vehicleIds", "vehicle_variant"), ("serviceIds", "mobility_service")):
            for index, legacy_id in enumerate(data.get("firstPaperSlice", {}).get(key, [])):
                self.select(f"firstPaperSlice.{key}", kind, legacy_id, source_id,
                            f"/firstPaperSlice/{key}/{index}")

    def import_distribution(self):
        source_id = "base.distribution"
        for index, profile in enumerate(self.documents[source_id]["profiles"]):
            pointer = f"/profiles/{index}"
            self.definition("distribution_profile", profile, source_id, pointer)
            for fi, family_id in enumerate(profile["families"]):
                self.relation("distribution_family", ("distribution_profile", profile["id"]),
                              ("item_family", family_id), source_id, f"{pointer}/families/{fi}")

    def import_extension_definitions(self, extension):
        require(extension.get("baseCommit") == self.base_commit,
                "Extension baseCommit must match the explicitly selected source commit")
        for key in ("evidenceSources", "definitions", "relationships", "assertions", "scopeOverrides"):
            require(isinstance(extension.get(key, []), list), f"Extension {key} must be a list")
        for index, obj in enumerate(extension.get("evidenceSources", [])):
            rights = obj.get("rights", {})
            require(isinstance(rights, dict), "Evidence rights must be an object")
            self.db.execute(
                "INSERT INTO evidence_source (id, title, url, publisher, published_date, accessed_date, "
                "locator, rights_status, licence, rights_notes, source_document_id, json_pointer, raw_json) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (text_field(obj, "id"), text_field(obj, "title"), text_field(obj, "url"),
                 obj.get("publisher"), obj.get("publishedDate"), obj.get("accessedDate"), obj.get("locator"),
                 rights.get("status", "unknown"), rights.get("license"), rights.get("notes"),
                 "extension", f"/evidenceSources/{index}", compact(obj)))
        for index, obj in enumerate(extension.get("definitions", [])):
            self.definition(text_field(obj, "kind"), obj, "extension", f"/definitions/{index}")
        for index, obj in enumerate(extension.get("relationships", [])):
            origin, target = obj["from"], obj["to"]
            self.relation(text_field(obj, "type"), (text_field(origin, "kind"), text_field(origin, "id")),
                          (text_field(target, "kind"), text_field(target, "id")), "extension",
                          f"/relationships/{index}", relation_id=text_field(obj, "id"),
                          properties=obj.get("properties"), epistemic=obj.get("epistemic", "H"),
                          evidence_ids=obj.get("evidenceSourceIds", []))

    def flush_relationships(self):
        for row in self.pending_relationships:
            self.db.execute(
                "INSERT INTO relationship (id, type, from_kind, from_id, to_kind, to_id, epistemic, "
                "properties_json, source_document_id, json_pointer, raw_json) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", row[:-1])
            for evidence_id in row[-1]:
                self.db.execute("INSERT INTO relationship_evidence VALUES (?, ?)", (row[0], evidence_id))
        self.db.executemany("INSERT INTO catalogue_selection VALUES (?, ?, ?, ?, ?, ?, ?)",
                            self.pending_selections)

    def import_extension_claims(self, extension):
        for index, obj in enumerate(extension.get("assertions", [])):
            subject = obj["subject"]
            relationship_id = subject.get("relationshipId")
            require((relationship_id is not None and "kind" not in subject and "id" not in subject)
                    or (relationship_id is None and "kind" in subject and "id" in subject),
                    "Assertion subject must identify one definition or one relationship")
            require("value" in obj, "Assertion value is required; use null for an unknown value")
            value = obj["value"]
            value_status = obj.get("valueStatus", "unknown" if value is None else "specified")
            self.db.execute(
                "INSERT INTO assertion (id, subject_kind, subject_id, relationship_id, predicate, "
                "value_json, value_status, unit, epistemic, note, source_document_id, json_pointer, raw_json) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (text_field(obj, "id"), subject.get("kind"), subject.get("id"), relationship_id,
                 text_field(obj, "predicate"), compact(value), value_status, obj.get("unit"),
                 text_field(obj, "epistemic"), obj.get("note"), "extension",
                 f"/assertions/{index}", compact(obj)))
            for evidence_id in obj.get("evidenceSourceIds", []):
                self.db.execute("INSERT INTO assertion_evidence VALUES (?, ?)", (obj["id"], evidence_id))
        for index, obj in enumerate(extension.get("scopeOverrides", [])):
            target = obj["target"]
            self.db.execute(
                "INSERT INTO scope_override (id, target_kind, target_id, aspect, scope, reason, basis, "
                "source_document_id, json_pointer, raw_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (text_field(obj, "id"), text_field(target, "kind"), text_field(target, "id"),
                 text_field(obj, "aspect"), text_field(obj, "scope"), text_field(obj, "reason"),
                 obj.get("basis"), "extension", f"/scopeOverrides/{index}", compact(obj)))

    def counts(self):
        return {row["kind"]: row["count"] for row in self.db.execute(
            "SELECT kind, count(*) AS count FROM definition GROUP BY kind ORDER BY kind")}

    def validate(self):
        checks = []

        def check(name, passed, details):
            checks.append({"name": name, "passed": bool(passed), "details": details})

        check("foreign_keys_enabled", self.db.execute("PRAGMA foreign_keys").fetchone()[0] == 1,
              "Enabled on this connection; integrity_check does not replace foreign_key_check")
        foreign_key_errors = [tuple(row) for row in self.db.execute("PRAGMA foreign_key_check")]
        check("foreign_keys", not foreign_key_errors, foreign_key_errors)
        integrity = [row[0] for row in self.db.execute("PRAGMA integrity_check")]
        check("sqlite_integrity", integrity == ["ok"], integrity)

        actual = defaultdict(Counter)
        for row in self.db.execute("SELECT source_document_id, kind, count(*) AS n FROM definition "
                                   "GROUP BY source_document_id, kind"):
            actual[row["source_document_id"]][row["kind"]] = row["n"]
        count_details = {source_id: {"input": dict(self.expected_counts[source_id]),
                                     "database": dict(actual[source_id])}
                         for source_id in self.documents}
        check("input_cardinality_and_no_implicit_variants", actual == self.expected_counts, count_details)
        duplicate_ids = [tuple(row) for row in self.db.execute(
            "SELECT kind, legacy_id, count(*) FROM definition GROUP BY kind, legacy_id HAVING count(*) > 1")]
        check("kind_and_legacy_id_uniqueness", not duplicate_ids,
              {"duplicates": duplicate_ids, "enforcement": "composite primary key; no INSERT OR IGNORE/REPLACE"})

        pointer_errors = []
        for table in ("definition", "relationship", "evidence_source", "assertion", "scope_override",
                      "catalogue_selection"):
            for row in self.db.execute(f"SELECT source_document_id, json_pointer, raw_json FROM {table}"):
                try:
                    expected = resolve_pointer(self.documents[row["source_document_id"]], row["json_pointer"])
                    if json.loads(row["raw_json"]) != expected:
                        pointer_errors.append([table, row["json_pointer"], "value mismatch"])
                except (KeyError, IndexError, TypeError, ValueError) as error:
                    pointer_errors.append([table, row["json_pointer"], str(error)])
        for row in self.db.execute("SELECT id, sha256, byte_count, raw_json FROM source_document"):
            payload = row["raw_json"].encode("utf-8")
            if hashlib.sha256(payload).hexdigest() != row["sha256"] or len(payload) != row["byte_count"]:
                pointer_errors.append(["source_document", row["id"], "byte/hash mismatch"])
        check("lossless_source_links_hashes_and_json_pointers", not pointer_errors, pointer_errors)

        hierarchy_errors = []
        constraints = (
            ("item_family", "contains_family", "incoming", 1, 1),
            ("item_variant", "contains_variant", "incoming", 1, 1),
            ("facility", "contains_facility", "incoming", 1, 1),
            ("facility", "zone_candidate", "outgoing", 0, 1),
            ("facility", "legacy_profile", "outgoing", 0, 1),
            ("facility_assembly", "assembly_form", "outgoing", 0, 1),
            ("facility_assembly", "assembly_facility", "outgoing", 1, None),
            ("vehicle_variant", "vehicle_body", "outgoing", 1, 1),
            ("vehicle_variant", "vehicle_powertrain", "outgoing", 1, 1),
        )
        for kind, relation_type, direction, minimum, maximum in constraints:
            column = "to" if direction == "incoming" else "from"
            for row in self.db.execute(
                    f"SELECT d.legacy_id, count(r.id) AS n FROM definition d LEFT JOIN relationship r "
                    f"ON r.{column}_kind = d.kind AND r.{column}_id = d.legacy_id AND r.type = ? "
                    "WHERE d.kind = ? GROUP BY d.kind, d.legacy_id", (relation_type, kind)):
                if row["n"] < minimum or (maximum is not None and row["n"] > maximum):
                    hierarchy_errors.append([kind, row["legacy_id"], relation_type, row["n"], minimum, maximum])
        check("typed_hierarchy_and_explicit_vehicle_pairings", not hierarchy_errors, hierarchy_errors)

        graph = defaultdict(list)
        for row in self.db.execute("SELECT from_kind, from_id, to_kind, to_id FROM relationship WHERE type='has_component'"):
            graph[(row[0], row[1])].append((row[2], row[3]))
        active, visited, cycles = set(), set(), []

        def visit(node):
            if node in active:
                cycles.append(list(node))
                return
            if node in visited:
                return
            active.add(node)
            for child in graph.get(node, []):
                visit(child)
            active.remove(node)
            visited.add(node)

        for node in list(graph):
            visit(node)
        check("component_graph_is_acyclic", not cycles, cycles)

        evidence_errors = []
        for table, link, key in (("assertion", "assertion_evidence", "assertion_id"),
                                  ("relationship", "relationship_evidence", "relationship_id")):
            for row in self.db.execute(
                    f"SELECT x.id, x.epistemic, x.raw_json, count(e.evidence_source_id) AS n FROM {table} x "
                    f"LEFT JOIN {link} e ON e.{key} = x.id GROUP BY x.id"):
                if row["epistemic"] in {"F", "I"} and row["n"] == 0:
                    evidence_errors.append([table, row["id"], "F/I has no linked evidence source"])
                raw = json.loads(row["raw_json"])
                authored = raw.get("epistemic", "H") if isinstance(raw, dict) else "H"
                if row["epistemic"] != authored:
                    evidence_errors.append([table, row["id"], "epistemic code changed during import"])
        for row in self.db.execute("SELECT id, rights_status, licence FROM evidence_source"):
            if row["rights_status"] == "licensed" and not row["licence"]:
                evidence_errors.append(["evidence_source", row["id"], "licensed status lacks a licence reference"])
        check("evidence_links_and_no_H_to_F_promotion", not evidence_errors, evidence_errors)

        physical_errors, unknown_values, numeric_values = [], 0, 0
        verified_metrics = set()
        for row in self.db.execute("SELECT a.*, count(e.evidence_source_id) AS evidence_count FROM assertion a "
                                   "LEFT JOIN assertion_evidence e ON e.assertion_id=a.id GROUP BY a.id"):
            value = json.loads(row["value_json"])
            if row["value_status"] in {"unknown", "not_applicable"} and value is not None:
                physical_errors.append([row["id"], "unknown/not_applicable value is not null"])
            if value is None:
                unknown_values += 1
            if numeric(value) and field_name(row["predicate"]) in COMBAT_FIELDS:
                physical_errors.append([row["id"], "combat statistic is outside this research catalogue"])
            if physical_field(row["predicate"]) and numeric(value):
                numeric_values += 1
                if row["epistemic"] != "F" or not row["unit"] or row["evidence_count"] == 0:
                    physical_errors.append([row["id"], "numeric physical value needs F, an explicit unit and evidence"])
                else:
                    verified_metrics.add((row["subject_kind"], row["subject_id"], row["predicate"], compact(value)))
        for row in self.db.execute("SELECT kind, legacy_id, properties_json FROM definition"):
            for path, value in property_leaves(json.loads(row["properties_json"])):
                if physical_field(path) and value is None:
                    unknown_values += 1
                if numeric(value) and field_name(path) in COMBAT_FIELDS:
                    physical_errors.append([row["kind"], row["legacy_id"], path, "combat statistic is excluded"])
                if physical_field(path) and numeric(value):
                    numeric_values += 1
                    if (row["kind"], row["legacy_id"], path, compact(value)) not in verified_metrics:
                        physical_errors.append([row["kind"], row["legacy_id"], path,
                                                "numeric physical property lacks an equivalent supported assertion"])
        check("unknown_null_units_and_physical_claim_guards", not physical_errors,
              {"errors": physical_errors, "nullOccurrences": unknown_values,
               "specifiedNumericOccurrences": numeric_values,
               "limit": "Integrity check only; source entailment, units and real-world applicability still require human review"})

        overrides = {(row[0], row[1]) for row in self.db.execute(
            "SELECT target_kind, target_id FROM scope_override WHERE aspect='production' AND scope='excluded'")}
        missing = sorted(REQUIRED_PRODUCTION_EXCLUSIONS - overrides)
        scope_changes = []
        for row in self.db.execute("SELECT kind, legacy_id, scope, raw_json FROM definition"):
            if row["scope"] != json.loads(row["raw_json"]).get("scope"):
                scope_changes.append([row["kind"], row["legacy_id"]])
        check("U83_aspect_exclusions_and_preserved_imported_scope", not missing and not scope_changes,
              {"missingProductionExclusions": missing, "rewrittenImportedScopes": scope_changes})
        return checks


def write_report(path, report):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent,
                                     prefix=path.name + ".", suffix=".tmp", delete=False) as stream:
        temporary = Path(stream.name)
        json.dump(report, stream, ensure_ascii=False, indent=2, allow_nan=False)
        stream.write("\n")
    os.replace(temporary, path)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--repo-root", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--report", type=Path, required=True)
    parser.add_argument("--extension", type=Path, default=Path(EXTENSION_FILE))
    parser.add_argument("--base-commit", default=BASE_COMMIT)
    parser.add_argument("--force", action="store_true", help="Replace an existing research output database")
    args = parser.parse_args(argv)
    repo_root, output, report_path = args.repo_root.resolve(), args.output.resolve(), args.report.resolve()
    extension_path = args.extension
    if not extension_path.is_absolute():
        extension_path = repo_root / (DATA_DIRECTORY / extension_path if len(extension_path.parts) == 1 else extension_path)
    extension_path = extension_path.resolve()
    report = {
        "schemaVersion": 1, "success": False, "purpose": "research-only catalogue",
        "database": str(output), "baseCommit": args.base_commit,
        "sqliteVersion": sqlite3.sqlite_version, "inputs": [], "checks": [],
        "limitations": [
            "No product code, runtime database, world instances, stock or spawn rules are generated.",
            "Candidate definitions and relationships are authored research material, not validated real objects.",
            "Database checks do not verify source entailment, real measurements, licences or gameplay.",
            "Body and powertrain combinations are imported only when explicitly authored.",
            "A qualitative distribution profile is not an inventory, probability or acquisition location.",
        ],
    }
    connection, temporary_db, report_safe = None, None, False
    try:
        require(output != report_path, "Database and JSON report must have different paths")
        inputs = [repo_root / DATA_DIRECTORY / filename for filename in BASE_FILES.values()] + [extension_path]
        schema_path = Path(__file__).with_name("catalogue-research-schema.sql").resolve()
        protected = {path.resolve() for path in inputs} | {schema_path, Path(__file__).resolve()}
        require(output not in protected and report_path not in protected, "Output/report must not replace an input or builder file")
        report_safe = True
        require(bool(re.fullmatch(r"[0-9a-f]{40}", args.base_commit)), "--base-commit must be a full lowercase Git SHA")
        require(args.base_commit == BASE_COMMIT,
                "Unsupported --base-commit: add an independently verified blob manifest before using another commit")
        require(args.force or not output.exists(), "Output exists; use --force to replace this research database")
        output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=output.parent, prefix=output.name + ".", suffix=".tmp", delete=False) as stream:
            temporary_db = Path(stream.name)
        connection = sqlite3.connect(temporary_db)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys = ON")
        require(connection.execute("PRAGMA foreign_keys").fetchone()[0] == 1, "SQLite foreign keys could not be enabled")
        connection.executescript(schema_path.read_text(encoding="utf-8"))
        connection.execute("BEGIN")
        importer = Importer(connection, repo_root, args.base_commit)
        report["inputs"] = importer.input_summaries
        for source_id, filename in BASE_FILES.items():
            importer.source(source_id, repo_root / DATA_DIRECTORY / filename, "repository_snapshot")
        extension = importer.source("extension", extension_path, "local_extension")
        importer.import_items()
        importer.import_buildings()
        importer.import_mobility()
        importer.import_distribution()
        importer.import_extension_definitions(extension)
        importer.flush_relationships()
        importer.import_extension_claims(extension)
        report["definitionCounts"] = importer.counts()
        report["definitionCountsBySource"] = {
            source_id: dict(counts) for source_id, counts in importer.expected_counts.items()
        }
        report["tableCounts"] = {table: connection.execute(f"SELECT count(*) FROM {table}").fetchone()[0]
                                 for table in ("source_document", "definition", "relationship", "evidence_source",
                                               "assertion", "assertion_evidence", "relationship_evidence",
                                               "scope_override", "catalogue_selection")}
        report["scopesByKind"] = [dict(row) for row in connection.execute(
            "SELECT kind, scope, count(*) AS count FROM definition GROUP BY kind, scope ORDER BY kind, scope")]
        report["scopeOverrides"] = [dict(row) for row in connection.execute(
            "SELECT target_kind, target_id, aspect, scope, reason FROM scope_override ORDER BY target_kind, target_id, aspect")]
        report["checks"] = importer.validate()
        failed = [check["name"] for check in report["checks"] if not check["passed"]]
        require(not failed, "Validation failed: " + ", ".join(failed))
        connection.commit()
        connection.close()
        connection = None
        report["databaseSha256"] = hashlib.sha256(temporary_db.read_bytes()).hexdigest()
        os.replace(temporary_db, output)
        temporary_db = None
        report["success"] = True
    except (OSError, ValueError, TypeError, KeyError, IndexError, sqlite3.Error) as error:
        report["error"] = {"type": type(error).__name__, "message": str(error)}
    finally:
        if connection is not None:
            connection.rollback()
            connection.close()
        if temporary_db is not None:
            temporary_db.unlink(missing_ok=True)
        # A failed import leaves a prior database intact and still emits a report.
        if report_safe:
            write_report(report_path, report)
    print(json.dumps({"success": report["success"], "database": str(output) if report["success"] else None,
                      "report": str(report_path) if report_safe else None,
                      "definitionCounts": report.get("definitionCounts"),
                      "error": report.get("error")}, ensure_ascii=False, indent=2))
    return 0 if report["success"] else 1


if __name__ == "__main__":
    sys.exit(main())
