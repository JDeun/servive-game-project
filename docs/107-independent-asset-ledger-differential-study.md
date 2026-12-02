# U125 — 독립 자산 정본 후보와 기존 Core의 차등 검증

2026-12-02 KST. 기준 Draft PR #18 `9ea75a764e1feebc88ad6aadbee068bc533c0fae` (U124). [연구105 U123](105-legacy-core-bridge-and-integration-transition-study.md), [연구106 U124](106-legacy-core-action-ledger-and-v1-contract-study.md)의 V1 선행 연구를 연결한다. #15 T01/T02/T03/T05/T06/T10, #17 CAT00, #2 R00. 싱글플레이 턴제·D24/D25/D26/U87/U21 유지. 제품 코드 및 기존 Core/DB/시험/워크플로/의존성 변경, 실제 저장 migration, 모델/권리/기기/사람 평가 없음.

## 1. 차등 검증의 실제 범위

고정된 실제 [Core](../src/simulation/core.mjs) blob `ef0b09239ff53f98191ae87ab2f31bc7cb4b79c0`, [contracts](../src/simulation/contracts.mjs) `fb0d2c530f9e9d278d25d14ee23e205a0bd3ec5a`, [termination](../src/simulation/termination.mjs) `b54abaac4d6d89bc0b9f82810fd794fb2be72a90`, [winter-demo](../scenarios/winter-demo.json) `92b7090521100f0b73f389bba15ee586fcf16a83` 사용. 실제 기존 함수와 별도 후보의 prepare/dispatch를 동일 입력으로 실행한다. 후보는 기존 결과를 읽어 자산 변화량을 재구성하지 않고 자체 lot/instance 정본과 작중 시계/이벤트를 갖는다. 두 결과의 제한된 projection(시각/seq/phase/준비 지출/가방 ID·종류·격자·charge/장소별 재고/부상 상태 I/관측/수신 보고/event cursor), 명령의 완료·실패·중단·미완료 및 이유, 입력 상태의 비변경을 비교한다. 일부 입력은 기존과 후보 모두의 거부 여부를 비교한다.

기존 Core의 모든 생리/이동/대피·사망·정신/경로를 재구현하지 않는다. H 정지 위치/유한 duration fixture, 실제 죽음이 일어나지 않은 작성 구간에서 wait/search/acquire/consume/repack/radio/inspect/aid와 설정된 stock/report/place/injury event를 비교한다. 부상 I 이외의 생리 상태·치료 효과나 모든 결과 판정은 비교 대상이 아니다. 신규 모델은 기존 로직을 축소 참고한 독립 후보이며 의미 비교용으로 기존 규칙을 유지한다. 실제 제품 대체·병합을 승인하지 않는다.

## 2. 독립 자산 장부 계약 H

