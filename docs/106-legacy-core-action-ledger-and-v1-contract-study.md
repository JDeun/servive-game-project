# U124 — 기존 Core의 행동·재고 장부 대조 및 V1 자산 계약

2026-12-02 KST. 기준 Draft PR #18 `ab54e904c8e7a979a260599ab97e9f1f74115448` (U123). [연구105](105-legacy-core-bridge-and-integration-transition-study.md)의 V1 진입 전 연구, [연구101~104](104-integrated-observation-asset-and-reception-study.md), [연구78](78-action-outcomes-contents-and-space-study.md), [79](79-repair-maintenance-functional-recovery-study.md), [80](80-material-component-resource-lineage-study.md), [70](70-functional-equipment-abstraction-and-improvised-protection-study.md). #15 T01/T02/T03/T05/T06/T10 및 #17 CAT00/#2 R00. 싱글플레이 턴제·D24/D25/D26/U87/U21 유지. 기존 실제 Core의 읽기 전용 실행 대조이며 새로운 권위 엔진·실제 제품 migration·제품 개발 재개가 아니다. 제품/DB/기존 시험·워크플로/의존성 변경, LLM·기기/사람 검증 없음.

## 1. 실제 기존 행동의 의미 F

기준 실제 Core `ef0b09239ff53f98191ae87ab2f31bc7cb4b79c0`, contracts `fb0d2c530f9e9d278d25d14ee23e205a0bd3ec5a`, termination `b54abaac4d6d89bc0b9f82810fd794fb2be72a90`, winter-demo `92b7090521100f0b73f389bba15ee586fcf16a83`. U123과 동일 blob 확인. 실제 Core/기존 저장 계약을 기준으로 한다.

| 행동 | 기존 구현의 보존 대상 |
|---|---|
| prepare | 선택한 물품 ID·격자/중량·준비 가격·budget, 초기 세계 재고와 별개. 회차 중 spent 변경 없음 |
| search | 실제 현재 관측의 갱신, 물품 이전 없음. 어두운 시설의 light charge는 시작 시 차감 |
| acquire | 종류별 수량/배치 조건, 5분 작업 후 재고 재검사. 일괄 성공/실패, 새 가방 ID는 현행 aggregate→instance 표현의 의미 |
| consume | 선택한 IDs 전체에 대해 5분×개수, 완료 시 소비/효과; 미완료에서 물품 제거 없음 |
| aid | 작성된 합성 injury 조건에 따른 사용, 10분 및 완료 시 조건 재검수. 기존 물품/상태 효과만 보존하며 실제 의료 판단 아님 |
| repack | 5분, 완료 때 배치 변경, ID/종류/잔량 유지 |
| radio | 시작 시 legacy charge 차감, 10분 작업 완료 후 보관된 채널 보고 읽기. 물품과 보고의 서로 다른 장부 |
| stock event | 정해진 시각/ID 순서 및 효과 배열 순서; max(0, previous+delta)로 하한. 명시 공급·손실 및 실제 적용량을 분리 |
| save/view | 기존 schema/configBinding 검수; 개인 관측과 실제 stock 분리, 실패/중단/종료 및 실제 시간 기록 |

새 모델이 지원하는 중첩 개별 자산·부분 획득·물리 배터리/실제 방송 시간창은 이러한 기존 명령과 항상 같은 의미가 아니다. 이전 행동/저장에 없던 물건·과거 이력을 새 구조에서 추정해 만들지 않는다. 신규 부분 행동/전원 규칙 도입은 명시 버전과 별도 비교.

## 2. 실제 실행 대조 P/V

[코드](../experiments/u124-core-action-ledger-lab.mjs) · [실행 결과](../experiments/u124-core-action-ledger-results.json). 고정 실제 Core/contract/termination 함수 본문을 읽어 ESM import/export 경계만 연결한 격리 JS에서 실행했다. 원본 winter-demo 및 합성 파생 scenario(시설 배분 가능, 초기 수량/작중 시각의 외부 효과 변경)를 사용. 별도 Node CLI/CI/전체 제품 regression은 이번에 실행하지 않았다.

읽기 전용 auditor는 기존 action의 전후 상태 및 outcome, 적용된 eventIndex 범위에서 **별도의 수량 대조 장부**를 구성한다. 기존 명령과 설정된 event/effect 순서로 예상 stock을 계산하고 실제 결과와 비교한다. 실제 asset 추가/삭제 ID, 보유 물품의 종류/배치/charge 변화, 준비 지출, 공개 view, save/restore를 함께 확인한다. 기존 상태 자체가 유일한 권위 상태이며 auditor는 새로운 상태를 작성하지 않는다. 결과 JSON의 stock/사건은 연구용 private 자료이며 UI/LLM context에 전달하지 않는다.

