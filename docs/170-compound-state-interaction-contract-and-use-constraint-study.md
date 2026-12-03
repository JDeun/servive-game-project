# U185 — 복합 상태 상호작용 계약 및 대상 물품 이용 제약 검증

2026-12-03 KST · 기준 main `b5380170a442bf193ae80ff8b1a7e13da7fda4ef`. 사용자 요청: 개별 복합 상황을 나열하지 않고 공통 상호작용 알고리즘 연구. [U184 연구169](169-compound-civil-weather-and-water-state-study.md), [U138 권위 계약120](120-canonical-world-interface-and-transition-contract.md), [U130 행동112](112-integrated-action-registry-and-authority-transition-study.md), [U167 인과154](154-causal-event-lineage-and-exclusive-batch-study.md) 재사용. D18/D24/D25/D26/U21 및 U168/U169 유지. **연구 후보이며 제품/실제 환경·의료·위해·군사 모델 아님.** 실제 공격/오염/확산/선량/피해·지역 위험·군사 발생 확률 및 의료 효과 없음.

## 1. 기존 근거와 공백

[공통 계약 JSON](research-data/compound-state-interaction-contract-v0.1-2026-12-03.json). 기존 9유형을 대표 연구 근거·인수 단계·구체 공백으로 매핑. 당시 결과의 통과 수를 새 테스트로 합산하지 않는다.

| ID | 유형 | 근거 | 인수 | 남은 공백 |
|---|---|---|---|---|
| CSI01 | independent concurrence | [U161/U184](148-compound-world-events-and-overlay-validation-study.md) | P2/P5 | regional and actual profile integration |
| CSI02 | causal cascade and shared origin | [U167](154-causal-event-lineage-and-exclusive-batch-study.md) | P3/P5 | general typed adapters; delayed revalidation and feedback |
| CSI03 | amplification | [U155/U143](139-korean-seasons-and-survival-pressure-contract.md) | P4/P6 | actual non-harmful domain response/cost validation |
| CSI04 | mitigation | [U113/U130](94-service-dependency-and-shared-resource-algorithm-survey.md) | P3/P4 | valid function allocation, distinct effects and actual action outcomes |
| CSI05 | finite competition | [U130/U148/U185](112-integrated-action-registry-and-authority-transition-study.md) | P3/P4/P5 | multiactor atomic reservation/partial work, fairness and resource types |
| CSI06 | delayed and cumulative | [U102/U172](83-turn-boundary-threshold-and-region-activation-study.md) | P2/P4 | piecewise changing input and threshold invalidation with actual action/domain state |
| CSI07 | residual and recovery | [U148/U184/U185](130-incident-loss-recovery-and-lineage-study.md) | P3/P4 | real item-lot semantics and cross-domain typed recovery adapters |
| CSI08 | information mismatch | [U171/U185](156-actor-observation-and-conditional-choice-generation-study.md) | P4/P5 | public failure projection, reports and knowledge/assessment integration |
| CSI09 | social propagation | [U84/U174](65-care-conflict-shelter-access-and-compound-disaster-study.md) | P5/P6 | individual actor choices, relationships and conditional joint outcome validation |

U161/U167/U176/U184의 native 제한 결과, U130/U148의 별도 실제 연구 코드/계약, 기존 조사 및 수동 가설을 구별한다. 같은 효과를 중복 계상하거나 모든 조건에 독립 주사위를 곱하지 않는다. 별도 대형 compound engine 없이 기존 coordinator에 effect kind/identity/phase/typed guard/merge 정책을 둔다.

## 2. 알고리즘 및 공개 도구 확인

