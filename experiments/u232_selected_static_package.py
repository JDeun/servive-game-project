"""U232 immutable, inactive research projection; never a product schema or engine.

SQLite exists only in memory to exercise relational loading and rollback. The
versioned JSON remains the review artifact; historical source files are read only.
"""
from __future__ import annotations

import copy
import hashlib
import json
from pathlib import Path
import re
import sqlite3


SCHEMA_VERSION = "U232.static-review.v0.1"
BASIS_COMMIT = "21c1563895f0617b09b30707db32f7f974219868"
U231_PATH = "docs/research-data/u231-first-catalogue-configuration-selection-v0.1-2026-12-04.json"
U231_BLOB = "5b9d687398e6f90da5bf1f54abd22648a54b884d"
MAX_INTEGER = 2**53 - 1
ENERGY = {"resource": "electric_A", "unit": "abstract_portable_energy_unit", "quantaPerUnit": 30, "version": 1}


class ValidationError(ValueError):
    def __init__(self, code: str, detail: str = ""):
        self.code = code
        super().__init__(code + (": " + detail if detail else ""))


def require(ok, code, detail=""):
    if not ok:
        raise ValidationError(code, detail)


def canonical_bytes(value):
    try:
        return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False).encode("utf-8")
    except (ValueError, TypeError) as exc:
        raise ValidationError("PACKAGE_SHAPE", str(exc)) from exc


def same(a, b):
    return canonical_bytes(a) == canonical_bytes(b)


def digest(value):
    return hashlib.sha256(canonical_bytes(value)).hexdigest()


def integer(value, minimum=0, code="INTEGER"):
    require(type(value) is int and minimum <= value <= MAX_INTEGER, code, repr(value))


def pair(value, minimum=1, code="GRID"):
    require(type(value) is list and len(value) == 2, code)
    for n in value:
        integer(n, minimum, code)


def unique(rows, key, code):
    require(type(rows) is list, "PACKAGE_SHAPE", code)
    out = {}
    for row in rows:
        require(type(row) is dict, "PACKAGE_SHAPE", code)
        k = key(row)
        require(k not in out, code, str(k))
        out[k] = row
    return out


def pointer(document, path):
    require(type(path) is str and (path == "" or path.startswith("/")), "SOURCE_REF", str(path))
    value = document
    for raw in path.split("/")[1:]:
        require(re.search(r"~(?:[^01]|$)", raw) is None, "SOURCE_REF", path)
        token = raw.replace("~1", "/").replace("~0", "~")
        if type(value) is list:
            require(re.fullmatch(r"0|[1-9][0-9]*", token) is not None, "SOURCE_REF", path)
            require(int(token) < len(value), "SOURCE_REF", path)
            value = value[int(token)]
        else:
            require(type(value) is dict and token in value, "SOURCE_REF", path)
            value = value[token]
    return value


def _read_sources(repo_root):
    root = Path(repo_root).resolve()
    docs, metadata, bindings = {}, {}, []

    def read(path, expected):
        p = (root / path).resolve()
        require(p.is_relative_to(root) and not Path(path).is_absolute(), "INPUT_PATH", path)
        try:
            raw = p.read_bytes()
        except OSError as exc:
            raise ValidationError("INPUT_PATH", path) from exc
        blob = hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest()
        require(blob == expected, "INPUT_HASH", path)
        if blob not in docs:
            def pairs(values):
                result = {}
                for key, value in values:
                    require(key not in result, "PACKAGE_SHAPE", "duplicate source JSON key: " + key)
                    result[key] = value
                return result
            try:
                docs[blob] = json.loads(raw, object_pairs_hook=pairs,
                                        parse_constant=lambda value: (_ for _ in ()).throw(ValidationError("PACKAGE_SHAPE", value)))
            except (UnicodeDecodeError, json.JSONDecodeError) as exc:
                raise ValidationError("PACKAGE_SHAPE", path) from exc
            metadata[blob] = {"blob": blob, "path": path, "sha256": hashlib.sha256(raw).hexdigest(), "byteLength": len(raw), "format": "json"}
        else:
            require(metadata[blob]["path"] == path, "SOURCE_BINDING", "duplicate bytes under another path")
        return docs[blob]

    u = read(U231_PATH, U231_BLOB)
    for owner in [U231_BLOB, next(p["gitBlob"] for p in u["pins"] if p["key"] == "u218")]:
        require(owner in docs, "SOURCE_BINDING", owner)
        seen = set()
        for pin in docs[owner]["pins"]:
            require(pin["key"] not in seen, "SOURCE_BINDING", pin["key"])
            seen.add(pin["key"])
            read(pin["path"], pin["gitBlob"])
            bindings.append({"ownerBlob": owner, "key": pin["key"], "targetBlob": pin["gitBlob"]})
    require(len(metadata) == 18 and len(bindings) == 19, "SOURCE_BINDING", "declared U231/U218 input scope")
    return docs, list(metadata.values()), bindings


