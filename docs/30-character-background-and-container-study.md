# U30 인물의 생활 배경과 생존가방 종류 연구 v0.1

**U43 갱신(2026-12-01):** [46](46-context-dependent-resource-value-study.md)에 의술·코딩 등 과제별 숙련과 필요한 지원 조건의 가치를 연결했다. §2의 남아 있던 D16 현재 적용 문구를 U36 조건부 현장 거래·교환에 맞췄다. 당시 가방 사양·정적 비교·Identity/Capability 구분은 보존한다.

- 기준일: 2026-11-30 / Asia/Seoul. 기준 커밋 `9da8d3f07bfab05465c7916faa14e18bff08b590`.
- 사용자 제안: 현실에 기반한 직업·성별·나이 및 소지품의 차이, 천 배낭과 군용 더플백 등 가방 종류에 따라 가격·공간·내구·사회적 인식이 달라지는 구조.
- 관련: [R01 #3](https://github.com/JDeun/servive-game-project/issues/3), [R05 #7](https://github.com/JDeun/servive-game-project/issues/7), [R06 #8](https://github.com/JDeun/servive-game-project/issues/8), [R07 #9](https://github.com/JDeun/servive-game-project/issues/9), [R08 #10](https://github.com/JDeun/servive-game-project/issues/10), [R09 #11](https://github.com/JDeun/servive-game-project/issues/11), [R10 #12](https://github.com/JDeun/servive-game-project/issues/12), [R11 #13](https://github.com/JDeun/servive-game-project/issues/13). [생존/장비](23-survival-character-and-items-study.md), [사회](25-social-agents-and-information-study.md), [지도](27-location-data-and-exploration-study.md), [시나리오](28-scenarios-events-and-long-term-world-study.md), [회차 경제](29-progression-economy-and-replay-study.md).
- F=공개 자료 사실, I=해석, H=검토 가설, V=검증 질문. 직업/나이/성별에 대한 현실적 근거를 가상 인물 설계의 출발점으로 사용하되 실제 이용자의 신체/건강/직업/주소/가족 정보를 추정하거나 요구하지 않는다. 이번 조사로 특정 실제 외형의 약탈·공격 위험을 입증하지 않았다. 가방 비교값은 임시 가상 설계다. 제품 개발 동결 유지.

## 1. 근거

| ID | F: 확인 범위 | I: 적용 및 한계 |
| --- | --- | --- |
| S88 Project Zomboid | 개발사 Build 31(2015-03) 기록은 재난 이전 직업이 시작 숙련 및 학습에 영향을 주는 설계를 명시한다. | 과거 생활이 게임의 가능 행동/비용과 연결될 수 있다. 최신 특성/직업별 수치 또는 사용자 행동 검증은 아님. 좀비/전투/직업 포인트를 복제하지 않음. |
| S89 WHO 건강노화 | 기능적 능력은 개인의 신체·정신적 역량과 환경의 상호작용이며 같은 연령에서도 다양하다. | 나이는 생애 단계·서사에 사용할 수 있지만 일률적인 능력치 차감의 근거 아님. |
| S90 CDC Personal Needs / Disability Inclusion | 비상 준비에 개인별 필수 식품·의료 필요·보조기기·돌봄·생활용품과 지원이 관련된다. | 실제 필요한 물품/접근성을 별도 프로필 후보로 둔다. 임상적 효과·최소량/처방을 확정하지 않음. |
| S91 UNFPA/UNHCR | 2023-05 인도주의 상황의 월경 위생용품 키트 안내는 실제 이용자의 필요에 따른 품목 구성을 다룬다. | 위생 등 개인별 필요와 시설 접근을 설계 후보로 기록한다. 성별 표기만으로 월경/임신/질환을 추정하지 않고 명시된 가상 필요만 사용. |
| S92 커리어넷 및 BLS | 한국 커리어넷 전기공학기술자·설비조작원 자료, 미국 BLS 간호사/전기공 자료는 서로 다른 일과 관련 기술/훈련을 설명한다. | 직업은 경험/기술 후보와 일상 장소의 맥락. 직업명만으로 능숙함·현장 장비·출입 자격·실제 인명구조/의료/전기작업 능력을 보증하지 않음. 국내 직업별 실제 소지품 통계 아님. |
| S93~96 가방 자료 | 제조사/판매자 사양과 REI 가방 가이드는 용량·자체 무게·프레임/핏·개구부·재질·구획의 차이를 설명한다. | 물리적 제약의 다양성. 외형·가격·재질만으로 내구/최대 허용 중량 또는 범죄 위험을 추정할 수 없음. |

## 2. 인물의 배경과 실제 상태 분리 (H)

캐릭터 설정은 단순 직업 선택 후 고정 능력치 보정표가 아니다. 각 속성에 하나의 명확한 책임을 부여한다.

| 층 | 필드 후보 | 영향을 받는 규칙 |
| --- | --- | --- |
| Identity | 가상 인물 이름/외형/성별 또는 미지정/나이·생애 단계 | 인물 표현과 서사의 맥락. 신체 수치·범죄/신뢰/도덕성 자동 계산 금지 |
| Background | 직업/이전 직업, 생활 패턴·경험 | 직업 관련 지식/기술·시작 장소/생활권·사회 관계/물품의 후보 |
| Capability | 명시한 이동/활동·숙련·보유 지식/도구·도움 필요 상태 | 실제 행동 가능 조건 및 비용. 성별·나이·직업과 독립적으로 수정 가능 |
| PersonalNeeds | 가상 인물별 위생·식품·보조기기·의료/돌봄 필요 | 실제 자원 및 서비스 접근 조건. 건강 정보 입력 강제 금지 |
| DailyLife | 거주·일터·학교/일과, 돌봄 관계, 일상 휴대품·보관 위치 | 시작 조건·접근 가능 소지품·계획·동행자 |
| RunSnapshot | 선택한 프로필/위치/가방/아이템/기술·관계·규칙 버전 | 저장·재도전 비교와 동일 조건 재현 |

역할 예시(모두 가상): 사무직의 업무 기기와 출퇴근, 설비 관련 경험이 있는 작업자의 관련 지식/도구, 간호사의 돌봄 경험, 학생의 학습/통학, 양육자의 돌봄/가정 비축, 은퇴자의 이전 직업/지역사회 경험. 직업별 실제 소지품은 조사 대상이지 지급이 확정된 아이템 목록이 아니다. 관계나 기관의 자격/지원은 실제 가용 조건·동의와 별개다. 준비 단계와 준비 P의 경계를 유지하고 현장 거래·교환은 U36 이후의 시설 운영·재고·접근·상대 수락 조건을 따른다.

동일 성별/나이라도 신체·기술·생활환경이 다를 수 있고, 동일한 능력과 필요의 가상 인물은 정체성 표기만 바꿔도 기본 물리 계산이나 경제 보상에서 불이익이 발생하지 않아야 한다. 생애 단계에 관련된 개인 필요/생활상의 차이는 사용자 선택·사전 설정된 가상 맥락으로 표현한다. 실제 사람의 정체성으로 위험 또는 특정 NPC의 행동을 자동 예측하지 않는다. 미성년자·보호자/가족의 역할과 표현 수위는 별도 검토하며 첫 후보에서 아동을 직접 조작하는 콘텐츠는 확정하지 않는다.

### 2.1 시작 방식과 물품 출처

- 빠른 시작: 설정된 가상 인물, 가상 지역, 기본 가방의 예시. 실제 생년월일·성별·건강 정보 없음.
- 자유 설정: 사용자 선택의 가상 프로필. 자신과 유사하게 만들거나 전혀 다른 인물 선택, 기본값/건너뛰기 제공.
- 시나리오 인물: 동일한 조건으로 다른 판단을 비교하기 위해 작성된 인물/관계/물품 및 공개 브리핑을 고정.
- 일상 휴대품(EDC)과 미리 준비한 배낭/집·직장 비축, 회차 구매 장비를 구분. 캐릭터의 직업이 특정 장소의 물품을 자동 소유하도록 만들지 않는다. 위치/접근 권한 없이 원격 비축이 가방으로 이동하지 않음.
- 실제 소지품을 그대로 입력하거나 실제 위치 기록을 강제하지 않는다. 오프라인/권한 없음·수동 가상 생활권 모두 플레이 가능한 후보.
- 재도전 시 프로필과 시작 물품/가방, 예산, 지도 지식과 관계의 스냅샷을 비교 가능하게 유지한다. 새 가상 인물로 시작하는 것과 기존 회차 편집을 구분.

## 3. 가방은 하나의 아이템이 아니라 휴대 컨테이너

### 3.1 실제 사양 표본 (F)

아래는 가방의 설계 축을 발견하기 위한 비군용 공개 사양 표본이며 구매 추천, 내구성 실측이나 개인의 휴대 안전 한도가 아니다. 제조사별 세대/사이즈·판매 지역·측정 방법이 달라질 수 있다.

| 사례 | 공개 사양 | 확인한 차이 |
| --- | --- | --- |
| Fjällräven Kånken F23510 | 16L, 300g, Vinylon F, 단순 스트랩 | 가벼운 일상용 가방도 내구/방습 특성을 표방함. '천 배낭=약함'의 일반화 불가 |
| Patagonia Black Hole Duffel 40L #49339 | 40L, 1045g, 900D 재생 폴리에스터 립스톱/TPU 적층 | 큰 개구부와 탈부착 스트랩, 보강된 바닥. 더플백도 휴대 방식이 다양 |
| Osprey Atmos AG 50 (REI 판매 사양 C15538, S/M) | 50L, 4lb 6.23oz, 내부 프레임, 조정형 등판/허리벨트 | 큰 자체 무게와 하중 지지·핏·구획 설계가 공존. 리터로 적정 실제 휴대 중량을 계산할 수 없음 |

가방 형태(백팩/더플/손가방), 재질/봉제/보강, 하중 지지와 핏, 현재 손상 상태, 공간 형태/구획은 별개다. 공급자의 내구/방수·내마모 마케팅 표현은 비교 시험 결과가 아니다. 군용 더플백 전체의 물성/가격을 대표하는 표본은 확보하지 않았으며 별도 연구가 필요하다.

### 3.2 ContainerDefinition / ContainerInstance 후보 (H)

| 층 | 최소 속성 후보 |
| --- | --- |
| 정의 | 종류/구획별 격자 형태, 자체 질량, 허용 총중량, 가격/획득, 휴대 방식/손 점유·핏, 개구부/정리 접근, 재질·보강·보호 특성, 허용 착용/설치 위치 |
| 상태 | 고유 ID·소유/위치, 실제 내용물, 장비 상태/내구, 실제 접근 가능 여부, 활성 휴대 위치 |
| 표현 | 일반 외형/상황에 따른 가상 사회적 인식, 관측/대화 조건, 물리 특성과 독립 |

휴대 부담에는 가방 자체·휴대품·착용품 등 포함 범위를 정의한다. 물품의 실제 질량을 줄이는 가중치와 하중 분산/피로 비용을 혼동하지 않는다. 내구는 가방의 구획/손잡이/잠금/봉제 등 추상 상태와 실제 사용·사건에 연결하되 모든 턴마다 고정 소모하거나 손상 시 전량 사라지게 하지 않는다. 손상 이후 접근/수납/이전/수리 가능성은 별도 가상 계약. 더플백의 큰 용량이 걷기/돌봄에서 항상 우월하지 않도록 휴대·작업의 제약과 비용을 비교한다. 실제 짐 운반법/경비·은닉·도난 대응 지침으로 제시하지 않는다.

구매/출처: 기존 고정 가방이 제공되는 시제품과 새 가방 구매형/이미 소유한 일상용 가방형을 비교한다. 구매형은 물품과 같은 시작 예산에서 지출하는 후보; 기존 가방이 있으면 소유 조건과 회차 준비 예산의 관계를 명시한다. 재난 시작 후 일반 구매를 재개하지 않는다. 가방 변경/이전은 모든 물건의 보관 위치와 실제 질량/배치를 보존하며 미완료 때 자동 획득/삭제 없음. 다른 가방을 담아 저장 한도를 우회하지 않음. 장비 중첩/중복 휴대 및 소유 규칙은 R05/R06와 연결한다.

### 3.3 가상 사회적 인식의 역할과 제한

사용자의 '황금고블린' 제안은 많은 물자를 가진 것으로 인식되는 인물에게 다른 생존자들의 관심·요청·갈등이 생길 수 있다는 **가상의 사회적 상호작용 후보**로 기록한다. 군용 외형이 현실에서 공격/약탈 위험을 증가시킨다거나 평범한 가방이 안전을 보장한다는 근거는 확인하지 못했다. 특정 가방/색/복장으로 의심·범죄·공격 확률을 일률 부여하지 않는다. 복장의 사회적 의미는 관측한 맥락, 상대의 경험/목적 및 대화에서 명시된 시나리오 조건에 따라 다를 수 있다. 실제 군용 표시·장비·소지품에 기반한 공격 대상 선별·회피 방법, 침입/경비 절차를 설계하지 않는다.

예시: NPC가 가상 인물을 구호 담당자로 오해하거나 함께 물자를 운반할 수 있다고 생각해 대화/요청을 할 수 있다. 대화로 인식이 바뀔 수 있고, 가방이 달라도 같은 상호작용이 발생하거나 아무 반응이 없을 수 있다. 도움/거절/정보 교환/관계 변화와 접근 가능한 대안을 비교한다. 가방의 실제 물품 목록을 타인이 자동으로 알지 못하고 플레이어도 상대의 숨은 의도를 자동 알지 못한다. 외형만으로 적대·사망·자동 피해를 발생시키거나 공격 성공률을 제공하지 않는다. 물자 갈등/상실은 기존 SOC 사건의 추상 계약과 연결. 사건의 관측·원인과 인물의 추측, 정신적 부담/음악·문구를 분리한다.

## 4. 가방 선택의 정적 비교 (실행)

기존 R09의 실제 카탈로그 8종/100P/고정 6×4, 8kg 상한은 그대로 남긴다. 아래는 가방 가격까지 같은 100P에서 지불하는 **독립적인 가상 가방 후보**이며 실제 제품의 리터·중량·가격·안전 한도를 변환한 값이 아니다. 기존 아이템 정의는 그대로 사용. 회전, 스택, 착용/설치·외부 보관은 제외한다.

| 후보 | 격자 | 자체 질량 | 가상 총중량 한도 | 가방 가격 |
| --- | --- | ---: | ---: | ---: |
| A | 4×3 | 350g | 4000g | 10P |
| B | 6×4 | 650g | 6000g | 20P |
| C | 5×6 | 1200g | 8000g | 30P |

K1=물 2/식량 2/담요 1, K2=물 3/식량 1/매트 1/담요 1, K3=매트 3/물 1(공간의 모양을 확인하는 스트레스 사례, 단독 생존 최적 가방이나 권장 품목 아님). 각 가방과 조합의 가격/질량/기하를 독립 JS의 비트마스크 배치 탐색으로 확인했다. 9개 비교 결과:

| 물품 | 가방 | 총가격 | 총질량 | 총칸 | 배치 | 종합 |
| --- | --- | ---: | ---: | ---: | --- | --- |
| K1 | A | 70P | 2650g | 10 | 가능 | 가능 |
| K1 | B | 80P | 2950g | 10 | 가능 | 가능 |
| K1 | C | 90P | 3500g | 10 | 가능 | 가능 |
| K2 | A | 90P | 3700g | 17 | 불가 | 배치 제약 |
| K2 | B | 100P | 4000g | 17 | 가능 | 가능 |
| K2 | C | 110P | 4550g | 17 | 가능 | 예산  제약 |
| K3 | A | 80P | 3300g | 20 | 불가 | 배치 제약 |
| K3 | B | 90P | 3600g | 20 | 불가 | 배치 제약 |
| K3 | C | 100P | 4150g | 20 | 가능 | 가능 |

K1은 세 가방에 모두 들어가고 A가 낮은 가격. K2는 B에서 예산·기하를 만족하지만 C의 가격을 포함하면 예산 초과. K3는 B에 면적상 20칸만 쓰더라도 모양 때문에 배치 불가하고 C에서는 배치 가능. A/B/C를 실제 가방 종류나 실제 최대 중량과 직접 대응시키지 않는다. 장비/내구/사회적 인식/신체 상태·회차 생존을 계산하지 않았으며 세 가방이 모든 게임에서 균형이라는 결론도 아니다. 후보를 확정하지 않고 R05/R09의 물품 표본과 비교를 보완한다.

## 5. 비교 계획 (V)

| ID | 비교 | 확인할 것 |
| --- | --- | --- |
| V-U30-1 | 같은 세계/가방에서 직업 지식·일상 휴대품·출발/관계만 변경 | 의미 있는 대안·비용·목적의 차이. 직업이 모든 기술/물품/출입을 보장하지 않음 |
| V-U30-2 | 동일 능력/필요·세계에서 나이/성별의 표현만 변경, 별도 필요 태그만 변경 | 불합리한 고정 신체/경제·사회적 불이익 없음, 개인 필요가 실제 자원/접근과 연결 |
| V-U30-3 | 고정 기본 가방 vs 여러 가방, 동일 예산/아이템/공개 정보 | 가격·기하·질량의 독립 제약, 휴대/설치·비축 및 내구/사용의 기회비용, 초안/이전의 보존 |
| V-U30-4 | 같은 가방 물성/내용/세계에서 작성된 상황의 NPC 해석·목적 변주 | 관측/추측과 실제 자원 구분, 외형만으로 필연적 위험·정체성 편견 발생 없음, 정보 비누출 |
| V-U30-5 | 같은 시나리오에서 프로필과 가방을 한 축씩 변경, 초기 프리셋 vs 자유 설정 | 재도전 동기·필수 제약 이해·조작 부담/접근성·GPS/개인정보 없이 완주 |

직업 6×가방 3×시나리오 4만으로도 72개 구성 후보가 생길 수 있다는 조합 예시다. 전체 경우의 수를 실제 시나리오 수나 재미로 주장하지 않는다. 공통 기능 태그와 상태/템플릿으로 재사용하고 한 번에 모든 조합을 구현하지 않는다. 실제 사람의 관찰, 물품 실측/권리/가격 표본, 구체 능력·필요/가방별 계수와 사건·프로필 채택은 아직 남아 있다. [R10 UX 연구](31-ux-onboarding-and-playtest-study.md)에서 입력/비교/결정 경험을 다룬다.

## 6. 출처 (2026-11-30 확인)

- S88 The Indie Stone [Status and Build History](https://projectzomboid.com/blog/status-and-build-history/), Build 31(2015-03). 개발 기록의 직업/특성 부분만 사용, 최신 버전 상세 규칙/실제 플레이 미검증.
- S89 WHO [Healthy ageing and functional ability](https://www.who.int/news-room/questions-and-answers/item/healthy-ageing-and-functional-ability) (2020), [Ageing and health](https://www.who.int/news-room/fact-sheets/detail/ageing-and-health). 나이·기능 개인차 및 환경. 생리계수로 전용하지 않음.
- S90 CDC [Personal Needs](https://www.cdc.gov/prepare-your-health/take-action/personal-needs.html) (2024-04-18), [Building an Emergency Kit](https://www.cdc.gov/disability-emergency-preparedness/people-with-disabilities/build-a-kit.html) (2024). 기존 S50 보완.
- S91 UNFPA [UNFPA-UNHCR Menstrual Hygiene Management Kit](https://www.unfpa.org/resources/unfpa-unhcr-menstrual-hygiene-management-kit-mhm) (2023-05). 공개 설명의 개인 필요/위생 범위. 부속 자료·보급량/개인별 안전시간 검증 없음.
- S92 커리어넷 [전기공학기술자](https://www.career.go.kr/cnet/app/base/job/jobView.m?SEQ=114), [전기설비조작원](https://www.career.go.kr/cnet/app/base/job/jobView.m?SEQ=1145) (개별 판본/개정일 미확인); 미국 BLS [Registered Nurses](https://www.bls.gov/OOH/healthcare/registered-nurses.htm), [Electricians](https://www.bls.gov/ooh/construction-and-extraction/electricians.htm). 직업의 업무 설명에 한정, 실제 한국 소지품/급여/능력 통계로 전용하지 않음.
- S93 REI [Backpack sizing & fit](https://www.rei.com/learn/expert-advice/backpack.html?sf44223252=1), 프레임/핏/용량·구조의 설명. 편집일 미확인.
- S94 Fjällräven [Kånken F23510](https://www.fjallraven.com/us/en-us/bags-gear/kanken/kanken-bags/kanken/).
- S95 Patagonia [Black Hole Duffel 40L #49339](https://www.patagonia.com/product/black-hole-duffel-bag-40-liters/49339.html?dwvar_49339_color=PCHS).
- S96 REI [Osprey Atmos AG 50 C15538](https://www.rei.com/product/C15538/osprey-atmos-ag-50-pack-mens). S/M 사양을 인용. 다른 세대/사이즈와 혼합하지 않음.
- S94~96은 제조사/판매자 공개 제품 페이지의 질량·용량·구조 표본, 내구 시험 및 군용 외형의 사회적 위험 근거 아님. 가격·실제 휴대 가능량·특정 재난 안전 비교 미검증.

관련 이슈는 열린 상태를 유지한다. 사용자 제안과 연구 후보를 확정 규칙으로 승격하지 않는다.

## 부록 A. 실제 실행한 정적 비교

아래 함수에 기준 커밋의 `scenarios/winter-evacuation-demo.json` 객체를 전달하면 표를 재현한다. 제품 소스나 회귀 테스트를 바꾸지 않는다.

```js
function compareContainers(cfg){
 const bags=[{id:"A",price:10,g:350,maxG:4000,w:4,h:3},{id:"B",price:20,g:650,maxG:6000,w:6,h:4},{id:"C",price:30,g:1200,maxG:8000,w:5,h:6}];
 const kits=[{id:"K1",counts:{water:2,food:2,blanket:1}},{id:"K2",counts:{water:3,food:1,mat:1,blanket:1}},{id:"K3",counts:{mat:3,water:1}}];
 function fit(bag,items){
   if(items.reduce((s,d)=>s+d.w*d.h,0)>bag.w*bag.h)return false;
   const sorted=[...items].sort((a,b)=>b.w*b.h-a.w*a.h),masks=sorted.map(d=>{
     const arr=[];for(let y=0;y<=bag.h-d.h;y++)for(let x=0;x<=bag.w-d.w;x++){let m=0;for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)m|=1<<(bag.w*(y+j)+x+i);arr.push(m)}return arr
   });
   const seen=new Set();
   function dfs(i,occ){if(i===masks.length)return true;const key=i+":"+occ;if(seen.has(key))return false;seen.add(key);return masks[i].some(m=>!(occ&m)&&dfs(i+1,occ|m))}
   return dfs(0,0);
 }
 const results=[];
 for(const kit of kits){
  const items=Object.entries(kit.counts).flatMap(([k,n])=>Array.from({length:n},()=>cfg.items[k]));
  const price=items.reduce((s,d)=>s+d.p,0),mass=items.reduce((s,d)=>s+d.g,0),area=items.reduce((s,d)=>s+d.w*d.h,0);
  for(const bag of bags){const cost=price+bag.price,totalG=mass+bag.g,geometry=fit(bag,items);
   results.push({bag:bag.id,kit:kit.id,itemPrice:price,cost,totalG,area,geometry,priceOK:cost<=cfg.budget,massOK:totalG<=bag.maxG,valid:geometry&&cost<=cfg.budget&&totalG<=bag.maxG})}
 }
 return {bags,kits,results}
}
// console.log(JSON.stringify(compareContainers(cfg), null, 2));
```

## U31 상태 의존 휴대 부담

[연구 32](32-condition-dependent-load-study.md): 가방 자체/구획·구조상 한도와 인물의 현재 부담을 구분, 컨디션 저하/회복에 따른 같은 무게의 이동·작업 비용 후보를 비교한다. 개인 정체성과 능력/필요 분리, 기존 물품 및 소유/위치/실제 질량 보존. 기존 가방 가격/중량 미변경.

## U43 / 직업·숙련과 상황별 과제 가치

[46의 기술 연구](46-context-dependent-resource-value-study.md#5-의술코딩-등-기술은-과제와-지원-조건에-연결한다)는 인물의 배경과 실제 수행 가능성을 구분한다. 의료 숙련·코딩·기존 도구 사용·데이터 정리·시스템 운용·전자/설비 수리는 같은 능력이 아니다. 필요한 과제, 도구/물자/전원/자료, 본인 상태·시간·동의와 기존 약속을 명시한다.

기술을 보유하거나 문서를 받았다고 과제가 자동 완료되지 않는다. 교육·연습·실행은 별도이며 누군가에게 지식을 전해도 전한 사람의 지식이 소모되지는 않는다. 작업에는 시간과 자원을 쓰고, 한 사람이 동시에 여러 장소의 요구를 수행할 수 없다. 관련 서비스의 필요가 변하는 것과 사람의 가치·권리는 구분한다.

WHO SARA와 KoboCollect의 공식 기능은 지원 조건과 오프라인 디지털 작업의 사례이며 개인 치료 성공률·코딩 생산성·모든 직업의 성장 계수를 입증하지 않는다. 구체 기술/시작품목·학습·거래 조건과 실제 사람의 이해는 남은 연구다.
