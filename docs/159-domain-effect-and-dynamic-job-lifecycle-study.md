# U174 — P1-C5b 민간 도메인 효과와 동적 작업 수명 계약

2026-12-03 KST · 기준 main `b5d29478e627ae1000725e65139c457c697d6742`. [U173 연구158](158-event-effect-coverage-and-dynamic-job-admission-study.md)의 후속. D18/D24/D25/D26/U21·U168 UI 미정·U169 가변 후보 유지. 56일/혼합형 시간 후보 승인 전. **P1 완료 또는 제품 재개 아님.** 실제 군사 사건/공격/위치/발생률/피해·실제 기반시설/차량/건강/전파 모델 없음.

## 1. 범위와 기존 근거

U173의 실제 코드 blob `755ea22c6eaede6204142205fa9999108eeddd76`에서 20개 구간 변경, 기존 세 입력 pin 보존. 기존 [정본 계약120](120-canonical-world-interface-and-transition-contract.md), [인구/안정 ID118](118-population-lod-aggregation-and-identity-study.md), [자산/손실130](130-incident-loss-recovery-and-lineage-study.md), [건강/돌봄53](53-health-injury-illness-hygiene-and-recovery-study.md)를 재검토. 이 모델은 도메인 연구의 실제 모듈 import가 아니며 기존 실행기를 합성 입력으로 확장한 것이다. 기존 연구와 제품 원본 보존.

[전수 범위 장부 v0.2](research-data/world-event-execution-coverage-v0.2-2026-12-03.json) 51종과 19개 효과 계약 대조. 기존32 제한 + 신규11 제한 = 43개 제한 핸들러, 나머지8개 context_only 작성형 콘텐츠 미작성/비실행. 원본 정의 유지. 18/19 효과 계열의 제한 handler, context_only에는 실행 handler를 만들지 않는다. 실제 민간 상태 변화를 배경 label에서 유도하지 않음. 작성형 세계 사실은 명시 승인/판본/고정 역사 불변 및 직접 쓰기 금지를 계약으로 유지. 군사 사건의 구체 구성·시간·지역·확률 또는 작동/피해 산출 없음. 8개 맥락에 대한 실제 콘텐츠 승인/정리 필요; 확률0으로 채우지 않음.

## 2. 11종 제한 도메인 계약

| 계열 | 수 | 실행 범위 |
|---|---:|---|
| 차량 | 1 | 안정 ID, 상태와 revision, stale 거부; 실제 차량 성능·수리 미작성 |
| 이동/도착 | 2 | 동일 P/N actor, 지역/이동중/도착, 명시 trip/동의, 잘못된 도착 및 trip 재사용 거부 |
| 사회/가구 | 4 | 실제 연구 actor/같은 위치, 명시 동의·episode, 분리/재회, 중복/종료; 실제 NPC 의도/관계 엔진 아님 |
| 소유권 결과 | 1 | 이미 승인된 가상의 소유권 이전 결과, 기존 물 토큰 양측 원자적 변경; 강압 행동 방법이나 성공 모델 없음 |
| 보건 수요 | 2 | 독립 가상 수요 episode, 종료 시 다른 수요/개인 건강 유지; 실제 질병/감염/처치/회복 수치 아님 |
| 지역 행정 | 1 | 별도 지역 mode/revision, 국가 고정 사실 불변. 동시 admin 제안 batch resolver는 미구현 |

신뢰된 fixture의 civil-fact 정의/스코프/op/args/1회 사용 검수 후 정본 변경. 실제 증거·권한/동의 인증, 소유권·자산/다인 공정성·전역 인구/LOD 및 물품의 완전한 도메인 통합은 남는다. 이동 중에는 현재 단순 후보를 제시하지 않고 정해진 이동 결과를 기다리는 제한 모델; 실제 이동 경로/선택/중단 엔진 아님. 사회 episode 및 보건 수요의 자동 파생/해결은 하지 않는다. 배경 사건은 실제 도메인 전이와 별도다.

