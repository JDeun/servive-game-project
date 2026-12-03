# U158 / U159 — 모든 생존 요소의 가능성과 행동 생성 계약

**U169 사용자 추가 명확화 (2026-12-03):** 각 턴의 선택지 수는 고정하지 않는다. 예: 집에서 박스를 창문에 덧대는 물품 전용, 물 소비, 외출 등 서로 다른 행동 계열이 동시에 후보에 존재할 수 있다. 특정 사건에 대응하는 분기만으로 턴의 선택지를 제한하지 않는다. 현재 장소·접근 가능한 대상·소지품·기능·신체·지식·관계·작업 상태에서 행동 의도와 매개변수의 후보 집합을 도출한다. 상황 대응 후보와 자발적 일상/탐색/이동/사용 후보를 합치되 동일 의도/대상/매개변수의 중복은 제거한다. 실제로 알려진 조건에 따른 후보 생성과 권위 상태에 따른 실행 검수를 분리하며, 숨은 상태를 통해 선택지 존재 여부나 확률을 누설하지 않는다. 후보는 한 개 또는 여러 개일 수 있고 종료 상태에서는 0개일 수 있다. 살아 있는 상태에서 0개가 되는 경우는 작업 진행·중단·대기 및 미지원 규칙 여부를 명시적으로 조사한다. 이는 선택 가능한 행동 수에 대한 결정이지 한 턴에 여러 행동을 동시에 확정하는 계약은 아니다. 순차/복합 작업/병행 가능성은 후속 검증 사항이며 기존 U138의 한 인물 한 활성 의도 기본 후보를 변경하지 않는다. 선택지 조회는 세계 진행이나 비용을 발생시키지 않고 선택한 행동의 실제 비용·진행·결과에 따라 세계 상태를 갱신하고 후보를 재평가한다. UI/카드/버튼 수/표현은 U168에 따라 미정이다. 예시 행동의 구체 효과·실행 조건·수치 확정은 아님.