def _walk_refs(value, path=""):
    if type(value) is dict:
        if set(value) == {"key", "pointer"}:
            yield path, value
        for key, child in value.items():
            yield from _walk_refs(child, path + "/" + key.replace("~", "~0").replace("/", "~1"))
    elif type(value) is list:
        for i, child in enumerate(value):
            yield from _walk_refs(child, path + "/" + str(i))


# Exact selected comparison contracts; no method below executes these operations.
OPERATION_SPECS = [
    ("bottled-water.500ml", "transfer_water_A", "static_candidate", ["exact_source_destination", "closure_access", "quality_lineage", "staged_commit"], "u213", "/contracts/liquid"),
    ("bottled-water.500ml", "drink", "deferred", ["purpose_admission", "intake_effect_owner"], "u213", "/contracts/liquid/selectedTransfer"),
    ("ready-food.dry-ration", "consume", "deferred", ["actual_quality", "intake_amount", "intake_effect_owner"], "profiles", "/profiles/145/draft"),
    ("bedding.blanket", "use_rest_cover", "deferred", ["deployment_access", "space_and_actor_context"], "u231", "/configs/2/operation"),
    ("bedding.blanket", "apply_thermal_recovery", "deferred", ["selected_numeric_effect", "health_effect_owner"], "u231", "/configs/2/operation"),
    ("receiver.radio", "operate_receive_power_mode", "static_candidate", ["one_actual_A_cell", "mode_ledger_binding", "finite_balance"], "u218", "/modes/3"),
    ("receiver.radio", "receive_information", "deferred", ["signal_and_channel", "listening_interval", "actor_receipt"], "u231", "/configs/3/operation"),
    ("receiver.radio", "transmit", "unsupported_selected_configuration", [], "u231", "/configs/3/operation"),
    ("light.flashlight", "operate_lamp_power_mode", "static_candidate", ["one_actual_A_cell", "mode_ledger_binding", "finite_balance"], "u218", "/modes/0"),
    ("light.flashlight", "illuminate", "deferred", ["actual_output_state", "place_and_actor_access", "observation_effect"], "u231", "/configs/4/operation"),
    ("accessory.gloves", "wear", "deferred", ["actual_fit", "slot_layer_compatibility", "wetness_condition_effect"], "u213", "/contracts/wearable/configs/0"),
    ("bedding.mat", "use_rest_surface", "deferred", ["actual_occupancy", "environment", "rest_effect_owner"], "u231", "/configs/6/operation"),
    ("aid-kit.basic", "represent_optional_two_children", "static_candidate", ["actual_child_ids", "single_placement_per_asset", "actual_computed_mass"], "u214", "/contracts/kit"),
    ("aid-kit.basic", "kit_level_treatment_counter", "unsupported_selected_configuration", [], "parent", "/selectedConfigurationReview/representationConfigurations/1/fields/6"),
    ("carry-bag.daypack", "validate_contents_placement", "static_candidate", ["actual_placement", "dynamic_capacity", "one_count_per_asset"], "u213", "/contracts/carry"),
    ("carry-bag.daypack", "insert_or_withdraw", "deferred", ["closure_access_configuration", "work_cost", "transfer_authority"], "u231", "/fieldRows/51"),
    ("carry-bag.daypack", "carry_or_wear", "deferred", ["actor_burden_fit", "actual_capacity", "movement_cost"], "u213", "/contracts/carry/configs/0"),
    ("battery.a", "supply_selected_A_mode", "static_candidate", ["source_identity", "finite_balance", "exact_mode_binding"], "u218", "/quantityPolicy"),
    ("battery.a", "recharge", "unsupported_selected_configuration", [], "u231", "/configs/9/chargeable"),
    ("water-container.bottle", "receive_water_A_transfer", "static_candidate", ["exact_source_destination", "closure_access", "quality_lineage", "staged_commit"], "u213", "/contracts/liquid"),
    ("water-container.bottle", "drink", "deferred", ["actual_lot", "purpose_admission", "intake_effect_owner"], "u213", "/contracts/liquid/selectedTransfer"),
    ("first-aid-tool.shears", "perform_care_task", "deferred", ["authored_task_plan", "tool_target_compatibility", "consent_authority", "wear_and_work_cost"], "u214", "/contracts/tools"),
    ("dressing.roll", "consume_in_care_task", "deferred", ["authored_task_plan", "finite_quantity_model", "consent_authority", "care_effect_owner"], "u214", "/contracts/consumables/profiles/4"),
]


