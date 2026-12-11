# 현행 통합 데이터 명세 (Data Specification) — 기준선 초안

<!-- PRODUCT-DESIGN-READINESS-2026-12-09 -->
> **현재 구현 인계 기준: PRODUCT-DESIGN-READINESS-2026-12-09.** 2026-12-08 완료 판정의 실제 사용 흐름 누락 6건을 재검토하여 보완했다. [재검토서301](301-product-design-readiness-review.md)와 [현재 검토·검증 장부](research-data/product-design-readiness-review-v1-2026-12-09.json)를 우선한다. 이전 기술 완료 장부는 commit `36045de`의 이력이다. 모든 조사·연구·실기 검증·출시 설정까지 끝났다는 포괄적 완료 주장은 채택하지 않는다. 기존 U21/S3 범위와 공개 출시 보류를 유지한다.
<!-- /PRODUCT-DESIGN-READINESS-2026-12-09 -->

<!-- PRODUCT-TECH-DESIGN-V1-2026-12-08 -->
> **2026-12-08 제품 기술 설계 이력: PRODUCT-TECH-DESIGN-V1-2026-12-08.** 현재 보완은 위 재검토 기준을 따른다. 첫 출시 게임·콘텐츠의 선정본 `58afbb8`을 유지하고, 제품 DDL·저장/복구·입출력·실행 판본·패키징·제작 및 비용 조건의 세부 결정을 완료했다. [통합본 §59](300-first-release-scope-selection-proposal.md#59-제품-기술-상세설계와-출시-조건-확정-2026-12-08)와 [기술 완료 장부](research-data/product-technical-design-completion-v1-2026-12-08.json)가 현재 기술 선택을 소유한다. 이전 절의 물리 DB/드라이버/OS/출시명 미정은 당시 기록이다. 실제 제품 구현·S3 자산·양 OS 인수·공개 판매는 완료되지 않았고 **기존 U21 동결을 유지한다.**
<!-- /PRODUCT-TECH-DESIGN-V1-2026-12-08 -->

<!-- DESIGN-COMPLETION-2026-12-08 -->
> **현재 첫 출시 설계: DESIGN-COMPLETION-2026-12-08.** 사용자의 “남은 부분을 진행해서 기획과 설계를 완성하자” 요청에 따라 첫 출시 범위와 실제 원천·인물·물자·사건·정보의 작성값을 하나로 결속했다. [통합본 §58](300-first-release-scope-selection-proposal.md#58-첫-출시-기획설계-통합본과-완료-기준-2026-12-08)과 [완료 장부](research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision 및 이 문서 끝의 최신 절이 적용된다. 아래 이전 RC/H/미승인/자료 미확보 표기는 당시 검토 이력이다. 기존 사용자 결정·정정은 계속 우선하며, 새 설계 선택은 제품 구현·S3 제작·출시를 허가하지 않는다. **U21 유지.**

2026-12-07 KST · 기준 `58fe77c88bc965d49fbbd41fee28b71f50bc8f9c` · [GDD](00-current-project-baseline.md) · [TDD](290-current-technical-design-specification.md) · [기능 UI PRD](257-r10-functional-ui-prd.md).

**기존 카탈로그·논리 필드·정적 선정·행동/상태·원천/권리를 하나의 데이터 명세 진입점으로 통합한다.** 새로운 카탈로그 정의/DB/스키마/실행기를 만들지 않는다. 상세 필드와 값을 소유하는 기존 JSON은 그대로 참조한다. D24–27, U21, P1 R6, P2-E 마지막/P3 보류 유지. 최초 지원·정확 모드/필수값·실제 원천 권리·제품 동결은 승인 전이다. 아래 수치는 서로 다른 검토 범위이며 합산하여 실제 게임 개체 수로 쓰지 않는다.

## 0. 현행 최종 설계 후보 — DESIGN-RC1 (2026-12-08)

[통합 승인 패킷](300-first-release-scope-selection-proposal.md#43-최종-설계-후보와-승인-패킷) · [판본·선택·상충 처분 장부](research-data/current-design-freeze-candidate-v0.1-2026-12-08.json). 기준 원천 `754556242f813baa0a5b98dafd346de7004c8357`를 pin했다. **통합 최종 설계 후보(RC1), 명시 승인/정본·실제 입력 동결 전.** 기존 사용자 확정 및 최신 정정 우선; 승인되지 않은 H/V·독립 비교값·예전 본문의 수량/계획은 실제 실행 입력으로 사용하지 않는다. §0과 승인 패킷은 우선 적용할 선정안/정본 연결이고 아래 상세 책임은 유지한다. 실제 source/필수값·권리·승인 결손 시 해당 범위 blocked, 임의 보간/새 데이터 생성 금지. U21 및 기존 게이트 유지.

현재 데이터 우선 계약: 443 정본 및 별도81·33논리객체289필드, §6.4~6.7의 46 exact key/source 포인터(16+1+19+10) 및 §7 SQLite 물리 선택 후보. 장부의 전체443 처분·46 exact 링크는 동일 source pin을 검수한 것이며 실제 새 DB가 아니다. 선택된 기능의 MF14 필수값/권리와 exact mode/단위/호환/출력, 실제 원천/lot/공간/인물·환경/RegionPackage/보관 결속 필요. MF13 일상 위생 제외·MF14 임상 조건부. 통상 개봉·인출 별도 단계/도구 마모 없음. easy-open 캔은 기존 selected profile, 다른 포장은 정확 호환 guard만. 가정 음식/저장수/냉장 실제 기능과 조리 두 recipe 분리; 조리6·임상3·도구 guard1 자동 활성 없음. 20/22/41·42 등의 과거 수치는 독립 연구 fixture. 모든 443를 물리 DDL/지원/개체로 확장하지 않는다. 미등록 음료/필수값·실제 지역/권리·재현 가능한 B04/B05 package 동결은 미완.

**현행 동결 감사 (2026-12-08):** [300 §47](300-first-release-scope-selection-proposal.md#47-최종-설계-동결-가능-여부-감사) · [잔여 승인·게이트 장부](research-data/current-design-freeze-readiness-audit-2026-12-08.json). RC1~RC4 후보 작성/제한 연구용 적재 수렴, 일반 연구 확대 종료. 실제 지역/권리·선정 입력 및 명시 승인만 전환 작업. 기존 B01~05/P1 R6/P2-E/P3/U21 및 구현·제작/출시 인수 유지. 실제 동결/제품 승인 아님.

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

### 5.4 선정 구성의 유한 배정과 기능 공백

**현행 정정:** [300 §34](300-first-release-scope-selection-proposal.md#34-개인위생-범위-정정과-사전-비축잔류-생존의-선정)의 범위/비축 overlay가 이 절의 일상 위생 필수/장기 수치 가정을 대체한다. 기존 원본은 이력 보존.

[배정·S2 입력](research-data/first-integration-manifest-and-s2-inputs-v0.1-2026-12-07.json)의 `manifestInputs`가 이 절의 구조화 원본이다.

기준 main은 `e04b57df9de212b178de83665aad70dd1dca3b69`이다. 이 명세는 기존 22구성의 판본을 유지하면서, 선정한 첫 목적 대조에 필요한 물품을 개인·공동·준비 판매·조건부 원천에 배정한다. **22구성 분류와 이름을 붙인 물적 원천 배정은 닫았지만, 전체 첫 회차의 저작 manifest가 완결됐다는 주장은 하지 않는다.** NPC 신체·의복·fit, 실제 장소와 접근권, 섭취·휴식·정보·조명의 결과 연결 등은 필드별로 남아 있다.

새 수량은 이 역할 대조를 위한 명시 H 저작 선택이다. 56일 생존 충분성, 실제 인물의 운반 능력, 실제 장소의 수용력, 현실 식량·위생·치료 권고를 나타내지 않는다. U21 동결, Windows/macOS, 단일 시나리오, 플레이어 1명과 독립 NPC 2명은 유지한다. 모든 실제 source/place/fit/소유·접근 입장, spawn, execution, approval은 false다.

#### 22구성의 정확 처분

필수 물적 역할 18구성, 준비 구매 옵션 1구성, 조건부 도움·구급 참조 3구성으로 나눈다. 필수 물적 역할이라는 표시는 해당 기능의 재료를 배정했다는 뜻이다. 사용·착용·회복·섭취 성공까지 승인한 뜻은 아니다.

| 기존 exact configuration | 처분 | 기본 풀의 몸체 수 | 배정 근거 |
|---|---|---:|---|
| `U209.configuration.water-pack-500ml.v0.1` | 필수 | 6 | P·NPC A·NPC B·H 공동 각 1, 별도 준비 판매 재고 2 |
| `U231.ration.A.v1` | 필수 | 4 | P·NPC A·NPC B 각 1, C 유한 경쟁 원천 1 |
| `U231.blanket.A.v1` | 필수 | 2 | H 잔류와 R 대체 거처에 서로 다른 담요 각 1 |
| `U231.receiver-A.v1` | 필수 | 1 | H 공유 수신기 |
| `U209-energy-config.one-a-cell-flashlight` | 필수 | 1 | P 개인 조명 |
| `U231.gloves.A.v1` | 필수 물품 후보 | 1 | P 가방 안의 보호 소지품; fit 미정으로 초기 착용은 선언하지 않음 |
| `U231.mat.A.v1` | 필수 | 2 | H/R 각 1; 시설 전체 수용력을 뜻하지 않음 |
| `U214-kit-two-child-A` | 조건부 | 0 | 정확 도움·구급 과제 미선정; 별도 shell 1 후보 |
| `U231.daypack.A.v1` | 필수 | 1 | 기존 P 가방 유지 |
| `U209-energy-config.replaceable-a` | 필수 | 2 | 라디오와 전등에 각각 별도 원천 1 |
| `U209.configuration.reusable-water-bottle-750ml.v0.1` | 준비 옵션 | 1 | 준비 판매 재고만 보존; 자동 지급·기본 위생 선결 조건 아님 |
| `U231.kit-shears.A.v1` | 조건부 | 0 | 조건부 kit 안의 정확 가위 child 1 후보 |
| `U231.kit-roll.A.v1` | 조건부 | 0 | 같은 kit 안의 드레싱 child 1 후보 |
| `FI-SUPPORT-CFG-TOP-CASUAL-A.v0.1` | 필수 | 1 | 기존 player-A 착의 후보 |
| `FI-SUPPORT-CFG-TROUSERS-CASUAL-A.v0.1` | 필수 | 1 | 기존 player-A 착의 후보 |
| `FI-SUPPORT-CFG-SHOES-CASUAL-A.v0.1` | 필수 | 1 | 기존 player-A 착의 후보; source의 pair 질량 의미 유지 |
| `FI-SUPPORT-CFG-SOCKS-A.v0.1` | 필수 | 1 | 기존 player-A 착의 후보; source의 whole_single_item 의미 유지 |
| `FI-SUPPORT-CFG-FLEECE-A.v0.1` | 필수 | 1 | 기존 player-A 착의 후보 |
| `FI-SUPPORT-CFG-RAIN-OUTER-A.v0.1` | 필수 | 1 | 기존 player-A 착의 후보 |
| `FI-SUPPORT-CFG-STORAGE-BOX-A.v0.1` | 필수 | 1 | H 공동 보관; 같은 기존 H 물병의 parent만 구체화 |
| `FI-SUPPORT-CFG-SOAP-A.v0.1` | 필수 | 1 | 기존 P 유한 재료 100g 유지; nominalAmount 1을 횟수로 전환하지 않음 |
| `FI-SUPPORT-CFG-TOWEL-HANDDRY-A.v0.1` | 필수 | 1 | 기존 P 개인 손 말리기 관계 유지 |

기존 13구성은 `u232-selected-static-load-package-v0.1-2026-12-04.json#/configurations`를 참조한다. 추가 9구성은 `first-integration-authored-inputs-v0.1-2026-12-07.json#/supportConfigurations/candidateConfigurations`의 exact ID·판본을 참조한다. 기존 23 operation의 처분인 static candidate 7, deferred 13, unsupported 3도 바꾸지 않는다. 특히 무선 송신, 전지 충전, kit 전체 치료 카운터는 이번 배정으로 지원되지 않는다.

#### 유한 원천·몸체·활성 후보 총계

| 범위 | 원천 행 | 물리 몸체 | 의미 |
|---|---:|---:|---|
| 이전 부분 manifest | 15 | 16 | 원문 sourceRows를 그대로 보존 |
| 이번 물품 배정 추가 | 14 | 14 | 식량 4, 담요 2, 매트 2, 라디오 1, 전등 1, 장갑 1, 전지 2, 상자 1 |
| 기본 물적 풀 전체 | **29** | **30** | 준비 판매 재고를 포함한 유한 원천 풀 |
| 고정 물적 배정 | — | **27** | 준비 구매 없이 지정된 개인·공동·월드 물품 |
| 준비 판매 재고 | 2 | **3** | 500mL 완제품 2, 빈 750mL 몸체 1 |
| 준비 구매 후 활성 후보 최대 | — | **29** | 고정 27 + 기존 4H 예산으로 수락 가능한 최대 2개 |
| 별도 조건부 도움·구급 | **3** | **3** | 상위 kit 1 + child 2; 기본 풀에는 0개 |

준비 판매 재고 3개를 기본 월드 재고로 자동 이동하지 않는다. 실제 준비 선택이 수락한 동일 물품만 이전 규칙에 따라 배정한다. 기존 750mL 구매 자격 해금과 500mL 기본 손 위생 경로는 유지하며, 새 현장 화폐·가격을 만들지 않는다.

P, NPC A, NPC B에는 각각 자신의 물 1개와 식량 1개가 있다. H 공동 물 1개와 C 추가 식량 1개는 별도 원천이다. NPC가 같은 원천에서 실제로 소비·수령하면 남은 양과 가용성이 달라져야 한다. 플레이어 가방이나 각 NPC 인벤토리에 공동 원천을 각각 복제하지 않는다.

H는 시작 주거·공동 원천·보관·공유 청취·잔류 휴식, C는 소형 소매의 유한 추가 식량, M은 의료·도움 접촉과 별도 조건부 물품, G는 공공·공동 접촉과 개별 보고, R은 대체 휴식·거처 역할이다. 이 목적 관계는 실제 도로, 이동 시간, 필수 방문 순서, 시설 운영 상태나 출입 허가를 생성하지 않는다. 시작 역할 후보는 P=H, NPC A=H, NPC B=G로 명시하되 실제 인물·장소 참조는 null이다.

#### 질량·전원·부모자식 중복 방지

식량은 기존 H 비교값인 포장 20g과 nominal contents 280g을 유지하고, 이번에 내용물 초기 후보량도 280g으로 명시 선택한다. 네 원천의 내용물은 합계 1120g, 포장은 80g, 포장 포함 1200g이다. 이 값은 섭취량·식사 횟수·열량·포만·회복 효과가 아니다. 실제 품질과 섭취 적격성은 null로 남긴다.

비누는 이전 실행 overlay의 재료 100g과 shell 0g 분담을 유지한다. 물품 100g에 내용물 100g을 다시 더하지 않는다. 소모 뒤 남은 재료·활성 여부·tombstone 책임도 이전 계약을 따른다. 물의 위생 목적 적격성은 음수 적격성으로 자동 확장하지 않는다.

라디오 몸체 250g에는 별도 전지 30g 하나를 연결하므로 loaded 비교질량은 280g이다. 전등 몸체 200g에는 다른 전지 30g 하나를 연결하므로 230g이다. 각 전지는 한 parent와 한 원장만 가진다. 두 장치에 별도 에너지 잔량을 복제하지 않는다. 초기 120quanta씩은 이번 H 시작 선택이며, 명목 용량으로부터 자동 완충된 사실을 주장하지 않는다. 두 원천 합계는 240quanta다. 기존 모드의 1분 산술은 라디오 2 + 전등 1quanta이므로 합계 237이지만, 실제 시간·수신·조명 실행을 검증한 결과는 아니다.

조건부 kit는 shell 40g + 가위 100g + 드레싱 30g = **170g**이다. 물리 몸체는 **3개**, 최상위 kit는 **1개**다. 170g에 child 130g을 또 더하지 않고, 같은 child를 kit 안과 loose 재고에 동시에 배치하지 않는다. 30g 드레싱은 치료 횟수나 투여량 단위가 아니다. 기존 도움·구급 참조의 정확 과제가 선정되기 전에는 기본 풀에 이 세 몸체를 배정하지 않는다.

전체 유한 풀 30몸체의 비교질량은 **11290g**이고, 준비 판매 재고를 제외한 고정 배정 27몸체는 **10150g**이다. 이 합계는 서로 다른 개인·장소의 물품을 포함한다. 한 인물의 휴대 하중으로 해석하지 않는다.

#### 현재 배치 후보와 개인 부담의 경계

기존 P 가방의 물·비누·수건·구매 자리 2곳을 유지하고 식량, 장갑, 전등 위치를 더했다. 현재 배치 후보는 **8위치, 최대 13cells**, 가방 내부 6×4 범위에서 정적으로 겹치지 않는다. 이전 5위치/9cells 설명은 `priorPartialPackingSummary`와 원천 포인터에 별도로 보존한다.

전등에 연결한 전지는 같은 child로만 세고 가방 외부격자에 다시 놓지 않는다. P 가방 기본 내용물 비교질량은 1500g이다. 가장 무거운 수락 가능 구매인 500mL 완제품 2개의 1040g을 더하면 최대 내용물 2540g이다. 기존 가방의 명목 내용물 한도 8000g과의 산술 비교만 수행한다. 여기에 가방 650g과 P 착의 2110g을 한 번씩 더한 인물별 비교 합계는 5300g이며, 개인 운반 능력·착용 가능·장애물 통과·부담 효과는 미검증이다.

장갑은 현재 P 가방 안의 소지품이다. 미정 fit을 통과한 것처럼 착용 처리하지 않는다. H 공동 물병은 같은 source/unit을 유지하면서 상자 contents의 [0,0], [1,2] 자리로 배치 의도만 구체화한다. 원래 H 물병의 sourceRow, 소유권, 물 lot은 복제하거나 변경하지 않는다.

#### 필수 목적과 남은 필드

물, 식량, 휴식, 정보, 조명, 전원, 보호, 위생, 기본 도움, 휴대·보관의 10개 목적군 모두에 이름을 붙인 물적 후보가 있다. 다음 필드가 남아 있으므로 전체 첫 회차 manifest 완결과 실제 입장을 선언하지 않는다.

| 공백 | 이미 선택한 것 | 실제로 남은 입력 |
|---|---|---|
| MF01 실제 결속 | exact 구성, 유한 원천·unit 별칭, 소유·배치 의도 | run/source/actor/asset/lot/place 참조, 구성 판본 hash, manifest hash와 단일 초기화 인수 |
| MF02 NPC 몸·의복 | 두 NPC의 독립 물·식량, 시작 역할 H/G | 각 NPC body/needs/knowledge 초기 상태, 의복 배정, 인물↔의복 fit 관계; player-A fits6 복사 금지 |
| MF03 P fit·부담 | P 착의6, 장갑 소지품, 가방 | 실제 body 결속, 장갑 fit, 가방 carry fit, 착용 슬롯, 인물 부담 규칙 |
| MF04 섭취 | 식량4의 shell/contents, 기존 물 수량 | 목적 적격 품질, 실제 섭취 단위·양·시간·부분 소비, needs 결과, 개봉·품질 변화 |
| MF05 휴식 자리 | H/R 각각 다른 매트·담요와 자리 역할1 | 실제 공간, 배치 소속, 공유 점유·예약·사용권·환경; 시설 전체 capacity 미선정 |
| MF06 휴식 결과 | 침구와 잔류/대체 거처 물적 경로 | 휴식 시간, 깨움·중단, 활동 부담, 노출·열환경, 피로·회복 결과 |
| MF07 정보 | H 수신기와 독립 전지, receive-only 모드 | 신호·채널·보고 내용, 청취 구간, actor별 실제 수신·전달 이력 |
| MF08 조명 | P 전등과 독립 전지, lamp 모드 | 실제 출력, 모드 입장, 장소 빛·노출 조건, 관측 결과와 작동 구간 |
| MF09 전원 결속 | 전지2, 각120quanta, 단일 parent/원장 | 실제 source/revision/child 연결, 슬롯 접근·상태, 교체·탈착 시간·요구 결속 |
| MF10 이동·접근·보관 | 단일 parent와 정적 격자 | 실제 경로·입구, 물리 접근·사회 권한, 목적 시간, source/destination, 현재 용량·내용물 |
| MF11 기본 도움 | 유한 물·식량 인계, 자리 협의, 관측·보고 | 실제 참가자, 독립 필요·지식, 제안·동의·거절, custody/ownership 변경, 시간·이행 receipt |
| MF12 월드 재고·서비스 | C 식량1, M/G/R 역할 | 실제 소유·관리자, 운영·재고 입장, 배분/교환 규칙, 보고 권위, 필요한 제공자·자격 |
| MF13 NPC 위생·재사용 | 기존 P 손 위생·손 말리기 overlay | NPC별 task 관계·개인 도구 배정, 현재 상태 재검수, 외부 건조/세척 제공 계약 |
| MF14 조건부 도움·구급 | exact shell1+child2 조합 | 정확 과제·판본, 대상 호환, 드레싱 유한 단위·양, 제공자·상대 동의, 시간·부분 commit·결과 책임 |

기본 도움은 kit가 없어도 첫 경로에 남는다. 유한 물품의 실제 인계, 거처·침구 이용 순번 협의, 개별 관측·보고가 그 범위다. 부탁·약속·동의와 실제 인도·수령은 구분하고 NPC의 독립 소비, 거절과 이탈을 보존한다. M 시설 태그나 C 소매 표지만으로 치료자·운영자·무료 취득·현장 판매를 생성하지 않는다.

수건과 비누는 기존 P 전용 위생 후보 관계를 유지한다. P에게 선정한 fit 및 개인 도구·task 관계를 두 NPC에 자동 확장하지 않는다. 수건 dry/wet 어휘의 이번 목적 연결과 현재 condition·revision 재검수, 유한 물·비누 소모 계약도 이전 실행 overlay를 그대로 참조한다.

#### 검산 결과

[배정·S2 입력](research-data/first-integration-manifest-and-s2-inputs-v0.1-2026-12-07.json)의 `manifestInputs`의 직접 원천 pin 16개는 고정 main의 path/blob 및 정확 파일 바이트와 일치했다. 직접 JSON pointer **122개**가 실제 원천에서 해석된다. 자체 정적 대조 **23개**를 통과했다. 확인 범위는 exact22 분할, 기존15/16 보존, 신규14/14와 총29/30, 기본/준비/조건부 분리, 단일 parent와 순환 부재, 격자 비겹침, 식량·비누·kit·장치/전지 질량, 독립 전지 원장, false 입장 플래그와 원천 비수정이다.

이 검산은 저작 수량·배정·원장 식별의 정적 연구 대조다. 제품 엔진이나 실제 Run/Job을 실행하지 않았으며, 섭취·휴식·탐색·수신·조명·도움 결과, NPC 정책, 전체 회차 생존성, 실제 지리·권리·fit는 검증하지 않았다. 새로운 canonical 물품, 생리 효과, 실측값, 승인 또는 world record는 0개다.

### 5.5 인물별 몸·의복과 목적 결과의 연구 입력

기준 `796527e6547d7eb16af64cdc3404f8e886390c68`의 후속 [인물·목적 입력](research-data/first-integration-actor-and-purpose-inputs-v0.1-2026-12-07.json)은 §5.4의 미작성 필드 중 MF02~08과 MF09의 초기 전원 결속을 좁힌 H 저작안이다. `actorInputs`, `intakeRestInputs`, `deviceObservationInputs`가 각각 해당 상세를 소유한다. 실제 source/place/fit·RunFactory 입장과 전체 생존 모델의 완료를 뜻하지 않는다. 원래22구성,29원천/30몸체와 플레이어 몸/의복 관계는 변경하지 않고 아래 후속 delta를 별도로 연결한다.

| 인물·물품 입력 | 이번에 선택한 H 내용 | 남은 실제 결속 |
|---|---|---|
| NPC A/B | 각각 다른 몸통·다리·발 fit 표지, 의복6종의 exact 구성 쌍12개, 착의 조합2개, 본인 초기 배정/상태만 아는 개인 지식 후보 | 실제 Actor.body/profile, 조건·착의/소유·접근·개인 관측 |
| 유한 의복 | NPC마다 기존6구성의 별도 원천/몸체6개. 총12원천/12몸체·4,220g을 명시 추가 | 실제 생성·초기 배치/condition 인수 |
| P 장갑·배낭 | 기존 몸 프로필에 손/휴대 지지용 보충 후보와 exact 관계2개. 장갑은 처음에 같은 가방 안에 보관 | 착용/휴대 과제와 실제 fit·현재 용량/부담/활동 효과 |
| 참여 조건 | P/NPC 각각 alive·awake·선정 자기 섭취/가벼운 휴식 참여 가능을 H fixture에 명시 | 실제 몸 상태·중단/관측 연결. 의료적 판정이나 무제한 활동 능력 아님 |

추가 의복을 합치면 후보는 **41원천/42몸체**다. 고정39몸체와 준비 판매재고3을 구별하며 최대2개 구매 후 활성 후보는 최대41몸체다. 조건부 구급3몸체는 계속 별도이고 기본 배정0이다. 전체 후보 질량은15,510g, 고정14,370g, NPC별 의복2,110g·기존 개인 물/식량까지2,930g의 비교 산술이다. P의 최대 가방 내용물2,540g·착의/가방까지5,300g은 그대로다. 중첩 전지·용기·내용물을 고유 물체/lot별 한 번만 합하며 장갑을 가방에서 손으로 옮겨도 인물 총질량은 같다. nominal8kg이나 이 합계를 개인 운반 상한·이동 성공으로 사용하지 않는다. 실제 capacity와 부담 효과는 null이다.

#### 필요 상태와 섭취

`FI.H.needs-comparison.v0.1`은 기존 `Actor.needs: typed_state` 책임 안의 **별도 게임 조정 비교 payload**다. `waterNeed/mealNeed/shortTermFatigue`는 각각0~1000 정수이며 클수록 미충족/피로가 큰 H 값이다. 기존 H/W/N/S/T/I·건강/부상·체온·장기 수면 필요를 덮어쓰지 않는다.

| 인물 | 물 필요점 | 식사 필요점 | 단기 피로점 |
|---|---:|---:|---:|
| P | 400 | 420 | 300 |
| NPC A | 500 | 280 | 400 |
| NPC B | 300 | 560 | 200 |

이번 `FI.H.intake-portioned.v0.1`은 POL-FOOD-003의 원래 요청 단위 완료 원칙을 보존하고, 그 원칙이 허용한 **별도 명시 판본의 부분 확정**을 선택한다. 본인이 접근 가능한 정확한 한 lot과 정수 수량을 한 번 선택한다. 물은1분당 최대100mL, 식량은1분당 최대70g이며 마지막 분은 남은 요청량만 사용한다. 요청은1mL/1g 단위이며 구성별500/750mL·280g 상한과 실제 잔량을 별도로 검사한다. 일상 개폐·인출·재닫기는 목적 안에 포함되고 추가 UI 미세 조작을 요구하지 않는다.

각 P4 slice에서 실제 물 `q`mL 차감과 같은 인물의 `waterNeed=max(0,before-q)`, 식량 `q`g 차감과 `mealNeed=max(0,before-2q)`를 한 P7 commit에 묶는다. 필요점이0이 되어도 선택한 실제 소비량을 자동으로 줄이거나 환급하지 않는다. 장기 요청 전체를 미리 독점하지 않고 각 slice마다 현재 원천을 안정 접수 순서로 검수한다. 다음 slice 전량이 없으면 그 분은 실패하며 임의 축소·다른 lot 대체·보충은 없다. 이미 먹은 양과 이전 상태 효과·개봉 상태는 취소/중단으로 되돌리지 않는다.

500mL 물 원봉인은 첫 성공 slice 뒤 breached, 통상 뚜껑은 closed다. 일회용 식량 포장은 open을 유지하며 빈 포장/병도 같은 몸체로 남는다. 기존750mL 빈 병은 실제 유한 원천 이전 없이 물을 만들지 않는다. 섭취 적격성은 위생용 물의 qualification과 별개인 H 조건이다. 실제 품질·부패·지연 효과는 미선정이며 개인이 모르는 품질을 자동 안전/자동 금지나 사전 메뉴 oracle로 변환하지 않는다.

#### 휴식 자리와 결과

H/R에서 각각 **한 비교 자리**를 선택하고 기존 매트·담요를 해당 자리에 이미 배치했다는 별도 H relation을 둔다. 원본 `physicalParent/rest-stock`을 덮지 않으며 전체 시설 capacity·실제 설치/출입 증거가 아니다. 한 목적 안의 `enter_position`1분은 현재 자리/장비/권한·점유를 확인하고, 그 뒤 선택한1~30분의 `awake_light_rest`에서 실제 확정1분당 단기 피로점5를 낮춘다. 총시간은1+선택 휴식분이며 재개 시 다시 진입1분을 거친다. 진입에는 피로 감소·겸청 효과가 없다.

같은 자리에 여러 인물이 들어오면 안정 접수 순서로 하나의 점유만 확정한다. 실제 휴식 분은 구간 전체의 점유 및 현재 몸/권한/환경 guard를 만족해야 한다. 완료·중단·취소·실패는 점유를 해제하고 과거 확정 피로 감소는 보존한다. 담요/매트의 독립 HP·수면·체온 회복 보상, 수치화된 배경 피로·열환경 효과는 추가하지 않는다. 장비가 없는 모든 장소의 휴식을 금지하는 보편 규칙도 아니다.

#### 수신·조명·전원

H 라디오와 P 전등은 기존 서로 다른120quanta 전지를 사용하며 초기 가동 후보는 off다. 명시 가동과 현재 조건을 만족하고 해당1분의 전량을 확보한 장치만 같은 세계1분에 각각2/1quanta를 한 번 소비한다. 전량이 부족한 장치에는 새 소비·출력·수신이 없다. 원장·자식 전지·구성/모드·revision·현재 상태/연결을 검사하고 장치 안에 두 번째 에너지 저장소를 만들지 않는다. 지속 가동에는 U233의 `continue_existing_power_mode`대로 새 handling 접근을 요구하지 않는다. 실제 켜기/꺼내기·전지실 구조·교체/탈착 시간은 이 비교 함수가 구현하지 않는다.

라디오는 가상 채널1개·독립 수신 가능한 보고 조각·재방송·별도 정정 입력을 갖는다. 실제 출력, 채널·시간, 같은 장소, 생존/중단 후 참여, awake, 명시 listen·attention과 호환 활동을 모두 만족한 인물만 개인 기록을 얻는다. 기존 첫 양립 목록의 **깨어 있는 대기/가벼운 휴식**만 겸청 후보이며 섭취·수면·이동·탐색·대화·집중 표면 확인은 제외한다. 소비/on만으로 기록을 만들지 않는다.

재방송의 실제 새 청취는 수신 시각 이력을 남기지만 같은 claim/cue·독립 근거를 늘리지 않는다. 발행 시각이 미상인 보고는 null로 보존하며 재청취를 발행/세계 유효 시각으로 바꾸지 않는다. 정정도 실제 받은 인물에게만 연결하고 놓친 조각/정정·타인의 수신·숨은 현재 재고를 공개하지 않는다. 기기 출력은 청취자의 부재나 개별 NPC 사망과 별개로 계속될 수 있다.

조명은 H 보관상자 **외부 표식** 한 곳의 정지 확인으로 한정한다. 실제 출력과 노출·가림·같은 장소·접근·시각/주의·생존/참여 조건 뒤에 그 표면의 개인 관측만 만든다. 상자 내용물·소유권·취득·이동 성공은 생기지 않는다. 초기 가방 속 전등을 이미 노출한 H 비교 전제와 실제 꺼내기 handler를 구별한다. lumen/lux/거리/반경 및 같은 시각 P4 이동과 P5 빛의 연결은 미선정이다.

위 목적 효과의 시간/원자성·반례 검산은 [TDD290 §13](290-current-technical-design-specification.md#13-단일-시간의-목적-결과와-장치-정산)과 합본 `verification`이 소유한다. 이 입력은 MF02~08의 저작 공백을 좁히며 MF09 실제 결속·MF01/10~14, 전체 회차/생존 모델과 제품 입장을 닫지 않는다. 기존 NPC 위생 미선정과 S2의19기본 물품 표현·63PNG·도구/권리 조건을 보존한다.

### 5.6 보관과 인계의 연구 입력

[보관·인계 입력](research-data/first-integration-storage-and-handover-inputs-v0.1-2026-12-08.json)은 기존 alias만 참조한다. P 가방6×4, H 상자4×3(공동 물병 [0,0],1×2), P 장갑1×1을 사용한다. 추가 구매0인 비교 배치에서 상자 [1,0]에 장갑 보관, 기존 가방 [2,1]로 회수, 가방 [3,2]에 물병1×2 수령을 검산한다. 자동 회전/재배치 없음. 자기 장갑을 공동 상자에 넣어도 소유자·관리자는 P이며 보관 권한은 별도 명시 H 조건이다.

NPC A의 기존500mL 물병(몸체20g/물500mL, 비교 질량520g)을 통째로 건네면 원래 source/lot·양·봉인·질량이 함께 이동한다. 소유/관리/배치를 함께 바꾸고 섭취나 필요점 감소·물병 생성은0이다. 공동 물병은 owner/custodian 별도 alias를 보존하며 NPC의 지위나 공동 공간만으로 양도 권한을 추론하지 않는다. 명시 가상 위임 및 NPC A의 가상 수령 endpoint1개를 성공 fixture에만 사용하며 실제 가방/개인 capacity를 새로 만들지 않는다. C 재고1개는 서비스 운영자/권한 없이 자동 배급/판매하지 않는다. 실제 권리/fit/부담·경로/출입·부분 붓기·거래·서비스·품질은 미완이다.

### 5.7 실제 배정 질량과 이동 부담의 연구 입력

[이동·부담 입력](research-data/first-integration-mobility-and-burden-inputs-v0.1-2026-12-08.json)은 기존 manifest 및 인물/인계 H의 같은 physical unit alias를 참조한다. P 기본 착의2110g+배낭650g+내용물1500g=4260g, 장갑100g을 손으로 옮기면 총량4260g/가방1400g, H 상자에 남기면 총량4160g이다. NPC A의 기존 물병520g 인계 후4780g/가방2020g, 기본에 추가 구매500mL 두 병을 수락한 비교에서는5300g/2540g이다. 전등에 결합된 전지30g은 자식으로 한 번만 계산한다. 소유하지만 거처에 둔 물품은 실제 휴대 부담에서 제외한다. 보관/구매/인계는 앞선 계약의 수락 상태를 저작한 별도 비교 입력이지 이번에 그 handler를 재실행한 것이 아니다.

129의 구조적 유효성과 현재 능력 구분을 유지한다. 정상 comfort4400/hard5500g, 피로 비교4200/4600g, 심한 제한3900/4100g을 **순수 검산용**으로 둔다. 실제 개인 능력·안전·핏·body/부상·피로·환경 계수는 미정이다. nominal 가방 내용물8000g을 개인 한도로 쓰지 않는다. 현재 H load/threshold와 real fit/capacity binding을 구별하고 unknown은 실제 입장 불가로 유지한다. 기존 초과 적재·물품 ID·source/lot·부담 회복 시 자동 회수 금지 유지. 전체41원천/42몸체 및 S2 불변.

### 5.8 NPC의 개인 필요·지식·정책 입력

[NPC 자율 입력](research-data/first-integration-npc-autonomy-inputs-v0.1-2026-12-08.json)은 기존 A(H)/B(G)의 별도 needs(물/식사/단기피로 A500/280/400, B300/560/200)와 각각500mL·280g 개인 물/식량 및 이미 작성한 자기 assignment 지식만 참조한다. 원래 개인 의복/소지품/몸·fit를 유지하며 공유 물병·자리·경로·다른 사람의 인벤토리는 처음부터 알지 못한다. 비교에서는 자기 소지품 양의 알려진 H 초기값과 목적별 적격을 명시한다. 공유 lot/자리의 새 근거 및 사용권은 비교 변형에서 개별로 부여하며 보고가 곧 권한을 만들지 않는다. B의 공동 경쟁용 H 위치는 별도 합성 변형이지 실제 G→H 이동이 아니다.

55의 PERS02/05를 각각 A/B의 작업 동기 후보로 참조한다. 동일 공통 정책에 물/식사/휴식 bias A10/0/20, B0/20/0 및 수락 후보의 협조/개인 예비량을 H로 입력한다. 다른 인물의 실제 필요·사유재고·숨은 원천/권한은 projection에 없음. 성격/직업/성별로 능력/선악을 자동 추정하지 않으며 PERS나 실제 인물 설정을 확정하지 않는다. 기준 필요200, 요청 물200mL·식량140g·휴식2분의 후보와 안정 동점 순서는 검산용이다. 물/식량의 실제 효과와 시간은 기존 §5.5의 100mL/70g slice와 필요점 산술, 휴식 진입1분과 -5/분을 재표현한다. 외부 배경 생리·품질·부패·정신/관계 변화는 미선정이다.

새 유한 원천·정본 정의·실제 인물/자산 0, 기존41원천/42몸체·S2 유지. 비교용 공유 잔량은 이미 소비된 원천 양을 원장에 남기는 별도 초기 variant이며 이전 소비 행동의 실제 실행이 아니다. 동의 후보의 다른 물병은 projection-only 반례이며 기존 manifest에 추가되지 않는다.

### 5.9 시설 운영·제공자·유한 서비스의 연구 입력

[시설 서비스 입력](research-data/first-integration-facility-service-inputs-v0.1-2026-12-08.json)은 MF12의 H/C/M/G/R 역할을 그대로 보존하고 Place/Service의 운영·실제 내부 접근·제공자 참여/위임·대상 자격·원천/목적지를 분리한다. 모든 실제 place/owner/operator/operation/rights는 null이다. P+NPC2 외 새 인물0. 성공 변형에서만 기존 B를 해당 장소의 협조적 제공자로 별도 저작하고 권한·접근을 명시한다. 이는 B의 실제 직업/역할/이동/자격을 결정하거나 시설의 태그에서 제공자를 자동 생성하는 것이 아니다.

| 역할 | 제한 H 서비스 | 기존 원천/경계 |
|---|---|---|
| C | 명시 소유자 승인 기부의 단일 몸체 인계 | `C.food.stock.1`, `source.C.food`, 기존280g 내용물/20g 포장. 판매/현장 가격·무료 기본 정책은 미선정 |
| G | 명시 개인 보고 전달 | 같은 작성 claim ID/원천; 실제 재고/예약/운영의 진실 아님 |
| M | 도움 접촉 요청과 응답 확인 | 제공자 의료 자격·치료·회복·구급 kit 활성화 없음 |
| H/R | 정확한 한 휴식 자리 사용권 요청 | 서로 다른 기존 매트/담요와 자리, 권한과 예약/점유/회원·휴식 효과 분리 |

C 식량의 소유/관리/배치만 인계하고 기존 source/lot/수량/상태와 needs는 보존한다. 목적지의 여유 H 비교 조건(플레이어 가방 [3,2], NPC A 이전 가상 endpoint)을 명시한다. 실제 grid/capacity/fit은 여전히 미정이다. 지원 원천/현장 화폐/외부 재보급은 추가하지 않는다. 시설 재방문·재개장·방송·시간 경과로 물품을 복제하지 않는다. 기존 41원천/42몸체·조건부 구급3 별도·S2 계획 유지.

### 5.10 생존 상태와 시간 이력의 데이터 책임

[290 §18](290-current-technical-design-specification.md#18-배경-생존-상태의-통합-계약-권고)과 [300 §23](300-first-release-scope-selection-proposal.md#23-통합-설계-수렴과-결정-장부)의 통합 작업안에 맞춰 기존 33객체/289필드의 writeOwner를 재사용한다. 새 물리 DB/필드 판본 확정이 아니다.

| 기존 책임 | 필수 의미 | 남은 승인 입력 |
|---|---|---|
| Actor.body/needs | 수분·식사·단기 부담·누적 수면·온열/노출·건강/기능 episode, 원인 ID. 휴대 부담은 실제 배치에서 파생 | 초기 벡터/단위/범위·활동률/효과·수면/중단·회복·종료 |
| AssetInstance/Lot/ResourceLedger | 원천/부모/수량·품질/포장/위해 관련 상태·보관 이력·마지막 정산 경계·소비/손실. 품질≠안전, 외피≠내용물 | 선정 저장수/건조식의 초기/보관·위해·적격 및 변화율; 냉장/특수 처리 조건 별도 |
| PlaceZoneServiceState/AccessAuthority | 환경 6축/local4그룹·전환 시각·실내외·차폐/젖음/조명·서비스 실제 상태와 권리/점유 | 실제 지역/계절/환경·원천/권리·작중 구획·접근/전환 |
| ActionDefinition/Job | 목적/판본·interval 활동·실제 수면/휴식 시작·중단·완료, effect ref/부분 진행 | 실제 적격·시간·각성·소모/효과·반례 |
| Clock/Event/CommitJournal/RequestReceipt | 정수 분, seq·구간/phase·effectId/channel·판본·정산 나머지·권위 결과 | exact replay/저장·오류·종료 및 중복 방지 |
| Knowledge/UI projection | 개인 수신/경험의 출처·시각·범위와 K/H/I의 지원 상태. 숨은 원인/타인 기록과 분리 | 표시 단계/관측 단서/미확인 처리 |

지연 품질 평가에도 단일 정산 cursor와 나머지/이력을 보존하고 검사/재입장/거래로 time origin을 초기화하지 않는다. 47/52/53/213/222/231의 품질·수면·노출·건강 경계 유지. 초기 legacy/H값을 실제 지원값으로 혼용하지 않는다. 필요한 정확 입력은 승인 전 null/미결정이며, 0/정상으로 채우지 않는다. 41원천/42몸체·443 정의·31/1119 미정·22 구성·S2 그대로.

**전체 회차 예산 연결:** [300 §24](300-first-release-scope-selection-proposal.md#24-거시-역사부터-개인-종료까지의-정합성-감사)의 고정 풀 2000mL/1120g, 준비 수락 최대 +1000mL, 두 독립 전지120quanta씩 및 H/R 한 자리씩은 작성 후보량의 재집계다. 전체 manifest·실제 lot 적격/권리·지리/운반·장기 공급/배경률·수면/종료가 미작성되어 56일 생존 충분성은 미검증. 새로운 배정/공급은 별도 실제 유한 source·도착/인수 계약으로만 작성하며 기존41원천/42몸체 및 모든 actual null·MF01~14 원본 지위 보존.

### 5.11 장기 유한 공급의 데이터 계약

[300 §25](300-first-release-scope-selection-proposal.md#25-장기-유한-공급과-생존-예산-선정안)의 reference-day는 계획용 산술만의 단위이며 실제 Item/Lot/ResourceLedger의 수량 단위가 아니다. 기존 exact 포장수/식량의 물리 단위·개별 몸체/내용물, 현재 품질/위해/포장·owner/custody/placement 및 source ID를 유지한다. 기존 41원천/42몸체 작은 H 원본과 별도 장기 수량 overlay를 구별한다. 장기 배정은 기존 P/NA/NB 개인3/3과 H 물1/C 식량1을 한 번 포함한 초기252병/126팩, 외부4개 원천의 최대672병/336팩의 미승인 선정안이다. 기존 비교 manifest를 실제 수량으로 덮어쓰거나 새 물체를 생성하지 않는다.

| 논리 소유 | 필수 연결 |
|---|---|
| RunBinding/InitialManifest | 장기 예산 판본·seed/정책·지역/기후/배정의 exact reference, 출처별 유한 초기 예산, 실제 초기 배분/미배분, 기존 포함분과 추가분의 검산 |
| AssetRepository/Lot/ResourceLedger | 같은 포장 몸체와 내용물 lot·초기/현재/예약/소비·손실/실제 인수 및 이전, 실제 동일성/단위·권리·품질·배치; 조건이 동일한 미개봉 묶음만 수량 집계 가능 |
| PlaceZoneServiceState/AccessAuthority | H/C의 실제 저장 구획·정격/현재 용량·소유/관리·운영 및 G의 별도 지원 인수/배분 역할·실제 제공자/권리; 기존 상자·시설명·직업에서 추가 자산/권한 자동 생성 금지 |
| Event/ReservationAndTransferReceipt | 외부 원천별 예정 수량/시점·원천 잔량·발생/dispatch/도착/미도착/인도·취소·실제 receiver 및 request/receipt ID; 배분 상한은 승인 권한의 제약이지 물품이 아님 |
| Actor/Knowledge | 개인 보유·needs와 유한 확보/소비; 정보/공표/예약을 물품으로 승격 금지. 배경 cohort를 추가하면 별도 인구/물량 소비와 상세 동일성을 검수 |

다수 동일 미개봉 포장은 원천별 안정 수량·개별 identity 범위와 조건을 고정해 묶어 표현할 후보를 재사용한다. 실제 획득/개봉/인계/품질 차이가 발생하면 동일 개체를 유한 묶음에서 분리하여 한 위치/원천으로 표현한다. 상세화/재방문·로드로 개체를 새로 만들거나 원본 수량을 중복 집계하지 않는다. 실제 storage/fit/capacity/권리·배정량/도착 schedule과 physical schema 승인 전 실행/입장 false. 기존 MF01~14·원본31/1119·22 구성 및 S2 보존. 실제 장기 지원에서 품질/기회·위생·추가 원천과 인물 수에 따라 기준 예산을 재검수한다.

### 5.12 세계 사건의 선정 판본과 발생 이력

[300 §26](300-first-release-scope-selection-proposal.md#26-거시-역사-및-가변-사건-지원-범위-선정안)와 [290 §20](290-current-technical-design-specification.md#20-선정-세계-사건의-발생과-실제-효과-계약)는 기존51 정의/19 효과의 선정 overlay다. 원본 ID·origin/scope/phase/lifecycle·guard/effectRef/rateStatus/null·비승인 및43 제한/8 context 보존. 새로운 정본 카탈로그/실제 instance/물리 DB가 아니다.

| 기존 책임 | 실제 결속 및 검수 |
|---|---|
| RunBinding/Clock | historyId/version/hash·world/environment recipe version·region/season/calendar/seed namespace, 경과 분·고정 앵커. action/observation seed 분리 |
| Definition/Event/CommitJournal | 정확 event ID/version/지원 등급·origin·scope/target·guard·원인/occurrence/episode·phase/시각/seq·배타/중첩·해제 대상·effect receipt/revision. 계획/발생/효과/미발생 분리 |
| PlaceZoneServiceState/Actor/AssetInstance/Lot/ResourceLedger | 실제 기능·환경/위해·신체·원천/품질·권리·실제 이전/손실. 선정 target/조건/효과/계수·유한 원천 결속; 사건 이름으로 일괄 변경 금지 |
| Knowledge | 보고/발행·수신/정정·관측/시각/범위·미확인. 전역 사실과 개인 기록 분리 |

D/E context에는 직접 실행 효과/독립 추첨률을 만들지 않는다. A/B/C의 필수 값·target/rights·판본은 실제 선정 범위에서만 작성한다. 0/unknown/not-applicable/미발생 구분. actor/state의 비독립 발생과 환경 recipe·행동 결과 분포 분리. 실제 승인/입장/제품 실행 false, 기존41/42 비교 원본/장기 수량 overlay/무한 모드 후보 유지.

### 5.13 선정 생존 수치 프로필과 원천 예산

**정본 지정 (2026-12-11 KST, P0 보충):** 이 절의 FI-SURVIVAL-A 프로필은 **미채택**이다. 플레이어 상태 시스템의 정본은 레거시 H/W/N/S/T/I(`src/simulation/core.mjs`, docs/10 §3)로 지정됐다([결정 기록 03](03-decisions-and-open-questions.md)). 아래 내용은 FI 권고의 원문 기록이며 정본 실행 기준이 아니다. FI 수치는 삭제하지 않고 권고 기록으로 보존한다.

[290 §21](290-current-technical-design-specification.md#21-생존-상태-수치와-단일-정산-계약)의 FI-SURVIVAL-A와 [300 §27](300-first-release-scope-selection-proposal.md#27-생존-상태와-장기-자원-수치-선정안)은 하나의 미승인 수치/예산 profile이다. 기존 Actor.body/needs와 Lot/ResourceLedger, ActionDefinition/Job, Clock/CommitJournal의 소유 책임 재사용. 별도 신규 정본/물리 DB/실제 source instance 없음. 기존 legacy/H 목적·운반 수치는 별도 회귀용 판본으로 유지한다.

| 데이터 | 값/단위/검수 |
|---|---|
| actor initial/profile | 기존 필요3축 + 수면200·온열0·건강1000 후보, 각 0~1000/온열 -1000~1000, 10080q/점. 실제 인물/episode·fit·지원/승인된 coefficient binding 필요 |
| activity/effect profile | P1 기본1000점/일 및 활동별 q/분·임계/부호/상하한, P4 수분 공급5040q/mL-equivalent·에너지5040q/game kcal(선정 건조식만18000q/g)·깨어 있는 휴식 -10080q/분. §5.14의 lot별 효과/분할 계약 적용. 실제 slice/시간/판본/원인 channel 한 번; legacy/H 동시 적용 금지 |
| burden/profile | 인물별 comfort/hard g, 현재 기능/피로/건강 계수 및 소지 트리/실제 support에서 파생. 가방 내용물 한도와 구별, actual fit/capacity/route 여전히 미선정 |
| food quality/condition | 동일 lot의 Q q와 포장/보관별 정산 cursor·구간/판본, 별도 위해/보류/평가·실제 잔량/원천, 관측/지식. 실제 초기 Q/적격 여부는 명시 결속 |
| long budget overlay | §25에서 초기 H +42병/+14팩 수정 후보, 초기 총294병/140팩, 외부4×168/84 기존 계획. 기존 소형 41원천/42몸체 유지. 별도 storage/권리·실제 source/배치 생성/공급 인수/수량은 미승인 |

scale·단위의 정수 exact 계산과 3축 초기값 참조를 보존한다. profile/version을 RunBinding에 고정할 후보이며 save restore·UI read·지도 이동으로 초기화하지 않는다. 원천8개/51개 사건·S2/actual null 등 기존 승인 경계는 보존하고 필요한 배경 기상/위해·NPC/전력/위생·시간 및 실제 개인별 유효 경로를 결속한 뒤 실제 입장한다. 새 source/lot/instance/실행 플래그를 설정하지 않는다.

### 5.14 섭취 구성과 잔량·효과 계보

[290 §22](290-current-technical-design-specification.md#22-칼로리수분-기반-공통-부분-섭취-계약)과 [300 §28](300-first-release-scope-selection-proposal.md#28-음식음료의-칼로리수분-및-부분-섭취-정렬)의 공통 섭취 프로필은 기존 Actor.needs/ItemProfile/Lot/ResourceLedger/ActionDefinition/Job/CommitJournal의 책임을 연결하는 **미승인 논리 확장 선정안**이다. 기존 33객체/289필드와 443정의·원본 profile/operation 처분을 수정하지 않는다. 아래의 개념 필드는 실제 필요한 schema binding/판본 승인 전 물리 DB나 기존 JSON 정본에 추가하지 않는다.

| 소유/참조 | 필요한 의미 |
|---|---|
| ItemProfile / 정확 configuration | 물리 quantity unit(g/mL), nominal amount, 별도 작성 content mass/volume basis, 실제 준비/섭취 mode·시간/한도, kcal와 hydration-equivalent의 전체 구성값·근거/판본, 저장/개봉/위해/품질 관련 profile ref |
| Lot / ResourceLedger | 실제 현재 양/원천·owner/placement·품질/포장/보류·revision과 두 효과의 원천 lineage/정수 q 할당 구간. 양/효과 잠재량/실제 소비/이전/손실의 보존. 잠재량은 물리 stock에 중복 계상하지 않음 |
| Actor.needs | 기존 waterNeed 및 mealNeed의 의미(에너지 필요)와 단일 fixed-point 프로필. 새 독립 hunger/calorie meter 없음. 실제 applied delta와 원인 channel 구별 |
| ActionDefinition / Job | 정확 lot·요청 양/unit·현재 조리/적격/참가/권리, stage slice·진행/중단/재개 및 outcome. 두 채널의 효과는 한 요청/구간에서 원자 적용 |
| CommitJournal / own receipt / Knowledge | 실제 consumed amount·source fragment·잠재 kcal/수분 q·실제 적용량·포화/남은 양·개봉/시간·중단 이유의 허용 projection. 미래/미관측 원인·영양표 미확인 구분 |

기존 선택된 생수/건조식은 500mL·500mL-equivalent·0 game kcal / 280g·0mL-equivalent·1000 game kcal. 기존 750mL 병은 **용기일 뿐**이며 실제 적재 lot의 효과를 따른다. 이전/보관/준비/기부의 양 및 효과 구간을 보존하되 섭취 전 actor needs 감소는0이다. 용기 명목 용량/포장 질량과 실제 가식 내용물/효과의 구분. 동일 원천 균질 lot의 정수 q 배분은 §22의 누적 구간식으로 보존한다. split/transfer/재개/저장으로 나머지 초기화 금지; 품질이 변하거나 소비된 동일 개체가 재등장하지 않음. 미작성 실제 효과 profile과 인물에게 알려지지 않은 영양/위해는 다르다. 실행 필수 profile이 null이면 admission 금지, 사용자에게 정보가 없는 경우 허용 projection은 unknown. 승인된 위험 감수 섭취/혼합/처리·영양소 등의 기능은 별도 검토.

현재 원본 식음료 관련 template 23개(4 water-pack/16 food-pack/3 food-bundle)의 지원 처분은 [300 §28](300-first-release-scope-selection-proposal.md#28-음식음료의-칼로리수분-및-부분-섭취-정렬)에 정렬했다. 기존 22구성 및 작은 41원천/42몸체와 장기 수량 예산 유지. 탄산음료/커피/주스 등 별도 정확 음료 정의의 공백은 #17에서 실제 선택된 역할·구성/질량·용량·섭취/효과/품질·표현/출처를 검토할 항목으로 남긴다. 기존 생수 ID를 음료로 바꾸거나 임의 등록하지 않는다. 준비·조리·특수 식단/영유아 효과도 자동 채택하지 않는다. 실제 배정/권리/입장 및 제품/실제 출처·임상/식품 안전값 검증 아님.

### 5.15 종료 세션과 최소 프로필의 데이터 경계

[300 §29](300-first-release-scope-selection-proposal.md#29-거시-기간개인-종료복기보상해금-선정안)·[290 §23](290-current-technical-design-specification.md#23-개인-종료와-복기프로필-이행-계약)의 구체 선택 권고는 기존 RunBinding/Clock/Actor/Job/Event/Knowledge/CommitJournal/RequestReceipt/SaveEnvelope와 프로필의 명시 최소 책임을 연결한다. 신규 물리 테이블/스키마 판본 등록 아님. 33객체/289필드와 기존 계약을 보존한다.

| 구획 | 필수 의미 | 수명/다음 run 경계 |
|---|---|---|
| versioned content / RunBinding | history/version/hash·정확 내부 duration 및 종료 종류/정책/규칙 버전, 승인 보상/해금 rules ref·정확 world/region/seed | immutable per run. 공개 goal/elapsed projection만, 내부 미래 마감/이정표는 비공개(첫 mode) |
| active run / terminal receipt | runId, terminal kind/time/actual authority commit/outcome/판본, 실제 위치/transit·확정 상태/완료·미완료·기지출과 허용 원인 참조 | 이전 active와 종료를 구별. terminal이 되면 더 진행하지 않고 새 run에 상태 자동 전달 없음 |
| terminal debrief session | 제한 원인/기여/미확인, 당시 관측·허용 후속 근거/질문 ref·표현판본·session access state | 미완료 종료 세션 하나의 읽기 전용 사고 복구 후보. 명시 이탈/새 run 뒤 접근 종료. 실제 보존/삭제 기한 미정 |
| profile progress | profileId, 안정 semantic entitlement/claim ID, originating run/terminal authority 최소 참조·rule version, 최소 지급/확인 상태, 승인된 unlock ids | profile scope. 사용 가능한 자격만 새 준비/모드 선택의 입력. 이전 사인/힌트/관계/현물/과거 개인 관측/LLM 대화 금지 |
| eligibility evidence (restricted) | 같은 finalized finite run·scenario family·actual approved occurred context/aftermath reference와 시각, 해당 성공 규칙, pending claim 검수의 최소 증거 | 지급/복구 권위 전용. 새 run UI/NPC/LLM/retrieval·난이도/힌트에 자동 제공 금지 |
| new preparation/new run | 확정 profile eligibility snapshot, 새 가격/재고/선택, 신규 runId/manifest/초기 지식·인물/환경 | 준비 예산/물품·상태/시간/지식/관계·기억을 이전 run에서 자동 가져오지 않음 |

stable ID는 최초 개인 성공의 준비 구매 자격 또는 profile+worldPresetId이며 runId/seed/지역/규칙판본과 별도. 승인 규칙/지원 여부/미확정·기존 지급을 구분. 동일 terminal ref와 semantic claim의 멱등 기록·접근 제한 및 실제 durable 저장/손상 검수는 별도. 기존 `first_personal_survival_preparation_reusable_bottle`와 정확 750mL 구성, 준비4P/2P 가격/유한 원천 후보를 유지한다. 실제 지급이나 15 무한 프리셋 활성화 없음. U179 16 clause 원본과 #17/14 승인 게이트 유지. 저장 기술/보존/삭제·실제 개인 결과/보상/자격의 API 및 제품 인수는 미완.

종료 표시 문자열의 데이터 경계는 본 §5.15를 따르며, 문자열 값 자체는 300 §29.2.1 초안에 있다(초안, 미승인). 세계관 자격의 stable grant ID·판본·원천 runId 기록은 290 §23.3의 멱등 이행 계약을 따른다.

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


### 6.1 선정 목적행동과 분포의 데이터 연결

[300 §31](300-first-release-scope-selection-proposal.md#31-핵심-목적-행동조건비용결과-분포의-선정안)의 28 목적은 기존 ActionRegistry/TaskProposal에서 exact 구성/mode/args·단위·역할/guard·시간·활동비·부분 commit·versioned outcome recipe와 결속한다. Job/ActionExecutor/journal은 request/stage/opportunity·actual revision/eligible weight/outcome·비용/부분 delta/receipt, ActorState/ObservationStore는 실제 needs·기능/개인 근거·제안/만료·실제 관측/피해/관계 분리. AssetRepository/WorldRepository_and_ServiceState는 양쪽 exact source/lot/owner/parent·용량·위임/권한·quota/실제 claim 및 유한 원장. 예약은 available 내부. RunBinding은 선택된 정확 판본/seed/단위/참조, 미선정 값 null/admission 차단. S 실제 대상·근거, C 정확 손실/피해/기능·정신/관계 recipe 선택 전 미실행. U207 27 profile/12 task, U232 23 operation의 원본7/13/3, 31규칙/1119칸, 36 시간 null 및 false 유지. 새 논리 객체/물리 DB/실제 자산/인물/원천 없음. B04/B05/DB-01~03 및 실제 입장/저장/검증 별도.



### 6.2 원인별 상태·관계 근거와 결과 데이터

[300 §32](300-first-release-scope-selection-proposal.md#32-부상기능정신관계-및-복합-결과의-선정안)의 기존 Actor.body/needs(episode id, cause/event, effectId/channel, 단계·기능 상한, 최초 delta 및 정수 회복 누계/blocked, 인지 기반 A/D·band·완충/누계)와 기존 Event/Knowledge/ObservationStore/CommitJournal(사실/개인 receipt/evidence id·인지 시각·정정 계보, 방향별 정보/이행/친밀과 적용 이력, 요청/약속/기한/실제 완료/원인)을 연결한다. RelationEdge/ConditionEpisode/Commitment는 논리 책임 후보/기존 상태의 결속 의미이며 새 권위 객체/물리 테이블을 선언하지 않는다. Job/ActionDefinition에 실제 기능/활동·구간 조건 및 contact resolution identity/eligible result/원천·귀착/참가/대가 recipe의 판본. AssetInstance/Lot/ResourceLedger는 실제 소유·보관·권리 주장·유한 이전/손실의 exact 참조. 미작성 recipe/기능/관계/약속/실제 원천 값은 null·미지원 보존. RunBinding의 동일 회차 판본 및 §29 회차 격리. 기존 33객체/289필드 연구 원본과 14 권위 책임, 443/23/31/1119 및 승인 false 유지. 최종 필드/정적 package·DDL·실행/검증 별도.



### 6.3 장기 수량 overlay와 개인 배정 경계

**현행 정정:** [300 §34](300-first-release-scope-selection-proposal.md#34-개인위생-범위-정정과-사전-비축잔류-생존의-선정)의 범위/비축 overlay가 이 절의 일상 위생 필수/장기 수치 가정을 대체한다. 기존 원본은 이력 보존.

[300 §33](300-first-release-scope-selection-proposal.md#33-56일-유한-경제인물-경과행동-밀도의-통합-검산) H165/67·C168/84·개인3/3 및 4×168/84, 46 exact A전지(기존2 포함), 6개 exact 비누(기존1 포함), NPC 가방2·수건2 추가 권고. 기존 §5.4~5.5 소형 source/lot/fixture/구성 ID 및 41/42·22, 실제 null·승인 상태 유지. 새 실제 instance/lot/배치/지리/운영자 없음. 선택 시 InitialManifest/AssetInstance/Lot/ResourceLedger/PlaceZoneServiceState/AccessAuthority에 정확 판본, source/owner/quantity/unit/actual 적격·배치/개인 fit·격자·수용/출입 권한·운영/도착·일일 수령 상한5/3 및 승인 예외/배치별 몫/소비·손실·귀착·예약/수령 이력 결속. 빈 몸체/소진 전지 유지; 유한 저장·처리/실제 양은 동일 원장. Actor/Job/Knowledge에 실제 구간과 명시 계획/known 참조/부분 결과 및 개인 배정 증거. aggregate/개인 entitlement 비교는 소유권이나 실제 물량 아님. B04/B05/DB-01~03과 B06/실제 지리·권리·런타임 인수 별도.



### 6.4 비축 원천과 필수 구성 범위 정정

[300 §34](300-first-release-scope-selection-proposal.md#34-개인위생-범위-정정과-사전-비축잔류-생존의-선정) 우선. 기존 443/22 exact/41원천42몸체/10 mandatoryPurposeRows/31규칙1119·36 null 원본 유지. 현재 필수에서 FI-SUPPORT-CFG-SOAP-A.v0.1 및 FI-SUPPORT-CFG-TOWEL-HANDDRY-A.v0.1과 P.soap.base/P.towel.base 제외, 20 exact 후보(16/1/3)·39원천40몸체 비교 overlay·9 필수 목적군. MF13의 일상 위생/도구 배정은 필수 인수 아님, 조건부 실제 목적 재진입만. 현재 비누6/수건3/위생16.8L 장기 기본 예산 제거. 기존 생활 물품 definition/정확 지원의 승인·실제 source false 보존. 33의 공급 활동 비교와 별도 가정 초기 비축 variant를 함께 산입 금지. 가상 시작 profile·InitialManifest/AssetInstance/Lot/ResourceLedger/PlaceZoneServiceState/AccessAuthority에 유한 initial owner/custodian/household, storage/실제 위치·수용/적격/권한·초기 개인 관측/판본과 독립 seed, 실제 초기 물품의 개인 소지/가구 보관·준비 구매/공동 배정·이전 및 물리 잔량/품질·소비/손실/귀착 결속. 3/14/64일 H profile/가중치·exact 구성과 실제 storage는 미선정 승인 전. 새 정본 정의·논리 권위 객체/물리 DB/실제 개체·원천 생성 없음. B04/B05/DB-01~03/P3 및 #9 실제 데이터/권리 인수 유지.



### 6.5 전수 콘텐츠 선정과 초기 배정 필수값

[300 §35](300-first-release-scope-selection-proposal.md#35-기존-443개-콘텐츠의-전수-선정-및-초기-배정-계약) 및 [현행 콘텐츠 선택 overlay](research-data/current-content-selection-overlay-v0.1-2026-12-08.json)는 U225 443 typed 원본의 exact 순서/지위/출처와 현재 scope를 분리한다. 기존20 exact(16/1/3)·추가14 R review, 미등록 음료 후보, 우선 과제11, 15 시설 맥락/6 조건부 차량 및 혼합 3/14/64 비축의 작성값. 정본 추가0, 기존 원본 false/null·23 operation/33객체289필드 및 소형41/42와 §34 overlay 보존. 아래는 기존 객체의 실제 선택에 필요한 결속 항목으로 새 물리 테이블/권위 객체나 모든 필드를 일괄 채택한 명세가 아니다.

| 기존 소유 책임 | 선택 시 필수값 |
|---|---|
| Definition/ItemProfile/QuantityAndMassProfile | exact typed key·구성 판본/표현/근거·권리, 본체/실제 내용량 단위·질량 기준/포장·격자·용량, 해당 목적/호환·기능/품질 및 두 효과 잠재량. 미등록 후보는 별도 등록 전 spawn 금지 |
| FacilityAndServiceTemplate / PlaceZoneServiceState | 실제 지역/공간·형상/시설 태그/가상 운영 역할 분리, 실제 zone/접근·자리/저장 용량/설비·현재 운영자 및 유한 source ledger, 물류/공급/서비스 실제 조건 |
| RunBinding/InitialManifest | 승인된 scenario/region/package/catalogue/generator/rules 판본·seed/hash, 가상 household/person/source 예산·원천별 actual asset/lot 배정과 미배정, 시작 배경/준비 선택 및 최초 개인 관측 |
| AssetInstance/Lot/ResourceLedger/AccessAuthority | 고유 body/lot/source/owner/custodian/parent/위치·실제 수량·품질/개봉·적격·유한 원장/출처·권한/배치·저장/운반/예약·실제 인계/손실·빈 몸체와 상태 이력 |
| ActionDefinition/Job/Knowledge | 정확 역할/args/시간·활동/guard/partial effect·outcome/version, 개인 정보·실제 관측/receipt 및 동일 clock/권위 journal |

단위: 물리 water_A mL vs 독립 수분 공급 mL, game kcal vs 식품 g/포장, 게임 격자 vs 실제 공간/수용/하중을 분리. §35의 식음료 H 값·개봉 profile/실제 구성·정확 조건은 승인 전 비교만. 배급은 exact service의 물리량/칼로리 상한/실제 포장·동의/원천, 개인/가정 비축에 자동 적용 금지. 기존 U225/U208/U232/입력 원본은 이력 유지. 실제 OSM/권리/필수 데이터 null 및 환경/저장/운영자·정확 미선정 과제는 admission 차단; B04/B05 정적 패키지/적재·실제 권리/런타임 인수 별도.



### 6.6 식품과 보관·변환 선정 데이터

[300 §36](300-first-release-scope-selection-proposal.md#36-가정-식품냉장조리와-조작-추상화-정렬) 및 [선정 장부](research-data/household-food-preparation-selection-v0.1-2026-12-08.json). 기존443 정본과34 정의 연결에 12개 조건부 검토를 추가, 실제 정의/개체/DB 추가0. 같은 ItemProfile/Lot/AssetInstance/ResourceLedger/PartialOutputAndWIP/Job 및 실제 PlaceZoneServiceState/AccessAuthority 책임에서 정확 구성, 두 영양/수분 q, 실제 품질/적격/보관·실제 전원/열원과 유한 원천, 한 조리 목적/미완료 lot/결과/중단 기록만. U210-T01 준비·작업·확인, 개봉 도구 마모 및 미세 동작 필수 필드 제외. 기존 원본과 호환 도구/의미 있는 봉인/권리 검수 보존. 미등록 일반 음료 family/variant 두 후보(정본 추가 승인 전 false), 실제 배치/초기 수량/지역·권리·실행 미완.



### 6.7 선정 입장 데이터와 필수값

[300 §37](300-first-release-scope-selection-proposal.md#37-실제-지원-후보초기-비축환경지역-입장-선정)·[현행 입장 선정 장부](research-data/current-world-admission-selection-v0.1-2026-12-08.json)의 기존 46 typed key, 14 MF와 현행 지원 깊이/실제 필수값/조건부를 사용. 443/33·289/26·23 원본과 exact refs·null 및 미등록 음료 두 키 보존. fixed storage cap은 기존 PlaceZoneServiceState/AssetInstance/InitialManifest/ResourceLedger의 실제 zone, owner/custody/rights, supported storage points+mass, 각 actual body/lot/parent/잔량/품질/빈 몸체와 결속; 가방/작은 용기의 grid와 별도, 실제 공간/권리/설비 지원 전 null. 초기 배정·실제 지역/관측·환경/사건·유한 원천의 출처/판본/hash와 actual rights/품질을 검수. MF13 일상 위생은 필수 아님, MF14와 미선정 실제 효과/기능은 조건부. MF별 accepted는 모두 false, 실제 OSM 객체/RegionPackage/rights/actual manifest/physical DB 없음. 혼합 56일 비교는 정적·독립 H 실행, 실제 P3/B04/B05/DB-01~03 인수 아님.



### 6.8 콘텐츠 명칭과 인물 identity

[292 §23](292-current-design-system.md#23-ui아트음악과-콘텐츠-명명-선정)·[명명 장부](research-data/current-design-name-and-asset-selection-v0.1-2026-12-08.json). 기존443 Definition name/typed key와 67 ko-KR 표시명 후보 분리. locale key는 assetId/판본·configuration 및 실제 actor identity와 독립. Actor/InitialManifest/RunBinding에서 가상 이름을 초기 선택/저장, dedicated seed/version; Knowledge의 개인 claim/관측/확인·정정. 이름/초상/LLM에서 인물·권한·능력·관계를 만들지 않는다. 기존 논리 책임 내 후보, 실제 필드/DDL/이름 적용·새 정의/개체 생성 없음.


## 7. 기존 연구용 DB와 실제 제품 DB의 경계

- U208: 43개 연구용 표/1,605행/22 맥락, 33객체/289필드. 원본 DB의 440개+3 보충=443의 typed 등록 자료 및 검토 package. U217 v0.4는 기존 값/판본/7 확장 후보를 layered manifest로 연결.
- U232: 실제 역사적 SQLite `:memory:` 17표, 95/95 검증, integrity ok/외래키 오류0/SQL 오류 후 이전 자료 보존·정적 SQL→JSON 왕복. **이번에 SQLite를 다시 실행하지 않았다.** [검증 기록](research-data/u232-selected-static-load-audit-v0.1-2026-12-04.json)과 [기존 빌더](../experiments/u232_selected_static_package.py), [검증 스크립트](../experiments/u232-selected-static-load-audit.py)를 사용한다.
- 정적 패키지/필드의 판본·출처 검수와 실제 제품 데이터베이스 DDL/엔진·migration·transaction·저장 내구성은 별개다. B06/P3 실제 유한 manifest와 세계 초기화, B07/P4의 행동/저장·B08/P5의 NPC/관측은 승인 후 실제 검증. 신규 DB 엔진/ORM/데이터 중복 패키지 생성 없음.

기존 재현 경로: [U208 빌더](research-data/build-p2-catalogue-review-package.py), [U217 통합 runner](../experiments/u217-catalogue-review-integration.mjs), [U225 scope 감사](../experiments/u225-catalogue-support-scope-audit.mjs), [U231 구성 감사](../experiments/u231-first-catalogue-selection-audit.mjs), U232 검증. 각 고정 입력·환경과 판본을 사용한다. 역사적 판본을 새 현행 값으로 덮거나 사용 중인 경로를 일괄 삭제하지 않는다.

**후속 전수 결정 감사:** [300 §30](300-first-release-scope-selection-proposal.md#30-전체-설계-정합성-감사와-남은-결정-장부)에서 443 정본/22 exact 후보·MF01~14 및 41/42 소형 표본과 §27~28 장기 예산을 대조했다. 실제 선택 집합·필수 필드/정적 적재와 물리 저장·권위 결과를 구별하고, 전체 원본의 과거 false/null/미정 수치를 한꺼번에 채우지 않는다. 정확 음료 구성·장기 저장/서비스/권한·전지/위생·실제 생존 경로의 부족은 승인 범위 내에서만 해결한다.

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

## 7. 물리 저장 기술 선정과 패키지 경계

[290 §31](290-current-technical-design-specification.md#31-제품-런타임기술-스택-선정) 및 [기술 선정 장부](research-data/current-product-technology-stack-selection-v0.1-2026-12-08.json). SQLite 단일 로컬 DB, utility process의 single writer 및 `node:sqlite` adapter 우선 검증을 H 선정. 기존 33객체/289필드와 120의 14권위 객체, MF01~14 및 최신 §6의 지원/위생 제외 원래 지위를 유지. run binding·snapshot/pending events·receipt/commit journal·terminal/debrief·최소 profile claims는 같은 DB의 논리 영역, 소유·수량·시계/멱등 경계는 기존 계약. immutable 정적 catalogue/region/asset manifest는 승인된 판본/hash를 읽기 전용 결속. actual schema/DDL/DB fixture·실제 지리 패키지·권리/마이그레이션·디스크/양 OS 검증 없음. 기존 U232의 SQL 연구 투영을 그대로 제품 DDL로 채택하지 않는다. `core-save-v0.2` 명시 분리, exact binding·backup/restore 및 실패 원본 보존; 실제 승인/U21 유지.

## 10. 선정 정적 값 패키지 RC2

[DESIGN-STATIC-RC2](research-data/current-selected-static-design-package-v0.1-2026-12-08.json)는 RC1의 포인터 색인에서 실제 작성용 값 36개(16+1+19)를 materialize하고 조건부10개를 별도 분리했다. U232의 표현 필드, authored effectiveCandidateDraft, content/household values를 exact key로 검수했다. 기존 operation 설명은 최신 행동 규칙이 아니다. 생수/건조식량의 q/품질·빈 병 구매/전지120과 분당2/1·보온 외투의 기존 단일 ensemble 보정 결속. 일반 음료의 두 typed key 후보값은 보존하되 최초 통합 등록/활성 보류. 정본443 유지. 실제 source/asset/lot/fit/권리와 네이티브 SQLite 적재는 미완, 모든 활성 false/null. 23/23 JS 정적 검산. B04/05 partially materialized, U21 유지.

## 11. RC3 초기 배정 및 권위 결속 표본

[INITIAL-BINDING-RC3](research-data/current-initial-world-binding-fixture-v0.1-2026-12-08.json)는 RC2 작성값에 기존 30 물품+NPC 의복12에서 위생2를 제외한 40 몸체/39 원천을 연결. 고정37·준비 상점 재고3(실제 구매 최대2, 선택 후 최대39 활성 몸체), 조건부 구급0. 가상 인물 P/NA/NB의 개별 소유·착의18 및 20 exact fit 관계, P 가방6×4/상자4×3, 두 NPC의 명시 두 손 휴대, 전지2·H/R 휴식 자리 및 H/C/G/R 가상 구역. 고정 P 내용물 1150g·지원 총질량 3910g, NPC 각각 2930g. 구매5경로(해금 여부 별도)의 질량/격자와 유한 원천을 검산. 3/14/64일 혼합 비축은 별도 독립 단독 인물의 16/58/250개 몸체 및 저장14/56/248개를 exact lot/원천 단위로 작성; RC2 기준 8,015/39,200/180,350g 및32/141/633점, 각 저장 상한·중복 배정 거부 확인. 소형 3인 표본과 혼합 비축의 개인 휴대 물/식량을 합산하지 않는다. MF14의 실제 인수 flag 유지. 실제 source/region/권리·물리 DB/전체 실행 승인 아님. 30/30 정적 JS 검사.

## 12. RC4 정적 적재와 사건/행동 참조

**RC4 사건/행동 결속 (2026-12-08):** [구조화 계약](research-data/current-action-event-binding-review-v0.1-2026-12-08.json)·[300 §46](300-first-release-scope-selection-proposal.md#46-사건행동-실행-입력과-정적-적재-검증) 우선. 51 사건/26 목적, A16의 대상 연결·조건부·미작성, 실제 없는 서비스/원천/경로 입장 거절. RC2/RC3와 원본 승인/범위 유지. 별도 연구용 정적 적재 검사 제공; 실제 실행 및 제품 승인과 분리. U21 유지.

**RC4 실제 CI 인수 증거 (2026-12-08):** [적재 감사 실행48006230510](https://github.com/JDeun/servive-game-project/actions/runs/48006230510) 및 job147272998290 완료/success, 고정 commit `1cd4579dad42a751652d7508ae616ea1cae6020c`의 "Load selected research projection twice" 단계 success. Python sqlite3 메모리 투영 두 번 실행 및 stdout `cmp` 일치, 원천 blob 검증·46구성/39 원천/40 기본 몸체 및 독립 비축16/58/250(총364행), 51 사건·26 행동·20 fit의 선언된 적재 검사, FK/무결성과 부정 probe6개(중복 ID/없는 원천/held 구성/음수 질량/중복 배치/없는 사건 참조) 성공. 기존 [Prototype checks48006230426](https://github.com/JDeun/servive-game-project/actions/runs/48006230426)도 동일 commit success. [증거 장부](research-data/current-design-static-projection-audit-evidence-v0.1-2026-12-08.json). raw job logs 직접 요청은 connector에서 거절되어 stdout SHA256/출력 전문은 미취득; 결과 digest를 추정하지 않는다. 13 행동·사건 기대 사례는 게임 handler 실행으로 확인한 것이 아니며 실제 제품 DB/OSM·권리·환경/recipe·개발 및 최종 승인 미완. B05의 연구용 정적 적재 검증 부분만 충족, 실제 선정 정본 동결과 U21/P2-E/P3 별도.

**선정 계절·시작 저작값(미승인):** [300 §48](300-first-release-scope-selection-proposal.md#48-선정-환경초기-지식의-실제-저작값-및-외부-원본-인계) · [작성값 장부](research-data/selected-season-and-start-authoring-2026-12-08.json). 4계절/8 correlated block의 가상 값, 정상 시작의 명시 관측/접근 규칙, A16 지원 처분. 실제 지역·원천/권리 및 선정 입력 결속·승인 미완. RC3 negative 보존, 일반 조사/새 RC 없음. U21 유지.

**국지 사건 상세 설계(미승인):** [152 §6](152-world-event-generation-and-research-closure-study.md#6-국지-민간-사건-상세-규칙-작성안-2026-12-08) · [51 사건 규칙/게임 가중치/지속/잔류·복구 장부](research-data/detailed-civilian-event-rules-v0.1-2026-12-08.json). 8 슬롯, 2 민간 그룹/12 primary 유형, 60/30/10 심도, 명시 none·지원 없는 대상의 질량 보존, 6 환경 파생/8 context/8 실제 actor 결과 및 조건 전이. 실제 군사 위험 모델 아님. 8 복합 계약, 조건부 유한 구호 계획. 실제 fictional target/recipe/권리·승인 및 전체 실행 전. 기존 U21/P2-E/P3 유지.

**지역 민생·사회경제 상세 작성안(미승인, 2026-12-08):** [96 §9 지역 민생 상세](96-long-term-social-economy-and-finite-resource-survey.md) · [구조화 장부](research-data/local-civil-society-transition-rules-v0.1-2026-12-08.json). 26 고정 사실의 방침/지역 효과 분리, 7 독립 상태축, 기존 31 관련 사건/effect 참조, 실제 운영자·권한·시간창·의존 capacity 및 원인 min, 유한 물자/인계·공적 도움/협력·정보의 독립 상태. I 기부/배급, R 물물교환, 현금/자동 가격 보류; 단일 붕괴 게이지·일괄 적대화/공급 생성 없음. 33/33 정적 JS 대조, 실제 지역/운영자/권한/원천/실행·56일 플레이 및 승인 미완. U21 유지.

별도 지역 붕괴 정본/재고/가격 테이블을 생성하지 않는다. 기관 기능의 실제 operator/window/authority/capacity/의존 할당 및 원인 ID·사용량/원천·권리, 그룹/개인 관계·관측의 기존 객체 결속. 기존 정본의 상세 작성 입력이며 실제 schema/region binding 승인 아님.

**지역 인구·NPC 장기 행동 상세 작성안(미승인, 2026-12-08):** [118 §7](118-population-lod-aggregation-and-identity-study.md#7-지역-인구-편성개별-npc-및-배경-생활의-상세-설계-2026-12-08) · [구조화 장부](research-data/local-population-npc-lifecycle-rules-v0.1-2026-12-08.json). 기존 RC3 3인 유지, 별도 13/25/45인 밀도 비교(25=1 P+8 개별 NPC+16 익명 기준 권고), 8 역할/동기·5 가구/4 cohort 유한 source, 1회 ID 식별/실제 개인·배경 시계/재고 분리. 최신 FI-SURVIVAL-A 유지, 별도 360분 익명 필요·소비 proxy와 56일 산술(실제 physiology/사망/terminal/게임 실행 아님), 43/43 검산. 실제 지역·인구 규모·배경 기능 채택/인물/자리/원천/권한/fit·품질·관측·실행 및 사람/기기 인수 미완. U21 유지.

개별 actor/가구/공용·개인 source/위치/fit/권한과 익명 cohort count/joint bin/source partition의 기존 객체 연결. 실제 인물·동질 lot·이동/승격 원자·개별 이력 및 ID 중복 금지. 연구 alias/가상 예산과 실제 region manifest 구별.

**지역 물자·소진·유통·가치 상세 작성안(미승인, 2026-12-08):** [50 후속](50-item-distribution-medical-and-supply-study.md) · [구조화 장부](research-data/local-stock-distribution-and-value-rules-v0.1-2026-12-08.json). 기존 25인 개인/가구·cohort 18원천 유지, 16 exact 구성·4 가상 역할의 독립 초기 물량/3 배타 profile, reference site 물170.4L/105000 game kcal/421몸체, 4×56일 유한 인계/품질·가치/교환 비교, 77/77 검산. 실제 지리 재고 추정/자동 생성·가격 없음. 실제 배정/형상·권리/품질·기능/지원 선택·승인 및 장기 플레이 검증 미완. U21 유지.

기존 18 source ID 및 새 가상 역할별 source/정확 구성/수량·owner/placement/bodyId pattern, 질량·합산 grid 검산/actual null. 기존 정본 객체와 443 정의는 변경하지 않으며 실제 manifest/권리/품질·위해 및 선택 profile 결속 선행.

**정보 원문·계보·개인 지식 결속(미승인, 2026-12-08):** [44 후속](44-communications-radio-and-rumor-study.md#2026-12-08-후속--고정-역사와-지역-생활에-연결한-정보-상세-설계) · [정보 장부](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). 기존 EvidenceClaimAndReuse/Knowledge/Event/RequestReceipt/CommitJournal의 저작 payload로 26 원문·판본/2조각·시각·hash, 25 편성구간으로 압축한112 예정창, 22 지역 사건 보고와16 변주·정정 문안을 연결. 기존 6국면/26 사실·51 사건·26 목적·물자/인구 원본은 그대로. 새 정본 객체/물리 DDL 없음.

권위 전용 actualFact/trueOrigin/parent/실제 송신 trace와 개인이 아는 발신 표기·원출처/본문/관측·발행/수신 시각·조건/정정 링크·관측된 끊김을 분리. 모르는 원시각은 null, 출처 미상은 독립 확인도 숨은 동일원천 묶음도 아니다. 알려진 기한·받은 정정만 현재 해석에 연결하며 숨은 재고 변화로 기록 만료/TTL 삭제하지 않는다. 동일 요청·receipt와 의미 token의 identity 분리, 자기 정정 actor 일치, 매체 body/인쇄 edition과 이미 읽은 지식 분리. 실제 region/channel/initialRecipients/발행자/매체/전달 시각은 null, 모든 실행 false. 15개 원천 blob/SHA256 포함27/27 정적 검산이며 제품 개인 정보 보호·수신/정정 장면 실행은 미검증, U21 유지.

**복수 방송·기기·수신 장애 상세(미승인, 2026-12-08):** [44 추가](44-communications-radio-and-rumor-study.md#2026-12-08-추가--복수-방송-채널과-수신-장애) · [275 §10](275-r10-desktop-communications-information-detailed-design.md#10-복수-채널수신-불량과-공통-기기-패널-상세-2026-12-08) · [정보 장부 확장](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). 기존 Knowledge/Event/Job/AssetInstance/RequestReceipt 책임의 multiChannelRevision 저작 확장이다. 채널 역할·주소·편성, 송신 주체·편집 인수 evidence와 시각·공표권, 기기의 단일 채널 선택과 개인 주의 대상, channel-zone 제한 원인과 고정된 분별 pattern, 알려진 유한 tuning scope·주소 후보·중단 조건을 명시한다. 주소 후보 수는 방송국 수와 다르고, 채널명은 실제 발신 인증이 아니며, 세계 사실의 발행은 편집자의 인수를 뜻하지 않는다. 실제 주소·송신원·구역·기기·초기 지식·handler는 null을 유지한다.

기존 정보 원문·A 편성·27개 검산·8개 장면과 한 채널 통합 표본, 51개 사건·26개 목적·인구·물자 원본을 보존한다. 13개 원천 pin과 추가 정적·산술 26/26을 대조했다. 새로운 물리 schema·통신 클래스나 제품 인수는 아니다. 지원 미선정의 held, 필수 자료 누락의 integrity error, 실제 가동 중 수신 장애를 구별한다. U21을 유지한다.

**초기 정보 접근·부분 인수 상세(미승인, 2026-12-08):** [44 초기 정보](44-communications-radio-and-rumor-study.md#2026-12-08-추가--초기-정보-접근과-편집-인수의-실제-범위) · [118 §8](118-population-lod-aggregation-and-identity-study.md#8-개인별-초기-채널-지식과-공용-수신기-접근-2026-12-08) · [정보 장부 확장](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). 기존 Actor/Knowledge/AssetInstance/AccessAuthority 및 정보 인수 payload 책임에 선택형 초기 차분을 연결한다. 9인 known address/claimed label/schedule/window/seed/evidence, 정확한 stock.reference.G.radio.1과 cell.1의 초기 설치·소유 유지·N04 제한 제어권을 작성한다. 두 수신기·여섯 전지·720quanta 및 관련 몸체 680g을 보존하며 설치 구성은 280g이다. 실제 fit/배치 인수는 별도다. RC3와 다른 stock profile에 합산하지 않는다.

정보 인수·인용에는 received fragments/known metadata, 공개 범위, 프레임 commit/snapshot, 슬롯별 소개·본문/무발화와 disclosure를 명시한다. 권위용 reportRef/true origin과 개인이 알게 된 계보·운반 채널은 구별한다. 10개 부모 원천 pin 및 25/25 정적 참조·산술 대조를 기록했다. 기존 원문·검산·인구/물자/행동·의도 원본은 보존하고 실제 인물·기기·권한·주소·송신 서비스·매체·handler 값은 null이다. 새 물리 DDL/제품 DB 행과 실제 실행은 없으며 U21을 유지한다.

**정보 반응·재시도·관계 정정 상세(미승인, 2026-12-08):** [283 §7](283-r10-npc-templates-and-intent-first-dialogue.md#7-정보-갱신과-npc-제안진행-작업의-구별-2026-12-08) · [284 §12](284-r10-dialogue-intent-action-response-mapping.md#12-소식정정-수신-뒤의-반응과-판단-연결-2026-12-08) · [정보 장부 확장](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). 기존 Knowledge/TaskProposal/Job/RequestReceipt/관계 근거 책임에 informationDecisionRevision의 저작 payload를 연결한다. 개인 의미 범위, 실제 사용한 전제, 마지막 실패 단계의 기준 근거, 공개 목적별 시도 family와 정확 요청 fingerprint를 구별한다. 수량은 명시 정확량/상한/구간/미확인의 단위·대상·조건을 보존한다. 6개 대사 후보는 기존 incoming intent/responseActs/필수 작성 필드에 정확히 매핑하고 새로운 의도·행동 ID를 등록하지 않는다.

정보 기대의 각 방향/채널에 초기 기준값과 근거별 현재 기여·판본을 보존해 범위 제한 전 값을 재투영한다. 과거 이력·소비·행동은 보존하며, 숨은 진위나 나중의 상태로 기존 기여를 수정하지 않는다. 11개 부모 원천 pin과 20/20 정적 참조·산술 대조를 기록했다. 기존 정보·인구·초기 장비/경로·정본26행동/20의도·과거 비교 입력을 유지한다. 실제 정책판본/인물/근거/Job·관계/handler는 null이며 새 물리 schema나 제품 데이터 인수는 없다. U21 유지.


## 13. 실제 원천을 결속한 첫 출시 데이터 설계 (2026-12-08)

현행 데이터 선택은 [완료 장부](research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision과 contentRefs/sourcePins를 따른다. 443 정의·359 UI 요구·36 지원 구성/10 보류 구성의 원래 레지스트리를 다시 만들지 않는다. 기존 configurationId가 없는 확장행은 자신의 exact 구성 key와 원천 판본으로 식별하며, 제품 런타임 ID와 저작 ID를 혼동하지 않는다. 이전 RC 표본·새 초기 키트·비축 대안의 합산은 명시된 원천 교체 규칙 없이는 금지한다.

### 13.1. 원천·변환·가상 역할

공식 OSM API bbox 126.972,37.5615,126.984,37.5715의 2026-12-08 XML을 실제 확보했다. 원본은 6,933,233bytes, SHA256 a561c95ded8860711179d70452b5866fdc409e58e98add1738e4e67e0a8f8103이다. [선정 지리 근거](research-data/selected-region-osm-source-evidence-2026-12-08.json)·[manifest](research-data/selected-region-osm-source-evidence-2026-12-08.json.manifest.json)·[지역/가상 역할 결속](research-data/selected-region-source-and-fictional-bindings-2026-12-08.json)이 파생 판본을 고정한다.

원본의 모든 relation이 완전한 것은 아니며 선정 subset은 관계형 경계를 지원한다고 과장하지 않는다. 선정된 344node/68way의 참조가 닫히고, 9개 비중첩 건물·8개 원천 도로 경로·9개 가상 마지막 접근·4개 가상 내부 연결이 13장소를 연결한다. 59개 경로 way·138개 경로 node의 명시 보행 제한을 확인했으며 kerb 5개를 보존했다. 이는 현재 현장 통행·안전·접근성 보증이 아니다.

출처는 © OpenStreetMap contributors, ODbL 1.0이며 공식 [저작권 안내](https://www.openstreetmap.org/copyright)와 [라이선스](https://opendatacommons.org/licenses/odbl/1-0/)를 함께 기록한다. 공개한 원천 파생 자료는 같은 데이터 라이선스와 변경 이력을 가진다. 지도에서 실제 주거/영업/소유/출입권/재고/사람/전쟁 피해를 추론하지 않는다. 가상 저작 데이터와 OSM 원천은 분리하며, 실제 제품의 배포 방식·고지는 출시 인수에서 확인한다.

### 13.2. 개별 인물·유한 자산·공간

[인구](research-data/local-population-npc-lifecycle-rules-v0.1-2026-12-08.json)·[물자](research-data/local-stock-distribution-and-value-rules-v0.1-2026-12-08.json)의 finalAuthoringBindings가 25개 인물, 13장소, 12경로, 7개 로컬 서비스, 29개 휴식자리의 작성값을 연결한다. 이름·직업·몸·필요·핏·권한·지식은 실제 그 인물의 값이다. 익명 UI는 개인 상태 집계나 신규 생성의 근거가 아니다.

기본 배정은 사적 음식/물 1,386몸체(500mL 물 924병, 280g 식량 462팩), 사이트 421몸체, 개인 의복 150몸체와 주인공 배낭·전등·전지 3몸체로 **1,960몸체**다. 모든 인물의 휴대 물 1병/식량 1팩은 기존 원천에서 빼서 옮긴다. 의복/키트는 별도 명시 원천 153몸체이며 기존 식량·사이트에 숨겨 더하지 않는다. 초기 총 질량은 897,070g이다.

사적 물 462,000mL·식량 462,000game-kcal, 사이트 물 170,400mL·식량 105,000game-kcal를 보존한다. 음식 속 수분은 별도 lot 성분이다. 사이트 전지 26개/3,120q에 주인공 1개/120q를 더한 총량은 27개/3,240q다. 과거 G의 6개/720q는 부분집합이다. 수신기 2대는 처음 모두 꺼져 있다. 그리드 전력·수도·자동 재충전·외부 입고는 물품의 존재만으로 생성하지 않는다.

4계절×25명의 실제 착의/휴대 한도, actor-specific fit 151건, 가정 보관 배치 36개(RC2 선정 36개 구성과는 다른 수 — 가정별 보관 배치 건수), 사이트 배치 4개와 주인공 가방 내부를 함께 작성했다. 문서상 빈 공간과 제품 실행 공간은 구별한다. 소유 주장·실제 보관·운반·이용 위임·개인 지식·lot 계보를 각각 보존한다.

### 13.3. HP 비축 대안과 필수값

기존 3/14/64일 비교 비축은 시작 시 HP 음식·물 원천 18몸체만 제거하고 각각 16/58/250몸체로 대체하는 배타 선택이다. 다른 24명·사이트 421몸체·키트·역사는 그대로다. 대안별 전체 몸체는 1,958/2,000/2,192개이며, 정확 물량·음식 수분·게임 에너지·질량·격자·보관 한도는 물자 확장이 소유한다. 대안끼리 또는 기본 HP 위에 합산하지 않는다. 기존 40/160/680셀 및 10/45/200kg 안에 계절 보관 의복까지 검산한다. 추가 가격·해금·추첨 확률은 만들어 넣지 않는다.

기본 1,960 및 비축 대안별 수량은 추가 준비구매 0 기준이다. 기존 4P 예산·물 500mL 2P(유한 2병)·빈 750mL 2P(유한 1병, 기존 최초 성공 자격 필요)는 완료 장부 preparationBinding에서 별도로 결속한다. 실제 시작 확정 시 선택한 0~2몸체만 kit.P.bag의 정확 빈 격자에 들어간다. 미구매 판매원천은 세계 재고가 아니고, HP 비축 대체와 준비구매를 같은 원천으로 두 번 세지 않는다. 8개의 적격 자격/장바구니 경우를 4계절×4비축 상태와 교차한 128조합의 배치·운반 한도·유한 원천·예산 보존을 검산했다.

MF01~12의 현재 필수 입력은 완료 장부의 mandatoryFieldClosure에서 원천과 실제 저작 값을 연결한다. MF13의 일상 위생은 필수 범위 밖, MF14의 조건부 임상 돌봄은 미선정이다. 알려지지 않음, 현실 원천 없음, 명시 기능 부재, 후속 범위, 아직 실행되지 않은 runtime ID는 서로 다른 상태다. 런타임 ID가 null이라는 이유로 새 사람·자원·권한을 만들어 보간하지 않는다.

### 13.4. 현재 자료의 재현 검증

[선정 자료 감사](../experiments/selected-release-design-integrity-audit.py)는 실제 선정 확장과 OSM subset을 읽어 참조·ID·원천 보존·유한 물량·공간·정수 시간·소유/lot 연결을 확인하고, 이 자료의 native SQLite 연구 투영을 재적재해 무결성·재현성·거부 입력을 검사한다. 결과와 정확 범위는 완료 장부 validation에 기록한다. 이는 제품 데이터베이스/실제 세계 생성/56일 플레이 결과가 아니다. 변경된 source hash나 필수 참조 결손을 조용히 기본값으로 치환하지 않는다.

## 14. 제품 물리 스키마와 정확 payload 결속 (2026-12-08)

[제품 SQL v1](product-design/product-storage-v1.sql) · [저장/복구 계약](research-data/product-storage-and-recovery-contract-v1-2026-12-08.json) · [실제 DDL 감사](research-data/product-storage-contract-audit-2026-12-08.json) · [기술 완료 장부](research-data/product-technical-design-completion-v1-2026-12-08.json). §13의 실제 선정 게임 데이터는 수정하지 않고, 제품 저장 표현을 새 판본으로 구체화했다.

기존 **33객체·289필드 전부**에 정적 package/실제 typed column/정확 JSON payload/파생 투영/미선정 처분을 연결했다. 물리 테이블 이름·write owner·JSON column→닫힌 schema→same-run/같은 개인의 실제 근거 검사는 저장 계약의 logicalMapping·physicalTables·jsonValidation·preCommitAssertions가 소유한다. json_valid만으로 의미 검증을 완료했다고 하지 않는다. 모든 JSON 객체의 허용 key/type/null·정수·식별자·원천 참조를 정하고, unknown field/unsafe integer/누락 실제 상태를 조용히0으로 대체하지 않는다.

회차/시계/인물/물품/배치/lot 원천 구간/권리/서비스/요청·Job/사건·난수/주장·수신·개인 지식/실패 근거/관계 기여/방송 준비/commit·종료·프로필을 실제 저장 책임으로 나눴다. 처음부터25명인 인구와 유한 원천·실제 lot lineage를 보존하며, 다른 회차/개인의 참조와 격자 중복·부적격 장착·중복 요청·terminal 재활성화를 차단한다.

배분 입력에는 개인이 실제 받은 **정확 service offer**가 필수다. 같은 G 서비스라도500mL·2L·280g을 추측하지 않도록 configuration/단위/수량/제공자/고정 유한 source 순서·조건을 결속한다. 공개 화면에는 제안된 조건만 보내고 숨은 총재고·실제 source 목록을 공개하지 않는다. 라디오의 knownDeviceRevision은 개인의 확정 관측 판본으로 저장/투영하며 숨은 실제 기기 revision과 구별한다.

Request의 intent/control 분류를 구별하여26목적 payload와 원래 Job 제어를 각각 검증한다. accepted Job·P6 다음 proposal·이미 관측한 실패 근거·부분 결과를 같은 상태로 복원한다. profile 최초 생존 자격의 제품 저장 키는 기존750mL 빈 병 준비 구매 자격과 정확히 연결하며 새 권리·무료 지급을 만들지 않는다.

제품용 `sg-save-v1`과 이전 `core-save-v0.2`/연구 투영은 호환으로 취급하지 않는다. exact package·schema·contract hash가 다르면 원본을 보존하고 중단한다. 검증된 백업2개, 종료/지급/삭제의 최소 복구 제한, 명시 회차 삭제와 profile 삭제, 실제 중단/손상 복구 순서는 제품 계약에 작성했다. SQL 감사의 통과는 실제 엔진의 모든 commit·전체56일·OS 전원 손실 인수를 뜻하지 않는다.

## 15. 원래 메타 문맥·준비 세션·플레이어 이름의 결속 (2026-12-09)

[현재 검토 장부](research-data/product-design-readiness-review-v1-2026-12-09.json)와 [저장 계약](research-data/product-storage-and-recovery-contract-v1-2026-12-08.json)을 §14의 현재 보완으로 적용한다. 논리33객체/289필드와 기존 게임 원천의 유한 수량은 유지한다.

설치 전체의 요청 식별자를 메타 receipt의 기본키로 사용한다. 원래 profile epoch는 설치 작업에 한해 null일 수 있으며, run.begin은 실제 epoch와 원래 준비 binding hash를 반드시 보존한다. 프로필 삭제 후에도 이 최소 비교 문맥으로 동일 본문과 변경 본문을 구별한다. 복구 메타 기록도 같은 값과 조건을 보존하고 seed·자격 본문·이전 화면을 저장하지 않는다.

프로필별 미소비 preparation_session은 최대1개다. 준비 열기/프로필 생성/receipt는 원자적으로 처리하고, accepted_run_id가 있는 소비 세션은 재사용하지 않는다. 편집 이름은 preparation.playerName의 정확 값으로 요청 지문·초기 manifest·P의 authored_name·ownName에 연결한다. 원래 불변 게임 자료는 수정하지 않으며, 허용된 준비 override로 기록한다. 다른 인물의 미확인 이름·지식·관계·능력·원천 수량에는 영향을 주지 않는다.

명시 이름 규칙은 기존 후보인 앞뒤 공백 정리·NFC·1–24 grapheme clusters·제어문자 거부를 선택한다. UI가 정규화 결과를 보여 주고 제출하며 신뢰 계층은 재변환 없이 검증한다. 권위 grapheme 기준은 선정 Electron 내장 Node/ICU의 Intl.Segmenter다. 단순 UTF-16 길이나 code point 수를 grapheme 수로 대신하지 않는다.
