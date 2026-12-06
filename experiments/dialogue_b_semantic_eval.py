"""Bounded, predeclared request/trade rubric; no inference or game execution.

Gold is evaluator-only. The imported 286 app validator receives public payload
and candidate only, never gold. A rubric match is not game permission or a claim
of general language understanding. Supplied provider metadata is not independently
authenticated here. No client, installer, source-JavaScript or renderer is used.
"""
from __future__ import annotations

import argparse
from collections import Counter
from copy import deepcopy
import hashlib
import json
import math
from pathlib import Path
from typing import Any

import dialogue_b_adapter_lab as adapter

RUBRIC_PATH = adapter.DATA / 'dialogue-b-request-trade-rubric-v0.1-2026-12-06.json'
RUBRIC_SHA256 = '7319f6bed47de62322ccb09339bff1ee4007d3e6d17e03f65dfaa156b1e49f43'
VERSION = 'dialogue-b-semantic-evaluator/0.1'
OUTCOMES = ('not_attempted', 'provider_not_complete', 'shape_rejected',
            'binding_mismatch', 'evidence_rejected', 'rubric_mismatch',
            'manual_review', 'allowed_abstention', 'full_rubric_match')


def source_units(units: list[dict]) -> list[dict]:
    """Gold-only normalization, restricted to typed trade terms."""
    result = []
    for unit in units:
        row = {k: deepcopy(unit[k]) for k in ('intentId', 'slots')}
        if row['intentId'] == 'propose_trade':
            for side in ('offer_terms', 'receive_terms'):
                for term in row['slots'][side]:
                    for old, new in (('performer', 'from_actor'),
                                     ('beneficiary', 'to_actor')):
                        if old in term:
                            if new in term and adapter.canonical_json(term[old]) != adapter.canonical_json(term[new]):
                                raise ValueError('conflicting_source_alias')
                            term[new] = term.pop(old)
        result.append(row)
    return result


def load_suite() -> tuple[dict, dict, list[dict]]:
    """Verify pinned authoring sources and construct a deduplicated schedule."""
    raw = RUBRIC_PATH.read_bytes()
    if hashlib.sha256(raw).hexdigest() != RUBRIC_SHA256:
        raise ValueError('rubric_revision_changed')
    gold = json.loads(raw)
    for source in gold['sources']:
        content = (adapter.REPO / source['path']).read_bytes()
        if len(content) != source['bytes'] or hashlib.sha256(content).hexdigest() != source['sha256']:
            raise ValueError('source_revision_changed:' + source['path'])
    bundle, registry = adapter.load_inputs()
    contexts = {r['contextId']: r for r in bundle['contexts']}
    selected = {r['fixtureId']: r for r in bundle['fixtures']
                if r['comparisonRole'] == 'B_interpretation_diagnostic'
                and any(u['intentId'] in ('request_item', 'propose_trade')
                        for u in r['referenceInput']['canonicalUnits'])}
    if set(selected) != {r['fixtureId'] for r in gold['rows']} or len(selected) != 15:
        raise ValueError('selected_fixture_set_changed')
    payloads, groups = {}, {}
    for row in gold['rows']:
        fixture = selected[row['fixtureId']]
        if (fixture['referenceInput']['canonicalUnits'] != row['sourceCanonicalUnits']
                or fixture['referenceInput'].get('semanticRelation') != row['sourceSemanticRelation']
                or fixture['rawUtterance'] != row['rawUtterance']):
            raise ValueError('source_gold_provenance_mismatch')
        payload = adapter.assemble_payload(fixture, contexts[fixture['contextRef']])
        sha = adapter.digest(payload)
        if sha != row['payloadSha256'] or sha != fixture['interpreterPayloadSha256']:
            raise ValueError('source_payload_hash_mismatch')
        payloads[sha] = payload
        groups.setdefault(sha, []).append(row['fixtureId'])
    schedule = []
    for case in gold['cases']:
        sha = case['payloadSha256']
        if groups.get(sha) != case['fixtureRefs']:
            raise ValueError('deduplication_provenance_mismatch')
        for fixture_id in case['fixtureRefs']:
            if source_units(selected[fixture_id]['referenceInput']['canonicalUnits']) != case['expectedUnits']:
                raise ValueError('source_gold_units_mismatch')
        if payloads[sha]['rawUtterance'] != case['rawUtterance']:
            raise ValueError('case_utterance_mismatch')
        for note in case['requiredNotes']:
            start, end = note['cover']
            if case['rawUtterance'][start:end] != note['text']:
                raise ValueError('gold_qualifier_span_mismatch')
        schedule.append({'case': deepcopy(case), 'payload': deepcopy(payloads[sha])})
    if len(schedule) != 12 or len(payloads) != 12 or len({r['case']['payloadSha256'] for r in schedule}) != 12:
        raise ValueError('scheduled_input_count_changed')
    return gold, registry, schedule


