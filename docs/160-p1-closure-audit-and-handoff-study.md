# U175 — P1-C6 종료 감사 및 이관 판정

2026-12-03 KST · 기준 main `70fdad80f442eacd3714e81ff744800f52f9d5d6`. [U174 연구159](159-domain-effect-and-dynamic-job-lifecycle-study.md). D18/D24/D25/D26/U21 및 U168 UI 미정/U169 가변 후보 유지. **종료 불가(blocked)**. 초안/합성 실험의 단언 수를 완성률로 사용하지 않는다. 실제 군사 발생률·공격·시간/위치/효과·위험/피해·의료 모델 없음.

## 1. 재현 및 정적 감사

[감사 장부](research-data/p1-closure-audit-v0.1-2026-12-03.json). main 고정 tree 425 entries(truncated=false)를 확인하고, 4개 입력/12개 실행 코드/12개 결과 blob metadata를 조회했다. 두 번의 분리된 격리 JS 실행에서 각각 저장소의 정확한 함수 본문과 고정 파싱 입력으로 재실행, canonical JSON 전체를 저장 결과와 비교. native import/file I/O/byte hash/CLI 실행 아님.

| 연구 | 재실행 | JSON 전체 일치 |
|---|---|---|
| U161 | 17/17 | 통과 |
| U162 | 23/23 | 통과 |
| U163 | 20/20 | 통과 |
| U164 | 30/30 | 통과 |
| U165 | 28/28 | 통과 |
| U166 | 30/30 | 통과 |
| U167 | 52/52 | 통과 |
| U170 | 28/28 | 통과 |
| U171 | 74/74 | 통과 |
| U172 | 101/101 | 통과 |
| U173 | 127/127 | 통과 |
| U174 | 152/152 | 통과 |

12/12 재현. 8/8 정적 확인(51정의/19효과/51정책/미정/14기준) 통과. U174 152단언은 기존 회귀 포함, 이전 버전 합산 금지. 기존 14개 M은 제한 검증. local Node v22.16.0 존재, 실제 git ls-remote 시 GitHub DNS 실패. [native runner](../experiments/u175-p1-native-reproduction.mjs) 작성: read-only, 원본/결과/입력 Git blob 실제 바이트 검사 후 별도 Node 프로세스 및 전체 JSON 대조. 이번에 native에서 실행하지 못했다. 기존 prototype CI는 연구 suite CI가 아니다.

## 2. 실제 종료 반례

U174 원본에 별도 연구 probe를 삽입한 함수 실행으로 검증. [재현 코드](../experiments/u175-p1-closure-counterexamples.mjs) 원본 변경 없음. 첫 probe는 삽입 변수명이 기존 함수와 중복되어 실행 오류였고 block scope로 분리한 뒤 실행했다.

| ID | 기대 | 관측 | 판정 |
|---|---|---|---|
| C6-B01 | terminal actor cannot be revived by ordinary actor-config | {"alive":true,"choices":6} | 미해결 |
| C6-B02 | completed dynamic receipt must remain bound to originating actor | {"rejected":false,"requestStatus":"pending"} | 미해결 |
| C6-B03 | duplicate final job receipt rejected on restoration | {"duplicateRejected":false} | 미해결 |
| C6-B04 | duplicate semantic shipment must not be committed twice even with different event IDs | {"source":3,"site":2,"committed":2} | 미해결 |
| C6-V01 | missing pending job completion rejected | {"rejected":true} | 통과 |
| C6-V02 | wrong pending actor rejected | {"rejected":true} | 통과 |
| C6-V03 | dynamic request leaves exogenous schedule unchanged | {"same":true,"water":1} | 통과 |

