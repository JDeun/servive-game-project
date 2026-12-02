# U137 — 통합 기술 감사 및 제품 전환 게이트

2026-12-02 KST. main `9a81411a6d30bdf4a1f93a4837a2e49dba2498f5`, 기준 Draft PR #18 `09e4dd5c81fc8442057041af23ac4e3f82bf3cfb`. [연구93 U112](93-technical-research-coverage-and-gap-audit.md), [연구98 U117](98-integrated-technical-contracts-and-optional-dialogue-study.md), [연구105 U123](105-legacy-core-bridge-and-integration-transition-study.md) 이후를 재감사. [구조화 장부](research-data/integrated-technical-audit-register-v0.1-2026-12-02.json). D01 싱글플레이, D18 턴제 방향, D24 농어업/축산·자급 경영 제외, D25 기능 추상화, D26 회차 지역 고정, U87 균형·U21 제품 동결 유지. 저장소·실제 소스·기존 결과/CI·이슈 읽기 대조. 새 실험/실측/권리의 최신 전수 재검증이나 제품 개발 승인 아님.

## 1. 실제 baseline과 위생

전체 recursive tree (truncated=false) blob 174→283, 신규109/수정16/삭제0, 총125. compare 125개, 경로 일치 true. 최초 tree 조회 수정15와 compare 수정16 차이가 있었고 중간 재조회에서 125/125 확인했으며 본 장부에 최종 조회 결과를 기록한다. 제품/시제품/시나리오/시험/워크플로/package 등 연구 범위 밖 변경0. 기존 research-data 68 및 experiments 9 blob 보존 true. PR #18 Draft/open, main 대비82 ahead/0 behind. main, prototype/playable-v0.1(0 ahead/122 behind), research/u97-action-outcomes 세 브랜치 확인; 역사적 시제품 브랜치 보존, 삭제/병합하지 않음.

