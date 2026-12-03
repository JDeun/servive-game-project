# U190 — P2-A 실제 POWER 재분석 취득 확인 및 실증 비교 준비

2026-12-03 KST · 기준 main `e272cfb41048d39cdbe4b0b61a812b481aa0dd8f`. [U189 우선순위174](174-p2-data-rights-and-special-climate-priority-gates.md) 유지. P3 착수 보류, D18/D24/D25/D26/U21, 실제 지역/군사 위험·오염/건강 모델 없음. 실제 일반 기후 자료 검수만 수행. **재분석은 관측소 원자료가 아니다.**

## 1. 실제 취득 결과
[CI #47051972834](https://github.com/JDeun/servive-game-project/actions/runs/47051972834) job 144065886914 로그 실제 확인. HTTP 200, 299767 bytes, SHA-256 `fc60436d7ddc91e5f373f5aedaab8c1be410c158572a56381144f13fe479d755`, POWER Daily API v2.10.5, MERRA2/POWER, UTC. 2011~2020 3653일의 5요소 완전 벡터 3653, 인접쌍 3652, 기본 범위 오류 0. 원본은 당시 runner에서 실제 수신했고 보존/공개하지 않음. 관측소 품질/독립 검증·상업용 결합물 권리·모델 선정 미완료. [원천 및 검증 계약](research-data/p2-power-empirical-study-contract-v0.1-2026-12-03.json).

## 2. 취득 및 권리
- [NASA POWER AWS registry](https://registry.opendata.aws/nasa-power/): 이용·접근·다운로드 허용 및 프로젝트 인용, CC BY 4.0 표시 재확인. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): 출처/라이선스·변경 표시 등 적용. POWER 자체의 공개 이용 근거는 확인; 실제 배포용 파일/파생물의 source lineage, 출처표시와 전체 결합물 판정은 미완료. 제3자 로고/후원 또는 관측소 권리 일반화 없음.
- [ASOS 파일셋](https://data.kma.go.kr/data/grnd/selectAsosList.do?pgmNo=34)은 연단위 ZIP 제공 안내. [ASOS 일자료 API](https://www.data.go.kr/catalog/15059093/openapi.json)는 제3자 권리 포함/KOGL1. [ASOS 지점정보](https://www.data.go.kr/data/15139439/openapi.do) 이력과 주변환경 별도 제공. API 키/연간 ZIP 파일 미확보. 미승인 로그인/약관 수락/인증 우회 하지 않음. 실제 파일 경로 확인 및 필요시 사용자에게 파일 제공 요청.
- [POWER hourly API](https://power.larc.nasa.gov/docs/services/api/temporal/hourly/)는 UTC 및 15도 경도대 LST를 구분. 한국 KST는 UTC+09:00. [processing](https://power.larc.nasa.gov/docs/methodology/data/processing/)의 일별 처리 설명과 반환 header를 구별. UTC 일자료 그대로 KST 날짜에 사용 불가. 시간별 예시는 PRECTOT, 일자료 PRECTOTCORR와 동일한 보정량/의미라는 가정 금지.

## 3. 실증 비교
[취득/검수](../experiments/u190-power-reanalysis-input.py)와 [기존 알고리즘 직접 재사용](../experiments/u190-power-weather-empirical-comparison.mjs) 작성. 중부·남부 공개 대표 격자(실제 사용자 위치 아님), 2011~2020 UTC 자료 각각 1요청. 기존 U183 actual pinned fit/init/advance/metrics 함수 사용, 2011~2018 학습, 2019~2020 holdout, 5방식/4 seed씩 최대40계열·29,240일분. 일별 실제 값의 엄격한 날짜/단위/결측/범위/중복 검수. 합성 selftest는 20계열 14620일에서 기존 함수 및 분할 복원 검사 통과(격리 JS, native/실제 자료 적합 결과가 아님). 실제 데이터가 모두 들어오면 관측소 검증 전의 UTC 재분석 기반 비교를 보고. 모델 우승/확정 없음.
별도 2019-12-31~2020-01-02 UTC 72시간 pilot. 2020-01-01/02 KST 날짜별 24시간 레이블의 coverage만 검증; 시간 레이블의 구간 의미 및 일별 보정 강수와 일치성은 별개. 실제 KST daily training set 생성 및 시간별 생성 알고리즘 선정 없음. 3회 제한 요청(45s, 4MiB), 실패 분리 기록, 임시 파일은 job 내 제거, 원본 로그/배포/artifact 없음. [CI workflow](../.github/workflows/p2-power-empirical-comparison.yml) 준비, **이 커밋 시 실행 미확인**.

## 4. 다음 게이트
기상청 관측소 일자료와 품질/지점 이력·원천 권리 확보, POWER 실제 통계 비교 및 KST day semantics, 별도 실제 지역 P2-B/P2-C, 특수 기후 P2-D 및 최종 P2-E. P2-A는 부분 진전, 완료 아님. 신규 세계관/제품 코드/의존성/브랜치/PR/이슈 없음. [장부 v0.27](research-data/p1-research-closure-register-v0.27-2026-12-03.json).

**실제 U190 결과:** [연구176](176-power-empirical-comparison-results-and-hourly-schema-gap.md) · [집계 장부](research-data/p2-power-empirical-results-v0.1-2026-12-03.json). 실제 UTC 2격자 7306일, 40계열·29240 생성일, 복원 일치. Hourly PRECTOT schema 미확인, KMA 및 P2 게이트 보류.