**[D27](146-fixed-macro-world-and-procedural-survival-architecture.md) 적용:** 고정 원고·장면 삽입 순서·작성 manifest를 폐기하고 사용자 교정의 공통 행동·확률·정보 정책·잔류와 대안 원칙을 상태 기반 Action/Outcome Registry의 입력으로 보존한다. [이전 U158 판본](https://github.com/JDeun/servive-game-project/blob/41aa3d7681a651dc8c907c940fb54043614f9465/docs/144-general-survival-possibility-and-choice-contract.md) · [이전 28영역 감사](https://github.com/JDeun/servive-game-project/blob/41aa3d7681a651dc8c907c940fb54043614f9465/docs/141-prior-research-to-scenario-coverage-audit.md). 수치 및 실제 구현 미완료.

## 2. 모든 요소에 같은 질문을 적용한다

대상별 규칙은 **공통 행동 계약 → 기능군/상황별 기본값 → 실제 개체/인물의 예외 → 현재 세계와 개인 지식**으로 연결한다. 이는 [77 전체 카탈로그 행동](77-catalogue-wide-action-coverage-study.md)의 상속·위임·미정 구조를 상태 기반 전체 행동 생성에 적용하는 방식이다. 공통 적용은 모든 물건에 모든 기능을 주거나 각 요소마다 독립 주사위를 한 번씩 굴린다는 뜻이 아니다.

| 작성할 질문 | 원고에 필요한 내용 |
|---|---|
| 지금 무엇이 가능한가 | 실제 장소·인물·자산·기능·현재 몸·시간과 접근. 물리적 가능, 타인의 동의/권한, 인물이 아는 것을 구분 |
| 무엇을 하거나 미룰 것인가 | 선택한 의도, 대상, 유지/중단·기다림·대체·요청·사용·이동 등 실제 행동. 아무 행동도 하지 않는 동안에도 어떤 작중 활동으로 시간을 보낼지 명시 |
| 무엇이 확정 비용인가 | 이미 지난 시간, 실제 사용량, 이전·소유/보관, 파손된 부분과 기능. 부족 자체를 자동 외출 명령이나 즉사 판정으로 바꾸지 않음 |
| 무엇이 불확실한가 | 사건의 발생/무발생, 상대 반응, 탐색·작업의 완료/부분 완료/중단, 발견·수신·해석, 피해·발병·이후 경과의 가능한 차이 |
| 무엇이 함께 변하는가 | 몸·물건·위치·환경·타인의 몫·정보·관계의 결합 결과. 같은 원인에서 생긴 손실을 두 번 적용하지 않음 |
| 언제 알 수 있는가 | 즉시 보이는 결과, 나중에 드러나는 변화, 끝내 모르는 원인. 실제 결과와 개인이 안다고 믿는 내용을 분리 |
| 다음에 무엇을 선택할 수 있는가 | 계속 버티기·다른 방식·추가 지원·새 시도·이동·포기. 이미 발생한 비용은 남고 실제 새 시도에는 새 시간/행동이 필요 |

모든 대상의 동일 질문에 `적용`, `실제 대상에 위임`, `현재 불가`, `범위 제외`, `수치/결과 미작성`을 구별한다. 미작성인 개별 행동을 확률0의 불가능으로 바꾸지 않는다. 반대로 이름만 있는 항목에 기능·자원·효과를 만들어 넣지 않는다. 현재 카탈로그의 기존 미정31규칙/1,119칸을 이 시나리오 문서만으로 해결했다고 세지 않는다.

### 2.1 확률이 들어가는 지점

1. **세계와 실제 상태:** 거시 연표는 D27에 따라 불변이며 지역 조건·초기 배분·국지 사건 기회만 변주한다. 일단 존재하는 물건/오염·파손·관계 이력은 관찰할 때마다 다시 생성하지 않는다.
2. **사건 기회:** 실제 시간·장소·행위자가 만든 기회에서 발생 여부와 유형을 선택한다. 아무 일 없이 지나는 결과도 가능하다. 집에 있어도 세계와 다른 인물은 진행한다.
3. **행동 결과:** 선택한 행동과 현재 상태에 맞는 결과 묶음을 고른다. 부분 성공, 새로운 부담 없이 완료, 일부 손실, 심각한 피해 등이 가능하며 유효 후보가 상황마다 다르다.
4. **후속 경과:** 원래 사건의 결과가 나중에 드러나거나 새로운 상황·지원·행동에 따라 경과가 바뀐다. 이미 뽑은 발병 결과를 매 턴 취소/재발시키는 방식은 쓰지 않는다.
5. **관측과 해석:** 같은 현실을 다르게 관측·기억·전달할 수 있다. 관측 실패가 실제 자산·피해를 되돌리지는 않는다.

큰 결과를 먼저 고르고 세부 결과를 조건부로 고를 수 있다. 예컨대 같은 오염 원천을 공유한 인물들의 결과는 공유 원인과 개인 차이를 함께 다루며 모두에게 독립적인 같은 확률을 붙이지 않는다. 완성된 경과를 미리 고정하는 비교 fixture와 단계별로 전이하는 일반 판본을 섞어 두 번 판정하지 않는다. 자세한 확률·상관모형은 설계 가설 H이며 현실 빈도가 아니다.

조건상 무조건 생기는 소비·이미 발생한 상태 변화와 우연한 사건을 구별한다. 건강0의 기존 DEAD, 실제 대피 완료, 마감 생존 같은 종료 계약을 새 확률로 뒤집지 않는다. 같은 저장·완료 사건 재표시는 결과와 난수 진행을 보존하고, 새 회차·새 유효 시도는 변주를 허용한다([92](92-deterministic-world-generation-and-run-persistence-survey.md), [95](95-dynamic-events-and-conditional-narrative-survey.md), [143](143-energy-opportunity-cost-and-probabilistic-consequences.md)).

**명령을 나눈 횟수는 새 확률 기회가 아니다.** 실제 활동·기기 가동·노출·경과 시간이 같으면 긴 대기 한 번을 짧은 대기 여러 번으로 나누어도 도움·습격·악화·수신의 추첨을 추가하지 않는다. 판정 기회는 실제 세계 사건·송신·노출·작업 진행의 의미 있는 단계에 연결한다. 실제로 다른 시각에 켜거나 새로운 장소/상대에게 접촉해 조건과 비용이 달라진 시도는 별개일 수 있다. 같은 송신 구간을 UI 조작상 나눈 것과 새로운 방송/청취 기회, 같은 건강 경과의 진행과 새로운 노출을 구분한다.

## 3. 부족은 선택을 좁히지만 한 행동을 강제하지 않는다

인벤토리의 식수·식량0, 몸의 현재 수분·영양·건강, 현장에 존재하지만 아직 확인하지 못한 대안은 서로 다르다. 재고가0이라는 사실만으로 그 순간 사망하거나 외출 버튼만 남기지 않는다. 그렇다고 잔류가 몸의 필요·세계 위험을 멈추지도 않는다.

| 행동 계열 | 실제 비용과 가능한 후속 |
|---|---|
| **남아 버티기·기다리기** | 실제 선택한 구간 동안 체류/휴식·몸과 환경·NPC·지원 기회가 진행. 무사히 버팀·상태 악화·새 접촉·위험 발생 모두 현재 조건에 따름 |
| **활동·사용·배분 줄이기** | 가능한 소비를 줄이고 다른 목적을 미룸. 기기를 끄기, 짐을 줄이기, 역할 분담 등 실제 효과만 반영. 생리적 필요나 현재 부상을 지우지 않음 |
| **현재 장소의 대안 찾기** | 이미 접근 가능한 물건/공간을 확인·전용·수리하거나 다른 기능을 사용. 별도 외출 없이도 실제 시간·재료·불확실성이 있음 |
| **타인에게 요청·교환·전달 받기** | 접촉·통신·시간·상대 동의/여력·실제 물류를 사용. 플레이어가 나가지 않아도 상대의 비용은 발생. 부탁=수락=전달로 합치지 않음 |
| **위험한 대체 사용·섭취** | 실제 원천의 사용량과 남은 몫, 기능/영양·수분 관련 작성 효과, 새로운 노출·지연 경과를 구별. 위험 원천의 존재와 사용 가능성이 전제 |
| **무단 확보·강압 등 기존 극단 행동** | 현재 상태에서 실제 실행 가능한 의도와 상대 피해·반응·관계 이력으로 처리. 사회적 금지를 물리 불가능으로 일괄 바꾸거나 성공 보상을 보장하지 않음 |
| **외출·이주·대피 시도** | 실제 경로·이동·짐·현재 노출·귀환/인계 비용을 쓰는 대안. 부족의 자동 후속이 아니며 실패/부분 성공/새 기회도 가능 |

위 계열을 모든 상태에 항상 일곱 버튼으로 표시하지 않는다. 현재 알려진 대안과 불확실한 확인 시도는 제공하되 숨은 자산을 메뉴로 누설하지 않는다. 할 수 있는 행동이 적거나 생존 가능한 경로가 없는 상태도 존재할 수 있다. 그때도 엔진이 플레이어 대신 위험한 섭취·공격·외출을 선택하지 않는다.

**버티기에는 작중 시간과 재평가 지점이 있다.** 사용자가 선택한 대기 구간이 끝나거나 실제 관측 가능한 중요한 변화가 생기면 현재 선택을 다시 판단한다. 규칙을 정했다는 이유로 체력이 낮아졌을 때 먹지 않기로 한 음식을 자동으로 먹거나 외출하지 않는다. 반대로 메뉴를 오래 읽는 현실 시간을 굶주림이나 방전으로 바꾸지 않는다.

위험 섭취를 거절하고 계속 버티는 행동은 자발적 회차 종료 `ABANDONED`가 아니다. 명시적으로 게임을 중단한 경우와, 위험을 감수하면서 생존 시도를 계속하는 경우를 분리한다.

## 4. 정보 수단의 사용 방식도 플레이어가 고른다

[44](44-communications-radio-and-rumor-study.md), [103](103-conditional-channel-reception-and-personal-knowledge-study.md), [115](115-conditional-broadcast-shared-energy-and-routing-study.md)의 수신 계약에 **언제·누가·얼마나·무엇을 근거로 사용할지**를 추가한다. 라디오 외에도 휴대폰 확인·통화 시도·게시 확인·다른 사람에게 질문하기에 매체별 비용과 조건을 적용한다.

| 정책 ID | 방식 | 선택의 의미와 대가 |
|---|---|---|
| IP-CONTINUOUS | 계속 켜 두기 | 실제 송신과 겹칠 기회는 넓어지지만 기기 소비·소리/출력·청취자의 활동과 수면 부담이 이어짐. 사람의 이해·정보의 진실성까지 보장하지 않음 |
| IP-MANUAL | 원할 때 불규칙하게 켜기 | 플레이어가 필요한 시점에 켜고 듣고 끔. ‘랜덤하게’는 이 자발적 불규칙 사용을 포함하며 기본적으로 엔진이 임의 시각에 기기를 켜는 뜻이 아님 |
| IP-PERIODIC | 정한 주기로 확인하기 | 시작/간격/한 번의 사용 길이/담당자/중단·재평가 조건을 정함. 주기는 계획이며 실제로 수행한 구간에만 정보와 비용이 생김 |
| IP-TRIGGERED | 정한 상황을 관측하면 확인하기 | 실제로 들은 경보·연락 약속·동료 귀환·기기 상태·일정 직전 등 개인이 알 수 있는 사건을 기준으로 사용. 숨은 보급 도착·미발행 정정·적의 내적 의도에는 반응할 수 없음 |
| IP-OFF | 당장은 사용하지 않기 | 현재 정보로 판단하거나 다른 실제 수단을 택함. 기기 소비를 줄일 수 있지만 새 소식은 누락될 수 있고 전언/현장 확인에는 별도 비용 |

IP-PERIODIC과 IP-TRIGGERED는 사용자가 말한 ‘정해진 상황이나 주기’의 두 하위 방식이다. NPC도 자신의 실제 정보·필요·동의로 정책을 선택하며, 플레이어가 공용 장비를 사용하겠다고 했다고 모든 NPC의 청취·협력이 자동으로 성립하지 않는다.

### 4.1 기준은 어디서 나오는가

| 근거 ID | 플레이어가 사용할 수 있는 근거 | 믿을 수 있는 범위와 재평가 이유 |
|---|---|---|
| IB-SCHEDULE | 실제로 들은 방송 편성/재연락 시간 안내 | 발표된 계획과 출처·수신 시각. 편성 변경·송신 중단을 보장 없이 감수하며 작가용 시간표를 처음부터 알지 못함 |
| IB-EXPERIENCE | 앞서 직접 확인한 반복·기기 사용 경험 | 몇 번의 관측에서 세운 추정. 반복 횟수가 적거나 조건이 바뀌면 같은 주기가 유지된다고 단정하지 않음 |
| IB-GOAL | 자기 이동/수령/교대 등 실제 알고 있는 목표 시간 | 출발 전에 확인, 상대와 약속한 시각에 확인 등. 그때 새로운 정보가 반드시 생기는 것은 아님 |
| IB-BUDGET | 현재 확인한 잔량과 다른 용도의 필요 | 앞으로 사용할 시간/기능에 맞춰 확인 예산을 정함. 남은 에너지로 누락된 과거 정보를 복구하지 못함 |
| IB-OBSERVED-CUE | 실제 관측한 환경·사람·통신 상태 변화 | 현재 감지한 신호로 확인을 시도. 경보의 뜻이나 통신 복구 범위를 미리 확정하지 않음 |
| IB-HABIT-GUESS | 생활 리듬·개인 습관·근거가 약한 예상 | 선택할 수 있지만 검증된 편성/최적 전략으로 표시하지 않음. 왜 그 기준을 택했는지와 틀릴 여지를 남김 |

주기는 전원 예산만으로 결정되지 않는다. 놓쳤을 때의 손실, 다음 실제 목표까지 남은 시간, 보고가 바뀔 수 있다는 추정, 대체 정보원, 수면과 당장의 작업이 함께 영향을 준다. 자료가 충분하지 않다면 근거가 약한 규칙을 세우거나 그때그때 판단하는 선택도 가능하다. 특정 분 간격을 재난 전반의 정답으로 고정하지 않는다.

### 4.2 실행과 충돌

계획만 세운 상태와 실제 장치가 자동으로 켜지는 기능을 구분한다. 자동 기능이 없는 기기는 담당자가 실제로 켜야 한다. 다른 작업을 중단하거나 잠에서 깨어야 한다면 그 활동 변화가 필요하다. 허용된 자동 기능·합의된 담당자만 예약 수행을 할 수 있고, 다중 조건이 같은 한 청취 기회를 요구하면 합쳐 처리해 중복 전원·정보를 지급하지 않는다.

알 수 없는 사건까지 예견하는 자동 경보, 공용 기기를 무단으로 계속 점유하는 권한, 맡기지 않은 돌봄·경계 업무까지 수행하는 동료를 만들지 않는다. 시간이 겹치는 업무에서는 플레이어 또는 실제 담당자가 우선순위를 정하며, 실패한 수행은 기록한다. 정책 수정은 앞으로의 행동을 바꿀 뿐 이미 쓴 전원·놓친 방송·현재 타인의 결정을 되돌리지 않는다.

## 5. 더 많이 들은 것과 더 정확히 안 것은 다르다

**세계의 실제 사건 → 발신자의 주장 → 송신/매체 → 기기의 수신 → 개인의 청취·이해 → 기억·믿음 → 다른 사람에게 전언 → 행동**을 구별한다. 일부 단계만 있을 수도 있다. 원문이 처음부터 틀리거나 오래된 계획일 수 있고, 정확한 원문을 일부만 듣고 잘못 해석할 수도 있다.

| 변형 위치 | 가능한 차이 | 보존할 구분 |
|---|---|---|
| 원보고 | 확인되지 않은 계획·범위 제한·후속 정정·작성된 잘못된 주장 | 발신자의 실제 주장과 세계 사실. 방송이라는 이유로 진실 판정하지 않음 |
| 전달/수신 | 지연·잘림·잡음·채널 차이·장비 방전 | 잡음이 자동으로 그럴듯한 새 문장을 만들지 않음. 그 이후 해석은 별도 |
| 청취/주의 | 처음·끝만 들음, 작업/수면으로 놓침, 반복 수신 | 같은 수신기의 실제 출력은 공유 원천. 사람별 깨어 있음과 주의가 다를 수 있음 |
| 이해/기억 | 조건을 빠뜨림, 숫자/시각을 혼동, 기존 믿음으로 해석 | 원문/당시 들은 조각과 현재 기억의 판본을 별도 보존. 모든 불완전 청취를 오해로 강제하지 않음 |
| 전언 | 요약·일부 생략·다른 표현·과장·실제 의도적 거짓 | 실제 발언자의 지식/동기/접촉. 전달 단계가 늘 때마다 반드시 왜곡되는 것도 아님 |
| 정정 수용 | 이전 판단 수정·보류·거절·범위 오해 | 정정이 발행됐다는 사실과 개인이 실제 받은 사실은 별도. 다른 NPC에게 자동 동기화하지 않음 |

정보량은 최소한 **접한 조각·중복을 제외한 내용·시의성·출처/범위의 확인·다른 근거와의 일치·지금 행동에 쓸 수 있는 정도**로 나누어 본다. 하나의 ‘정보 점수’를 많이 쌓으면 항상 유리하다는 규칙을 두지 않는다. 반복 방송을 오래 들으면 같은 주장에 더 확신을 가질 수 있지만 독립 근거가 늘어난 것은 아니다. 제한 청취로 중요한 정정을 제때 듣는 회차도 가능하다.

기록 UI에는 인물이 실제 받은 원문/조각과 알려진 시각·출처를 보존한다. 인물의 현재 혼동을 표현하더라도 기록을 몰래 바꿔 플레이어가 이미 읽은 문장을 없애지 않는다. 주인공의 의도하지 않은 폭력·섭취·이동을 ‘판단 착오’라는 이유로 자동 선택하지 않는다. 선택적 LLM 대화도 개인에게 허용된 기록과 현재 접촉 안에서만 표현하며 숨은 정답이나 새 자원을 만들지 않는다.

## 6. 위험한 대체 섭취와 이후 생존

사용자가 든 변기물·동물 사료·썩거나 상한 음식은 실제 원천이 있을 때 선택할 수 있는 게임상의 대안이다. 별도 ‘극단 선택’ 버튼이 자원을 생성하지 않는다. 변기 수조와 볼, 세정약품/침수 등의 이력, 사료의 종류·보관·원래 몫, 식품의 품질·위험 관련 이력은 같은 한 상태로 합치지 않는다. 좁은 사실 근거와 현실 지침의 적용 한계는 [145](145-risky-substitution-health-evidence-boundaries.md)에 기록한다.

[53 건강 연구](53-health-injury-illness-hygiene-and-recovery-study.md)의 소수 기능·episode 표현을 사용한다. 섭취량/원천 변화, 작성된 수분·영양 관련 효과, 실제 노출, 질환 여부, 증상 발현/관측, 이후 기능과 도움을 구별한다. 모든 원천에 하나의 발병률을 붙이거나 물품의 이름만으로 감염·즉사·회복을 확정하지 않는다. 몸에 들어간 것으로 기록한 양과 실제 몸 상태에 적용한 효과를 같은 숫자로 간주하지도 않는다.

### 같은 위험 선택 뒤에도 가능한 경로

| 경로 ID | 작성 가능한 경로 | 이후 판단 |
|---|---|---|
| HC-NO-ILLNESS | 해당 섭취에 따른 질환이 발생하지 않음 | 사용한 자산과 다른 결핍·피로는 남음. 다음 섭취나 다른 사람의 안전을 보장하지 않음 |
| HC-NOT-YET-OBSERVED | 현재 증상이 관측되지 않았으나 후속 변화가 아직 미확인 | 플레이어에게 ‘발병하지 않았다’는 숨은 정답을 먼저 주지 않음 |
| HC-ILL-RECOVER | 불편/기능 저하가 생겼다가 해당 작성 경과에서 호전 | 그동안 놓친 작업·소모·관계와 다른 손실은 복구되지 않음 |
| HC-ILL-HELP-EVAC | 아픈 상태로 버티다 실제 도움·이동 지원을 받아 기존 대피를 완료 | 도움을 요청한 사실만으로 구조·좌석·완치를 지급하지 않음. 완료 조건을 만족했을 때 EVACUATED |
| HC-ILL-STAY-SURVIVE | 아픈 상태로 거처에 남아 마감까지 생존 | 건강0이 아니고 실제 기간을 버텼다면 SURVIVED. 병이 낫지 않았다는 이유로 패배하지 않음 |
| HC-WORSEN | 경과 악화로 활동/섭취/이동 여력이 줄고 도움도 불성립할 수 있음 | 현재 가능한 재선택과 실제 피해를 진행. 건강0일 때만 기존 DEAD; 경과가 나쁘다는 문장만으로 먼저 종료하지 않음 |

이 표는 동일 시점에 더해서 적용하는 여섯 독립 확률표가 아니다. `HC-NOT-YET-OBSERVED`는 개인 정보 상태이고 나중에 다른 경로로 드러날 수 있다. 나머지도 하나의 작성 경과에 속한 단계 또는 끝의 관측을 나타낸다. 실제 질병률·생존 기간·섭취/처리법·치료 효과는 여기서 정하지 않는다.

먹지 않고 계속 버티는 경로도 같은 공통 시계를 쓴다. 섭취를 했다는 이유로 항상 나쁜 결과를 주거나, 거절했다는 이유로 구조를 보상하지 않는다. 아픈 사람이 실제 인계·대피를 완료했다면 생존 종료가 가능하며, 대피 후의 완치나 평생 안전까지 의미하지 않는다. 한 사람이 살아남았다고 동행자·아이·동물의 결과를 복사하지 않는다. 마감에 실제 이동 중이며 살아 있으면 기존 `SURVIVED_IN_TRANSIT`이고, 일반 마감 생존은 `SURVIVED`, 유효 대피 완료는 `EVACUATED`, 건강0은 `DEAD`, 명시적 회차 중단은 `ABANDONED`다.


## 7. 28개 주제의 상태 기반 커버리지

기존 U158 행동/결과/상태와 U156의 선행 연구 참조를 결합한다. 28개 주제의 규칙 후보이며 실제 전체 구현/확률 확정이 아니다. 미정31규칙/1119칸 유지.

| 주제 | 행동 후보 | 불확실한 결과 | 상태·비용 보존 | 선행 근거 |
|---|---|---|---|---|
| **COV01 인물·시작·기능** | 현재 물건으로 이탈, 일부 회수, 남겨두기, 도움 요청 | 회수의 발견·지연·도움·손상, 실제 지원 반응 | 시작 기능·소유·위치와 실제 회수·시간 | U30/U31 사용자 제안; 구체 프로필은 H. [30 §2](30-character-background-and-container-study.md)의 배경/실제 기능/필요/소유 분리, [64 DL01](64-ecology-seasonal-livelihoods-and-precrisis-life-study.md)·[66 DL02~05](66-domestic-support-seasonal-access-and-start-context-study.md)의 준비 A·경보 B·일상 C·진행 중 세계 D, [73 C06](73-concept-coverage-and-research-closure-audit.md) |
| **COV02 준비·예산·다회차** | 준비형 구성 선택·일부 구매 포기, 채택한 무예고 시작 | 채택된 초기 배분과 본편의 유효 기회·결과 | 이미 확정한 지출·공간·무게·초기 실물은 재추첨하지 않음 | D03/D05/D14/D16/D19 사용자 방향; D06 재추첨은 검토안. [01 §3.2·§4](01-concept-baseline.md), [02 §2·§3](02-systems-design.md), [29 §2·§3·U74](29-progression-economy-and-replay-study.md). [10 §9](10-game-mechanics.md)의 고정 예산은 이전 실험값 |
| **COV03 가방·하중** | 재배치·분담·짐 축소·잔류·다른 가방 사용 | 실제 운반의 지연·손상·부상, 분담 수락/거절 | 같은 물건의 위치·형상·무게·현재 손/이동 기능 | D03/D14/D19 사용자 방향, 개인별 한계와 가방별 차이는 U30/U31/U61의 구체화 H. [02 §3.1~3.4](02-systems-design.md), [30 §3](30-character-background-and-container-study.md), [32 §3·U61](32-condition-dependent-load-study.md) |
| **COV04 탐색·안개·지식** | 직접 확인·전언·기존 지식 사용·확인 보류 | 미확인 대상 발견/놓침, 새 보고 도달/누락 | 실제 재고와 개인의 확인 시각/범위 분리 | D02/D11 사용자 방향, U14 생활권 안개 검토안, D26 회차 지역 고정. [27 §2·§4·U103](27-location-data-and-exploration-study.md), [10 §7](10-game-mechanics.md), [121 §1~2](121-first-scenario-catalogue-scope-and-finite-manifest-study.md) |
| **COV05 도로·지형·접근** | 통과·우회·이동 방식 변경·대기·현재 장소 잔류 | 실제 새 경로 사건의 지연·중단·피해 | 현재 연결·차단·진행 거리·위치·소모 | D04/D08 사용자 방향. [57 §1~4](57-road-terrain-and-environment-catalogue-study.md)의 유형/현재 노면/모드 분리, [61](61-fictional-interior-space-abstraction-study.md)의 가상 내부 연결, [139 §5](139-korean-seasons-and-survival-pressure-contract.md) |
| **COV06 차량·연료·서비스** | 운행·정차/대기·하역·차량을 두고 보행 | 실제 고장·경로 사건·탑승 협의 | 연료/전원·좌석·화물·각자의 현재 위치 | 이동수단은 D04의 구체화 후보 H. [51 §4](51-shelter-mobility-and-relocation-study.md), [56 §4](56-building-facility-and-vehicle-catalogue-study.md), [74 OP04~06](74-facility-vehicle-state-and-catalogue-binding-study.md)의 상태·접근·연료/전원·실제 사용 |
| **COV07 거처·수용·이주** | 현재 거처 유지·기능 축소·보수·다른 자리 요청·이동 | 배정/협의·현재 공간의 손상·접근 변화 | 자리·사용권·기능·재고·미완료 작업 | D04/D15 사용자 방향. [51 §3·§5](51-shelter-mobility-and-relocation-study.md), [56 §2~3](56-building-facility-and-vehicle-catalogue-study.md), [65 §4](65-care-conflict-shelter-access-and-compound-disaster-study.md), [71 RP01~06](71-regional-recovery-relocation-and-finite-goals-study.md) |
| **COV08 물·용기·용도** | 배분·절약·섭취 연기·요청·현재 대안·위험 섭취·외출 | 확보/이전/유출의 결합 결과, 노출 뒤 미발병/질환 등 | 원천·용기·실제 사용/이전/유출·노출 이력 | D03/D15/D17 사용자 방향의 구체화. [23 §3~4](23-survival-character-and-items-study.md), [49 §4](49-item-taxonomy-and-abstraction-study.md), [139 §6.1](139-korean-seasons-and-survival-pressure-contract.md) |
| **COV09 음식·부패·냉장** | 현재 음식 사용·보류·배분·폐기·사료/손상 식품 사용·요청 | 실제 식품 사용과 이후 건강/관측, 운반·작업 결과 | 같은 lot의 보관·소비·남은 양과 원래 배분 대상 | U43/U44 사용자 연구 방향, D25 냉장 기능 추상화. [46](46-context-dependent-resource-value-study.md), [47 §1](47-food-decay-tools-and-faction-governance-study.md), [70](70-functional-equipment-abstraction-and-improvised-protection-study.md) |
| **COV10 부상·질환·기능** | 휴식·제한된 활동·지원/대리 요청·외출 없이 버팀 | 작성된 발병·호전·지속·악화와 실제 지원 | episode·현재 증상/기능·사용품·지원·시간 | D23 피해/사망 방향, U50 건강 연구 후보. [53 §2~6](53-health-injury-illness-hygiene-and-recovery-study.md), [50](50-item-distribution-medical-and-supply-study.md)의 현재 재고·서비스/접근 분리 |
| **COV11 위생·폐기물·잔해** | 정리·분리·이송·작업 연기·자리 변경·요청 | 실제 작업/처리 접근·노출의 후속 결과 | 쓴 물/시간, 폐기물·물건·잔해의 위치 | C02 최소 연구안 H. [63 §3](63-concept-coverage-and-household-daily-life-study.md), [66 §3](66-domestic-support-seasonal-access-and-start-context-study.md), [67 §4/P02~04](67-minimum-care-and-household-sanitation-scope-study.md), [73 CV01~03](73-concept-coverage-and-research-closure-audit.md) |
| **COV12 사계절·피복·젖음** | 피복 배분·건조·장소/작업 시각 변경·그대로 버팀 | 작성된 기상 변화와 실제 노출/작업의 결과 | 이미 젖은 상태·피복·거처 기능·노출 시간 | U03 및 U155 사용자 요구, D08/D17·D25의 최소 기능. [52](52-world-time-weather-sleep-and-field-supplies-study.md), [64 U83](64-ecology-seasonal-livelihoods-and-precrisis-life-study.md), [139](139-korean-seasons-and-survival-pressure-contract.md) |
| **COV13 수면·휴식·경계** | 잠·짧은 휴식·경계·교대 요청·청취 중단 | 수면 중 실제 사건·각성·교대 수락/미이행 | 실제 수면·담당자·가동 구간 | D17의 생존 방향, 구체 수면은 연구 H. [21](21-survivalism-duration-and-shelter-study.md), [52](52-world-time-weather-sleep-and-field-supplies-study.md), [139 §5](139-korean-seasons-and-survival-pressure-contract.md) |
| **COV14 정신 상태·기억·표현** | 받은 정보 재검토·새 확인·휴식·계획 유지/변경 | 새 실제 관측/대화에서 해석·반응·기억 차이 | 실제 겪은 사건·받은 기록·선택의 이력 | U25 사용자 제안; 계수·실제 타이머·선택 제한은 미확정 H. [24 §2~4](24-psychological-state-and-adaptive-presentation.md), [26](26-companion-conflict-and-loss.md) |
| **COV15 아이·가족·돌봄** | 직접 담당·인계 요청·동반·역할 재배분·외출 연기 | 실제 지원 수락·도착 지연·부분 수행·필요 변화 | 각자의 위치·기능·동의·시간·사용품 | U84 연구 요청과 C01 최소안 H; 아동 직접 조작/상세 발달·피해 표현은 미정. [63 §2](63-concept-coverage-and-household-daily-life-study.md), [65 §3/CF-P01~03](65-care-conflict-shelter-access-and-compound-disaster-study.md), [67 §3/P01](67-minimum-care-and-household-sanitation-scope-study.md), [73 CV01/CV03](73-concept-coverage-and-research-closure-audit.md) |
| **COV16 동물·유대·지원** | 동반 잔류·실제 위탁·먹이 배분·통로 대기/우회 | 동물 반응·수용·도움·접근 결과 | 같은 개체·위치·보호 관계·먹이·지원 기능 | U84/C01 연구 후보; D24 축산/번식/생산 제외. [63 §2·U83](63-concept-coverage-and-household-daily-life-study.md), [65 CF-P03](65-care-conflict-shelter-access-and-compound-disaster-study.md), [67 F03~04](67-minimum-care-and-household-sanitation-scope-study.md), [64](64-ecology-seasonal-livelihoods-and-precrisis-life-study.md) |
| **COV17 기기·전원·연락** | 상시/수동/주기/상황 사용·끄기·충전/대여 요청·버팀 | 실제 연결·수신·응답·확보 기회 | 기기별 가동·전원·호환·송수신 시각 | U40/U41/U121 사용자 연구 방향; 매체별 상세 H. [44 §3~6](44-communications-radio-and-rumor-study.md), [103 §1~2](103-conditional-channel-reception-and-personal-knowledge-study.md), [115](115-conditional-broadcast-shared-energy-and-routing-study.md), [116](116-shared-energy-facility-dependency-and-service-study.md) |
| **COV18 방송·소문·왜곡** | 청취·원문 대조·되묻기·정정/전언·확인 보류 | 수신 누락·전언 변형·해석·정정 도달 | 원문/원출처·실제 받은 조각·전달 시각 | U40/U41/U121 사용자 요구의 구체화 H. [44 COM01~07](44-communications-radio-and-rumor-study.md), [102](102-observation-authority-and-actor-revision-study.md), [103](103-conditional-channel-reception-and-personal-knowledge-study.md), [115](115-conditional-broadcast-shared-energy-and-routing-study.md) |
| **COV19 무기·도구·보호구** | 휴대·사용·넘김·보관 제안·회피/저항·사용 보류 | 행위별 이탈·부상·이전·손상/유출의 결합 결과 | 실제 소유·사용량·손상·위치·피해 | U44/U88/U90의 연구 방향, D23 양방향 위해·D25 최소 기능. [47 §2~5](47-food-decay-tools-and-faction-governance-study.md), [68 §6](68-catalogue-database-and-korean-equipment-study.md), [70 AB01~06](70-functional-equipment-abstraction-and-improvised-protection-study.md) |
| **COV20 자율 NPC·강압·세력** | 요청·거절·거래·회피·협박·약탈·반환·협력 | 실제 목적·필요·기억·관계에 따른 반응/행동 | 실제 이전·피해·목격·약속·각자의 지식 | D10/D21/D23 사용자 방향. [25](25-social-agents-and-information-study.md), [41](41-coercion-betrayal-and-cost-of-survival-study.md), [47 §3~5](47-food-decay-tools-and-faction-governance-study.md), [55](55-autonomous-characters-beliefs-goals-and-decision-study.md) |
| **COV21 선택적 직접 대화** | 고정 선택·질문·재확인·제안·중단 | 상대 답변·거절·오해·협의의 실제 결과 | 말과 실제 동의/이행 분리 | 대화 방식은 [98](98-integrated-technical-contracts-and-optional-dialogue-study.md)·[99](99-direct-npc-dialogue-feasibility-and-evaluation-study.md)·[100](100-contextual-dialogue-content-policy-and-contact-mock-study.md)의 선택형 H. [131 T08/G09](131-technical-research-convergence-and-handoff-audit.md)는 모델 채택·실측 전 보류 |
| **COV22 환경·복합 위험·유행** | 일부 공간 이용 중단·기능 축소·확인/지원 요청·이동 | 실제 노출·질환·관측·지원의 작성 결과 | 위험 상태·노출·episode·제한 공간·개인 지식 | U51 사용자 연구 제안; [54 §2~5/PH01~02](54-cbrn-environmental-hazards-and-outbreak-response-study.md)의 제한된 민간 생존 H. 전용 확산/방역 엔진은 채택하지 않음 |
| **COV23 수리·전용·회수** | 검사·수리·다른 용도·해체·작업 중단·그대로 유지 | 정의된 작업의 부분 회복·완료·중단·손실 | 원본·입력·산출·손실·중간 상태·시간 | U94/U96 사용자 연구 방향, 구체 작업 H; D25 최소 기능. [75](75-item-repurposing-and-opportunity-cost-study.md), [76](76-salvage-materials-and-interrupted-action-study.md), [77](77-catalogue-wide-action-coverage-study.md), [79](79-repair-maintenance-functional-recovery-study.md), [80](80-material-component-resource-lineage-study.md), [110](110-functional-repair-component-replacement-and-finite-input-study.md)·[111](111-repurposing-salvage-residue-and-space-action-study.md) |
| **COV24 유한 자연 획득** | 실제 후보 확인/시도·포기·기존 재고·요청 | 유한 대상의 발견/미발견·접근·확보/운반 | 대상 잔량·위치·소모·진행 | D24는 생산 제외와 허용 후보의 경계. [64 U83](64-ecology-seasonal-livelihoods-and-precrisis-life-study.md), [72 §4/U92-N01~06](72-finite-natural-resources-and-seasonal-acquisition-study.md), [73 CV02/CV06](73-concept-coverage-and-research-closure-audit.md) |
| **COV25 유한 공급·배분·가치** | 배급 대기·현재 재고로 버팀·분배·거래·요청·무단 확보 | 실제 배분/협의/운반의 좋은·중립·나쁜 결과 | 같은 packet/재고의 인수·이전·잔량 | D16/D23 사용자 방향, D24 생산 제외. [40](40-facility-economy-and-need-driven-expeditions-study.md), [46](46-context-dependent-resource-value-study.md), [50](50-item-distribution-medical-and-supply-study.md), [96](96-long-term-social-economy-and-finite-resource-survey.md), [117](117-long-horizon-finite-economy-and-shelter-study.md) |
| **COV26 서비스·접근·권한** | 요청·담당/시간 협의·기다림·현재 기능으로 버팀 | 실제 제공자 수락·지연·부분 제공·중단 | 예약·담당·접근·실제 제공·소모 | C04 연구안 H; 별도 행정/공동체 경영은 최소안 밖. [65 §4](65-care-conflict-shelter-access-and-compound-disaster-study.md), [66 §3](66-domestic-support-seasonal-access-and-start-context-study.md), [73 CV04](73-concept-coverage-and-research-closure-audit.md), [94](94-service-dependency-and-shared-resource-algorithm-survey.md)·[116](116-shared-energy-facility-dependency-and-service-study.md) |
| **COV27 거시 세계·시계·종료** | 잔류·휴식·도움받아 이동·실제 대피·계속 생존·명시적 중단 | 현재 국지 기회와 실제 행동 결과 | 같은 시계·불변 거시 연표·마감·건강·실제 대피 완료 | D08/D10/D12/D15/D18/D26 사용자 방향; 정확한 가상 일정은 H. [28](28-scenarios-events-and-long-term-world-study.md), [16](16-termination-policies.md), [134](https://github.com/JDeun/servive-game-project/blob/41aa3d7681a651dc8c907c940fb54043614f9465/docs/134-macro-world-scenario-contract-study.md), [138 §7](https://github.com/JDeun/servive-game-project/blob/41aa3d7681a651dc8c907c940fb54043614f9465/docs/138-survival-first-scenario-revision.md) |
| **COV28 감정·작은 목표·복기** | 약속 이행·반환·함께 있음·목표 변경/포기 | 실제 후속 접촉과 반응의 변주 | 살아남은 과정·피해·놓친 일·당시 알던 것 | D21 사용자 톤, U25 연출 제안, C07 최소 목표 H. [12](12-narrative-tone.md), [24 §4](24-psychological-state-and-adaptive-presentation.md), [33](33-art-audio-and-narrative-direction-study.md), [71 G01/G02](71-regional-recovery-relocation-and-finite-goals-study.md), [73 CV05/CV06](73-concept-coverage-and-research-closure-audit.md) |

## 8. 적용 순서
D27의 P1~P7 순서에 따른다. 모든 장면을 방문하는 방식 대신 현재 상태/기능/개인 지식에 따라 유효 행동과 결과를 구성한다. 실제 확률 수치/제품 실행/사람 관찰 미완료.
