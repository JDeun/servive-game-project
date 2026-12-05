# 236 — 참고작의 행동 수명·시간 압축·연결 이력 인터랙션 연구

2026-12-05 KST. [233](233-reference-interface-screen-and-interaction-audit.md), [234](234-reference-coverage-reconciliation-and-missing-ui-study.md), [235](235-reference-ui-evidence-gap-followup.md) 후속. 사용자 재개 요청에 따라 이전 대화 검색에서 확인 가능한 요구 및 저장소 155/159/229의 최신 범위 정정을 함께 확인했다. 이전 대화 전체 원문을 확보했다는 뜻은 아니다. U21 동결, R10-1 open. F-doc 문헌, F-img 직접 열린 공개 이미지, I 해석, H 비교 가설, V 미실행 검증. 새 화면 배정/제품 사양 확정 없음.

## 1. 기존 시간·조작 원칙의 재확인

[155 §2–3](155-hybrid-daily-turn-and-action-clock-study.md): 하루는 상위 생활 주기이며 별도 시간 예산/의무 하루 종료 입력이 아니다. 행동별 권위 시각·외생 사건 경계에서 시간 압축, 숨은 사건은 개인의 알림으로 자동 노출하지 않음. 혼합형 시간의 상세안은 승인 전.
[159 §3](159-domain-effect-and-dynamic-job-lifecycle-study.md): 제한 연구 모델의 pause/resume/cancel·revision/receipt, 완료 예약 변경 및 경과 보존. 실제 작업별 부분 소비·예약·임계 중단·사용자 복귀 미통합.
[229 §1–2](229-survival-action-abstraction-scope-correction.md): 평범한 개폐·꺼내기·되넣기는 목적 행동으로 흡수. 긴 수색/수리/가공에서 선택에 영향을 주는 진행과 결과만 보존. 과거 세부 1분 가정이나 모든 작업 진행률 강제 금지.
[120](120-canonical-world-interface-and-transition-contract.md), [156](156-actor-observation-and-conditional-choice-generation-study.md)의 권위/개인 관측 분리 유지. 233/235의 CDDA·TLD 및 다른 참고작 기록을 지우거나 중복 집계하지 않는다.

## 2. 작업·시간 진행의 교차 비교

