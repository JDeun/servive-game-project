# 237 — 참고작 구조화 자료 대조와 공개 UI 연구의 범위 한정 수렴

2026-12-05 KST · 기준 main `7294157319568819f8e8ae3539758efd7faa05a6` · [추적 장부 v0.2](research-data/r10-reference-coverage-review-v0.2-2026-12-05.json). [233](233-reference-interface-screen-and-interaction-audit.md)–[236](236-reference-action-lifecycle-and-linked-history-study.md)의 후속. 233 §11의 기존 14종 조기 완료 판정을 복원하지 않는다. 이번 수렴은 **정의한 저장소 코퍼스와 이미 발견된 관련 사용자 과제의 공개 문헌/화면 근거**에 한정한다. R10 전체 완료, 최종 UI 결정, 실제 게임 실행 또는 제품 재개가 아니다.

## 1. 저장소 코퍼스 누락 감사

234는 당시 고정 커밋의 docs/ 직하 Markdown 226개 본문을 조회·SHA 대조했으나 연구 JSON 249개 중 일부만 확인했다. 235/236 추가 문서와 그 후속 연결을 검토하고, 이번에는 위 기준 커밋의 docs/research-data 직하 JSON 전체를 조회했다.

| 범위 | 목록 | 본문 조회·SHA 일치·JSON 파싱 | 실패 |
|---|---:|---:|---:|
| 일반 JSON 및 최신 P1 장부(v0.97) | 155 | 155 | 0 |
| 과거 P1 장부(v0.1–v0.96) | 96 | 96 | 0 |
| 총계 | 251 | 251 | 0 |

대상 크기 합계 22,016,250 bytes. 285개 디렉터리 항목 중 JSON 251개가 분모이며, 과거 장부도 최신판과 같다고 가정하여 제외하지 않았다. v0.2 장부에 고정 경로·blob SHA·크기 및 대조 결과를 보존했다. 18개 이하 묶음으로 조회해 알려진 게임명/별칭(대소문자 무시), 게임·Steam·itch·가이드/리뷰 URL 패턴, 재귀적 game/work/precedent/referenceTitle 등 관련 필드를 검색하고 보고된 히트를 기존 35개 게임군/판본과 대조했다. 일반·최신 그룹 9묶음(18×8+11), 역사 장부 6묶음(18×5+6). 234의 Markdown 수치와 이번 JSON 수치의 기준 커밋은 서로 다르다.

**한계:** 검색 대상 전체의 본문 조회 및 SHA 확인은 모든 문장에 대한 의미론적 완전성 검증과 다르다. URL/필드/별칭 패턴과 기존 234의 문맥 대조에 기반하며, 이름이 전혀 다르게 표현된 미확인 작품/다른 디렉터리의 비JSON 자산/외부 전체 자료의 누락 불가능성을 증명하지 않는다. 역사 장부의 같은 출처 반복은 추가 작품 수나 독립 증거로 세지 않는다. 개별 리뷰에서 언급된 게임 이름도 연구의 공식 참고작과 동일시하지 않는다.

결과: 새로운 게임군 없음. 35개 확인 게임군 = 기존 15 + 추가 UI 관련 16 + 기술/범위 제한 4. 기존 [특수 기후 연구 장부](research-data/special-climate-analogue-register-v0.1-2026-12-03.json)의 Frostpunk: The Last Autumn (L396–397)은 기존 게임군의 별도 판본/과제로 보완한다. 새 게임군으로 중복 집계하지 않는다.

## 2. Frostpunk: The Last Autumn — 기후 변동·비용·인계의 특화 보완

