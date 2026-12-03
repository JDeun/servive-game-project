# U202 — CAT-01 전체 기준 카탈로그의 지원 후보·표현 중복·기능 공백 감사

2026-12-03 KST · 기준 main `4f94c313893fdbb1cd37b0f9d02621a87829ee71`. [U201 선행 연구194](194-p2-catalogue-freeze-and-logical-data-schema-study.md), [U200 생존 중심 정정193](193-survival-first-environment-scope-correction.md), [분류49](49-item-taxonomy-and-abstraction-study.md), [분포50](50-item-distribution-medical-and-supply-study.md), [차량56](56-building-facility-and-vehicle-catalogue-study.md), [추상화70](70-functional-equipment-abstraction-and-improvised-protection-study.md), [행동77](77-catalogue-wide-action-coverage-study.md), [첫 수직 범위121](121-first-scenario-catalogue-scope-and-finite-manifest-study.md). P2-F/G 선행. **기존 후보의 범위 감사와 지원 우선순위 제안이지 최종 카탈로그 동결/출시 범위/실제 규격·물량·효능 승인 아님.** D24/D25/D26/U21/P1 R6 유지, P3 금지.

## 1. 실제 전체 후보를 다시 분류

[443행 구조화 장부](research-data/p2-catalogue-scope-audit-v0.1-2026-12-03.json). U96 inventory443개 및 U139 overlay443개를 typed kind/id로 대조, 기존 185 item variants, 39 vehicle variants, 18 forms, 17 zones, 55 facilities 및 메타 정의를 전부 유지. 이전 U139의 9/8/2 item, 14 공간 맥락은 겨울 수직 연구 범위로 보존. 이번 것은 그보다 넓은 **연구 대상 카탈로그의 기능 우선순위 후보**. 신규 항목 생성, ID 삭제/병합, 게임 지원/출현 승인 없음. core/conditional은 최종 첫 출시 개수 아님.

- core: 반복되는 기본 생존 선택의 정적 기능 우선 검수. conditional: 특정 인물/지역/세계관/기능 차이가 필요할 때만.
- reference: 분류/구성/서비스/legacy/미확인·범위 기록. background: 기존 시설/생산 관련 배경만. excluded: D24 생산 기능 제외. output: 실제 유한 원천의 명시된 출력.
- 모든 행에 이전 U139 scope, 제안 tier, 역할, 표현 방식, 이유, 후속 책임을 부여했다. 모든 adopted/spawnEnabled/finalFieldsAssigned=false. extension 단계는 예약만(이번 분류에 신규 항목 추가 없음).

| 종류 | 총 | core | conditional | extension | reference | background | D24 제외 | output |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| building_form | 18 | 14 | 2 | 0 | 1 | 1 | 0 | 0 |
| building_zone | 17 | 14 | 1 | 0 | 1 | 1 | 0 | 0 |
| distribution_profile | 12 | 0 | 0 | 0 | 11 | 1 | 0 | 0 |
| facility | 55 | 36 | 16 | 0 | 1 | 2 | 0 | 0 |
| facility_assembly | 7 | 0 | 0 | 0 | 7 | 0 | 0 | 0 |
| facility_group | 6 | 0 | 0 | 0 | 6 | 0 | 0 | 0 |
| item_category | 12 | 0 | 0 | 0 | 12 | 0 | 0 | 0 |
| item_component | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| item_family | 55 | 0 | 0 | 0 | 53 | 2 | 0 | 0 |
| item_variant | 185 | 101 | 63 | 0 | 16 | 0 | 3 | 2 |
| mobility_service | 8 | 0 | 0 | 0 | 8 | 0 | 0 | 0 |
| powertrain | 9 | 0 | 0 | 0 | 9 | 0 | 0 | 0 |
| vehicle_body | 19 | 0 | 0 | 0 | 19 | 0 | 0 | 0 |
| vehicle_variant | 39 | 26 | 13 | 0 | 0 | 0 | 0 | 0 |
| 전체 | 443 | 191 | 95 | 0 | 145 | 7 | 3 | 2 |

