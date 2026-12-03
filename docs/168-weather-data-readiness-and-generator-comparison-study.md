# U183 — P2-02 기상자료 준비 상태 및 일별 기상 생성 방식 비교

2026-12-03 KST · 기준 main `cffdc49ede561a23a53e13870b57c9dd3c277f19`. [U182 환경 프로필167](167-world-environment-profile-and-regional-calendar-study.md), [계절139](139-korean-seasons-and-survival-pressure-contract.md), [시간·기상52](52-world-time-weather-sleep-and-field-supplies-study.md) 연결. D18/D24/D25/D26/U21, U168/U169, P1 R6 미승인 유지. **실제 한국 기후 보정/제품 날씨 생성 완료 아님.** 일반 민간 날씨의 절차적 생성 연구; 실제 시설 위험·군사 사건 확률/위치/공격 효과, 의학·기후 재난의 실제 물리 모델 없음.

## 1. 원천 취득과 품질

[자료 장부](research-data/weather-source-and-generator-contract-v0.1-2026-12-03.json). 2026-12-03 공개 공식 HTML/metadata 및 방법 논문 소개 확인. KMA ASOS 파일셋/일자료/API·관측소 이력, NOAA GHCNd/일자료 API 및 서울 관측소의 공개 ID를 확인했다. 로컬에서 KMA 파일셋 listing, NOAA 2011~2020 일자료 API 및 readme 직접 GET 3회 모두 DNS 실패; 웹 도구의 별도 NOAA 2020-07 API 조회도 접근 불가. **실제 관측 원본 0건**. 과거 U182 공개 평균 요약과 혼동하지 않는다.

