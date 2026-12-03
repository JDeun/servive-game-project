# U178 — 무한 모드와 공통 월드·종료 정책 연구

**U179 사용자 결정 (2026-12-03):** 무한 모드는 특정 세계 상황이 성립한 시나리오의 생존 성공을 통해 해금되는 별도 세계관 후보로 연구한다. [세계관·조건부 해금 연구164](164-conditional-endless-worldview-unlock-study.md) · [모드 계약 v0.2](research-data/endless-mode-contract-v0.2-2026-12-03.json). U178의 기본 연장 모드 권고는 이 해금 방향에 종속된 연구 후보로 수정한다. 실제 조건/프리셋/승계·종료·UI/출시 미확정, context 비실행 유지. [종료 장부 v0.16](research-data/p1-research-closure-register-v0.16-2026-12-03.json).

2026-12-03 KST · 기준 main `f920af5a4c6478b974754a334e03b9f37db7d80f`. 사용자 추가 요청: 고정 세계 시나리오 외 무한 모드 고려. D01/D18/D24/D25/D26/U21, U168 UI 미정/U169 가변 후보 유지. 기존 56일 및 시간 계약은 연구 기준선 후보이며 최종 사양 미승인. **무한 모드 연구/호환성 감사이지 실제 모드 구현·출시 승인 아님.** 실제 군사 발생률/시간·위치·피해 모델 없음.

## 1. 선행 근거
[연구20](20-reference-game-study.md), [28 장기 세계](28-scenarios-events-and-long-term-world-study.md), [16 종료 정책](16-termination-policies.md), [117 유한 경제](117-long-horizon-finite-economy-and-shelter-study.md), [120 권위 계약](120-canonical-world-interface-and-transition-contract.md), [155 혼합형 시간](155-hybrid-daily-turn-and-action-clock-study.md), U176/U177 재사용. TLD/Frostpunk/PZ 공식 소개 재확인, Papers, Please는 기존 연구 근거. 원작 직접 플레이·내부 알고리즘·장기 밸런스 검증 아님.

