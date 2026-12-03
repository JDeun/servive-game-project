# U194 — 극한 일반 기후의 실제 참조 시계열 비교

2026-12-03 KST · 기준 main `7cc812a13a9b66058b8223b588825e1111eb1a5d`. [U188 참고군173](173-special-climate-analogues-and-p2-handoff-audit.md), [U190 비교176](176-power-empirical-comparison-results-and-hourly-schema-gap.md), [U193 원본 차단182](182-adm2-count-discrepancy-and-official-file-blockers.md). **실제 일반 기후의 비교 연구이지 핵전쟁·재난의 물리적 기후변화나 군사적 위험·피해 모델이 아님.** 특수 세계관 수치·효과·활성화 없음. P2-A~E 선행/P3 보류 유지.

## 1. 저장소 반영 감사

기준 main의 recursive tree는 truncated=false. 번호 있는 docs markdown 175개, experiments 하위 blob 158개. U182~U193 문서/장부/실험 및 결과가 main에 존재. open PR 0. 다른 두 브랜치 prototype/playable-v0.1은 main 대비 ahead 0/behind 268, research/u97-action-outcomes ahead 0/behind 63. 미병합 고유 commit 없음. 기존 브랜치 참조는 보존했다. 모든 과거 대화의 의미 전수 감사 또는 원시 자료의 완전 보존 아님. 각 연구의 성공/실패·원본/권리 미해결 상태는 해당 장부 유지.

## 2. 실제 자료

[기존 6지점 참고](research-data/special-climate-analogue-register-v0.1-2026-12-03.json)를 6개 근접 대표 격자 조회 후보로 연결. [NASA POWER registry](https://registry.opendata.aws/nasa-power/) CC BY4.0 및 인용 요청 재확인. [Daily API](https://power.larc.nasa.gov/docs/services/api/temporal/daily/)의 일자료, [meteorology](https://power.larc.nasa.gov/docs/methodology/data/sources_meteorology/) MERRA-2/GEOS-IT. 실제 해당 좌표의 관측소 원본으로 간주하지 않음. 요청은 2011–2020 UTC, 기존 국내 비교와 같은 5변수, 6개 grid별 1회(45초/4MiB), 무재시도. U190의 엄격한 날짜·단위·중복·결측·범위 검사 직접 재사용. 원본은 job 임시 파일, raw 출력/공개/artifact 없음. UTC와 지역 표준시 구별, 남반구 계절 위치 자동 전이 금지.

| 참조 | 종류 | 역할 |
|---|---|---|
| Fairbanks | cold_continental | 기존 CL-FAI 부근의 공개 일반 기후 격자 후보 |
| Utqiagvik | arctic_coastal | 기존 CL-UTQ 부근의 공개 일반 기후 격자 후보 |
| Yakutsk | cold_continental | 기존 CL-YAK 부근의 공개 일반 기후 격자 후보 |
| Kuwait City | hot_arid | 기존 CL-KWT 부근의 공개 일반 기후 격자 후보 |
| Alice Springs | hot_arid | 기존 CL-ASP 부근의 공개 일반 기후 격자 후보 |
| Singapore Changi | hot_humid | 기존 CL-SIN 부근의 공개 일반 기후 격자 후보 |

## 3. 실험

[입력 코드](../experiments/u194-climate-analogue-input.py), [비교 코드](../experiments/u194-climate-analogue-comparison.mjs), [구조화 계약](research-data/special-climate-empirical-contract-v0.1-2026-12-03.json). U183 고정 함수 `fit/init/advance/metrics`와 U190 원천 adapter의 Git blob pin 대조. 2011–2018 train, 2019–2020 holdout, block_7/conditional_knn 4 seed씩, 최대48계열/35,088 생성일. 월별 일최저/일최고 평균, 일별 최저/최고의 중점(일평균 아님) 분위수, 강수·습도·바람, 연중 월평균 중점 범위. 강수 판정 >0 / >=0.2 / >=1 mm/day의 빈도·최장 연속일을 비교(게임 경보·건강 임계값 아님). 기존 생성기와 평가 기간 분리, 시간 연속성, 강수-습도 관계, 저장 분할 일치 및 유효 row. 합성 adapter 8계열/5,848일 격리 JS 통과. Native 실제 자료 비교는 새 CI에서 검증 예정이며 **커밋 시 실제 결과 미확인**.

## 4. 판정 경계

기후 유사 자료는 일반 기후 작성 참고. 원천의 월별 계절·일장/위도·시설·물자·인구·지형을 국내에 복제하지 않는다. 물 부족이나 전력 중단, 질병·위험·실제 특수 기후 결과를 기후 통계에서 자동 추론하지 않는다. P2-D의 실제 수치·공식 원본 자료·관측 비교 및 세계관별 저작 승인 미완료. P2-A/B/C의 국내 원본 파일과 실제 권리 게이트, P2-E 보류. P3 신규 연구 금지. 신규 브랜치/PR/이슈·제품 코드 변경 없음. [장부 v0.35](research-data/p1-research-closure-register-v0.35-2026-12-03.json).

**U194 실제 결과:** [연구184](184-climate-analogue-empirical-results-and-threshold-audit.md), [집계](research-data/special-climate-empirical-results-v0.1-2026-12-03.json). 6개 grid 21,918일, 48계열/35,088일, invalid 0/분할 복원 일치. 강수 threshold 민감도와 spell 오차, 특수 profile 및 실제 입력 권리/관측 검증 미완료.
