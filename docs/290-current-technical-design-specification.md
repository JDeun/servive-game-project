# 현행 통합 기술 설계서 (TDD) — 구현 기준선 초안

2026-12-07 KST · 기준 `9eb848aa6bba2d22fbfabe03768321ec102e1320` · [GDD](00-current-project-baseline.md) · [권위 인터페이스120](120-canonical-world-interface-and-transition-contract.md) · [기술 수렴131](131-technical-research-convergence-and-handoff-audit.md) · [출구 감사223](223-integrated-preproduction-exit-audit-and-decision-packet.md).

**통합 초안, 최종 사용자 승인·제품 개발 재개 전.** 기존 120의 14 논리 객체/8 phase/9 상태/6 인터페이스/15 legacy 명령(+prepare)/13 회귀 항목을 기준으로 최신 사용자 범위와 연구를 통합한다. 독립 연구 모형과 초기 Core는 기존 실행 근거이며 여러 권위 엔진으로 합치지 않는다. 알고리즘 후보·실험값·물리 DB·런타임/엔진·최종 기능 선택을 승인한 문서가 아니다. T01~10 실제 인수 및 U21 동결 유지.

## 1. 기술 아키텍처와 정본 책임

| 계층 | 책임 | 권위 및 경계 |
|---|---|---|
| 정적 콘텐츠 | 시나리오/history·지역 package·카탈로그·환경·인물/정책·행동 판본 | 승인된 판본별 불변 입력 |
| 회차 생성 | RunFactory, RunBinding, 준비 검수, 유한 initialManifest | 시작 시 고정, GPS/지도 갱신에 따른 활성 지역 재생성 금지 |
| 권위 엔진 | WorldCoordinator, 단일 clock, Scheduler, Job, CommitJournal, 종료 | 원자적 단일 writer; 도메인 모듈의 독립 세계 쓰기 금지 |
| 상태·자산 | ActorState, AssetRepository, PopulationState | 단일 개체/placement/lot/source ledger; 실제 상태와 예약·접근·소유 분리 |
| 선택·관측 | ActionRegistry/Executor, ObservationStore, RequestLedger | actorView 후보→권위 검수→own receipt→허용 view |
| 표현 | UI/지도/복기·선택형 LLM | 읽기/타입화 요청 제안, 결과·숨은 상태 변경 불가 |
| 저장·프로필 | Persistence 및 별도 승인 ProfileProgress | 같은 활성 run 복원/새 run/종료 분리, 지급 최소 기록 |

단일 writer는 논리적인 쓰기 권위이며 모든 계산을 반드시 단일 스레드에 놓는다는 뜻이 아니다. 계층은 책임 분류이며 기존 [120 구조화 계약](research-data/canonical-world-interface-contract-v0.1-2026-12-02.json)의 객체를 추가/복제하지 않는다.

## 2. 월드·지역·시계

D27: 시나리오당 불변 거시 역사→가상 외생 사건/국지 조건→유한 initialManifest와 현재 선택/조건부 결과. 실제 사건의 발생·효과와 개인 관측을 분리한다. 56일 WAR-KR-01은 연구 후보이지 제품 기간·역사·실제 전쟁 예측이 아니다. [146](146-fixed-macro-world-and-procedural-survival-architecture.md), [147](147-stochastic-macro-world-events-study.md), [154](154-causal-event-lineage-and-exclusive-batch-study.md).

D26: region/시나리오/규칙/카탈로그/생성 판본·seed·manifest hash를 고정. OSM은 사용자 확정 기본 원천. 선택한 실제 생활권의 원본/판본/해시·도로/건물/시설 유형/접근·품질/권리 검수 후 package를 고정하고 필요한 구체 부족만 보완한다. 실재 지리와 작중 가상 위험/운영/재고/인물은 독립. [220 §9](220-geographic-release-architecture-and-source-reacquisition-study.md), [221](221-geographic-quality-and-region-package-scope-study.md), [121](121-first-scenario-catalogue-scope-and-finite-manifest-study.md).

