# U166 — P1-C1 통합 거시 세계 연구 실행기

2026-12-03 KST · 기준 main `08eea32ca701f4793936be3795b04728b339bbe4` · [연구152](152-world-event-generation-and-research-closure-study.md)의 P1-C1. **연구 범위의 제한 통합이며 P1 완료·제품 개발 재개가 아니다.** D27/U160의 보완 검토 및 D18/D24/D25/D26/U21 유지. 실제 전쟁/무기/공격 시각·발생률·영향/지역 위험 지도 모델 없음.

## 1. 실제 연구 데이터와 코드 경계

| 입력 | 고정 Git blob |
|---|---|
| [war-kr-01-timed-history-v0.2-2026-12-03.json](research-data/war-kr-01-timed-history-v0.2-2026-12-03.json) | `63feb0c9ccbb2c608f352acc78f4805edf04fe1d` |
| [world-event-catalogue-v0.1-2026-12-03.json](research-data/world-event-catalogue-v0.1-2026-12-03.json) | `bcb1b6cb0f24dc88c33e0e09b166ac4626607576` |
| [world-event-generation-policy-v0.1-2026-12-03.json](research-data/world-event-generation-policy-v0.1-2026-12-03.json) | `a7649c166b0360302e98553a7456f290d3bb2cad` |

U165의 환경 후보 가중치/무발생·group occupancy·keyed mixer를 **기존 함수 본문에서 적응**하고, U164의 제한·복구·이전/원천·receipt 규칙을 하나의 정본 스냅샷과 이벤트 큐에서 재표현했다. U138/U148 계약과 대조했으나 기존 제품/모듈을 import하여 통합한 것은 아니다. 동일 입력의 코드 본문을 연결 도구 격리 JS에서 실행했다. native 재현용 [코드](../experiments/u166-integrated-macro-world-study.mjs)는 실제 파일을 읽고 Git blob SHA-1(길이 포함 Git blob 형식)까지 확인하도록 작성. Node CLI/CI 실행·실제 byte hash 재현은 아직 별도 검증하지 않았다. 기준 저장소에서 각 blob metadata와 실제 내용은 조회했다.

명시된 **합성 단위 어댑터**로 U165의 8개 abstract slot을 10080 작중 분씩 매핑해 기존 v0.2의 정수 분 clock/종결 경계를 시험한다. 이 7일 단위는 기후/현실 발생률·실제 게임 시간 단위/전쟁 기간의 근거가 아니다. 실제 지역·계절 profile은 P2 후속. 기존 56일은 승인되지 않은 창작 후보 그대로 사용. 군사 관련 7종 및 자연 창작 맥락은 실제 발생 생성에서 제외; 실제 공격·무기·군사 시간/확률/위치/피해 효과를 추첨하지 않는다.

## 2. 통합 상태와 제한 지원

고정 history anchor와 환경 episode start/end 및 작성된 가상 생활 서비스/지원 전이만 schedule에 등록. 동일 정수 시각에서 고정 anchor→episode 종료→시작/전이, 같은 단계에서 stable ID. 이 순서는 연구용 정책이며 일반 batch conflict resolver 아님. 정본 snapshot, 일정(manifest), clock, 사건별 payload fingerprint, journal, rejection 이력. 외생 plan은 seed/profile/고정 recipe에서만 만들고 actor outcome fixture는 별도 공급. 입력 사건의 manifest 일치·작중 시각·scope/정의/typed op 확인, 동일 receipt는 재생, 변경된 payload는 거부, 승인되지 않은 사건·미지원 정의는 실패 폐쇄. manifest는 시험용 신뢰 입력이며 서명·권한/정본 원인/저장 위조 검증이 아님.

| 제한 핸들러 | 지원 정의 |
|---|---|
| 환경 episode | 6개(강우·강설·건조·고온·저온·강풍) |
| 서비스 장애 | SVC.power_interruption 1개(가상 서비스 A, 독립 제한 2개) |
| 일반 자산 상태 | PHY.structural_damage 1개(가상 상태 토큰) |
| 지원/복구 | REC.aid_plan/aid_arrival/aid_distribution/support_cancellation/partial_restoration 5개 |

