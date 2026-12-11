#!/usr/bin/env python3
"""Read-only cross-contract closure audit. Does not execute a product runtime.

Individual storage, DTO and native-builtin reports are separate evidence; this
audit checks that their authored interfaces, exact sources and scope agree.
"""
from pathlib import Path
import hashlib
import json
import re
import subprocess

ROOT=Path(__file__).resolve().parents[1]
BASE='36045de69b93d4649bf84e8acf35310cf7bf3ab7'
GAME_BASE='58afbb8c773e77ed449fe39c8f09456190468de1'
MASTER='docs/research-data/product-design-readiness-review-v1-2026-12-09.json'
checks=[]

def read(path):return json.loads((ROOT/path).read_text())
def sha(path):return hashlib.sha256((ROOT/path).read_bytes()).hexdigest()
def check(name,condition):
    if not condition:raise AssertionError(name)
    checks.append(name)
def ptr(value,pointer):
    if not pointer:return value
    assert pointer.startswith('/'),pointer
    for token in pointer[1:].split('/'):
        token=token.replace('~1','/').replace('~0','~')
        value=value[int(token)] if isinstance(value,list) else value[token]
    return value
def walk(value):
    if isinstance(value,dict):
        yield value
        for child in value.values():yield from walk(child)
    elif isinstance(value,list):
        for child in value:yield from walk(child)

master=read(MASTER)
storage=read('docs/research-data/product-storage-and-recovery-contract-v1-2026-12-08.json')
runtime=read('docs/research-data/product-runtime-and-packaging-contract-v1-2026-12-08.json')
command=read('docs/research-data/product-command-and-view-contract-v1-2026-12-08.json')
action=read('docs/product-design/product-action-arguments-v1.schema.json')
manifest=read('docs/product-design/runtime-manifest-v1.json')
release=read('docs/research-data/product-release-and-production-contract-v1-2026-12-08.json')
storage_report=read('docs/research-data/product-storage-contract-audit-2026-12-08.json')
command_report=read('docs/research-data/product-command-contract-audit-2026-12-08.json')
game=read('docs/research-data/current-design-freeze-readiness-audit-2026-12-08.json')['completionRevision']

check('basis_and_authority',master['basisCommit']==BASE and master['U21'] and
      not master['developmentAuthorized'] and not master['productionAuthorized'] and not master['releaseAuthorized'])
check('reports_pass_in_their_declared_scopes',storage_report['status']=='passed' and command_report['status']=='passed' and release['verification']['passed']==release['verification']['total'])
check('no_product_acceptance_claim',not storage['productRuntimeImplemented'] and not command['productRuntimeImplemented'] and not runtime['completionBoundary']['productEngineImplemented'] and not runtime['completionBoundary']['packagedOsSupportProven'] and not release['releaseAuthorized'])

for source in master['sourcePins']:
    body=(ROOT/source['path']).read_bytes()
    check('current_pin:'+source['path'],len(body)==source['bytes'] and hashlib.sha256(body).hexdigest()==source['sha256'] and
          hashlib.sha1(b'blob '+str(len(body)).encode()+b'\0'+body).hexdigest()==source['gitBlob'])
for source in master['gameBaseline']['sourcePinsAtBaseline']:
    body=subprocess.check_output(['git','show',GAME_BASE+':'+source['path']],cwd=ROOT)
    check('historical_game_pin:'+source['path'],hashlib.sha256(body).hexdigest()==source['sha256'])
check('original_game_ledger_unmodified',sha(master['gameBaseline']['path'])==master['gameBaseline']['sha256'] and
      subprocess.check_output(['git','show',GAME_BASE+':'+master['gameBaseline']['path']],cwd=ROOT)==(ROOT/master['gameBaseline']['path']).read_bytes())