- [Graphlib](https://github.com/dagrejs/graphlib) — dependency graph/topological/SCC reference. reuse prior U113 audit; library candidate for graph validation, not a causal engine or automatic inference.
- [SimPy](https://simpy.readthedocs.io/en/latest/topical_guides/time_and_scheduling.html) — independent discrete-event and resource reference. reference oracle only; deterministic FIFO does not define game same-time fairness or effect resolution.
- [OR-Tools CP-SAT](https://developers.google.com/optimization/cp/cp_solver/) — finite discrete allocation oracle. offline comparison for small allocation problems; not default per-turn world solver.
- [Drools](https://docs.drools.org/latest/drools-docs/drools/rule-engine/index.html) — truth maintenance and agenda. design analogy for multiple supports/withdrawal; do not introduce JVM, second working memory or auto world mutation.
- [pgmpy](https://pgmpy.org/api/generated/inference/pgmpy.inference.VariableElimination.html) — factor graph/variable elimination reference. offline exact small-factor oracle when authored tables exist; no unapproved real harm estimates.
- [fast-check](https://fast-check.dev/docs/advanced/model-based-testing/) — model-based test/shrinking/replay. JS test-only adoption candidate; pin and license/dependency review before install.
- [NIST combinatorial testing](https://www.nist.gov/programs-projects/combinatorial-testing) — t-way test planning. supplement exhaustive small and sequence/property tests, not a guarantee of all interaction defects.

공개 문서 재확인 범위. 이번에 외부 패키지 설치, 실제 외부 solver 실행·성능/라이선스 전체 검수는 하지 않았다. 기존 JS 기반 정본 writer·이산사건 clock·작업 장부를 대체할 필요 없음. Graphlib/SimPy/OR-Tools는 기존 연구94/62에서 이미 조사된 후보, Drools의 논리 사실 support 및 agenda는 참고 구조이며 Java 엔진 추가를 권고하지 않음. fast-check와 t-way는 후속 검증 방법. pgmpy의 factor/variable elimination은 작성된 작은 조건표의 오프라인 대조용, 실제 확률/도메인 계수 미정.

## 3. 합성 규칙의 타입별 처리

| 종류 | 합성 원리 |
|---|---|
| active_constraint_set | set of stable cause/target IDs; hold if any active; only matching explicit release; no stock/health change |
| quantity_delta | finite explicit source→destination/consumed/lost ledger; reserve and commit at declared stage; no generic sums across incompatible units |
| derived_function | typed prerequisite and alternatives; recompute from committed state; no self-supporting cycle |
| exclusive_assignment | explicit scope and revision; conflicting same-time writes use declared batch resolver; never last-write-wins by iteration |
| continuous_or_delayed | interval integration over pre-boundary state, revalidate revision, one due event; same-time cycles reject unless explicitly bounded monotone derivation |
| joint_outcome | valid support first, authored finite nonnegative factors/conditional table, normalize jointly and draw once per opportunity; no missing coefficients inferred; independent draws only when model explicitly justifies them |
| observation | actor-specific evidence, time and source; no hidden truth in candidate existence/weights; read-only query and authority recheck |
| committed_history | immutable receipts, lineage, time, losses; recovery changes future state not past outcomes |

Rule descriptor: ruleId/version / reads (typed field and time) / writes (typed target and effect kind) / preconditions and evidence references / semantic identity and owner / phase/delay/expected revision / combine policy / hard invariants and failure semantics / observability/projection / validation evidence and unresolved parameters. 동일 시각의 실제 상태를 고정한 단계에서 수집·검수·충돌 해소 후 원자적으로 commit. 순서가 달라도 독립 변경 결과 동일, 배타/유한 경쟁은 명시한 resolver를 따름(순서 독립을 무조건 가정하지 않음). 즉시 인과는 순환 검수 또는 근거 있는 유한 단조 closure; 시간이 흐르는 피드백은 다음 경계로 예약하며 같은 시각 무한 재귀 금지. 활성 제약/파생 가능성/누적 실제 비용/관측을 분리. 기존 읽기 무료, 작중 단일 clock, 고정 역사 불변, no hidden-state leak 유지.

## 4. U130 실제 행동 레지스트리의 제한 확장

[기존 코드](../experiments/u130-integrated-action-registry-lab.mjs) blob `d4d4239f7220bb18b3183730750b95233fc893ef`에서 7개 구간 변경. U130 원본 보존. [새 연구 코드](../experiments/u185-compound-item-use-constraint-study.mjs) · [결과](../experiments/u185-compound-item-use-constraint-results.json). 기존 동일 물병 ID와 실제 대상 소비 단계, 수량 장부, actor view revision, trusted transaction, 복원 replay 활용. 독립 useConstraint 원인 2개를 대상으로 추가. 실제 물품 오염/안전/인체 결과는 계산하지 않는다. 실제 환경을 infer하지 않으며 일반 작성된 사용 제약은 식별된 대상에만 적용.

- active cause set. 원인 A와 B가 모두 활성일 때 A만 명시 해제하면 B 유지. 마지막 해제 후에도 이미 소비한 토큰 되살아나지 않음.
- stable target/cause identity, duplicate semantic start 및 이전 cause 재사용 거부, 같은 transport 요청의 idempotent retry, stale revision/잘못된 cause 해제 거부. 실패는 원자적으로 rollback.
- 권위 단계에서 실제 대상의 이용 제약을 검사. 공개 view는 미관측 제약을 자동 반영하지 않음. 조사 결과에 현재 `held` 또는 `no_active_hold_observed`만 기록(실제 안전 보장 아님). 해제는 과거 개인 관측을 수정하지 않음. 알려진 제약에 따른 후보 필터와 실제 실패 관측 UX는 후속.
- 이미 queued된 해당 대상 소비 이전에 제약이 성립하면 소비 미확정·작업 pause. 다른 대상 작업 유지. same-tick 두 명이 남은 1개 토큰을 요청하더라도 한 번만 소비. fixture 순서의 결과이며 공정성 정책은 아님.

격리 JS **59/59** 통과. U130의 기존 44/44 및 신규 15/15 이름 단언. 2개 독립 제약 × 실제 소유 × 접근 grant × actor의 32가지 조합, 3 정상 사용, 29 차단, 모두 수량 보존 및 journal 복원 일치. 중복·stale·권위 위조·rollback·개인 관측 반례 포함. 이 연구는 기존 U184의 연결 공백에 대한 한 가지 제한 adapter 후보이며 U176와 실제 U130의 두 상태 저장소를 통합하지 않았다. 다중 lot/원천 분할, 실제 섭취 건강 결과, 작업 중 실제 효과, 타 도메인/기상 binding 및 제품 통합 미완료. native 전용 CI 재현 설정, 현재 결과 미확인.

## 5. 기상 취득 후속 확인 (별도)

[미러 CI #47045256628](https://github.com/JDeun/servive-game-project/actions/runs/47045256628) 실제 HTTP200 압축 285754 bytes, SHA-256 `ba18444614d0a311d7835cd4a5ddcfd0330c3459286558c1606ef48909a17408`. 보수적 필터로 2011~2020의 요청 3653일 중 완전한 후보 10일, 연속 후보 1쌍; 원본 전체에서 누락된 날이라는 뜻 아님. 관측 시간·플래그 해석·원천 및 권리, 습도/바람 미검증. 원본 retained/redistributed false. 실제 기후 보정 불가 판정. [재현 CI #47045256627](https://github.com/JDeun/servive-game-project/actions/runs/47045256627) U182/U183/U184 27/27·16/16·13/13 전체 JSON 일치. [기상 계약 v0.3](research-data/weather-source-and-generator-contract-v0.3-2026-12-03.json). 실제 자료 확보 공백을 무한 재시도하지 않고 L0 P2-03 병행 가능. 향후 권리/관측품질 충족한 원본으로 empirical comparison.

## 6. 이관 및 종료

P2는 ordinary weather·지역/특수 창작 profile과 시간 계약, P3는 유한 실제 자산/기능·상태·원천, P4는 typed action/result·예약/부분·임계점 및 실제 대상, P5는 조건부 결과·관측·관계·외생 일정, P6는 t-way와 sequence/property-based/replay 및 사람/장기 균형. 다음은 기존 지역 연구 P2-03 및 공통 contract의 typed adapter·결합 결과 검증을 해당 단계에서 수행. CSI 전체 완료 아님. P1 R6 승인 미결 및 제품 동결 유지. [장부 v0.22](research-data/p1-research-closure-register-v0.22-2026-12-03.json). 신규 제품 코드/외부 패키지/브랜치/PR/이슈 없음.

**U186 P2-03:** [국지 생활권·시설 역할 연구171](171-local-functional-profile-and-region-role-binding-study.md) · [계약](research-data/local-functional-profile-contract-v0.1-2026-12-03.json) · [장부 v0.23](research-data/p1-research-closure-register-v0.23-2026-12-03.json). 실제 U182/U145 함수 재사용, 14 tag/9 L0 layout·1152 입력 비교·26/26 격리 검증. 실제 지역/서비스/월드 생성 없음, U185 native 59/59 확인.