def _build(docs, inputs, bindings):
    u = docs[U231_BLOB]
    aliases = {b["key"]: b["targetBlob"] for b in bindings if b["ownerBlob"] == U231_BLOB}
    aliases["u231"] = U231_BLOB
    binding_map = {(b["ownerBlob"], b["key"]): b["targetBlob"] for b in bindings}
    profiles, parent = docs[aliases["profiles"]], docs[aliases["parent"]]
    u218 = docs[aliases["u218"]]

    def source(key, path):
        blob = aliases[key]
        pointer(docs[blob], path)
        return {"blob": blob, "pointer": path}

    corrections, refs = [], []
    mode_paths = {}
    for i, c in enumerate(u["configs"]):
        if "mode" in c:
            matches = [(j, mode) for j, mode in enumerate(u218["modes"]) if mode["id"] == c["mode"]["id"]]
            require(len(matches) == 1 and same(c["mode"], matches[0][1]), "SOURCE_REF", "copied mode identity")
            path = f"/configs/{i}/mode/source"
            mode_paths[path] = aliases["u218"]
            corrections.append({"occurrencePointer": path, "originalOwnerBlob": U231_BLOB,
                                "resolvedOwnerBlob": aliases["u218"], "modeSource": source("u218", f"/modes/{matches[0][0]}"),
                                "originalKeyDeclared": c["mode"]["source"]["key"] in aliases,
                                "reason": "copied U218 mode retains its declaring document pin namespace; U231 raw snapshot unchanged"})
    for path, ref in _walk_refs(u):
        owner = mode_paths.get(path, U231_BLOB)
        require((owner, ref["key"]) in binding_map, "SOURCE_BINDING", path)
        target = binding_map[(owner, ref["key"])]
        refs.append({"occurrencePointer": path, "ownerBlob": owner, "key": ref["key"], "pointer": ref["pointer"],
                     "targetBlob": target, "valueSha256": digest(pointer(docs[target], ref["pointer"]))})
    require(len(refs) == 180, "SOURCE_REF", "U231 source occurrence coverage")
    dispositions = unique(u["disposition"], lambda r: r["key"], "DUPLICATE_DEFINITION")
    definitions = [{"kind": row["value"]["kind"], "id": row["value"]["id"], "value": copy.deepcopy(row["value"]),
                    "disposition": copy.deepcopy(dispositions[row["value"]["kind"] + "/" + row["value"]["id"]]),
                    "source": source("parent", f"/tables/definitions/{i}/value")}
                   for i, row in enumerate(parent["tables"]["definitions"])]
    template_ids = {c["template"] for c in u["configs"]}
    templates = [{"id": t["id"], "value": copy.deepcopy(t), "source": source("profiles", f"/templates/{i}")}
                 for i, t in enumerate(profiles["templates"]) if t["id"] in template_ids]
    configurations = [{"id": c["config"], "definitionRef": {"kind": "item_variant", "id": c["id"]},
                       "templateId": c["template"], "kind": c["kind"], "raw": copy.deepcopy(c), "source": source("u231", f"/configs/{i}")}
                      for i, c in enumerate(u["configs"])]
    config_ids = {c["definitionRef"]["id"]: c["id"] for c in configurations}
    field_rows = [{"configurationId": config_ids[row["definition"]], "raw": copy.deepcopy(row)} for row in u["fieldRows"]]
    contexts = [{"key": row["key"], "definitionRef": dict(zip(["kind", "id"], row["key"].split("/", 1))), "raw": copy.deepcopy(row)} for row in u["contexts"]]
    service_ids = {sid for c in u["contexts"] for sid in c["serviceRefs"]}
    services = [{"id": r["id"], "value": copy.deepcopy(r), "source": source("u216", f"/services/{i}")}
                for i, r in enumerate(docs[aliases["u216"]]["services"]) if r["id"] in service_ids]
    edges = []
    for i, c in enumerate(u["configs"]):
        if "slot" in c:
            edges.append({"id": c["config"] + "/cell", "relation": "installed_cell_candidate", "fromConfigurationId": c["config"],
                          "toConfigurationId": config_ids[c["slot"]["required"]], "count": c["slot"]["count"], "position": None,
                          "grid": None, "massG": None, "quantity": copy.deepcopy(c["mode"]["quantity"]),
                          "source": source("u231", f"/configs/{i}/slot"), "approved": False, "enabled": False})
        for j, child in enumerate(c.get("children", [])):
            edges.append({"id": c["config"] + "/child/" + str(j), "relation": "contained_child_candidate", "fromConfigurationId": c["config"],
                          "toConfigurationId": config_ids[child["definition"]], "count": 1, "position": copy.deepcopy(child["position"]),
                          "grid": copy.deepcopy(child["grid"]), "massG": child["massG"], "quantity": None,
                          "source": source("u231", f"/configs/{i}/children/{j}"), "approved": False, "enabled": False})
    conditions = []
    for i, p in enumerate(profiles["profiles"]):
        if p["definition"]["id"] in config_ids:
            conditions.append({"configurationId": config_ids[p["definition"]["id"]], "status": "deferred_schema_selection",
                               "sourceValue": p["draft"]["conditionSchema"], "source": source("profiles", f"/profiles/{i}/draft/conditionSchema"),
                               "requirement": "select exact condition/functional-state schema and per-operation use; template label alone is insufficient", "approved": False})
    common_blockers = ["explicit_adoption", "actual_state_and_authority", "selected_condition_model", "product_integration"]
    operations = [{"configurationId": config_ids[definition], "operation": operation, "disposition": status,
                   "blockers": common_blockers + blockers, "source": source(key, path), "approved": False, "enabled": False, "executionAllowed": False}
                  for definition, operation, status, blockers, key, path in OPERATION_SPECS]
    mapping_spec = [("inputs", 1), ("source_refs", 2), ("definitions", 4), ("templates", 5), ("configurations", 6),
                    ("field_rows", 3), ("edges", 7), ("edges", 9), ("quantity_contracts", 8), ("contexts", 11),
                    ("services", 11), ("condition_requirements", 17), ("operations", 12)]
    dictionary = docs[aliases["dictionary"]]
    mappings = [{"table": table, "logicalObject": dictionary["logicalObjects"][index]["name"],
                 "source": source("dictionary", f"/logicalObjects/{index}"),
                 "scope": "deferred schema reference only; no runtime rows" if index == 17 else "selected research projection; not dictionary replacement"}
                for table, index in mapping_spec]
    quantities = [
        {"id": "selected_electric_A_v1", "kind": "selected_exact_quantity", "quantity": copy.deepcopy(ENERGY), "capacityQuanta": 120,
         "rawResourceValue": copy.deepcopy(docs[aliases["fields"]]["resourceContract"]["resources"][0]),
         "rawSource": source("fields", "/resourceContract/resources/0"), "selectedSource": source("u218", "/modes/0/quantity"),
         "rule": "retain historical abstract_energy_unit label; only selected 4-unit/120-quanta comparison, no general conversion or charging", "approved": False},
        {"id": "fictional_water_A_density", "kind": "selected_content_mass_basis", "contentKind": "fictional_water_A", "massUnit": "g", "volumeUnit": "ml",
         "massPerVolume": 1, "source": source("u231", "/configs/0/contentMassPerMl"),
         "rule": "fictional selected water only; never a universal liquid conversion or safety claim", "approved": False},
    ]
    return {"schemaVersion": SCHEMA_VERSION, "researchId": "U232", "basisCommit": BASIS_COMMIT,
            "status": "selected_static_review_only_not_approved", "approved": False, "enabled": False, "spawnEnabled": False,
            "inputs": inputs, "bindings": bindings, "sourceReferences": refs, "provenanceCorrections": corrections,
            "definitions": definitions, "templates": templates, "configurations": configurations, "fieldRows": field_rows,
            "contexts": contexts, "services": services, "edges": edges, "conditionRequirements": conditions, "operations": operations,
            "logicalMappings": mappings, "quantityContracts": quantities, "gates": copy.deepcopy(u["gates"]),
            "preservation": copy.deepcopy(u["preservation"]), "actualWorldRecords": [],
            "loadScope": "SQLite :memory: research projection only; no product schema, migration, world generation, action execution or approval"}


