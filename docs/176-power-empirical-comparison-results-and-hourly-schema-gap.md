# U190 결과 — POWER 실제 재분석 실증 비교 및 시간자료 schema 공백

2026-12-03 KST · 기준 main `c3688e7109dd72464826ed3435b64e2f14b3752f`. [준비 연구175](175-power-actual-reanalysis-and-empirical-comparison-study.md) 후속. 사용자 P2 선행 완료 게이트 유지. [CI #47052614067](https://github.com/JDeun/servive-game-project/actions/runs/47052614067) job 144068027046, 성공 상태와 실제 로그 확인. [전체 집계 결과](research-data/p2-power-empirical-results-v0.1-2026-12-03.json). 제품/실제 기상 예보/관측소 동등성/군사 위험/의학적 모델 아님.

## 1. 실제 취득

두 공개 대표 격자의 2011~2020 UTC 일별 재분석 각각 HTTP200, 완전 벡터3653/3653, 총7306개 일값. POWER Daily v2.10.5, MERRA2/POWER, °C, mm/day, %, m/s. 중앙 자료의 이전 U189 hash와 이번 hash가 달라 동일 bytes로 주장하지 않음. 응답 전체 hash 차이의 원인은 원본 미보존 상태에서 판정 불가. 원본은 job 임시 경로만 사용, 공개/재배포 없음. 두 지점의 실제 station observation이나 전국 대표성을 의미하지 않음.

## 2. 실제 비교

기존 U183 고정 함수 fit/init/advance/metrics. 각 2922일 학습(2011–2018), 731일 holdout(2019–2020), 2격자×5방식×4seed = 40계열·29,240 생성일. 두 site의 seed별 절대오차 평균을 다시 동일 가중 평균한 표.

| 방식 | 습윤 spell 평균 오차(일) | 기온 anomaly lag1 오차 | 강수·습도 상관 오차 | 월평균 기온 MAE(°C) | 비유효 생성일 |
|---|---:|---:|---:|---:|---:|
| independent | 1.5428 | 0.7127 | 0.2893 | 1.0472 | 231 |
| joint_day | 1.4632 | 0.7002 | 0.0269 | 1.1222 | 0 |
| block_7 | 0.4308 | 0.0534 | 0.0305 | 1.159 | 0 |
| wet_dry_markov | 0.3547 | 0.7025 | 0.0268 | 1.0993 | 0 |
| conditional_knn | 0.5178 | 0.0524 | 0.0305 | 1.2157 | 0 |

모든 40계열 분할 진행/JSON 복원 일치. 독립 추첨은 Tmin>Tmax 등 비유효 231일; 다른 4방식 0일. Block Bootstrap과 k-NN은 이번 두 grid의 기온 시간 연속성을 더 잘 보존. wet/dry Markov는 강수 연속성은 양호하나 기온 anomaly 연속성이 부족. 강수 >0 기준은 원본 baseline이며 trace/미량 강수 민감도 미검증. 지표 간 trade-off 및 실제 station/다른 holdout/계절·분포·공간 의존성 평가 필요. 기준 block_7과 kNN 후보 유지, 최종 모델 선택 아님.

## 3. 시간별 자료 실패

같은 job의 시간별 pilot은 `KeyError: PRECTOT`로 schema_unverified. [공식 Hourly API](https://power.larc.nasa.gov/docs/services/api/temporal/hourly/) 예시는 PRECTOT를 포함하나 실제 코드의 parameter key 검수 단계에서 실패했다. 이전 handler는 실패 전에 수신 metadata를 출력하지 않았으므로 실제 반환 키와 HTTP/hash/units를 재구성하지 않는다. [기상 원천 설명](https://power.larc.nasa.gov/docs/methodology/data/sources_meteorology/)은 관측 보정 강수와 모델 강수를 구별한다. 임의 alias/결측0 처리 금지. 다음은 단일 한정 응답의 실제 parameter 이름/단위/시각 header 확인, 정확한 의미가 확인된 hourly source의 24시간 KST 그룹 검사 및 장기 자료. UTC 일별 자료에 +9시간 이동만으로 KST 극값·강수량을 복원할 수 없다.

## 4. P2 상태

P2-A 실제 재분석 비교 부분 완료. 독립 ASOS 관측, 관측소 이력/기간·결측 QC·권리, KST hour source 및 다기간 비교 필요. P2-B/C 실제 지리 원천/결합·권리, P2-D 특수 기후 입력 승인, P2-E 감사 미결. P3 보류. 신규 제품 코드·외부 의존성·브랜치·PR·이슈 없음. [장부 v0.28](research-data/p1-research-closure-register-v0.28-2026-12-03.json).

**U191 후속:** [시간별·관측소 원천177](177-power-hourly-schema-and-station-observation-readiness-study.md) · [승인 계약](research-data/p2-hourly-station-admission-contract-v0.1-2026-12-03.json). PRECTOT/명시 PRECTOTCORR 및 NOAA public station metadata probe 준비. KMA API 인증 및 실제 원본/권리 보류.
