# U222 — 원인 공개·탐구형 힌트·조건부 생존 지식

2026-12-04 KST · U221 `7941b67bbff4b17e0515c4a8aaf2be023a8e7c2d` 후속. 사용자 제안의 정정: 직접 기술 정답을 가르치기보다 원인은 공개하고 질문형 힌트로 자발적 탐구를 유도한다. 주목적 생존 게임, 교육적 가능성은 검증 대상. 기본 방향 반영, UI/효과/최종 구현 미승인. [계약](research-data/u222-cause-and-inquiry-hint-contract-v0.1-2026-12-04.json) · [검증](../experiments/u222-cause-and-inquiry-hint-audit.mjs).

## 근거
- [Design of an Impulse-Debriefing-Spiral for Simulation Game Facilitation](https://doi.org/10.1177/10468781211006752): Reflection opportunities during play and at the end; learning transfer as distinct aim. Facilitated simulations; no single-player efficacy conclusion. 2026-12-04 공개 초록/HTML 검색 발췌.
- [The Role of Reflection in Learning with Simulation Games](https://doi.org/10.1177/10468781231194896): 2023 quasi-experimental seminar study of structured open reflection questions and game experience/self-reported learning. Management seminars and group reflection; not evidence for this game. 2026-12-04 공개 초록/HTML 검색 발췌.
- [Does individual or collaborative self-debriefing better enhance learning from games?](https://doi.org/10.1016/j.chb.2013.06.001): 2013 study compares question-supported self-debriefing conditions; game score and knowledge score not associated in that study. Specific game and sample; no universal optimal method. 2026-12-04 공개 초록/HTML 검색 발췌.
질문형 자기 성찰의 가능성을 뒷받침하나 본 게임의 몰입/학습 효과나 최적 힌트 강도는 입증하지 않는다.

## 기본 피드백
| 단계 | 표시 | 제한 |
|---|---|---|
| 플레이 | 인물의 관측·기억·보고·이상 징후 | 숨은 실제 상태, 미래와 정답 자동 공개 금지 |
| 종료 | 실제 기록으로 뒷받침한 직접/기여/미확인 원인, 선택/조건을 되돌아보는 질문 1~2개 | 정답·최적 행동·강의 자동 노출 금지 |
| 선택적 탐구 | 중립적 조사 키워드/검토된 공식 자료, 당시 행동 기록 상세 | 강제 검색/시험/해금, 실제 위험 판단을 게임 결과로 대체 금지 |

실제 안전 정보의 자발적 조회와 게임 내부 정답 공개는 다른 문제. 이용자가 요청하면 검토된 현실 근거에 접근 가능하도록 하되 기본 종료 화면에는 해설을 강제하지 않는다. 중요한 안전 사실을 사망 보상이나 비밀로 만들지 않는다. 틀릴 수 있는 인물 발언과 권위 있는 설명을 구별한다. 힌트는 정확한 조건 차이를 질문하고 기술 자체가 잘못되었다고 암시하지 않는다. 실행 성공/실패, 기술 적용 적합성, 운, 현재 알려진 정보, 건강 결과를 구분. 원인은 실제 회차에 확정된 관련 기록만 사용하며 단순 시간 선후로 사인을 만들어내지 않는다. 미확인 원인은 미확인. 생존/포기 및 아차사고에도 선택형 회고를 제공할 수 있다. 힌트 열람은 세계 상태·시간·보상을 바꾸지 않음. 실제 사망/의학/환경 피해 추정 없음.

## 합성 UI 문구 예시 (미승인)
- water.treat: 원인 예시 「오염된 식수 섭취가 건강 악화에 기여했다.」 / 힌트 「물이 맑아졌다는 것과 물이 안전해졌다는 것은 같은 의미였을까?」 / 선택형 키워드: 오염 유형별 물 처리, 공식 식수 이용 안내
- fire.heat: 원인 예시 「거처에서 발생한 일산화탄소 노출이 사망에 기여했다.」 / 힌트 「따뜻해진 거처에서 공기의 상태도 변하지 않았을까?」 / 선택형 키워드: 일산화탄소, 실내 연소 안전
- food_process.cold: 원인 예시 「품질이 저하된 식품의 섭취가 건강 악화에 기여했다.」 / 힌트 「전기가 돌아오기 전, 음식에는 어떤 변화가 있었을까?」 / 선택형 키워드: 정전 이후 식품 안전, 보관 이력
- navigation.detour: 원인 예시 「침수 구간에서 발생한 가상 사고가 직접 원인이었다.」 / 힌트 「지도에서 보이는 도로와 실제로 이동할 수 있는 도로는 같았을까?」 / 선택형 키워드: 침수 도로 안전, 재난 시 통행 제한
위 문구는 가상의 확정 기록이 있는 경우의 예시이며 실제 임상 결과, 특정 상황의 정수 효과 또는 현실 안전 지침을 뜻하지 않는다. 원인 미확인일 때는 근거 없는 특정 기술 힌트를 연결하지 않는다. 카드/질문은 사전 작성·검수·버전 관리; LLM 즉석 사인/현실 안전 사실 생성 금지.

## 검증 및 다음
U221 37개 행·U220 물 처리 불변식 및 8개 pin 유지. connector JS 23/23 정적/합성 projection 통과. 실제 엔진 원인 기록/UX/학습 검증 아님. R10 성인 5~8명 형성평가 후보: 원인만 vs 원인+질문; 동등한 사건/정보 조건, 순서/기존 지식 기록, 다른 상황에서 기술 적용 판단, 오해/확신, 자발적 자료 조회, 재도전·몰입·스포일러 부담을 별도 측정. 연구 종료 시 확인된 안전 오해 교정. 참가자 0, 실제 교육 효과 미검증. U222에 사용자 방향 우선 기록, 이전 예정 대표 기술 계약·참고작 비교는 U223으로 이관. D24~27/U21, P1 R6/P2-E 마지막/P3 보류, 443/31/1119 유지.