시간: 하루 상위 생활 주기 + 행동별 가변 시간 + 단일 정수 분 시계는 우선 연구안. 조회·숙고·미확정 선택은 작중 시간 0, 실제 작업·도메인 효과·사건은 명시 경계에서 진행. 후보 수 가변, 한 인물 한 전경 작업 기본 후보. 정확 병행/중단/우선순위는 검증 대상. 정밀 기상·실황/물리와 1분마다 모든 NPC/환경 전수 갱신을 필수로 하지 않는다. 생존 판단에 필요한 최소 환경만. [155](155-hybrid-daily-turn-and-action-clock-study.md), [157](157-integrated-hybrid-calendar-recurrence-and-local-effects-study.md), [159](159-domain-effect-and-dynamic-job-lifecycle-study.md), [193](193-survival-first-environment-scope-correction.md), [222](222-minimum-environment-and-scenario-scope-study.md).

기존 transaction phase의 순서 후보(120의 8 phase를 재사용; preproduction P단계와 구별):

| phase | 의미 |
|---|---|
| P0 | boundary admission |
| P1 | interval advance |
| P2 | external events |
| P3 | mandatory interruption |
| P4 | action stage resolution |
| P5 | shared services and reception |
| P6 | background and decision boundary |
| P7 | termination and commit |

정확한 phase별 조건은 120 원문을 단일 근거로 삼고, 기존 Core의 [16 종료 정책](16-termination-policies.md)의 사망/대피/동일 시각 마감 회귀를 검증한다. 새 phase 구현 완료나 전체 제품 시간 정책 승인 아님.

## 3. 데이터·행동·자산

14 논리 객체: RunBinding, Clock, Actor, AssetInstance, Lot, ResourceLedger, ActionDefinition, Job, Event, Knowledge, RequestReceipt, CommitJournal, Cohort, SaveEnvelope. 상세 타입/필드/단위는 120과 [201 필드 사전](201-logical-field-dictionary-and-catalogue-review-package-study.md), [210 통합 스키마](210-integrated-catalogue-review-and-logical-schema-audit.md), [218 선정](218-catalogue-support-scope-and-selection-gate-study.md)의 승인 범위에서 수렴한다. [Data Specification291](291-current-data-specification.md)에 정본·논리 스키마·정적 비교/선정·권위 상태 연결을 통합했다. 물리 DB·선택된 실제 스키마는 별도 승인/검증 대상이다.

- AssetInstance의 동일 개체/위치, Lot과 ResourceLedger의 유한 원천·단위 및 잔량/이전/소비/손실/명시 유입. 예약은 가용량의 부분집합이지 추가 물량이 아니다. 포함/장착/WIP/부분 이전·권리·점유·질량·품질 구분; 이중 산입 금지.
- 목적 행동: actionId/version 및 타입화 매개변수, 공개 admission, 최신 권위 전제, 비용·부분 결과·중단/취소·own receipt. 실제 조건 실패와 시스템 오류를 구분. 일상 개폐/인출/재수납은 목적 행동에 흡수, 의미 있는 예외만. [200](200-action-task-bindings-and-partial-outcome-study.md), [203](203-selected-task-stage-time-and-partial-outcome-study.md), [229](229-survival-action-abstraction-scope-correction.md), [232](232-first-support-selection-and-ration-opportunity-review.md).
- 443 정본 정의 및 별도 후보, 13 첫 비교 구성/23 operation은 승인 전. 원본31규칙/1,119칸은 미정 처분 기록이지 1,119개 숫자 필드가 아니다. #17 B04/B05의 지원/필수값/정적 적재/논리 스키마/권리/버전 승인 전 실행 금지. 고정8kg/100P/24시간은 초기 Core 회귀값.
- 시설·차량·전원·급수·보관·수리·거래·복구는 동일 유한 원천 및 실제 서비스 의존/가용 상태를 검수. 기능 회복과 소진 자원 복원 구분. D24 농어축산·무제한 생산 경영 제외. [116](116-shared-energy-facility-dependency-and-service-study.md), [117](117-long-horizon-finite-economy-and-shelter-study.md), [205](205-power-mode-and-catalogue-wide-review-study.md), [209](209-facility-service-and-emp-consequence-contract-study.md).