def build_package(repo_root: Path) -> dict:
    return _build(*_read_sources(repo_root))


def _validate(package, repo_root):
    require(type(package) is dict, "PACKAGE_SHAPE")
    require(package.get("schemaVersion") == SCHEMA_VERSION, "SCHEMA_VERSION")
    docs, inputs, bindings = _read_sources(repo_root)
    expected = _build(docs, inputs, bindings)
    require(set(package) == set(expected), "PACKAGE_SHAPE", "top-level fields")
    for flag in ["approved", "enabled", "spawnEnabled"]:
        require(package[flag] is False, "APPROVAL_STATE", flag)
    require(package["actualWorldRecords"] == [], "RUNTIME_STATE")
    require(same(package["gates"], expected["gates"]), "APPROVAL_STATE", "gates")
    input_index = unique(package["inputs"], lambda r: r["blob"], "SOURCE_BINDING")
    require(same(package["inputs"], inputs), "INPUT_HASH", "input manifest")
    binding_index = unique(package["bindings"], lambda r: (r["ownerBlob"], r["key"]), "SOURCE_BINDING")
    require(same(package["bindings"], bindings), "SOURCE_BINDING", "scoped pin inventory")
    for r in package["sourceReferences"]:
        require((r["ownerBlob"], r["key"]) in binding_index, "SOURCE_BINDING", r["occurrencePointer"])
        binding = binding_index[(r["ownerBlob"], r["key"])]
        require(r["targetBlob"] == binding["targetBlob"], "SOURCE_BINDING", r["occurrencePointer"])
        require(digest(pointer(docs[r["targetBlob"]], r["pointer"])) == r["valueSha256"], "SOURCE_REF", r["occurrencePointer"])
    unique(package["sourceReferences"], lambda r: r["occurrencePointer"], "SOURCE_REF")

    def source_check(value):
        if type(value) is dict:
            if set(value) == {"blob", "pointer"}:
                require(value["blob"] in input_index, "SOURCE_REF", str(value))
                pointer(docs[value["blob"]], value["pointer"])
            for child in value.values():
                source_check(child)
        elif type(value) is list:
            for child in value:
                source_check(child)
    source_check(package)
    definitions = unique(package["definitions"], lambda r: (r["kind"], r["id"]), "DUPLICATE_DEFINITION")
    require(len(definitions) == 443, "DEFINITION_REF", "full registry")
    for key, row in definitions.items():
        require((row["value"]["kind"], row["value"]["id"]) == key, "DEFINITION_REF")
        require(row["disposition"]["key"] == "/".join(key), "DEFINITION_REF")
        require(row["value"]["adopted"] is False and row["value"]["spawnEnabled"] is False
                and row["disposition"]["approved"] is False and row["disposition"]["enabled"] is False, "APPROVAL_STATE")
    templates = unique(package["templates"], lambda r: r["id"], "FIELD_REQUIRED")
    configs = unique(package["configurations"], lambda r: r["id"], "DUPLICATE_CONFIGURATION")
    config_defs = unique(package["configurations"], lambda r: (r["definitionRef"]["kind"], r["definitionRef"]["id"]), "DUPLICATE_CONFIGURATION")
    common = {"id", "role", "source", "template", "kind", "bodyMassG", "grid", "config", "operation", "actualInstance", "approved", "enabled", "spawnEnabled"}
    extra = {"single": set(), "one_cell_device": {"slot", "mode"}, "resource_source": {"quantity", "capacityQuanta", "chargeable"},
             "explicit_assembly": {"internalGrid", "children"}, "container": {"internalGrid", "contentsLimitG"}}
    for row in configs.values():
        raw, ref = row["raw"], row["definitionRef"]
        require((ref["kind"], ref["id"]) in definitions and ref["kind"] == "item_variant", "DEFINITION_REF")
        require(raw["id"] == ref["id"] and raw["config"] == row["id"] and raw["kind"] == row["kind"], "CONFIG_SHAPE")
        require(raw["template"] == row["templateId"] and row["templateId"] in templates, "FIELD_REQUIRED")
        for flag in ["approved", "enabled", "spawnEnabled"]:
            require(raw[flag] is False, "APPROVAL_STATE", row["id"])
        require(raw["actualInstance"] is None, "RUNTIME_STATE", row["id"])
        integer(raw["bodyMassG"])
        pair(raw["grid"])
        kind = raw["kind"]
        if kind == "container_lot":
            required = {"capacityMl", "nominalContentMl", "contentMassPerMl", "contentKind"} if "capacityMl" in raw else {"nominalContentG", "contentKind"}
            require(set(raw) == common | required, "CONFIG_SHAPE", row["id"])
            if "capacityMl" in raw:
                integer(raw["capacityMl"], 1); integer(raw["nominalContentMl"])
                require(raw["nominalContentMl"] <= raw["capacityMl"], "LIQUID_CAPACITY")
                require(raw["contentKind"] == "fictional_water_A" and type(raw["contentMassPerMl"]) is int and raw["contentMassPerMl"] == 1, "QUANTITY_CONTRACT")
            else:
                integer(raw["nominalContentG"])
                require(raw["contentKind"] == "fictional_food_lot", "QUANTITY_CONTRACT")
        else:
            require(kind in extra and set(raw) == common | extra[kind], "CONFIG_SHAPE", row["id"])
        if kind in {"one_cell_device", "resource_source"}:
            q = raw["mode"]["quantity"] if kind == "one_cell_device" else raw["quantity"]
            require(same(q, ENERGY), "QUANTITY_CONTRACT")
            integer(q["quantaPerUnit"], 1); integer(q["version"], 1)
            ledger = raw["mode"] if kind == "one_cell_device" else raw
            integer(ledger["capacityQuanta"], 1)
            require(ledger["capacityQuanta"] == 120, "QUANTITY_CONTRACT")
            if kind == "one_cell_device":
                require(set(raw["slot"]) == {"required", "count"} and raw["slot"]["required"] == "battery.a", "SLOT_CONTRACT")
                integer(raw["slot"]["count"], 1, "SLOT_CONTRACT")
                require(raw["slot"]["count"] == 1 and ("item_variant", raw["slot"]["required"]) in config_defs, "SLOT_CONTRACT")
                integer(ledger["costQuantaPerMinute"], 1)
            else:
                require(raw["chargeable"] is False, "OPERATION_STATE")
        if kind in {"container", "explicit_assembly"}:
            pair(raw["internalGrid"])
        if kind == "container":
            integer(raw["contentsLimitG"], 1)
        if kind == "explicit_assembly":
            children = unique(raw["children"], lambda r: r["definition"], "CHILD_REF")
            occupied = []
            for child in children.values():
                require(set(child) == {"definition", "position", "grid", "massG"}, "CHILD_REF")
                child_key = ("item_variant", child["definition"])
                require(child_key in config_defs, "CHILD_REF")
                pair(child["position"], 0, "CHILD_PLACEMENT"); pair(child["grid"])
                integer(child["massG"])
                target = config_defs[child_key]["raw"]
                require(same(child["grid"], target["grid"]) and same(child["massG"], target["bodyMassG"]), "CHILD_MASS")
                x, y = child["position"]; w, h = child["grid"]; W, H = raw["internalGrid"]
                require(x + w <= W and y + h <= H, "CHILD_PLACEMENT")
                # Rectangle comparisons do not allocate one object per grid cell;
                # even a rejected huge-but-safe-integer mutation remains bounded.
                require(all(x + w <= a or a + c <= x or y + h <= b or b + d <= y
                            for a, b, c, d in occupied), "CHILD_PLACEMENT")
                occupied.append((x, y, w, h))
    fields = unique(package["fieldRows"], lambda r: (r["configurationId"], r["raw"]["field"]), "FIELD_REQUIRED")
    aliases = {r["key"]: r["targetBlob"] for r in bindings if r["ownerBlob"] == U231_BLOB}
    for (configuration_id, field), record in fields.items():
        require(configuration_id in configs, "DEFINITION_REF")
        row = record["raw"]
        require(row["definition"] == configs[configuration_id]["definitionRef"]["id"], "DEFINITION_REF")
        src = row["originalSource"]
        require(src["key"] in aliases, "SOURCE_BINDING")
        draft = pointer(docs[aliases[src["key"]]], src["pointer"])
        presence = "absent" if field not in draft else "explicit_null" if draft[field] is None else "present_candidate"
        require(row["sourcePresence"] == presence, "FIELD_PRESENCE")
        require(same(row["sourceValue"], draft.get(field)), "FIELD_VALUE")
        require(row["approved"] is False and row["sourceOverwritten"] is False, "APPROVAL_STATE")
        if row["status"] in {"runtime_only", "derived_runtime", "deferred_operation"}:
            require(row["value"] is None, "RUNTIME_STATE")
    for row in configs.values():
        required = templates[row["templateId"]]["value"]["requiredFieldKeys"]
        require({field for cid, field in fields if cid == row["id"]} == set(required), "FIELD_REQUIRED", row["id"])
    services = unique(package["services"], lambda r: r["id"], "SERVICE_REF")
    contexts = unique(package["contexts"], lambda r: r["key"], "CONTEXT_REF")
    for row in services.values():
        require(row["value"]["approved"] is False and row["value"]["enabled"] is False, "APPROVAL_STATE")
        require(row["value"]["actualCapacity"] is None and row["value"]["actualRate"] is None, "RUNTIME_STATE")
    for row in contexts.values():
        raw, ref = row["raw"], row["definitionRef"]
        require(row["key"] == ref["kind"] + "/" + ref["id"] and (ref["kind"], ref["id"]) in definitions, "CONTEXT_REF")
        require(raw["approved"] is False and raw["enabled"] is False, "APPROVAL_STATE")
        require(raw["actualPlace"] is None, "RUNTIME_STATE")
        require(raw["zone"] is None or "building_zone/" + raw["zone"] in contexts, "CONTEXT_REF")
        require(len(raw["serviceRefs"]) == len(set(raw["serviceRefs"])) and all(sid in services for sid in raw["serviceRefs"]), "SERVICE_REF")
    unique(package["edges"], lambda r: r["id"], "CHILD_REF")
    for row in package["edges"]:
        require(row["fromConfigurationId"] in configs and row["toConfigurationId"] in configs, "CHILD_REF")
        require(row["approved"] is False and row["enabled"] is False, "APPROVAL_STATE")
    conditions = unique(package["conditionRequirements"], lambda r: r["configurationId"], "FIELD_REQUIRED")
    require(set(conditions) == set(configs), "FIELD_REQUIRED", "common condition schemas")
    for row in conditions.values():
        require(row["status"] == "deferred_schema_selection" and row["approved"] is False, "OPERATION_STATE")
    unique(package["operations"], lambda r: (r["configurationId"], r["operation"]), "OPERATION_STATE")
    for row in package["operations"]:
        require(row["configurationId"] in configs, "DEFINITION_REF")
        require(row["disposition"] in {"static_candidate", "deferred", "unsupported_selected_configuration"}, "OPERATION_STATE")
        require(row["approved"] is False and row["enabled"] is False and row["executionAllowed"] is False, "OPERATION_STATE")
    # Structural diagnostics precede exact source projection comparison. This also
    # rejects invented fields, changed provenance/operations, and type-coercion drift.
    require(same(package, expected), "SOURCE_PROJECTION_MISMATCH")