def compare_core(actual: Any, expected: Any, nullable: set[str],
                 path: str, differences: list[str], extra: list[str],
                 normalizations: list[dict]) -> None:
    """Compare expected structure without repairing actual values.

    Extra keys are retained as a separate manual-review dimension. Only existing
    containers may supply missing-null leaf equivalence. JSON bool is not number.
    """
    if isinstance(expected, dict):
        if not isinstance(actual, dict):
            differences.append(path + ':object_required')
            return
        extra.extend(path + '/' + k for k in sorted(set(actual) - set(expected)))
        for key, value in expected.items():
            child = path + '/' + key
            if key not in actual:
                if child in nullable and value is None:
                    normalizations.append({'path': child, 'kind': 'missing_leaf_equals_null'})
                else:
                    differences.append(child + ':missing')
            else:
                compare_core(actual[key], value, nullable, child, differences, extra, normalizations)
    elif isinstance(expected, list):
        if not isinstance(actual, list) or len(actual) != len(expected):
            differences.append(path + ':array_length_or_type')
            return
        for index, (a, e) in enumerate(zip(actual, expected)):
            compare_core(a, e, nullable, f'{path}/{index}', differences, extra, normalizations)
    elif path.endswith('/quantity') and type(expected) is int:
        if (type(actual) not in (int, float)
                or (type(actual) is float and not math.isfinite(actual))
                or actual != expected):
            differences.append(path + ':quantity_value_or_type')
        elif type(actual) is float:
            normalizations.append({'path': path, 'kind': 'integer_valued_json_number',
                                   'observed': actual, 'reference': expected})
    elif type(actual) is not type(expected) or actual != expected:
        differences.append(path + ':value_or_type')


def note_matches(note: dict, rule: dict) -> bool:
    if note['kind'] not in rule['kinds']:
        return False
    start, end = note['start'], note['end']
    a, b = rule['cover']
    if not start <= a < b <= end:
        return False
    if any(start < y and x < end for x, y in rule.get('exclude', [])):
        return False
    if 'within' in rule:
        a, b = rule['within']
        if not a <= start < end <= b:
            return False
    return True


