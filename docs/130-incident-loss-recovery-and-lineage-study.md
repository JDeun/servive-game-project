# U148 — 자산의 실제 탈락·누출·잔류와 유한 수리의 동적 질량 계약

2026-12-02 KST. 기준 main `6ff9e84f09c655564422d563408f954c39945234`. [U99](80-material-component-resource-lineage-study.md), [U127](109-nested-asset-content-and-attachment-action-study.md), [U128](110-functional-repair-component-replacement-and-finite-input-study.md), [U129](111-repurposing-salvage-residue-and-space-action-study.md), [U138](120-canonical-world-interface-and-transition-contract.md), [U147](129-dynamic-capacity-and-overload-transition-study.md). #15 T01/T02/T03/T06/T10, #17 CAT00/#2. D01/D18/D24/D25/D26/U87/U21 유지. 제품 개발 동결. 실제 수리·분해 절차, 물성·사고 확률/위험 및 실제 지리/재고/차량 하중 근거 아님.

## 1. 기존 근거 및 좁은 통합 범위

고정 파일 5개 실제 본문과 Git blob metadata 확인: U127 31/31, U128 33/33, U129 38/38, U147 40/40의 과거 결과 및 U138 canonical contract. 이 결과를 새 실행으로 합산하지 않는다. [코드](../experiments/u148-incident-loss-recovery-lineage-lab.mjs) · [결과](../experiments/u148-incident-loss-recovery-lineage-results.json). 신규 독립 합성 모델은 기존 연구 계약을 재표현한 것이지 이전 모듈 직접 import/제품 Core 통합이 아니다. 8개 고정 자산, 26개 원천 토큰, 합성 계상 질량 810, 가상 단일 작업 위치/인물 및 차량 화물. 모든 수치는 합성값.

토큰의 immutable root/종류/량과 배타 holder(실물/available/reserved/WIP/lost). 한 원천의 부분은 두 자산/작업에 중복 계상하지 않는다. 본체 및 실제 자식·부품을 한 번씩 합산해 동적 질량을 도출. 비가용 셀·한도 초과와 구조 오류 분리, 사용자 행동은 독립 deficit 성분 악화 금지(U147 보수적 H), 권위 사건은 명시 손상/이전/손실만 허용. lost는 게임의 회수 가능 예산에서 벗어난 부분이지 물리적 소멸이 아니다.

## 2. 실제 사고 효과와 복구 단계 (H/P)

| 효과 | 상태 전이 |
|---|---|
| 가방 손상 | 한도/마스크만 변경, 내용물 보존 |
| 실제 탈락 | 동일 물품을 바닥으로 이전, 상태 손상 유지 |
| 물통 밀폐 손상 | 상태만 변경 |
| 누출 | 요청 및 실제 남은 양의 최소를 lost로 이동, 물통 ID 유지 |
| 차량 사고 | 별도 화물/내용물의 명시 이탈 및 손상, 원래 상자 잔류 및 지정 원천 손실, 차량 기능 손상 |
| 일반 파괴 | 내용물 있을 때 거부; 원형→잔류 및 명시 손실 |
| 회수 | 실제 원천의 일부만 별도 fragment로 이전, 마지막 잔류 보존 |
| 공간 정리 | 잔류의 실제 이동; 차량 수리와 별개 |

수리 작업: 예약→명시 tick의 WIP 전환→다음 tick의 회복과 실제 설치 질량 반영. 취소한 예약은 입력 원상태 복귀 및 과거 참조만 남김; 변형된 WIP는 abandoned_wip 상태로 남아 자유 재고 아님. 명시 폐기에서만 lost. 대상 epoch·실제 도구 상태 재검수, 일시 중단/재개 같은 job과 token 사용. 실패/중단은 이전 단계 효과 유지. 완료 후 물/탈락 물품 자동 생성/회수 없음. 일반 WIP 재가공/회수, 마지막 잔류 제거, 여러 actor/시간/권리/예약 공정성, 실제 호환/성능은 미검증.

독립 사용자/권위 채널은 신뢰된 실험 harness 경계(인증 아님), strict 명령 종류/필드·revision/동일 ID 재시도, 다른 payload 충돌. 상태는 사본 적용·검사 후 확정, 실패 사본 폐기. 성공한 전체 신뢰 journal을 초기 상태부터 재실행해 snapshot 일치 대조; 단순 총량 검사를 통과한 손실 부활도 신뢰 이력과 다르면 거부. 실제 인증된 이력·거부 receipt 저장, DB/CAS/디스크 crash, 시스템 오류 분리/관측/제품 runtime 미검증. 모든 예외를 거부로 보는 연구 harness.

## 3. 실행 결과

| 합성 상태(독립 사례 포함) | 휴대 질량 | 물 단위 | 차량 화물 질량 |
|---|---:|---:|---:|
| initial | 510 | 4 | 250 |
| damage | 510 | 4 | 250 |
| ejection | 330 | 4 | 250 |
| leak | 280 | 2 | 250 |
| repair | 300 | 2 | 250 |
| accident | 510 | 4 | 100 |
| clear | 510 | 4 | 0 |
| discard | 510 | 4 | 250 |

손상 단독은 휴대 질량510 유지, 질량 초과190 및 비가용 셀1. 명시 탈락 후330, 실제 누출2단위 후280/lost50/초과0. 수리 재료2 토큰 실제 설치 후300, 물 잔량2·바닥의 담요 보존. 별도 차량 사고의 cargo250→100, 원천50 lost, 회수된 fragment50와 원래 잔류50; 명시 잔류 이동 이후 cargo0, 차량 기계 기능 고장 유지. 별도 WIP 폐기20 및 미사용1 토큰 보존. 독립 사례를 하나의 회차로 합산하지 않는다.

명명 검사 **39/39**, 사건 조합32/32 원천 장부 보존·accepted journal 재생 일치, 거부 16/16 전체 상태 불변. 대표 이력3개에서 accepted 28개 재실행 일치. 초기 실행에서 취소된 예약의 과거 참조가 이후 다른 작업의 WIP 귀속을 잘못 차단하여 실패. cancelled_reservation(현재 claim 없음)과 abandoned_wip(현재 claim 유지)를 구분한 새 검증 모델로 수정 및 재실행. 원천 없는 손실, 고아 WIP, 다른 원천 holder, 수량 균형을 맞춘 terminal resurrection 변조에 대한 신뢰 이력 대조 포함. 명명 검사 안의 반복 수는 별도 합산하지 않음.

격리 JS 동일 저장 함수 실행, 입력 blob metadata 대조. Node CLI/byte SHA 재계산 미실행. 재현 명령 `node experiments/u148-incident-loss-recovery-lineage-lab.mjs`는 고정 5개 원본의 Git blob byte hash 확인을 수행하도록 작성.

## 4. 다음 게이트

추가 손상으로 이전 수리의 완료 조건이 깨져도 이미 전환된 WIP를 자동 환불하지 않는다. 후속은 사례 무한 확장보다 U138의 권위 commit/clock/receipt와 기존 자산/행동 연구의 통합 회귀 및 실제 선택 검증. 이 좁은 실험으로 모든 물품/사고·재료의 수치·실제 권한/시간/제품 상태 전이 완료 처리하지 않는다. 기존 제품/카탈로그 DB/원본 미정31규칙1119칸 변경0. #9 L1/L2 blocked, #15 T01~10/#17 CAT00/#2 R00 및 U21 유지.