def validate_package(package, repo_root: Path) -> None:
    try:
        _validate(package, repo_root)
    except ValidationError:
        raise
    except (KeyError, TypeError, IndexError, AttributeError) as exc:
        raise ValidationError("PACKAGE_SHAPE", str(exc)) from exc


# Each exported list is stored row-by-row; typed columns support actual relational
# constraints. There is no single JSON snapshot from which export can bypass rows.
COLLECTIONS = {
    "inputs": "inputs", "bindings": "bindings", "sourceReferences": "source_refs", "provenanceCorrections": "provenance_corrections",
    "definitions": "definitions", "templates": "templates", "configurations": "configurations", "fieldRows": "field_rows",
    "contexts": "contexts", "services": "services", "edges": "edges", "conditionRequirements": "condition_requirements",
    "operations": "operations", "logicalMappings": "logical_mappings", "quantityContracts": "quantity_contracts",
}
SCHEMA = [
    "CREATE TABLE metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL CHECK(json_valid(value)))",
    "CREATE TABLE inputs (blob TEXT PRIMARY KEY, ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)))",
    "CREATE TABLE bindings (owner_blob TEXT REFERENCES inputs(blob), source_key TEXT, target_blob TEXT NOT NULL REFERENCES inputs(blob), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), PRIMARY KEY(owner_blob,source_key))",
    "CREATE TABLE source_refs (occurrence TEXT PRIMARY KEY, owner_blob TEXT NOT NULL, source_key TEXT NOT NULL, target_blob TEXT NOT NULL REFERENCES inputs(blob), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), FOREIGN KEY(owner_blob,source_key) REFERENCES bindings(owner_blob,source_key))",
    "CREATE TABLE definitions (kind TEXT, id TEXT, approved INTEGER NOT NULL CHECK(approved=0), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), PRIMARY KEY(kind,id))",
    "CREATE TABLE templates (id TEXT PRIMARY KEY, ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)))",
    "CREATE TABLE configurations (id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind='item_variant'), definition_id TEXT NOT NULL, template_id TEXT NOT NULL REFERENCES templates(id), body_mass INTEGER NOT NULL CHECK(typeof(body_mass)='integer' AND body_mass>=0 AND body_mass<=9007199254740991), grid_w INTEGER NOT NULL CHECK(grid_w>0), grid_h INTEGER NOT NULL CHECK(grid_h>0), enabled INTEGER NOT NULL CHECK(enabled=0), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), UNIQUE(kind,definition_id), FOREIGN KEY(kind,definition_id) REFERENCES definitions(kind,id))",
    "CREATE TABLE field_rows (configuration_id TEXT NOT NULL REFERENCES configurations(id), field TEXT NOT NULL, presence TEXT NOT NULL CHECK(presence IN ('present_candidate','explicit_null','absent')), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), PRIMARY KEY(configuration_id,field))",
    "CREATE TABLE services (id TEXT PRIMARY KEY, enabled INTEGER NOT NULL CHECK(enabled=0), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)))",
    "CREATE TABLE contexts (key TEXT PRIMARY KEY, kind TEXT NOT NULL, definition_id TEXT NOT NULL, enabled INTEGER NOT NULL CHECK(enabled=0), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), FOREIGN KEY(kind,definition_id) REFERENCES definitions(kind,id))",
    "CREATE TABLE context_services (context_key TEXT REFERENCES contexts(key), service_id TEXT REFERENCES services(id), PRIMARY KEY(context_key,service_id))",
    "CREATE TABLE edges (id TEXT PRIMARY KEY, from_configuration TEXT NOT NULL REFERENCES configurations(id), to_configuration TEXT NOT NULL REFERENCES configurations(id), count INTEGER NOT NULL CHECK(typeof(count)='integer' AND count>0), enabled INTEGER NOT NULL CHECK(enabled=0), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)))",
    "CREATE TABLE condition_requirements (configuration_id TEXT PRIMARY KEY REFERENCES configurations(id), status TEXT NOT NULL CHECK(status='deferred_schema_selection'), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)))",
    "CREATE TABLE operations (configuration_id TEXT NOT NULL REFERENCES configurations(id), operation TEXT NOT NULL, disposition TEXT NOT NULL CHECK(disposition IN ('static_candidate','deferred','unsupported_selected_configuration')), execution_allowed INTEGER NOT NULL CHECK(execution_allowed=0), ordinal INTEGER UNIQUE NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), PRIMARY KEY(configuration_id,operation))",
]
for _table in ["provenance_corrections", "logical_mappings", "quantity_contracts"]:
    SCHEMA.append(f"CREATE TABLE {_table} (ordinal INTEGER PRIMARY KEY, value TEXT NOT NULL CHECK(json_valid(value)))")


