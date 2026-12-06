"""Research-only dialogue input preparation and bounded candidate validation.

No model client, game dispatch, source-JavaScript execution, or rendering exists
in this module. Passing these checks is neither semantic accuracy nor execution
permission. The fixture bundle contains authored projections, not engine saves.

Observed environment: Python 3.12.16, jsonschema 4.26.0. No installer is run.
"""
from __future__ import annotations

import argparse
from copy import deepcopy
import hashlib
import json
import math
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator

REPO = Path(__file__).resolve().parents[1]
DATA = REPO / "docs/research-data"
BUNDLE_PATH = DATA / "dialogue-b-context-fixtures-v0.1-2026-12-06.json"
REGISTRY_PATH = DATA / "dialogue-intent-registry-v0.1-2026-12-06.json"
WIRE_VERSION = "dialogue-candidate/0.1"
MAX_CANDIDATE_BYTES = 65536  # Research parser budget, not a game rule.
MAX_CANDIDATE_DEPTH = 32
PINNED_INPUTS = {
    BUNDLE_PATH.name: "1505f18aeaaf41306b7ce26226d644b65a6452cfd8925787966fca10aed99575",
    REGISTRY_PATH.name: "635be245c12020373b890e3f17bebde09f4fa1c8a62830a6223d48604ca0279d",
}


def canonical_json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True,
                      separators=(",", ":"), allow_nan=False)


def digest(value: Any) -> str:
    return hashlib.sha256(canonical_json(value).encode("utf-8")).hexdigest()


def load_inputs() -> tuple[dict, dict]:
    values = []
    for path in (BUNDLE_PATH, REGISTRY_PATH):
        raw = path.read_bytes()
        if hashlib.sha256(raw).hexdigest() != PINNED_INPUTS[path.name]:
            raise ValueError(f"source_revision_changed:{path.name}")
        values.append(json.loads(raw))
    return values[0], values[1]


def assemble_payload(fixture: dict, context: dict) -> dict:
    """Construct the two allowed fields; never serialize a whole fixture."""
    if fixture["comparisonRole"] != "B_interpretation_diagnostic":
        raise ValueError("physical_control_has_no_interpreter_payload")
    if fixture["contextRef"] != context["contextId"]:
        raise ValueError("context_binding_mismatch")
    if not isinstance(fixture["rawUtterance"], str):
        raise ValueError("raw_utterance_missing")
    return {"rawUtterance": fixture["rawUtterance"],
            "context": deepcopy(context["interpreterView"])}


def common_contract(registry: dict) -> dict:
    """Uniform instructions and taxonomy, with no per-case answer or source ID."""
    return {
        "version": WIRE_VERSION,
        "purpose": "플레이어 발언의 지원 의도와 슬롯 후보를 해석한다.",
        "rules": [
            "인용·부정·가정·누락·미지원 부분을 보존한다. 모르는 값을 만들지 않는다.",
            "참조는 제공된 문맥에 허용된 값만 사용한다. 비공개 상태를 추측하지 않는다.",
            "quantity는 원문의 수를 보존한다. null과 음수는 다르며 임의 보정하지 않는다.",
            "기본 교환의 offer_terms는 발화자→상대, receive_terms는 상대→발화자다.",
            "교환 항목은 from_actor/to_actor/item_ref/quantity/unit로 표현한다.",
            "자원 이전·성공·NPC 반응·현재 사실·요청 ID·게임 시간 효과를 만들지 않는다.",
            "복합 조건과 미지원 부분을 생략하여 일부 발화만 자동 전달하지 않는다.",
            "surface_notes에 부정·인용·가정·지시어의 원문 범위를 보존한다. start/end는 원문 Unicode 코드포인트의 반열린 구간이다.",
        ],
        "intents": [
            {"intentId": row["id"], "label": row["labelKo"],
             "requiredSlots": deepcopy(row["requiredSlots"]),
             "optionalSlots": deepcopy(row["optionalSlots"])}
            for row in registry["speechIntents"]
        ],
        "slotTypes": {
            name: {"type": row["typeRef"], "constraint": row["constraint"]}
            for name, row in registry["slotDefinitions"].items()
        },
        "scope": "candidate_only; no NPC answer or executable action",
    }