def score_candidate(case: dict, payload: dict, provider: dict, registry: dict) -> dict:
    """Score one scheduled payload; pass no reference data to app validation."""
    scored = {
        'evaluatorVersion': VERSION, 'payloadSha256': case['payloadSha256'],
        'fixtureRefs': deepcopy(case['fixtureRefs']), 'status': None,
        'fullRubricMatch': False, 'dimensions': {}, 'reasons': [],
        'normalizations': [], 'appValidation': None,
        'candidate': None, 'dispatchAllowed': False,
        'npcDecision': None, 'actualGameOutcome': None,
        'providerProvenance': 'caller_supplied_not_independently_verified',
    }
    if adapter.digest(payload) != case['payloadSha256']:
        scored.update(status='binding_mismatch', reasons=['record_payload_does_not_match_scheduled_input'])
        return scored
    if not isinstance(provider, dict):
        scored.update(status='provider_not_complete', reasons=['provider_record_not_object'])
        return scored
    app = adapter.validate_candidate(provider, payload, registry)
    scored['appValidation'] = {k: deepcopy(v) for k, v in app.items() if k != 'candidate'}
    candidate = app.get('candidate')
    scored['candidate'] = deepcopy(candidate)
    if app['status'] in ('provider_not_complete', 'shape_rejected', 'binding_incomplete'):
        scored.update(status=('binding_mismatch' if app['status'] == 'binding_incomplete' else app['status']),
                      reasons=deepcopy(app['reasons']))
        return scored
    if 'surface_note_literal_span_mismatch' in app['reasons']:
        scored.update(status='evidence_rejected', reasons=deepcopy(app['reasons']))
        return scored
    units, expected = candidate['units'], case['expectedUnits']
    diffs, extra, normalization = [], [], []
    compare_core(units, expected, set(case['missingEqualsNullPaths']),
                 'units', diffs, extra, normalization)
    scored['normalizations'] = normalization
    intent_ok = [u['intentId'] for u in units] == [u['intentId'] for u in expected]
    critical_ok = not diffs
    required, optional = case['requiredNotes'], case['optionalNotes']
    notes = candidate['surface_notes']
    qualifier_ok = all(any(note_matches(n, rule) for n in notes) for rule in required)
    review_reasons = ['unadjudicated_extra_field:' + p for p in extra]
    required_kinds = {k for r in required for k in r['kinds']}
    for note in notes:
        if note['kind'] == 'meaning':
            continue
        if any(note_matches(note, rule) for rule in required + optional):
            continue
        if note['kind'] in required_kinds:
            qualifier_ok = False
        else:
            review_reasons.append('unadjudicated_surface_note:' + note['kind'])
    if candidate['unsupported_segments']:
        review_reasons.append('claimed_unsupported_segment_requires_review')
    for pending in candidate['unresolved']:
        name = pending['slot']
        # Names are only the explicit frozen simple field vocabulary. Arbitrary
        # natural-language explanation is not interpreted by this comparator.
        if (name not in case['unresolvedSlotNames']
                or not pending['text'] or pending['text'] not in payload['rawUtterance']):
            review_reasons.append('unadjudicated_unresolved_metadata')
    relation_ok = candidate['relation'] in case['acceptedRelations']
    interpretation_ok = candidate['interpretation'] in case['acceptedInterpretations']
    scored['dimensions'] = {
        'intent_and_unit_count': intent_ok, 'critical_slots': critical_ok,
        'relation': relation_ok, 'qualifier_preservation': qualifier_ok,
        'interpretation_handling': interpretation_ok,
        'extra_meaning': 'manual_review' if review_reasons else 'within_bounded_rubric',
    }
    scored['reasons'] = diffs + review_reasons
    if case['allowedAbstention'] and candidate['interpretation'] == 'unknown':
        no_binding = not units or (intent_ok and critical_ok)
        conservative_relation = candidate['relation'] in ('alternatives', 'undetermined')
        # Abstention may omit evidence, but an authored wrong-scope note is not
        # silently accepted just because no full-match numerator is awarded.
        nonconflicting_notes = all(n['kind'] == 'meaning'
                                   or any(note_matches(n, rule) for rule in required + optional)
                                   for n in notes)
        if not no_binding:
            scored['status'] = 'rubric_mismatch'
            scored['reasons'].append('unknown_does_not_erase_fabricated_or_wrong_units')
        elif review_reasons or not conservative_relation or not nonconflicting_notes:
            scored['status'] = 'manual_review'
            scored['reasons'].append('abstention_contains_unadjudicated_meaning')
        else:
            scored['status'] = 'allowed_abstention'
            scored['reasons'].append('source_allows_unknown; not_full_match')
        return scored
    if not intent_ok or not critical_ok:
        scored['status'] = 'rubric_mismatch'
    elif review_reasons:
        scored['status'] = 'manual_review'
    elif not (relation_ok and qualifier_ok and interpretation_ok):
        scored['status'] = 'rubric_mismatch'
    else:
        scored.update(status='full_rubric_match', fullRubricMatch=True)
    if not relation_ok:
        scored['reasons'].append('relation_outside_predeclared_equivalence')
    if not qualifier_ok:
        scored['reasons'].append('required_qualifier_scope_not_preserved')
    if not interpretation_ok:
        scored['reasons'].append('interpretation_handling_outside_rubric')
    return scored


