#!/usr/bin/env python3
"""Strict DTO/selection audit only: no engine, UI, account or product DB is run.

Uses locally installed jsonschema/referencing; no schema URL is fetched.
Prints evidence to stdout and never edits the authored contract.
"""
from pathlib import Path
from copy import deepcopy
import hashlib
import json
import sys
import platform
from importlib.metadata import version
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'docs/research-data'
ACTION_PATH = ROOT / 'docs/product-design/product-action-arguments-v1.schema.json'
CONTRACT_PATH = DATA / 'product-command-and-view-contract-v1-2026-12-08.json'

def read(path):
    def unique(pairs):
        result = {}
        for key, value in pairs:
            if key in result:
                raise ValueError('Duplicate JSON key: ' + key)
            result[key] = value
        return result
    return json.loads(path.read_text(), object_pairs_hook=unique,
                      parse_constant=lambda value: (_ for _ in ()).throw(ValueError(value)))

action = read(ACTION_PATH)
contract = read(CONTRACT_PATH)
wire = contract['jsonSchemas']
registry = Registry().with_resources([
    (s['$id'], Resource.from_contents(s)) for s in [action, wire]
])
Draft202012Validator.check_schema(action)
Draft202012Validator.check_schema(wire)
av = Draft202012Validator(action, registry=registry)
checks = []

def check(name, result):
    if not result:
        raise AssertionError(name)
    checks.append(name)

def validator(resource, name):
    return Draft202012Validator({'$ref': resource['$id'] + '#/$defs/' + name}, registry=registry)

def witness(spec, resource=action):
    if '$ref' in spec:
        target = spec['$ref']
        if target.startswith('#/$defs/'):
            return witness(resource['$defs'][target.split('/')[-1]], resource)
        document, pointer = target.split('#')
        other = action if document == action['$id'] else wire
        return witness(other['$defs'][pointer.split('/')[-1]], other)
    if 'const' in spec:
        return spec['const']
    if 'oneOf' in spec:
        return witness(spec['oneOf'][0], resource)
    if 'enum' in spec:
        return spec['enum'][0]
    kind = spec['type']
    if kind == 'object':
        return {key: witness(spec['properties'][key], resource) for key in spec.get('required', [])}
    if kind == 'array':
        return [witness(spec['items'], resource) for _ in range(spec.get('minItems', 0))]
    if kind == 'integer':
        return max(0, spec.get('minimum', 0))
    if kind == 'boolean':
        return False
    if kind == 'null':
        return None
    if kind == 'string':
        return 'known.example'
    raise AssertionError(kind)

selected = read(DATA / 'current-design-freeze-readiness-audit-2026-12-08.json')['completionRevision']
purposes = selected['release']['purposes']
check('exact_26_purposes_preserved', len(purposes) == 26 and set(purposes) == {x['actionId'] for x in contract['purposeBindings']})
valid_examples = {}
for purpose in purposes:
    example = witness(action['$defs'][purpose])
    valid_examples[purpose] = example
    check('valid_purpose:' + purpose, av.is_valid(example))
    with_actor = deepcopy(example); with_actor['actorId'] = 'N01'
    check('no_actor_injection:' + purpose, not av.is_valid(with_actor))

speech = read(DATA / 'dialogue-intent-registry-v0.1-2026-12-06.json')['speechIntents']
check('exact_20_speech_intents_preserved', len(speech) == 20 and
      {x['id'] for x in speech} == {x.removeprefix('speech_') for x in action['$defs'] if x.startswith('speech_')})
for item in speech:
    name = item['id']
    payload = witness(action['$defs']['speech_' + name])
    # The companionship list requires distinct current known references.
    if name == 'propose_companionship':
        payload['slots']['companionship_terms']['participants'] = ['actor.P', 'actor.N01']
    if name == 'amend_terms':
        payload['slots']['replacement_terms'] = witness(action['$defs']['terms'])
    case = {'actionId': 'review.contact', 'actionVersion': 1, 'args': payload}
    check('valid_speech:' + name, av.is_valid(case))
    original = action['$defs']['speech_' + name]['properties']['slots']
    check('exact_slot_names:' + name, set(original['properties']) == set(item['requiredSlots'] + item['optionalSlots']))

def bad(name, purpose, mutate):
    example = deepcopy(valid_examples[purpose])
    mutate(example)
    check(name, not av.is_valid(example))

