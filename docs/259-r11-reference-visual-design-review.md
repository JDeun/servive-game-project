# R11-2.1 — 핵심 참고작 시각 디자인·아트/UI 관계 대조

2026-12-05 KST · 기준 `6115f75041e2c84c3e1695b0dba19d84151222a5` · [R11 #13](https://github.com/JDeun/servive-game-project/issues/13) · [구조화 관측 장부](research-data/r11-reference-visual-design-review-v0.1-2026-12-05.json).

**상태: 핵심 12개 게임군의 공개 시각 표본 대조 작성 완료, 특화 후속 대조 미완료.** [258 R11-1](258-r11-design-direction-and-style-taxonomy-study.md)의 톤앤매너와 UI-A/B/C를 유지한다. 233~237의 35개 게임군(관련 31+제한 4)을 사용한다. R10의 기능/UI 흐름 조사를 반복하거나 257의 359개/268개 PRD를 변경하지 않는다. 시각 문법을 비교하여 동일 장면 시안의 구체 기준을 도출하는 목적이다.

## 1. 근거와 범위

이번에 원래 기록의 이미지 또는 대체 공개 화면 **22건을 실제 열어 보았다**(개발자 레이아웃 설명도 2, 공식 PDF 삽입 이미지가 보이는 렌더 1, 복합 이미지 1 포함). 12개 게임군; 같은 화면의 연속 조작은 확인하지 않음. 4개 원래 링크 재접근 실패는 아래와 장부에 명시한다. 기존 R10의 누적 92 및 추가 근거와 전역 중복을 제거하지 않았으므로 '신규 고유 22개'로 누적하지 않는다. 실제 원작 실행·사용자·실제 모션 및 사운드 평가 0. 색상/재질/문자 분류는 정성 관찰; 실제 색 hex/정확한 서체명/대비 비율·최신판·제작시간은 검증하지 않았다. 장면의 기능이나 위험을 정지 그림만으로 판정하지 않는다. 원작 화면은 링크로만 참조, 자산 복제/추출/재배포 없음.

## 2. 제작진 문헌 및 시각 원칙

| ID / 출처 | 확인한 내용 | 범위 |
|---|---|---|
| DEV-TWM [art director interview](https://www.gamedeveloper.com/design/road-to-the-igf-11bit-studios-i-this-war-of-mine-i-) (2015-02-17) | Przemek Marszal explains deliberate literary and pencil-sketch-like expression tied to civilian-war theme; not pursuit of photographic realism. | creator intent, not measured player response |
| UX-TWM [third-party visual critique](https://www.gamedeveloper.com/design/learning-and-improving-upon-this-war-of-mine-a-ux-ui-analysis) (2019-05-13) | Author describes sparse color, flat controls over scene, sketch icons and paper note, and raises legibility issues with condensed text/grunge. | critique, no independent measured effect; prior capture links failed; alternative captures differ |
| DEV-PP [developer port account](https://dukope.com/devlogs/papers-please/mobile/) (2022-08-06) | Desktop 570×320 design and three regions; phone port pursues legible documents and portrait view, changes document arrangement rather than just shrinking. | developer goals and design account, not usability result for our game |
| FNV-MAN [official historical PC manual, printed pages 10–11 (PDF index 6)](https://assets.ctfassets.net/rporu91m20dc/7gUUtEuqD6sqWgeeeaeIUM/133047fda6fd947de47e9a7901383c71/manual_fnv-ue_pc_en-int.pdf#page=7) | Data section has separate map, tasks, notes and radio groups; illustrated Pip-Boy casing. PDF page screenshot directly rendered. | historical manual, no current runtime demonstration |
| FLUENT-T [official design system](https://fluent2.microsoft.design/design-tokens/) | Separates global raw values and semantic alias tokens; supports theming. | reference principle, not Fluent component/framework or platform adoption |
| FLUENT-A [official design guidance](https://fluent2.microsoft.design/accessibility) | Logical hierarchy, focus management, text/nontext contrast and responsive/alternative access. | project uses as candidate criteria, no standards certification |
| STALKER-PDA [official support text](https://support.stalker2.com/en-US/kb/article/22/pda) | PDA groups map, journal, notes and other sections; direct keyboard access exists. | no current image inspected in this pass; retain focused visual followup |

TWM의 기존 미술 철학을 재확인했다. 우리 게임의 미술 역시 D21의 정서와 일치해야 하지만 그림의 거친 질감과 기능 UI의 가독성은 다른 요구다. Papers, Please의 개발자 기록은 화면 압축보다 과제별 정보 접근을 기기별로 재조직하는 사례로 참고한다. Fluent 2의 의미 토큰/접근성 원칙은 R11-5에 연결하되 플랫폼 디자인/구현 프레임워크를 선정하지 않는다.

## 3. 화면 단위 직접 관찰

| ID | 게임·화면/출처 | 실제 관찰된 시각 형식 | 한계 |
|---|---|---|---|
| V01 | [This War of Mine · House](https://interfaceingame.com/wp-content/uploads/this-war-of-mine/this-war-of-mine-house-500x281.png) | Desaturated building cross-section, localized warm/cool lighting, white irregular status strip, small circular scene markers and photographic-looking character cards; distinct functional overlay over textured scene. | 500px thumbnail; small text, exact fonts/color values/edition and runtime unverified |
| V02 | [This War of Mine · Our things / Searched](https://interfaceingame.com/wp-content/uploads/this-war-of-mine/this-war-of-mine-our-things-500x281.png) | Rough light frame edges, dark translucent-looking interiors, small white sketched icons, sparse warm selection marks, backpack image behind two source panels. | Not same screenshot as previous Our things; do not infer transfer rules; fine print not measurable |
| V03 | [This War of Mine · Day log](https://interfaceingame.com/wp-content/uploads/this-war-of-mine/this-war-of-mine-day-log-500x281.png) | Blurred/dark scene beneath large dark reading panel, pale title strip, orange lead line and bullets, centered continue control. | static state, no animation or text readability test |
| V04 | [The Long Dark · Exploration HUD](https://hinterlandgames.zendesk.com/hc/article_attachments/360054847891/screen_be2795b4-0d44-49a9-9f27-9be1a50b96b6.png) | Stylized landscape fills frame; white ring/condition symbols and bar grouped in bottom-left against dark blue surroundings. Environment has richer color than functional symbols. | historical support attachment; no light-scene contrast, real font or status transition measurement |
| V05 | [The Long Dark · Crafting](https://hinterlandgames.zendesk.com/hc/article_attachments/360054706592/screen_35c39247-5363-4108-b21d-cdc05f5c8a65.png) | Dim scene retained behind a three-part workspace: list left, large isolated object representation center, conditions right; uppercase white headings, muted list, red unmet text and cross marks. | crop/static; red/disabled contrast not measured; no crafting or real material guidance adopted |
| V06 | [Papers, Please · Desktop region comparison](https://3909.co/dev/pp/img/Mobile-RegionsDesktop.png) | Wide checkpoint strip above booth and document desk, visibly separated by annotation. Documents and physical surfaces are spatial UI elements. | annotation tints are not original palette; no raw color sampling |
| V07 | [Papers, Please · Phone region comparison](https://3909.co/dev/pp/img/Mobile-RegionsPhone.png) | Portrait stack, separate booth, document carousel, lower tool rack; highlighted horizontal overflow in explanatory graphic. | annotations not actual runtime; no observed gestures |
| V08 | [Papers, Please · Desk](https://www.pcgames.de/screenshots/1280x/2013/08/Papers_06-pc-games.jpg) | Blocky pixel portraits, gray setting and brown/olive furniture, pale differently colored layered paper documents with typed headings and fields; paper carries distinct content. | historical capture; font family unknown; overlap may obscure content; no actual official form templates |
| V09 | [60 Seconds! Reatomized · Day report](https://minireview.io/common/uploads/review/cf2d3d92174f232779067faaf9dbab8b.jpg) | Large parchment-like spiral/rolled book fills foreground, dark handwritten-looking text, right edge pictogram tabs with red marks, ribbon/page arrows; stylized shelter retained behind. | no exact typeface or page transition; humor/cartoony tone and paper overlay not default choice |
| V10 | [Frostpunk · City HUD](https://interfaceingame.com/wp-content/uploads/frostpunk/frostpunk-dialogue-500x281.jpg) | Cold blue-gray scene with localized warm lights; top status/temperature motif, compact white labels, round icons and colored status highlights around scene. | 500px image; not actual contrast numbers, current UI or sound |
| V11 | [Frostpunk · Temperature overlay](https://cdn.cloudflare.steamstatic.com/steam/apps/323190/ss_9f89445fe1e07acc39d3537037f33eb90ad5834e.1920x1080.jpg?t=1689769654) | Distinct cyan/yellow/red environment overlay with explicit top legend and dark tooltip, while other HUD portions retain structure. | no temperature values or real hazard model imported; legend/colors alone not sufficient for ours |
| V12 | [Disco Elysium · Character sheet](https://images.pushsquare.com/screenshots/113945/large.jpg) | Painterly square ability images grouped by color, large white figures, black panels, white label strips and restrained colored action rectangles; details panel separated. | not actual typography metrics; skill system and exact portrait motifs not adopted |
| V13 | [Disco Elysium · Conversation](https://cdn.80.lv/api/upload/meta/16379/images/60d54ecfac19c/contain_1200x630.jpeg) | Painterly isometric space and portrait, separate dark vertical reading column with speaker headings, differently emphasized lines and choices; notebook-shaped notification outside dialogue. | static article crop; visual coding doesn't prove speaker/subjective semantics or accessibility in other versions |
| V14 | [NEO Scavenger · Inventory](https://cdn.mos.cms.futurecdn.net/uuy7kCjtTxWBDuPVXAdQjQ.jpg) | Central body silhouette and distributed container grids, small raster objects, dark utilitarian surfaces, compact text and green/orange/red status/log accents; overlapping tooltip/text visible. | small text and tooltip overlap observed in this still, no rate or user outcome measured |
| V15 | [NEO Scavenger · Map](https://cdn.mos.cms.futurecdn.net/kpPhcixNCN9mereXGvGokQ.jpg) | Muted textured hex tiles, black unavailable background, bright selected hex border, persistent left status and bottom color-coded log; narrow icon rail. | map black meaning per previous rules; no new knowledge policy or exact movement style adopted |
| V16 | [Project Zomboid · Inventory and context menu](https://a.storyblok.com/f/296405/1920X1080/6d4b271b00/project-zomboid-food-tips.jpg) | Isometric lived-in room dominates; two dark tabular panels with item thumbnails and small labels over it, compact corner clock and context submenu. | no measured panel overlap rate, item art pipeline, or latest build claims |
| V17 | [Project Zomboid · Map and legend](https://image.thenerdstash.com/2024/12/Ekron-Fire-Station-Location-1024x576.jpg) | Muted pale map with simplified building/road forms, categorical bright accents with separate legends and symbol palette, dark control panels. | no geographic or facility-state inference; exact map and symbols not reused |
| V18 | [Diablo II / Resurrected · Stash and inventory](https://d1lss44hh2trtw.cloudfront.net/assets/editorial/2021/04/diablo-2-resurrected-tech-alpha-impressions-2.jpg) | Dark ornamented frame, clearly demarcated parallel storage grids, rich item silhouettes occupying variable cells, distinct equipment slots. | pre-release build; geometry principle already D19; gothic styling and icons not adopted |
| V19 | [Infection Free Zone · Start region selection](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1465460/e5af8d0400f636c666a9663a668f957513fa84b1/ss_e5af8d0400f636c666a9663a668f957513fa84b1.jpg) | Dark cyan map with bright green selection boundary and map overlays, right structured region summary and continue control. | not actual map quality/safety, counts or data rights; no military command aesthetic by default |
| V20 | [Fallout 계열 (New Vegas 우선) · Pip-Boy DATA inset](https://assets.ctfassets.net/rporu91m20dc/7gUUtEuqD6sqWgeeeaeIUM/133047fda6fd947de47e9a7901383c71/manual_fnv-ue_pc_en-int.pdf#page=7) | Physical metal casing and hardware-like dials/tabs surround amber monochrome data display. Printed manual page includes other material; distinguish inset UI from document design. | small manual inset, not actual game run, retro hardware/green screen not generalized |
| V21 | [Reigns · Decision preview](https://www.reignsgames.com/assets/reigns-walkthrough-swipe-king/reigns-lady-bell-ask-west-help-coin-stat-solution.webp) | Flat geometric portrait on rectangular color field, simple top symbols, short centered prose and tilted decision card with response label. | static cropped preview, no timing or swipe performance |
| V22 | [Reigns · Situation/end/effect](https://cdn.macstories.net/001/2016-08-12-191154.jpeg) | Three narrow screen examples; warm flat paper-like panels, geometric portrait, widely spaced monospaced-looking text, dark terminal screen with bold typographic hierarchy and accent band. | three examples as one image, no exact font name, game reward mechanic not adopted |

재접근 실패: TWM-S, TWM-I, 60S-03, IFZ-02. TWM 두 장은 갤러리 대체 자료, 60S는 보고 화면만, IFZ는 시작 지역 화면만 이번에 재확인했다. 대체 장면의 기능이 동일하거나 전후 상태라는 증거는 없다. 상세 실패 URL/처분은 JSON에 보존한다.

## 4. 게임별로 차용할 표현 원리와 배제 범위

| 작품 | 참고 역할 | PRD 연결 | 적용 후보 | 그대로 채택하지 않을 것 |
|---|---|---|---|---|
| This War of Mine | 정서·시각 기준 (V01, V02, V03) | L.scene, W.debrief, C.people | 현대 민간인의 생활감·절제된 정서; 장면/사진·기록과 기능 UI 분리 | 거친 텍스처와 작은 압축 글자 대신 읽기 영역 안정화, 원작 인물/연출 복제 금지 |
| The Long Dark | 정서·시각 기준 (V04, V05) | H.status, L.environment, I.purpose | 환경 몰입과 작은 공통 HUD, 독립 목적 상세 | 배경에 따라 중요 글자가 흐려지지 않도록 불투명/대체 표식 검수; 1인칭 채택 아님 |
| Papers, Please | 정서·시각 기준 (V06, V07, V08) | N.report, N.compare, T.compare | 실물 문서의 정보 역할 및 좁은 화면에서도 문서 대조 | 서류 겹침/작은 도트 글자·도장 조작을 필수화하지 않음; 실제 권리·출처 유지 |
| Disco Elysium | 정서·시각 기준 (V12, V13) | C.contact, K.psych, W.debrief | 회화적 공간·초상과 독립 읽기 면, 발화자/강조 조직 | 원작 캐릭터 초상/능력치 트리·정확 스타일 복제 금지; 주관 문구와 사실 구별 |
| Frostpunk | 정서·시각 기준 (V10, V11) | L.environment, M.map, H.status | 차가운 환경과 제한된 광원·정보 레이어의 대비 | 도시/산업 관제의 정보량, 모든 위험의 색칠, 전역 집계·수치 채택 금지 |
| 60 Seconds! Reatomized | 특화 표현 (V09) | N.history, W.debrief, A.receipt | 장면과 일지·상황별 탭의 매체적 연결 | 과한 만화적 유머·필기체 장문/페이지 강제 및 하루당 획일 흐름 제외 |
| NEO Scavenger | 특화 표현 (V14, V15) | I.grid, I.wear, K.health | 물품/가방/신체의 시각 연결, 상태와 기록 | 작은 레트로 글자·툴팁 겹침·상시 상태 막대 과밀 피함 |
| Project Zomboid | 특화 표현 (V16, V17) | L.place, I.transfer, M.map | 생활공간과 독립 자산 목록, 지도 범례·기호 | 맥락 메뉴의 깊이/상시 소형 창 난립 금지 후보 |
| Diablo II / Resurrected | 특화 표현 (V18) | P.grid, I.grid, I.wear | 실루엣·변동 점유 셀·착용/보관 프레임 구별 | 고딕 장식·레어리티 색·원작 아이콘 복제 금지; D19는 이미 채택 |
| Fallout 계열 (New Vegas 우선) | 특화 표현 (V20) | N.device, N.report, I.media | 작중 기기의 재질·제한된 메뉴 문법 | 전역 UI를 작중 기기 소유/잔량에 잠그지 않음; 복고 군사 기기 외관 비복제 |
| Infection Free Zone | 특화 표현 (V19) | E.region, M.map, L.place | 지도 선택 경계·시설 분류/상태의 계층 | 형광 관제 디자인·실제 지역 위험/안전·재고 추정 금지 |
| Reigns | 특화 표현 (V21, V22) | A.intent, C.contact, W.end | 한 상황에 집중한 카드/초상·짧은 문구 | 모든 행동 양자택일/스와이프, 결과 모호성/리워드 및 전체 카드화 미채택 |

표현을 게임 단위로 복제하는 대신 역할별 문법을 분리한다. 예를 들어 TWM의 거친 프레임이 인물이나 회고의 정서에 적합하더라도 I.grid/N.report의 정확한 정보 가독성에 동일한 질감을 사용해야 한다는 뜻은 아니다. 원작과 동일한 도트 해상도, 이미지 모사, UI 정확한 배치나 수치, 상시 HUD의 모든 요소를 가져오지 않는다.

## 5. 우리 디자인의 구체 비교 기준 후보

| 기준 | 참고 근거 | 적용 후보 | 대상 |
|---|---|---|---|
| DV01 환경·장면과 기능 면의 대비 | V01, V04, V05, V10, V13 | 장면은 가상 관측 및 정서, 기능 면은 안정된 의미/가독성. 항상 배경 어둡게 하지 않음. | UI-A/B/C 모두; L.scene H.status |
| DV02 중립 표면·선택/불가·결과 표현 | V05, V12, V14, V18, V22 | UI-A 얇은 윤곽/안정 표면, UI-B 종이/기록의 제한 사용, UI-C 무광 분할; 명확한 문자/기호/테두리를 공통으로 유지. | H/A/F; ACC-001/002/004 |
| DV03 기록의 물성·출처 | V03, V06, V07, V08, V09, V20 | 출처/원문/수신 시각/미확인/결과를 타입·제목·시각으로 조직. 작중 자료의 실제 권리만 해당 매체에 적용, 보편 메타 UI 접근 보장. | UI-B 중심 비교; N.report W.debrief I.media |
| DV04 상태·격자의 식별성과 정보 밀도 | V04, V05, V14, V16, V18 | 실물 형태의 식별과 점유를 강조하고 상세/요약을 분리. 고해상도 한글/숫자와 대체 조작/확대; 겹침/미확인/예약의 분리. | UI-A/C 비교; I.grid K.health |
| DV05 지도·환경의 정보 레이어 | V11, V15, V17, V19 | 지리 바탕과 작중 관측/선택/보고·미확인 레이어 분리. 색 이외 범례/기호/텍스트; 실제 관측 범위 외 위험 표식 금지. | UI-A/C 비교; M.map L.environment |
| DV06 인물·선택·회고의 시각 언어 | V01, V03, V12, V13, V21, V22 | 초상은 인물 식별/허용 주관 상태 보조, 이야기/발화자와 명시 행동·결과 구분. 장문 필기체/색만 구별/강제 양자택일 금지 후보. | UI-B/A 비교; C.contact K.psych W.end |
| DV07 디자인 토큰/표현 일관성 | FLUENT-T, FLUENT-A | 기본값과 의미 토큰 분리; 스타일을 바꿔도 상태/권한/비용/동등 접근 보존. 정보별 대비 및 키보드 검수 기준 유지. | R11-5, R10 공통; 실제 컴포넌트 라이브러리 채택 아님 |

UI-A(절제된 디지털형), UI-B(생활 기록형), UI-C(현장 매뉴얼형)를 그대로 유지한다. 세 후보에서 같은 R10 A+Balanced 레이아웃·동일 가상 장면/자산/기록·공개 상태·지원 기능과 비실행 경계를 고정한다. U151 ART02 A를 고정하는 첫 UI 문법 비교, 아트를 달리하고 UI를 고정한 별도 비교는 서로 다른 변수다. 최종 UI 스타일 혼합, dark/light, palette/font/iconography 및 제작 규격·아트 카메라는 이번에 고정하지 않는다. 시안·권리·실제 사용자 검증 전 우열/정서 효과·비용 단정 금지.

## 6. 기존 전체 코퍼스의 누락 방지 및 후속 처분

직접 재관찰한 12개 외 아래 19개는 R10의 근거를 연결만 했고 이번 시각 감사를 완료한 것으로 세지 않는다. 12개는 구체 시각 차이를 묻는 후속 우선 과제, 7개는 보조 유지. 추가 시각 자료가 실제 디자인 선택을 바꿀 때만 조사한다. 이전 기능 연구에서 이미 확보한 원문/화면을 우선 사용한다.

| 게임군 | 처분 | 다음 디자인 질문 |
|---|---|---|
| Into the Breach | 우선 후속 | 행동 미리보기·실제 결과의 정보 위계, 단순화된 전술 기호의 시각 분리만 |
| Cataclysm: DDA | 우선 후속 | 텍스트/로그 중심의 고밀도 정보와 비그래픽 대안 |
| Pokémon GO | 우선 후속 | 지도 기호, 위치/선택·지리 대비, 현실 위치와 가상 지도 구분 |
| StarCraft I / II | 우선 후속 | 미탐색·과거 관측·현재 시야의 도식과 색 외 단서. 기존 SC 이미지/매뉴얼 재사용 |
| Plague Inc: The Cure | 우선 후속 | 지역 보건 보고·지도 범례의 정보 구분; 전역 상태/실제 역학 모델 비채택 |
| Green Hell | 우선 후속 | 부위 중심 자기 상태와 개별 물품 그림·현장 배경. 실제 의학 효과/3D 시점 채택 아님 |
| Sheltered (1편) | 보조 유지 | 가구/거처 상태·원정 정보; 핵심 장면에 독자적 새 표현 공백 있으면 대조 |
| Disaster Report 4: Summer Memories | 우선 후속 | 현대 동아시아 생활공간/일반 민간인 시각과 안내·대화 구조; 한국 현실 자료 대체 아님 |
| UnReal World | 보조 유지 | 자연 환경/자원 도식과 작은 아이콘, 텍스트 기반 상태 |
| Caves of Qud | 보조 유지 | 도트/텍스트 정보 밀도, 분리된 메시지 |
| RimWorld | 우선 후속 | 정서 상태와 원인 목록, 실제 인물의 표정·수치/원인 구분 |
| The Sims 4 | 보조 유지 | 일상의 인물·돌봄 시각 및 상태 표시; 재난 정서와 다른 톤 |
| Help Will Come Tomorrow | 우선 후속 | 스타일화된 인물·관계와 고립 생존의 정서, 원정 준비 |
| Dead State: Reanimated | 보조 유지 | 목록/직무 정보와 인물·거처; 다인 경영 미채택 |
| Hades | 우선 후속 | 일관된 타이포·액센트와 접근성 옵션의 가시적 문법; 액션/보상 연출 미채택 |
| Against the Storm | 보조 유지 | 조건부 목표·주기/기록의 도식과 자원 표기 |
| Dwarf Fortress | 보조 유지 | 방대한 기록의 계층·연결, 이전 판본/외부 브라우저 구별 |
| Oxygen Not Included | 우선 후속 | 레이어별 환경 표시·범례, 복합 제한을 합산하지 않는 표현 |
| S.T.A.L.K.E.R. 2 | 우선 후속 | 현대 PDA·메모/지도/기록 매체; 공식 설명만 이번 재확인, 실제 시각 다음 |

기술/범위/개발 단계 제한 게임군: Little City (technical_only), Stardew Valley (scope_limited), Eco (scope_limited), State of Decay 3 (development_concept_only). R10의 원래 처분을 유지. 이들 때문에 독자적 UI 참고 대상을 늘리지 않는다.

## 7. 판정과 다음 작업

구조 정합성 검사 6/6 (35/31/4 코퍼스, 12/19 처분, 22 고유 관측 ID/URL, 출처 및 PRD 소유 책임, 미선정). 사용자 결과·실제 대비·접근성 인증은 아니다. **R11-2.2**에서 StarCraft/지도·관측, Green Hell/개인 상태, 현대 PDA/일상 장면, 기타 우선 과제의 구체 시각 근거를 확인한다. 관련 없는 대량 재조사 대신 남은 시각 질문의 충족/보류를 검수하여 R11-3 무드보드·스타일 타일로 이관한다. U151의 미술 3장과 기존 확인음/장부는 재사용. #13 열린 상태, #12 PRD/UX·#14 생산/권리·U21 개발 동결 유지. 신규 미술/제품/HTML/PR/브랜치 없음.
