# U138 — 정식 통합 인터페이스·상태 전이 계약 v0.1 (H)

2026-12-02 KST. 기준 main `28809454e7395858fbd804800b0197a050657666` ([PR #18](https://github.com/JDeun/servive-game-project/pull/18) 연구 U97~137 병합). [연구119 U137](119-integrated-technical-audit-and-transition-gates.md)의 A01~03/A06와 T01~04/T06/T08/T10, [연구105](105-legacy-core-bridge-and-integration-transition-study.md), [연구108](108-asset-repository-api-transaction-and-replay-study.md), [연구102](102-observation-authority-and-actor-revision-study.md), [연구112~118](118-population-lod-aggregation-and-identity-study.md)를 실제 기존 Core에 대조한다. [구조화 계약](research-data/canonical-world-interface-contract-v0.1-2026-12-02.json). 이 문서는 **구현 후보 명세**, TypeScript/JSON Schema 구현·새 API·제품 코드·의존성 채택이 아님. 싱글플레이 턴제, D24/D25/D26/U87/U21 유지. 모든 필드의 최종 타입·범위·단위·이름, 지원 행동 및 정책은 후속 상세 명세/검증/승인 대상.

## 1. 연구 종료 범위와 저장소 위생

C00 #16의 C01~08은 U92에서 현재 기획의 문헌·개념·참고작 연결 범위 종료. 새로운 근거가 결정을 바꾸는 질문에만 재개. R07/R10/R11/R12의 실제 권리·직접 관찰·제작·출시 검증과 CAT00은 별도. 주요 기술 탐색은 T01~10 핵심 후보/선행 근거를 확보하여 무제한 후보 탐색을 중단할 권고 단계, 실제 선택/비교 미결은 유지. 대표 실행은 U137의 19보고서 등 제한적 근거 확보이며 월드 생성/완전 actor/조건부 서사/통합 clock/저장 내구성·기기·실제 LLM 미완료. T 체크10개 및 CAT31/1119·R00 open.

PR #18은 head 9075ddb2ef856aa796d2a9520bd77b40d315dbd8의 CI #46837649024 success, compare 127개 연구 경로/제품 경로0, base와 충돌 없음 확인 후 사용자의 병합·정리 요청에 따라 merge 방식으로 병합. merge commit `28809454e7395858fbd804800b0197a050657666`; 연구 head와 merge tree 차이0. 기존 commit/pin 및 PR 기록 보존. prototype/playable-v0.1은 main 기준 unique commit0, research/u97-action-outcomes도 병합 완료; 삭제 가능. 연결된 GitHub 작업에 branch delete 없음/자동 삭제 설정 false로 실제 삭제 못 함. 사용자에게 [브랜치 화면](https://github.com/JDeun/servive-game-project/branches) 안내. U138은 신규 브랜치/PR을 만들지 않고 main 연구 문서만 갱신. 제품 개발 동결 해제 아님.

## 2. 권위 경계 및 최소 데이터 모델

권위 coordinator 하나만 정본을 변경한다. UI/지도/정책/선택형 LLM은 actor projection 기반 제안만 작성. AssetRepository는 실제 물건·동질 lot·실제 자원 ledger를 하나의 참조 모델로 관리하며 수량/중량/격자/전력/품질은 서로 다른 단위. world/asset/actor/job/event/request/journal을 한 transaction에서 검수·확정. 내부 잠금·다른 인물 지식·hidden truth·world revision은 공개하지 않는다. 기존 `bag`/`world.places.stock`는 V1에서 임시 compatibility draft 및 파생 view로만 유지; 두 정본 동시 쓰기 금지.

| 객체 | 최소 필드 후보 | 책임자 | 불변식 |
|---|---|---|---|
| RunBinding | runId, contractVersion, rulesVersion, scenarioId/version, regionId, regionPackageHash, catalogueHash, generatorVersion, seed, initialManifestHash | RunFactory | immutable after begin; hashes over pinned canonical bytes; region package does not follow real GPS |
| Clock | nowMinute, phase, nextEventSeq, internalRevision | WorldCoordinator | integer simulated minute; transaction has stable phase/seq order, no wall-clock input |
| Actor | actorId, lifecycle, locationRef or Transit, body, needs, skill/profile refs, packRef, knowledgeRef, groupRefs | ActorState | one actor ID, one location; important identified actor is never anonymized; initial/explicit spawn only |
| AssetInstance | assetId, definitionId/version, originRef, ownerRef, placement tagged union, functionalState, condition, component refs via placement, units/charge refs, revision | AssetRepository | actual object identity; exactly one placement; parent acyclic; quantity/owner/permission separate; consumed/lost tombstone |
| Lot | lotId, definitionId/version, sourceId, unitKind, balance, locationRef, ownerRef, qualityBin/revision | AssetRepository | homogeneous finite quantities; materialization debits exactly once; legacy unknown origin explicit |
| ResourceLedger | sourceId, resourceKind, unit, available, reserved, transferred, consumed, lost, authorizedInflow | AssetRepository | per source/unit account; reservations subset, not extra stock; energy transfer and destination credit atomic; no incompatible-unit sum |
| ActionDefinition | actionId/version, argSchema, capabilityRefs, publicAdmission, durationRule, stagePlan, lockScope, guards, typedEffects, failure/interrupt/cancel policy, observedResult | ActionRegistry | data-only registry; trusted handlers selected by ID; no user text or LLM code execution |
| Job | jobId, actorId, requestKey, definition/version, params, status, stageIndex, start/nextDue, reservations, committedEffects, own outcome | ActionExecutor | one active intent per actor default; stage effects remain on gameplay interruption; revalidate relevant asset versions/rights |
| Event | eventId, kind/version, atMinute, phase, stableSeq, payload, status, revision/preconditionRef | Scheduler | queue derived from pending canonical events; tie by authored phase then seq; cancel/reschedule with version token |
| Knowledge | actorId, publicRef, observationId, source/originRef when actually known, issuedAt nullable, receivedAt, kind, scope, claim, supersedes nullable | ObservationStore | claims ≠ actual truth; private receipts, provenance dedup, correction/uncertainty, unknown ≠ empty |
| RequestReceipt | runId, actorId, requestId, fingerprint, admissionStatus, jobId nullable, latest own visible outcome | RequestLedger | same request returns current pending/final result; conflict no effect; rejected valid requests logged separately from world/time |
| CommitJournal | commitSeq, internalRevision, triggerRef, from/to minute, ordered actual event/effect IDs, outcome, schemaVersion | WorldCoordinator | world changes + journal atomic; public logs derived, journal never exposed; replay trusted binding, no model rerun |
| Cohort | cohortId, regionRef, binSchemaVersion, counts, unassigned source refs, lastUpdate, aggregate history | PopulationState | anonymous only; subtract count and associated actual budget when materializing; do not create past personal memories |
| SaveEnvelope | saveVersion, binding, snapshot, pending events, request ledger, commit journal/checkpoint, integrity metadata | Persistence | new format distinct from legacy; validation and durable atomic write required; no fabricated history |

위 표는 논리 책임, 실제 DB table 수/ORM/물리 저장 기술 선택 아님. 모든 ID는 run namespace 안의 stable typed ref; 소유(owner)와 현재 위치(placement), 접근 권한/동의, 알려진 publicRef 구분. place/actor/container/installed/transit/terminal 등 placement를 배타 tagged union으로 정의. cycle/중복 위치/부모 삭제 중 남은 자식/원천 초과를 거부. 동일 단위에서 source balance = initial + authorized inflow - 실제 이전·소비·손실; 실제 source→destination 이전 양쪽 원자성. 예약은 잔량의 제약이며 소비가 아님. 에너지 변환은 명시 호환/손실 규칙 없으면 금지. 시각은 정수 minute; H/W/N/S/T/I는 legacy 의미/범위 유지, 새 욕구/품질의 합성 tick 값을 소급 이식하지 않는다. D26 run binding 고정, 실제 GPS 변경/지도 줌/로딩은 세계 상태 변경 원인이 아니다.

## 3. 서비스/API 및 공개 요청 H

| API | 접근 | 입력 | 결과 |
|---|---|---|---|
| beginRun | trusted setup | approved RunBinding + initialManifest + preparation | private snapshot + first actor view |
| getView | actor session | runId + authenticated/session actor | read-only projection, viewNow/viewRev, own requests and observed references |
| submitIntent | actor session | runId, requestId, viewNow, viewRev, actionId/version, args | own receipt; actor ID bound by session, not payload |
| getReceipt | actor session | runId, requestId | own pending/final bounded result; no world revision |
| advance | internal coordinator only | approved duration/interrupt boundary and private snapshot | committed snapshot + outcomes; no new public arbitrary clock command |
| save/restore | trusted persistence | validated envelope and exact pinned binding | snapshot or explicit incompatibility/corruption; legacy adapter separate |

Public submitIntent는 strict allowlist/version/schema, 알 수 없는 필드·unsafe JSON 키/수량·참조 거부. actor/session은 앱 경계에서 선택, payload의 임의 actorId/worldRev/effect/patch 권한 없음. runId·actorId·requestId namespace와 정규화 입력 fingerprint; 같은 ID/동일 payload 재시도는 현재 **own pending 또는 final receipt**, 새 작업/소비 없음(기존 U130의 초기 ack만 반환하는 제한 개선 대상). 같은 ID/다른 payload conflict. stale viewNow 또는 viewRev의 신규 입력은 재확인; 시각 경과만으로 viewRev 증가 금지. 거부 기록은 세계 진행/자원/공개 revision을 변경하지 않고 별도 ledger에 유지. 인프라 오류는 실제 gameplay 실패와 구별. 실행 도중 생긴 권위 사실은 실제 관측할 수 있는 범위만 반영하고 LLM에게도 동일 projection을 제공한다.

| 상태 | 의미 |
|---|---|
| rejected | no job; no world/time effect, bounded reason; valid envelope receipt optional separate durable ledger |
| pending | admitted job not completed; admission is not authority outcome |
| running | actual stages in progress |
| paused | explicit interruption; completed stage effects preserved; release/retain reservation per contract |
| completed | all promised effects committed |
| failed | real attempt result; elapsed time and committed effects preserved; bounded observed reason |
| cancelled | explicit cancel; no refund of committed irreversible effect |
| terminal_incomplete | run ended before completion; terminal reason separate |
| system_error | infrastructure/internal invariant failure; discard unpublished transaction, no fabricated gameplay failure |

status는 새 명세 후보. 기존 COMPLETED/FAILED/INTERRUPTED/INCOMPLETE 및 종료 enum은 legacy adapter에서 그대로 유지하고 새로운 paused/cancelled/partial 의미는 명시 version 변경으로 기록. partial은 committedEffects/remaining plan으로 표현하며 무조건 전체 성공이나 취소 refund를 의미하지 않음.

## 4. 통합 clock 및 사건의 순서

실제 Core의 tick은 **이전 구간의 생리 → t 증가/transit 진행 → 해당 timestamp의 외부 사건 전부 → route/facility 관측·중단 및 death → advance 결과 → 허용된 task 완료 → deadline outcome**. 이를 legacy parity의 기준으로 유지한다. U130의 1tick 행동/ U133의 수신 phase / U134 전력 배분 / U135 구호 및 U136 코호트 phase는 실제 Core minute와 동일하지 않다. 신규 모델은 아래 확장 phase를 명시 계약으로 사용하되 계수/시간/동시성의 변경은 실제 제품에서 승인·회귀 필요.

| phase | 책임 | 실행 규칙 |
|---|---|---|
| P0 | boundary admission | validate actor session, known refs/schema, viewNow/viewRev, fingerprint, retry ledger; no time progress for reads or rejection |
| P1 | interval advance | apply prior-interval activity/physiology to next integer minute and transit progress; legacy body first; no second clock for NPC |
| P2 | external events | drain due authored external events by stable seq; preserve legacy complete timestamp processing; explicit source transfer only |
| P3 | mandatory interruption | update local observation for actual incident; check death and route/facility interruption before completion; no dead action completion |
| P4 | action stage resolution | stable accepted sequence; check access/consent/lock/actual source + completion; partial effects only by explicit action version |
| P5 | shared services and reception | actual allocation/consumption once per declared interval; deliver eligible messages only; source, actual receipts and private knowledge distinct |
| P6 | background and decision boundary | quality/need/cohort/expiry; NPC proposals from own projection for next interval; stable actor order, no recursive same-phase loops |
| P7 | termination and commit | legacy deadline after eligible completion, death already blocks; terminal stops future intervals; atomically validate/commit state+journal+results; internal exception discards uncommitted draft |

같은 minute의 예약·외생 사건·행동 충돌은 안정 seq/명시 우선순위. heap은 pending event 정본의 파생 index, 취소/재스케줄은 event ID + version 검수. 현재 phase보다 앞선/같은 phase에 새 due 이벤트를 재귀 삽입하지 않음; 후속 phase 또는 미래 minute로 명시. 시각 정지 명령/읽기/표시/선택형 대화 추론으로 세계 자동 진행 금지. 각 사람의 활동이 동일 작중 interval을 사용하고 NPC 수만큼 시간이 늘지 않음. 실제 외부 사건 전부를 처리 후 관측/종료 우선순위 유지; deadline 경계에서 기존 성공/생존/대피/사망의 의미 보존. 새 서비스/경제/관측 effect의 terminal-minute 정책은 U138 제안(P5~6은 비종료 구간, 이미 확정된 같은 timestamp 효과는 보존)이며 기존 종료 결과와의 반례/정확한 구현은 미검증. 새 clock/phase 정책을 자동 채택하지 않는다.

## 5. 기존 명령 15개 매핑 및 의미 보존

실제 [core.mjs](../src/simulation/core.mjs)의 dispatch branch와 [contracts.mjs](../src/simulation/contracts.mjs)의 command allowlist를 추출하여 아래 15개 매핑과 정적 집합 대조. prepare는 회차 생성으로 별도. [prototype/model.mjs](../prototype/model.mjs)의 createSession/view/actionOptions는 V1 adapter에서 기존 의미 유지. 신규 `intent` 이름은 H이며 구현된 public 명령 아님. 명령 인자 표는 legacy 필드 이름/optional 표시, strict 신규 schema는 상세 단계에서 작성.

| 기존 명령 | 새 의도 후보 | 입력 | 기존 시간(분) | 유지할 의미 | 단계 |
|---|---|---|---|---|---|
| abandon | run.abandon |  | 0 | ABANDONED; no future work | V1 |
| move | travel.start | edge | derived; hidden blocked attempt 1 | same weighted duration, in-transit interruption, observed arrival | V1/V2 |
| retreat | travel.retreat |  | elapsed outbound minutes | same interrupted transit/return/death | V1/V2 |
| inspectEdge | observe.edge | edge | 5 | local observed blocked/at | V1 |
| wait | time.wait | minutes | requested | minute physiology and due events | V1 |
| rest | body.rest | minutes | requested; hidden unavailable 1 | facility recheck and interruption | V1 |
| inspect | observe.place |  | 10 | place and local reports only on completion | V1 |
| radio | device.legacyListen | id | 10 | charge debited before task; stored channel reports on completion | V1; new timed reception V4 |
| search | observe.stock | id? | 10; hidden unavailable 1 | dark light charge before task; actual observation on completion | V1 |
| consume | asset.consumeBatch | ids | 5 × item count | atomic all-item body effect and debit at completion | V1/V2 |
| setup | equipment.setup |  | 30 | thermal setup on completion; reset on move/unavailability | V1 |
| evacuate | run.evacuate |  | configured; hidden unavailable 1 | window/actual place/access; EVACUATED or other existing ending | V1 |
| aid | asset.legacyAid | id | 10 | actual I==1 recheck; consume only on success | V1 |
| acquire | asset.acquireBatch | kinds, positions? | 5; hidden unavailable 1 | atomic stock debit/instance placement after all guards; same fit/weight/IDs | V1/V2 |
| repack | asset.repack | positions | 5 | same complete layout/weight validation and atomic change | V1 |

특히 기존 acquire/consume은 다품목 원자적 완료이며 U130의 여러 stage/부분 완료와 일괄 동일하지 않다. radio는 시작 charge 소모+10분 완료 시 기존 저장 채널 보고, U133의 시간창·실제 장착전지·청취자 receipt는 V4의 의도된 새 기능. move/retreat는 실제 분·무게·생리·중단/후퇴를 보존. 구호/stock 외생 delta는 V1 legacy 원천 기록으로 보존하되 신규 회차의 유한 외부 source budget으로 자동 변경하지 않음. 기존 준비 포인트와 현장 거래 분리. 선택된 legacy 동작을 연구 수치로 치환하지 않는다.

## 6. 저장과 마이그레이션

기존 core-save-v0.2와 configBinding 검증을 보존. 신규 saveVersion/정규화/manifest/hash 및 지원 schema는 새 회차에서 시작하는 권고. 기존 save를 묵시적으로 새 엔진에서 열거나 이전 실행 결과를 다시 해석하지 않음. 기존 원천/부품/개인별 receipt가 없으면 unknown_legacy로 표시, 실제로 없던 이력이나 물건을 만들어내지 않음. U126의 임시 hydrate/실제 Core dispatch/typed reconcile 연구를 V1 첫 구현의 oracle로 사용하되 독립 source-patch 연구를 제품에 복사하지 않는다. 신뢰된 binding/checkpoint/journal을 replay, 결정된 LLM 응답/의도/실제 결과를 재생하지 새 모델을 재호출하지 않음. 디스크 원자적 commit, 임시 파일/검증/교체·복구, backup, 저장 실패와 gameplay 실패의 분리, 명시 opt-in copy migration은 구현/검증 단계. 단순 SHA-1 metadata나 JSON 검사/해시를 인증·보안 보장으로 취급하지 않는다.

## 7. 수직 회귀 및 감사 기준

| ID | 범위 | 기대 결과 | 단계 | 근거 |
|---|---|---|---|---|
| X01 | legacy 15 commands + prepare | all existing commands map once; both source dispatch and contract allowlist checked in this audit | V1 | U123~126; core-v0.1/core-boundaries/save-contract/termination |
| X02 | hidden closure vs known closure | identical public view admits same command; unknown fails at actual attempt, known rejected without time | V1/V3 | U121, core-boundaries |
| X03 | death, deadline, same-minute closure | physiology then full due timestamp then death/interruption then eligible completion then deadline; no post-terminal effects | V1/V2 | core.mjs, termination.mjs, U102 |
| X04 | batch acquire/consume/aid | legacy all-or-none completion even after interruption; early charge debit for search/radio only as legacy specifies | V1 | U124~126 |
| X05 | source, nested content, repair | one location/owner/lineage; material budget, attachment, consumed/staged resources; no automatic refunds | V2 | U127~130 |
| X06 | retries and stale requests | same normalized key returns latest own status, conflict no duplicate, separate viewNow/viewRev; rollback on internal fault | V2/V3 | U121/U126/U130 |
| X07 | event scheduler and partition | same ordered events and results if split on valid action boundaries; preserve pending/cancelled revisions; no same-phase recursive event insertion | V2 | U102/U132/U133 |
| X08 | actor/knowledge/contact | same visible state same admission; NPC proposal read-only; consent at actual transfer; do not reveal hidden cause/IDs | V3 | U119~122/U131 |
| X09 | radio and grid | timed receiver power/channel/attention, real power competition, disconnected device does not auto reconnect, distinct legacy radio version | V4 | U133~134 |
| X10 | manifest and LOD | same run manifest/seed; view cannot create; anonymous to actor subtract population and budget; stable identified ID | V5 | U111/U136 |
| X11 | economy and claims | external arrival not announcement; actual bilateral transfer and finite supply; claim not true stock | V5 | U135 |
| X12 | durable save/migration | new save rejected by old engine, old save retained; replay and storage interruption, backup/restore, no synthetic historical IDs | V1 onward | U123/U126/U136 |
| X13 | optional LLM | only direct contact, typed validated proposal, existing choices fallback, no private state/writes; actual Korean/safety/device tests before adoption | V6 | U118/U119 |

정적 점검: 실제 dispatch 15/contract allowlist 15/명세 15, 중복 없는 동일 집합. 객체/phase/회귀 ID 고유성 점검. **새 runtime 상태 전이, 전체 npm/CI·기기·사람 테스트는 이 문서 작성에서 실행하지 않았다.** X01은 매핑만 대조, X02~13 및 X01 실제 regression은 계획. 세부 타입/phase·난수와 동시성·actor full promotion, 제품 저장/오류·시간/단위는 U139/140 및 승인 후 V1~6의 구현/검증으로 남는다. T01~10 체크를 닫지 않으며 현재 문서의 구조가 제품 API 승인이 아님.

## 8. 다음

U139에서 첫 시나리오/지역 manifest, 지도 원천 권리·D26, 지원할 실제 카탈로그와 공통31규칙의 선택 범위를 확정 가능한 후보로 좁힌다. U140에서 실제 재현/CI/기기·UX/권리/비용·승인 게이트를 정리. 새로운 연구 브랜치/모델 확대는 불필요한 경우 금지 권고. 기존 D24/D25/D26/U87/U21 및 CAT31/1119·T/CAT/R00 유지. 개발 재개는 별도 사용자 승인 후.
