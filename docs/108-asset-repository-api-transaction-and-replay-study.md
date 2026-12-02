# U126 — V1 자산 저장소 인터페이스·호환 어댑터·원자적 commit 및 replay

2026-12-02 KST. 기준 Draft PR #18 `e8bba6586d81eb57586b15b9472a86b4f125b807` (U125). [연구105](105-legacy-core-bridge-and-integration-transition-study.md), [106](106-legacy-core-action-ledger-and-v1-contract-study.md), [107](107-independent-asset-ledger-differential-study.md), [101~104](104-integrated-observation-asset-and-reception-study.md) 연결. #15 T01/T02/T03/T05/T06/T10, #17 CAT00 및 #2 R00. 싱글플레이 턴제, D24/D25/D26/U87/U21 유지. 기존 Core를 수정하거나 V1 제품 전환을 승인하지 않고, 이전 독립 후보의 의미 대조 다음으로 실제 Core를 이용하는 제한적 호환 어댑터/트랜잭션 실험과 인터페이스 명세를 작성한다. 제품/DB/기존 시험/워크플로/의존성 변경, 실제 사용자 save migration, LLM/기기/사람 검증 없음.

## 1. 책임·인터페이스 H

실제 기존 [Core](../src/simulation/core.mjs) `ef0b09239ff53f98191ae87ab2f31bc7cb4b79c0`, [contracts](../src/simulation/contracts.mjs) `fb0d2c530f9e9d278d25d14ee23e205a0bd3ec5a`, [termination](../src/simulation/termination.mjs) `b54abaac4d6d89bc0b9f82810fd794fb2be72a90`, [winter-demo](../scenarios/winter-demo.json) `92b7090521100f0b73f389bba15ee586fcf16a83`. 기존 Core의 생리·이동/후퇴·행동·시간/사건·종료와 관측을 새 자산 후보가 별도로 재작성하는 구조를 피한다. V1의 목표는 유한 자산 저장소가 하나의 권위 상태가 되면서 기존 게임의 의미를 유지하는 것. 다음은 실제 제품 API가 아닌 후보 명세다.

| 경계 | 최소 인터페이스 후보 | 책임과 제한 |
|---|---|---|
| AssetRepository (internal) | `readInstance(id)`, `readLot(id)`, `listHeld(actorId)`, `stockAt(placeId, kind)` | 실제 권위 저장소의 사본 조회. 직접 변경용 가변 참조/전역 UI 노출 금지. stock은 lot의 파생값 |
| AssetDraft (internal) | `applyStockEffect(eventKey, source, place, kind, requested)`, `materialize(lotId, assetId, kind, destination, units)`, `consume(instanceId, reason)`, `spendCharge(instanceId, units)`, `setPlacement(instanceId, placement)` | 작업용 비공개 draft에서 허용된 연산만 적용. 실제 source budget/정의/수량/권한·현재 조건 검수. 새로운 자산 생성은 실제 초기 배정/명시 공급 또는 원천 debit에 연결 |
| World/ActionPolicy | `plan(snapshot, intent)` 및 실제 작중 실행 경계 | 기존 Core 또는 승인된 새 행동 계약. 생리/시간/이동·외부 사건·관측·종료를 자산 저장소가 임의로 재작성/변경하지 않음 |
| TransactionCoordinator (internal) | `execute(state, {id, expectedRevision, command}) -> {state, status, outcome}` | 세계 상태·자산·이벤트 cursor/실제 결과/요청 기록을 같은 commit으로 묶음. 원자성/단일 writer. 시도 성공/실패와 저장 오류를 구별 |
| CompatibilityAdapter | `toLegacyDraft(snapshot)`, `reconcile(draft, legacyOutcome, command, eventPrefix)`, `toLegacyView(snapshot)` | 임시 호환 표현에만 기존 bag/stock 생성. 실제 이중 정본/두 저장소 동시 쓰기를 하지 않음. U126에서 기존 Core를 그대로 호출하는 연구 경계 |
| Persistence | `save(snapshot)`, `restore(serialized, trustedBinding)`, `replay(journal, approvedManifest)` | 판본/구성 및 실제 초기 배정, 실행 이력과 snapshot 검수. 별도 제품 저장 원자성/마이그레이션/복구 필요 |
| Public projection/contact | `view(actor)`, actor-visible intent | actor별 허용 정보만 사용. 내부 expectedRevision/원천/실제 stock/journal을 플레이어/LLM에 주지 않음. U121 viewRev/viewNow 및 실제 권위 재검수는 별도 통합 |

