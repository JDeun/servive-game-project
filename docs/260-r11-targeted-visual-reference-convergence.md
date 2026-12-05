# R11-2.2 — 특화 시각 표현과 참고작 범위 한정 수렴

2026-12-05 KST · 기준 `ef07d1b385f1989eed47e5eaf90967675204f1a3` · [R11 #13](https://github.com/JDeun/servive-game-project/issues/13) · [v0.2 통합 시각 장부](research-data/r11-reference-visual-design-review-v0.2-2026-12-05.json). [259](259-r11-reference-visual-design-review.md)의 핵심 12게임군/22 표본을 유지하고 12개 우선 디자인 질문을 직접 비교했다. 기존 35개 게임군/31 UI/4 제한 범위를 보존한다. 이번 14건: 실제 직접 이미지 6, PDF 페이지 렌더 2, 검색 표시 crop 6. 이 수치는 전역 신규 고유 원작 이미지 수가 아니다. 실제 원작 조작·사람 검증·정확 색/서체/대비 및 모션 미실행.

## 1. 실제 시각 관찰

| ID | 게임·자료 | 시각 관찰 | 적용 후보 및 경계 |
|---|---|---|---|
| V23 | [Frostpunk · Adaptation Book of Laws](https://interfaceingame.com/wp-content/uploads/frostpunk/frostpunk-book-of-laws-500x281.jpg) (direct_image) | 어두운 질감의 화면 위 중앙 문양에서 원형 아이콘/연결선이 가지처럼 뻗음. 밝은 청록 강조와 희미한 윤곽, 상단 제목/돌아가기·닫기. | 관계가 있는 선택·조건을 공간적으로 조직하는 후보. 현재 노드·과거 실제 결과·지원 조건을 문자와 기호로 구분. 500px 정적 이미지; 노드의 정확한 의미, 선택 가능/잠금/효과, 글자 가독성·실제 사용성 미측정. 원작 법률·그래프 조형 복제 아님. |
| V24 | [Into the Breach · Decision preview](https://minireview.io/common/uploads/review/50656f136a36fa1f8e9ac8a71598b466.jpg) (image_search_visible_crop) | 격자 위 강조 경계와 방향 기호, 어두운 사각형 버튼/뚜렷한 문자, 활성 선택 윤곽과 흐린 다른 제어, Confirm 별도. | 예상과 실제 결과의 그래픽 분리, 직접적인 동사·상태 문자. 원작의 확정 미래/전투/되감기 불필요. 검색 표시 crop만; 정확한 빌드·조작/색상값 미확인 |
| V25 | [Cataclysm: DDA · World/status](https://us1.discourse-cdn.com/flex016/uploads/cataclysmdda/optimized/2X/8/8318efaa8643d9895b3f637f63b1d7920349a9fc_2_1024x576.png) (direct_image) | 도트형 공간 옆 검정 텍스트 열, 고정폭처럼 보이는 문자·기호, 위치/시간/몸·최근 기록의 정렬, 강조색 여러 개. | 가독성 높은 고해상도 한국어·숫자로 동일 의미의 요약과 상세 목록; 색만 쓰지 않는 상태 텍스트. 이 한 화면의 밀도·문자 모양 관찰, 정확한 폰트·색·판본/사용성 미확인 |
| V26 | [Pokémon GO · Map and Nearby](https://d2duuy9yo5pldo.cloudfront.net/niantic/03919192-a4a6-4f62-8d3f-33fbd69d8ba8.png) (direct_image) | 밝은 도로/물/공원 형태와 원형 장소 표식, 지도 캐릭터와 접근 메뉴. 별도 밝은 목록 표면의 원형 이미지/실루엣. | 지도 심볼과 대체 목록을 같은 공개 대상에 연결; 기기 위치와 작중 선택 위치 분리. 실제 위치/주변 정보 공개 정책·GPS 또는 시각 스타일 채택 아님; 현행 UI 동일성 미확인 |
| V27 | [StarCraft I / II · SC II scene/minimap](https://www.dfki.de/fileadmin/user_upload/import/11292_LWDA2020_paper_17.pdf#page=2) (rendered_pdf_page) | 메인 장면과 검은 영역·밝은 표식의 미니맵, 별도의 하단 정보 프레임. 캡션은 현재 가시/이전 방문/미방문 세 층을 구분. | 현재 관측/과거 관측/미발견을 중성 바탕+명도·패턴·문자로 별도 표현. 지도와 목록의 공개 의미 동등. 논문 삽입 캡처, classic 원작 직접 렌더 및 전체 상태 전이 미검증; 전술/시야 수치 이식 금지 |
| V28 | [Plague Inc: The Cure · World report](https://assets.nintendo.com/image/upload/ar_16%3A9%2Cb_auto%3Aborder%2Cc_lpad/b_white/f_auto/q_auto/dpr_1.5/ncom/software/switch/70050000028856/faa9067bdb0777977da322932676868b92cf266197ab0832ce23f6cf828d7ea5) (image_search_visible_crop) | 청회색 패널의 원형 그래프, 아이콘/문자/수치의 범주 목록, 지도와 집계·선택 패널 경계. | 지역 보건 보고의 출처/범위/상태를 명확한 표식과 제목으로 조직. 실제 개인 증상과 분리. 전역 역학 수치/실제 감염 위험·확산 전략 불채택. 전체 화면/판본 미검증 |
| V29 | [Green Hell · Body inspection](https://www.czechgamer.com/pics/clanky/36981_green-hell-4-1623878278.jpg) (image_search_visible_crop) | 실제 장면과 팔을 배경으로 상단 인체 실루엣의 원형 선택, 별도 입력 안내·가방/닫기 표시. | 신체 부위 선택과 관측된 증상/기능의 상세 연결. 추상적 신체 도식·문자 대안 비교. 상처 사실 묘사 수위는 불채택 후보; 실제 진단/치료법·신체 조작/1인칭 채택 아님 |
| V30 | [Disaster Report 4: Summer Memories · Area map](https://nisamerica.com/disaster-report/manual/img/article/a19wm_p120_02.png) (direct_image) | 밝은 종이 질감의 지도에 선형 윤곽/해칭, 방향표, 선택 장소의 이름과 설명, 페이지와 컨트롤러 안내. | 작중 기록 같은 지도 표현에서도 실제 위치/선택 대상·미확인을 구분하고 텍스트 대비 유지. 가상의 원작 지도·실제 재난 시설 정보 복제 금지; 한국 지리 증거 아님 |
| V31 | [Disaster Report 4: Summer Memories · Choice](https://nisamerica.com/disaster-report/manual/img/article/a19wm_p120_03.png) (direct_image) | 어두운 장면 위 여러 문장 선택, 하나의 녹색 강조와 별도 하단 생각 문장. | 말·행동·주관적 생각의 표기 구분; 선택지 수 강제 없음. 의견 선택을 실제 효과/도덕 판정으로 바꾸지 않음; 읽기 속도·현재판 조작 미측정 |
| V32 | [RimWorld · Needs/Mood](https://informatika.stei.itb.ac.id/~rinaldi.munir/Stmik/2023-2024/Makalah/Makalah-IF2211-Stima-2024%20%28126%29.pdf#page=2) (rendered_pdf_page) | 어두운 패널의 청록 막대와 기분 기여 이유 목록, 작은 탭 및 인물 정보. | 자기 상태·관측된 변화 원인·활동의 상세를 연결. NPC 내면의 숨은 수치 비공개. 논문 알고리즘 효과/UI 사용성 불검증; 정확한 mood 수치/다인 경영 미채택 |
| V33 | [Help Will Come Tomorrow · Relationship](https://www.4gamer.net/games/475/G047508/20190823067/SS/003.jpg) (image_search_visible_crop) | 눈 쌓인 장소 위 굵은 외곽의 회화풍 초상, 어두운 패널/황금색 구분선, 작은 관계 초상과 별도 관계 표시. | 초상으로 사람과 정서를 식별, 구체 관측/발화·약속/실제 이행 이력의 시각 분리. 출시 전 자료; 정확한 신뢰·우정 점수/숨은 마음/동일 원작 프레임 미채택 |
| V34 | [Hades · Settings](https://www.gamepressure.com/hades/gfx/word/370079468.jpg) (direct_image) | 장식적 프레임 안에 음량별 슬라이더와 자막·진동·화면 흔들림·별도 난이도 보조 체크, 선택 강조와 설명. | 표현/접근성 설정의 공통 문법, 별도 설정의 실제 작중 영향 경계 명확화. 신화 장식·사망 누적 보조/능력 효과를 채택하지 않음; 실제 접근성 인증 아님 |
| V35 | [Oxygen Not Included · Temperature overlay](https://cdn.forums.klei.com/monthly_2018_02/5a7fe5c7ad365_CentralACbase.jpg.ad494e985debd66acc5dcee0d8b126de.jpg) (image_search_visible_crop) | 공간의 기존 형태에 온도별 색층, 우측 범례, 상부 레이어 제어. | 같은 공간의 서로 다른 관측 축을 선택적으로 열람, 색·범례/텍스트·시각과 범위 명시. 개발 빌드·검색 crop, 정밀 열/오염·실제 방재 및 모든 환경의 가시화 불채택 |
| V36 | [S.T.A.L.K.E.R. 2 · PDA notes](https://img2.wtftime.ru/store/2024/11/23/r_n9o33y2v.jpg) (image_search_visible_crop) | 어두운 기기형 프레임, 상단 텍스트 탭과 작은 강조점, 문서/도식의 별도 원문 보기. | 현대 정보 기기의 매체성, 실제 받은 기록과 사용자 메타 탐색 분리. 대체 캡처의 내용/실제 원문 권리·작동 전이 미검증; 도식 자체/기기 스킨 복제 금지 |

직접 URL 재접근 실패 및 대체/검색 crop은 구조화 장부에 보존. StarCraft는 SC II 논문 p2 캡처만 이번 재렌더했으며 classic 직접 렌더 완료 아님. RimWorld는 학생 논문의 UI 삽입 그림만 사용. Plague Inc/ONI의 전역 정보·실제 역학/물리 모델을 이식하지 않는다.

## 2. 표현 기준 후보 추가

| 기준 | 근거 | 적용 후보 |
|---|---|---|
| DV08 관측 안개·환경 레이어 | V26, V27, V28, V30, V35 | 지리 기반/현재·과거 관측/간접 주장/미발견 및 선택 표식을 의미별 분리. 알려진 제한만, 정보 범위·시각 표기. 장면·지도·목록 동등. |
| DV09 요약에서 대상별 상세로 | V25, V29, V32, V33 | 몸/필요/관계의 요약과 직접 확인 가능한 상세를 연결. 색과 미술만으로 상태를 추정하게 하지 않음. |
| DV10 기록 매체와 접근성 | V30, V31, V34, V36 | 종이/기기 표현은 실제 내용의 맥락에만 사용. 사용자 메타/설정과 주관·사실·권위 실행을 분리. 명시적 포커스/선택/대체 입력. |
| DV11 선택 관계와 결과 표현 | V23, V24, V31 | 그래프 또는 목록을 조건·이미 발생한 결과·현재 알려진 대안의 표현 후보로 검토. 미래 잠금/전체 서사 지도 공개 또는 독립 기술 해금 트리 채택 아님. |

Frostpunk의 Book of Laws 선택 관계 표현은 사용자 신규 질문에 따라 [261 — 조건부 생존 결정 그래프 연구](261-survival-decision-graph-candidate-study.md)로 분리한다. R11 화면 스타일 선정/기능 추가 승인 아님. UI-A/B/C 및 ART-A/B/C, A+Balanced 잠정 배치와 257 원본 PRD 유지.

## 3. 전체 참고작 처분과 수렴

| 분류 | 게임군 수 | 처분 |
|---|---:|---|
| 핵심 시각 비교 | 12 | 259 기존 증거; Frostpunk 1장 보완 |
| 우선 특화 비교 | 12 | 이번 제한적 시각 표본 |
| 보조 | 7 | 기존 R10 증거 및 대응 디자인 원리 연결; 직접 새 화면 감사 아님 |
| 기술/범위 제한 | 4 | 기존 처분 유지 |
| 합계 | 35 | 31 UI 관련/4 제한 |

| 보조 게임군 | 이번 반복 조사 생략 근거 |
|---|---|
| Sheltered (1편) | V01/V02/V33의 거처·사람·수납 표현 및 기존 R10 기록으로 현재 비교 질문 대응; 별도 원정 미술은 필요 시. |
| UnReal World | V14/V15/V25의 저해상도 자연·상태/문자와 V27/V35의 관측 레이어로 현재 비교 질문 대응. |
| Caves of Qud | V14/V25의 도트와 텍스트 조직 비교로 현재 질문 대응. |
| The Sims 4 | V32/V33의 상태·관계와 U151의 생활 인물 장면, 기존 돌봄 연구를 우선; 돌봄 표현 공백 발생시 재개. |
| Dead State: Reanimated | V02/V14/V16의 목록·실제 원천과 V33의 인물 정보 대응. |
| Against the Storm | V03/V09/V22의 기록/결과와 V10/V28/V35의 표기 비교 대응; 진행/보상 구조 도입 아님. |
| Dwarf Fortress | V03/V09/V13/V36의 기록·문서와 V25의 정보 밀도 대응; 실제 대규모 이력 UI 필요시 특화 재개. |

기존 22+이번 14=36 관측 레코드, 24개 게임군 직접 재검토(검색 표시 crop 포함). 시각 문법의 현재 비교 질문 범위에서 수렴 권고. 실제 게임 전수·사용성/접근성/제작량·권리 검증 완료가 아니며, 구체적인 디자인 공백이 확인되면 관련 자료만 후속 비교한다. R11-3에서 기존 U151 ART02 미술을 재사용하고, 아트와 UI를 독립적으로 고정/변주하는 세 스타일 타일을 만든다. 실제 스타일·색·서체 선정 미완료. 구조 검사 5/5. 신규 기능/원작 자산 반입/제품 코드/기존 PRD 수정 없음. #13 열린 상태 유지, #12/#15/#14와 U21 기존 경계 유지.

## 4. 사용자 지정 추가 참고작 — War Hospital (2026-12-05)

[연구265](265-war-hospital-reference-and-character-art-study.md) · [별도 근거 장부](research-data/war-hospital-reference-and-art-study-v0.1-2026-12-05.json). 사용자 요청에 따라 기능·서사·UI·톤앤매너와 배경/캐릭터 아트를 추가 분석했다. 위 35게임군·36관측 레코드는 당시 조사 범위의 기록으로 보존하며, 이번 별도 근거를 그 수치에 소급 합산하지 않는다.

이번 직접 시각 관찰은 **정적 원본 이미지 16개: 컨셉 4, 이벤트 화면 2, Steam 화면 7, Nacon 이미지 2, 개발자 인터뷰의 화면 1**이다. 자료 종류와 관찰/해석을 장부에서 구분한다. 원작 직접 플레이·영상 전체 관찰·음향 청취·참가자 검증은 수행하지 않았다. 이 수치는 고유 게임 장면 수, 현행 빌드 전수 확인, 실제 조작/정서 효과의 검증 수가 아니다.

| 기존 기준/과제 | 추가 비교 가치와 범위 |
|---|---|
| DV06·TM03/04/05 | 얼굴·중립적인 생활 정보·판단 카드로 개별 인물을 기억하게 하는 후보. 얼굴이나 사연이 선악·능력·진위를 보증하지 않도록 정보 권위와 안정된 읽기 면을 유지한다. |
| VD04 및 ART03/05 — 우선 | 인물 식별과 접촉/제안/수락/실제 인계, 관측된 휴대 부담, 관계와 상실의 생활 흔적을 비교. 인물의 현재 숨은 마음이나 행방 미확인을 확정해서 그리지 않는다. |
| VD03 — 한정 연결 | 출처 인물과 받은 기록의 연결을 보완. 지도·관측 안개 비교는 기존 계획대로 진행하며, 초상이 직접 관측/전언/미확인을 대신하지 않는다. |
| VD05 | 발화·주관적 반응과 상태/비용·실제 결과를 분리하고 명시적 피드백을 유지한다. |

ART-A/B/C와 UI-A/B/C는 독립 변수로 유지한다. 새 전역 스타일·의료/직원 경영 기능·최종 미술 선정의 승인이 아니며 원작 이미지 파일/캐릭터/음원을 저장소나 제품 자산으로 추가하지 않는다. [264](264-r11-inventory-style-comparison.md)의 다음 VD03 과제, R11-4/5/6의 미완료 및 U21 제품 개발 동결을 보존한다.

