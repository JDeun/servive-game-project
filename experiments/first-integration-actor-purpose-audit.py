#!/usr/bin/env python3
"""Read-only H contract comparison; no product runtime, network, or world writes.

The coordinator below is a bounded research harness. It combines uncommitted
P4/P5 comparison drafts, not real engine services or a durable transaction.
"""
import argparse
from copy import deepcopy
import hashlib
import importlib.util
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
P, NA, NB = 'actor-slot.player', 'actor-slot.npc-A', 'actor-slot.npc-B'
ACTORS = [P, NA, NB]


def module(name, repository_name, scratch_name):
    path = HERE / repository_name
    if not path.exists():
        path = HERE / scratch_name
    spec = importlib.util.spec_from_file_location(name, path)
    value = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(value)
    return value


INTAKE = module('fi_intake_review', 'first-integration-intake-rest-audit.py', 'behavior-intake-rest-audit.py')
DEVICE = module('fi_device_review', 'first-integration-device-observation-audit.py', 'behavior-device-observation-audit.py')


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False,
                                     separators=(',', ':')).encode()).hexdigest()


def git_blob(raw):
    return hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest()


def pointer(value, path):
    for part in path.split('/')[1:]:
        part = part.replace('~1', '/').replace('~0', '~')
        value = value[int(part)] if isinstance(value, list) else value[part]
    return value


