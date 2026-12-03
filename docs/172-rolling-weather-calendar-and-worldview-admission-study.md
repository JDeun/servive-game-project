# U187 — P2-04 장기 기상 참조 cursor와 세계관 입력 승인 경계

2026-12-03 KST · 기준 main `f67a3022c48561bab2b41952e6d3165308607bd3`. [U186 생활권171](171-local-functional-profile-and-region-role-binding-study.md), [U183 기상168](168-weather-data-readiness-and-generator-comparison-study.md), [U182 환경167](167-world-environment-profile-and-regional-calendar-study.md), [U185 CSI170](170-compound-state-interaction-contract-and-use-constraint-study.md). D18/D24/D25/D26/U21, U168/U169 및 P1 R6 미결 유지. **합성 일별 일반 기상 참조와 달력 연결 연구. 실제 기상 보정, 물리적 재난/군사/건강/오염 모델 및 playable world 생성 아님.**

## 1. 기존 코드 재사용
[계약](research-data/rolling-weather-worldview-contract-v0.1-2026-12-03.json)의 Git blob pin 12개. 실제 U186 local/adapters, U182 compiler, U145 graph/role matcher, U176 civil calendar, U183 fixture/fit/init/advance 함수 본문을 추출. U183의 초기 nextDay만 명시 가상 startDate(합성 split 이후)로 설정하는 adapter. Block Bootstrap 7일 및 조건부 k-NN k8 유지, 실제 기상 자료의 최종 알고리즘 선택 아님. L0-climate-A/B는 명시 인공 계열, 실제 지역/관측소 매핑 없음. 첫 함수 추출 시 문자열 내부의 delimiter를 잘못 선택해 실패했고, 줄 시작 경계로 수정 후 재실행했다.

## 2. 작중 시계와 rolling 참조
- 하나의 작중 시계에서 civil day, 달력 날짜, elapsedDay 및 계절을 분리. 시작 날짜 1개 생성 후 새 civil day 진입 시 벡터 1개씩 append. 동일 날짜 진행/열람에서 재추첨 없음. 800일 단일 배치 cap은 시험 안전 제한, 게임 종료일 아님.
- 일별 합성 vector는 최저/최고/강수/습도/바람의 집계이며 현재 분의 기온/강수 시작·지속·실제 일광 또는 개인 예보가 아니다. calendarRead는 날짜/시각/계절만 제공. 실제 subdaily/관측은 후속 P4/P5.
- hot state에는 binding·현재 row·generator cursor·minute·생성 일수만. append receipt는 별도 기록 후보로 반환하고 전체 일별 배열을 hot state에 적재하지 않는다. 생성 prefix 불변, 날짜 ID 중복 없음. restore는 bound start부터 결정론적으로 재실행하는 연구 oracle이며 O(days). 실제 디스크 내구성·archive·인증/성능 검증 아님.
- U176 manifest/작업·자산 writer는 불변. 새로운 독립 authority를 도입하지 않는다. 추후 단일 coordinator 연결, interval/threshold·실제 도메인 효과 필요.

## 3. 세계관별 승인 경계
15개 기존 비활성 후보에 대해 같은 지역·seed·시작 날짜·명시 source의 ordinary reference 및 구조 역할 일치. 가상 환경은 U182에서 명시한 axis/domain 요구사항만 읽는다. 실제 overlay 수치와 effectiveWeather는 null. 핵겨울·끝나지 않는 여름·암흑의 겨울의 특수 기후에 일반 기상을 실제 값으로 대체하지 않는다. 다른 12개 후보도 실제 생활 조건 작성/승인/도메인 검수 전이다. 달력상 여름은 여름 유지. 56일은 고정 연구 역사 pin이지 개인 마감 승인 아님; 무한 personalDeadline 없음. 실제 기상 원천/권리 및 L1/L2 blocked. 물리적 위험, 실제 시설/건강/자산 변화·해금 grant 없음.

## 4. 실행
[실험 코드](../experiments/u187-rolling-weather-worldview-study.mjs) · [결과](../experiments/u187-rolling-weather-worldview-results.json). 격리 JS **19/19** 명명 검사. 실제 기존 함수 재사용, 2개 L0 layout × 2개 생성 방식의 731일 경과 비교, 365일 분할/JSON 복원 및 56일 prefix, 전체 replay, 윤일, same-day, 입력/seed/mode/변조 검수.

| layout | 방식 | 생성 civil day 수(시작 포함) | 마지막 날짜 | 365일 hot JSON 문자 | 731일 hot JSON 문자 |
|---|---|---:|---|---:|---:|
| metro-core | block_7 | 733 | 2034-03-01 | 4742 | 4735 |
| metro-core | conditional_knn | 733 | 2034-03-01 | 4750 | 4753 |
| rural-town | block_7 | 733 | 2034-03-01 | 4647 | 4647 |
| rural-town | conditional_knn | 733 | 2034-03-01 | 4671 | 4672 |

시작 2032-02-28 23:59이므로 elapsed day와 civil day 수는 다르다. 문자 수는 실제 바이트/디스크/성능이 아니고 별도 append history 저장 비용도 제외한다. 15개 세계관의 28일 paired 비교에서 ordinary reference·구조 역할 동일, effectiveWeather 미생성. 실제 게임플레이 차이·생존·기상 정확도 검증 아님.

[U186 Native CI #47048573907](https://github.com/JDeun/servive-game-project/actions/runs/47048573907) job 144054410372, Node v22.23.5. U182~U186 27/27,16/16,13/13,59/59,26/26 전체 JSON 일치. 이전 검증 수 합산 금지. U187 새 native CI 결과 미확인.

## 5. 다음
P2-05 종료 감사: 구조/합성·native 근거, 실제 관측 자료 및 배포 권리/지역 패키지, 미승인 창작 profile·기간/해금/UI, 실제 P3~P6 이관 분리. [기상 계약 v0.3](research-data/weather-source-and-generator-contract-v0.3-2026-12-03.json) 관측 coverage 부족 그대로. 새 외부 자료 취득 없음. 제품 개발 동결, P1 R6 미결, 실제 기상/지리 승인 없음. [장부 v0.24](research-data/p1-research-closure-register-v0.24-2026-12-03.json). 신규 브랜치/PR/이슈/의존성·제품 코드 변경 없음.

**U188 P2-05 후속:** [특수 기후 참고·P2 인수 감사173](173-special-climate-analogues-and-p2-handoff-audit.md) · [참고 장부](research-data/special-climate-analogue-register-v0.1-2026-12-03.json) · [종료 장부 v0.25](research-data/p1-research-closure-register-v0.25-2026-12-03.json). U187 native 19/19 확인. 실제 기후 참조6곳/4군, 특수 기후 수치·자료 권리 미확정. L0 연구 인수 가능, 실제 기후/지역/제품 gate 및 P1 R6 미결.