def wire_schema(registry: dict) -> dict:
    """Closed envelope/intent/slot names; nested slot meanings stay unproven.

    Slot values deliberately admit JSON values, including missing/invalid values.
    This is not a complete per-intent semantic schema or a provider-tested grammar.
    """
    unit_branches = []
    for row in registry["speechIntents"]:
        names = row["requiredSlots"] + row["optionalSlots"]
        unit_branches.append({
            "type": "object", "additionalProperties": False,
            "required": ["intentId", "slots"],
            "properties": {
                "intentId": {"const": row["id"]},
                "slots": {"type": "object", "additionalProperties": False,
                          "properties": {name: {} for name in names}},
            },
        })
    return {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "title": "Research dialogue candidate envelope; shape only",
        "type": "object", "additionalProperties": False,
        "required": ["schema_version", "interpretation", "units", "relation",
                     "unresolved", "unsupported_segments", "surface_notes"],
        "properties": {
            "schema_version": {"const": WIRE_VERSION},
            "interpretation": {"enum": ["proposed", "needs_clarification", "unknown"]},
            "units": {"type": "array", "maxItems": 16,
                      "items": {"oneOf": unit_branches}},
            "relation": {"enum": ["single", "ordered", "conditional",
                                  "alternatives", "quoted", "mixed", "undetermined"]},
            "unresolved": {"type": "array", "maxItems": 64, "items": {
                "type": "object", "additionalProperties": False,
                "required": ["unit_index", "slot", "text"],
                "properties": {
                    "unit_index": {"type": ["integer", "null"], "minimum": 0},
                    "slot": {"type": ["string", "null"]},
                    "text": {"type": "string"},
                },
            }},
            "unsupported_segments": {"type": "array", "maxItems": 64,
                                     "items": {"type": "string", "minLength": 1}},
            "surface_notes": {"type": "array", "maxItems": 64, "items": {
                "type": "object", "additionalProperties": False,
                "required": ["unit_index", "kind", "start", "end", "text"],
                "properties": {
                    "unit_index": {"type": ["integer", "null"], "minimum": 0},
                    "kind": {"enum": ["meaning", "negation", "quotation", "hypothetical",
                                      "counterfactual", "deixis", "unsupported", "unresolved"]},
                    "start": {"type": "integer", "minimum": 0},
                    "end": {"type": "integer", "minimum": 0},
                    "text": {"type": "string", "minLength": 1},
                },
            }},
        },
    }


def strict_candidate_json(text: str) -> dict:
    if not isinstance(text, str) or len(text.encode("utf-8")) > MAX_CANDIDATE_BYTES:
        raise ValueError("candidate_size_or_text_type")

    def unique_pairs(pairs):
        result = {}
        for key, value in pairs:
            key.encode("utf-8")
            if key in result:
                raise ValueError("duplicate_json_key")
            result[key] = value
        return result

    def reject_constant(_):
        raise ValueError("non_finite_json_number")

    value = json.loads(text, object_pairs_hook=unique_pairs,
                       parse_constant=reject_constant)
    pending = [(value, 0)]
    while pending:
        node, depth = pending.pop()
        if depth > MAX_CANDIDATE_DEPTH:
            raise ValueError("candidate_nesting_budget")
        if isinstance(node, dict):
            pending.extend((v, depth + 1) for v in node.values())
        elif isinstance(node, list):
            pending.extend((v, depth + 1) for v in node)
        elif isinstance(node, float) and not math.isfinite(node):
            raise ValueError("non_finite_json_number")
        elif isinstance(node, str):
            node.encode("utf-8")
    return value


def visible_resource_bindings(view: dict) -> dict:
    """Only documented public/self ref paths. No recursive string harvesting."""
    if "speaker_ref" in view:
        allowed = set(view.get("allowed_item_refs", []))
        units = {row["ref"]: row["unit"] for row in view.get("item_labels_and_units", [])
                 if row.get("ref") in allowed and isinstance(row.get("unit"), str)}
        return {"speaker": view.get("speaker_ref"), "addressee": view.get("addressee_ref"),
                "items": units}
    participants = view.get("participants", {})
    units = {row["ref"]: row["unit"] for row in view.get("allowedReferents", [])
             if isinstance(row.get("ref"), str) and isinstance(row.get("unit"), str)}
    return {"speaker": participants.get("speaker"), "addressee": participants.get("addressee"),
            "items": units}


def result(status: str, reasons: list[str], candidate: dict | None = None) -> dict:
    return {
        "status": status, "reasons": reasons, "candidate": deepcopy(candidate),
        "dispatchAllowed": False,
        "semanticAccuracy": "not_evaluated",
        "wholeUtteranceCoverage": "not_evaluated",
        "npcDecision": None, "actualGameOutcome": None,
        "validationScope": "research_envelope_and_bounded_resource_slots",
    }