U126 실행 API는 `fresh/transact/restore/save/view/privateLegacy`의 좁은 연구 wrapper. 표의 각 저장소 메서드가 모두 독립 public API로 구현됐다는 뜻은 아니다. V1은 기존 flat 인벤토리와 legacy charge만 지원하고, V2의 실제 중첩/설치·수리·부분 수행이나 V3/V4의 다중 NPC/장착 전원·조건부 수신은 후속. 실제 이동 시 자산의 소유·위치는 actor의 위치로 도출하는 방향이며 현재 wrapper는 기존 단일 가방/장소별 lot에 한정. 신규 DB/라이브러리 선택 없음.

## 2. 트랜잭션의 단계와 불변식 H

1. 신뢰되는 실행 경계에서 현재 내부 revision, request ID, 정규화 command 확인. 공개 입력 admission은 U121처럼 별도 개인 projection에 기반해야 한다. 내부 stale token을 공개 실패 이유로 노출하지 않음.
2. 권위 snapshot의 복사본에서 기존 Core에 임시 legacy 상태를 제공해 실제 행동/시간/생리/종료/관측 결과를 계산. 호환 표현은 이번 실행 중에만 존재. 이전 실제 snapshot은 변경하지 않음.
3. 독립 lot/instance draft에 적용된 외부 stock effect의 실제 예산/차감, 획득의 원천 debit과 instance 생성, 소비/charge/재배치 등 허용된 변경을 재구성. 실제로 완료한 행동만 해당 인계/소비 효과를 갖는다.
4. 원천/잔량·개별 ID·격자/charge·cursor/요청 장부 및 호환 전체 상태 일치 검수. 같은 명령의 outcome과 새 world shell/asset state/journal을 한 스냅샷으로 확정. 현행 제품의 기존 command boundary에서 동기 반환하는 연구다.
5. 결과가 FAILED/INTERRUPTED/INCOMPLETE여도 기존 Core에서 실제 흘러간 시간·외부 사건·시작 시 비용은 commit한다. 인프라/검수 오류로 아직 publish하지 못한 draft는 폐기하고 원본 상태를 유지. 단순히 게임 행동에 실패했다고 세계 시간을 되감지 않음.
6. 요청 결과를 이미 확정했는데 반환/표시가 실패한 경우 같은 request ID/내용은 기존 결과를 반환, 새 효과 없음. 다른 내용의 동일 ID는 충돌. 같은 시각·다른 내부 revision의 stale 요청을 거부하고 재검수. 작중 NPC의 거절/접촉 종료와 시스템 오류를 구분.

핵심 불변식: 하나의 권위 자산 장부, 원천별 유한 예산(remaining + lost + 해당 원천에서 실체화된 보유/소비 instance 수), 내부 안정 ID와 legacy alias 분리, 준비 manifest의 고정 binding, 동일 사건/요청 일회 적용 및 실제 적용량, 기존 세계 시간/결과와 자산 효과의 일치, 미확정 draft의 비공개. shadow bridge를 실제 두 정본으로 갱신하지 않는다. 이 계약은 무결성/일관성 연구이며 실제 DB isolation/동시 writer/CAS/디스크 crash 복구를 입증하지 않는다.

## 3. 실제 실행: 기존 Core 재사용 및 분리된 정본

[코드](../experiments/u126-asset-repository-transaction-replay-lab.mjs) · [실행 결과](../experiments/u126-asset-repository-transaction-replay-results.json). 기존 Core/contract/termination의 고정 실제 함수 본문을 격리 JS 환경에서 ESM import/export만 함수 연결로 바꾸어 실행. 원본 winter-demo 및 합성 파생 fixture 사용. 기존 Core를 실제 호출하여 계획/결과를 계산하고, 연구용 저장소가 실제 lot/instance 연산을 적용한 뒤 재구성한 전체 legacy state를 기존 outcome과 대조한다. U125처럼 독립적으로 기존 행동 규칙 전체를 다시 계산하는 차등 엔진이 아니다. 생리/시간/이동 등은 실제 Core의 결과를 그대로 재사용한다. 그 부분의 일치는 독립적인 생리 알고리즘 검증이 아니라 호환 보존의 증거다.