B01 terminal 불가역, B02/B03 final receipt의 소유자 귀속/유일성, B04 같은 배송 identity에 다른 사건 ID를 부여할 때 중복 effect. B04에서 deliveryId는 기존 엄격한 typed 필드가 아닌 감사가 추가한 의미 식별자로, 현 handler가 이를 검수하지 않는 **계약 공백**이다. 서로 다른 배송 자체를 금지하라는 의미가 아니다. P1 semantic ID 및 replay 계약, P3 실제 원천 장부 연동 필요. 반례 수정은 아직 하지 않았다. 별도 알려진 공백: access/use hold와 행동 admission 연결, 동일시각 actor view revision, 지역 행정 batch, 자원 예약/WIP, 임계점/입력 반환, 전역 인구/관계. 이들 중 후속 domain adapter의 책임과 P1 공통 결함 구분.

## 3. 확정 방향과 미승인

사용자 확정 방향: 단일 거시 역사(발발~종결 불변), 플레이어에 독립적인 세계와 가변 외생 사건, 회차 시작 지역 고정, 싱글플레이 턴제, 조건부 상황과 자발적 행동/가변 후보, UI 미정. D27 본문을 MACRO-A 고정 역사/MACRO-B 가변 외생 계획으로 수정. 56일 연구 후보의 존재와 승인 상태를 일치시켰다.

| 항목 | 미승인 |
|---|---|
| DURATION | 56-day authored timeline candidate; actual duration and ending assumptions pending |
| HYBRID | daily macro cycle and variable action time candidate; timing resolution and UX pending |
| CONTEXT | eight authored context concepts remain non-executable; content/first scope decision pending; no real military occurrence or effect model |

43개 제한 정의 및 18개 제한 효과 계열, 8개 context_only 개념 미작성/비실행. 실제 도메인/발생률/시간/지역/효과를 임의 확정하지 않는다. 사용자가 기간 또는 혼합형 시간 후보를 최종 승인하지 않았다.

## 4. 이관 인수 기준

| ID | 단계 | 인수 조건 |
|---|---|---|
| H01 | P2 | region/season/profile: approved civilian geography and rights, L0 fixture or L1/L2 gate, immutable run binding and civilian regional/season profile; no military incidence model |
| H02 | P3 | finite world assets and service functions: stable asset/actor/source IDs, finite manifest, shared functions/placement, domain adapters and semantic source identity |
| H03 | P4 | typed action/result and reservations: authority guards, partial WIP/reservations/thresholds/interruptions, duration/cost, action admission for holds/access |
| H04 | P5 | actor policy and uncertainty: conditional joint game distributions, actor-local knowledge, intent/consent and paired non-leak tests; no actual military rates |
| H05 | P6/P7 | balance and presentation: human evaluation, decision density, performance, UI undecided, platform/rights |

이관은 완료 판정이 아니라 후속 담당/증거의 명시. P2~P5의 실제 도메인 데이터를 P1에서 전부 완성할 필요는 없다. 제품 개발 동결, 기존 R00/T00/CAT, 권리·사람·출시 게이트 유지.

## 5. 종료 판정

| Gate | 판정 |
|---|---|
| R1 | 기존 근거 확보; 결정에 필요한 공백만 조사 |
| R2 | 설계 방향/본문 정합성 보완; 기간/시간/콘텐츠 승인 미결 |
| R3 | 51/19 전수 판정 및 제한 처리 근거; 실제 도메인/프로필·콘텐츠 미정 |
| R4 | 격리 JS 12/12, native blocked |
| R5 | 제한 통합 14/14; 종료 반례 4개 미해결 |
| R6 | **blocked, 동결 금지** |

[종료 장부 v0.11](research-data/p1-research-closure-register-v0.11-2026-12-03.json). 다음 C6-R: B01~04 공통 정본/receipt/semantic identity 수정, 동일 반례 및 기존 회귀 재실행, native 재현 및 범위/승인 audit. 새 독립 모형의 무한 확대는 중단. 기존 제품 코드/카탈로그/이슈 상태 유지, 신규 브랜치/PR 없음.

**후속 U176:** [P1-C6-R 종료 차단 결함 수정161](161-p1-closure-remediation-study.md) · [종료 장부 v0.12](research-data/p1-research-closure-register-v0.12-2026-12-03.json). U175 원본 7개 반례 통과, 4개 차단 결함 제한 수정; native/승인 미결, R6 blocked 유지.