## 4. 요청·관측·NPC·LLM

기존 interface 6개(세부는 120 원문). 신규 public API 구현 아님.

| 경계 | 입력 → 출력 |
|---|---|
| `beginRun` | approved RunBinding + initialManifest + preparation → private snapshot + first actor view |
| `getView` | runId + authenticated/session actor → read-only projection, viewNow/viewRev, own requests and observed references |
| `submitIntent` | runId, requestId, viewNow, viewRev, actionId/version, args → own receipt; actor ID bound by session, not payload |
| `getReceipt` | runId, requestId → own pending/final bounded result; no world revision |
| `advance` | approved duration/interrupt boundary and private snapshot → committed snapshot + outcomes; no new public arbitrary clock command |
| `save/restore` | validated envelope and exact pinned binding → snapshot or explicit incompatibility/corruption; legacy adapter separate |

기존 상태9개: rejected, pending, running, paused, completed, failed, cancelled, terminal_incomplete, system_error. admission과 실행/실패·부분 효과·중단·종료 미완료·기술 오류를 섞지 않는다. run/actor/session/request/version, stale view 및 fingerprint 검수. 같은 요청/재조회로 시간·난수·자산·지급 중복 금지.

관측: 발행/송신/수신/개인 기록/정정과 실제 사실 분리. 같은 actorView에서 숨은 상태 변경이 공개 후보/정렬/그래프에 드러나면 안 된다. 알고 있는 불가와 미확인 시도는 별개이며 권위 검수가 실제 결과를 결정. [102](102-observation-authority-and-actor-revision-study.md), [103](103-conditional-channel-reception-and-personal-knowledge-study.md), [156](156-actor-observation-and-conditional-choice-generation-study.md).

NPC: 공통 정책/템플릿 및 개인 목적·가치·관계·현재 능력/지식/기억. Utility/BDI/GOAP/BT 및 Yuka/TinyQueue/ngraph.path/Graphlib 등의 기존 제한 실행은 선택 근거/반례이지 라이브러리 채택이나 동시 탑재 결정이 아니다. 한 실제 정책 및 권위 실행으로 연결. [113](113-npc-policy-upstream-reuse-and-evidence-registry-study.md), [114](114-upstream-scheduler-and-observed-routing-study.md), [131](131-technical-research-convergence-and-handoff-audit.md), [283](283-r10-npc-templates-and-intent-first-dialogue.md).

LLM: 플레이어↔단일 유효 접촉에 선택적 자유 입력. 기본 규칙/작성 선택지로 완결. B(의도·슬롯→동일 NPC 정책/권위→작성 응답) 우선, C/D의 표현/적격 반응 제안은 후속. 20 의도/6 행동 계열/24 응답 역할, 95 작성 자료와 첫 12 고유 입력 rubric은 모델 성능이 아니다. llama.cpp+Qwen3-1.7B Q8_0/4B 비교는 추천 연구 조건, 실제 파일 hash/runtime/장비/토큰/실행 미확정. 오류/지연/낡은 응답과 실제 확정 효과 분리. 자연어 원문이나 모델 출력에 직접 실행·세계 쓰기 권한 없음. [279](279-r10-llm-dialogue-handoff-and-ui-contract.md), [284](284-r10-dialogue-intent-action-response-mapping.md), [286](286-r10-dialogue-b-adapter-and-validation-study.md), [287](287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md).

## 5. 저장·종료·복기·프로필 — W 기술 의존

W의 기능 소유는 [257](257-r10-functional-ui-prd.md), 상세 표현은 [289](289-r10-desktop-end-debrief-detailed-design.md). 아래는 논리 책임이고 새 API/DB 테이블이 아니다.

