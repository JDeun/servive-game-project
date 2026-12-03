# U186 — P2-03 국지 생활권·시설 역할 바인딩 연구

2026-12-03 KST · 기준 main `26a83edd41e02c8923b607fd7427e55de9569fbc`. [U182 환경 프로필167](167-world-environment-profile-and-regional-calendar-study.md), [U145 역할 배정127](127-region-role-and-finite-capacity-manifest-study.md), [시설74](74-facility-vehicle-state-and-catalogue-binding-study.md), [공유 서비스116](116-shared-energy-facility-dependency-and-service-study.md), [U185 CSI170](170-compound-state-interaction-contract-and-use-constraint-study.md) 재사용. D18/D24/D25/D26/U21/U168/U169 및 P1 R6 미결 유지. **실제 지리/시설의 운영·재고·위험/취약점·인구·접근/안전/피해를 추론하지 않는 L0 가상 작성 연구.** 실제 지도, 군사/환경 위험 모델, 제품 구현·출시 승인 없음.

## 1. 전진 범위

P2-01의 mode/worldview/region/calendar 참조 compiler와 U145의 graph, bindRoles, allocate 및 rank의 실제 고정 함수 본문을 추출해서 한 연구 실행에서 연결. U176의 calendar 함수도 같은 경로로 사용. 원본 443개 typed definition inventory에서 실제 refs 검수. [환경 프로필](research-data/world-environment-profile-contract-v0.1-2026-12-03.json) 및 [국지 기능 계약](research-data/local-functional-profile-contract-v0.1-2026-12-03.json). 신규 외부 자료/지도/GPS 조회 없음. U152의 OSM 취득/점20개 역사 증거와 L1/L2 차단을 그대로 유지. U185 NOAA 자료 품질 미달로 실제 기후 보정도 미완료.

1. RegionPreset과 독립 local feature tags: 작성 후보의 입력.
2. 명시 L0 layout: form, typed facility refs, connector, 유한 구조적 role 슬롯, 역할 요구를 별도 저작. tag 자체로 시설·재고·인물을 생성하지 않음.
3. U145 명시 연결 graph와 잔여 경로 매칭: 연결/타입/역할 용량을 만족하는 위치에만 배정. unknown/blocked edge는 승인된 연결 아님. 필수 역할 불가 시 원자 실패, 선택 누락 기록.
4. 구조적 역할과 현재 기능/실제 제공/권한/소비의 구분: 역할이 배정돼도 기본 상태 unresolved. 별도 명시된 일반 제약과 전제 후보는 P3/P4 검수의 입력일 뿐 서비스가 공급되는 것이 아님.

## 2. 14개 local tag의 작성 힌트

| 태그 | 형태 후보 | 시설 역할 후보 |
|---|---|---|
| apartment | form.apartment-block | facility.home, facility.community |
| coastal | 별도 작성 | facility.outdoor, facility.ferry-terminal |
| commuter_link | 별도 작성 | facility.bus-stop, facility.rail-station |
| dispersed_housing | form.detached | facility.home |
| education | form.institutional | facility.school, facility.university, facility.library |
| industrial_logistics | form.industrial, form.warehouse, form.workshop | facility.factory, facility.warehouse, facility.repair |
| island | 별도 작성 | facility.ferry-terminal, facility.community |
| lowrise_mixed | form.lowrise-multi, form.small-shop | facility.home, facility.grocery |
| mixed_use | form.mixed-use | facility.home, facility.office, facility.convenience |
| natural_land | 별도 작성 | facility.outdoor, facility.park |
| office_commercial | form.office-block, form.commercial-complex | facility.office, facility.convenience |
| regional_hub | form.institutional, form.commercial-complex | facility.civic, facility.hospital, facility.bus-terminal |
| rural_link | 별도 작성 | facility.market, facility.bus-stop |
| town_center | form.lowrise-multi, form.institutional | facility.community, facility.clinic, facility.grocery |

기존 REG01~07 지역 및 국지 태그를 보존. 해안·도서 태그만으로 실제 선착장/수송 서비스가 존재한다고 판정하지 않음. 자연·농촌 태그는 D24 생산 경영을 다시 도입하는 조건이 아님. 힌트와 명시 실제 가상 장소/역할을 분리. 아래 9개 layout은 독립적으로 작성된 작은 비교 fixture(실제 지역의 시설 밀도, 접근 가능성, 난이도 차이의 증거 아님).