- Lot: 고정 source/place/kind로 식별, original budget/remaining/lost. 회차 초기 배정, 실제 외부 공급별 별도 유한 원천. kind별 0 재고 key의 기존 의미도 보존.
- Instance: 내부 안정 ID, 기존 화면/명령의 alias, kind/위치(제한 후보에서는 단일 보유 인벤토리)/격자/charge/status/origin. 기존 준비 물품은 별도 원천(null 및 prep ID). 새로 획득할 때만 실제 lot의 remaining을 차감하고 origin을 참조하는 asset을 생성. 이미 소비한 instance는 tombstone처럼 상태를 보존하여 재료·물건을 재생성하지 않음.
- 기존 ID 표기는 호환 alias로 계산. 실제 내부 ID는 prep 번호 또는 action seq와 획득 순서에서 별도로 부여. 기존 alias 충돌을 회피하고 내부 ID와 구별. 일반적인 모든 이동·동시 작업과 외부 ID 재사용 계약의 완전 구현 아님.
- 다품목 acquire는 현재 stock/격자 전체를 검사한 뒤 모두 debit 및 instance 생성. 어느 하나가 부족하면 획득 효과 전체 실패. 기존의 일괄 consume/aid/repack 및 radio/light 사용 charge도 보존. 실제 외부 사건/시간과 시작 시 선차감 비용은 실패해도 유지. 독립적인 부분 인계 모드, 중첩 가방/수리·배터리의 실물 계약은 V2/V4에서 명시적 의미 변경으로 검증.
- 원천별 보존식: initial = remaining + lost + 해당 lot에서 실체화된 instance 수(보유·소비 모두 포함). 전역 재고량은 remaining의 합에서 파생; 별도 place.stock 정본을 유지하지 않는다. loss가 요청량보다 작으면 실제 차감량을 기록. FIFO는 이 연구의 결정론적인 작성 배분 정책일 뿐 품질/유통기한/사용자 선택을 반영한 채택 정책 아님.
- 사건: 고정 event id + effect index, 시간/ID/효과 순서. 요청 변화량/실제 적용량/시각을 기록. 실제 총량이 같은 경우에도 각각의 공급/손실 이력은 별도. action request ID 및 canonical command fingerprint로 성공/실패 결과의 재시도 구분; 동일 ID/같은 내용은 기존 결과, 다른 내용은 ID_CONFLICT. 실패한 요청의 재실행과 새 시도를 혼동하지 않는다.
- 저장: 연구 후보 전용 JSON, 고정 configuration binding, 시각/event cursor/적용 effect ID·원천/instance·요청 장부. 기존 core-save-v0.2와 다른 연구용 포맷. 실제 디스크 저장/인증·마이그레이션·사용자 선택을 구현하지 않는다.

## 3. 실행 및 수정 이력 P/V

[코드](../experiments/u125-independent-asset-ledger-differential-lab.mjs) · [실행 결과](../experiments/u125-independent-asset-ledger-differential-results.json). 실제 Core/contract/termination 함수 본문을 격리 JS 환경에서 ESM import/export 경계만 연결하여 실행하고 같은 함수 본문을 저장. 코드의 재현 후보 `node experiments/u125-independent-asset-ledger-differential-lab.mjs`는 기존 Core를 import하지만 별도 Node CLI/CI 및 기존 전체 suite는 실행하지 않았다.

초기 후보 `a81da62ddaf5ba6d5fbb1ccecd8773867189e4a4`의 D01~27 **27/27 통과**. 실제 명령 대조 107구간 중 72개는 초기 food 수량 4종×외부 delta 3종×발생 시각 3종×horizon 2종. 비교 대상은 그 명령의 좁은 projection/결과이고 전체 Core 상태 일치가 아니다. 새 후보 전용 검사는 명명 검사 수에 포함하되 차등 명령 수로 세지 않는다.

추가 코드 검토에서 내부 수량 보존식만으로는 원천 위조를 탐지할 수 없음을 발견했다. 기존 버전에 D28~29를 추가하여 실제 재실행: **27/29**, 두 검사 실패.
- 기존 lot의 initial과 remaining을 같은 만큼 늘려 내부 합계를 맞춘 가짜 공급.
- 실제 설정/사건에 없는 새로운 lot source를 추가하고 내부 합계를 맞춘 가짜 공급.

