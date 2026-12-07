#!/usr/bin/env python3
"""Bounded H research checker. No game runtime, I/O service, or independent clock.

resolve_p4_interval accepts the parent's one declared integer-minute interval and
returns an uncommitted draft. The caller owns P1/P2/P3, P5/P6, and atomic P7.
Only the CLI writes a validation report. Importing this file performs no work.
"""
import argparse
from copy import deepcopy
import hashlib
import json
from pathlib import Path


class FixtureBoundaryError(ValueError):
    """The explicit research fixture lacks a selected input; not in-world failure."""


P = 'actor-slot.player'
NA = 'actor-slot.npc-A'
NB = 'actor-slot.npc-B'


def make_fixture(contract):
    """Create an isolated H comparison vector, never actual world objects."""
    if contract['restContract']['stages'][0]['durationMinutes'] != 1 or contract['restContract']['stages'][1]['durationMinutes'] != 1:
        raise FixtureBoundaryError('this bounded model supports the selected one-minute rest stages only')
    actors = {}
    for x in contract['needsComparison']['initialStates']:
        actors[x['actorAlias']] = {
            'needs': deepcopy(x['values']), 'alive': True, 'awake': True,
            'selfIntakeParticipationAvailable': True,
            'awakeLightRestParticipationAvailable': True,
        }
    lots = {}
    access = {a: set() for a in actors}
    for x in contract['intakeSources']:
        lot = x['lotAlias']
        active = x['activationUnchanged'] == 'fixed_material_allocation_candidate'
        lots[lot] = {
            'bodyAlias': x['bodyAlias'], 'configurationId': x['configurationId'],
            'sourceAlias': x['sourceAlias'], 'ownerAlias': x['ownerAlias'],
            'physicalParentAlias': x['physicalParentAliasUnchanged'],
            'fixedPlaceRole': 'H' if x['ownerAlias'] == 'owner-slot.H.shared' else 'C' if x['ownerAlias'] == 'owner-slot.C.stock' else 'PREPARATION' if x['ownerAlias'] == 'origin-slot.preparation.supply' else None,
            'unit': x['unit'], 'amount': x['initialAmount'],
            'initialAmount': x['initialAmount'], 'bodyMassG': x['bodyMassG'],
            'capacity': x['containerCapacityOrNominalAmount'],
            'active': active, 'purposeQualified': True,
            'functional': True, 'endpointAccessible': True,
            'endpointPosition': x['fixtureConditionCandidate']['endpointPosition'],
            'originSeal': x['fixtureConditionCandidate']['originSeal'],
            'consumedByActor': {a: 0 for a in actors},
            'otherPurposeConsumed': 0,
        }
        if active and x['ownerAlias'] in access:
            access[x['ownerAlias']].add(lot)
    # Explicit local H grants for this comparison only, not inferred ownership.
    access[P].add('H.water.shared.contents')
    access[NA].add('H.water.shared.contents')
    positions = {}
    for x in contract['restPositions']:
        positions[x['positionAlias']] = {
            'placeRole': x['placeRole'], 'ownerAlias': x['ownerAlias'],
            'matAlias': x['matAlias'], 'blanketAlias': x['blanketAlias'],
            'occupant': None, 'reservation': None,
            'fixturePredeployed': True, 'environmentAllowsRest': True,
            'functional': True, 'wetness': 'dry',
        }
    return {
        'researchRunAlias': contract['fixtureBoundary']['researchRunAlias'],
        'lastResolvedMinute': 0,
        'actors': actors, 'lots': lots, 'positions': positions,
        'lotDefinitionCandidates': {x['lotAlias']: {'configurationId': x['configurationId'], 'unit': x['unit']} for x in contract['intakeSources']},
        'positionDefinitionCandidates': [x['positionAlias'] for x in contract['restPositions']],
        'knownLotRefsByActor': {a: sorted(alias for alias, lot in lots.items() if lot['ownerAlias'] == a) for a in actors},
        'knownPositionRefsByActor': {a: [] for a in actors},
        'intakeAccess': {a: sorted(v) for a, v in access.items()},
        'restAccess': {P: ['H.rest.position.1'], NA: ['H.rest.position.1'], NB: ['R.rest.position.1']},
        'actorLocations': {P: 'H', NA: 'H', NB: 'G'},
        'knownRestrictions': {a: [] for a in actors},
        'jobs': {}, 'foreground': {}, 'requests': {},
        'effectKeys': [], 'resolvedIntervals': {}, 'nextAcceptedSequence': 1,
        'policy': {
            'intakeActionVersion': contract['intakeContract']['actionVersion'],
            'restActionVersion': contract['restContract']['actionVersion'],
            'intakeUnits': deepcopy(contract['intakeContract']['selectedUnits']),
            'restMin': contract['restContract']['minimumRequestedRestMinutes'],
            'restMax': contract['restContract']['maximumRequestedRestMinutes'],
            'restEntryMinutes': contract['restContract']['stages'][0]['durationMinutes'],
            'restPoints': -contract['restContract']['stages'][1]['needsEffectPoints'],
        },
    }


def _integer(value):
    return isinstance(value, int) and not isinstance(value, bool)


def _request_key(state, actor, request_id):
    return json.dumps([state['researchRunAlias'], actor, request_id], separators=(',', ':'))


def _own_receipt(state, job_id):
    j = state['jobs'][job_id]
    return {
        'jobId': job_id, 'actorAlias': j['actor'], 'status': j['status'],
        'elapsedAttemptMinutes': j['elapsedAttemptMinutes'],
        'committedAmount': j.get('committedAmount', 0),
        'committedRestMinutes': j.get('committedRestMinutes', 0),
        'remainingRequestedAmount': j.get('requestedAmount', 0) - j.get('committedAmount', 0),
        'remainingRestMinutes': j.get('requestedRestMinutes', 0) - j.get('committedRestMinutes', 0),
        'observedOutcome': j.get('observedOutcome'),
    }