def walk(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from walk(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk(child)


def fixture(bundle):
    purposes = INTAKE.make_fixture(bundle['intakeRestInputs'])
    actor_inputs = bundle['actorInputs']
    authored = [actor_inputs['playerSupplement']] + actor_inputs['npcActorCandidates']
    for row in authored:
        purposes['actors'][row['actorAlias']].update(row['bodyInitialState']['values'])
    # Original manifest placement is preserved. R scenarios explicitly change a
    # comparison precondition; this harness does not perform movement for free.
    purposes['actorLocations'] = {P: 'H', NA: 'H', NB: 'G'}
    listener = bundle['singleClockIntegration']['fixtureDefaults']['positiveListenerSettings']
    return {'clockMinute': 0, 'terminal': False, 'purposes': purposes,
            'devices': DEVICE.fixture_state(bundle['deviceObservationInputs']),
            'attentionCommitmentsH': {a: {'listen': listener['explicitListenIntent'],
                                         'receive': listener['attentionAllowsReception'],
                                         'inspect': listener['attentionAllowsInspection']} for a in ACTORS},
            'journal': {}}


def admit_intake(state, actor, request_id, lot, quantity):
    result = deepcopy(state)
    existing_key = INTAKE._request_key(state['purposes'], actor, request_id)
    if state['terminal'] and existing_key not in state['purposes']['requests']:
        return result, {'status': 'terminal'}
    result['purposes'], receipt = INTAKE.admit_intake(state['purposes'], actor, request_id, lot, quantity)
    return result, receipt


def admit_rest(state, actor, request_id, position, minutes):
    result = deepcopy(state)
    existing_key = INTAKE._request_key(state['purposes'], actor, request_id)
    if state['terminal'] and existing_key not in state['purposes']['requests']:
        return result, {'status': 'terminal'}
    result['purposes'], receipt = INTAKE.admit_rest(state['purposes'], actor, request_id, position, minutes)
    return result, receipt


def already_knows_position(state, actor, position):
    """Explicit scenario premise, not a performed observation or permission."""
    known = state['purposes']['knownPositionRefsByActor'][actor]
    if position not in known:
        known.append(position)


def already_knows_lot(state, actor, lot):
    known = state['purposes']['knownLotRefsByActor'][actor]
    if lot not in known:
        known.append(lot)


def zero_result(status):
    return {'status': status, 'elapsedMinutesDelta': 0,
            'newIntakeOrRestEffects': [], 'newDeviceCost': {'radio': 0, 'lamp': 0},
            'newObservationRefs': {a: [] for a in ACTORS}}


def advance(state, bundle, request, fail_at=None):
    """Compare one interval with one P7 commit/discard boundary.

    request contains explicit H external events, prior device commitments and
    private attention settings. It is not a product request DTO or session API.
    fail_at is external fault injection, not part of the retry fingerprint.
    """
    start, end = request.get('fromMinute'), request.get('toMinute')
    if type(start) is not int or type(end) is not int or start < 0 or end != start + 1:
        return deepcopy(state), zero_result('invalid_interval')
    key, fingerprint = f'{start}:{end}', digest(request)
    if key in state['journal']:
        previous = state['journal'][key]
        out = zero_result('replayed' if previous['fingerprint'] == fingerprint else 'interval_conflict')
        if out['status'] == 'replayed':
            out['priorCommittedOutcome'] = deepcopy(previous['result'])
        return deepcopy(state), out
    if state['terminal']:
        return deepcopy(state), zero_result('terminal')
    if start != state['clockMinute']:
        return deepcopy(state), zero_result('out_of_order')
    draft = deepcopy(state)
    interrupted = set(request.get('interruptedActors', []))
    deaths = set(request.get('deathActors', []))
    if not interrupted.union(deaths).issubset(ACTORS):
        return deepcopy(state), zero_result('invalid_actor_event')
    interrupted.update(deaths)
    for actor in deaths:
        draft['purposes']['actors'][actor]['alive'] = False
    terminal = bool(request.get('deadlineAtEndpoint', False) or P in deaths)
    try:
        purposes, purpose_result = INTAKE.resolve_p4_interval(
            draft['purposes'], start, end, interrupted_actors=tuple(sorted(interrupted)))
        if fail_at == 'after_p4':
            raise ValueError('injected P4 draft failure')
        device_fragment = bundle['deviceObservationInputs']
        attention = request.get('attention', {})
        patch = {}
        for actor in ACTORS:
            body = purposes['actors'][actor]
            settings = {**draft['attentionCommitmentsH'][actor], **attention.get(actor, {})}
            trace = purpose_result['activityByActor'].get(actor)
            activity = trace['kind'] if trace else 'awake_wait'
            if trace and activity == 'awake_light_rest' and not trace['passiveRadioCompatibleCandidate']:
                activity = 'rest_not_settled'
            if actor in request.get('inspectActors', []):
                if trace is not None:
                    raise ValueError('comparison asks one actor for two foreground activities')
                activity = 'stationary_inspect'
            patch[actor] = {
                'placeAlias': 'place-role.' + purposes['actorLocations'][actor],
                'alive': body['alive'], 'awake': body['awake'],
                'participationAllowedAfterInterruptions': actor not in interrupted,
                'activity': activity,
                'explicitListenIntent': settings['listen'],
                'attentionAllowsReception': settings['receive'],
                'explicitInspectIntent': actor in request.get('inspectActors', []),
                'attentionAllowsInspection': settings['inspect'],
                'jobStatusAtEndpoint': 'completed' if trace and actor not in purposes['foreground'] else 'running',
            }
        step = DEVICE.fixture_step(draft['devices'], {
            'fromMinute': start, 'toMinute': end, 'terminalAtEndpoint': terminal,
            'radioOn': request.get('radioCommittedOn', False),
            'lampOn': request.get('lampCommittedOn', False),
            'radioChannel': request.get('radioChannel', 'H.channel.A'),
            'signalAvailable': request.get('signalAvailable', True),
            'deviceExposedH': request.get('deviceExposedH', True),
            'surfaceOccluded': request.get('surfaceOccluded', False),
            'actorPatch': patch,
        }, device_fragment)
        devices, device_result = DEVICE.evaluate_interval(draft['devices'], step, device_fragment)
        if device_result['status'] in ['integrity_error', 'draft_error', 'invalid_interval', 'interval_conflict', 'replayed']:
            raise ValueError('child interval is inconsistent with the coordinator')
        if fail_at in ['after_p5', 'before_p7']:
            raise ValueError('injected uncommitted interval failure')
        draft.update(clockMinute=end, terminal=terminal, purposes=purposes, devices=devices)
        result = {
            'status': 'committed', 'fromMinute': start, 'toMinute': end,
            'elapsedMinutesDelta': 1, 'terminalAtEndpoint': terminal,
            'newIntakeOrRestEffects': purpose_result['effects'],
            'newDeviceCost': device_result['newCostQuanta'],
            'newObservationRefs': device_result['newObservationRefs'],
            'p4': purpose_result, 'p5': device_result,
        }
        draft['journal'][key] = {'fingerprint': fingerprint, 'result': deepcopy(result)}
        return draft, result
    except (INTAKE.FixtureBoundaryError, KeyError, TypeError, ValueError):
        return deepcopy(state), zero_result('draft_discarded')


def minute(state, **kwargs):
    return dict(fromMinute=state['clockMinute'], toMinute=state['clockMinute'] + 1, **kwargs)


def balances(state, bundle):
    return [state['devices']['ledgers'][d['ledgerAlias']]['availableQuanta']
            for d in bundle['deviceObservationInputs']['deviceSpecs']]


def records(state):
    return [len(state['devices']['knowledge'][a]['records']) for a in ACTORS]


class Review:
    def __init__(self):
        self.results = []

    def check(self, case, title, actual, expected=True):
        self.results.append({'caseId': case, 'title': title, 'passed': actual == expected,
                             'actual': actual, 'expected': expected})

    def unchanged(self, case, title, actual, expected):
        self.check(case, title, digest(actual), digest(expected))


def joint_audit(bundle):
    r = Review()
    s, _ = admit_intake(fixture(bundle), P, 'water250', 'P.water.base.contents', 250)
    slices = []
    for _ in range(3):
        s, out = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True))
        slices.append(out['newIntakeOrRestEffects'][0]['quantity'])
    r.check('J01', 'one_clock_and_exact_last_water_slice',
            [s['clockMinute'], slices, s['purposes']['lots']['P.water.base.contents']['amount'],
             s['purposes']['actors'][P]['needs']['waterNeed'], balances(s, bundle), records(s)],
            [3, [100, 100, 50], 250, 150, [114, 117], [0, 2, 0]])
    r.check('J01', 'children_never_advance_clock',
            [out['p4']['clockAdvancedByThisFunction'], out['p5']['clockAdvancedByThisFunction']], [False, False])

    s, _ = admit_intake(fixture(bundle), P, 'food140', 'P.food.base.contents', 140)
    for _ in range(2):
        s, _ = advance(s, bundle, minute(s, radioCommittedOn=True))
    r.check('J02', 'food_and_same_actor_outcome_once',
            [s['clockMinute'], s['purposes']['lots']['P.food.base.contents']['amount'],
             s['purposes']['actors'][P]['needs'], balances(s, bundle)],
            [2, 140, {'waterNeed': 400, 'mealNeed': 140, 'shortTermFatigue': 300}, [116, 120]])

    s = fixture(bundle)
    already_knows_position(s, P, 'H.rest.position.1')
    s, receipt = admit_rest(s, P, 'rest1', 'H.rest.position.1', 1)
    s, entry = advance(s, bundle, minute(s, radioCommittedOn=True))
    r.check('J03', 'entry_has_no_rest_or_passive_receipt',
            [s['purposes']['actors'][P]['needs']['shortTermFatigue'], records(s)], [300, [0, 1, 0]])
    s, final = advance(s, bundle, minute(s, radioCommittedOn=True))
    r.check('J03', 'completed_final_rest_minute_keeps_activity_trace',
            [s['clockMinute'], s['purposes']['jobs'][receipt['jobId']]['status'],
             s['purposes']['actors'][P]['needs']['shortTermFatigue'],
             s['purposes']['positions']['H.rest.position.1']['occupant'], records(s),
             final['p4']['activityByActor'][P]['restMinuteCommitted']],
            [2, 'completed', 295, None, [1, 2, 0], True])

    s = fixture(bundle)
    already_knows_position(s, P, 'H.rest.position.1')
    s, _ = admit_rest(s, P, 'rest10', 'H.rest.position.1', 10)
    for _ in range(11):
        s, _ = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True))
    r.check('J04', 'entry_plus_ten_rest_minutes_not_device_sum',
            [s['clockMinute'], s['purposes']['actors'][P]['needs']['shortTermFatigue'], balances(s, bundle)],
            [11, 250, [98, 109]])

    s, _ = admit_intake(fixture(bundle), P, 'rollback-water', 'P.water.base.contents', 250)
    s, _ = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True))
    before, req = deepcopy(s), minute(s, radioCommittedOn=True, lampCommittedOn=True)
    for phase in ['after_p4', 'after_p5', 'before_p7']:
        failed, out = advance(s, bundle, req, fail_at=phase)
        r.unchanged('J05', phase + '_discards_current_interval_in_all_domains', failed, before)
        r.check('J05', phase + '_no_current_delta', [out['elapsedMinutesDelta'], out['newDeviceCost']], [0, {'radio': 0, 'lamp': 0}])
    s, _ = advance(s, bundle, req)
    r.check('J05', 'retry_after_rollback_commits_second_slice_once',
            [s['clockMinute'], s['purposes']['lots']['P.water.base.contents']['amount'],
             s['purposes']['actors'][P]['needs']['waterNeed'], balances(s, bundle)], [2, 300, 200, [116, 118]])

    committed = deepcopy(s)
    s, out = advance(s, bundle, req)
    r.unchanged('J06', 'same_interval_same_request_replay', s, committed)
    r.check('J06', 'replay_has_zero_new_deltas', [out['status'], out['elapsedMinutesDelta'], out['newDeviceCost']], ['replayed', 0, {'radio': 0, 'lamp': 0}])
    changed = dict(req, radioCommittedOn=False)
    s, out = advance(s, bundle, changed)
    r.check('J06', 'changed_payload_same_interval_conflicts', out['status'], 'interval_conflict')
    r.unchanged('J06', 'conflict_preserves_domains', s, committed)

    s, _ = admit_intake(fixture(bundle), P, 'deadline', 'P.water.base.contents', 150)
    s, _ = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True))
    s, out = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True, deadlineAtEndpoint=True))
    r.check('J07', 'deadline_preserves_allowed_P4_skips_new_P5',
            [s['clockMinute'], s['terminal'], s['purposes']['lots']['P.water.base.contents']['amount'],
             s['purposes']['actors'][P]['needs']['waterNeed'], balances(s, bundle), out['p5']['status']],
            [2, True, 350, 250, [118, 119], 'terminal_skip'])
    stopped, out = advance(s, bundle, minute(s, radioCommittedOn=True))
    r.unchanged('J07', 'terminal_stops_future_interval', stopped, s)
    r.check('J07', 'terminal_stops_new_purpose', admit_intake(s, P, 'post-terminal', 'P.water.base.contents', 1)[1]['status'], 'terminal')
    after, old_receipt = admit_intake(s, P, 'deadline', 'P.water.base.contents', 150)
    r.check('J07', 'terminal_preserves_existing_intake_request_receipt',
            [old_receipt['status'], old_receipt['committedAmount']], ['completed', 150])
    r.unchanged('J07', 'terminal_intake_retry_adds_no_time_or_effect', after, s)
    after, conflict = admit_intake(s, P, 'deadline', 'P.water.base.contents', 100)
    r.check('J07', 'terminal_changed_payload_still_conflicts', conflict['status'], 'conflict')

    s, _ = admit_intake(fixture(bundle), P, 'death-player', 'P.water.base.contents', 100)
    s, out = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True, deathActors=[P]))
    r.check('J08', 'P3_player_death_blocks_P4_and_terminal_P5',
            [s['clockMinute'], s['terminal'], s['purposes']['lots']['P.water.base.contents']['amount'],
             s['purposes']['actors'][P]['needs']['waterNeed'], balances(s, bundle), records(s)],
            [1, True, 500, 400, [120, 120], [0, 0, 0]])

    s = fixture(bundle)
    s, _ = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True, deathActors=[NA]))
    r.check('J09', 'NPC_only_death_preserves_other_listener_and_power',
            [s['terminal'], s['purposes']['actors'][NA]['awake'], balances(s, bundle), records(s)],
            [False, True, [118, 119], [1, 0, 0]])
    s = fixture(bundle)
    s, _ = advance(s, bundle, minute(s, radioCommittedOn=True, interruptedActors=[NA]))
    r.check('J09', 'alive_interrupted_NPC_cannot_receive', [s['purposes']['actors'][NA]['alive'], records(s)], [True, [1, 0, 0]])

    for order in [[P, NA], [NA, P]]:
        s = fixture(bundle)
        for a in order:
            already_knows_position(s, a, 'H.rest.position.1')
            s, _ = admit_rest(s, a, 'contest-' + a, 'H.rest.position.1', 1)
        s, _ = advance(s, bundle, minute(s, radioCommittedOn=True))
        r.check('J10', 'one_position_stable_first_' + order[0],
                [s['purposes']['positions']['H.rest.position.1']['occupant'], s['clockMinute']], [order[0], 1])
        s, _ = advance(s, bundle, minute(s, radioCommittedOn=True))
        expected = [295, 400] if order[0] == P else [300, 395]
        r.check('J10', 'only_occupant_gets_rest_effect_' + order[0],
                [s['purposes']['actors'][a]['needs']['shortTermFatigue'] for a in [P, NA]], expected)

    for order in [[P, NA], [NA, P]]:
        s = fixture(bundle)
        for a in order:
            already_knows_lot(s, a, 'H.water.shared.contents')
            s, _ = admit_intake(s, a, 'shared-' + a, 'H.water.shared.contents', 300)
        for _ in range(3):
            s, _ = advance(s, bundle, minute(s, radioCommittedOn=True))
        consumed = s['purposes']['lots']['H.water.shared.contents']['consumedByActor']
        r.check('J11', 'one_shared_lot_not_cloned_' + order[0],
                [s['clockMinute'], s['purposes']['lots']['H.water.shared.contents']['amount'],
                 consumed[order[0]], consumed[order[1]], balances(s, bundle)],
                [3, 0, 300, 200, [114, 120]])
        r.check('J11', 'each_shared_slice_changes_its_consumer_only_' + order[0],
                [s['purposes']['actors'][P]['needs']['waterNeed'], s['purposes']['actors'][NA]['needs']['waterNeed']],
                [100, 300] if order[0] == P else [200, 200])

    s, first = admit_intake(fixture(bundle), P, 'one-foreground', 'P.water.base.contents', 200)
    already_knows_position(s, P, 'H.rest.position.1')
    s, blocked = admit_rest(s, P, 'conflicting-rest', 'H.rest.position.1', 1)
    r.check('J12', 'second_foreground_rejected_with_zero_time',
            [blocked['status'], s['clockMinute'], len(s['purposes']['foreground'])], ['rejected', 0, 1])
    same, out = admit_intake(s, P, 'one-foreground', 'P.water.base.contents', 200)
    r.unchanged('J12', 'same_purpose_request_does_not_duplicate_job', same, s)

    initial = fixture(bundle)
    a, ra = admit_intake(initial, P, 'unknown', 'NB.water.base.contents', 1)
    b, rb = admit_intake(initial, P, 'unknown', 'nonexistent.hidden.contents', 1)
    r.check('J13', 'unknown_existing_and_absent_refs_same_public_result', ra, rb)
    r.check('J13', 'unknown_ref_no_clock_or_job', [a['clockMinute'], b['clockMinute'], len(a['purposes']['jobs']), len(b['purposes']['jobs'])], [0, 0, 0, 0])

    s = fixture(bundle)
    s['purposes']['actorLocations'][NB] = 'R'
    already_knows_position(s, P, 'H.rest.position.1')
    already_knows_position(s, NB, 'R.rest.position.1')
    s, _ = admit_rest(s, P, 'H-rest', 'H.rest.position.1', 1)
    s, _ = admit_rest(s, NB, 'R-rest', 'R.rest.position.1', 1)
    for _ in range(2):
        s, _ = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True))
    r.check('J14', 'two_explicit_places_share_one_clock_and_no_remote_reception',
            [s['clockMinute'], s['purposes']['actors'][P]['needs']['shortTermFatigue'],
             s['purposes']['actors'][NB]['needs']['shortTermFatigue'], balances(s, bundle), records(s)],
            [2, 295, 195, [116, 118], [1, 2, 0]])
    r.check('J14', 'default_NPC_B_place_remains_G', fixture(bundle)['purposes']['actorLocations'][NB], 'G')

    s = fixture(bundle)
    s, _ = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True, inspectActors=[P]))
    r.check('J15', 'one_stationary_foreground_surface_only_and_other_actor_hears',
            [s['clockMinute'], balances(s, bundle), records(s),
             s['devices']['knowledge'][P]['records'][0]['kind'],
             s['devices']['knowledge'][P]['records'][0]['scope']['extent']],
            [1, [118, 119], [1, 1, 0], 'direct_surface_observation', 'exterior_mark_only'])
    before = deepcopy(s)
    serialized = json.loads(json.dumps(s))
    view = DEVICE.actor_view(serialized['devices'], P)
    view['observations'].clear()
    r.unchanged('J16', 'read_and_restore_never_change_world_or_private_record', serialized, before)
    req = minute(s, radioCommittedOn=True, lampCommittedOn=True)
    one, one_out = advance(s, bundle, req)
    two, two_out = advance(serialized, bundle, req)
    r.unchanged('J16', 'restored_comparison_next_interval_same_result', one, two)
    r.unchanged('J16', 'restored_comparison_next_receipts_equal', one_out, two_out)

    s = fixture(bundle)
    for req in [{'fromMinute': 2, 'toMinute': 3}, {'fromMinute': 0, 'toMinute': 2},
                {'fromMinute': '0', 'toMinute': 1}, {'fromMinute': False, 'toMinute': 1}]:
        after, out = advance(s, bundle, req)
        r.unchanged('J17', 'invalid_or_skipped_interval_' + str(req), after, s)
        r.check('J17', 'invalid_interval_delta_zero_' + str(req), out['elapsedMinutesDelta'], 0)

    s = fixture(bundle)
    s, _ = advance(s, bundle, minute(s, radioCommittedOn=True))
    s, _ = advance(s, bundle, minute(s, radioCommittedOn=True))
    old = deepcopy(s['devices']['knowledge'][P]['records'][0])
    s, replay = advance(s, bundle, minute(s, radioCommittedOn=True))
    r.check('J18', 'rebroadcast_is_new_receipt_without_new_claim',
            [len(s['devices']['knowledge'][P]['records']), len(s['devices']['knowledge'][P]['receipts']),
             len(replay['newObservationRefs'][P]), balances(s, bundle)], [2, 3, 0, [114, 120]])
    r.unchanged('J18', 'rebroadcast_does_not_refresh_issue_or_first_received_time',
                s['devices']['knowledge'][P]['records'][0], old)
    s, _ = advance(s, bundle, minute(s, radioCommittedOn=True))
    s, _ = advance(s, bundle, minute(s, radioCommittedOn=True))
    r.check('J18', 'late_old_report_does_not_replace_received_correction',
            [len(s['devices']['knowledge'][P]['records']), s['devices']['knowledge'][P]['latestByTopic']['G.contact']['revision']],
            [3, 2])

    s = fixture(bundle)
    s['attentionCommitmentsH'][P]['listen'] = False
    s['attentionCommitmentsH'][NA]['listen'] = False
    s, out = advance(s, bundle, minute(s, radioCommittedOn=True))
    r.check('J19', 'explicitly_unselected_listening_keeps_power_without_receipt',
            [balances(s, bundle), records(s)], [[118, 120], [0, 0, 0]])
    s = fixture(bundle)
    del s['attentionCommitmentsH'][P]['listen']
    after, out = advance(s, bundle, minute(s, radioCommittedOn=True))
    r.check('J19', 'missing_listener_premise_is_not_default_true', out['status'], 'draft_discarded')
    r.unchanged('J19', 'unwritten_listener_fixture_does_not_spend_time_or_energy', after, s)
    s = fixture(bundle)
    s, out = advance(s, bundle, minute(s))
    r.check('J19', 'default_devices_off_despite_explicit_listener_fixture', [balances(s, bundle), records(s)], [[120, 120], [0, 0, 0]])

    for kind in ['lot', 'position']:
        s = fixture(bundle)
        if kind == 'lot':
            del s['purposes']['lots']['P.water.base.contents']
            s, _ = admit_intake(s, P, 'missing-required-lot', 'P.water.base.contents', 100)
        else:
            already_knows_position(s, P, 'H.rest.position.1')
            del s['purposes']['positions']['H.rest.position.1']
            s, _ = admit_rest(s, P, 'missing-required-position', 'H.rest.position.1', 1)
        before = deepcopy(s)
        s, out = advance(s, bundle, minute(s, radioCommittedOn=True, lampCommittedOn=True))
        r.check('J20', 'missing_mandatory_' + kind + '_is_integrity_not_gameplay_shortage', out['status'], 'draft_discarded')
        r.unchanged('J20', 'missing_mandatory_' + kind + '_discards_entire_interval', s, before)

    s = fixture(bundle)
    already_knows_position(s, P, 'H.rest.position.1')
    s, _ = admit_rest(s, P, 'terminal-rest', 'H.rest.position.1', 1)
    s, _ = advance(s, bundle, minute(s))
    s, _ = advance(s, bundle, minute(s, deadlineAtEndpoint=True))
    after, receipt = admit_rest(s, P, 'terminal-rest', 'H.rest.position.1', 1)
    r.check('J21', 'terminal_returns_original_rest_request_result',
            [receipt['status'], receipt['committedRestMinutes']], ['completed', 1])
    r.unchanged('J21', 'terminal_rest_retry_does_not_reenter_position', after, s)
    after, conflict = admit_rest(s, P, 'terminal-rest', 'H.rest.position.1', 2)
    r.check('J21', 'terminal_rest_payload_conflict', conflict['status'], 'conflict')
    r.check('J21', 'terminal_blocks_only_new_rest_request',
            admit_rest(s, P, 'new-terminal-rest', 'H.rest.position.1', 1)[1]['status'], 'terminal')

    return {'caseCount': len({x['caseId'] for x in r.results}), 'checkCount': len(r.results),
            'passed': sum(x['passed'] for x in r.results), 'failed': sum(not x['passed'] for x in r.results),
            'results': r.results, 'productRuntimeExecuted': False,
            'actualSourcePlaceFitAdmissionVerified': False}


