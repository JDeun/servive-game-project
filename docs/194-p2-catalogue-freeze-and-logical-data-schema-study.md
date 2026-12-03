# U201 — P2 카탈로그 동결·논리 데이터 스키마 선행 게이트

2026-12-03 KST · 기준 main `f69fd70b02aa03f239a315b03e54a852389c13f7`. 사용자 요청: P2에서 아이템/차량 추가 연구, 카탈로그 확정, DB 스키마 설계 필요성을 재검토. [U200 생존 중심 정정193](193-survival-first-environment-scope-correction.md), [연구 DB68](68-catalogue-database-and-korean-equipment-study.md), [사양69](69-catalogue-specification-profiles-and-compatibility-study.md), [행동77](77-catalogue-wide-action-coverage-study.md), [권위 계약120](120-canonical-world-interface-and-transition-contract.md), [첫 범위121](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [유한 배정127](127-region-role-and-finite-capacity-manifest-study.md). P2는 P3의 입력인 정적 데이터와 논리 계약을 확정하는 단계. D24/D25/D26/U21, P1 R6, P3 보류, 기상 정밀도 연구 중단 유지.

## 1. 기존 자료 인수 감사

[구조화 감사](research-data/p2-catalogue-and-logical-schema-readiness-v0.1-2026-12-03.json). 실제 U96/U97/U89/U139 JSON과 검증 보고서의 typed ID, 수량, 참조 9/9 정적 비교. 기존 연구 DB v0.3 440 정의에 U95 후보 3개를 포함한 감사 443개. 아이템185/기능군55, 차량39/차체19/동력9, 건물형태18/구역17/시설55/분포12. 259대상×12축=3108 판정, 미정31규칙/1119칸. 대표 실물 프로필4/주장55/상충1, 독립 실측0. 후보/근거/정적 연결은 최종 채택이나 구현이 아니다.

| 종류 | 전체 | 첫/다음/출력 후보 | 보류 | D24 배경/제외 |
|---|---:|---:|---:|---:|
| building_form | 18 | 3 | 14 | 1 |
| building_zone | 17 | 5 | 12 | 0 |
| facility | 55 | 6 | 48 | 1 |
| item_variant | 185 | 19 | 163 | 3 |
| vehicle_variant | 39 | 0 | 39 | 0 |

U139 작은 겨울 수직 범위는 첫 아이템9, 다음8, 출력전용2, 맥락14. 443/443 scope 존재. **차량 39종 전부 및 아이템163종은 기존 slice에서 deferred**. 33개 선택 정의와 미정의 교차90칸, 당시 선택 행동축과 교차2칸(parts.common의 consume_input, outerwear.field-shell의 repair). 전체 게임의 미정이 2개라는 의미가 아니다. 출시 범위/필요 물성/차량 프로필을 별도로 결정하고 새 선택마다 원본 미정 재검토. 기존 판정과 DB를 바꾸지 않음.

## 2. P2-F/G 신규 선행 조건

[게이트 v0.3](research-data/p2-data-rights-and-special-climate-gates-v0.3-2026-12-03.json). F 카탈로그, G 논리 스키마 및 데이터 패키지를 E 최종 감사보다 먼저 수행. A/D 최소 환경 검수, B/C 지리 품질·상업 이용/배포권은 유지. 기존 #17 CAT00/#15 T00/#9 R07/#2 R00 연결, 중복 신규 이슈 없음.

| 작업 | 대상 | 산출물 |
|---|---|---|
| CAT-01 | 지원 범위·공백 감사 | 443 typed 후보마다 지원/후속/참고/제외, 중복·누락·필수 생존 역할·근거 판정. 첫 수직 범위는 출시 범위가 아님. |
| CAT-02 | 아이템 기능·대표 규격·분포 | 선택 품목의 수량 단위, 질량/격자/부피, 포장·내용물, 상태/보관, 기능·전원/호환·분포 조건. 선택 차이를 만드는 한국 표본만 추가 조사. |
| CAT-03 | 차량·이동 수단 | 39 명시 변형 중 지원 범위, 차체/동력, 좌석·화물/에너지·연료/충전 호환, 경로·기능/상태. 한국 대표 사양/분포 근거의 제한 조사; 전 브랜드나 차체×동력 전체 조합 금지. |
| CAT-04 | 건물·시설·지역 결합 | 형태·구역·시설·도로와 물품/차량 분포 후보; P2-B/C와 병행. 실제 지도에서 재고·내부·운영/소유를 추론하지 않음. |
| CAT-05 | 정적 표현·행동 인수 | 31 미정 규칙/1119칸을 채택한 범위에서 정적 전제/기능·호환/결과 정의와 동적 P4/P5, 후속/제외로 구별. 전체 원본 미정 완료 주장 금지. |
| DB-01 | 정적 논리 스키마 | 정의·판본·형식/단위·기능·호환·분포·출처/권리·지원 상태. 하나의 정본 데이터 패키지에 대한 스키마와 입력 매핑. |
| DB-02 | 동적 논리 인터페이스 | U138 RunBinding 및 실제 개체/lot/자원 장부/공간/인물/서비스/행동·사건·관측·저장 계약. P3 생성, P4/P5 실행 및 내구성 구현은 후속. |
| DB-03 | 실제 선정 데이터 동결 | 선정 범위 필수값·명시 NA/미지원, 단위·참조·제약·권리·버전·재현 적재 및 오류/누락/중복 검증, 명시 승인. 물리 DB 엔진은 별도 결정. |

식수/식품/의복·가방/도구·조명·전원/의료·위생/거처·보관과 차량 선택 차이를 기준으로 조사. 필요한 한국 공식 통계/대표 규격만 검토하며 특정 실물의 모든 수치·브랜드·이미지·실제 재고를 수집하지 않는다. 실제 의료/규제 장비 성능이나 조작, 농어축산 생산 경영, 기상 물리 모델 확장 없음. 게임값 H와 원천 주장 F/I/V를 분리하고 기능이 같은 실제 제품은 추상화. 실제 시설의 존재로 출현 수량/확률/현재 운영·소유·접근을 확정하지 않음.

## 3. 초기 논리 데이터 사전

| 계층/객체 | 논리 키 | 주요 속성 | 제약 |
|---|---|---|---|
| static / CatalogueVersion | catalogueVersion | schemaVersion, contentHash, supportedScope, sourceRefs | immutable accepted version |
| static / Definition | catalogueVersion+kind+definitionId | familyRef, label, representation, scope, unit, capabilityRefs | typed ID; not a runtime instance |
| static / ItemProfile | definitionRef+profileVersion | quantity unit, mass basis, mass/size/grid, stack/packaging/contents, condition/storage, capability and energy refs | do not double count contents or mix units |
| static / VehicleProfile | definitionRef+profileVersion | bodyRef, propulsionRef, seats, cargo mass/volume/grid, resource capacity/consumption, compatible modes and components | no inferred class combinations or actual supply |
| static / PlaceTemplate | definitionRef+profileVersion | form/zone/facility roles, capacities, access/link/function and distribution refs | real building does not imply interior or service |
| static / CapabilityCompatibility | version+relationId | typed endpoints, function, unit/slot/resource, guards, relation status | unknown is not compatible |
| static / DistributionTemplate | version+templateId | role/zone and candidate item/vehicle refs, eligibility, finite allocation rule | not live inventory; P3 generates quantities |
| static / SourceEvidenceDisposition | sourceId/claimId/decisionId | provenance, units, F/I/H/V, rights, scope, conflict and decision | unknown != zero; evidence != approval |
| binding / RunBinding/InitialManifest | runId+entryId | catalogue/region/recipe/rules version/hash, seed, date, finite allocations | immutable; no reroll on reload |
| runtime / AssetInstance/Lot/ResourceLedger | runId+assetId/lotId/sourceId | definition ref, placement/owner, actual unit/condition/balance, origin and revision | one authority; no duplicates; atomic transfer |
| runtime / Place/Zone/Service/Actor | runId+typed instance ID | template, location/links, actual function/access, actor needs and knowledge | truth separate from observations |
| runtime / Action/Job/Event/Knowledge/Request/Commit/Save | action version; run-scoped IDs | U138 stage, effect/guard, receipts, journal/checkpoint | execution P4/P5; no UI/LLM authority |

연구용 SQLite의 definition/relationship/assertion/evidence/profile/context는 근거와 입력으로 재사용. 채택된 정적 정의는 판본 고정, 실제 개체/lot/재고와 분리. U138 동적 권위 계약 유지. P2에서 논리 스키마와 선정 입력 패키지의 무결성·재현·권리를 검증하되 P3 실제 생성/manifest, P4 행동/시간/효과, P5 확률/관측/NPC, P6 검증은 후속. 물리 DB 엔진이나 SQL DDL 확정 아님. 지리 자료의 실제 품질/권리는 그대로 별도 게이트.

## 4. 다음

CAT-01에서 지원 범위 전수 검수 후 CAT-02/03의 필수 기능·대표값 조사, CAT-04와 P2-B/C 병행, CAT-05 및 DB-01/02/03 순으로 동결. 기후는 최소 배경 검수만. E 최종 감사에서 A–D 및 F/G의 합의 범위를 확인하고 P3 여부를 결정. 모든 1119칸/미래 후보/상품 사양을 P2에서 구현하는 요구가 아니다. 현재 9개 정적 비교만 수행, 새 외부 사양/SQLite 실행/DDL/제품·실제 월드·사람 검증은 없음. [장부 v0.46](research-data/p1-research-closure-register-v0.46-2026-12-03.json).
