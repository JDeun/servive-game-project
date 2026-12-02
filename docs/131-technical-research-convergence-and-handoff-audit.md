# U149 — 통합 기술 연구 수렴 및 개발 전환 게이트 재감사

2026-12-02 KST. 기준 main `4f2b8518d17157347dbde1d4c74518e47f4660cb`, 이전 통합 종료 감사 U140 `3befdc75121283dd337f220eb8213a2607cce10d`. [U137](119-integrated-technical-audit-and-transition-gates.md), [U138](120-canonical-world-interface-and-transition-contract.md), [U139](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [U140](122-reproduction-verification-and-release-gates-study.md), U141~148. [구조화 재감사 장부](research-data/u149-technical-research-convergence-register-2026-12-02.json). #2/#9/#12/#13/#14/#15/#17. D01 싱글플레이/D18 턴제/D24 생산 경영 제외/D25 기능 추상화/D26 회차 지역 고정/U87/U21 유지.

## 1. 증거 및 저장소 감사

두 고정 tree의 blob metadata 전수 대조: 293→317 파일, 추가24(연구 문서8·실험/결과16), 수정 README 1, 삭제0. U137 보호 제품 경로21/21 및 기존 결과19/19 blob 일치. [기준 제품 CI #46849365775](https://github.com/JDeun/servive-game-project/actions/runs/46849365775) 성공: 실제 job의 npm test와 Chromium browser step을 확인했다. 새 연구 suite를 CI에서 실행한 것이 아님. #15 T01~10 전부 미체크, CAT00 및 R00·R07/R10/R11/R12 열림. #16 C00 종료 및 R8/12 유지. 열려 있는 PR0. PR #18은 U138에서 병합됨(#2/#17의 예전 미병합 문구는 당시 이력). 기존 브랜치 prototype/playable-v0.1 및 research/u97-action-outcomes는 main 대비 고유 커밋0, 각각 217/12 뒤처짐; 삭제는 하지 않았다.

| 연구 | 기록의 명명 검증 | 실제 증거 범위 |
|---|---:|---|
| [U141](../experiments/u141-historical-korean-osm-quality-results.json) | 12/12 | isolated JS; pinned historical OSM |
| [U142](../experiments/u142-building-source-conflation-results.json) | 16/16 | isolated JS; actual historical cached records |
| [U143](../experiments/u143-business-address-candidate-results.json) | 14/14 | isolated JS; mixed third-party observations |
| [U144](../experiments/u144-gis-region-gate-results.json) | 19/19 | native Python sample-only plus synthetic assertions |
| [U145](../experiments/u145-region-role-capacity-manifest-results.json) | 24/24 | isolated JS; authored L0 and matching |
| [U146](../experiments/u146-composite-allocation-results.json) | 11/11 | native Python MILP; projected legacy fields and synthetic cases |
| [U147](../experiments/u147-dynamic-capacity-transition-results.json) | 40/40 | isolated JS; fixed-identity dynamic capacity |
| [U148](../experiments/u148-incident-loss-recovery-lineage-results.json) | 39/39 | isolated JS; finite-token incident/repair model |

이번에는 고정 결과 본문과 repo 파일 pin, 판정의 일관성 등 **16개 정적 감사 조건**을 실행했다. 이전 결과의 검사 수는 합산하지 않으며 엔진 재실행/재현/실기기/사람/새 지리 취득은 아니다. U144 native는 377 전수 GEOS가 아닌 19개 표본, U146 native는 기존 bag/item 필드 projection 및 합성 MILP이며 CP-SAT 미실행. U143 공식 상가 원본과 고정 관측 snapshot 미확보. U145~148은 별도 가상 연구 모델. 실제 L1/L2 region package 생성0.

## 2. T01~T10 수렴 및 이관

| 영역 | 추가 근거 | 다음 단계 |
|---|---|---|
| T01 권위 상태·자산·저장 | U147, U148 | V1→V2: V1 single ledger legacy parity; V2 typed placement/lineage, dynamic deficits; durable save and rollback X01/X04/X05/X12 |
| T02 시간·사건·예약 | U147, U148 | V1→V2: one minute clock and stable phase/seq, due effects and interrupts; eliminate synthetic independent tick; X03/X06/X07 |
| T03 행동·카탈로그 | U145, U146, U147, U148 | V2: approve slice; define concrete actions only for selected axes, including the 2 next-vertical cells if adopted; X05 |
| T04 NPC·기억·관계 | 기존 U137~140 유지 | V3: actual actor-bound projection, consent and transfer, one NPC and fixed choices, paired hidden-state regression X08 |
| T05 실제 지도·월드 생성 | U141, U142, U143, U144, U145, U146 | V5 / real-region gate: L1/L2 blocked; rights, synchronized approved raw data and topology/identity/CRS; approved L0 only is conditional; X10 |
| T06 서비스·에너지 | U146, U147, U148 | V2→V4/V5: unify finite inputs, shared power/water and actual service; compatible claims, WIP, no double debit; X05/X09/X11 |
| T07 LOD·성능 | 기존 U137~140 유지 | V5/V6: full-vs-aggregate error, actual device CPU/RAM, save and latency; no new LOD model without bottleneck |
| T08 사건·서사·LLM | U148 | V3/V5; optional V6: typed authoritative events/storylets; actor-local direct-contact only optional LLM, held-out Korean and safety/fallback tests X08/X13 |
| T09 장기 사회경제 | 기존 U137~140 유지 | V5: long-run multi-NPC/finite external supply, claims vs actual transfer; retain D24 exclusions X11 |
| T10 통합 명세·검증 | U141, U142, U143, U144, U145, U146, U147, U148 | preapproval→V0–V6: G04 actual reproduction, G06/G07 people and rights, G08/G10 decisions; X01–X13 actual integrated regression |

주요 후보·대표 반례·명세는 현재 범위에서 수렴했다. 연구의 추가량을 완성률로 환산하지 않는다. 모든 T 체크는 open이며 실제 사용자 승인, 구현과 통합 회귀, 측정을 각각 별도 책임으로 유지한다.

## 3. 실제 통합 시 충돌/중복 처리

| 기존 위험 | 확인된 경계 | 이행 기준 |
|---|---|---|
| A01 P0 — Core / independent research models | U126 calls Core; U147/U148 use private synthetic state machines. U148 did not import U127–129/U147. New independent asset models cannot become parallel truth. | V1 preserve actual prepare and 15 legacy commands; V2 add selected stage effects through one versioned registry and one writer; X01/X04/X05. |
| A02 P0 — clock and request/effect accounting | Core minute/death/deadline rules differ from synthetic ticks in U148; U147/U148 private revisions are not actor viewNow/viewRev. All exceptions treated as rejected; accepted-only replay excludes failed receipts. | One integer minute clock, stable phase/seq; public actor-bound receipt with pending/final and conflict; separate gameplay failure, system_error, and time/no-effect; X03/X06/X07/X12. |
| A02 P0 — ledger and capacity | U148 reserved is exclusive token holder; U138 reserved is subset of available. These are distinct representations of the same constraint and must not be added together. U147 fixed mass differs from U148 material-derived mass. U146 solver is a proposal only. | Explicit adapter for balance, reserved subset, WIP/install/lost, origin and unit; verify latest condition and same snapshot before commit. Preserve ID and derive mass once; no second balance. |
| A03 P0 — actor and observation | U131–136 actor/LOD extensions are not actual product actor API; U147/U148 trusted channel is not authentication or consent; direct dialogue remains optional. | V3 actor-bound intents and projection, no hidden cause/ID disclosure, actual rights on commit; rules-based complete slice; V6 model optional. |
| A04 P0 — geo, allocation and content scope | Historical caches and sample GIS do not clear rights or common snapshot; U145 L0 unit allocation, U146 joint option solver do not create real region or automatic stock. | Select L0 first only with explicit approval; actual-region pilot/release requires G02. Selected catalogue axes and role/manifest contract; no nearest/unknown automatic merge. |
| A05 P0 — reproduction | U140 native runner covers five prior reports only. U141–148 require different inputs; U143 original observation snapshot not persisted. CI tests legacy prototype, not new research. | G04 reexecute self-contained pinned JS first; actual upstream checkouts and external inputs separately; compare exact canonical outputs with explicit metadata exceptions; report blocked vs failed vs reproduced; no overwrites. |
| A06 P1 — durable save | Accepted journal replay and snapshot equality are not disk transaction, authentic history, crash recovery, rejected receipt persistence or legacy migration. | V1 onward new versioned envelope and atomic write/failure injection, pinned binding; preserve legacy save; migration optional with backup. |
| A07 P1 — people, rights, hardware and release | No new device, user observation, model evaluation or licensed shipping evidence. U144/146 native runs are bounded research. | G06/G07 before scope approval; G08/G10 explicit selection and approval; G05 during actual V1–V6; G09 optional LLM only. |

U138의 14 논리 객체/6 API 경계(저장·복원 결합)/13 회귀 항목을 기본으로 사용. 독립 모델을 여러 권위 DB로 합치거나 합성 시간/하중/복구 값을 제품에 복사하지 않는다. 단순 unit-slot은 U145의 이분 매칭, 복합 고정 후보는 U146의 MILP 연구 후보, 실제 턴에서는 최신 권위 상태 검수 후 확정. 라이브러리 후보의 신규 채택/전수 성능 비교/추가 탐색은 하지 않는다. 특히 계획·선택과 실제 실행, 소유와 접근, 물리 원천과 예산/예약, 손실과 물리적 소멸, 현재 지식과 사실은 다른 계약이다.

## 4. CAT00 — 첫 구현 범위를 전체 미정 장부와 분리

실제 typed definition 443, action target259×12, 31규칙의 1119 distinct 미정 cell을 다시 열거했다. 원본 판정 변경0. U139 제안 범위는 첫 품목9 + 후속 품목10(그중 산출 전용2) + 맥락14 =33. 그 범위의 미정 cell90 중 현재 제안 action axis와 직접 교차하는 것은 다음 2개뿐이다.

| 원본 대상/행동 | 배정 범위 | 필요한 후속 |
|---|---|---|
| item_variant/parts.common — consume_input | next_vertical_candidate | 채택할 실제 작업별 입력 부분/단위·시점·잔여 기능, WIP/소모와 설치/재회수 구분 |
| item_variant/outerwear.field-shell — repair | next_vertical_candidate | 채택할 고장과 목표 기능·입력/부분 회복·중단/실패·다른 기능 보존 |

나머지는 선택 정의의 기타 축88, 비선택 cell1029. 두 교차 항목도 **V1 기존 동작 보존의 필수 요구가 아니라 V2 후속 후보가 채택될 때의 선행 명세**이다. 현재 2개를 해결/활성화하지 않는다. 전체 1119 cell을 한꺼번에 해결해야 V1을 시작할 수 있다는 전제를 두지 말되, 제외/보류/미정을 승인으로 해석하지 않는다. D24의 생산 제외5와 배경 표현2 guard 유지.

## 5. 남은 연구와 구현의 경계

| 게이트 | 현재 판정 / 다음 실제 증거 |
|---|---|
| G01 | 통합 인터페이스 후보와 단계별 인수 기준 준비, 실제 V1 구현은 승인 후 |
| G02 | 실제 L1/L2 원본·권리·동일 범위/시점·정답/패키지 blocked. 명시 L0 가상 범위를 선택한 경우에만 실제 지도 게이트를 해당 pilot/release 전으로 분리 |
| G03 | 첫 범위/선택 행동 계약 승인, 선택한 2개 후보는 채택 시 명세 |
| G04 | U140 5-suite native runner 실제 실행 미완료. 우선 repo 입력만 쓰는 U145/U147/U148 재현, U146 고정 scenario 파일 검증과 Python 의존성 대조; U141/142/144 full 외부 고정 원본, U143 원래 입력 미보존 및 U131/U136 upstream은 별도 기록 |
| G05 | 실제 구현 이후 전체 CPU/RAM/저장/기기/근사 오차 측정 |
| G06 | 기존 실행 가능한 prototype의 실제 사용자 관찰 및 우선 문제 기록 |
| G07 | 원본 표현/음향/무음 대안의 소수 실제 시안, 개별 권리·제작/수정량 검수 |
| G08 | 첫 시나리오·범위·플랫폼과 출시/비용 조건의 사용자 판단 |
| G09 | 선택형 직접 1:1 LLM만; 실제 모델/한국어/안전/비용/기기·권리 검증 전 보류 |
| G10 | #2/R00, U21 해제 명시 승인. 출시 승인과 구분 |

## 6. 권고: 새 독립 모델 확대 중단, 증거 우선 전환

다음 순서 권고(새 D-ID 또는 승인 아님):
1. U150은 G04의 실제 native 재현 및 차이 보고를 우선하고, 환경/원본 제약은 blocked로 기록한다. 소스/예상 보고서를 자동 수정하지 않는다.
2. #12/#13 기존 시제품의 실제 관찰/시안·권리·제작량 검수와 #14 첫 범위/플랫폼 결정을 준비한다. 실제 지도 자료 확보가 필요하면 #9를 병행하고, L0 최초 구현의 가능 여부는 명시 결정한다.
3. #2의 명시 승인 뒤 V0 기존 기준 → V1 단일 자산 정본·Core parity·영속 저장 → V2 시간/행동·선택한 동적 자산 → V3 개인 관측·NPC 한 명·고정 선택지 → V4 통신/전원 → V5 가상 지역/사회/LOD → V6 실측 기반 최적화 및 선택형 LLM. X01~X13 실제 통합 검증은 해당 단계에서만 완료 처리.

**현재 범위의 광범위 기술 후보 탐색 및 독립 toy-model 반복 확대를 중단할 것을 권고한다.** 새 의사결정, 전체 기술/카탈로그/권리/사람/실행 완료, 개발 재개 또는 출시 승인 아님. #2/#9/#12/#13/#14/#15/#17 및 모든 T 체크 열린 상태 유지. 이번 감사의 산출물은 정적 문서/JSON과 README 인덱스이며 제품/DB/실험 원본/워크플로 변경 없음.
