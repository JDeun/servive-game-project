# 현행 통합 데이터 명세 (Data Specification) — 기준선 초안

2026-12-07 KST · 기준 `58fe77c88bc965d49fbbd41fee28b71f50bc8f9c` · [GDD](00-current-project-baseline.md) · [TDD](290-current-technical-design-specification.md) · [기능 UI PRD](257-r10-functional-ui-prd.md).

**기존 카탈로그·논리 필드·정적 선정·행동/상태·원천/권리를 하나의 데이터 명세 진입점으로 통합한다.** 새로운 카탈로그 정의/DB/스키마/실행기를 만들지 않는다. 상세 필드와 값을 소유하는 기존 JSON은 그대로 참조한다. D24–27, U21, P1 R6, P2-E 마지막/P3 보류 유지. 최초 지원·정확 모드/필수값·실제 원천 권리·제품 동결은 승인 전이다. 아래 수치는 서로 다른 검토 범위이며 합산하여 실제 게임 개체 수로 쓰지 않는다.

## 1. 정본·후보·선정·실행의 계층

| 데이터 책임 | 단일 원천/판본 | 사용 경계 |
|---|---|---|
| 정본 정의 및 전체 지원 처분 | [U225](research-data/u225-catalogue-support-scope-disposition-v0.1-2026-12-04.json), [218](218-catalogue-support-scope-and-selection-gate-study.md) | 443 typed 정의, 별도 후보/지원 처분. 등록≠채택≠spawn |
| 논리 필드·단위·writeOwner | [U208 필드 사전](research-data/p2-logical-field-dictionary-draft-v0.1-2026-12-03.json), [201](201-logical-field-dictionary-and-catalogue-review-package-study.md) | 33 객체/289 필드, 물리 DDL 또는 최종 API 아님 |
| 값 및 근거의 통합 검토 패키지 | [U217 v0.4 manifest](research-data/p2-catalogue-review-package-v0.4-2026-12-04.json), [210](210-integrated-catalogue-review-and-logical-schema-audit.md) | 불변 v0.3 부모+5 보충 layer+사전, typed JSON pointer; 자동 덮어쓰기 금지 |
| 첫 비교 구성/필드 | [U231](research-data/u231-first-catalogue-configuration-selection-v0.1-2026-12-04.json), [224](224-first-catalogue-configuration-and-field-selection-study.md) | 13개 구성과 73개 필드 처분, L0 연구 범위 |
| 적재/정적 정합성 | [U232 패키지](research-data/u232-selected-static-load-package-v0.1-2026-12-04.json), [225](225-selected-static-catalogue-load-and-schema-audit-study.md) | 기존 SQLite 메모리 투영, 정적 비교·참조 검수. 실제 제품 저장 DB 아님 |
| 첫 지원 목적/선택 | [U239](research-data/u239-first-support-selection-and-ration-review-v0.1-2026-12-04.json), [232](232-first-support-selection-and-ration-opportunity-review.md) | 6 묶음, 23 operation; 권위/기능 효과/채택 전 |
| 권위 실행/저장 | [120 권위 계약](research-data/canonical-world-interface-contract-v0.1-2026-12-02.json), [TDD290](290-current-technical-design-specification.md) | 실제 회차의 상태·자산·시간·관측·결과의 단일 쓰기 책임; 기존 14 객체 상세 원천 |

실제 세계 상태의 제품용 schema/instance는 아직 생성하지 않았다. 현행 명세에서 용어/판본/관계/권한을 정하고 해당 원본만 갱신한다. 본 문서에 모든 JSON 값을 다시 복사하지 않는다. 과거 SQL 투영 43표나 17표를 그대로 물리 DB로 이식하지 않는다.

## 2. 카탈로그 전체 범위

| typed kind | 정본 정의 수 |
|---|---:|
| `building_form` | 18 |
| `building_zone` | 17 |
| `distribution_profile` | 12 |
| `facility` | 55 |
| `facility_assembly` | 7 |
| `facility_group` | 6 |
| `item_category` | 12 |
| `item_component` | 1 |
| `item_family` | 55 |
| `item_variant` | 185 |
| `mobility_service` | 8 |
| `powertrain` | 9 |
| `vehicle_body` | 19 |
| `vehicle_variant` | 39 |
| 합계 | 443 |

185 아이템 variant, 39 차량 variant, 55 시설, 18 건물 형태, 17 구역 및 129 기타 정의가 서로 다른 책임을 갖는다. `(kind,id)`가 정적 정의의 typed 식별자다. 등록된 category/family, 추진계통, 건물 형태와 실제 물품·차량·건물 개체를 같은 수량으로 합치지 않는다. 실제 회차는 승인된 정의·구성 판본/hash 및 고유 instance ID에 바인딩한다. D24 제외된 생산 기능과 배경용 시설은 실제 생산 엔진이 아니다.

| 전체 지원 처분 (U225) | 수 |
|---|---:|
| `background_only` | 7 |
| `core_context_review` | 64 |
| `defer_conditional` | 88 |
| `reference_only` | 145 |
| `core_representation_review` | 101 |
| `excluded_D24` | 3 |
| `narrow_conditional_review` | 7 |
| `output_only_review` | 2 |
| `core_configuration_review` | 24 |
| `layout_review_propulsion_deferred` | 2 |
| 합계 | 443 |