39 차량은 기존 좁은 slice에서 모두 deferred였으나 이번에는 26 core, 13 conditional 검토 후보로 구분했다. 승용·화물·인력/전동 이동 등 기능 차이 기준이고 실제 국내 보급률이나 출시 지원 수치 아님. 모든 차체×동력 자동 조합, 실물 전체 조사 없음. 철도/여객선/택시/대여 등은 서비스/활동 레이어를 유지. 수동 카트·자전거·자동차와 휠체어(보조기기)의 표현 구분 유지.

## 2. 의미 중복 및 기능 표현 경계

정확한 typed ID 중복 0. plain ID production의 두 namespace는 기존 U139에서 발견한 정상 별개 참조. 아래 12개는 실제 ID 중복이나 삭제 결론이 아니라 의미 겹침/정적 관계 검토이다. 모든 정의는 보존, 정본 DB 변경 없음.

| ID | 후보 연결 | 처리 방향 |
|---|---|---|
| OV-01 | `ready-food.dry-ration`, `ready-food.pouch`, `ready-food.retort`, `field-meal.ready-set`, `field-meal.heating-set`, `field-meal.reconstitution-set` | Separate contents/packaging/preparation requirements and explicit sets; use common food profiles for equivalent functions, no double stock; no actual merge yet |
| OV-02 | `cook-food.dry`, `cook-food.rice`, `cook-food.noodle` | Broad vs specific dry cooking food; preserve distinguishable preparation/quantity functions, avoid duplicate spawns under family and variants |
| OV-03 | `care-supply.m`, `care-supply.personal`, `aid-kit.basic`, `hygiene.clean`, `hygiene.personal`, `assistive.aid` | Legacy compatibility and explicit refined asset references; generic aid kit is explicit assembly/legacy bundle, not unlimited contents |
| OV-04 | `protection.head`, `protection.helmet-industrial`, `protection.helmet-riding`, `protection.eye`, `protection.goggles-industrial`, `protection.face-shield-industrial`, `shoes.work`, `protection.footwear-industrial` | Broad legacy aliases and explicit refinement; actual coverage/fit/role separate, no inferred protection performance |
| OV-05 | `carry-bag.daypack`, `carry-bag.hiking`, `carry-bag.duffel`, `carry-bag.field-pack`, `outerwear.field-shell`, `midlayer.detachable-liner` | Keep only actual capacity/attachment/wear/role distinctions; colors/style/pockets without functional difference are profiles; installed liner same asset |
| OV-06 | `receiver.radio`, `communication.radio`, `communication.phone`, `signal.signal` | Receiver vs two-way communication vs signaling functionality; common power/knowledge contract, no duplicate reception/automatic contact |
| OV-07 | `battery.a`, `battery.b`, `charging.power-bank`, `charging.charger`, `charging.cable`, `cooking-energy.fuel` | Different storage/source/connector and energy/resource units. No universal supply or equivalence to vehicle fuel |
| OV-08 | `vehicle.bicycle-human`, `vehicle.bicycle-folding-human`, `vehicle.bicycle-assist`, `vehicle.scooter-bev` | Folding/propulsion/movement differences via profiles and actual state; same vehicle remains one instance; kick scooter vs seated scooter ambiguity to CAT-03 |
| OV-09 | `vehicle.sedan-gasoline`, `vehicle.sedan-hev`, `vehicle.sedan-lpg`, `vehicle.sedan-bev`, `vehicle.suv-bev` | Share body/propulsion capability definitions, retain explicit variants if functional difference; no Cartesian product |
| OV-10 | `facility.market`, `facility.department`, `form.commercial-complex`, `facility.grocery`, `facility.clothing` | Shell, composite facility, subfacility and stock separated; parent does not duplicate child stock |
| OV-11 | `powered-storage.refrigerator`, `storage-box.cooler`, `component.active-cold-storage` | Passive vs active cold storage, component is abstract not a free physical part; actual installed equipment/contents |
| OV-12 | `production`, `production`, `zone.production`, `facility.farm` | Same plain ID across kinds is known namespace collision, not duplicate object; production context remains background |