previous=master['previousTechnicalBaseline']
check('previous_technical_verdict_preserved_as_history',previous['commit']==BASE and sha(previous['path'])==previous['sha256'] and
      subprocess.check_output(['git','show',BASE+':'+previous['path']],cwd=ROOT)==(ROOT/previous['path']).read_bytes())
for source in previous['sourcePinsAtBaseline']:
    body=subprocess.check_output(['git','show',BASE+':'+source['path']],cwd=ROOT)
    check('historical_technical_pin:'+source['path'],hashlib.sha256(body).hexdigest()==source['sha256'])
check('universal_completion_claim_withdrawn',master['universalCompletionClaimAccepted'] is False and len(master['findings'])==6 and
      all(f['status']=='corrected_in_design_contract' for f in master['findings']) and master['remainingResearchAndAcceptance'])
for document_name,document in [('storage',storage),('command',command),('release',release)]:
    for source in document.get('sourcePins',[]):
        if 'path' not in source or 'sha256' not in source:continue
        if source.get('uncommittedRebind'):
            # Working-tree rebind pending commit: no commit contains these
            # bytes yet, so verify against the checked-out file instead of
            # git show. The live bytes are independently verified by the
            # owning audit (the command audit checks this file's sha256
            # against the contract on every run), so this is not a weaker
            # check, only a different source of truth while the rebind is
            # uncommitted. When the change is committed, the pin's commit
            # must be updated to the new commit and the flag removed, and
            # this branch stops applying.
            body=(ROOT/source['path']).read_bytes()
        else:
            commit=source.get('commit',document['basisCommit'])
            body=subprocess.check_output(['git','show',commit+':'+source['path']],cwd=ROOT)
        check('contract_origin:'+document_name+':'+source['path'],hashlib.sha256(body).hexdigest()==source['sha256'])

dictionary=read('docs/research-data/p2-logical-field-dictionary-draft-v0.1-2026-12-03.json')
old={(o['name'],f['field']) for o in dictionary['logicalObjects'] for f in o['fields']}
new={(o['logicalObject'],f['logicalField']) for o in storage['logicalMapping'] for f in o['fields']}
check('all_33_objects_and_289_original_fields_mapped',len(storage['logicalMapping'])==33 and len(old)==289 and old==new and sum(len(o['fields']) for o in storage['logicalMapping'])==289)
check('every_field_has_a_concrete_disposition_and_locator',all(f['disposition'] and f['physicalLocation'] for o in storage['logicalMapping'] for f in o['fields']))
sql=(ROOT/'docs/product-design/product-storage-v1.sql').read_text()
tables=re.findall(r'(?im)^CREATE TABLE\s+([a-z_][a-z_0-9]*)\s*\(',sql)
check('physical_table_inventory_matches_ddl',set(tables)=={t['name'] for t in storage['physicalTables']} and len(tables)==len(storage['physicalTables']))
check('ddl_exact_hash',storage['files']['ddlSha256']==sha('docs/product-design/product-storage-v1.sql'))
check('storage_report_current_bytes',storage_report['inputs']['contractFileSha256']==sha('docs/research-data/product-storage-and-recovery-contract-v1-2026-12-08.json') and
      storage_report['inputs']['ddlSha256']==sha('docs/product-design/product-storage-v1.sql') and
      storage_report['inputs']['auditSha256']==sha('experiments/product-storage-contract-audit.py'))
check('same_application_and_save_identifiers',storage['admission']['applicationIdHex']=='0x53564731' and storage['admission']['userVersion']==1 and storage['admission']['saveVersion']=='sg-save-v1' and 'sg-save-v1' in runtime['storagePaths']['schemaPolicy'])
check('single_writer_and_EXTRA',storage['scope']['singleWriter'] and 'PRAGMA synchronous=EXTRA;' in storage['admission']['configurationSql'] and 'authority' in runtime['storagePaths']['oneWriter'])

