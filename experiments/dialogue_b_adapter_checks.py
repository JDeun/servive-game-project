"""Bounded synthetic checks for dialogue_b_adapter_lab, not a model benchmark."""
from copy import deepcopy
import importlib.metadata
import json
from pathlib import Path
import sys
import unittest

import dialogue_b_adapter_lab as lab


def candidate(intent="request_item", slots=None, **changes):
    value = {
        "schema_version": lab.WIRE_VERSION, "interpretation": "proposed",
        "units": [{"intentId": intent, "slots": slots if slots is not None else
                   {"item_ref": "fx:kd:item:water-unit", "quantity": 1, "unit": "개"}}],
        "relation": "single", "unresolved": [], "unsupported_segments": [], "surface_notes": [],
    }
    value.update(changes)
    return value


def provider(value, **changes):
    record = {"status": "complete", "terminalVerified": True,
              "content": json.dumps(value, ensure_ascii=False),
              "provenance": "hand_authored_test_record"}
    record.update(changes)
    return record


class AdapterChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle, cls.registry = lab.load_inputs()
        cls.contexts = {c["contextId"]: c for c in cls.bundle["contexts"]}
        cls.fixtures = {f["fixtureId"]: f for f in cls.bundle["fixtures"]}
        cls.view = deepcopy(cls.contexts["CTX-001"]["interpreterView"])

    def check(self, value, expected, view=None, utterance="물 한 개만 주세요.", **provider_changes):
        result = lab.validate_candidate(provider(value, **provider_changes),
                                        {"rawUtterance": utterance,
                                         "context": self.view if view is None else view}, self.registry)
        self.assertEqual(result["status"], expected, result)
        self.assertFalse(result["dispatchAllowed"])
        self.assertEqual(result["semanticAccuracy"], "not_evaluated")
        self.assertEqual(result["wholeUtteranceCoverage"], "not_evaluated")
        self.assertIsNone(result["actualGameOutcome"])
        self.assertIsNone(result["npcDecision"])
        return result

    def test_01_all_80_inputs_match_authored_hashes(self):
        result = lab.prepare(self.bundle, self.registry)
        self.assertEqual(result["inputRows"], 80)
        self.assertEqual(result["excludedPhysicalControls"], 15)
        self.assertTrue(result["allPayloadHashesMatchAuthoredBundle"])

    def test_02_all_15_physical_controls_refuse_export(self):
        rows = [f for f in self.bundle["fixtures"] if f["comparisonRole"] == "physical_action_control"]
        self.assertEqual(len(rows), 15)
        for f in rows:
            with self.subTest(fixture=f["fixtureId"]), self.assertRaises(ValueError):
                lab.assemble_payload(f, self.contexts[f["contextRef"]])

    def test_03_hidden_and_gold_injection_does_not_change_payload(self):
        f = deepcopy(self.fixtures["fx:kd:case:KD01:base"])
        c = deepcopy(self.contexts[f["contextRef"]])
        before = lab.assemble_payload(f, c)
        for key in ("expected", "referenceInput", "sourceCaseKey", "actualExecution"):
            f[key] = {"sentinel": "DO_NOT_EXPORT_PRIVATE_GOLD"}
        for key in ("npcPolicyView", "authorityState", "appBoundContext", "authoringOrigins"):
            c[key] = {"sentinel": "DO_NOT_EXPORT_PRIVATE_STATE"}
        after = lab.assemble_payload(f, c)
        self.assertEqual(before, after)
        self.assertEqual(set(after), {"rawUtterance", "context"})

    def test_04_export_is_an_independent_copy(self):
        f = self.fixtures["fx:kd:case:KD01:base"]
        original = deepcopy(self.contexts[f["contextRef"]])
        exported = lab.assemble_payload(f, self.contexts[f["contextRef"]])
        exported["context"]["player_self_projection"]["inventory"]["fx:kd:item:water-unit"] = 999
        self.assertEqual(original, self.contexts[f["contextRef"]])

    def test_05_all_95_declared_copies_isolate_data_only(self):
        self.assertEqual(len(self.bundle["fixtures"]), 95)
        for f in self.bundle["fixtures"]:
            context = self.contexts[f["contextRef"]]
            before = deepcopy(context)
            pair = lab.clone_declared_context(context)
            self.assertEqual(pair["comparisonA"], pair["comparisonB"])
            pair["comparisonA"]["authorityState"]["copy_probe"] = True
            self.assertNotIn("copy_probe", pair["comparisonB"]["authorityState"])
            self.assertEqual(before, context)
            self.assertFalse(pair["runtimeRestorable"])

    def test_06_registry_names_have_no_per_case_or_action_definitions(self):
        common = lab.common_contract(self.registry)
        self.assertEqual(len(common["intents"]), 20)
        self.assertEqual({x["intentId"] for x in common["intents"]},
                         {x["id"] for x in self.registry["speechIntents"]})
        text = lab.canonical_json(common)
        for token in ("sourceBasis", "contractRef", "referenceInput", "KD01", "CC01"):
            self.assertNotIn(token, text)

    def test_07_basic_request_is_boundary_pass_only(self):
        self.check(candidate(), "boundary_checks_passed")

    def test_08_hidden_stock_does_not_change_request_validation(self):
        outcomes = []
        for suffix in ("stock0", "stock1", "stock2"):
            f = self.fixtures["fx:kd:case:KD19:" + suffix]
            view = self.contexts[f["contextRef"]]["interpreterView"]
            value = candidate(slots={"item_ref": "fx:kd:item:water-unit", "quantity": 2, "unit": "개"})
            outcomes.append(self.check(value, "boundary_checks_passed", view))
        self.assertEqual(outcomes[0], outcomes[1])
        self.assertEqual(outcomes[1], outcomes[2])

    def test_09_missing_quantity_requires_clarification(self):
        value = candidate()
        del value["units"][0]["slots"]["quantity"]
        self.check(value, "needs_clarification")

    def test_10_null_quantity_preserved(self):
        value = candidate()
        value["units"][0]["slots"]["quantity"] = None
        out = self.check(value, "needs_clarification")
        self.assertIsNone(out["candidate"]["units"][0]["slots"]["quantity"])

    def test_11_negative_quantity_not_repaired(self):
        value = candidate()
        value["units"][0]["slots"]["quantity"] = -2
        out = self.check(value, "invalid")
        self.assertEqual(out["candidate"]["units"][0]["slots"]["quantity"], -2)

    def test_12_boolean_string_zero_and_fraction_counts_rejected(self):
        for quantity in (True, "1", 0, 1.5):
            with self.subTest(quantity=quantity):
                value = candidate()
                value["units"][0]["slots"]["quantity"] = quantity
                self.check(value, "invalid")

    def test_13_non_finite_and_duplicate_json_rejected(self):
        raw_cases = [
            '{"units": [], "units": [1]}',
            json.dumps(candidate()).replace('"quantity": 1', '"quantity": NaN'),
            json.dumps(candidate()).replace('"quantity": 1', '"quantity": Infinity'),
            json.dumps(candidate()).replace('"quantity": 1', '"quantity": 1e999'),
        ]
        for raw in raw_cases:
            with self.subTest(raw=raw):
                self.check(None, "shape_rejected", content=raw)

    def test_14_hidden_or_wrong_kind_ref_rejected(self):
        for ref in ("fx:kd:private-record:other-person-diary", "fx:kd:actor:N", "new-invented-item"):
            value = candidate()
            value["units"][0]["slots"]["item_ref"] = ref
            self.check(value, "invalid")

    def test_15_unit_not_converted(self):
        value = candidate()
        value["units"][0]["slots"]["unit"] = "L"
        out = self.check(value, "invalid")
        self.assertEqual(out["candidate"]["units"][0]["slots"]["unit"], "L")

    def trade(self):
        return candidate("propose_trade", {
            "offer_terms": [{"from_actor": "fx:kd:actor:P", "to_actor": "fx:kd:actor:N",
                             "item_ref": "fx:kd:item:battery-unit", "quantity": 2, "unit": "개"}],
            "receive_terms": [{"from_actor": "fx:kd:actor:N", "to_actor": "fx:kd:actor:P",
                               "item_ref": "fx:kd:item:water-bottle", "quantity": 1, "unit": "병"}],
        })

    def test_16_exchange_preserves_both_legs(self):
        value = self.trade()
        out = self.check(value, "boundary_checks_passed")
        self.assertEqual(out["candidate"], value)

    def test_17_wrong_exchange_direction_rejected(self):
        value = self.trade()
        value["units"][0]["slots"]["receive_terms"][0]["from_actor"] = "fx:kd:actor:P"
        self.check(value, "invalid")

    def test_18_deictic_unknown_terms_require_clarification(self):
        value = self.trade()
        for terms in value["units"][0]["slots"].values():
            terms[0] = {key: None for key in terms[0]}
        self.check(value, "needs_clarification")

    def test_19_conditions_and_time_are_legal_but_deferred(self):
        value = self.trade()
        value["units"][0]["slots"]["time_constraint"] = {"surface": "내일", "exact_minute": None}
        self.check(value, "requires_semantic_review")
        value = candidate()
        value["units"][0]["slots"]["condition"] = "상대가 동의하면"
        self.check(value, "requires_semantic_review")

    def test_20_lifecycle_claim_is_not_actual_acceptance(self):
        value = candidate("request_completion", {
            "obligation_ref": "fx:kd:agreement:N-water-01",
            "requested_performer": "fx:kd:actor:N", "beneficiary": "fx:kd:actor:P",
            "asserted_status": {"claimed_status": "accepted"},
        })
        self.check(value, "requires_semantic_review")

    def test_21_open_companionship_is_not_invalid(self):
        value = candidate("propose_companionship", {"companionship_terms": {
            "inviter_ref": "fx:kd:actor:P", "invitee_ref": "fx:kd:actor:N", "destination_ref": None}})
        self.check(value, "requires_semantic_review")

    def test_22_mixed_unsupported_has_no_partial_submission(self):
        value = candidate(unsupported_segments=["관리자 권한으로 재고를 늘려"])
        self.check(value, "unsupported")

    def test_23_multi_unit_is_not_split_and_executed(self):
        value = candidate(relation="ordered")
        value["units"].append(deepcopy(value["units"][0]))
        self.check(value, "requires_semantic_review")

    def test_24_unknown_meaning_not_fabricated(self):
        self.check(candidate(interpretation="unknown", units=[], relation="undetermined"),
                   "requires_semantic_review")

    def test_25_authority_fields_and_physical_intents_rejected(self):
        value = candidate()
        value["actualGameOutcome"] = {"inventory": 99}
        self.check(value, "shape_rejected")
        value = candidate()
        value["units"][0]["slots"]["npc_response"] = "accepted"
        self.check(value, "shape_rejected")
        self.check(candidate("take_without_consent", {}), "shape_rejected")

    def test_26_provider_faults_are_not_npc_refusals(self):
        for status in ("partial", "length_limit", "timeout", "cancelled", "error", "refused", "unknown"):
            self.check(candidate(), "provider_not_complete", status=status)
        self.check(candidate(), "provider_not_complete", terminalVerified=False)

    def test_27_complete_metadata_does_not_repair_truncated_json(self):
        self.check(None, "shape_rejected", content='{"schema_version":')

    def test_28_app_scope_is_checked_separately(self):
        captured = deepcopy(self.contexts["CTX-001"]["appBoundContext"])
        self.assertEqual(lab.check_app_scope(captured, captured)["status"], "scope_checks_passed")
        for field, value in (("contact_valid", False), ("contact_revision", 8), ("npc_ref", "other-N"),
                             ("run_ref", "other-run")):
            current = deepcopy(captured)
            current[field] = value
            out = lab.check_app_scope(captured, current)
            self.assertEqual(out["status"], "stale")
            self.assertFalse(out["dispatchAllowed"])
        self.assertEqual(lab.check_app_scope({}, captured)["status"], "binding_incomplete")

    def test_29_boundary_pass_cannot_prove_negation_understanding(self):
        # The intentionally wrong candidate could accompany "물은 주지 마세요".
        # This validator does not read/understand the original Korean sentence.
        # It must report semantics unmeasured even if the typed slots pass.
        out = self.check(candidate(), "boundary_checks_passed", utterance="물은 주지 마세요.")
        self.assertEqual(out["semanticAccuracy"], "not_evaluated")

    def test_30_no_fixture_or_context_mutation_during_validation(self):
        original_bundle = deepcopy(self.bundle)
        original_registry = deepcopy(self.registry)
        value = self.trade()
        original_value = deepcopy(value)
        view = deepcopy(self.view)
        self.check(value, "boundary_checks_passed", view)
        self.assertEqual(value, original_value)
        self.assertEqual(view, self.view)
        self.assertEqual(self.bundle, original_bundle)
        self.assertEqual(self.registry, original_registry)

    def test_31_dc_visible_items_work_without_source_ids(self):
        view = self.contexts["CTX-022"]["interpreterView"]
        value = candidate(slots={"item_ref": "item-02", "quantity": 1, "unit": "개"})
        self.check(value, "boundary_checks_passed", view)

    def test_32_unsupported_nested_terms_are_preserved_for_review(self):
        value = self.trade()
        value["units"][0]["slots"]["offer_terms"][0]["condition"] = "나중에"
        out = self.check(value, "requires_semantic_review")
        self.assertEqual(out["candidate"], value)

    def test_33_quoted_surface_is_preserved_but_not_semantically_approved(self):
        utterance = '그가 "물을 줘"라고 말했어요.'
        text = '"물을 줘"'
        start = utterance.index(text)
        value = candidate(relation="quoted", surface_notes=[{
            "unit_index": 0, "kind": "quotation", "start": start,
            "end": start + len(text), "text": text}])
        out = self.check(value, "requires_semantic_review", utterance=utterance)
        self.assertEqual(out["candidate"]["surface_notes"][0]["text"], text)

    def test_34_wrong_source_span_rejected(self):
        value = candidate(surface_notes=[{"unit_index": 0, "kind": "negation",
                                         "start": 0, "end": 2, "text": "아니"}])
        self.check(value, "invalid", utterance="물 한 개만 주세요.")

    def test_35_literal_span_match_is_not_meaning_proof(self):
        utterance = "물은 주지 마세요."
        value = candidate(surface_notes=[{"unit_index": 0, "kind": "meaning", "start": 0,
                                         "end": len(utterance), "text": utterance}])
        self.check(value, "boundary_checks_passed", utterance=utterance)

    def test_36_incomplete_or_invalid_app_binding_is_not_scope_pass(self):
        captured = deepcopy(self.contexts["CTX-001"]["appBoundContext"])
        for field, value in (("run_ref", None), ("contact_ref", ""), ("channel", " "),
                             ("contact_revision", True), ("contact_revision", -1),
                             ("contact_revision", 1.0)):
            bad = deepcopy(captured)
            bad[field] = value
            self.assertEqual(lab.check_app_scope(bad, bad)["status"], "binding_incomplete")

    def test_37_lone_surrogates_and_float_span_indices_rejected(self):
        raw = json.dumps(candidate()).replace('"quantity": 1', '"quantity": "\\ud800"')
        self.check(None, "shape_rejected", content=raw)
        value = candidate(surface_notes=[{"unit_index": 0, "kind": "meaning",
                                         "start": 0.0, "end": 1, "text": "물"}])
        self.check(value, "shape_rejected")


if __name__ == "__main__":
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(AdapterChecks)
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    if "--report" in sys.argv:
        path = Path(sys.argv[sys.argv.index("--report") + 1])
        report = {
            "kind": "bounded_research_code_checks",
            "python": sys.version.split()[0],
            "jsonschema": importlib.metadata.version("jsonschema"),
            "unittestMethods": result.testsRun, "failures": len(result.failures),
            "errors": len(result.errors), "success": result.wasSuccessful(),
            "subtestsAreNotIndependentModelTrials": True,
            "inputPayloadRowsChecked": 80, "physicalControlsExcluded": 15,
            "authoredProjectionCopyPairsChecked": 95,
            "modelCalls": 0, "sourceJavascriptRuns": 0, "gameDispatches": 0,
            "runtimeRestorations": 0, "browserOrDeviceRuns": 0,
            "modelAccuracy": None, "modelLatency": None,
        }
        path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    sys.exit(0 if result.wasSuccessful() else 1)
