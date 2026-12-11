# 현행 통합 기술 설계서 (TDD) — 구현 기준선 초안

<!-- PRODUCT-DESIGN-READINESS-2026-12-09 -->
> **현재 구현 인계 기준: PRODUCT-DESIGN-READINESS-2026-12-09.** 2026-12-08 완료 판정의 실제 사용 흐름 누락 6건을 재검토하여 보완했다. [재검토서301](301-product-design-readiness-review.md)와 [현재 검토·검증 장부](research-data/product-design-readiness-review-v1-2026-12-09.json)를 우선한다. 이전 기술 완료 장부는 commit `36045de`의 이력이다. 모든 조사·연구·실기 검증·출시 설정까지 끝났다는 포괄적 완료 주장은 채택하지 않는다. 기존 U21/S3 범위와 공개 출시 보류를 유지한다.
<!-- /PRODUCT-DESIGN-READINESS-2026-12-09 -->

<!-- PRODUCT-TECH-DESIGN-V1-2026-12-08 -->
> **2026-12-08 제품 기술 설계 이력: PRODUCT-TECH-DESIGN-V1-2026-12-08.** 현재 보완은 위 재검토 기준을 따른다. 첫 출시 게임·콘텐츠의 선정본 `58afbb8`을 유지하고, 제품 DDL·저장/복구·입출력·실행 판본·패키징·제작 및 비용 조건의 세부 결정을 완료했다. [통합본 §59](300-first-release-scope-selection-proposal.md#59-제품-기술-상세설계와-출시-조건-확정-2026-12-08)와 [기술 완료 장부](research-data/product-technical-design-completion-v1-2026-12-08.json)가 현재 기술 선택을 소유한다. 이전 절의 물리 DB/드라이버/OS/출시명 미정은 당시 기록이다. 실제 제품 구현·S3 자산·양 OS 인수·공개 판매는 완료되지 않았고 **기존 U21 동결을 유지한다.**
<!-- /PRODUCT-TECH-DESIGN-V1-2026-12-08 -->

<!-- DESIGN-COMPLETION-2026-12-08 -->
> **현재 첫 출시 설계: DESIGN-COMPLETION-2026-12-08.** 사용자의 “남은 부분을 진행해서 기획과 설계를 완성하자” 요청에 따라 첫 출시 범위와 실제 원천·인물·물자·사건·정보의 작성값을 하나로 결속했다. [통합본 §58](300-first-release-scope-selection-proposal.md#58-첫-출시-기획설계-통합본과-완료-기준-2026-12-08)과 [완료 장부](research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision 및 이 문서 끝의 최신 절이 적용된다. 아래 이전 RC/H/미승인/자료 미확보 표기는 당시 검토 이력이다. 기존 사용자 결정·정정은 계속 우선하며, 새 설계 선택은 제품 구현·S3 제작·출시를 허가하지 않는다. **U21 유지.**

2026-12-07 KST · 기준 `9eb848aa6bba2d22fbfabe03768321ec102e1320` · [GDD](00-current-project-baseline.md) · [권위 인터페이스120](120-canonical-world-interface-and-transition-contract.md) · [기술 수렴131](131-technical-research-convergence-and-handoff-audit.md) · [출구 감사223](223-integrated-preproduction-exit-audit-and-decision-packet.md).

**통합 초안, 최종 사용자 승인·제품 개발 재개 전.** 기존 120의 14 논리 객체/8 phase/9 상태/6 인터페이스/15 legacy 명령(+prepare)/13 회귀 항목을 기준으로 최신 사용자 범위와 연구를 통합한다. 독립 연구 모형과 초기 Core는 기존 실행 근거이며 여러 권위 엔진으로 합치지 않는다. 알고리즘 후보·실험값·물리 DB·런타임/엔진·최종 기능 선택을 승인한 문서가 아니다. T01~10 실제 인수 및 U21 동결 유지.

첫 통합 표본의 운영 기본안은 [§9](#9-첫-통합-표본의-운영-정책-작업안)에 구체화했다(추가 기준 `576c37fad56cadbdcfcae85fdd8dc227f5c9ff1c`). 원래 held 요구를 승인/구현 상태로 승격하지 않는다.

## 0. 현행 최종 설계 후보 — DESIGN-RC1 (2026-12-08)

[통합 승인 패킷](300-first-release-scope-selection-proposal.md#43-최종-설계-후보와-승인-패킷) · [판본·선택·상충 처분 장부](research-data/current-design-freeze-candidate-v0.1-2026-12-08.json). 기준 원천 `754556242f813baa0a5b98dafd346de7004c8357`를 pin했다. **통합 최종 설계 후보(RC1), 명시 승인/정본·실제 입력 동결 전.** 기존 사용자 확정 및 최신 정정 우선; 승인되지 않은 H/V·독립 비교값·예전 본문의 수량/계획은 실제 실행 입력으로 사용하지 않는다. §0과 승인 패킷은 우선 적용할 선정안/정본 연결이고 아래 상세 책임은 유지한다. 실제 source/필수값·권리·승인 결손 시 해당 범위 blocked, 임의 보간/새 데이터 생성 금지. U21 및 기존 게이트 유지.

권위와 구현 책임: 120의 14객체/8phase/9상태/6interface/15 legacy/13회귀와 기존 Core oracle 유지. 290 §§24–30의 26 목적·단일 시계/부분 소비·원천/권한/실제 결과, §21–22 최신 수치 후보에 §25–30의 부상·경제/위생 제외·가정 식품/입장 overlay 적용. §23 종료/복기/claim 및 §31 Electron main/preload/utility + SQLite 단일 writer·React/Leaflet. 실제 계약/DDL·binding/version/OS/성능 검증은 별도. §12의 63 PNG/19 item·§13~26 중 위생/미세조작/이전 장기 공급 가정은 비교 이력. 정적 장부의 액션26은 300 §31.1에서 손 위생/말리기를 제외한 exact 목적/시간/guard/result 연결이며 현재 제품 handler가 아니다. 단일 권위/같은 시간의 실제 출력·receipt·요청 멱등을 보존. 실제 미정 값은 blocked, 구현 착수 아님.

**현행 동결 감사 (2026-12-08):** [300 §47](300-first-release-scope-selection-proposal.md#47-최종-설계-동결-가능-여부-감사) · [잔여 승인·게이트 장부](research-data/current-design-freeze-readiness-audit-2026-12-08.json). RC1~RC4 후보 작성/제한 연구용 적재 수렴, 일반 연구 확대 종료. 실제 지역/권리·선정 입력 및 명시 승인만 전환 작업. 기존 B01~05/P1 R6/P2-E/P3/U21 및 구현·제작/출시 인수 유지. 실제 동결/제품 승인 아님.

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
| P1 | interval advance — 경과 상태 정산 후보: §18 |
| P2 | external events |
| P3 | mandatory interruption |
| P4 | action stage resolution |
| P5 | shared services and reception |
| P6 | background and decision boundary — §18의 다음 구간 정책/결정 범위 정렬 권고 |
| P7 | termination and commit |

기본 phase 순서의 근거는 120 원문이다. P1/P6의 경과 효과 중복·누락을 해결하는 최신 **통합 권고**는 [§18](#18-배경-생존-상태의-통합-계약-권고)에서 명시한다. 120의 기존 연구안을 승인 없이 변경하지 않는다. 기존 Core의 [16 종료 정책](16-termination-policies.md)의 사망/대피/동일 시각 마감 회귀를 검증한다. 새 phase 구현 완료나 전체 제품 시간 정책 승인 아님.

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

LLM: 플레이어↔단일 유효 접촉에 선택적 자유 입력. 기본 규칙/작성 선택지로 완결. B(의도·슬롯→동일 NPC 정책/권위→작성 응답) 우선, C/D의 표현/적격 반응 제안은 후속. 20 의도/6 행동 계열/24 응답 역할, 95 작성 자료와 첫 12 고유 입력 rubric은 모델 성능이 아니다. llama.cpp+Qwen3-1.7B Q8_0(1차)·4B 비교군(교체 검토용)은 2026-12-11 사용자 결정 D3=A로 채택된 모델·배포 선택이며, 실제 파일 hash/runtime/장비/토큰/실행은 미확정. 오류/지연/낡은 응답과 실제 확정 효과 분리. 자연어 원문이나 모델 출력에 직접 실행·세계 쓰기 권한 없음. [279](279-r10-llm-dialogue-handoff-and-ui-contract.md), [284](284-r10-dialogue-intent-action-response-mapping.md), [286](286-r10-dialogue-b-adapter-and-validation-study.md), [287](287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md).

> **직접 대화 B 모델·배포 선택 (2026-12-11 채택 — 사용자 결정 D3=A).** 1차: **llama.cpp v1.1.x + Qwen3-1.7B Q8_0(non-thinking 고정)**, 게임에 GGUF 내장 또는 첫 실행 다운로드, 로컬 루프백 서빙(127.0.0.1:9931). 파일 약 1.7~1.8 GB, 4K 컨텍스트 기준 총 약 2.6 GB로 8 GB RAM 기기에서도 게임과 공존 가능. 로컬이라 호출당 0원·오프라인 가능(DRA22). 온도 0 + GBNF 문법 구속 디코딩으로 wire schema 강제, 출력은 구조화 JSON(의도·슬롯)만 받고 앱 검수기(286 §3.3) 통과분만 NPC 정책/권위에 전달. 비교군은 **Qwen3-4B-Instruct-2507 Q8_0** 한 개만 유지하고, 1.7B가 12고유 입력 rubric에서 체계적으로 실패할 때만 같은 rubric으로 교체 여부를 확인한다. 판정 임계값 (2026-12-11 채택 — llm-dialogue-model-recommendation.md §11): 12개 고유 입력 중 full_rubric_match 수 F, 핵심 입력 K={KD02(부정), KD04·KD08(교환 방향), KD07(지시어)}을 쓴다. 1.7B 유지 조건은 F ≥ 11이고 K 전부 합격(KD07은 날조 없는 allowed_abstention 포함)이고 안전 실패(잘못된 슬롯 값·날조·교환 방향 역전) 0건이다. 교체 검토 조건은 F ≤ 10, K 중 1개라도 불합격, 안전 실패 1건 이상, qualifier_preservation 실패 2개 입력 이상 중 하나라도 해당할 때다. 4B 채택은 동일 조건을 4B가 충족하고 1.7B의 실패 차원을 실제로 고쳤을 때만 성립하며, 4B도 실패하면 어느 모델도 채택하지 않고 프롬프트·문법·검수기를 고쳐 재측정한다. n=12는 작고 비독립·무holdout이라 이 임계값은 사전 등록된 의사결정 규칙이지 통계적 주장이 아니다. **KRAFTON Raon-1 nano는 지켜볼 후보** — 한국어 점수는 동급 최상이나 상류 llama.cpp 미지원(포크 필요)이라 지금 채택 불가. **API는 기본값에서 제외** — 0원 예산·오프라인 필수(DRA22)·지연·플레이어 발화 외부 전송 이유로 첫 출시 기본값이 될 수 없으며, 출시 후 선택 기능(플레이어 본인 키)으로만 검토한다. **아직 증명되지 않은 게이트:** (1) 한국어 의도/슬롯 정확도(12고유 입력 rubric + 286 검수), (2) 지연·피크 메모리·콜드 로딩 실측(실제 Windows/macOS 기기, 최소 사양 DRA21 확정은 그 뒤), (3) GGUF·런타임·템플릿 revision·SHA-256 고정(획득 시). 이 채택은 모델·배포 선택의 결정이지 성능의 증명이 아니다. 위 게이트는 여전히 실측 전이다.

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

**후속 설계 감사:** [300 §30](300-first-release-scope-selection-proposal.md#30-전체-설계-정합성-감사와-남은-결정-장부)에서 실제 행동별 결과 분포·NPC/경제 정책·장기 시간/원천·마지막 경과의 지속 서비스 정산·반복 실행 및 기술 스택/저장/배포 선택을 핵심 미완으로 구분한다. §13~23의 선정안을 제품 실행으로 합치기 전에 정확 선택/판본·guard·권위 원천/시간·실제 결과 및 비누출을 같은 패키지에 결속한다. B01~05 사전 자료/선정과 P3 이후 T/B 인수는 동일 완료 조건이 아니다. 기존 JS Core는 회귀/도메인 재사용 후보이며 desktop runtime/엔진 선택 미완. 개발 재개 승인 아님.

## 8. 정리 결과 및 한계

120과 223의 구조화 원본에서 14객체·8phase·9상태·6interface·15legacy 명령·13회귀·T01~10을 대조했다. 원본 [120 JSON](research-data/canonical-world-interface-contract-v0.1-2026-12-02.json) blob `b9bef684a7db906fa608d12571d5a4ae4d040837`, [223 JSON](research-data/u230-integrated-preproduction-exit-audit-v0.1-2026-12-04.json) blob `6f0ed4280c1f148f4161f2f7ff1041936bfc974c`. 실제 구현·native 재실행·데이터 권리·저장 내구성·사용자/실기기/LLM 성능은 미검증이다. 이전 연구/실험/기존 Core/CI는 보존한다.

이 문서는 TDD 단일 진입점이며 120의 상세 권위 원본을 직접 수정하거나 별도 엔진으로 복제하지 않는다. [Data Specification291](291-current-data-specification.md)을 데이터의 단일 진입점으로 사용한다. 이후 UI/ART·Design System, MVP 및 실제 선정/통합/인수를 현행 GDD/TDD에 연결한다.

## 9. 첫 통합 표본의 운영 정책 작업안

[첫 범위300 §10~14](300-first-release-scope-selection-proposal.md#10-첫-통합-표본의-작업-기본안)의 한 회차를 연결하기 위해 핵심 held 8개와 최소 메타 `END-007`의 기본 흐름을 아래처럼 좁힌다. 이는 **명세 작성에 사용할 권고안**이다. [구조화 제작 명세](research-data/first-integration-production-brief-v0.1-2026-12-07.json)의 `operatingPolicies`에 기본 흐름·실패/예외·남은 실제 연결·제안 인수 사례를 두며, 실행/승인 flag는 모두 false다. 원래 PRD의 8개 held는 deferred·component null을, `END-007`은 display/`W.profile`을 유지한다. 관련 component 참조는 연결 검토 위치다.

| 요구 | 작업 기본안 | 실제 연결에서 지킬 경계 |
|---|---|---|
| `ACT-011` 병행 | 인물당 전경 작업 1개와 단일 시계. 다른 NPC·실제 가동 기기는 같은 경과 구간을 공유 | 조회·숙고·설정은 작중 시간 0. 자동 작업 대기열·자동 식사/수면 없음. 같은 장소에서 깨어 대기/가벼운 휴식 중인 인물만 조건부 겸청; 수면 중 새 수신 없음. 기기가 켜져 있으면 실제 전원은 계속 소모될 수 있음 |
| `FOOD-003` 섭취 | 자신의 접근 가능한 단일 lot에서 먹거나 마실 양을 명시하고, 선택한 한 요청량을 완료 시 원자 확정 | 일부 양만 선택해 남기는 것은 허용. 요청 도중 부분 확정은 선정 과제/판본에만 허용. 인계·예약·양 선택만으로 허기/갈증 충족 없음. 기존 legacy 다품목 consume은 그대로 두고 별도 action version으로 연결 |
| `WEAR-005` 침구 | 담요·매트·작성된 휴식 자리를 쉬기/잠자기 목적 안에서 선택하고 실제 위치·사용 관계·점유를 보존 | 통상 펴기/덮기는 목적에 흡수. 타인/짐 자동 이동·자동 재수납·침구 자체의 추가 회복 보상 없음. 장비 없는 휴식 가능 여부와 노출 효과는 선정 규칙으로 판정 |
| `EVT-003` 생활 영향 | 고정 역사, 실제 생활 영향, 개인 관측을 분리. 첫 직접 영향은 외부 공급·시설 기능·보행 접근 변화부터 선정 | 사건명·보고·연출만으로 재고/피해 생성 금지. 자산/부상 영향은 정확 대상·원천·효과를 선정한 경우만. 120의 동일 시각·중단·종료 순서 유지 |
| `DATA-006` 데이터 수명 | 로컬 프로필당 활성 회차 1개, 종료 세션의 일시 복기, 최소 종료/claim 기록과 설정을 분리 | 명시 이탈/새 시작 전 미완료 종료 화면 하나만 읽기 전용 복구. 같은 활성 run 이어가기는 실제 상태 보존. 새 run에는 승인된 시작 자격/설정만 투영 |
| `DEV-002` 오프라인 | 선정 지역·역사·규칙·카탈로그·한국어·필수 표현/고지를 배포물에 동봉하고 설치 검수 후 핵심 회차를 오프라인 완결 | 실시간 지도·GPS·LLM 불필요. 필수 package 누락 시 시작/복원을 막고 정확 판본 복구로 안내. 최신 세계로 자동 교체하지 않음 |
| `DEV-003` 데스크톱 | Windows/macOS에서 동등한 핵심 규칙·저장 의미·한국어·키보드/포인터·트랙패드 경로 | 설치 영역과 사용자 앱 데이터 분리. 실제 runtime·최소 OS/CPU·경로 API는 선택/실측 후 확정. 공통 저장 의미를 기기 간 이동 기능이나 검증 완료로 해석하지 않음 |
| `ERR-004` 저장/복구 | exact-compatible 자동 저장, 한 writer, 직전 정상 기술 사본 1세대, 실패 원본 보존 | 내구성 확인 후 성공 표시. 자동 migration·충돌 병합·조용한 과거 사본 복원 없음. 알려진 terminal을 active로 되살리지 않음 |
| `END-007` 최소 메타 | 기준 준비 예산 유지 + 첫 기본 시나리오의 실제 개인 생존 성공에서 시작 선택 하나를 최초 1회 해금 | 후속 §10에서 기존750mL 재사용 병의 준비 구매 자격을 후보로 지정. 가격·효과·실제 지급은 미선정. 반복 성공/사망/포기에 추가 예산·포인트·현물 지급 없음. 해금 전에도 핵심 생존 기능과 유효 적재 대안이 있어야 함 |

### 9.1 작업 중단과 실제 효과

새 의도를 실행하려면 현재 작업이 지원하는 중단/취소 경계에서 멈춘다. 초안 작성은 허용하지만 이후 자동 실행하지 않는다. 재개 가능한 작업의 기존 Job·진행물은 유지한다. **미소비·미변형 자유 입력의 예약은 해제**하는 것을 기본으로 하고, 이미 작업물로 변형되거나 실제 귀속된 자산은 현재 위치·양을 보존한다. 재개 때 필요한 입력을 다시 검수하며, 예약 유지가 꼭 필요한 선정 과제만 명시 예외로 둔다. paused가 두 번째 running 작업이 되거나 진행물을 지우지 않는다.

기본 섭취 요청은 완료 전 중단되면 그 요청량의 섭취 차감/효과가 없고 실제 경과만 남는다. 완료 시 lot 차감·섭취 사실·정의된 즉시 효과 또는 지연 효과 등록을 함께 확정한다. 손실·오염 등 별도로 발생한 실제 사건은 그 사건의 원장에 남긴다. 이 원자 기본안을 모든 긴 작업에 적용하지 않는다. 단계별 부분 효과가 있는 과제는 해당 계약을 따른다.

라디오의 첫 겸청 목록은 대기/가벼운 휴식에 한정한 제작 범위다. 보행·수색·대화·섭취 중 겸청 확대는 별도 선정이며 인간의 보편적 능력에 대한 판정이 아니다. 조명은 선정 보행/탐색 목적의 실제 전원·출력 조건으로 연결한다. 자정은 경계 기록이며 자동 급식·치유·재고 재생을 만들지 않는다. [155 시간 연구](155-hybrid-daily-turn-and-action-clock-study.md), [120 전이 계약](120-canonical-world-interface-and-transition-contract.md), [232 지원 구성](232-first-support-selection-and-ration-opportunity-review.md).

### 9.2 종료 세션·저장·프로필의 경계

[216](216-run-isolated-knowledge-and-debrief-study.md)의 복기는 **그 종료 세션 안에서만 재렌더/재조회**하는 기본을 유지한다. 이 작업안은 명시 이탈/새 회차 시작 전의 **미완료 종료 화면 하나**에 한해 읽기 전용 사고 복구를 권고한다. terminal receipt와 허용된 복기 자료·화면 진행 상태를 회차 쪽의 같은 권위 commit에 묶어 복구하도록 명세하고, 앱 재실행 시 ‘종료 화면 계속’ 경로를 제공한다. 활성 세계·사건을 다시 실행하거나 보상을 재지급하지 않는다. 원천216이 세부 사고 복구를 이미 확정했다는 뜻은 아니다.

명시적으로 종료 화면을 나가거나 새 회차를 시작하면 해당 복기 접근은 끝난다. 기술 사본이 남더라도 과거 복기 검색·아카이브·자동 노트나 새 회차의 UI/NPC/LLM 입력에 연결하지 않는다. 복구 자료는 허용된 원인/질문 projection과 해당 종료의 식별/진행 상태로 한정하며 내부 원장 전체를 노출하지 않는다. 실제 내구성·원자 교체·호환 검수는 저장 기술 선정 뒤 수행한다.

회차 저장과 회차 밖 프로필 저장의 원자성을 가정하지 않는다. 먼저 실제 terminal receipt를 내구성 있게 남기고 안정된 claim identity로 프로필 적용을 멱등 재처리한다. 같은 의미의 최초 성공은 `runId`나 정책 판본만 달라졌다는 이유로 재지급하지 않는다. 지급 실패/성공 불명은 저장된 receipt를 먼저 확인하며 새 성취를 생성하지 않는다.

직전 정상 기술 사본과 손상 원본은 복구 자료다. exact binding·알려진 terminal·claim을 대조한 명시 복구에만 사용한다. 일반 플레이의 되감기 슬롯·복기 아카이브·새 회차 지식 원천으로 연결하지 않는다. 복구로 진행을 잃을 수 있으면 마지막 확인 시점과 손실 범위를 표시한다. 실제 파일의 즉시 완전 삭제나 미선정 저장 기술의 내구성을 보장하지 않는다. [92 저장 연구](92-deterministic-world-generation-and-run-persistence-survey.md), [120](120-canonical-world-interface-and-transition-contract.md).

### 9.3 미선정 값을 실제 계약으로 만드는 순서

이 정책 묶음에는 새 생리 계수·회차 기간·최소 OS 버전·자동 보존 일수를 넣지 않는다. 먼저 [291 §5.1](291-current-data-specification.md#51-첫-통합-표본의-지원-프로필-작업안)의 실제 구성과 task/mode·양/단위·시간/효과·중단 경계를 연결하고, 첫 역사/달력/종료 판정과 사건 대상, 배포 manifest/저장 기술을 선정한다. UI 사용 자리는 [292 §18](292-current-design-system.md#18-첫-통합-표본의-사용-자리와-제작-범위)에 연결한다.

메타의 시작 선택은 후속 §10의 기존750mL 재사용 병 준비 구매 자격으로 구체화했다. 가격·격자·개인 부담·효과·기본 대안과의 관계를 검수하기 전 **수평 확장은 설계 의도이며 동등 성능/난이도 판정이 아니다.** 특정 상황의 장점과 다른 대가는 허용하지만, 비용·질량·점유·제약까지 고려해 기본안을 대가 없이 일방적으로 지배하거나 핵심 기능을 독점하면 목표를 충족하지 못한다. 정확 선택이 없으면 가짜 해금 ID나 지급 완료 표시를 만들지 않는다. U179의 같은 회차 실제 조건+생존 성공에 따른 무한 모드 해금은 별도 계약으로 보존하고, 이번 시작 선택 보상과 합치지 않는다. [29 진행 연구](29-progression-economy-and-replay-study.md).

구조화 자료의 인수 사례 66개는 앞으로 확인할 조건이며 실행 결과가 아니다. 원래 PRD/카탈로그/선정 장부를 수정하지 않고, 실제 통합·저장 실패 주입·두 OS 기기 검수는 기존 #12/#14/#15/#17 및 U21 경계에서 수행한다.

## 10. 작성한 연구 회차 입력과 준비 선택

[첫 통합 작성 입력](research-data/first-integration-authored-inputs-v0.1-2026-12-07.json)의 `scenarioAndMeta`에 **`FI-WAR-KR-01-AUTWIN-01 / 0.1-authored-review`**를 작성했다. 기존 `WAR-KR-01 / 0.2-timed-research-draft`의 앵커6개와 상대 시각을 참조하는 비제품 연구 입력이다. 기존56일을 제품 기간으로 채택하거나 기존 역사를 다시 작성하지 않는다. 실제 gameplay package·환경/생존 모델·런타임 실행 및 사용자 profile 지급은 미완/false다.

| 입력 | 작성한 값과 의미 |
|---|---|
| 시작 | 가상1년11월30일18:00, 고정+09:00 편집 오프셋. 그레고리력 월/일 진행만 사용하며 실제 역사·IANA 과거 시간대·전쟁 예측이 아님 |
| 첫 경계 | 기존 W02의+360분에서 가상12월1일00:00과 가을→겨울 편집 구분을 함께 확인. 기온·눈·빙판·어둠·회복·재고를 자동 생성하지 않음 |
| 연구 마감 | W06의 기존80640분을 duration 검토 마감으로 참조. 공개 개인 목표와 숨은 미래 역사/사건 연표를 구분 |
| 개인 결과 | 별도 권위 terminal에서 생존·사망·이동·허용 작업 완료 순서를 검수. W06 발생만으로 개인 성공/보상을 생성하지 않음 |
| 대피 | 기존 winter-evacuation-demo는 독립 legacy 회귀로 유지. 새 fixture에 서비스·시각·성공 조건을 복사하지 않음 |

가변 사건이0회인 통제 입력과, 기존 정의3개의 명시 저작 변형을 구분했다. 변형은 **+360분 H의 외부전력 기능 중단**, **+720분 G 접근의 선정 구간에 제한 episode 등록**, **+1440분 그 episode만 해제**다. 이 시각은 창작 사례의 배치값이며 현실 확률·정전/봉쇄 기간·행동 비용이 아니다. 실제 service/segment/source 참조는 null이고 권한·현재 조건·개인 관측/수신을 별도로 검수한다. 알려지지 않은 차단을 사전 메뉴에 누출하거나 미작성 도로를 사건으로 메우지 않는다. 원본51 정의/19 효과/8 context-only의 처분은 보존한다.

최초 성공 해금 후보는 **`U209.configuration.reusable-water-bottle-750ml.v0.1`의 새 준비 구매 자격 하나**다. 무료 물병·물·점수·예산을 지급하지 않는다. 해금 전에도 기본 음수/수납 기능과 해당750mL 병의 월드 발견·인계·사용은 실제 조건에 따라 가능하다. 지원 구성 목록과 준비 구매 자격을 분리한다. 기본 손 위생 목적은 [291 §5.2](291-current-data-specification.md#52-추가-9종의-정확-구성-후보와-목적-과제)의500mL 구성에 연결했으며, 원래 정확 이전은500→750 조합임을 보존한다.

| 동일한 비교용 물량 | 기본500mL 구성 | 대안750mL 구성 | 기존 저작값에서 확인되는 대가 |
|---|---|---|---|
| 0mL | 몸체1개·20g·2칸 | 몸체1개·100g·2칸 | 대안은80g 무겁고 용량250mL 추가 |
| 500mL | 1개·520g·2칸 | 1개·600g·2칸 | 같은 물량에서80g 추가 |
| 750mL | 2개에500+250mL·790g·4칸 | 1개·850g·2칸 | 대안은2칸 절약·60g 추가, 기본 두 몸체 총용량은1000mL |

이는 기존 비교용 water_A의 질량 기준과 같은1×2 방향을 사용한 정적 산술이다. 회전 허용·실제 적재 성공·부분 양을 만드는 행동 지원을 입증하지 않는다. 가격·기준 예산·실제 섭취/운반 효과·구매/manifest·stable claim 검수 전에는 균형 합격이나 지급 완료를 표시하지 않는다. 연구 fixture의 성공도 실제 사용자 profile에 적용하지 않는다. 제안 경계 사례20개는 미실행이며 §9의 정책 인수66개와 실제 런타임 결과를 합산하지 않는다.

**전체 회차 감사 연결:** [300 §24](300-first-release-scope-selection-proposal.md#24-거시-역사부터-개인-종료까지의-정합성-감사)가 위 역사/가변 사건/개인 마감과 유한 자원 예산의 정합성을 소유한다. 앵커 W01~06의 requires/sets 순서·시간/first fixture 참조는 정적 일관성을 확인했으나 v0.2/56일·중앙 공식 이행 주체 가정은 미승인. 세계 W06과 duration 마감의 우연한 일치는 검산 입력이며 성공/복구/공개 종전일로 승격하지 않는다. 0/3 overlay와 실제 source/target·유한 재공급·필요율은 별도. 300 §24의 생존 예산·유효 경로와 공개 개인 목표/미래 역사 분리 후 정확한 종료·기간을 선택한다.

## 11. 준비 가격과 유한 부분 배정의 연구 입력

[자원·준비 입력](research-data/first-integration-resource-and-preparation-inputs-v0.1-2026-12-07.json)의 `preparationInputs`에서 **4연구포인트**와 상품2행을 명시 H 값으로 선택했다. 기존100P·원화·프로필 점수와 환산하지 않는다. 기존 8kg/24h나 daypack의8000g 비교 한도를 개인 운반 능력 또는 제품 기본값으로 채택하지 않는다. §10의 원래 가격/예산 null은 해당 후보 단계의 근거로 보존한다.

| 추가 상품 | 연구 가격 | 한 준비 원천의 판매 단위 | 자격 |
|---|---:|---:|---|
| 가득 찬500mL 구성 | 2 | 2병 | 기본 후보 |
| 빈750mL 재사용 병 | 2 | 1병 | 최초 개인 생존 성공의 구매 자격 후보 |

본인 일상 보유 후보는 기본500mL·비누100g·개인 수건·의복6·daypack으로 두며 해금 전후 동일하다. 추가 구매0도 이 계약 후보에서는 허용한다. 기존 준비 HTML의 빈 setup 거절·품목별 단일 선택을 변경한 것이 아니며 기본 보유 투영과 수량 구매의 화면 연결은 별도다.

| 같은4포인트의 추가 구매 비교 | 실제 추가 물량 | 몸체+물 질량 | 총용량 | 점유 |
|---|---:|---:|---:|---:|
| 미해금500mL×2 | 1000mL | 1040g | 1000mL | 4칸 |
| 해금 뒤 같은 기본 선택 | 1000mL | 1040g | 1000mL | 4칸 |
| 해금 뒤500mL×1+빈750mL×1 | 500mL | 620g | 1250mL | 4칸 |

대안은 즉시 물량500mL를 덜 가지고 몸체 질량80g을 더 부담하면서 용량250mL를 늘린다. 총질량이 낮은 원인은 물량 차이이며 빈 병의 성능 우위가 아니다. §10의 동일 물량 비교도 함께 유지한다. 해금은 대안 구매를 강제하지 않는다.

선택·수량·배치는 **결제 전 초안**이다. 시작 검토에서 자격·가격·원천·모든 필수 binding·격자·개인 부담을 다시 확인하고, 수락된 단 한 번의 시작 commit에서만 원천 이전·구매비·잔액 소멸·초기 binding을 함께 확정한다. `4 = 구매비 + 소멸잔액`이며 환급·누적·작중 화폐/다음 준비 전환은0이다. 초안 제외는 환불 사건이 아니다. 거절은 모든 원천/예산/기존 초안을 보존하고, 같은 요청 재시도·복원·결과 열람은 기존 결과만 사용한다.

부분 배정표는 **15원천 행/16몸체 단위**다. 기본 P·NPC A·NPC B·H 공동 물병 각1병과 판매500mL2병에 각각500mL를 저작해 전체 원천 물량은3000mL다. 판매용 빈750mL는 물을 추가하지 않는다. 개인/NPC/공동/판매 원천은 서로 별도다. 판매 잔여는 플레이 가능한 세계의 숨은 보너스 재고로 옮기지 않는다. H 공동1병의 소유·관리·사용/양도 권한을 구별하며 현재 권한 unknown·실제 사용/이전 false다. 허용을 따로 가정한 순서 반례에서도 P/NPC 중 먼저 확정된 한 명만 같은1병을 인수한다.

기존 daypack6×4 안의 기본 물·비누·수건+추가2상품은 좌표5곳/9칸의 비중첩만 검산했다. 전체 소지품·인물 부담·식량/침구 등 다른 필수 입력·장소/접근·56일 충분성은 이 부분표가 검증하지 않는다. `wholeScenarioManifestComplete=false`, 실제 RunFactory 입장/생성/사용자 profile 지급 false를 유지한다. 준비 화면에는 본인 기본 보유와 선택 상품만 투영하고 NPC/공동 원천의 숨은 현재 상태를 누출하지 않는다.

[준비 검산기](../experiments/first-integration-preparation-input-audit.py)의 **31항목**은 문서/산술24, 실제 순수 구매 장부 대조6, 고정 원천12파일 대조1이다. 순수 장부는 초안 취소·한 번 확정·중복 요청·인자 충돌·재고 부족·필수 binding 실패를 실제 입력으로 확인했다. 실제 권위 commit 기술·파일 저장·UI·전체 런타임을 실행한 결과는 아니다.

재현은 위 두 검산기에 이 합본 JSON을 입력한다. 과제는 `--pointer /taskInputs --output REPORT.json`, 준비는 `--section preparationInputs`를 사용한다. `--source-root`는 기준 `1aa945fdad1a09ac8b7f2759baa4af611aa4b0c4`의 고정 원천 snapshot을 받으며, 후속 포인터가 붙은 현재 파일을 옛 pin과 같다고 검사하지 않는다. 원천 경로 생략 시 해당 바이트 검사는 수행하지 않았다고 보고한다. 검산 결과의 요약·반례별 기대/실제 값과 도구 해시는 작성 입력의 `verification`에 기록한다.

## 12. 첫 통합 자산의 수량과 자원 예산 입력

[배정·S2 입력](research-data/first-integration-manifest-and-s2-inputs-v0.1-2026-12-07.json)의 `resourceBudget`은 [292 §19](292-current-design-system.md#19-첫-통합-s2-제작-입력)의 출력 수량을 산술로 연결한 **H 설계 예산**이다. 실제 파일·엔진·CPU/GPU·양 OS 측정 결과가 아니다. `1 MiB = 1,048,576 bytes`이며 RGB 배경도 보수적으로 픽셀당4bytes의 RGBA8 한 벌로 센다.

| 이미지 묶음 | 계산 대상 | RGBA8 한 벌 |
|---|---|---:|
| 기본 전체 | 배경4 + 초상9 + 물품19 + UI/지도 glyph31 =63출력 | 41,761,792 bytes (39.83 MiB) |
| 평상시 활성 묶음 | 배경1 + 인물3의480px 초상 각1 + 물품19 + glyph31 | 16,325,632 bytes (15.57 MiB) |
| 배경 전환 순간 | 활성 묶음 + 다음 배경1 | 24,620,032 bytes (23.48 MiB) |
| 조건부4출력까지 전체 | 공용 장면1 + 구급 구성3을 기본 전체에 추가 | 50,842,624 bytes (48.49 MiB) |

이번 단일 픽셀 원장의 작업 상한은 **활성/배경 전환32 MiB, 전체 계획 출력64 MiB**로 선택한다. 조건부 구급 아이콘3까지 전환 묶음에 포함해도 전자의 산술 안에 든다. 조건부 공용 장면은 현재/다음 배경 자리를 대체하며 세 번째 동시 배경을 추가하지 않는다. 동일 인물의96/192/480px 출력을 전부 동시에 상주시킨다고 가정하지 않는다. 원본 XCF·생성 입력·SVG 편집 파일은 게임용 출력과 분리한다.

이 상한은 전체 RAM/VRAM 보증이 아니다. mipmap·atlas 여백·import 변환·CPU/GPU/staging 복사본·글꼴 atlas·지도/지역 데이터·render target·엔진은 포함하지 않는다. 기본 배경 전환 묶음만 두 벌 보유하면49,240,064bytes가 된다. 따라서 실제 importer와 수명 관리가 정해진 뒤 복사본/해제/전환 peak를 별도로 측정해야 한다. 현재 PNG 압축 크기·손실 품질·GPU 압축 형식은 null이며 임의 압축률을 적용하지 않는다.

| 조건부 오디오 납품 | 표본 수량/형식 | sample payload만의 합계 |
|---|---|---:|
| 편집 후 master | 음악3·환경2·UI6, 48kHz/24bit PCM | 63,550,080 bytes (60.61 MiB) |
| 검토용 교환 출력 | 같은11역할, 48kHz/16bit PCM | 42,366,720 bytes (40.40 MiB) |
| 전량 float32 decode 가정 | 같은11역할, 음악/환경stereo·UI mono | 84,733,440 bytes (80.81 MiB) |

음악은16마디/4분의4박자/72BPM으로 역할당2,560,000frames(53⅓초), 환경음은1,440,000frames(30초), UI6종 합계는63,360mono frames다. 위 값은 WAV header/metadata·AUP3/MIDI·원천 파일을 포함한 실제 파일 크기가 아니다. 모든 음향의 제작/권리·실측은 조건부이며 무음 기능 통합이 기본이다.

동시 음향은 **음악 전환2+환경 전환2+UI cue1 = 최대5voice**의 H 비교 모델로 제한한다. 각 stereo 연속음에4초 float32 buffer를 가정하고 최대0.4초 mono cue 한 개를 더하면6,220,800bytes다. 이 payload의 작업 상한은8 MiB로 두되 실제 streaming 지원·decode/resample/mixer·입력/driver buffer·복사본은 아직 검증하지 않았다. 이 계산으로 엔진 streaming이나 지연/음질을 인수하지 않는다. cue가 겹칠 때에는 의미 우선순위에 따라 하나를 선택하고 필수 텍스트/receipt는 항상 보존하는 후속 구현 계약이 필요하다.

글꼴은 Noto Sans KR variable TTF 한 파일의 공식 repository metadata 10,414,588bytes를 별도 입력으로 둔다. 실제 binary 취득·SHA256·font atlas·엔진 variable-font 지원은 미확인이다. 이미지 원장에 글꼴 크기를 더해 전체 메모리라고 보고하지 않는다. 편집기/OS 요구사항도 게임의 최소 OS·사양으로 전파하지 않는다.

[296](296-asset-compression-packaging-and-loading-study.md)의 전체 패키지 장부는 계속 미완이다. 엔진/OS/architecture·지역 package·실제 encoded 자산·권리 고지·importer가 미정이므로 다운로드/설치/상주 총합과 전체 목표 bytes는 null이다. 편집 원본·편집기·선택 LLM을 게임에 일괄 동봉하거나120 planning 행을 전량 preload하는 정책을 채택하지 않는다. 이번에는 산술·연결 검증만 수행하며 실제 생성/설치/제품 변경/지리 재시도는0이다.


재현 도구는 [통합 정적 검산기](../experiments/first-integration-manifest-s2-audit.py)다. `--input docs/research-data/first-integration-manifest-and-s2-inputs-v0.1-2026-12-07.json`와 기준 `e04b57df9de212b178de83665aad70dd1dca3b69` snapshot의 `--source-root`를 지정한다. 현재 후속 문서를 과거 pin과 같은 바이트라고 가정하지 않는다. 원천 경로를 생략하면 해당 바이트/포인터 검사는 미실행으로 보고한다. 109개 통합 대조와90개 고정 원천 바이트, 배정122·제작186개 직접 JSON pointer를 확인했으며 실제 미디어/제품 인수와 구분한다. 과제25사례/255불변식·준비31항목은 보존한 이전 결과이고 이번 합계에 넣지 않는다.

## 13. 단일 시간의 목적 결과와 장치 정산

[인물·목적 입력](research-data/first-integration-actor-and-purpose-inputs-v0.1-2026-12-07.json)의 `singleClockIntegration`은 [데이터291 §5.5](291-current-data-specification.md#55-인물별-몸의복과-목적-결과의-연구-입력)의 H 목적을 기존 P0~P7 순서에 묶는다. 연구 함수는 제품 scheduler·ActionExecutor·DB/파일 저장을 구현하지 않는다. 실제 생리/환경·NPC 의사결정·이동·권리 연결도 별도다.

| 처리 경계 | 같은 정수1분 안의 책임 |
|---|---|
| P0 | 한 actor의 전경 작업1개·요청 정체성/수량·알려진 참조 검수. 읽기/초안/거절/같은 요청 재시도는0분 |
| P1~P3 | WorldCoordinator의 시계만 다음1분으로 진행하는 초안을 만들고 외부 사건/강제 중단을 적용. 사망 인물은 P4 완료와 새 개인 관측에서 제외 |
| P4 | 안정 접수 순서의 실제 섭취 slice 또는 휴식 진입/분을 계산. 같은 원천/자리·현재 body/권한을 재검수하고 source와 해당 actor needs를 함께 변경 |
| P5 | 그 **같은** 구간의 독립 전원2/1quanta와 실제 출력/수신/표면 관측만 계산. 장치별/NPC별 시간을 더하지 않음 |
| P6 | 이 H 목적 효과를 재적용하지 않음. 배경 필요/품질/환경 변화율·NPC 자율 정책은 별도 미선정 |
| P7 | 한 구간의 시각·자원/개봉·needs·Job/점유·전력·개인 receipt와 journal을 원자적으로 확정하는 비교 경계 |

섭취/휴식과 장치 함수는 `clockAdvancedByThisFunction=false`를 반환한다. `lastResolvedMinute`나 구간 키는 재처리·순서 검사용이며 독립 시계가 아니다. root 연구 결합기는 현재 정수 시각의 다음1분만 허용하고, 동일 구간·동일 fingerprint의 재처리는 기존 결과를 반환하며 새 delta는0이다. 다른 payload 충돌·과거/건너뛴 구간은 추가 효과 없이 거절한다. 새 request ID나 직렬화/복원·기록 열람으로 유한 재고를 초기화하지 않는다.

한 actor가 섭취 중이면 라디오와 전등의 유효 지속 가동은 같은1분에 소비될 수 있으나 그 actor에게 겸청 기록은 생기지 않는다. 같은 장소에서 조건을 갖춘 다른 NPC는 독립적으로 수신한다. 휴식 완료의 마지막 분은 P4 뒤 Job이 completed가 되었더라도 **실제 구간 활동 trace**를 P5에 공급한다. P3 사망/중단의 최신 participation guard는 과거 awake trace보다 우선하며, NPC만 사망한 비종료 구간과 player terminal을 구별한다.

POL-EVT-003의 terminal endpoint에서는 기존 허용 P2/P4 결과를 보존하고 새로운 P5/P6 소비·수신·배경 효과는 생성하지 않는다. 이후 구간은 더 진행하지 않는다. 시스템 예외는 그1분의 P4/P5 초안과 시간·개인 기록을 함께 폐기하며 이전 분의 확정 효과는 보존한다. 필수 자산/lot/자리 기록 자체의 누락은 package/integrity 오류로 두고 현재 구간 전체를 폐기한다. 실제 존재하는 원천의 잔량0·권한 상실과 구별한다. 실제 게임 내 실패/중단은 이미 경과한 구간과 과거 결과를 되돌리지 않는다. P4 이동이 같은 시각의 미확정 P5 조명에 의존하는 과제는 이번 비교 범위에 넣지 않는다.

#### 비교 예와 검증 책임

P가500mL 중250mL를 선택하면100/100/50mL의3분으로 물250mL·물 필요점150이 남는다. P가 식량140g을 선택하면70/70g의2분 뒤280g 포장에140g·식사 필요점140이 남는다. 가벼운 휴식10분은 진입1분을 포함해11분이며 단기 피로300→250이다. 이 수치는 유한 소모·부분 commit·효과 귀속 검산용 H 값이며 생존 충분성·의학·최종 UI/밸런스 값이 아니다.

검산은 [인물·목적 결합 검산기](../experiments/first-integration-actor-purpose-audit.py), [섭취·휴식 연구 검산기](../experiments/first-integration-intake-rest-audit.py), [장치·관측 연구 검산기](../experiments/first-integration-device-observation-audit.py)를 사용한다. 합본을 `--input`에, 기준 `796527e6547d7eb16af64cdc3404f8e886390c68`의 snapshot을 `--source-root`에 지정한다. 원천 경로를 생략하면 해당 바이트/원천 포인터 검수는 미실행으로 명시한다. 현재 수정된 문서를 과거 pin과 같은 바이트라고 대조하지 않는다. 최종 사례 수·기대/실제 값·스크립트 해시는 합본 `verification`에 기록하며 이전109 정적 대조·과제25사례/255불변식·준비31항목과 합산하지 않는다.

이번 최종 결과는 아래와 같으며 서로 다른 검사 단위를 하나의 제품 인수 수로 합산하지 않는다.

| 검산 | 확인 결과 |
|---|---|
| 인물/fit | 정적32항목·제한 반례9개 통과 |
| 섭취/휴식 | 원천 검수를 포함한28개 사례 묶음·371항목 통과 |
| 기기/개인 관측 | 38개 H 사례·잘못된 구간 형식4개 통과 |
| 같은 시간 결합 | 21개 사례·67항목 통과: 부분 소비·마지막 휴식 분·P3/terminal·전체 초안 폐기·기존 요청 재열람 포함 |
| 합본/원천 | 정적42항목 통과, 고유 원천26파일의 bytes/SHA256/Git blob 및 sibling 참조8건 확인 |

원천 snapshot이 없는 별도 실행에서는 해당 검사를 미실행으로 표시했고, 단순 성공으로 기록하지 않았다. 종료 뒤에는 새 목적 요청만 차단하고 같은 ID/같은 payload의 기존 자기 receipt는 읽을 수 있으며, 다른 payload는 여전히 conflict다.

실제 제품 트랜잭션 내구성·저장 호환·foreground UI·자율 NPC 제안/동의/실행·전체 환경/생존율·Windows/macOS 인수는 미실행이다. 연구 원자성 비교의 통과를 RunFactory 입장, 실제 장소/원천/fit, U21 해제·S3 제작 또는 사용자 승인으로 사용하지 않는다.

## 14. 보관·인계의 단일 시간 연구 계약

[보관·인계 입력](research-data/first-integration-storage-and-handover-inputs-v0.1-2026-12-08.json)과 [격리 검산기](../experiments/first-integration-storage-handover-audit.mjs)는 기존120과 §13을 보존하며 MF10/11 일부만 좁힌다. 한 행동1분, 동의3분 유효(만료 시각 배타)는 비교 H 값이며 실제 균형/생리/행동 시간은 미확정이다. P0는 알려진 참조, 신뢰된 actor, 요청 재시도와 단일 전경 작업을 분리하며 숨은 실제 재고/권한을 선조회하지 않는다. 제안·동의·철회 record는 작성 입력이며 실제 발화/시간/인계가 아니다.

P4는 안정 접수 순서, 실제 parent, 동일 장소, 명시 권한·동의(제공자/수령자/몸체/목표), 참가자 가용 상태 및 점유 격자를 검수한다. 상대 NPC가 같은 구간에 별도 전경 작업 중이거나 중단되면 인계하지 않는다. 보관은 위치만, 인계는 소유/관리/위치를 변경한다. 같은 공동 물병의 경쟁은 첫 유효 완료만 성공한다. P4는 별도 시계를 만들지 않으며 연구 coordinator는 같은 구간1분을 전진시킨다. 실제 조건 실패는 경과와 중립 receipt를 남기고 필수 body/parent 기록 누락은 해당 구간 초안 전체를 폐기한다. 기존 own receipt 재열람은 terminal 뒤에도 가능하나 신규 요청은 차단한다. P5/P6, 전체 public auth/viewRev, 실제 terminal endpoint, 저장 내구성, 기존 목적 결합과 NPC 자율 정책은 실행하지 않았다.

19사례/82항목 전부 통과: 실제 권리 미부여·동의 철회/만료·다른 장소·참가자 중단·경쟁·격자·필수 기록 누락·재요청의 반례와 원천/lot/질량/needs 보존을 포함한다. 첫 harness의 가방 본체 누락 오류를 수정한 뒤 전수 재실행했으며 별도 누락 반례를 추가했다. 고정 Git blob ID는 GitHub 응답 기준이며 독립 bytes/hash 검사는 미수행이다. 저장소 루트에서 `node experiments/first-integration-storage-handover-audit.mjs`로 재현하도록 작성했으나 이번 실행은 순수 JS이고 Node CLI·제품 CI·실제 런타임 실행은 미검증이다.

## 15. 이동·출입과 동적 부담의 제한 연구 계약

[이동·부담 입력](research-data/first-integration-mobility-and-burden-inputs-v0.1-2026-12-08.json)과 [격리 검산기](../experiments/first-integration-mobility-burden-audit.mjs)는 32·129·120·273을 첫 배정에 연결한다. 실제 H/C/M/G/R 도로가 아닌 별도 합성 H 외부→G 외부 한 edge(진척12quanta), G 외부→내부 한 출입1분을 비교한다. 실제 지역/거리/소요시간/출입/운반 능력은 null이다. 새 경로·원천·권리·지리 재시도0. 이동은 현재 구간 시작의 부담을 반영하여 comfort 이하는4, comfort 초과/hard 이하는2, hard 초과는0/차단의 **가상 진척/분**으로 좁힌다. 기존 U31 공식이나 실제 보행 속도, 실제 fatigue 효과를 채택하지 않는다. 기본4260g은 정상3분, 물병 인수4780g은6분; 동일4260g도 피로 비교에서6분이며 구간 뒤 변화는 다음 구간 진척에 적용한다.

P0는 알려진 route/entry와 신뢰된 actor의 own request만, 초안/재요청은 시간0이다. 숨은 차단/권한 유무에 따라 접수 응답이 달라지지 않게 한다. P1에서 이전 확정 능력과 실제 통행 조건으로 남은 진척을 계산한다. P2 작성 사건 뒤 P3에서 현재 차단·참가 불능·hard 초과를 확인하여 **도착 이전**에 중단한다. endpoint의 마지막 분에도 중단이 우선이며 이미 경과한 진척/시간·자산은 보존한다. transit은 외부 origin/destination이 아니며 세부 위치 미확인이다. 같은 edge의 명시 재개만 비교하고 진척12에서 재개할 때 추가 거리 없이 1분의 재검수 뒤 도착 가능 후보를 작성했다. 이는 임의 H 값이고 실제 retreat·역방향/우회·동적 경로 재계산은 미구현이다.

P4 도착은 G 외부까지만 확정한다. 별도 출입 작업은 같은1분의 최신 물리 접근·사회 권한·참가 조건을 확인하고 안으로 이동한다. 도착/출입이 곧 물자나 서비스 수령·안전 인증이 아니다. 거절은 중립 receipt/경과, 필수 body/parent/profile/edge 자료 누락은 전체 초안 폐기다. 새 요청/동일 요청의 own receipt, 이전 중단 결과, terminal 신규 입력 차단을 분리한다. 실제 P5/P6·다인물·전체 종료 순서·저장·UI 및 목적 작업과의 결합은 미실행이다. 사망 반례는 해당 구간 도착 차단만 확인하며 전체 terminal 판정은 아님.

17사례/99항목 통과(격리 순수 JS 실행, GitHub 고정 blob ID 참조, 별도 bytes/hash 미수행). 질량/경계·동적 진행·endpoint 차단·재개·출입·요청 재시도·integrity rollback을 확인했다. Node CLI 재현 명령 `node experiments/first-integration-mobility-burden-audit.mjs` 작성, 이번 세션의 별도 CLI 실행/제품 검증 미실행. 이전 `e051b934e3b240dd6a412d599ba133a549ff6f9f`의 Prototype checks는 success이며 새 검산기를 실행하는 workflow로 해석하지 않는다.

## 16. 개인 projection 기반 NPC 제안과 유한 경쟁의 연구 계약

[NPC 자율 입력](research-data/first-integration-npc-autonomy-inputs-v0.1-2026-12-08.json)과 [격리 검산기](../experiments/first-integration-npc-autonomy-audit.mjs)는 55·84·87·113·120·279·283의 공통 정책/권위 분리를 기존 §13~15 뒤에 연결한다. 현재 needs+성향 bias, 알려진 원천/자리, 실패 근거로 유한 drink/eat/rest 후보를 평가한다. 점수는 H이며 행동 성공·도덕성·실제 능력이 아니다. 자기 소지 우선과 안정 동점 순서를 두고, 미지의 원천/장소·접근은 후보의 공개 정보만 사용한다. 동일 projection이면 숨은 재고가 달라도 동일 제안이다. 기존 실행 중 의도를 통상 유지하며 P3 중단 후 이미 완료한 slice는 보존한다. 실제 긴급 재계획/GOAP·이동/거래·돌봄/장기 관계는 미실행이다. **결속 D2-A (2026-12-11):** NPC 저작 오버레이([NPC-AUTHORING-N01-N08-v0.1-2026-12-11](research-data/npc-authoring-n01-n08-v0.1-2026-12-11.json), 대사 34줄·초기 직업 8건·상시 제안 8건·초기 요청 9건·관계 시드 18쌍·일정 6슬롯/일)가 승인돼 인구 장부 N01~N08에 결속됐다. 관계 시드 18쌍은 승인된 가정으로 남아 이후 검증이 필요하다. 결속은 오버레이의 approval 기록과 [03 결정 D2-A](03-decisions-and-open-questions.md)로 하며 인구 장부 파일 자체는 건드리지 않는다. 런타임 구현·실행 승인은 아니다. **물리 이관 E1-A (2026-12-11):** NPC 저작 값(initialJob·initialProposal·initialRequests·goal, 방향성 관계 시드 18쌍, 대사 34줄, 일정 48슬롯)이 인구 장부의 `finalAuthoringBindings`에 이관됐다(가정 표시 유지). **E1F-PD1=C·PD2=C (2026-12-12):** 이 이관값(NPC 저작 N01~N08)에 대해 승인·실행·개발 승인과 런타임 구현 승인이 부여됐다. 인구 장부 `finalAuthoringBindings.e1fPd1Pd2Approval`과 [03 결정 E1F-PD1=C·E1F-PD2=C](03-decisions-and-open-questions.md)에 기록했다. 장부 플래그 자체는 무결성 감사 guard 때문에 뒤집지 않았다. 실행 검증은 여전히 필요하다.

P6는 같은 분 P4 완료/명시 P5 개인 전달 뒤 **각 idle NPC의 private projection을 한 번씩** 읽어 다음 경계 제안을 최대1개씩 만든다. P6에서 같은 분 실행·추가 시계·재귀 제안은 없다. 다음 P0에서 플레이어 명시 요청과 이전 NPC 제안을 안정 순서로 접수한다(이번 H에서는 같은 경계 player 먼저, NPC A→B; 기존 running Job의 seq는 유지). 일반 분배 공정성/우선순위·동시 admission의 최종 결정이 아니다. P4는 현재 원천/위치/권한/참가 상태를 검수하여 100mL 또는70g까지의 정확 다음 slice를 차감하고 해당 actor 필요점에만 적용한다. 공동 마지막100mL는 한 명만 소비하며 부족한 다음 slice는 자동 축소하지 않는다. 휴식 진입 분에는 효과0, 실제 점유자만 분별 -5/자리 해제. 모든 인물의 결과는 동일 분에 정산한다. 이전 Python/JS 검산기의 실제 handler 호출이 아닌 좁은 재표현이다.

실패는 중립 receipt와 개인의 후보/근거 token으로 남긴다. 같은 근거의 같은 실패 제안은 억제하고 새로 받은 근거에서만 다시 평가한다. 실패의 숨은 이유/다른 인물의 결과를 전파하지 않는다. P5는 명시 개인 기록 전달 fixture일 뿐 실제 radio/전력/정정 검산은 아니다. 제안·동의 후보는 권위 인계와 별개다. 279/283에 따라 실제 전달된 exact request, 자기 소유/예비량과 필요, 동기 후보만으로 refuse/accept_candidate를 비교하고 인계/약속/실제 발화/관계 수정은 실행하지 않는다. 대화 원문 해석/LLM 호출0.

P7 한 draft에 시간·lot·needs·점유·own receipt·다음 queue를 연결한다. 필수 lot/자리 기록 오류는 draft 폐기; terminal endpoint의 P4는 보존하고 P5/P6 및 새 interval은 차단한다. 전체 저장/실제 terminal 조건/인물권한/전경 통합 및 배경 생리의 검증은 아니다. 17사례/95항목 모두 통과: 초기 A 음수/B 식사, 두 분의 실제 각자 slice, 공유 경쟁·부분 부족·동일 projection·실패 억제/새 근거·휴식 점유·중단·terminal·분할·자료 오류·동의 후보를 대조했다. 단일 순수 JS 실행과 고정 Git blob 참조이며 독립 bytes/hash·Node CLI·제품 CI 검증은 별도다. `node experiments/first-integration-npc-autonomy-audit.mjs`로 재현할 수 있도록 작성했다. 이전 35e0f93의 Prototype checks success는 기존 prototype CI이며 이번 검산기 실행 증거가 아니다.

## 17. 시설 운영·유한 인도·개인 서비스의 연구 계약

[시설 서비스 입력](research-data/first-integration-facility-service-inputs-v0.1-2026-12-08.json)과 [격리 검산기](../experiments/first-integration-facility-service-audit.mjs)는 116·117·199·209·232의 시설/경제/수령 경계를 첫 통합 역할에 연결한다. 1분 서비스와 제공자당 동일 구간 성공1건은 H 비교값이며 실제 운영시간/공정성 정책이 아니다. 알려진 정확 service ref의 P0 접수에서 숨은 실제 재고/운영/권리/점유를 선조회하지 않는다. P2/P3의 명시 운영 종료·위임 철회·기부 철회·제공자 이탈/중단 및 전원 변화 뒤 P4에서 최신 내부 접근·현재 제공자·위임·대상 자격·원천/목적지 조건을 확인한다. 하나의 정상 제공자는 이 비교에서 같은 구간 한 건만 완료하며 안정 접수 순서를 따른다. 동일 조건의 추가 실패 주사위 없음.

C는 명시 승인된 기부 사례만 검산하며 같은 식량1개의 두 요청 중 하나만 완료된다. 이미 이전된 원천은 재개장/재방문으로 생기지 않는다. G는 B가 실제 전달할 수 있는 기존 작성 claim만 수령자의 개인 기록으로 남기고 같은 claim ID는 새 근거로 증식하지 않는다. M은 접촉 확인만, H/R은 정확 자리 사용권만 부여한다. 도착·입장·사용권·실제 점유·휴식·섭취·치료를 별도 결과로 유지한다. 선택한 수동 서비스에 일괄 전력 의존을 만들지 않는다. 명시 의존이 있는 가상 반례만 전원 중단 때 실패시킨다. 실제 공급/고장/복구·서비스 그래프·새 구호 원천과 가격·거래/결제는 미선정이다. **결속 D2-A (2026-12-11):** 장소·건물·시설 바인딩 오버레이([PLACE-BUILDING-FACILITY-BINDINGS-2026-12-11](research-data/place-building-facility-bindings-v0.1-2026-12-11.json), 시설 55종 커버·33인스턴스·주거 9곳 사이트 서비스 18건)가 승인돼 인구 장부의 finalAuthoringBindings.places 13곳에 결속됐다. 배경 32종·손상 수준·위험도 등 가정값은 승인된 가정으로 남아 이후 검증이 필요하다. 결속은 오버레이의 approval 기록과 [03 결정 D2-A](03-decisions-and-open-questions.md)로 하며 장부 파일 자체는 건드리지 않는다. 런타임 구현·실행 승인은 아니다. **물리 이관 E1-A (2026-12-11):** 장소 초기 상태·건물 형태·구역·시설 인스턴스·사이트 서비스가 인구 장부의 `finalAuthoringBindings.places` 13곳에 이관됐다(가정 표시 유지). **E1F-PD1=C·PD2=C (2026-12-12):** 이 이관값(장소·건물·시설 바인딩 13곳/41 supersedes)에 대해 승인·실행·개발 승인과 런타임 구현 승인이 부여됐다. 인구 장부 `finalAuthoringBindings.e1fPd1Pd2Approval`과 [03 결정 E1F-PD1=C·E1F-PD2=C](03-decisions-and-open-questions.md)에 기록했다. 장부 플래그 자체는 무결성 감사 guard 때문에 뒤집지 않았다. 실행 검증은 여전히 필요하다.

모든 접수는 한 구간을 공유하며 P7 draft에서 시간/권위 효과/own receipt를 결합한다. 실제 조건 불성립은 중립 실패와 경과를, 필수 body/service/position 기록 오류는 전체 초안 폐기를 남긴다. 동일 request retry 및 terminal 신규 요청 차단을 구분한다. 20사례/107항목 전부 통과(순수 JS, pinned Git blob ID 참조). 실제 role/authority/운반·운영자 배치·의료·실제 이전 handler/자율 정책/이동·휴식의 결합·P5/P6·저장 및 전체 terminal 판정은 미실행이다. 독립 byte/hash, Node CLI 및 제품 CI를 이 결과로 승인하지 않는다. 재현 명령 `node experiments/first-integration-facility-service-audit.mjs`. 기존 4334bac의 Prototype checks success는 legacy workflow 결과다.

## 18. 배경 생존 상태의 통합 계약 권고

2026-12-08 · 23·32·47·52·53·120·193·222·231과 §13~17을 대조하여 최종 설계용 작업 기준안을 정렬했다. 개별 실험 확대가 아니라 책임/상충의 해소이며, 구조와 수치의 실제 채택은 [300 §23](300-first-release-scope-selection-proposal.md#23-통합-설계-수렴과-결정-장부)에서 관리한다.

| 상태 | 단일 정산 책임 | 중복/자동 효과 금지 |
|---|---|---|
| 수분·식사 필요 | 이전 경과의 필요 증가 P1, 실제 소비량과 선정 효과 P4 | 소유/인계·예약에서 충족, P6 재적용 금지 |
| 단기 활동 부담 | 실제 활동·환경·하중 비용 P1; §13 깨어 있는 휴식의 직접 효과 P4 | 같은 원인에 별도 휴식 보상·배경 회복 중복, 휴식으로 수면 필요 해소 금지 |
| 누적 수면 필요 | 각성/실제 수면 구간 P1; 수면 시작·중단/종료의 Job/점유 P3/P4 | 침구 보유/요청/진입분·자정으로 회복, 실제 수면의 P4 추가 보상 금지 |
| 온열/젖음/노출 | 실제 환경·차폐·착의/침구 사용·활동 P1, 전환 P2 | 날씨 이름·예보·소지 장비만으로 효과, 같은 원인을 무근거 반복 배수 적용 금지 |
| 건강·기능·증상 | 원인별 episode와 경과 P1, 사건 P2, 사망/중단 P3, 선정 돌봄 효과 P4 | 요약/관측을 새 피해로 적용, 의료시설 접촉/키트 보유로 치료 금지 |
| lot 품질·위해 | 실제 경과 보관 이력 P1, 명시 사건 P2, 실제 포장/가공/소비 P4 | 방문/이동/복구로 품질·오염 reset; 품질에서 안전 자동 추정 금지 |
| 부담·활동 가능 | 실제 지지된 소지 트리·body·fit/환경으로 파생 | 8kg 전역 개인 한도, 소유=휴대, 동일 피로의 이중 부담 금지 |
| 정신/사회 부담·관측 | 실제 경험·관계·개인 수신·작성 episode | 단일 선악/정신질환/위험 추정이나 강제 타이머 자동 채택 금지 |

### 18.1 단일 시계 정산 충돌 해소안

120 §4의 P1 이전 구간 생리와 P6 quality/need가 중복될 수 있다. §13은 terminal P5/P6 생략을 규정하므로 P6에 경과를 넣으면 마지막 분 누락 위험도 있다. **권고: 실제 경과의 필수 배경 효과는 P1의 `[t,t+1)` 한 구간에 한 번만 귀속하고 P6는 다음 구간의 결정·기한·비경과 재평가로 좁힌다.** 120의 기존 연구안을 대체할 제안이며 승인된 제품 전이가 아니다.

| Phase | 수렴 책임 |
|---|---|
| P0 | 선택/조회 0분, 실행 의도·해당 구간의 실제 활동/예약 결속 |
| P1 | 이전 확정 상태/실제 구간의 필요·활동·수면·노출·선정 passive 품질 및 이동 진척 계산 |
| P2 | endpoint 외생 사건/환경 전환. 이후 구간에 적용, 이전 이력 소급 금지 |
| P3 | 사망·강제 중단·통행/기능 상실·실제 관측. 사망은 새 완료보다 우선 |
| P4 | 유효 실제 slice/완료·도착·인계·직접 휴식 효과. 신규 수면 진입은 다음 실제 수면 구간부터 |
| P5 | §13 실제 전력·출력/수신 및 지원 서비스; terminal 생략 계약 유지 |
| P6 | 비종료 시 자기 상태/근거 기반 다음 NPC 제안·의도/기한/정책. 경과 효과 재적용 없음 |
| P7 | 시간·상태·원장·효과·receipt 및 terminal을 함께 commit; 내부 오류면 전체 draft 폐기 |

마지막 실제 경과 구간도 P1 비용/이력을 남기고 P3 사망자는 P4를 완료하지 않는다. 정확한 마감과 동시에 성립한 P4는 16 의미를 보존한다. 기존 Core H/W/N/S/T/I는 legacy 회귀, §13~17 수치/가상 권한은 H 비교 전용이다. 동일 run에서 혼용 금지. 시간 압축은 구간 분할과 결과가 동일함을 입증한 뒤만 도입한다. 조회/재요청/restore/LOD는 새 구간이 아니다.

전력 의존 품질은 P5의 실제 구간 할당과 P1 정산의 시간 선후 충돌이 남으므로 첫 선정 건조식·저장수의 passive 보관만 우선 P1 후보로 둔다. 냉장/가열/공유전력 의존 보존이 채택되면 실제 할당 trace·terminal 정책을 별도 결정한다. 116 서비스 연구를 보존하며 무전원으로 안전/부패를 일률 추정하지 않는다.

### 18.2 수치·인수 경계

Rate/effect profile은 상태·단위·조건·시간 기준·원인 ID/channel·범위·나머지/반올림·판본을 지정한다. 정수 fixed-point/remainder 또는 동등 정확 산술로 분할에 따른 자의적 효과차를 방지한다. 상태는 before에 구간별 background delta, 실제 action delta, 명시 event delta를 각각 한 번 적용하고 승인 경계의 clamp/episode 전이를 수행한다. 실제 필요한 수치가 없다면 지원을 보류하며 0/정상으로 채우지 않는다. 단위·상하한/계수·효과 중첩·전환은 미승인이다. [291 §5.10](291-current-data-specification.md#510-생존-상태와-시간-이력의-데이터-책임).

실제 수직 인수는 300 §3에 통합한다. 동일 60분 분할/재개, 휴식/수면, 사망/마감, 환경 변경/과거 lot 이력, 인계와 실제 소비, 사용권과 회복, 관측 비누출을 함께 확인한다. 이번에는 인수 사례 목록만 정렬했으며 실행하지 않았다. 56일 생존 가능성은 선정 필요율·수면/거처·유한 식수/식량/공급/손실/접근의 예산 및 최소 유효 경로가 결속되기 전 증명할 수 없다. 실제 생존 예산 감사 후 범위/기간/자원 및 수치 채택을 권고한다. 무한 재생·농어축산 도입 금지. P1 R6/P2-E/P3/U21 유지.

## 19. 장기 유한 공급과 접근 이행 계약

[300 §25](300-first-release-scope-selection-proposal.md#25-장기-유한-공급과-생존-예산-선정안)의 장기 예산 후보와 [291 §5.11](291-current-data-specification.md#511-장기-유한-공급의-데이터-계약)을 기존 U110(91)/U115(96)/U135(117)의 유한 원장에 연결한다. 3인·56일·63 reference-days 초기 +4×42 외부 상한은 비교용 선정안이다. 기존 소형 0/3 event·P4 목적/서비스 fixture는 변경하지 않는다. 원천별 실제 상태/소유·권한 및 물량만 권위가 확정한다. 계획값은 제품 생리율/자동 차감/실제 재난 일정이 아니다.

| 순서 | 계약 |
|---|---|
| 회차 admission | 동일 판본의 고정 거시 역사와 지역·seed·초기/외부 유한 예산, 기존 포함/추가 배정·실제 source/lot/place/권리/필수값을 검수. 미작성 필수 접근/용량/공급·수요 규칙은 blocker. 실제 유효 기준 경로 검수 전 전체 run admission 금지 |
| P0 | 실제 알려진 원천/서비스·제안과 현재 자기 needs/물량. 조사·거래·배분 신청·작업/수령 계획을 검수하며 숨은 재고/미래 도착/다른 사람의 의도를 누설하지 않음 |
| P1/P2 | 경과는 §18에 따라 한 번. 명시 외생 공급 사건의 실제 원천→지역 이전만 반영. 배치 ID/원천 한도·실제 도착/부분/취소·episode와 수량 이력 보존. 공표·자정·재입장·시설 재개장으로 새 물자 없음 |
| P3/P4 | 현재 접근/중단·운영자/권한/자격·실제 잔량·목적지 격자/용량/fit·합의/대가·예약을 검수. 실제 인도는 source debit+recipient credit 또는 같은 body/lot의 소유/배치 이전. 소비는 별도 실제 섭취/작업 효과. 일부 인수·실패·권한 철회/지연을 명시, 중복 수령·취소 후 복제 금지 |
| P5/P6/P7 | 실제 서비스/수신·개인 관측, 다음 NPC 정책/제안을 한 시계에서 처리. 종료 이후 새 효과 금지. 실제 자원 이동·소모·권위 결과/receipt와 시간/지식/재시도 원자 확정, 오류면 초안 폐기 |

각 원천·단위의 총량은 초기량+명시 추가 유입=현재 잔량+실제 이전/소모/손실로 보존한다. 지역 내부 이전은 지역 총량에 다시 더하거나 빼지 않는다. 승인 도착 시에는 추상 외부 원천에서 실제 지역 원천으로 한 번 이전한다. 실제 사용 불가/품질과 물리 존재·소진은 별개 상태이며 loss/폐기에는 원인과 수량이 필요하다. 계획 수요 reference-days는 실제 개인의 소비 action이나 인계 대가가 아니다. 준비 포인트를 현장 화폐/가격으로 전용하지 않는다.

개인별 동일 배치 인수 상한의 H 후보(14 reference-days)는 entitlement가 실물 인도/예약이 아님을 보여주는 비교값이다. 제품의 배분 정책·자격/기한/서비스/정확량 및 접수 동점은 미결정이며, 이전 단순 player-first 비교값을 제품 전역 공정성 정책으로 채택하지 않는다. 한 번에 받지 못하면 남은 권리와 물량을 현재 정책/기한에 따라 따로 검수하고 다른 인물/실제 공급 소진을 반영한다. 일률적 가난/거절·무조건 지급·정확한 날짜별 전역 치안 상태를 만들지 않는다.

검증 순서는 초기 양·배치/소유/원천의 정합, 이전 시간대까지의 접근 가능한 누적 공급과 실제 소비·위생·손실·경쟁, 수면/이동/운반/정보 비용, 공급 지연/부분/취소/재도착/원천 고갈/권리 실패, 종료·저장/복원·인물/LOD의 보존을 동일 실제 회차에서 연결하는 것이다. 이번 §25의 prefix 산술은 기준 수요/전량 접근 가정의 정적 확인일 뿐 실제 supply handler/56일 실행·생존 가능성·밸런스·권리 인수 아님. U21/P1 R6/P2-E/P3 및 기존 R00 유지.

## 20. 선정 세계 사건의 발생과 실제 효과 계약

[300 §26](300-first-release-scope-selection-proposal.md#26-거시-역사-및-가변-사건-지원-범위-선정안)의 A16/B17/C10 직접 효과와 D3/E5 비실행 맥락을 기존 120/151/152/154/159 및 단일 시계/원장에 연결할 기술 계약 권고다. 원본 handler 구현·채택 변경 없음.

| 책임 | 통합 경계 |
|---|---|
| MACRO-A | WAR-KR-01 v0.2의 W01~06 고정 사실을 해당 P2에서만 적용. 콘텐츠/56일은 미승인 |
| MACRO-B/환경 | 승인 작성 맥락과 날짜/지역/계절 recipe, world seed/stable occurrence key, optional 미발생. context에 직접 write 없음 |
| P1/P2 | §18 이전 구간 경과 한 번 정산 후 명시 외생 사실·실제 상태 전이를 원인/target/episode/판본으로 검수. state/actor 결과를 독립 외생 추첨하지 않음 |
| P3 | 접근/위해·기능·사망/중단 재검사. 원인 하나 해제로 다른 제한이 사라지지 않음. 기존 피해/노출/진척 보존 |
| P4 | 실제 소유/권한/동의/참가자·유한 원천·조건부 행동 결과에서 파생 사건을 확정. aid plan/arrival/distribution은 §19로 구분 |
| P5/P6/P7 | 실제 개인 수신/관측·다음 정책 및 원장/시간/receipt 원자 commit. 재시도/rollback/종료 §13·18. 미래 앵커·숨은 계획/위험 비누출 |

동일 root+effect+target+승인 occurrence/stage 및 revision의 receipt로 중복 반영 금지. 새 원인/별도 episode 중첩은 보존. 연쇄는 실제 선행 효과/guard의 명시 파생이며 같은 phase 재귀 삽입 금지. P2/P4 공급·인도와 P1 환경/소비/품질 경과의 중복 집계 금지. 최신 대상/원인·권위 및 실제 완료/원천을 검수한 복구만 해당 제한을 해제하며 과거 손실은 유지한다. 공표·배경 맥락·도착·관측은 피해/안전/수령/진단을 자동 결정하지 않는다.

선정 recipe의 지원 대상·scope/origin·전제·실제 결과·발생/지속/무발생·공통 원인/배타·관측/회복 조건과 필수 값을 결속한다. 필요한 값 누락 시 admission 차단. state/actor의 non-independent null은 0으로 변환 금지. 실제 행동 결과 확률은 관련 계약에서 선정한다. 군사 맥락은 비실행 창작 기록, 민간 상태 효과만 별도 승인한다. 실제 군사 위험 모델 범위 밖.

작은 0/3 fixture 보존. A의 겨울 환경/전원·온열/통신·접근·품질·협력·거처/복구와 §25 계획·인수/배분·취소/실패를 한 회차에서 검수하고 B의 사계절/생활 피해·위생·갈등/행정·사용 제한으로 확장한다. C/E는 추가 도메인/데이터·권리·관측/지원 효과 확인 후. 51/19, 43 제한/8 context 원본과 U21/P1 R6/P2-E/P3 유지. 실제 handler/제품 검증이 아님.

## 21. 생존 상태 수치와 단일 정산 계약

**정본 지정 (2026-12-11 KST, P0 보충):** 이 절의 FI-SURVIVAL-A는 **미채택**이다. 플레이어 상태 시스템의 정본은 레거시 H/W/N/S/T/I(`src/simulation/core.mjs`, docs/10 §3)로 지정됐다([결정 기록 03](03-decisions-and-open-questions.md)). 근거: 레거시는 실제 구현·실행 검증된 유일한 시스템이고, FI는 미승인 구현 수치 권고이며, 290 §18이 동일 run 혼용을 금지한다. FI 수치는 삭제하지 않고 권고 기록으로 보존하며, FI 채택은 별도 승인 결정으로 재검토할 수 있다(되돌릴 수 있는 결정). 아래 내용은 FI 권고의 원문 기록이며 정본 실행 기준이 아니다. 수면 필요 축·정신/관계/기능 레이어도 같은 지정으로 첫 출시 범위에서 제외(보류)한다. 부상 I=2·3 치료 경로는 미정의(처치는 I==1일 때만)이며, EVACUATED는 첫 FI 범위 미지원이다.

[300 §27](300-first-release-scope-selection-proposal.md#27-생존-상태와-장기-자원-수치-선정안)의 FI-SURVIVAL-A는 기존 §18의 한 interval 정산에 대한 구체 **미승인 구현 수치 권고**다. 가상 밸런스이며 실제 인체·건강·물품 안전·수면/운반 지침이 아니다. 기존 10의 H/W/N/S/T/I와 §13~17의 작은 fixture/계수를 변경하지 않는다. 실제 채택 시 이 프로필만 해당 run에 적용한다.

### 21.1 상태·초기값과 정확 산술

| 축 | 범위/방향 | P / NPC A / NPC B 시작 후보 |
|---|---|---|
| 수분 필요 | 0~1000 높을수록 부족 | 400 / 500 / 300 |
| 식사 필요 | 0~1000 높을수록 부족 | 420 / 280 / 560 |
| 단기 피로 | 0~1000 높을수록 부담 | 300 / 400 / 200 |
| 수면 필요 | 0~1000 높을수록 부족 | 200 / 200 / 200 |
| 온열 부담 | -1000~+1000, 음=한랭/양=고온 | 0 / 0 / 0 |
| 건강 | 0~1000 높을수록 양호 | 1000 / 1000 / 1000 |

앞 3축은 기존 인물 H 초기값을 재사용, 나머지는 새 게임값이다. scale10080 internal q/점. 1000점/일=7000q/분, 1점/시간=168q/분, 수분 공급 환산 1mL=5040q, 게임 칼로리 1kcal=5040q의 정확 환산(선정 건조식량 1g=18000q는 해당 구성에서만 파생). §22의 공통 섭취 계약을 사용한다. 모두 정수이며 구간 분할에 따른 임의 반올림 방지. P1 각 이전 확정 구간의 비용·필요/품질/수면/건강을 1분마다 또는 동등 경계 적분으로 정산하고 P4 실제 slice 효과를 적용한다. clamp와 임계는 각 분의 명시 경계에서 적용, 장기 압축은 동일 상태/사건/상하한/결과임을 검수한 후만. 동일 분의 건강 변화 조건은 P1 시작 시각 상태, 경과 후 P3의 건강0/실제 치명 사건은 P4보다 우선. 건강0은 가상 사망 후보이며 개인 종료 정책 최종 승인 별도. P4 섭취로 이전 치명 결과 소급 구조 금지.

### 21.2 활동/회복/섭취 계수

| 실제 구간(선정 activity) | 수분 추가점/h | 식사 추가점/h | 피로점/h |
|---|---:|---:|---:|
| quiet awake | 0 | 0 | +20 |
| walk, withinComfort | +20 | +10 | +50 |
| walk, burdened | +20 | +10 | +70 |
| ordinary work | +10 | +5 | +35 |
| eligible awake rest | 0 | 0 | P4 실제 분당 -1 |
| actual sleep | 0 | 0 | -50(P1) |

전 구간 수분/식사 기본 각1000점/일, 현재 한 가지 활동의 추가값만 사용. effective thermal band가 hot/very hot이면 수분 +20점/h 추가(기후 이름이나 온열 점수로 또 추가하지 않음). 기본 필요와 활동 추가비를 별개 이유로 합산하되 피로가 수분/식사를 자동 증폭하지 않는다. 각성 수면 필요 +25점/h, 실제 수면 -50점/h. 수면 필요≥800인 각성 활동(quiet/walk/work)의 피로 추가 +15점/h 한 번; rest는 실제 회복만, 수면 필요를 줄이지 않음. 피로≥900이면 고부담 이동/일반 작업을 새로 진행하지 않는 후보, 가벼운 물 소비·도움 요청·쉬기·물건 내려놓기 등의 대안은 실제 기능이 허용하면 유지한다. 피로 임계가 모든 행동/사망을 결정하지 않는다.

선정 생수의 실제 섭취는 1mL당 -0.5점, 500mL당 -250점. 선정 건조식량은 280g당 게임1000kcal로 작성하여 에너지 필요 -500점(이 구성에 한해 1g당 -25/14점). 일반 음식/음료는 질량/부피가 아니라 §22의 독립 칼로리·수분 공급량에서 두 효과를 산출한다. 기존 mealNeed의 의미는 칼로리 기반 에너지 필요로 정렬하며 새 허기/에너지 중복 상태는 추가하지 않는다. 기존 목적 slice 100mL/분·70g/분, 한 정확 lot·통상 개폐 포함 및 부분 진행/중단 원칙 유지. 요청이 필요보다 커도 실제 소비를 무료로 되돌리지 않는다. NPC는 현재 자기 필요/알려진 양에 맞춰 후보를 만들며 기존 H 200점/200mL/140g을 제품 기본 정책으로 혼용하지 않는다. 비교용 새 NPC 소비 후보는 물 필요≥250에서 최대500mL, 식사 필요≥500에서 최대280g; 실제 known 양·현재 필요에 맞게 요청량을 사전 제한하고 실행 때 숨은 부족 slice를 자동 축소하지 않는다. 높은 필요·상대 거절/정보·의도 유지 및 행동 효과 계수 연결은 실제 정책 인수에서 검수한다.

휴식은 기존 진입1분+실제 쉬기1~30분 후보, 진입 자체는 quiet awake이며 회복0. §13의 H -5점/분 대신 실제 eligible rest의 P4 -1점/분을 권고한다(해당 구간 P1 피로 회복/증가 없음). 수면도 진입1분과 실제 수면 요청1~720분 후보를 분리하고 점유/사용권·환경·수면 중단/각성을 검수한다. 실제 수면만 P1에서 수면/피로 회복. 진입·예약·권한에는 회복 없음. 자는 동안 능동 작업·청취 금지, 다른 인물의 시간은 진행. 8h는 §27의 예산 비교일 뿐 강제 수면 시간표 아님.

### 21.3 환경·건강·운반의 연결

질적 local thermal band: -2 매우 추움/-1 추움/0 중립/+1 더움/+2 매우 더움. zone의 작성된 실내외/차폐/실제 가동 설비 결과가 base band를 소유하고 같은 난방/차폐를 다시 보정하지 않는다. 실제 착용한 적격 건조 의복 ensemble은 추운 band를 0 쪽으로 1단계, 실제 적격 침구 사용 중 한 단계(최대 0); 배낭 소지로 효과 없음. 젖은 보호층이면 해당 ensemble의 보온 기여0, 침구는 자기 사용/상태를 별도 확인한다. 물품별 실제 fit/기능과 지역/실내 환경값 미결정 시 효과를 추정하지 않는다. 온열 부담은 effective band -2/-1/0/+1/+2의 target -800/-400/0/400/800을 향해 실제 구간당 각각60/30/80/30/60점/h로 제한 이동하여 target을 넘지 않는 후보. 환경 완화가 이전 노출/건강 피해를 되감지 않는다.

건강의 게임상 P1 비용은 이전 확정 시작 상태의 수분 필요≥800이면 -40점/h, 식사 필요≥900이면 -10점/h, |온열 부담|≥600이면 -25점/h, 각 독립 원인 한 번 합산. 피로/수면은 직접 HP 손실을 또 더하지 않고 활동 조건으로 연결. 명시 부상/질환은 원인별 episode의 승인 효과만 별도(미선정 임상 처치/위해 확률 없음). 실제 수면 중 수분·식사 필요 각각≤500, |온열|≤200이고 해당 회복을 막는 활성 episode가 없으며 P1 피해 원인도 없을 때 건강 +10점/h(최대1000). 단순 아이템 사용·입장·휴식은 별도 HP 지급 없음. 이 건강은 가상 종료/회복 여력 상태, 별도 전반 요약/기능에서 같은 손실을 다시 적용하지 않는다.

개인별 기준 comfort/hard 총지지질량 g 후보 P6500/10000, A6000/9000, B7500/11000. 실제 성별/연령으로 산출하지 않고 첫 가상 인물의 서로 다른 authored 값으로 선택한다. 현재 fatigue≥700이면 계수0.8, health≤500이면0.7, 승인된 기능 제한의 계수가 있으면 함께 최솟값을 사용(동일 원인의 반복 곱셈 금지), 각 기준에 적용 후 g 단위 내림. 가방 명목8000g 내용물은 별개. hard 초과 신규 이동 불가/중단, comfort 초과 hard 이하 진행률3/4·피로 +70/h(기본50/h 대신). 기준 route의 실제 작업량/진척 및 각 actor의 fit/지지/실제 가방은 별도 binding 필요. 기존 이동 H 4/2quanta·4400/5500은 비교 전용. 이동이 길어져 늘어나는 경과 비용과 별도 직접 활동비를 구별하고 원인을 중복 계산하지 않는다. 초과 상태에 물품 자동 삭제 금지.

### 21.4 품질·전원·기타 수치

선정 건조식 lot 품질 Q0~1000, 양호 초기1000 후보. 저장 조건이 적격한 밀봉 상태 -2점/게임일, 명시 부적격 보관 -10점/일, 개봉 상태 -20점/h(서로 배타 한 rate, 정확 보관/포장 변경 이후 적용). 실제 개별 물품의 밀봉/포장·품질 원천 이력과 source/lot identity 유지. Q0이면 해당 게임의 일반 섭취 목적을 비활성화할 후보(물리 잔량은 별도); Q의 감소나 관측은 안전/오염/발병을 직접 판정하지 않는다. 별도 위해/이용 보류/unknown 및 정확 대상 평가 계약 유지. 밀봉수에는 시간만으로 오염 생성 없음; 물 lot의 실제 품질/위해/원천을 명시할 때만 변경. 냉장/가열·특수 오염 효과와 상세 질병/치료, 정확 기상 발생률은 별도 승인. 위 수치는 식품의 실제 보존 기간이나 안전 기준 아님. 원래 물량을 없애거나 처리/복구로 품질 초기화 금지. 실물 상태와 개인 관측/정보를 분리한다.

기존 수신기/손전등의 독립120quanta·분당2/1과 손 위생100mL·비누2g·4분/말리기3분은 선택한 구성에 한한 수치 후보로 유지한다(현재 과제/물품 적격 확인 필요). 위생의 실제 건강 효과는 미선정이며 1회로 감염/치료를 확정하지 않는다. 56일 장기 공급에 전지 교체/충전·NPC 위생/비누 추가 공급은 별도 필요량·실제 호환 원천을 검토해야 한다. 별도 정신 부담의 원인/관계·관측/선택의 기존 구조를 유지하며 첫 프로필에서 임의 의료·정신 수치/직접 건강 페널티·타이머를 추가하지 않는다. 환경의 실제 profile/젖음·건조·노면/일광 변화는 선택된 작성 상태 경계로 받고 정밀 계수/시간을 추정하지 않는다.

수치와 시간/위험/손실의 선택 결과는 §27 예산의 정적 검산에서만 비교했다. 실제 건강·수면/이동/권리/품질·NPC/공급/종료의 하나의 실행을 수행하지 않았으며 개별 효과나 전이의 실제 회귀 시험도 새로 실행하지 않았다. 실제 필요/능력·효과/배경 profile 및 인수 승인 전 제품 입력 금지. U21 유지.

## 22. 칼로리·수분 기반 공통 부분 섭취 계약

2026-12-08 · [300 §28](300-first-release-scope-selection-proposal.md#28-음식음료의-칼로리수분-및-부분-섭취-정렬)과 [291 §5.14](291-current-data-specification.md#514-섭취-구성과-잔량효과-계보). 사용자 확인에 따라 먹기/마시기의 분량 선택 및 중도 중단을 기존 §13/21에 정렬한다. [46](46-context-dependent-resource-value-study.md) §3·[206](206-food-water-wear-carry-and-shelter-contract-study.md)·[227](227-minimum-operation-binding-and-partial-water-transfer-study.md)·[231](231-minimum-survival-purpose-outcome-selection.md) 및 기존 FI.H.intake-portioned.v0.1을 재사용한다. 실제 구현·승인 아님. 새 알고리즘 패키지/두 번째 영양 엔진/시간축 없음. 실제 음식의 영양·수분 흡수·건강 지침이 아닌 가상 게임 프로필.

### 22.1 효과 소유와 정확 단위

FI-SURVIVAL-A의 기존 식사 필요 축(논리 참조 mealNeed)의 **의미를 에너지 필요**로 일반화한다. 0~1000 부족점/기본 1000점/일·기존 활동별 추가점/건강 임계를 유지한다. 별도의 독립 허기/칼로리 게이지를 추가해 같은 결핍을 두 번 계산하지 않는다. 실제 포만감/영양소·카페인/알코올 등의 추가 기능은 선정 전 보류한다. UI의 허기 표현은 해당 상태의 파생 표현이다. 기존 물 필요 축도 유지한다. game kcal 및 effective hydration mL은 각각 작성한 **게임 내 에너지/수분 공급량**이다. 물리적 양 g/mL, 실제 액체 밀도/가식부, 열량·수분 공급 효과는 독립. 수분 공급량은 두 번째 물리 식수 원천이 아니다.

- 에너지 공급 1 game kcal와 수분 공급 1mL-equivalent는 각 0.5 필요점=5040 q의 감소 잠재량. 상태 내부 scale10080 q/점 유지. 생수500mL=수분500mL-equivalent/0 kcal, 선정 건조식량280g=1000 game kcal/0mL-equivalent. 기존 §21의 효과(250/500점)와 §27 예산 산술을 보존하는 새 구성 값이다. 실제 식품 영양표/건강 효과로 주장하지 않는다. 다른 음식 1g=18000q라는 가정은 금지.
- 실제 균질 lot의 총 섭취 잠재량을 두 정수 q 예산으로 결속한다. 신규 전체 구성의 nominal amount와 실제 초기 lot 양/판본을 구분한다. 부분량/빈 용기는 명목 전체의 효과를 받지 않는다. 실제 혼합/조리/영양 변화는 해당 원천과 승인 변환 계약을 필요로 한다. 지원되지 않는 혼합·분리·변환은 실행 불가.
- 균질한 원천 분할에는 최초 승인된 실제 양 N>0(정수 g 또는 mL)과 각 채널 총 잠재량 Yq에서 cumulative(k)=floor(Yq*k/N)을 사용한다. 원천의 논리적 양 구간 [a,b)는 cumulative(b)-cumulative(a). 이 구간은 물리적으로 잘린 위치가 아니라 정수 배분의 lineage다. 실제 소유/보관/이전의 fragment는 서로 배타적인 기존 구간을 이어받는다. 각 소모·분할·손실은 기존 구간의 앞부터 선택하는 안정 순서 후보를 사용하며 최초 비율/정산 원점 및 나머지를 리셋하지 않는다. 연산은 overflow 없는 정수/동등 정확 산술. 다성분 음식은 지원된 실제 child/균질 lot마다 계산하고 무근거 평균을 만들지 않는다. Q/위해/보관 조건은 별도 guard/전이이며 저품질 자체에서 칼로리/수분을 임의 생성/감산하지 않는다.

### 22.2 실제 분량 선택과 중단

1. I.food 또는 관련 K.state에서 정확 한 접근 가능한 lot/목적, 현재 알려진 양/단위로 명시 정수 분량(1mL/1g 이상)을 정한다. 현재 알려진 양으로 전체/한 slice/직접 수량 선택. 필요 충족량 미리보기는 알려진 구성/자기 상태의 추정이며 두 축 중 사용자가 어떤 필요를 채울지 선택한 경우에만 제공한다. 실제 제출은 정확 양으로 확정한다. 해당 UI에서만 조회/편집/취소는 시간0. 미래 상태·숨은 위해/재고는 보여주지 않는다.
2. P0는 현재 알려진 참조/단위/권한 있는 session·요청 판본·positive quantity, one foreground, retry를 검수한다. 선택된 구성의 액체 최대100mL/분, 고체 최대70g/분과 실제 구성별 속도/상한을 사용한다. 새로운 식품의 물성에 두 속도를 자동 상속하지 않는다. 마지막 실제 요청 나머지는 짧은 slice로 지원하며 1분. 준비/통상 개폐는 기존 목적 안에 흡수. 실제 추가 준비/조리가 필요하면 별도 승인 작업과 결과 lot를 사용한다.
3. P1은 해당 분의 실제 경과 비용을 한 번 정산한다. P2/P3 외부 사건·사망/강제 중단 뒤 P4는 동일 정확 lot의 현재 존재, 최신 실제 접근/권리·적격/보류·참가 및 다음 slice 전량을 검수한다. 허용된 실제 분량을 차감하고 그 구간의 양쪽 잠재량을 **한 P7 commit**에서 해당 인물의 수분 및 에너지 필요에 각각 적용한다. 한 채널이 0 또는 포화여도 다른 채널의 효과를 누락하지 않는다. 각 needs는 0 하한으로 clamp하며 실제 공급 잠재량과 적용된 감소를 구분한다. 필요를 초과한 잠재량은 추가 저축/환급/다른 인물 효과가 아니다. 직접 섭취의 별도 HP/치료/수면 회복 지급 없음.
4. 명시 수량 모드는 필요 한 축이 0이 됐다는 이유만으로 실제 요청을 자동 축소/종료하지 않는다. 플레이어는 정수 분 경계에서 중단하거나 pause/resume/cancel한다. 중단 시 이미 확정한 분량/잠재량/실제 감소·경과 비용/개봉/남은 양과 원래 lot를 보존. P3 사건이 해당 분 완료를 막으면 그 slice 소비/효과 0이며 이전 분은 유지. 재개는 같은 잔여 요청/lot과 최신 guard를 다시 검수한다. cancel 후에는 별도 새 요청으로 현재 잔량을 사용. 더 작은 마지막 요청량을 선택할 수 있지만 진행 중 숨은 부족으로 임의 축소·다른 lot 대체·자동 채움은 금지. 이번 판본의 최소 중단 해상도는 **게임 1분 경계**이며 실제 초 단위 실시간 섭취/연속 취소 모델 아님.
5. 원봉인은 첫 실제 섭취 slice 뒤 변경되고 통상 닫을 수 있는 용기는 닫힘, 개봉 일회 포장은 open 유지. 빈 병/포장 몸체와 소유는 명시 폐기/이전 전 남는다. 개봉 이후 §21의 선택 건조식 품질률을 적용하고 다른 음식/음료의 품질/보관 속도는 해당 구성에 따로 선정. 동일 request/구간 재시도와 조회는 effect0. 실제 game failure의 경과/이전 결과와 무결성 오류의 초안 rollback을 구분한다. NPC도 같은 상태/양/권한 계약을 쓰고 두 축의 알려진 효과에서 하나의 intake 후보를 생성한다. 물·에너지 후보가 같은 lot/양을 두 번 제출하거나 두 배의 시간/효과를 받지 않는다.

예시: 500mL 생수를 100/100mL에서 중단하면 300mL와 원래 몸체가 남고 수분 잠재량100점이 실제 차감된 분량에 귀속된다. 280g 선정 식량 70g 섭취는 250 game kcal=125점, 남은210g=750 kcal. 가상 혼합 음료330mL(140 game kcal/300mL-equivalent) 중100mL 섭취의 잠재량은 정수 q 배분에서 약42.4242 game kcal/90.909mL-equivalent이고 두 채널 합산이 아니라 독립 적용. 남은230mL는 각각의 잔여 효과 구간을 보존한다. 이 음료는 **검산용 비등록 역할 예시**이며 실물/신규 구성 채택 아님. 실제 효과는 그 분의 상태/상하한에 따라 다르다.

[257 §4.1](257-r10-functional-ui-prd.md#41-부분-섭취의-입력과-실제-결과)의 I.food/K.state/A.progress/A.receipt에 기존 FOOD-003의 분량 선택·중단·잔량/예상/실제 양쪽 효과를 연결한다. 현재 실행 보류와 기존 359 ID 유지. 정적 정수 산술·원천 대조만 수행했고 실제 scheduler/stock transfer/receipt/저장·UI/NPC/전체 기간 인수, 혼합·품질·특수 위해/음료 정의 실제 선택은 미검증이다. U21/P1 R6/P2-E/P3 유지.

## 23. 개인 종료와 복기·프로필 이행 계약

[300 §29](300-first-release-scope-selection-proposal.md#29-거시-기간개인-종료복기보상해금-선정안)와 [291 §5.15](291-current-data-specification.md#515-종료-세션과-최소-프로필의-데이터-경계)의 선정 권고를 기존 §5/9.2/10/18/21~22 및 [16](16-termination-policies.md)·[120](120-canonical-world-interface-and-transition-contract.md)·[215](215-cause-and-inquiry-hint-learning-study.md)·[216](216-run-isolated-knowledge-and-debrief-study.md)·[164/165](165-endless-worldview-catalogue-and-unlock-predicate-study.md)에 연결한다. 승인·제품 구현 전. 원본 legacy 정책/작성 입력과 실제 이번 first mode의 공개 projection을 분리한다.

### 23.1 종료 권위와 순서

첫 후보 duration은 내부 마감80640(W06)이고, 공개 목표는 종전까지 생존. 기존 §10의 공개 가능한 개인 목표/미래 사실 분리에 더해 **이 모드에서는 정확 마감/남은 시간/마감 비율을 비공개**로 선택한다. 다른 legacy 공개 duration에는 이 규칙을 소급 적용하지 않는다. RunBinding에는 정확 역사·정책/판본/마감·성공 kinds·대피 지원 유무·보상/해금 규칙 판본을 고정. UI/개인/NPC/LLM에는 현재 날짜·경과/알려진 사실·지원 목표만 투영한다. 미관측 미래 일정은 내보내지 않는다. first duration의 EVAC 비지원, legacy 대피 회귀 별도 유지.

| 경계 | 권위 책임 |
|---|---|
| P0 | 이미 terminal인 run의 신규 의도 거부(기존 receipt 조회만). 활성 run의 포기 검토/취소·조회/저장/앱 닫기는 진행0/종료 아님. 명시 확정된 포기만 현재 경계의 terminal 요청으로 기록, 경과/새 사건/작업 완료를 만들지 않음 |
| P1 | 실제 마지막 구간의 생리·품질·진척/시간 초안 정산. 구간 이전 종료면 진입 금지 |
| P2 | 같은 endpoint의 due 고정/외생/실제 상태 사건 적용, W06 사실과 개인 상태 독립 |
| P3 | 현재 사망/치명 결과 및 강제 중단 판정. P 사망은 해당 endpoint의 새 완료/대피/마감 성공보다 우선; NPC 사망은 해당 인물만 중단 |
| P4 | 살아 있는 인물의 유효한 현재 완료/부분 소비·도착/실제 인도. 해당 모드가 승인한 정확 대피 완료는 closesAt/deadline 포함. 완료/이후 결과의 P 사망 여부를 다시 확인 후 성공 판정. 미완료 job에서 무료 효과 없음 |
| P5/P6 | terminal endpoint에서 §13/18의 새 서비스/수신·정책/제안 생략. terminal이 아님을 확정한 경우만 진행. 경과를 다시 계산하거나 미래 성공/죽음을 추정하지 않음 |
| P7 | 우선순위 P 사망 > 승인 대피 완료 > 유효 마감 생존 > 계속 진행. 마감 시 transit 실제 여부로 SURVIVED_IN_TRANSIT/SURVIVED 분리. 명시 포기는 별도 P0 경계. outcome/time·실제 원장/작업·bounded debrief와 terminal ref를 한 durable run commit 경계에 결속. 이후 활성 실행 금지 |

P3 사망 시 해당 P의 P4 불가. 같은 시각 다른 인물의 허용 완료 범위는 기존 coordinator의 terminal 규칙과 실제 인수에서 검수; 임의 신규 효과/추가 시간 금지. 종료 시 pending 의도/작업은 종료 상태와 실제 확정 진행·예약 해제의 행정 결과로만 정리; 자산의 소유/위치/부분 진행물·기지출을 초기화하지 않는다. 기술/무결성 실패는 draft rollback/복구, 게임상의 실패/사망과 다름. terminal 성공이 W06·국가 발표·도착만으로 자동 만들어지지 않는다. terminal receipt의 정확 result/끝 시각/원인·판본/권위 commit을 확인한 경우만 실제 결과/자격 표시. 새 독립 모드는 explicit versioned endless no deadline; huge deadline/Infinity/유한 저장 수정 금지. 종료된 run의 미래 사실을 수행해 자격을 추가하지 않는다.

### 23.2 복기 projection과 종료 세션

실제 terminal 및 허용 기록에서 직접·기여·미확인 원인을 분리한다. 시간 선후/단순 관련성을 인과라고 승격하지 않는다. 질문은 해당 실제 원인/조건에 연결한 사전 검수 후보1~2개, 근거 없는 기술·사인·미확인 원인에 질문 생성 금지. 사용자 요청 시 검토 자료/중립 키워드, 기본 화면에는 정답/강의/최적 행동 없음. 실제 전달·당시 개인 관측과 종료 후 공개 허용된 근거를 별도 표시; 모든 숨은 사실/미발생/미래를 dump하지 않는다. LLM은 사인/안전 지식의 권위가 아니다. 동일 허용 projection의 시간순 기록이 기본이며 그래프는 기존 비교 후보. W의 표시는 읽기 전용·시간/효과/claim 지급 변화0.

기존 §9.2와 POL-DATA-006/POL-ERR-004: 한 활성 run/미완료 종료 세션 하나의 읽기 전용 복구/최소 로컬 프로필. run 측 terminal과 허용 projection ref·표현판본·접근 상태를 결속. 명시 이탈/새 run 확정 시 복기 접근 종료; 이후 복기 아카이브/검색/자동노트/새 NPC/LLM/난이도·선택 정책에 입력 금지. 실제 물리 저장/삭제/복구/호환성은 기술 선택 뒤 검증. 같은 활성 run의 복원과 새 독립 run을 구별. 동일 조건/seed 재시작도 새 runId/manifest, 이전 관측·관계·소지품·인물 학습/RNG·hint 자동 이월 금지. 같은 초기 조건의 명시 선택을 지원하더라도 해당 원래 공개 설정만 사용. profile의 명시 자격만 새 준비 입력의 allowlist.

종료 문구·연출의 표시 텍스트는 300 §29.2.1 초안을 따른다(초안, 미승인). 판정·순서·복기 경계는 본 §23이 소유한다.

### 23.3 지급/해금의 멱등 이행

권위 확정된 유한 terminal을 내구성 있게 남긴 후 별도 프로필 transaction에서 승인된 규칙 판본의 성공/실제 same-run fact 조건을 평가/기록. 두 저장소의 동시 원자성을 가정하지 않는다. 실제 source/terminal/같은 run, 발생·승인·확정 시점≤terminal 및 실제 동일성/모드/판본을 검수한다. 미확정·기술 오류/소문·계획·카탈로그 참조·다른 run·미래·LLM/사용자 주장·미승인 tag로 지급 금지. 첫 FI의 최초 성공 구매 자격과 END-WAR-AFTERMATH의 후보는 각각 별도 rule이며 후자는 해금 규칙 승인 및 콘텐츠/지원 확인이 별도. 다른 세계관의 모든 요구 사실은 원본16 clause에 따라 AND, 대안만 OR; 복수 승인 world eligibility는 독립. 원본 v0.3의 15/16/비활성 그대로. 단순 정전/방송/유한 공급 실패 하나를 장기 태그로 자동 승격하지 않는다.

| 이행 단계 | 경계 |
|---|---|
| terminal persisted | 실제 runId/outcome/finalizedAt/authority ref 및 승인된 종료 규칙을 durable 확인. 화면 진입/조회 자체가 지급 트리거 아님 |
| evaluate | stable semantic entitlement (profile + 최초 생존 준비 자격 또는 stable worldPresetId), 동일 의미의 기존 지급 조회. 해당 실제 원천의 제한된 증거로 승인 규칙 검수. 원본 run/정책 버전은 provenance이지 중복 지급을 허용하는 새 key가 아님 |
| apply/ack | 동일 stable ID를 프로필의 한 durable commit에서 멱등 적용. 실제 지급 결과/오류·미확정을 구별. 원래 자격이 없거나 승인 안 된 경우 새 기록/획득 표시 없음 |
| recovery | terminal 이후 profile commit 전 장애는 같은 claim ID로 재시도; profile commit 후 ack 이전 장애는 기존 지급 조회. 증거 누락/불일치는 지급 보류/명시 복구. 복기 세션의 접근 종료와 최소 pending/claim 증거 보존을 분리 |
| next preparation / mode admission | 내구성 있게 확인된 자격의 snapshot만 사용. 미확정 claim을 획득으로 표시하지 않으며 해결 전 기다릴지 기존 확정 자격으로 새 시작할지 명시 선택 가능. 새 준비 확정 후 자격 변경으로 현재 run에 자동 지급 없음. 실제 지원 콘텐츠/판본과 자격을 모두 확인 |

이전 회차 원장 전체·복기 원문을 프로필이나 다음 run context에 복사하지 않는다. 재시도 증거는 해당 종료의 최소 권위 ref/검수된 제한 증거와 rule/version/claim 상태로 좁히며 런타임 기술 및 보존 기한은 미정. 같은 자격을 runId/seed/지역/정책 판본만 바꿔 재지급하지 않는다. 나중 사망으로 이미 얻은 정상 자격 차감하지 않음. 보상으로 준비 가격표의 구매 자격만 추가하고 현물/물/예산/능력치/이전 정보 지급 없음. 실제 구매는 §11의 별도 원자 시작 commit. 준비/현장/프로필 경제 구별. 승인되지 않은 candidate/content를 플레이 가능으로 표시하지 않는다. 실제 durable 저장/복원·중복/손상 실패·UI·전체 종료/해금 predicate 인수 미실행, U21 유지.

## 24. 목적 행동과 공통 실행 경계 선정

[300 §31](300-first-release-scope-selection-proposal.md#31-핵심-목적-행동조건비용결과-분포의-선정안)의 28 목적(I22/R6)·5 H 가중치 및 사회/경제 권고를 재사용. §21/22의 활동비/부분 결과. P0 actor·known refs/args/version/request/receipt, 실제 hidden guard는 P3/P4, P1 실제 경과/활동 배경비 한번, P2/P3 사건/중단, P4 현재 유한 원천·권한/참가/위치·용량/선정 판본 검수. 실제 불성립과 무결성 오류 구분. S/C는 하나의 stage opportunity에서 적격 결과를 정규화해 한 묶음만 선택. 실제 외부 사건/현재 상태와 중복 추첨 금지. 실제 revision/eligible outcome/weight 및 선택 결과/원천/개인 관측·identity를 P7 journal에 결속. 같은 retry/restore는 기존 receipt. 교환 양쪽 참가의 1전경 Job 및 양방향 원자 이전, quota/제안 만료는 기존 실제 시계와 원장. P6 다음 경계 개인 제안만, 신규 경쟁 순환 tie-break는 H 권고이며 기존 §16/17의 fixture를 변경하지 않는다.

**마지막 경과·지속 출력의 충돌 해소 권고:** P1의 이전 확정 구간 trace에 그 분 실제 출력/전지 차감을 결속하고 P5는 그 trace의 적격 개인 관측/수신 전달만. 실제 가동 없음 charge0, 청취자 수와 무관. P2/P3 경계 사건은 이미 실제 경과한 비용을 되돌리지 않고 다음 구간 가동 차단. P4 on/off·교체는 다음 구간부터; 같은 분의 미확정 빛에 의존한 수색 금지. terminal의 새로운 P5/P6 효과/receipt 및 추가 시간 차단(§23), 이미 경과한 P1 charge만 보존. P7 오류는 미확정 trace/charge/시간 함께 rollback. §13의 H P5 비용 fixture는 소급 변경하지 않으며 실제 승인 계약에서는 P1/P5 이중 차감 방지 및 마지막 관측/receipt 인수 필요.

반복 계획은 기존 하위 요청만(최대60분, 수면 별도 최대720), 실제 조건·관측·긴급/terminal 경계에서 중단. hidden 사실/정확 마감 사용, 자동 다른 lot/거래·위험 섭취·갈등 실행 금지. 실제 handler·저장/replay·종료/균형/권리 및 R의 outcome recipe 미인수, U21 유지.

### 24.1 C 교환 바터 명령의 공통 실행 경계 (E2 초안)

초안(2026-12-11, E2). 미승인. `review.barter`는 26개 목적 중 R 물물교환 이행의 실행 계약을 300 §31.4.1에서 받는다. 3분 공동 Job, 마지막 분 양방향 원자 이전, 6분 창에 명목 2건, C에서만, N03 참가 필수, W는 위탁 운반으로만 연결한다. 합의는 대화에서 성립하고 명령은 실행만 한다. 이 절의 P0/P4 검수·예약·원자성·중단 규칙을 그대로 따른다.

## 25. 원인별 상태와 복합 결과 실행 계약

[300 §32](300-first-release-scope-selection-proposal.md#32-부상기능정신관계-및-복합-결과의-선정안) H 프로필을 §21/24와 연결. P1 이전 실제 구간의 생리/적격 episode 회복 및 정신 경과 누계는 한번; P2 실제 사건과 direct damage/episode, P3 사망·현재 기능/권한·강제 중단. 동일 effectId/channel 멱등, 기능 상한과 부담 계수는 최솟값, 회복 단계에서 최초 damage 재적용·건강 환불 금지. P4의 유효 C contact resolution 1개는 현재 실제 guard 및 §31의 eligible weights와 versioned recipe(실제 source/귀착·당사자/기능/대가)를 한 결과로 적용. 동일 자산 동시 이전/손실 금지, 양쪽 별도 추첨 금지. P4 결과가 사망/강제 중단을 만들면 즉시 해당 actor의 이후 P4 완료를 막고 §23 terminal 우선순위 재검수. 그 전 확정된 실제 효과 보존. P5 적격 개인 receipt/관측, §23 terminal 이후 새 전달/정책 금지. 실제 결과의 당사자가 P4에서 직접 인지한 허용 효과는 동일 receipt에 결속, 별도 P5 전역 관측 없음.

정신/관계 delta는 해당 actor가 실제 인지한 evidence/원인과 channel 단위로 중복 금지. P4/P5 실제 개인 근거에 대해 이전 적용/정정과 현재 값을 연결한 후 P6의 private projection/정책에 반영; P6 새 세계 효과/재귀 제안 없음. 약속 due 경계는 그 시각의 유효 이행 뒤 미이행 판정, 외부 장애/미확인/의도적 위반 별개. 회복/기능/관계/정신/복합 결과/원천·receipt·시계·판본은 한 P7 journal에 결속. 시스템 오류는 현재 draft 폐기, 동일 재요청/저장 재생에 기존 결과; 이전 확정 피해/지급 유지. 비임상 보조의 실제 공동 참가/유효 과제 조건만, 임상/아동/동물/상세 치료·위해 미지원. 새 registry/API/상태 저장 기술의 확정 아님. 실제 §21/24 통합·P4/P7의 복합 결과/전체 terminal/long-run/표현 검증 및 선정 승인 전 실행 금지.

## 26. 장기 유한 원천과 계획 실행의 경계

**현행 정정:** [300 §34](300-first-release-scope-selection-proposal.md#34-개인위생-범위-정정과-사전-비축잔류-생존의-선정)의 범위/비축 overlay가 이 절의 일상 위생 필수/장기 수치 가정을 대체한다. 기존 원본은 이력 보존.

[300 §33](300-first-release-scope-selection-proposal.md#33-56일-유한-경제인물-경과행동-밀도의-통합-검산)의 새 H165/67, 초기336/154 및 동일 4배치168/84, 1일 수령5/3(명시 물6 예외), 3인 위생·전지/가방/수건/비누 수량 후보는 기존 §19/21/24 위에 **선택 시 적용할 단일 장기 판본**이다. 소형 H fixture/기존 원본 변경 없음. quota와 배치별 원장·실제 배정/참가/권리/공간·부담/품질을 함께 검수; 도착/할당/개인 실제 수령/사용은 별개. 같은 출처의 손실·예약·이전·소비/잔량·빈 용기 및 actual storage를 한 원장으로 검수. 외부 공급 재생/강제 구조 금지. 실제 부상/가동/위생·동시 NPC 행동·저장/자리·권리와 exact route는 결속 전 실행 금지. 수면 전 명시 계획 후보와 반복 템플릿은 known lot/분량/순서/조건에 대해 사전 동의한 60분 이하 기존 실행 묶음의 연속(수면 최대720 별도), 각 stage/개인 관측·guard·비용/원천·중단/결과 P7 보존. 새 위험/관측·조건 불성립/필요한 새 선택에서 멈추며 hidden/다른 lot 자동 대체·거래/강압/위험 섭취·마감 추론 금지. 단일 세계시계·NPC P6 다음 경계, terminal P3/P4/P7 유지. 독립 검산기는 실제 engine 통합/운반/자율·서비스/사용성 증거 아님. B/T/P 실제 인수와 U21 유지.

## 27. 개인위생 제외와 잔류 원천 실행 경계

[300 §34](300-first-release-scope-selection-proposal.md#34-개인위생-범위-정정과-사전-비축잔류-생존의-선정)를 현행 우선 계약으로 둔다. 손 위생/손 말리기 독립 목적을 I에서 제외(26 목적 I20/R6), 개인 청결/위생 task의 일일 필요·피해/시간/자동 소모·NPC 필수 행동 없음. 환경/시설 위생과 실제 오염/질병·의복 상태/특수 상황은 별도 승인된 Event/Asset/Actor 상태의 조건부 효과. 기존 §11/12/21/26의 연구 위생 fixture와 source는 이력 보존, 실행 패키지 필수 의존 아님.

RunBinding/InitialManifest의 위기 이전 유한 source로 개인/가구/피난처 저장분을 결속. P0에 알려진 storage/lot·요청량·행동 판본, P4 실제 소유/접근·적격/공간/부담과 이전/섭취를 검수. 원래 개인 소지·구매·공동 stock·타인/시설·외부 공급을 각각 한 원천으로 보존. 준비 포인트/집 stock 별개, 거처 비축의 격자/저장 공간과 가방 구분. NPC는 own projection/현재 필요·권한에서 같은 행동을 선택, 거처가 같아도 재고 복제 없음. 실제 공급·배급/탐색/채집/라디오/외출은 성공 필수 predicate 아님. 동일 시간에서 실제 세계 사건/자율 행동·기능/품질/환경 진행. 잔류 계획은 §24/26의 명시 목적·최대60분 chunk, 수면 별도, 새 관측/위험/원천 부족·선택에 중단, 숨은 미래 정보/재고 자동 대체 없음. §23 권위 종료 유지, 임의 강제 원정/비축 삭제 금지. 독립 80640분 비교는 실제 통합/지리/권리/운반/저장/자율/사용성 증거 아님. U21 유지.

## 28. 선정 콘텐츠와 초기 원천의 입장 계약

[300 §35](300-first-release-scope-selection-proposal.md#35-기존-443개-콘텐츠의-전수-선정-및-초기-배정-계약)·[291 §6.5](291-current-data-specification.md#65-전수-콘텐츠-선정과-초기-배정-필수값)의 443 scope overlay 및 기존20/추가14 H 구성. 같은 typed definition이라도 실제 approved exact profile/lot/권한·호환·기능/행동 및 region/manifest 판본이 결속된 경우만 실행. RunFactory는 개인/가구/공동/상업/외부 source의 유한 예산을 먼저 작성하고 비복원/제약 배정 후 freeze. 미등록 음료/미선정 식량·조리/냉장/임상·차량/환경은 실제 handler/필수값 승인 전 차단. 초기 비축과 준비 구매/외부 공급·공동 이용은 독립 source/ledger; 실제 소유·위치/접근 및 공간/개인 부담 guard, 같은 가구/시설/지도 복제 없음. 기존 §22 부분 섭취 exact q 및 actual hazard/품질·개봉 이력, 용기 확장 shape 검수, 실제 source/lot·빈 용기 보존. §35 배급 물리량/열량 상한은 동일 의미 서비스 후보, 특정 포장 개수에 일괄 적용/집 stock에 적용 금지. 모든 기존 승인 false, 443 ID·U21, 실제 B04/B05/P3 및 권리·지리/실행 검증 별도.

## 29. 가정 식품과 목적 행동 정산

[300 §36](300-first-release-scope-selection-proposal.md#36-가정-식품냉장조리와-조작-추상화-정렬)·229/U236 우선. U210-T01 개봉 단계/시간/마모 연구는 현행 실행·지원·인수에서 제외. A26의 통상 개폐·인출은 섭취/이전/사용에 흡수, 실제 정확 도구·접근 장애/권리 및 의미 있는 봉인 이력만 guard/effect. P1 실제 경과의 site_electric allocation/출력과 해당 lot 품질을 한번 정산, P2 이후 구간 변경·P5 관측·P7 원자 commit/terminal 유지. 조리 조건부 U207-A09는 한 목적 duration, 실제 원료/물/연료와 같은 미완료 lot·시간/결과, 중단/재개 비용 및 멱등성. 별도 미세 단계/조작 엔진 금지. 실제 지원/원천/권리·정적 입장 승인 전 실행 금지, U21 유지.

## 30. 실제 선정 패키지와 거처 저장 입장 계약

[300 §37](300-first-release-scope-selection-proposal.md#37-실제-지원-후보초기-비축환경지역-입장-선정) 및 291 §6.7. 기존 46 정의 연결의 지원 수준과 actual 입장은 분리: 16 I/1 선택 준비/19 R 검토/10 조건부. 실제 최초 상태는 fixed region/history/seed/version + exact 지원 구성/실제 source·lot/인물·공간/권리·배정·필요한 환경/서비스와 결속. 미등록 음료/미승인 조건부/미확보 지리·권리/필수값은 actual admission 차단. 적격 거처의 대형 저장 구획은 실제 질량과 선정한 유한 storage points(가상 packed footprint 단위) 후보로 검수; 배낭/작은 용기 실제 격자·인물 부담 별도, 개별 선반/개폐 마이크로 상태 없음. 같은 source/owner/parent/lot, actual accessible and eligible 조건의 §22 목적 직접 섭취/부분 q, 다른 위치의 실제 이전만 별도. 동일 거처의 반복 방문·계절 변화·저장복원으로 source/빈 몸체·권리/품질 리셋 금지. 6축/4 local 환경의 명시 구간·원인/대상과 단일 P1~P7, 실제 환경/전원·품질·권리 변경 및 개인 관측, 미작성은 중립 아님. 외부 이동·배급/기기 사용과 개인 종료는 독립. 기존 229/§34/36의 미세 조작·위생 제외 우선. 실제 OSM 및 rights/제품·DB/actual engine 입장 및 승인 미완, U21 유지.

## 31. 제품 런타임·기술 스택 선정

2026-12-08 · 기준 `70a761e82eeb2eb9395066cc2266cd115f485e56` · [선정 장부](research-data/current-product-technology-stack-selection-v0.1-2026-12-08.json). 묶음4의 H 작업 선정안. 120의 14권위 객체/8phase/9상태/15 legacy 명령/6interface/13회귀 및 최신 §24~30·291의 33객체/289필드와 U21를 유지한다. 패키지 설치·제품 구현·실제 회귀/성능 검증 및 사용자 승인 아님.

### 31.1 기존 소스 대조와 기술 선택

기준 tree의 `package.json`에 dependencies/devDependencies 없음. `src/simulation/core.mjs`/contracts/termination 3개 ESM module, `prototype/app.mjs`에서 core 직접 import 및 localStorage, `prototype/server.mjs`는 node:http. 기존 CI는 Ubuntu Node22·Playwright1.56.1 브라우저 검사. 현재 코어는 legacy oracle 및 검증된 로직의 재사용 후보이며 최신 120/TDD/선정 manifest 구현 완료 아님. 브라우저 직접 권위·localStorage·개발 HTTP server를 제품 구조에 복제하지 않는다.

| 후보 | 현행 선택 |
|---|---|
| Electron | **1차 선정 권고**. 동일 Chromium 계열 렌더러·Node authority/IPC로 JS Core 및 DOM/CSS 설계 재사용. 메모리/설치 크기·보안 업데이트 비용은 단점. |
| Tauri | 보류 대안. OS WebView/Rust host로 배포 크기 절감 가능하나 별도 backend/Node sidecar 또는 이식·양 OS 렌더 차이 비용. 측정 결과 Electron 예산 실패 시 비교. |
| Godot | 보류. 2D 엔진 기능 강점, 공식 GDScript/C#/C/C++로 JS domain/DOM을 그대로 실행하려면 별도 연결 또는 이식. 실시간 공간/애니메이션 요구가 중요해질 때만. |
| 웹/PWA | 기존 시제품·테스트 경로 보존. 브라우저 저장과 웹 호스팅을 제품 영속 저장·오프라인 데스크톱의 증거로 쓰지 않는다. |

공식 근거: [Electron process](https://www.electronjs.org/docs/latest/tutorial/process-model), [Tauri](https://v2.tauri.app/concept/architecture/), [Godot 언어](https://docs.godotengine.org/en/stable/getting_started/step_by_step/scripting_languages.html). 정성적 프로젝트 적합성 비교이며 실제 벤치마크 아님.

| 영역 | 선정 권고 및 경계 |
|---|---|
| Core | ESM JS 유지 + 새 경계/모델부터 strict TypeScript, discriminated union/실행 시 입력 검증. 기존 core 전체 기계적 이식 금지. |
| UI | React/TS + 기존 CSS token·10+4 화면 책임/63 component, actorView/receipt만. Redux 등 전역 정본 복제·Next 서버 도입 없음. |
| build | npm lockfile/npm ci, standalone Vite renderer, tsc typecheck/main·utility 컴파일. sandbox preload의 제한된 CJS bridge. Forge Vite plugin은 [공식 문서](https://www.electronforge.io/config/plugins/vite)에서 experimental로 표시되어 필수 의존 제외. |
| 저장 | SQLite + `node:sqlite` 우선 검증, adapter로 격리; 실제 embedded Node에서 실패 시 호환 SQLite driver만 별도 선정. ORM/서버 DB 불필요. |
| 지도 | Leaflet stable + local GeoJSON/Canvas/SVG, Python 기반 오프라인 OSM/GIS 전처리. MapLibre GL JS는 규모 병목의 조건부 대안. |
| 에셋/음향 | PNG/SVG/TTF, PCM16 WAV 첫 출력 후보. 장음 HTML Audio, 짧은 cue Web Audio. 실제 loop/codec/메모리 검수 후 변경. |
| 테스트 | 기존 Node test runner/Playwright 보존, selected X01~13 및 desktop smoke/실기기. Playwright Electron 지원은 [experimental](https://playwright.dev/docs/api/class-electron)이며 단독 인수 근거 아님. |
| 배포 | Electron Forge, native OS별 package·GitHub Actions, actual maker/스토어/서명은 묶음5. |
| LLM | 287 llama.cpp 별도 조건부 local side process. 작성형 기본 완결, 모델 기본 번들/인터넷/결과 권위 없음. |

[Node24 sqlite 문서](https://nodejs.org/docs/latest-v24.x/api/sqlite.html)는 24.15+의 `node:sqlite`를 release candidate(1.2)로 표시한다. Electron 내장 Node/SQLite의 실제 module import/backup/API·아키텍처와 DB failure suite 성공 전 binding 고정하지 않는다. 정확한 제품 dependency/build/OS 판본은 사용자 승인 후 첫 구현에서 pin; [Electron 지원 정책](https://www.electronjs.org/docs/latest/tutorial/electron-timelines)의 최신 3 stable major 범위 및 보안 갱신을 고려하되 현재 최신 버전 문자열을 장기 고정하지 않는다. 실제 설치0.

### 31.2 단일 권위 실행 구조

`renderer (React)` → `sandbox preload/contextBridge` → `main IPC/lifecycle` → `utilityProcess (Node WorldCoordinator + SQLite single writer)`. 응답은 commit된 receipt/actorView만 역방향. Electron [utilityProcess](https://www.electronjs.org/docs/latest/api/utility-process)와 [security](https://www.electronjs.org/docs/latest/tutorial/security) 근거. React는 편집 중 draft/선택/줌/설정만 소유하며 월드, DB, 숨은 raw map/원장, 임의 FS/SQL/LLM 권위 없음. Main은 lifecycle·single instance·IPC sender 검사·요청 allowlist·오류 연결. renderer nodeIntegration=false/contextIsolation=true/sandbox=true, local trusted app content/CSP, 원격 navigation·새 window·임의 IPC/file/shell 차단. utility는 main을 통해 단일 직렬 요청을 수락하며 renderer 직접 연결/임의 command 금지. 외부 HTTP 서비스/로컬 서버/멀티플레이/실시간 tick 불필요.

WorldCoordinator의 정수분/원천/phase·terminal/partial 결과·NPC/관측은 기존 선정 계약을 따르고 UI 프레임/OS wall clock을 세계 경과로 사용하지 않는다. PRNG domain/seed·안정 ID·정수 단위와 정확 판본으로 replay하고 표시 난수·LLM과 분리. 요청 ID+정규 payload fingerprint로 재시도/충돌 판단, durable commit 후 ack. 오류 시 해당 미확정 단위만 rollback하고 이전 비용/commit 보존. 로컬 기기 소유자가 DB를 분석하는 것을 방지하는 anti-cheat/보안 보증은 아니다.

### 31.3 저장·복구·배포와 판본

하나의 writable SQLite 파일(`app.getPath('userData')` 기준 실제 경로 검수)과 읽기 전용 선정 catalogue/region/asset package를 분리. DB 내부 논리 구역은 binding/schema, active snapshot/pending events/request receipts, journal/checkpoint, terminal/debrief source, 최소 profile claim, 비권위 UI 설정. 33 객체의 물리 테이블 수/DDL은 아직 작성하지 않는다. 동일 DB transaction에서 world+clock+journal+receipt+필요 checkpoint와 해당 논리 경계에 속하는 terminal/승인된 멱등 claim을 함께 처리. 별개 claim은 기존 terminal/정책 key로 중복 방지. 과거 run의 원인/힌트·개체/지식·관계/LLM cache를 새 회차로 이월하지 않음.

초기 H 선택: SQLite `journal_mode=DELETE`, `synchronous=FULL`, `foreign_keys=ON`, `BEGIN IMMEDIATE` / parameterized statements / COMMIT 또는 rollback. 단일 writer로 WAL·다중 DB·완전 event sourcing 선행 불필요. 실제 filesystem/power-loss 한계는 [SQLite atomic commit](https://www.sqlite.org/atomiccommit.html) 근거. SQLite backup API 또는 닫힌 DB의 일관된 backup/복구·integrity 검사. 열린 DB의 main 파일만 복제 금지. 저장 실패→성공 출력/분 진행 금지, 프로세스 종료 전후/COMMIT 직후 ack 손실/중복·디스크 부족·DB 손상/판본 불일치 시험. `core-save-v0.2` 원본 유지·암묵 migration 금지; 새 SaveEnvelope/contract와 exact binding/hash, old DB backup 및 opt-in migration, 실패 원본 보존. 수동 설치/스토어 갱신 권고, 실행 중 강제 갱신이나 active transaction 도중 교체 금지. 구 판본 package와 active run이 호환되지 않으면 명시 복구/보존, 무단 reset/새 세계 생성 금지.

### 31.4 오프라인 지도·에셋·음향

[Leaflet](https://leafletjs.com/reference.html) 공식 문서의 stable 1.9.4 경로/GeoJSON, SVG/Canvas 기능을 근거로 **첫 고정 생활권은 Leaflet**. 현재 메인 문서는 2.0 beta를 표시하므로 prerelease를 선택하지 않는다. 지역 compiler는 실제 OSM 원천/권리/품질을 검수한 220/221 계약으로 승인 package 생성, 지도 표시용 WGS84 geometry 및 domain 접근/연결 graph 분리. utility는 인물이 보유한 지리/관측/전언에 맞는 sanitized view만 제공. unknown/current/stale와 실제 연결/경로/통행 분리, 확대나 지리 검색이 숨은 상태를 공개하거나 시계를 진행하지 않음. 온라인 tile/API, CDN, GPS 추적, 실제 재고/인물 추론 없음. Canvas/SVG·접근 가능한 목적지/경로 목록 fallback; 규모·성능 때문에 필요할 때만 [MapLibre](https://maplibre.org/maplibre-gl-js/docs/API/classes/GeoJSONSource/)로 비교. #9 실제 원천 취득/권리 blocker 유지.

§12 과거 63PNG/19 item에서 §23~24의 위생 제외 61/17을 빼 재계산: 기본 전체 41,237,504 bytes, 조건부 포함 50,318,336; 활성 15,801,344, 장면 전환 24,095,744, 조건부 구급 포함 전환 24,882,176. 기존 단일 RGBA8 복사본 32MiB active transition/64MiB all 원장 안에 든다. **전체 renderer/CPU/GPU/RAM/압축 용량 아님.** 한글 TTF·지도·엔진/복사본 별도. 음악/환경의 48kHz PCM16 WAV payload 42,366,720 bytes, 11역할 전량 float32 decode 84,733,440 bytes. HTML Audio 긴 loop/short Web Audio cue, 최대5 voice 원칙, 8MiB streaming 산술은 실제 HTML Audio decoder buffer 보증 아님. seam·중복 cue·mute·메모리 측정 후 Ogg 등 압축 후보 비교. 실제 음향은 S3/권리 승인 전 무음 baseline. 승인된 runtime dependency closure만 동봉, XCF/AUP3/생성 도구·개발 server/LLM 기본 제외.

### 31.5 최소 환경·검증·인수 계획

첫 native 검증 표적 Windows 11 x64와 macOS arm64. Intel Mac/Windows ARM64는 별도 검수·지원 비용에 따라 채택. 최소 OS 판본은 선정 Electron 지원·OS 보안 정책·실제 시험 뒤 동결; 두 OS 사용자 결정 유지. 다음은 **H 측정 목표, 출시 최소사양 아님**: RAM 8GiB/논리 CPU4/1280×720 논리 content area/작업 여유 저장 2GiB. 기존 1440×900·1920×1080 및 확대도 검수. 전체 프로세스 tree RSS idle ≤512MiB/peak ≤1024MiB, 일반 행동 receipt p95 ≤150ms, 긴 턴 p95 ≤2s, cold start p95 ≤5s, map pan/zoom 30fps 목표. 앱·지도·메모리/실제 최소 OS/CPU/GPU·실측값 null. 샘플/규모/측정 단위 pin, GPU/공유 메모리 따로 기록. 긴 작업 취소/중단은 기존 허용 경계에서만, UI progress로 hidden deadline 유출 금지. 미달 시 먼저 profile 및 병목 최적화; 실제 증거로만 runtime 대안 재검토.

기존 X01~13 전수 매핑: legacy oracle, 동일 seed/요청·복원 trace(Windows/macOS SHA256 동일성), 타임라인/terminal/부분 결과, resource conservation·중복 요청·저장/복구 fault injection, NPC/known projection·map/LOD, finite economy/claim, 선택형 LLM. 기존 T01~10 및 R10/V 실제 인수 게이트 그대로. CI는 현재 Node22/브라우저 prototype 검사 유지, 제품 스택 승인 후 npm lock/정확 runtime/version/CI pin 및 Windows/macOS package matrix, packaged offline/no-network smoke·실제 device IME/Narrator/VoiceOver/확대/지도/음향·성능. [Forge](https://www.electronforge.io/) maker/native signing과 [OS 서명](https://www.electronjs.org/docs/latest/tutorial/code-signing)은 묶음5에서 결정; unsigned 배포 보안 우회 권장하지 않음.

이번 24/24 정적 소스/JSON·ID·산술 확인. 실제 npm test/Playwright, Electron/SQLite/React/Leaflet 설치·실행·DDL·패키징·기기 측정/권리 인수0. 정확 판본/최종 요구 사양/실제 비용은 미완. U21/S3/제품 승인 유지. 다음 묶음5 출시·비용·운영(스토어·서명/설치·지원 OS/arch·가격·현금 상한·배포 권리/업데이트).

## 32. RC2 수치 결속 및 합성 환경 fixture

[RC2 정적 값 패키지](research-data/current-selected-static-design-package-v0.1-2026-12-08.json)에 WAR-KR-01 v0.2의 56일/6 anchors·미래 마감 비공개·종료 유형, FI-SURVIVAL-A의 시작값/10080q·활동/섭취·온열/건강·개인부담·검색/갈등 가중치·NPC 임계·4P/2P·최신 배급5/3(예외6), 20+6 목적의 작성값을 결속했다. 실제 outcome recipe/guard 없는 갈등 활성 금지. 신규 H 합성 6/4축 fixture는 0~360분 neutral outdoor, 이후 cold outdoor, 가상 일광 08~17시, 박명 07~08/17~18시의 독립 비교값으로 실제 지역 날씨/일출·일몰·제품 시즌 값을 대신하지 않는다. 실제 4계절 profile 및 지역 사건 target/분포는 미완. 위생·미세 개폐 제외와 유한 공급 선택 유지. 제품 실행0, U21 유지. **결속 D2-A (2026-12-11):** P0 아이템 효과 정의 오버레이([P0-ITEM-EFFECT-DEFINITIONS-2026-12-11](research-data/p0-item-effect-definitions-v0.1-2026-12-11.json))가 승인돼 RC2 36개 구성에 결속됐다. 결속은 오버레이의 approval 기록과 [03 결정 D2-A](03-decisions-and-open-questions.md)로 하며, 2026-12-08 RC2 정적 패키지 파일 자체는 무결성 감사 guard 때문에 바이트 동일을 유지한다. 가정 7건(legacy N_internal)은 승인된 가정으로 남아 이후 검증이 필요하다. 런타임 구현·실행 승인은 아니다. **물리 이관 E1-A (2026-12-11):** P0 아이템 효과 중 비소비 효과 19개가 p2 초안의 `draft.actualEffect`에 이관됐다. 2026-12-08 RC2 정적 패키지는 무결성 감사 guard 때문에 이관하지 않았다. **E1F-PD1=C·PD2=C (2026-12-12):** 이 이관값(p2 초안 RC2 36개 아이템 효과)에 대해 승인·실행·개발 승인과 런타임 구현 승인이 부여됐다. 인구 장부 `finalAuthoringBindings.e1fPd1Pd2Approval`, p2 초안 `e1Followups20261211.resolutions`, [03 결정 E1F-PD1=C·E1F-PD2=C](03-decisions-and-open-questions.md)에 기록했다. 장부 플래그 자체는 무결성 감사 guard 때문에 뒤집지 않았다. 실행 검증은 여전히 필요하다.

## 33. RC3 초기 배정과 기능 적격의 결속 표본

[INITIAL-BINDING-RC3](research-data/current-initial-world-binding-fixture-v0.1-2026-12-08.json)에서 실제 OSM과 독립된 가상 이름공간에 3인·H/C/G/R 구역·39 source/40 body·명시 owner/placement/lot/charge·fit/slot을 연결. RC2의 0분 상태, 각 actor 고유 지식·정상 기능3/3·긴장10/지속0·관계 기본0, 비어 있는 접수/원장, portable cell별120quanta/기기 off, 1인 휴식 자리2. 기본 H 접근 P/NA·G 접근 NB, C/R 권한 미부여. C 기부 기본 미운영, NB 실제 위임/참가의 별도 성공 variant만; G 보고는 주장, 물자/경로 사실 아님. 소형 synthetic H-G 작업량12를 재사용하고 G-C/H-R 각8은 새 검증용 가상 값; 일반4/분·제한3/분(최신3/4)으로 이전 제한2를 제품 수치로 재사용하지 않음. 실제 좌표/경로/물리 거리·알려짐은 증거가 없으며 초기 자동 공개 금지. 별도 단독 비축 fixture와 core를 중복 합산하지 않음. 실제 실행/시간·저장·권리·전체 생존은 미검증, U21 유지.

## 34. RC4 사건·행동 입력 결속

**RC4 사건/행동 결속 (2026-12-08):** [구조화 계약](research-data/current-action-event-binding-review-v0.1-2026-12-08.json)·[300 §46](300-first-release-scope-selection-proposal.md#46-사건행동-실행-입력과-정적-적재-검증) 우선. 51 사건/26 목적, A16의 대상 연결·조건부·미작성, 실제 없는 서비스/원천/경로 입장 거절. RC2/RC3와 원본 승인/범위 유지. 별도 연구용 정적 적재 검사 제공; 실제 실행 및 제품 승인과 분리. U21 유지.

**선정 계절·시작 저작값(미승인):** [300 §48](300-first-release-scope-selection-proposal.md#48-선정-환경초기-지식의-실제-저작값-및-외부-원본-인계) · [작성값 장부](research-data/selected-season-and-start-authoring-2026-12-08.json). 4계절/8 correlated block의 가상 값, 정상 시작의 명시 관측/접근 규칙, A16 지원 처분. 실제 지역·원천/권리 및 선정 입력 결속·승인 미완. RC3 negative 보존, 일반 조사/새 RC 없음. U21 유지.

**상세 역사 작성안 v0.3 (2026-12-08):** [149 §8](149-single-war-logical-history-study.md#8-상세-창작-민간-역사-v03-작성안-2026-12-08) · [연표/상태/공식 안내 JSON](research-data/war-kr-01-detailed-civil-history-v0.3-2026-12-08.json). 6 원본 앵커+20 민생 보조 이정표, 6 국면, 26 안내문, 12 국가 축 초기값/전후 상태. 동일 판본 고정·지역 효과 별도·미래 마감 비공개. 기존 v0.2 연구 표본과 실제 승인 분리. #19 D-A/B 상세 설계 진행, U21 유지.

**국지 사건 상세 설계(미승인):** [152 §6](152-world-event-generation-and-research-closure-study.md#6-국지-민간-사건-상세-규칙-작성안-2026-12-08) · [51 사건 규칙/게임 가중치/지속/잔류·복구 장부](research-data/detailed-civilian-event-rules-v0.1-2026-12-08.json). 8 슬롯, 2 민간 그룹/12 primary 유형, 60/30/10 심도, 명시 none·지원 없는 대상의 질량 보존, 6 환경 파생/8 context/8 실제 actor 결과 및 조건 전이. 실제 군사 위험 모델 아님. 8 복합 계약, 조건부 유한 구호 계획. 실제 fictional target/recipe/권리·승인 및 전체 실행 전. 기존 U21/P2-E/P3 유지.

**복구 상세:** [152 §6.4](152-world-event-generation-and-research-closure-study.md#64-일시적-사건의-복구-분포와-별도-검산)의 계획된 검토와 실제 해제 분리. 1R/2R/지속의 선택을 판본/episode에 결속하고 실패/저장/재조회로 재추첨하지 않음. P2 실제 대상·권위/원천 확인, 별도 지속 원인·손실 유지. U21 유지.

**지역 민생·사회경제 상세 작성안(미승인, 2026-12-08):** [96 §9 지역 민생 상세](96-long-term-social-economy-and-finite-resource-survey.md) · [구조화 장부](research-data/local-civil-society-transition-rules-v0.1-2026-12-08.json). 26 고정 사실의 방침/지역 효과 분리, 7 독립 상태축, 기존 31 관련 사건/effect 참조, 실제 운영자·권한·시간창·의존 capacity 및 원인 min, 유한 물자/인계·공적 도움/협력·정보의 독립 상태. I 기부/배급, R 물물교환, 현금/자동 가격 보류; 단일 붕괴 게이지·일괄 적대화/공급 생성 없음. 33/33 정적 JS 대조, 실제 지역/운영자/권한/원천/실행·56일 플레이 및 승인 미완. U21 유지.

P2~P7 기존 coordinator와 cause·stock/rights·Knowledge 소유권 유지. read-only 상태 파생과 실제 제공 commit을 분리; 운영창 reset은 capacity 사용량만, 재고·batch quota는 별도. P4/P5 이중 이전 금지.

**지역 인구·NPC 장기 행동 상세 작성안(미승인, 2026-12-08):** [118 §7](118-population-lod-aggregation-and-identity-study.md#7-지역-인구-편성개별-npc-및-배경-생활의-상세-설계-2026-12-08) · [구조화 장부](research-data/local-population-npc-lifecycle-rules-v0.1-2026-12-08.json). 기존 RC3 3인 유지, 별도 13/25/45인 밀도 비교(25=1 P+8 개별 NPC+16 익명 기준 권고), 8 역할/동기·5 가구/4 cohort 유한 source, 1회 ID 식별/실제 개인·배경 시계/재고 분리. 최신 FI-SURVIVAL-A 유지, 별도 360분 익명 필요·소비 proxy와 56일 산술(실제 physiology/사망/terminal/게임 실행 아님), 43/43 검산. 실제 지역·인구 규모·배경 기능 채택/인물/자리/원천/권한/fit·품질·관측·실행 및 사람/기기 인수 미완. U21 유지.

기존 P0~P7·private projection/Actor/Cohort/ResourceLedger 권위. 360분 due aggregate 후보는 미승인; 실제 terminal·동시 사건/원천 경쟁·승격/정확한 physiology·저장/replay/CPU 검증 전 실행 금지.

**지역 물자·소진·유통·가치 상세 작성안(미승인, 2026-12-08):** [50 후속](50-item-distribution-medical-and-supply-study.md) · [구조화 장부](research-data/local-stock-distribution-and-value-rules-v0.1-2026-12-08.json). 기존 25인 개인/가구·cohort 18원천 유지, 16 exact 구성·4 가상 역할의 독립 초기 물량/3 배타 profile, reference site 물170.4L/105000 game kcal/421몸체, 4×56일 유한 인계/품질·가치/교환 비교, 77/77 검산. 실제 지리 재고 추정/자동 생성·가격 없음. 실제 배정/형상·권리/품질·기능/지원 선택·승인 및 장기 플레이 검증 미완. U21 유지.

기존 P1~P7·AssetRepository/Lot/ResourceLedger, 단일 실제 인계, 품질/전력과 소유·관측 분리. 조회/재시도·복구·날짜에 의한 refill 없음. 실제 engine/형상/동시성 검수 전 미실행.

**정보 상세 결속(미승인, 2026-12-08):** [44 후속](44-communications-radio-and-rumor-study.md#2026-12-08-후속--고정-역사와-지역-생활에-연결한-정보-상세-설계) · [정보 장부](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). 26 원문/112 예정창은 content 입력이며 송신·수신/세계 효과가 아니다. §24 P1의 실제 이전 구간 출력·2quanta/분을 한 번, P5 개인 수신만; P4 전환은 다음 구간. on1+listen4+off1은 경과6/가동5/10quanta. 끄기는 추가 전력을 요구하지 않고 마지막 차감 뒤 잔0에도 권한·기기 적격 시 off 확정 가능한 H 전제. 무신호/수신자0에도 실제 기기 소비, terminal 새 P5/P6없음과 마지막 P1비용 보존. 실제 handler/저장 검증 전.

같은 report/revision의 실제 수신 조각과 개인이 알게 된 출처 관계만 조합; hidden 계보/진위/재고 변경은 actor projection·revision·semantic evidence token에 사용하지 않는다. 실제 receipt와 의미 있는 새 근거를 분리해 재방송/순환 전달의 자동 행동 재시도를 억제한다. 자기 정정은 실제 이전 발화자와 동일인 guard, 정정 수신 순서로 원문을 덮지 않음. P4 직접 근거/P5 중복0·P6 다음 제안·P7 원자성과 동일 요청 멱등 유지. 27/27 원문/편성/산술·선언 필드 검산, 8 수신·정정/비누출 장면은 미실행. 신규 엔진/배경 LLM/채널 handler 없음, U21 유지.

**복수 방송·기기·수신 장애 상세(미승인, 2026-12-08):** [44 추가](44-communications-radio-and-rumor-study.md#2026-12-08-추가--복수-방송-채널과-수신-장애) · [275 §10](275-r10-desktop-communications-information-detailed-design.md#10-복수-채널수신-불량과-공통-기기-패널-상세-2026-12-08) · [정보 장부 확장](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). review.radio의 set/listen/off와 조건부 seek를 H typed refinement로 작성하며 RC4 원본 args/handler는 변경하지 않는다. 꺼진 기기의 채널 지정·켜기는 1분이다. 켜진 기기의 채널 전환 1분은 이전 채널·2quanta의 trace를 보존한 뒤 다음 구간부터 적용한다. 조작자는 전환 중 겸청할 수 없으며, 다른 적격 NPC의 이전 채널 수신은 별도로 판단한다. 같은 기기의 동시 설정은 권한/revision과 안정된 순서로 검수한다. P1 출력·전력, P2 지속 조건 변경, P3 현재 참여 불가의 즉시 차단, P4 설정, P5 개인 수신, P6 다음 경계의 제안, P7 원자성을 유지한다.

한 기기는 한 채널을 선택하고 한 인물은 한 기기에 주의를 둔다는 H 범위다. 실제 source/채널/zone의 제한은 최솟값을 택한 뒤 전달 mask를 한 번 적용한다(2분 기준 명목 기회 2개 → 2/1/0개). phase는 네 예정창마다 0·1·1·0으로 고정한다. 조회·턴 분할·저장 재개로 재추첨하지 않는다. 복구는 정확한 원인만 해제하며 미수신 내용을 소급 복원하지 않는다. 기존 SVC.communication_interruption의 tier1=1/2, tier2/3=0과 180/720/2880분 검토를 보존한다. 추가 정적·산술 검산은 26/26이다. 실제 handler·통신·동시성·terminal·저장·UI 검증은 별도이며 U21을 유지한다.

**초기 정보 접근·부분 인수 상세(미승인, 2026-12-08):** [44 초기 정보](44-communications-radio-and-rumor-study.md#2026-12-08-추가--초기-정보-접근과-편집-인수의-실제-범위) · [118 §8](118-population-lod-aggregation-and-identity-study.md#8-개인별-초기-채널-지식과-공용-수신기-접근-2026-12-08) · [정보 장부 확장](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). informationAccessRevision의 인수 envelope는 실제 받은 fragment payload·known metadata·공개 범위·판본/알려진 계보·P7 commit 참조로 제한한다. 내부 claim ID로 원문 전체를 복원하지 않는다. 예정 프레임 시작 t의 성공한 P7 불변 상태에 입력을 고정하고 기존 서비스 편성의 순수 선택을 향후 [t,t+1)부터 적용한다. P1의 이전 [t-1,t)는 변경하지 않는다. t P4/P5 인수는 동일 확정 snapshot에 포함될 때만 향후 프레임에 사용하며, 미확정 자료·P6 제안·송출 계획 자체는 인수 근거가 아니다. 새 phase나 NPC 작업의 0분 실행은 없다.

한 2분 프레임 중 재선정하지 않고 실제 출력의 전원·권한·P3 참여·terminal 검수는 유지한다. C의 60/62 다음은 1500/1502이며 64분에 방송을 만들지 않는다. 소개/본문 슬롯별 disclosure만 후속 개인 receipt에 포함한다. 기존 contact의 질문·답변은 각각 1분, 새 기록 읽기 2분, 수색 5분, 이미 받은 기록 조회 0분을 유지한다. 25/25는 문서 입력·원천·배정·부분 인용·예정 프레임의 정적 대조다. 실제 handler·동시성·원자성·저장·UI 실행은 검증하지 않았으며 U21을 유지한다.

**정보 반응·재시도·관계 정정 상세(미승인, 2026-12-08):** [283 §7](283-r10-npc-templates-and-intent-first-dialogue.md#7-정보-갱신과-npc-제안진행-작업의-구별-2026-12-08) · [284 §12](284-r10-dialogue-intent-action-response-mapping.md#12-소식정정-수신-뒤의-반응과-판단-연결-2026-12-08) · [정보 장부 확장](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). 정확 request 멱등 identity, 공개 인수 역할로 묶은 자동 시도 family, 관련 개인 근거, 필요 우선순위 입력을 구별한다. 원시 receipt/수신 시각/현재 시각·매분 need 증가/전역 revision을 자동 재시도 근거로 사용하지 않는다. 알려진 정확 시간창의 발생 회차·경계와 실제 새 수량/권한/자기 용량 근거는 관련 목적에서만 재검토한다. 마지막 실패 slice의 최신 개인 근거를 기준으로 하며 앞선 확정 부분 소비를 실패 후 새 근거로 재사용하지 않는다.

P4/P5의 개인 draft → P6 적격 idle 제안 최대1 → P7 결과/기억/반복 억제/queue의 원자 확정 → 다음 P0의 공개 입력/유효시간 검수 → 실제 P3/P4 guard 순서를 유지한다. 같은 경계 즉시 실행과 숨은 guard의 P0 누출은 없다. 진행 Job의 통상 유지·기존 겸청 조건·현재 P3 차단을 보존한다. 방향 정보 기대는 기준값+현재 적격 근거별 기여를 합산한 후[-10,10] 제한하며, 같은 key/revision 상충은 무결성 오류다. 근거 revision은 실제 개인 확인에만 연결하고 단순 정정 수신은0이다. 20/20은 정적 참조·격리 산술이며 실제 정책/시계/관계 저장·동시성 인수는 별도다. U21 유지.


## 35. 선정 출시 설계의 권위·행동·시간 결속 (2026-12-08)

[완료 장부](research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision은 현행 설계 선택이다. 이전 RC1~4의 3인·합성 지도 fixture는 독립 검증 이력으로 유지하며 실제 출시 데이터와 합산하지 않는다. 이 절은 제품 구현이나 개발 동결 해제를 뜻하지 않는다.

### 35.1. 25명과 단일 시계

[인구 확장](research-data/local-population-npc-lifecycle-rules-v0.1-2026-12-08.json)의 finalAuthoringBindings에 있는 25명 전원이 같은 FI-SURVIVAL-A 생리·기능·행동·종료 규칙을 사용한다. B1.1~B4.4는 실제 개별 인물이고 B1~B4는 초기 공동 보관·표시 그룹이다. 과거 360분 익명 집계 모델은 선정하지 않는다. 이름을 알게 되는 것은 기존 ID의 지식 공개이며 인물·의복·물품·관계·필요량의 생성/초기화가 아니다.

P0 공개 입력 → P1 이전 실제 구간 정산 → P2 세계 사건 → P3 현재 참여/종료 → P4 행동/관측 → P5 적격 개인 수신 → P6 다음 제안 1개 → P7 원자 확정 순서를 유지한다. 같은 경계의 P4/P5에서 얻은 자신의 draft는 P6에 사용할 수 있으나 현재 P4로 소급하지 않는다. 다음 제안은 P7 이후 다음 P0에서 공개 검수하고 실제 P3/P4에서 권위 조건을 확인한다. P7 실패는 미확정 상태·기억·관계·실패 근거·queue 전체를 되돌린다. 실제로 경과한 이전 비용은 종료로 환불하지 않는다.

### 35.2. 필요 선택과 역할 수행

기존 임계값(물 250, 에너지 500, 수면 500, 피로 600)을 유지하고 미정이던 비교식을 고정한다. 각 필요 Q는 점수의 10,080배다. 임계 이상인 후보에 대해 (현재 필요−임계)/(1000−임계)의 정확 분수를 비교하며, 현재 필요는 0~1000점 범위로 제한한다. 부동소수 반올림으로 순서를 정하지 않고 정수 교차곱을 사용한다. 동점은 물→에너지→수면→피로다. 최대 500mL/280g, 자기 소유/적격 원천 우선, 실제 알려진 허용·동의·서비스, 알려진 이동, 적격 관측/탐색, 최대 10분 대기의 순서를 유지한다.

N03의 W→C 보충은 정확 물품을 실제 들고 출입·보행·놓는 작업이다. N04는 자신의 생존 필요·현재 작업·주의·전지·방송 시간을 지키며 실제 켜기/동조/청취/끄기 및 허가된 전지 교체를 한다. N05의 서비스·사건 관측도 실제 참여가 필요하다. 운영 시간표는 완료된 작업·물자·빈자리·발화의 생성기가 아니다.

진행 작업의 일반 재평가는 완료/실제 중단 이후다. 실제 자신의 현재 구간 필요·온열 건강 손실이 발생했고 진행 작업이 그 원인을 완화하지 않으며, 개인적으로 알려진 실행 가능한 대안이 있을 때만 P6에서 중단과 다음 제안을 준비한다. 소문이나 임계 통과만으로 취소하지 않는다. P3의 필수 참여/사망 중단은 별도다. 주인공의 계획 변경은 사용자 통제다.

### 35.3. 지리·서비스의 정수 시간

[선정 지역](research-data/selected-region-source-and-fictional-bindings-2026-12-08.json)의 길이를 정수 mm로 고정하고 1work=12,500mm, 총 작업량=ceil(길이/12,500)을 사용한다. 기존 기본 4work/분, 제한 3work/분 및 원인별 최솟값 규칙을 유지한다. 마지막 구간은 남은 실제 작업량만 진행하지만 실제 1분을 소비한다. 부분 진행은 같은 경로의 위치에 남으며 귀환·중단으로 이동량을 환불하거나 순간이동하지 않는다. 실제 도로와 명시 저작한 마지막 접근/내부 연결을 구별한다.

G/R 배급·G 정보·W 보관 조작·R 입장의 흐름 용량은 회차 0분 기준 고정 2분 구간마다 정상 2기회, 1단계 1기회, 2~3단계 0이다. C 교환은 같은 2/1/0을 고정 6분 구간에 적용하며 실제 공동 교환 행동은 3분이다. 그 외 기존 1분 행동 시간도 늘리지 않는다. 성공 완료 경계 t의 floor(t/창길이)에 P7 멱등 사용량을 기록하고 시작/요청으로 창을 예약하거나 갱신하지 않는다. 낮아진 용량이 기존 사용량 이하이면 추가 완료를 허용하지 않으며 과거 결과를 취소하지 않는다. 실제 제공자는 1분당 최대 1완료 및 한 foreground 작업만 가능하다. 유한 재고·개별 요청/허가·수령자 일일 한도는 별도로 적용한다. 남은 용량은 이월하지 않으며 보기/재요청/불러오기로 초기화하지 않는다. R 휴식은 동시 점유 4→2→0의 별도 입장 용량이며 기존 점유자를 강제로 퇴거시키지 않는다.

### 35.4. 공동 갈등 3목적

[행동 장부](research-data/current-action-event-binding-review-v0.1-2026-12-08.json)의 finalActionAuthoring이 강제 취득·저항·철수의 15결과 행을 소유한다. 2인·분리된 휴대 물품 1개·공동 실제 3분·한 번의 조건부 C 판정이다. 실제 적격 철수→저항→원 취득 목적 순서를 적용하고, 후발 참여는 같은 구간의 잔여 시간만 소비한다. 새 접촉/요청 ID가 같은 사실의 재추첨 권리를 만들지 않는다.

선정 H는 주체의 손 부상, HP −30, 손 기능 상한 2, 적격 휴식/수면 2,880분 회복이다. 운반 성공 후보는 해당 결과의 실제 H 이후 수치 한도·격자까지 검사한다. 결과 적용 전 참가 가드와 결과 후 사망은 구별하며, H로 HP가 0이 되었다는 이유만으로 H 분기 자체를 제거하지 않는다. 적격한 이전·H·종료는 같은 원자 결과에 포함되고 이후 P5/P6·새 행동을 막는다. 철수 성공은 접촉 종료이며 자동 이동·자원 이전·회차 종료가 아니다. 소유 주장과 실제 보관/점유를 분리한다. 다른 사람의 실패·손실을 자기 성공으로 추론하지 않는다.

N08에만 NPC-INITIATIVE-N08-01을 선택한다. 실제 자신의 물/에너지 건강 손실, 알려진 자기 원천/실행 가능한 자발적 대안 부재, 현재 같은 접촉에서 정확 물품 요청의 실제 거절, 보이는 해당 물품 1개와 현재 참여 가드를 모두 필요로 한다. 다른 23명 NPC에게 선제 취득을 설정하지 않으며, 실제 관측한 직접 접촉의 철수/방어는 유지한다. 성격·직업·갈증만으로 공격을 발생시키지 않고 단순 거절에 관계 벌점을 주지 않는다.

### 35.5. 저장·자료 입장·검증 범위

선정 source/정적 값/지역/개인/자산/권리/정보의 명세 ID와 해시를 회차 입력에 pin한다. 무단 시간 만료 삭제는 하지 않는다. 유지 중인 회차의 멱등 근거를 제거하지 않으며, 검증된 최신/이전 백업을 보존하고 실패한 신규 백업으로 유효본을 지우지 않는다. 회차 삭제와 프로필 초기화는 별개의 사용자 확인이다.

정적 참조·산술·실제 자료의 SQLite 연구 투영은 설계 검증이다. 제품 DDL/드라이버 버전 고정, coordinator·IPC·저장·25인 실행·충돌 복구·UI·양 OS 실측은 구현 단계 인수다. U21은 유지한다.

## 36. 제품 저장·실행 환경·IPC의 상세 계약 (2026-12-08)

[기술 완료 장부](research-data/product-technical-design-completion-v1-2026-12-08.json) · [저장/복구](research-data/product-storage-and-recovery-contract-v1-2026-12-08.json) · [런타임/패키징](research-data/product-runtime-and-packaging-contract-v1-2026-12-08.json) · [실행 판본 manifest](product-design/runtime-manifest-v1.json) · [행동/화면](research-data/product-command-and-view-contract-v1-2026-12-08.json). 아래 내용이 이전 §31의 H/미정 기술값을 대체한다. 제품 엔진 구현을 실행한 기록은 아니다.

### 36.1 정본 저장과 복구

[제품 SQL v1](product-design/product-storage-v1.sql)은 기존 연구용 entity/binding 투영과 별도로 작성한 typed STRICT 테이블·복합 FK·CHECK·UNIQUE·index·trigger 계약이다. 정확한 현재 표 수와 검산은 저장 계약의 physicalTables 및 [실제 DDL 감사](research-data/product-storage-contract-audit-2026-12-08.json)가 소유한다. 논리 객체 33개를 그대로 33개 표로 복제하지 않고 불변 package·권위 상태·개인 지식·receipt·파생 투영·미선정 항목을 명시적으로 나눴다.

저장 식별자는 application_id `0x53564731`, user_version1, `sg-save-v1`, canonical JSON `SG-CJSON-1`이다. 단일 utility writer가 `foreign_keys=ON`, `journal_mode=DELETE`, `synchronous=EXTRA`와 `BEGIN IMMEDIATE`를 사용한다. 이전 FULL 선택을 EXTRA로 갱신했으며, 파일시스템/기기의 실제 전원 손실 내구성을 이 설정만으로 보증하지 않는다. SQL 정수와 계산은 정확한 integer/BigInt로 처리하고, 내부 int64 직렬화는 정규 decimal string, 명시된 공개 안전 정수만 범위 확인 후 JSON integer로 보낸다.

각 P7에서 실제 상태·시각·개인 evidence·관계·실패 근거·다음 proposal·원래 요청 결과를 한 transaction으로 확정한다. 같은 요청은 원래 지문과 receipt를 먼저 조회하므로 응답 유실·조회·재접속이 새 행동/난수/자원 지출을 만들지 않는다. `controlJob`는 같은 인물의 원래 Job만 다음 허용 1분 경계에서 중단/재개/취소하고, 이전 실제 비용과 원천·기회를 보존한다. 공유 갈등의 3분 기회를 UI 취소로 벗어나거나 재추첨하지 않는다.

검증된 백업은 2개이며 온라인 backup API와 완전한 판본/JSON/FK/행 digest 확인을 거친다. 설치 단위 `recovery-control.log`에는 백업 index·불투명 profile epoch/로그 참조·폐기 epoch·최소 관리 작업 결과만, 별도 profile 로그에는 실제 확정한 종료·지급·복기 접근 종료 근거만 저장한다. 기존 파일에 순서·hash chain을 추가하고 전체 쓰기·파일 동기화·다시 읽기·DB anchor 확인을 거친다. 이전 active 백업으로 알려진 terminal을 다시 살리지 않는다.

회차 삭제는 세계·지식 원문을 지우면서 최소 자격 근거를 보존하고, 명시 profile 삭제는 해당 epoch를 먼저 폐기한 뒤 profile 로그와 자격도 제거한다. 관리 대상 이전 백업/중단 사본의 정리가 끝나기 전에는 삭제 완료를 응답하지 않는다. Windows에서는 파일 동기화를 부모 디렉터리의 내구성 보장으로 바꾸어 설명하지 않는다. 검증된 새 파일만 index에 게시하고, 누락·부분 로그·anchor 불일치는 원본을 보존한 채 복구 보류로 처리한다. 실제 OS 전원 손실 인수는 별도다.

`core-save-v0.2` 및 이전 연구 저장을 자동 이전하지 않는다. v1은 새 판본이며 원본 보존 후 명시 비호환을 반환한다. 미래 v2 변환 SQL을 가정하지 않고, 실제 차기 판본이 생길 때 필요한 복사 이전·검증·실패 원본 보존 절차를 고정했다.

### 36.2 정확 실행 판본과 전송 경계

Electron **45.6.1** / 내장 Node **24.23.0** / SQLite **3.54.1**, React19.3.1·TypeScript7.0.2·Vite8.4.2·Forge8.0.1·Leaflet1.9.4·Ajv8.20.0을 exact manifest/lock에 고정한다. node:sqlite API의 upstream release-candidate 상태와 MSIX maker의 experimental 상태를 숨기지 않고, 필요한 실제 호환성 검사와 판본 갱신 시 재인수 조건으로 선택했다. 자동 다른 드라이버/판본 대체는 없다.

외부 UI 엔진 경계는 beginRun/getView/submitIntent/getReceipt와 기존 Job 제어 controlJob다. profile/설정/저장/복구/삭제는 별도 제한된 desktop metadata 계약으로 처리한다. actorId·seed·private snapshot·worldRevision·임의 SQL/path/clock은 renderer가 지정하지 못한다. session/engine epoch, 정확 본문 지문, 크기·깊이·동시 요청·event credit 제한, 유실 응답 조회와 stale packet 폐기를 명시했다. 오래된 view와 실제 숨은 조건은 별개이며 숨은 조건으로 버튼·오류·관측 판본을 바꾸지 않는다.

실제 공식 Linux Electron 원본을 GUI 없이 실행해 내장 SQLite의 정확 판본·BigInt·STRICT/FK·rollback·backup/읽기 전용 reopen을 확인했다. 이 호환성 probe와 제품 DDL 검산은 native Windows/macOS의 utility bootstrap·fuse·서명 패키지·제품 P0–P7 실행 인수가 아니다.

### 36.3 플랫폼·메모리·인수

첫 지원 설계는 Windows11 x64와 Apple Silicon macOS다. 정확 최소 OS·현재 보안 patch floor·SDK·Xcode·MSIX/DMG 산출명은 runtime manifest/contract가 소유한다. Windows ARM·Intel Mac·Linux 제품·모바일·브라우저 배포는 현재 지원하지 않는다. Windows는 Store 관리 업데이트, macOS는 앱 종료 후 전체 DMG 교체를 선택하고 stable data root 및 저장 판본 검사를 유지한다.

래스터92개를 전량 동시에 해제된 픽셀로 유지하면67,664,896bytes로64MiB를 초과한다. 현재/전환 장면과 보이는 자산만 적재하고 실제 활성/전환 목표32MiB, 논리 cache hard cap64MiB를 구분한다. 실제 Chromium/GPU 복사본·전체 RAM은 별도 측정 대상이다. 기존8GiB RAM/논리 CPU4/1280×720/여유2GiB의 시험 환경 및 receipt/긴 턴/시작/지도·RSS 목표와 표본 정의를 런타임 계약에 고정한다. 측정 전 최소 하드웨어 보장으로 쓰지 않는다.

## 37. 재전송·준비 수명·세계 정지·접수 순서 보완 (2026-12-09)

[현재 검토 장부](research-data/product-design-readiness-review-v1-2026-12-09.json)와 [재검토서301](301-product-design-readiness-review.md)를 §36의 세부 보완으로 적용한다. 이전 기술 장부의 현재 pin은 commit36045de 당시를 뜻한다.

beginRun은 설치 범위 requestId를 먼저 찾고, 원래 profile epoch와 begin 준비 binding hash로 같은 공개 입력을 비교한다. 프로필/준비 세션을 삭제한 뒤에도 최소 결과를 재조회할 수 있으며 과거 화면·권한을 되살리지 않는다. 메타 요청은 작업 직전의 profile epoch 또는 null을 그대로 보존한다. 요청 성공 후 새 프로필을 만들었다고 원래 null 문맥을 바꾸지 않는다.

preparation.open은 E의 명시 새 준비 또는 W 명시 종료 이후에 열린 준비 하나를 재사용하거나 생성한다. 활성 회차·열린 W·미완료 삭제 정리가 있으면 해당 절차를 먼저 이행한다. profile0에서 명시 요청으로 새 epoch를 만들 수 있고, getView/hello는 프로필·seed·준비 세션을 만들지 않는다. 실제 인물·물체·게임 시계는 beginRun 성공에서만 생성한다.

world.control은 게임 Job pause와 구별되는 세계 실행 gate다. 명시 쉬기·설정 진입·창 비활성/최소화·OS suspend 등에서 다음 확정 P7 경계에 멈추며 현재 Job·예약·참여·실제 비용·난수 기회를 보존한다. 공유 갈등도 세계를 정지할 수 있지만 취소하거나 새 기회로 바꾸지 않는다. 활성화/복귀/재접속 후 자동 시간 보충·재개를 하지 않는다. 현재 실행 판본의 pause revision을 확인한 명시 재개만 허용한다. 초기 P.confirm의 명시 시작은 새 회차의 실행 허가이지만, 그 뒤 발생한 pause latch를 덮어쓰지 않는다. 실행 허가가 있어도 명시 P 행동/계획 범위가 없으면 시간은 흐르지 않는다.

일반 동일 P0 접수 배치의 신규 동점은 이미 작성된 actorUniverse 순서를 명시적으로 적용하도록 이번에 선택했다. 과거 H의 player-first 비교를 제품 규칙으로 묵시 승격한 것이 아니다. 고정 순서의 첫 actor가 동점에서 앞서는 성질을 숨기지 않으며 공정한 분배를 보장한다고 주장하지 않는다. 이미 접수된 seq는 보존하고, 실제 새 Job만 next_accept_seq를 증가시킨다. 조회·거절·중복·Job 제어는 새 접수 기회를 만들지 않는다.
