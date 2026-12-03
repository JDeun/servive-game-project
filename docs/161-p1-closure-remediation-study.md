# U176 — P1-C6-R 종료 차단 결함 수정과 재검증

2026-12-03 KST · 기준 main `ead76d4a2734aabfb4ebf0e4bb45a11f804658e1`. [U175 종료 감사160](160-p1-closure-audit-and-handoff-study.md) 후속. D18/D24/D25/D26/U21, U168 UI 미정/U169 가변 후보 유지. 56일·혼합형 시간·context 작성 범위 미승인. **제한 모델 결함 수정, P1 동결 아님.** 군사 사건/공격/시간/위치/위험/피해 계산 없음.

## 1. 수정 범위

기준 U174 실제 코드 blob `ed207d7d1bef1b9e48d75940569063eb7f009a53`를 16개 구간에서 변경하여 별도 판본을 저장. 원본 152개 검증 이름 유지; 기존 합성 구호 fixture에 배송/배분 의미 ID 추가. [U175 반례 원본](../experiments/u175-p1-closure-counterexamples.mjs) blob `22e22dfe5d05da3dccac3bca87d82a4647a2e37d`의 probe 본문을 수정 함수에서 **그대로 실행**하고, 동일 probe를 회귀에 내장(조기 return만 결과 수집으로 교체). 기존 3개 입력 pin 유지. [코드](../experiments/u176-p1-closure-remediation-study.mjs) · [결과](../experiments/u176-p1-closure-remediation-results.json).

| ID | 수정 | 재검증 |
|---|---|---|
| C6-B01 | terminalAt 기록, 일반 actor-config의 사망→생존 거부, 동적 작업 중단/예약 정리 | 통과 |
| C6-B02 | accepted request→소유 actor 및 job ID, intent, 완료 시각/진행량 연결 검수 | 통과 |
| C6-B03 | live/final receipt 일대일 연결, 중복·고아·타 actor·잘못된 진행 기록 거부 | 통과 |
| C6-B04 | 배송/배분의 별도 의미 ID와 strict payload, 동일 ID·동일 효과는 alias receipt, 다른 payload 충돌 거부 | 통과 |

## 2. 계약 경계

사망 표시와 terminalAt의 일치, 진행 job 불가. 이는 일반 상태 전이의 불가역성 및 스냅샷 구조 검증으로 인증된 사망/저장 기록이 아니다. 요청 재시도 전 validatePending 수행, 잘못된 상태에서 완료/대기 receipt 반환 금지. 실제 actor 인증, 동시 저장, view revision, 전체 저널 무결성/디스크 내구성은 제품 이관.

구호 합성 원천(초기5)에서 deliveryId/distributionId를 각각 요구. 서로 다른 사건 ID가 같은 의미 ID 및 payload를 갖더라도 두 번째 자원 이전 없음; journal에는 semantic_transfer_replay로 남긴다. 새 배송은 현재 계획/유한 잔량 재검수, 같은 ID의 정상 재생은 취소 후에도 새 지급 없음. 원본 장부와 적용된 primary/alias 이력을 대조해 합계만 보존한 잘못된 잔량·receipt 누락·journal 누락을 거부. 실제 배송의 물류/분할/합류, 전역 source/asset/owner identity 및 완전한 증거 검증은 P3/P4. 실제 자원/시설 값 아님. 신뢰한 저장 상태의 구조 검사이지 악의적 일관된 변조를 탐지하는 인증이 아니다.

## 3. 실제 결과

격리 JS에서 U174 수정 함수와 U175 원본 7개 probe를 각각 실행. **175/175** 단언, U175 7/7 통과(B01~04 포함), 기존 152개 명명 회귀 포함 및 신규 경계 검증. 128/64/32/32/16/16 기존 비교 재실행. M01~14 제한 통과·43개 제한 정의·18개 제한 효과 계열·8개 context-only 비실행 유지. 기존 버전 검증 수 합산 금지.

합성 구호 결과: 초기5 → source2/site0/person3, 실제 primary receipt 4개, alias 3개; 다른 payload/취소 후 신규/잘못된 payload 거부. terminal 중단 후 소비 없음. 실제 자료·사람·성능·제품 실행 아님.

이번 턴 로컬에서 `node --version` v22.16.0 및 `git ls-remote https://github.com/JDeun/servive-game-project.git HEAD`의 DNS 실패를 직접 확인. 원격 체크아웃 기반 Node CLI 재현 및 연구 CI 결과는 미확인. 기존 U175 native runner를 유지하고 U176 재현 명령은 `node experiments/u176-p1-closure-remediation-study.mjs`. 과거 격리 12/12 재현과 실제 native/제품 CI 구분.

## 4. 종료 상태

[수정 장부](research-data/p1-closure-remediation-v0.1-2026-12-03.json) · [P1 종료 장부 v0.12](research-data/p1-research-closure-register-v0.12-2026-12-03.json). 네 가지 알려진 P0 반례는 **제한 모델에서 수정**. R5 부분, R6 blocked 유지: native 재현 및 미승인 56일·혼합형 시간·context 범위 결정이 남음. P2~P5 이관의 명시 기준 유지; 실제 지역/계절·유한 자산·행동/예약·확률/개인 정보·자원 상태 적용 등 도메인 구현은 아직 아님. 다른 모든 결함 부재/제품 완성 선언 아님. 다음에는 새 toy-model 확대보다 native 검증·잔여 결정/범위 인수 감사를 우선한다. 기존 제품 코드 및 원본 연구 보존, 신규 브랜치/PR 없음.

**Native 재현 경로 추가:** [전용 P1 연구 검증 workflow](../.github/workflows/p1-research-reproduction.yml)는 제품 CI와 분리하여 Node 22에서 12개 고정 보고서와 U176 전체 JSON 대조를 수행한다. 경로 한정 push/manual trigger, contents:read, 기존 제품 workflow 변경 없음. 결과를 확인하기 전 성공 판정 금지. [종료 장부 v0.13](research-data/p1-research-closure-register-v0.13-2026-12-03.json).

**U177 Native 재현 및 기준선 검토:** [연구162](162-p1-native-validation-and-design-decision-study.md) · [종료 장부 v0.14](research-data/p1-research-closure-register-v0.14-2026-12-03.json). [CI #47037212750](https://github.com/JDeun/servive-game-project/actions/runs/47037212750) 성공, 12개 기존 연구 및 U176 175/175 실제 Node 재현. R4 제한 통과, R6 범위 승인 전 보류. 56일/혼합형 시간/8개 작성형 맥락은 연구 기준선 권고, 최종 확정 아님.