핵심 검토 191(표현101/구성24/HEV 배치2/맥락64), 조건부 좁은 검토7·보류88, 참조145·배경7·D24 제외3·산출 전용2. 출시 수량이나 실행 승인 수가 아니다. 별도 서비스 요구16/미등록 제안16/과제12/생존기술37=81, 전체 검토524행. U217의 typed 상세 index279(185/39/55), 지원 index26(서비스16+설비10)은 부분 표현 근거다. 미등록 제안은 실제 정본에 추가하지 않는다. 모든 승인·spawn·operation flag가 false인 원본을 보존한다.

차량: 26 core 중 명시 구성 검토24·HEV layout만2, 조건부13. 첫 13개 구성에 차량 없음은 첫 비교표의 범위일 뿐 출시 차량 제외 결정이 아니다. 시설: core36은 기능/공간 맥락 검토. 장소 템플릿/시설 유형·차량 형태/동력 후보와 실제 입구·승차·좌석·화물·권한/운영·유한 물자·서비스 기능을 분리한다. 3 D24 제외와 산출 전용2의 실제 적용 역시 원래 처분을 따른다. 상세 [198 차량](198-vehicle-functional-profiles-and-korean-reference-configurations-study.md), [199 시설](199-facility-fixture-and-distribution-role-study.md), [208 차량](208-vehicle-selected-layout-energy-and-mobility-contract-study.md), [209 시설](209-facility-service-and-emp-consequence-contract-study.md).

## 3. 논리 스키마: 기존 33개 객체의 책임

| 층 | 객체 수 | 필드 수 | 객체 |
|---|---:|---:|---|
| review | 4 | 30 | `ReviewPackage`, `SourcePin`, `ReviewRecord`, `FieldReview` |
| static | 10 | 93 | `Definition`, `ItemProfile`, `QuantityAndMassProfile`, `AssemblyRepresentation`, `ResourcePortAndEndpoint`, `CompatibilityRelation`, `VehicleConfigurationAndLayout`, `FacilityAndServiceTemplate`, `TaskProposal`, `EvidenceClaimAndReuse` |
| runtime_or_binding | 14 | 122 | `RunBinding`, `Clock`, `Actor`, `AssetInstance`, `Lot`, `ResourceLedger`, `ActionDefinition`, `Job`, `Event`, `Knowledge`, `RequestReceipt`, `CommitJournal`, `Cohort`, `SaveEnvelope` |
| binding | 1 | 5 | `InitialManifest` |
| runtime | 4 | 39 | `PlaceZoneServiceState`, `AccessAuthority`, `ReservationAndTransferReceipt`, `PartialOutputAndWIP` |
| 합계 | 33 | 289 | 상세 타입/필드/writeOwner는 U208 |

120의 14개 객체와 U208의 `runtime_or_binding` 14개는 같은 책임이다. 별도 객체를 합산해 47개 runtime 테이블로 해석하지 않는다. InitialManifest, PlaceZoneServiceState, AccessAuthority, ReservationAndTransferReceipt, PartialOutputAndWIP와 정적 CompatibilityRelation은 보완 논리 책임 후보다. 실제 구현은 TDD의 단일 권위 writeOwner와 트랜잭션 안에서 연결하며 중복 정본을 두지 않는다. 최종 tagged union·API 타입·필드명/단위·물리 저장 및 마이그레이션은 미결정. 기존 U217의 7개 schema extension 후보를 원래 사전의 새 승인 필드로 덮어쓰지 않는다.

### 표현별 필수 검토

| 데이터 유형 | 선택할 값/참조 | 실제 상태의 소유 |
|---|---|---|
| 공통 Definition/구성 | kind/id, versioned 구성, template, 출처, 지원/보류 | 정의/구성은 정적, instance 생성은 RunFactory |
| 일반/착용 물품 | 몸체 질량, 점유 형상, 역할, 조건/기능, 맞음/겹침·호환 | AssetInstance·Actor, 실제 착용/젖음/손상/부담 |
| 내용물/용기 | 외피/본체와 내용물, 용량/명목량, 단위·질량 기준·내용물 조건 | 실제 Lot·ResourceLedger·placement. 용량이나 정적 명목량은 실제 잔량 아님 |
| 조립·구성품·공유 자원 | exact component/호환/slot/포트/quantity contract, 포함 및 기능 의존 | 같은 실제 자식 ID, 원천 balance 및 예약·장착 상태 |
| 가방/인벤토리 | 외부 형상/내부 격자·구조적 하중, 물품 형상, 부착·착용 후보 | 현재 배치·실제 총 질량·개인 운반 능력과 접근/소유 독립 |
| 차량 | 정확 구성/동력/좌석/화물·자원 단위와 호환 | 실제 탑승/점유/적재/연료·가용 상태·권리. 실제 운행은 미선정 |
| 시설/공간 | 실제 지리/가상 공간 참조, 기능 유형/역할, service/fixture·자원/공간 요구 | 실제 zone·점유/예약·운영·권한·서비스 원천. 템플릿/명칭이 실제 재고를 보장하지 않음 |
| 행동/과제 | 지원 목적·정확 매개변수·전제·소요/단위·부분 결과/실패/관측, 해당 구성 binding | 실제 Job·RequestReceipt·CommitJournal 및 권위 상태; 지원 승인 전 실행 불가 |
| 외부 근거/재사용 | 출처/판본·JSON pointer·해시·측정 기준·F/I/H/V·권리/범위 | 정적 검토 근거; 검증된 바이트와 제품 이용권은 별도 |

