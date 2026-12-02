# U123 — 실제 Core의 읽기 전용 자산 브리지 및 수직 통합 전환 계획

2026-12-02 KST. 기준 Draft PR #18 `9ef742744ce7b9f3c82eb79e0c9e81a8e6a4c25b` (U122), base `9a81411a6d30bdf4a1f93a4837a2e49dba2498f5`. [연구98](98-integrated-technical-contracts-and-optional-dialogue-study.md), [101](101-integrated-asset-action-contact-and-save-study.md)~[104](104-integrated-observation-asset-and-reception-study.md), [77](77-catalogue-wide-action-coverage-study.md), [78](78-action-outcomes-contents-and-space-study.md)~[80](80-material-component-resource-lineage-study.md), [94](94-service-dependency-and-shared-resource-algorithm-survey.md)의 전환 계약. #15 T01~10, #17 CAT00, #2 R00. 싱글플레이 턴제·D24 생산 경영 제외·D25 기능 추상화·D26 고정 회차 영역·U87·U21 개발 동결 유지. 이전 합성 코드 전체를 제품으로 복사하거나 제품 개발을 재개하지 않는다. 이번에는 기존 실제 Core 소스를 별도 환경에서 실행하고 읽기 전용 브리지의 좁은 저장 상태 대조를 수행했다.

## 1. 기존 제품의 실제 소스 경계 F

| 파일 (고정 blob) | 확인한 현행 기능 및 전환 조건 |
|---|---|
| [core.mjs](../src/simulation/core.mjs) `ef0b09239ff53f98191ae87ab2f31bc7cb4b79c0` | prepare/dispatch/view/save/restore. 24~48행 가방/중량/ID, 73~125행 초기 상태·보고/관측, 127~196행 유한 stock/세계 사건·생리/advance, 223~399행 행동·시간·종료, 401~419행 공개 투영/저장. 실제 게임의 생리/이동/격자/행동 결과를 보존해야 함 |
| [contracts.mjs](../src/simulation/contracts.mjs) `fb0d2c530f9e9d278d25d14ee23e205a0bd3ec5a` | JSON 안전성/구성·정규 binding, core-save-v0.2, 상태/개별 ID/stock·관측 시각·eventIndex·history·종료 검수. 구성 판본이 일치하지 않으면 restore 거절. 신규 포맷을 조용히 받아들일 수 없음 |
| [termination.mjs](../src/simulation/termination.mjs) `b54abaac4d6d89bc0b9f82810fd794fb2be72a90` | 유한 시간/대피 기간과 실제 위치/접근·사망/포기/생존/대피 결과. 기존 종료 우선순위를 보존 |
| [winter-demo.json](../scenarios/winter-demo.json) `92b7090521100f0b73f389bba15ee586fcf16a83` | 가상 5장소/6경로/8품목, 초기 7개 stock key(0 포함), 사건/라디오 채널·원문/수신, 배낭6×4/중량 한도·준비 포인트 |
| [tests/run.mjs](../tests/run.mjs) `af8831d30d8c3d64d74402a91bef9394404b1ee1`, [core-boundaries.mjs](../tests/core-boundaries.mjs) `deccf3db11465c2b3feda0f714bc087e898e600c`, [save-contract.mjs](../tests/save-contract.mjs) `89a91771bd448de6f1f3a135765f1d2aecd0a73d` | 기존 8개 suite 및 비공개 실제 상태/알려진 상태의 실패 비용·이동 중단/인계·save 호환/설정 변경 거절 등. 모든 suite를 이번에 다시 실행한 것은 아님 |
| [package.json](../package.json) `e8c7c824eb00bf30f7f1e34dd7c2c7cc140dc084` | npm test / node tests/run.mjs, test:prototype/test:browser, demo 및 sensitivity. 연구용 브리지 파일을 기존 제품 시험 runner에 연결하지 않음 |

실제 현행 stock은 장소별 kind→수량, 가방은 id/kind/x/y/charges의 실제 항목이다. acquire는 완료 때 stock을 차감하고 새 가방 ID를 만들며 다품목 일괄 획득은 원자적이다. consume 역시 선택한 항목들을 작업 완료에서 제거/효과 적용. 기존 radio는 시작 시 charge 1차감 후 10분 작업 완료 때 radio 채널의 보관된 보고를 읽는 구조로, 시간창/조각별 방송 수신과 같지 않다. 이 동작을 현행 결함 또는 새 기능의 이미 완료된 결과로 단정하지 않는다. 새 방송/전원·부분 작업은 버전이 있는 **의도된 의미 변화**로 별도 수직 단위에서 검증해야 한다. 생리 damage·분 tick 및 같은 시각 외부 사건, 이동 중단/후퇴·작중 종료의 실제 경계를 신규 연구 숫자로 덮어쓰지 않는다.