- KMA-ASOS [원천](https://data.kma.go.kr/data/grnd/selectAsosRltmList.do?pgmNo=36&tabNo=1): actual daily/other time resolution file-set listings and observation variables; direct local GET DNS blocked; no CSV obtained
- KMA-API [원천](https://www.data.go.kr/catalog/15059093/openapi.json): daily ASOS service metadata: free, KOGL type 1 plus third-party rights; service application/key route, no credentials used
- KMA-RIGHTS [원천](https://data.kma.go.kr/cmmn/static/staticPage.do?page=pageCr): check specific KOGL marking, attribution and other third-party restrictions; actual file/reuse/derived-data distribution not cleared
- KMA-STATIONS [원천](https://www.data.go.kr/data/15139439/openapi.do): station identifiers, relocation and environment history endpoint; original metadata dataset not obtained
- NOAA-GHCND [원천](https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily): international daily observations, source flags and revisions; day boundary varies across contributing sources; access migration notice
- NOAA-API [원천](https://www.ncei.noaa.gov/support/access-data-service-api-user-documentation): documented daily summaries GET parameters
- NOAA-SEOUL [원천](https://www.ncdc.noaa.gov/cdo-web/datasets/GHCND/stations/GHCND%3AKSM00047108/detail): public ordinary weather station identity verified; not a region classification or hazard model
- NOAA-DISTRIBUTION [원천](https://registry.opendata.aws/noaa-ghcn/): NODD distribution indicates CC0; NOAA international archive includes source-specific data. Do not generalize this marking across source routes; specific non-US and derived-data conditions still unresolved.
- RICHARDSON [원천](https://doi.org/10.1029/WR017i001p00182): first-order precipitation occurrence and multivariate conditional weather model; simplified comparison not implementation of full WGEN
- KNN [원천](https://doi.org/10.1029/1999WR900028): resample daily vectors conditioned on preceding state; current rank-neighbour candidate not exact published reproduction

정규화: station/source/판본/시각·관측일 경계·단위·QC/measurement/source flags, 결측·미량·실측 0 구분, 중복/누락·최저/최고 관계 검사. ASOS 일/시간 품질 플래그 차이, GHCNd 제공 원천의 UTC 또는 현지 일 경계 가능성, station 변경/동질성·실제 날짜 매핑은 별도. KMA KOGL 표시와 제3자 권리, NOAA 배포 경로별 표시 및 국제 관측 제공 조건을 확인해야 한다. 원본/보정된 실제 모델의 공개 배포 금지. 권리 허가/실제 제품 데이터 사용 가능성을 주장하지 않는다.

[공개 원천 최소 조회 probe](../experiments/u183-public-weather-source-probe.py) 작성: 공식 확인한 서울 관측소 ID의 2020년 한 해 TMAX/TMIN/PRCP JSON 1회만 조회, 2MiB cap/20초 timeout, 인증·반복·원본 보존/공개 없음. 수신 시 bytes/hash/일수·품질 플래그의 metadata만 출력, 오류 시 차단 상태 별도. 실제 local day/권리 승인 전에는 보정에 쓰지 않는다. 최초 기록은 source probe 미실행/CI 결과 미확인.

## 2. 비교 방식 H

| 방식 | 연구 구현 |
|---|---|
| independent | 월별 각 요소 독립 재표본, 음성 대조군 |
| joint_day | 동일 날짜의 5변수 벡터를 월별로 한 번에 표본 |
| block_7 | 같은 월, 계절 날짜 차이 15일 이내의 연속7일 벡터; 실제 연속 학습 구간만 |
| wet_dry_markov | 현재 월 및 이전 wet/dry에 맞는 실제 연속 학습 쌍에서 다음 벡터 재표본, 전이 확률을 경험적으로 구현 |
| conditional_knn | 현재 월의 실제 연속 쌍, 이전 일의 월별 표준화된 5축(평균기온, 일교차, log 강수, 습도, 바람), 거리 상위8개 rank-weighted 표본 |

Richardson형 wet/dry 상태전이 및 Rajagopalan/Lall의 조건부 다변량 재표본을 참고한 단순 모델이며 논문 전체 모형의 재현 아님. block 7일/k8/일별 양의 강수 기준 등은 합성 실험 선택이다. 실제 데이터의 trace/관측일·관측 부족/계절·공간 상관 및 길이/이웃수는 후속 실증. 권위 state는 method/seed/source binding/nextDay/previous vector/block cursor를 보존. 날짜별 purpose key, 순서/저장 복원 비교; 실제 U176 scheduler/달력·immutable exogenous manifest/rolling plan 통합은 P2-04. 단순 1일 값으로 시간대별 온도/강수/강설 지속·일조·건강을 추론하지 않음.

## 3. 합성 실험 결과

[실행 코드](../experiments/u183-weather-generator-comparison-study.mjs) · [결과](../experiments/u183-weather-generator-comparison-results.json). 격리 JS에서 실제 실행. 두 가상의 관측 계열 L0-A/B, 2011–2018 합성 학습(각 2,922일), 2019–2020 합성 평가(731일); 훈련과 평가 기간 분리. 5개 방식 × 2개 계열 × 8개 seed = 80개 시계열(58,480 생성 일값). **16/16 단언**. 각 방식에서 16개 생성 계열의 지표 오차(학습과 분리된 합성 holdout 기준), 두 계열 평균. 수치는 실제 한국 기상 통계나 생존 확률 아님.

| 방식 | 습윤 연속일 평균 오차 | 건조 연속일 평균 오차 | 강수 lag1 오차 | 기온 anomaly lag1 오차 | 강수·습도 상관 오차 | 월평균 기온 MAE(가상 °C) | 비유효 일값 |
|---|---:|---:|---:|---:|---:|---:|---:|
| independent | 1.8669 | 2.7079 | 0.4847 | 0.7562 | 0.5461 | 0.8054 | 114 |
| joint_day | 1.8773 | 2.663 | 0.4804 | 0.7325 | 0.0184 | 0.867 | 0 |
| block_7 | 0.5129 | 0.9396 | 0.0753 | 0.1075 | 0.016 | 0.9753 | 0 |
| wet_dry_markov | 0.3081 | 0.5472 | 0.0293 | 0.7179 | 0.0158 | 0.7934 | 0 |
| conditional_knn | 0.5334 | 0.4422 | 0.0324 | 0.091 | 0.0221 | 0.9604 | 0 |

오차는 작을수록 합성 holdout에 가깝다. 강수 occurrence의 양의 강수 기준은 synthetic only. 독립 추첨은 일 최고/최저 모순이 가능하며 날짜별 벡터를 함께 취한 후보는 유효 벡터를 보존. 평균기온/강수량만 맞는 것으로 연속성/변수 간 결합까지 맞는다고 판단하지 않는다. 각 생성 계열의 순차 vs 425일 후 JSON 분할 복원, 같은 seed, 날짜/윤일, 훈련 밖 자료·잘못된 값/변경된 source binding 거부, 연속 구간 참조 대조. 검증 범위는 실제 실행/수치 비교이지 제품 테스트/성능 측정 아님. 합성 fixture 구조에 유리한 알고리즘이 있을 수 있으므로 실제 관측 검증 전 우승 모델 결정 금지.

## 4. 인수 기준

일별 기상 벡터에 대한 joint/block/Markov/kNN 후보 유지. 실제 원본이 확보되면 관측소/연도별 held-out 평가 및 월별 분포·변수 간 상관·습윤/건조 spell·계절/연말 연결·극값의 차이를 검증. 시간대별 정보와 실제 지역 station binding, 장기 rolling plan/저장 복원은 후속. 세계관 특수 기후는 실제 평년값에 물리적 재난 모델을 덧씌우는 방식이 아님. 실제 값/발생 분포 및 지역 권리는 미정. P2-03 지역·생활권, P2-04 시간/환경 연결, P2-05 종료 감사. P1 R6 및 제품 개발 동결 유지. [종료 장부 v0.20](research-data/p1-research-closure-register-v0.20-2026-12-03.json). Native CI 구성 후 결과 미확인, 신규 브랜치/PR/이슈·제품 코드 없음.

**U184 후속:** [복합 기상·민간 물품169](169-compound-civil-weather-and-water-state-study.md) · [장부 v0.21](research-data/p1-research-closure-register-v0.21-2026-12-03.json). U182/U183 native JSON 일치, 실제 NOAA API timeout; 대체 mirror 조회 후보. 13/13 제한 복합 상태 audit 및 물품별 소비 binding 미지원 확인. 실제 오염/피해/건강 모델 아님.