bad('fractional_game_minute_rejected', 'review.wait', lambda x: x['args'].update(minutes=1.5))
bad('unsafe_integer_rejected', 'review.drink', lambda x: x['args'].update(amountMl=9007199254740992))
bad('zero_physical_quantity_rejected', 'review.eat', lambda x: x['args'].update(amountG=0))
bad('unknown_argument_rejected', 'review.walk', lambda x: x['args'].update(worldRevision=123))
bad('wrong_action_version_rejected', 'review.wait', lambda x: x.update(actionVersion=2))
bad('empty_plan_rejected', 'review.plan', lambda x: x['args'].update(steps=[]))
bad('seventeen_step_plan_rejected', 'review.plan', lambda x: x['args'].update(steps=[valid_examples['review.wait']] * 17))
bad('recursive_plan_rejected', 'review.plan', lambda x: x['args'].update(steps=[valid_examples['review.plan']]))
bad('conflict_missing_destination_rejected', 'review.nonconsensual_transfer', lambda x: x['args'].pop('destination'))
bad('service_requires_exact_personally_known_offer', 'review.claim_service', lambda x: x['args'].pop('offer'))
bad('two_bodies_one_ref_rejected', 'review.handover', lambda x: x['args'].update(amount={'quantity':2,'unit':'body'}))
bad('seek_not_selected', 'review.radio', lambda x: x['args'].update(mode='seek'))
bad('two_radio_channels_rejected', 'review.radio', lambda x: x['args'].update(channel=['INFO.address.A','INFO.address.B']))
radio_off={'actionId':'review.radio','actionVersion':1,'args':{'mode':'off','device':'kit.P.radio','knownDeviceRevision':0}}
check('off_no_positive_power_or_channel_input', av.is_valid(radio_off))

q={'actionId':'review.contact','actionVersion':1,'args':{'other':'actor.N01','intent':'ask_information','slots':{'question':{'text':'답을 정했나요?'},'requested_field':'proposal_decision'}}}
check('proposal_decision_requires_exact_related_ref',not av.is_valid(q))
q['args']['slots']['related_ref']='proposal.1'
check('proposal_decision_with_known_ref_shape',av.is_valid(q))
amend={'actionId':'review.contact','actionVersion':1,'args':{'other':'actor.N01','intent':'amend_terms','slots':{'terms_ref':'terms.1','operation':'change'}}}
check('amendment_change_requires_replacement',not av.is_valid(amend))
amend['args']['slots']['operation']='release'
check('release_request_does_not_require_new_terms',av.is_valid(amend))
claim={'actionId':'review.contact','actionVersion':1,'args':{'other':'actor.N01','intent':'share_claim','slots':{'claim':{'text':'남은 물은 없다고 들었어요.','topic':{'kind':'unverified_text','text':'근처 물자'},'certainty':'uncertain','quantity':{'value':0,'unit':'mL'}}}}}
check('zero_attributed_quantity_is_not_physical_zero',av.is_valid(claim))
claim['args']['slots']['claim']['hiddenTrueOrigin']='world.secret'
check('hidden_origin_in_claim_rejected',not av.is_valid(claim))
claim['args']['slots']['claim'].pop('hiddenTrueOrigin')
claim['args']['slots']['certainty']='certain'
check('conflicting_claim_certainty_rejected',not av.is_valid(claim))
claim['args']['slots']['certainty']='uncertain'
check('matching_optional_certainty_allowed',av.is_valid(claim))