def _sql_values(key, row):
    """One declared relational projection, checked again against stored columns."""
    raw = row.get("raw", {})
    return {
        "inputs": lambda: [row["blob"]],
        "bindings": lambda: [row["ownerBlob"], row["key"], row["targetBlob"]],
        "sourceReferences": lambda: [row["occurrencePointer"], row["ownerBlob"], row["key"], row["targetBlob"]],
        "definitions": lambda: [row["kind"], row["id"], int(row["value"]["adopted"])],
        "templates": lambda: [row["id"]],
        "configurations": lambda: [row["id"], row["definitionRef"]["kind"], row["definitionRef"]["id"], row["templateId"], raw["bodyMassG"], *raw["grid"], int(raw["enabled"])],
        "fieldRows": lambda: [row["configurationId"], raw["field"], raw["sourcePresence"]],
        "services": lambda: [row["id"], int(row["value"]["enabled"])],
        "contexts": lambda: [row["key"], row["definitionRef"]["kind"], row["definitionRef"]["id"], int(raw["enabled"])],
        "edges": lambda: [row["id"], row["fromConfigurationId"], row["toConfigurationId"], row["count"], int(row["enabled"])],
        "conditionRequirements": lambda: [row["configurationId"], row["status"]],
        "operations": lambda: [row["configurationId"], row["operation"], row["disposition"], int(row["executionAllowed"])],
    }.get(key, lambda: [])()


