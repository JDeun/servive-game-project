# U99 — 재질·실제 구성품·자원 원천 연결 연구

2026-12-02 KST. U95~98 후속 H/P 자료. #17 CAT00/#15 T01~03·T06·T10/#2 R00. 제품 채택·개발 재개 아님.

## 1. 대상
기준 40e37ba523aaf54f8d3873f05624b7fef8a3a2af의 미정 장부에서 소모219, 분해217, 전용132, 해제·회수93 = 23규칙/661판정/225고유대상을 확인했다. U95 종이·직물 예산, U97 실제 인출/공간·구성품, U98 기능별 회복을 보존하며 실제 원천과 부품·재료의 이중 계산 및 출력 정의에 집중한다. 원래 미정 유지. 661개 레시피를 만들지 않는다.

## 2. 근거
- U99-S01 [CDDA master](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/doc/JSON/ITEM_CRAFT_AND_DISASSEMBLY.md): 공식 문서 검색 본문: 세 분해 방식, 원래 제작 입력, 회수 불가능 입력, 배치 수량에 의한 자원 증가 및 재질 치환 위험. 고정 커밋 직접 열기 실패; 원작 실행 안 함.
- U99-S02 [Debian 0.I-1-1](https://sources.debian.org/src/cataclysm-dda/0.I-1-1/doc/JSON/ITEM_CRAFT_AND_DISASSEMBLY.md): 검색 발췌에서 세 분해 방식 및 제작한 물건과 월드 생성 물건의 입력 차이 확인; 직접 전체 문서 접근 실패. 같은 프로젝트 역사판.
- U99-S03 [EU Waste Framework Directive Article 3](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A02008L0098-20251016): 재사용 준비와 재활용·에너지 회수 구별. 검색 발췌; 한국 법률 또는 실제 행동의 허용 근거 아님.
- U99-S04 [EPA Best Practices](https://www.epa.gov/smm/best-practices-reducing-reusing-and-recycling-construction-and-demolition-materials): 전체 구조·조립체·특정 자재 회수 및 부분 해체 개념, 재질/상태 조건. 전문 건축 맥락이며 재난 현장 해체 안전성의 근거가 아님.
- U99-S05 [EPA Deconstruction Rapid Assessment Tool](https://www.epa.gov/large-scale-residential-demolition/deconstruction-rapid-assessment-tool): 건물 상태/위험/회수 가능 재고에 따른 선택. 현실 절차·시간·수율 미채택.

CDDA의 알려진 조립/분해 수량 오류와 기본 입력 추정 문제를 참고한다. 실제 제작 입력·초기 명시 구성만 개체의 사실로 취급하는 H 후보이며 원작 코드/레시피를 채택하지 않는다. EPA 자료는 선택적 회수의 개념 근거이지 구조 해체 절차나 현실 수율 근거가 아니다.

## 3. 정체성·재질·기능의 분리
| 표현 | 결과 |
|---|---|
| 실제 개체(ID·위치·상태·권리·내용물) | 이동/해제 시 동일 ID |
| 원천에서 배분된 재료 부분 | 명시 구간만 제한된 출력 |
| 실제 구성품(독립 개체와 결합) | 동일 부품·상태, 본체 기능 기여 변경 |
| 추상 기능 | 역할/능력 참조, 물리 출력 아님 |
| 사용 완료된 소모 입력 | 확정 소모, 해제 시 환불하지 않음 |

정의 수준 재질 프로필은 모든 실물의 BOM이 아니다. 실제 초기 구성/제작 이력과 관측 정보를 분리하고 미확인과 부재를 구별한다. 물리 가능성과 권리/동의, 인물별 관측을 분리한다. 부모 물건과 포함된 부품/재료를 독립 가용 재고로 중복 계산하지 않는다.

| 재질 프로필 | 출력 범위 | 과제 적합성 조건 |
|---|---|---|
| 종이·판지 | 기존 U95 H: recovered-material.paper-fragment | 형태·강성·표면 상태·내용 |
| 직물 | 기존 U95 H: recovered-material.textile-fragment | 유연성·연속 면적·상태 |
| 목재 | 프로필만, 출력 정의 없음 | 형태·건전성·표면 |
| 금속 | 프로필만, 출력 정의 없음 | 형태·건전성·표면 |
| 합성수지 | 프로필만, 출력 정의 없음 | 형태·강성·상태 |
| 미확인·복합재 | 프로필만, 출력 정의 없음 | 명시 구성 필요 |

종이/직물 외 목재·금속·합성수지는 검색/형태 프로필뿐이다. 새 재료 아이템/범용 재료 점수·세부 등급 제작은 추가하지 않는다. 같은 재질이라도 연속 면적·크기·형태·상태·내용에 따라 대체 적합성이 다르며, 조각 면적의 합을 연속 면적으로 사용할 수 있다고 판단하지 않는다. 안전·의료·음용·보호 성능을 자동 승격하지 않는다.

## 4. 원천 배분 H와 P 검증
원천별 합성 예산 [0,B)에 중복 없는 부분을 배분한다. available/installed/wip/spent/lost는 각 원천에서 유일하게 계상된다. spent/lost는 작성 사례에서 확정된 종결 배분이며 환불하지 않는다. lost는 물질이 물리적으로 사라졌다는 뜻이 아니라 해당 회수 예산에서 회수 불가로 작성한 부분이다. 잔류의 실물 위치는 U97 별도 계약에 따른다. 원천 구간은 실제 질량·수율/교환 화폐가 아닌 문서 비교용 정수 단위다. 서로 다른 원천·재질의 합계로 대체 성능을 확정하지 않는다. 새로운 실제 원천을 생성하는 사건과 부품 ID의 동시성은 후속 연구다.

## 5. 구체 후보10
- U99-H01 repurpose / household-supply.waste-bag (conditional): 실제 손상 없는 유연 용기에 한해 건조 비식품 물건의 임시 덮개 역할; 동일 개체/점유. 식품·의료·보호 성능 미보장.
- U99-H02 salvage / bottled-water.500ml (redirect): 소비 후 같은 포장 개체 보존(U97); 실제 포장과 상태 확인. 새로운 병·재료 생성 없음.
- U99-H03 release_recover / parts.common (conditional): 명시 설치된 독립 개체만 같은 ID/상태로 해제, 본체 기능 기여 종료; 소모된 고정재 반환 없음.
- U99-H04 salvage / storage-box.food-box (profile_required): 상자 이름에서 플라스틱·목재 자동 출력 금지. 실제 재질/형태, 내용물 및 원천 필요.
- U99-H05 salvage / recovered-material.paper-fragment (bounded_split): 같은 원천의 부분 분할, 원본 부분 제거; 완전한 책·새 종이 자동 생성 금지.
- U99-H06 salvage / recovered-material.textile-fragment (bounded_split): 부분 분할·연속 면적과 합계 구별; 끈·의복·멸균용품 자동 생성 금지.
- U99-H07 salvage / powered-storage.refrigerator (abstract_guard): 추상 냉각 기능은 부품이 아니므로 명시 물리 개체 없이는 출력 없음.
- U99-H08 salvage / vehicle.cart-human (profile_required): U97 실제 수납 모듈 해제와 파괴 분해 구분; 차종만으로 재질·부품·연료 지급 금지.
- U99-H09 consume_input / maintenance.supplies (conditional): 명시된 실제 소모 입력의 유한 부분을 사용 이력에 귀속; 미사용 잔량 및 독립 설치 부품과 분리.
- U99-H10 salvage / aid-kit.basic (redirect): 실제 내용물 인출은 위치 변경; 이름만으로 약품/공구 생성 금지. 본체 재질 분해는 별개.

내부 전원 분해3 및 약품 성분 회수11의 초기 소비자 생존 범위 제외를 권고(14 salvage 판정, 미승인). 전체 물건 재사용과 호환 지원은 별개. 전원 전용3은 호환/공유 에너지, 공간 전용2는 실제 공간 상태로 이관 권고. 고위험 전원·약품·규제 장비·구조물의 실제 분해나 개조 절차는 연구 범위 아님. 원래 판정은 모두 미정 유지, 좁은 후보의 확정 채택 없음.

## 6. 작성 예제 검증
| 사례 | 기대/실제 결과 |
|---|---|
| P01 종이 분할, 설치, 해제 | pass / pass |
| P02 직물 부분 해제와 손실 | pass / pass |
| P03 소모 입력과 동일 부품 반환 | pass / pass |
| P04 중단·부분 재개 | pass / pass |
| N01 본체와 부품 이중 계산 | overlap / overlap |
| N02 소모 자원 환불 | terminal_resurrection / terminal_resurrection |
| N03 재질 치환 | material_or_unit_mismatch / material_or_unit_mismatch |
| N04 배치 수량 초과 | range / range |
| N05 중단 후 미계상 부분 | gap / gap |
| N06 원천 없는 출력 | unknown_root / unknown_root |

[연구 데이터](research-data/material-component-resource-lineage-v0.1-2026-12-02.json): 23원래 규칙 참조/프로필6/후속 후보10/작성 사례10. 정적 점검9개 및 정상4·오류6의 기대 결과를 JS 환경에서 확인. [재검토 스크립트](research-data/validate-material-lineage-study.mjs): `node docs/research-data/validate-material-lineage-study.mjs`. 동일 검사 함수는 작성 과정에서 실행했지만 별도 Node CLI/CI 실행은 하지 않았다. 실제 엔진·질량·시간·확률·수율·저장·동시성·사람 검증 아님. 기존 DB/정의·판정 변경0, 신규 SQLite 없음.

## 7. 다음
추가 전수 재질 카탈로그보다 T01/T02/T03/T06의 같은 자산·원천 예약/경쟁, 부분 수행·실패, 권위 상태와 저장 재개 검증을 우선한다. U21 동결, D24/D25/U87, CAT/T 미완료, R8/12 및 C00 종료 이력 유지.