## 2. 읽기 전용 레거시 브리지 실제 실행 P/V

[코드](../experiments/u123-core-save-bridge-lab.mjs) · [결과](../experiments/u123-core-save-bridge-results.json). 실제 고정 Core/contract/termination 소스를 읽어 ESM import/export 경계만 함수 인자로 연결한 격리 JS 환경에서 동일 함수 본문을 실행. 실제 scenario 원문을 사용하고 두 작성 파생 fixture(이동 중단 및 배분 가능 시설/재고)를 추가했다. 별도 Node CLI/CI/전체 제품 회귀·실제 디스크/기기·사람 검증은 하지 않았다.

bridge는 먼저 기존 엔진 save/restore로 상태를 검수한다. 복사된 shell에서 현재 bag/stock을 비우고, 기존 가방 항목을 그대로 보존한 item record 및 장소·kind별 수량 lot으로 분리한다. zero count key도 유지. 반대로 같은 항목/lot에서 legacy 상태를 복원하여 기존 save/restore 및 view로 검수. 실제 새 런타임 save가 아니며 두 권위 상태를 동시 갱신하는 구조도 아니다. bridge 내부는 모든 legacy 정보(숨은 실제 stock, config binding 포함)를 갖는 연구용 private 자료로 UI/LLM에 제공하면 안 된다. 원본 save는 수정하지 않는다.

| 범위 | 실행 결과 |
|---|---|
| 준비, 방송 발행만 됨, 실제 radio 수신, 시설 stock 소모, 가방 항목 소모, 이동, 포기, 이동 중단, stock 관측, 실제 획득의 10개 상태 | 원본과 왕복 상태/기존 view의 구조적 동일성 |
| B11~B16 | 발행과 수신 분리, charge 유지, 0 stock key·원천 미상 유지, 소모 물품 재생성 없음, 실제 획득 수량과 기존 읽기 전용 view |
| B17~B18 | 6개 작성 손상 projection 및 신규 연구 포맷의 기존 restore 거절 |
| B19~B20 | 선택된 active 비이동 상태의 wait 1 및 중단된 이동의 retreat를 기존 실제 Core로 재실행하여 동일 continuation |

**20/20 named checks**. 10개 상태/6 손상 변형 및 continuation 대조를 별도 제품 시험 총수로 합산하지 않는다. 코드 commit `6e657406c4b381bddbcb8522dec3aa34f2078679`, 결과 commit `c110a2138c9cec25f866a56dd5e642113b3620ef`. 재현 후보 명령 `node experiments/u123-core-save-bridge-lab.mjs`는 실제 저장소 Core를 import하지만 이번 실행은 별도 격리 wrapper로 이루어졌음. CLI/CI 실행 결과를 주장하지 않는다.

한계: 역변환은 기존 필드와 현재 수량을 대부분 그대로 옮겨 검수하는 제한적인 representation parity다. 과거 실제 개별 asset ID/포함·품질/배터리/소유 이력은 기존 save에 없으므로 복원할 수 없다. 원천을 unknown_legacy로 유지하며 현재 charges에서 새 배터리/충전량을 만들어내지 않고, 이미 소비된 물건을 신규 ID/tombstone으로 허위 재구성하지 않는다. stock lot에 개별 물품 ID를 부여하지 않는다. 새 엔진의 행동·저장/권한 및 실제 migration/rollback, 큰 save·보안/임의 손상 전체, 모든 행동과 종료의 parity 또는 실제 제품 Core 통합을 증명하지 않는다. 기존 historical test report를 조회하려 시도한 경로 experiments/prototype-v0.1-tests.json은 이 기준 ref에서 404였으므로 해당 파일의 총 검증 수를 이번 확인으로 기록하지 않는다. 실제 suite runner는 확인했다.

## 3. 전환 정책 H — 단일 정본, 별도 명시 판본

권고: 기존 core-save-v0.2 회차는 기존 엔진/구성으로 유지. 신규 구조의 첫 제품 비교는 **새 회차**에서 시작. 기존 사용자의 save 호환이 실제 요구라면, 명시 opt-in copy migration과 별도 schema version을 검토하고 원본은 보존한다. U123 bridge 성공은 live migration 승인 아님. 새 기능의 추가 정보(부품, 사람, 자산 원천, 방송 수신 이력)는 기존 회차에 없던 사실을 소급하지 않는다.

