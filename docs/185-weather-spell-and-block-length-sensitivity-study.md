# U195 — 일반 기상 강수 연속성 및 블록 길이 민감도 검증

2026-12-03 KST · 기준 main `3c35caff64ab835cae6063f98592636762bb6805`. [U194 결과184](184-climate-analogue-empirical-results-and-threshold-audit.md) 후속, 사용자 지정 P2-A~E 선행 및 P3 보류. **일반 기상 참조 시계열 통계만 연구하며 실제 재난의 기후·군사적 위험·피해·인체 모델, 특수 세계관의 수치/활성화 없음.**

## 1. 근거 및 새 비교
[Climpact ET-SCI/ETCCDI 지표](https://climpact.app/help/indices/)와 [정의 안내](https://climpact.app/help/about-the-indices/)의 강수일 1mm 이상, CDD/CWD 참조. 이번 통계는 고정 2년 window에서 잘린 연속일 평균/최대/분위수로 정확한 연간 CDD/CWD 구현이 아니다. 기준 >0/≥0.2/≥1mm는 동일 기상 벡터에 대한 통계 비교용이며 실제 강수량을 수정하지 않고 건강/특보/작업 기준으로 사용하지 않는다. [weather-regime based block resampling](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2018wr024446) §3.2.1은 기상 regime/계절 창/이전 강수 상태 기반의 다변량 연속 표본을 설명. 이 논문 전체 모델의 재현이나 실제 위해 예측이 아니라 기존 고정 block 길이 민감도에 대한 제한 비교.

## 2. 재현 계약
[JSON](research-data/weather-spell-comparison-contract-v0.1-2026-12-03.json) · [코드](../experiments/u195-weather-spell-block-comparison.mjs) · [CI](../.github/workflows/p2-weather-spell-block-comparison.yml). 기존 U194 fetcher 및 U183 generator blob pin. 일반 기후 6 grid의 2011–2020 UTC 재조회, 원천 hash와 별도 normalized row signature. 동일 기간/원천이라도 raw byte/data 변경 가능하며 U194 원문 보존 아님. 2011–16→2017–18 및 2011–18→2019–20의 두 chronological folds. 두 평가 기간 모두 이미 U194에서 학습/평가에 사용된 기간이므로 독립적인 새 검증이라고 부르지 않는다. 고정 7/14/28/56일 block 및 기존 conditional kNN 4 seed씩, 최대240계열/175,320일. U183의 fit·advance의 길이와 binding·split만 명시 변경, 7일 및 kNN 기준 F19는 기존과 동일. 모든 변수의 일별 벡터 보존. 같은 15일 seasonal start window는 유지하되 긴 블록의 계절성 손실을 평가한다. 고정 seed를 기준으로 분할 복원·길이 binding 거부·유효 벡터 검사. 통계: threshold별 연속일 평균/최장/p95 및 lag1/7/14, 기온 anomaly·월평균 극값 중점·강수 p95/p99·강수 RH 상관. 빈 class의 평균/분위수 및 상수 상관은 null, 오차에서 defined pair 분모 기록; 없던 spell의 최대 길이만0. 평균은 site/fold 평균 동일 가중이며 통계적 독립성을 주장하지 않음. 원본 row는 CI 임시 파일만, 로그/저장소/artifact에 원자료 없음. 합성 adapter 7/7 명명 검사, 40계열/29220 생성일 격리 JS 통과. 실제 Native 결과는 커밋 시 미확인.

## 3. 종료 경계
실증 결과에서 후보의 장단점 및 remaining gaps 평가. 특수 기후 입력의 명시적 저작 및 관측 원천/권리 검수는 별도. 실제 KMA, 국내 GIS 원본 및 combined distribution, P2-E 및 P1 R6 미결. P3 보류, 신규 제품 코드·외부 의존성·브랜치·PR·이슈 없음. [장부 v0.37](research-data/p1-research-closure-register-v0.37-2026-12-03.json).

**U195 실제 결과:** [연구186](186-weather-spell-block-comparison-results-and-selection-boundary.md) · [결과](research-data/weather-spell-comparison-results-v0.1-2026-12-03.json). 6격자×2기간 240계열/175,320일, 7/7, 비유효0/복원일치. 1mm 비교 기준 및 14일 잠정 후보, 외부 기간/독립 관측과 특수 기후 값 승인 및 P2 데이터/권리 게이트 미결.