수정 `742b19eca6ce2b816ed5115fb55a4f756f3f9494`: 고정 configuration 및 현재 시각까지의 event prefix로 허용된 lot의 ID/source/place/kind/original budget 집합을 구성하고 실제 lot 목록과 대조. 원천 보존과 개별 수량 보존을 별도 검수. 전체 재실행 **29/29 통과**, 107개 차등 명령, 72개 조합 유지. [결과 커밋](https://github.com/JDeun/servive-game-project/commit/6d82fab97a55930d07951e67b1fef2c2e51ec7c9). 이전 27/27과 27/29, 최종29/29를 합산하지 않는다.

| 검사 | 실행 범위 |
|---|---|
| D01~05 | 준비/검색/획득/소비/재배치, 일괄 부족 실패, 완료 시각의 공급/손실/폐쇄 |
| D06~10 | 같은 시각 순서·clamped loss·0 key·net-zero 원천 분리, 미완료 소비/라디오 charge 및 보고 |
| D11~16 | 어두운 곳 수색 중단 비용, 작성 부상 조건 재검수, 숨은/알려진 폐쇄, 원본 fixture, 배치/대상 거부, 기존 활성 alias 충돌 |
| D17~19 | 원격 숨은 재고의 기존 공개 관측, 오래된 stock snapshot, 기존 채널 보고 중복 제거 |
| D20~23 | 후보 전용 동일 ID 재시도/충돌, 실패 재시도와 새 시도 구분, 소비된 실체 원천과 유한 budget |
| D24~26 | 복수 lot FIFO/실제 손실 후 origin 유지, 작성된 5개 손상 save 거부, 저장 후 이벤트 일회 적용 |
| D27 | 72개 차등 조합 및 저장 roundtrip |
| D28~29 | locally balanced인 허위 원천·허위 공급량 거부의 회귀 |

## 4. 대표 결과와 의미

가상 food 초기2 + 명시 공급2 - 실제 손실1, 이후 2개 획득의 FIFO 예: 첫 원천의 remaining0/lost1/instance1, 공급 원천의 remaining1/lost0/instance1. 두 instance는 같은 kind이지만 서로 다른 origin 참조. 실제 기존 Core는 현재 장소별 합계와 보유 물건만 알므로 이 정확한 물리적 원천을 역사에서 확인했다고 하지 않는다. 새 회차의 명시 원천 배정 정책에서만 참조를 정할 수 있다. 이전 save의 원천 미상은 유지.

손실 -5를 요청했으나 기존 수량2라면 실제 applied -2. 후속 공급 +1과 각각의 사건 이력을 보존. 동일 요청의 재전송은 현재 시각/장부/실체 수를 변경하지 않음. 실패 후 새 공급이 왔다고 이전 실패 요청을 자동 성공으로 바꾸지 않음. 다른 request ID의 새로운 작중 시도만 가능.

## 5. 한계 및 후속 연구

- 고정 원천 예산 검수는 작성된 시나리오와 event prefix에 대한 무결성 확인일 뿐 악성 저장의 모든 변조·인증·완전 event replay가 아니다. 동일한 보존식에서의 lost/instance/status/요청/원천 재배치 조작, 실제 손실/소비 이력의 전수 상호 대조와 준비 매니페스트·외부 동적 이벤트의 권위 승인, 트랜잭션/디스크 내구성은 남아 있다. 현재 validator의 전수 순회도 성능 최적화 아님.
- 기존 Core의 생리/이동/종료·전체 공개 view, 현재 모든 명령/실패·미지의 장소/동시 실행/관계·중첩 자산의 완전 차등 검증이 아니다. 비교용 H 고정 장소, 죽지 않은 범위의 시계 및 injury/시설/보고만 재작성했다. candidate save의 모든 손상 유형 검증/기존 사용자 save 지원·오류 복구·실제 제품 정본 교체 없음.
- V1의 후보에는 유한 lot의 실제 원천/보유/소비와 명시적 공급/손실, 기존 flat 격자 및 opaque charge가 있다. U97~99의 내용물/포장·수리/실제 장착 전원·물질 원천 계약이 추가 구현된 것은 아니다. CAT00 원본 미정31규칙/1,119칸 보존. V1 이후의 V2·V3·V4는 기존 행동을 임의로 바꾸지 않는 명시적 단계로 유지.

U126 권고 H: V1의 **실제 전환용 인터페이스·불변식 및 검증 게이트**를 마무리하고, 기존 Core의 생리/시간/행동 계약을 변경 없이 공유할 수 있는 단일 자산 저장소 API와 compatibility adapter의 구체 경계, 원천/실제 적용 이력·원자적 commit 및 저장 검수의 미해결 반례를 설계한다. 제품 개발 승인 전에 실제 제품 모듈 교체/마이그레이션을 수행하지 않는다. 이후 V2 대표 CAT의 포함/빈 용기·부분 행동/수리 계약을 검토. 실제 제품/DB/기존 시험 변경 없음. #15 T01~10, CAT00/R00 및 기존 R 게이트 열린 상태, #16 종료·R8/12 이력, D24/D25/D26/U87/U21 유지.
