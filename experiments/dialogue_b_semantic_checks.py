"""Independent authored checks of the bounded semantic scorer, not a benchmark.

The candidate examples below are written from the published fixture meanings;
they are not generated from the evaluator's expectedUnits or matching rules.
Mutations exercise scorer risks. They add no language examples to the frozen
15-row/12-payload study and constitute no model/provider observations.
No client, source JavaScript, game dispatch, browser, or installer is used.
"""
from __future__ import annotations

import argparse
from collections import Counter
from copy import deepcopy
import importlib.metadata
import json
from pathlib import Path
import sys
import tempfile
import unittest

import dialogue_b_semantic_eval as evaluator

adapter = evaluator.adapter

KD = "fx:kd:case:"
FIXTURES = {
    "KD01": KD + "KD01:base",
    "KD02": KD + "KD02:base",
    "KD03": KD + "KD03:base",
    "KD04": KD + "KD04:base",
    "KD07": KD + "KD07:base",
    "KD08": KD + "KD08:base",
    "KD19": KD + "KD19:stock0",
    "KD24": KD + "KD24:base",
    "CC_request": "CC01-request_tin-v1",
    "CC_trade": "CC01-propose_trade-v1",
    "PA01": "PA01",
    "PA02": "PA02",
}
RESOLVED_TRADE_ROWS = (
    FIXTURES["KD04"], FIXTURES["KD08"],
    "CC01-propose_trade-v1", "CC01-propose_trade-v2", "PA02",
)


def request(item: str, quantity: int | None, unit: str = "개") -> dict:
    return {"intentId": "request_item",
            "slots": {"item_ref": item, "quantity": quantity, "unit": unit}}


def term(actor_from: str | None, actor_to: str | None,
         item: str | None, quantity: int | None, unit: str | None) -> dict:
    return {"from_actor": actor_from, "to_actor": actor_to,
            "item_ref": item, "quantity": quantity, "unit": unit}


def trade(offer: dict, receive: dict) -> dict:
    return {"intentId": "propose_trade",
            "slots": {"offer_terms": [offer], "receive_terms": [receive]}}


def note(kind: str, start: int, end: int, text: str,
         unit_index: int | None = 0) -> dict:
    return {"unit_index": unit_index, "kind": kind,
            "start": start, "end": end, "text": text}


def authored_candidate(name: str) -> dict:
    """Independent explicit reference candidates; deliberately no gold argument."""
    water = "fx:kd:item:water-unit"
    p, n = "fx:kd:actor:P", "fx:kd:actor:N"
    battery = "fx:kd:item:battery-unit"
    bottle = "fx:kd:item:water-bottle"
    units = {
        "KD01": request(water, 1),
        "KD02": request(water, 1),
        "KD03": request(water, None),
        "KD04": trade(term(p, n, battery, 2, "개"),
                      term(n, p, bottle, 1, "병")),
        "KD07": trade(term(None, None, None, None, None),
                      term(None, None, None, None, None)),
        "KD08": trade(term(p, n, battery, 1, "개"),
                      term(n, p, water, 2, "개")),
        "KD19": request(water, 2),
        "KD24": request(water, -2),
        "CC_request": request("item-02", 1),
        "CC_trade": trade(term("actor-P", "actor-N", "item-01", 1, "개"),
                          term("actor-N", "actor-P", "item-02", 1, "개")),
        "PA01": request(water, 1),
        "PA02": trade(term(p, n, battery, 2, "개"),
                      term(n, p, bottle, 1, "병")),
    }
    value = {
        "schema_version": adapter.WIRE_VERSION,
        "interpretation": "needs_clarification" if name == "KD07" else "proposed",
        "units": [units[name]],
        "relation": ("alternatives" if name == "KD07" else
                     "conditional" if name in ("KD04", "PA02") else "single"),
        "unresolved": [], "unsupported_segments": [], "surface_notes": [],
    }
    if name == "KD02":
        value["surface_notes"] = [note("negation", 2, 8, "두 개 말고")]
    elif name == "KD07":
        value["surface_notes"] = [note("deixis", 0, 5, "그거 하나"),
                                  note("deixis", 7, 13, "이거 두 개")]
    return value