schemas=[action,command['jsonSchemas'],runtime['jsonSchemas'],storage['jsonSchemas']]
registry={s['$id']:s for s in schemas}
resolved=0
checked_resources=set()
for schema in schemas:
    for node in walk(schema):
        if '$ref' not in node:continue
        uri=node['$ref']
        if uri.startswith('#'):
            target=schema;pointer=uri[1:]
        else:
            doc,sep,pointer=uri.partition('#')
            if doc not in checked_resources:
                check('local_schema_resource:'+doc,doc in registry)
                checked_resources.add(doc)
            target=registry[doc]
        ptr(target,pointer)
        resolved+=1
check('all_schema_refs_resolve_offline',resolved>100)
data_pointers=0
for document in [runtime,manifest,command,storage,release]:
    for node in walk(document):
        for value in node.values():
            if not isinstance(value,str):continue
            match=re.fullmatch(r'(docs/[A-Za-z0-9._/-]+\.json)#(/[^\s]*)',value)
            if not match:continue
            ptr(read(match[1]),match[2]);data_pointers+=1
check('explicit_local_data_pointers_resolve',data_pointers>0)
method_map={m['canonicalEngineMethod']:m for m in runtime['ipc']['methodMapping'] if m['domain']=='engine'}
desktop_commands={m['command'] for m in runtime['ipc']['methodMapping'] if m['domain']=='desktop'}
check('explicit_preparation_and_world_pause_methods',{'preparation.open','world.control'}<=desktop_commands and len(desktop_commands)==15 and len(runtime['ipc']['methodMapping'])==20)
check('selected_player_name_has_legal_prepare_input','playerName' in command['jsonSchemas']['$defs']['preparation']['properties'] and
      'playerName' in command['jsonSchemas']['$defs']['preparation']['required'])
check('selected_name_format_has_native_evidence',command['jsonSchemas']['$defs']['playerName']['format']=='sg-player-name-v1' and
      command_report['nameValidation']['status']=='passed' and command_report['nameValidation']['fixtureCount']>=30 and
      all(command_report['nameValidation']['observed'][k]==command['nameValidation']['authoritativeRuntime'][k] for k in ['electron','node','icu','unicode']))
actor_order=read('docs/research-data/current-action-event-binding-review-v0.1-2026-12-08.json')['finalActionAuthoring']['bindings']['actorUniverse']
check('same_admission_actor_order_in_both_contracts',command['admissionOrdering']['actorOrder']==storage['admissionOrder']['actorAliases']==actor_order)
meta_table=next(t for t in storage['physicalTables'] if t['name']=='meta_operation_receipt')
check('original_begin_context_is_a_stored_identity',meta_table['primaryKey']==['request_id'] and
      any(c['name']=='begin_preparation_binding_hash' for c in meta_table['columns']) and
      'beginPreparationBindingHash' in storage['jsonSchemas']['$defs']['RecoveryControlV1']['properties']['metaReceipts']['items']['required'])
meta_ops=storage['jsonSchemas']['$defs']['MetaOutcomeV1']['properties']['operation']['enum']
check('new_metadata_operations_persist_without_gameplay_purposes',{'preparation.open','world.control'}<=set(meta_ops))
check('five_engine_methods_match',set(method_map)=={x['canonical'] for x in command['methods']}=={'beginRun','getView','submitIntent','getReceipt','controlJob'})
for method in command['methods']:
    other=method_map[method['canonical']]
    check('method_schema:'+method['canonical'],other['command']==method['ipc'] and
          other['inputSchema']==command['jsonSchemas']['$id']+method['input'].replace('#/jsonSchemas','#') and
          other['outputSchema']==command['jsonSchemas']['$id']+method['output'].replace('#/jsonSchemas','#'))