- 기존 save의 검증/정확한 configBinding(지도/시나리오/규칙 원본) → 입력 버전과 지원 범위 확인 → 보존/미상 표기 → 신규 실제 장부 및 참조/시간/이력 검수 → 새 파일 쓰기 및 읽기 검증 → 명시 선택으로 활성화. 실패 시 원본을 그대로 사용. 실제 디스크 atomic rename/transaction, 앱 저장 복구와 백업은 별도 구현 및 검증.
- 현재 위치/생리·최소치·격자/중량·준비 지출·종료/중단 상태·시각/기존 사건 적용 기록·관측/수신 시각을 의미 그대로 유지할 수 있는 범위만 migration. 기존 eventIndex를 동적 queue로 옮길 경우 적용 완료/대기 사건의 정확한 ID·경계 변환 검증 전 활성화하지 않음.
- 유한 lot→개별 asset 지연 실체화의 실제 원천/잔량/안정 ID를 새 엔진에서 정의. 기존 소비/획득 기록에 근거가 없는 past lineage는 미상. 기존 stock과 asset ledger를 모두 정본으로 두지 않음. UI용 수량과 격자 view는 파생 데이터. 기존 전역 방송/보고 보관과 새 transmission/receipt를 서로 동일한 진위/수신 이력으로 취급하지 않음.
- U120~122의 mock 자체는 이행 대상이 아니라 연구 기준/반례다. 엔진 경계에서 기존 행동의 효과를 유지하는 호환 모드와 새 행동의 의미/시간·부분 결과를 도입하는 변경 모드를 분리. 이전 회차의 제품 결과를 새 알고리즘으로 조용히 다시 계산하지 않음.

## 4. 수직 통합 단계 및 완료 기준 (H/V; 아직 제품 미실행)

| 단계 | 실제 구현 후보 (승인 후) | 진입/회귀 gate |
|---|---|---|
| V0 기준선 | 고정 Core/시나리오/기존 tests/지원 플랫폼. 현재 U123 읽기 전용 bridge 및 원본 source blob 기록 | 기존 8 suite+브라우저 검사 재실행, 기준 입력·결과/기기 기록. 오류와 기존 기대값 분리 |
| V1 자산 정본 | 기존 단일 플레이어의 bag/stock 의미만 유지하는 ledger, stable ID/lot·owner/place·기존 격자/하중·opaque charge | shadow read-only 비교 후 정본 한 개로 전환. 기존 prepare/acquire/consume/repack/aid/search의 시간·재고/생리·실제 관측·종료 일치, rollback/저장 버전 |
| V2 행동/예약 | 단일 권위 writer와 stage/check/finish·현장 예약·실제 전제/용량·소모/부분 결과. 우선 단일 인물의 기존 명령과 신규 작은 행동 | 기존 acquire/consume의 일괄 완료를 의도치 않게 부분 완료로 바꾸지 않음. 의도된 신규 행동만 명시 새 계약. 중첩 가방/내용물/수리·중단/일회 적용 및 origin/기능 보존 |
| V3 개인 관측 + 1 NPC | 기존 공개 view·숨은 조건의 시도 비용, per-actor projection/revision/clock, 동의/제안·실제 인계/경쟁·기억 | U106/U120~122의 쌍대 반례, 같은 공개 상태의 admission/실패 시점, actor별 정보·작업 중단·실제 기기/시간 및 save. 자유 채팅 없이 고정 선택지 완주 |
| V4 통신·전원·정보 | 한정 실제 라디오/호환 전원·송신/수신 창 및 전언, 출처/개인 지식 | U121 reception/U122: 미수신/전원/채널·잠듦/공용 청취·지연/정정/동의·실제 비용·독립 출처. 이전 radio 10분/charge 의미 유지 또는 명시 판본 변화 |
| V5 세계/사회 | 작은 고정 가상 지역 manifest, 시설 의존/유한 공급·NPC 정책/기관/거시 흐름 및 Storylet | D26/초기 유한량·기존 Core 생존/종료, U113~116·지도 권리/실제 표본/성능·장기 보존. 선택·재난 상황별 인과 검수 |
| V6 선택형 LLM/최적화 | 직접 1:1 모듈, 필요한 LOD/저장/공간/희소 최적화만 | KD/DV/PV 및 실측/한국어/보안/가드·오프라인 fallback, 실제 사람/기기/비용/등급·권리. 기존 규칙 기반 모드 유지 |

진행 번호는 H 순서 후보이며 실제 MVP 확정/개발 일정·기간·엔진 결정이 아니다. 가능한 최소 첫 수직 단위는 **기존 가방 및 시설 stock → 하나의 유한 장부 → 기존 행동/관측/저장 → 같은 의미의 regression**이다. 초기에는 새로운 지도·모델·NPC 전체·공급망/경제·모든 물품 카탈로그를 동시에 구현하지 않는다. 제품 개발 승인 전 읽기 전용 실제 소스 비교, 대표 fixture 작성, 기술/데이터/권리·회귀 검증 계획에 한정한다.

## 5. CAT00 미정 장부와 우선순위

