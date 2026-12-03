# U181 — 무한 세계관 참고작 조사 및 실제 선택 차별성 연구

2026-12-03 KST · 기준 main `f7e4c53412b9e906b729b906366e8a1d0cb411f1`. 사용자 요청: 기존 무한 세계관이 전쟁·재난 관련 게임/영화/드라마를 참고했는지 확인하고 연구 계속. [기존 연구20](20-reference-game-study.md), [민간 생존140](140-urban-war-civilian-survival-reference-study.md), [U179 연구164](164-conditional-endless-worldview-unlock-study.md), [U180 연구165](165-endless-worldview-catalogue-and-unlock-predicate-study.md). U180은 기존 연구를 재사용했고 영화/드라마별 체계적 매핑은 없었다. 이번 U181에서 실제 공개 공식 소개/공공기관·영화제·프로그램 자료를 추가 확인하여 기존 15종에 연결한다. 원작 직접 플레이/전체 감상/내부 알고리즘·실제 재난 예측·실제 사람 검증 없음. 세계관은 창작 후보, 기존 해금 계약 v0.3과 355/355 합성 predicate 원본 불변. D18/D24/D25/D26/U21, U168/U169 유지.

## 1. 자료 확인과 적용 범위

[구조화 참고작 장부](research-data/endless-worldview-media-reference-register-v0.1-2026-12-03.json). 작품 23개: 게임 5, 영화 11, TV 영화 1, 드라마 시리즈 6. 기존 핵심 게임 및 사용자 언급 작품의 근거를 재확인하고 추가 작품의 설명을 검토. F(공개 설명 확인)과 H(우리 게임에 적용할 설계 가설)를 분리. 작품에서 묘사한 상황을 실제 공격·위해·질병·기후의 물리적 인과/확률/지역 위험 수치로 사용하지 않는다. 작품의 배경 이름·줄거리·캐릭터·이미지/음원·원작 계수·UI 복제 없음. 판본 전체를 검수한 것이 아니다.