F-doc: [공식 DLC 소개](https://store.steampowered.com/app/1146960/Frostpunk_The_Last_Autumn/), [출시 개발 기록](https://store.steampowered.com/news/posts/?appids=323190&enddate=1579710608). 공식 문서는 눈이 덮이기 전의 새로운 환경, 다가오는 겨울에 대비하는 과업, 작업 위험과 사회적 갈등, 별도 Builders 변형을 설명한다. 기후 연구 원래 공식 링크(11bitstudios.com/games/frostpunk_tla/) 직접 열기 실패, 공식 Steam 소개/개발 기록으로 대체했다. 실제 위험 발생/작업 수치 또는 게임의 운영 모델이 우리 생존게임의 현실 검증은 아니다.

F-img: [2020-01-20 제3자 출시 전 프리뷰](https://duckyobrien.com/2020/01/20/a-quick-look-into-the-last-autumn-dlc-for-frostpunk-releasing-on-jan-21-2020/)의 연결 이미지 두 장을 직접 열었다.

| ID / 출처 | 관찰 | 기존 설계로 연결할 H |
|---|---|---|
| FP-TLA-01 [Telegraph Station](https://duckyobrien.com/wp-content/uploads/2020/01/fpla-newtech-1.png?w=1024) | 현재 장면/시각·기온과 별도 요청 패널, 수량 조절, 비용/물류 한도, 주문 확정, 작업 목표와 진행 표시. 프리뷰 본문은 요청 후 도착까지 지연된다고 설명. | 요청/합의/예정과 실제 도착·인계·수령/실패 분리; 유한 자산/서비스·현재 부담 및 알려진 시간. 120/155/159/200/232의 계약 적용. 보급 서비스 활성화 아님. |
| FP-TLA-02 [Labour Book / Safety Procedures](https://duckyobrien.com/wp-content/uploads/2020/01/fpla-newtech-2.png?w=1024) | 선택한 항목의 설명과 제약, 이미 적용되었음을 나타내는 SIGNED, 다시 선택 가능한 시점과 장단점의 별도 표시. | 알려진 위험·작업 효율/기회비용의 상충 관계, 선택한 조치와 실제 상태, 다시 행동 가능한 조건. 144/155/193/229 및 기존 환경/작업 계약. 법률/정책 트리/수치 이식 아님. |

두 장은 동일 세션의 전후 화면이나 출시판 직접 실행이 아니다. [2020-11 공식 업데이트](https://store.steampowered.com/news/posts/?enddate=1604493462&feed=steam_community_announcements)에는 과거 작업자 탭·진행 막대 수정이 기록되어 있으나 현재 결함률/편의성을 뜻하지 않는다. 초기 환경과 이후 압박, 유한 요청/인계, 작업 조건의 비교 질문을 기존 범위에 연결하고 도시 건설/노동자 관리·정책·농어축산/상시 생산, 전역 안전도·효율 수치와 강제 행동은 제외한다. 현재판 실제 요청→도착/인계, 위험 경고·조치 전이 및 접근성은 V.

## 3. StarCraft classic 근거 상태 정정

[Blizzard 원작 1998 매뉴얼 p16–17](https://ftp.blizzard.com/pub/misc/StarCraft.PDF#page=16)의 원문 텍스트 전체를 이번 검색 결과에서 열었다(Exploration and the Fog of War 절). 미탐색은 주화면과 미니맵의 미지 영역, 현재 관측이 사라진 지역은 알려진 지형과 보이지 않는 상대 움직임으로 구분, 기존 건물은 마지막 관측 상태 유지, 재관측하면 해당 지식 갱신을 설명한다. 따라서 235의 '원문 검색 발췌만 확보'를 **원문 텍스트 확보**로 갱신한다. 단 PDF 페이지 이미지 렌더 호출(p15/p16 zero-index)은 실패했다. 추출된 이미지 설명을 직접 본 화면으로 계상하지 않는다. SC II의 기존 직접 화면 근거/공식 설명은 233 §12 유지.

H: 현실 지리, 회차의 발견, 과거 관측, 현재 관측, 전언과 숨은 실제 세계의 분리. 구체 표시 디자인, 판본별 초기 맵 공개와 실제 재탐색 동작, 색 이외 전달 및 접근성은 V. RTS 시야 범위/전투/정찰 방법과 원작의 정확한 UI를 채택하지 않는다.

## 4. 사용자 과제별 근거 수렴

v0.2 taskDisposition에 31개 UI 대상 게임군 각각의 출처/과제/공개 근거 처분/잔여 검증을 기록했다. 4개 제한 게임군(Little City, Stardew Valley, Eco, State of Decay 3)의 234 기술/범위/개발 단계 처분 유지. 166의 영화·TV 및 비게임 자료는 배경·표현 연구 유지, UI 게임군 분모에 포함하지 않는다.

| 추출 영역(화면 배정 아님) | 관련 참조 묶음 | 명세 입력/주의 |
|---|---|---|
| 회차·준비·종료/해금 | 60 Seconds!, Reigns, Hades, Against the Storm | 시작/실패/재시도·현재 판과 외부 기록; 해금/성장이나 카드형 UI 자동 채택 없음 |
| 개인 상태·환경·서비스 | The Long Dark, Green Hell, Frostpunk, Plague Inc: The Cure, Oxygen Not Included | 상태·추세·관측/추정·환경 및 기능 가용성; 의료/기후/위험 수치 이식 없음 |
| 지도·지역·관측 | StarCraft, Pokémon GO, Infection Free Zone, Disaster Report 4, S.T.A.L.K.E.R. 2, UnReal World | 지리와 회차 관측, 장소·연결/발견/기록·권한; 숨은 세계 비누출 |
| 물품·수납·착용·이전 | Diablo II, NEO Scavenger, CDDA, Project Zomboid, The Long Dark, Fallout New Vegas | D19 격자·실제 소유/접근·수량/부담/결과, 보조 조작 목적 행동에 흡수 |
| 목적 행동·공통 시계 | Into the Breach, CDDA, TLD, Caves of Qud, NEO Scavenger, PZ, UnReal World | 조회/선택/확정·진행/중단/부분 결과와 재개, 일일 주기/권위 시계, 원작 AP/되감기 배제 |
| 정보·대화·관계·돌봄 | Papers, Please, Disco Elysium, This War of Mine, Fallout, Sheltered, RimWorld, The Sims 4, Help Will Come Tomorrow, Dead State | 관측/보고·자율 인물·요청/동의/인계/거절·관계 이력, 전지적 정보·다인 직접 통제 배제 |
| 사건 이력·복기 | Dwarf Fortress, Disco Elysium, 60 Seconds!, Hades, Against the Storm, TWoM | 당시 정보/실제 결과/종료 원인·힌트와 회차 격리, 직접 정답 전달/다음 판 캐릭터 지식 승계 금지 |
| 입력·설정·접근성 | Papers, Please 모바일, Into the Breach, CDDA, Diablo, Pokémon GO 등 | 기기별 조작 동등성·색 이외 정보·오류 복귀 및 권한; 실제 사용성 테스트 별도 |

235의 TLD 조리/의복/Trader, TWoM Little Ones/Last Broadcast, Fallout 관계·대화/거래 및 236의 TLD 시간 분할·DF 출시 전 네이티브 Legends 화면과 행동 수명 대조를 보존한다. DF 출시판, FNV 네이티브 평판, SC 원작 화면 렌더와 실제 조작, TLD/TWoM 인계·돌봄/라디오의 연속 전이 등 공백은 삭제하지 않는다. 문헌과 다른 관련 작품 및 기존 도메인 계약으로 요구사항의 의미를 정의할 수 있고, 각 작품의 정확한 화면 배치·조작 방식·입력 시간/오류·장치별 차이·재미를 현재 증거로 확정할 수는 없다.

## 5. 공개 범위의 종료 판정과 다음 단계

- 233 §12의 누락 지적 이후 전체 기존 문서 및 구조화 코퍼스의 명시적 참조를 재대조했고 31개 관련 게임군 전부에 관련 과제/공개 근거 및 제한·잔여 검증을 명시했다. 새로운 가족군 없음. TLA 별도 판본 보완. 정의된 범위에서는 새로운 요구사항 추출을 막는 고유 참고작 공백을 현재 발견하지 못했다.
- **R10-1 = bounded_public_scope_converged**. 범위 한정 공개 조사 수렴이며 원작 전체 기능/실제 플레이 감사 완료가 아니다. 공개 자료가 없거나 현행판 확인이 필요한 과제는 v0.2에서 개별 잔여 검증으로 남긴다. 새로운 사용자 지정 작품 또는 실제 요구사항의 의미/입력 선택을 바꿀 구체 질문이 나오면 해당 과제만 재개한다. 전작품을 다시 조사할 필요는 없다.
- 이미지 수: 234의 고정 기록 92개 유지. 235의 8개, 236의 3개, 이번 TLA 2개는 추가 관찰 후보로 따로 기록. 서로 및 기존 92개와 전역 중복 검증을 완료하지 않았으므로 105개로 확정 집계하지 않는다. 원작 직접 실행 0, 사람 참가자 0, 전체 원작 감사 완료 0.
- **R10-2 = ready_not_started**. 다음 연구는 기존 게임의 확정/후보/보류/제외된 시스템과 최신 사용자 정정, 정본 계약, 데이터 장부를 기반으로 한 UI 정보·기능·경고·결과·설정·접근성의 전수 요구사항 추출이다. 먼저 정본/이력 구분과 입력 인덱스, 안정 ID/출처/발생 조건/관측 경계/입력·비용/결과/검증을 기록하고 누락·중복·상충을 검사한다. 원작 UI를 그대로 요구사항으로 만들지 않고, 기존 A/B/C 또는 화면 배치에 기능을 끼워 맞추지 않는다. R10-3 분류 → R10-4 화면 배정 → R10-5 흐름/인터랙션 → 구조 선정·시안·실증 순서 유지.
- #12/#13 open, 실제 참가자/기기·접근성/표현·권리 검증 유지. U21 제품 동결, OSM/P1 R6/P2-E/P3·카탈로그·서비스 보류 유지. 제품 코드/DB/새 시안/테스트/브랜치 없음. 새 요구사항·화면·수치·출시 플랫폼 선택 없음.


## 6. R10-2 실제 착수 (2026-12-05)

[238](238-system-derived-ui-requirements-inventory-pass1.md) · [시스템 유래 UI 요구사항 장부 v0.1](research-data/r10-ui-requirements-inventory-v0.1-2026-12-05.json). 기준 4898fe8의 Markdown 230개 경로/SHA 작업 인덱스, 21개 문서 관련 조항 확인, 회차/준비/공통 행동/시간/종료/저장/범위의 49개 요구사항 초안과 개별 검증 질문 작성. R10-2 in_progress_pass1, 후속 전수 추출·감사 미완료. R10-3 분류/배정/시안·실행 검증 없음. #12/#13·U21 및 기존 게이트 유지.
