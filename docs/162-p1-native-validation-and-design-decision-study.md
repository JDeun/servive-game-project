# U177 — P1 native 재현 확인 및 연구 기준선 결정 검토

2026-12-03 KST · 기준 main `a044a7aef9f948b7889e65f1d1bf14140f02b074`. [U176 연구161](161-p1-closure-remediation-study.md) 후속. D18/D24/D25/D26/U21, U168 UI 미정/U169 가변 후보 유지. 실제 군사 발생률/공격 시각·위치·효과·실재 위험 모델 없음. **제한 기술 검증 완료, P1 전체 동결은 사용자 범위 승인 전 보류.**

## 1. Native 실행의 실제 증거

[GitHub Actions #47037212750](https://github.com/JDeun/servive-game-project/actions/runs/47037212750), job 144016304392, head `a044a7aef9f948b7889e65f1d1bf14140f02b074`, Node `v22.23.5`. run completed/success와 로그의 실제 JSON 출력 확인. 12개 고정 suite의 native 별도 프로세스 실행 및 전체 canonical JSON 일치, U176 별도 native 실행·175/175·원래 7 probe·전체 JSON deep equality 확인. 4개 P0 반례의 수정은 해당 연구 범위 native에서 재현. 저장소 실행기 원본/실험값 변경 없음. CI checkout/setup action 런타임 deprecation 경고는 있었으나 테스트 실패 아님. 로컬 DNS 해소를 주장하지 않는다.

| 연구 | native 단언 | 보고서 일치 |
|---|---:|---|
| U161 | 17/17 | 예 |
| U162 | 23/23 | 예 |
| U163 | 20/20 | 예 |
| U164 | 30/30 | 예 |
| U165 | 28/28 | 예 |
| U166 | 30/30 | 예 |
| U167 | 52/52 | 예 |
| U170 | 28/28 | 예 |
| U171 | 74/74 | 예 |
| U172 | 101/101 | 예 |
| U173 | 127/127 | 예 |
| U174 | 152/152 | 예 |
| U176 | 175/175 | 예 |

[실행 및 결정 장부](research-data/p1-native-validation-and-decision-register-v0.1-2026-12-03.json). R4의 **현재 범위 native 재현**을 통과로 변경. R5의 M01~14 및 43/51 제한 정의·18/19 효과, 6 합성 행동의 제한 통합은 native 검증됨. 실제 도메인 연결, 실제 플레이 및 제품 테스트가 아님. 개별 버전 단언 수 합산 금지.

## 2. 56일의 재검토

U163의 2~4시간 입력 예산은 임시 가정이었다. U169 가변 선택지·U170 일일 생활 주기+미시 행동·U176 동적 작업을 반영하면 실제 하루 입력수는 아직 관측되지 않았다. 56일 단일 고정 역사는 그대로 유지하고 **입력 밀도만** 감도 비교. 각 입력 25초, 일별 기타 조작 60초를 고정한 가상 산술:

| 일평균 의사결정 입력 | 총 입력 | 가정상 입력 시간 |
|---:|---:|---:|
| 3 | 168 | 126분 (2시간 6분) |
| 6 | 336 | 196분 (3시간 16분) |
| 12 | 672 | 336분 (5시간 36분) |
| 24 | 1344 | 616분 (10시간 16분) |
| 36 | 2016 | 896분 (14시간 56분) |

동일한 예산 2~4시간이면 평균 약 2.7~7.9회/일에 해당한다. 입력수는 전체 행동 후보 수와 다르며, 여러 실제 행동을 합법적으로 묶는 경우 비용·관측·중단 경계를 보존할 것. 일일 강제 제한·자동 행동 선택·필수 요약 UI 없음. 실제 플레이시간·재미·최적 기간·현실 전쟁 지속 시간의 근거가 아니다. 구체 세계 역사 전체를 여러 분기로 작성하지 않는다.

**권고:** WAR-KR-01 v0.2 56일을 P2~P5의 동일한 기술 검증 기준선으로 유지. 출시용 기간으로 승인하지 않는다. 실제 행동 비용/선택 밀도 및 사람 관측(P4/P6)으로 최종 기간을 확정하고 변경 시 새 콘텐츠 판본을 작성한다. 동일 판본 회차마다 종결일 재추첨 금지. 중앙 차원의 공식 합의 이행 주체가 존재한다는 기존 창작 가정, 지역 기능 장애·종결 후 잔류 상태, 개인 회차 종료 별도 역시 승인 대상. 사용자 '계속'을 이 결정의 승인으로 해석하지 않는다.

## 3. 결정 패킷

| ID | 권고 연구 기준선 | 최종 결정 및 검증 |
|---|---|---|
| DURATION | 56일 단일 고정 상대 연표 v0.2 | 실제 기간/종결 창작 가정·개인 성공 조건, 실제 플레이 밀도 승인 |
| HYBRID | 일일 생활 주기 + 가변 행동 + 단일 정수 분 시계 후보 | 사용자 연구 기준선 승인; P4/P6 해상도·작업 비용·중단/병행·사람 사용성. UI P7 |
| CONTEXT | 8개 작성형 맥락 ID를 비실행 상태로 보존, 민간 상태 변화 분리 | 제한 콘텐츠 범위 명시 승인. 별도 비작동형 창작 표현 작성/검수. 군사 공격 확률·일정·위치/피해 등 모델 없음 |

56일·혼합형 시간·8개 콘텐츠의 미승인 상태를 변경하지 않는다. 이 문서에서 연구 기준선을 권고할 뿐 새 확정 D-ID를 부여하지 않는다. P2~P5 개발 전 단계의 연구는 확정된 D27 구조/동일 pin을 기준으로 이어갈 수 있는 **준비 상태**이나 P1 R6 전체 완료를 가장하지 않는다. 사용자 승인 전 대단계 변경/제품 구현 재개 없음.

## 4. 이관과 중단 기준

| 단계 | 기존 인수 조건 |
|---|---|
| P2 | approved civilian geography and rights, L0 fixture or L1/L2 gate, immutable run binding and civilian regional/season profile; no military incidence model |
| P3 | stable asset/actor/source IDs, finite manifest, shared functions/placement, domain adapters and semantic source identity |
| P4 | authority guards, partial WIP/reservations/thresholds/interruptions, duration/cost, action admission for holds/access |
| P5 | conditional joint game distributions, actor-local knowledge, intent/consent and paired non-leak tests; no actual military rates |
| P6/P7 | human evaluation, decision density, performance, UI undecided, platform/rights |

P1에 남겨야 할 것: 기준선·창작 가정/지원 scope 결정, 잔류 위험 및 이관 승인. P2~P5에 실제 프로필/자산/행동/권위/확률·NPC·관측의 인수 조건 연결. P6~P7 사람·밸런스·성능/표현 검증과 별도 기존 G/R/T/CAT/권리/출시 게이트 유지. 새로운 합성 실행기 무한 확대 금지; 결정에 영향을 주는 반례/근거가 있는 경우만 추가. P1은 아직 동결하지 않는다.

[P1 종료 장부 v0.14](research-data/p1-research-closure-register-v0.14-2026-12-03.json) R4 bounded native pass; R2/R3/R5 partial, R6 blocked on scope/approval. 기존 4개 P0 알려진 반례 native 해결, 전체 결함 부재를 뜻하지 않음. 이번에 신규 연구 실행기/제품/워크플로/브랜치/PR/이슈 변경 없음.