| 책임 | 계약 |
|---|---|
| 종료 사실 | 권위 종료 결과가 확정된 runId의 terminal receipt. 유형/시각/확정 이유/실제 작업 미완료·결과. 앱 닫기·저장·선택 목표 실패≠종료 |
| 복기 projection | 직접·기여·미확인 원인 및 당시 관측/이후 허용 근거. 내부 CommitJournal이나 숨은 사실 전체 공개 금지 |
| 기록/그래프 | 동일 공개 기록·근거로 목록과 선택적 관계 보기. 시간 선후/명시 관계/미확인 구별. 공개 필터 후 정렬/배치, 숨은 노드·미래 분기·확률 금지 |
| 질문 | 215의 사전 작성/검수된 질문과 근거 참조. 원인 없으면 생략, LLM이 사인·현실 안전 사실을 생성하지 않음 |
| 프로필 | 216의 최소 승인 claim/해금/정책 판본/terminal ref. 164/165의 동일 회차 성공+실제 승인 조건 및 콘텐츠 활성 분리. 지급 멱등. 현재 후보15/16조항 비활성 |
| 새 회차 | 같은 활성 runId와 exact binding 복원 vs 독립 새 runId/manifest. 종료 회차 활성 재개 금지. 원인/힌트·자산·관계/개인 지식/LLM cache 자동 이월 금지 |

실제 권위 원인 필드/프로필 지급이 미연결이면 미확인/미연결로 표시한다. 289의 기존 Core 기록3개와 작성2개/프로필5상태는 표시 검토용으로 유지; 제품 엔진/실제 해금 판정은 아니다. [215](215-cause-and-inquiry-hint-learning-study.md), [216](216-run-isolated-knowledge-and-debrief-study.md), [164](164-conditional-endless-worldview-unlock-study.md), [165](165-endless-worldview-catalogue-and-unlock-predicate-study.md), [262](262-survival-causal-graph-projection-study.md).

저장: versioned SaveEnvelope/exact binding, 원자 commit/write·실패 주입·복원 검수, 호환 실패의 명시 처리. 메모리 JSON 왕복/accepted-only replay는 실제 디스크 내구성/인증/모든 실패 ledger 보존 증거가 아니다. 기존 저장판본을 무단 이전/폐기하지 않는다. [92](92-deterministic-world-generation-and-run-persistence-survey.md), [108](108-asset-repository-api-transaction-and-replay-study.md), [120](120-canonical-world-interface-and-transition-contract.md).

## 6. 기술 중복/범위 정리

| 구 구조 | 처리 |
|---|---|
| legacy Core와 독립 합성 모형 각각의 권위 | 기존 legacy 동작 회귀 보존, 120 단일 정본에 선정 기능만 통합 |
| 고정 분·합성 tick·일일 clock 중복 | 단일 작중 시계/명시 사건 경계. UI 프레임/현실 시간 독립 |
| 재고·예약·부품·에너지 각자 잔량 | 같은 원천/단위 ledger 및 파생 view, 이중 잔량 금지 |
| 내부 인과 DAG와 UI 그래프 혼용 | 원인/효과 계보와 허용 읽기 projection 분리 |
| NPC 알고리즘·LLM 여러 판정 엔진 | 단일 승인 정책과 권위, 모델은 선택적 해석/표현 |
| 대규모 LOD·정밀 환경·미시 조작 선행 | 실제 선택/병목 반례가 있는 범위만, 중요 개체 identity·기록 보존 |
| 다중 GIS 원천 일괄 취득 | 선정 OSM 품질·권리/패키지, 필요한 보완만 |
| 무조건 무한 연장·농어축산·자동 데이터 이월 | 제외/대체; 조건부 해금·유한 자원·회차 격리 |

## 7. T01~T10 실제 인수 순서

