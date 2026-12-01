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
CATALOGUE_COMMIT = "9837c57f8cd1313c241ba41f43bb7f8080ebdf42"
CATALOGUE_EXTENSION_BLOB_SHA = "084c969dba0ffe29b9cb0e3086c572e94adf82c5"
PROFILE_TABLES = (
    "product_profile", "profile_assertion", "profile_assertion_evidence",
    "profile_discrepancy", "profile_discrepancy_member",
)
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
        source_commit = None
        expected_git_blob_sha = None
        if origin == "repository_snapshot":
            source_commit = CATALOGUE_COMMIT if source_id == "extension" else self.base_commit
            expected_git_blob_sha = (CATALOGUE_EXTENSION_BLOB_SHA if source_id == "extension"
                                     else BASE_BLOB_SHAS.get(source_id))
        summary = {
            "id": source_id, "path": relative_path, "origin": origin,
            "gitCommit": source_commit,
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
            (source_id, "JDeun/servive-game-project", relative_path, origin, source_commit,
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

    def generic_snapshot(self):
        """Detect profile import changing any pre-existing generic catalogue row."""
        rows = {table: [dict(row) for row in self.db.execute(f"SELECT * FROM {table} ORDER BY 1, 2")]
                for table in ("definition", "relationship", "assertion", "scope_override")}
        return hashlib.sha256(compact(rows).encode("utf-8")).hexdigest()

    def import_profiles(self, data):
        require(data.get("baseCommit") == BASE_COMMIT, "Profile JSON baseCommit does not match the base manifest")
        require(data.get("catalogueCommit") == CATALOGUE_COMMIT,
                "Profile JSON catalogueCommit does not match the U88 catalogue manifest")
        require(data.get("catalogueExtensionBlobSha") == CATALOGUE_EXTENSION_BLOB_SHA,
                "Profile JSON catalogueExtensionBlobSha does not match the U88 extension manifest")
        for key in ("evidenceSources", "profiles", "profileAssertions", "profileDiscrepancies"):
            require(isinstance(data.get(key), list), f"Profile JSON {key} must be a list")
        for index, obj in enumerate(data["evidenceSources"]):
            rights = obj.get("rights", {})
            require(isinstance(rights, dict), "Profile evidence rights must be an object")
            self.db.execute(
                "INSERT INTO evidence_source (id, title, url, publisher, published_date, accessed_date, "
                "locator, rights_status, licence, rights_notes, source_document_id, json_pointer, raw_json) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (text_field(obj, "id"), text_field(obj, "title"), text_field(obj, "url"),
                 obj.get("publisher"), obj.get("publishedDate"), obj.get("accessedDate"), obj.get("locator"),
                 rights.get("status", "unknown"), rights.get("license"), rights.get("notes"),
                 "profiles", f"/evidenceSources/{index}", compact(obj)))
        for index, obj in enumerate(data["profiles"]):
            definition = obj["definition"]
            require(isinstance(obj.get("configuration"), dict), "Profile configuration must be an object")
            self.db.execute(
                "INSERT INTO product_profile (id, definition_kind, definition_id, brand, manufacturer, "
                "model_name, model_code, market, product_version, configuration_json, observed_at, "
                "identity_evidence_source_id, mapping_epistemic, note, source_document_id, json_pointer, raw_json) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (text_field(obj, "id"), text_field(definition, "kind"), text_field(definition, "id"),
                 obj.get("brand"), obj.get("manufacturer"), text_field(obj, "modelName"), obj.get("modelCode"),
                 obj.get("market"), obj.get("productVersion"), compact(obj["configuration"]),
                 text_field(obj, "observedAt"), text_field(obj, "identityEvidenceSourceId"),
                 text_field(obj, "mappingEpistemic"), obj.get("note"), "profiles", f"/profiles/{index}", compact(obj)))
        for index, obj in enumerate(data["profileAssertions"]):
            require("value" in obj, "Profile assertion value is required; use null when unknown")
            require(isinstance(obj.get("conditions"), dict), "Profile assertion conditions must be an object")
            require(isinstance(obj.get("sourceScope"), dict), "Profile assertion sourceScope must be an object")
            require(obj.get("axisOrder") is None or isinstance(obj["axisOrder"], list),
                    "axisOrder must be an explicit ordered list or null")
            self.db.execute(
                "INSERT INTO profile_assertion (id, profile_id, predicate, value_json, value_status, unit, "
                "qualifier, measurement_basis, source_value_text, conditions_json, source_scope_json, "
                "axis_order_json, source_date, target_profile_id, target_label, epistemic, note, "
                "source_document_id, json_pointer, raw_json) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (text_field(obj, "id"), text_field(obj, "profileId"), text_field(obj, "predicate"),
                 compact(obj["value"]), obj.get("valueStatus", "unknown" if obj["value"] is None else "specified"),
                 obj.get("unit"), text_field(obj, "qualifier"), text_field(obj, "measurementBasis"),
                 obj.get("sourceValueText"), compact(obj["conditions"]), compact(obj["sourceScope"]),
                 compact(obj["axisOrder"]) if obj.get("axisOrder") is not None else None,
                 obj.get("sourceDate"), obj.get("targetProfileId"), obj.get("targetLabel"),
                 text_field(obj, "epistemic"), obj.get("note"), "profiles", f"/profileAssertions/{index}", compact(obj)))
            evidence_ids = obj.get("evidenceSourceIds", [])
            require(isinstance(evidence_ids, list), "Profile assertion evidenceSourceIds must be a list")
            for evidence_id in evidence_ids:
                self.db.execute("INSERT INTO profile_assertion_evidence VALUES (?, ?)", (obj["id"], evidence_id))
        for index, obj in enumerate(data["profileDiscrepancies"]):
            require("canonicalValue" in obj, "Unresolved discrepancy must explicitly provide canonicalValue:null")
            members = obj.get("assertionIds")
            require(isinstance(members, list), "Discrepancy assertionIds must be a list")
            self.db.execute(
                "INSERT INTO profile_discrepancy (id, profile_id, predicate, status, canonical_value_json, "
                "epistemic, note, source_document_id, json_pointer, raw_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (text_field(obj, "id"), text_field(obj, "profileId"), text_field(obj, "predicate"),
                 text_field(obj, "status"), compact(obj["canonicalValue"]), text_field(obj, "epistemic"),
                 text_field(obj, "note"), "profiles", f"/profileDiscrepancies/{index}", compact(obj)))
            for ordinal, assertion_id in enumerate(members):
                self.db.execute("INSERT INTO profile_discrepancy_member VALUES (?, ?, ?, ?, ?, ?)",
                                (obj["id"], assertion_id, ordinal, "profiles",
                                 f"/profileDiscrepancies/{index}/assertionIds/{ordinal}", compact(assertion_id)))

    def validate_profiles(self, data, generic_before):
        checks = []

        def check(name, passed, details):
            checks.append({"name": name, "passed": bool(passed), "details": details})

        expected_counts = {
            "product_profile": len(data["profiles"]),
            "profile_assertion": len(data["profileAssertions"]),
            "profile_assertion_evidence": sum(len(obj.get("evidenceSourceIds", [])) for obj in data["profileAssertions"]),
            "profile_discrepancy": len(data["profileDiscrepancies"]),
            "profile_discrepancy_member": sum(len(obj["assertionIds"]) for obj in data["profileDiscrepancies"]),
        }
        actual_counts = {table: self.db.execute(f"SELECT count(*) FROM {table}").fetchone()[0]
                         for table in PROFILE_TABLES}
        generic_after = self.generic_snapshot()
        check("profile_counts_and_generic_catalogue_boundary",
              expected_counts == actual_counts and generic_before == generic_after,
              {"input": expected_counts, "database": actual_counts,
               "genericBeforeSha256": generic_before, "genericAfterSha256": generic_after,
               "interpretation": "Profiles do not add generic definitions or alter their properties, relationships, claims or scopes"})

        snapshot_errors = []
        for source_id, expected_commit, expected_blob in (
                [(key, BASE_COMMIT, value) for key, value in BASE_BLOB_SHAS.items()]
                + [("extension", CATALOGUE_COMMIT, CATALOGUE_EXTENSION_BLOB_SHA)]):
            summary = next((item for item in self.input_summaries if item["id"] == source_id), None)
            if summary is None or summary["gitCommit"] != expected_commit or summary["gitBlobSha"] != expected_blob:
                snapshot_errors.append(source_id)
        check("profile_pinned_catalogue_sources", not snapshot_errors,
              {"errors": snapshot_errors, "baseCommit": BASE_COMMIT, "catalogueCommit": CATALOGUE_COMMIT,
               "extensionBlobSha": CATALOGUE_EXTENSION_BLOB_SHA})

        pointer_errors = []
        for table in ("product_profile", "profile_assertion", "profile_discrepancy", "profile_discrepancy_member"):
            for row in self.db.execute(f"SELECT source_document_id, json_pointer, raw_json FROM {table}"):
                try:
                    expected = resolve_pointer(self.documents[row["source_document_id"]], row["json_pointer"])
                    if json.loads(row["raw_json"]) != expected:
                        pointer_errors.append([table, row["json_pointer"], "value mismatch"])
                except (KeyError, IndexError, TypeError, ValueError) as error:
                    pointer_errors.append([table, row["json_pointer"], str(error)])
        check("profile_source_json_pointers", not pointer_errors, pointer_errors)

        metadata_errors = []
        profile_fields = {
            "brand": "brand", "manufacturer": "manufacturer", "model_name": "modelName",
            "model_code": "modelCode", "market": "market", "product_version": "productVersion",
            "observed_at": "observedAt", "identity_evidence_source_id": "identityEvidenceSourceId",
            "mapping_epistemic": "mappingEpistemic",
        }
        for row in self.db.execute("SELECT * FROM product_profile"):
            raw = json.loads(row["raw_json"])
            if any(row[column] != raw.get(key) for column, key in profile_fields.items()):
                metadata_errors.append([row["id"], "profile metadata changed during import"])
            if json.loads(row["configuration_json"]) != raw["configuration"]:
                metadata_errors.append([row["id"], "configuration changed during import"])
        check("profile_identity_market_version_and_unknown_preservation", not metadata_errors, metadata_errors)

        value_errors, epistemic_errors = [], []
        null_count, numeric_count, unknown_axis_count = 0, 0, 0
        for row in self.db.execute(
                "SELECT a.*, count(e.evidence_source_id) AS evidence_count FROM profile_assertion a "
                "LEFT JOIN profile_assertion_evidence e ON e.assertion_id=a.id GROUP BY a.id"):
            raw = json.loads(row["raw_json"])
            value = json.loads(row["value_json"])
            conditions = json.loads(row["conditions_json"])
            source_scope = json.loads(row["source_scope_json"])
            axes = json.loads(row["axis_order_json"]) if row["axis_order_json"] is not None else None
            preserved = {
                "predicate": "predicate", "unit": "unit", "qualifier": "qualifier",
                "measurement_basis": "measurementBasis", "source_value_text": "sourceValueText",
                "source_date": "sourceDate", "epistemic": "epistemic",
                "target_profile_id": "targetProfileId", "target_label": "targetLabel",
            }
            if (value != raw["value"] or conditions != raw["conditions"] or source_scope != raw["sourceScope"]
                    or axes != raw.get("axisOrder")
                    or any(row[column] != raw.get(key) for column, key in preserved.items())):
                value_errors.append([row["id"], "claim value, qualifier, context, date or epistemic code changed"])
            if value is None:
                null_count += 1
                if row["value_status"] not in {"unknown", "not_applicable"}:
                    value_errors.append([row["id"], "null claim has a specified status"])
            elif row["value_status"] != "specified":
                value_errors.append([row["id"], "non-null claim has an unknown status"])
            scalar_number = numeric(value)
            vector_number = isinstance(value, list) and bool(value) and all(numeric(x) for x in value)
            mapping_number = isinstance(value, dict) and bool(value) and all(numeric(x) for x in value.values())
            range_number = (isinstance(value, dict) and set(value) == {"lower", "upper"}
                            and numeric(value["lower"]) and numeric(value["upper"]))
            if scalar_number or vector_number or mapping_number:
                numeric_count += 1
                if not isinstance(row["unit"], str) or not row["unit"].strip():
                    value_errors.append([row["id"], "numeric claim requires an explicit unit"])
                if row["measurement_basis"] == "unknown" or row["qualifier"] == "unknown":
                    value_errors.append([row["id"], "numeric claim cannot silently imply an unknown basis or qualifier"])
            if row["qualifier"] in {"lower_bound", "upper_bound"} and value is not None and not scalar_number:
                value_errors.append([row["id"], "one-sided bound requires a scalar number"])
            if row["qualifier"] == "range" and (not range_number or value["lower"] > value["upper"]):
                value_errors.append([row["id"], "range requires ordered numeric lower/upper values"])
            if range_number and row["qualifier"] != "range":
                value_errors.append([row["id"], "range value lost its range qualifier"])
            if re.search(r"^(?:weight\s+)?from\b", row["source_value_text"] or "", re.IGNORECASE):
                if value is not None and row["qualifier"] != "lower_bound":
                    value_errors.append([row["id"], "source 'from' qualifier must remain a lower bound"])
            if vector_number:
                if axes is None:
                    unknown_axis_count += 1
                    if conditions.get("axisLabelsUnspecified") is not True:
                        value_errors.append([row["id"], "unlabelled vector needs axisLabelsUnspecified:true"])
                else:
                    known_axes = [axis for axis in axes if axis is not None]
                    if (len(axes) != len(value) or not all(isinstance(axis, str) and axis for axis in known_axes)
                            or len(set(known_axes)) != len(known_axes)):
                        value_errors.append([row["id"], "axis order must match the vector; known axes must be distinct labels"])
                    if len(known_axes) != len(axes):
                        unknown_axis_count += 1
                        if conditions.get("axisLabelsUnspecified") is not True:
                            value_errors.append([row["id"], "partly unlabelled vector needs axisLabelsUnspecified:true"])
            elif axes is not None:
                value_errors.append([row["id"], "axis order is only valid with a numeric vector"])
            if row["predicate"] in {"max_load", "maximum_load", "max_weight", "maximum_weight"}:
                value_errors.append([row["id"], "load role must distinguish rider, system or another explicit subject"])
            if numeric(value) and field_name(row["predicate"]) in COMBAT_FIELDS:
                value_errors.append([row["id"], "combat statistic is outside this profile research scope"])
            if row["epistemic"] in {"F", "I"} and row["evidence_count"] == 0:
                epistemic_errors.append([row["id"], "F/I claim has no evidence link"])
            if row["measurement_basis"] == "derived" and row["epistemic"] not in {"I", "H", "V"}:
                epistemic_errors.append([row["id"], "a locally derived value must not be promoted to F"])
            if row["measurement_basis"] == "independently_measured" and not conditions.get("measurementMethod"):
                epistemic_errors.append([row["id"], "independent measurement needs its method; declaration alone is insufficient"])
            if row["predicate"] == "compatible_with":
                if value is not None and not isinstance(value, bool):
                    epistemic_errors.append([row["id"], "compatibility value must be true, false or null"])
                if not row["target_profile_id"] and not row["target_label"]:
                    epistemic_errors.append([row["id"], "compatibility needs an explicit model/profile or declared target label"])
                if not conditions:
                    epistemic_errors.append([row["id"], "compatibility conditions or their unresolved status must be recorded"])
        check("profile_units_bounds_vectors_and_nulls", not value_errors,
              {"errors": value_errors, "nullClaims": null_count, "numericClaims": numeric_count,
               "vectorsWithUnspecifiedAxes": unknown_axis_count,
               "limit": "Preserves reported numbers; does not validate measurements or infer dimensions, loads or conversions"})
        check("profile_declared_basis_evidence_and_conditional_compatibility", not epistemic_errors,
              {"errors": epistemic_errors,
               "limit": "F records a sourced declaration, not an independent measurement or universal compatibility"})

        discrepancy_errors = []
        expected_multiplicity = Counter((obj["profileId"], obj["predicate"]) for obj in data["profileAssertions"])
        actual_multiplicity = {(row[0], row[1]): row[2] for row in self.db.execute(
            "SELECT profile_id, predicate, count(*) FROM profile_assertion GROUP BY profile_id, predicate")}
        if dict(expected_multiplicity) != actual_multiplicity:
            discrepancy_errors.append(["claim multiplicity changed; same-property claims must not overwrite each other"])
        for row in self.db.execute("SELECT * FROM profile_discrepancy"):
            members = list(self.db.execute(
                "SELECT a.id, a.profile_id, a.predicate FROM profile_discrepancy_member m "
                "JOIN profile_assertion a ON a.id=m.assertion_id WHERE m.discrepancy_id=? ORDER BY m.ordinal", (row["id"],)))
            if len(members) < 2:
                discrepancy_errors.append([row["id"], "unresolved discrepancy needs at least two distinct assertions"])
            if any(member["profile_id"] != row["profile_id"] or member["predicate"] != row["predicate"] for member in members):
                discrepancy_errors.append([row["id"], "members must identify the same profile and comparison predicate"])
            if json.loads(row["canonical_value_json"]) is not None or row["epistemic"] != "H":
                discrepancy_errors.append([row["id"], "unresolved discrepancy must keep canonical null and H status"])
        check("profile_claim_multiplicity_and_unresolved_discrepancies", not discrepancy_errors,
              {"errors": discrepancy_errors,
               "multipleClaimProperties": [{"profileId": key[0], "predicate": key[1], "count": count}
                                           for key, count in sorted(actual_multiplicity.items()) if count > 1],
               "interpretation": "Different source conditions may explain a discrepancy; the importer chooses no canonical value"})
        return checks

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
    parser.add_argument("--profiles", type=Path,
                        help="Optional separate model-profile JSON; keeps the generic catalogue unchanged")
    parser.add_argument("--base-commit", default=BASE_COMMIT)
    parser.add_argument("--force", action="store_true", help="Replace an existing research output database")
    args = parser.parse_args(argv)
    repo_root, output, report_path = args.repo_root.resolve(), args.output.resolve(), args.report.resolve()
    extension_path = args.extension
    if not extension_path.is_absolute():
        extension_path = repo_root / (DATA_DIRECTORY / extension_path if len(extension_path.parts) == 1 else extension_path)
    extension_path = extension_path.resolve()
    profiles_path = args.profiles
    if profiles_path is not None:
        if not profiles_path.is_absolute():
            profiles_path = repo_root / (DATA_DIRECTORY / profiles_path if len(profiles_path.parts) == 1 else profiles_path)
        profiles_path = profiles_path.resolve()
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
    if profiles_path is not None:
        report.update({"schemaVersion": 2, "baseSchemaVersion": 1, "profileSchemaVersion": 1,
                       "catalogueCommit": CATALOGUE_COMMIT, "profileInput": str(profiles_path)})
        report["limitations"].extend([
            "Profile F claims preserve manufacturer/registry declarations; they are not independent measurements.",
            "Profile values do not become generic item/vehicle specifications or actual-instance state.",
            "Unresolved source discrepancies keep every assertion and leave the canonical value null.",
        ])
    connection, temporary_db, report_safe = None, None, False
    try:
        require(output != report_path, "Database and JSON report must have different paths")
        inputs = [repo_root / DATA_DIRECTORY / filename for filename in BASE_FILES.values()] + [extension_path]
        schema_path = Path(__file__).with_name("catalogue-research-schema.sql").resolve()
        protected = {path.resolve() for path in inputs} | {schema_path, Path(__file__).resolve()}
        profiles_schema_path = Path(__file__).with_name("catalogue-research-profiles-schema.sql").resolve()
        if profiles_path is not None:
            protected.update({profiles_path, profiles_schema_path,
                              repo_root / DATA_DIRECTORY / "catalogue-research-2026-12-01.sqlite",
                              repo_root / DATA_DIRECTORY / "catalogue-research-validation-2026-12-01.json"})
            require(extension_path == (repo_root / DATA_DIRECTORY / EXTENSION_FILE).resolve(),
                    "Profile builds require the pinned U88 extension at its repository path")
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
        if profiles_path is not None:
            connection.executescript(profiles_schema_path.read_text(encoding="utf-8"))
        connection.execute("BEGIN")
        importer = Importer(connection, repo_root, args.base_commit)
        report["inputs"] = importer.input_summaries
        for source_id, filename in BASE_FILES.items():
            importer.source(source_id, repo_root / DATA_DIRECTORY / filename, "repository_snapshot")
        extension = importer.source("extension", extension_path,
                                    "repository_snapshot" if profiles_path is not None else "local_extension")
        profile_data = importer.source("profiles", profiles_path, "local_extension") if profiles_path is not None else None
        importer.import_items()
        importer.import_buildings()
        importer.import_mobility()
        importer.import_distribution()
        importer.import_extension_definitions(extension)
        importer.flush_relationships()
        importer.import_extension_claims(extension)
        generic_before = importer.generic_snapshot() if profile_data is not None else None
        if profile_data is not None:
            importer.import_profiles(profile_data)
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
        if profile_data is not None:
            report["profileCounts"] = {
                table: connection.execute(f"SELECT count(*) FROM {table}").fetchone()[0] for table in PROFILE_TABLES
            }
            report["profileAssertionsByEpistemic"] = [dict(row) for row in connection.execute(
                "SELECT epistemic, count(*) AS count FROM profile_assertion GROUP BY epistemic ORDER BY epistemic")]
            report["profileAssertionsByMeasurementBasis"] = [dict(row) for row in connection.execute(
                "SELECT measurement_basis, count(*) AS count FROM profile_assertion "
                "GROUP BY measurement_basis ORDER BY measurement_basis")]
            report["profileDiscrepancies"] = [
                {"id": row["id"], "profileId": row["profile_id"], "predicate": row["predicate"],
                 "status": row["status"], "canonicalValue": json.loads(row["canonical_value_json"]),
                 "epistemic": row["epistemic"], "note": row["note"]}
                for row in connection.execute("SELECT * FROM profile_discrepancy ORDER BY id")
            ]
            report["checks"].extend(importer.validate_profiles(profile_data, generic_before))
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