| ID | 작품 및 출처 | 확인 사실 F | 적용 H / 제외 |
|---|---|---|---|
| W01 | [This War of Mine (2014)](https://store.steampowered.com/app/282070/this-war-of-mine/?l=english) · 공식 개발사 Steam 소개 | 포위된 도시의 민간인과 거처·식량·의약품·돌봄 및 관계의 선택 | 개인 생존, 생활기능과 자원·관계의 대가; 제외: 군사 행동·고정 주야 외출·다인 직접 조작·원작 수치 |
| W02 | [The Long Dark: Survival Mode (2014)](https://www.hinterland.com/creations/the-long-dark-survival-mode) · 개발사 공식 소개 | 전력 상실 배경의 자유 생존, 한랭·자원·행동 시간과 상태의 절충 | 시간과 물자 기회비용·의복/거처 유지; 제외: 원작 생리 수치·실시간·강제 저장 삭제·야생동물 수치 |
| W03 | [Frostpunk (2018)](https://store.steampowered.com/app/323190/Frostpunk/infinite?l=english) · 공식 개발사 Steam Endless 소개 | Endless의 Endurance/Builders/Serenity가 서로 다른 생활 조건과 압력을 제공 | 한랭 세계의 서로 다른 압력 및 회복 가능성; 제외: 도시 경영/법률/생산 트리/원작 난이도·수치 |
| W04 | [Plague Inc: The Cure (2020)](https://plagueinc.com/cure) · 개발사 공식 소개 | 보건 대응·사회경제·신뢰의 절충; 개발사도 과학 시뮬레이션이 아님을 명시 | 공중보건 서비스와 개인 일상·사회적 신뢰를 분리; 제외: 병원체 확산/최적화·역학 계수·국가 경영 |
| W05 | [Threads (1984)](https://www.bfi.org.uk/features/threads-bbc-nuclear-war-drama) · BFI 비평 및 작품 소개 | 핵전쟁을 민간인의 일상과 장기 사회 붕괴 관점에서 묘사 | 일회성 사건이 끝난 뒤에도 남는 생활 제약과 세대적 상실의 분위기; 제외: 실제 공격/시간/표적/피해/핵기후 수치·강제 파국 서사 |
| W06 | [Contagion (2011)](https://www.hbomax.com/aw/en/movie/cffaabcb-f731-4439-8872-bf65a4b26b85) · 공식 배급 스트리밍 소개 | 감염병 위기에서 의료계 대응과 사회적 공포가 병행됨 | 의료 접근·정보 출처·공포와 신뢰; 제외: 감염 경로/확산/진단·치료 수치 및 실제 위기 예측 |
| W07 | [감기 (Flu) (2013)](https://koreanfilm.or.kr/eng/films/index/filmsView.jsp?movieCd=20124937) · 영화진흥위원회 작품 DB | 한국의 도시 보건 위기와 생활·이동 제약, 가족의 선택 | 국내 생활권에서 행정·의료·동행의 갈등; 제외: 작품의 과장된 감염/치사 수치, 특정 실제 도시 위험 분류 |
| W08 | [설국열차 (Snowpiercer) (2013)](https://player.bfi.org.uk/rentals/film/watch-snowpiercer-2013-online) · BFI Player 작품 소개 | 인위적 가상 빙하기와 제한된 생존 공간, 사회적 계층 구조 | 장기 한랭·거처 기능·유한 공간과 사회적 차이; 제외: 핵겨울과 동일 원인이라는 추론, 열차·계급 서사/과학 모델 |
| W09 | [Revolution (2012)](https://www.un.org/en/node/28318) · UN 미디어 협력 작품 소개(2014) | 전력 없는 장기 가상 사회와 질서 재편 | 전기에 의존하는 생활의 장기 변화와 저기술 대체, 정보 부족; 제외: 정전 유발 방법·실제 망 취약성·전투나 세력 정복 |
| W10 | [매드맥스: 분노의 도로 (Mad Max: Fury Road) (2015)](https://cinema.cornell.edu/mad-max-fury-road) · Cornell Cinema 비평적 프로그램 소개 | 사막화된 가상 세계에서 식수의 희소성과 불평등한 접근 | 식수의 상황별 가치·유한 배분·신뢰와 교환; 제외: 차량 전투, 공급 통제 방법, 실제 가뭄/사막화 확률 |
| W11 | [워터월드 (Waterworld) (1995)](https://www.universalpicturesathome.com/movies/waterworld) · Universal 공식 배급 소개 | 물로 뒤덮인 극단적 SF 세계에서 생존 공간의 희소성 | 침수로 달라지는 생활 공간·보관·접근의 가치; 제외: 전 지구 침수나 해수면 예측, 무한 해상 지도/선박 건조 |
| W12 | [해운대 (Haeundae) (2009)](https://koreanfilm.or.kr/eng/news/features.jsp?blbdComCd=601018&mode=FEATURES_VIEW&seq=182) · 영화진흥위원회 작품 소개 | 한국의 해안 재난과 평범한 사람들의 생존·가족 관계 | 해안 생활권·거처 상실·가족/지역 차이; 제외: 영화 속 극단적 해일 높이·속도, 실제 시설 위험 및 피해 지도 |
| W13 | [Extrapolations (2023)](https://www.apple.com/tv-pr/originals/extrapolations/) · Apple TV 공식 프레스 | 기후 변화가 일상·일·가족에 장기간 스며드는 미래 | 지속 기후 제약이 일과·서비스·관계를 변화시키는 설계; 제외: 특정 미래 고온 수준, 예측치 또는 극단 열의 생리 수치 |
| W14 | [콘크리트 유토피아 (Concrete Utopia) (2023)](https://www.koreafilm.or.kr/movie/PM_009680) · 한국영상자료원 작품 소개 | 대지진 후 아파트 거처와 외부 생존자, 내부 규칙 및 갈등 | 국내 아파트 공간·공용 자원·동의·관계·다양한 거처 가치; 제외: 실재 건물의 안전·취약성 평가, 갈등/배척의 필연성, 고정 장면 |
| W15 | [S.T.A.L.K.E.R. 2 (2024)](https://www.stalker2.com/news/developer-deep-dive/) · 개발사 공식 deep dive | 가상의 특수 지역에 서로 다른 환경·장소·주민과 탐색의 불확실성 | 개인 관측과 지역별 사용 가능 상태, 탐색 기회; 제외: 초자연 anomaly·전투, 실제 오염 지도/검출·보호 효능 |
| W16 | [더 로드 (The Road) (2009)](https://watch.afi.com/movie/the-road-2009) · American Film Institute 작품 소개 | 폐허에서 이동하는 부모와 아이, 제한된 물자·기후·관계 | 이동과 돌봄·휴식·유한 물자 및 상실; 제외: 재난 원인을 핵전쟁으로 확정, 생존 성공률·폭력 절차 |
| W17 | [The Walking Dead (2010)](https://www.amc.com/shows/the-walking-dead--1002293) · AMC 공식 시리즈 소개 | 생존 집단의 대인 갈등과 선택 | NPC 신뢰·협력·갈등·다양한 동기; 제외: 좀비/감염 모델, 고정 악인·도덕 점수·구체 폭력 |
| W18 | [미스트 (The Mist) (2007)](https://stephenking.com/works/movie/mist-the.html) · 원작자 공식 영화 소개 | 고립된 상점에서 불확실성과 공포가 집단 분열에 영향을 줌 | 개인별 지식·불확실한 보고·심리 및 사회 변화; 제외: 괴물·초자연 현상, 특정 신앙의 자동 적대화·희생 보상 |
| W19 | [Station Eleven (2021)](https://press.wbd.com/us/media-release/hbo-max/hbo-max-releases-teaser-and-first-look-images-max-original-limited-series-station) · Warner Bros Discovery 공식 보도자료 | 심각한 감염병 이후 여러 시점에서 생존자들이 세계를 재구성하고 삶을 이어감 | 회복·문화·관계·평온한 구간과 자발적 목적; 제외: 정해진 개인 줄거리·농축산 경영·자동 유토피아 |
| W20 | [Jericho (2006)](https://www.paramountplus.com/shows/jericho/) · Paramount CBS 공식 소개 | 고립된 작은 도시에서 정보 부족·관계 변화·재건과 타 지역 갈등 | 연락/외부 지원 불확실성과 생활권 관계; 제외: 핵 사건의 실제 작동·공격 일정/지도 및 전투 서사 |
| W21 | [Fallout (2024)](https://www.primevideo.com/detail/0HAQAA7JM43QWX0H6GUD3IOF70) · Prime Video 시즌1 공식 소개 | 오랜 포스트 아포칼립스에서 생존 조건·사회적 격차가 달라짐 | 장기 사회/자원 격차와 세계 상태의 다양성; 제외: 돌연변이·초자연·SF 무기, 200년/세계사·고정 세력 복제 |
| W22 | [투모로우 (The Day After Tomorrow) (2004)](https://www.20thcenturystudios.com/movies/the-day-after-tomorrow) · 20th Century Studios 공식 소개 | 가상의 극단 기후 재난과 가족을 찾는 이야기 | 가족·거처와 기후의 제약; 제외: 핵겨울 원인과 혼동, 급격 냉각의 과학적 타당성/수치 |
| W23 | [더 임파서블 (The Impossible) (2012)](https://www.sansebastianfestival.com/2012/sections_and_films/official_selection/7/1118/in) · 산세바스티안 국제영화제 공식 프로그램 | 해일로 가족의 평범한 일상이 무너지고 생존을 위해 노력하는 이야기 | 재난 직후 가족 분리·돌봄과 정보 비용; 제외: 실제 해일의 시각/피해 수치·실제 환자 치료법 또는 고정 구조 |

특히 콘크리트 유토피아는 국내 생활공간과 공동체, Threads는 민간인 장기 후속 상태, Revolution은 전력 없는 일상, Station Eleven은 회복과 삶의 지속을 위한 핵심 참고. The Walking Dead/미스트는 심리·관계·개인 지식이며 초자연적 적을 도입하는 근거가 아니다. 설국열차·투모로우·Frostpunk는 한랭 세계의 창작 선례이지 핵겨울 원인/현실 기후 모델이 아니다. The Road의 재난 원인을 특정하지 않는다. Extrapolations는 장기 기후 일상의 참고이며 지속 폭염 전용 실증 아님.

## 2. 15개 세계관별 차별화

| 후보 | 직접/보조 참고작 | 적용 및 검증 방향 |
|---|---|---|
| 전후 포스트 아포칼립스 | This War of Mine · 더 로드 (The Road) · Jericho | 전후의 부분 회복 상태를 설명하고 단순 폐허가 아닌 지역별 생활 기능을 구분; 같은 날·지역에서 공급/복구 상태만 달리한 경우 거처 유지·지원·이동의 실제 선택 차이 |
| 전염병 아포칼립스 | Plague Inc: The Cure · Contagion · 감기 (Flu) · Station Eleven | 공중보건과 의료 접근, 식수 이용 제약, 정보/돌봄을 서로 다른 상태 축으로 유지; 질병 맥락·의료 접근·식수 상태·개인 지식이 서로 독립적으로 달라져 실제 선택이 달라지는지 |
| 핵전쟁 이후 | Threads · Fallout · 더 로드 (The Road) | 잔류 제약과 회복 정도를 가상 환경·서비스·사회 프로필에 분리; 동일한 거시 배경에서 지역별 허용 생활 기능과 개인 관측·재평가 차이 |
| 핵겨울 | The Long Dark: Survival Mode · Frostpunk · 설국열차 (Snowpiercer) · 투모로우 (The Day After Tomorrow) | 한랭과 거처/의복·에너지 제약을 실제 비용으로 연결하되 작품 속 원인과 수치 미채택; 같은 지역·달력에서 일반 겨울과 지속 한랭 후보를 구분하고 실제 기능/상태에 따른 행동 차이 |
| 불 꺼진 세계 | Revolution · The Long Dark: Survival Mode · Jericho | 전력 및 정보 기능을 독립 상태로 유지, 실제 도구 기능에 연결; 전원·정보 접근 여부가 물품/작업 시간/정보 후보에 독립적 영향 |
| 마른 세계 | 매드맥스: 분노의 도로 (Mad Max: Fury Road) · 더 로드 (The Road) · Plague Inc: The Cure | 수량과 사용 가능성/접근·배분 구분; 공중보건 위기와 동일하지 않음; 같은 다른 재고와 지식에서 식수 가용·소유 차이가 사용·이전 후보/실제 비용 변화 |
| 물에 잠긴 도시 | 워터월드 (Waterworld) · 해운대 (Haeundae) · 더 임파서블 (The Impossible) | 장기 침수는 창작 프로필; 실제 기능·공간 접근·보관 제약으로 표현; 같은 region seed에서 접근/거처 기능 차이가 유한 배치·행동 기회 변화; 실제 위험 지도 없음 |
| 끝나지 않는 여름 | Extrapolations · 매드맥스: 분노의 도로 (Mad Max: Fury Road) · The Long Dark: Survival Mode | Extrapolations는 장기 기후의 일상 영향, TLD는 상반된 기후 비용 참고; 지속 고온 별도 창작; 다른 온열/물/거처 기능 조건에서 같은 행동의 시간·상태·필요 차이; 생리 수치 미정 |
| 떠돌이들의 세계 | 콘크리트 유토피아 (Concrete Utopia) · 더 로드 (The Road) · 더 임파서블 (The Impossible) | 거주지 상실은 장소·소유/접근·가족 상태이며 다른 세계관에도 중첩 가능; 고정 지역 안의 유한 거처/임시 생활/이동 비용에서 독립적 반복 플레이 가치 비교 |
| 금지구역의 시대 | S.T.A.L.K.E.R. 2 · Threads · 미스트 (The Mist) | 작성된 환경 상태/평가와 개인 지식·물품 사용 보류 분리, 실제 위치/위해 모델 없음; 같은 관측일 때 숨은 환경 정본 차이가 후보로 유출되지 않으며 확인 후 행동 변화 |
| 고립된 생활권 | Jericho · 더 로드 (The Road) · This War of Mine | 재고/교환/실제 도착과 약속을 분리; 전기나 식수 상태와 별도; 전기/물 사용 가능성이 같아도 유한 물자 인수·교환/보존에 차이; 실제 재고 자동 초기화 금지 |
| 분열된 사회 | 콘크리트 유토피아 (Concrete Utopia) · The Walking Dead · 미스트 (The Mist) · Jericho | 사회적 권위와 개인의 동의/관계/지식을 분리; 국내 아파트가 사회 제약의 좋은 참고; 동일 시설 조건에서 서로 다른 알려진 관계·지원 권한과 실제 결과; 강제 갈등 금지 |
| 의료 공백 | This War of Mine · Contagion · 감기 (Flu) · 더 임파서블 (The Impossible) | 일반 재난의 의료·돌봄 공급 부족을 전염병과 분리; 질병 없는 돌봄 수요 및 공급 부족과 감염병 맥락 비교; 시간·관계·서비스 선택 차이 |
| 재건의 시대 | Station Eleven · Jericho · Frostpunk | 상태 회복과 새 일상은 목적이 될 수 있으나 유지·자원 비용 지속; 반복적 악화 강제 없이 안정·부분 회복·자발 목표·실패가 모두 가능 |
| 암흑의 겨울 | The Long Dark: Survival Mode · Frostpunk · 설국열차 (Snowpiercer) · Revolution | 지속 한랭과 전력·통신 부족을 별도 호환 조건으로 유지, 효과 중복 금지; 같은 한랭에서 전력/통신 상태만 추가 변화; 공통 비용 중복 차감 및 강제 피해 없음 |

## 3. 세계관과 제약의 계층 구분 (H)

독립 후보 우선 비교 9개, 독립/공통 제약 비교 5개, 작성형 복합 1개. 이 판정은 연구 순서 권고이고 삭제/승인/활성화가 아니다. 의료 부족, 공급 고립, 거주지 상실, 환경 이용 제한, 사회 분화는 전후/침수/감염병 등 다른 세계에서도 성립할 수 있다. 각각 독립 모드의 유의미한 차이를 만든다면 유지하고, 단순 반복이라면 공통 modifier와 별도 해금의 필요성을 비교한다. 기존 15종/16절 그대로. 핵겨울의 narrative cause와 지속 한랭 환경 축을 구분하되 non-nuclear 긴 겨울 후보는 P2에 제안만 남김. 자동 추가/조건 확장/물리 위험 계산 없음. 회복 세계관도 반드시 지속 위기나 무한 악화를 강제하지 않는다.

## 4. P2 인수 준비

WorldEnvironmentProfile의 입력 구조 권고: mode/approved worldview → regional baseline → frozen calendar & seasonal conditions → explicitly authored fictional environment/service/social constraints → finite world state & actual actor choices. 같은 지역·달력·seed에서 허용된 세계관 축 하나를 변경한 paired comparison으로 각 후보의 선택 차별성을 평가한다. 일반 지역/계절 입력과 특수 창작 세계의 상태는 섞지 않으며 실제 한국 지리·기후 자료를 사용해 실제 위험 지역을 산출하지 않는다. P2는 환경/지역 프로필 및 계절 계약, P3는 유한 자원/시설 기능, P4는 행동/상태·비용, P5는 NPC/관측/일반 외생 사건, P6은 실제 반복성/차별성·성능/사용성을 검증. 최종 해금 희소성·확률·사람 관찰·승인 별도. P7 UI 미정.

정적 장부 정합성 6/6 확인(참조 ID·15개 프로필 매핑·출처/제외·판정 기준·비활성 상태). 새로운 실행기/알고리즘 검증이 아니며 355개 또는 175개에 합산하지 않는다. [종료 장부 v0.18](research-data/p1-research-closure-register-v0.18-2026-12-03.json). P2 입력 구조 준비, 실제 지역·계절 생성은 다음 작업. R6 보류, 세계관/시나리오 후보 및 제품 개발 동결 유지. 신규 브랜치/PR/이슈·제품 코드·기존 후보/해금 조건 변경 없음.