| ID | 실제 인수 책임 | 기존 회귀/게이트 |
|---|---|---|
| T01 | 정본·RunBinding·자산/원장·저장 | X01/X04/X05/X12 · P3/P4 |
| T02 | 단일 시계·사건·중단·충돌·receipt | X03/X06/X07 · P4 |
| T03 | 선정 목적 행동·타입·전제·비용·부분 효과 | X01/X05 · #17/P4 |
| T04 | NPC 개인 지식·목적·동의/관계 | X08 · P5 |
| T05 | 실제 OSM/권리·유한 manifest | X10 · #9/P2-B/C/P3 |
| T06 | 자산/서비스·공유 전원/수량·회복 | X04/X05/X09/X11 · P4/P5 |
| T07 | 병목·LOD/identity·실제 기기 성능·저장 | X10/X12 · P6 |
| T08 | 사건/서사·복기·선택형 직접 대화 | X08/X13 및 W 종료 X03/X11/X12 · P5/P7 |
| T09 | 유한 장기 자원·경제·사회 | X11 · P5/P6 |
| T10 | TDD/실제 통합·재현/인수·사용자 승인 | X01~13 · P2-E/P3–P7/R00 |

기존 13 회귀 범위: X01 legacy 15 commands + prepare; X02 hidden closure vs known closure; X03 death, deadline, same-minute closure; X04 batch acquire/consume/aid; X05 source, nested content, repair; X06 retries and stale requests; X07 event scheduler and partition; X08 actor/knowledge/contact; X09 radio and grid; X10 manifest and LOD; X11 economy and claims; X12 durable save/migration; X13 optional LLM. 120 regression[].scope의 undefined 표시 오류 정정. 이 문서 정적 대조가 실제 회귀 통과는 아니다.

[223](223-integrated-preproduction-exit-audit-and-decision-packet.md)의 B01–05 선정/권리·데이터·역사/시간·환경·종료·정적 기능/논리 package 결정. B01의 공식 원천 일괄 취득은 [220 §9](220-geographic-release-architecture-and-source-reacquisition-study.md)의 최신 OSM 결정으로 대체. P1 R6/P2-E의 승인 의존성 보존, P2-E 마지막. P3 이후 B06–08 실제 수직 통합, B09 사람/기기·B10 표현/권리·B11 제품/배포/승인. Windows/macOS 및 UI/ART/실제 인수(#12/#13), MVP/엔진·비용·배포(#14) 별도. P3 착수 또는 U21 해제를 선언하지 않는다.

### 개발·검증 하네스 후보

[298 Game-Anything 검토](298-game-anything-development-harness-adoption-study.md). asset import/groundTruth/agent adapter/replay/coverage/UX 검증의 선택적 재사용 후보. 기존 120 단일 권위·actorView/typed request/receipt·save/replay 및 T01~10/X01~13 정본 유지. 내부 snapshot/hash·숨은 사실 policy/플레이어 공개 금지. 외부 reward/idle/rule schema/browser engine/모바일·GameHub 기준 도입 금지 권고. 별도 규칙 엔진·runtime 의존성·새 필수 gate 없음. #15/#13/#14/#12의 실제 선정/인수에 필요한 경우만 검증. 실제 도입 전.

## 8. 정리 결과 및 한계

120과 223의 구조화 원본에서 14객체·8phase·9상태·6interface·15legacy 명령·13회귀·T01~10을 대조했다. 원본 [120 JSON](research-data/canonical-world-interface-contract-v0.1-2026-12-02.json) blob `b9bef684a7db906fa608d12571d5a4ae4d040837`, [223 JSON](research-data/u230-integrated-preproduction-exit-audit-v0.1-2026-12-04.json) blob `6f0ed4280c1f148f4161f2f7ff1041936bfc974c`. 실제 구현·native 재실행·데이터 권리·저장 내구성·사용자/실기기/LLM 성능은 미검증이다. 이전 연구/실험/기존 Core/CI는 보존한다.

이 문서는 TDD 단일 진입점이며 120의 상세 권위 원본을 직접 수정하거나 별도 엔진으로 복제하지 않는다. [Data Specification291](291-current-data-specification.md)을 데이터의 단일 진입점으로 사용한다. 이후 UI/ART·Design System, MVP 및 실제 선정/통합/인수를 현행 GDD/TDD에 연결한다.
