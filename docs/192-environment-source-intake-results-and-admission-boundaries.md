# U199 결과 — 실제 환경 원천의 확보·단위/관측 경계

2026-12-03 KST · 기준 main `2bbab1c47be4b31f3c3078943084482f75a2b215`. [계획191](191-environment-variable-source-admission-study.md), [환경190](190-surface-light-and-indoor-environment-state-study.md), [고정 profile189](189-authored-special-climate-profile-study.md). [Native CI #47062875203](https://github.com/JDeun/servive-game-project/actions/runs/47062875203) job 144102446589 성공 로그 실제 확인. [실제 JSON 결과](research-data/environment-variable-source-admission-results-v0.1-2026-12-03.json). **일반 기후 원천의 제한 수집/coverage 확인; 특수 기후 값/환경 모델의 실증·실제 위해 지도/건강/제품 승인 아님.** 일반 기상 모델 비교 종료 유지.

## 1. 실제 취득과 증거

8/8 HTTP200, parser fixture selftest passed. NASA POWER daily 네 격자 2020 UTC 각 366일(총 1464 label), hourly 한 격자 72 UTC hour, NOAA NODD 세 실제 station archive 2011–2020(각 3653 station-day label). source URL/응답 SHA256·bytes·API/header/source/units/geometry·플래그 집계 보존. 원문 미보존/공개 없음. 성공한 CI는 원천 전체 승인/독립 검증을 뜻하지 않음. [POWER CC BY4.0](https://registry.opendata.aws/nasa-power/), [NODD CC0](https://registry.opendata.aws/noaa-ghcn/) 및 각각 인용 요청; actual package/source lineage 검수 필요.

## 2. HY daily 실제 결과

MERRA2/SYN1DEG header, API v2.10.5. T2M/TS/ALLSKY_SFC_SW_DWN/GWETTOP 네 필드가 각각 전 날짜(4×366) 유효/누락·초과 key 없음. 따라서 네 필드 교집합은 1464 label(별도 4변수 생성 실행은 아님). 아래 평균은 marginal 요약이며 일중 분포·상관관계 아님.

| 격자 | 요청일 | TS 평균 °C | 일사 평균 MJ/m²/day | GWETTOP 평균 분율 | SFMC 유효일 | 5필드 동시 유효 |
|---|---:|---:|---:|---:|---:|---:|
| KR-CENTRAL-GRID | 366 | 12.31 | 13.78 | 0.774 | 0 | 0 |
| CL-UTQ-grid | 366 | -8.24 | 8.05 | 0.950 | 0 | 0 |
| CL-KWT-grid | 366 | 26.99 | 19.51 | 0.171 | 0 | 0 |
| CL-SIN-grid | 366 | 27.64 | 16.64 | 0.813 | 0 | 0 |

SFMC 반환 표기 `m3 m-3`은 사전 allowlist에 없었고, 단위와 별도로 네 지점의 모든 값(1464)이 sentinel_or_invalid로 집계. 현재 parser가 sentinel/invalid type/range를 하나로 묶으므로 어떤 원인인지 단정하지 않는다. **SFMC 누락을 GWETTOP으로 대체하지 않음.** HY metadata의 volumetric soil moisture와 wetness 분율은 서로 다름. actual unit normalization 및 원자료 최소 probe에서 원인 분리, 동일한 자료 반복 요청 금지. NASA POWER 격자 TS는 실제 노면/실내 온도 아님. 실제 source native resolution/시간 정의 검수.

## 3. HY hourly 실제 결과와 단위 반례

72/72 T2M 및 TS 각각 유효. 일사 `W m-2` 실제 반환, 72/72 numeric valid in range이지만 사전 허용 표기(W/m^2, W/m2) 불일치로 후보 인정 0. SI 차원은 동일하나 strict run 그대로 0 joint/0 complete KST days. 반환 표기 및 시간평균/구간을 검토하고 명시적 단위 정규화와 제한 재검증 전에는 승인 수치로 변경하지 않는다. daily MJ/m²/day와 hourly W/m²를 무음 비교/합산하지 않는다. KST 시간 label 교차 및 구간 의미는 별도. P2-A 공식 KMA 검증 미완료.

## 4. NOAA 실제 적설/강설 coverage

8열 station mirror 정상 파싱. 엄격 후보는 blank measurement/quality flag, nonmissing source/valid numeric. 관측시각 결측 별도; station-day label, not UTC/KST. SNOW/SNWD는 길이 mm, PRCP는 0.1mm liquid equivalent. 원천 history·source flags와 관측 구간 확인 전 단위/시각 승인 없음.

| 관측소 | SNOW 후보일 | SNWD 후보일 | 5변수 동시 후보일 | 인접 5변수 쌍 | 인접 적설깊이 쌍 |
|---|---:|---:|---:|---:|---:|
| KSM00047108 | 0 | 129 | 0 (0.0%) | 0 | 110 |
| USW00026411 | 3193 | 3531 | 2698 (73.9%) | 2122 | 3503 |
| USW00027502 | 2321 | 2763 | 1640 (44.9%) | 1094 | 2706 |

- 서울 SNOW record 자체 0, SNWD 129 후보 모두 positive 및 obs time blank, zero 기록 0. 110 인접 깊이 쌍 모두 positive→positive. 결측을 무강설/무적설로 간주하거나 연속 시즌을 주장할 수 없다.
- Fairbanks SNOW 3193 후보 모두 obs time blank, SNWD 3531 중 1888 obs time blank. depth 3503쌍, positive→positive 1794/positive→zero 5/zero→positive 9/zero→zero 1695. PRCP trace 788, SNOW 460, SNWD 122 별도 제외.
- Utqiagvik SNOW 2321 및 SNWD 2763 후보 모두 obs time blank; depth 2706쌍, positive→positive 1865/positive→zero 2/zero→positive 2/zero→zero 837. PRCP trace 1341, SNOW 872, SNWD 157 별도 제외. SNWD 731일 no record, 2020년 5변수 joint 0. source/date coverage 검수 필요; 2020 HY와 joint 관측 일치로 사용 금지.
- 전체 4338 strict five-field candidate dates, 3216 adjacent joint pairs, 6319 adjacent depth pairs. 기존 관측 누락/flag/time/source 변화 때문에 representativeness/독립 정확도·실제 융설률은 검증하지 않음. 깊이 감소에는 융설 외 여러 요인, SWE를 생성하지 않는다.

## 5. 결함/다음 조치

U199 계약에는 summary correlation이 언급되어 있으나 현재 코드/로그는 marginal summary 및 joint coverage만 계산. 실제 상관관계 미계산. 다음에 필요한 변수의 동일 날짜/구간과 native source, unit/quality/time/flags를 확정한 후 적절한 동시 기록에서만 분석. 특히 SFMC invalid/sentinel 원인 분리 및 hourly solar unit normalization을 최소 요청/고정 fixture로 확인하고, 독립 관측 station metadata/시간 정의 검수. ERA5-Land full/point 구분, KMA RWIS/KMA 공식 원본·과거 자료/권리 및 실내 관측은 여전히 미취득. U197 특수 기후 설정값 수정/승인 없음. P2-A/D 부분 진전, P2-B/C/E와 P1 R6 보류. P3 신규 연구 금지, 제품 동결. [장부 v0.44](research-data/p1-research-closure-register-v0.44-2026-12-03.json).

**U200 연구 범위 정정 (2026-12-03):** [생존 중심 환경 연구193](193-survival-first-environment-scope-correction.md) · [축소 게이트 v0.2](research-data/p2-data-rights-and-special-climate-gates-v0.2-2026-12-03.json) · [장부 v0.45](research-data/p1-research-closure-register-v0.45-2026-12-03.json). 기상예측 수준의 추가 자료·물리 보정 작업은 중지하고 최소 배경 환경 계약으로 축소 권고. 과거 검증/미해결 기록은 보존, P2-A/D 세부 축소 승인 미결, P2-B/C와 P2-E/P3 보류 유지.
