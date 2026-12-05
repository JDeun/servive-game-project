# 234 — 참고작 누락 재대조 및 특화 UI 연구

2026-12-05 · 기준 main `ee879cfc57252dfe2b72d177db281f807aea2ed1` · [구조화 추적 장부](research-data/r10-reference-coverage-review-v0.1-2026-12-05.json) · [233 §12](233-reference-interface-screen-and-interaction-audit.md).

## 1. 대조 범위 및 처분 원칙

사용자 요청대로 14종의 자체 목록을 폐기 기준으로 삼지 않고, 기존 연구에서 실제 참고한 게임과 과제를 역추적했다. 고정 트리의 docs/ 직하 Markdown 226개 본문을 모두 GitHub로 읽고 blob SHA를 대조했다(실패 0). 게임명·알려진 별칭과 게임 URL의 패턴 검색 후 관련 문맥을 확인했다. 05 출처목록, 19/20, 29, 34, 47, 54/55, 63–65, 155, 166, 217 등을 대조했다. 구조화 자료 중 매체 장부, 대표 생존 기술, 자율 인물, 경쟁작 리뷰/리뷰 사례, NPC 기술 비교, 혼합 턴 계약과 현행 v0.96도 읽었다. research-data JSON 전체 249개의 본문을 읽은 것은 아니다. Git clone DNS 실패 및 큰 일괄 호출 제한은 고정 커밋의 문서 분할 조회로 보완했다. **제목/별칭/URL 기반 대조가 모든 암묵적 참조와 중첩 자료를 발견했다는 증명은 아니다.**

종전 15개 UI 작품군(70개 공개 이미지)은 재집계 없이 유지했다. 이번 발견 16개 UI 관련 작품군과 기술/제외/개발 단계 4개 작품군을 추가해 확인된 게임군 35개, UI 대상 31개로 기록한다. Fallout/StarCraft/Diablo의 세부 판본 및 DLC는 가족 단위 중복 집계하지 않고 과제별로 추적한다. Frostpunk 2는 원작과 구별하기 위한 언급, Survivalist는 학술 자료의 생존주의 일반명, Mad Max/Walking Dead/Fallout 2024는 영화·TV로 확인하여 게임 UI 분모에 넣지 않았다. 166의 18개 비게임 매체 참고는 해당 장부에 유지한다.

### 기존 15개 작품군
- 60 Seconds! Reatomized — 일일 생존·정보/재고와 선택; §3–11의 기존 관찰.
- Papers, Please — 문서·검사·근거 대조; §3–11.
- The Long Dark — 상태·환경·물품·시간; §3–11; 추가 조리·상인·의복 과제.
- This War of Mine — 가구·피난처·원정·선택; §3–11; 아래 DLC 추가.
- Frostpunk — 환경·운영·자원 경고; §3–11; 2는 별도 계승 대상으로 보지 않음.
- Reigns — 조건부 선택·결과; §3–11.
- Disco Elysium — 대화·지식·기록; §3–11.
- NEO Scavenger — 격자·이동·상태; §3–11.
- Project Zomboid — 대상·아이템·행동·지도; §3–11.
- Infection Free Zone — 실제 지리·시설·수색; §3–11.
- Into the Breach — 계획/확정·취소; §10.
- Cataclysm: DDA — 행동·시간·복합 재고; §10.
- Pokémon GO — 지도·위치·권한; §10.
- Diablo II / Resurrected — 공간형 인벤토리; §10.
- StarCraft I / II — 미탐색/과거 관측/현재 관측; §12; II 이미지 2 및 공식 설명, I 원문/시각 추가 확인 남음.

## 2. 추가 누락 16개 작품군의 특화 조사

공개 화면을 실제 확인한 것과 공식 설명/제3자 문헌, 역사적 변경 기록을 분리했다. 화면에서 보이는 구조는 작동·효과·플랫폼 사용성의 증거가 아니다. 원작의 실제 행동 수치/의학·위험·군사 작동 모델은 이식하지 않는다.

