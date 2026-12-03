# U184 — 일반 기상·민간 물품 이용 상태의 복합 상황 계약

2026-12-03 KST · 기준 main `15372dec39b35c29f8a85c5903b07af2d624c91b`. 사용자 질문: 전쟁 중 여름 호우, 가상 핵 관련 상황에서 빗물의 이용·섭취 결과. [기상 연구168](168-weather-data-readiness-and-generator-comparison-study.md), [환경54](54-cbrn-environmental-hazards-and-outbreak-response-study.md) 및 U176 재사용. D18/D24/D25/D26/U21, U168/U169 유지. **실제 공격·방출·확산·선량·위험/피해 예측 및 실제 오염/섭취 모델 없음.** 일반 기상과 가상 민간 물품 상태의 독립 계약을 보완.

## 1. U183 native 및 실제 원천 취득
[CI #47044177006](https://github.com/JDeun/servive-game-project/actions/runs/47044177006) success, job 144039726741. Node v22.23.5, U182 27/27 및 U183 16/16, 저장 JSON 전체 일치. 별도 NOAA 일자료 API 조회는 TimeoutError/network_blocked. 파서 fixture selftest 통과는 원본 확보가 아니다. 기존 합성 기상 비교 재현 완료, 실제 기후 보정/권리 미완료.

[NOAA NODD 공개 registry](https://registry.opendata.aws/noaa-ghcn/)와 [공식 station prefix 안내](https://github.com/NOAA-Big-Data-Program/nodd-data-docs/blob/main/GHCN-D/Readme.md), [station CSV 필드 명세](https://www.ncei.noaa.gov/pub/data/ghcn/daily/readme-by_station.txt) 확인. 기존 동일 공개 관측소의 station 압축 파일을 대상으로 로컬 GET 1회(4MiB cap, 8초) DNS 실패. 별도 [원천 mirror probe](../experiments/u184-weather-source-mirror-probe.py)는 GitHub runner에서 1회 조회, 4MiB 압축/32MiB 해제 cap, 2011~2020 TMIN/TMAX/PRCP 후보 coverage·연속쌍·quality/measurement/source/obs-time flags 집계만 출력. 원문 보존/공개 및 보정 없음. 이 hosted 결과는 현재 미확인. 실제 관측일 경계/동질성/권리, 습도·바람 확보와 empirical validation 별도. [NOAA 공개 데이터 검색](https://www.ncei.noaa.gov/access/search/datasets/daily-summaries/)은 클라우드 이전 및 접근 지연을 알리지만 이 요청 실패의 원인이라고 단정하지 않는다. [기상 계약 v0.2](research-data/weather-source-and-generator-contract-v0.2-2026-12-03.json).

## 2. 책임 경계
일반 강수는 전쟁 또는 다른 재난 상태와 동시 발생 가능. 실제 기후 데이터는 일상 기상 기준만 만들며 군사 사건이나 환경 위해를 추정하지 않는다. 가상의 핵 관련 배경 사건은 context_only, 별도의 작성형 민간 환경/물품 이용 조건과 구분. 모든 빗물·모든 지역·모든 물품에 동일 상태를 자동 적용하지 않는다. WHO [핵 관련 비상상황의 식품과 물](https://www.who.int/news-room/questions-and-answers/item/radioactivity-in-food-after-a-nuclear-emergency) 및 CDC [오염과 건강관리](https://www.cdc.gov/radiation-emergencies/treatment/), [식수 안전](https://www.cdc.gov/radiation-emergencies/safety/food-drinking-water-medicine-safety.html)의 일반 사실: 오염된 물의 섭취는 체내 오염을 일으킬 수 있으며 끓이는 것만으로 방사성 물질을 제거할 수 없다. 이를 실제 위해 모델/안전판정/보호 효과/의학적 수치로 사용하지 않는다.

| 책임 | 요구 계약 |
|---|---|
| P2 기상 | ordinary weather episode와 고정 macro의 독립성 |
| P3 물품 | 유한 수량, 개별 lot/source lineage, 실제 품질/이용 상태 및 별도 평가 |
| P4 행동 | 대상 lot·소유·수량·이용 가능 상태·현재 권위 검수 및 실제 소비 receipt; 별도로 작성한 건강 결과 |
| P5 정보 | 환경 평가/공지와 실제 개인의 관측 분리 |
| P6 | 불확실한 상태의 선택, 장기 유한 자원·실제 결과와 관측의 관계 |

이용 제한은 실제 품질/수량 또는 건강과 동일하지 않음. 비가 멈추었다고 제한이 자동 해제되거나 재고·건강이 초기화되지 않음. 환경 위험 종류에 무관하게 끓이기/정수 하나로 모든 제한을 자동 해제하지 않는다. 실제 물품 판정 기준/수치, 실제 섭취-건강 규칙은 미작성. [계약](research-data/civil-weather-and-water-state-contract-v0.1-2026-12-03.json).

## 3. 기존 U176 실행기의 직접 반례 감사
원본 blob `2c486f70beb542120fa27c1a89226b467c612abd`, 고정 history/catalogue/policy 3개 pin. U176 함수에 격리 read-only probe 삽입, 실제 실행 13/13. 가상의 ordinary summer rainfall fixture와 **독립적으로 주어진 generic civilian use-hold**를 2×2 비교(재난 물리 인과 없음).

| 상태 | 강수 | 이용 보류 |
|---|---|---|
| none | 없음 | 없음 |
| rain | 있음 | 없음 |
| hold | 없음 | 있음 |
| both | 있음 | 있음 |

동일 고정 macro, 자원량 유지, 개인 건강·소비 자동 변화 없음. rain 종료 후 hold 유지; 별도 평가/명시 해제 후 보류 종료. 분할 진행/복원 동일. 실제 actorView의 해당 보류 비노출 확인은 제한 fixture이며 실제 통신 모델 아님. 발견 공백 `P3-P4-WATER-LOT-BINDING`: 현재 own-water 토큰과 lot-X 보류 장부는 연결되지 않음. 별도 token에 대한 drink가 완료되는 관측은 보류된 lot를 마셨다는 증거가 아니다. item-specific 권위 행동/결과 및 관측·건강 연결을 P3/P4/P5에 필수 인수로 명시. 실제 오염/노출/건강 효과 구현, 51개 카탈로그 수정, 시나리오의 새로운 군사 맥락/해금 승인 없음. [코드](../experiments/u184-civil-weather-water-state-audit.mjs) · [결과](../experiments/u184-civil-weather-water-state-results.json); 격리 JS이며 native 미확인.

## 4. 다음
P2-02b 실제 원천과 관측 품질/권리 승인·실증 비교는 blocked, 대체 취득 결과 확인 필요. P2-03 L0 지역/생활권 계약 연구는 실제 지리 승인과 별도로 진행 가능. P2-04 ordinary weather/rolling clock, P3/P4 물품·행동 연동. P1 R6 및 최종 세계관 승인/제품 동결 유지. [장부 v0.21](research-data/p1-research-closure-register-v0.21-2026-12-03.json). 기존 원본·제품 코드 변경 없음. 브랜치/PR/이슈 추가 없음.

**U185 복합 상태 연구:** [연구170](170-compound-state-interaction-contract-and-use-constraint-study.md) · [CSI 계약](research-data/compound-state-interaction-contract-v0.1-2026-12-03.json) · [장부 v0.22](research-data/p1-research-closure-register-v0.22-2026-12-03.json). U130 실제 대상 행동에 generic use constraint adapter 59/59 제한 검증, U176 연결 및 실제 도메인 효과는 후속. NOAA 미러 수신/후보 coverage 부족, U184 native 검증 확인.