request={'runId':'run.1','requestId':'request.1','viewNow':0,'viewRev':0,'intent':valid_examples['review.wait']}
sv=validator(wire,'submitIntentInput')
check('canonical_submit_dto',sv.is_valid(request))
request['actorId']='N01';check('actor_injection_at_envelope_body_rejected',not sv.is_valid(request));request.pop('actorId')
request['worldRevision']=1;check('world_revision_at_envelope_body_rejected',not sv.is_valid(request));request.pop('worldRevision')
gv=validator(wire,'getViewInput')
check('pre_run_E_read',gv.is_valid({'runId':None,'workspace':'E','cursor':None}))
check('pre_run_N_not_a_free_information_oracle',not gv.is_valid({'runId':None,'workspace':'N','cursor':None}))
check('P_requires_explicit_non_authoritative_draft',not gv.is_valid({'runId':None,'workspace':'P','cursor':None}))
start={'requestId':'start.1','preparation':{'selection':{'seasonStart':'03-01 18:00','reserveProfile':'reference.HP'},'cart':{'full500':0,'empty750':0}}}
bv=validator(wire,'beginRunInput')
check('zero_purchase_valid_start_shape',bv.is_valid(start))
start['preparation']['cart']={'full500':2,'empty750':1}
check('over_4P_cart_rejected',not bv.is_valid(start))
start['preparation']['cart']={'full500':0,'empty750':0};start['seed']='invented'
check('renderer_seed_injection_rejected',not bv.is_valid(start))
missing={'found':False}
check('bounded_missing_or_unowned_receipt_same_shape',validator(wire,'getReceiptOutput').is_valid(missing))
view={'runId':'run.1','workspace':'L','phase':'active_run','viewNow':0,'viewRev':1,'rows':[],'actions':[],'ownRequestIds':[],'nextCursor':None}
check('closed_public_projection_dto',validator(wire,'getViewOutput').is_valid(view))
view['privateSnapshot']={};check('private_snapshot_not_in_view',not validator(wire,'getViewOutput').is_valid(view))
no_run={'receipt':{'requestId':'start.1','runId':None,'status':'rejected','reason':'KNOWN_CONDITION_UNMET'},'view':None}
check('rejected_start_needs_no_dummy_run',validator(wire,'beginRunOutput').is_valid(no_run))
no_run['receipt']['status']='completed'
check('completed_start_requires_actual_run',not validator(wire,'beginRunOutput').is_valid(no_run))
no_run['receipt'].update(runId='run.closed',reason=None)
check('closed_run_start_replay_has_no_cached_view',validator(wire,'beginRunOutput').is_valid(no_run))
device={'kind':'device_state','device':'device.1','knownDeviceRevision':0,'powerState':'off','knownChannel':None,'knownCell':None,'knownChargeQ':None}
check('actor_known_device_revision_has_typed_projection',validator(wire,'deviceState').is_valid(device))
device['physicalRevision']=9
check('physical_device_revision_is_not_public_dto',not validator(wire,'deviceState').is_valid(device))
control={'runId':'run.1','requestId':'control.1','targetRequestId':'request.1','viewNow':1,'viewRev':1,'operation':'pause'}
cv=validator(wire,'controlJobInput')
check('explicit_own_job_control_shape',cv.is_valid(control))
control['operation']='reroll'
check('control_does_not_create_reroll',not cv.is_valid(control))
control['operation']='resume';control['actorId']='N01'
check('control_actor_injection_rejected',not cv.is_valid(control))
offer={'kind':'service_offer','offer':'offer.1','service':'svc.G.distribution','configuration':'U209.configuration.water-pack-500ml.v0.1','provider':'actor.N04','unit':'body','offeredQuantity':1,'validThrough':None,'terms':None}
check('exact_service_offer_projection_shape',validator(wire,'serviceOffer').is_valid(offer))
offer['hiddenRemainingStock']=1960
check('service_offer_does_not_publish_hidden_stock',not validator(wire,'serviceOffer').is_valid(offer))

original_components=read(DATA/'r10-functional-ui-prd-v0.1-2026-12-05.json')['components']
actual=contract['viewPolicy']['components']
check('all_63_components_mapped_once',len(actual)==63 and len({x['id'] for x in actual})==63 and {x['id'] for x in actual}=={x['id'] for x in original_components})
by_id={x['id']:x for x in actual}
check('original_component_requirement_ids_preserved',all(by_id[x['id']]['sourceRequirementIds']==x['primaryIds'] for x in original_components))
check('10_workspaces_plus_4_common',len(contract['viewPolicy']['workspaces'])==10 and len(contract['viewPolicy']['sharedResponsibilities'])==4)
check('held_features_no_false_buttons',all(not x['hiddenPlaceholderAllowed'] for x in actual) and by_id['M.vehicle']['disposition']=='held')
for source in contract['sourcePins']:
    check('source_sha:'+source['path'],hashlib.sha256((ROOT/source['path']).read_bytes()).hexdigest()==source['sha256'])
check('action_schema_exact_sha',hashlib.sha256(ACTION_PATH.read_bytes()).hexdigest()==contract['schemaFiles'][0]['sha256'])
check('U21_and_implementation_boundary',contract['U21'] and not contract['productRuntimeImplemented'] and not contract['developmentAuthorized'])

report={'status':'passed','auditVersion':1,'checksPassed':len(checks),'checks':checks,
        'environment':{'python':platform.python_version(),'jsonschema':version('jsonschema'),'platform':sys.platform},
        'sourceSha256':{'actionSchema':hashlib.sha256(ACTION_PATH.read_bytes()).hexdigest(),'commandContract':hashlib.sha256(CONTRACT_PATH.read_bytes()).hexdigest()},
        'counts':{'purposes':26,'dialogueIntents':20,'workspaces':10,'commonResponsibilities':4,'componentMappings':63},
        'actualRuntimeApiCalls':0,'actualProductUiRuns':0,'actualGameRuns':0,
        'notProven':['P0/P7 implementation','runtime hidden-information noninterference','actual request replay after crash','Windows/macOS product integration','actual dialogue/utterance outcomes','actual radio reception']}
print(json.dumps(report,ensure_ascii=False))