| 참고작 | 적용·제외 |
|---|---|
| [The Long Dark: Survival Mode](https://www.hinterland.com/creations/the-long-dark-survival-mode) | free-form survival versus goal-oriented challenges; survival and finite costs; no original numerical rules or save deletion |
| [Frostpunk](https://store.steampowered.com/app/323190/Frostpunk/infinite?l=english) | Endurance/Builders/Serenity, differing pressure; no city management |
| [Project Zomboid](https://projectzomboid.com/blog/keys/) | open-ended survival, persistent world; no zombies or production expansion |
| [Papers, Please](https://papersplea.se/presskit/) | prior study20, reuse interaction system with different mode objective; no score/UI transplant |

TLD의 공식 기본 Survival은 비서사 자유 생존이나 판본/옵션별 차이가 있으므로 저장 삭제를 무조건 이식하지 않는다. Frostpunk의 무한 모드는 압력/목표 차이를 제공하며 일방적 난이도 상승만을 의미하지 않는다.

## 2. 모드 분리

| 책임 | 시나리오 | 무한 후보 |
|---|---|---|
| 세계 역사 | 단일 고정 작성 판본 | 같은 초기 역사, 종결 뒤에도 민간 세계 지속 |
| 개인 종료 | 모드별 성공 조건, 사망/포기 | 사전 성공 마감일 없음; 사망/명시적 종료 |
| 공간 | 회차 시작 지역/자료 고정 | 동일 영역, 무한 지도 확장/리스폰 없음 |
| 시간 | 일일 생활 주기 및 가변 행동 후보 | 같은 권위 시계, 연도별 초기화 없음 |
| 사건 | 고정 anchor + 외생 변주 | 이후 승인된 일반 환경/생활 사건의 rolling 계획 |
| 목표 | 생존과 명시된 모드 종료 | 살아남기, 실제 누적 기록, 자발적 목표·안정기 |

대안 A를 우선 권고: 별도 선택한 무한 회차에서 같은 고정 역사를 재사용하여 종전/재난 종료 이후에도 생활·복구·환경/관계가 지속되도록 한다. 대안 B는 독립적인 가상 초기 상황에서 전체 서사 종료를 미리 정하지 않는 모드이며 후속 콘텐츠 결정. 기존 시나리오의 종결일 재추첨이나 무한 전쟁 아님. 모드/규칙 판본은 시작 시 고정, 기존 저장의 무음 변환 금지. 명시적 계속 플레이 옵션은 별도 저장 정책 검토. UI P7 미정.

## 3. 유한 자원과 장기 지속성

무한은 사전 성공 deadline이 없다는 뜻이지 무한 재고나 보장된 영구 생존이 아니다. 잔량 = 초기 + 실제 인수된 공급 + 허용된 자연 획득 - 소비 - 손실 - 외부 이전. D24 유지: 제한적 채집/수렵, 유한 지원·교역, 보존·수리·시설 기능 회복을 연구하고 농어업/축산 생산·양식/대규모 자급 또는 도시 경영은 제외한다. 실제 원천과 수령·회복 제약 검수. 재방문/날짜 전환마다 자동 재고 초기화하지 않음. 회복·평온한 기간을 허용하며 무조건적 난이도 상승이나 자동 재난/자원 지급 금지. 부족으로 사망하거나 정체될 수 있다. 장기 생리/품질/사회 모델과 실제 반복 조작 비용은 P3~P6.

## 4. 추가 기술 계약

- 제품 종료 v1 duration/evacuation 및 양수 deadline 계약 보존. 별도 버전의 명시 no-deadline 개인 종료 kind 후보. 거대한 가짜 마감일이나 Infinity 사용 금지. 사망 불가역, 명시 종료와 단순 저장/앱 종료 구분.
- U176의 고정 외생 manifest는 시나리오에 적합. 무한 모드는 미래 일반 환경/생활 계획의 append-only authority 계약 필요. 이전 계획/결과/진행 중 episode·job·자원 receipt·seed/판본 유지. stable opportunity ID 및 keyed selection, 생성 구간과 실제 작중 진행 분리. 동일 저장/읽기/방문으로 재추첨 금지. chunk 길이/가중치 미정, 실제 군사 일정/확률·피해 미포함.
- 장기 hot queue/권위 상태와 checkpoint/불변 archive 분리 후보. 중요 actor ID·이력/원천/receipt의 유일성 유지, 임의 삭제 금지. 30/90/365/730일은 검증용 horizon일 뿐 게임의 성공 마감일 아님. 실제 저장 용량·CPU/RAM/속도 및 사람의 플레이 반복/밸런스 검증 필요.

## 5. 실제 기존 코드 호환성 감사

[실행 코드](../experiments/u178-endless-mode-compatibility-audit.mjs) · [결과](../experiments/u178-endless-mode-compatibility-results.json). U176 blob `2c486f70beb542120fa27c1a89226b467c612abd`의 실제 함수에 별도 audit block 삽입(원본 변경 없음), 고정 입력3개 및 실제 종료 코드 blob `b54abaac4d6d89bc0b9f82810fd794fb2be72a90` 본문을 이용하여 격리 JS 실행. 8/8 감사 단언, 유한 정책 성공/무한·null deadline 거절 확인. 첫 audit 시도는 종료 본문 eval 래퍼의 줄바꿈 escape 오류, 수정 후 정상 실행. Native pin 검증 실행 스크립트 작성, 이번 native/CI 미실행. 감사는 무한 모드 구현 테스트가 아님.

| 경과일 | 고정 anchor | journal 항목 | P 일별 기록 | JSON 문자 수 |
|---:|---:|---:|---:|---:|
| 56 | 6 | 24 | 56 | 27741 |
| 365 | 6 | 26 | 365 | 90223 |
| 730 | 6 | 26 | 730 | 163224 |

365/730일 clock 진행·고정 종결 사실 유지, JSON 중간 복원/직접 비교 일치, 자동 재고 생성 없음, 기존 사건 종결 뒤 동적 일반 행동 완료. **미래 사건 append는 manifest binding 때문에 거절**(의도된 유한 시나리오 계약). P가 730일 생존한 결과는 완전한 생리/자동 소비 모델이 없어서 실제 생존성 증거가 아니다. 일별 기록 및 JSON 문자 수 증가 관찰은 디스크/CPU/RAM/속도 측정이 아니다. 실제 제품 종료 정책 무한 미지원.

## 6. 이관 및 게이트

[구조화 계약](research-data/endless-mode-contract-v0.1-2026-12-03.json) · [종료 장부 v0.15](research-data/p1-research-closure-register-v0.15-2026-12-03.json). U177의 기존 175/175 및 12 native 재현 증거 보존, 무한 연구 결과와 합산하지 않는다. 시나리오 기술 기준선은 유지하며 P1 최종 범위/내용 승인 R6 미결.

| 단계 | 이관 및 인수 조건 |
|---|---|
| P2 | shared region/calendar and repeated seasons; approved civilian profiles; same fixed binding; multi-year calendar boundaries |
| P3 | finite sources, explicit supply/renewal and functions; conservation, depletion, no respawn, actual source receipts |
| P4 | needs, costs, maintenance, interruption and personal termination; legacy parity, no free waiting/guaranteed survival, mode-scoped actions |
| P5 | rolling civilian opportunities, actors, relations, knowledge; immutable deterministic prefixes, no information leak, finite resources |
| P6 | long-run stress and human balance; multi-horizon failure/replay/storage/runtime/meaningful-choice evidence |
| P7 | mode choice, save/quit/end UX; no involuntary mode switch; UI not fixed |

공통 P2 지역/계절 연구에 두 모드의 재사용 계약을 반영하는 방향 권고. '계속'을 56일/혼합형 세부 시간/무한 출시의 최종 승인으로 해석하지 않음. 신규 제품 코드/의존성/브랜치/PR/이슈 없음.
