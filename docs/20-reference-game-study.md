# 참고 게임 심층 비교 — 1차 문헌 분석 v0.1

**War Hospital 추가 참고작 연구 (2026-12-05):** 사용자 지정 작품의 기능·서사·인터페이스·톤앤매너와 배경/캐릭터 아트를 [연구265](265-war-hospital-reference-and-character-art-study.md) 및 [근거 장부](research-data/war-hospital-reference-and-art-study-v0.1-2026-12-05.json)에서 분석했다. 얼굴·짧은 생활 정보·판단 카드의 결합을 R11 DV06와 TM03/04/05에 연결하며, VD04 인물/접촉 및 ART03/05를 우선 비교 과제로 둔다. 기존 작품 수·문헌 완료 기록을 보존하는 후속 연구이며, 병원/직원 운영 기능 도입·최종 미술 선정·사용자 검증 완료가 아니다. U21 동결 유지.

**U211 참고작 보완 (2026-12-04):** [Disco Elysium 인물 지각·내면·행동 결과](204-disco-elysium-character-perception-and-consequence-study.md). 공식 개발일지와 출시판 2차 자료, 관측/추정, 조건부 판정·재시도, 실패와 수정 가능한 신념의 H 연결. P5/P7 참고, 원작 능력/주사위/UI/수치·LLM 권위 미채택.

**U212 The Long Dark 기능 원리 및 전수 카탈로그 경로:** [연구205](205-power-mode-and-catalogue-wide-review-study.md). 185개 정의/22 template 검토 경로, 두 전원 mode H, 원본 및 제품 보존.

**U163 추가 핵심 참고작 Reigns (2026-12-03):** [연구150](150-reigns-decision-density-and-world-time-study.md). 개발자 공개 기고/공식 소개에 근거해 상태별 카드 후보·가중치·노출 이력, 간결한 선택 및 확률적 서사를 조사했다. 거시 세계의 외생 사건과 개인별 표현을 분리하며 이지선다·게이지·연 단위 카드를 일괄 채택하지 않는다. 기존 7+3 작품 연구 기록은 아래에 보존한다.

**U170 기술 참고작 보완:** [혼합형 턴 연구155](155-hybrid-daily-turn-and-action-clock-study.md)에서 CDDA(혼합형 행동 비용/장시간 작업)와 Caves of Qud(AP/속도)를 조사하고 기존 60 Seconds!/TLD/TWoM/Reigns의 시간 구조를 대조했다. UI·AP·원작 시간 배율 미채택.

**U168 사용자 범위 정정 (2026-12-03):** Reigns는 조건부 상황·선택지 생성 및 결과/후속 상황의 참고작이며 카드형 인터페이스의 채택 근거가 아니다. P1-C3의 연구 명칭은 **개인별 정보·관측·조건부 상황 및 선택지 생성**으로 정정한다. 실제 세계 사실과 actor별 관측/지식, 조건부 상황 후보, 유효한 행동 의도, 권위 엔진의 결과/후속 상태를 UI와 독립적으로 연구한다. 카드·스와이프·이지선다·화면 구성/표현/조작은 미정이며 UI 결정은 P7 및 별도 사용성 검증으로 이관한다. 기존 '카드' 명칭의 실험은 UI 없는 후보 선택 검증의 역사적 기록이지 화면 채택이나 의무 카드 제시를 의미하지 않는다. 모든 행동을 카드 또는 두 선택으로 제한하지 않으며 탐색·인벤토리·자발적 접촉을 유지한다. 숨은 사실의 누출·재열람에 따른 세계 재추첨은 금지. 