def _admit(state, actor, request_id, payload):
    s = deepcopy(state)
    if actor not in s['actors'] or not isinstance(request_id, str) or not request_id:
        return s, {'status': 'rejected', 'reason': 'session_or_request_schema'}
    key = _request_key(s, actor, request_id)
    fingerprint = json.dumps(payload, sort_keys=True, separators=(',', ':'))
    if key in s['requests']:
        prior = s['requests'][key]
        if prior['fingerprint'] != fingerprint:
            return s, {'status': 'conflict', 'reason': 'request_payload_changed'}
        return s, _own_receipt(s, prior['jobId']) if prior.get('jobId') else deepcopy(prior['receipt'])
    if actor in s['foreground']:
        receipt = {'status': 'rejected', 'reason': 'one_foreground'}
        s['requests'][key] = {'fingerprint': fingerprint, 'receipt': receipt}
        return s, receipt
    kind = payload['kind']
    if kind == 'intake':
        if payload['lotAlias'] not in s['knownLotRefsByActor'][actor]:
            receipt = {'status': 'rejected', 'reason': 'own_known_reference_required'}
            s['requests'][key] = {'fingerprint': fingerprint, 'receipt': receipt}
            return s, receipt
        # Public definition is independent of the hidden current source record.
        lot = s['lotDefinitionCandidates'].get(payload['lotAlias'])
        q = payload['requestedAmount']
        unit = next((u for u in s['policy']['intakeUnits'] if lot and lot['configurationId'] in u['maximumRequestByConfiguration']), None)
        if not unit or not _integer(q) or q < unit['minimumRequest'] or q > unit['maximumRequestByConfiguration'][lot['configurationId']]:
            receipt = {'status': 'rejected', 'reason': 'quantity_unit_or_reference_schema'}
        elif payload['lotAlias'] in s['knownRestrictions'][actor]:
            receipt = {'status': 'rejected', 'reason': 'own_known_restriction'}
        else:
            receipt = None
    else:
        if payload['positionAlias'] not in s['knownPositionRefsByActor'][actor]:
            receipt = {'status': 'rejected', 'reason': 'own_known_reference_required'}
            s['requests'][key] = {'fingerprint': fingerprint, 'receipt': receipt}
            return s, receipt
        q = payload['requestedRestMinutes']
        if payload['positionAlias'] not in s['positionDefinitionCandidates'] or not _integer(q) or not s['policy']['restMin'] <= q <= s['policy']['restMax']:
            receipt = {'status': 'rejected', 'reason': 'rest_quantity_or_reference_schema'}
        else:
            receipt = None
    if receipt:
        s['requests'][key] = {'fingerprint': fingerprint, 'receipt': receipt}
        return s, receipt
    seq = s['nextAcceptedSequence']
    s['nextAcceptedSequence'] += 1
    job_id = f'H-job-{seq}'
    job = dict(payload, actor=actor, acceptedSequence=seq, status='running', elapsedAttemptMinutes=0, observedOutcome=None)
    if kind == 'intake':
        job.update(committedAmount=0, committedSliceOrdinal=0, unitPolicy=unit, stage='intake_slice')
    else:
        job.update(committedRestMinutes=0, stage='enter_position')
    s['jobs'][job_id] = job
    s['foreground'][actor] = job_id
    s['requests'][key] = {'fingerprint': fingerprint, 'jobId': job_id}
    return s, _own_receipt(s, job_id)


def admit_intake(state, actor_alias, request_id, lot_alias, requested_amount):
    """Trusted-fixture actor and already-known reference are prerequisites.

    This is a bounded request comparison, not a public session/authentication or
    complete own-known-reference adapter. It does not read hidden quality at P0.
    """
    return _admit(state, actor_alias, request_id, {'kind': 'intake', 'lotAlias': lot_alias, 'requestedAmount': requested_amount})


def admit_rest(state, actor_alias, request_id, position_alias, requested_rest_minutes):
    return _admit(state, actor_alias, request_id, {'kind': 'rest', 'positionAlias': position_alias, 'requestedRestMinutes': requested_rest_minutes})


def _release(state, job_id):
    j = state['jobs'][job_id]
    if state['foreground'].get(j['actor']) == job_id:
        del state['foreground'][j['actor']]
    if j['kind'] == 'rest':
        pos = state['positions'].get(j['positionAlias'])
        if pos is None:
            raise FixtureBoundaryError('missing mandatory position row; discard current interval draft')
        if pos['reservation'] == job_id:
            if pos['occupant'] == j['actor']:
                pos['occupant'] = None
            pos['reservation'] = None


def pause_or_cancel(state, actor_alias, job_id, cancel=False):
    s = deepcopy(state)
    j = s['jobs'].get(job_id)
    if not j or j['actor'] != actor_alias or j['status'] not in (['running', 'paused'] if cancel else ['running']):
        return s, {'status': 'rejected', 'reason': 'own_running_job_required'}
    j['status'] = 'cancelled' if cancel else 'paused'
    _release(s, job_id)
    return s, _own_receipt(s, job_id)


def resume_job(state, actor_alias, job_id, request_id):
    s = deepcopy(state)
    key = _request_key(s, actor_alias, request_id)
    fingerprint = json.dumps({'kind': 'resume', 'jobId': job_id}, sort_keys=True, separators=(',', ':'))
    if key in s['requests']:
        x = s['requests'][key]
        if x['fingerprint'] != fingerprint:
            return s, {'status': 'conflict'}
        return s, _own_receipt(s, x['jobId'])
    j = s['jobs'].get(job_id)
    if not j or j['actor'] != actor_alias or j['status'] != 'paused' or actor_alias in s['foreground']:
        return s, {'status': 'rejected', 'reason': 'own_paused_job_and_free_foreground_required'}
    j['status'] = 'running'
    j['observedOutcome'] = None
    j['acceptedSequence'] = s['nextAcceptedSequence']
    s['nextAcceptedSequence'] += 1
    if j['kind'] == 'rest':
        j['stage'] = 'enter_position'
    s['foreground'][actor_alias] = job_id
    s['requests'][key] = {'fingerprint': fingerprint, 'jobId': job_id}
    return s, _own_receipt(s, job_id)


def _bool_guard(value, label):
    if not isinstance(value, bool):
        raise FixtureBoundaryError(f'unwritten fixture guard: {label}')
    return value