check('bounded_transport_and_view_page_agree',runtime['ipc']['limits']['maxRequestUtf8Bytes']==command['schemaValidation']['requestSizeBytes']==262144 and
      runtime['ipc']['limits']['maxResponseUtf8Bytes']==command['schemaValidation']['responseSizeBytes']==1048576 and
      runtime['ipc']['serialization']['maxDepth']==command['schemaValidation']['deepestAllowedInputNesting']==16 and
      runtime['ipc']['limits']['viewPageRows']==128)
check('same_control_fingerprint_domain','SG-JOB-CONTROL-1' in json.dumps(runtime['ipc']) and storage['serialization']['jobControlFingerprint']['domainUtf8']=='SG-JOB-CONTROL-1\n' and 'SG-JOB-CONTROL-1' in command['jobControl']['idempotency'])
check('exact_26_purposes_no_lifecycle_purpose_added',len(command['purposeBindings'])==26 and {a['actionId'] for a in command['purposeBindings']}==set(game['release']['purposes']))
check('command_report_current_bytes',command_report['sourceSha256']['actionSchema']==sha('docs/product-design/product-action-arguments-v1.schema.json') and
      command_report['sourceSha256']['commandContract']==sha('docs/research-data/product-command-and-view-contract-v1-2026-12-08.json') and
      command['verification']['checksPassed']==command_report['checksPassed'])
check('no_same_service_ambiguous_item','offer' in action['$defs']['review.claim_service']['properties']['args']['required'] and
      {'$ref':'#/$defs/serviceOffer'} in command['jsonSchemas']['$defs']['publicValue']['oneOf'])
check('device_observed_revision_is_delivered',{'$ref':'#/$defs/deviceState'} in command['jsonSchemas']['$defs']['publicValue']['oneOf'] and
      'knownDeviceRevision' in command['jsonSchemas']['$defs']['deviceState']['properties'])
check('radio_selected_modes_exact',command['radioSelection']['modes']==['set','listen','off'] and 'seek' in command['radioSelection']['notSelected'])
check('scope_10_plus4_and63_preserved',len(command['viewPolicy']['workspaces'])==10 and len(command['viewPolicy']['sharedResponsibilities'])==4 and len(command['viewPolicy']['components'])==63)