| ID | 확인 사실 및 근거 | 신규로 분리한 인터랙션 질문(H) | 적용 제외·검증 한계 |
|---|---|---|---|
| ACT-01 CDDA | [공식 Activities](https://docs.cataclysmdda.org/PLAYER_ACTIVITY.html)에서 interruptable / 키 입력 중단 / can_resume를 별도 속성으로 구분. 시간/속도 기반 진행, 취소가 완료 함수를 실행하지 않으며 재개 가능한 작업은 backlog로 보존. 155/233에서 이미 본 문서 재확인. | 작업의 중단 가능 여부와 재개 가능 여부는 같은 의미가 아님. 완료가 아닌 종료에서 이미 발생한 효과/잔여 작업을 권위 결과로 표시하는가? | master 개발 계약, 직접 UI/모든 활동별 실제 소비·재개 보증 아님. 원작 AP/초 tick/키 배치 제외. |
| ACT-02 The Long Dark | [공식 Crafting Interface](https://hinterlandgames.zendesk.com/hc/en-us/articles/360042338131-Crafting-Interface): 필요한 재료/도구와 여러 차례 시간 분할, 전 작업 완료 후 사용 가능. [F-img 기존 TLD-C](https://hinterlandgames.zendesk.com/hc/article_attachments/360054706592/screen_35c39247-5363-4108-b21d-cdc05f5c8a65.png) 재열람: 부족한 전제·목록·도구/전체 예상 시간. [F-img TLD-C-SLICE](https://hinterlandgames.zendesk.com/hc/article_attachments/360054706612/screen_a72329fa-e92f-4872-9a97-b3adb378399a.png) 직접 열람: 선택 작업의 전체 시간과 별도 Spend 조절, Begin Crafting, 요구 재료/도구 표시. 공식 문서의 판본/플랫폼 미상. | 긴 작업에서 이번에 투자할 시간과 예상 전체/남은 시간이 다름을 이해하는가? 작업 접근과 실제 실행, 진행과 사용 가능한 산출물 분리. | 원작 시간값·제작 목록·중간 보상/재료 차감의 정확한 시점 이식 안 함. 두 이미지는 동일 실행 세션의 전후가 아니며 실제 중단/재개 동작 미실행. |
| ACT-03 Caves of Qud | [공식 위키 Options](https://wiki.cavesofqud.com/wiki/Options)의 반복 이동 경계 중단, 자동 행동 중단 시 점멸 박스 대신 문자 표시 선택, 자동 진행 속도 옵션 검색 발췌 확인. [2026-07-04/09-23 개발 기록](https://freeholdgames.itch.io/cavesofqud/devlog) 및 [공식 Steam 기록](https://steamcommunity.com/app/333640/announcements/)에서 중단과 기존 목표 보존 관련 변경 확인. | 시간 압축 중 관측된 사건으로 입력권을 반환하는지, 중단 사유와 이전 목표를 알 수 있는지, 점멸 없이도 읽을 수 있는지. 압축 애니메이션 속도와 작중 시간은 분리. | 위키 검색 발췌/판본별 패치 설명이지 실제 옵션 화면/연속 조작 증거 아님. 자동 탐색·위험 자동 등급·자동 행동/공격 이식 안 함. 숨은 실제 세계가 알림을 유발하면 안 됨. |
| ACT-04 Project Zomboid | [Build 41 BaseAction 공식 API](https://projectzomboid.com/modding41/zombie/characters/CharacterTimedActions/BaseAction.html)에서 start/update/stop/perform, 진행 표시 선택, 이동에 따른 중단 관련 필드 확인. [2012-09 공식 UI 개발기](https://projectzomboid.com/blog/news/2012/09/zomboid-ui-explained-badly/)는 물품 이전 시간과 대기 마찰 완화를 위한 시간 압축 의도를 설명한 역사 자료. 233의 B42 관찰과 판본을 혼합하지 않음. | 목적 작업으로 통합한 실제 이전 시간은 남겨도 반복 대기/클릭을 강제할 필요는 없는가? 완료/중단의 피드백이 작업마다 의미를 전달하는가? | API 선언 및 과거 개발 의도, 현행 B42 기능/모든 작업의 중단 동작 검증 아님. 실시간/세부 개폐·모든 짧은 조작에 진행 막대 도입 금지. |
| ACT-05 NEO Scavenger | [Prima 모바일 가이드](https://primagames.com/eguides/mobile-gaming-eguide-tips-tricks-and-strategies-for-todays-hottest-mobile-games/neo-scavenger/at-least-it-comes-with-a-manual): 사건 화면에서 후보 선택→선택 요약→확정→결과 로그, 상황 종료 후 일반 메뉴 복귀. 233 §7.2의 이미지와 역사적 PC 자료를 독립적으로 보강. | 화면/행동이 잠겨 있을 때 그 이유와 어떻게 복귀하는지 알 수 있는가? 선택/확정 사이에 바꿀 수 있는 상태와 실제 실행 후 상태를 구별하는가? | 실제 모바일 입력/현재판 검증 아님. 원작 AP·격자형 사건 선택 복제 안 함. |
| ACT-06 Into the Breach | [233 §10.1](233-reference-interface-screen-and-interaction-audit.md)의 기존 화면 및 문헌 대조 재사용: 미리보기, 이동 취소 및 턴 리셋이 다른 기능. 신규 외부 화면·자료 없음. | 계획 수정/미확정 취소와 실행 이후 중단이 같은 명령으로 오해되지 않는지. | 원작 턴 리셋, 완전정보 예고, 실행 결과의 되감기 미채택. |

## 3. Dwarf Fortress Legends 네이티브 개발 화면의 시각 공백 보완

[2022-01-13 New Legends Mode 개발자 공지](https://store.steampowered.com/news/posts/?appids=975370&enddate=1651108158&feed=steam_community_announcements) 내 실제 이미지 링크를 직접 열어 2장 확인했다. 이전 235의 'native Legends 화면 미확인'을 **출시 전 네이티브 화면 확인 / 출시판 조작 미확인**으로 좁힌다. 외부 Legends Browser가 아니다.

- DF-L01 [원본 개발 화면](https://clan.akamai.steamstatic.com/images/34693670/53dc91377f54e1a26b9a467fd906765d096ef872.png): Legends→Historical figures→특정 인물의 상단 탭, 연도·사건 서술, 이름/장소/집단의 색으로 구분한 텍스트, 관련 인물과 관련 집단 목록.
- DF-L02 [원본 개발 화면](https://clan.akamai.steamstatic.com/images/34693670/f4ab442af45d0dd7bade7561376c80971de13666.png): 여러 관련 항목을 연 탭, 특정 물건의 설명 및 연도별 생성/이전 이력. 개발 공지는 링크를 눌러 새 페이지를 열 수 있다고 설명한다. 두 정적 화면은 실제 클릭 순서나 성능 측정이 아니다.
- [개발사 2022-01-22 기록](https://www.bay12games.com/dwarves/index.html)과 [출시일 이용자 설명](https://steamcommunity.com/app/975370/discussions/0/3709307511570024962/)은 링크와 탭 기반 탐색을 문헌 수준으로 뒷받침. 이용자 설명은 현행 실제 조작 보증 아님.
- H: 사건↔당시 보고↔관련 인물/장소↔실제 자산/관계 결과의 연결, 이전 기록으로 돌아오는 탐색 맥락 보존. [215](215-cause-and-inquiry-hint-learning-study.md)/[216](216-run-isolated-knowledge-and-debrief-study.md): 종료 원인과 질문형 힌트, 다음 회차 캐릭터 지식의 독립 유지. 원작 전지적 세계 역사 공개 및 탭/색/화면 구조 일괄 채택 금지. 사용자 생전 기록과 종료 후 허용된 복기 범위를 구분. 색 외 텍스트로 연결 대상 유형/의미 확인 필요.
- V: 실제 출시판의 Legends 진입/탭 전환/복귀 및 현재 UI 확인, 우리 게임의 복기 범위·접근성 관찰.

## 4. 상이한 행동 수명에 관한 종이 비교 질문 (H/V, 화면 미배정)

아래는 연구용 가상 예시로 수치/시간 규칙/작업 기능 확정이 아니다. 이미 연구된 권위 규칙을 UI에서 오해하지 않을 조건만 적는다.

| case | 상황 | 구분해야 할 상태/피드백 | 실패 판정 예 |
|---|---|---|---|
| LIFE-01 | 가방의 물을 마시려다가 확정 전 취소 | 조회/선택과 실제 섭취 | 선택만으로 시간·물량 소모 또는 별도 개폐 조작을 의무화 |
| LIFE-02 | 긴 수리 작업 일부 진행 후 멈춤 | 실제 경과, 발생한 결과, 남은 작업, 재개 가능 여부 | 미완료 작업을 완료로 보이거나 이미 쓴 자원을 복구 |
| LIFE-03 | 지속 기기 동작 중 다른 양립 가능한 활동 | 인물 활동과 기기 상태, 공통 시각, 병행 제한 | 각각의 소요시간을 이중 가산하거나 무조건 동시 수행 허용 |
| LIFE-04 | 긴 이동 중 인물이 보고를 실제 수신하거나 장애 관측 | 관측된 중단 사유와 현재 위치/진행 및 재평가 | 숨은 위험·미수신 방송을 자동 노출, 위치 초기화 |
| LIFE-05 | 자정을 넘기는 진행 중 작업 | 날짜 변경과 행동 완료/중단의 독립 | 자정에 작업 자동 완료·재추첨·자원 초기화 또는 강제 입력 |
| LIFE-06 | 과거 보고를 열어 관련 인물/장소/결과 탐색, 종료 후 복기 | 기록 탐색의 무시간성, 당시 정보·나중에 확인한 원인, 회차 격리 | 기록 열기만으로 새로운 관측, 다음 판에 캐릭터 지식 승계 |

## 5. 상태 및 후속

6개 행동 수명 비교(5개 외부 문헌 재확인/보강, Into the Breach 기존 자료 재사용)와 DF 이력 보완. 실제 직접 열린 이미지 4장 중 TLD-C 1장은 233에 이미 등록, DF 개발 화면 2장과 TLD 시간 분할 화면 1장은 이번 직접 확인한 추가 후보(전체 92개 및 235의 8개와 전역 URL/해시 중복 검증 없음). 누적 집계는 92개 유지, 별도 후보 수 3. 게임 직접 실행 0, 사람 관찰 0, 실제 연속 조작/성능 검증 0. 신규 작품군 0. 234의 35/31 분모 유지.

R10-1 공개 자료 수렴을 위해 남은 구조화 JSON 참조의 재대조, 사용자 지정 및 기존 연구 과제별 근거/공백/처분 대조, 관련성이 높은 시각·조작 공백을 분리한다. 원작 전체 플레이/기기별 모든 조작/참가자 실측은 문헌 조사 종료와 구별하여 후속 실증으로 이관 가능한지 판정한다. 단, 공개 자료가 없는 과제를 조용히 삭제하거나 완료했다고 표시하지 않는다. 기존 classic SC, FNV 평판·실제 거래, 돌봄/조리·인계 등 235의 미검증 유지. R10-2 최종 명세/분류/화면 배정/시안 미착수. 제품 코드/DB/테스트/브랜치 없음. #12/#13, U21, P1/P2/P3 및 OSM 조건 유지.
