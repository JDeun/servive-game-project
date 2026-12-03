#!/usr/bin/env python3
"""Validate/materialize U210 static task candidates over the immutable U209 review.

No clock, reducer, scheduler, world generator, SQLite or game execution occurs.
Expected cases are authored documents; checks audit their records and arithmetic.
"""
import argparse
import copy
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'docs/research-data'
CONTRACT = DATA / 'p2-selected-task-stage-contracts-draft-v0.1-2026-12-04.json'
OUTPUT = DATA / 'p2-catalogue-review-package-v0.3-2026-12-04.json'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def encode(value):
    return (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + '\n').encode()


def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()


def blob(raw):
    return hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest()


def at(value, pointer):
    if pointer == '':
        return value
    require(pointer.startswith('/'), 'invalid JSON pointer: ' + pointer)
    for token in pointer[1:].split('/'):
        token = token.replace('~1', '/').replace('~0', '~')
        value = value[int(token)] if isinstance(value, list) else value[token]
    return value


def walk(value, path=''):
    yield path, value
    if isinstance(value, dict):
        for key, child in value.items():
            yield from walk(child, path + '/' + key.replace('~', '~0').replace('/', '~1'))
    elif isinstance(value, list):
        for i, child in enumerate(value):
            yield from walk(child, path + '/' + str(i))


def positive_integer(value):
    return type(value) is int and value > 0