def load_package(package, repo_root: Path, connection=None) -> sqlite3.Connection:
    """Validate, then atomically replace a previous in-memory research projection."""
    validate_package(package, repo_root)
    fresh = connection is None
    conn = sqlite3.connect(":memory:") if fresh else connection
    require(not conn.in_transaction, "ACTIVE_TRANSACTION")
    require(all(not row[2] for row in conn.execute("PRAGMA database_list")), "SQL_CONSTRAINT", "only in-memory research connections")
    conn.execute("PRAGMA foreign_keys=ON")
    require(conn.execute("PRAGMA foreign_keys").fetchone()[0] == 1, "SQL_CONSTRAINT", "foreign keys required")
    if fresh:
        for statement in SCHEMA:
            conn.execute(statement)
    try:
        conn.execute("BEGIN")
        for table in ["context_services", "operations", "condition_requirements", "edges", "field_rows", "contexts", "services", "configurations",
                      "templates", "definitions", "source_refs", "bindings", "inputs", "provenance_corrections", "logical_mappings", "quantity_contracts", "metadata"]:
            conn.execute("DELETE FROM " + table)
        for key, value in package.items():
            if key not in COLLECTIONS:
                conn.execute("INSERT INTO metadata VALUES (?,?)", (key, canonical_bytes(value).decode()))
        for key in ["inputs", "bindings", "sourceReferences", "definitions", "templates", "configurations", "fieldRows", "services", "contexts",
                    "edges", "conditionRequirements", "operations", "provenanceCorrections", "logicalMappings", "quantityContracts"]:
            for ordinal, row in enumerate(package[key]):
                args = _sql_values(key, row) + [ordinal, canonical_bytes(row).decode()]
                conn.execute("INSERT INTO " + COLLECTIONS[key] + " VALUES (" + ",".join("?" for _ in args) + ")", args)
        for context in package["contexts"]:
            conn.executemany("INSERT INTO context_services VALUES (?,?)", [(context["key"], sid) for sid in context["raw"]["serviceRefs"]])
        require(not conn.execute("PRAGMA foreign_key_check").fetchall(), "SQL_CONSTRAINT", "foreign key check")
        require(conn.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "SQL_CONSTRAINT", "integrity check")
        require(same(export_package(conn), package), "SQL_CONSTRAINT", "relational export equality")
        conn.commit()
        return conn
    except BaseException as exc:
        conn.rollback()
        if fresh:
            conn.close()
        if isinstance(exc, sqlite3.Error):
            raise ValidationError("SQL_CONSTRAINT", str(exc)) from exc
        raise


