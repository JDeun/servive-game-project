# U194 결과 — 실제 기후 참조 시계열 및 강수 판정 민감도

2026-12-03 KST · 기준 main `bf3fb57f1c474574444eb4efdfce316947905fd5`. [준비 연구183](183-climate-analogue-series-and-generator-comparison-study.md) 후속. [Native CI #47057318075](https://github.com/JDeun/servive-game-project/actions/runs/47057318075), job 144083841722의 실제 로그. [집계 데이터](research-data/special-climate-empirical-results-v0.1-2026-12-03.json). P2-A~E 선행 및 P3 보류. **일반 현실 기후 비교로 한정하며 핵전쟁·재난의 물리적 결과나 특수 세계관의 실제 값·건강/물자 영향 모델 아님.**

## 1. 실제 자료 취득

NASA POWER Daily v2.10.5 MERRA2/POWER, UTC 2011–2020. 6개 근접 대표 격자 각각 HTTP200, 완전 일벡터3653, 총21,918일. 기존 U190 원천 검사 재사용, 단위 °C/mm/day/%/m/s, 결측/일자·중복·기본 범위 검사 통과. 관측소 직접 자료·전국 대표성 또는 실제 정확도 검증 아님. 응답별 hash/URL/metadata와 집계 보존, 원문 미보존/미공개. [출처 및 CC BY4.0](https://registry.opendata.aws/nasa-power/) — NASA Prediction of Worldwide Energy Resources (POWER), accessed 2026-12-03; actual game package and attribution review pending.

## 2. 자료의 차이

2011–2018 학습 자료의 일별 최저·최고 기온 중점 평균 및 월별 중점 연중 범위(일평균·실제 극값 아님). 강수는 1일 평균 보정 강수량이며 습도 평균은 재분석 변수. 2019–2020 holdout의 별도 집계 및 월별 5/95 분위수·평균 변수도 결과 JSON에 보존.

| 격자 참고 지역 | 일 극값 중점 평균 °C | 월평균 중점 범위 °C | 평균 강수 mm/day | 평균 RH % |
|---|---:|---:|---:|---:|
| Fairbanks | -2.01 | 33.61 | 1.51 | 85.6 |
| Utqiagvik | -8.13 | 22.70 | 0.92 | 93.9 |
| Yakutsk | -8.53 | 57.06 | 1.08 | 85.2 |
| Kuwait City | 26.37 | 23.42 | 0.11 | 44.6 |
| Alice Springs | 22.56 | 16.75 | 0.65 | 36.2 |
| Singapore Changi | 27.46 | 2.21 | 6.48 | 84.0 |

이 비교는 기후 특성 간 차이를 확인하는 근거이지 동일 지리의 현실 재난 기후를 계산한 것이 아니다. 앨리스스프링스는 남반구 달력 그대로, 관측소/위도/일장 및 지형·공간·자원·피해·시설의 상태를 한국으로 전이하지 않음.

## 3. 강수 판정 민감도

원본 U183 wet 판정은 `prcp>0`. 학습 자료의 비교용 0.2/1 mm/day 기준은 각 임계값 이상. 실제 기상특보/게임 피해/생리 또는 허용 안전 기준 아님.

| 격자 | >0 mm 강수일 비율 | ≥0.2 mm | ≥1 mm | >0 최장 연속 강수일 | ≥1 최장 연속 강수일 |
|---|---:|---:|---:|---:|---:|
| Fairbanks | 81.2% | 56.5% | 33.6% | 70 | 16 |
| Utqiagvik | 97.1% | 70.5% | 21.5% | 327 | 9 |
| Yakutsk | 90.5% | 55.2% | 21.6% | 187 | 10 |
| Kuwait City | 12.6% | 4.8% | 2.1% | 10 | 4 |
| Alice Springs | 19.5% | 13.4% | 8.6% | 23 | 10 |
| Singapore Changi | 91.8% | 83.8% | 70.2% | 691 | 77 |

미량 강수가 장기간 이어지는 재분석 변수의 특성은 단순 >0 판정으로 큰 차이를 만든다. 비/눈이나 강수 지속 시간·실제 피해를 판정한 것이 아님. 변수 명세와 trace 관측·일별 단위 의미를 검수하고, 동일 생성 결과에 여러 threshold를 적용해 holdout spell 및 분포를 비교해야 함. threshold 하나를 임의 제품 수치로 확정하지 않는다.

## 4. 기존 알고리즘 실제 검증

2,922일 train 및 731일 holdout, 6격자×2방식×4seed=48계열·35,088 생성일. 모든 생성 row 유효, 분할/JSON restore 일치. 아래는 각 격자의 seed별 metric 절대오차 평균을 다시 동일 가중 평균한 값. 1개 고정 평가 기간으로 신뢰구간/전국 정확도 아님.

| 방법 | 기온 anomaly lag1 오차 | 일간 anomaly 변화 오차 | 강수일 spell 평균 오차 | 월평균 중점 MAE |
|---|---:|---:|---:|---:|
| block_7 | 0.0912 | 0.3006 | 20.276 | 1.3851 |
| conditional_knn | 0.0541 | 0.0943 | 21.4304 | 1.5939 |

기온 연속성의 kNN 개선 가능성과 강수 연속성의 큰 오차를 함께 기록한다. 특히 미량 강수 포함 기준에서 싱가포르 격자의 wet spell 평균 절대오차가 크게 나타남. 최종 모델 채택·세계관 값 설정 아님. 시계열 phase/장기 연속성·threshold 및 분포에 대한 추가 검증과 관측 교차검증, 원천 권리 검수 필요.

## 5. 연구 상태

U194의 실제 참조 시계열 확보와 비교까지 완료, P2-D 부분 진전. P2-A 기상청 실제 원본 및 지역 검증, P2-B/C 국내 공간 원본/권리, P2-D 명시 창작 프로필 승인, P2-E 감사 미완료. 특수 세계관 활성화 없음. P3 보류. 신규 제품 코드·브랜치·PR·이슈 없음. [장부 v0.36](research-data/p1-research-closure-register-v0.36-2026-12-03.json).

**U195 후속:** [연구185](185-weather-spell-and-block-length-sensitivity-study.md) · [계약](research-data/weather-spell-comparison-contract-v0.1-2026-12-03.json). 4 block 길이+kNN, 두 기간/세 threshold 민감도. 합성 adapter 검증 완료, 실제 CI 미확인, 승인 및 P3 보류.
