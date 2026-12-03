# U188 — 특수 기후 유사 환경 참고 및 P2-05 제한 인수 감사

2026-12-03 KST · 기준 main `2cf2808908187a74fb99da3566df2a889a85c590`. 사용자 제안: 극지, 알래스카, 시베리아, 사막 등 실제 기후 및 Frostpunk/Mad Max 참고. [U187 장기 기상172](172-rolling-weather-calendar-and-worldview-admission-study.md), [참고작166](166-endless-worldview-media-reference-and-distinctness-study.md), [환경167](167-world-environment-profile-and-regional-calendar-study.md), [U185 CSI170](170-compound-state-interaction-contract-and-use-constraint-study.md) 연결. **실제 기후 공개 요약의 창작 참고이며 핵전쟁 등 재난의 실제 물리적 기후·오염·피해 예측 아님.** D18/D24/D25/D26/U21/U168/U169 유지. 기존 세계관15종·해금16절·고정 역사·제품 코드 불변.

## 1. 현실 유사 기후 참조

[구조화 장부](research-data/special-climate-analogue-register-v0.1-2026-12-03.json). NOAA 두 지점의 1991~2020 PDF 기온/강수 표를 화면·텍스트로 확인. WMO 두 도시의 색인 표 확인(직접 HTML은 동적 shell; 야쿠츠크 집계기간 미확인). BoM과 MSS 공개 HTML 확인. 1월/7월 일부 요약만 전사, 전체 관측 시계열 취득 및 이용 권리 검수 아님. °F→°C·inch→mm를 소수 1자리 변환하고 원 단위 보존. 아래는 평균 일최저~일최고와 평균 월강수량(극값/일별 분포 아님).