- 기준일 2026-11-30 / Asia/Seoul. [R02 #4](https://github.com/JDeun/servive-game-project/issues/4), [R03 #5](https://github.com/JDeun/servive-game-project/issues/5).
- 핵심 7작품과 인접 3작품의 공식 공개자료 검토. 직접 게임 실행/체계적 플레이영상 관찰/내부 코드 역설계는 하지 않았다. 평균 회차 길이·난이도·플레이 빈도·시장성과 정서적 효과는 미검증.
- F=자료에 명시된 사실, I=분석자의 해석, H=설계 가설/배제 후보, V=후속 관찰/검증. 최종 사용자 승인이나 사양 변경이 아니다.
- [종합 감사](19-preproduction-audit.md), [기존 출처](05-sources-and-data.md), [정서·서사](12-narrative-tone.md).

## 1. 비교 기준

| 작품/판본 | F: 주요 구조 | I: 가져올 원리 | 배제/별도 검토 |
| --- | --- | --- | --- |
| 60 Seconds! / Reatomized | 준비 압박, 가족/비품, 쉘터 결정 | 준비의 결과가 후속 선택을 제한 | 실시간 수집, 고정 벙커, 블랙코미디 |
| Papers, Please (2013/2022 모바일) | 문서 대조, 스토리와 Endless | 정보 판단·확인 비용·UI | 국가 규칙의 정답 판정, 실제 시간 압박 |
| The Long Dark Survival | 환경·상태·탐색과 소모, 난이도 | 확보하기 위한 자원의 지출 | 3D 실시간/야생동물·수렵/영구 저장 삭제 |
| Diablo II (2000 매뉴얼) | 서로 다른 크기/착용/수납 | 공간 형태와 교체 선택 | 장비 파밍/상점·무정지 UI |
| StarCraft II | 미탐색·이전 탐색·현재 시야 | 지식과 동적 세계의 분리 | RTS 전투·실제 방문을 안전 증거로 간주 |
| This War of Mine Complete Edition | 민간인 집단·주야·자원·곤란한 결정 | 일상의 상실, 사람과 책임 | 전투 영웅화/고통 보상/다인·제작·거래 일괄 도입 |
| Frostpunk (2018 원작) | 도시 생존·정책·시나리오/무한 모드 | 누적 대가와 다른 제약·목적 | 도시 건설·법률·희망/불만 수치 |

## 2. 작품별 연구 카드

### 60 Seconds! — 준비가 후속 행동의 조건이 된다

**F** (S20a,b) 개발사는 절차적으로 바뀌는 집에서 제한 시간에 가족과 비품을 모으고 이후 쉘터에서 가져온 물자로 생존 결정을 이어간다고 설명한다. 2019년 Reatomized 자료에는 짧은 도전 이야기, 관계 콘텐츠, 여러 판에 걸친 탈출 이야기 추가가 명시돼 있다.

**I** 핵심은 준비 제한시간 자체보다 준비 선택과 나중에 쓸 수 있는 대응 수단이 이어지는 점이다. 준비는 예상되는 환경에 대한 가설이며, 진행은 그 가설이 맞거나 빗나갔을 때 대안을 보여준다. 고정 쉘터는 지역 이동을 중요한 선택으로 삼는 우리 게임과 다르다.

**H** 재난/계절/시작지의 알려진 조건을 제공하되 미래 재고/결말을 숨긴다. 가방에는 실제 후속 행동을 만드는 물품만 배정하고 100P·격자 크기는 임시값으로 둔다. 60초의 실제 시간제한이나 블랙코미디는 이식하지 않는다.

**V** 같은 세계에서 정보형/보온형/소모품 가방의 사용과 미사용, 계획 변경, 재시도 준비의 이유를 비교. 원작 초기 수집/일일 진행/사건 빈도/엔딩과 재도전의 실제 조작을 후속 관찰한다. 회차 평균 시간이나 최적 가방을 공식 소개에서 추정하지 않는다.

### Papers, Please — 근거 비교와 작은 화면

**F** (S21a~d) 프레스킷은 문서와 검사 수단으로 입국 여부를 판단하는 역할, Story의 20개 엔딩 및 별도 Endless 모드를 설명한다. 2013년 2월 개발 기록의 하루 최소 처리 수와 이야기 스레드, 4월의 날/인물/규칙/사건 생성 계획은 출시 전 설계 의도다. 2022년 모바일 개발기는 기존 세 영역과 문서 비교를 휴대폰에서 유지하기 위해 캐러셀/문서 조작과 검사 모드를 다시 설계한 과정을 기록한다.

**I** 중요한 것은 정보 획득보다 정보 간의 관계를 알아차리고 행동으로 연결하는 점이다. 배열 작업이 판단을 돕기도 하지만 작은 화면에서는 그대로 축소하는 것이 부담이 된다. 반복 규칙과 작성된 이야기의 결합은 사건의 의미와 재플레이 변화를 함께 제공하는 설계 참고다.

**H** 출처/원천·대상·관측/발표/입수 시각·예정/확인·전달 채널을 분리한다. 동일 원천의 반복 전달을 독립 근거로 계산하지 않는다. 기존 보유 보고 열람 0분, 새 방송/정찰은 비용을 지불하는 계약을 시험한다. 자동 신뢰도 숫자나 국가별 고정 정답보다, 오래된 계획과 최신 취소 보고를 직접 비교하게 한다. 목록 UI와 두 정보 고정 비교판 후보. 실제 제한시간을 도입하지 않는다.

**V** 같은 보고 충돌을 두 UI에서 제공해 근거 이해, 추가 확인 행동, 이동/잔류 이유, 화면 전환/오류를 관찰한다. 숨겨진 세계 상태를 바꾸어 버튼/추천이 바뀌지 않는지 확인. 실제 모바일/PC 화면의 정보 조작 관찰은 후속이다.

### The Long Dark — 자원을 얻는 데 자원이 든다

**F** (S22) 공식 Survival Mode는 자유 탐색과 상태·시간/날씨, 칼로리 및 시간의 행동 비용, 도구·의복·보급의 관리, 여러 난이도와 Custom Mode, 영구 사망을 설명한다. 스토리 모드에는 같은 영구사망 규칙을 적용하지 않는다고 명시한다.

**I** 획득한 물자의 가치에는 이동·작업·노출의 비용이 포함된다. 동일 거점은 환경과 장비에 따라 다른 가치가 된다. 장기 생존에는 소모와 재확보, 환경 변화, 유지의 관계가 필요하다.

**H** 설치형 보온과 착용/휴대형 보온의 차이를 연구한다. 난방 중단 때 장비 사용/이동/유지의 대안, 예고와 실제 공급/복구의 차이를 만든다. 현재 계수는 원작이나 생리학 수치가 아니다. 사용자 방향대로 위협은 가상의 재난 사건을 참고하며, 야생동물/수렵/전투/실시간 이동/영구 저장 삭제를 자동 도입하지 않는다.

**V** 기존 96개 고정 정책과 공개 상태만 보고 재계획하는 적응형 정책의 비교를 설계한다. 상태 최저/잔량, 확보/이동/정보/휴식 비용, 실패 원인 및 회복 선택. 장소의 설치 제약과 컨트롤러의 고정을 분리한다. 실제 원작 상태 UI, 난이도별 반복 및 행동 리듬은 직접 관찰할 과제다.

### Diablo II — 공간의 형태와 조작 마찰

**F** (S23) 2000년 공식 매뉴얼의 Inventory/Using Items 절은 크기가 다른 물건, 재정리, 배낭과 착용 슬롯의 구분, 이동·교체·포기를 설명한다. 매뉴얼 텍스트를 확인했으나 PDF 페이지 이미지 조회는 시간 초과였다. 실제 화면 관찰은 남아 있다.

**I** 같은 빈칸 수에도 형태가 다르면 가능한 수납이 달라지는 기하학적 제약은 선택을 만든다. 그러나 작은 물건을 매번 옮기는 조작이 전략 판단보다 많아질 수 있다.

**H** 가격/중량/공간은 독립 제약으로 유지. 임시 배치와 실제 물품, 취소와 이미 지불한 시간을 구분한다. 회전/스택/착용/보관/부분 소비/배치 보조는 별도 결정. 원작의 판매·파밍/무정지 게임시간은 가져오지 않는다.

**V** 같은 무게/빈칸에서 큰 물건 추가, 교체/포기/재배치 이유, 자동 보조 유무에 따른 조작 오류와 판단 가치를 비교한다. 현재 브라우저 검사는 수납 가능한 UI가 작동한다는 증거일 뿐 퍼즐의 재미를 보장하지 않는다.

### StarCraft II — 안개는 지식 모델이다

**F** (S24) Blizzard 공식 맵 안내는 미탐색과 이전에 탐색했지만 현재 시야 밖인 영역을 나누고, 일부 지형/구조 정보가 남더라도 최신 움직임과 새 구조가 숨겨지는 원리를 설명한다. 특정 대전 모드의 초기 지형 공개나 내부 구현 알고리즘으로 일반화하지 않는다.

**I** 지리를 한 번 알아낸 사실과 현재 상황을 확인한 사실은 수명이 다르다. 안개를 그래픽 마스크로만 만들면 지도 버튼·추천 경로가 세계의 비밀을 누출할 수 있다.

**H** 기본 지리/현실 생활권 스냅샷/회차 발견/시각 있는 관측/세계 실제 상태를 분리한다. 게임 내 탐색 및 보고로 지리를 추가할 수 있어야 한다. 현실 방문은 재난 이후 안전·재고·운영의 근거가 아니다. 실제 이동 강제와 위험 방문 보상, 개인 주소 공개 배제.

**V** 같은 가방·외생 세계에서 초기 지리만 바꾼 대조를 수행한다. 신규/권한거부/오래된 관측의 대안과 탐색 비용, 숨은 사실만 바꾼 투영 일치 검사를 설계한다. 현재는 초기 필터만 구현했고 새 지리 탐색은 미구현이다.

### This War of Mine — 인물의 필요와 생존의 대가

**F** (S25) 개발사 Complete Edition 설명은 포위 도시의 민간인 집단과 부족한 물자, 주야간에 다른 관리/확보 활동, 개인과 집단을 위한 어려운 결정을 다룬다.

**I** 비극은 저채도나 잔혹한 사건 자체보다 평범한 인물의 필요와 책임, 그를 돌보는 시간과 자원의 경쟁에서 생긴다. 다른 인물이 단순 텍스트 이벤트이고 후속 상태가 변하지 않으면 정서와 규칙이 분리된다.

**H** NPC/집단의 필요·상태·동기·이전 상호작용·정보를 최소 모델로 검토한다. 예: 자기 비축 일부를 나누는 결정은 상대의 현재 부족과 자신의 이후 선택을 바꾼다. 호의가 반드시 보상되거나 자기 보존이 자동 악인 판정이 되지 않게 한다. 생존은 전쟁의 승리나 고통의 점수화가 아니다. 작은 친절·일상 회복·상실을 함께 표현. 가족/동행 조작, 주야 고정 활동, 정신력, 제작/거래를 한꺼번에 도입하지 않는다.

**V** 자원 효과가 같은 익명 사건과 필요·관계·후속 상태를 가진 인물 사건을 비교해 선택 이유, 대가의 납득과 보상 기대를 관찰한다. 실제 인물을 가상 사건에 무단 대응하지 않는다. 원작의 정서 효과나 아트 선호는 직접 플레이/사용자 조사 대상이다.

### Frostpunk — 결정의 누적과 다른 생존 제약

**F** (S26a~c) 2018년 원작의 공식 출시 및 추가 시나리오 개발 공지는 개인의 선택에서 사회 생존으로 초점을 넓힌 의도와 The Arks의 종자 보존/제한된 인력, Refugees의 다른 사회적 제약을 설명한다. 공식 Steam 소개에는 무한 모드 Endurance/Builders/Serenity가 있다. 제작사 웹 직접 열기는 403으로 실패해 개발자 공지와 공식 판매 설명으로 대체했다.

**I** 즉시 자원 절약과 이후의 관계·시설·선택지에 남는 영향이 결정의 무게를 만든다. 시나리오 변주는 피해 수치가 아니라 제약/역할/목표가 달라지는 구조다. 장기 모드는 유한 판의 시간을 제거한 것과 달리 공급·복구·새 판단이 이어져야 한다.

**H** 개인 생존을 상위 목표로 보존하면서, 지원 거점 의존/자립·지원·이동의 비용이 미래 상황에 연결되도록 검토한다. 겨울 정전, 단수/폭염, 교통 단절 등 다른 핵심 절충의 시나리오 후보를 설계. 무한 모드는 장기 공급·회복·시간 압축·중후반 반복 검증 후 결정. 도시 건설/법률/권력자 역할/희망·불만 게이지를 이식하지 않는다.

**V** 최소 3개 상이한 제약에서 공통 규칙이 실제로 다른 선택을 만드는지, 선택의 후속 변화가 원인과 연결되는지 비교한다. 유한 장기 판에서 자원 소모·재공급·회복/재계획을 검증한다. 실제 원작의 모드별 플레이와 회고 연출은 후속 관찰.

## 3. 인접작 3종 예비 조사

| 작품 | 확인한 사실 | 다음 조사 |
| --- | --- | --- |
| NEO Scavenger (S27) | 개발사/배급사 소개는 턴 단위 이동·수집·만남 대응을 명시 | 가변 소요시간과 턴제의 대응, 가방·상태·반복 선택 |
| Cataclysm: DDA (S28) | 공식 프로젝트 문서는 턴제 생존과 절차적으로 생성되는 지속 세계를 소개 | 상태/아이템/세계의 추상화 수준, 공개 데이터 정의와 라이선스 |
| Infection Free Zone (S29a,b) | 공식 상품 설명은 실제 지역 선택·건물 활용·집단 생존, 개발 공지는 OSM 사용 경험을 설명 | 실제 지도 자체는 독점적 차별점이 아님. 개인 생활권 지식·준비·민간인 판단의 차이, 지역별 데이터 품질/권리 |

이 표는 최초 예비 조사다. 후속 [R03 연구 34](34-competition-market-and-positioning-study.md)는 Project Zomboid·Sheltered·Disaster Report 4를 포함한 6작품, 한국 가격과 공개 리뷰 목적 표본을 보완했다. 시장 규모·판매·본 게임의 수요 및 실제 데이터 공급 권리 확정은 여전히 별도 검증 대상이다.

## 4. 교차 분석에서 나온 검토 과제

| 조합 | 위험 | 비교 설계 |
| --- | --- | --- |
| 60 Seconds!/Diablo II/TLD | 최대 비축 또는 무용 장비 | 가방·공간·정보 필요를 독립 변화, 실제 후속 선택·비용 비교 |
| Papers Please/StarCraft II | 목록 읽기가 정답 제공 또는 지도 누출 | 같은 보고의 비교 UI, 초기 지리 차이·새 정보 비용 |
| This War of Mine/Frostpunk | 어두운 테마만 있고 관계/후속 비용 없음 | 익명 사건 vs 관계 있는 사건, 즉시와 후속 결과의 인과 기록 |
| Frostpunk/TLD/60 Seconds!/Papers Please | 무한 모드=시간 연장, 랜덤 사건의 반복 | 다른 제약의 3개 시나리오 및 장기 공급·복구/적응 |
| Papers Please/Diablo II | 화면 축소·과도한 조작 | 같은 과제의 모바일/PC 비교·접근성·읽기/재배치 부담 |

**후속 직접 관찰 프로토콜(미실행)**: 작품의 판본·플랫폼·난이도·시작 조건·관찰 범위를 기록한다. 첫 회차와 반복 판의 시간, 화면 전환, 행동 전후 상태, 근거, 실패·재계획·엔딩·재도전, 주관 경험을 관찰한다. 플레이영상/리뷰로 대체하면 출처·발행일·관찰 범위·편향을 표시한다. 모든 게임에 동일한 규칙/수치를 강제하지 않는다. 실험의 목적은 차용 여부를 판단하는 것이며 원작의 전체 코드/콘텐츠 복제가 아니다. R02는 열린 상태로 유지한다.

## 5. 출처

확인일 2026-11-30. 기존 S01~S19의 보완 식별자. 직접 플레이의 대체물이 아니며, 개발 중 제안과 출시 공식 기능을 구분한다.

- S20a Robot Gentleman [60 Seconds! 공식 소개](https://robotgentleman.com/60seconds/); S20b [Reatomized 프레스킷](https://robotgentleman.com/presskit/60SecondsReatomized.htm) (2019).
- S21a Lucas Pope [공식 프레스킷](https://papersplea.se/presskit/); S21b [2013년 2월 개발 기록](https://dukope.com/devlogs/papers-please/tig-03/); S21c [2013년 4월 개발 기록](https://dukope.com/devlogs/papers-please/tig-05/); S21d [2022년 8월 모바일 이식 개발기](https://dukope.com/devlogs/papers-please/mobile/).
- S22 Hinterland [Survival Mode](https://www.thelongdark.com/survival-mode/).
- S23 Blizzard [Diablo II 공식 매뉴얼](https://ftp.blizzard.com/pub/misc/Diablo%20II%20Manual.pdf) (2000 저작권 표기), Using Items/Inventory 텍스트. 페이지 이미지 조회 실패.
- S24 Blizzard [StarCraft II Game Guide: Map Elements](https://news.blizzard.com/en-us/article/4546768/game-guide-map-elements), Fog of War 절.
- S25 11 bit studios IR [TWoM Complete Edition 소개](https://ir.11bitstudios.com/en/news/twom-will-debut-on-the-next-hardware-platform/).
- S26a 11 bit studios [2018년 4월 24일 출시/22일 시나리오 공지](https://store.steampowered.com/news/posts/?appids=323190&enddate=1524841943&feed=steam_community_announcements); S26b [Additional Scenarios 개발 공지](https://store.steampowered.com/news/posts/?appids=323190&enddate=1533903549&feed=steam_community_announcements); S26c [Frostpunk 공식 상품 소개](https://store.steampowered.com/app/323190/Frostpunk/infinite?l=english).
- S27 Blue Bottle Games [NEO Scavenger 공식 상품 소개](https://store.steampowered.com/app/248860/NEO_Scavenger/).
- S28 [Cataclysm: DDA 공식 프로젝트 문서](https://docs.cataclysmdda.org/).
- S29a Jutsu Games/Games Operators [Infection Free Zone 상품 소개](https://store.steampowered.com/app/1465460/Infection_Free_Zone/); S29b [공식 개발 공지](https://steamcommunity.com/app/1465460/announcements), 2026-08-31 Real Maps 관련 글.

이 1차 분석 당시에는 문헌 분석과 검토 가설을 작성했고 직접 플레이·시장 조사·실제 재난 연구·최종 기획 승인 및 게임 규칙 변경은 수행하지 않았다. 후속 근거는 아래와 개별 연구 문서에 연결한다.

## U32 / R03 후속 비교

[34](34-competition-market-and-positioning-study.md)의 S111~S116이 인접 6작품을 보완한다. 특히 NEO Scavenger의 턴제·격자/부담 및 과거 상태별 벌점, Sheltered의 가방과 원정/회복, Disaster Report 4의 비상배낭/용량/지도 정보는 가방·컨디션 연구에 연결한다. IFZ의 실제 지역 선택은 GPS 실시간 연동과 구별한다. PZ의 NPC 계획 기능, CDDA 무료 공개 프로젝트와 유료 Steam판, 원작/모드/콘솔·모바일 판본 차이를 보존한다. 비교 문헌과 30개 리뷰 분석이 직접 플레이 관찰을 대체하지 않는다.

## U35 / Pokémon GO 공간 설계 보완

사용자가 추가한 Pokémon GO 비교는 [39](39-pokemon-go-and-hybrid-spatial-play-study.md)에 별도 기록한다. 공식 Map View의 현실 위치/반경, 도로·건물의 시각 갱신, 바이옴·날씨, Wayspot과 실제 게임 배치, Routes, GO Battle League·원격 레이드·강화를 나누어 검토했다. 공개 기능 F와 생존 게임으로 옮긴 해석/제안 I/H를 구분한다.

가져올 원리는 장소의 의미·이동 과정·탐색과 준비의 순환이다. Pokémon GO 전체의 GPS 비의존, 모든 건물 내부나 도로 통행을 시뮬레이션한다는 주장은 확인되지 않았다. 우리 게임의 가상 이동 본편과 선택적 현실 생활권 활용은 사용자 U35를 구체화하는 제안이며 원작 복제가 아니다. 직접 플레이·체계적 영상 관찰·내부 코드 분석은 수행하지 않았다. 기존 핵심 7작품의 조사 상태·규칙을 소급 변경하지 않는다.


## U59 — R02 문헌 비교 완료 및 설계 적용 판정 (2026-12-01)

목표는 원작 일곱 작품의 설계 원리를 평가해 우리 게임의 연구 사양에 연결하는 것이다. 직접 플레이하지 못한 항목은 공개 1차 자료로 확인 가능한 부분을 보완하고, 조작 숙련도·재미·실제 시간·빈도 등 공개자료로 대체할 수 없는 부분은 미검증으로 남긴다. 아래 권고는 사용자 최종 채택이나 제품 기능 승인이 아니다.

| 작품/판본 | 보완 확인 F 및 자료 | 설계 판정 H와 반례 | 후속 비교 |
|---|---|---|---|
| 60 Seconds! (2015) / Reatomized (2019) | [원작 프레스킷](https://robotgentleman.com/presskit/60Seconds.htm), [2019판](https://robotgentleman.com/presskit/60SecondsReatomized.htm): 원작 준비→쉘터 결정 구조, 2019판 별도 짧은 도전·다회차 이야기·관계 콘텐츠 | 준비 선택의 후속 효과 및 다양한 회차 가설 채택 권고; 실제 60초 타이머/고정 벙커/블랙코미디 제외. 물건을 많이 들기만 하면 정답이 되는 경우 반례 | R05/R09/R10; 실제 수집·회차 리듬/엔딩 빈도 미관찰 |
| Papers, Please (2013/2022 모바일 이식) | [2022 개발기](https://dukope.com/devlogs/papers-please/mobile/): 모바일 문서 캐러셀·검사 중 페이지 이동·일부 강조 유지·자동 정렬·인접 문서 미리보기의 설계 설명 | 비교·정렬 보조는 의미 있는 판단을 대체하지 않으면서 조작 부담을 줄일 후보. 소지 보고 열람과 새 정보 취득 비용 분리. 원작의 국가별 정답/실시간 압박은 가져오지 않음 | R06/R10; 실제 화면 비교 시간/오류율 미관찰 |
| The Long Dark Survival | [Hinterland 공식 소개](https://www.hinterland.com/creations/the-long-dark-survival-mode): 자유 생존, 상태·시간/칼로리 비용, 목표 기반 Challenge, Custom, Feats | 자원 획득 비용과 장기 상태 의존, 목표와 생존 실패 분리. 해금은 다른 선택을 제공하는지 별도 검토. 영구 저장 삭제/수렵/원작 수치 제외. 확보량이 같아도 노출·시간/준비가 다르면 선택이 달라져야 함 | R05/R08/R09; 원작 난이도/리듬·Feats 효과 미실측 |
| Diablo II (2000) / Resurrected (2021) | 원작 S23 매뉴얼 텍스트(기존 열람 기록, 페이지 이미지 미확인 유지), [2021 출시 보도자료](https://blizzard.gamespress.com/en-GB/The-Gates-of-Hell-are-Open-Diablo-II-Resurrected-Now-Live), [알파 개발기](https://news.blizzard.com/en-us/article/23695734/technical-alpha-learnings): 리마스터 공유 수납/글자 크기/입력·비교 편의성. 알파의 세부 제안과 출시 확인 구분 | 격자/형태 제약과 정리 보조 분리. 동일 질량/빈칸이라도 형태가 다르면 다르게 배치되되 입력 보조가 중량/공간을 우회하지 않아야 함. 원작 공유창고·전리품 성장 경제 복제하지 않음 | R05/R10/R11; 원작/리마스터 조작 실제 관찰 미실행 |
| StarCraft II | [공식 Map Elements](https://news.blizzard.com/en-us/article/4546768/game-guide-map-elements): 미탐색과 과거 탐색/현재 시야 밖의 차이, 지형/구조와 최신 동적 상태 구분 | 지도·현재 세계·관측 기록 분리. 숨은 상태만 달라진 두 세계의 UI/권고가 동일해야 함. RTS 전투/시야 수치 및 원작 알고리즘 제외 | R06/R07/R10; 원작 모드별 UI/동작 미관찰 |
| This War of Mine (2014; Switch Complete Edition 소개, PC Final Cut 설명 구분) | [개발사 Complete Edition 소개](https://ir.11bitstudios.com/en/news/twom-will-debut-on-the-next-hardware-platform/), [PC 상품 설명](https://store.steampowered.com/app/282070/This_War_of_Mine/): 민간인 집단, 주야 관리/원정, 관계 있는 선택과 월드/인물 변주, 별도 판본/추가 서사 | 한 사람의 선택이 다른 인물의 필요·자산·관계에 남는 구조를 권고. 직접 조작 인원 및 주야 고정은 별도 비교. 도덕 자동 판정/고통 보상/미술 복제 배제 | R06/R08/R10/R11; 정서·반복 플레이와 실제 조작 미관찰 |
| Frostpunk (2018 원작) | [2018-04-22 추가 시나리오 공지](https://steamcommunity.com/games/323190/announcements/detail/3229520292662795951), [2018-11-17~19 개발/출시 공지](https://store.steampowered.com/news/posts/?appids=323190&enddate=1549461995&feed=steam_community_announcements): 초기 Endless의 두 스타일 및 신규 사건·탐색/기록, 다른 인구/목표 제약의 시나리오 | 사건 발생 정책과 결과 인과 분리, 같은 규칙의 다른 목적/제약을 우선 비교. 무한 모드는 장기 공급/복구/관계/새 결정의 증거 뒤 채택. 도시 관리·법률·희망/불만 수치 이식 배제 | R08/R09/R12; 원작 장기 밸런스 및 재미 미관찰 |

위 HTML의 공개 본문/발췌를 2026-12-01 확인했다. 기존 2000년 매뉴얼 PDF 재분석·동영상 재생·게임 실행·코드 역설계는 하지 않았다. 원작과 후속판의 설명을 소급 합치지 않는다. 출시 페이지는 기능 존재에 관한 자기 보고이고 제작자 개발기는 설계 의도이며 실제 이용자 행동의 증거가 아니다.

### 통합 설계 감사

- R05: 공간·질량·현재 몸 상태·시간을 독립 제약으로 유지(60 Seconds!/Diablo II/TLD).
- R06/R07: 관측의 출처·시각·동적 세계·지리의 분리(Papers, Please/SC2); 구역 전체나 실재 지역 위험·재고의 자동 공개 금지.
- R08/R09: 같은 목적의 숫자 조정이 아니라 서로 다른 제약, 선택적 목표와 생존 결과, 해금과 준비 선택의 관계(TLD/Frostpunk/60 Seconds!).
- R10/R11: 정보·가방 정리의 조작 부담, 접근성, 실제 정서 효과와 표현 권리(Papers, Please/D2/TWoM). 실제 참가자 검증 미실행.
- R12: 공통 소수 원정과 기능별 유보, 제작량·장기 모드/플랫폼의 독립 승인. 35·36·43·45에 이미 연결된 연구를 이용한다.

원작의 모든 후속 관찰을 제품 착수 전 반드시 실행하는 별도 요구사항으로 확정하지 않는다. 직접 플레이 관찰이 필요한 경우 해당 판본·플랫폼·모드·과제를 명시해 추가 관찰한다. **원작의 공식 자료/판본/한계, 미관찰 항목 보완, 우리 게임 적용·배제·반례의 설계 검토**를 R02 자료조사 완료의 근거로 한다. 실제 본 게임의 V-R02 비교와 사용자 선택은 R05~R12 및 R00에서 계속 검증한다. R02 종료는 원작 플레이 실측, 최종 사양·제품/시장 검증이나 개발 재개가 아니다.


## U67 — Little City 읽기 전용 기술 참고 감사 (2026-12-01)

사용자가 제시한 [yaoderek/littlecity.io](https://github.com/yaoderek/littlecity.io)를 기술 참고작으로 검토한다. 외부 저장소 main의 고정 커밋 [b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4](https://github.com/yaoderek/littlecity.io/tree/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4)을 API로 확인, 해당 판본의 recursive tree와 아래 소스/문서를 직접 읽었다. 공개 저장소, MIT [LICENSE](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/LICENSE) 확인. 다운로드/설치/실행/성능·실기기 테스트, 원본 코드/자산 복사, 외부 서비스 연동은 하지 않았다. 이 감사로 R02의 U66 전쟁·아포칼립스 비교가 모두 완료된 것은 아니다.

### 1. 확인한 구조 F

| 고정 파일 근거 | 실제 확인한 책임 |
| --- | --- |
| [README](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/README.md), [package.json](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/package.json) | 브라우저 기반 도시 건설, 코드 기반 시각 자산에 대한 제작자 설명, TypeScript·Three.js/Vite, Vitest/Playwright, Node >=22.12. 테스트 명령의 존재이지 이번에 통과를 확인한 것은 아님 |
| [World](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/core/world.ts), [Grid](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/core/grid.ts), [Rand](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/core/rand.ts) | 저장되는 불변 World(버전/시드/지형 생성판·수정·블록/바닥/경계 및 손상 상태), 48×48×64 셀 범위, 16×16 열 청크, 키 기반 시드 난수 |
| [Contracts](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/docs/swarm/CONTRACTS.md), [Rule API](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/resolve/engine/api.ts) | 세계→형태/장식 계획의 분리, roles/joinery/decoration/urban/life 규칙과 우선순위/ID/셀 순서·claim 충돌 처리, 룰/팩트/생성기/파트/시나리오의 파일 단위 등록 및 중복 ID 검사. 설계 문서 일부는 이전 32층 기준; 고정 소스의 64층을 우선 |
| [Generation API](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/gen/api.ts), [Staged resolver](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/resolve/staged.ts), [Pace](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/app/pace.ts) | plain plan → MeshData/part·layer·청크, 형태를 먼저 계산하고 장식은 최신 버전만 처리; 동일 ID/내용 해시 구조 재사용 및 차분, 장식 계산 빈도 조절. 모든 게임 상태 갱신을 건너뛰어도 된다는 뜻 아님 |
| [People README](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/life/people/README.md), [Crowd](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/life/people/crowd.ts), [Route](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/life/people/route.ts), [People system](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/life/people/people.system.ts) | 거주지/직업/목적지·home/walk/linger/visit 등 상태, 시드와 전달받은 시간에 따른 이동·일과. A* 및 비용/캐시, 이동과 시각 표현 분리. 실제로 작은 도시 규모와 기기별 주민 표시/시뮬레이션 cap에 의존하는 경량 모델; 큰 지역의 전체 인구 성능을 입증하지 않음 |
| [Errand](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/life/people/errand.ts), [Board](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/life/town/board.ts), [Bread chain](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/life/town/chains/bread.ts), [Town tests](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/life/town/town.test.ts) | 작업 제안/단계/도착/실패, 한 사람 한 계획, 제한된 상점/보관 슬롯과 put/take, 시각적 물품 운반·제분/빵집/판매대 연쇄. 테스트에 인계·시설 제거/중단 및 동일 입력 재현 사례 있음. 실제 테스트 실행은 하지 않음 |
| [Life API](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/life/api.ts), [Save](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/world/save.ts), [Autosave](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/app/autosave.ts) | 시각적 주야·풍향/신호의 실시간 프레임 진행, 여러 포맷 판본·checksum·저장/실패 처리. 저장 World 타입은 도시 형상/시드/손상 중심이며 조사 범위에서 전체 NPC 기억·보유 자산/작업·시간·관계의 영속 저장을 확인하지 못함 |
| [Analytics](https://github.com/yaoderek/littlecity.io/blob/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4/src/app/analytics.ts) 및 README | PostHog 선택적 빌드 설정/게임 이벤트 수집. 원 개발자 키 유지 요청이 README에 있으나 우리 게임에 해당 서비스/키/분석 정책을 자동 승계하지 않음. 위치/게임 데이터와 외부 전송은 R07/R12 별도 개인정보 검토 |

### 2. 가져올 원리와 가져오지 않을 전제 H

- **R07/R11/R12, 우선 기술 참고:** 실제 지리 → 검수된 가상 장소/기능·공간 계획 → 절차적 표시 자산/메시 → 화면이라는 경계에 형태/장식 계획과 파트 합성·규칙/충돌 검증·청크/변경된 자산만 표시 갱신을 적용 후보로 둔다. 우리 게임은 실제 외곽/도로 지리와 가상 내부/운영을 구분하는 56~61의 모델이 필요. 원작의 작은 섬/셀 높이·유럽풍 외형·건물 자동 역할 배정을 실제 한국 시설/접근/재고로 치환하지 않는다. 외형 생성은 별도 비권위 레이어로, 숨은 세계/재고/위험·미탐색 내부를 표현하지 않는다.
- **R06/R08, 선택적 참고:** 일상 직업/거처/목적지, 실제 작업 완료 이벤트/중단, 운반→보관의 단계 계약과 보드/이동/렌더링 분리가 유용. 단, 그 도시의 군중을 우리 인물의 BDI/개별 목표·필요/기억·관계·동의/유한 자산·건강 모델로 오인하지 않는다. 참고한 bread.ts는 제분소가 없을 때도 빵을 굽는 폴백을 두고, grain heap의 실제 존재/수량에 따라 선택적으로 투입하며, board.ts는 장소 제거 때 스토어를 삭제한다. 원작의 시각적 활기를 위한 작성 선택이 우리 장기 생존의 유한 자원/소유·생산/소비/손실 장부를 만족한다는 근거는 아님. 우리 규칙에서는 자원 투입·실제 작업자 시간/기술·권한·수량·품질/상태, 동의/예약/실제 인계와 실패/손실 원인·보존을 25/48/50/52 및 U60~64에 따라 별도 판정해야 한다.
- **R08/R12, 재현성:** keyed RNG, 저장된 권위 데이터와 계산 가능한 파생 데이터 분리, 버전·유효성·변경 ID의 검수와 시나리오별 테스트를 참고. 원작의 프레임 초·뷰포트에 따른 군중 cap/표시 생명주기·장식 생략을 게임 시계나 실제 NPC 수/자산 삭제로 사용하지 않는다. 저장된 시드/지도/규칙 버전, NPC별 상태·관측/일정·예약/소비/이전/생산·관계/이력·이벤트/진행은 우리 게임의 권위 상태이며 별도 보존. 화면 갱신과 행동 판정의 실제 검증이 필요.
- **채택하지 않을 것(현재):** 전체 엔진/코드 이식, 원작의 도시 건설/유희적 재난·전투/폭발 표현, 원작 시간·자산 생성/삭제·복구 수치, 공유 서버/포럼/분석 키 및 실제 지리 데이터 처리까지 그대로 가져오기. 본 게임의 장르/표현·기술/개발 재개 승인이 아님. MIT 사용 시 저작권 및 허가 고지 유지, 별도 의존성/자산/원천 데이터 권리 검토. MIT가 제3자 데이터·브랜드·개인정보/외부 서비스의 권리를 자동 부여하지 않음.

### 3. 후속 비교의 최소 범위 V

LC01: 동일 가상 건물/기능 계획에서 장식/시각 상세만 바꿔 실제 인벤토리·운영·관측/자원 수량 및 시간을 보존하는지.
LC02: 실제 자원이 있는/없는 가상 작업 제안과 운반/수령/실패의 장부 보존, 장식 오브젝트 및 임시 슬롯의 존재가 새 실재 자원이 되지 않는지.
LC03: 고정 시드·권위 입력/버전에서 동일 생성/변경 부분·프레임/기기 품질과 실제 NPC 상태 독립성, 저장/복원 및 미탐색 정보 비누출.
LC04: 가상 생활권의 수작업 자산 vs 절차적 표시의 제작/검수량, 시각 가독성·실제 수정 시간·프레임/메모리/패키지·모바일 비용. 사용자 경험과 실제 성능은 미측정.

지금은 기술 후보 목록과 읽기 전용 코드 감사로 충분하다. R02의 확대된 전쟁/아포칼립스 참고작 비교와 #8/#9/#10/#13/#14에 연결하고, 실제 엔진 선정/이식은 R00 승인 이후에만 검토한다. 신규 코드·실험 스크립트·의존성/분석 서비스 도입·원작 실행 없음, U21 동결 유지.


## U68 — R02 확대 범위 전쟁·아포칼립스 참고작 교차 비교 완료 (2026-12-01)

U66의 추가 사전 연구 조건을 보완한다. 기존 U59 핵심 7작품 및 관련 34/39/47/48/49/54/55의 참고작 연구와 U67 Little City 고정 소스 감사를 유지. 공개 공식 상품/개발 문서 및 명시 판본의 자료를 2026-12-01 재확인. F=공개 설명에서 확인한 구조, H=적용/배제 가설, V=미검증. 원작 직접 플레이/영상 실측·코드 역설계(별도 U67 Little City 공개 소스 읽기 외)·실제 제품/자동 시험·새 코드 없음. 해당 작품의 게임 성능/재미·시장 판매량·현재 모든 배포판의 구현은 입증하지 않음. 시장·가격/리뷰 표본은 R03의 책임. U21 개발 동결.

### 1. 전쟁·붕괴 전후의 주요 구조 및 비교 판정

| 작품/판본·공식 출처 | F: 역할·시간/목표·세계 및 활동 | H: 가져올 원리 | 적용 제외 및 검증 한계 |
| --- | --- | --- | --- |
| [This War of Mine Final Cut PC](https://store.steampowered.com/app/282070/This_War_of_Mine/) | 민간인 집단의 거처 유지, 자원 부족과 돌봄·거래·관계, 주야의 서로 다른 활동, Final Cut의 추가 시나리오/장소 및 기존 시나리오의 장소 확대 | W01/02의 민간인 선택, 동일 이야기 틀에서 장소 변주 및 상실/관계·후속 거취 | 고정 주야 활동/다인 직접 조작/감정·도덕 점수·위험 규칙을 자동 이식하지 않음; 실제 회차 리듬과 표현 검증 필요 |
| [CDDA MODDING](https://docs.cataclysmdda.org/MODDING.html), [OVERMAP](https://docs.cataclysmdda.org/JSON/OVERMAP.html), [REGION_SETTINGS](https://docs.cataclysmdda.org/JSON/REGION_SETTINGS.html), [BASECAMP](https://docs.cataclysmdda.org/JSON/BASECAMP.html), [MAPGEN](https://docs.cataclysmdda.org/JSON/MAPGEN.html) | 시나리오별 시작 위치/직업, 계층적/조건부 지도 생성 및 지역 설정, 거점 작업과 기능별 확장/과제 연결을 정의하는 데이터 문서 | W01~03/A01~03의 시작 조건·기능 역할과 지역/건물·구역/자원 분리, 장기 생산/유지보수·동행 능력/시간의 공통 계약 | 전체 카탈로그·초자연적 적/전투·시설 확장 트리와 수치 자동 채택 금지. 갱신되는 프로젝트 문서와 특정 안정/유료 배포판은 별개; 실제 지도 생성/원작 장기 장부/기억·NPC 구현 실증 없음 |
| [Project Zomboid 공식 The Game](https://projectzomboid.com/blog/the-game/), [Build 42.20](https://projectzomboid.com/blog/features-overview-build-42-20/), [2026-04 Location, Location](https://projectzomboid.com/blog/news/2026/04/location-location/) | 개인 생존·물품/제작·거점과 상태/숙련, 개발 소개의 모드·시드·지역/물자 설정 및 일부 시작 지역의 직업 스폰 제한 | A02/03의 장기 자원·제작/생산과 동일 지역 변주, 지역별 데이터/시작 장소 지원 제한의 명시 | NPC 생존자 메타버스/스토리는 공식 The Game의 planned features와 구분. 개발/시험 빌드 기능을 현재 모든 판본으로 일반화하지 않음; 좀비/구체 전투·필연적 죽음/상세 제작량 제외 |
| [Fallout: New Vegas 공식 소개](https://fallout.bethesda.net/en-US/games/fallout-new-vegas) 및 U44의 원작 매뉴얼/후속판 참고 | 문명 붕괴 이후 복수 세력·인물과 선택적 소속/독립, 개방 세계 | A01/03 및 W03의 지역별 사회 질서, 관계/소속 및 기존 기관·새 공동체의 실제 기능 구분. 목표/거취가 같지 않은 인물 | 원작의 FPS/초자연/돌연변이·구체 전투·전역 평판 점수·대형 작성 퀘스트 분량을 복제하지 않음; 공식 상품 소개로 실제 평판/경제/장기 재고 엔진 입증 불가 |
| [Frostpunk 원작 Steam Endless Mode](https://store.steampowered.com/app/323190/Frostpunk/infinite?l=english) 및 기존 U59 2018 개발 공지 | 도시 사회 유지, 선택 제약과 시나리오, 현행 소개의 8개 지도·서로 다른 환경/도전, Endurance/Builders/Serenity의 목표 차이 | A01/02/03에서 서로 다른 세계 조건/기간·목표 및 안정된 생활의 가치. W03 이후 재건/자발적 새 목표 | 도시 통치/전 인구 직접 관리 및 수치·가혹한 사건 공급을 기본으로 두지 않음. 초기 2018 설명과 이후 공식 소개 구분, 실제 무한 지속/균형 미검증 |
| [NEO Scavenger PC Steam](https://store.steampowered.com/app/248860/NEO_Scavenger/) | 턴제 개인 생존, 부분 무작위 지도/기상과 일부 퀘스트 분기, 스토리/자유 생존, 능력·결점·보유/착용/공간 제약 및 능력 기반 선택 | W01~03/A02의 개별 능력/상태와 정보·물자/역할/선택적 목표, 정해진 이야기와 바뀌는 환경. R09 숙련/반복 선택 | 실제 생리/임상·전투 세부, 초자연 설정, 저장 삭제·XP/난이도 정책 그대로 가져오지 않음. 실제 조작/선택·난이도 검증 별도 |
| [Infection Free Zone 공식 소개](https://www.infection-free-zone.com/), [Steam](https://store.steampowered.com/app/1465460/), [개발사 FAQ](https://steamcommunity.com/app/1465460/discussions/0/4361249719398986390/?ctp=2) | 실제 지역 OSM 기반 지도 선택과 가상 집단/건물 활용·생산/거점. FAQ의 지역 데이터 품질·누락 건물 조건. 2024 EA 이후 공개 설명/갱신 | U68의 현실 지리에서 가상 기능·서사 역할을 바인딩하는 설계 및 지역별 데이터 지원·검수 범위, A02/03의 정착/생계 | 집단 RTS/좀비·방어/공격/실재 시설의 실제 재고·위험·공격 취약성이나 이동 전략 복제 제외. 실제 자동 생성·지역별 품질/완주·라이선스 확인 아님 |

Little City는 [U67](#u67--little-city-읽기-전용-기술-참고-감사-2026-12-01)의 절차적 형태/표시 및 작업·시드/갱신의 별도 기술 참고작이며 위 7개와 장르/시장 경쟁작으로 동일 분류하지 않는다.

### 2. 확대 시나리오의 적용/배제·공통 계약 매트릭스 H/P

| 브리프 | 주요 선택·공통 계약 | 참고작과 적용 반례 |
| --- | --- | --- |
| W01 전쟁 초기 | 시작 위치/신체/준비·공통 시나리오/지역 역할·연락/생활·관측 및 대체 선택 | TWoM+NEO+CDDA/IFZ: 같은 서사/다른 시작 지역에서 특정 실제 건물/재고·고정 주야/전투를 강제하지 않음. U68 RB01~05 |
| W02 장기 전쟁 | 제한된 유한 공급/거처·돌봄·동행 합의·생리/시간 및 서비스의 부분 회복 | TWoM+CDDA+PZ: 같은 외생 사건에도 회복/도움/거절·재계획이 다름. 수면/휴식·생산·가방/자원 보존, U62/64. 반복 사건을 자동 악화/정답으로 만들지 않음 |
| W03 분쟁 종료 이후 | 귀환/정착/생계·서비스와 관계의 회복, 종료/새 목표 | TWoM+Fallout+Frostpunk: 분쟁 종료는 물리 복구/귀환/관계 회복이 아님. 피해/과거 기록·지식/이동·동의 보존, RW03~05 |
| A01 사회 기능 붕괴 | 서로 다른 지역/기관 기능·화폐/교환/지원·지역 공동체 및 개인 선택 | Fallout+Frostpunk+NEO: 중앙 기능 상실과 지역 기능 유지, 집단과 개인 목표/관계/정보가 다름. 일률적 화폐 무효/외부인 적대·도덕성 판정 금지 |
| A02 광역 장기 붕괴 | 유한 비축/공급과 생산·유지보수/기술·거점, 장기 회복 | CDDA+PZ+IFZ: 기능/생산 시설의 존재와 실제 재료·숙련/시간·완료 분리. 반복 방문/로딩·시각 props/예약으로 물자 복제 금지, 무한 모드 미검증 |
| A03 포스트 아포칼립스 | 시작 이전의 가상 축적 이력/새 거처·공동체 및 역할·교역/자발적 목표 | Fallout+PZ+Frostpunk+NEO: 같은 지리와 서로 다른 시대/가상 초기 자산, 새 사회의 안정된 기간/새 목표 허용. 현실 현재 지도와 미래/가상 상태 구분, 강제 붕괴/고통 보상 금지 |

수동 대조 결과: 각 브리프의 선택·제약은 기존 U60~64/U65~67의 신체/가방·시간·유한 자원·인물/동의·지리/관측/관계·종료 계약에 연결된다. 실제 지역별 시나리오 생성/실행은 28 U68의 별도 가설 및 종이 비교이며, 전쟁/붕괴 전체의 완성 시나리오나 출시 선택이 아님. 참고작은 설계 가설의 근거이며 현실 전쟁/붕괴·시설 피해·의학/인간 행동의 실증 근거가 아니다. 초자연 요소나 도시 통치/전투를 도입하는 결정을 하지 않는다.

### 3. 연결과 남은 검증

- R01: 민간인 개인과 동행의 자율적 판단, 동일 큰 이야기 흐름과 조건부 실패/회복·장기 새 목표의 역할/장르 사용자 검토.
- R05/R06/R09: 실제 자원/품질·능력/가방·동행/소유/동의·공통 시계, 소속/거래·생산/회차 준비의 균형 및 실제 선택 검증.
- R07/R08: 실제 지리/가상 세계 구분, 시작 지역/시나리오 바인딩 및 정보/조건·지연 로딩/유한 자원 보존, 지역 지원/데이터 권리·품질. [28 U68](28-scenarios-events-and-long-term-world-study.md) RB01~09. 기존 U65 추가 시나리오·U66의 다른 연구 조건 미완료 유지.
- R10/R11/R12: 실제 참가자의 선택 가치·장르 기대·상실/회복 및 가독성/접근성, 시작 위치/권한/실제 지도·제품 검증 및 시나리오 템플릿·지역별 검수/표현 자산 제작량·기기 성능/범위. Little City LC01~04는 별도 미실행.
- 기존 U66 추가 체크 3/3의 공식 판본 비교/적용·배제/반례·연결 산출물은 자료·개념 연구 범위로 충족. 직접 플레이/최종 사용자 승인, 실제 동작/시장/제작 및 R00 재개 조건의 미완료를 보존하고 R02만 재종료한다. R03 시장조사/가격·리뷰는 수행하지 않았다. 기존 제품 코드·테스트·카탈로그/EX01 및 U21 기능 개발 동결 유지.

## U84 — 아동·동물·가족의 부족 상황과 분담 (2026-12-01)

[연구65 §6](65-care-conflict-shelter-access-and-compound-disaster-study.md#6-참고작-교차-비교-f--h)의 공식 근거·판본·한계를 참조한다. The Little Ones의 놀이·대화/돌봄·유대, Frostpunk Console Edition 설명의 부족과 아동 노동/결정권, Sheltered의 가족 원정·잔류 및 반려동물, 60 Seconds! Reatomized의 가족 관계·짧은 사건을 교차 비교했다. 원작 설치·실행·화면/영상 분석은 하지 않았다.

우리 게임에서는 개인별 필요·가능한 기여·돌봄·물품 적합성, 실제 시간·인계, 동의·약속과 정보에 연결하는 H 후보로 사용한다. 아동별 작업·성장/학습 수치, 동물별 소비/보너스·엔딩, Frostpunk 법률 가지·최적값은 이번 자료에서 확정하지 않는다. 기존 작품의 재조사를 신규 작품 수로 세지 않는다. Sheltered 가이드의 자동 자원 리스폰과 도시/벙커 생산 경영은 도입하지 않으며, 무한 모드 채택 자체는 별도 미결정이다. U83/D24 및 U21 동결 유지.

**U181 참고작 보완:** [세계관별 작품 조사166](166-endless-worldview-media-reference-and-distinctness-study.md) · [참고작·P2 인수 장부](research-data/endless-worldview-media-reference-register-v0.1-2026-12-03.json). 공개 작품 23개와 기존 15개 후보 매핑. 독립 세계관/공통 제약/복합 후보 차별성은 후속 검증, 기존 15종·16절 해금 및 제품/원본 그대로. [종료 장부 v0.18](research-data/p1-research-closure-register-v0.18-2026-12-03.json).