def static_audit(bundle, source_root=None):
    r = Review()
    r.check('S00', 'top_level_authorization_and_actual_world_boundary',
            [bundle['approved'], bundle['enabled'], bundle['executionAllowed'], bundle['spawnEnabled'],
             bundle['productionAuthorized'], bundle['productRuntimeImplemented'],
             bundle['wholeScenarioManifestComplete'], bundle['actualRunFactoryAdmissionAllowed'],
             bundle['actualWorldObjectsCreated'], bundle['actualMediaFilesCreated'],
             bundle['geographicAcquisitionAttemptsThisFollowUp'], bundle['U21DevelopmentFreezeMaintained']],
            [False, False, False, False, False, False, False, False, 0, 0, 0, True])
    fragments = {'actorInputs': bundle['actorInputs'], 'intakeRestInputs': bundle['intakeRestInputs'],
                 'deviceObservationInputs': bundle['deviceObservationInputs']}
    for row in bundle['fragmentInputs']:
        value = pointer(bundle, row['embeddedPointer'])
        raw = (json.dumps(value, ensure_ascii=False, indent=2) + '\n').encode()
        r.check('S01', 'fragment_exact_reconstruction_' + row['embeddedPointer'],
                [len(raw), hashlib.sha256(raw).hexdigest(), digest(value)],
                [row['bytes'], row['sha256'], row['canonicalSha256']])
    r.check('S02', 'three_same_pinned_basis_commits', [f['basisCommit'] for f in fragments.values()], [bundle['basisCommit']] * 3)
    forbidden = {'approved', 'enabled', 'executionAllowed', 'spawnEnabled', 'productionAuthorized',
                 'productRuntimeImplemented', 'actualSourceVerified', 'actualPlaceVerified',
                 'actualFitVerified', 'actualRunFactoryAdmissionAllowed', 'wholeScenarioManifestComplete'}
    failures = []
    for key, fragment in fragments.items():
        for node in walk(fragment):
            for flag in forbidden.intersection(node):
                if node[flag] is not False:
                    failures.append([key, flag, node[flag]])
    r.check('S02', 'all_actual_admission_and_production_gates_false', failures, [])
    binding_map = bundle['fragmentResolution']
    sibling_count = 0
    for key, fragment in fragments.items():
        for node in walk(fragment):
            path = node.get('fragmentPath', node.get('path'))
            if path in binding_map and 'jsonPointer' in node:
                other = pointer(bundle, binding_map[path])
                target = pointer(other, node['jsonPointer'])
                if 'actorAlias' in node and isinstance(target, dict) and 'actorAlias' in target:
                    r.check('S03', 'sibling_actor_identity_' + node['actorAlias'], target['actorAlias'], node['actorAlias'])
                sibling_count += 1
    r.check('S03', 'cross_fragment_references_resolve', sibling_count > 0)
    actor = bundle['actorInputs']
    counts = actor['projectedCounts']
    r.check('S04', 'original_plus_additive_clothes_counts',
            [counts['mainPoolSourceRows'], counts['mainPoolBodyUnits'], counts['fixedMaterialAllocationBodyUnits'],
             counts['preparationSupplyBodyUnits'], counts['maximumActiveMaterialBodiesAfterPreparation']],
            [41, 42, 39, 3, 41])
    r.check('S04', 'configuration_and_art_quantities_preserved',
            [actor['scope']['existingConfigurationCount'], actor['scope']['existingBasicIconCount'], actor['scope']['existingPngCount']],
            [22, 19, 63])
    r.check('S04', 'separate_player_supplement_and_npc_exact_pairs',
            [len(actor['npcActorCandidates']), len(actor['npcEnsembles']), len(actor['compatibilityRelations'])],
            [2, 2, 14])
    r.check('S05', 'single_clock_no_background_effect_adoption',
            [bundle['singleClockIntegration']['worldClockCount'], bundle['singleClockIntegration']['backgroundNeedsRatesSelected'],
             bundle['singleClockIntegration']['actualWorldAdmissionAllowed']], [1, False, False])
    verified = []
    if source_root is not None:
        for pin in bundle['sourcePins']:
            raw = (Path(source_root) / pin['path']).read_bytes()
            r.check('S06', 'exact_source_' + pin['path'],
                    [len(raw), hashlib.sha256(raw).hexdigest(), git_blob(raw)],
                    [pin['bytes'], pin['sha256'], pin['blob']])
            verified.append(pin['path'])
    return {'checkCount': len(r.results), 'passed': sum(x['passed'] for x in r.results),
            'failed': sum(not x['passed'] for x in r.results), 'results': r.results,
            'sourceVerificationStatus': 'checked_exact_snapshot' if source_root else 'not_run_no_source_root',
            'sourceFilesVerified': len(verified), 'siblingReferencesResolved': sibling_count}