| No | 게임군 | 기존 근거 | 신규 확인 이미지 | 관찰/문헌 | 본 프로젝트 검토 과제 | 비채택 | 남은 검증 |
|---:|---|---|---:|---|---|---|---|
| 1 | Fallout 계열 (New Vegas 우선) | 20 U68; 47 S220–224; 28 U65 | 4 | 공식 PC 매뉴얼의 STATS, ITEMS, DATA/Quests, Containers 화면 4개 직접 확인. Stats와 자산·정보 탭 분리, 선택 항목의 상세, 임무·기록·지도·라디오 연결, 양쪽 수납 공간. 평판/복장에 따른 반응·대화 조건은 매뉴얼 문헌 근거이며 별도 평판 화면 직접 확인은 아님. | 소속·관계·상대가 알고 있는 것, 대화/교환/기록, 접근할 수 있는 양쪽 자산과 전달 결과 | 원작 전역 평판 수치·전지적 NPC 마음·전투·자동 이동; Fallout 4/76은 사회/조직 사례로 유지 | 평판·세력 상세 및 실제 대화/거래 전이 추가 관찰 |
| 2 | Plague Inc: The Cure | 54 §1; 166 W04; 사용자 감염병 참고 | 2 | Switch 판매 페이지의 전역 집계/지도 패널, 2021 기사 속 보고 뉴스와 지역 요약의 화면. 국가/지역 집계와 사건성 보고를 구분. WHO 협업 설명은 제작 맥락이지 질병 모델의 검증이 아님. | 관측 시각·출처가 있는 보건 소식, 지역 공중보건 상태와 개인 증상·의료 접근 분리 | 국가 관리, 실제 질병 예측/병원체 전략, 원작의 역학 수치·전역 진실 공개 | 개인 생존 정보에 옮기는 요구 추출 시 검증; 원작 버튼/전이 미실행 |
| 3 | Green Hell | 217 R03; 53 건강 | 2 | 독일어 PC 및 체코어권 리뷰의 신체 확인 화면(부위·자세 전환과 가방 접근). 후자 본문 재접근 실패, 이미지 검색에서 본 것만 기록. 버전 불명. | 신체 상태 요약과 부위/관측 세부, 상태 조회와 물품 사용 행동 분리 | 실제 의학적 진단·처치법·치료 효과, 숨은 질병 자동 확정, 세부 조작 복제 | 정확한 조작 기기·버전·취소/사용 결과 미실행 |
| 4 | Sheltered (1편) | 34 S115; 65 G03; 32 | 1 | 2017 모바일 프랑스어 리뷰 원정 지도에서 출발 관련 상태, 필요 물, 동물 선택 및 취소. 2018 공식 가이드의 원정 준비·귀환·피로·연락 규칙을 문헌 확인. | 누가 남고 출발하는지, 개인·동행 준비량/부담, 연락·귀환·수락과 실제 수행 구분 | 가족 전원 조작, 고정 거리/비용, 재고 리스폰 및 상시 생산 | PC/모바일 원정·연락·귀환의 실제 연속 전이 미실행 |
| 5 | Disaster Report 4: Summer Memories | 34 S116/U73; 64 | 1 | 공식 매뉴얼의 지역 지도 화면에 현재 위치·장소 표기·목록/페이지 전환. 가방/상태/휴식·탐색으로 정보 획득이라는 설명 확인. | 국내 생활권 이동·발견, 상황 선택, 지리 지식 갱신과 소지/현재 상태 | 고정 스토리 순서, 실시간 동작, 원작 체력·스트레스 수치/안전 지침 | 대화·상황 선택의 실제 입력/결과 흐름 미관찰 |
| 6 | UnReal World | 64 | 1 | 제3자 스크린샷의 지도/지형 선택 정보·상태/하중·시각·로그. 커뮤니티 명령 문서의 행동 목록·지도 축척 전환. 특정 구버전 명령과 최신 동작 동일시 금지. | 시간·현재 행동·환경·자원 획득 전제 및 기록, 탐색 규모 전환 | 수렵/채집을 넘어 농어축산·경영으로 범위 확장, 현실 의료·원작 키 배치 복제 | 제한적 채집·수렵의 현재 버전 연속 행동 미실행 |
| 7 | Caves of Qud | 155 §1; hybrid-turn contract | 1 | 2024 리뷰 화면의 공간·대상/주변 목록·메시지/시간. 공식 위키 Quickness 검색 발췌로 행동 비용 비교; 본문 도구 접근 불가. | 현재 시간과 누적 행동 비용·대기/중단 및 대상 목록 | AP 잔여 이월, 능력치/마법/격자 규칙, 원작 전투 | 대기/휴식 중단의 실제 전이 미실행; 비용 원칙은 기존 CDDA/155 근거와 대조 |
| 8 | RimWorld | 55 S287; 63 §참고작; 28; 95 U114-S02 | 1 | 2024 ITB 학생 논문 PDF p2의 Needs/Mood 실제 삽입 화면 직접 확인: 개인 욕구와 기분 원인, Log/Gear/Social/Bio/Needs/Health 및 활동 표시. 논문의 알고리즘 효과를 UI 검증으로 쓰지 않음. 방광/위생 모드 화면은 제외. | 개인 상태·관측 가능한 변화 원인·현재 활동과 관계/기록; 개인 욕구와 외생 이벤트 분리 | 전지적 타인 내면, 직접 다인 관리, 무드 점수·강제 위기/자동 구제·원작 AI | Social/Log 직접 전이, 현재 버전·모드 유무 검증 및 자율성 가시성 검토 |
| 9 | The Sims 4 | 55 S286; 63 L95 | 1 | 2026-05 커뮤니티 개발 방송 정리의 돌봄 상황별 메뉴와 감정/시각 표시. 2023 영아 개발기·2026 자율 행동 반복 보완 설명과 구분. | 인물 필요·자율 행동·선택 가능한 돌봄/요청과 실제 응답·활동 | 가족 직접 통제, 욕구/감정 내부 수치 공개, 생활 경영·원작 유아 효과 | 실제 자율 행동 변경/취소와 요청/거절 미실행 |
| 10 | Help Will Come Tomorrow | 34 U73; 19 U73 | 2 | 2019 출시 전 Gamescom 관계/신뢰·사기 화면 및 출시판 판매 페이지 원정 준비(인물·물품 슬롯). 판본 차이를 기록. | 공동생활의 갈등·관계 이력·동행 준비 및 위험/기회에 대한 판단 | 정확한 숨은 신뢰/사기 점수, 강제 계층 구분·다인 직접 조작 | 관계 변화→선택→결과 연속 조작 미실행 |
| 11 | Dead State: Reanimated | 34 U73; 19 U73 | 1 | 공개 Job Board 화면의 인물·작업·가용 여부·설명/예상 시간. 공식 업데이트 문헌과 구분. | 작업 요청·수락/거절·가용 여부·실제 수행/완료, 공동 자산 및 관계 | 모든 NPC 일괄 작업 배치·전술 전투·집단 경영 | 대화·공동 자산·일일 결과 화면 및 최신판 실제 전이 미실행 |
| 12 | Hades | 29 S86; 19 U74 | 1 | 원작 설정 화면의 난이도 보조 옵션, 자막/음향/진동 등의 독립 항목. 공식 FAQ의 선택형 보조와 일반 모드 구분. | 시작 조건·명시적인 난이도 보조/접근성, 종료와 재시도의 정보 | 사망 누적 강화/보상, 해금·신화 부활·원작 전투 | 보조 설정 변경/저장/회차 종료 화면의 실제 동작 미실행 |
| 13 | Against the Storm | 29 S83; 05 L311 | 1 | 개발 중 devlog의 주기/진행 요약 화면(획득·소모·남은 값·해금/주기 이동). devlog 본문 재접근 실패, 이미지에서 읽은 것과 2023 변경 기록을 구분. 출시판 동일성 미확인. | 현재 회차와 외부 기록·모드 해금 조건 분리, 조건/완료/새 시작의 결과 설명 | 영구 강화·출발 예산·생산 경영·실패 보상/주기 강제 | 출시판 종료/해금/새 회차 화면 직접 대조 남음 |
| 14 | Dwarf Fortress | 63 L97; 19 U81 | 0 | 공식 개요와 버전별 커뮤니티 Legends 문서에서 역사적 인물·장소·집단·이벤트/연결 기록의 분류와 열람 구조 확인. 검색 이미지의 외부 Legends Browser/DFHack 화면은 원작으로 집계하지 않음. | 회차 사건·인물/장소·원인 기록의 연결 및 출처/관측 조건; 사후 기록과 현재 개인 지식 분리 | 전지적 세계사 노출, 자동 해금, 판타지/거점 생산/전투 | 게임 자체 Legends 화면과 버전별 기록 전이 미확인 |
| 15 | Oxygen Not Included | 63 L98; 19 U81 | 1 | 2018 공개 포럼의 온도 오버레이/범례 화면(본문 재접근 불가). 공식 개요·후속 UI 품질 개선 기록의 존재 확인, 최신 상세 조작은 미확인. | 환경 요인/서비스 상태 요약과 상세 설명, 작동/정지/불가 이유, 표시 색 외 단서 | 정밀 유체·열역학, 우주 식민지 경영, 생산 체인·전체 시설의 숨은 상태 공개 | 최신 시설 실패 사유·접근성 실제 화면/조작 대조 미실행 |
| 16 | S.T.A.L.K.E.R. 2 | 166 W15 | 1 | 2024 러시아어 가이드의 PDA 메모 화면(글/스케치·탭). 공식 지원 설명의 지도·임무·발견 문서/기록, 사용자 표시 및 도움말. | 개인 탐색 메모·발견 자료·보고와 작중 지리, 현재 목표/완료 기록 | 현실 위험 지도·전투/무기·초자연·정확한 오염 판단/자동 전지적 표지 | 지도/메모/목표 간 실제 조작·정보 공개 시점 미실행 |

