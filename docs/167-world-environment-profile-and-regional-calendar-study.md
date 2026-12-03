# U182 — P2-01 공통 세계 환경 프로필과 지역·달력 계약

2026-12-03 KST · 기준 main `94701c4cd4912f632cd5fbb0b746b99301283289`. [U181 참고작166](166-endless-worldview-media-reference-and-distinctness-study.md) 후속. [지역28](28-scenarios-events-and-long-term-world-study.md), [U103 D26](84-npc-policy-and-run-region-binding-study.md), [지리135](135-geodata-acquisition-and-region-input-readiness-study.md), [계절139](139-korean-seasons-and-survival-pressure-contract.md), [유한 배정127](127-region-role-and-finite-capacity-manifest-study.md) 재사용. D18/D24/D25/D26/U21, U168/U169 유지. P1 R6의 승인 미결 및 U177 native 검증 상태 유지. **P2의 공통 연구 준비를 시작하며 P1 동결, 실제 지역/세계관 활성화, 제품 개발 재개를 뜻하지 않는다.**

## 1. 책임과 생성 순서

Mode/Worldview → RegionProfile/LocalFeature → frozen calendar/seed → ordinary climate source → explicitly authored fictional profile requirements → P3 finite world → P4/P5 authority/actor/observations. Narrative origin, geography, climate, actual environment/asset condition, health and observed knowledge는 서로 별개. 시나리오에는 고정 history pin, 무한 후보에는 해당 세계관/해금 규칙 참조만 존재. 무한 후보는 새로운 독립 회차 권고에 맞춰 고정 history를 강제 승계하지 않으며 실제 grant/출시 승인 없음. 선택 시 mode binding·데이터 판본 고정, 실제 GPS/지도 업데이트·재접속으로 재바인딩하지 않음. P2 compiler는 권위 입력 계약이지 사용자에게 숨은 정보를 노출하는 뷰가 아니다. `domainState:null`, `playable:false` 유지.

## 2. 지역 타입과 국지 기능

| 기존 ID | 프리셋 | 합성 연구 입력의 태그 |
|---|---|---|
| REG01 | 메트로폴리탄 중심 | mixed_use, office_commercial, apartment |
| REG02 | 수도권 대형 도시 | mixed_use, apartment, commuter_link |
| REG03 | 수도권 외곽 중소도시 | lowrise_mixed, town_center, natural_land |
| REG04 | 지방 광역·거점 도시 | mixed_use, regional_hub, apartment |
| REG05 | 지방 중소도시 | lowrise_mixed, town_center, rural_link |
| REG06 | 농촌·산간 | dispersed_housing, town_center, natural_land |
| REG07 | 어촌·도서 | coastal, island, mixed_use |

실제 지역 자동 분류/지원 범위 아님. U70의 REG01~07을 재사용(사용자 5개 기본 구상에 지방 중소도시/어촌·도서 비교안 포함). 국지 태그는 독립·중첩 가능한 작성 후보이며 preset이 실제 주거·인구·서비스·재고·안전성을 결정하지 않는다. REG01+coastal/apartment 가능, 동일 지역의 개별 생활권은 별도 조건. climate station/region archetype는 별개이며 실제 GIS/GPS 사용 없음. L0는 가상 연구 비교이며 실제 제품 지역 선정/승인 아님. U152의 과거 OSM 취득·점 20개 추출과 국내 원천/결합/권리 차단 증거 유지. L1/L2 및 실제 package 생성 미완료.

## 3. 기상청 공개 원천 확인