기준 [action-unresolved-register-v0.1](research-data/action-unresolved-register-v0.1-2026-12-02.json) blob `c46ce8cf2172a81e8581a6d62c0bc38da6a6b736`. 실제 rules 31, impact_count 합1119 재대조. 6 주원인 그룹의 현재 개수는 아래와 같다. 이는 개별 규칙에 상속된 판정 칸 수이지 조사 대상 물품 수/완성도/물리 불가능 수가 아니다.

| 주원인 | 규칙/판정 칸 | 전환 단계 후보 |
|---|---:|---|
| 작업 명세 | 6/831 | V1~2: 실제 자산에 적용되는 공통 consume_input/repair/salvage/repurpose/destroy_clear의 의미와 최소 작업 단계·소모/잔존물, 선택한 범위만 |
| 대상·구성 표현 | 12/125 | V1~2: 본체/내용물·빈 포장·설치/실제 부품과 추상 역할, ID/유한량 및 소유 구별 |
| 결합·원천 | 6/94 | V2: 이동/해제/회수·원형 기능과 남은 부품·손실, 부모-자식/같은 원천의 중복 방지 |
| 호환 | 1/3 | V4: 소수 추상 전원 호환군·실제 공급/부하/공유 잔량. 모든 단자/실물 사양 수집 불필요 |
| 현재 정보 | 2/4 | V3~5: 모르는 공간/연결·설비·기능/운영, 실제 접근·관측 상태 |
| 범위 선택 | 4/62 | R12/CAT00 및 승인: 지원할 과제·역할만 결정, 대규모 구조 파괴/의료 성분·상시 생산 등의 상세화 요구 없음 |

작업 명세 6개 세부 규칙: consume_input 219, destroy_clear 223, repair 159, repurpose 112, salvage 116, 회수 재료의 추가 분할 2 (합831). 판정 빈도만으로 제품 우선순위를 정하지 않는다. 높은 상속 수의 destroy_clear를 먼저 전수 구현할 이유는 없다. 첫 수직 단위에서 실제로 선택을 바꾸는 경우(1) 소비/빈 포장과 원천, (2) 내용물이 있는 가방 이동/인출, (3) 수리의 실제 입력과 부분 결과, (4) 동일 전원 잔량/장착과 통신, (5) 실제 공간과 접근·관측으로 좁히는 H. 범용 분해/수리 규칙을 모든 대상에서 가능하다고 확정하거나 상세 위험 작업·현실 절차를 제공하지 않음. 기존 원본 31규칙/1,119칸 보존; 새 우선순위는 H이고 원래 판정/DB를 바꾸지 않는다.

## 6. 회귀/진입 조건과 다음 연구

- 기준선: 실제 Core와 고정 fixture의 기존 준비·행동/세계 효과·UI 공개 projection/저장/종료, 기존 회귀/브라우저 suite. 기존 제품과 연구 검사의 수를 합산하지 않음.
- 각 수직 단계: 동일 의미·입력에서 기존 기준과 실제 결과/상태/시각/관측 대조, 신규 의미 변화는 버전과 의도/승인 근거·새 fixture 명시. 기존의 모호한 상태를 새 필드로 조용히 보충하지 않음.
- 보존: 실제 자산/수량/전원/부품/원천·소유/예약·작업/이벤트·개인 관측/정보의 일회 적용, 재시도/중단/종료와 저장·복구. 실제 권위 상태와 UI 파생·LLM 역할을 분리. 숨은 세계/정보의 동일 공개 입력에 대한 쌍대 검증 및 새 방송·접촉을 포함.
- 실제 통합 전 기기 성능/지도 권리·자료/사람 관찰·제작·상용화/등급/비용 및 사용자 결정은 #9/#12/#13/#14/#2에서 유지. #15 본문 T01~10 체크 미완료 확인. PR의 변경 경로는 U123 코드/결과 작성 직후 README1/docs57/experiments27, 85개였고 제품 경로 없음; 이는 전체 blob/CI 감사가 아님.

U124 권고 H: V1의 **실제 Core의 prepare/acquire/consume/repack/aid/search 및 유한 stock 사건에 대한 자산 장부·projection parity 계약**을 구체화하고, 실제 제품 수정 전에 작동하는 기존 Core의 작은 행동 trace에서 장부 보존/기존 의미와 의도적 변경의 경계를 재검증한다. CAT00의 대표 내용물/소모·수리와 전원 케이스를 수직 단위에 연결할 수 있도록 데이터 입력/실물 상태 및 출력을 작성. 단순 브리지 역변환을 실제 통합이라고 기록하지 않음. U123에서 새 개발 승인·마이그레이션·제품/DB/기존 시험/의존성 변경·LLM/권리/실기기·사람 검증 없음. T01~10/CAT/R00 및 기존 R 게이트 열린 상태, #16 종료/R8/12 이력 및 D24/D25/D26/U87/U21 유지.
