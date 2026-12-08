#!/usr/bin/env python3
"""Strict DTO/selection audit only: no engine, UI, account or product DB is run.

Uses locally installed jsonschema/referencing; no schema URL is fetched.
--name-runtime optionally runs finite Unicode fixtures in the selected Electron
builtin Node/ICU only; it does not bootstrap the product or create a window.
Prints evidence to stdout and never edits the authored contract.
"""
from pathlib import Path
from copy import deepcopy
import hashlib
import json
import sys
import platform
import argparse
import os
import subprocess
from importlib.metadata import version
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--name-runtime', type=Path,
                    help='Selected Electron executable; runs only finite Intl name fixtures in ELECTRON_RUN_AS_NODE=1 mode')
options = parser.parse_args()

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'docs/research-data'
ACTION_PATH = ROOT / 'docs/product-design/product-action-arguments-v1.schema.json'
CONTRACT_PATH = DATA / 'product-command-and-view-contract-v1-2026-12-08.json'
STORAGE_PATH = DATA / 'product-storage-and-recovery-contract-v1-2026-12-08.json'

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
storage_schema = read(STORAGE_PATH)['jsonSchemas']
registry = Registry().with_resources([
    (s['$id'], Resource.from_contents(s)) for s in [action, wire, storage_schema]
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
start={'requestId':'start.1','preparation':{'selection':{'seasonStart':'03-01 18:00','reserveProfile':'reference.HP'},'cart':{'full500':0,'empty750':0},'playerName':'정민재'}}
bv=validator(wire,'beginRunInput')
check('zero_purchase_valid_start_shape',bv.is_valid(start))
without_name=deepcopy(start);without_name['preparation'].pop('playerName')
check('preparation_missing_player_name_rejected_without_default',not bv.is_valid(without_name))
wrong_name=deepcopy(start);wrong_name['preparation']['playerName']=24
check('preparation_non_string_name_rejected',not bv.is_valid(wrong_name))
edited_name=deepcopy(start);edited_name['preparation']['playerName']='이민재'
check('edited_player_name_has_canonical_start_shape',bv.is_valid(edited_name))
check('P_preview_uses_same_required_preparation',gv.is_valid({'runId':None,'workspace':'P','cursor':None,'preparationDraft':edited_name['preparation']}))
check('P_preview_cannot_omit_name',not gv.is_valid({'runId':None,'workspace':'P','cursor':None,'preparationDraft':without_name['preparation']}))
preview={'kind':'preparation_preview','preparation':edited_name['preparation']}
check('typed_preparation_preview_is_a_public_value',validator(wire,'publicValue').is_valid(preview))
preview['preparation']=without_name['preparation']
check('typed_preparation_preview_requires_same_name',not validator(wire,'publicValue').is_valid(preview))
check('name_grapheme_bound_is_not_code_point_maxLength',wire['$defs']['playerName'].get('format')=='sg-player-name-v1' and
      'maxLength' not in wire['$defs']['playerName'] and contract['nameValidation']['authoritativeRuntime']['icu']=='78.2')
long_name='a'+'\u0338'*4096
known_name={'kind':'known_name','name':long_name}
check('long_single_grapheme_name_has_exact_public_value',validator(wire,'publicValue').is_valid(known_name))
name_row={'componentId':'W.debrief','rowId':'own.name.1','label':'이름','subjectRef':'actor.P',
          'value':known_name,'epistemic':'self_current','observedAt':0,'receivedAt':0,'sourceRef':None}
check('known_name_uses_existing_public_row_authority_fields',validator(wire,'publicRow').is_valid(name_row))
debrief={'schemaVersion':1,'terminalId':'terminal.1','outcome':'SURVIVED','atMinute':80640,
         'causes':[],'questionRefs':[],'observedRows':[name_row],'noFutureOrWholeJournalDisclosure':True}
check('long_known_name_round_trips_through_debrief_projection_shape',validator(storage_schema,'DebriefProjectionV1').is_valid(debrief))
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
actor_order=read(DATA/'current-action-event-binding-review-v0.1-2026-12-08.json')['finalActionAuthoring']['bindings']['actorUniverse']
check('new_P0_tie_reuses_exact_authored_actor_order',contract['admissionOrdering']['actorOrder']==actor_order and len(actor_order)==25)
check('entry_and_retry_use_explicit_preparation_command','preparation.open' in by_id['E.run']['selectedLimit'] and
      'run.closeReview' in by_id['W.retry']['selectedLimit'] and 'preparation.open' in by_id['W.retry']['selectedLimit'])
check('SET004_world_pause_is_separate_from_own_job_control','world.control' in by_id['X.settings']['selectedLimit'] and
      'job.control' in by_id['X.settings']['selectedLimit'])
for source in contract['sourcePins']:
    check('source_sha:'+source['path'],hashlib.sha256((ROOT/source['path']).read_bytes()).hexdigest()==source['sha256'])
check('action_schema_exact_sha',hashlib.sha256(ACTION_PATH.read_bytes()).hexdigest()==contract['schemaFiles'][0]['sha256'])
check('U21_and_implementation_boundary',contract['U21'] and not contract['productRuntimeImplemented'] and not contract['developmentAuthorized'])

name_runtime_report={'status':'not_run','reason':'Pass --name-runtime with the selected Electron executable for authoritative Intl semantic fixtures. Python JSON Schema checks above validate shape only; custom format assertion is not claimed.'}
if options.name_runtime:
    family='👨\u200d👩\u200d👧\u200d👦'
    fixtures=[
        {'id':'one_grapheme','value':'가','valid':True},
        {'id':'explicit_suggestion','value':'정민재','valid':True},
        {'id':'edited_name','value':'이민재','valid':True},
        {'id':'twenty_four_graphemes','value':'가'*24,'valid':True},
        {'id':'twenty_five_graphemes','value':'가'*25,'valid':False},
        {'id':'empty','value':'','valid':False},
        {'id':'only_space','value':' ','valid':False},
        {'id':'leading_space_not_silently_trimmed','value':' 정민재','valid':False},
        {'id':'trailing_space_not_silently_trimmed','value':'정민재 ','valid':False},
        {'id':'decomposed_hangul_not_silently_normalized','value':'\u1100\u1161','valid':False},
        {'id':'composed_accent','value':'é','valid':True},
        {'id':'decomposed_accent_not_silently_normalized','value':'e\u0301','valid':False},
        {'id':'multi_code_point_single_grapheme','value':'a\u0338','valid':True},
        {'id':'twenty_four_multicodepoint_graphemes','value':'a\u0338'*24,'valid':True},
        {'id':'twenty_five_multicodepoint_graphemes','value':'a\u0338'*25,'valid':False},
        {'id':'ZWJ_family_single_grapheme','value':family,'valid':True},
        {'id':'twenty_four_ZWJ_graphemes','value':family*24,'valid':True},
        {'id':'twenty_five_ZWJ_graphemes','value':family*25,'valid':False},
        {'id':'interior_space_is_visible_text','value':'김 민재','valid':True},
        {'id':'C0_newline','value':'가\n나','valid':False},
        {'id':'NUL','value':'가\x00나','valid':False},
        {'id':'C1_control','value':'가\x85나','valid':False},
        {'id':'unpaired_high_surrogate','value':'\ud800','valid':False},
        {'id':'unpaired_low_surrogate','value':'\udc00','valid':False},
        {'id':'markup_is_only_data','value':'<b>가</b>','valid':True},
        {'id':'zero_width_space_without_visible_base','value':'\u200b','valid':False},
        {'id':'ZWJ_without_visible_base','value':'\u200d','valid':False},
        {'id':'visible_hangul_name','value':'한글','valid':True},
        {'id':'visible_ZWJ_scientist','value':'👩\u200d🔬','valid':True},
        {'id':'visible_single_grapheme_4097_code_points','value':long_name,'valid':True},
    ]
    harness=r'''
import { readFileSync } from 'node:fs';
const input=JSON.parse(readFileSync(0,'utf8'));
const observed={electron:process.versions.electron,node:process.versions.node,icu:process.versions.icu,unicode:process.versions.unicode};
for(const [key,value] of Object.entries(input.expected)) if(observed[key]!==value) throw new Error('Wrong selected name runtime: '+key);
const segmenter=new Intl.Segmenter('ko-KR',{granularity:'grapheme'});
const results=input.fixtures.map(({id,value})=>{
 const wellFormed=typeof value==='string' && value.isWellFormed();
 const graphemes=wellFormed?[...segmenter.segment(value)].length:null;
 const hasVisibleBase=wellFormed && [...value].some(ch=>/[\p{L}\p{N}\p{P}\p{S}]/u.test(ch) && !/\p{Default_Ignorable_Code_Point}/u.test(ch));
 const valid=wellFormed && value===value.trim() && value===value.normalize('NFC') && !/\p{Cc}/u.test(value) && hasVisibleBase && graphemes>=1 && graphemes<=24;
 return {id,inputEscaped:JSON.stringify(value),valid,hasVisibleBase,graphemeClusters:graphemes,codePoints:wellFormed?[...value].length:null,utf16CodeUnits:value.length};
});
process.stdout.write(JSON.stringify({observed,results,productBootstrapRuns:0,browserWindowsCreated:0,uiRuns:0}));
'''
    expected={key:contract['nameValidation']['authoritativeRuntime'][key] for key in ['electron','node','icu','unicode']}
    environment=os.environ.copy();environment['ELECTRON_RUN_AS_NODE']='1'
    result=subprocess.run([str(options.name_runtime.resolve()),'--input-type=module','-e',harness],
                          input=json.dumps({'expected':expected,'fixtures':fixtures},ensure_ascii=True),
                          text=True,capture_output=True,check=True,env=environment,timeout=30)
    name_runtime_report=json.loads(result.stdout)
    check('selected_authoritative_name_runtime',name_runtime_report['observed']==expected)
    check('name_fixture_count',len(name_runtime_report['results'])==len(fixtures))
    for fixture,actual_name in zip(fixtures,name_runtime_report['results'],strict=True):
        check('player_name_semantic:'+fixture['id'],actual_name['id']==fixture['id'] and actual_name['valid']==fixture['valid'])
    with options.name_runtime.open('rb') as name_binary:
        name_binary_sha256=hashlib.file_digest(name_binary,'sha256').hexdigest()
    name_runtime_report.update({'status':'passed','fixtureCount':len(fixtures),
        'binarySha256':name_binary_sha256,
        'harnessSha256':hashlib.sha256(harness.encode()).hexdigest(),
        'scope':'Exact selected Electron builtin Intl validates finite player-name fixtures only; no GUI, runtime API, storage initialization, authority adapter or product execution.'})

report={'status':'passed','auditVersion':2,'dateKst':'2026-12-09','checksPassed':len(checks),'checks':checks,
        'environment':{'python':platform.python_version(),'jsonschema':version('jsonschema'),'platform':sys.platform},
        'sourceSha256':{'actionSchema':hashlib.sha256(ACTION_PATH.read_bytes()).hexdigest(),'commandContract':hashlib.sha256(CONTRACT_PATH.read_bytes()).hexdigest(),
                        'storageSchemaForDebriefNameProjection':hashlib.sha256(json.dumps(storage_schema,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()},
        'counts':{'purposes':26,'dialogueIntents':20,'workspaces':10,'commonResponsibilities':4,'componentMappings':63,'engineMethods':len(contract['methods'])},
        'nameValidation':name_runtime_report,
        'actualRuntimeApiCalls':0,'actualProductUiRuns':0,'actualGameRuns':0,
        'notProven':['P0/P7 implementation','runtime hidden-information noninterference','actual request replay after crash','Windows/macOS product integration','actual dialogue/utterance outcomes','actual radio reception','actual preparation renderer normalization/text-node rendering','actual genesis actor/own-name persistence']}
print(json.dumps(report,ensure_ascii=False))
