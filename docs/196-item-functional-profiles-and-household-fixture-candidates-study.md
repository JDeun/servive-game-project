# U203 — CAT-02 아이템 기능 프로필 및 생활 설비 후보 초안

2026-12-03 KST · 기준 main `4aa31704614bc529037f212b1c6ba12e7b606019`. [CAT-01 연구195](195-catalogue-scope-coverage-and-choice-gap-audit.md), [U201 연구194](194-p2-catalogue-freeze-and-logical-data-schema-study.md), [분류49](49-item-taxonomy-and-abstraction-study.md), [D25 연구70](70-functional-equipment-abstraction-and-improvised-protection-study.md). **작성 게임 기능·수치 H, 실물 측정/의료/위해/실제 안전·최종 밸런스나 출시 승인 아님.** D24/D25/D26/U21, P1 R6, P3 보류.

## 1. 제한 실제 자료 확인

| 출처 | 분류/필드 확인 |
|---|---|
| [국민안전24 비상대비 물자](https://safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=preparationEmcSuply&menuSn=4) | 식수/식량, 취사, 침구/의류, 라디오·전지/배낭/조명, 양초·성냥, 일반 구급물품의 범주 |
| [국민재난안전포털 구 홈페이지](https://old.safekorea.go.kr/idsiSFK/neo/main_m/chk/emergencySupplies.html) | 대피용 물품/개인 위생·의류·문서·가방·점화용품의 범주 |
| [국민안전24 화산재 안내](https://www.safekorea.go.kr/safekorea-kor/em/emergency/emergency_er5.html) | 일반 난방·조명과 청소 도구의 물품 범주 |
| [식약처 고시 2025-27 개정 설명](https://www.mfds.go.kr/law/board/boardDetail.do?brdId=data0008&menuKey=28&seq=15066) | 영양표시와 혼합 조리세트의 표시 구별 |
| [식품안전나라 품목제조보고 안내](https://www.foodsafetykorea.go.kr/portal/board/boardDetail.do?bbs_no=bbs001&menu_no=3120&ntctxt_no=1153020) | 소비기한·보존/유통·보관·포장 단위/재질의 구분 |

공개 HTML을 2026-12-03 확인. 권장 비축량, 치료/실제 사용 절차, 실제 수율/성능/영양·유효기간을 게임 수치로 복사하지 않음. 자료의 실제 상품/원문/이미지 배포권 확보 또는 법령 전수 검토 아님. 모든 SKU/정밀 측정이 필수 아님.

## 2. 공통 기능 프로필

[구조화 데이터](research-data/p2-item-functional-profile-draft-v0.1-2026-12-03.json). 기존 185 typed item ID 보존, 22개 profile template로 연결. 101 core는 명시 게임 질량/격자 초안(99 수치 질량, 2 명시 null), 63 conditional/2 output은 필수 필드·표현만 연결, reference16/D24 제외3은 비활성. 필드명은 DB-01의 사전 후보이며 실제 DDL 또는 값 확정 아님.

| profile | 표현 | 필수 속성 후보 |
|---|---|---|
| water-pack | packaged_liquid | capacityMl, nominalContentMl, emptyMassG, contentMassBasis, grid, contentStateSchema |
| container | container_instance | massG, grid, capacityKind, capacity, closure, contentsRef |
| water-treatment | equipment_instance | massG, grid, capabilityRef, compatibleInput, requiredResource |
| food-pack | food_lot_and_package | nominalContentG, packagingMassG, grid, foodValueClass, preparationClass, storageClass, qualitySchema |
| food-bundle | assembly | componentRefs, preparationClass, storageClass, computedMass, grid |
| assembly | assembly | componentRefs, computedMass, grid, assemblyRole |
| wearable | wearable_instance | massG, grid, wearSlot, layer, fitClass, thermalClass, weatherCover |
| carry | container_instance | massG, grid, internalGrid, nominalCapacityG, handling, closure |
| rest | deployable_or_instance | massBasis, massG, grid, restRole, deployedSpaceClass, componentRefs |
| energy-store | energy_instance | massG, grid, resourceType, capacityUnits, chargeable, portGroup |
| energy-interface | equipment_instance | massG, grid, inputPortGroup, outputPortGroup, role |
| device | equipment_instance | massG, grid, role, requiredPowerGroup, consumptionClass |
| cooking-resource | resource_container_or_lot | massBasis, grid, resourceType, capacityUnits, compatibleGroup |
| tool | equipment_instance | massG, grid, capabilityRef, taskRequirements |
| consumable | count_or_quantity_lot | unit, nominalAmount, massBasis, grid, role |
| material | count_or_mass_lot | unit, nominalAmount, massBasis, grid, compatibleTaskRefs, originRef |
| personal-care | personal_asset_or_lot | representation, unit, massBasis, grid, personalCompatibility, conditionStorage |
| media | unique_instance_or_lot | massG, grid, contentRef, personalContextRef, role |
| permission | token_or_credential | unit, role, scopeRef, issuerOrSource |
| cold-storage | installed_or_large_asset | handlingClass, capacityClass, powerGroup, storageMode, contentsRef |
| passive-storage | container_instance | massG, grid, capacityKind, capacity, storageMode |
| reference | non_spawn_reference | typedRef, scopeReason |

현재 위치/소유/접근/잔량/기능 상태·품질·관측은 실제 runtime 상태이며 정적 정의에서 자동 부여하지 않음. 동질 lot만 합산 가능. 개별 품목/포장·내용물/조립/표시 스택·질량과 격자 독립. 규제 장비 연구 확대 없음. 실제 의료/식품 효과와 사용 조건 미승인.

## 3. 구체 게임용 속성 초안

| 생수 | 용량 mL | 빈 용기 g | 가득 찬 질량 g | packed grid |
|---|---:|---:|---:|---|
| bottled-water.1l | 1000 | 30 | 1030 | 2×2 |
| bottled-water.200ml | 200 | 15 | 215 | 1×1 |
| bottled-water.2l | 2000 | 45 | 2045 | 2×3 |
| bottled-water.500ml | 500 | 20 | 520 | 1×2 |

빈 용기와 현재 내용물 분리, 비교용 물 1g/mL 가정. 재사용 물통750mL/접이식1000mL는 내용량0의 H. 물의 안전/품질·실제 처리 효과 별도. 경량 포장이라도 빈 병은 남는다. 기존 winter-demo 500mL 물 550g은 그대로; 새 520g은 새 게임 후보로 무음 적용 금지.

| 가방 | 빈 가방 g | 외부 격자 | 내부 격자 | 가방 후보 적재 g |
|---|---:|---|---|---:|
| carry-bag.daypack | 650 | 2×3 | 6×4 | 8000 |
| carry-bag.duffel | 950 | 3×3 | 8×5 | 18000 |
| carry-bag.hiking | 1300 | 3×4 | 7×5 | 14000 |
| carry-bag.suitcase | 2500 | 4×4 | 8×6 | 18000 |
| carry-bag.tote | 250 | 2×2 | 4×3 | 5000 |

가방 수용량과 캐릭터 실제 운반 능력 별도. 격자는 게임 셀(실물 cm가 아님), 하중과 격자 양쪽 필요. 중첩 가방의 내용물 질량/실제 점유 중복·우회 금지. 기존 8kg 시제품을 전 인물의 하중 한도로 채택하지 않는다. 모두 미승인 비교값 H.

13 core 식품은 포장 질량+내용량 g, 준비/보관 구분, low/medium/high 게임 foodValueClass 작성. kcal·실제 영양/변질 기간·섭취 효과는 정하지 않음. 17 core 의복의 착용 부위/층/기후 범주, 가방/조명/도구/침구/위생 등의 packed mass/grid 후보 작성. 구급함은 실제 구성품 합산으로 질량/사용 횟수 null, 조리 연료는 용기+유한 resource 질량 null. 99 numeric mass의 의미는 massBasis에 따라 다름(빈 용기, 포장 전체, 한 켤레, 조립 참조 총량 등). 실제 구성품을 동시에 중복 질량/수량으로 지급하지 않음. 조립품·소모품의 세부 필수값과 compatibleTaskRefs·실제 효과 및 fit/condition, 양·기간 기준 미정.

## 4. 에너지 및 생활용품 보완

전지 A/B, 휴대 전원, 설치 전력, 조리 연료 5개 추상 resource type 후보. A/B/휴대전원 capacity 4/8/12 추상단위는 게임 비교값. 실제 단위 Wh/전압/연료 환산·전원 연결/운용 지침 없음. compatible endpoint/변환과 장치 소비율 null. 차량 연료와 조리 연료 자동 호환 금지; CAT-03에서 함께 정리. 구급함은 generic assembly, 보냉함은 passive-storage, 냉장고는 cold-storage로 분리. 실제 냉각/보관 이력·전원·설치 조건 필요.

| 후보 종류 | ID | 기능 |
|---|---|---|
| item_variant | light.non-electric | 비전기 조명 소모품 — finite_lighting_alternative |
| item_variant | ignition.general | 일반 점화용품 — finite_task_input |
| item_variant | maintenance.binding | 일반 결속 재료 — finite_material |
| item_variant | power-source.portable | 휴대형 전력 공급 장비 — finite_power_supply |
| item_variant | hand-tool.cleaning | 일반 청소 도구 — space_cleanup |
| item_variant | thermal-device.portable | 휴대형 온열·공기흐름 장비 — explicit_thermal_or_airflow_role |
| fixture_template | fixture.sleep-surface | 침대·소파 — rest_surface |
| fixture_template | fixture.work-surface | 책상·작업대 — work_surface |
| fixture_template | fixture.storage | 선반·장롱·서랍 — storage |
| fixture_template | fixture.door | 문·출입 설비 — access_boundary |
| fixture_template | fixture.window | 창·차폐 설비 — enclosure |
| fixture_template | fixture.heating | 설치형 난방 — heating |
| fixture_template | fixture.cooling | 설치형 냉방 — cooling |
| fixture_template | fixture.ventilation | 환기·공기흐름 — airflow |
| fixture_template | fixture.cooking | 조리 공간 설비 — food_preparation |
| fixture_template | fixture.sanitation | 세면·화장실 설비 — sanitation_service |

6 아이템+10 fixture 후보는 **기존 정본에 아직 등록하지 않음.** fixture는 가상 공간 내 기능과 상태를 별도 유지할 템플릿 후보. 실제 건물 내부·재고 추론 없음. 기존 profile/관계와 중복이면 추가하지 않는다. G02–G06의 역할 공백을 검토하며 실제 설비/연료/점화/수리 사용 절차·위험 모델 없음. 반려동물 조건부 물품(G10)은 필요 범위 선택 뒤 별도, 생산 경영 제외.

## 5. 검증과 다음

[재현 코드](../experiments/u203-item-functional-profile-audit.mjs), 고정 저장소 JSON 기반 격리 JS 21/21 명명 검사. typed ID/범위, 101 grid/99 mass/2 null, 물/식품 질량 회계, 인물/가방 한도 구별, 전원/연료 미승인, 구급함/보냉함 분리, 후보 비등록, 이전 시제품 수치 및 443/31/1119 유지. 실제 Node CI/SQL 적재/실제 사양/행동/사람 검증 없음. 새 정본 정의0, 세계 생성0, 제품 변경0. `node experiments/u203-item-functional-profile-audit.mjs` 재현 후보 및 원천 blob 검수. G01–G07 부분 보완; CAT-02는 아직 열린 과제. 다음 CAT-02 필수 속성/구성/호환·값 범위 및 후보 추가 검수, CAT-03 차량/에너지, CAT-04 시설/분포, CAT-05 행동 정적 전제, DB-01/02/03. P2-A/D 최소 배경, B/C 지리/권리, F/G 미완료 및 E/P3 보류. [장부 v0.48](research-data/p1-research-closure-register-v0.48-2026-12-03.json).
