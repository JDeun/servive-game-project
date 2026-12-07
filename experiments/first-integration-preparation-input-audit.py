#!/usr/bin/env python3
"""준비 H 입력의 문서 산술 감사. 게임·UI·권위 런타임 검사 아님.

Usage: python experiments/first-integration-preparation-input-audit.py INPUT.json
       python experiments/first-integration-preparation-input-audit.py MERGED.json --section preparationInputs
       python experiments/first-integration-preparation-input-audit.py INPUT.json --source-root FIXED_SOURCE_SNAPSHOT

입력 파일/선택적 고정 원천 경로를 인자로 받는다. 파일 쓰기·새 런·프로필 변경 없음.
"""
import argparse
from copy import deepcopy
import hashlib
import json
from pathlib import Path


def research_cart_ledger_step(state, operation, price_by_kind):
    """최소 합성 ledger의 순수 입출력 예시. 실제 RunFactory/저장/세계 전이 구현 아님.

    실제 binding을 검사하지 않고 명시한 syntheticBindingsComplete 가정을 읽는다.
    source alias 단위/포인트/receipt의 한 번 이전 산술만 대조하기 위한 작은 증인이다.
    입력은 변경하지 않으며 실패는 이전 장부의 동일 내용을 반환한다.
    """
    result_state = deepcopy(state)
    kind = operation['kind']
    if kind == 'preview':
        result_state['draft'] = deepcopy(operation['payload'])
        return result_state, {'kind': 'preview_only'}
    if kind == 'cancel':
        result_state['draft'] = None
        return result_state, {'kind': 'preview_cancelled'}
    if kind != 'commit':
        return result_state, {'kind': 'rejected', 'reason': 'unsupported_operation'}
    payload = operation['payload']
    request_key = operation['requestKey']
    fingerprint = hashlib.sha256(json.dumps(payload, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
    prior = state['receipts'].get(request_key)
    if prior is not None:
        if prior['fingerprint'] != fingerprint:
            return result_state, {'kind': 'rejected', 'reason': 'request_payload_conflict'}
        return result_state, {'kind': 'replayed', 'receipt': deepcopy(prior)}
    if state['committed']:
        return result_state, {'kind': 'rejected', 'reason': 'already_committed'}
    if not payload['syntheticBindingsComplete']:
        return result_state, {'kind': 'rejected', 'reason': 'required_binding_missing'}
    cart = payload['cart']
    if set(cart) != set(price_by_kind) or any(type(q) is not int or q < 0 for q in cart.values()):
        return result_state, {'kind': 'rejected', 'reason': 'invalid_quantity'}
    if cart['empty750'] and not payload['syntheticEligibility']:
        return result_state, {'kind': 'rejected', 'reason': 'eligibility_missing'}
    cost = sum(cart[k]*price_by_kind[k] for k in cart)
    if cost > state['budget']:
        return result_state, {'kind': 'rejected', 'reason': 'budget_shortage'}
    if any(cart[k] > len(state['sourceUnits'][k]) for k in cart):
        return result_state, {'kind': 'rejected', 'reason': 'source_shortage'}
    selected = []
    for key in ['full500', 'empty750']:
        selected += result_state['sourceUnits'][key][:cart[key]]
        result_state['sourceUnits'][key] = result_state['sourceUnits'][key][cart[key]:]
    result_state['purchasedUnits'] = selected
    result_state['spent'] = cost
    result_state['expired'] = state['budget'] - cost
    result_state['budget'] = 0
    result_state['draft'] = None
    result_state['committed'] = True
    receipt = {'fingerprint': fingerprint, 'selectedUnits': selected,
               'cost': cost, 'expired': result_state['expired'],
               'sourceUnitsAfter': deepcopy(result_state['sourceUnits']),
               'actualRuntimeReceipt': False}
    result_state['receipts'][request_key] = receipt
    return result_state, {'kind': 'accepted', 'receipt': deepcopy(receipt)}


def audit_preparation_inputs(d, source_root=None):
    checks = []

    def check(name, assertion, meaning):
        try:
            good = bool(assertion())
            checks.append({'name': name, 'pass': good, 'meaning': meaning})
        except (KeyError, IndexError, TypeError, ValueError, AssertionError, OSError) as exc:
            checks.append({'name': name, 'pass': False, 'meaning': meaning,
                           'error': type(exc).__name__ + ': ' + str(exc)})

    n = d['numericPolicy']
    prices = d['priceTable']
    carts = d['quantityPriceEligibilityCases']
    m = d['boundedInitialManifest']
    origins = m['sourceRows']
    origin_map = {s['sourceAlias']: s for s in origins}
    units = [u for s in origins for u in s['unitAliases']]
    price_map = {p['offerAlias']: p for p in prices}
    cp = d['purchaseCommitCounterexamples']
    cp_map = {c['caseId']: c for c in cp}
    h = d['hygieneSourceDebitExample']
    shared = d['sharedAndNpcBoundary']

    check('PREP-A01', lambda: n['budget'] == 4 and n['pointUnit'] == 'FI_PREP_A_RESEARCH_POINT'
          and n['conversionToLegacy100P'] is None and n['conversionToMoneyOrProfileProgress'] is None,
          '별도 H 예산4이며 기존100P/화폐/프로필 환산 없음.')
    check('PREP-A02', lambda: len(prices) == 2 and all(p['unitPrice'] == 2 for p in prices)
          and all(p['totalMassG'] == p['bodyMassG'] + p['fictionalWaterMassG'] for p in prices)
          and all(p['initialWaterMl'] <= p['capacityMl'] for p in prices),
          '가격2행과 몸체/내용물 질량·용량 산술.')
    check('PREP-A03', lambda: len(carts) == 12 and all(
          c['draftCost'] == 2*(c['full500Units'] + c['empty750Units'])
          and c['priceAndEligibilityAdmissible'] == (
              c['draftCost'] <= 4 and (c['empty750Units'] == 0 or c['syntheticEligibility']))
          and c['requestedWaterMl'] == 500*c['full500Units']
          and c['requestedTotalMassG'] == 520*c['full500Units'] + 100*c['empty750Units']
          for c in carts), '12행의 요청값·예산·자격 판정 대조. 거절행 요청량은 지급량 아님.')
    check('PREP-A04', lambda: sum(c['priceAndEligibilityAdmissible'] for c in carts if not c['syntheticEligibility']) == 3
          and sum(c['priceAndEligibilityAdmissible'] for c in carts if c['syntheticEligibility']) == 5,
          '추가구매0 포함 미해금3/해금5개의 부분 허용 조합.')
    check('PREP-A05', lambda: all(c['committedPurchaseCostIfAccepted'] + c['expiredPointsAtAcceptedStart'] == 4
          for c in carts if c['priceAndEligibilityAdmissible']), '가정 수락 시 구매비+소멸잔액=4.')
    check('PREP-A06', lambda: all(
          c['full500Units'] + c['stock500RemainingAfterAcceptedStart'] == 2
          and c['empty750Units'] + c['stock750RemainingAfterAcceptedStart'] == 1
          and c['stock500RemainingAfterAcceptedStart'] >= 0 and c['stock750RemainingAfterAcceptedStart'] >= 0
          for c in carts if c['priceAndEligibilityAdmissible']), '판매 source별 초기=선택배정+잔여, 음수 없음.')
    comp = d['principalComparison']['rows']
    check('PREP-A07', lambda: comp[0]['includingUnchangedBaselineBottle'] == comp[1]['includingUnchangedBaselineBottle']
          and comp[0]['cost'] == comp[1]['cost'] == comp[2]['cost'] == 4,
          '해금은 기본선택을 유지하며 예산을 늘리지 않음.')
    check('PREP-A08', lambda: comp[0]['additionalWaterMl'] - comp[2]['additionalWaterMl'] == 500
          and comp[2]['additionalBodyMassG'] - comp[0]['additionalBodyMassG'] == 80
          and comp[0]['additionalTotalMassG'] - comp[2]['additionalTotalMassG'] == 420
          and comp[0]['additionalGridCells'] == comp[2]['additionalGridCells'] == 4,
          '다른 물량500mL/몸체대가80g/합계420g/같은4칸을 구별.')
    same = d['principalComparison']['sameWaterQuantityChecks']
    check('PREP-A09', lambda: len(same) == 3 and all(
          c['baseMassG'] == c['baseBodies']*20 + c['actualWaterMlPerComparedLoad']
          and c['alternativeMassG'] == c['alternativeBodies']*100 + c['actualWaterMlPerComparedLoad']
          and c['baseGridCells'] == c['baseBodies']*2
          and c['alternativeGridCells'] == c['alternativeBodies']*2 for c in same),
          '같은 물량0/500/750mL에서 몸체·점유 비교의 산술.')
    check('PREP-A10', lambda: len(origins) == len(origin_map) == 15 and len(units) == len(set(units)) == 16
          and all(s['initialUnitCount'] == len(s['unitAliases']) and s['initialUnitCount'] > 0 for s in origins),
          '15원천행/16저작단위의 유일성. 실제 세계 생성 수 아님.')
    check('PREP-A11', lambda: sum(s['initialUnitCount']*s['initialContentsMlPerUnit'] for s in origins) == 3000
          and len(m['waterLotBindings']) == 6
          and len({b['lotAlias'] for b in m['waterLotBindings']}) == 6
          and sum(b['initialMl'] for b in m['waterLotBindings']) == 3000
          and origin_map['source.preparation.empty750']['initialContentsMlPerUnit'] == 0,
          '6개500mL 원천3000mL, 빈750mL 내용물0, lot alias 중복 없음.')
    check('PREP-A12', lambda: all(s['actualSourceRef'] is None and s['actualPlaceRef'] is None
          and s['actualAssetRefs'] == [] and not s['actualRuntimePlacementAdmitted'] and not s['spawnEnabled']
          for s in origins), '실제 OSM/장소/자산/런타임 배치로 승격되지 않음.')
    soap = m['soapMaterialBinding']
    check('PREP-A13', lambda: soap['initial'] == 100 and soap['nonconsumableShellMassG'] == 0
          and soap['nominalAmountPreserved'] == 1
          and sum(s['initialUnitCount']*s['initialConsumableMaterialGPerUnit'] for s in origins) == 100,
          '비누100g 단일 소모재, 비소모 shell0, 원본 nominal1 유지.')

    def hygiene_conserved():
        water, soapg = h['start']['waterMl'], h['start']['soapG']
        sw, ss = 0, 0
        for row in h['acceptedWorkBoundaries']:
            water -= row['debitWaterMl']; soapg -= row['debitSoapG']
            sw += row['debitWaterMl']; ss += row['debitSoapG']
            assert water == row['remainingWaterMl'] and soapg == row['remainingSoapG']
            assert sw == row['cumulativeWaterSpentMl'] and ss == row['cumulativeSoapSpentG']
            assert min(water, soapg, sw, ss) >= 0
        return water == h['end']['waterMl'] == 400 and soapg == h['end']['soapG'] == 98 \
            and sw == h['end']['waterSpentMl'] == 100 and ss == h['end']['soapSpentG'] == 2
    check('PREP-A14', hygiene_conserved, '각 작업 경계의 물/비누 차감·잔량·spent 보존.')
    check('PREP-A15', lambda: h['massCheck']['inputWaterAndSoapG'] == h['massCheck']['remainingWaterAndSoapG'] + h['massCheck']['spentG']
          and h['massCheck']['bottleBodyGUnchanged'] == 20 and h['massCheck']['towelGUnchanged'] == 250,
          '내용물600=잔량498+spent102g, 병몸체/수건 질량 중복 없음.')

    def partial_grid():
        p = d['partialPacking']; w, height = p['internalGrid']; used = []
        for s in p['positions']:
            x, y = s['anchor']; sw, sh = s['shape']
            assert x >= 0 and y >= 0 and x+sw <= w and y+sh <= height
            used += [(xx, yy) for xx in range(x,x+sw) for yy in range(y,y+sh)]
        return len(used) == len(set(used)) == p['maxSelectedPartialCells'] == 9
    check('PREP-A16', partial_grid, '명시5개 부분slot의9칸 비중첩. 전체 적재·운반 입장 아님.')
    sb = shared['sharedBaseline']
    check('PREP-A17', lambda: sb['quantity'] == 1 and sb['usePermission'] == sb['handoverPermission'] == 'unknown'
          and sb['claim'] is None and sb['actualAccess'] is None
          and not sb['actualUseAllowed'] and not sb['actualTransferAllowed'],
          '공동 원천 존재와 실제 접근/사용/양도 권한을 분리.')
    sc = shared['contentionCounterexamples']
    check('PREP-A18', lambda: all(c['expectedTransfers'] + c['remainingUnits'] == 1 for c in sc)
          and sc[0]['expectedTransfers'] == 0
          and sc[1]['expectedWinner'] == sc[1]['order'][0]
          and sc[2]['expectedWinner'] == sc[2]['order'][0],
          '권한unknown은0이전, 별도 양자 허용 가정에서 순서별 마지막1병 경합.')

    def accepted_source_allocation():
        for c in cp[:2]:
            assert c['expectedAccepted'] and c['purchaseCost'] + c['expiredRemainder'] == c['pointsBefore']
            assert len(c['selectedUnitAliases']) == len(set(c['selectedUnitAliases'])) == c['expectedPartialAssetUnitsAdded']
            assert all(u in units for u in c['selectedUnitAliases'])
            for k in ['full500','empty750']:
                assert c['saleSourceBefore'][k] - c['cart'][k] == c['saleSourceAfter'][k] >= 0
            assert len(c['sourceLotAliasesPreserved']) == c['cart']['full500']
        return True
    check('PREP-A19', accepted_source_allocation, '수락 가정은 같은 원천 몸체/lot만 이전하며 원천 잔여 보존.')
    retry = cp_map['PREP-RETRY-SAME-REQUEST']
    check('PREP-A20', lambda: retry['sameRequestFingerprint'] and retry['saleSourceBefore'] == retry['saleSourceAfter']
          and retry['expectedAdditionalUnitTransfers'] == retry['expectedAdditionalPointDebit'] == 0,
          '동일 시작 요청 재시도 기대값: 추가 원천/포인트 차감0.')
    failure_names = ['PREP-SHORTAGE-BEFORE-COMMIT','PREP-REUSED-REQUEST-DIFFERENT-CART','PREP-REQUIRED-BASELINE-MISSING']
    check('PREP-A21', lambda: all(not cp_map[k]['expectedAccepted']
          and cp_map[k]['saleSourceBefore'] == cp_map[k]['saleSourceAfter']
          and cp_map[k]['expectedAdditionalUnitTransfers'] == cp_map[k]['expectedAdditionalPointDebit'] == 0
          and cp_map[k].get('pointsBefore') == cp_map[k].get('pointsAfter')
          for k in failure_names), '부족·다른입력 재사용·필수기본 누락은 전체 차감/부분지급 없이 보존.')
    towel = m['towelBinding']
    check('PREP-A22', lambda: towel['initialState']['wetness'] == 'dry'
          and towel['afterSelectedHanddryWorkCommit']['wetness'] == 'wet'
          and towel['initialState']['condition'] == towel['afterSelectedHanddryWorkCommit']['condition'] == 'serviceable_for_selected_handdry_A'
          and towel['initialState']['personalAllocation'] == towel['afterSelectedHanddryWorkCommit']['personalAllocation'] == 'actor-slot.player'
          and towel['afterSelectedHanddryWorkCommit']['eligibility'] == 'requires_reassessment_for_self_handdry_A',
          '같은 수건의 논리 상태와 개인 배정을 보존하고 재검수 필요로 전이.')
    clothing = [s for s in origins if 'fitCandidateRef' in s]
    check('PREP-A23', lambda: len(clothing) == 6 and len({s['exactConfigurationRef'] for s in clothing}) == 6
          and all(s['fitCandidateRef'] == 'FI-SUPPORT-FIT-BODY-PLAYER-A.v0.1' and s['ownerAlias'] == 'actor-slot.player' for s in clothing),
          '정확 의복6 관계는 player-A만 연결하며 NPC 상속 없음.')
    check('PREP-A24', lambda: all(not d[k] for k in ['approved','enabled','executionAllowed','spawnEnabled','productionAuthorized','actualUserProfileGrantAllowed','productDevelopmentResumed','wholeScenarioManifestComplete','actualRunFactoryAdmissionAllowed'])
          and d['actualWorldObjectsCreated'] == 0 and not d['sourceProfilesModified']
          and all(not c['actualRuntimeExecuted'] for c in cp),
          '현재 산출물의 실제 제품/전체런/지급/원본수정/런타임 실행 경계는false.')

    witness_initial = {
        'sourceUnits': {
            'full500': deepcopy(origin_map['source.preparation.full500']['unitAliases']),
            'empty750': deepcopy(origin_map['source.preparation.empty750']['unitAliases'])},
        'budget': n['budget'], 'spent': 0, 'expired': 0, 'purchasedUnits': [],
        'draft': None, 'receipts': {}, 'committed': False,
    }
    witness_prices = {'full500': price_map['PREP-OFFER-FULL500']['unitPrice'],
                      'empty750': price_map['PREP-OFFER-EMPTY750']['unitPrice']}
    witness_payload = {'cart': {'full500': 1, 'empty750': 1},
                       'syntheticEligibility': True, 'syntheticBindingsComplete': True}
    witness_operation = {'kind': 'commit', 'requestKey': 'research-start-one-each',
                         'payload': witness_payload}

    def preview_cancel():
        before = deepcopy(witness_initial)
        previewed, response = research_cart_ledger_step(before, {'kind':'preview','payload':witness_payload}, witness_prices)
        cancelled, response2 = research_cart_ledger_step(previewed, {'kind':'cancel'}, witness_prices)
        return before == witness_initial and cancelled == witness_initial \
            and previewed['sourceUnits'] == before['sourceUnits'] and previewed['budget'] == before['budget'] \
            and previewed['purchasedUnits'] == [] and previewed['receipts'] == {} \
            and response['kind'] == 'preview_only' and response2['kind'] == 'preview_cancelled'
    check('PREP-A25', preview_cancel, '순수 ledger 실행: preview·취소의 실제 원천/포인트/지급 차감0.')

    accepted_state, accepted_response = research_cart_ledger_step(witness_initial, witness_operation, witness_prices)

    def single_commit():
        assert accepted_response['kind'] == 'accepted'
        assert accepted_state['purchasedUnits'] == cp_map['PREP-ACCEPT-UNLOCKED-1-1']['selectedUnitAliases']
        assert accepted_state['sourceUnits'] == {'full500':['PREP.water.500.2'],'empty750':[]}
        assert accepted_state['budget'] == 0 and accepted_state['spent'] == 4 and accepted_state['expired'] == 0
        assert len(accepted_state['receipts']) == 1 and witness_initial['receipts'] == {}
        assert witness_initial['budget'] == accepted_state['budget'] + accepted_state['spent'] + accepted_state['expired']
        for qty, expected_cost, expected_expired in [(1,2,2),(0,0,4)]:
            payload = {'cart':{'full500':qty,'empty750':0},'syntheticEligibility':False,'syntheticBindingsComplete':True}
            state, response = research_cart_ledger_step(witness_initial, {'kind':'commit','requestKey':'research-partial-'+str(qty),'payload':payload}, witness_prices)
            assert response['kind'] == 'accepted' and state['spent'] == expected_cost and state['expired'] == expected_expired
            assert state['budget'] == 0 and len(state['purchasedUnits']) == qty
        return True
    check('PREP-A26', single_commit, '순수 ledger 실행: 성공 때 선택 원천·지급·구매비·잔액소멸을 같은 한 결과로 대조(0/1/2구매).')

    def same_request_replay():
        replayed, response = research_cart_ledger_step(accepted_state, witness_operation, witness_prices)
        return replayed == accepted_state and response['kind'] == 'replayed' \
            and response['receipt'] == accepted_response['receipt']
    check('PREP-A27', same_request_replay, '순수 ledger 실행: 같은 key/입력 재시도는 같은 receipt만 반환, 추가 지급/차감0.')

    def different_payload_conflict():
        changed = deepcopy(witness_operation)
        changed['payload']['cart'] = {'full500':2,'empty750':0}
        after, response = research_cart_ledger_step(accepted_state, changed, witness_prices)
        return after == accepted_state and response == {'kind':'rejected','reason':'request_payload_conflict'}
    check('PREP-A28', different_payload_conflict, '순수 ledger 실행: 같은 key의 다른 cart는 충돌이며 앞선 결과·원천·포인트 불변.')

    def shortage_rollback():
        before = deepcopy(witness_initial)
        before['sourceUnits']['full500'] = ['PREP.water.500.1']
        payload = {'cart':{'full500':2,'empty750':0},'syntheticEligibility':False,'syntheticBindingsComplete':True}
        after, response = research_cart_ledger_step(before, {'kind':'commit','requestKey':'research-shortage','payload':payload}, witness_prices)
        return after == before and response == {'kind':'rejected','reason':'source_shortage'}
    check('PREP-A29', shortage_rollback, '순수 ledger 실행: 예산을 충족해도 source1<요청2면 부분 지급 없이 전체 보존.')

    def missing_binding_rollback():
        payload = deepcopy(witness_payload)
        payload['syntheticBindingsComplete'] = False
        after, response = research_cart_ledger_step(witness_initial, {'kind':'commit','requestKey':'research-binding-missing','payload':payload}, witness_prices)
        return after == witness_initial and response == {'kind':'rejected','reason':'required_binding_missing'}
    check('PREP-A30', missing_binding_rollback, '순수 ledger 실행: 필수 binding불가 입력에서 원천·예산·receipt 전체 보존. 실제binding 판정 구현 아님.')

    if source_root is not None:
        root = Path(source_root).resolve()
        def source_bytes():
            for pin in d['sourcePins']:
                path = root / pin['path']; b = path.read_bytes()
                assert len(b) == pin['bytes']
                assert hashlib.sha256(b).hexdigest() == pin['sha256']
                assert hashlib.sha1(b'blob ' + str(len(b)).encode() + b'\0' + b).hexdigest() == pin['blob']
            return True
        check('PREP-SOURCE-BYTES', source_bytes, '선택한 고정 원천 snapshot의 바이트/길이/SHA256/Git blob 일치.')
    return checks


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input_json', type=Path)
    parser.add_argument('--section', help='병합 문서의 준비 부분 키. 생략 시 preparationInputs 자동 선택.')
    parser.add_argument('--source-root', type=Path, help='선택 사항: sourcePins와 같은 고정 snapshot 경로')
    args = parser.parse_args()
    doc = json.loads(args.input_json.read_text(encoding='utf-8'))
    if args.section:
        doc = doc[args.section]
    elif 'preparationInputs' in doc:
        doc = doc['preparationInputs']
    checks = audit_preparation_inputs(doc, args.source_root)
    result = {'kind':'문서 입력·산술 감사','runtimeGameplayExecuted':False,
              'actualProfileGranted':False,'passed':sum(c['pass'] for c in checks),
              'failed':sum(not c['pass'] for c in checks),'checks':checks}
    print(json.dumps(result,ensure_ascii=False,indent=2))
    return 1 if result['failed'] else 0


if __name__ == '__main__':
    raise SystemExit(main())