| L0 fixture | 지역 프리셋 | 저작 장소 | 역할 배정/요구 | 선택 누락 |
|---|---|---:|---:|---|
| metro-core | REG01 | 4 | 3/4 | care |
| metro-large | REG02 | 4 | 5/5 | 없음 |
| outer-town | REG03 | 4 | 3/4 | care |
| regional-hub | REG04 | 4 | 5/5 | 없음 |
| regional-small | REG05 | 3 | 3/4 | local-support |
| rural-dispersed | REG06 | 3 | 1/4 | care, daily-supply, local-support |
| coastal-island | REG07 | 4 | 3/5 | care, local-support |
| metro-core-office | REG01 | 4 | 3/5 | care, local-support |
| rural-town | REG06 | 4 | 4/4 | 없음 |

시작 역할 하나를 필수로 두고 다른 역할은 선택으로 둔 것은 실험 작성 결정이며 모든 플레이 시작을 집으로 강제하지 않는다. roleSlots는 초기 구조적 배정의 단위용량, 실제 인원/물품 수량·서비스 처리량 아님. 특정 실세계 지역의 지도/공급/경로를 만들지 않는다.

## 3. CSI의 시설 기능 계약

| 입력 | 연구 판정 |
|---|---|
| 구조 역할 배정이 없음 | unassigned |
| 구조 역할이 있지만 별도 기능 근거 없음 | unresolved |
| 명시 전제 후보가 주어짐 | candidate_for_domain_check |
| 같은 역할에 유효한 일반 이용 제약이 있음 | blocked_by_explicit_constraint |

같은 대상의 복수 원인 중 하나만 제거하면 나머지 유지, 전부 해제해도 실제 기능/재고/의료 효과/이용 권한이 자동 발생하지 않음. 단지 다음 P3/P4 실제 권위 검수의 전제 후보. 제약의 lifecycle/예약/실제 효과/사람별 관측은 기존 CSI/U185와 별도 후속 연결. 이번 실험은 일반적인 정적 합성 snapshot 검수이며 실제 동적 상태 전이 구현은 아님. 상태/결과는 권위 연구 입력이며 플레이어 view 아님. 기존 U182 15개 비활성 worldviews, mode/달력/기후 null과 고정 역사 pin 유지. 실제 기상/군사/물품 상태를 지리 또는 세계관 이름에서 계산하지 않음.

## 4. 실행 및 결과

[코드](../experiments/u186-local-functional-profile-binding-study.mjs) · [결과](../experiments/u186-local-functional-profile-binding-results.json). 고정 입력8개와 실제 U182/U145/U176 함수 추출. 격리 JS 실행 **26/26** 명명 검사. 9개 layout × 2 seed × 4 계절 날짜 × (시나리오1+무한 후보15) = **1152** 연구 입력 비교 (시나리오 72, 무한 1080). 같은 layout/seed에서 mode·worldview·계절을 바꿔도 구조 role 배정 및 connector가 재생성되지 않음. 동일 지역의 다른 명시 생활권 layout 차이, 누락/미확정 connector, 필수/용량 충돌 원자 실패, 입력 정렬/JSON roundtrip, typed ref·실제 지역·rebind 거부, 역할/기능/원인 구별. 실제 자산/NPC/서비스/행동 결과/월드 생성0. 실제 저장·인증·지도·성능·공정성·사람 검증 아님. U145 solver는 단위 역할 매칭이며 다중 자원 최적화 아님. native 재현 구성, U186 결과 미확인.

[U185 CI #47046872043](https://github.com/JDeun/servive-game-project/actions/runs/47046872043)의 job 144048698783 실제 로그 확인, Node v22.23.5에서 U182 27/27, U183 16/16, U184 13/13, U185 59/59 전체 JSON 일치. 기존 P1 별도 검증도 success. 이전 검증을 U186 수에 합산하지 않음.

## 5. 다음 단계

P2-04: 고정 달력·외생 일반 기상과 rolling 생성 경계, 특수 창작 profile의 명시적인 입력 및 unknown/admissibility. 실제 기후 원천 보정/권리와 L1/L2는 별도 차단. P3에서 실제 유한 자산/시설/역할/인물 배정 및 기능 ledger, P4/P5에서 CSI typed effects·행동/예약/관측 연결, P6 실제 선택 차별성. [장부 v0.23](research-data/p1-research-closure-register-v0.23-2026-12-03.json). 신규 브랜치/PR/이슈/제품 코드/외부 의존성 없음. 최종 세계관·지역·기간·제품 승인 미결.

**U187 P2-04:** [장기 기상·세계관 입력 연구172](172-rolling-weather-calendar-and-worldview-admission-study.md) · [계약](research-data/rolling-weather-worldview-contract-v0.1-2026-12-03.json) · [장부 v0.24](research-data/p1-research-closure-register-v0.24-2026-12-03.json). 기존 실제 함수 재사용, 19/19 격리 검증, 4개 장기 계열/15개 비활성 후보 비교. 실제 기상/특수 기후/월드 미생성, U186 native 26/26 확인.
