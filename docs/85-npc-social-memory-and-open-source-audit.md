# U104 — NPC 사회 기억·관계 및 오픈소스 후보의 소스 감사

2026-12-02 KST. 사용자 질문: 시스템 알고리즘에 이미 존재하는 오픈소스가 없는지 확인. U103/연구84의 정책 비교, 기존 연구55/62의 개념·후보를 보존한다. T04/T08/T10 및 T01~03 접점. 싱글플레이 턴제, D26 회차 시작 지역 유지, D24/D25/U87/U21 유지.

## 1. 새로 발견한 후보와 소스 확인
[구조화된 감사 장부](research-data/npc-social-open-source-audit-v0.1-2026-12-02.json). 아래 SHA는 이번 직접 조회 또는 기존 고정 감사 참조로 명시했으며 실행 호환성/라이선스 전체 검수는 아니다. 공개 저장소의 원문 일부와 README를 읽고 코드/논문의 구현 주장을 구분했다. 버전/언어/라이선스는 직접 채택의 충분조건이 아니다.

### ensemble-engine/ensemble
- [고정 판본](https://github.com/ensemble-engine/ensemble/tree/8b74bdec4ba2ef4e14795b7591df3b5d73f283e3), JavaScript, BSD-4-Clause (LICENSE.md inspected; GitHub metadata NOASSERTION), 확인한 커밋 날짜 2019-12-17.
- 확인 수준 source_inspected. v1.1.1: social record with category/direction/duration and history, calculateVolition and weighted motives, trigger rules that mutate state, actions. Source catch-up iterates intervening time steps and maintains record slices. LICENSE advertising acknowledgment in addition to attribution; old Grunt dev toolchain, singleton mutable state.
- 확인 파일: `LICENSE.md`, `package.json`, `ensemble/ensemble.js`, `ensemble/socialRecord.js`, `ensemble/RuleLibrary.js`.
- 처분: priority adapter feasibility/reference; no package or source imported. 조건: Per-agent projected beliefs, explicit authored game-clock steps, no direct mutation of authoritative world, check performance/history size and commercial notice..

### Mugen87/yuka
- [고정 판본](https://github.com/Mugen87/yuka/tree/10591304811222d6856020d5de129b39ef43b58d), JavaScript, MIT, 확인한 커밋 날짜 2023-01-16.
- 확인 수준 source_inspected. MemorySystem stores per-entity sensory records and filters by elapsed-time memorySpan, not event provenance or long-term social belief. Goal arbitration/FSM are existing U62 candidates.
- 확인 파일: `src/perception/memory/MemorySystem.js`, `src/goal/GoalEvaluator.js (U earlier)`, `src/goal/Think.js (U earlier)`.
- 처분: priority direct-library spike for goals/short-term perception only. 조건: Explicit turn-clock and save adapters, no authority access, avoid duplicated policy engine..

### james-owen-ryan/talktown
- [고정 판본](https://github.com/james-owen-ryan/talktown/tree/e8751ffa05def902dbc956852dad10e866b578d8), Python, MIT, 확인한 커밋 날짜 2024-09-23.
- 확인 수준 source_inspected. Relationship is owner→subject, evolving charge/spark. Author describes richer fallible knowledge in research. Public mind.py inspected is only memory capability initialization/Feature, NOT verified implementation of rumor/false-memory subsystem. Relationship contains age/job-related assumptions not adopted.
- 확인 파일: `relationship.py`, `mind.py`.
- 처분: relationship design reference; audit other release/paper before assuming memory reuse. 조건: No real demographic inference or coefficients; Python port/old code cost, no source copied..

### GAIPS/FAtiMA-Toolkit
- [고정 판본](https://github.com/GAIPS/FAtiMA-Toolkit/tree/56b7cbd992f953cfe21a7b12cb1a0e6cdf6ccf9f), C#, Apache-2.0, 확인한 커밋 날짜 2024-05-31.
- 확인 수준 source_inspected. Registered knowledge base and action-rule evaluation. README describes appraisal, social importance, role play; source read covers decision asset only.
- 확인 파일: `Assets/EmotionalDecisionMaking/EmotionalDecisionMakingAsset.cs`.
- 처분: appraisal and authoring reference. 조건: C# dependency and authoring overhead, not adopt physiological/emotion formulas..

### mf-rl/Empneon
- [고정 판본](https://github.com/mf-rl/Empneon/tree/bb4151ca2f0b79c16b22f2a8f53b205d7f88bbb9), Python, Apache-2.0, 확인한 커밋 날짜 2026-11-22.
- 확인 수준 source_inspected. Canonical Event vs Observation vs Belief with source types; directed relationship strength and trust; semantic recall index. README describes bounded cognitive levels, optional LLM and confirmed outcome boundary. Beta, not proven production. Source read also shows wall-clock created_at metadata.
- 확인 파일: `core/src/empneon/core/memory/episodic.py`, `core/src/empneon/core/memory/semantic.py`, `core/src/empneon/core/identity/relationships.py`.
- 처분: high-priority architecture reference / optional offline spike only if justified. 조건: No Python service, embedding or model required for baseline; distinguish simulated time from storage metadata; validate own disclosure/replay..

### google-deepmind/concordia
- [고정 판본](https://github.com/google-deepmind/concordia/tree/b79e63bdde0cce2bc67430a54f25822217abd5ce), Python, Apache-2.0.
- 확인 수준 prior_fixed_review_plus_current_readme. Generative entities/components, memory and GM observation/resolution, LLM API and text embedder needed.
- 확인 파일: `README.md`, `concordia/environment/README.md (prior audit)`.
- 처분: reference only; not local baseline. 조건: Avoid LLM deciding canonical world results, cost and dependency risk..

### CleverRaven/Cataclysm-DDA
- [공개 저장소](https://github.com/CleverRaven/Cataclysm-DDA), C++, CC BY-SA 3.0 per prior research62, check file exceptions.
- 확인 수준 current_master_doc_and_source_excerpt. NPC opinion dimensions (trust/value/fear/anger etc.) and separate faction reputation changes documented; existing turn-based survival reference.
- 확인 파일: `doc/JSON/NPCs.md`, `src/npctalk_funcs.cpp`.
- 처분: data/relationship and survival design reference; no port or code/assets copied. 조건: Copyleft-style attribution/share-alike scope, no transplant of coefficients, verify pinned file-specific rights before reuse..

### pberlizov/IntelligentNPCs
- [공개 저장소](https://github.com/pberlizov/IntelligentNPCs), not audited, BUSL-1.1 source-available.
- 확인 수준 readme_only. HTTP social runtime for beliefs/rumors/relationships; source-available, not standard OSI open-source license.
- 확인 파일: `README.md`.
- 처분: excluded from default open-source reuse list. 조건: Do not assume commercial production permission; HTTP service not needed..

Ensemble LICENSE.md 5~10행에서 BSD-4-Clause 광고 표시 조항을 직접 확인했고, package.json의 1.1.1 및 구형 Grunt 개발 의존성, ensemble.js 978~1021행의 공개 API, RuleLibrary.js 471~565/648~681행의 trigger/volition, socialRecord.js 159~223행의 시간 단계 진행을 직접 대조했다. 글로벌 singleton 및 trigger의 상태 변경을 그대로 NPC 권위 엔진에 연결하지 않는다. JS 호환성이라는 이유만으로 전체 채택하지 않는다.
Talk of the Town [저자 소개](https://jamesryan.computer/)는 관측/오해/망각 등 연구 성과를 설명하지만 공개 `mind.py` 1~67행에서 해당 세부 구현은 확인하지 못했다. `relationship.py`의 방향성만 비교. 원작의 인구 특성 기반 계수는 채택하지 않는다. Empneon `episodic.py` 1~67행, `relationships.py` 1~62행, `semantic.py`의 인덱스와 README의 optional model/confirmed result/CLOD를 확인. 특히 베타 Python 런타임은 제품 채택보다 설계 참고다.
CDDA [NPCs 문서](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/doc/JSON/NPCs.md) 및 [npctalk_funcs](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/npctalk_funcs.cpp)의 검색/공개 본문을 확인했다. 이번 판본 SHA 미고정; 기존 라이선스 감사 참조. 실제 행동 계수나 코드·자산을 옮기지 않는다.
기존 연구62의 Mistreevous, tinyqueue, ngraph.path, Miniplex, SimPy 등은 별도 기술축 후보로 유지. 이번은 NPC 사회/기억의 추가 감사이며 전체 엔진/패키지 설치 검증이 아니다.

## 2. 재사용 방침 H
| 계층 | 우선 후보 | 적용 방식 |
|---|---|---|
| 작업/목표 | Yuka, Mistreevous(선행) | 제한적 adapter spike; 현재 작은 기준 정책과 비교 |
| 사회적 규칙과 동기 | Ensemble | 사회 조건/가중 동기/작성 도구 검토; 명령 제안만 연결, trigger의 직접 변경 차단 |
| 장기 기억/증거 | Empneon, Talk of the Town | 정본 이벤트-개인 관측-신념/정정 분리와 방향 관계 설계 참고 |
| 감정/평가 | FAtiMA, CDDA | 데이터 모델과 조건 분리 참고 |
| 생성형 에이전트 | Concordia | 선택적 LLM 표현/연구만, 기본 판정/실행 필수 아님 |

실제 권위 상태, 회차/지도, 작중 시간 및 자원 원천은 기존 Core의 책임이다. 외부 라이브러리의 world state, 실시간 loop 또는 LLM 응답이 권위 결과를 임의 변경하면 안 된다. 패키지 선정 전 라이선스 원문/전이 의존성/버전/빌드·Node 호환, 저장/결정론·오프라인, 역할별 CPU/RAM/제작 부담 측정 필요. Ensemble은 별도 광고 표시 의무를 가진 것으로 확인; 유료 판매 금지로 해석하지 않되 전체 권리 판단은 미완료.

## 3. 공통 비교 기준 실험
[실험 코드](../experiments/u104-social-evidence-contract-lab.mjs) · [결과](../experiments/u104-social-evidence-contract-results.json). 기존 U52의 작성 비교와 U103 Utility 정책 이후, 라이브러리를 실제 도입할 때 보존해야 할 계약을 독립 JS 함수로 실행했다. 외부 패키지 실행/복제 아님. canonical claim과 개인 receipt(전송자, 시각), origin, scope, 채택/거부한 correction을 분리한다. 같은 origin의 전달/반복 표현은 한 근거로 계산. 상반 독립 근거는 conflict, 자동 다수결 진실 확정 금지. 정정은 받은 개인이 수용한 범위만 변경하고 원기록 보존. 전달 가능성은 실제 수신 여부로 제한. 원천 ID가 권위 입력으로 명시된 합성 사례이며 실제 소문 원천 추론이나 악의적 위조 감지 아님.
방향성 관계의 information(정보 기대), reliability(약속), affinity(정서적 친밀)를 분리. 한 사건의 재적용 방지. 외부 장애, 단순 거절, 확인된 약속 위반, 실제 인계/도움을 구별한다. 약속 수락 시점에 물품 이전 없음. 인계 완료 시 유한 자원 이동·중복 완료 거부. 실제 의도/관측 권한과 물리 사건의 판정은 권위 엔진의 후속 작업이다. 신뢰 가중치는 작성된 비교값으로 진실이나 인간 심리 확률이 아니다. 저장 검사도 최소 참조/잔량만 확인하며 보안·전체 재생·실제 파일 원자성 미검증.

- 01_relay_cycle_not_independent: pass
- 02_rephrasing_same_origin_not_independent: pass
- 03_unreceived_claim_cannot_be_relayed: pass
- 04_conflicting_independent_roots: pass
- 05_correction_receipt_and_acceptance_local: pass
- 06_correction_scope_mismatch_rejected: pass
- 07_hidden_world_does_not_enter_view: pass
- 08_directed_context_relationships: pass
- 09_outcome_replay_no_double_effect: pass
- 10_external_failure_not_breach: pass
- 11_promise_is_not_delivery_and_replay_conserves: pass
- 12_confirmed_breach_separate_from_refusal: pass
- 13_trust_weight_not_truth_override: pass
- 14_save_restore_and_continue: pass
- 15_reject_invalid_resource_snapshot: pass

15/15 명명 검사 통과. 격리 JS에서 동일 함수 실행; Node CLI/CI, 외부 라이브러리 실제 실행, 디바이스, 제품 통합, 사용자 관찰 없음. U103 정책 또는 U100/102 scheduler와 통합하지 않았다. 합성 점수/사례는 제품 채택과 무관. 기존 제품 코드/카탈로그/DB 변경 없음.

## 4. 다음
T04를 닫지 않는다. 다음 기술 작업은 먼저 실제 JS 후보 Yuka/Ensemble의 고정 판본을 안전한 환경에서 로드하고 동일 fixture에 대한 adapter smoke를 수행하는 것이다. U103/104 기준과 비교해 의도/정보 격리/상태 저장·복원·결정론 및 작성/계산 비용을 확인한다. Ensemble의 라이선스/구형 빌드가 적합하지 않거나 단순 기준 정책보다 복잡하면 규칙 구조만 참고한다. 외부 코드 설치가 제한되는 환경이라면 이를 명시한다. 이후 필요한 다중 인물 경쟁/관계 변화와 T05 월드 생성으로 이동. 제품 동결 및 열린 게이트 유지.