def resolve_p4_interval(state, from_minute, to_minute, interrupted_actors=()):
    """Resolve one caller-owned interval; caller must atomically commit/discard draft.

    No clock advance is performed. lastResolvedMinute is a replay/order cursor.
    The report's activityByActor records the completed/attempted interval, not a
    new next-interval activity after P4 completion. It grants no radio reception.
    """
    if not _integer(from_minute) or not _integer(to_minute) or to_minute != from_minute + 1:
        raise FixtureBoundaryError('exact integer one-minute parent interval required')
    interval_key = f'{from_minute}:{to_minute}'
    s = deepcopy(state)
    if interval_key in s['resolvedIntervals']:
        prior = s['resolvedIntervals'][interval_key]
        return s, {'fromMinute': from_minute, 'toMinute': to_minute, 'intervalMinutes': 1, 'clockAdvancedByThisFunction': False, 'activityByActor': {}, 'effects': [], 'receipts': deepcopy(prior['receipts']), 'replayed': True, 'priorIntervalReceiptRef': interval_key}
    if s['lastResolvedMinute'] != from_minute:
        raise FixtureBoundaryError('parent interval does not follow comparison resolution cursor')
    report = {'fromMinute': from_minute, 'toMinute': to_minute, 'intervalMinutes': 1, 'clockAdvancedByThisFunction': False, 'activityByActor': {}, 'effects': [], 'receipts': [], 'replayed': False}
    jobs = sorted([(job_id, s['jobs'][job_id]) for job_id in s['foreground'].values()], key=lambda p: p[1]['acceptedSequence'])
    for job_id, j in jobs:
        actor = j['actor']
        body = s['actors'][actor]
        j['elapsedAttemptMinutes'] += 1
        kind = 'intake' if j['kind'] == 'intake' else j['stage']
        trace = {'kind': kind, 'placeRole': s['actorLocations'][actor], 'passiveRadioCompatibleCandidate': False, 'restMinuteCommitted': False}
        report['activityByActor'][actor] = trace
        if actor in interrupted_actors or not _bool_guard(body['alive'], f'{actor}.alive'):
            j['status'] = 'failed'
            j['observedOutcome'] = 'observed_interruption'
            _release(s, job_id)
            report['receipts'].append(_own_receipt(s, job_id))
            continue
        if j['kind'] == 'intake':
            lot = s['lots'].get(j['lotAlias'])
            if lot is None:
                raise FixtureBoundaryError('missing mandatory lot row; discard current interval draft')
            # Missing authored quality is a design boundary, never safe/unsafe.
            qualified = _bool_guard(lot['purposeQualified'], j['lotAlias'] + '.purposeQualified')
            q = min(j['unitPolicy']['maximumPerMinute'], j['requestedAmount'] - j['committedAmount'])
            source_place = lot['fixedPlaceRole'] or s['actorLocations'].get(lot['ownerAlias'])
            guards = [body['awake'], body['selfIntakeParticipationAvailable'], lot['active'], lot['functional'], lot['endpointAccessible'], qualified, j['lotAlias'] in s['intakeAccess'][actor], source_place == s['actorLocations'][actor], lot['amount'] >= q]
            for n, value in enumerate(guards):
                _bool_guard(value, f'intake.{n}')
            if not all(guards):
                j['status'] = 'failed'
                j['observedOutcome'] = 'purpose_not_completed'
                _release(s, job_id)
            else:
                ordinal = j['committedSliceOrdinal'] + 1
                effect_key = json.dumps([s['researchRunAlias'], job_id, s['policy']['intakeActionVersion'], j['lotAlias'], ordinal], separators=(',', ':'))
                if effect_key in s['effectKeys']:
                    raise FixtureBoundaryError('effect ledger conflicts with intake progress')
                field = j['unitPolicy']['needsField']
                before = body['needs'][field]
                lot['amount'] -= q
                lot['consumedByActor'][actor] += q
                body['needs'][field] = max(0, before - j['unitPolicy']['pointsPerQuantity'] * q)
                lot['endpointPosition'] = 'open' if lot['unit'] == 'g' else 'closed'
                if lot['originSeal'] == 'intact':
                    lot['originSeal'] = 'breached'
                j['committedAmount'] += q
                j['committedSliceOrdinal'] = ordinal
                s['effectKeys'].append(effect_key)
                report['effects'].append({'key': effect_key, 'actorAlias': actor, 'sourceAlias': lot['sourceAlias'], 'lotAlias': j['lotAlias'], 'quantity': q, 'unit': lot['unit'], 'needsField': field, 'needsBefore': before, 'needsAfter': body['needs'][field]})
                if j['committedAmount'] == j['requestedAmount']:
                    j['status'] = 'completed'
                    j['observedOutcome'] = 'requested_amount_completed'
                    _release(s, job_id)
        else:
            pos = s['positions'].get(j['positionAlias'])
            if pos is None:
                raise FixtureBoundaryError('missing mandatory position row; discard current interval draft')
            if pos['wetness'] != 'dry':
                raise FixtureBoundaryError('wet bedding effect is unselected outside the explicit dry fixture')
            guards = [body['awake'], body['awakeLightRestParticipationAvailable'], pos['fixturePredeployed'], pos['environmentAllowsRest'], pos['functional'], j['positionAlias'] in s['restAccess'][actor], s['actorLocations'][actor] == pos['placeRole']]
            for n, value in enumerate(guards):
                _bool_guard(value, f'rest.{n}')
            if j['stage'] == 'enter_position':
                guards.append(pos['occupant'] is None and pos['reservation'] is None)
            else:
                guards.append(pos['occupant'] == actor and pos['reservation'] == job_id)
            if not all(guards):
                j['status'] = 'failed'
                j['observedOutcome'] = 'purpose_not_completed'
                _release(s, job_id)
            elif j['stage'] == 'enter_position':
                pos['occupant'] = actor
                pos['reservation'] = job_id
                j['stage'] = 'awake_light_rest'
            else:
                ordinal = j['committedRestMinutes'] + 1
                effect_key = json.dumps([s['researchRunAlias'], job_id, s['policy']['restActionVersion'], j['positionAlias'], ordinal], separators=(',', ':'))
                if effect_key in s['effectKeys']:
                    raise FixtureBoundaryError('effect ledger conflicts with rest progress')
                before = body['needs']['shortTermFatigue']
                body['needs']['shortTermFatigue'] = max(0, before - s['policy']['restPoints'])
                j['committedRestMinutes'] += 1
                s['effectKeys'].append(effect_key)
                trace['passiveRadioCompatibleCandidate'] = True
                trace['restMinuteCommitted'] = True
                report['effects'].append({'key': effect_key, 'actorAlias': actor, 'positionAlias': j['positionAlias'], 'quantity': 1, 'unit': 'eligible_rest_minute', 'needsField': 'shortTermFatigue', 'needsBefore': before, 'needsAfter': body['needs']['shortTermFatigue']})
                if j['committedRestMinutes'] == j['requestedRestMinutes']:
                    j['status'] = 'completed'
                    j['observedOutcome'] = 'requested_awake_rest_completed'
                    _release(s, job_id)
        report['receipts'].append(_own_receipt(s, job_id))
    s['lastResolvedMinute'] = to_minute
    s['resolvedIntervals'][interval_key] = deepcopy(report)
    return s, report