품목 kind별 합성 단위에 대해

`actual_event_delta = max(0, previous + requested_delta) - previous`

`total_after = total_before + sum(actual_event_delta) - consumed_or_used_units`

여기서 total은 기존 가방 내 같은 kind의 수와 장소별 stock의 합. acquire는 내부 이전이므로 총량을 늘리지 않는다. 초기 prepare, 외부 유입/손실, 명시 소비는 다른 원인. legacy charge는 장비 내 사용 단위의 감소이며 개별 전지/에너지 실물 변환이 아니다. 세계 사건의 `stock delta`는 누가 어떤 물건을 소모/반출했는지 자동 확정하지 않는다. kind별 단위는 실제 질량/물질/에너지로 환산하지 않는다.

중요한 한계: expectedAdded/expectedRemoved 등은 실제 outcome에 맞춰 검사하며 outcome 자체의 독립 예상은 명명된 사례의 assertion에 의존한다. 새로운 ledger 엔진과 기존 엔진의 differential execution이 아니며 전 상태/입력에서의 형식적 보존 증명도 아니다. 현재 aggregate 재고의 특정 개별 원천은 미상. acquired ID와 출발 장소는 실제 trace에서 확인하되 이전에 존재하던 물품 ID나 해당 공급 사건의 어느 실물 단위인지 소급 배정하지 않는다.

| 검사 | 실제 확인 |
|---|---|
| L01~02 | prepare의 ID/중량/격자·지출/기존 세계 재고 및 부적절한 준비 요청 거부 |
| L03~08 | search의 관측과 재고 분리, 반복 kind의 일괄 획득, 부족/완료 시각의 손실·공급·시설 폐쇄 |
| L09~13 | repack ID/charge, 복수 소비·기한 미완료, aid 실제 조건 변경과 완료/실패 시 물품 보존 |
| L14~16 | radio/light charge 선차감, 보고와 재고 분리, 중단/기한 종료 시 실제 사용 비용 유지 |
| L17~19 | 같은 시각 event ID 순서, 손실 하한 및 requested/applied 구분, net-zero 사건과 활동 없음의 차이, 0 stock key |
| L20~24 | 원격 숨은 stock의 동일 공개 view, 부족 시 동일 시도 시간과 실제 관측 차이, invalid packing, 실제 Core 복원 후 행동 대조, 원본 fixture의 발행/수신·재고 손실/공급 |

