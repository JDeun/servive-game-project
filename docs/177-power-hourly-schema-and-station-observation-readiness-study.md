# U191 — POWER 시간별 응답 스키마 및 관측소 자료 승인 경계

2026-12-03 KST · 기준 main `28931e6d4fac5fd74fa5ceee72545684fbde6f18`. [U190 실제 비교176](176-power-empirical-comparison-results-and-hourly-schema-gap.md)의 PRECTOT 오류 후속. P2-A~E 선행 및 P3 보류. 실제 일반 기상 원천만 연구. 실제 재난·위험 지도·군사/건강/오염 모델 및 제품 코드 변경 없음.

## 1. 공식 명세 재확인

| 출처 | 확인 사실과 한계 |
|---|---|
| [POWER Hourly](https://power.larc.nasa.gov/docs/services/api/temporal/hourly/) · [FAQ](https://power.larc.nasa.gov/docs/faqs/other/) | hourly 평균, 강수 mm/hour, UTC/LST 구별, FAQ의 시작 시각 표기. UTC+09:00의 24개 시간 구간으로 KST 하루를 구성할 수 있다. hourly mean의 min/max와 순간 일극값 구별. |
| [POWER 기상 원천](https://power.larc.nasa.gov/docs/methodology/data/sources_meteorology/) | PRECTOTCORR와 PRECTOT의 강수 정의 구별. 공식 요청 예와 실제 반환 필드가 일치하는지 재조회. 임의 alias 금지. |
| [ASOS 자료](https://data.kma.go.kr/data/grnd/selectAsosRltmList.do?pgmNo=36&tabNo=1) · [파일셋](https://data.kma.go.kr/data/grnd/selectAsosList.do?pgmNo=34) | 지점/요소별 기간, 연단위 ZIP, 시간/분 QC flag, 11~3월 3시간 강수 보고. 빈 값이 무강수라고 추론 금지. |
| [ASOS 시간 API](https://www.data.go.kr/data/15057210/openapi.do) | ServiceKey 필수, KOGL1+제3자 권리 표시. 인증키와 실제 파일 없음. 인증 우회/가입/약관 수락을 하지 않음. |
| [NOAA ISD NODD](https://registry.opendata.aws/noaa-isd/) | 익명 접근 CSV bucket, 개방 이용 및 NOAA 귀속/비후원/가공 구별. 독립된 관측소 원천의 입수 후보이되 KMA 공식 파일의 대체 승인 아님. 국제 원천 및 관측 이력/권리 검수 필요. |

웹 조회에서 두 POWER hourly JSON URL 및 S3 목록 직접 열람은 접근 불가. 공급자 장애나 데이터 부재의 증거가 아니다. 공식 문서와 실제 payload를 별도 검증한다.

## 2. 실행 준비

[검증 코드](../experiments/u191-hourly-station-admission-probe.py), [CI](../.github/workflows/p2-hourly-station-admission.yml), [승인 계약](research-data/p2-hourly-station-admission-contract-v0.1-2026-12-03.json). 동일 중부 대표 격자/3 UTC일에 PRECTOT 요청 1회와 명시 PRECTOTCORR 요청 1회(별도 결과). 반환 HTTP/hash/header/실제 parameter keys, units, 누락 키를 실패 전에도 보존. 완전한 요청 필드만 admit, 별도 24시간씩 두 KST일의 일별 요약 가능성 검사. 1시간 평균 기온의 min/max는 실제 극값 아님. 값의 원문 출력 없음.
NOAA NODD 2020년 Seoul WMO 47108에서 파생한 **미확인 ISD prefix 471080**의 공개 목록 한 번 조회. 실제로 유일한 station CSV key가 확인될 때만 한 번 다운로드. station ID/name과 metadata 변화, TMP/DEW/WND의 flag 분포, AA1~4의 강수 보고 구간/flag 및 결측을 조사. 정확한 시간 레이블 및 후보 quality 1/5, non-sentinel에 한정해 임시 온도 비교(상충 중복 제외). 공식 품질 해석·관측소 이전·실제 표본 시각과 reanalysis hourly mean 동등성 미승인. 강수 구간 중복 합산·결측0·RH 계산을 하지 않음. 최대 4회 요청, 각각 40초/8MiB 한도(목록 256KiB), 재시도 없음. Python 합성 selftest는 CI 안에서 실행 예정. **현재 커밋에서는 native/실제 취득 결과 미확인**. 실제 파일/원시 행을 저장소·로그·artifact에 공개하지 않는다.

## 3. KMA 자료 취득 조건

현 ASOS 공식 파일셋의 장기 자료 취득 경로와 필수 서비스키를 확인했으나 직접 승인된 자료 다운로드/키가 없다. 사용자 제공 공식 ZIP/CSV의 경우 우선 서울108, 부산159(지점 이력으로 확인) 2011~2020 일자료와 2020 시간자료 pilot을 검수 후보로 한다. 원본·관측지점 이력·출처/파일별 조건을 함께 제공하면 실제 관측 검증 가능. 계정 정보나 인증키를 공개 저장소·대화에 올리도록 요구하지 않는다. 대표 관측소 확대와 전국/지역별 지원 범위는 별도 승인. P2-B/C/D/E 및 P1 R6 보류. P3 신규 작업 없음. [장부 v0.29](research-data/p1-research-closure-register-v0.29-2026-12-03.json).

**U191 실제 결과:** [연구178](178-power-hourly-schema-resolution-and-isd-observation-pilot.md) · [JSON](research-data/p2-hourly-station-admission-results-v0.1-2026-12-03.json). 명시 PRECTOTCORR 72h/2 KST일, NOAA 서울 2,919건 및 16개 제한 대조. KMA와 장기 실제 검증/권리 미완료.