신규 저장소 상태의 shell에는 bag 및 place.stock이 비어 있다. 별도 lot/instance만 정본이고 실제 사용된 legacy 표현은 임시 hydrate. 기존 Core가 반환한 action result 및 command/적용 event cursor를 검토해 예상 추가/제거 종류/ID를 확인, 원천별 실제 차감·개체 생성·소비 상태, charge/격자 갱신과 외부 stock delta를 별도 draft에서 처리한다. 정확한 기존 개별 원천 정보가 없는 old save를 소급 해석하지 않는다. 새로운 연구 회차에서 고정된 초기 배정/공급 원천과 FIFO로 선택한다. 품질·유효기간·선택적 원천 접근 정책은 미정. 이번에는 old save를 신규로 이전하는 기능을 만들지 않았다.

**26/26 named checks**, 그 안에 실제 Core와의 전체 legacy state 및 view/outcome 대조 **20개 명령 구간**, fault injection **8개 변형**(획득·소비의 각 draft 효과 및 publish 직전 포함). 별도 A19는 자산 효과가 없는 wait의 publish 직전 오류를 확인. 합산하여 독립 검사 수를 부풀리지 않는다.

| 검사 | 범위 |
|---|---|
| A01~04 | 기존 준비/획득/재배치/소비/수색, 실제 Core의 setup/rest/move/radio/inspect, 이동 중단과 후퇴의 state/view 보존 |
| A05~08 | 실제 생리 사망·포기/재시도·기한 미완료·시설 폐쇄 시 사용 비용과 결과 보존 |
| A09~12 | 같은 완료 시각의 외부 공급/손실·실제 적용량/clamp/net-zero 순서, 획득의 원천 분리, 작성된 기존 aid/조건 변경 |
| A13~16 | 저장 재구성 뒤 동일 request replay, ID 충돌·내부 stale·잘못된 입력의 무효과 |
| A17~19 | 각 자산 효과 처리 및 publish 전 오류에서 기존 snapshot 보존, 재실행 결과 일치; 자산 효과 없는 행동도 commit 오류 시 시간 보존 |
| A20~23 | 보존식에 맞춰 변조된 잔량/손실, 허위 준비 개체, journal/outcome/world shell/소비 상태 변경, 승인된 준비 manifest 및 구성 변경을 replay 검수에서 거부 |
| A24~26 | 공개 view의 private 정보 차단/읽기 사본, 이중 정본 거부, 실제 실패 뒤 공급이 발생해도 동일 실패 request의 결과 유지 |

코드 commit `65a86d9d90b3a61d1d1bee0f28bcf49222aa7bd8`, 결과 commit `b6291b2229febc1086da0b560454ae5362bbd463`. 재현 후보 `node experiments/u126-asset-repository-transaction-replay-lab.mjs`; 별도 Node CLI/CI 및 기존 전체 제품 suite는 이번에 실행하지 않았다.

### replay 계약의 효과와 한계

기존 U125의 원천 예산 검수만으로는 내부 합계를 맞춘 lost/remaining의 재배치를 모두 잡을 수 없다. U126에서는 외부에서 신뢰된 고정 config+초기 준비 rows를 binding하고, 현재 snapshot과 명령 journal을 읽어 같은 실제 Core/저장소로 fresh부터 replay한다. 각 record의 command/원천 변경/outcome 및 최종 snapshot 일치 검수. 같은 시각의 시간/물품 상태가 달라도 단순 총량이 맞는지와 별도로 비교한다.

