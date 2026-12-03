# U191 결과 — 시간별 강수 스키마 해결 및 서울 관측 자료 제한 비교

2026-12-03 KST · 기준 main `b29120cb6eca96a35a8865c2a85a974ef5b14206`. [준비 연구177](177-power-hourly-schema-and-station-observation-readiness-study.md) 후속. [CI #47053712991](https://github.com/JDeun/servive-game-project/actions/runs/47053712991) job 144071749430의 완료 성공과 실제 JSON 로그 확인. [집계 증거](research-data/p2-hourly-station-admission-results-v0.1-2026-12-03.json). P2 우선 완료/P3 보류. 실제 민간 기상 자료 검수이며 재난/위험/군사/의료 모델 및 제품 코드 변경 없음.

## 1. 실제 오류 원인과 KST pilot
| 요청 | HTTP | 반환 강수 변수 | 판정 |
|---|---|---|---|
| PRECTOT | 200 | PRECTOTCORR (Precipitation Corrected, mm/hour) | 요청 필드 불일치, 거부 |
| PRECTOTCORR | 200 | PRECTOTCORR | 72시간 완전 벡터, 두 KST일 검증 통과 |

두 요청 모두 POWER Hourly API v2.10.5, MERRA2/POWER, UTC, 2019-12-31~2020-01-02. 실제 header, field, unit, hash 기록. 원래 요청과 명시적 보정 요청의 응답 bytes/hash는 다르며 같다고 주장하지 않는다. 이번 API 응답의 동작을 모든 시기/커뮤니티에 일반화하지 않음. 원래 PRECTOT의 암묵적 alias 허용 대신 명시 PRECTOTCORR 및 반환 unit/keys 검수로 해결. [Hourly API](https://power.larc.nasa.gov/docs/services/api/temporal/hourly/) 및 [시간 표기 FAQ](https://power.larc.nasa.gov/docs/faqs/other/) 기반 UTC 시작 시각+9h, 2020-01-01 및 01-02 각각 24개. 시간평균 기온의 min/max, 시간별 강수율 적분 합, 평균 습도·풍속의 유효성 확인. 실제 일별 순간 극값·장기 KST 학습 데이터의 동등성 및 제품 승인 미완료. Native Python parser selftest 및 hosted 실제 요청 4회 확인. 원자료 미보존/미공개.

## 2. 실제 NOAA 관측 자료
[NOAA ISD NODD](https://registry.opendata.aws/noaa-isd/)의 익명 CSV 경로에서 2020/471080 prefix 목록 1회, unique key `2020/47108099999.csv` 확인 후 실제 CSV 1회 취득. HTTP200, 1005174 bytes, SHA-256 `4d54f116ced6189519b0cd514e9ad167956324ddfeb0e56d15957e6b3f0293af`. NAME SEOUL CITY, KS, 반환 station ID 일치, coordinate/elevation tuple 1개. Station history 및 독립 KMA ASOS ID/이전 이력의 대조는 미완료.

| 항목 | 실제 결과 |
|---|---:|
| 2020 관측 report | 2,919 |
| 잠정 정시 온도 후보 | 2,919 |
| 명목 전체 2020년 시간 | 8,784 |
| 잠정 coverage | 33.23% |
| 상충 중복 후보 | 0 |
| 온도 flag 1 | 2,919 |
| 이슬점 flag 1 / 2 / 9 | 2,916 / 2 / 1 |
| 강수 보고 기간 코드 06/12/24 | 282 / 313 / 180 |

온도 후보는 기존 코드의 보수적 1/5 flag, non-sentinel, 정확한 정시, 상충 중복 제외 필터를 통과한 수. 관측소 이력·시간 의미·품질정책은 추가 검수 대상. 강수의 보고 기간은 시간 간격이 동일하다는 뜻이 아니며 기간 중첩과 결측을 고려하지 않은 합산을 하지 않는다. 하루 전체 24시간 자료 또는 KMA 공식 원천이라고 부르지 않는다. 실제 NOAA 공개 이용 근거와 가공/귀속/비후원 요구는 확보, 개별 국제 제공 원천 및 제품 배포 검수 별도.

## 3. 제한적 온도 대조
POWER hourly mean과 NOAA station exact UTC label이 겹친 16개 표본의 절대오차 평균 **1.2369°C**, 평균 부호 오차(POWER-ISD) 0.0081°C. 일치 레이블이 같은 관측 시간 구간임을 증명하지 않는다. 2020년 전체 성능, 기온 외 변수, 시간 평균과 순간 관측의 동등성, 지역 대표성 또는 확정 기상 알고리즘 아님. 재분석의 독립 검증 필요성은 유지.

## 4. 다음 및 사용자 제공 조건
[ASOS 파일셋](https://data.kma.go.kr/data/grnd/selectAsosList.do?pgmNo=34)과 [ASOS 시간 API](https://www.data.go.kr/data/15057210/openapi.do), [일자료 API](https://www.data.go.kr/data/15059093/openapi.do)에서 공식 자료·조건 확인. 직접 KMA 원본 없음, API 서비스키 필수. 우선 실제 자료의 최소 검증용으로 서울108, 부산159의 2011~2020 일자료 및 2020 시간자료 원본 ZIP/CSV, 지점 이력과 출처/파일별 이용 조건을 권고. 사용자가 파일을 제공하면 실제 원본 검수 가능; 인증키/비밀번호를 대화나 repo에 올리도록 요구하지 않음. 11~3월 3시간 강수 보고의 의미/trace 및 blank를 원천 명세와 검수. 해당 두 지점은 시작 검증 범위 후보이지 전국을 대표하거나 지원 범위 확정 아님.

P2-A 부분 진전, P2-B/C/D/E 미해결 및 P3 보류 유지. 장기간 KST/관측·원천 권리 및 적설·일조 등 추가 필요 변수를 검수해야 한다. 실제 지리/권리 연구 병행. [장부 v0.30](research-data/p1-research-closure-register-v0.30-2026-12-03.json). 신규 브랜치/PR/이슈·제품 코드 없음.