def build(candidate_override=None):
    contract_bytes = CONTRACT.read_bytes()
    s = json.loads(contract_bytes) if candidate_override is None else copy.deepcopy(candidate_override)
    if candidate_override is not None:
        contract_bytes = encode(s)
    checks = []

    def passed(name, details):
        checks.append({'id': name, 'passed': True, 'details': details})

    inputs, path_ids = {}, {}
    for pin in s['sourcePins']:
        raw = (ROOT / pin['path']).read_bytes()
        require(blob(raw) == pin['gitBlobSha'], 'source Git blob changed: ' + pin['path'])
        require(hashlib.sha256(raw).hexdigest() == pin['sha256'] and len(raw) == pin['byteLength'], 'source bytes changed: ' + pin['path'])
        require(pin['sourceId'] not in inputs, 'duplicate source ID')
        inputs[pin['sourceId']] = json.loads(raw) if pin['format'] == 'json' else raw.decode()
        path_ids[pin['path']] = pin['sourceId']
    passed('current_source_pins', {'files':len(inputs), 'jsonFiles':sum(p['format']=='json' for p in s['sourcePins']), 'markdownFiles':sum(p['format']=='markdown' for p in s['sourcePins']), 'checks':['Git blob','SHA256','byte length'], 'SQLiteReopened':False})

    base = inputs['baseReviewV02']
    selection = inputs['u209Selection']
    parent_content = {k:v for k,v in base.items() if k != 'integrity'}
    require(hashlib.sha256(canonical(parent_content)).hexdigest() == base['integrity']['contentSha256'], 'parent review content digest changed')
    require(base['integrity']['passed'] == base['integrity']['total'] == 9, 'parent historical check count')
    require(base['selectedConfigurationReview'] == selection, 'parent selected candidate mismatch')
    require(len(base['tables']) == 43 and sum(map(len,base['tables'].values())) == 1605, 'original table population')
    require(len(base['contextContracts']) == 22 and len(base['selectedFieldReview']) == 393 and len(base['configurationReviewIndex']) == 157, 'parent review population')
    passed('parent_review_identity', {'historicalU209Groups':9, 'originalTables':43, 'originalRows':1605, 'contexts':22, 'detailedFieldRows':393, 'U209IndexRows':157, 'historicalSQLiteEvidenceRerun':False})

    pointer_visits = raw_comparisons = 0
    aliases = s['sourceAliases']
    for path, value in walk(s):
        if not isinstance(value, dict) or 'jsonPointer' not in value:
            continue
        source_id = aliases.get(value.get('sourceId'), value.get('sourceId'))
        locator_path = value.get('path', value.get('repositoryPath'))
        if locator_path is not None:
            require(locator_path in path_ids, 'unpinned source path at ' + path)
            require(source_id in [None,path_ids[locator_path]], 'source path/alias mismatch at '+path)
            source_id = path_ids[locator_path]
        require(source_id in inputs and not isinstance(inputs[source_id], str), 'unknown JSON source at ' + path)
        original = at(inputs[source_id], value['jsonPointer'])
        pointer_visits += 1
        if 'sourceValue' in value:
            require(original == value['sourceValue'], 'raw source snapshot changed at '+path)
            raw_comparisons += 1
    for ref in s['documentReferences']:
        require(isinstance(inputs[ref['sourceId']], str) and ref['section'], 'document locator')
    passed('source_locators_and_literal_values', {'pointerVisits':pointer_visits, 'exactSourceValueComparisons':raw_comparisons, 'pinnedDocumentReferences':len(s['documentReferences'])})

    canonical_refs = {(r['value']['kind'],r['value']['id']) for r in base['tables']['definitions']}
    kinds = {k for k,_ in canonical_refs}
    typed_visits = 0
    for path,value in walk(s):
        if isinstance(value,dict) and value.get('kind') in kinds and 'id' in value:
            require((value['kind'],value['id']) in canonical_refs,'unknown canonical reference at '+path)
            typed_visits += 1
    task_map = {t['id']:t for t in s['taskContracts']}
    require(len(task_map)==len(s['taskContracts'])==2 and set(task_map)=={'U210-T01','U210-T07'},'selected task population')
    selected_map = {t['id']:t for t in selection['taskConfigurations']}
    for task in task_map.values():
        original = selected_map[task['taskConfigurationRef']]
        for new,old in [('sourceTaskRef','sourceTaskRef'),('operationVariant','operationVariant'),('selectedRoleBindings','selectedRoleBindings'),('selectedActionProfileRefs','selectedActionProfileRefs'),('compatibilityRelationRef','selectedCompatibilityRelationRef')]:
            require(task[new] == original[old], 'selected pair/scope changed: '+task['id']+'/'+new)
        require(task['taskUnit']==original['taskUnit']['unit'], 'selected task unit changed')
        require(task['commonContractRef']==s['commonContract']['id'],'common contract reference')
        require(task['version']=='0.1' and task['epistemic']=='H','candidate version/epistemic')
        require(all(task[k] is False for k in ['approved','enabled','runtimeImplemented']),'task implicitly adopted')
        require(all(task[k] is None for k in ['actualAssetRefs','actualQuantities','actualRights']),'world binding invented')
    for field in s['fieldBindingProgress']:
        original = at(inputs['tasks'],field['source']['jsonPointer'])
        require(field['definitionRef']==original['definitionRef'] and field['field']==original['field'],'binding source identity')
        require(field['sourceTaskRef'] in original['proposal']['taskRefs'] and field['contractRef'] in task_map,'binding task reference')
        require(field['originalFieldResolved'] is False and original['originalFieldValuePreserved'] is None,'source field closed')
    passed('exact_selected_pairs_and_typed_references', {'typedReferenceVisits':typed_visits,'contracts':2,'participantBindings':4,'fieldBindings':2,'canonicalDefinitions':len(canonical_refs),'newCanonicalDefinitions':0})

    source_nulls = [v for t in inputs['tasks']['taskCards'] for v in t['durationParameters']['values'].values()]
    require(len(source_nulls)==36 and all(v is None for v in source_nulls),'historical duration values overwritten')
    require(len(s['durationDecisions'])==6,'selected duration count')
    expected_duration_pairs={(t['id'],phase) for t in task_map.values() for phase in ['preparation','work','verify']}
    actual_duration_pairs=[(d['contractRef'],d['phase']) for d in s['durationDecisions']]
    require(len(set(actual_duration_pairs))==6 and set(actual_duration_pairs)==expected_duration_pairs,'duration decision duplicate or missing task phase')
    require(len({d['id'] for d in s['durationDecisions']})==6,'duplicate duration decision ID')
    unit_ids = set()
    for task in task_map.values():
        plan = task['timePlan']
        require(plan['unit']=='fictional_minute' and plan['epistemic']=='H' and plan['physicalMeasurementClaim'] is False,'time unit/basis')
        require(set(plan['phaseMinutes'])=={'preparation','work','verify'},'unknown phase')
        require(all(positive_integer(v) for v in plan['phaseMinutes'].values()),'invalid authored phase duration')
        require(all(positive_integer(u['minutes']) and u['minutes']==1 for u in plan['units']),'invalid commit unit duration')
        require([u['phase'] for u in plan['units']]==['preparation']+['work']*plan['phaseMinutes']['work']+['verify'],'unit stage order')
        for phase,minutes in plan['phaseMinutes'].items():
            require(sum(u['minutes'] for u in plan['units'] if u['phase']==phase)==minutes,'phase/unit duration disagreement')
        require(sum(plan['phaseMinutes'].values())==plan['normalFirstPathTotalMinutes'],'nominal total mismatch')
        require(plan['actualElapsedMinutes'] is None and plan['defaultDurationMinutes'] is None,'runtime/default time invented')
        require(plan['resumePreparationMinutes']==s['commonContract']['pauseResumeCancel']['resumePrepMinutes']==1,'resume preparation mismatch')
        for unit in plan['units']:
            require(unit['id'] not in unit_ids,'duplicate commit unit ID')
            unit_ids.add(unit['id'])
        for row in task['effectRows']:
            require(row['unitRef'] in {u['id'] for u in plan['units'] if u['phase']=='work'},'effect references non-work unit')
    for d in s['durationDecisions']:
        require(d['contractRef'] in task_map and d['candidateValue']==task_map[d['contractRef']]['timePlan']['phaseMinutes'][d['phase']],'duration decision value')
        require(positive_integer(d['candidateValue']) and d['epistemic']=='H' and d['unit']=='fictional_minute','duration decision type/basis')
        source_task=task_map[d['contractRef']]['sourceTaskRef']
        source_phase='verification' if d['phase']=='verify' else d['phase']
        source_key=source_task+'.'+source_phase+'Minutes'
        source_index=next(i for i,t in enumerate(inputs['tasks']['taskCards']) if t['id']==source_task)
        require(d['sourceParameterKey']==source_key and d['source']['jsonPointer']=='/taskCards/'+str(source_index)+'/durationParameters/values/'+source_key,'duration source parameter mapping')
        require(d['source']['sourceValue'] is None and d['sourceOverwritten'] is False and d['approved'] is False,'duration source overwritten/adopted')
    require(len(unit_ids)==9,'commit unit count')
    passed('duration_and_explicit_commit_units', {'selectedPhaseValues':6,'explicitOneMinuteUnits':9,'normalCanMinutes':task_map['U210-T01']['timePlan']['normalFirstPathTotalMinutes'],'normalWipeMinutes':task_map['U210-T07']['timePlan']['normalFirstPathTotalMinutes'],'sourceNullValuesPreserved':36,'unselectedPhaseValues':30,'resumePreparationMinutes':1})

    common = s['commonContract']
    require(all(common[k] is False for k in ['approved','enabled','runtimeImplemented']),'common contract implicitly adopted')
    phases = [p['id'] for p in inputs['world']['phases']]
    require(common['minuteBoundary']['orderedClockPhaseIds']==phases==['P0','P1','P2','P3','P4','P5','P6','P7'],'world phase order changed')
    require(common['minuteBoundary']['resolutionPhaseRef']=='clock.P4' and common['minuteBoundary']['commitPhaseRef']=='clock.P7','phase identity')
    jobs = common['lifecycle']['jobStates']
    envelopes = common['lifecycle']['envelopeOutcomesNotJobStates']
    require(set(jobs)=={'pending','running','paused','completed','failed','cancelled','terminal_incomplete'},'job lifecycle vocabulary')
    require(set(envelopes)=={'rejected','system_error'} and set(jobs).isdisjoint(envelopes),'envelope/job distinction')
    require(set(jobs+envelopes)=={r['id'] for r in inputs['world']['statuses']},'source status coverage')
    require(common['lifecycle']['partialIsJobState'] is False and 'partial' not in jobs,'partial status introduced')
    require(common['clock']['midnightReset'] is False and common['clock']['newDailyActionBudget'] is False,'extra clock/reset')
    require(common['admission']['hiddenAdmissionChecksAllowed'] is False,'hidden admission oracle')
    require(common['admission']['publicRejectionMinutes']==common['admission']['readViewSaveReceiptMinutes']==0,'public rejection/read cost')
    require('taggedUnitRef' in common['requestIdentity']['idempotencyKeyForCommittedEffect'],'untagged resume ordinal')
    identity_rules={r['effectClass']:r for r in common['requestIdentity']['effectIdentityRules']}
    require(len(identity_rules)==len(common['requestIdentity']['effectIdentityRules'])==4,'effect identity classes')
    require(identity_rules['physical_work']['tagKind']=='plan_unit' and identity_rules['physical_work']['stableAcrossResume'] is True,'work identity unstable across resume')
    require(identity_rules['stage_attempt_observation_or_outcome']['tagKind']=='stage_attempt' and identity_rules['stage_attempt_observation_or_outcome']['ordinalField']=='attemptOrdinal' and identity_rules['stage_attempt_observation_or_outcome']['newActualAttemptGetsNewOrdinal'] is True,'repeated observation identity collision')
    require(identity_rules['resume_preparation']['tagKind']=='resume_preparation' and identity_rules['resume_preparation']['ordinalField']=='resumeOrdinal','resume identity collision')
    require(identity_rules['job_completion']['tagKind']=='job_completion' and identity_rules['job_completion']['maximumCommitsPerJob']==1,'duplicate final completion')
    require(all(r['sameRequestReusesIdentity'] is True for r in identity_rules.values()),'retry allocates new observation/effect identity')
    journal_fields = {f['field'] for f in inputs['dictionary']['logicalObjects'][25]['fields']}
    require(journal_fields.issubset(set(common['authorityAndReceipts']['privateJournalRequired'])),'required journal field missing')
    require(common['authorityAndReceipts']['journalEventAndEffectRefsBothRequired'] is True,'journal loses external events')
    require(len(common['phaseNamespace']['mapping'])==8,'clock namespace map')
    for i, row in enumerate(common['phaseNamespace']['mapping']):
        require(row['localRef']=='clock.P'+str(i) and row['originalId']==phases[i],'clock namespace source mapping')
    passed('clock_lifecycle_authority_and_receipt_boundary', {'clockPhases':8,'jobStates':7,'envelopeOutcomes':2,'requiredJournalFields':len(journal_fields),'partialIsStatus':False,'sameClockAndNoMidnightReset':True})

    can = task_map['U210-T01']; cd = can['domainContract']
    target = cd['targetStateContract']; tool = cd['toolConditionContract']
    require(target['proposedFields']['openingProgressUnits']['allowed']==[0,1,2],'can progress domain')
    require([(r['openingProgressUnits'],r['sealIntegrity']) for r in target['supportedClosureStates']]==[(0,'intact'),(1,'breached'),(2,'breached')],'closure coherence')
    require(target['proposedFields']['breachHistoryState']['allowed']==['not_breached','recorded','preexisting_time_unknown'],'breach history domain')
    require(target['firstWorkCommit']['backfillMissingPreexistingBreachTime'] is False,'prior breach timestamp invented')
    require(all(f['actualValue'] is None for f in target['proposedFields'].values()),'actual target initial state created')
    require(tool['candidateCapacityUnits']==tool['runtimeRange']['maximum']==12 and tool['runtimeRange']['minimum']==0,'can wear range')
    require(tool['actualRemaining'] is None and tool['initializeFromCapacityAutomatically'] is False,'can wear initial fill invented')
    require(len(can['effectRows'])==2,'can effect rows')
    for i,e in enumerate(can['effectRows']):
        require((e['fromProgress'],e['toProgress'])==(i,i+1),'can progress increment')
        require(e['toolReserveMinimum']==1 and e['toolReserveDelta']==-tool['debitPerCommittedWorkQuantum']==-1,'opening without atomic wear')
        require(e['sealAfter']=='breached' and e['sealedStorageConditionAfter'] is False,'sealed storage after breach')
        require(e['foodAmountDelta']==e['newAssetCount']==e['newLotCount']==0 and e['atomicTargetAndTool'] is True,'can extra inventory or split commit')
    for entry in can['entryPaths']:
        require(entry['work']==2-entry['openingProgressUnits'],'remaining can work')
        require(entry['preparation']==entry['verification']==1 and entry['total']==entry['preparation']+entry['work']+entry['verification'],'can entry duration')
    quantity = cd['quantitiesAndEffects']
    source_can = inputs['items']['profiles'][144]['draft']
    require((quantity['sourcePackagingMassG'],quantity['sourceNominalContentG'],quantity['sourceNominalPackedMassG'])==(source_can['packagingMassG'],source_can['nominalContentG'],source_can['massG']),'can source mass meaning')
    require(quantity['foodConsumptionByThisContract'] is False and quantity['newLidOrScrapCreated'] is False,'can extra effect')
    require(cd['outcomeAndLifecycle']['staleWorkGuardAfterPreparation']['noDuplicateEffectOrFalseCredit'] is True,'cross-job duplicate progress')
    passed('can_partial_breach_and_finite_tool_state', {'openingStates':3,'breachHistoryStates':3,'workEffectRows':2,'wearCapacityCandidate':12,'normalWearDebit':2,'freshEntryMinutes':[r['total'] for r in can['entryPaths']],'newFoodOrLidOutputs':0})

    wipe = task_map['U210-T07']; wd=wipe['domainContract']
    scope=wd['surfaceScopeModel']; wt=wd['distinctStateOwners']['actualTool']
    require(scope['partsPerScope']==len(set(scope['localPartKeys']))==3,'wipe scope partition')
    require(wt['contactSlotCapacity']==len(set(wt['localContactSlotKeys']))==3,'towel slot capacity')
    require(wt['candidateSlotStates']==['eligible_clear_A','captured_A','ineligible_A'],'slot legal state or unassigned conflation')
    require(wt['actualInitialSlotStates'] is None and wt['actualInitialMoistureState'] is None and scope['actualInitialPartStates'] is None,'actual clean towel/surface created')
    require(wt['notDefaultClean'] is True,'default clean tool')
    require([e['scopePartKey'] for e in wipe['effectRows']]==scope['localPartKeys'],'wipe effect scope coverage')
    for e in wipe['effectRows']:
        require(e['sameMinuteCostForEitherBranch']==1 and e['qualitativeStateOnlyNotGramsOrMl'] is True,'wipe unit conversion/time')
        capture, empty = e['branches']
        require(capture['kind']=='capture_A' and (capture['surfaceBefore'],capture['surfaceAfter'])==('present_A','absent_A'),'wipe capture target states')
        require((capture['slotBefore'],capture['slotAfter'])==('eligible_clear_A','captured_A'),'invalid used slot contact')
        require(capture['representedSurfaceResidueDelta']==-1 and capture['capturedSlotDelta']==1 and capture['contactCount']==1,'one-sided qualitative residue transfer')
        require(empty['kind']=='already_absent_A' and empty['surfaceBefore']==empty['surfaceAfter']=='absent_A','empty surface branch')
        require(empty['slotBefore'] is None and empty['slotAfter'] is None and empty['representedSurfaceResidueDelta']==empty['capturedSlotDelta']==empty['contactCount']==0,'empty surface creates load')
        require(all(b['newAssetCount']==b['newLotCount']==0 and b['atomicTargetAndTool'] is True for b in e['branches']),'wipe new inventory/split commit')
    require(wd['refinement']['newCanonicalItemsOrResourceTypes']==wd['refinement']['newActualAssetsOrLots']==0,'wipe creates canonical/runtime data')
    passed('wipe_coverage_and_finite_qualitative_transfers', {'scopeParts':3,'persistentContactSlots':3,'workVisits':3,'conditionalEffectRows':6,'newWaterMaterialOrInventoryOutputs':0,'physicalMassOrSafetyClaim':False})

    all_cases=[c for t in s['taskContracts'] for c in t['expectedCases']]+s['boundaryCases']
    require(len(all_cases)==len({c['id'] for c in all_cases})==34,'expected case identity/count')
    require(all(c['executed'] is False for c in all_cases),'expected case reported as execution')
    require(s['tracePolicy']['executed'] is False and s['tracePolicy']['runtimeTestResults'] is False,'trace execution claim')
    cr={c['id'].rsplit('-',1)[-1]:c['expectedFacts'] for c in can['expectedCases']}
    require(cr['R01']['elapsedMinutes']==4 and cr['R01']['atElapsed2']['toolReserve']-cr['R01']['final']['toolReserve']==1,'normal can fact arithmetic')
    require(cr['R02']['totalTaskMinutesAcrossJobs']==cr['R02']['atCancel']['elapsedMinutes']+cr['R02']['freshJobAdditionalMinutes']==5,'cancel/new can arithmetic')
    require(cr['R03']['totalTaskMinutesExcludingOtherWaitingOrRecovery']==cr['R03']['atPause']['committedElapsedMinutes']+cr['R03']['resumeTaskMinutes']==6,'interrupted can arithmetic')
    require(cr['R04']['oldToolReserveAfter']==0 and cr['R04']['newToolReserveAfter']==4 and cr['R04']['newToolInitializedTo12'] is False,'tool replacement fact')
    require(cr['R06']['totalTaskMinutesExcludingExternalRecovery']==cr['R06']['afterBlockedVerification']['elapsedMinutes']+cr['R06']['resumeTaskMinutes']==6 and cr['R06']['workRepeats']==0,'verify obstruction fact')
    require(cr['R08']['elapsedMinutes']==2 and cr['R08']['workCommitCount']==0 and cr['R08']['toolReserve']==0,'opened no-work path')
    require(cr['R09']['additionalMinutes']==cr['R09']['additionalWear']==cr['R09']['additionalProgress']==0,'retry changes work')
    require(cr['R10']['persistedElapsedMinutes']==2 and cr['R10']['persistedTargetProgress']==1 and cr['R10']['persistedToolReserve']==11 and cr['R10']['resultClass']=='system_error','system error retains draft')
    require(cr['R11']['elapsedMinutes']==3 and cr['R11']['secondWorkCommitted'] is False,'P3 order fact')
    require(cr['R13']['originalJobAdditionalWorkCommits']==0 and cr['R13']['originalToolReserve']==11 and cr['R13']['otherJobWorkClaimedAsOwn'] is False and cr['R13']['actualFirstBreachWorldMinute'] is None,'cross-job attribution/history fact')
    wr={c['id'].split('-W',1)[1].split('_',1)[0]:c for c in wipe['expectedCases']}
    for key in ['01','02','03','04']:
        c=wr[key]; fixture=c['fixture']; ex=c['expected']
        present=sum(v=='present' for v in fixture['surfaceA'])
        occupied=sum(v.startswith('captured') for v in fixture['slots'])
        clear=sum(v=='clear' for v in fixture['slots'])
        if ex['lifecycle']=='completed':
            require(clear>=present and ex['capturedSlots']==occupied+present<=3 and ex['elapsedMinutes']==5,'wipe expected capacity conservation')
            require(ex['visitedParts']==3,'wipe visit coverage fact')
        else:
            require(clear<present and ex['capturedSlots']==occupied and ex['newCaptures']==0 and ex['elapsedMinutes']==1,'wipe insufficient capacity fact')
    require(wr['05']['newJobExpected']['combinedElapsedMinutes']==wr['05']['firstJobExpected']['elapsedMinutes']+wr['05']['newJobExpected']['additionalMinutes']==7,'new wipe plan arithmetic')
    require(wr['05']['newJobExpected']['capturedSlots']==wr['05']['firstJobExpected']['capturedSlots']+wr['05']['newJobExpected']['newCaptures']==3,'wipe new job refills slots')
    require(wr['06']['resumedExpected']['combinedElapsedMinutes']==wr['06']['pausedExpected']['elapsedMinutes']+sum(wr['06']['resumedExpected'][k] for k in ['revalidationMinutes','remainingWorkMinutes','verificationMinutes'])==6,'wipe resume arithmetic')
    for key,total in [('07',7),('08',6)]:
        require(wr[key]['resumedExpected']['combinedElapsedMinutes']==wr[key]['pausedExpected']['elapsedMinutes']+wr[key]['resumedExpected']['additionalMinutes']==total,'wipe interrupted duration')
    require(wr['09']['expected']['lifecycle']=='failed' and wr['09']['expected']['capturedSlots']==3 and wr['09']['expected']['verificationCommitted'] is False,'recontamination fact loses prior effects')
    passed('authored_task_expected_fact_consistency', {'canExpectedCases':13,'wipeExpectedCases':12,'executedCases':0,'checks':'static declared arithmetic, capacity balances and selected boundary facts; no transition interpreter'})

    bc={c['id']:c for c in s['boundaryCases']}
    require(len(bc)==9,'boundary case count')
    for c in bc.values():
        inp,ex=c['input'],c['expected']
        expected_delta=inp['advanceToMinute']-inp['currentMinute'] if 'advanceToMinute' in inp else 0
        require(ex['worldMinuteDelta']==expected_delta,'boundary time baseline')
        require(ex['gameplayLossCreated'] is False,'boundary fabricated loss')
    for key in ['U210-BC01','U210-BC02','U210-BC03','U210-BC04','U210-BC05','U210-BC06','U210-BC07']:
        require(bc[key]['expected']['committedTaskEffectsDelta']==0,'blocked/retried boundary gets task effect')
    ordered=bc['U210-BC05']['expected']['orderedActualEventsAndEffects']
    require([e['kind'] for e in ordered]==['event','effect','effect'],'boundary journal omitted event/effect')
    require(len({e['ref'] for e in ordered})==len(ordered) and all(e['ref'].startswith('case-') for e in ordered),'symbolic journal references')
    require(bc['U210-BC06']['expected']['draftTimeEventsEffectsObservationsReceiptsAndJournalDiscardedTogether'] is True,'system error split rollback')
    require(bc['U210-BC07']['expected']['taskEffectReapplied'] is False,'lost response replay')
    require(bc['U210-BC08']['expected']['reservationOrCapacityRefilled'] is False,'midnight refill')
    require(bc['U210-BC09']['expected']['jobStatus']=='completed' and bc['U210-BC09']['expected']['overwrittenAsTerminalIncomplete'] is False,'deadline overwrites eligible completion')
    passed('authored_clock_boundary_fact_consistency', {'boundaryExpectedCases':9,'executedCases':0,'symbolicEventAndEffectReferences':len(ordered),'limits':'record/ordering/baseline checks, not scheduler/durability/security tests'})

    require(all(s['policy'][k] is False for k in ['approved','enabled','runtimeImplemented','historicalSourcesMutated','runtimeExecuted','newSQLiteInspectionOrBuild']),'policy enablement')
    require(s['policy']['P3']=='blocked' and s['policy']['P2FinalAudit']=='E_last','project phase boundary')
    require(s['policy']['newActualWorldRecords']==s['policy']['newCanonicalDefinitions']==s['policy']['newRuntimeActionRegistrations']==0,'world/canonical creation')
    require(s['epistemics']['V'].startswith('unverified'),'epistemic V redefined as verification')
    require(s['progress']['selectedTaskContracts']==len(task_map) and s['progress']['explicitMinuteUnits']==len(unit_ids),'progress count')
    require(s['progress']['taskExpectedCases']==25 and s['progress']['boundaryExpectedCases']==9 and s['progress']['expectedCasesTotal']==34,'trace count')
    require(s['progress']['legacyUnresolvedRules']==31 and s['progress']['legacyUnresolvedTargetActionCells']==1119 and s['progress']['legacyResolvedByThisRevision']==0,'legacy closure invented')
    passed('approval_and_original_gap_boundary', {'originalDurationNulls':36,'originalUnresolvedFields':16,'originalTaskEdges':21,'selectedEdges':2,'deferredEdges':19,'legacyRulesUnresolved':31,'legacyCellsUnresolved':1119,'actualWorldRecords':0,'approved':False})

    package=copy.deepcopy(base)
    package.pop('integrity')
    package.update({'schemaVersion':'0.3','researchId':'U210','packageId':'U210.catalogue-review.2026-12-04','date':s['date'],'timezone':s['timezone'],'basisCommit':s['basisCommit'],'status':'materialized_review_with_selected_stage_contract_candidates_not_approved'})
    package['inheritedU209Projection']={'packageId':base['packageId'],'sourceId':'baseReviewV02','basisCommit':base['basisCommit'],'verification':copy.deepcopy(base['integrity']),'meaning':'historical U209 checks and U208 SQLite evidence retained; this run verifies source bytes/digest, not prior runtime or SQLite reruns'}
    known={p['sourceId']:p for p in package['sourcePins']}
    for pin in s['sourcePins']:
        if pin['sourceId'] in known:
            require(known[pin['sourceId']]['gitBlobSha']==pin['gitBlobSha'] and known[pin['sourceId']]['path']==pin['path'],'source alias rebound')
        else:
            package['sourcePins'].append(copy.deepcopy(pin))
    package['sourcePins'].append({'sourceId':'u210Stages','path':str(CONTRACT.relative_to(ROOT)),'gitBlobSha':blob(contract_bytes),'sha256':hashlib.sha256(contract_bytes).hexdigest(),'byteLength':len(contract_bytes),'revisionScope':'authored_same_delivery_not_present_at_parent_basis_commit'})
    package['selectedTaskStageReview']=s
    links=[]
    for i,t in enumerate(s['taskContracts']):
        for role in t['selectedRoleBindings']:
            links.append({'contractRef':t['id'],'contractPointer':'/taskContracts/'+str(i),'sourceTaskRef':t['sourceTaskRef'],'taskConfigurationRef':t['taskConfigurationRef'],'roleSlot':role['roleSlot'],'definitionRef':copy.deepcopy(role['definitionRef']),'configurationRef':role['configurationRef'],'meaning':'separate selected stage candidate index, not original field override or approved runtime binding'})
    package['taskStageReviewIndex']=links
    package['loadContract']={'script':'docs/research-data/build-p2-task-stage-catalogue-review.py','command':'python docs/research-data/build-p2-task-stage-catalogue-review.py --check','projection':'immutable U209 source/configuration projection plus exact U210 stage candidates and separate participant index','serialization':'UTF-8 JSON, ensure_ascii=False, indent=2, trailing newline; no current wall-clock timestamps','digest':'SHA256 sorted-key compact UTF-8 JSON without integrity; no NaN','oldBuilders':'v0.1 and v0.2 builders remain unchanged','scope':'static data validation/reproduction; no simulation, actual generation, SQLite, runtime, CI or approval'}
    package['readiness']['selectedReviewScope']='443 inherited definitions;18 U209 configuration records;2 U210 task stage candidates,6 phase values,9 explicit minute units; all unapproved'
    package['readiness']['taskStageProgressRef']='/selectedTaskStageReview/progress'
    package['readiness']['staticProjection']='immutable_source_and_configuration_projection_plus_checked_stage_candidates'
    for blocker in package['readiness']['blockers']:
        if blocker['id']=='B04':
            blocker['required']='T01/T07 staged time/partial/tool/target/loss boundaries now authored as U210 H candidates. Explicit selected-version adoption, balance and state/observation authority binding remain. Other19 edges deferred; T03/T06/T12 require their own selected variants. P3 actual manifests and P4/P5 execution are later, not invented to fill static data.'
    preserved=['tables','contextContracts','selectedFieldReview','legacyDatabaseAudit','staticReconciliation','selectedConfigurationReview','configurationReviewIndex']
    for key in preserved:
        require(package[key]==base[key],'parent projection overwritten: '+key)
    passed('immutable_parent_and_stage_extension',{'preservedSections':preserved,'originalTables':43,'originalRows':1605,'contexts':22,'detailedFields':393,'U209IndexRows':157,'newTaskStageIndexRows':len(links),'candidateBytes':len(contract_bytes)})
    package['integrity']={'status':'passed_bounded_static_task_contract_validation','passed':len(checks),'total':len(checks),'checks':checks,'contentSha256':hashlib.sha256(canonical(package)).hexdigest(),'inputBlobsMatchedThisRevision':len(inputs),'stageContractGitBlobSha':blob(contract_bytes),'limits':'Current source/locator/reference/time/state/declared-case record checks and exact reproduction only. Expected gameplay cases are unexecuted. Earlier SQLite and prior revision checks are historical. No actual world generation, domain reducer, scheduler, persistence execution, new SQLite inspection/build, native CI, physical measurements, external research or human playtest.'}
    return package


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--output',type=Path,default=OUTPUT)
    args=parser.parse_args()
    package=build()
    raw=encode(package)
    if args.check:
        require(args.output.read_bytes()==raw,'task-stage review package stale/modified')
        status='exact_bytes_reproduced'
    else:
        args.output.write_bytes(raw)
        status='task_stage_review_written'
    print(json.dumps({'status':status,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'checks':package['integrity']['passed'],'sourcePins':package['integrity']['inputBlobsMatchedThisRevision'],'progress':package['selectedTaskStageReview']['progress'],'indexRows':len(package['taskStageReviewIndex'])},ensure_ascii=False))


if __name__=='__main__':
    main()