def audit(bundle, source_root=None):
    actor_module = module('fi_actor_review', 'first-integration-actor-input-audit.py', 'behavior-actor-input-audit.py')
    actor_report = actor_module.audit(bundle['actorInputs'], bundle['intakeRestInputs'], source_root)
    intake_report = INTAKE.audit(bundle['intakeRestInputs'], source_root)
    device_report = DEVICE.audit(bundle['deviceObservationInputs'], source_root)
    joint = joint_audit(bundle)
    static = static_audit(bundle, source_root)
    return {'documentType': 'first_integration_actor_and_purpose_H_audit',
            'basisCommit': bundle['basisCommit'], 'actor': actor_report, 'intakeRest': intake_report,
            'deviceObservation': device_report, 'joint': joint, 'static': static,
            'wholeScenarioAdmissionVerified': False, 'productRuntimeExecuted': False}


def failure_count(report):
    actor = report['actor']
    actor_failures = actor.get('checksFailed', actor.get('failed', 0))
    counter = sum(x['passed'] is False for x in actor.get('targetedCounterexamples', []))
    return actor_failures + counter + report['intakeRest']['failed'] + report['deviceObservation']['failedCount'] + report['joint']['failed'] + report['static']['failed']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', required=True, type=Path)
    parser.add_argument('--source-root', type=Path)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    report = audit(json.loads(args.input.read_text()), args.source_root)
    report['failed'] = failure_count(report)
    report['status'] = ('failed' if report['failed'] else
                        'passed' if args.source_root else 'partial_source_validation_not_run')
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'status': report['status'], 'failed': report['failed'],
                      'jointCases': report['joint']['caseCount'], 'jointChecks': report['joint']['checkCount'],
                      'staticChecks': report['static']['checkCount'],
                      'exactSourceFiles': report['static']['sourceFilesVerified'],
                      'output': str(args.output)}))
    if report['failed']:
        for section in ['joint', 'static', 'intakeRest']:
            for row in report[section]['results']:
                if not row['passed']:
                    print(json.dumps({'section': section, **row}, ensure_ascii=False))
        raise SystemExit(1)


if __name__ == '__main__':
    main()