def validate_candidate(provider: dict, payload: dict, registry: dict) -> dict:
    """Validate a candidate using visible context only; never expected/authority.

    provider is app-normalized metadata, not model-authored fields. No endpoint
    binding is supplied here. terminalVerified=True alone is not proof that an
    actual provider mapping was tested. Tests supply synthetic provider records.
    """
    if provider.get("status") != "complete" or provider.get("terminalVerified") is not True:
        return result("provider_not_complete", ["no_complete_verified_candidate"])
    if (set(payload) != {"rawUtterance", "context"}
            or not isinstance(payload["rawUtterance"], str)
            or not isinstance(payload["context"], dict)):
        return result("binding_incomplete", ["only_assembled_interpreter_payload_allowed"])
    view, utterance = payload["context"], payload["rawUtterance"]
    try:
        candidate = strict_candidate_json(provider.get("content"))
        schema = wire_schema(registry)
        Draft202012Validator.check_schema(schema)
        errors = list(Draft202012Validator(schema).iter_errors(candidate))
        if errors:
            return result("shape_rejected", ["candidate_envelope_or_registry_names"])
    except (ValueError, TypeError, RecursionError, UnicodeError):
        return result("shape_rejected", ["strict_json_parse_failed"])

    units = candidate["units"]
    for note in candidate["surface_notes"]:
        index, start, end = note["unit_index"], note["start"], note["end"]
        if (type(start) is not int or type(end) is not int
                or (index is not None and type(index) is not int)):
            return result("shape_rejected", ["source_span_indices_require_integer_tokens"], candidate)
        if index is not None and index >= len(units):
            return result("shape_rejected", ["surface_note_unit_index_out_of_range"], candidate)
        if not 0 <= start < end <= len(utterance) or utterance[start:end] != note["text"]:
            return result("invalid", ["surface_note_literal_span_mismatch"], candidate)
    for pending in candidate["unresolved"]:
        index = pending["unit_index"]
        if index is not None and type(index) is not int:
            return result("shape_rejected", ["unresolved_unit_index_requires_integer_token"], candidate)
        if index is not None and index >= len(units):
            return result("shape_rejected", ["unresolved_unit_index_out_of_range"], candidate)
    if candidate["unsupported_segments"]:
        return result("unsupported", ["no_silent_supported_subpart_submission"], candidate)
    if candidate["interpretation"] == "unknown":
        return result("requires_semantic_review", ["no_reliable_supported_meaning"], candidate)
    if not units:
        return result("needs_clarification", ["no_meaning_units"], candidate)

    registry_by_id = {row["id"]: row for row in registry["speechIntents"]}
    bindings = visible_resource_bindings(view)
    invalid, missing, deferred = [], [], []

    def check_item_term(term: dict, prefix: str, direction: tuple | None = None):
        item, quantity, unit = term.get("item_ref"), term.get("quantity"), term.get("unit")
        if item is None:
            missing.append(prefix + ".item_ref")
        elif not isinstance(item, str) or item not in bindings["items"]:
            invalid.append(prefix + ".item_not_in_visible_item_bindings")
        if quantity is None:
            missing.append(prefix + ".quantity")
        elif type(quantity) is not int or quantity <= 0:
            invalid.append(prefix + ".quantity_not_positive_integer")
        if unit is None:
            missing.append(prefix + ".unit")
        elif not isinstance(unit, str):
            invalid.append(prefix + ".unit_not_text")
        elif isinstance(item, str) and item in bindings["items"] and unit != bindings["items"][item]:
            invalid.append(prefix + ".catalog_unit_mismatch")
        if direction is not None:
            for field, expected_actor in zip(("from_actor", "to_actor"), direction):
                if term.get(field) is None or expected_actor is None:
                    missing.append(prefix + "." + field)
                elif term[field] != expected_actor:
                    invalid.append(prefix + "." + field + "_direction_mismatch")

    for i, unit in enumerate(units):
        intent, slots = unit["intentId"], unit["slots"]
        row = registry_by_id[intent]
        for name in row["requiredSlots"]:
            if name not in slots or slots[name] is None:
                missing.append(f"units[{i}].{name}")
        if intent == "request_item":
            check_item_term(slots, f"units[{i}]")
            if "condition" in slots:
                deferred.append("request_condition_semantics_not_implemented")
        elif intent == "propose_trade":
            for name, direction in (
                ("offer_terms", (bindings["speaker"], bindings["addressee"])),
                ("receive_terms", (bindings["addressee"], bindings["speaker"])),
            ):
                legs = slots.get(name)
                if legs is None:
                    continue
                if not isinstance(legs, list):
                    invalid.append(name + ".term_list_required")
                    continue
                if not legs:
                    missing.append(name + ".empty_term_list")
                for j, leg in enumerate(legs):
                    prefix = f"units[{i}].{name}[{j}]"
                    if not isinstance(leg, dict):
                        invalid.append(prefix + ".term_object_required")
                        continue
                    known = {"from_actor", "to_actor", "item_ref", "quantity", "unit"}
                    if set(leg) - known:
                        deferred.append(prefix + ".unimplemented_term_fields")
                        continue
                    check_item_term(leg, prefix, direction)
            if "condition" in slots or "time_constraint" in slots:
                deferred.append("trade_condition_or_time_semantics_not_implemented")
        else:
            deferred.append(intent + ".nested_or_lifecycle_semantics_not_implemented")

    if invalid:
        return result("invalid", sorted(set(invalid)), candidate)
    if missing or candidate["unresolved"] or candidate["interpretation"] == "needs_clarification":
        return result("needs_clarification", sorted(set(missing)) or ["model_reported_unresolved"], candidate)
    if len(units) != 1 or candidate["relation"] != "single":
        deferred.append("multi_unit_or_relation_review_required")
    if any(note["kind"] != "meaning" for note in candidate["surface_notes"]):
        deferred.append("surface_qualifier_scope_review_required")
    if deferred:
        return result("requires_semantic_review", sorted(set(deferred)), candidate)
    return result("boundary_checks_passed", ["not_semantic_accuracy_or_execution_permission"], candidate)