2026-12-03 공식 HTML 확인. [평년값 방법](https://data.kma.go.kr/normals/info1.do): 1991~2020 제공 지점 219개, 10년 이상 관측 기준 포함; 일별 평년값에 5일 이동평균 적용. [한국 기후특성](https://www.weather.go.kr/w/climate/statistics/korea.do): 계절별 기온·강수·습도·바람 차이. [지역별 기후](https://www.weather.go.kr/w/climate/statistics/region.do) HTML 공개 요약 수치 세 곳을 전사. [평년값 파일셋](https://data.kma.go.kr/climate/average30Years/selectAverage30YearsKoreaFileset.do?pgmNo=716), [ASOS 자료](https://data.kma.go.kr/data/grnd/selectAsosRltmList.do?pgmNo=36) 제공 단위/QC 안내 확인, **전체 원본 파일·station 이동/QC·배포 권리 미검수**.

| 지점 | 1월 평균 °C | 8월 평균 °C | 연 강수 mm | 여름 강수 mm |
|---|---:|---:|---:|---:|
| 서울 | -1.9 | 26.1 | 1417.9 | 892.1 |
| 인천 | -1.5 | 25.6 | 1207.4 | 718.3 |
| 양평 | -3.4 | 25.2 | 1383.6 | 874.1 |

실제 평년값 요약 표본이지 특정 preset 대표 통계나 난이도·실제 작중 매일 날씨 아님. 지역 차이를 보존할 필요성의 근거다. 일별 분산·극값·계절 상관·기온/강수/바람/습도 동시 관측은 추후 원본 취득. 평균을 당일 값으로 사용하거나 서로 독립 추첨하지 않는다. 날짜별 계절 레이블은 3~5/6~8/9~11/12~2월로 계산하는 기존 연구 편의 후보이며 실제 기후 계절의 시작일을 주장하지 않는다. 관측지점 ID/판본·단위·범위·결측·QC 및 데이터 권리 승인 전 baseline profile은 null. 현 데이터로 실제 지역의 피해/위험/오염/시설 취약성 또는 군사 발생 확률을 산출하지 않는다.

## 4. 세계관별 공통 프로필

| 세계관 후보 | 기후 regime 요청 | 우선 입력 축(기존 U180 그대로) |
|---|---|---|
| 전후 포스트 아포칼립스 | ordinary_baseline_requested | finite_stock, civil_service_availability, social_recovery |
| 전염병 아포칼립스 | ordinary_baseline_requested | water_access, hygiene, medical_service, social_support |
| 핵전쟁 이후 | ordinary_baseline_requested | environment_access, civil_service_availability, finite_stock |
| 핵겨울 | authored_persistent_cold_candidate | climate, shelter_function, thermal_service, finite_stock |
| 불 꺼진 세계 | ordinary_baseline_requested | power_access, communication_access, civil_service_availability |
| 마른 세계 | ordinary_baseline_requested | water_access, finite_stock, social_support |
| 물에 잠긴 도시 | ordinary_baseline_requested | shelter_access, mobility, stock_quality |
| 끝나지 않는 여름 | authored_persistent_heat_candidate | climate, water_access, thermal_service |
| 떠돌이들의 세계 | ordinary_baseline_requested | housing_access, mobility, relationships |
| 금지구역의 시대 | ordinary_baseline_requested | environment_access, personal_knowledge, asset_use_hold |
| 고립된 생활권 | ordinary_baseline_requested | supply_access, finite_stock, exchange |
| 분열된 사회 | ordinary_baseline_requested | social_recovery, relationships, personal_knowledge |
| 의료 공백 | ordinary_baseline_requested | care_access, functional_health, social_support |
| 재건의 시대 | ordinary_baseline_requested | civil_recovery, maintenance, relationships |
| 암흑의 겨울 | authored_persistent_cold_candidate | climate, power_access, communication_access, shelter_function |

26개 사용 축을 environment/service/space/asset/actor의 책임으로 라우팅; 수치와 실제 effect 미정. 핵겨울/암흑의 겨울의 한랭은 별도 창작 프로필 후보이며 같은 달력의 여름을 겨울 날짜로 변경하지 않음. 고온 후보도 실제 날씨/인체 모형 아님. 해금 배경 사건에서 물리적으로 특수 기후나 생활 위험을 산출하지 않는다. 암흑의 겨울은 이미 있는 명시 복합 후보만; 효과 중복이나 새로운 조합 없음. 공급 고립·의료 공백 등 기존 독립/공통 제약 비교는 P3~P6에서 실제 선택 차이를 확인할 때 결정. 모든 프리셋 비활성, 15종/16절 원본·해금/고정 연표 내용 불변.

## 5. 제한 실행

[계약](research-data/world-environment-profile-contract-v0.1-2026-12-03.json) · [코드](../experiments/u182-world-environment-profile-audit.mjs) · [결과](../experiments/u182-world-environment-profile-results.json). U176 원본 `2c486f70beb542120fa27c1a89226b467c612abd`의 `DAY/civilDay/civilDate/seasonAt` 함수 구간을 그대로 추출하여 같은 분 시계로 달력 계산. U180 세계관 원본 및 U163 고정 역사 실제 pin, 지역/자료/참고작 provenance 기록. 격리 JS에서 실행, native/CI는 아직 미실행. 27/27 명명 단언 통과. 7지역 × 4개 계절 날짜 × (시나리오 기준선1 + 무한 후보15) = **448개 연구 입력 조합**(시나리오 28, 무한 후보 420); 실제 생성된 월드/플레이 가능한 모드 수는 0. 한 개 고정 seed, seed 변경·순서/복원 비교 별도. 세계관 변경 시 지역·기후 기준 불변, 지역 변경 시 history 불변, 계절 날짜 유지, local tag 혼합, candidate mode/ref/real-package/잘못된 날짜 거부, 윤일/연도 경계 및 2년 경과 확인. profile canonical 비교는 인증된 저장 구현 아님. 실제 환경 생성/날씨/서비스 기능/시설·행동/건강/확률/사람/속도 측정 없음.

## 6. 다음 인수 단계

P2-02: 전체 기후평년값/관측 원천을 실제로 취득할 수 있는 범위 확인, 지점·기간·단위·결측·QC·권리 판정. 월/일 통계와 관측 시계열을 구별하고 단순 독립 샘플 대비 계절 조건부 블록 표본/상태전이 방식 등 비교. 실제 기상값/파일이 부족하면 합성 검증과 현실 자료 판정 분리. P2-03 지역/생활권의 실제 원천과 가상 기능 binding·창작 overlay 계약. P2-04 공통 달력/무한 rolling civilian weather 및 입출력 재현; P2 인수 감사. 후속 P3~P6에서 실제 선택 차별성/자원/행동/NPC/장기 균형. P1 미승인 사항과 제품 개발 동결 유지. [종료 장부 v0.19](research-data/p1-research-closure-register-v0.19-2026-12-03.json). 신규 브랜치/PR/이슈 및 제품 코드 없음.

**U183 P2-02 후속:** [기상자료·생성 알고리즘168](168-weather-data-readiness-and-generator-comparison-study.md) · [자료/생성 계약 v0.1](research-data/weather-source-and-generator-contract-v0.1-2026-12-03.json). 관측 원본 취득 미완료, 합성 5방식/80개 시계열 비교 16/16, 실제 계수/선택 미정. [장부 v0.20](research-data/p1-research-closure-register-v0.20-2026-12-03.json).

**U186 P2-03:** [국지 생활권·시설 역할 연구171](171-local-functional-profile-and-region-role-binding-study.md) · [계약](research-data/local-functional-profile-contract-v0.1-2026-12-03.json) · [장부 v0.23](research-data/p1-research-closure-register-v0.23-2026-12-03.json). 실제 U182/U145 함수 재사용, 14 tag/9 L0 layout·1152 입력 비교·26/26 격리 검증. 실제 지역/서비스/월드 생성 없음, U185 native 59/59 확인.