필드별 정확 타입·필수키는 사전과 11개 선정 템플릿, 구성별 U231/U232의 원본 값에 연결한다. 전체 289 필드가 모든 품목에 필수인 것은 아니다. 지원 목적과 표현에 필요한 필드만 선정 범위에서 확정한다. 13개 공통 상태 schema 요구의 정확 모델은 별도 선택 전이다.

## 4. 단위·부재·출처의 보존

- 원본 단위 문자열, 차원·기준·판본·출처는 그대로 둔다. g/kg, ml/L, 격자 칸, 정수 작중 분, 사람 수, 추상 전기/연료/동력 단위는 서로 다르다. 승인 없는 암묵적 환산·기본 0/1·무한 자원 금지. U232의 2개 좁은 quantity contract(휴대 전원 1단위/30 quanta, 비교 4단위/120; fictional_water_A 1g/ml)는 해당 H 비교에만 해당하며 모든 전지/액체/차량이나 실제 물성을 대표하지 않는다.
- 용기 본체+실제 내용물/자식 질량은 한 번만 계산한다. 격자 공간, 내용물 질량, 가방 구조 한도, 현재 인물 운반 능력은 다른 제약. 고정 8kg·100P·24시간의 초기 Core 값은 전체 게임 규칙 아님.
- 값의 존재는 `present_candidate`, `explicit_null`, `absent`, `not_applicable`, `unsupported`, `unmaterialized`로 구별한다. 원본 null/키 없음/상위 draft 전체 null을 0, false, 빈 배열, 안전/정상, 품절 또는 미지원으로 임의 변환하지 않는다. 실제 지원 범위 밖의 필드는 명시 이유가 있는 NA/보류/미지원으로 관리한다. 상세 검토393행의 312 값 존재/47 명시 null/34 absent(키12·상위 draft null22)를 보존.
- 원본 자료는 exact source pin(경로/판본/바이트/해시), typed reference, RFC6901 pointer와 소유 namespace로 검수한다. U232의 copied mode 두 건의 declaring-owner correction을 사용한다. 해시/출처 검증은 권리 승인이 아니며, 기존 권리 분류1 licensed/2 restricted/18 unknown은 당시 조사 기록이다. 실제 선택·사용·가공/배포하는 파일의 권리와 고지 조건을 따로 확인한다.
- R07의 최신 OSM 기본 원천 결정([220 §9](220-geographic-release-architecture-and-source-reacquisition-study.md), [221](221-geographic-quality-and-region-package-scope-study.md))을 적용한다. 실제 선정 지역의 자료판본/도로·건물/시설 유형/접근·결측·중복·품질/권리와 가상 초기 manifest를 분리. 공식 국내 자료 일괄 취득은 필수 조건이 아니며 필요한 결함만 보완한다.

## 5. 첫 비교 구성: U231/U232/U239의 재사용

정적 13개 구성은 9개 기존 비교 대상 + 전지·재사용 물병 의존2 + 선택 구급함 자식2이다. U232의 실제 원본 순서를 유지한다.

| 구성 (definition ID) | 표현/역할 후보 | 범위 |
|---|---|---|
| `bottled-water.500ml` | `water-pack` | `U209.configuration.water-pack-500ml.v0.1` |
| `ready-food.dry-ration` | `food-pack` | `U231.ration.A.v1` |
| `bedding.blanket` | `rest` | `U231.blanket.A.v1` |
| `receiver.radio` | `device` | `U231.receiver-A.v1` |
| `light.flashlight` | `device` | `U209-energy-config.one-a-cell-flashlight` |
| `accessory.gloves` | `wearable` | `U231.gloves.A.v1` |
| `bedding.mat` | `rest` | `U231.mat.A.v1` |
| `aid-kit.basic` | `assembly` | `U214-kit-two-child-A` |
| `carry-bag.daypack` | `carry` | `U231.daypack.A.v1` |
| `battery.a` | `energy-store` | `U209-energy-config.replaceable-a` |
| `water-container.bottle` | `container` | `U209.configuration.reusable-water-bottle-750ml.v0.1` |
| `first-aid-tool.shears` | `tool` | `U231.kit-shears.A.v1` |
| `dressing.roll` | `consumable` | `U231.kit-roll.A.v1` |

[U239](232-first-support-selection-and-ration-opportunity-review.md)의 목적6묶음을 사용한다. 숫자는 해당 원본 배열 인덱스이며 새 ID가 아니다.

| 묶음 | 구성 / operation 인덱스 | 현행 범위와 보류 |
|---|---|---|
| S01 물 | c0,c10 / op0,1,19,20 | 같은 lot의 보관/이전/섭취; 실제 원천 감소/목적지 증가 한 번. 섭취량·효과·품질 및 권위 실행 미선정 |
| S02 식량 | c1 / op2 | 포장/내용량·품질·출처 분리, 섭취 효과 미선정 |
| S03 노출·휴식 | c2,c5,c6 / op3,4,10,11 | 실제 착용/휴식 자리/점유/환경. 회복·보온 효과와 수치 보류 |
| S04 조명·수신·전원 | c3,c4,c9 / op5,6,7,8,9,17,18 | 호환 전지 하나의 장부·선택된 전력 모드·실제 출력/수신 구분. 송신/충전은 선정 구성 미지원 |
| S05 수납·운반 | c8 / op14,15,16 | 격자 검수·실제 배치/부담, 일반 넣기·꺼내기는 목적 행동에 흡수 |
| S06 구급함 표현 | c7,c11,c12 / op12,13,21,22 | 선택한 함체·두 자식 실제 구성. 구급함 단위 치료 카운터 미지원, 돌봄 실행/효과 보류 |