APP_SCOPE_FIELDS = ("run_ref", "contact_ref", "actor_ref", "npc_ref", "channel", "contact_revision")


def check_app_scope(captured: dict, current: dict) -> dict:
    """A pure comparison over app-provided observations; no live state reader."""
    if any(key not in captured or key not in current for key in APP_SCOPE_FIELDS):
        return result("binding_incomplete", ["missing_app_scope_fields"])
    for observation in (captured, current):
        if (any(not isinstance(observation[key], str) or not observation[key].strip()
                for key in APP_SCOPE_FIELDS[:-1])
                or type(observation["contact_revision"]) is not int
                or observation["contact_revision"] < 0
                or observation["actor_ref"] == observation["npc_ref"]):
            return result("binding_incomplete", ["invalid_app_scope_values"])
    if captured.get("contact_valid") is not True:
        return result("binding_incomplete", ["captured_contact_was_not_valid"])
    if current.get("contact_valid") is not True:
        return result("stale", ["contact_not_currently_valid"])
    if any(captured[key] != current[key] for key in APP_SCOPE_FIELDS):
        return result("stale", ["app_scope_or_revision_changed"])
    return result("scope_checks_passed", ["observed_values_only; live_reader_not_connected"])


def clone_declared_context(context: dict) -> dict:
    """Research data copy isolation only. These objects cannot restore the game."""
    projection = {key: context[key] for key in ("npcPolicyView", "authorityState", "appBoundContext")}
    return {"kind": "independent_authored_projection_copies",
            "runtimeRestorable": False, "comparisonA": deepcopy(projection),
            "comparisonB": deepcopy(projection)}


def prepare(bundle: dict, registry: dict, output_dir: Path | None = None) -> dict:
    contexts = {row["contextId"]: row for row in bundle["contexts"]}
    payloads, private_index = [], []
    physical = 0
    for fixture in bundle["fixtures"]:
        if fixture["comparisonRole"] == "physical_action_control":
            physical += 1
            continue
        payload = assemble_payload(fixture, contexts[fixture["contextRef"]])
        payload_hash = digest(payload)
        if payload_hash != fixture["interpreterPayloadSha256"]:
            raise ValueError("authored_payload_hash_mismatch:" + fixture["fixtureId"])
        payloads.append(payload)
        private_index.append({"line": len(payloads), "fixtureId": fixture["fixtureId"],
                              "contextRef": fixture["contextRef"], "payloadSha256": payload_hash})
    schema, contract = wire_schema(registry), common_contract(registry)
    Draft202012Validator.check_schema(schema)
    summary = {
        "kind": "input_preparation_only", "inputRows": len(payloads),
        "excludedPhysicalControls": physical,
        "allPayloadHashesMatchAuthoredBundle": True,
        "commonContractSha256": digest(contract), "wireSchemaSha256": digest(schema),
        "modelCalls": 0, "gameDispatches": 0, "runtimeRestorations": 0,
        "providerSchemaCompatibility": "not_tested",
        "modelAccuracy": None,
    }
    if output_dir is not None:
        output_dir.mkdir(parents=True, exist_ok=True)
        # Only these input lines plus the two common files belong in a future
        # model request. The evaluation index MUST NOT be sent to the model.
        (output_dir / "model-inputs.jsonl").write_text(
            "".join(canonical_json(row) + "\n" for row in payloads), encoding="utf-8")
        for name, value in (("common-contract.json", contract), ("wire-schema.json", schema),
                            ("evaluator-index-private.json", private_index),
                            ("preparation-summary.json", summary)):
            (output_dir / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path,
                        help="Write reproducible inputs locally; no model/network call.")
    args = parser.parse_args()
    bundle, registry = load_inputs()
    print(json.dumps(prepare(bundle, registry, args.output_dir), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