| 관측 지점 | 기간 | 1월 | 7월 |
|---|---|---|---|
| [Fairbanks Intl AP](https://www.ncei.noaa.gov/access/services/data/v1?dataset=normals-monthly-1991-2020&endDate=9996-12-31&format=pdf&startDate=0001-01-01&stations=USW00026411) | 1991-2020 | -27.3 ~ -17.4 °C; 15.5 mm | 11.7 ~ 22.6 °C; 57.4 mm |
| [Utqiagvik (Barrow Post Rogers AP)](https://www.ncei.noaa.gov/access/services/data/v1?dataset=normals-monthly-1991-2020&endDate=9996-12-31&format=pdf&startDate=0001-01-01&stations=USW00027502) | 1991-2020 | -27.7 ~ -20.7 °C; 3.6 mm | 2 ~ 8.7 °C; 24.9 mm |
| [Yakutsk](https://worldweather.wmo.int/en/city.html?cityId=917&lang=en) | 미확인 | -44.5 ~ -37.4 °C; 9 mm | 11.6 ~ 25 °C; 39 mm |
| [Kuwait City](https://worldweather.wmo.int/en/city.html?cityId=1498) | 1994-2008 | 8.5 ~ 19.5 °C; 30.2 mm | 30.7 ~ 46.7 °C; 0 mm |
| [Alice Springs Airport](https://www.bom.gov.au/climate/averages/tables/cw_015590.shtml) | temperature/rainfall 1941-2026; humidity 1954-2014 | 21.6 ~ 36.6 °C; 41.8 mm | 3.9 ~ 19.9 °C; 14 mm |
| [Singapore Changi](https://www.weather.gov.sg/climate-climate-of-singapore/) | 1991-2020 | 24.3 ~ 30.6 °C; 221.6 mm | 25.4 ~ 31.4 °C; 146.6 mm |

앨리스스프링스 3pm 평균 RH(1월 22%, 7월 32%, 1954~2014)와 싱가포르 24h 평균 RH(83.5%, 80.9%, 1991~2020)는 정의와 기간 다름. 미제공 습도 null. 강수 0 표기는 절대 무강수 보장 아님. NOAA/Fairbanks·Barrow는 각각 한 관측 지점이며 알래스카 전체를 대표하지 않음. 월평균으로 연속일/극값·공분산을 추론하지 않음. 자료 번들/재배포와 특수 기후 보정 미실행.

## 2. 환경 참고군과 기존 세계관

| 참고군 | 참조 | 기존 세계관 연결 | 한계 |
|---|---|---|---|
| 한랭 대륙형 | CL-FAI, CL-YAK | END-LONG-COLD, END-DARK-WINTER | 큰 연교차·추운 겨울과 온화한 시기; 한랭 비교 기준, 연중 한랭과 동일하지 않음 |
| 극지형 | CL-UTQ | END-LONG-COLD, END-DARK-WINTER | 여름도 서늘한 관측 기후, 연중 한랭 후보 비교; 극지 일장·위도·지형/동토/적설량을 자동 복제하지 않음 |
| 고온 건조형 | CL-KWT, CL-ASP | END-LONG-HEAT, END-WATER-SCARCITY | 열·적은 강수, 낮밤 및 계절차; 기온과 식수 공급 제약은 독립. 남반구의 월별 계절을 한국에 무음 복제 금지 |
| 고온다습형 | CL-SIN | END-LONG-HEAT | 작은 연교차·높은 습도·강수 변동; 가뭄을 뜻하지 않음. 환기·젖음·보관 및 자원 제약 별도 |

한랭 대륙형과 극지형 구별(야쿠츠크 여름은 온화할 수 있음). 고온 건조형과 고온다습형 구별. 한국의 날짜, 일광, 지리·시설·생태는 그대로 두고 별도 창작 환경을 작성. 기온·강수·습도·바람·광량·지면·물품·실제 생활 기능 및 자원은 독립 책임. 특수 기후의 구체적인 분포·상태 전이/지속·회복은 아직 null. 기존 U187 effectiveWeather null/기후 입력 미승인 보존. 실제 재난 원인/피해에 대한 물리 모델 없음. 참고군은 새 모드나 새 해금 규칙이 아님.

## 3. 작품 참조

- [Frostpunk (2018)](https://11bitstudios.com/games/frostpunk/): official developer description of society/infrastructure management. 적용 후보: 보온·생활 기능·유한 자원과 사회적 선택. 제외: 원작 기온 수치·법률/도시 경영.
- [Frostpunk: The Last Autumn](https://11bitstudios.com/games/frostpunk_tla/): indexed developer description of preparing for freezing; direct open unavailable. 적용 후보: 환경 변화 전후 준비 및 유지의 시간차. 제외: 고정 건설 임무·기후 전이 수치.
- [Mad Max: Fury Road](https://cinema.cornell.edu/mad-max-fury-road): Cornell Cinema public programme description. 적용 후보: 식수 희소성·이동·유한 자원과 사회관계. 제외: 차량 전투·폭력·자원 통제 절차·영화 기후 수치.
- [The Long Dark: Survival Mode](https://www.hinterland.com/creations/the-long-dark-survival-mode): official developer free-form survival description. 적용 후보: 개인 거처·의복·물자·장기 생존 비용. 제외: 실시간/원작 생리·기후 수치·영구 저장 삭제.

공개 설명 기반, 직접 플레이/전편 감상/원작 알고리즘이나 수치 검증 아님. 같은 지역/달력에서 허용된 창작 기후만 다르게 할 때 의복·거처·유한 자원·행동이 달라지는지 P3~P6에서 검증. 물 부족이나 전력 단절을 기후명으로 자동 생성하지 않음.

## 4. P2-05 인수 감사

[Native CI #47049529778](https://github.com/JDeun/servive-game-project/actions/runs/47049529778), job 144057634081, Node v22.23.5: U182~U187 27/27·16/16·13/13·59/59·26/26·19/19 전체 JSON 일치. 새 참고 장부 정적 검사 7/7 및 실제 U187 고정 함수 본문 추출 probe 4/4(격리 JS, [재현 코드](../experiments/u188-rolling-receipt-boundary-probe.mjs), 신규 native 미실행). 이전 검사와 합산하지 않음.

직접 확인한 공백: REG01의 서로 다른 두 생활권/seed binding에서 동일 날짜 append id `daily-reference:2030-07-16`과 scope `REG01`가 같다. 기존 cursor는 회차 내부용이므로 그 범위에서 충돌했다는 뜻은 아니나 공용 archive에 그대로 저장할 수 없다. P4/P5 단일 coordinator에서 immutable runId/streamId/date 및 cursor/receipt의 원자 저장, 재개 검증을 요구. 세 특수 기후 후보의 effectiveWeather가 여전히 null이며 일반 cursor에 CL-YAK를 source로 넣으면 거부됨을 확인. 실제 archive/기후 구현 없음.

| gate | 상태 | 범위/근거 |
|---|---|---|
| P2-G01 | bounded_native_pass | L0 profile/calendar/region reference composition — U182/U186 native |
| P2-G02 | bounded_native_pass | synthetic daily-weather comparison and rolling reference — U183/U187 native |
| P2-G03 | blocked | actual ordinary climate coverage, daily/subdaily validation and rights — NOAA mirror 10/3653 candidate triplets, 1 adjacent pair after conservative filtering; KMA raw acquisition unresolved |
| P2-G04 | blocked | L1/L2 approved real geographic package and rights — U152 source acquisition not approved package; U182 gate unchanged |
| P2-G05 | reference_only | special climate analogues and authored profiles — 6 published two-month station summaries, 4 reference families; actual values/distributions unresolved |
| P2-G06 | handoff_required | actual environment/asset/actor/service authority and dynamic clock/observations — U184/U185 bounded bridges and U187 cursor; no integrated runtime |
| P2-G07 | handoff_required | run/stream namespaced durable archive and receipts — U187 direct probe: same local date ID/region preset across different bindings; no global archive |

**결론:** L0 공통 프로필/지역 역할/합성 일별 참조는 제한 연구 인수 가능, 실제 P2 전체 종료·자료/권리·특수 기후 수치 승인·제품 준비 완료 아님. P1 R6 미결 유지. P3의 기존 유한 원천/시설/차량/물품/인물 연구를 연결하는 준비는 가능. 실제 기상 자료 검증과 현실 지도/권리 및 콘텐츠 승인 병행 과제로 유지. 사용자의 계속 요청을 56일/특수 기후 수치/출시 승인으로 해석하지 않음. 신규 제품 코드·브랜치·PR·이슈·외부 의존성 없음. [장부 v0.25](research-data/p1-research-closure-register-v0.25-2026-12-03.json).

**U189 사용자 연구 순서 정정:** [P2 데이터·권리·특수 기후 선행 게이트174](174-p2-data-rights-and-special-climate-priority-gates.md) · [장부 v0.26](research-data/p1-research-closure-register-v0.26-2026-12-03.json). U188의 L0 기술 인수 판단은 보존하되 P3 실제 연구 착수 보류. 실제 P2-A~E 선행 승인 필요.
