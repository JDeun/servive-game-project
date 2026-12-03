# U197 — 특수 기후 세계관의 창작 환경 설정 초안과 계약 감사

2026-12-03 KST · 기준 main `3054de44dbb2669c0d825c5343a0a8c7c25ac906`. [기후 실제 자료184](184-climate-analogue-empirical-results-and-threshold-audit.md), [일반 기상 기준188](188-weather-external-period-results-and-reference-selection.md), [P2 게이트174](174-p2-data-rights-and-special-climate-priority-gates.md), [공통 환경167](167-world-environment-profile-and-regional-calendar-study.md), [세계관165](165-endless-worldview-catalogue-and-unlock-predicate-study.md), [참고작166](166-endless-worldview-media-reference-and-distinctness-study.md). **창작 게임 설정 후보, 미승인·비활성. 실제 재난 원인/물리적 기후·환경 위험·건강 모델 아님.** U196에서 종료한 일반 기상 알고리즘 비교를 재개하지 않는다.

## 1. 적용 범위와 출처

기존 U194의 NASA POWER 6격자 실제 UTC 일자료 21,918일에 대한 저장된 월별 집계(학습2011–2018, 기존 holdout2019–2020)를 재사용한다. 원자료는 당시 보존하지 않았으므로 신규 원천/일자료 실행은 하지 않았다. [NASA POWER 자료](https://power.larc.nasa.gov/docs/methodology/data/sources_meteorology/)는 MERRA-2 격자 재분석이며 관측소가 아니다. [Daily API](https://power.larc.nasa.gov/docs/services/api/temporal/daily/)의 UTC/LST와 KST는 다르다. [NASA POWER registry](https://registry.opendata.aws/nasa-power/) CC BY4.0 및 출처 기록; 실제 가공 게임 패키지 권리 판단은 별개. [싱가포르 기상청](https://www.weather.gov.sg/climate-climate-of-singapore/)의 작은 연교차와 강수 계절성은 고온다습 참고 근거다. 자료·창작 설정·게임 결과를 분리한다.

## 2. 수치 저작 후보

기존 15개 세계관/16개 해금 절 유지. END-LONG-COLD와 END-DARK-WINTER는 동일한 한랭 profile을 공유한다. 후자는 기존 전력/통신 제약을 별도 유지하며 한랭 효과를 두 번 부과하지 않는다. END-LONG-HEAT의 고온다습형을 우선 비교 후보, 고온건조형은 같은 세계관의 미선택 대안으로 제안한다. 나머지 12개는 일반 기후를 기본 요청한다. END-WATER-SCARCITY/END-FLOOD-AFTERMATH/END-NUCLEAR-AFTERMATH에도 자동 특수 기후를 부여하지 않는다. 새 모드, 새로운 해금 조건, 사용자 승인 또는 활성화 없음.

아래 값은 **월별 일최저/최고의 중점 평균에 명시적인 창작 오프셋을 더한 목표 중심**. 1월부터 12월 순서이며 °C. 오프셋 -6/+3/+6은 저작자의 연구 후보 선택이지 자연재해, 배출, 의학, 실제 예측, 원작 게임 수치 또는 empirical fit에서 유도하지 않았다.

| 프로필 | 참조 격자 | 오프셋 | 1~12월 목표 중점 |
|---|---|---:|---|
| 지속 한랭형 | CL-UTQ-grid | -6 | -25.3 / -25.3 / -24.9 / -19.3 / -10.1 / -5.5 / -2.8 / -2.6 / -4.4 / -8.0 / -17.2 / -24.8 |
| 고온다습형 | CL-SIN-grid | +3 | 29.2 / 29.5 / 30.4 / 31.2 / 31.5 / 31.0 / 30.6 / 30.5 / 30.6 / 30.7 / 30.4 / 29.8 |
| 고온건조형 | CL-KWT-grid | +6 | 19.9 / 21.4 / 26.1 / 31.3 / 37.3 / 41.2 / 43.3 / 43.3 / 40.3 / 34.9 / 27.1 / 21.6 |

한랭: 북극 연안형의 여름 완화/겨울 심화, 모든 월의 중점이 영하라도 개별 영상의 날 허용. Fairbanks/Yakutsk는 큰 계절차 비교용이고 강제로 혼합하지 않는다. 고온다습: Singapore 위상을 월과 동일하게 대응한 창작안(연말 상대적으로 강수 많음); 한국 실제 장마와 동일하지 않음. 고온건조: Kuwait 북반구 계절 위상, 비 오는 날과 온화한 겨울을 허용하며 Alice Springs 남반구 원자료는 비교용으로만 유지한다. 실제 지형/위도/일장/동토/사막/해빙을 한국에 복제하지 않는다.

## 3. 기상 입력·지속·회복 계약

[구조화 계약](research-data/authored-special-climate-profile-contract-v0.1-2026-12-03.json)에 월별 원천 중심, 강수·RH·풍속 참고 요약, 출처 pin, 세계관 연결을 기록. 기존 잠정 block_14를 참조하며 일최저/최고·강수·습도·바람의 **동일 블록 joint vector**를 보존하는 후보. 각 날짜의 두 온도 극값에 동일 상수를 더하고 나머지 값을 독립 재추첨하지 않는다. 이 단순 창작 변환은 온도 폭/순서와 일정한 온도 이동을 보존할 뿐 열역학적 일관성·실제 기후 타당성을 보장하지 않는다. 원천 정규화 시계열을 재취득/검수하고 고정 규칙으로 외부 기간의 joint distribution·spell·극단/경계·분할 재현을 검수하기 전 effectiveWeather=null. UTC 자료의 달력 월 대응은 창작이며 KST 관측 전환으로 주장하지 않는다. 월평균을 일별 고정값이나 임계값으로 쓰지 않는다.

현재 세 후보는 기본적으로 기간 제한 없이 지속하며 매년 계절 변동은 반복. 일시적으로 따뜻하거나 서늘한 날은 회복이 아니다. 명시적으로 작성된 회복/악화 phase가 있는 세계에 한해 고정 외생 역사 또는 별도 승인된 무한 profile의 effective day, 이전/목표 profile 버전, 기간, 종료 정책을 정해야 한다. 현재 phase 전이/자동 회복 없음. 다른 regime 사이의 블렌딩이나 갑작스러운 경계는 신규 검토 없이는 허용하지 않는다. 플레이어의 선택은 지역 생활 상태만 변경하고 거시 기후의 원인이나 시간표를 변경하지 않는다. 기후가 회복되어도 파괴 시설·물품 재고·환경 이용 제한은 자동 복구되지 않는다. 날짜/지역/seed/history/version 고정, single player turn-based 기준. 이후 runId/streamId/civilDate의 receipt로 재개 일치 검사.

## 4. 생활환경 및 책임 분리

| 환경 | P3–P6에 전달할 차별 선택 가설 | 기후로 자동 판정하지 않는 것 |
|---|---|---|
| 지속 한랭 | 보온 가능한 공간, 의복·건조, 연료와 시간/휴식 비용, 이동과 거처 유지 | 적설·빙판·동결·건물 내부 온도, 물품/건강 수치 |
| 암흑의 겨울 | 동일 기후에서 전력/통신 의존 장비와 비전력 대안, 정보 비용, 거처 기능 | 전력 없는 이유/지속/복구, 열원 성능 또는 재고 |
| 고온다습 | 환기·그늘·냉방, 젖은 물품 보관·건조, 식수 확보와 휴식 | 침수·곰팡이 발생률, 인체/의료 수치, 수원 안전 |
| 고온건조 | 그늘/거처, 식수 배분, 건조한 물품 관리, 활동/휴식 시간 | 사막 지형·먼지폭풍·식수 고갈·화재가 자동 발생 |
| 일반 기후+물 부족/침수/정전 | 별도 수원/lot·시설/공간/서비스 상태에 따른 선택 | 날씨만으로 물이 안전/오염/사용가능하다거나 재고 생성·공급 회복 |

날씨→환경/시설 실제 상태→행동 조건→권위 결과→관측을 분리. 5변수 일자료에서 강수상(비/눈), 지속 시간, 적설 깊이, 일조량, 지면, 실내 환경, 오염, 의학적 위험을 산출하지 않는다. 미확인 값 null. 수원/lot의 접근·품질·수량, 서비스 가용성, 의복/거처 상태 및 행위자는 독립 관리. 실제 위험·피해 지도 및 안전 기준 없음. D24의 농어축산/장기 생산 경영 제외 유지. [Frostpunk](https://11bitstudios.com/games/frostpunk/)의 보온/생활 기능 선택, [Mad Max](https://cinema.cornell.edu/mad-max-fury-road)의 유한 식수/이동 대비, [The Long Dark](https://www.hinterland.com/creations/the-long-dark-survival-mode)의 개인 생존·시간 비용만 참고; 직접 플레이 또는 원작 수치 검증 없음. P3–P6 실구현/행동 검증 착수 보류.

## 5. 저장된 실제 집계에 대한 제한 검사

[감사 결과](research-data/authored-special-climate-profile-audit-v0.1-2026-12-03.json) · [재현 코드](../experiments/u197-authored-special-climate-profile-audit.mjs). 격리 JS에서 **40/40** 명명 단언 통과. 기존 15/16, 세 세계관 연결/12 일반, 고유성, 자료 집계와 월값 일치, 극값 순서/일교차 보존(월별 집계), 미승인 상태, 중복 binding·미정 profile·물부족 자동 사막화·활성/누락 월·강수상 발명·자동회복 거부. 신규 일자료/생성계열/플레이 월드 0. Native Node/CI는 실행하지 않았다. 기존 학습/holdout의 월별 기온 중점 오차를 같은 방식으로 계산:

| 후보 | 기존 source 월별 MAE °C | 최대 월 차이 °C |
|---|---:|---:|
| SC-COLD-v0.1 | 1.7 | 4.6 |
| SC-HEAT-HUMID-v0.1 | 0.4 | 0.9 |
| SC-HEAT-DRY-v0.1 | 0.8 | 1.3 |

동일 상수 변환은 두 구간의 오차를 개선하지 않는다. 이 표는 U194의 이미 관측된 2019–2020 기간에 대한 집계 검사이며 신규 독립 holdout, 특수 기후 실증, 균형/실제 위험 검증이 아니다. 재현 명령: `node experiments/u197-authored-special-climate-profile-audit.mjs`.

## 6. 연구 종료 경계

P2-D 저작 후보 명시까지 진전. 수치·위상·지속/회복 정책에 대한 사용자/독립 검토, 원천 일별/시간별 재취득과 다변량 일관성 및 고정 후보 검증, 승인/권리 미완료. P2-A KMA 실제 관측과 KST/독립 비교, P2-B/C 국내 지리 원본과 결합 배포권, P2-E 최종 감사, P1 R6 미완료. P3 및 제품 개발 동결 유지. 다음은 특수 profile의 기후 변수/전이 경계 검토와 자료 검수; 특별한 결함 없이는 일반 기상 후보 최적화 반복하지 않음. [장부 v0.41](research-data/p1-research-closure-register-v0.41-2026-12-03.json).
