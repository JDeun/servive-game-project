# U110 — 시설별 유한 초기 물자·가상 인물 배분 알고리즘 선행 조사

2026-12-02 KST. 기준 `90d8e325f9babd7e7445b72b6c06cc7eef51ccee`. U107~109 이후 사용자 조사 우선 요청 유지. [연구50](50-item-distribution-medical-and-supply-study.md), [68](68-catalogue-database-and-korean-equipment-study.md), [74](74-facility-vehicle-state-and-catalogue-binding-study.md), [87](87-integrated-npc-world-turn-study.md), [88](88-procedural-world-generation-open-source-survey.md), [89](89-korean-geodata-source-and-integration-survey.md), [90](90-location-based-games-and-fixed-region-scope-survey.md) 후속. #15 T05/T01/T03/T04/T06/T07/T10, #17 CAT00, #9 R07, #2 R00에 연결. 싱글플레이 턴제, D26 회차 시작 지역 유지, D24/D25/U87/U21 유지. 신규 생성기/실험·다운로드·패키지 설치·제품/DB 변경 없음.

## 1. 현재 자료와 조사 공백

현재 기준 DB 정의440(아이템183 포함), 시설55. 기존 정성 분포 프로필12개에 연결 시설21개, 나머지34개는 U93의 조건부 자산6·하위시설 조합3·서비스 중심24·미확인1의 H 맥락으로 작성돼 있다. 이 수치는 기존 연구와 실제 JSON의 프로필/맥락 행 확인에 따른 것이며 실물/시설별 생성량, 확률, 실제 위치별 재고가 아니다. [연구 장부](research-data/initial-allocation-research-register-v0.1-2026-12-02.json)에 12개 원본 프로필 ID와 34개 원본 맥락 ID/유형을 참조했다. 원본과 연구 DB는 변경하지 않는다. U95의 회수 재료 H 후보를 기본 초기 재고로 자동 포함하지 않으며, U96/U97의 미정 판정도 그대로다.

| 기준 자료 | 조사 이후 연결 |
|---|---|
| 12개 분포 프로필 | 조건부 생성 후보군, 실제 초기 수량은 별도 |
| 조건부 자산6 | 운영·설치·위치·소유 조건에 맞는 유한 자산 참조 |
| 하위시설 조합3 | 하위 기능의 실제 자산만 참조, 상위 재고 복제 금지 |
| 서비스 중심24 | 실제 운영 조건·시간·투입물, 일반 취득 재고표 자동 생성 금지 |
| 미확인1 | 미정 유지, 0 또는 무제한 공급으로 치환 금지 |

## 2. 선행 근거