def _pointer(doc, pointer):
    value = doc
    for part in pointer.split('/')[1:]:
        key = part.replace('~1', '/').replace('~0', '~')
        value = value[int(key)] if isinstance(value, list) else value[key]
    return value


def audit(contract, source_root=None):
    """Audit one subtree. Omitted pinned snapshot means source checks NOT run."""
    results = []
    def check(case, name, actual, expected):
        def compact(value):
            encoded = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()
            return value if len(encoded) <= 800 else {'sha256': hashlib.sha256(encoded).hexdigest(), 'serializedBytes': len(encoded), 'representation': 'large_comparison_value_digest'}
        results.append({'caseId': case, 'check': name, 'passed': actual == expected, 'actual': compact(actual), 'expected': compact(expected)})
    def steps(s, n, interruptions=None):
        reports = []
        for _ in range(n):
            start = s['lastResolvedMinute']
            s, r = resolve_p4_interval(s, start, start + 1, (interruptions or {}).get(start + 1, ()))
            reports.append(r)
        return s, reports
    def fixture_intake(s, actor, request_id, lot, q):
        # An explicit case precondition, not a knowledge/observation transition.
        s = deepcopy(s)
        if lot not in s['knownLotRefsByActor'][actor]:
            s['knownLotRefsByActor'][actor].append(lot)
        return admit_intake(s, actor, request_id, lot, q)
    def fixture_rest(s, actor, request_id, position, minutes):
        # Each rest comparison assumes this exact position reference already known.
        s = deepcopy(s)
        if position not in s['knownPositionRefsByActor'][actor]:
            s['knownPositionRefsByActor'][actor].append(position)
        return admit_rest(s, actor, request_id, position, minutes)
    def new_intake(q, lot='P.water.base.contents', actor=P):
        s, receipt = fixture_intake(make_fixture(contract), actor, 'request-1', lot, q)
        return s, receipt['jobId']
    def conserve(s, case):
        for alias, lot in s['lots'].items():
            check(case, alias + '.finite_balance', lot['amount'] + sum(lot['consumedByActor'].values()) + lot['otherPurposeConsumed'], lot['initialAmount'])
            check(case, alias + '.nonnegative', lot['amount'] >= 0, True)
        check(case, 'unique_effect_keys', len(s['effectKeys']), len(set(s['effectKeys'])))

    pins = {x['sourceId']: x for x in contract['sourcePins']}
    docs = {}
    if source_root is not None:
        source_root = Path(source_root)
        for key, x in pins.items():
            raw = (source_root / x['path']).read_bytes()
            check('S01', key + '.sha256', hashlib.sha256(raw).hexdigest(), x['sha256'])
            check('S01', key + '.git_blob', hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest(), x['blob'])
            check('S01', key + '.bytes', len(raw), x['bytes'])
            if x['path'].endswith('.json'):
                docs[key] = json.loads(raw)
    def visit(node):
        if isinstance(node, dict):
            if 'sourceId' in node and 'jsonPointer' in node:
                try:
                    _pointer(docs[node['sourceId']], node['jsonPointer'])
                    ok = True
                except (KeyError, IndexError, ValueError):
                    ok = False
                check('S02', node['sourceId'] + ':' + node['jsonPointer'], ok, True)
            for v in node.values():
                visit(v)
        elif isinstance(node, list):
            for v in node:
                visit(v)
    if source_root is not None:
        visit(contract)
    for key in ['approved', 'enabled', 'spawnEnabled', 'executionAllowed', 'actualSourceVerified', 'actualPlaceVerified', 'actualFitVerified', 'actualOwnershipOrAccessAdmitted', 'actualRunFactoryAdmissionAllowed', 'productRuntimeImplemented']:
        check('S03', key, contract[key], False)
    check('S03', 'legacy_unchanged', contract['preservation']['legacyGaugesModified'], False)
    check('S03', 'source_22_configurations', contract['preservation']['sourceConfigurationCount'], 22)
    check('S03', 'no_material_addition', contract['preservation']['thisOverlayAddedPhysicalBodies'], 0)
    check('S03', 'base_NPC_B_location_G', make_fixture(contract)['actorLocations'][NB], 'G')
    if source_root is not None:
        manifest = docs['manifest']['manifestInputs']
        source_units = {x['unitAlias']: x for x in manifest['mainMaterialUnits']}
        for x in contract['intakeSources']:
            old = source_units[x['bodyAlias']]
            for new, orig in [('configurationId', 'configurationId'), ('sourceAlias', 'sourceAlias'), ('bodyMassG', 'bodyMassG'), ('ownerAlias', 'ownerAlias'), ('physicalParentAliasUnchanged', 'physicalParentAlias')]:
                check('S04', x['bodyAlias'] + '.' + new, x[new], old[orig])
            check('S04', x['bodyAlias'] + '.amount', x['initialAmount'], old['foodContentG'] if x['unit'] == 'g' else old['waterContentMl'])
    check('S04', 'water_all_origins_preserved', sum(x['initialAmount'] for x in contract['intakeSources'] if x['unit'] == 'mL'), 3000)
    check('S04', 'food_all_origins_preserved', sum(x['initialAmount'] for x in contract['intakeSources'] if x['unit'] == 'g'), 1120)
    check('S04', 'distinct_bedding_sources', len({x[k] for x in contract['restPositions'] for k in ['matAlias', 'blanketAlias']}), 4)
    check('S04', 'position_capacity_1_each', [x['selectedPositionCapacity'] for x in contract['restPositions']], [1, 1])
    check('S04', 'no_facility_capacity_inference', [x['wholeFacilityCapacity'] for x in contract['restPositions']], [None, None])

    s, job = new_intake(250)
    before_others = deepcopy({a: s['actors'][a]['needs'] for a in [NA, NB]})
    s, reports = steps(s, 3)
    check('I01', '100_100_50', [r['effects'][0]['quantity'] for r in reports], [100, 100, 50])
    check('I01', '250_remains', s['lots']['P.water.base.contents']['amount'], 250)
    check('I01', 'own_water_only', s['actors'][P]['needs'], {'waterNeed': 150, 'mealNeed': 420, 'shortTermFatigue': 300})
    check('I01', 'other_actors_unchanged', {a: s['actors'][a]['needs'] for a in [NA, NB]}, before_others)
    check('I01', 'one_world_3_minutes', s['lastResolvedMinute'], 3)
    check('I01', 'water_origin_breached', s['lots']['P.water.base.contents']['originSeal'], 'breached')
    check('I01', 'same_shell_mass', s['lots']['P.water.base.contents']['bodyMassG'], 20)
    conserve(s, 'I01')

    s, _ = new_intake(141, 'P.food.base.contents')
    s, reports = steps(s, 3)
    check('I02', '70_70_1', [r['effects'][0]['quantity'] for r in reports], [70, 70, 1])
    check('I02', 'food_remains_139g', s['lots']['P.food.base.contents']['amount'], 139)
    check('I02', 'meal_only_138', s['actors'][P]['needs'], {'waterNeed': 400, 'mealNeed': 138, 'shortTermFatigue': 300})
    check('I02', 'one_way_open', s['lots']['P.food.base.contents']['endpointPosition'], 'open')

    s, _ = new_intake(500)
    s, _ = steps(s, 5)
    check('I03', 'clamp_does_not_reduce_consumption', (s['actors'][P]['needs']['waterNeed'], s['lots']['P.water.base.contents']['amount'], s['lots']['P.water.base.contents']['consumedByActor'][P]), (0, 0, 500))
    check('I03', 'empty_body_retained', s['lots']['P.water.base.contents']['bodyAlias'], 'P.water.base')
    s, _ = new_intake(280, 'P.food.base.contents')
    s, _ = steps(s, 4)
    check('I03', 'food_clamp_no_refund', (s['actors'][P]['needs']['mealNeed'], s['lots']['P.food.base.contents']['amount'], s['lots']['P.food.base.contents']['bodyMassG']), (0, 0, 20))

    s, job = new_intake(250)
    s, _ = steps(s, 1)
    s, _ = pause_or_cancel(s, P, job)
    check('I04', 'pause_preserves_100', (s['lastResolvedMinute'], s['jobs'][job]['committedAmount'], s['lots']['P.water.base.contents']['amount']), (1, 100, 400))
    s, _ = resume_job(s, P, job, 'resume-1')
    s, _ = steps(s, 2)
    check('I04', 'resume_no_duplicate', (s['jobs'][job]['committedAmount'], s['actors'][P]['needs']['waterNeed'], len(s['effectKeys'])), (250, 150, 3))

    s, job = new_intake(141, 'P.food.base.contents')
    s, _ = steps(s, 2)
    s, _ = pause_or_cancel(s, P, job, cancel=True)
    check('I05', 'cancel_preserves_140', (s['jobs'][job]['status'], s['jobs'][job]['committedAmount'], s['lots']['P.food.base.contents']['amount'], s['lots']['P.food.base.contents']['endpointPosition']), ('cancelled', 140, 140, 'open'))
    s2, receipt = resume_job(s, P, job, 'resume-cancelled')
    check('I05', 'cancelled_not_resumable', receipt['status'], 'rejected')
    check('I05', 'rejection_no_time', s2['lastResolvedMinute'], 2)

    s, job = new_intake(250)
    s, _ = steps(s, 2, {2: [P]})
    check('I06', 'P3_stops_current_slice', (s['lastResolvedMinute'], s['jobs'][job]['committedAmount'], s['actors'][P]['needs']['waterNeed']), (2, 100, 300))
    check('I06', 'prior_opening_retained', s['lots']['P.water.base.contents']['originSeal'], 'breached')

    s, job = new_intake(250)
    s, _ = steps(s, 1)
    checkpoint = deepcopy(s)
    draft, _ = resolve_p4_interval(s, 1, 2)
    check('I07', 'draft_does_not_mutate_checkpoint', s, checkpoint)
    check('I07', 'draft_has_second_slice', draft['jobs'][job]['committedAmount'], 200)
    retry, _ = resolve_p4_interval(checkpoint, 1, 2)
    check('I07', 'discard_then_retry_same_draft', retry, draft)
    replay, report = resolve_p4_interval(draft, 1, 2)
    check('I07', 'same_interval_no_duplicate', replay, draft)
    check('I07', 'same_interval_replayed', report['replayed'], True)
    check('I07', 'replay_emits_no_new_effect_or_activity', (report['effects'], report['activityByActor']), ([], {}))

    s = make_fixture(contract)
    s, rp = fixture_intake(s, P, 'P-shared', 'H.water.shared.contents', 300)
    s, rn = fixture_intake(s, NA, 'NA-shared', 'H.water.shared.contents', 300)
    s, _ = steps(s, 3)
    lot = s['lots']['H.water.shared.contents']
    check('I08', 'same_lot_finite_competition', (lot['amount'], lot['consumedByActor'][P], lot['consumedByActor'][NA]), (0, 300, 200))
    check('I08', 'stable_first_completes_second_fails', (s['jobs'][rp['jobId']]['status'], s['jobs'][rn['jobId']]['status']), ('completed', 'failed'))
    check('I08', 'same_3_minutes_for_two_actors', s['lastResolvedMinute'], 3)
    check('I08', 'no_shared_needs_state', (s['actors'][P]['needs']['waterNeed'], s['actors'][NA]['needs']['waterNeed']), (100, 300))
    conserve(s, 'I08')

    s, job = new_intake(250)
    s, _ = steps(s, 1)
    # Authored earlier finite use by another purpose: 320, no free disappearance.
    lot = s['lots']['P.water.base.contents']
    lot['amount'] -= 320
    lot['otherPurposeConsumed'] += 320
    s, _ = steps(s, 1)
    check('I09', '80_does_not_shrink_100_slice', (s['lots']['P.water.base.contents']['amount'], s['jobs'][job]['committedAmount'], s['jobs'][job]['status']), (80, 100, 'failed'))
    check('I09', 'failed_attempt_time_remains', s['lastResolvedMinute'], 2)
    s, _ = fixture_intake(s, P, 'new-80', 'P.water.base.contents', 80)
    s, _ = steps(s, 1)
    check('I09', 'explicit_new_80_allowed', (s['lots']['P.water.base.contents']['amount'], s['actors'][P]['needs']['waterNeed']), (0, 220))
    conserve(s, 'I09')

    s, job = new_intake(150)
    s, _ = steps(s, 2)
    old = deepcopy(s)
    s2, receipt = fixture_intake(s, P, 'request-1', 'P.water.base.contents', 150)
    check('I10', 'retry_current_receipt', (receipt['status'], receipt['committedAmount']), ('completed', 150))
    check('I10', 'retry_no_state_mutation', s2, old)
    s2, receipt = fixture_intake(s, P, 'request-1', 'P.water.base.contents', 151)
    check('I10', 'same_key_new_payload_conflict', receipt['status'], 'conflict')
    check('I10', 'conflict_zero_time', s2['lastResolvedMinute'], 2)

    for q in [0, -1, 1.5, 501, True]:
        s, r = fixture_intake(make_fixture(contract), P, 'bad-' + str(q), 'P.water.base.contents', q)
        check('I11', 'invalid_amount_' + str(q), (r['status'], s['lastResolvedMinute'], len(s['effectKeys'])), ('rejected', 0, 0))
    s, _ = new_intake(100)
    s2, r = fixture_rest(s, P, 'second-foreground', 'H.rest.position.1', 1)
    check('I11', 'one_foreground', (r['status'], len(s2['foreground'])), ('rejected', 1))

    a = make_fixture(contract)
    b = deepcopy(a)
    b['lots']['P.water.base.contents']['purposeQualified'] = False
    a, ar = fixture_intake(a, P, 'unknown-quality', 'P.water.base.contents', 100)
    b, br = fixture_intake(b, P, 'unknown-quality', 'P.water.base.contents', 100)
    check('I12', 'hidden_quality_same_public_admission', ar, br)
    b, rr = steps(b, 1)
    check('I12', 'false_guard_no_debit_or_need', (b['lots']['P.water.base.contents']['amount'], b['actors'][P]['needs']['waterNeed']), (500, 400))
    check('I12', 'no_hidden_quality_in_receipt', rr[0]['receipts'][0]['observedOutcome'], 'purpose_not_completed')
    s, j = new_intake(150)
    s, _ = steps(s, 1)
    s['lots']['P.water.base.contents']['purposeQualified'] = False
    s, _ = steps(s, 1)
    check('I12', 'later_guard_failure_preserves_prior_slice', (s['jobs'][j]['committedAmount'], s['lots']['P.water.base.contents']['amount'], s['actors'][P]['needs']['waterNeed']), (100, 400, 300))
    s, _ = new_intake(100)
    s['lots']['P.water.base.contents']['purposeQualified'] = None
    try:
        resolve_p4_interval(s, 0, 1)
        boundary = False
    except FixtureBoundaryError:
        boundary = True
    check('I12', 'unwritten_qualification_not_safe_or_unsafe', boundary, True)

    s = make_fixture(contract)
    s, r = fixture_intake(s, P, 'empty750', 'PREP.bottle.750.1.contents', 100)
    s, _ = steps(s, 1)
    check('I13', 'unbought_empty750_no_refill', (s['lots']['PREP.bottle.750.1.contents']['amount'], s['jobs'][r['jobId']]['committedAmount']), (0, 0))
    s = make_fixture(contract)
    s, r = fixture_intake(s, P, 'npc-owned', 'NA.water.base.contents', 100)
    s, _ = steps(s, 1)
    check('I13', 'npc_source_not_player_free_clone', (s['lots']['NA.water.base.contents']['amount'], s['actors'][P]['needs']['waterNeed'], s['jobs'][r['jobId']]['status']), (500, 400, 'failed'))
    s = make_fixture(contract)
    s['actorLocations'][P] = 'R'
    s, r = fixture_intake(s, P, 'remote-shared-water', 'H.water.shared.contents', 100)
    s, _ = steps(s, 1)
    check('I13', 'shared_permission_not_remote_access', (s['lots']['H.water.shared.contents']['amount'], s['jobs'][r['jobId']]['status']), (500, 'failed'))

    s = make_fixture(contract)
    # Explicit handoff from the existing wash4min/100mL fixture, not new inflow.
    s['lastResolvedMinute'] = 4
    s['lots']['P.water.base.contents']['amount'] = 400
    s['lots']['P.water.base.contents']['otherPurposeConsumed'] = 100
    s, r = fixture_intake(s, P, 'after-hygiene', 'P.water.base.contents', 450)
    s, _ = steps(s, 5)
    check('I14', 'same_water_after_hygiene', (s['lastResolvedMinute'], s['jobs'][r['jobId']]['committedAmount'], s['jobs'][r['jobId']]['status'], s['lots']['P.water.base.contents']['amount']), (9, 400, 'failed', 0))
    check('I14', 'hygiene_not_water_need_effect', s['actors'][P]['needs']['waterNeed'], 0)
    conserve(s, 'I14')

    s, r = fixture_rest(make_fixture(contract), P, 'rest20', 'H.rest.position.1', 20)
    s, reports = steps(s, 21)
    check('R01', 'entry_plus_20_actual_minutes', (s['lastResolvedMinute'], s['jobs'][r['jobId']]['committedRestMinutes'], s['actors'][P]['needs']['shortTermFatigue']), (21, 20, 200))
    check('R01', 'entry_no_rest_or_passive', reports[0]['activityByActor'][P], {'kind': 'enter_position', 'placeRole': 'H', 'passiveRadioCompatibleCandidate': False, 'restMinuteCommitted': False})
    check('R01', 'last_completed_interval_still_rest_trace', reports[-1]['activityByActor'][P]['passiveRadioCompatibleCandidate'], True)
    check('R01', 'completion_releases_position', (s['positions']['H.rest.position.1']['occupant'], s['positions']['H.rest.position.1']['reservation']), (None, None))
    check('R01', 'rest_no_food_water_effect', (s['actors'][P]['needs']['waterNeed'], s['actors'][P]['needs']['mealNeed']), (400, 420))

    s = make_fixture(contract)
    s, rp = fixture_rest(s, P, 'P-rest', 'H.rest.position.1', 2)
    s, rn = fixture_rest(s, NA, 'NA-rest', 'H.rest.position.1', 2)
    s, _ = steps(s, 1)
    check('R02', 'stable_one_position_claim', (s['positions']['H.rest.position.1']['occupant'], s['jobs'][rn['jobId']]['status']), (P, 'failed'))
    check('R02', 'entry_needs_unchanged', (s['actors'][P]['needs']['shortTermFatigue'], s['actors'][NA]['needs']['shortTermFatigue']), (300, 400))
    s, _ = steps(s, 2)
    check('R02', 'only_actual_occupant_rest_effect', (s['actors'][P]['needs']['shortTermFatigue'], s['actors'][NA]['needs']['shortTermFatigue']), (290, 400))

    s = make_fixture(contract)
    # Separate R03 H comparison: already at R; no movement/action is executed.
    s['actorLocations'][NB] = 'R'
    s, _ = fixture_rest(s, P, 'P-H', 'H.rest.position.1', 1)
    s, _ = fixture_rest(s, NB, 'NB-R', 'R.rest.position.1', 1)
    s, _ = steps(s, 2)
    check('R03', 'distinct_positions_one_2min_clock', (s['lastResolvedMinute'], s['actors'][P]['needs']['shortTermFatigue'], s['actors'][NB]['needs']['shortTermFatigue']), (2, 295, 195))

    s, rp = fixture_rest(make_fixture(contract), P, 'rest3', 'H.rest.position.1', 3)
    s, _ = steps(s, 2)
    s, _ = pause_or_cancel(s, P, rp['jobId'])
    check('R04', 'pause_frees_position_keeps_one_minute', (s['positions']['H.rest.position.1']['occupant'], s['jobs'][rp['jobId']]['committedRestMinutes'], s['actors'][P]['needs']['shortTermFatigue']), (None, 1, 295))
    s, _ = resume_job(s, P, rp['jobId'], 'resume-rest')
    s, reports = steps(s, 3)
    check('R04', 'resume_entry_then_remaining', (s['lastResolvedMinute'], s['jobs'][rp['jobId']]['committedRestMinutes'], s['actors'][P]['needs']['shortTermFatigue']), (5, 3, 285))
    check('R04', 'resume_entry_no_passive', reports[0]['activityByActor'][P]['passiveRadioCompatibleCandidate'], False)
    s, rp = fixture_rest(make_fixture(contract), P, 'rest-paused-cancel', 'H.rest.position.1', 2)
    s, _ = steps(s, 1)
    s, _ = pause_or_cancel(s, P, rp['jobId'])
    s, rn = fixture_rest(s, NA, 'rest-new-occupant', 'H.rest.position.1', 1)
    s, _ = steps(s, 1)
    s, _ = pause_or_cancel(s, P, rp['jobId'], cancel=True)
    check('R04', 'cancel_old_paused_job_keeps_new_occupant', (s['positions']['H.rest.position.1']['occupant'], s['positions']['H.rest.position.1']['reservation']), (NA, rn['jobId']))

    s, rp = fixture_rest(make_fixture(contract), P, 'interrupt-rest', 'H.rest.position.1', 3)
    s, reports = steps(s, 3, {3: [P]})
    check('R05', 'P3_rest_interrupt_preserves_only_prior', (s['actors'][P]['needs']['shortTermFatigue'], s['jobs'][rp['jobId']]['committedRestMinutes']), (295, 1))
    check('R05', 'interrupted_minute_no_passive_candidate', reports[-1]['activityByActor'][P]['passiveRadioCompatibleCandidate'], False)
    check('R05', 'interrupt_releases_position', s['positions']['H.rest.position.1']['occupant'], None)

    s = make_fixture(contract)
    s['actors'][P]['needs']['shortTermFatigue'] = 2
    s, r = fixture_rest(s, P, 'clamp-rest', 'H.rest.position.1', 2)
    s, _ = steps(s, 3)
    check('R06', 'rest_clamp_no_auto_stop', (s['actors'][P]['needs']['shortTermFatigue'], s['jobs'][r['jobId']]['committedRestMinutes']), (0, 2))
    check('R06', 'bedding_identity_stays_distinct', (s['positions']['H.rest.position.1']['matAlias'], s['positions']['R.rest.position.1']['matAlias']), ('H.mat.shared', 'R.mat.shared'))

    for label, mutate in [('missing_deployment', lambda s: s['positions']['H.rest.position.1'].update(fixturePredeployed=False)), ('different_place', lambda s: s['actorLocations'].update({P: 'R'})), ('asleep', lambda s: s['actors'][P].update(awake=False)), ('no_permission', lambda s: s['restAccess'].update({P: []}))]:
        s = make_fixture(contract)
        mutate(s)
        s, r = fixture_rest(s, P, label, 'H.rest.position.1', 1)
        s, _ = steps(s, 1)
        check('R07', label + '_no_rest_effect', (s['jobs'][r['jobId']]['status'], s['actors'][P]['needs']['shortTermFatigue'], s['positions']['H.rest.position.1']['occupant']), ('failed', 300, None))
    s, _ = fixture_rest(make_fixture(contract), P, 'wet-unselected', 'H.rest.position.1', 1)
    s['positions']['H.rest.position.1']['wetness'] = 'wet'
    try:
        resolve_p4_interval(s, 0, 1)
        wet_unselected = False
    except FixtureBoundaryError:
        wet_unselected = True
    check('R07', 'wet_effect_not_silently_zero_or_ban', wet_unselected, True)

    s, _ = new_intake(150)
    s, _ = steps(s, 2)
    check('C01', 'deadline_endpoint_P4_completion_allowed', s['actors'][P]['needs']['waterNeed'], 250)
    # P5/P6 deliberately outside this fragment; caller must skip them at terminal.
    s = make_fixture(contract)
    before = deepcopy(s)
    s, _ = steps(s, 1)
    check('C02', 'idle_not_automatic_intake_or_rest', (s['actors'], s['lots'], s['positions']), (before['actors'], before['lots'], before['positions']))
    try:
        resolve_p4_interval(s, 1, 1.5)
        rejected_fraction = False
    except FixtureBoundaryError:
        rejected_fraction = True
    check('C02', 'fractional_minute_not_silently_rounded', rejected_fraction, True)

    a = make_fixture(contract)
    b = deepcopy(a)
    del b['lots']['H.water.shared.contents']
    a, ar = admit_intake(a, P, 'unknown-shared-ref', 'H.water.shared.contents', 100)
    b, br = admit_intake(b, P, 'unknown-shared-ref', 'H.water.shared.contents', 100)
    check('C03', 'unknown_ref_same_public_result_if_actual_source_changes', ar, br)
    check('C03', 'unknown_ref_rejected_without_time', (ar['status'], a['lastResolvedMinute'], b['lastResolvedMinute']), ('rejected', 0, 0))
    a = make_fixture(contract)
    b = deepcopy(a)
    del b['lots']['H.water.shared.contents']
    # Same explicitly known old reference and same public definition in both.
    a['knownLotRefsByActor'][P].append('H.water.shared.contents')
    b['knownLotRefsByActor'][P].append('H.water.shared.contents')
    a, ar = admit_intake(a, P, 'known-stale-ref', 'H.water.shared.contents', 100)
    b, br = admit_intake(b, P, 'known-stale-ref', 'H.water.shared.contents', 100)
    check('C03', 'known_ref_same_admission_if_current_source_absent', ar, br)
    checkpoint = deepcopy(b)
    try:
        resolve_p4_interval(b, 0, 1)
        missing_lot_integrity_error = False
    except FixtureBoundaryError:
        missing_lot_integrity_error = True
    check('C03', 'known_missing_source_is_integrity_error', missing_lot_integrity_error, True)
    check('C03', 'missing_source_does_not_commit_time_or_game_failure', b, checkpoint)
    a = make_fixture(contract)
    b = deepcopy(a)
    del b['positions']['H.rest.position.1']
    a['knownPositionRefsByActor'][P].append('H.rest.position.1')
    b['knownPositionRefsByActor'][P].append('H.rest.position.1')
    a, ar = admit_rest(a, P, 'known-position-missing-row', 'H.rest.position.1', 1)
    b, br = admit_rest(b, P, 'known-position-missing-row', 'H.rest.position.1', 1)
    check('C03', 'known_position_same_P0_if_actual_row_missing', ar, br)
    checkpoint = deepcopy(b)
    try:
        resolve_p4_interval(b, 0, 1)
        missing_position_integrity_error = False
    except FixtureBoundaryError:
        missing_position_integrity_error = True
    check('C03', 'missing_position_is_integrity_error', missing_position_integrity_error, True)
    check('C03', 'missing_position_checkpoint_unchanged', b, checkpoint)
    s = make_fixture(contract)
    s, _ = fixture_intake(s, P, 'first-valid-slice', 'P.water.base.contents', 100)
    s, _ = fixture_rest(s, NA, 'second-missing-position', 'H.rest.position.1', 1)
    del s['positions']['H.rest.position.1']
    checkpoint = deepcopy(s)
    try:
        resolve_p4_interval(s, 0, 1)
        later_integrity_error = False
    except FixtureBoundaryError:
        later_integrity_error = True
    check('C03', 'later_actor_integrity_error_aborts_whole_P4_draft', later_integrity_error, True)
    check('C03', 'earlier_actor_same_interval_slice_not_committed', (s, s['lots']['P.water.base.contents']['amount']), (checkpoint, 500))

    return {
        'status': 'passed' if all(x['passed'] for x in results) else 'failed',
        'kind': 'bounded_H_source_and_transition_verification',
        'basisCommit': contract['basisCommit'],
        'caseCount': len({x['caseId'] for x in results}),
        'checkCount': len(results), 'passed': sum(x['passed'] for x in results),
        'failed': sum(not x['passed'] for x in results),
        'sourceVerificationStatus': 'checked_against_supplied_pinned_snapshot' if source_root is not None else 'not_run_source_snapshot_not_supplied',
        'sourcePinsVerified': source_root is not None and all(x['passed'] for x in results if x['caseId'] in ['S01', 'S02']),
        'runtimeGameplayExecuted': False, 'actualWorldObjectsCreated': 0,
        'actualRunFactoryAdmissionVerified': False,
        'clockAdvancedByThisFunction': False,
        'publicAdmissionImplemented': False,
        'limits': ['independent H purpose arithmetic only', 'trusted fixture actors and already-known references are prerequisites; complete public session/auth/own-knownrefs admission is not implemented', 'actual quality/decay/full physiology/deployment/access remain unwritten or unbound', 'device P5/P6 and terminal skipping require root same-clock composition', 'no product runtime or general simulator'],
        'results': results,
    }


def main():
    here = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, default=here / 'behavior-intake-rest-inputs.json')
    parser.add_argument('--pointer', default='', help='JSON pointer to the intakeRestInputs subtree, or empty for standalone fragment')
    parser.add_argument('--source-root', type=Path, default=None, help='Exact pinned source snapshot; omitted means source checks not run')
    parser.add_argument('--output', '--report', dest='output', type=Path, default=here / 'behavior-intake-rest-validation.json')
    args = parser.parse_args()
    root = json.loads(args.input.read_text())
    contract = _pointer(root, args.pointer) if args.pointer else root
    report = audit(contract, args.source_root)
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({k: v for k, v in report.items() if k != 'results'}, ensure_ascii=False))
    if report['failed']:
        print(json.dumps([x for x in report['results'] if not x['passed']], ensure_ascii=False, indent=2))
        raise SystemExit(1)


if __name__ == '__main__':
    main()
