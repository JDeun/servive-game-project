# U204 — CAT-02 필수 필드 소유권·조립·차량 공통 자원 계약

2026-12-03 KST · 기준 main `c10b61c48462d95517fea601c15f69a1fbcb61e6`. [U203 아이템196](196-item-functional-profiles-and-household-fixture-candidates-study.md), [U202 범위195](195-catalogue-scope-coverage-and-choice-gap-audit.md), [U97 내용물78](78-action-outcomes-contents-and-space-study.md), [U128 수리110](110-functional-repair-component-replacement-and-finite-input-study.md), [U134 에너지116](116-shared-energy-facility-dependency-and-service-study.md), [U138 권위120](120-canonical-world-interface-and-transition-contract.md), [U159 에너지143](143-energy-opportunity-cost-and-probabilistic-consequences.md). **정적 게임 데이터의 작성 후보; 실제 전기/연료/차량의 사용·안전·정비 지침, 제품 구현·배포·최종 수치 승인 아님.** D24/D25/D26/U21/P1 R6 유지, P3 보류. 새로운 실물 사양/기상 정밀도 조사는 하지 않음.

## 1. U203 필드 누락의 실제 감사

[구조화 장부](research-data/p2-item-field-and-shared-resource-contract-v0.1-2026-12-03.json). 101 core의 template requiredFieldKeys를 실제 draft와 대조. 30개는 해당 key 존재/non-null 조건만 충족(완성/검증 의미 아님). 16 absent, 86 null, 총102 필드 칸. massG 등 template 목록 밖의 공백도 별도 유지. 원래 U203와 모든 185 ID/tier 및 16 추가 후보는 변경하지 않는다.

| 처리 | 기존 미해결 칸 |
|---|---:|
| candidate_value_written | 58 |
| assembly_or_deployment_review | 3 |
| move_to_dynamic_contract | 11 |
| still_unresolved_static | 14 |
| CAT05_action_binding | 16 |
| 합계 | 102 |

candidate_value_written = 신규 게임 작성/기존 단위 정규화 overlay, 아직 승인되지 않음. move_to_dynamic_contract = 회차별 contentsRef/originRef 및 computedMass; 정적 필수 현재값에서 분리하고 실제 manifest/상태 장부에서 검수. CAT05_action_binding = 선택할 과제의 정적 기능/입력 참조와 후속 행동 조건. assembly_or_deployment_review = 선택된 조립 표현/실제 구성 및 설치 조건. still_unresolved_static = 여전히 명시 정적 속성 필요. 필수 필드 목록 자체의 키/타입/조건과 실제 accepted values는 DB-01에서 검토. 102칸은 최종 미결 전체 개수가 아니며 99 numeric mass가 완제품 물성 검증이라는 뜻이 아님.

이번 작성값: 17 착용 적합성 schema, 13 식품 품질 schema(실제 상태/부패 수치 없음), 가상 전원 그룹과 A/B 비충전 기본 후보, 물통 ml/기존 용량 정규화·폐쇄 형태, 조리 용기 1000mL 예시 H, 휴식/설치 범주. 조립/전원 호환 및 실제 효능/소모/시간은 미확정. 기존 외부 실물 주장/게임 수치를 덮어쓰지 않음.

## 2. 구성품과 질량의 책임

조립품 표현은 indivisible_aggregate(단일 자산 및 packed total; 자식 자동 회수 없음)와 explicit_assembly(외피+실제 자식 합산; 개별 위치/원천)로 분리. 물리 포함/결합/설치 관계와 추상 기능 의존 ref는 다른 의미. 한 자산은 한 실제 위치, 하나의 부모; 순환 금지. 실제 구성품이 없다는 정보와 아직 작성하지 않은 구성 구별. aggregate mass와 실제 자식 mass 중복 합산 금지. U97의 가위/붕대는 구급함 예시이지 기본 구급함 내용물/효과가 아님.

| 예시 | 후보 표현 | 미결 |
|---|---|---|
| 구급함 | explicit_assembly | 외피 및 실제 구성품/BOM/총량 미결 |
| 바느질 세트 | indivisible_aggregate | 120g 기존 비교 참조; 실제 개별 구성 회수 미지원 |
| 텐트 | indivisible_aggregate | 3000g packed 참조, 설치/수납 동일 ID, 구성 분리할 때 새 판본 명시 |
| 생수 | 동일 용기+내용물 lot | 실제 잔량/품질/원천·접근, 500mL 예시 빈 용기20g |
| 보냉함 | 단일 passive container | 실제 내용물/상태, 능동 냉각 아님 |

정적에 담는 것은 구성 표현, 필요 role, 용량과 질량 기준이다. 실제 children IDs/내용량/소유권/출처와 보존/부분 행동은 U138 P3/P4/P5 권위 계약. 구급함과 조리연료 massG null 유지(기본 필드 목록 밖의 미정도 별도). 수리·전용·회수·파괴/잔류의 실제 결과와 비용은 CAT-05/P4. 실제 사용/제작/정비 절차 없음.

