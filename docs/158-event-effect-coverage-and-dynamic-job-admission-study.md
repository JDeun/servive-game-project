# U173 — P1-C5a 사건 효과 전수 감사·공통 처리·동적 의도 예약 보완

2026-12-03 KST · 기준 main `9492a474be88ff3269c9dbb65f082a88631c4199` · [U172 통합157](157-integrated-hybrid-calendar-recurrence-and-local-effects-study.md). D18/D24/D25/D26/U21, U168 UI 미정, U169 가변 후보 유지. 56일과 혼합형 시간 연구안은 승인 전. **P1 완료/제품 개발 재개 아님.** 실제 군사 사건의 발생률·공격 시간/위치/효과·실제 기반시설/지역 위험, 의료/환경 위험 계수 없음.

## 1. 전수 coverage

U172의 실제 코드 blob `47a25e4b75ca09d77ba6c75f3e1ccfb0a1b97272`에서 19개 구간 수정. 기존 3개 pin/history/catalogue/policy 원본 유지. [실행 범위 장부](research-data/world-event-execution-coverage-v0.1-2026-12-03.json)에 51개 정의의 scope/origin/guard/effect와 판정 및 19개 효과의 연결·지원 수를 기록. **제한 핸들러는 최종 도메인 규칙의 완성을 뜻하지 않는다.**

| 상태 | 정의 수 |
|---|---:|
| deferred_content | 8 |
| legacy_limited | 15 |
| common_contract_limited | 17 |
| deferred_asset | 1 |
| deferred_actor | 7 |
| deferred_health | 2 |
| deferred_authority | 1 |

기존15 + 신규17 = 32/51 제한 실행, 미지원19. 19개 effect 중 12개는 정의 전부에 제한 handler, 1개는 일부 정의만, 6개는 미지원. 신규는 SVC의 일반 가상 서비스7, hazard3, access3, assessment1, use_hold1, release2. 실제 power/일반 서비스 상태 계약·도메인 guard·자산 사용의 통합을 모두 구현한 것이 아니다.

미지원은 창작 맥락8(작성형 기록만, 군사 생성/실제 위험 모델 없음), 차량 상태1(P3/P4), 사회/인구/행동 결과7(P4/P5), 보건 수요2(P4/P5), 국지 행정1(권위 resolver). 삭제하거나 확률0으로 바꾸지 않는다. C5b 및 이관의 승인 기준 필요. 기존 카탈로그 원본 불변.

## 2. 공통 효과 제한 실행

신뢰 fixture가 사전에 명시한 민간 상태 사실 evidence의 ID/정의/대상/op/전체 args와 일치할 때만 적용, 1회 사용, 재사용/다른 payload 거부. 실제 원천 인증이나 서비스 상태·인체 평가·시설/작업 증거를 자동 판정하지 않는다. 모든 대상은 가상 추상 기능 및 장소/자산이다. 신규 service의 대상별 종류 연결, hazard/접근/사용 보류의 scope/episode identity 검수, start/end의 기록. 동일 episode ID 재사용 금지. hazard 종료는 실제 손상/재고 변화 없음. 접근 해제는 대상/episode/effect 종류 일치 시 해당 원인만 해제. 가상 asset의 assessment는 현재 revision 및 site/asset 연결 확인, use_hold는 해당 최신 명시 hold 평가를 요구, clearance는 더 최신 명시 clear 평가로 정확한 hold 하나만 해제. 같은 대상의 다른 hold 보존. 실제 사용/이동 admission에 이 장부를 통합하는 것은 아직 미완료이며 실제 안전 판단 아님. 기존 15개의 효과 처리 및 유한 토큰 보존 검증 재실행.

## 3. 공유 대상 결함

U171/U172는 같은 집 창문의 상태를 actor마다 보관했다. 새 판본에서 homeWindowCovered를 공유 정본으로 옮기고 현재 같은 장소에 있는 인물에게만 projection. 같은 창문을 두 인물이 동시에 보완하려 해도 완료 시 현재 정본을 재검수하여 토큰 한 개만 사용, 두 번째는 비용 없는 성공이 아니라 경과 시간 이후 실패. 기존 정렬 정책으로 첫 완료를 확정하는 합성 예시이며 자원 예약/공정성·부분 작업·다중 창문·실제 자산 계보는 후속. 이 값은 실제 물품 전용의 효능/방호 성능이 아니다.

## 4. 동적 의도 예약

고정 외생 manifest와 동적 완료 pending을 분리. 최초 진행 후 actor별 request ID, strict 키·현재 시각, 공개 후보 확인. 동일 ID/payload는 현재 pending/final receipt, 다른 payload는 충돌, stale·두 번째 활성 의도 거부. 요청은 작중 시간을 진행시키지 않고 승인된 job을 예약한다. due 시각에 기존 권위 스케줄러의 phase7 완료를 처리하고 pending 제거. 외생 manifest는 변경되지 않으며 예약 ID namespace 충돌은 거부. 같은 시간에 서로 다른 actor의 작업을 처리하되 세계 시계는 한 개. 종료가 먼저 발생하면 작업을 중단하고 완료 소비 금지. 중간 저장 JSON 복원 및 역순 열거 대조. 이번은 동적 start/completion만, 실제 UI/인증·viewRevision·DB/CAS·자원 예약·부분 완료·동적 cancel/pause/resume/threshold는 미구현. 기존 작성형 pause/resume은 보존하며 동적 job에는 해당 정적 API를 적용하지 않는다. 상태 변조에 대한 인증이나 완전한 pending 정합성 검증 아님.

## 5. 실행 증거

[코드](../experiments/u173-event-contract-coverage-and-dynamic-jobs-study.mjs) · [결과](../experiments/u173-event-contract-coverage-and-dynamic-jobs-results.json). 기존 U172 함수의 수정본을 연결 도구 격리 JS에서 실행. **127/127 명명 단언(기존 101개 포함)**. 신규 정의17개 모두 합성 승인 상태 적용, 정확한 해제/보류·evidence 불일치/재사용·자원 보존·동시 공유 대상 및 동적 요청/완료/복원 검증. 기존 128/64/32/32 비교와 신규 16개 환경/profile의 공통 장부·동적 복원 비교. 14개 M 기준은 제한 통과 유지. 명명 수를 이전 버전과 합산하지 않는다. 실제 Node CLI/CI 및 제품 runtime 미실행.

## 6. 다음 / 종료 장부

[종료 장부 v0.9](research-data/p1-research-closure-register-v0.9-2026-12-03.json) R3/R5 부분, R6 미완료. C5b에서 미지원19의 공통 domain/이관 판정, 동적 pause/cancel/resume 및 pending/revision 반례, 실제 도메인 자산/actor 권위와 격리된 합성 fixture의 간극을 우선 감사. 연구 모델의 검증된 한계와 실제 제품 개발에 넘길 사양을 분리하여 C6 종료 감사 전 승인/근거를 마련. 사용자 승인 전 56일/창작 가정/시간 해상도/실제 지역 및 확률/플레이 밸런스 미정. 기존 제품/이슈 및 연구 원본 유지. 신규 브랜치/PR 없음.

**후속 U174:** [도메인 전이·동적 작업 수명159](159-domain-effect-and-dynamic-job-lifecycle-study.md) · [종료 장부 v0.10](research-data/p1-research-closure-register-v0.10-2026-12-03.json). 43개 제한 handler, context 8개 미실행, R6 미완료.