**24/24 named checks**, **28개 행동 trace 구간**. trace 수를 독립 검사 수에 더하지 않는다. 각 실행된 구간에서 기존 save roundtrip과 공개 view/물량 차이 검사. [코드 커밋](https://github.com/JDeun/servive-game-project/commit/e7e45b6ffaa8e61acd2b7f0602f21758c76bbc93), [결과 커밋](https://github.com/JDeun/servive-game-project/commit/abae0e484e5c74b688cb1dc8fc3b285de1ce4a03). 재현 후보 `node experiments/u124-core-action-ledger-lab.mjs` (이번 실행은 격리 wrapper이며 CLI/CI 미실행).

### 대표 반례

- H의 food2/water2에서 5분 완료 시 food -2 사건 발생: food+water 획득 요청이 전체 실패. water도 가져오지 않음. 같은 시각 food+1 유입이면 food3 요청이 완료될 수 있음. 새 부분 획득 모드와 분리.
- food2에서 같은 시각 `a` 사건 -5, `z` 사건 +1: 실제 손실 -2, 실제 공급 +1, 결과 food1. 요청 -5를 그대로 손실로 기록하면 원천 장부가 어긋난다.
- -1/+1의 두 사건으로 최종 수량이 같아도 실제 두 사건의 원인과 적용 이력은 남아야 한다. snapshot diff만으로 완전한 event lineage를 재구성하지 않음.
- legacy radio 사용 중 horizon 3분 종료: charge2→1, 해당 보고 미수신. 사용 비용과 결과는 별개. 실제 새 방송의 부분 수신으로 자동 변환하지 않음.

## 3. V1 계약 및 경계 H

| 책임 | 작성 후보 |
|---|---|
| Definition | 기존 kind/정의 판본, 질량/격자/기능; 카탈로그 정의를 실제 세계의 개체/재고로 간주하지 않음 |
| Aggregate lot | stable lot ID, region/place·kind·unit, 실제 수량·원천/판본 및 필요한 상태. legacy bridge에서는 원천 미상. 예약/가용량은 권위 수량과 구별 |
| Instance | 실제 ID/정의·소유/위치/상태·잔량, 보존된 기존 ID와 변환 원천. 새 회차의 유한 배정/획득에서만 안정 ID 생성 |
| Ledger entry | 고유 operation/event/action/step ID, 실제 시각, 원천/목적지, requested/applied quantity, 원인·결과, 실제 전후 참조/검수 |
| View | 동일 권위 장부에서 파생된 소지 격자 및 실제로 관측한 수량/시각; 숨은 물량·원천/예약·판정 경로 비공개 |
| Persistence | 회차/설정/manifest·정본/적용 이력/예약·작업, 명시 판본/검수. 기존 v0.2와 새 save는 분리 |

V1 우선: 기존 prepare/acquire/consume/repack/search/aid 의미의 작은 호환 경로. lot이 물품으로 실체화될 때 원천 debit과 instance add가 한 완료 경계에서 일어나고, 실패 시 어떤 쪽도 단독 확정되지 않아야 한다. 동일 물품을 lot과 instance 양쪽에 합산하지 않는다. place.stock은 권위 장부 전환 후 파생 조회 후보이며 이중 쓰기 금지. eventIndex/이벤트 ID의 중복 적용 방지와 ordered effect, 실제 적용량을 포함. 실제 이벤트의 관측 가능한 결과만 공개하며 이전 stock snapshot을 현행 실제량으로 자동 갱신하지 않는다. U121의 actor-view와 실제 재검수, U122의 예약/동의/수신 계약은 단계별 통합 반례로 이어지되 U124가 구현한 범위 아님.

## 4. 대표 CAT00 연결 — 기존 연구 입력을 재사용한 작성 후보 H

원본 미정 장부 blob `c46ce8cf2172a81e8581a6d62c0bc38da6a6b736`와 U97~99/D25 기존 문서의 사례를 확인. 실제 31규칙/1,119칸을 낮추지 않는다. 전수 물리 시뮬레이션/실물 사양·위험 작업 및 실제 사용 절차 대신 다음의 가상 계약을 검증 입력으로 연결한다.

| 작성 대상 | 현재 계약과 필요한 검증 | 실제 실행 여부 |
|---|---|---|
| U97-P01, aid-kit.basic | 실제 작성된 내용물 K1→G1/D1. 하나 인출 후 목적지 용량 부족으로 다음 실패; 기존 kit/소유/나머지 내용물 유지. kit 이름으로 새 약품 생성 금지 | U124에서는 legacy aid 단일 소비만 실행, 중첩 인출은 후속 |
| U97-P02, carry-bag.daypack / storage-box.box | 실제 자식과 함께 이동, 하위 질량 1회 집계 및 원래 위치/소유 보존 | U124의 기존 flat 격자만 실행; 중첩은 U120/122 합성 근거 |
| U97-P03, bottled-water.500ml | 기존 consume의 단일 물품 제거와 새 포장·내용물의 실제 분리 계약 차이. 새 회차에서 실제 용기 ID가 있었을 경우에만 빈 용기 상태 보존 | U124에서 legacy 소비만 실행; 빈 포장 자동 생성 없음 |
| U98-P03, light.flashlight 및 U98-P02 | 기능 손상/수리 입력·잔여 상태, 부분 단계의 소모/회복. 수리와 charge 충전을 구분 | 기존 charge 차감만 실행. 수리 과제 자체/실제 공정 미검증 |
| D25, battery.a/b 및 U98-P08 | 소수의 호환군, 동일 전원 잔량과 실제 장착 관계·소유 및 사용/해제. 기존 opaque charge를 개별 배터리로 소급 환산 금지 | U124에서 legacy charge, U122의 합성 장착 잔량만 확인 |

다음에는 이 작성 케이스의 필수 정의/실물·상태와 변경/불변 필드·단위, 행동 결과/원천/시간·부분 완료 및 실패의 조건을 실제 장부 계약과 함께 검수한다. 이번 문서의 사례 추가로 해당 CAT 규칙 전체를 해결 처리하거나 제품 행동을 활성화하지 않는다.

## 5. 이관

U125 권고 H: **V1 자산 정본 후보의 실제 기존 의미 비교**. 읽기 전용 auditor에서 더 나아가 좁은 신규 ledger 연산(초기 배정/명시 공급·손실/lot→instance 이전/소비/재배치)의 독립 상태·일회 적용 및 기존 Core와의 differential 결과 비교 설계를 검증한다. 제품 Core 변경 및 기존 save의 실제 이전은 U21/#2 승인 전 하지 않는다. 별도 기준 fixture/기존 tests, 필요시 실제 실행 검증 환경/원천 권리·기기·사람/상용화 gate 유지. 기존 T01~10/CAT/R00 열린 상태, #16 종료/R8/12 이력 및 D24/D25/D26/U87/U21 보존.