[기준 head CI #46836290718](https://github.com/JDeun/servive-game-project/actions/runs/46836290718) success. 실제 [워크플로](../.github/workflows/prototype-checks.yml)는 Node22 Ubuntu의 npm test(기존 [8개 suite](../tests/run.mjs))와 Playwright Chromium test:browser를 실행. job/step success 확인. U97~136 연구 전체 재실행은 아니며 이번 새 CLI/CI 실행·검사 수 재계수 없음. package.json 런타임 의존성 선언 없음.

실제 #15 T01~10 전부 체크 미완료, #17 CAT00, #2 R00 및 #9 R07/#12 R10/#13 R11/#14 R12 열림(7 issue, PR 제외). #16 C00 closed, R01~12의 8개 closed(#3~8/#10/#11) 확인. 기존 문헌 종료와 기술·제품 승인·실측을 구분.

## 2. 확인한 기존 실행 근거

19개 U119~136 결과 JSON의 과거 통과 수 및 실행 범위를 읽어 대조. 이번 새 실행이 아니고 서로 다른 조건/회귀를 합산하지 않는다.

| 연구 | 보고된 검사 | 범위 |
|---|---:|---|
| U119 | 22/22 | [결과](../experiments/u119-contact-policy-mock-results.json) — trusted-label mock, no model |
| U120 | 30/30 | [결과](../experiments/u120-integrated-asset-action-contact-results.json) — synthetic |
| U121 | 32/32 | [결과](../experiments/u121-observation-authority-boundary-results.json) — synthetic projection |
| U121 reception | 27/27 | [결과](../experiments/u121-channel-reception-results.json) — synthetic reception |
| U122 | 35/35 | [결과](../experiments/u122-integrated-observation-asset-reception-results.json) — synthetic integration |
| U123 | 20/20 | [결과](../experiments/u123-core-save-bridge-results.json) — actual Core read-only bridge |
| U124 | 24/24 | [결과](../experiments/u124-core-action-ledger-results.json) — actual Core reconciliation |
| U125 | 29/29 | [결과](../experiments/u125-independent-asset-ledger-differential-results.json) — scoped differential, 107 actions |
| U126 | 26/26 | [결과](../experiments/u126-asset-repository-transaction-replay-results.json) — actual Core compatibility, in-memory |
| U127 | 31/31 | [결과](../experiments/u127-nested-asset-content-and-attachment-results.json) — synthetic V2 |
| U128 | 33/33 | [결과](../experiments/u128-functional-repair-and-finite-input-results.json) — synthetic V2 |
| U129 | 38/38 | [결과](../experiments/u129-repurposing-salvage-space-results.json) — synthetic V2 |
| U130 | 44/44 | [결과](../experiments/u130-integrated-action-registry-results.json) — synthetic registry |
| U131 | 24/24 | [결과](../experiments/u131-npc-policy-upstream-reuse-results.json) — separate U130 extension + Yuka |
| U132 | 25/25 | [결과](../experiments/u132-upstream-scheduler-routing-results.json) — U102 queue and U130 route adapter |
| U133 | 30/30 | [결과](../experiments/u133-broadcast-energy-routing-results.json) — U132 extension |
| U134 | 29/29 | [결과](../experiments/u134-shared-energy-service-results.json) — U133 extension |
| U135 | 29/29 | [결과](../experiments/u135-long-horizon-economy-results.json) — U134 extension |
| U136 | 25/25 | [결과](../experiments/u136-population-lod-and-aggregate-results.json) — U135 extension and independent scale kernel |

U132~136의 ownPins 참조20개, U131의 별도 U130 pin 1개, U126의 실제 Core/contracts/termination/winter-demo 4개를 기준 tree와 대조해 일치 확인. 구조화 장부의 treeBlob은 파일 tree 참조이며 이번 바이트 재계산/실험 재현의 증거가 아님. U135/136 44/44는 경제/LOD 비활성 호환. U136 1만 인구/960 비교 turn은 좁은 동질 kernel로 실제 CPU/RAM/전체 save 또는 1만 full NPC 실행 아님.

## 3. 기술 통합의 주요 공백

[Core](../src/simulation/core.mjs)는 prepare/dispatch/view/save/restore, flat bag과 장소별 stock, 분 단위 body/advance/transit/termination. [contracts](../src/simulation/contracts.mjs)는 core-save-v0.2/configBinding 및 JSON 검증. [prototype/model](../prototype/model.mjs)은 이 API/view에 결합하고 moveEstimate는 Core 수식을 재현. U126은 실제 Core를 hydrate하여 engine.dispatch를 호출하는 V1 연구 adapter. U130은 별도 registry, U131은 별도 U130 extension, U132는 U102 queue와 U130 route 각각 실행, U133~136은 실제 연구 source-patch 체인. **U126과 V2+가 하나의 제품 API로 통합된 상태가 아니다.** 연구용 Function/문자열 치환 체인을 제품 엔진으로 복사하지 않는다.

| ID/우선 | 공백 | 근거 및 영향 | 후속 |
|---|---|---|---|
| A01 P0 | 실제 Core↔V2+ 단절 | U126은 engine.dispatch를 호출, U130~136은 별도 연구 state/registry를 source patch로 확장. 제품의 prepare/dispatch/view/save/restore 및 prototype/createSession과 연결되지 않음. | U138: 정식 versioned API·legacy parity와 의도 변경; 승인 후 V1부터 수직 이행. |
| A02 P0 | 시간·원천 정본의 불일치 | 현행 분 단위 생리/이동/종료, U102 사건 큐와 U130 stage/tick은 동일 제품 clock 아님. 경제 lot·물·전력·실물 ledger의 일반 참조/단위 통합 없음. | U138: 동일시각 phase/이벤트·ID·원천/소유/부분 효과·rollback 규칙과 교차 oracle. |
| A03 P0 | actor/관측/정책 분기 | U131은 별도 U130 extension; U135 자동 정책, U136 제한 주민 record와 완전한 NPC·관계/접촉·LLM은 미통합. U119 수동 label. | U138: actor/knowledge/projection/typed intent·동의·실패·접촉, V3 고정 선택지, V6 LLM 선택형. |
| A04 P0 | 실제 지리/초기 manifest와 지원 범위 | T05 허용 원천·동일지역 결합·유한 배정/재현 미실행; CAT31/1119와 제품 역할·행동·시나리오 범위 미확정. | U139: 권리 확인된 작은 표본/가상 대체, 고정 manifest, 지원/보류/제외 및 사용자 범위 결정. |
| A05 P0 | 검증/재현 구조 | CI는 legacy suite만; 연구 runner가 고정 소스 읽기/문자열 치환/Function 평가·외부 checkout에 의존. 보고서 성공과 활성 통합 회귀는 별개. | U140: 재현 명령/fixture/성공 실패 근거·research CI 분리, 제품에서 source patch 금지. |
| A06 P1 | 영속 저장·마이그레이션 | core-save-v0.2와 연구 save/replay는 별개. in-memory commit이 디스크 내구성 아님; legacy의 없는 원천/과거 이력은 복구 불가. | U138 판본/새 회차/기존 회차 보존 명세, 승인 후 atomic storage 및 필요시 copy migration. |
| A07 P1 | 기기·권리·사람·배포 | 1만 인구 kernel은 전체 제품/실제 성능 아님; 지도/모델/플랫폼 권리, 한국어/콘텐츠 등급·UX·비용 미결. | U140 측정/승인 계획 및 #9/#12/#13/#14/#2; 실제 통합/사람/기기 검증은 해당 gate에서. |

P0/P1은 연구 및 전환 위험 우선순위 H, 실제품 버그 수/완성도 아님. P0의 계약·범위·검증 계획은 개발 승인 전 구체화하되 실제 구현·기기/사람 검증을 설계 완료와 혼동하지 않는다.

## 4. T01~10 전수 대조

10/10 연구 영역에 근거가 있는 것과 체크 종료는 별개. 각 기술의 근거/미결 및 검증 가능 acceptance 후보를 기록한다.

| 기술 | 현재 근거 | 남은 공백 | 다음 |
|---|---|---|---|
| T01 | U123~126 actual Core 호환; U130~136 별도 확장 | 실물/lot/전력/물/코호트 원천과 실제 API·save 통합 | U138 통합 계약 → V1 |
| T02 | U102/132 큐; U130~136 단계/replay | 분 단위 Core와 합성 tick·독립 큐, 동일시각 우선, RNG/취소/종료 | U138 clock/phase/ID → V1/V2 |
| T03 | U127~130 대표 행동; U134/135 서비스/이전 | 31/1119, registry-definition binding, 격자/무게·차량·제한 자연획득, 비용/권리 | U138 registry, U139 범위 → V2 |
| T04 | U121/122, U131 별도 Yuka/증거; U135 제한 정책; U136 주민 | 동일 actor/정책/동의/관계·실제 주민 full actor 통합 | U138 actor/projection/intent → V3 |
| T05 | U107~111 선행 조사; U132 합성 경로 | 실제 허용 데이터/그래프/시설·seed manifest/유한 배정·GPS/오프라인 | U139 원천/manifest 및 #9 → V5 |
| T06 | U128/133/134 합성 실행 | 초기 실물·운영/호환·장기 예약·다중 공급/시설 | U138 공유 자원 + U139 범위 → V4/V5 |
| T07 | U102/132, U136 소규모 통합 및 1만 동질 kernel | full actor/이질적 근사·실제 region/index/CPU/RAM/save/기기 | U138 identity, U140 계획 → V5/V6 |
| T08 | U114 storylet 설계, U118 평가셋, U119 mock22, U133 통신 | 거시 사건·서사 선택/충돌, 실제 접촉·한국어/안전·등급 | U138 contact/event, U139 시나리오 → V3/V5/V6 |
| T09 | U135 40tick/거래/배급, U136 배경 소비 | 다수 NPC·집단/관계·장기 이주/가치/화폐·공급·인구 변화 | U139 첫 범위 → V5 |
| T10 | U117/U123~136 기록, U137 감사 | 안정 API·재현/플랫폼·비용/권리·성능/사람/승인 | U138~140 + #2/#9/#12/#13/#14 |

| 기술 | 종료/이관 기준 후보 |
|---|---|
| T01 | 기존 의미/시간·소유·단위·일회 이전, 단일 정본, 검증과 rollback |
| T02 | 시간/생리/이동/임계/종료 일치, 분할턴·충돌 및 stale 취소 |
| T03 | 지원 행동마다 전제/효과/원천/실패/부분 결과·근거, 미지원 명시 |
| T04 | 개인 지식·동의/재계획·실제 인계, hidden paired 검수, 규칙 fallback |
| T05 | 권리·출처·CRS/판본·연결 품질, 초기 배정/재현·D26 |
| T06 | 유한 원천과 가동/수리/회복 분리, 전력·급수·통신의 실패 보존 |
| T07 | 인구·자원·이력 보존; 장기 오차/기기·저장/latency 측정 |
| T08 | 고정 선택지 완주, 정본·개인 지식 경계, 실제 LLM 별도 평가 |
| T09 | 유한 공급·합의·이전·품질/출입·소속 보존, D24 준수 |
| T10 | 계약·증거·수직 검사 계획·제외/이관·실제 승인 |

기존 T 체크/이슈 상태를 수정하지 않는다. 연구 단계에서 결정할 계약/검사/제외·보류를 명시하고 구현 이후에만 가능한 테스트를 후속 게이트로 구분한다. U21/R00 승인 전 기능 개발 재개 금지.

## 5. 카탈로그 감사

[원본](research-data/action-unresolved-register-v0.1-2026-12-02.json) rules31, impact_count합1119, targets길이합1119, 기존 상태 unresolved 유지. 259대상×12축=3108 판정에서 31개 공통 규칙의 상속 결과. 원본 DB/판정 수정·SQLite 새 실행 없음.

| 주원인 | 규칙 | 상속 판정 칸 |
|---|---:|---:|
| 작업 명세 | 6 | 831 |
| 대상·구성 표현 | 12 | 125 |
| 결합·원천 | 6 | 94 |
| 호환 | 1 | 3 |
| 현재 정보 | 2 | 4 |
| 범위 선택 | 4 | 62 |

831칸 작업 명세는 대표 수리/전용/회수의 연구 결과를 모든 물건의 실행 허용으로 바꿀 수 없다. U139에서 첫 시나리오와 선택을 바꾸는 대표 과제별 지원/명시 미지원/보류 및 근거·출력·비용/부분 진행·호환을 연결. 원본31/1119 그대로, 범용 규칙의 상속 수가 제품 우선순위 자체는 아님. 모든 물품의 상세 레시피/실물 위험 절차 및 D24 제외 기능 구현을 요구하지 않는다.

## 6. 오픈소스 도입 후보의 처분 H

| 후보 | 기존 권리/핀 | 권고 | 조건 |
|---|---|---|---|
| tinyqueue | ISC; 3.0.0 6f4349d4 | 우선 후보 | U132 U102 parity, raw heap guard/seq/cancel; 단일 제품 큐 및 실측 |
| ngraph.path | MIT/내부 ISC 고지; 1.6.1 3dba5d04 | 조건부 우선 | U132 1176쌍, blocked callback 반례; 관측 그래프·경로 검증 및 실제 지도 |
| Graphlib | MIT; b68a0f91 manifest 4.0.9-pre/bundle4.0.8 | 제한 후보 | U134 SCC/위상 정렬만; 버전·build·단순 그래프 대비 효용 |
| Yuka | MIT; 0.7.8 10591304 | 조건부 | U131 단순 argmax 대비 이점 미입증; 복합 목표 생명주기 필요 시 |
| Ensemble | BSD-4-Clause; 8b74bdec | 참고/도입 보류 | U105 일부 모듈+shim의 예외/조밀 쌍·권리; 전수 일반화 금지 |
| Mistreevous | MIT; 기존 U80 pin | 후순위 조건부 | BT 필요 시 비교, 중복 정책 상태 금지 |
| Miniplex/bitECS | MIT/MPL-2.0 | 병목 확인 후 | Map/Set 대비 실측 및 stable ID/직렬화 |
| Flatbush/RBush/H3/MapLibre/PMTiles | 각 별도 라이선스 | 지도 입력/표시 후 선택 | 정적/동적 색인·실제 지도/오프라인/권리 |
| Mesa/SimPy/OR-Tools/CDDA/Concordia | 기존 조사 권리 참조 | 연구 참고 | 전면 포크/전지적 최적화/LLM writer 불채택 권고 |
| llama.cpp/Qwen/Phi | 런타임·모델·변환물 별도 | 선택형 V6 | 직접 1:1, 한국어/기기/비용/등급/권리 및 fallback 검증 |

새 채택·전체 최신 버전/전이 라이선스/실제 설치 및 권리 확정 없음. 범용 heap/graph/공간/표시 라이브러리는 검증 후보부터 비교; 생존 도메인·권위 자원·개인 지식·시나리오는 자체 계약. 기존 web prototype 기준 유지, 최종 PC/모바일·렌더러·상용화 선택 없음. 전체 LLM/분산 서버/도시 전 인구 정밀 모사/중복 ECS를 필수로 만들지 않는다.

## 7. 연구 종료 방향과 승인 이후 구현

새로운 독립 모델을 반복 확대하지 않고 근거를 oracle/반례로 고정하고 남은 공백만 연구한다.

| 단계 | 분류 | 목표 | 완료 조건 |
|---|---|---|---|
| U138 | 개발 전 연구 | 버전 고정 통합 API 및 회귀 계약 | 정본 world/asset/lot/actor, clock/phase, command/outcome, knowledge/observation, journal/save, Core 호환 vs 의도 변경 및 좁은 회귀 기준. |
| U139 | 개발 전 연구 | 첫 범위·실제 지역/카탈로그 manifest | 사용자가 선택할 MVP/시나리오·지원 및 명시 보류, 허용 자료와 작은 가상/허용 표본 유한 초기 배정 및 D26·#9/#17. |
| U140 | 개발 전 연구 | 재현/검증·비용 및 실제 승인 계획 | 연구/제품 CI 분리, 고정 fixture와 실제 기기/사람·권리·배포 검증 계획, #2 승인 전 동결. |
| V0–V6 | 승인 이후 구현 | 단계별 실제 수직 이행 | V0 기존 기준→V1 단일 자산→V2 행동/시간→V3 개인 관측/1 NPC·고정 선택지→V4 통신/전원→V5 세계/사회/LOD→V6 선택 LLM·최적화. |

U138~140은 연구 종료용 제안 순서이지 확정 기한/사용자 승인 아님. 실제 기술 게이트의 종료 및 사용자 승인과 연결하고 제품 전체의 실측을 개발 이전에 달성했다고 주장하지 않는다. 기존 core-save-v0.2는 기존 방식 보존, 새 구조는 새 회차에서 시작하는 권고. 호환 필요 시 별도 opt-in copy migration, 원본 백업/원자적 저장·실패 복구, 없는 과거 원천의 소급 생성 금지. U123의 V0~6 진행/의존성을 사용하고 새 제품 인터페이스에서는 기존 의미·시간·생리·UI·종료의 회귀와 명시 의도 변경을 분리한다.

## 8. 감사 판정

연구119/장부/README 추가·갱신만 수행. 제품/DB/기존 실험/기존 시험/의존성 변경 없음. T01~10/CAT/R00 및 R07/R10/R11/R12 열린 상태, 새 D-ID/개발 재개/정식 도입 없음. PR #18 Draft 유지, 기존 브랜치 재사용. 다음 U138 정식 통합 인터페이스와 회귀 계약 정리.