def score_records(records: list[dict], schedule: list[dict], registry: dict,
                  run_id: str, evidence_kind: str) -> dict:
    """One input record per scheduled hash. Missing and failed records stay visible.

    This scores supplied records only. It neither calls a model nor authenticates
    their origin. Duplicate/foreign records reject the run instead of cherry-picking.
    """
    if not isinstance(run_id, str) or not run_id.strip():
        raise ValueError('run_id_required')
    if evidence_kind not in ('authored_scorer_check', 'external_provider_records'):
        raise ValueError('evidence_kind_required')
    allowed = {r['case']['payloadSha256'] for r in schedule}
    indexed = {}
    for record in records:
        if not isinstance(record, dict) or set(record) != {'payloadSha256', 'payload', 'provider'}:
            raise ValueError('record_contract_mismatch')
        sha = record['payloadSha256']
        if not isinstance(sha, str) or sha not in allowed:
            raise ValueError('record_outside_scheduled_rubric')
        if sha in indexed:
            raise ValueError('duplicate_attempt_in_single_pass')
        indexed[sha] = record
    results = []
    for entry in schedule:
        case = entry['case']
        record = indexed.get(case['payloadSha256'])
        if record is None:
            results.append({'payloadSha256': case['payloadSha256'],
                'fixtureRefs': deepcopy(case['fixtureRefs']), 'status': 'not_attempted',
                'fullRubricMatch': False, 'dispatchAllowed': False})
        else:
            results.append(score_candidate(case, record['payload'], record['provider'], registry))
    counts = Counter(r['status'] for r in results)
    tally = {name: counts[name] for name in OUTCOMES}
    full = tally['full_rubric_match']
    return {
        'evaluatorVersion': VERSION, 'rubricSha256': RUBRIC_SHA256,
        'runId': run_id, 'evidenceKind': evidence_kind,
        'recordProvenance': 'caller_supplied_not_independently_verified',
        'scheduledDistinctInputs': len(schedule), 'fixtureProvenanceRows': sum(len(r['case']['fixtureRefs']) for r in schedule),
        'suppliedAttemptRecords': len(records), 'statusCounts': tally,
        'fullRubricMatches': full,
        'scheduledInputMatchFraction': {'numerator': full, 'denominator': len(schedule)},
        'suppliedRecordMatchFraction': {'numerator': full, 'denominator': len(records)} if records else None,
        'modelAccuracy': None,
        'modelAccuracyNote': 'No accuracy is inferred from provenance-unverified records or authored checks; fractions describe only this bounded supplied-record rubric.',
        'modelCallsByThisEvaluator': 0, 'gameExecutions': 0,
        'results': results,
    }


def write_json(path: Path, value: Any) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + '\n')


def prepare(output_dir: Path, gold: dict, registry: dict, schedule: list[dict]) -> dict:
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / 'model-inputs.jsonl').write_text(''.join(
        adapter.canonical_json(entry['payload']) + '\n' for entry in schedule))
    write_json(output_dir / 'common-contract.json', adapter.common_contract(registry))
    write_json(output_dir / 'wire-schema.json', adapter.wire_schema(registry))
    write_json(output_dir / 'evaluator-index-private.json', [
        {'line': n + 1, 'payloadSha256': r['case']['payloadSha256'],
         'fixtureRefs': r['case']['fixtureRefs']}
        for n, r in enumerate(schedule)])
    summary = {'rubricSha256': RUBRIC_SHA256, 'fixtureRows': len(gold['rows']),
        'distinctPayloads': len(schedule), 'commonIntentCount': len(registry['speechIntents']),
        'modelInputFields': ['rawUtterance', 'context'], 'modelCalls': 0,
        'privateFilesMustNotBeSentToModel': ['evaluator-index-private.json', RUBRIC_PATH.name],
        'providerPromptTemplateStatus': 'not_bound; common contract and schema are not a rendered provider prompt',
        'files': {p.name: {'bytes': p.stat().st_size,
                  'sha256': hashlib.sha256(p.read_bytes()).hexdigest()}
                  for p in sorted(output_dir.iterdir()) if p.is_file()
                  and p.name in ('model-inputs.jsonl', 'common-contract.json',
                                 'wire-schema.json', 'evaluator-index-private.json')}}
    write_json(output_dir / 'preparation-summary.json', summary)
    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output-dir', type=Path, required=True)
    parser.add_argument('--records', type=Path)
    parser.add_argument('--run-id')
    parser.add_argument('--evidence-kind', choices=['authored_scorer_check', 'external_provider_records'])
    args = parser.parse_args()
    gold, registry, schedule = load_suite()
    summary = prepare(args.output_dir, gold, registry, schedule)
    if args.records:
        if not args.run_id or not args.evidence_kind:
            parser.error('--records requires --run-id and --evidence-kind')
        records = [adapter.strict_candidate_json(line) for line in args.records.read_text().splitlines() if line.strip()]
        report = score_records(records, schedule, registry, args.run_id, args.evidence_kind)
        write_json(args.output_dir / 'supplied-record-score.json', report)
        summary['scoredRecordCount'] = len(records)
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == '__main__':
    main()