## 3. 동적 job 수명

기존 start/completion에 revisioned pause/resume/cancel 요청과 pending reconciliation 추가. 한 actor의 job만 제어. 현재 시각·job ID·expected revision 검수, 동일 명령 ID/payload는 이전 명령 승인 receipt 반환, 다른 payload 충돌. pause에서 해당 완료 예약 제거하고 경과 및 진행량 보존. resume에서 새 revision의 due=now+remaining 예약, 이전 due에서 완료 효과 없음. cancel에서 pending 제거, 기존 진행 시간 유지, 완료시에만 소비하는 예제의 미소비 물은 보존. terminal에서 pending 즉시 제거. 요청으로 시간 진행 없음. 고정 manifest에 동적 이벤트 추가/변경하지 않음.

저장/실행 경계에서 모든 살아 있는 동적 작업의 예상 pending을 요청/actor/ID/revision/due와 대조해 누락·추가·stale·잘못된 소유자·고아 승인 요청 거부. 이미 취소된 예약이 같은 runTo batch에 남아 있으면 건너뜀. 이 구조 검증은 인증된 save, DB/CAS/저널 내구성 또는 모든 조작 방어 아님. 자원 예약(작업 중 다른 도메인 이전과의 충돌), WIP/부분 효과, 동일 시각 view revision, 자동 임계 중단, 플레이어 입력 경계 반환, 실제 resume 정책/공정성은 후속. 기존 submitResearchIntent는 viewNow 검수이며 완전한 view revision을 구현하지 않았다.

## 4. 실행 결과

[코드](../experiments/u174-domain-effects-and-dynamic-lifecycle-study.mjs) · [결과](../experiments/u174-domain-effects-and-dynamic-lifecycle-results.json). 연결 도구 격리 JS에서 실제 수정 함수 실행, **152/152 명명 단언**. U173의 127개 회귀 이름을 보존하되 새로 지원되는 HLT.health_burden을 거부 대상으로 사용한 오래된 테스트 fixture를 미지원 context 정의로 수정했다. 최초 실행 149/150 실패로 커밋하지 않았고, 수정 후 재검증 및 추가 trip/고아 요청 반례를 실행했다. 11개 신규 정의 모두 적어도 하나의 합성 성공 결과, 잘못된 revision·도착·재회/동의·원천 초과 거부. P/N 두 연구 actor ID 유지, 기존 물 3 토큰 보존. 10분 작업 3분 진행→9분 일시중지→7분 진행(경과19), 완료 1회. 2분 작업 1분 뒤 취소, 물 소비 없음. pause/resume/cancel·중복 명령/stale/타 actor 및 pending 불일치 검수. 기존 128/64/32/32/16 비교 재실행, 신규 16개 합성 환경의 도메인/작업 복원 비교. 실제 native Node CLI/CI·제품·사람·성능 검증 아님. 14개 M 제한 통과 유지.

## 5. 종료 게이트

[종료 장부 v0.10](research-data/p1-research-closure-register-v0.10-2026-12-03.json) R3/R5 부분, R6 미완료. C5b의 제한 실행/범위 감사 결과를 C6 종료 감사 입력으로 전달. 43개 handler는 실제 도메인 구현 완료가 아니며, 나머지 8개를 억지로 실행하지 않음. C6에서 실제 연구 종료의 인수 기준, 기존 선행 연구 및 native 재현, 콘텐츠·기간·혼합형 시간의 승인, 실제 profile/자산/행동/확률 등 후속 P2~P5의 의존 및 제품·사람·권리 게이트를 분리해 판정. 추가 연구가 필요한 결함은 명시하고 완료라고 쓰지 않는다. 제품·카탈로그 원본/기존 issue 유지, 신규 브랜치/PR 없음.

**후속 U175:** [P1-C6 종료 감사160](160-p1-closure-audit-and-handoff-study.md). 정본/receipt/semantic identity 반례 확인, P1 동결하지 않음.
