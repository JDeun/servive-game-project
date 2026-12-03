# U170 — 혼합형 일일 턴·행동 시간·권위 세계 시계 연구

2026-12-03 KST · 기준 main `67a250cd01947df7f05eead3343a2b6291e522ad`. 사용자: 하루 단위의 혼합형 턴 구조가 The Long Dark와 유사한 시간감을 줄 수 있는지 연구·조사·정리 요청. U168/UI 미정, U169/가변 선택지 수, D18 싱글플레이 턴제·D24/D25/D26/U21 유지. **권고 연구안 H**, 사용자 최종 승인이나 제품 개발 재개가 아니다.

## 1. 실제 참고작 및 기술 자료

2026-12-03 공개 HTML 확인. 직접 게임 실행, 내부 전체 소스 감사, 실측 플레이시간/재미/난이도 비교는 하지 않았다.

| 근거 | 확인 사실 | 적용과 제외 |
|---|---|---|
| [60 Seconds! Reatomized 공식 스토어](https://store.steampowered.com/app/1012880/60_Seconds_Reatomized/) | 초기 제한시간과 이후 일별 사건·배급·판단 | 날짜 중심 생활 기록과 장기 리듬. 하루 1행동·고정 배급 강제나 60초 조작 시간 채택 아님 |
| [The Long Dark 공식 Survival Mode](https://www.hinterland.com/creations/the-long-dark-survival-mode) | 자유 탐색과 시간·칼로리·환경 비용 | 행동별 가변 시간 및 기회비용. 현실시간 연동 및 원작 시간 배율 미채택 |
| [This War of Mine 공식 스토어](https://store.steampowered.com/app/282070/this-war-of-mine/) | 주야에 따라 거처 관리·원정 역할 변화 | 하루 내부 활동 리듬. 주간 외출 금지/야간 원정 강제 미채택 |
| [CDDA 공식 UX 설계](https://docs.cataclysmdda.org/design-balance-lore/design-user-experience.html), [Activities](https://docs.cataclysmdda.org/PLAYER_ACTIVITY.html), [game.h](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/game.h) | 명시적으로 혼합형 턴제, 상태에 따라 행동 비용/행동 가능량 변화, 플레이어·NPC 공통 체계, 내부 1초 turn 및 긴 작업 중단/재개 | 공통 시계, 긴 작업 상태·중단/복원·시간 기반과 속도 기반 진행. 초 단위 전수 tick/원작 AP 규칙·코드 이식은 결정하지 않음 |
| [Caves of Qud 공식 위키 Quickness](https://wiki.cavesofqud.com/wiki/Quickness) | 해당 문서 판본에서 캐릭터 속도에 따른 AP 지급·소비, 미사용 AP 이월 및 free action | 고정 턴과 가변 행동 비용 분리의 비교 후보. AP 자체/원작 수치·잔여 AP 이월을 채택하지 않음 |
| [Reigns 개발자 기고](https://www.gamedeveloper.com/design/game-design-deep-dive-creating-an-adaptive-narrative-in-i-reigns-i-) | 상태 조건·가중치·최근 노출에 따른 후보 선택 | U168 조건부 상황/선택 원리만. UI/스와이프/카드·이지선다 미정 |
| [SimPy scheduling](https://simpy.readthedocs.io/en/latest/topical_guides/time_and_scheduling.html) | 이산 시각 해상도와 동일 시점 결정론적 처리, 모델의 병행과 처리 순서 구분 | 다음 사건 경계·동일 시각 명시 phase/order. FIFO 자체로 모든 충돌/공정성 해결하지 않음 |

[Papers, Please/Frostpunk 등 기존 연구20](20-reference-game-study.md) 유지. CDDA/Caves of Qud는 기술 참고작에 추가하는 권고; 새 주요 게임 디자인의 채택 아님. CDDA source는 공개 master 주석 및 문서 수준, 특정 release 전체 코드/라이선스/성능 감사 없음.

## 2. 설계 후보 비교와 권고

| 후보 | 장점 | 제약/판정 |
|---|---|---|
| A 하루 1회 확정·일괄 전이 | 입력이 적고 날짜 진행이 명확 | 같은 날 수색 후 자발 행동/중간 대응/시간 중첩 표현 부족; 기준 비교용 |
| B 고정 시간대/행동 포인트 | 하루에 여러 행동 가능, 비용 가시화 | 짧은 행동과 장시간 작업·밤샘·상태 변화의 표현 정밀도/포인트 관리 부담; 비교 후보 |
| C 하루의 큰 생활 주기 + 행동 단위 의사결정 + 권위 시계 | 날짜 중심 리듬과 유동적 행동·사건 경계 결합, 긴 작업 압축 | 실제 사용성·생리/환경/이벤트 통합·시간 해상도 검증 필요; 우선 권고 |
| D 연속 현실시간 | 즉시 진행·긴장 | 기존 턴제 D18 및 숙고 자유와 충돌, 제품 기본 모드에서 미채택 |

C의 일일 턴은 **별도 시간 예산이나 또 하나의 세계 시계가 아닌 달력상의 상위 생활 주기**다. 사용자 승인 전 명칭/사양 후보. UI는 결정하지 않는다. 날짜 시작/종료의 별도 버튼이나 필수 일일 입력/요약 화면을 요구하지 않으며 하루 행동 수 고정 없음. 행동 선택은 같은 날짜에서 0회(장시간 명시 활동 중)~여러 회, 현재 조건에서 재평가. 상황이 없어도 자발적 사용/탐색/이동/휴식 가능. 기본 한 인물 한 전경 활성 의도 후보 유지, 다른 인물 및 실제 기기/지속 효과는 공통 interval에서 진행. 같은 인물의 양립 가능한 병행 작업/계획 자동화 범위는 후속.

## 3. 시간과 날짜 계약

- WorldClock: U138의 정수 작중 분 t를 우선 재사용. 매우 짧은 행동 표현의 분 이하 정밀도는 비교 필요. 읽기·저장·선택 후보 조회로 시간/난수/비용 증가 금지.
- CalendarDay: 회차 고정 가상 시작 달력과 Asia/Seoul 기준 날짜. 자정은 생활 기록 경계. 전쟁 D0가 자정일 필요 없음. 전쟁 경과일은 floor(t/1440), 실제 달력 날짜는 시작 시각+경과. 첫날/마지막 날의 기록은 부분일 수 있다.
- Action/Job: 의도·작업 종류·현재 상태에서 소요시간/진행/예약·중단 조건을 결정. 다음 완료/외생 사건/조건 변화/날짜 경계/종료 경계 중 먼저 오는 시각까지 interval을 처리. 자정은 그 자체로 중단/자동 급식·물자 차감·게이지 초기화·세계 재추첨을 일으키지 않음. 일별로 발생해야 하는 규칙은 별도 명시 event로 한 번 처리.
- 동일 시각: 기존 U138의 생리/외생/종료/완료 등 우선순위를 최종 통합에서 검증. 여기서는 [start,end) 진행량과 순간 기록을 분리해 자정 시각의 순간 사건/완료는 새 날짜에 기록하는 후보를 시험. 일일 집계는 실제 발생 이력에서 파생하며 개인이 알지 못한 세계 사실을 공개하지 않음. 종결 시 마감과 개인 종료는 별도.
- 시간 압축: 안전이나 성공을 보장하는 fast-forward가 아니다. 숨은 사건을 모두 개인 중단 신호로 보내지 않으며 실제 개인이 관측한 사건 또는 작업 불능/몸 상태/종료 조건 등 명시 근거로 중단. 이미 발생한 효과 보존. 자동 섭취/외출/행동 선택은 기본값이 아님.

[기존 52](52-world-time-weather-sleep-and-field-supplies-study.md), [83](83-turn-boundary-threshold-and-region-activation-study.md), [120](120-canonical-world-interface-and-transition-contract.md), [150](150-reigns-decision-density-and-world-time-study.md)와 연결. U167의 고정 연표/외생 일정과 별도 정본 clock을 추가하지 않는다. 56일과 2~4시간 가정의 사용자 승인/실측 없음. 하루 주기를 넣는다고 56일×고정 행동 수가 되지는 않는다.

## 4. 제한 실행

[구조화 계약](research-data/hybrid-turn-contract-v0.1-2026-12-03.json) · [연구 코드](../experiments/u170-hybrid-daily-turn-study.mjs) · [결과](../experiments/u170-hybrid-daily-turn-results.json). 고정 history v0.2 blob `63feb0c9ccbb2c608f352acc78f4805edf04fe1d`의 실제 데이터를 읽어 상대 시간 불변을 확인. 이번에는 기존 U167 실행기에 직접 통합한 것이 아니라 일일 clock adapter를 독립 검증한 연구판이다. 연결 도구의 격리 JS에서 실제 함수 실행; native Node CLI/CI 미실행. 모든 토큰/시간은 합성 입력이며 실제 행동/의학/재난 발생률 아님.

- 28/28 명명 단언, 64개 합성 달력 offset/작업 길이의 매분 reference와 경계 jump 및 복원 비교.
- 작업 도중 자정, 미인지 사건과 관측 중단, 중단/재개, 자정과 완료/종료 경계, 3일 걸치는 작업, 둘의 병행 시간, 일일 집계 중복 비용 없음.
- 64개 비교에서 tick 단계 87392, jump 단계 252. 이는 반복문 경계 수이며 실제 성능 배수/CPU/메모리 측정이 아니다. 두 비교는 effect 로직을 공유한다.
- 미인지 사건 존재 여부만 다른 paired case의 개인 summary/known projection 일치. 실제 actor-specific 수신/상황 후보 엔진·M13 완료 아님.
- 남은 공백: 동적 rate/임계값·확률·자산 예약/부분 결과/다인 충돌·실제 작중 달력/지역 생성·통합 authority/관측·native 재현 및 사람 평가. 코드의 연구용 읽기 함수는 실제 UI가 아니다.

## 5. 다음 및 완료 게이트

[P1 종료 장부 v0.6](research-data/p1-research-closure-register-v0.6-2026-12-03.json)에 U170을 제한 독립 검증으로 연결. R5 부분, R6 미완료, M13 미실행 및 M03/M08 부분 유지. P1-C3에서 일일 주기/행동 clock을 전제로 개인별 관측과 UI 독립 가변 행동 후보를 통합하고, C4에서 U167 통합 clock과 달력/일일 경계를 연결해 다회차 검증한다. 이후 기존 C5/C6 및 사용자 승인·사람 관찰/밸런스. 별도 엔진/라이브러리/제품 코드/카탈로그 변경·신규 브랜치/PR 없음.

**후속 U171:** [개인별 관측·조건부 상황 및 선택지 연구156](156-actor-observation-and-conditional-choice-generation-study.md) · [종료 장부 v0.7](research-data/p1-research-closure-register-v0.7-2026-12-03.json). M13 제한 통과. 일일 집계·달력의 실제 통합은 C4.