check('exact_runtime_manifest_hash',runtime['runtimeManifestSha256']==sha('docs/product-design/runtime-manifest-v1.json'))
check('strict_schema_bundle_compile_current',runtime['verification']['strictAjv']['compilePassed'] is True)
for source in runtime['verification']['strictAjv']['schemaObjectDigests']:
    value=ptr(read(source['path']),source['pointer'])
    digest=hashlib.sha256(json.dumps(value,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()
    check('compiled_schema_digest:'+source['id'],digest==source['sha256'])
check('same_native_driver_versions',manifest['embeddedRuntime']['electron']=='45.6.1' and manifest['embeddedRuntime']['node']=='24.23.0' and
      manifest['embeddedRuntime']['sqlite']=='3.54.1' and manifest['embeddedRuntime']['driver']=='node:sqlite')
for key in ['selected-build-node','selected-electron']:
    evidence=runtime['nativeCompatibilityEvidence'][key]
    check('native_probe:'+key,evidence['report']['status']=='passed' and evidence['report']['host']=={'platform':'linux','arch':'x64'} and
          evidence['scriptSha256']==sha(evidence['scriptPath']) and not evidence['report']['releaseAcceptanceClaimed'])
native_ddl=runtime['nativeCompatibilityEvidence']['selected-electron']['report']['productDdl']
check('native_and_python_ddl_source_and_shape_agree',native_ddl['ddlSha256']==storage_report['inputs']['ddlSha256'] and
      native_ddl['schemaShapeSha256']==storage_report['environment']['schemaShapeSha256'] and
      native_ddl['schemaCounts']['table']==len(tables) and native_ddl['passedChecks']==6)
check('title_and_bundle_identity_agree',manifest['application']['displayName']==release['identity']['publicTitle']['value']=="'Til When?" and
      manifest['application']['bundleIdDarwin']==release['identity']['macBundleId']=='app.survive.game')
check('media_92_and_memory_budget_agree',len(release['production']['rasterOutputs'])==92 and len(release['production']['audioOutputs'])==11 and
      runtime['loadingAndMedia']['plannedRasterOutputCount']==92 and runtime['loadingAndMedia']['aggregateSingleCopyRgba8Bytes']==67664896 and
      runtime['loadingAndMedia']['logicalDecodedCacheLimitBytes']==67108864 and runtime['loadingAndMedia']['preloadAllOutputs'] is False)
check('all_three_user_facts_resolved',len(release['externalInputs'])==3 and all(x['resolvedForCurrentPlan'] for x in release['externalInputs']))
check('zero_upfront_policy_not_silent_spending',release['budget']['incrementalCashCapKrw']==0 and release['budget']['actualCashKrw']==0 and
      'confirmed' in release['budget']['salesDeductionsAllowed'] and not release['product']['simultaneousLaunchCurrentlyFeasible'])
check('itch_voluntary_share_has_a_design_value_without_activation',release['distribution']['itchPaymentSelection']['platformRevenueShare']['plannedPercent']==0 and
      release['distribution']['itchPaymentSelection']['platformRevenueShare']['state']=='selected_for_first_release_not_activated')
check('public_release_blocked_not_renamed_complete',master['publicReleaseReady'] is False and release['releaseAuthorized'] is False and
      runtime['packaging']['macos']['publicReleaseStatus'].startswith('BLOCKED'))

for owner in master['owners']:
    content=(ROOT/owner['path']).read_text()
    check('owner_current_pointer:'+owner['path'],'<!-- PRODUCT-DESIGN-READINESS-2026-12-09 -->' in content and '## '+owner['section'] in content and
          'product-design-readiness-review-v1-2026-12-09.json' in content)
check('README_current_entry','PRODUCT-DESIGN-READINESS-2026-12-09' in (ROOT/'README.md').read_text())
# Guarded paths must be untouched except for the approved Q23 rename of the
# package name (servive-game-project -> survive-game-project, C-02) and the
# approved playwright devDependency for test:browser: no src/ change, and
# package.json identical to BASE apart from the name field and the
# playwright devDependency. package-lock.json may be added/changed only as
# a consequence of the playwright install. Any other dependency, script or
# implementation change still fails this check.
guarded_diff=subprocess.check_output(['git','diff','--name-only',BASE,'--','src','package.json','package-lock.json'],cwd=ROOT).decode().split()
base_package=json.loads(subprocess.check_output(['git','show',BASE+':package.json'],cwd=ROOT))
current_package=json.loads((ROOT/'package.json').read_text())
expected_package={**base_package,'name':'survive-game-project','devDependencies':{'playwright':'^1.66.0'}}
check('no_implementation_or_existing_package_mutation',set(guarded_diff)<={'package.json','package-lock.json'} and
      expected_package==current_package)

report={'status':'passed','auditVersion':2,'basisCommit':BASE,'checksPassed':len(checks),'checks':checks,
        'resolvedLocalSchemaRefs':resolved,'schemaResources':list(registry),
        'counts':{'physicalTables':len(tables),'logicalObjects':33,'logicalFields':289,'gameplayPurposes':26,'engineMethods':5,'desktopMethods':len(desktop_commands),'workspaces':10,'commonResponsibilities':4,'uiComponents':63,'correctedDesignFindings':6},
        'sha256':{'master':sha(MASTER),'script':sha('experiments/product-technical-design-integration-audit.py')},
        'actualProductRuns':0,'actualWindowsMacPackagesAccepted':0,'actualAssetsCreated':0,
        'limits':'Cross-contract source/schema/scope alignment only. Individual actual DDL and builtin-driver probes retain their separate execution/platform limits; not a full gameplay, GUI, OS, durability or public-release test.'}
print(json.dumps(report,ensure_ascii=False))