23 operation의 `static_candidate` 7, `deferred` 13, `unsupported_selected_configuration` 3. 정적 후보는 실제 실행 가능한 7개 행동이 아니다. 73 원본 필드 행: 비교값66, 표현 불필요2, runtime 파생1, 기능 보류3, runtime 전용1. [232 §8](232-first-support-selection-and-ration-opportunity-review.md)의 처분을 재사용하고 나머지7행을 모두 새로운 정적 수치로 채우지 않는다. 11 템플릿·13 공통 상태 요구·15 공간 맥락·8 서비스 요구 참조·18 맥락/서비스 연결·4 구성 관계·2 단위 계약을 그대로 연결한다. 실제 초기 자산/서비스/인물, 승인된 실행·권한·효과는 없음.

### 5.1 첫 통합 표본의 지원 프로필 작업안

[범위안300 §10~11](300-first-release-scope-selection-proposal.md#10-첫-통합-표본의-작업-기본안) · [첫 통합 제작 명세](research-data/first-integration-production-brief-v0.1-2026-12-07.json). 기존 13 exact 비교 구성을 재사용 검토하고, 300의 추가 후보 19개 중 물품 profile 9개·zone 5개·clinic 1개를 우선 역할로 좁힌다. 아래 선택은 계획 권고이며 원본 정의/프로필·configuration·승인 flags를 수정하지 않는다. 이 절은 앞선 프로필 분석 단계이며 원본 profile의 미정값을 보존한다. 후속 §5.2에서 추가9의 별도 exact 후보 ID/판본과 overlay를 작성했다. 원본 구성과 후보의 합은22개 참조이며 실제 자산 수나 실행 준비 완료 수가 아니다.

| 추가 물품 profile | 원본의 질량 H값 | 원본 포장 격자 | 이번 우선 역할 |
|---|---:|---|---|
| `top.casual` | 200 g | `[2,1]` | 몸통 base 착의 |
| `trousers.casual` | 500 g | `[2,2]` | 다리 base 착의 |
| `shoes.casual` | 650 g, 한 쌍 기준 | `[2,2]` | 발 footwear, 한 instance의 원본 질량 의미 유지 |
| `accessory.socks` | 60 g, 원본 whole_single_item | `[1,1]` | 발 base. 한 쌍/낱개를 임의로 재해석하지 않음 |
| `midlayer.fleece` | 400 g | `[2,2]` | 몸통 mid 보온 후보 |
| `outerwear.rain` | 300 g | `[2,2]` | 몸통 outer, rain_cover 후보 |
| `storage-box.box` | 빈 몸체 350 g | 외부 `[3,2]`, 내부 `[4,3]` | 실제 유한 내용물과 거처 보관 |
| `hygiene.soap` | 100 g | `[1,1]` | 선정 손 위생의 유한 입력. nominalAmount=1은 사용 횟수가 아님 |
| `household-supply.towel` | 250 g | `[2,1]` | 선정 손 위생 뒤 자신의 손 물기 닦기라는 비임상 보조 역할 후보 |

원천은 [기존 item profile 초안](research-data/p2-item-functional-profile-draft-v0.1-2026-12-03.json)의 해당 profile/draft다. 모두 저작된 비교값이며 실측·제품 밸런스·현실 성능값이 아니다. 격자는 포장 점유 단위이며 물리 길이가 아니다. 착용해도 같은 개체의 질량을 없애거나 중복 산입하지 않는다. 플리스+우의는 슬롯/겹침과 역할을 좁히는 비교안이며 단열 외투와의 동등 성능이나 모든 계절의 충분성을 주장하지 않는다.

추가 공간 역할은 `zone.storage`, `zone.sleep`, `zone.circulation`, `zone.care`, `zone.sanitation`, 시설은 `facility.clinic`이다. `outerwear.insulated`, `household-supply.waste-bag`, `facility.public-health`, `facility.distribution` 4개는 이 표본의 후속 대안으로 둔다. 필요 계절·인물·과제에 기본 경로가 부족하면 해당 역할만 다시 선정한다. 새 카탈로그 정의를 만들거나 영구 제외하지 않는다.

필수값은 두 집합을 구별한다.

- **기존 13 구성의 73행:** 비교값66, 선정 표현에 불필요2, runtime 파생1, 보류 operation3, runtime 전용1. 기존 값과 지위를 그대로 보존한다.
- **추가 9 profile의 template 필수 57칸:** 기존 초안값48, 정확 선정 필요8, runtime 전용1. 비교값이 있어도 과제 호환·실제 상태·시간/소모/효과·권리는 별도다.

| 원본의 미정 정적 항목 | 프로필 분석 단계의 재사용 근거 | 원본에 보존할 미정 |
|---|---|---|
| 의복 6개의 `fitClass` | [기존 필드 보충](research-data/p2-item-field-and-shared-resource-contract-v0.1-2026-12-03.json)의 각 `wear_slot_and_size_compatibility` 후보와 U213 슬롯/겹침 규칙을 재사용 | 원본 profile의 null 유지. 실제 가상 인물·의복의 크기/맞음 관계를 명시해야 하며 성별·나이·외형으로 자동 적합 판정하지 않음 |
| 상자의 `closure` | [229](229-survival-action-abstraction-scope-correction.md)의 목적 행동 흡수: 통상 개폐는 넣기/꺼내기에 포함, 선택을 바꾸는 잠금·봉인·걸림만 별도 검수 | `profile_required`를 새 enum·무료/정상 상태로 치환하지 않음 |
| 수건의 `taskRequirements` | U214 도구 능력과 U224 위생 목적을 연결하는 좁은 비임상 보조 역할을 저작 후보로 제안 | 기존 exact task 없음. null 유지, 실제 대상·접근·준비·상태/비용·결과를 선정해야 함 |

상자의 `contentsRef` 부재는 실제 인스턴스/내용물 연결의 runtime 책임이며 빈 수치칸이 아니다. 8개 정적 미정 중 6개에는 기존 스키마 보충 후보가 있고 나머지 2개에는 목적/과제 정책안을 제시했지만, 이것만으로 실행 패키지가 완성되지는 않는다.

H/C/M/G/R의 시설 참조는 잠재 서비스 요구를 설명한다. 특히 `facility.distribution`의 기존 요구는 storage+parking이며 food/water 배급이 아니다. 실제 물자 공유·교환·지원은 같은 유한 원천과 NPC의 제안/동의/인계로 연결한다. 기본 도움은 요청·동의/거절·실제 물품 이전·선정 휴식 보조부터 검토하고, 가위/드레싱의 치료 효과나 비누의 사용 횟수를 가정하지 않는다. 기존 23 operation의 비승인·미지원 경계와 B04/B05/DB-01~03을 유지한다.

### 5.2 추가 9종의 정확 구성 후보와 목적 과제

[첫 통합 작성 입력](research-data/first-integration-authored-inputs-v0.1-2026-12-07.json)의 `supportConfigurations`가 새 후보 ID/판본·필드 overlay·호환 관계·과제의 소유 원천이다. 기준은 `3361d7d77e0319a57f28dd86fecd779e3b214b5f`다. 9개 모두 `FI-SUPPORT-CFG-… / 0.1` exact 후보를 작성했으며 기존443 정의나 기존13 구성·profile 원문은 수정하지 않았다. 새 후보도 승인·spawn·실행·제품 준비 완료는 false다.

| 작성 대상 | 이번에 채운 정확 입력 | 실제 연결에서 남은 것 |
|---|---|---|
| 착의6 | 가상 player-A fit profile과 정확한 의복 판본 쌍의 `fits` 관계6, 슬롯/겹침 조합 | 실제 actorId·신체 상태·자산·착용/접근/점유. 다른 NPC에 관계를 자동 상속하지 않음 |
| 상자1 | 일상 개폐를 넣기/꺼내기에 흡수하는 정확 closure profile | 실제 내용물/위치·손상·권한, 의미 있는 잠금/봉인/걸림의 선정 과제 |
| 비누1 | 자기 손 위생 TaskProposal의 유한 입력과 구성 참조 | 유효 사용 단위/양, 물 lot의 목적 호환·소모, 시간/효과·급배수/초기 확보 |
| 수건1 | 자기 손 말리기 TaskProposal·정확 참여 관계, 질적 완료/다음 사용 재검수 후보 | 실제 젖음/오염·접근·시간/효과와 권위 상태 연결 |

필수57칸은 **기존 저작값48 재사용 + 새 후보 overlay8 선택 + runtime 내용물 연결1**이다. 원본57칸의48/8/1 처분이나 null/profile_required를 수정한 것은 아니다. 의복의 명시 적합성은 이번 가상 표본의 저작 선택이며 신체 실측·성별/나이·같은 문자열로 추론한 결과가 아니다.

손 위생의 container 역할은 기본 **`U209.configuration.water-pack-500ml.v0.1`**로 선정했다. 새 준비 구매 자격 해금 후보인750mL 병이 이 기본 목적의 유일한 전제가 되지 않게 한다. 원래500→750mL 이전 계약을500→500mL 이전이나 손 위생 실행 계약으로 확대하지 않는다. 실제 물/lot 호환·양·시간·효과와 초기 확보 경로는 여전히 별도 검수다.

수건의 손 말리기는 기존 `U209-TC07`/`U210-T07`의 식품 용기 외부 닦기와 별개의 새 저작 과제다. 그 과제의1+3+1분·접촉 슬롯3개를 전용하지 않았다. 비누 `nominalAmount=1`도 사용 횟수로 바꾸지 않았다. 이 §5.2 역할 후보 단계에서는 목적 시간·유한 소모·생리/치료 효과·가격에 새 숫자를 넣지 않았다. 후속 §5.3/290 §11의 별도 연구 입력에서 소모·시간·준비 가격을 선택하며 원래 후보값은 보존한다.

가상 player-A·과제·관계는 기존 `Actor.profileRefs`, `CompatibilityRelation`, `TaskProposal`, `CandidateRef` 논리 책임에 연결하는 검토 입력이다. 새 권위 객체·public API·실제 world record·제품 DB 행을 생성한 것이 아니다. 장래 RunFactory/자산/과제 binding과 B04/B05의 실제 선정·검증이 필요하다.

### 5.3 유한 소모와 시간을 선택한 연구 입력

[자원·준비 입력](research-data/first-integration-resource-and-preparation-inputs-v0.1-2026-12-07.json)의 `taskInputs`에서 기존 과제의 별도 `FI-TASK-INPUT / 0.1` 실행 검토값을 선택했다. 앞선 구성/과제 ID·판본·원본 null은 그대로 보존한다. 아래 숫자는 **명시 H 게임 조정값**이며 현실의 권장 위생량·시간, 감염 예방/치료·무균 효과나 제품 균형의 근거가 아니다.

| 목적 | 유한 입력 | 준비/작업/확인 | 선택한 질적 결과 |
|---|---|---|---|
| 자기 손 위생 | 같은 기본500mL lot에서100mL, soap_A2g | 1/2/1분, 합4분 | 같은 인물의 수행 범위와 wet 상태. 두 work에서50mL+1g씩 확정 |
| 자기 손 말리기 | 선행 work2의 정확 근거·현재 손 상태·개인 수건 | 1/1/1분, 합3분 | 손 dry, 같은 수건 wet·다음 사용 재검수. 물/비누 추가 투입0 |

비누는 이번 표본에서 **소모 물질100g+비소모 외피0g**으로 저작했다. 원본 전체물품100g을 별도 몸체로 다시 더하지 않으며 `nominalAmount=1`은 횟수가 아니다. 남은 g가 현재 질량이고 양수일 때 기존1×1 점유를 유지한다. 0g에서는 기존 tombstone에 이력을 보존하고 활성 배치/점유를 해제하는 후보다. 현재 제품에 g 부분 소비/retire API가 있다는 뜻은 아니다.

원장 식은 `opening + authorizedInflow = available + transferred + consumed + lost`이며, 예약은 `available` 안의 부분집합이다. 예약을 재고에 더하지 않는다. 정상 두 과제를 끝내면7분, 기본 물500→400mL·비누100→98g이며 이 좁은 검산 범위의870g은 남은768g+소비 귀착102g으로 보존된다. 소비 귀착은 회수 가능한 물/재고가 아니며 실제 하수 설비를 가정하지 않는다. 수건의 질적 wetness는 새 물 lot이나 질량을 만들지 않는다.

취소는 미실행 예약만 해제하고 이미 확정한 시각·소모·물리 상태를 보존한다. 같은 요청/인자는 현재 결과만 반환하고 다른 인자는 충돌로 거절한다. 일시정지 뒤 재개는 이번 별도 H 재준비1분을 거쳐 남은 work만 수행한다. 시스템 오류는 현재 미공개 slice만 함께 되돌리고 이전 commit을 유지한다.

수건의 dry/wet 어휘는 기존 U233을 참조하되 이 수건/목적 연결은 새 H 선택이다. 초기 wetness·condition·eligibility·개인 배정·revision을 입력에서 읽고 work 직전 다시 검사한다. wet은 이 좁은 목적의 재검수가 필요하다는 뜻이며 모든 수건 기능의 영구 불능은 아니다. 검산에 명시한 외생 dry 사실은 자동 건조율/시간 모델이 아니다.

[독립 과제 검산기](../experiments/first-integration-task-input-audit.py)는 **25사례/255회 불변식**을 실제 대조했다. 부분 취소·부족·중복·충돌·소진·현재 slice rollback·직렬화 왕복과 수건 초기/변경 상태 반례를 포함한다. 검토 중 발견한 초기 수건 상태 무시와 work 직전 재검수 누락은 고쳐 반례를 재확인했다. 이 결과는 작은 연구 모델의 수량·시간·상태 대조이며 제품 엔진·실제 저장·전체 P0~P7·생리/NPC·게임 플레이 인수가 아니다. 검산의 허용 guard는 명시 H 전제이고 실제 장소/권한 미연결을 통과시키지 않는다.

## 6. 행동·상태·결과·UI 연계

정적 구성 → 승인된 ActionDefinition/과제 binding → RunBinding·유한 InitialManifest → 실제 AssetInstance/Lot/PlaceZoneServiceState/Actor → 개인이 알고 있는 후보 → 권위 검수/Job·효과 → RequestReceipt/CommitJournal → Knowledge/actorView/UI. 한 상태를 여러 정본으로 두지 않는다.

| 계약 | 처리 |
|---|---|
| 수량 보존 | 실제 원천·단위별 잔량, 예약은 잔량 부분집합. U208의 spendable=available-reserved는 H 후보. 원천/목적지/손실/커밋 시각·원인·같은 실제 ID를 대조 |
| 위치·소유·권리 | 한 실제 위치/포함 관계, 순환 금지, 소유/접근/현재 물리 가능성/개인 지식 분리 |
| 부분 작업 | 미확정 편집·접수·실제 진행/부분 결과·중단·실패·취소·기술 오류·종료 미완료 구분. 기지출 자동 환불이나 결과 되감기 금지 |
| 추상화 | 일상 개폐/인출/재수납은 목적 행동에 흡수하고 실제 접근 장애·의미 있는 상태/소유/부분 결과를 유지 |
| 외부 상태 | 지역의 가상 사건/환경/서비스·시설 가용 상태와 받은 보고를 분리; 방송/도착이 배급을 보장하지 않음. 실제 조건·유한 재고·이전을 별도 검수 |
| 지식·대화 | actor/run/revision 범위의 수신/관측/정정·기록, LLM은 선택적 의도/표현만. 실제 자원/결과를 생성하지 않음 |
| 종료·프로필 | 실제 terminal receipt, 허용 원인/질문형 복기와 명시 지급의 최소 기록을 분리. 새 회차에 이전 지식/자산/복기 자동 이월 없음 |

상세 [200 행동 연결](200-action-task-bindings-and-partial-outcome-study.md), [229 목적 행동 범위](229-survival-action-abstraction-scope-correction.md), [226 최소 조건](226-minimum-item-condition-and-access-contract-study.md), [231 목적 결과](231-minimum-survival-purpose-outcome-selection.md), [156 관측·후보](156-actor-observation-and-conditional-choice-generation-study.md), [216 회차 격리](216-run-isolated-knowledge-and-debrief-study.md), [289 종료/복기](289-r10-desktop-end-debrief-detailed-design.md). UI의 359개 요구(268 표시/54 guard/37 보류)는 [257](257-r10-functional-ui-prd.md)의 기능 소유를 유지한다. 카탈로그 12 행동축 ×259 대상=3,108칸의 원본 미정1,119칸 및 31규칙, 시간 null36은 보존. 이는 물리 수치 1,119개를 모두 채워야 한다는 뜻이 아니다.

## 7. 기존 연구용 DB와 실제 제품 DB의 경계

- U208: 43개 연구용 표/1,605행/22 맥락, 33객체/289필드. 원본 DB의 440개+3 보충=443의 typed 등록 자료 및 검토 package. U217 v0.4는 기존 값/판본/7 확장 후보를 layered manifest로 연결.
- U232: 실제 역사적 SQLite `:memory:` 17표, 95/95 검증, integrity ok/외래키 오류0/SQL 오류 후 이전 자료 보존·정적 SQL→JSON 왕복. **이번에 SQLite를 다시 실행하지 않았다.** [검증 기록](research-data/u232-selected-static-load-audit-v0.1-2026-12-04.json)과 [기존 빌더](../experiments/u232_selected_static_package.py), [검증 스크립트](../experiments/u232-selected-static-load-audit.py)를 사용한다.
- 정적 패키지/필드의 판본·출처 검수와 실제 제품 데이터베이스 DDL/엔진·migration·transaction·저장 내구성은 별개다. B06/P3 실제 유한 manifest와 세계 초기화, B07/P4의 행동/저장·B08/P5의 NPC/관측은 승인 후 실제 검증. 신규 DB 엔진/ORM/데이터 중복 패키지 생성 없음.

기존 재현 경로: [U208 빌더](research-data/build-p2-catalogue-review-package.py), [U217 통합 runner](../experiments/u217-catalogue-review-integration.mjs), [U225 scope 감사](../experiments/u225-catalogue-support-scope-audit.mjs), [U231 구성 감사](../experiments/u231-first-catalogue-selection-audit.mjs), U232 검증. 각 고정 입력·환경과 판본을 사용한다. 역사적 판본을 새 현행 값으로 덮거나 사용 중인 경로를 일괄 삭제하지 않는다.

## 8. 승인/인수 및 다음 작업

| 게이트 | 현재 상태 | 실제 남은 조건 |
|---|---|---|
| D-D/B04/G05/P2-F | 전수 처분 및 첫 지원 선정 **후보** 작성 | 승인 지원 집합·정확 구성/모드·필수값/단위·조건/호환·권리·보류 결정. 미등록 추가/차량/시설/특수 기능은 실제 필요한 범위만 |
| DB-01 | 논리 필드·입력 매핑 작성 | 선정 표현의 필수 값·단위·version·compatibility·권리와 승인 |
| DB-02 | 14 권위 객체와 명시 보완 논리 책임 연결 | 최종 tagged union·권위/원자 트랜잭션·저장 계약 선택; P4/P5 실행 분리 |
| DB-03/B05/P2-G | 기존 정적 적재/재현 근거 | 승인된 정적 범위 및 논리 패키지 버전 freeze, 필수값·참조·권리·재현·보류 검사; 물리 DB 별도 |
| G06/P2-B/C | OSM 채택, 실제 패키지/권리 남음 | 선정 OSM 원본/품질·배포/고지 및 필요한 보완만 |
| G07/P2-A/D 및 P1 R6 | 최소 환경·역사/종료·특수 후보 선택 전 | 실제 승인된 시나리오·환경/시간과 세계관 범위 |
| P2-E/P3 | E 마지막, P3 보류 | 모든 관련 선행 게이트 및 승인 뒤 P3/B06. U21 제품 동결 해제 아님 |

기존 [#17 CAT00](https://github.com/JDeun/servive-game-project/issues/17), [#15 T00](https://github.com/JDeun/servive-game-project/issues/15), [#9 R07](https://github.com/JDeun/servive-game-project/issues/9), [#2 R00](https://github.com/JDeun/servive-game-project/issues/2) 및 [223](223-integrated-preproduction-exit-audit-and-decision-packet.md)의 권한을 유지한다. [첫 범위 선정안300 §5](300-first-release-scope-selection-proposal.md#5-13개-비교-구성에서-실제-지원-기능으로)와 [전수 범위 장부](research-data/first-release-scope-selection-v0.1-2026-12-07.json)는 기존 443 처분을 보존하면서 13 비교 구성의 실행 역할 공백·기존 후보·23 operation 경계를 연결한다. 신규 정본·필드값·승인 지원 집합이 아니다. 다음은 실제 선택된 기능의 정확 구성/모드·필수값/권리·논리 패키지 선정과 인수이며, 카탈로그 전체 반복 조사나 미정 수치 일괄 생성이 아니다.

## 9. 이번 통합의 실제 검증

이 절은 초기 291 데이터 명세 통합 시점의 검증 기록이다. 아래의 원본·테스트·CI 수정0과 22개 검사/49개 pin은 그 당시 변경 범위를 가리킨다. 후속 §5.2 작성 입력의 정적 검수와 연구 추출기·workflow 변경, 두 실제 취득 시도의 결과는 [작성 입력](research-data/first-integration-authored-inputs-v0.1-2026-12-07.json)의 `verification`·`geographyAcquisition`에 별도로 기록한다.

기준 tree에서 8개 원천 JSON을 실제 조회하고 기존 구조와 교차 비교했다. 초기 key 순서 의존 비교가 동등한 JSON 값을 불일치로 보고했으므로 객체 키만 정렬해 재비교했다. 배열 순서와 값은 유지했다. 아래는 최종 검사이며 제품 런타임·native SQLite 재실행·권리·실제 사용자 검증이 아니다.

| ID | 확인 범위 | 결과 |
|---|---|---|
| DS01 | 443 typed canonical IDs unique in 3 artifacts | 통과 |
| DS02 | 443 definitions/source pointers/scope and selection overlays match | 통과 |
| DS03 | 14 kinds and disposition totals match | 통과 |
| DS04 | 443 canonical +81 auxiliary rows, not actual instances | 통과 |
| DS05 | all dispositions nonactivated | 통과 |
| DS06 | 279 typed review index plus separate support/task | 통과 |
| DS07 | 33 objects 289 fields, unique names/fields | 통과 |
| DS08 | existing 14 runtime objects inherited exactly | 통과 |
| DS09 | 43 tables 1605 rows and 22 context mappings | 통과 |
| DS10 | 393 field rows: exact original presence and absence classes | 통과 |
| DS11 | 13 original configuration values equal by key-insensitive deep comparison | 통과 |
| DS12 | 73 original field rows and 66/2/1/3/1 dispositions | 통과 |
| DS13 | 13 deferred condition schemas, 11 templates | 통과 |
| DS14 | 15 contexts, 8 service refs, 18 links | 통과 |
| DS15 | 4 edges and 2 nonapproved quantity contracts | 통과 |
| DS16 | 23 operation rows, no execution | 통과 |
| DS17 | 36 selection-link references equal | 통과 |
| DS18 | 6 bundles partition 13/23 without overlap | 통과 |
| DS19 | historical U232 recorded 95/95, not rerun | 통과 |
| DS20 | no world materialization, unresolved data retained | 통과 |
| DS21 | 8 actual source blob metadata match base tree | 통과 |
| DS22 | all 49 unique declared path/blob pairs checked in base tree; metadata only | 통과 |

고정 원본 blob(메타데이터 대조):

| 원천 | blob |
|---|---|
| [scope](research-data/u225-catalogue-support-scope-disposition-v0.1-2026-12-04.json) | `3f8a86c6d083d74d14714eb45be141e2ff70d110` |
| [dict](research-data/p2-logical-field-dictionary-draft-v0.1-2026-12-03.json) | `b73b4780f1d5e1c5a4f9732e4ce6db161804c583` |
| [manifest](research-data/p2-catalogue-review-package-v0.4-2026-12-04.json) | `543ed95fb7da0d65d4e711b47be27ff732b3b6f1` |
| [load](research-data/u232-selected-static-load-package-v0.1-2026-12-04.json) | `6dc3423cc95da41f474b381c736b92b3eecc9ee6` |
| [audit](research-data/u232-selected-static-load-audit-v0.1-2026-12-04.json) | `5e07bf0c4809e4be7a21fb1b9c8366d8beee2558` |
| [support](research-data/u239-first-support-selection-and-ration-review-v0.1-2026-12-04.json) | `d441e2571aa54d043233cb4cca3ab3e22f533858` |
| [selection](research-data/u231-first-catalogue-configuration-selection-v0.1-2026-12-04.json) | `5b9d687398e6f90da5bf1f54abd22648a54b884d` |
| [canonical](research-data/canonical-world-interface-contract-v0.1-2026-12-02.json) | `b9bef684a7db906fa608d12571d5a4ae4d040837` |

총 22/22 정적 교차 검사 통과. 49 고유 경로/blob pin의 기준 tree 일치 확인은 메타데이터 검사이며 실제 모든 종속 파일 바이트 재해시가 아니다. 2.54MB v0.3 부모 원문을 이번에 다시 materialize하지 않았으므로 443 값의 부모 원문 직접 재검증이 아니라 U225/U231/U232의 실제 typed ID·정의 내부 식별자·pointer·처분 정합성 대조다. 과거 U232의 95개 성공과 이번 검사를 합산하지 않는다. 원본 JSON/SQLite/제품 코드/테스트/CI 수정0. 논리 데이터 명세 진입점 작성이 실제 지원·스키마 freeze 또는 제품 개발 승인이 아니다.