def export_package(connection) -> dict:
    """Reconstruct every collection and verify its real relational projection."""
    try:
        require(not connection.execute("PRAGMA foreign_key_check").fetchall(), "SQL_CONSTRAINT", "export foreign key check")
        result = {key: json.loads(value) for key, value in connection.execute("SELECT key,value FROM metadata")}
        for key, table in COLLECTIONS.items():
            decoded = []
            for ordinal, stored in enumerate(connection.execute("SELECT * FROM " + table + " ORDER BY ordinal")):
                row = json.loads(stored[-1])
                require(same(list(stored[:-1]), _sql_values(key, row) + [ordinal]), "SQL_CONSTRAINT", table + " typed column/JSON mismatch")
                decoded.append(row)
            result[key] = decoded
        expected_links = sorted((row["key"], sid) for row in result["contexts"] for sid in row["raw"]["serviceRefs"])
        actual_links = sorted(connection.execute("SELECT context_key,service_id FROM context_services"))
        require(actual_links == expected_links, "SQL_CONSTRAINT", "context_services relation mismatch")
        return result
    except ValidationError:
        raise
    except (sqlite3.Error, KeyError, TypeError, ValueError, AttributeError) as exc:
        raise ValidationError("SQL_CONSTRAINT", str(exc)) from exc


def admit_operation(connection, configuration_id, operation) -> dict:
    """Review a disposition only. No branch returns permission or mutates state."""
    if connection.execute("SELECT 1 FROM configurations WHERE id=?", (configuration_id,)).fetchone() is None:
        return {"allowed": False, "reason": "unknown_configuration", "configurationId": configuration_id, "operation": operation}
    row = connection.execute("SELECT disposition,value FROM operations WHERE configuration_id=? AND operation=?", (configuration_id, operation)).fetchone()
    if row is None:
        return {"allowed": False, "reason": "unknown_operation_unselected", "configurationId": configuration_id, "operation": operation}
    reason = {"static_candidate": "candidate_not_approved_or_integrated", "deferred": "unselected_operation",
              "unsupported_selected_configuration": "unsupported_selected_configuration"}[row[0]]
    return {"allowed": False, "reason": reason, "configurationId": configuration_id, "operation": operation,
            "disposition": row[0], "blockers": json.loads(row[1])["blockers"]}