## 3. 아이템과 차량의 공통 resource 및 compatibility

기존 5 자원 후보에 차량용 6 타입을 명시 연결. 아래는 게임 추상 단위 및 분류 후보(전압/실제 연료량/효율/전기 회로/호환 성능 아님).

| 자원 | 단위 후보 | 호환 인터페이스 후보 |
|---|---|---|
| electric_A | abstract_energy_unit | port.A |
| electric_B | abstract_energy_unit | port.B |
| portable_electric | abstract_energy_unit | port.portable |
| site_electric | abstract_energy_unit | port.site |
| cooking_fuel_group | abstract_fuel_unit | port.cooking |
| vehicle_gasoline | abstract_propulsion_unit | port.gasoline |
| vehicle_diesel | abstract_propulsion_unit | port.diesel |
| vehicle_lpg | abstract_propulsion_unit | port.lpg |
| vehicle_hydrogen | abstract_propulsion_unit | port.hydrogen |
| vehicle_assist_electric | abstract_traction_unit | port.assist |
| vehicle_traction_electric | abstract_traction_unit | port.traction |

단위 문자열이 같거나 같은 전기라는 이유로 호환되지 않는다. resource type, port/role, 실제 장치/연결 상태, 유한 원천/잔량, 소유·접근, 가동 시간과 기능 지원을 구별. 11 endpoint 역할(전지/저장/기기/조리)은 명시 H이며 실제 호환 허용 0; 케이블/충전기 입력/출력은 null. 변환 관계/수치 및 소비율 없음. 소모·공급·충전은 단일 source ledger와 실제 이전 receipt를 사용하며 두 장치가 같은 잔량을 중복 사용하지 않는다. 호환성 미정과 명시 비호환 구별. 전원 공급이 실제 작동/정보 수신/식품 품질 초기화/거처 복구를 보장하지 않음.

## 4. CAT-03 선행: 39 차량과 9 동력의 자원 타입 인수

기존 38 명시 차량+U88 접이식 자전거1을 원래 body/power와 정확히 연결, U202 core26/conditional13 유지. 새 차량 조합/변형, 실제 지역 분포나 출현 수량 없음.

| 동력 | 게임 자원 후보 | 경계 |
|---|---|---|
| power.human | 인물 활동 또는 연료 프로필 미정 | human effort, not a stored energy lot |
| power.assist-electric | vehicle_assist_electric | activity and declared assist mode; no universal electric-only operation |
| power.gasoline | vehicle_gasoline | typed resource only |
| power.diesel | vehicle_diesel | typed resource only |
| power.lpg | vehicle_lpg | typed resource only |
| power.hev | 인물 활동 또는 연료 프로필 미정 | explicit fuel profile required; internal electric state is not freely accessible/externally chargeable |
| power.phev | vehicle_traction_electric | explicit fuel profile and mode contract required; charging compatibility not automatically admitted |
| power.bev | vehicle_traction_electric | explicit traction charging role; external power output is not a default capability |
| power.fcev | vehicle_hydrogen | internal energy system and external supply distinguished; no external charging assumption |

HEV/PHEV의 실제 연료 타입은 기존 자료의 compatible fuel을 무음 휘발유로 확정하지 않는다. 명시 지원 모드·자원/공급 조건을 CAT-03에서 선택. 인력은 행위자 활동/부담이지 연료 lot 아님. 내장/구동 전력, 외부 전력 공급 기능, 차량 운행/수송 서비스 분리. 전기차라는 이름으로 가전 전원 공급을 자동 부여하지 않음. 차량 좌석/화물·수용·동력별 소비·상태·호환과 실제 대표 규격 검토는 다음 CAT-03. 실제 운용·연료 취급·전기 연결 절차 없음.

## 5. 검증과 다음

[재현 코드](../experiments/u204-item-resource-contract-audit.mjs) 격리 JS **26/26** 정적 비교: 102 원래 칸과 모든 분류 대응, overlay와 실제 원천 확인, 동적/행동/조립 분리, 11 resource/11 port, 9 powertrain/39 vehicle 정확한 원본 ref, 하이브리드 연료 미정·차량 외부 공급 비활성, 조리/차량 구별, 31/1119 미정 및 P3 보류 유지. Native CLI/CI/SQLite/새 월드/실제 효과 및 물성 검증 없음. `node experiments/u204-item-resource-contract-audit.mjs` 재현 후보, 실제 blob pin 검수 포함. 새 정본 정의0. 이번에는 더 이상 수치를 전수 채우기 위한 연구를 늘리지 않고 CAT-03 차량의 기능별 대표 사양과 적재/좌석·에너지/이동/거처 선택 프로필을 작성한다. CAT-02의 남은 조립/호환/값 검수는 해당 작업과 CAT-04/05 및 DB에서 인수하되 완료 처리하지 않는다. P2-A/D 최소 배경, B/C 지리/권리, F/G 미완료 및 E/P3 보류. [장부 v0.49](research-data/p1-research-closure-register-v0.49-2026-12-03.json).