## 3. 기능 공백 후보

기존 문서/기능군/정적 ID 대조 결과. 공백은 해당 443개 정적 정의와 기존 연결의 한계이며 기존 프로젝트 전체에 해당 기능 연구가 전혀 없다는 뜻이 아니다. 해결은 우선 profile/관계/원천/fixture, 필요할 때만 명시 신규 정의. 규제 장비의 실제 성능/취득/조작, 의료 효능·처방, 실제 시설 위험·기상물리, 농어업(낚시 포함)·양식·축산 생산 경영은 확대하지 않는다.

| ID | 중요도 | 공백/질문 | 다음 처리 | 담당 |
|---|---|---|---|---|
| G01 | core | 식수·비식수 내용물/용기 모델 | 기존 물품의 내용물/원천 schema를 먼저 확정; 새 물품 ID보다 volume/quality/contents 관계 우선. 실제 음용 안전·정수 효능 수치 없음. | CAT-02/DB-01 |
| G02 | core | 이동·조리·설비의 에너지/연료 자원 | 소수 가상 연료/전력군, typed source/capacity/compatibility 및 finite ledger 정의; 휴대 용기·설비는 의미 있을 때만 별도 후보. 실제 공급/취급 절차 없음. | CAT-02/03/DB-01 |
| G03 | core | 보온·난방·냉방·환기·건조 장비 | 설치형/휴대형 여부와 열·환기·건조 기능, 요구 에너지, 작동 상태/공간 조건만. 정밀 열전달/기상 모델·위험한 사용 절차 제외. | CAT-02/04 |
| G04 | core | 가구·일상 설비·공간 점유 | 수면/보관/차폐·공간 점유가 실제 선택을 바꾸는 소수 fixture role; 장식 가구는 배경. 운반/회수 지원 여부 별도. | CAT-02/04 |
| G05 | core | 소모·수리·간단 전용에 필요한 최소 재료 | 지원 과제의 필수 재료/도구/출력 ID와 단위만 정하고 없으면 명시 미지원; 모든 물질/레시피 전수 생성 금지. | CAT-02/05 |
| G06 | core | 일반 조리·열원·조명·유한 소모품 | 일반 기능·유한 소모·조건과 장소의 별도 사용 상태만 비교. 실제 점화·화재·연료 사용 절차/성능 모델 아님. | CAT-02/04 |
| G07 | core | 포장 식품·영양/보존성·조리 분류 | 실제 선택을 바꾸는 양/보존/준비/영양 추상값만; 음식 상품·영양 성분/부패 화학 전수 아님. | CAT-02 |
| G08 | core | 차량별 기능·수송/에너지 프로필 | 같은 기능군으로 묶고 한국 대표 사양/등록 집계로 필요한 클래스 검수. 자동차 브랜드 전수/실제 운행 안전·취득 절차 제외. | CAT-03 |
| G09 | conditional | 이동수단 경계 및 부속 운반 장비 | 의미 있는 이동/운반 기능이 기존 프로필로 표현되지 않을 때만 추가. 열차/선박 운용 엔진이나 교통 통제 회피 미포함. | CAT-03/04 |
| G10 | conditional | 동행 아동·반려/보조동물의 필요 물품 | 해당 시나리오에 필요한 식품/운반/위생만 기존 profile 재사용 또는 소수 조건부 후보. 돌봄 전용 경영/축산 번식 제외. | CAT-02/04 |
| G11 | conditional | 제한적 자연 획득의 출처와 결과 정의 | 기존 원재료 정의+원천·상태를 재사용; 필요 시 결과 분류만. 도시 기본 자연 식량 공급 없음, 채집/수렵만 조건부, 농어업·낚시·생산 제외. 종별/포획/식용 판단 없음. | CAT-02/04/05 |
| G12 | core | 분포·서비스 역할 공백 | 초기 개인 소지/기존 비축/서비스 장비/실제 회수 출력/작성 지원/미지원 구분. 실제 지역 재고나 확률 추정 금지. | CAT-04/DB-01 |