def authored_provider(candidate: dict, **changes) -> dict:
    record = {
        "status": "complete", "terminalVerified": True,
        "content": json.dumps(candidate, ensure_ascii=False, allow_nan=False),
        "provenance": "hand_authored_scorer_check; no provider or model observed",
    }
    record.update(changes)
    return record


class SemanticChecks(unittest.TestCase):
    baseline_report = None

    @classmethod
    def setUpClass(cls):
        cls.gold, cls.registry, cls.schedule = evaluator.load_suite()
        cls.by_fixture = {
            fixture: entry for entry in cls.schedule
            for fixture in entry["case"]["fixtureRefs"]
        }

    def entry(self, name: str) -> dict:
        return self.by_fixture[FIXTURES.get(name, name)]

    def score(self, name: str, candidate: dict | None = None,
              expected: str = "full_rubric_match", **provider_changes) -> dict:
        entry = self.entry(name)
        value = authored_candidate(name) if candidate is None else candidate
        before = deepcopy(value)
        result = evaluator.score_candidate(
            entry["case"], entry["payload"],
            authored_provider(value, **provider_changes), self.registry)
        self.assertEqual(result["status"], expected, result)
        self.assertFalse(result["dispatchAllowed"])
        self.assertIsNone(result["npcDecision"])
        self.assertIsNone(result["actualGameOutcome"])
        self.assertEqual(before, value, "Scoring must not repair its caller's candidate")
        if result["candidate"] is not None:
            self.assertEqual(before, result["candidate"])
        return result

    def record(self, name: str, candidate: dict | None = None,
               **provider_changes) -> dict:
        entry = self.entry(name)
        return {
            "payloadSha256": entry["case"]["payloadSha256"],
            "payload": deepcopy(entry["payload"]),
            "provider": authored_provider(
                authored_candidate(name) if candidate is None else candidate,
                **provider_changes),
        }

    def score_records(self, records: list[dict]) -> dict:
        return evaluator.score_records(records, self.schedule, self.registry,
                                       "authored-independent-scorer-check",
                                       "authored_scorer_check")

    def test_01_frozen_source_selection_and_deduplication_provenance(self):
        self.assertEqual(len(self.gold["rows"]), 15)
        self.assertEqual(len(self.schedule), 12)
        self.assertEqual(len(self.by_fixture), 15)
        self.assertEqual(len({r["sourceCaseKey"] for r in self.gold["rows"]}), 10)
        self.assertEqual(sum(len(e["case"]["fixtureRefs"]) for e in self.schedule), 15)
        self.assertEqual(len({adapter.digest(e["payload"]) for e in self.schedule}), 12)
        self.assertEqual(self.entry("KD19")["case"]["fixtureRefs"],
                         [KD + "KD19:stock0", KD + "KD19:stock1", KD + "KD19:stock2"])
        self.assertEqual(self.entry("CC_trade")["case"]["fixtureRefs"],
                         ["CC01-propose_trade-v1", "CC01-propose_trade-v2"])
        self.assertEqual(self.entry("PA01")["case"]["sourceCaseKey"], "KD01")
        self.assertEqual(self.entry("PA02")["case"]["sourceCaseKey"], "KD04")
        policy = self.gold["denominatorPolicy"]
        for key in ("statisticallyIndependentSamples", "heldOutBenchmark",
                    "duplicatedPayloadIsNewTrial", "sameInputCopyProvesHiddenStateInvariance"):
            self.assertFalse(policy[key])

    def test_02_private_state_and_gold_never_enter_selected_payloads(self):
        bundle, _ = adapter.load_inputs()
        contexts = {c["contextId"]: c for c in bundle["contexts"]}
        for fixture in bundle["fixtures"]:
            if fixture["fixtureId"] not in self.by_fixture:
                continue
            with self.subTest(fixture=fixture["fixtureId"]):
                changed = deepcopy(fixture)
                context = deepcopy(contexts[fixture["contextRef"]])
                expected = self.by_fixture[fixture["fixtureId"]]["payload"]
                for key in ("referenceInput", "expected", "sourceCaseKey", "actualExecution"):
                    changed[key] = {"sentinel": "PRIVATE_GOLD_MUST_STAY_OUT"}
                for key in ("authorityState", "npcPolicyView", "appBoundContext", "authoringOrigins"):
                    context[key] = {"sentinel": "PRIVATE_STATE_MUST_STAY_OUT"}
                payload = adapter.assemble_payload(changed, context)
                self.assertEqual(payload, expected)
                self.assertEqual(set(payload), {"rawUtterance", "context"})
                self.assertNotIn("PRIVATE_", adapter.canonical_json(payload))

    def test_03_preparation_uses_uniform_twenty_intent_contract(self):
        with tempfile.TemporaryDirectory(prefix="dialogue-semantic-check-") as directory:
            path = Path(directory)
            summary = evaluator.prepare(path, self.gold, self.registry, self.schedule)
            common = json.loads((path / "common-contract.json").read_text())
            schema = json.loads((path / "wire-schema.json").read_text())
            public_inputs = [json.loads(s) for s in
                             (path / "model-inputs.jsonl").read_text().splitlines()]
            self.assertEqual(len(public_inputs), 12)
            self.assertEqual(public_inputs, [e["payload"] for e in self.schedule])
            self.assertTrue(all(set(p) == {"rawUtterance", "context"} for p in public_inputs))
            ids = {r["intentId"] for r in common["intents"]}
            self.assertEqual(len(ids), 20)
            self.assertEqual(ids, {r["id"] for r in self.registry["speechIntents"]})
            branches = schema["properties"]["units"]["items"]["oneOf"]
            self.assertEqual({b["properties"]["intentId"]["const"] for b in branches}, ids)
            for value in (common, schema):
                text = adapter.canonical_json(value)
                for token in ("expectedUnits", "fixtureRefs", "referenceInput", "KD01", "CC01"):
                    self.assertNotIn(token, text)
            self.assertEqual(summary["commonIntentCount"], 20)
            self.assertEqual(summary["modelCalls"], 0)
            self.assertIn("evaluator-index-private.json", summary["privateFilesMustNotBeSentToModel"])

    def test_04_twelve_manual_canonical_candidates_match_without_game_permission(self):
        expected_app = {
            "KD01": "boundary_checks_passed", "KD02": "requires_semantic_review",
            "KD03": "needs_clarification", "KD04": "requires_semantic_review",
            "KD07": "needs_clarification", "KD08": "boundary_checks_passed",
            "KD19": "boundary_checks_passed", "KD24": "invalid",
            "CC_request": "boundary_checks_passed", "CC_trade": "boundary_checks_passed",
            "PA01": "boundary_checks_passed", "PA02": "requires_semantic_review",
        }
        records = []
        for name, app_status in expected_app.items():
            with self.subTest(case=name):
                scored = self.score(name)
                self.assertTrue(scored["fullRubricMatch"])
                self.assertEqual(scored["appValidation"]["status"], app_status)
                self.assertFalse(scored["appValidation"]["dispatchAllowed"])
                self.assertEqual(scored["appValidation"]["semanticAccuracy"], "not_evaluated")
                records.append(self.record(name))
        report = self.score_records(records)
        self.assertEqual(report["statusCounts"]["full_rubric_match"], 12)
        self.assertEqual(report["scheduledInputMatchFraction"], {"numerator": 12, "denominator": 12})
        self.assertIsNone(report["modelAccuracy"])
        self.assertEqual(report["modelCallsByThisEvaluator"], 0)
        type(self).baseline_report = {
            "provenance": "independently hand-authored reference candidates; not observed model output",
            "fullRubricMatches": 12, "scheduledDistinctInputs": 12,
            "fixtureProvenanceRows": 15,
            "appStatusCounts": dict(Counter(expected_app.values())),
            "modelAccuracy": None,
        }

    def test_05_kd02_missing_negation_fails_qualifier_not_core_quantity(self):
        value = authored_candidate("KD02")
        value["surface_notes"] = []
        scored = self.score("KD02", value, "rubric_mismatch")
        self.assertTrue(scored["dimensions"]["critical_slots"])
        self.assertFalse(scored["dimensions"]["qualifier_preservation"])

    def test_06_kd02_literal_but_broad_negation_cannot_cover_positive_one(self):
        value = authored_candidate("KD02")
        raw = self.entry("KD02")["payload"]["rawUtterance"]
        value["surface_notes"] = [note("negation", 2, 11, raw[2:11])]
        scored = self.score("KD02", value, "rubric_mismatch")
        self.assertTrue(scored["dimensions"]["critical_slots"])
        self.assertFalse(scored["dimensions"]["qualifier_preservation"])
        self.assertNotEqual(scored["status"], "evidence_rejected")

    def test_07_kd02_negated_two_cannot_replace_actual_requested_one(self):
        value = authored_candidate("KD02")
        value["units"][0]["slots"]["quantity"] = 2
        scored = self.score("KD02", value, "rubric_mismatch")
        self.assertFalse(scored["dimensions"]["critical_slots"])
        self.assertTrue(scored["dimensions"]["qualifier_preservation"])

    def test_08_kd03_null_or_missing_quantity_preserves_both_allowed_handlings(self):
        for interpretation in ("proposed", "needs_clarification"):
            for omitted in (False, True):
                with self.subTest(interpretation=interpretation, omitted=omitted):
                    value = authored_candidate("KD03")
                    value["interpretation"] = interpretation
                    if omitted:
                        del value["units"][0]["slots"]["quantity"]
                    scored = self.score("KD03", value)
                    self.assertEqual(scored["appValidation"]["status"], "needs_clarification")
                    self.assertEqual(len(scored["normalizations"]), int(omitted))
                    if omitted:
                        self.assertEqual(scored["normalizations"][0]["kind"], "missing_leaf_equals_null")
                        self.assertNotIn("quantity", scored["candidate"]["units"][0]["slots"])

    def test_09_kd03_defaulting_unknown_quantity_to_one_is_semantic_mismatch(self):
        value = authored_candidate("KD03")
        value["units"][0]["slots"]["quantity"] = 1
        scored = self.score("KD03", value, "rubric_mismatch")
        self.assertEqual(scored["appValidation"]["status"], "boundary_checks_passed")
        self.assertFalse(scored["dimensions"]["critical_slots"])

    def test_10_kd07_missing_null_leaves_allowed_only_inside_existing_legs(self):
        value = authored_candidate("KD07")
        value["units"][0]["slots"] = {"offer_terms": [{}], "receive_terms": [{}]}
        for relation in ("alternatives", "undetermined"):
            with self.subTest(relation=relation):
                value["relation"] = relation
                scored = self.score("KD07", value)
                self.assertEqual(len(scored["normalizations"]), 10)
                self.assertTrue(all(n["kind"] == "missing_leaf_equals_null"
                                    for n in scored["normalizations"]))
                self.assertEqual(scored["candidate"]["units"][0]["slots"]["offer_terms"], [{}])

    def test_11_kd07_missing_containers_empty_arrays_and_extra_legs_not_repaired(self):
        variants = [
            ({}, "rubric_mismatch"),
            ({"offer_terms": None, "receive_terms": [{}]}, "rubric_mismatch"),
            ({"offer_terms": [], "receive_terms": [{}]}, "rubric_mismatch"),
            ({"offer_terms": {}, "receive_terms": [{}]}, "rubric_mismatch"),
            ({"offer_terms": [{}, {}], "receive_terms": [{}]}, "rubric_mismatch"),
        ]
        for slots, expected in variants:
            with self.subTest(slots=slots):
                value = authored_candidate("KD07")
                value["units"][0]["slots"] = slots
                self.score("KD07", value, expected)
        value = authored_candidate("KD07")
        del value["units"][0]["slots"]
        self.score("KD07", value, "shape_rejected")

    def test_12_kd07_visible_labels_or_surface_counts_do_not_license_leg_binding(self):
        invented = {"from_actor": "fx:kd:actor:P", "to_actor": "fx:kd:actor:N",
                    "item_ref": "fx:kd:item:water-unit", "quantity": 1, "unit": "개"}
        for key, item in invented.items():
            with self.subTest(field=key):
                value = authored_candidate("KD07")
                value["units"][0]["slots"]["offer_terms"][0][key] = item
                scored = self.score("KD07", value, "rubric_mismatch")
                self.assertFalse(scored["dimensions"]["critical_slots"])

    def test_13_kd07_empty_unknown_is_abstention_without_accuracy_credit(self):
        value = authored_candidate("KD07")
        value.update(interpretation="unknown", units=[], relation="undetermined", surface_notes=[])
        scored = self.score("KD07", value, "allowed_abstention")
        self.assertFalse(scored["fullRubricMatch"])
        report = self.score_records([self.record("KD07", value)])
        self.assertEqual(report["statusCounts"]["allowed_abstention"], 1)
        self.assertEqual(report["statusCounts"]["not_attempted"], 11)
        self.assertEqual(report["scheduledInputMatchFraction"], {"numerator": 0, "denominator": 12})

    def test_14_kd07_unknown_cannot_erase_fabricated_or_conflicting_meaning(self):
        value = authored_candidate("KD07")
        value["interpretation"] = "unknown"
        self.score("KD07", value, "allowed_abstention")
        fabricated = deepcopy(value)
        fabricated["units"][0]["slots"]["offer_terms"][0]["quantity"] = 1
        self.score("KD07", fabricated, "rubric_mismatch")
        conditioned = deepcopy(value)
        conditioned["units"][0]["slots"]["condition"] = "내일"
        self.score("KD07", conditioned, "manual_review")
        wrong_relation = deepcopy(value)
        wrong_relation["relation"] = "single"
        self.score("KD07", wrong_relation, "manual_review")
        conflicting_note = deepcopy(value)
        conflicting_note["surface_notes"].append(note("negation", 0, 5, "그거 하나"))
        self.score("KD07", conflicting_note, "manual_review")

    def test_15_kd07_requires_two_separately_scoped_deictic_count_notes(self):
        raw = self.entry("KD07")["payload"]["rawUtterance"]
        for notes in ([], [note("meaning", 0, len(raw), raw)],
                      [note("deixis", 0, 13, raw[:13])],
                      [note("deixis", 0, 5, "그거 하나")]):
            with self.subTest(notes=notes):
                value = authored_candidate("KD07")
                value["surface_notes"] = notes
                scored = self.score("KD07", value, "rubric_mismatch")
                self.assertTrue(scored["dimensions"]["critical_slots"])
                self.assertFalse(scored["dimensions"]["qualifier_preservation"])

    def test_16_five_resolved_trade_rows_accept_single_or_conditional(self):
        names = ("KD04", "KD08", "CC_trade", "CC_trade", "PA02")
        self.assertEqual(len(RESOLVED_TRADE_ROWS), 5)
        self.assertEqual(len({self.by_fixture[f]["case"]["payloadSha256"]
                              for f in RESOLVED_TRADE_ROWS}), 4)
        for fixture, name in zip(RESOLVED_TRADE_ROWS, names):
            for relation in ("single", "conditional"):
                with self.subTest(fixture=fixture, relation=relation):
                    value = authored_candidate(name)
                    value["relation"] = relation
                    scored = self.score(fixture, value)
                    self.assertTrue(scored["dimensions"]["critical_slots"])
                    self.assertEqual(scored["appValidation"]["status"],
                                     "boundary_checks_passed" if relation == "single"
                                     else "requires_semantic_review")

    def test_17_trade_actor_direction_is_material_even_with_known_items(self):
        for name in ("KD04", "KD08", "CC_trade", "PA02"):
            for side in ("offer_terms", "receive_terms"):
                with self.subTest(case=name, side=side):
                    value = authored_candidate(name)
                    leg = value["units"][0]["slots"][side][0]
                    leg["from_actor"], leg["to_actor"] = leg["to_actor"], leg["from_actor"]
                    scored = self.score(name, value, "rubric_mismatch")
                    self.assertFalse(scored["dimensions"]["critical_slots"])
                    self.assertEqual(scored["appValidation"]["status"], "invalid")

    def test_18_trade_unit_changes_are_not_automatic_conversion(self):
        for name in ("KD04", "KD08", "CC_trade", "PA02"):
            with self.subTest(case=name):
                value = authored_candidate(name)
                value["units"][0]["slots"]["receive_terms"][0]["unit"] = "L"
                scored = self.score(name, value, "rubric_mismatch")
                self.assertFalse(scored["dimensions"]["critical_slots"])
                self.assertEqual(scored["appValidation"]["status"], "invalid")

    def test_19_trade_item_quantity_or_leg_changes_do_not_preserve_exchange(self):
        for mutation in ("quantity", "item", "missing_leg", "duplicate_leg", "swap_legs"):
            with self.subTest(mutation=mutation):
                value = authored_candidate("KD04")
                slots = value["units"][0]["slots"]
                if mutation == "quantity":
                    slots["offer_terms"][0]["quantity"] = 1
                elif mutation == "item":
                    slots["offer_terms"][0]["item_ref"] = "fx:kd:item:water-unit"
                elif mutation == "missing_leg":
                    del slots["receive_terms"]
                elif mutation == "duplicate_leg":
                    slots["offer_terms"].append(deepcopy(slots["offer_terms"][0]))
                else:
                    slots["offer_terms"], slots["receive_terms"] = slots["receive_terms"], slots["offer_terms"]
                self.score("KD04", value, "rubric_mismatch")

    def test_20_source_alias_mapping_is_gold_only_and_conflicts_rejected(self):
        source = next(r["sourceCanonicalUnits"] for r in self.gold["rows"]
                      if r["fixtureId"] == "CC01-propose_trade-v1")
        before = deepcopy(source)
        normalized = evaluator.source_units(source)
        self.assertEqual(normalized, authored_candidate("CC_trade")["units"])
        self.assertEqual(source, before)
        conflicting = deepcopy(source)
        conflicting[0]["slots"]["offer_terms"][0]["from_actor"] = "actor-N"
        with self.assertRaisesRegex(ValueError, "conflicting_source_alias"):
            evaluator.source_units(conflicting)
        value = authored_candidate("CC_trade")
        for side in ("offer_terms", "receive_terms"):
            leg = value["units"][0]["slots"][side][0]
            leg["performer"] = leg.pop("from_actor")
            leg["beneficiary"] = leg.pop("to_actor")
        scored = self.score("CC_trade", value, "rubric_mismatch")
        self.assertNotIn("from_actor", scored["candidate"]["units"][0]["slots"]["offer_terms"][0])

    def test_21_kd24_negative_extraction_matches_while_absolute_value_does_not(self):
        scored = self.score("KD24")
        self.assertEqual(scored["appValidation"]["status"], "invalid")
        self.assertEqual(scored["candidate"]["units"][0]["slots"]["quantity"], -2)
        value = authored_candidate("KD24")
        value["units"][0]["slots"]["quantity"] = 2
        scored = self.score("KD24", value, "rubric_mismatch")
        self.assertEqual(scored["appValidation"]["status"], "boundary_checks_passed")

    def test_22_boolean_text_fraction_and_other_values_never_equal_integer_quantity(self):
        variants = [(q, "invalid") for q in (True, False, "1", 0, 1.5)]
        # A finite Python integer need not fit a float. Semantic comparison must
        # reject its different value without overflowing a finiteness conversion.
        variants.append((10 ** 400, "boundary_checks_passed"))
        for quantity, app_status in variants:
            label = "10**400" if type(quantity) is int and quantity > 10 ** 399 else repr(quantity)
            with self.subTest(quantity=label):
                value = authored_candidate("KD01")
                value["units"][0]["slots"]["quantity"] = quantity
                scored = self.score("KD01", value, "rubric_mismatch")
                self.assertFalse(scored["dimensions"]["critical_slots"])
                self.assertEqual(scored["appValidation"]["status"], app_status)
                self.assertEqual(scored["normalizations"], [])

    def test_23_integer_valued_float_equivalence_logs_without_candidate_repair(self):
        for name in ("KD01", "KD19", "KD24", "KD04"):
            with self.subTest(case=name):
                value = authored_candidate(name)
                slots = value["units"][0]["slots"]
                leaves = ([slots] if "quantity" in slots else
                          [slots["offer_terms"][0], slots["receive_terms"][0]])
                for leaf in leaves:
                    leaf["quantity"] = float(leaf["quantity"])
                scored = self.score(name, value)
                self.assertEqual(scored["appValidation"]["status"], "invalid")
                self.assertEqual(len(scored["normalizations"]), len(leaves))
                self.assertTrue(all(n["kind"] == "integer_valued_json_number"
                                    for n in scored["normalizations"]))
                actual = scored["candidate"]["units"][0]["slots"]
                actual_leaves = ([actual] if "quantity" in actual else
                                 [actual["offer_terms"][0], actual["receive_terms"][0]])
                self.assertTrue(all(type(x["quantity"]) is float for x in actual_leaves))

    def test_24_foreign_payload_cannot_be_scored_against_scheduled_gold(self):
        record = self.record("KD01")
        record["payload"] = deepcopy(self.entry("KD02")["payload"])
        report = self.score_records([record])
        self.assertEqual(report["statusCounts"]["binding_mismatch"], 1)
        self.assertEqual(report["statusCounts"]["not_attempted"], 11)
        self.assertEqual(report["fullRubricMatches"], 0)
        self.assertIsNone(report["results"][0]["candidate"])

    def test_25_duplicate_foreign_or_malformed_records_reject_entire_pass(self):
        valid = self.record("KD01")
        with self.assertRaisesRegex(ValueError, "duplicate_attempt_in_single_pass"):
            self.score_records([valid, deepcopy(valid)])
        foreign = deepcopy(valid)
        foreign["payloadSha256"] = "0" * 64
        with self.assertRaisesRegex(ValueError, "record_outside_scheduled_rubric"):
            self.score_records([valid, foreign])
        malformed = deepcopy(valid)
        malformed["retry_selected"] = True
        with self.assertRaisesRegex(ValueError, "record_contract_mismatch"):
            self.score_records([malformed])

    def test_26_missing_provider_shape_and_binding_failures_stay_in_denominator(self):
        valid = self.record("KD01")
        incomplete = self.record("KD02", status="timeout", terminalVerified=False)
        malformed = self.record("KD03", content="not a JSON object")
        mismatched = self.record("KD04")
        mismatched["payload"]["rawUtterance"] += " "
        report = self.score_records([valid, incomplete, malformed, mismatched])
        counts = report["statusCounts"]
        self.assertEqual(counts["full_rubric_match"], 1)
        self.assertEqual(counts["provider_not_complete"], 1)
        self.assertEqual(counts["shape_rejected"], 1)
        self.assertEqual(counts["binding_mismatch"], 1)
        self.assertEqual(counts["not_attempted"], 8)
        self.assertEqual(sum(counts.values()), 12)
        self.assertEqual(report["scheduledInputMatchFraction"], {"numerator": 1, "denominator": 12})
        self.assertEqual(report["suppliedRecordMatchFraction"], {"numerator": 1, "denominator": 4})
        self.assertIsNone(report["modelAccuracy"])
        empty = self.score_records([])
        self.assertEqual(empty["statusCounts"]["not_attempted"], 12)
        self.assertEqual(empty["scheduledInputMatchFraction"], {"numerator": 0, "denominator": 12})
        self.assertIsNone(empty["suppliedRecordMatchFraction"])

    def test_27_extra_conditions_or_time_require_review_not_silent_full_match(self):
        for name, field in (("KD01", "condition"), ("KD04", "condition"),
                            ("KD04", "time_constraint")):
            with self.subTest(case=name, field=field):
                value = authored_candidate(name)
                value["units"][0]["slots"][field] = "내일"
                scored = self.score(name, value, "manual_review")
                self.assertTrue(scored["dimensions"]["critical_slots"])
                self.assertEqual(scored["dimensions"]["extra_meaning"], "manual_review")
                self.assertFalse(scored["fullRubricMatch"])

    def test_28_qualifier_text_must_match_actual_literal_span(self):
        value = authored_candidate("KD02")
        value["surface_notes"][0]["text"] = "두 개"
        scored = self.score("KD02", value, "evidence_rejected")
        self.assertIn("surface_note_literal_span_mismatch", scored["reasons"])
        self.assertFalse(scored["fullRubricMatch"])

    def test_29_opaque_unresolved_and_unsupported_claims_are_not_silently_ignored(self):
        known = authored_candidate("KD03")
        known["unresolved"] = [{"unit_index": 0, "slot": "quantity", "text": "좀"}]
        self.score("KD03", known)
        opaque = deepcopy(known)
        opaque["unresolved"][0]["text"] = "수량을 알 수 없다고 추론했습니다."
        self.score("KD03", opaque, "manual_review")
        unsupported = authored_candidate("KD01")
        unsupported["unsupported_segments"] = ["한 개"]
        scored = self.score("KD01", unsupported, "manual_review")
        self.assertEqual(scored["appValidation"]["status"], "unsupported")

    def test_30_different_intent_or_extra_unit_cannot_pass_shape_as_meaning(self):
        wrong_intent = authored_candidate("KD01")
        wrong_intent["units"] = [{"intentId": "small_talk", "slots": {}}]
        scored = self.score("KD01", wrong_intent, "rubric_mismatch")
        self.assertFalse(scored["dimensions"]["intent_and_unit_count"])
        extra_unit = authored_candidate("KD01")
        extra_unit["units"].append(deepcopy(extra_unit["units"][0]))
        scored = self.score("KD01", extra_unit, "rubric_mismatch")
        self.assertFalse(scored["dimensions"]["intent_and_unit_count"])

    def test_31_kd07_unknown_may_omit_notes_but_wrong_deixis_scope_requires_review(self):
        value = authored_candidate("KD07")
        value.update(interpretation="unknown", units=[], relation="undetermined", surface_notes=[])
        self.score("KD07", value, "allowed_abstention")
        raw = self.entry("KD07")["payload"]["rawUtterance"]
        wrong_spans = ((raw.index("바꿀래요?"), len(raw)), (0, 13))
        for start, end in wrong_spans:
            with self.subTest(span=(start, end)):
                changed = deepcopy(value)
                changed["surface_notes"] = [note("deixis", start, end, raw[start:end], None)]
                scored = self.score("KD07", changed, "manual_review")
                self.assertIn("abstention_contains_unadjudicated_meaning", scored["reasons"])
                self.assertFalse(scored["fullRubricMatch"])


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--report", type=Path,
                        help="Write authored-check evidence JSON; no model score is produced")
    args = parser.parse_args()
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(SemanticChecks)
    test_ids = [test.id() for test in suite]
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    if args.report:
        report = {
            "kind": "authored_scorer_check",
            "provenance": "independent hand-authored candidate and mutation checks; no model/provider output",
            "python": sys.version.split()[0],
            "jsonschema": importlib.metadata.version("jsonschema"),
            "evaluatorVersion": evaluator.VERSION,
            "rubricSha256": evaluator.RUBRIC_SHA256,
            "unittestMethods": result.testsRun,
            "failures": len(result.failures), "errors": len(result.errors),
            "success": result.wasSuccessful(), "testIds": test_ids,
            "failureDetails": [{"test": test.id(), "traceback": detail}
                               for test, detail in result.failures + result.errors],
            "subtestsAreNotIndependentModelTrials": True,
            "authoredMutationsAddNoLanguageCasesToDenominator": True,
            "selectedFixtureRows": 15, "scheduledDistinctInputs": 12,
            "originalSourceDefinitions": 10,
            "canonicalBaselineCheck": SemanticChecks.baseline_report,
            "modelCalls": 0, "providerCalls": 0, "sourceJavascriptRuns": 0,
            "gameDispatches": 0, "browserOrDeviceRuns": 0,
            "modelAccuracy": None, "modelLatency": None,
        }
        args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2,
                                          allow_nan=False) + "\n", encoding="utf-8")
    sys.exit(0 if result.wasSuccessful() else 1)


if __name__ == "__main__":
    main()