이는 **주어진 신뢰된 초기 입력·판본 및 저장 journal에 대한 결정론적 일관성 검수**다. 사용자가 명령 이력과 전체 snapshot을 함께 바꾸어 또 다른 유효한 회차를 구성한 경우까지 위조로 판정하는 인증/anti-cheat가 아니다. 실제 save에서 trusted manifest/판본을 어떻게 고정하는지, 동적 외부 사건/RNG/모델 결과의 승인 및 이력 보존, crash 중 원자적 persist는 미해결. 완전 replay의 비용은 이력에 따라 증가하고 현재 restore는 모든 명령을 다시 실행한다. 향후 checkpoint+tail journal, 검증된 불변식/버전 및 실제 비용을 비교해야 한다. 현재 validate는 매 트랜잭션 전의 제한된 구조/보존 검사이지 외부 입력의 완전 검수는 아니며, transact는 restore 검증을 거친 신뢰 가능한 내부 상태만 받는다는 전제가 필요하다.

추가 한계: adapter의 실제 효과 목록은 Core의 기존 완료/이벤트 cursor와 새 bag 결과를 바탕으로 재구성한다. 저장된 ops는 이번 draft 적용 목록이며 charge의 시작 시각과 다른 효과의 시간순 재생 목록이 동일하다는 보장은 없다. 같은 tick의 세부 phase 순서까지 표현하는 scheduler/event log로 바로 승격하지 않는다. 실제 원자성은 복사된 draft를 반환하기 전 주입한 오류에서 관측한 것으로, 프로세스 crash/전원 상실, 다중 writer, 실제 I/O의 실패·복구, commit 후 디스크 응답 상실은 실행하지 않았다. 저장용 command의 완전 스키마/정규 직렬화 및 실제 사용자/모델이 보낸 입력 검수도 미완료. U126은 기존 Core의 모든 시나리오/행동과 복합 NPC·동시성/보안·성능을 전수 검증하지 않는다.

## 4. V1 연구 종료 경계와 제품 전환 gate H

| 게이트 | 현재 근거/상태 |
|---|---|
| 기존 Core의 상태/저장 호환 | U123의 제한 왕복·후속 행동, U124의 실제 변화 추적 |
| 유한 lot/instance의 정본/원천/기존 행동 의미 | U125의 독립 후보 차등 및 원천 예산 회귀 |
| Core 재사용·commit/retry/replay | U126의 제한 호환 어댑터 실제 실행 |
| 실제 제품 저장소 모듈/기존 Core 접점 교체 | 미실행, U21/#2 승인 필요 |
| 기존 전체 test suite·브라우저 회귀 및 실제 기기 | 미실행 |
| 새 저장 판본·migration/복구·디스크 crash/실제 성능 | 미검증 |
| 실제 권리/콘텐츠·사람 관찰 및 첫 제품 범위 | 기존 #9/#12/#13/#14/#2 유지 |

V1의 주요 선행 설계와 좁은 실행 근거는 확보했다고 기록하되 제품 전환 완료나 #15 T01/T02/T03/T10 완료로 해석하지 않는다. 별도의 사용자 승인 없이 제품 모듈/DB를 변경하지 않는다. 첫 실제 제품 전환은 새 회차의 단일 권위 장부부터 검증하고 legacy 회차의 처리/opt-in migration은 별도 결정.

## 5. 이관 — V2의 실제 의미 차이를 우선

U127 권고 H: V1과 같은 좁은 실험을 반복 확장하는 대신 V2의 대표 CAT **포함 관계와 설치/결합 관계, 실제 내용물 소비와 빈 용기, 물품 인출/회수·부분 결과**를 다룬다. [연구78~80](78-action-outcomes-contents-and-space-study.md) 작성 사례 및 U120/122 제한 실험을 기준으로, 구급 키트/배낭·상자/생수병 등 대표 대상의 상태/전제/실제 결과·원천·시간/잔존 기능을 공통 행동·정본 장부에 연결. 실제 물품마다 전수 물리/재질/분해 공정을 구현하지 않고 D25 추상화 유지. 후속 수리 및 전원 연결(V2/V4)과 범위 밖 과제는 별도. CAT00 원본 미정31규칙/1,119칸 유지; 작성/시험된 하위 계약의 근거만 갱신. #15 T01~10/CAT00/R00 및 기존 R 게이트 열린 상태, #16 종료/R8/12 이력, D24/D25/D26/U87/U21 유지.