13/51개 제한 정의를 typed handler에 연결했다. 나머지 38개는 원본 정의/생성 route는 검수했으나 효과 실행 미지원. 일반 복구 토큰 1개, 구호 토큰 5개는 기존 실제 아이템·시설·인체·전력 계수 아님. 지원 계획 공표/도착/배분/취소와 부분 복구의 유한 차감·revision 검사. 서로 다른 활성 원인이 하나 해제되어도 다른 원인 유지. 실제 시설 간 의존성/공유 원인/복구 WIP, 사건 발생률·물리 피해·개인 건강/행동·관측은 미구현.

## 3. 실행 결과

[결과](../experiments/u166-integrated-macro-world-results.json) · 30/30 명명 단언, 64 seed × 2 synthetic profile = 128개 환경 계획. 각 계획에 대해 역순 열거·지역 projection, 단일 진행과 분할/JSON 복원, 서로 다른 지원 수령 actor outcome fixture, 고정 앵커 및 원천 장부, 중첩 group 검수. 1084개 환경 episode(계획당 2~15개), 종결 이후까지 환경 episode가 남는 계획 69개. 통계적 보정 및 실제 게임 발생 빈도가 아님. 별도 강제 미발생 fixture의 종결 확인. 가상 서비스 두 원인·손상 잔류·지원량과 승인받은 잘못된 요청의 거부를 일정에서 직접 실행. 매분 물리 상태 적분, 실제 turn 인터럽트/사람 행동, 실제 디스크/성능/CI 미검증.

| U160 검증 | 판정 | 근거/제약 |
|---|---|---|
| M01 | limited_pass | fixed_anchors_same_128 |
| M02 | limited_pass | zero_optional_world_valid |
| M03 | partial | environment repeat via U165 planner; global optional single-occurrence constraint not integrated |
| M04 | limited_pass | parallel_environment_groups |
| M05 | limited_pass | overlap_end_keeps_other_blocker |
| M06 | not_run | shared-cause effect identity and derived dependency rules not implemented |
| M07 | limited_pass | stale_restore_rejected_no_effect |
| M08 | partial | environment profiles differ; no season-to-service/asset effect integration |
| M09 | limited_pass | two_actor_outcome_variants_same_external_log_128 |
| M10 | limited_pass | scope_projection_no_shared_budget_128 |
| M11 | limited_pass | one_clock_partition_equal_128; serialized_restore_equal_128 |
| M12 | limited_pass | one_end_and_residual_damage; environment_can_remain_after_end |
| M13 | not_run | actual per-actor observation and card projection next |
| M14 | not_run | same-time exclusive authority proposals need deterministic rejection/resolution |

limited_pass는 이 연구 범위의 단언 통과이며 M01~14 제품 수준 완료 아님. 특히 M06/M13/M14는 이번에 실행하지 않았다. M03/M08은 일부만 적용. M09의 두 actor variant는 작성된 구호 수령 여부만 바꾼 비교이며 실제 행동 엔진/이동/LLM 실행 아님. M10은 전역 공유 환경 예산 없는 합성 영역 projection이다.

## 4. 종료 장부와 다음

[P1 종료 장부 v0.2](research-data/p1-research-closure-register-v0.2-2026-12-03.json)의 R5를 부분 통합으로 변경했다. R1~R4 기존 증거 및 제한, R6 미완료, 원본 v0.1 보존. P1-C2에서 공통 원인의 중복 효과·명시 원인/파생 DAG·동시 배타 상태 충돌·revision 및 유한 복구를 연결하고 M06/M14를 직접 검증한다. 이후 P1-C3는 개인별 정보/카드 및 M13, C4 반복·회차/원인/범위 검증, C5 결함 보완, C6 종료 감사. 승인되지 않은 창작 시간축·실제 환경 profile 및 실행 scope/나머지 typed handlers·native 재현/통합 성능·사람 검증 등은 남아 있다. 제품 코드/기존 카탈로그 및 이슈 상태 보존. 새 브랜치/PR 없음.

**후속 U167:** [P1-C2 인과 이력·배타 상태 연구154](154-causal-event-lineage-and-exclusive-batch-study.md) · [종료 장부 v0.3](research-data/p1-research-closure-register-v0.3-2026-12-03.json). U166 수정본 재실행, M06/M14 제한 통과. P1 미완료.