- **U110-S01 [CDDA official item spawn documentation](https://docs.cataclysmdda.org/JSON/ITEM_SPAWN.html)** — official documentation. 독립 collection과 가중 단일 distribution, 중첩 그룹, count/damage/charges 및 컨테이너 관련 필드. 가변 공개 문서. 원작 전체 구현/실행 및 고정 버전의 실제 계수 미검증. 원작 테이블 복제 없음.
- **U110-S02 [Project Zomboid forum, Quick Guide: How To Mod The Loot Distribution System](https://theindiestone.com/forums/topic/38165-quick-guide-how-to-mod-the-loot-distribution-system-distributionslua-proceduraldistributionslua/)** — community modding guide, 2021-07-15. Build 41.51 시기 room/container와 재사용 가능한 ProceduralDistributions 그룹의 분리 설명. 공식 포럼 내 커뮤니티 게시물이지 개발자 사양 또는 현재 엔진의 확률식/라이선스 근거 아님.
- **U110-S03 [The Indie Stone, Location, Location](https://projectzomboid.com/blog/news/2026/04/location-location/)** — official historical development update, April 2026. 장소별 시작 기능/물자 분포의 제한과 시험적 상점 loot story의 일관성 문제로 인한 유보. 당시 개발 기록만 확인. 원작 직접 플레이/전체 소스/현판의 동작을 확인한 것은 아님.
- **U110-S04 [PopulationSim 0.5.1, Application & Configuration](https://activitysim.github.io/populationsim/application_configuration.html)** — official documentation. 가구 표본의 상대 엔트로피 가중치 조정, 지역 계층의 control totals, 정수화와 가중치 상한/완화. 허가된 표본/통계의 존재 및 실제 적합성 미검증. 이론이 실제 특정 가구/주민 식별을 허용하는 것은 아님.
- **U110-S05 [PopulationSim 0.5.1, Software Implementation](https://activitysim.github.io/populationsim/software.html)** — official documentation. list balancing, integerization, 상위 지역/하위 지역 일관성, OR-Tools 등 플랫폼/solver 판본별 edge case 결과 차이. 외부 구현 설치/실행 없음. 회차 재현을 위해 실제 산출물 고정 필요.
- **U110-S06 [OR-Tools, Assignment as a Minimum Cost Flow Problem](https://developers.google.com/optimization/flow/assignment_min_cost_flow)** — official documentation. 공급·수요·간선 용량에 따른 제한된 배정 문제; 단순 흐름 모델의 적용 한계. 해법의 최적화가 균형·재미·현실성을 보증하지 않음. 이번엔 미설치/미실행.
- **U110-S07 [OR-Tools, CP-SAT Solver](https://developers.google.com/optimization/cp/cp_solver)** — official documentation. 정수 제약과 FEASIBLE/OPTIMAL/INFEASIBLE/UNKNOWN/MODEL_INVALID 결과 구분. 탐색 예산 초과/UNKNOWN을 불가능 판정으로 취급하지 않음. 제품 의존성 도입 미확정.
- **U110-S08 [SciPy multivariate_hypergeom](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.multivariate_hypergeom.html)** — official statistical API documentation. 유한 모집단에서 복원 없이 n개 선택하는 종류별 수량 모델. 균일 개체 표본을 전제로 하므로 임의 가중치/시설별 이질적 제약에 그대로 적용하지 않음.

U107의 CDDA 및 PopulationSim 조사와 중복된 부분은 후속 세부 문헌 대조다. 이번에 확인한 차이는 group의 선택과 전체 재고 예산을 보존하는 배분의 차이, 가구 가중치/정수화/최적화의 제한, 그리고 불충족을 기록하는 사전 생성 검수다. Project Zomboid는 오픈소스 엔진으로 분류하지 않는다. 외부 게임의 실제 품목별 테이블/계수, 코드·자산을 복제하지 않았다. PopulationSim의 BSD-3-Clause는 U107 고정판 라이선스 확인을 재사용하며 OR-Tools는 문서 기반 방법 후보(패키지 버전/전체 의존성 미감사). 실제 사용 여부는 별도.

## 3. 생성과 배분을 분리하는 최소 알고리즘 H

1. 고정 지역 manifest/시나리오/시점 및 가상 위기 이전 이력의 범위를 결정. 시설 종류·규모 범주는 작성한 가상 입력이며 실제 건물의 재고/소유자/주민·피해를 추론하지 않는다.
2. 후보 시설/공간 및 가상 가구·인물의 기능 요구/소유·설치·수용량·접근 조건을 분류한다. 후보의 존재 가능성과 실제 자산 생성 여부, 현재 운영 상태, 보유 권리 및 인물의 관측을 구분한다.
3. 해당 회차의 **유한 초기 원천 예산**을 가상 수량/단위로 먼저 작성한다. 지역별/가족·시설별 상한과 상호 배타 슬롯, 필수 기능의 후보 및 제외 범위 정의. 모든 지역의 양을 같게 만들 필요는 없다. 예산은 현실 재고 통계 또는 실제 부족 가능성 추정 아님.
4. Collection은 공존 가능한 후보의 조건부 선택, Distribution은 상호 배타 슬롯의 가중 선택에만 사용한다. 독립 추첨의 성공은 수량 확보 보장이 아니다. 같은 물품 정의가 다른 그룹/소유자/부모 컨테이너에서 후보로 반복되어도 실제 원천은 한 번만 배분한다. 물품 개수·잔량/용량·질량·격자 공간·전원 기능을 서로 다른 단위로 관리.
5. 예산 내에서 조건 적합한 후보를 비복원 또는 원천 잔량 차감 방식으로 배분한다. 같은 원천 부분에 둘 이상의 소유/위치를 부여하지 않는다. 동질 묶음과 실제 구성품/개체를 U97~U99 계약으로 분리. 기한/보관/충전량/부분 고장 등 가상의 초기 상태는 동일 원천·설치 이력과 함께 확정한다. 냉장/전원은 기능 프로필(D25)로 표현.
6. 배정 결과를 검수한다. 미충족 필수 역할은 명시된 가상 대체/시나리오 분기 또는 해당 초기 조합 미지원으로 보고. 필수 역할 충족은 실제 획득 성공이나 생존 성공 보장이 아니다. 새 재고를 조용히 추가하거나 제약을 완화하여 통과시키지 않는다. 선택 역할의 실패/부족은 게임 상황의 변주가 될 수 있다.
7. 초기 manifest/생성 알고리즘 판본·시드와 실제 개체/묶음·위치·소유·원천·상태, 초기 관측을 고정한다. 지역 재진입/지도 줌/현실 GPS 이동/로드로 재생성하지 않는다. 이후 획득·이전·소모·손실은 U100/U106 권위 상태 사건. 명시 공급 사건은 별도 유한 원천을 갖는다.

정수 단위 예산 B_k에 대한 작성 가드: 각 자산의 유형/원천별 배분 x_{k,j} >= 0, sum_j x_{k,j} <= B_k. 사용한 합계와 미배분분을 함께 기록하여 원천 장부가 보존되게 한다. 공간/수용량과 실제 형태·호환성/소유 제약은 별도이며 이 부등식만으로 충분하지 않다. 모든 수치는 가상 설계값. 이 장부는 U99의 물질 부분/소모 원천과 별도 생성 초기 예산이며 같은 물리 부분을 다시 자유 재고로 세지 않는다.

## 4. 후보 알고리즘 및 제약 분리

| 후보 | 적합한 상황 | 한계/처분 |
|---|---|---|
| 조건부 그룹 + seed 기반 순서 | 소수 후보군·한정된 장면의 기준 생성 | 원천 제한/검수 별도. 기준안 |
| 비복원 배분 / 유형별 잔량 | 고정 모집단·동일 단위 개체 | 균일 표본의 분포를 임의 가중·다중 제약에 그대로 적용하지 않음 |
| 가중 후보·용량 제한 matching/min-cost flow | 희소 역할 배정, 독립 비용, 정수 용량 | 다중 자원/묶음/복합 제약은 일반 flow로 충분하지 않음. 개발용 비교 후보 |
| CP-SAT | 복합 정수 제약이나 작은 반례의 사전 검증 | 실행 시간·라이브러리 복잡도. 필요할 때만 검토, UNKNOWN과 INFEASIBLE 구별 |
| 가구 단위 작성 템플릿 및 계층별 총량 조정 | 가상의 지역/가구/역할 관계의 초기 구성 | 실제 사람 추정 금지. 표본·대표성 없는 정교한 합성 인구 주장 금지 |

하드 제약: 단일 ID/실제 위치, 원천 상한, 실제 공간/설치·호환, 소유와 접근 분리, 정해진 기능 역할/예외, D24 범위 제외, D26 고정. 소프트 후보: 유형별 다양성, 시나리오 난이도/지역 맥락, 분포의 목표 범위. 제약 우선·실패 이유 보존, 선택적 선호는 하드 제약을 덮어쓰지 않는다. 최적화 목적이 실제 사람의 생존 가능성/경제/물자 분포 예측이 아니다.

작성형 반례(실행하지 않은 P 후보):
- 같은 원천의 가상 비소모 장비 Q 3개에 독립 후보 요구 2+2가 있는 경우, 두 번째까지 전량 지급하면 총4가 되어 잘못된다. 합법 예산 내 배분·미배분/부족 기록을 비교한다. 각 시설별 필요량 또는 실제 확률의 근거 아님.
- 역할 A/B와 자산 Q/R: A는 Q,R 모두 가능, B는 Q만 가능. 단순 순차 탐욕 A→Q는 B 불충족; A→R, B→Q 배정은 존재한다. 역할 적합성/실제 용량·소유 제약을 만족하는 경우만 가능. 모든 희소 역할이 성공하도록 원천을 임의 생성하지 않는다.
- 상위 복합 시설의 하위 시설에 이미 배정된 자산 하나를 상위 서비스가 참조해도 재고 두 개가 되는 것은 아니다.
- 같은 가상 인물이 거주 집단과 직무 소속 양쪽에 연결될 때, 인물 ID/실제 작중 위치는 하나. 가구와 직무는 관계 참조이고 위치·자원 소유를 자동 생성하지 않는다.

## 5. NPC 배치의 범위

PopulationSim은 승인된 가구 표본과 지역별 control totals에 맞춰 가중치를 조정한 뒤 정수화하는 접근이다. 지역 계층의 일관성 및 적합 불가능/완화, solver 판본별 edge case 차이를 참고한다. 우리가 실제 개인/실제 가구의 데이터나 전수 인구를 복제할 이유는 없다. U108의 허용된 거친 집계 통계는 가상 지역 규모/가구 구성 범주에만 사용하는 후보. 소수 통계 비공개·누락을 0으로 해석하거나 추정으로 복원하지 않는다.

첫 비교 H: 지역 유형/시나리오별 가상 등장 인구 예산과 가구/관계 템플릿을 먼저 지정 → 실제 가상 인물 ID/나이·역할·현재 상태·개인 물품의 명시 생성 → 가구/직무/지원 기능 관계, 초기 작중 위치와 지식을 별도 배정 → 인원·가구/기능별 수용량·역할/개인 자산·동일성 검수. 전체 생성 인물과 활성 상세 NPC 수는 별도이며 LOD 변경으로 인물을 더 만들거나 상태 초기화하지 않는다. 직업·연령 등에서 실제 사람의 도덕·적대·신뢰·행동을 추론하지 않는다. U103/U104의 가치·신념·관계는 가상 개별 작성 변수 및 실제 작중 경험으로 처리한다.

## 6. 후속 검증 항목 (V, 모두 미실행)

| 항목 | 기대 판정 |
|---|---|
| 원본 프로필/정의와 맥락 연결 | 실제 후보/보류/D24 범위를 유지, 참조 유효성 |
| 원천 예산 및 물품 | 초과/중복/상하위 복제/무한 그룹·단위 혼용을 거부 |
| 하드·소프트 제약 | 탐욕 반례·희소 역할·불가능/미해결/대체를 구별 |
| 가상 인구 | 인물/가구 ID·관계/위치/자산, 거친 총량과 수용량을 보존 |
| 재현 및 지역 고정 | 같은 manifest/seed/알고리즘, 순서/로드 변화 및 재진입 시 동일 초기 결과; 저장한 현재 상태는 재추첨 금지 |
| 선택과 비용 | 시나리오/지역의 유효한 선택·부족의 의미, 생성/저장/실기기 비용과 실제 사용자 이해를 별도 검증 |

이번은 8개 근거와 기존 12프로필/34맥락 참조를 연결한 조사 문서/JSON이다. 수량/확률 확정·새 물품 정의·원본 상태 override·실제 초기 세계 생성·실행 검사는 0. 새 D-ID·제품 채택 없음. 다음 U111: seed 파생/생성 순서 독립성/PRNG 판본·저장/초기 manifest·지연 materialization과 회차 지속성 선행 조사. 이후 조사 결과의 우선순위를 묶고 T05의 실제 원천/알고리즘 검증 범위를 선택한다. T01~10/CAT00/R07/R00 미완료. 