### 재확인 가능한 출처
- **Fallout 계열 (New Vegas 우선)** — [근거 1](https://assets.ctfassets.net/rporu91m20dc/7gUUtEuqD6sqWgeeeaeIUM/133047fda6fd947de47e9a7901383c71/manual_fnv-ue_pc_en-int.pdf#page=6) · [근거 2](https://assets.ctfassets.net/rporu91m20dc/7gUUtEuqD6sqWgeeeaeIUM/133047fda6fd947de47e9a7901383c71/manual_fnv-ue_pc_en-int.pdf#page=7) · [근거 3](https://assets.ctfassets.net/rporu91m20dc/7gUUtEuqD6sqWgeeeaeIUM/133047fda6fd947de47e9a7901383c71/manual_fnv-ue_pc_en-int.pdf#page=12)
- **Plague Inc: The Cure** — [근거 1](https://www.nintendo.com/us/store/products/plague-inc-the-cure-70050000028856-switch/) · [근거 2](https://www.pcgamer.com/plague-inc-the-cure-is-out-right-now-and-totally-free/) · [근거 3](https://www.who.int/news-room/feature-stories/detail/experts-and-gamers-join-forces-to-fight-covid-19-and-stop-future-disease-outbreaks-via-plague-inc-the-cure)
- **Green Hell** — [근거 1](https://greenhell-game.com/green-hell-game/) · [근거 2](https://www.dlh.net/en/screenshots/8030/green-hell.html) · [근거 3](https://www.czechgamer.com/36981/green-hell-recenze.html)
- **Sheltered (1편)** — [근거 1](https://www.team17.com/news/sheltered-survival-guide-faq) · [근거 2](https://www.iphon.fr/post/sheltered-jeu-ipad-iphone-team17-survie-gestion-891527)
- **Disaster Report 4: Summer Memories** — [근거 1](https://nisamerica.com/disaster-report/manual/p120.html)
- **UnReal World** — [근거 1](https://unrealworld.fi/wiki/index.php?title=Command) · [근거 2](https://www.playground.ru/unreal_world)
- **Caves of Qud** — [근거 1](https://wiki.cavesofqud.com/wiki/Quickness) · [근거 2](https://theguidehall.com/caves-of-qud-review/)
- **RimWorld** — [근거 1](https://rimworldgame.com/) · [근거 2](https://www.pcgamer.com/rimworld-guide/3/) · [근거 3](https://informatika.stei.itb.ac.id/~rinaldi.munir/Stmik/2023-2024/Makalah/Makalah-IF2211-Stima-2024%20%28126%29.pdf#page=2)
- **The Sims 4** — [근거 1](https://www.ea.com/games/the-sims/the-sims-4/news/the-sims-4-infants-dev-diary) · [근거 2](https://www.ea.com/games/the-sims/the-sims-4/news/update-3-17-2026) · [근거 3](https://thesimstree.com/en/news-about-the-sims/tst-news/bazovyie-sloi,-mladenczyi-i-otklyuchenie-avtonomii-obzor-strima-majskogo-obnovleniya-sims-4.html)
- **Help Will Come Tomorrow** — [근거 1](https://www.4gamer.net/games/475/G047508/20190823067/screenshot.html) · [근거 2](https://store.steampowered.com/app/1119600/Help_Will_Come_Tomorrow/)
- **Dead State: Reanimated** — [근거 1](https://www.pcgame.com/239840/dead-state-reanimated) · [근거 2](https://store.steampowered.com/app/239840/Dead_State_Reanimated/) · [근거 3](https://store.steampowered.com/news/posts/?appgroupname=Dead+State%3A+Reanimated&appids=239840&enddate=1426287659&feed=steam_community_announcements)
- **Hades** — [근거 1](https://www.supergiantgames.com/blog/hades-faq/) · [근거 2](https://www.supergiantgames.com/blog/hades-welcome-to-hell-update-patch-notes/) · [근거 3](https://www.gamepressure.com/hades/god-mode/z5eb86)
- **Against the Storm** — [근거 1](https://eremitegames.com/cycles-reforged-update/) · [근거 2](https://eremitegames.com/devlog-4-meta-progression-new-biome-and-more/)
- **Dwarf Fortress** — [근거 1](https://bay12games.com/dwarves/features.html) · [근거 2](https://dwarffortresswiki.org/index.php/Legend) · [근거 3](https://dwarffortresswiki.org/index.php/DF2014%3ALegends)
- **Oxygen Not Included** — [근거 1](https://www.klei.com/games/oxygen-not-included) · [근거 2](https://forums.kleientertainment.com/forums/topic/87434-central-air-conditioning/) · [근거 3](https://store.steampowered.com/news/app/457140/view/714544468141801835)
- **S.T.A.L.K.E.R. 2** — [근거 1](https://support.stalker2.com/en-US/kb/article/22/pda) · [근거 2](https://wtftime.ru/guides/148514/makovoe-pole-v-stalker-2-komu-otdat-ikonu/)

## 3. 이미 포함됐지만 특화 과제가 빠진 판본·확장팩

| 작품/세부 판본 | 기존 근거 | 신규 이미지 | 관찰·연결 | 남은 검증 |
|---|---|---:|---|---|
| This War of Mine — The Last Broadcast (ep.2) | 44 통신 L279/L535 | 1 | DLC 공개 화면의 RECENT NEWS 목록과 BROADCAST/EXIT. 공식 소개의 조사·보도 및 딜레마. 받은 정보·발행 후보·실제 송신·수신·관계 결과를 서로 다른 사건으로 취급. | 후속 수신/반응 및 기기 정책 조작 미실행 |
| This War of Mine — The Little Ones | 65 U84-G01 | 0 | 공식 소개의 돌봄·아이 관점/필요. 본편/다른 돌봄 작품의 UI와 별도로 참조 등록, 원작 DLC 직접 조작과 구체 돌봄 화면 미확인. 기능·실제 결과를 인물 관계/돌봄 계약에서 추적. | DLC 돌봄 화면 미확인 |
| The Long Dark — Trader / cooking / historical clothing | 05 S214–219/S242/S275–277; 47/49/52/53/217 | 0 | 기존 공식 버전별 출처/기능 근거 재등록. 조리의 작업 진행/다른 활동, 의복의 젖음/상태, 상인·인계와 상태 상세. Trader/조리의 실제 해당 UI는 기존 관찰과 별도이며 이번 신규 화면으로 세지 않음. | Trader 인계, 조리 병행, 착용/보온의 정확한 화면·전이 확인 |
| StarCraft I / II — classic / SC II | 01/03 D20/08/20/27; §12 | 0 | SC II 공식 설명 재확인: 미탐색, 과거 탐색 및 현재 관측의 구분. 이미 본 II 이미지 2 재집계 없음. I 원문 접근 실패·검색 발췌 상태 유지; 개별 판본/모드의 맵 공개 정책을 일반화하지 않음. | classic 원문/실제 시각, 초기 지형 공개 정책의 차이 확인 |

- This War of Mine The Last Broadcast (ep.2): [근거 1](https://store.steampowered.com/app/974610/) · [근거 2](https://www.instant-gaming.com/da/9267-koeb-this-war-of-mine-stories-the-last-broadcast-pc-mac-steam/)
- This War of Mine The Little Ones: [근거 1](https://store.steampowered.com/app/481090/This_War_of_Mine__The_Little_Ones/)
- The Long Dark Trader / cooking / historical clothing: [근거 1](https://www.thelongdark.com/news/tales-from-the-far-territory-part-six-broken-silence-now-available/) · [근거 2](https://www.thelongdark.com/time-capsule/vigilant-flame/) · [근거 3](https://www.thelongdark.com/time-capsule/resolute-outfitter/) · [근거 4](https://hinterlandgames.zendesk.com/hc/en-us/articles/360042349471-Condition-and-Character-Status)
- StarCraft I / II classic / SC II: [근거 1](https://news.blizzard.com/en-us/article/4546768/game-guide-map-elements)

## 4. 기술·제외·개발 단계 참고작의 처분

| 작품군 | 기존 근거 | 처분 | 이유 |
|---|---|---|---|
| Little City | 20 U67; 62/88/113 | technical_only | 기존 고정 소스에서 유한 월드 생성/지역화 및 구조 분리 비교. 독립 UI 과제가 확인되지 않아 원작 화면을 UI 근거로 승격하지 않음. |
| Stardew Valley | 64 | scope_limited | 농어축산·상시 생산/운영은 D24에 의해 제외. 일상 관계/거래/시간 과제는 Sims4·FNV·URW에서 비교. 새 농업 UI 요구 없음. [근거 1](https://www.stardewvalley.net/) |
| Eco | 64 | scope_limited | 환경·사회·재화/서비스 거래 개념 참고. 공동 문명·멀티플레이·생산/경영은 제외; 유한 인계/거래 UI는 FNV/CDDA 등으로 확인. 소개 재확인, 세부 UI 채택 없음. [근거 1](https://store.steampowered.com/app/382310/ECO/) |
| State of Decay 3 | 48 S231 | development_concept_only | 2026-10-09 비공개 베타 발표의 자원/시설 운영 비용과 상태 표시 개선만 확인. 최종 UI 증거로 보지 않음; 운영/인물/물자 기능은 IFZ/FP/Dead State 등과 기존 계약에서 추적. [근거 1](https://www.stateofdecay.com/state-of-decay-3-closed-beta-announcement/) |

D24/D26/D27의 범위와 핵심 목적을 변경하지 않는다. 제외는 기존 참고 연구를 없앤다는 뜻이 아니다. 나중에 고유 UI 과제가 실제로 확인될 경우 다시 특정 과제로 추적한다.

## 5. 결과와 남은 확인

신규 관찰 이미지 22개(16개 추가 게임군 중 15개의 21개 이미지, 기존 TWoM Last Broadcast 1개); 이전 70개 포함 누적 92개. PDF의 서로 다른 인터페이스 패널을 개별 이미지로 세되, 페이지와 패널을 중복 집계하지 않는다. 실제 게임 플레이 0, 참가자 0, 전체 원작 감사 완료 0. Dwarf Fortress는 자체 Legends 시각 근거가 없고 문헌 비교로만 기록했다. StarCraft I 원문/화면, TLD Trader·조리·착용과 TWoM The Little Ones 돌봄 및 위 표의 세부 실제 전이가 남았다. 화면이 있어도 해당 게임 전부의 조작이 검증된 것은 아니다.

추적 장부에서 'public_screen_and_document_review'는 공개 자료 수준 확인이며 원작의 모든 기능·UI의 완료 표시가 아니다. 조사된 참조에 대해 기존 과제와 신규 근거 또는 비대상 이유를 명시했다. 암묵적 별칭/구조화 자료의 잔여 대조와 명시된 중요 시각 공백은 열린 상태다. R10-1 완료를 다시 선언하지 않는다. 후속은 누락 과제 및 증거 공백의 우선 확인 후 사용자 지정 참조/기존 연구별 추적표의 수렴 판단이다. 실제 플레이/참가자/입력·접근성 검증은 따로 구분한다. R10-2 최종 요구사항, R10-3 분류, R10-4 화면 배정, 설계/시안 제작은 시작하지 않았다. U21 동결, #12/#13 열린 상태, OSM/P2 및 P1 R6/P2-E/P3 게이트는 그대로 유지한다. 제품 코드·DB·신규 이슈/브랜치 없음.

## 6. 후속 증거 공백 조사 (2026-12-05)

[235 — 특화 UI 증거 공백 후속 조사](235-reference-ui-evidence-gap-followup.md): 기존 5개 게임군의 7개 특화 과제(classic SC, TLD 조리/의복/Trader, TWoM The Little Ones, DF Legends, FNV 관계·거래) 보완. 직접 본 공개 검색 화면 8개, 기존 이미지와 중복 검증 전이므로 누적 92개 집계는 유지. 원작 매뉴얼 검색 색인 확보, PDF 렌더 실패 및 native Legends/실제 연속 조작 공백 기록. R10-1 열린 상태 유지. 신규 게임군·명세·화면 배정·시안·제품 구현 없음.
