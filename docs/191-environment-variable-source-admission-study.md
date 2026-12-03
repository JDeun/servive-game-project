# U199 — 환경 추가 변수 실제 원천 인수 및 관측 비교 준비

2026-12-03 KST · 기준 main `186ad4773e932b104e08bd269065ff1c01170ec3`. [U198 지면/빛/실내190](190-surface-light-and-indoor-environment-state-study.md), [U197 창작 profile189](189-authored-special-climate-profile-study.md), [U196 일반 기상188](188-weather-external-period-results-and-reference-selection.md). 일반 기상 알고리즘 재최적화 및 새 세계관 없음. **일반 현실 기후 원천의 제한 인수 검사, 실제 재난 기후·위해/의학·특정 건물/도로의 위험 판정 아님.** P2-A/B/C/D/E 선행, P3 보류.

## 1. 공식 메타데이터 재검수와 직접 접근

- [POWER HY](https://power.larc.nasa.gov/docs/methodology/data/sources_hydrology/): 일별 TS, 일사, GWETTOP(습윤분율), SFMC(체적수분) 후보. 두 수분 변수 동치 아님. daily HY 에너지 단위 MJ/m²/day; RE와 무음 통합 금지. 시간자료에 soil wetness 제공되지 않음. MERRA-2·CERES 등 변수별 source/격자/시간 및 SMAP/IMERG 제품 구별. [Daily API](https://power.larc.nasa.gov/docs/services/api/temporal/daily/) UTC/LST 및 20변수 제한 확인. [POWER registry](https://registry.opendata.aws/nasa-power/) CC BY4.0/인용 요청.
- [GHCND NODD](https://registry.opendata.aws/noaa-ghcn/) CC0와 출처 표시 요청; 원본 변형/비제휴 표기. [NOAA prefix 안내](https://github.com/NOAA-Big-Data-Program/nodd-data-docs/blob/main/GHCN-D/Readme.md), [CSV 스키마](https://github.com/awslabs/open-data-docs/blob/main/docs/noaa/noaa-ghcn/README.md)로 8열, SNOW/SNWD mm(길이), PRCP 0.1mm, TMIN/TMAX 0.1°C. SNOW와 SWE 구별. 측정/품질/원천/관측시각 플래그 보존. 원천 lineage 검수 필요.
- [ERA5-Land 전체](https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land?tab=download)와 [지점 시간자료](https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land-timeseries?tab=overview) 구분. 전체 SWE/밀도/융설 포함, 지점 subset은 적설 깊이/강설·일사 de-accumulated 등만 확인. CC BY 조건 및 CDS 로그인/동의 필요; 미수행. [KMA RWIS](https://www.data.go.kr/data/15159045/openapi.do) 공식 목록 366 고속도로 지점, 14요소/실시간/무료/이용제한 없음 표시. 원본/과거 자료·코드/QC/실제 제품 권리 미검수.
- 웹 원천 접근에서 서울 일반 대표격자 2020-01-01~07 HY 5변수 및 Fairbanks NOAA daily-summaries 같은 기간 SNOW/SNWD 두 직접 API URL은 retrieval 불가. 원천 자체 장애나 관측 누락의 증거가 아니다. 별도 hosted probe 준비.

## 2. 동결된 실제 취득 설계

[계약](research-data/environment-variable-source-admission-contract-v0.1-2026-12-03.json) · [probe](../experiments/u199-environment-source-intake.py) · [workflow](../.github/workflows/p2-environment-source-intake.yml). 공개 자료 8 요청 상한, 요청당 30초/4MiB, 압축 해제 32MiB, 무재시도, 원문 공개/저장 없음. 정확한 URL·HTTP/byte·SHA256·header/units/geometry·coverage만 로그. Python fixture selftest를 workflow 첫 단계에서 실행, 이번 작성 시 Native 결과 미확인.

| 경로 | 대상 | 목적 |
|---|---|---|
| HY daily | 국내 중앙 격자 및 U197 기준 Utqiagvik/Kuwait/Singapore 4곳, 2020 UTC 366일씩 | T2M/TS/일사/GWETTOP/SFMC 동시 값·단위·결측·연속성 검사 |
| HY hourly | 국내 중앙 격자 2019-12-31~2020-01-02 UTC 72시간 | T2M/TS/일사, KST 2일 label 완전성; 일중 분포 보정 아님 |
| NODD station gzip | KSM00047108, USW00026411, USW00027502 각 2011~2020 3653 station-day labels | SNOW/SNWD/TMIN/TMAX/PRCP 엄격 coverage, 인접 적설 깊이 및 상태 변화 관측 |

관측 자료를 기후 모델에 fit하지 않는다. HY 명세·응답 단위가 사전 목록과 다르면 원본 단위 기록, 해당 변수 승인 보류. 서로 다른 source grid/상품 및 분해능/일 경계를 동일한 관측으로 병합하지 않는다. HY daily의 동시 label은 독립 관측 일치가 아니다. NOAA trace(T)는 별도 계수, 수치 0이나 no snow 처리 금지; 다일·추정 zero 및 QC flag 제외; obs time 및 source 별도 계수. 적설 깊이 감소를 곧바로 융설로 분류하지 않으며 SNOW/SNWD와 SWE 간 고정 변환 없음. 실제 도로, 시설·실내, 식수, 건강·자원/통행 결과 없음.

## 3. 현재 진행 범위

원천 API/미러 직접 접속은 제한되어 hosted 검사로 분리. **이 커밋에는 실제 새 관측 자료 및 HY 응답 결과가 없으며 실행 성공을 주장하지 않는다.** 다음은 workflow 로그의 실제 JSON을 검수하고 원천·필드별 결과를 기록, 실패는 실패대로 남김. ERA5/RWIS 공식 자료 원본 미취득·권리 및 독립 관측 정렬/실내 계수 검증 미완료. 새 세계관·해금/기후 오프셋/기상 모델/제품 코드 변경 없음. P2-D는 입력 검증 중, P2-A/B/C/E 및 P1 R6 보류, P3 금지. [장부 v0.43](research-data/p1-research-closure-register-v0.43-2026-12-03.json).