총 12개 결정 질문, 새 품목 0. 반려/보조동물 및 자연 획득은 기존 승인 범위의 조건부 표현, 돌봄/생태 경영을 늘리지 않는다. 실제 채집/수렵 방법·식용 판정·수율 모델 없음. 건물/가구는 지도에 있는 실물의 내부/재고 추정이 아니라 게임 작성 template. 정적 수치/실물 사양 추가는 선택 비용/호환에 필요한 경우만 후속. 90개 도로/지형/이동 맥락(46+44)은 기존 별도 자료로 유지, 443 물체/메타 목록에 더하거나 재고 취급하지 않는다.

## 4. 분포 참조의 실제 대조

12 legacy distribution profiles에서 37/55 item family 직접 연결. 34 U93 context의 79 refs 중 item_family와 명시 item_variant의 가족 연결을 집계하면 24개, 두 원천 합집합 44개. 기존 family/variant ID를 기준으로 계산했고 실제 아이템 배정/출현 확률은 없음. 미연결 11개: `abstract-defense`, `access`, `accessory`, `field-meal`, `first-aid-tool`, `keepsake`, `midlayer`, `payment`, `recovered-material`, `regulated-equipment`, `water-treatment`. 이들은 현재 두 자료에 직접 연결이 없다는 의미이며 모든 품목이 일반 시설 재고에서 나와야 한다는 뜻이 아니다. 개인 credential·개인 소지/의복·작성 지원 token, 기능상 세트/부품·회수 출력, 제한 범주 등을 구별. 예: 회수 재료는 원천/출력 또는 명시 기존 재료로, 규제 장비는 참고 범주로, 키트/세트는 중복 금지. 다음 CAT-04에서 실제 가상 출처 후보/미지원 상태를 연결. facility.unknown은 55 역할 중 하나의 미확인 맥락. 공개 지리/시설 존재는 실제 운영, 취득, 재고 또는 위험의 근거 아님.

## 5. 검증 및 다음

[검증 코드](../experiments/u202-catalogue-scope-audit.mjs). 실제 고정 저장소 JSON에 대한 격리 JS **21/21** 명명 단언 통과(전수 typed coverage, 과거 범위 보존, tier/원본/참조, 185/39, D24, reference/outputs, overlap/gap refs, 분포 합집합 및 31/1119 보존). 기존 DB/SQL/실제 규격 검증/제품·플레이를 새로 실행하지 않았다. Native CLI 미실행; 재현 후보 `node experiments/u202-catalogue-scope-audit.mjs`, 원천 blob 검수. 기존 미정 31규칙/1119칸은 감소하지 않았고 전이 구현 0. CAT-01의 전수 분류/공백 장부는 작성 완료(제한 정적 감사), 제안 범위와 기능 병합/추가 승인 미결. 다음 CAT-02에서 core 아이템 우선 기능별 단위·질량/격자·내용물/보관·전원/호환·분포 조건을 작성/필요한 표본만 조사, CAT-03 차량 대표 기능/자원, CAT-04 지역/시설, CAT-05 지원 행동, DB-01/02/03 논리 데이터 패키지. P2-B/C 실제 지리/권리와 A/D 최소 환경 검수 별도 유지. P2-F/G 미완료/E 보류, P3 금지. [장부 v0.47](research-data/p1-research-closure-register-v0.47-2026-12-03.json).
