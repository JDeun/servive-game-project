# U211 — Disco Elysium: 인물 지각·내면·행동 결과 연구
2026-12-04 KST · 기준 main `91fbbb831e0336eae592122a8a8335fb41edf122`. 사용자 참고작 추가 요청. 문헌/계약 대조 H. D27 불변 거시 역사, D26 지역 고정, U168 UI 중립, U169 가변 후보, U21 구현 동결 유지. P2 선행 연구 중단 없음.

## 1. 공개 근거 F와 범위
| ID | 근거 | 확인 사항 |
| --- | --- | --- |
| DE-F01 | [공식 On skill checks, 2016-09-19](https://discoelysium.com/devblog/2016/09/19/on-skill-checks) | 개발 중 4속성/24능력, passive check가 내면 생각/감각과 일부 대화 후보를 제공. 주관적 판단은 틀릴 수 있고 무시할 수 있음. |
| DE-F02 | [공식 On active skill checks, 2016-10-06](https://discoelysium.com/devblog/2016/10/06/active-skill-checks) | 2d6, 능력·준비·환경 수정치, 조건부 재시도 white 및 일회 기회 red, 실패의 서사적 효과. 출시 전 설계 의도. |
| DE-F03 | [공식 Thought Cabinet, 2019-09-30](https://discoelysium.com/devblog/2019/09/30/introducing-the-thought-cabinet) | 경험/대화로 생각 획득, 숙고 기간 및 이후 능력·대화·평판 관련 효과; 유한 슬롯/스킬 포인트. |
| DE-F04 | [출시판 커뮤니티 Skills](https://discoelysium.wiki.gg/wiki/Skills) | 능력+수정치+2d6, 극단값 예외, 재개 가능한 white, 일회 red 및 수동 주사위 없는 passive. 2차 근거; 예외 전수 미검증. |
| DE-F05 | [GDC 2021 세션 소개](https://www.gdcvault.com/play/1027048/contactUs) | 분기 대화의 높은 작성 비용과 설계 과정에 관한 강연 소개; 강연 전체 시청 없음. |

직접 실행/원작 데이터 추출/정확한 판본별 전수 관찰 없음. 원작 대사, 이름, 아트, 수치, 성장 체계 복제하지 않음. 심리·의료·직업별 실제 확률이 아님.

## 2. 기존 연구 접점 H
| 원리 | 기존 계약 | 보완 후보 |
| --- | --- | --- |
| 인물별 단서·내면 | [24 정신 상태](24-psychological-state-and-adaptive-presentation.md), [156 관측/선택](156-actor-observation-and-conditional-choice-generation-study.md) | 관측 사실/추정/충동/대안의 분리, 인물 특성·경험별 해석 |
| 능동 판정 | [143 확률](143-energy-opportunity-cost-and-probabilistic-consequences.md), [144 행동](144-general-survival-possibility-and-choice-contract.md), [146 D27](146-fixed-macro-world-and-procedural-survival-architecture.md) | 하드 전제→실제 시도→가용 결과 분포; 확정적 행동은 난수 없이 |
| 실패·재시도 | [120 권위](120-canonical-world-interface-and-transition-contract.md), [203 부분 결과](203-selected-task-stage-time-and-partial-outcome-study.md) | 기회 identity·조건 변경, 이미 발생한 시간/효과 보존 |
| 신념 변화 | [55 자율 인물](55-autonomous-characters-beliefs-goals-and-decision-study.md), [85 사회 기억](85-npc-social-memory-and-open-source-audit.md) | 경험 receipt와 주관적 해석, 반증·수정 가능한 경향 |
| 대화 | [99 LLM](99-direct-npc-dialogue-feasibility-and-evaluation-study.md), [100 정책](100-contextual-dialogue-content-policy-and-contact-mock-study.md) | 작성 텍스트 기본, 직접 접촉의 선택형 intent/표현 LLM; 권위 변경 금지 |

## 3. 관측, 확률 및 실패의 경계 H
인물의 알려진 증거/수신 claim, 자기 상태/경험, 현재 접촉·행동을 입력으로 한다. 같은 대피시설에서 정비 경험자는 눈에 보이는 장비의 기능 단서를, 사회 경험자는 말과 행동의 불일치, 피로한 인물은 일부 단서를 놓칠 수 있음. 숨은 실제 재고/거짓말/감염/미래를 직업이나 공감으로 확정하지 않는다. 내면은 추정이나 충동을 제공할 뿐 실제 인물 지식/권리를 만들어내지 않음. 선택지 열람에는 시간·난수·자원을 사용하지 않고 명시 검사만 권위 관측을 변경. 이미 알려진 실행 가능 대안은 내면 표현만으로 차단하지 않는다. 정신적 부담을 폭력/도덕적 결함과 자동 연결하지 않음.

행동별 유효 결과만 선택(완전/부분 성공, 실패, 비용/기회 상실 등), 합 1·상호배타·불가능 결과 0. 2d6 비교는 가능하지만 기본 규칙으로 채택하지 않음. 실제 결과 분포는 실제 상태, 공개 추정은 actorView에만 조건화. 예시 H: actor가 두 상태에 0.5씩을 가정, 각각 완전/부분/실패 분포 (0.6,0.2,0.2), (0.2,0.3,0.5)이면 공개 추정은 (0.4,0.25,0.35). 숨은 실제 상태를 바꿔도 같은 actorView이면 공개 후보/추정 불변. 사전 분포가 없으면 불확실성 표시 후보; 실제 확률/노출 UX 미정.

재시도 (1) 일반 반복: 새 실제 비용; (2) 개선 조건: 같은 대상/기회/전략의 무의미한 재시도 차단, 새 도구/지원/접근 등의 관련 변화에 새 시도; (3) 소멸 기회: 해당 identity 종료. 동일 request는 receipt 재현, 재열람/저장 복원 재추첨 금지. 새 기회를 영구 금지하지 않고 실패의 이전 효과/시간 유지. 실패를 보상 파밍으로 만들지 않는다.

신념: 실제 경험→주관 해석→반복·반증→수정 가능한 경향→후속 평가/행동 제안. 같은 전언 재수신은 독립 경험이 아님. 신념으로 물리적 능력/실제 권리나 자산 증가 금지. 처음에는 기존 직업/경험/성향·상태와 NPC policy를 재사용. 24개 능력, XP·슬롯, 원작 UI/독백 방식 자동 도입 없음. LLM은 직접 접촉의 허용 intent 및 승인 결과의 표현 후보, 확률/세계 사실/권리/행동 효과의 권위 없음. 작성 응답 대체와 승인 결과 유지.

## 4. 검증 후보 V (미실행)
DE-V01 같은 truth의 다른 actor 관측; DE-V02 같은 actorView의 hidden-state 교체; DE-V03 결과 질량과 확정 행동; DE-V04 동일 request/재열람/복원; DE-V05 관련 조건 개선과 소멸 기회; DE-V06 부분/실패 후속 및 비용 보존; DE-V07 경험과 소문 및 반증; DE-V08 직접 접촉 fixed-text/LLM 및 대체; DE-V09 내면 과잉/접근성/비낙인 표현. P5 인물/사회/관측/확률, P7 표현/사람 관찰 및 #15/#12/#13의 후속 참고. 제품 실행/승인/확률 보정 없음. P1 R6·P2 게이트·P3 보류 유지.
