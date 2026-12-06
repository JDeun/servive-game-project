# servive-game-project

**현행 B 물자 요청·교환 의미 채점 연구 (2026-12-06 KST):** [설계287](docs/287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md) · [의미 기준](docs/research-data/dialogue-b-request-trade-rubric-v0.1-2026-12-06.json) · [검증 기록](docs/research-data/dialogue-b-semantic-evidence-v0.1-2026-12-06.json) · [평가기](experiments/dialogue_b_semantic_eval.py). 기존15행·고유 입력12개·원본 정의10개를 대조하고 실제 모델 관측 전에 부정·미정 값·음수·교환 방향·표현 동등성과 실패 분모를 고정했다.31개 수기 코드 검사를 통과했으며 모델 정확도 점수는 아니다. 첫 연구 조건은 llama.cpp+Qwen3-1.7B Q8_0, 단일 비교는4B-Instruct-2507 Q8_0로 좁혔고 실제 파일/실행판/장비/토큰 예산은 미정이다. 모델 설치·다운로드·호출·게임·기기 실측0회. 기존95개 자료·20/6/24 공통 목록·여덟 HTML·미술·359개·Windows/macOS·UI/ART 미선정·U21을 유지하며 화면 트랙은 X/W다.

**이전 B 대화 입력 준비·검수 연구 (2026-12-06 KST):** [설계286](docs/286-r10-dialogue-b-adapter-and-validation-study.md) · [연결 계약](docs/research-data/dialogue-b-adapter-contract-v0.1-2026-12-06.json) · [검사 기록](docs/research-data/dialogue-b-adapter-evidence-v0.1-2026-12-06.json) · [연구 도구](experiments/dialogue_b_adapter_lab.py). [285의 문맥](docs/285-r10-dialogue-b-context-fixtures-and-evaluation-contract.md)에서 해석 입력80개를 준비하고 물리 행동15개를 제외했다.20개 의도/슬롯 이름·기본 요청/교환2형태의 제한 검수와 원문 주석 범위를 연결했으며37개 수기 코드 검사를 통과했다.95개 작성 자료 복사는 실제 엔진 복원이 아니다. 원본에는 고정 선택 경로만 있어 자유 발언·공통 의미 실행·실제 결과 관측·provider 연결이 남는다. 모델 정확도/속도·게임/기기 검증은 미실측이다. 기존95개 자료·20/6/24 공통 목록·여덟 HTML·미술·359개·Windows/macOS·UI/ART 미선정·U21을 유지하며 화면 트랙은 X/W다.

**현행 초기 진입·회차 준비 상세 가안 (2026-12-06 KST):** [DEP01 HTML](docs/research-prototypes/r10-desktop/entry-preparation.html) · [상세 설계281](docs/281-r10-desktop-entry-preparation-detailed-design.md) · [설계·근거 장부](docs/research-data/r10-desktop-entry-preparation-design-v0.1-2026-12-06.json). 원본 WF01의 가상 시작 조건E→준비품·가방·배치P→명시 시작 검토→실제 활성L과 시작 결과를 한 독립 가안으로 연결했다. 준비 선택과 실제 자산을 구별하고 예산·격자·질량을 따로 비교한다. 시작 검토 중 편집을 제한하고 취소 후 수정하며, 지원되지 않는 저장 복원을 성공한 것처럼 연출하지 않는다. 원본 모형·기존 시안·LLM 연결279를 유지한다. **다음은 설정·지원X와 종료·복기W 상세화**다. E10개/5책임(profile 주 소유0)·P7개/4책임,359개 요구사항·Windows/macOS·UI/ART 미선정·U21을 유지하며 실제 화면/기기/참가자 검증은 미완료다.

**개인 상태 상세 가안 이력 (2026-12-06 KST):** [DK01 개인 상태 HTML](docs/research-prototypes/r10-desktop/personal-state.html) · [상세 설계280](docs/280-r10-desktop-personal-state-detailed-design.md) · [설계·근거 장부](docs/research-data/r10-desktop-personal-state-design-v0.1-2026-12-06.json). 현재 필요·활동 부담, 건강·기능, 배경·숙련, 정서·인지, 휴식 조건의 다섯 책임을 구별하고 원본 WF02→K의20분 휴식·실제 결과를 연결했다. 미기록 건강/숙련을 정상이나 능력0으로 채우지 않으며 현재 시계와 실제 관측·결과 시각을 구별한다. 원본 모형·독립 건강 자료는 그대로 유지했다. 최종 순수6그룹/22개 계약과 정적12개 검사를 별도 기록했고 첫 검사 가정 오류·K04 한정 재검사도 보존한다. 당시 후속 E/P는 위281에 연결한다. K15개/5책임 전체 인수·실제 화면/사용자 검증은 미완료이며 Windows·macOS·359개 요구사항·UI/ART 미선정·U21을 유지한다.

**기존 LLM 대화 방향의 연결 명시 (2026-12-06 KST):** [선택적 LLM 대화와 접촉 UI279](docs/279-r10-llm-dialogue-handoff-and-ui-contract.md) · [연결 장부](docs/research-data/r10-llm-dialogue-handoff-v0.1-2026-12-06.json). 기존98/99/100의 유효한 플레이어↔단일 NPC 직접 대화, 자유 입력 해석·승인된 대사 표현·적격 NPC 반응 제안의 A/B/C/D 비교를 유지한다. DC02의 고정 문장은 공통 의미·결과를 구체화한 기준선이다. 거짓말·은폐를 승인된 발화 의미로 다루되 실제 자산·세계 사실이나 숨은 진위 표식으로 바꾸지 않는다. 전달 전 실패, 실제 발화 이후, 효과 확정 뒤 표현 실패와 요청 결과 미확인을 구별한다. 실제 모델·배포·성능 비교는 남아 있고 이번 모델 호출/실측은0회다. K의 자기 상태는 NPC에게 자동 공개하지 않는다.

**접촉 선택 대표 상황 이력 (2026-12-06 KST):** [DC02 접촉 선택 HTML](docs/research-prototypes/r10-desktop/contact-choices.html) · [다섯 상황 설계278](docs/278-r10-contact-choice-scenarios-and-interface.md) · [설계·근거 장부](docs/research-data/r10-contact-choice-scenarios-v0.1-2026-12-06.json). 물자 갈등·자기 재고 공개·정보 전달과 기만·상대의 강압·약속 변화의 다섯 상황을 새 독립 연구 모형으로 작성했다. 전체 문장 선택, 발화/검토/실행, 상대 반응과 실제 자산·피해·권리·주장 기록을 구별한다. 11개 작성 조건은 고정 반응 비교용이며 성공 확률·최종 밸런스나 범용 NPC/전투 엔진이 아니다. 기존 DC01/원본 모형·기존 검사 장부·미술은 보존한다. 당시 후속인 개인 상태 K는280, E/P는281에 연결한다. Windows·macOS·359개 요구사항·기존 책임·UI/ART 미선정·U21을 유지하며 실제 브라우저·실기기·사용자 검증은 미실행이다.

**접촉 선택 범위 보완 이력 (2026-12-06 KST):** [협상·기만·강압·비동의 취득277](docs/277-r10-contact-choices-coercion-deception-and-fallout-reference.md) · [대조 장부](docs/research-data/r10-contact-choice-coverage-v0.1-2026-12-06.json). 사용자 지적에 따라 기존41/44의 양방향 협박·탈취·거짓말·정보 은폐를 DC01의 상세 표현 공백으로 정리했다. Fallout3/New Vegas 공식 매뉴얼을 대조하고 전체 문장·의도 표식, 발화/상대 반응/실제 이전·피해를 구분하는 보완안을 작성했다. 새 개념의 최초 도입이나 새 HTML 행동 구현이 아니다. 기존 DC01/276·검사 장부·미술은 보존한다. 당시 후속은 접촉의 대립·기만 대표 상황 보완과 개인 상태 K였다. 현재는 위279·280의 진행 상태를 따른다. Windows·macOS·359개 요구사항·기존 책임·UI/ART 미선정·U21 유지.

**상세 설계 이력 — 인물·접촉 (2026-12-06 KST):** [DC01 인물·접촉 HTML](docs/research-prototypes/r10-desktop/people-contact.html) · [상세 설계276](docs/276-r10-desktop-people-contact-detailed-design.md) · [시안 목록·검토 안내](docs/research-prototypes/r10-desktop/README.md). 현재 접촉/마지막 확인, 공개 제안/상대 응답과 실제 인계를 구별하고 원본의 작성형 문장·사전 작성 대화 해석을 실제 발화와 분리한다. 접촉 만료 뒤 현재 제안·의향을 숨은 상대 상태로 채우지 않는다. Windows·macOS, A+Balanced/UI-A 임시 기준·미술 미선정·U21 유지. C40개 요구사항/5책임 전체 인수나 실제 LLM/자유 입력은 아니다. 순수 함수·소스 검토와 실제 화면 검증을 구분하며 당시 다음 단계는 독립 개인 상태 K 상세 설계였다. 현재 우선순위는 위281의 후속을 따른다.

**상세 설계 이력 — 통신·정보 (2026-12-06 KST):** [DN01 통신·정보 HTML](docs/research-prototypes/r10-desktop/communications-information.html) · [상세 설계275](docs/275-r10-desktop-communications-information-detailed-design.md) · [시안 목록·검토 안내](docs/research-prototypes/r10-desktop/README.md). 받은 기록과 정책 초안/확정, 별도 청취의 시간·전원·실제 조각을 구별하고 원문/정정 주장을 비교한다. Windows·macOS, A+Balanced/UI-A 임시 기준과 U21 유지. 원본7개 경계 사례·새 실제 순수5개 묶음을 별도로 검토했고 브라우저/실기기/사용자 검증은 미실행이다. [지도 표현274](docs/274-r10-map-representation-scope.md)는 기존 OSM 결정과 2D 생활권 지도 권고, 초기 공개량·축척·정밀도 미정을 구분한다. DM01 카드 개요를 최종 지도 수준으로 제한하지 않는다. 다음은 인물·접촉 C 상세 설계다.

**상세 설계 이력 — 지도·이동 (2026-12-06 KST):** [DM01 지도·이동 HTML](docs/research-prototypes/r10-desktop/map-movement.html) · [상세 설계273](docs/273-r10-desktop-map-movement-detailed-design.md) · [시안 목록·검토 안내](docs/research-prototypes/r10-desktop/README.md). 현재 위치·선택 목적지/경로·출발 초안·실제 이동 요청을 구별하고, 기존 기록 읽기와 출발 수락·구간 진행·중단·새 요청·도착을 원본 모형으로 연결했다. 북쪽 제한 표시는 허용된 관측 기록에서 만들며 내부 판정값으로 미관측 위험을 공개하지 않는다. Windows·macOS, A+Balanced/UI-A 임시 기준과 U21 유지. M의25개 요구사항 전체 완료나 실제 OSM/GPS 통합이 아니며 브라우저/DOM/렌더·실기기·참가자 검증은 미실행이다. 다음은 통신·정보 N의 기기·정책·실제 청취·기록 비교 상세 설계다.

**상세 설계 이력 — 소지품 (2026-12-06 KST):** [DI01 소지품 HTML](docs/research-prototypes/r10-desktop/inventory.html) · [상세 설계272](docs/272-r10-desktop-inventory-detailed-design.md) · [시안 목록·검토 안내](docs/research-prototypes/r10-desktop/README.md). 현재 가방의 실제 점유·조회 대상·미확정 배치·실제 결과를 구별하고, 휴대 물품 재배치와 현장 빈 용기의 가방 이전 예시를 구체화했다. 원본 R10 모형·예약/접근/확정 재검수 규칙을 유지한다. Windows·macOS, A+Balanced/UI-A 임시 기준, 최종 미술 미선정 및 U21 유지. I의61개 요구사항 전체 완료가 아니며 실제 브라우저/DOM/렌더·실기기·참가자 확인은 미실행이다. 다음은 지도·이동과 관련 정보 비교의 상세 설계다.

**상세 화면 가안 이력 — 현재 장소 (2026-12-06 KST):** [DL01 현재 장소 HTML](docs/research-prototypes/r10-desktop/current-place.html) · [상세 설계271](docs/271-r10-desktop-current-place-detailed-design.md) · [검토 안내](docs/research-prototypes/r10-desktop/README.md). Windows·macOS용 현재 장소에서 현재 상태·관측/받은 기록·휴식 초안·실제 결과의 읽기와 조작을 구체화했다. A+Balanced/UI-A는 임시 기준이며 사용자 최종 방향 선택 전의 검토 가안이다. 원본 모형 6개 경계 사례와 새 순수 표시/입력 경로 4개 사례 묶음을 구분해 확인했고, 브라우저·DOM/렌더·실기기·참가자 검증은 미실행이다. L의 34개 요구사항 전체나 다른 9개 화면의 완료가 아니다. 다음은 이 가안의 방향 검토와 소지품 I 상세 설계. [추가조사270](docs/270-desktop-ui-research-closure-and-platform-scope.md)의 데스크톱 범위 및 U21을 유지한다.

**현행 UI·UX 추가조사 종료 및 플랫폼 확정 (2026-12-06 KST):** [추가조사 결론270](docs/270-desktop-ui-research-closure-and-platform-scope.md)을 현행 플랫폼·후속 설계 기준으로 사용한다. 사용자가 **Windows·macOS 데스크톱만 1차 출시 대상으로 확정**했다. 모바일 전용 화면·터치·모바일 배포 조사는 이번 범위에서 제외하며, 작은 데스크톱 창·글자 확대·키보드/마우스/트랙패드 접근은 유지한다. 공개 참고작 및 데스크톱 입력·접근성/조건·인과 그래프/미술 제작·권리의 추가 문헌조사는 정의한 질문 범위에서 마무리했다. [기능 PRD257](docs/257-r10-functional-ui-prd.md)의 359 요구사항·268 표시 후보 및 [방향 비교269](docs/269-r11-design-direction-comparison-and-evaluation-plan.md)를 이어서 사용한다. 다음은 방향 선정 → R10-8 상세 화면 설계 → 실제 검증이다. UI·미술·그래프 선정, 엔진/배포·최소 OS/CPU·실제 사용성/생산/권리는 별도이며 U21 유지. 아래 날짜별 연구 이력의 “플랫폼 미정/모바일 후보/요구사항 추출 전”은 당시 상태다.

**UI·UX 참고작 누락 재대조 (2026-12-05 KST):** [234 연구](docs/234-reference-coverage-reconciliation-and-missing-ui-study.md) · [추적 장부](docs/research-data/r10-reference-coverage-review-v0.1-2026-12-05.json) · [v0.97](docs/research-data/p1-research-closure-register-v0.97-2026-12-05.json). 고정 docs/ 직하 Markdown 226/226 본문 조회·게임명/링크 탐색 및 관련 구절 확인, 핵심 구조화 자료 선택 조회(전체 JSON 249개 본문 전수 아님). 기존15+추가 UI16+기술/범위 한정4=확인35개 게임군, UI31개. 신규22/누적92 이미지, 원작 직접 플레이/참가자0. 16개 특화 관찰/문헌 및 판본/DLC 과제·배제 근거 기록. DF native Legends/SC classic/TLD 세부 기능/돌봄 DLC 등 증거 공백·별칭/구조화 잔여 대조 유지. R10-1 open, R10-2/분류/화면 배정/시안 보류. #12/#13, U21/OSM/P2 및 기존 게이트 유지.

**UI·UX 참고작 누락 정정 및 범위 재감사 (2026-12-05 KST):** [233 §12](docs/233-reference-interface-screen-and-interaction-audit.md) · [장부 v0.96](docs/research-data/p1-research-closure-register-v0.96-2026-12-05.json). 사용자 지정 StarCraft 전장의 안개(기존01/03 D20/08/20/27)가 14작품 목록에 누락됨을 확인하여 아래 v0.95/§11 수렴 판단을 철회했다. SC2 공개 이미지2개(PDF 페이지 렌더 직접 확인) 및 Blizzard 공식 설명 보완; 원작 매뉴얼 발췌/전체 접근 실패 구분. 누적15작품군/70이미지, 최종 조사 분모 미정·직접 플레이/참가자0. Fallout·Plague Inc: The Cure·Green Hell·Sheltered 등 이전 분야 참고작의 UI 과제 및 포함/보류/제외 사유를 전수 대조할 것. R10-1 재개, 요구사항 추출 완료·분류/화면 배정/시안 없음. #12/#13 열린 상태 및 OSM/P2/U21·기존 게이트 유지.

**UI·UX 참고작 공개 조사 수렴 (2026-12-05 KST):** [233 §10·11](docs/233-reference-interface-screen-and-interaction-audit.md) · [장부 v0.95](docs/research-data/p1-research-closure-register-v0.95-2026-12-05.json). Into the Breach2/CDDA4/Pokémon GO1/Diablo II: Resurrected2개 공개 이미지 및 공식·제3자 조작 근거 검토. 누적 계획14작품/68이미지, 직접 플레이/전체 게임 감사/참가자0. 관련 과제의 공개 근거 감사 수렴, 구체적인 신규 명세 질문에 한해 추가 조사. 이전 원작/기기/접근성·조작 검증 공백 보존. 다음 R10-2 기존 정본·카탈로그·계약의 UI 정보/기능/결과/설정 요구사항 전수 추출·추적 및 누락/충돌 감사. 분류·화면 배정·최종 선정·신규 시안 없음. #12/#13 열린 상태 및 U21/OSM/P2·기존 게이트 유지.

**UI·UX 4차 참고작 화면 감사 (2026-12-05 KST):** [233 §9](docs/233-reference-interface-screen-and-interaction-audit.md) · [장부 v0.94](docs/research-data/p1-research-closure-register-v0.94-2026-12-05.json). Project Zomboid6/Infection Free Zone6개의 실제 공개 이미지12개(일부 crop·판본 미확인·B42 초기/IFZ 출시 이전 자료 구분) 및 공식 조작·개선 설명/문의 대조. 누적10작품/59이미지, 직접 조작·참가자/전체 게임 감사 완료0. 맥락 행동·실제 보유/이전·작업 전제와 지도/미확인 시설·수색/차량·용도 변경·정보 밀도의 후속 명세 질문만 작성. 다음 특화작4종 및 중요한 근거 공백 감사, 이후 요구사항 전수 추출. 화면 분류/배정·UI 선정·새 시안 없음. 기존 #12/#13·OSM/P2/U21 및 선행 게이트 유지.

**UI·UX 3차 참고작 화면 감사 (2026-12-05 KST):** [233 §8](docs/233-reference-interface-screen-and-interaction-audit.md) · [장부 v0.93](docs/research-data/p1-research-closure-register-v0.93-2026-12-05.json). Frostpunk 원작11/Reigns 원작5/Disco Elysium7개 실제 공개 이미지23개(복합 이미지·정지 GIF·crop·촬영 빌드 한계 구분) 및 공식 설명/가이드·역사적 수정/마찰 근거를 대조. 누적8작품/47이미지, 전체 직접 감사 완료0·원작 조작/참가자0. 상태/시설·유한 자원, 선택 전후·시간·관측/주관 해석·기기별 조작의 후속 명세 질문만 작성. 다음 Project Zomboid/Infection Free Zone 및 나머지 특화작 조사. 요구사항 전수 추출·분류·배정·UI 선정·새 시안 없음. 기존 #12/#13·OSM/P2/U21 및 선행 게이트 유지.

**UI·UX 2차 참고작 화면 감사 (2026-12-05 KST):** [233 §7](docs/233-reference-interface-screen-and-interaction-audit.md) · [장부 v0.92](docs/research-data/p1-research-closure-register-v0.92-2026-12-05.json). 60 Seconds! Reatomized 8개와 NEO Scavenger 7개 실제 공개 이미지(일부 crop·촬영 판본 미확인/출시 이전 자료 구분) 및 조작 설명·역사적 UX 문의3건을 대조. 누적5작품/24이미지, 전체 게임 직접 감사 완료0·원작 조작/참가자0. 기능별 관찰과 후속 명세 질문만 작성, 화면 배정·UI 선정·새 시안 없음. 다음 Frostpunk/Reigns/Disco Elysium 화면 감사. 기존 요구사항 우선 순서·#12/#13 및 OSM/P2/U21·기존 게이트 유지.

**UI·UX 연구 순서 정정 (2026-12-05 KST):** [참고작 화면·인터랙션 감사233](docs/233-reference-interface-screen-and-interaction-audit.md) · [장부 v0.91](docs/research-data/p1-research-closure-register-v0.91-2026-12-05.json). 사용자 정정에 따라 참고작 정밀 조사 → 기존 게임의 기능·정보 명세 → 분류·화면 배정/IA → 흐름·최종 구조 결정 → 와이어프레임·검증으로 진행. 기존 A/B/C 및 로컬 탐색 HTML은 미채택·보류. 1차 3작품 실제 공개 이미지9개 부분 관찰, 14작품 조사 계획 및 명세 작성 형식/입력 인덱스. 게임별 전체 감사, 요구사항 전수 추출, 화면 배정·최종 설계 미완료; 직접 원작 조작/사용자 관찰0. 아래 UI·UX 후속의 시안 우선 순서는 이 정정으로 대체하고 OSM/P2 작업은 병행. #12/#13 열린 상태·U21/기존 게이트 유지.

**UI·UX 병행 연구 (2026-12-05 KST):** [R10 최신 정보 구조·주 화면 비교31](docs/31-ux-onboarding-and-playtest-study.md) · [장부 v0.90](docs/research-data/p1-research-closure-register-v0.90-2026-12-05.json). 기존 U77을 재사용하여 D27·혼합형 시간·개인 관측·OSM 최소 접근·목적 행동·원인/탐구형 복기 계약을 적용했다. A 장소 중심 / B 지도 중심 / C 동등 작업공간과 공통 의도 맥락, 정보 책임8개, 동일 공개 정보의 L/R 서면 비교2개(미실행). 원작 실제 조작/사용자 관찰/화면 시안 없음. #12/#13 열린 상태, UI 최종 채택 없음. 다음은 통제된 저충실도 화면 비교; 아래 OSM 실제 입력·패키지 작업은 그대로 병행한다. U21 및 기존 게이트 유지.

**최신 OSM 장소 접근 기준 (2026-12-05 KST):** [최소 인수 기준221 §10](docs/221-geographic-quality-and-region-package-scope-study.md) · [구조화 검토표](docs/research-data/u228-minimum-place-access-review-v0.1-2026-12-05.json) · [장부 v0.89](docs/research-data/p1-research-closure-register-v0.89-2026-12-05.json). 원천 후보 보존·작중 장소 작성·선정 역할 충족을 구분하고, 기존6개 책임과5개 정확 시설 참조를 대조했다. 편의점58·의원1은 유형 후보이며 접근·운영·재고의 완료가 아니다. 편의점/슈퍼마켓을 grocery로, 약국을 clinic으로 자동 치환하지 않는다. 닫힌 장소나 뒤에 이용할 장소를 초기 도달 조건으로 일괄 삭제하지 않고, 목적지 접근을 건물 통과 지름길로 만들지 않는다. 통상 접근은 이동에 포함하되 비용0·권한·숨은 정보 획득을 뜻하지 않는다. 입력11개·JSON 포인터26개 검수, 문서 사례4개 미실행. [이전 실제28검사·원본 결과](experiments/u228-road-facility-connection-results.json)는 재사용하며 새 GIS/배정 실행은 없다. 최소 접근 책임 정리는 여기서 마치고 선정 OSM 지리 입력 구성·실제 패키지 검수로 이어간다. OSM 기본 채택·조건부 보완, 식품 서비스 보류·기존 기후/카탈로그·D26/D27·P1R6·P2-E 마지막/P3·U21 유지. 실제 장소 연결·RegionPackage0, 제품 변경 없음. 아래 진척과 ‘다음’은 각 작성 시점의 이력이다.

**현행 설계 D27 / U159 (2026-12-03 KST, 사용자 확정):** [정본146](docs/146-fixed-macro-world-and-procedural-survival-architecture.md) · [폐기 및 보존 장부](docs/research-data/u159-architecture-and-retirement-register-2026-12-03.json). 세계 유형마다 단일 불변 거시 역사 → 시작 지역·달력/계절 생성 → 유한 월드·현재 인물/아이템/환경/지식 및 행동에 따른 유효 결과의 조건부 확률표. 국지 세계의 생존 과정은 달라져도 사용자/NPC/seed가 거시 연표를 바꾸지 않는다. 이전 다중 거시 경로와 고정 본편·삽입 슬롯·개인 결말 폐기. [계절139](docs/139-korean-seasons-and-survival-pressure-contract.md), [확률143](docs/143-energy-opportunity-cost-and-probabilistic-consequences.md), [전체28주제·정보 정책144](docs/144-general-survival-possibility-and-choice-contract.md)는 규칙 설계에 재사용한다. 다음 P1은 단일 전쟁 가상 연표 작성. 실제 연표/확률 값/제품 승인 미완료, U21 동결 유지.

**선행 연구 U113 (2026-12-02 KST):** [연구94](docs/94-service-dependency-and-shared-resource-algorithm-survey.md) · [조사 장부](docs/research-data/service-dependency-research-register-v0.1-2026-12-02.json). Graphlib/SNAKES 고정 소스·라이선스와 SimPy/OR-Tools/정성 규칙·Petri net 등 7근거, 가상 AND/OR·구조 순환/정성 판정과 유한 공유 원천·예약/시간·부분 운영 분리. 5후보/8미실행 검증 계획, 기존 시설12/34 맥락·미정 판정 보존. 실제 기반시설 분석·신규 실행/제품·DB 변경 없음. T06 미완료, 다음 U114 T08 동적 사건/서사 조사. D26/U21 유지.

**선행 연구 U112 (2026-12-02 KST):** [연구93](docs/93-technical-research-coverage-and-gap-audit.md) · [기술 연구 공백 장부](docs/research-data/technical-research-gap-register-v0.1-2026-12-02.json). T01~10·7개 열린 이슈 및 기존 U100~111의 문헌/정적/독립·외부 모듈 결과를 재대조. 감사 기준 PR 변경56(신규42/수정14), 제품/기존 시험 보존, 이전 head Prototype checks 성공(독립 연구 재실행 아님). T06/T08/T09의 알고리즘 공백과 T07·T10 후속 우선순위 작성. 신규 실행·제품/DB 변경 없음. 다음 U113 서비스 의존/유한 공유 자원 조사. D26/U21 유지.

**선행 연구 U111 (2026-12-02 KST):** [연구92](docs/92-deterministic-world-generation-and-run-persistence-survey.md) · [조사 장부](docs/research-data/deterministic-world-generation-research-register-v0.1-2026-12-02.json). seedrandom/Random123/pure-rand, JCS, CDDA 저장/청크, SQLite 등 10문서와 기존 Core/contract/save 시험 본문 대조. 생성 난수와 실행 난수 분리, 전역 초기 배분/manifest와 지연 표현·현재 상태/저장 판본·복구 후보. T05 U107~111 선행 조사 연결, 실제 데이터/권리·실험/제품·CLI/CI/성능 미검증. 새 결정/제품 변경 없음, D26/U21 유지. 다음 기술 연구 장부 공백 감사 및 T05 검증 범위 선정.

**선행 연구 U110 (2026-12-02 KST):** [연구91](docs/91-finite-initial-stock-and-population-allocation-survey.md) · [배분 조사 장부](docs/research-data/initial-allocation-research-register-v0.1-2026-12-02.json). CDDA/PZ/PopulationSim/OR-Tools/SciPy 8개 문서 근거, 기존 12개 분포/34개 맥락 참조 보존. 후보군 선택과 유한 원천 배분·필수 역할 제약/가상 가구·인물 배치 분리, 5알고리즘 후보 및 후속 검증 계획. 확률/수량 확정·신규 정의/DB/실행·제품 변경 없음. 다음 U111 시드/지연 생성/회차 저장 지속성 조사. D26/U21 유지.

**선행 연구 U109 (2026-12-02 KST):** [연구90](docs/90-location-based-games-and-fixed-region-scope-survey.md). Pokémon GO 국내 출시 당시 OSM 표기·현재 위치/Wayfarer 문서, IFZ 지역 다운로드·과거 상세/외곽 원정 개발자 설명을 대조. MapLibre/PMTiles/Planetiler의 지도 표시 패키지 후보, 고정 영역과 작중 연결·인덱스·시계 분리, 2/5/10km 비교 후보 및 H3 평균 면적 비율. 실제 지도·GPS/라이브러리 실행·제품 변경 없음. D26 및 권리/성능 미확정 유지. 다음 U110 물자·NPC 배치 조사.

**선행 연구 U108 (2026-12-02 KST):** [연구89](docs/89-korean-geodata-source-and-integration-survey.md) · [12개 공급 경로 감사 장부](docs/research-data/korean-geodata-source-audit-v0.1-2026-12-02.json). 국내 GIS건물/건축HUB/주소·상권·인구·도로/DEM/피복의 공식 메타데이터·일부 법령/권리 확인. 원천/키/시점 및 실제 결합·국외 반출·개별 제공 약관 미확정. VWorld 직접 접근 실패, 실제 파일/API 응답/실험 미실행. 조사 우선, 다음 U109 지역 규모·이동 그래프. T05/#9/CAT/R00·D26/U21 유지.

**선행 연구 U107 (2026-12-02 KST):** [연구88](docs/88-procedural-world-generation-open-source-survey.md). 사용자 조사 우선 요청에 따라 실제 지리 기반 초기 월드 생성의 공식 문헌과 OSS 10개 저장소 확인 SHA·기능/라이선스 범위를 감사했다. Osmium/GDAL/OSMnx 전처리, H3/Flatbush/RBush/SQLite R*Tree 조회, ngraph.path·seedrandom, CDDA/Little City/PopulationSim의 배치/표현 참고. 원천·그래프·유한 초기 자산/역할·시드/회차 지속성 검증 계획만 기록. 신규 실행/설치/데이터 취득/제품 구현 없음. T05 및 #9·CAT/R00 미완료, D26/U21 유지.

**선행 연구 U106 (2026-12-02 KST):** [연구87](docs/87-integrated-npc-world-turn-study.md) · [통합 실험 결과](experiments/u106-integrated-npc-world-results.json). U100/102~105의 계약을 독립 인물5/자산1 월드에 연결하여 경쟁·개별 신념·약속/실제 이전·턴 중단·종료·고정 회차·저장 19/19검사, 6변형·12복원 경계 비교. 제품 코드/패키지 변경 없음, 실제 Node CLI/CI/전체 성능 미검증. 다음 T05 회차 초기 세계/유한 자산 생성. D26/U21 유지.

**선행 연구 U105 (2026-12-02 KST):** [연구86](docs/86-npc-upstream-module-feasibility-study.md) · [실제 Node 결과](experiments/u105-upstream-module-results.json). DNS로 전체 설치 불가, Yuka 목표 모듈5/Ensemble Volition과 라이선스2의 원본 blob8/8 확인. Node22.16에서 Yuka 원본 모듈·Ensemble 원본+2 API shim 실행, 13/13 특성 확인(원본 문제 재현 포함). Yuka 제한 후보 유지, Ensemble 직접 도입 보류 권고. 외부 코드/의존성 추가 없음, 실제 제품/CI/성능 미검증. 다음 T04 다중 NPC 실제 턴과 T05. D26/U21 유지.

**선행 연구 U104 (2026-12-02 KST):** [연구85](docs/85-npc-social-memory-and-open-source-audit.md) · [오픈소스 감사 JSON](docs/research-data/npc-social-open-source-audit-v0.1-2026-12-02.json) · [독립 실행](experiments/u104-social-evidence-contract-results.json). Ensemble/Yuka/Talk of the Town/FAtiMA/Empneon 등 소스 감사와 기존 Concordia/CDDA 연결, BUSL 후보 제외. 장기 기억 원천/정정, 방향 관계·약속/실제 인계의 15/15 합성 검사. 외부 패키지 실행·제품/CI 미검증. 다음 고정 JS 후보 adapter smoke 비교. D26·U21 유지.

**선행 연구 U103 / 사용자 결정 D26 (2026-12-02 KST):** [연구84](docs/84-npc-policy-and-run-region-binding-study.md) · [결과](experiments/u103-npc-policy-run-binding-results.json). 회차 시작 배경 지역을 종료까지 고정(현실 GPS 이동·지도 갱신으로 재바인딩 금지), 작중 이동/상태 변화와 분리. 고정 규칙/Utility/의도 유지·제한 계획 합성 비교 15/15 통과. 실제 GPS·제품 통합/기기·CLI/CI/사람 검증 없음. T04/T05 및 제품 동결 유지.

**선행 연구 U102 (2026-12-02 KST):** [연구83](docs/83-turn-boundary-threshold-and-region-activation-study.md) · [실행 결과](experiments/u102-turn-threshold-region-results.json). 싱글플레이·턴제 연구 제약을 재확인하고 P15 시간 후보로 동적 임계 예약/무효화·턴 중단·지역 인덱스와 JSON 경계 복원을 전원 분 tick 기준과 대조했다. 13/13 검사, 120턴·39복원 경계 통과. 실제 기기 성능/제품 통합/CI 미검증. 다음 T04 NPC 판단 비교. 제품 동결 유지.

**선행 연구 U101 (2026-12-02 KST):** [연구82](docs/82-scheduler-scale-and-region-lod-study.md) · [실행 결과](experiments/u101-scheduler-lod-results.json). 동적 사건 큐 3정책/4규모의 전체 trace 일치, 100~5000인물·1440분 tick/lazy/hybrid 상태·관측·임계 이력 일치, 인과 경계 반례와 지역 자산 동일성 검토. 호출/배열 슬롯 수만 계측, 실제 시간/메모리·Node CLI/CI 미측정. 다음은 동적 임계 사건·지역 인덱싱/저장·재진입 및 기기 실측. T02/T07/T10·제품 동결 유지.

**선행 연구 U100 (2026-12-02 KST):** [연구81](docs/81-world-state-event-and-reservation-study.md) · [독립 실행 결과](experiments/u100-world-state-results.json). 기존 Core를 읽고 이벤트/예약·실제 개체 이전, 부분 작업·취소, 저장 경계의 독립 JS 연구 모델을 작성했다. 20/20 명명 검사, 11 저장 경계, 72 경쟁 조합을 격리 JS 환경에서 실행했다. 제품 코드/테스트/DB 변경 없음. Node CLI/CI·성능/실사용 검증은 남는다. T01~03/T06/T10 미완료와 제품 동결 유지. 다음은 큐/시간 처리 및 규모별 비용 대조.

**선행 연구 U99 (2026-12-02 KST):** [연구80](docs/80-material-component-resource-lineage-study.md) · [원천 JSON](docs/research-data/material-component-resource-lineage-v0.1-2026-12-02.json). [U98 연구79](docs/79-repair-maintenance-functional-recovery-study.md)의 수리7계약/8사례(188미정 유지)에 이어 23규칙/661판정/225고유 대상의 원천·부품 연구 경로, 6프로필·10후보, 10작성 사례(정상4/거부6)를 검토했다. 원래 정의/판정/DB 유지. 내부 전원·약품 성분 회수14판정은 초기 범위 제외 권고(미승인). 다음은 T01~03/T06의 자산/원천 예약·경쟁·부분 완료·저장이다. 제품 채택/구현 없음.

**선행 연구 U97 (2026-12-02 KST):** [내용물·구성품 회수와 행동 후 기능·공간 연구78](docs/78-action-outcomes-contents-and-space-study.md)은 U96의 미정31규칙/1,119판정을 여섯 주원인으로 전수 분류하고, 실제 인출·채운 용기 이동·구성품 해제·빈 포장·파괴와 잔류 이동·텐트 접기의7과제를 구체화한다. 8개 작성 사례에서 같은 물건의 위치·기능·목적별 공간 사용을 대조했다. 원형 파괴와 공간 사용 완료를 나누고, 같은 수면 공간 목표까지의 비용이 잔해 운반 조건에 따라 뒤집히는 반례를 작성했다. [분류 장부](docs/research-data/action-unresolved-register-v0.1-2026-12-02.json)와 [보충 연구 DB](docs/research-data/action-outcome-research-v0.1-2026-12-02.sqlite)는 원본 미정과 기존 정의를 보존한다. 이번 좁은 과제 작성은 전체 행동 가능 판정이나 제품 구현·실제 플레이 검증이 아니다.

**선행 연구 U96 (2026-12-02 KST):** 사용자 정정 “전체 물건에 대해 회수나 제거 등 선택 구조를 연결해야하지 않아?”를 [카탈로그 전체 행동 연결 연구77](docs/77-catalogue-wide-action-coverage-study.md)에 반영한다. 대표 종이·직물 사례 뒤 전원/연료 조사로 이동하려던 U95의 우선순위를 고쳐, 현재 카탈로그 전체의 행동 연결을 먼저 다룬다. 기존440정의와 U95 후보3개를 구분한443개 목록에서 아이템185·차량39·건물/구역35의259대상에12개 선택 축을 연결하고, 시설55·추상 기능 구성1·비물체 맥락128은 별도 책임으로 분류한다. 연결된 후보와 직접 해당 없음·미확정·실제 자산으로의 위임을 구별하며 모든 행동의 가능성이나 제품 구현 완료를 뜻하지 않는다.

**선행 연구 U95 (2026-12-02 KST):** [분해 재료와 중단된 행동 연구76](docs/76-salvage-materials-and-interrupted-action-study.md)은 U94에서 남긴 분해 출력·소모 시점·중단/회수를 보완한다. 준비 취소, 불가역 변형 후 중단, 현재 상태에서 재개, 별도 회수를 구분하고 물질계열별 작성 예산과 원형·진행 중·출력·설치·회수·손실 이력을 연결한다. 재료 기능군1개와 종이·직물 변형2개는 별도 보충 연구 DB의 H 후보이며 기존 DB v0.3의 정의440·아이템183·기능군54를 변경하지 않는다. 문서 사례와 자료 적재·정적 검토는 제품 상태 엔진이나 실제 수율 검증이 아니다.

**선행 연구 U94 (2026-12-02 KST):** [물품 전용과 원래 용도의 기회비용 연구75](docs/75-item-repurposing-and-opportunity-cost-study.md)는 사용자의 책 연소 사례를 바탕으로, 주분류가 사용 가능한 행동을 닫지 않는 공통 H를 작성한다. U90의 임시 방호 전용을 재사용해 가역 역할 변경·직접 소모·분해/변형·조건부 대체를 구분하고 원래 기능·내용/지식·소유와 실제 손실 이력을 연결한다. U94-RP01~05는 문서 비교이며 제품 실행·현실 연소/방호 성능 검증이 아니다. 기존 정의440·연구 DB v0.3과 제품 코드는 유지한다.

**선행 연구 U93 (2026-12-02 KST):** [시설·차량 상태와 카탈로그 연결 연구74](docs/74-facility-vehicle-state-and-catalogue-binding-study.md)에 시설3·차량3의 대표 문서 사례 OP01~06, 정의→유한 실제 자산·소유/사용·위치·기능·관측의 최소 H 계약과 고정 판본 currentCore 읽기 대조를 연결했다. 기존 분포 미연결34시설(구33+대여소1)은 모두 [맥락 H](docs/research-data/facility-context-bindings-v0.1-2026-12-02.json)로 작성해 [연구 DB v0.3](docs/research-data/catalogue-research-v0.3-2026-12-02.sqlite)의 보조표·coverage view로 연결한다. 자동 재고표나 실제 초기 자산량을 완성한 것이 아니며 정의440·시설55·기존 분포12/연결시설21은 보존한다.

**선행 연구 U92 (2026-12-02 KST):** [유한 자연자원·계절별 제한적 획득 연구72](docs/72-finite-natural-resources-and-seasonal-acquisition-study.md)와 [대표 상황 연결·개념 연구 종료 감사73](docs/73-concept-coverage-and-research-closure-audit.md)를 연결했다. 자연 획득의 계절 적합성·실제 유한량·관측/지식·접근·실제 취득을 분리하고 U92-N01~06으로 문서 대조한다. 기존 SC01~04/W01~03/A01~03의 대표 판단축을 U92-CV01~06에 연결하고 공동공간·담당자·시간 조정의 C04 공백을 보완하여, **C01~08은 현행 범위의 문헌·개념 조사 종료로 판정한다.** 전 지역·전 시점의 모든 조합이나 실제 사람·제품 시험을 완료했다는 뜻은 아니다.

**남아 있는 작업:** 기존 R01~12의 조사 종료 이력은 **8/12**이며 [#9](https://github.com/JDeun/servive-game-project/issues/9) 권리/실제 데이터·[#12](https://github.com/JDeun/servive-game-project/issues/12) 사람 관찰·[#13](https://github.com/JDeun/servive-game-project/issues/13) 표현/제작·[#14](https://github.com/JDeun/servive-game-project/issues/14) 첫 범위/플랫폼 및 [#2 R00](https://github.com/JDeun/servive-game-project/issues/2)는 열린 상태다. [#15 T00](https://github.com/JDeun/servive-game-project/issues/15)의 T01~10과 [#17 CAT00](https://github.com/JDeun/servive-game-project/issues/17)은 열린 상태다. U93의 대표 상태·34행 맥락, U94의 전용/원래 용도 비용과 U95의 최소 재료·중단/회수 계약을 U96의 전체 카탈로그 선택 구조에 연결한다. U97은 그 미정의 해결 경로와 일곱 과제의 결과를 작성했다. 다음에는 장부에서 실제 선택에 필요한 수리·기능 회복 및 추가 전용/회수 과제를 선별해 구체화하고, 실제 유한 월드 초기량·상태 엔진·필요한 사양/호환·차량 연료 결합·권리·사람 검증을 이어간다. C00의 연구 종료 판정을 이 장부들의 완료나 U21 제품 기능 개발 동결 해제로 사용하지 않는다. 냉장고·배터리의 D25 기능 추상화와 D24 생산 제외, U87 조사 균형을 유지한다.

**이력 해석:** 아래 U96까지의 ‘남음/열림/다음 연구’는 해당 작성 시점의 기록이다. C00의 문헌·개념 종료 범위는 U92/연구73, 시설·차량·자산 연결은 U93/연구74, 전용/원래 용도 비용은 U94/연구75, 최소 분해 재료와 중단/회수는 U95/연구76을 따른다. 전체 카탈로그 행동 연결의 범위와 우선순위 정정은 U96/연구77, 미정 분류와 좁은 과제 결과의 후속은 U97/연구78을 따른다. 새 가설을 사용자 결정으로 승격하지 않는다.

**선행 연구 U91 (2026-12-01):** [지역별 회복·잔류/이주/귀환과 유한 장기 목표](docs/71-regional-recovery-relocation-and-finite-goals-study.md)를 보완했다. 강릉 가뭄의 단계가 다른 회복, 노토 지진 이후 주거 재건 의향, The Long Dark의 유한 목표·거점/기록 기능을 기존 연구와 대조했다. U91-RP01~06과 목표 U91-G01/U91-G02를 통해 같은 물량의 다른 서비스 시간창·거주 기능·이동 비용, 같은 최종 휴대 재고의 다른 완료 결과를 작성했다. U91 당시 세 연결 질문을 문서 대조 완료로 구분하고 C03 자연 획득/지역·계절, C05 대표 세계 조건, C07 실제 선택/반복 부담과 C08 전체 감사를 남겼다. 후속 문헌·개념 판정은 U92를 따른다. U87 조사 균형·D25 기능 추상화·U83/D24·U21 유지.

**선행 사용자 정정 U90 / D25 (2026-12-01):** 냉장고·배터리는 생존 선택에 필요한 기능·상태·호환군으로 추상화한다. [연구70](docs/70-functional-equipment-abstraction-and-improvised-protection-study.md)과 [기능 계약 초안](docs/research-data/catalogue-functional-abstraction-v0.1-2026-12-01.json)에 냉장 보관·전지·충전의 최소 차이와 책·골판지 상자·의복의 임시 방호 역할을 작성했다. 일상 물건의 전용은 기존 자산의 역할/상태 후보 H이며 실제 보호 성능이 확인됐다는 뜻은 아니다. U89 실물 표본은 참고 이력으로 보존하고, 미확인20개·공시 차이의 전부 해소를 기본 완료 조건에서 뺀다. D14 질량·D19 격자와 유한 자원, U83/D24·U21 유지.

**선행 연구 U89 (2026-12-01):** [대표 장비 사양·호환성 연구69](docs/69-catalogue-specification-profiles-and-compatibility-study.md)에서 헤드램프·텐트·접이식 자전거·냉장고 4종의 공시 사양을 [별도 프로필](docs/research-data/catalogue-specification-profiles-v0.1-2026-12-01.json)로 작성하고 [연구 DB v0.2](docs/research-data/catalogue-research-v0.2-2026-12-01.sqlite)를 생성했다. 프로필 주장55개(F35/V20), 신규 출처8개, 출처 간 수치 불일치1건을 보존한다. 기존 정의440개(아이템183/시설55/차량39 등)는 유지하며 프로필을 품목 수에 더하지 않는다. [무결성18개 검사](docs/research-data/catalogue-research-validation-v0.2-2026-12-01.json) 통과, 무프로필 경로의 U88 DB 재현과 단위 누락 입력 거부/기존 DB 보존도 확인했다. 실제 측정·국내 보급·현행 서비스 조건·건물 치수/상태와 실물 자산 계약은 [#17 CAT00](https://github.com/JDeun/servive-game-project/issues/17)에 남긴다. U87 조사 균형·U83/D24·U21 유지.

**선행 연구 U88 (2026-12-01):** [아이템·차량·시설 카탈로그와 한국 장비 연구](docs/68-catalogue-database-and-korean-equipment-study.md). 기존 후보 4종을 보존하면서 확장 JSON·출처/주장·범위 조정을 연결한 [연구용 SQLite DB](docs/research-data/catalogue-research-2026-12-01.sqlite)를 생성했다. 통합 연구 후보는 아이템183/기능군54, 시설55, 차량39/이동서비스8이다. 형태18/구역17과 분포12는 유지하며 전체440 정의 행은 실물 재고 수가 아니다. 원본4 Git blob 일치, 참조/출처/범위 등11개 검사 및 손상 원본 거부/기존 DB 보존을 확인했다. 실물 규격·호환·분포·가용성·권리는 [#17 CAT00](https://github.com/JDeun/servive-game-project/issues/17)에 남긴다. U87 돌봄 단독 조사 대기, U83/D24 범위와 U21 제품 기능 동결 유지.

**생산 범위 결정 U83 (2026-12-01):** [생존 중심 범위 정정](docs/64-ecology-seasonal-livelihoods-and-precrisis-life-study.md#u83--사용자-결정-생존-중심-범위-정정). 농업(재배·수확 운영)·어업(낚시 포함)·양식·축산(사육·번식·생산) 및 대규모 자급 생산/정착 경영을 게임의 구현·추가 연구 범위에서 제외한다. 자연물 채집·수렵만 지역/계절·유한 자원/접근·시간/실패에 따른 제한적 추상 행동 후보로 유지하며 도시형 생활권에는 기본적으로 이를 식량 공급원으로 부여하지 않는다. 기존 물자 탐색·회수/교역/지원, 식량 보관·보존/조리, 일반 생활물품의 수리·간단 제작과 거점 유지·이주는 보존한다. 상세 NPC 생산 시뮬레이션도 제외하는 적용안이며, 농어업/축산 시설은 기존 지리·과거 이력/유한 재고·작성된 공급 사건의 맥락으로만 남긴다. 무한 모드는 자동 채택하지 않으며 장기 생존을 무제한 자급 생산과 동일시하지 않는다. 기존 U82/U45 자료와 장부는 역사적 연구로 보존하고 현행 구현 요구로 취급하지 않는다. C03은 제한적 자연 획득/도시·비도시 차이와 유한 공급·환경 변화만 연구한다. U21 제품 기능 개발 동결 유지.

한국의 실제 지리를 토대로 한 가상 생활권에서, 생존가방과 불완전한 정보를 활용해 재난·전쟁·사회 시스템 붕괴 및 아포칼립스 상황의 민간인 생존과 정착을 판단하는 게임 기획.

## 프리프로덕션 연구 — 현재 작업 기준

**선행 개념 연구 U86 (2026-12-01):** [돌봄·생활 위생의 최소 표현 범위](docs/67-minimum-care-and-household-sanitation-scope-study.md). 국내 아동의 개별 물품/돌봄·동물 임시 보호/위탁, 수해폐기물 이송·하수 긴급복구와 UNICEF/UNEP 지침을 연결했다. C01은 과제별 지원 필요/시간창·실제 담당/인계와 개인별 적합성, C02는 고형폐기물 배치·위생 서비스·잔해의 공간 제약·회수 물품을 기존 계약으로 표현하는 최소 후보를 작성했다. 적합성·공간/시간·다음 보관지 용량·검사/수리의 네 수동 비교 P01~04를 포함한다. C01/C02의 국내 근거·최소 범위 하위 질문은 작성 완료이며 전체 종료는 대표 조건의 C08 연결 감사 후 검토한다. 실제 실행/사람·제품 범위 선택은 별도이며 U83/D24·U21 유지.

**선행 개념 연구 U85 (2026-12-01):** [국내 생활지원·계절별 서비스 접근과 위기 시작 상황](docs/66-domestic-support-seasonal-access-and-start-context-study.md). 국내 거주·기록 재확인/지원 조정, 폭염·한파 운영·이용, 경보 이후 일과 조정과 세탁 후 실제 반환 자료를 확인했다. U85-F01~F10의 근거 종류·읽은 범위와 네 수동 비교 묶음(SP01·DL02/03·DL04·DL05)을 구분한다. C04/C05의 특정 국내 근거 공백을 보완했고 C06 DL01~05의 개념 대조는 작성 완료로 기록해 기술·사람 검증으로 이관한다. 대표 지역/시나리오 연결과 C08 감사 전 C06 전체·C00는 열린 상태. U83/D24 제외 범위·무한 모드 미결정 및 U21 제품 기능 동결 유지.

**선행 개념 연구 U84 (2026-12-01):** [아동·동물 돌봄과 자원 갈등, 거처·지원 접근 및 복합 재난](docs/65-care-conflict-shelter-access-and-compound-disaster-study.md). 사용자의 추가 질문을 C01/C04/C05/C07에 연결해 배분·돌봄 시간·동행/수용·이용권/증빙·실제 지원의 충돌을 연구했다. 공개 현실 근거와 4작품 공식 설명, CF-P01~03 수동 비교 및 CF01~08 미실행 검증 후보를 구분한다. 보호/거절의 실제 비용과 동의·관계·책임을 보존하는 설계 후보이며 구체 배급·직접 조작·피해 표현은 미정. U83/D24 제외 범위·무한 모드 미결정, C00 잔여 연구와 U21 제품 기능 동결 유지.

**선행 개념 연구 U82(2026-12-01):** [생태·계절·장기 생계 및 재난 이전 일상생활](docs/64-ecology-seasonal-livelihoods-and-precrisis-life-study.md). 유한 자연 자원·회복, 계절별 생산과 수확 전 생활 공백, 지역 생계 상호의존, 가구의 일상/접근 자산과 경보·준비 기회를 분리한다. 공개 현실/공식 게임 소개 및 EL01~02/DL01 가상 수동 비교. 원작·실제 데이터·제품·사람 검증 미실행. [#16 C00](https://github.com/JDeun/servive-game-project/issues/16)의 C03/C06 보완, 전체 완료 아님.

**개념 연구 범위 정정 U81:** [연구 63](docs/63-concept-coverage-and-household-daily-life-study.md). U80의 개념 조사 완료 승인 해석을 철회하고 C01~08 잔여 공백/포화 감사를 추적한다. [#15 T00](https://github.com/JDeun/servive-game-project/issues/15)의 기술 연구는 별개로 유지한다. 기존 R01~12의 8/12 종료 이력과 제품 기능 개발 동결, 실제 검증/권리/승인 조건을 유지한다.

**선행 범위 보완 U65(2026-12-01):** [전쟁·사회 붕괴·아포칼립스 연구](docs/28-scenarios-events-and-long-term-world-study.md#u65--사용자-지적에-따른-전쟁사회-붕괴아포칼립스-범위-감사-및-보완-2026-12-01). 기존 SC01~04의 재난 편중을 보완하기 위해 #10을 다시 열었다. 전쟁 초기·장기·이후와 사회 시스템 붕괴·아포칼립스·포스트 아포칼립스의 초기 시나리오 후보 및 연구 완료 조건을 기록한다. 출시 범위 및 초자연/전투 구현 미확정. 제품 기능 개발 동결 유지.

**선행 연구 U43(2026-12-01):** [물품·식량·기술·정보의 상황별 가치 연구 46](docs/46-context-dependent-resource-value-study.md). 식량의 보관/부패와 준비 비용, LifeStraw 두 모델의 조건·한계, 의술·코딩의 과제별 지원 조건, 정보의 유효성과 실제 공유 후속을 연구했다. 사용·교환·주관 기대·미래 선택 가치를 구분하고 S203~S213의 자료 항목/묶음을 추가했다. 비교 질문은 미실행 계획이며 가격·부패·기술 수치를 확정하지 않는다. 문서30의 남은 D16 표현도 U36에 맞췄다.

**선행 연구 U42(2026-12-01):** [첫 범위·플랫폼·콘텐츠 생산 연구 45](docs/45-first-scope-platform-and-production-study.md)와 [재난 서비스 연구 22 v0.3](docs/22-disaster-services-and-community-study.md)를 보완했다. 역할·한정 원정·기기/배포/구현 도구·저장/오프라인·제작 단위를 비교하고, 의료·위생·산불·도로·외부 구호의 공식 근거를 추가했다. 열린 연구 이슈의 완료 조건을 근거와 대조하여 자료/문서 완료와 실제 사람·기기·제작 검증을 구분한다. 범위안은 가설이며 최종 플랫폼·일정·예산·개발 재개를 확정하지 않는다.

**선행 연구 U41(2026-12-01):** [정보 혼선·왜곡·전달 오류 보완 — 연구 44 v0.2](docs/44-communications-radio-and-rumor-study.md). 알아챈 끊김과 미검출 오해·전언 변형을 구분하고, 원문/기억/해석·조건 소실·순환 전달·늦은 옛 공지·정정의 실제 도달을 연구했다. 새 출처 S189~S191과 작성 카드 COM05~07을 추가했다. 기존 COM01~04·EX01·제품 계약을 보존하며 사람 관찰·새 제품/자동화 시험은 아니다.

**선행 연구 U40(2026-12-01):** [라디오·통신·소문과 정보 획득 연구 44](docs/44-communications-radio-and-rumor-study.md). 매체별 특징·장단점과 획득 조건, 원출처·지연·부분 수신·응답·공유 후속을 연구했다. COM01~04는 독립 작성 카드이며 전체 원정·제품·사람 관찰·새 자동화 시험이 아니다. EX01과 기존 검증 기록을 보존하고 제품 기능 개발 동결을 유지한다.

**선행 연구 U39(2026-12-01):** [EX01 필요 물품 원정 규칙서 42](docs/42-first-expedition-paper-protocol.md)와 [관찰 패킷 43](docs/43-first-expedition-observation-packet.md). 준비·이동·현장 선택부터 전달·빈손·피해·관찰 마감까지 정의된 행동 범위의 종이 사례를 연결했다. [입력](docs/research-data/ex01-paper-case-2026-12-01.json)·[연구용 판정 참조](docs/research-data/ex01-paper-referee.mjs)·[문서 검증 기록](docs/research-data/ex01-paper-verification-2026-12-01.json)은 사람 데이터나 제품 엔진 검증이 아니다. 실제 참가자 0명이며 R12 전체 완료·개발 재개를 뜻하지 않는다.

**선행 연구 U37:** [U37 약탈·협박·배신과 생존이 남기는 대가](docs/41-coercion-betrayal-and-cost-of-survival-study.md). 주인공과 NPC 모두 가해·피해의 주체가 될 수 있고, 이동·현장·귀환에서 사고·공격·부상·사망이 발생하는 방향을 구체화했다. 생존 결과와 가한 피해·깬 약속·관계·인간성의 변화를 구분한다. [시설·경제·원정 연구 40](docs/40-facility-economy-and-need-driven-expeditions-study.md)과 기존 사회·헌장·서사 연구를 연결하며, 구체 전투·도덕 수치·사건 확률·사람 관찰은 미실행이다.

[R00 #2](https://github.com/JDeun/servive-game-project/issues/2) 및 12개 조사 이슈 · [종합 감사·재개 게이트](docs/19-preproduction-audit.md) · [핵심 7작품 1차 참고 연구](docs/20-reference-game-study.md) · [인접 6작품·시장·포지셔닝 연구](docs/34-competition-market-and-positioning-study.md). 기존 문서와 코드 보존. 신규 제품 기능 개발은 R00 검토 전 재개하지 않는다. 아래의 이전 개발 계획은 역사적 기록으로 읽는다.

## 현재 상태

- 문서 버전: **논의 기준선 v0.7 + 상세 게임 규칙 v0.1(실험용)**
- 갱신일: **2026-12-02, Asia/Seoul**
- 초기 플레이 방향: **싱글플레이 우선**
- 시간 진행 선호: **실시간보다 턴제 우선 검토**, 상세 규칙 v0.1에서는 행동별 소요시간을 실험 계약으로 적용
- 진행 단계: **프리프로덕션 조사·기획 보완 / 신규 제품 기능 개발 동결**. 기존 Core v0.3과 연결 플레이 시제품 v0.1을 설계 검증 도구로 보존.
- U39 관찰 준비: EX01 규칙·진행자 자료·빈 기록 양식 작성. 실제 사람 관찰은 미실행이며 연구용 판정 코드만 추가했다. 제품 코드·기존 설정·검증 기록과 기능 개발 동결은 유지한다.
- 기존 기술 검증: Core 216개 기록, PR #1의 [CI](https://github.com/JDeun/servive-game-project/actions/runs/46367786673)에서 Node 249개 + 모바일 Chromium 12개 통과. 이번 감사에서는 재실행하지 않았다. 사람의 플레이·실기기·실제 지도·재미·교육·시장 검증 미완료.

이 문서는 현재 대화에서 나온 구상을 보존하기 위한 기준선이다. 완성된 게임 기획서나 구현 사양의 동결을 의미하지 않는다. 사용자가 제시한 방향, 검토 중인 선택지, 검토자의 제안, 미결정 사항을 구분한다. 예시 수치는 확정된 밸런스가 아니다.

## 핵심 구상

- 실제 한국의 지리와 대피시설·마트·편의점·약국·철도역 등을 게임 배경에 활용한다.
- 시작 물품마다 무게와 가격을 두고, 배낭 최대 중량과 구매 한도 안에서 생존가방을 구성한다.
- 가방은 크기가 다른 물품을 배치하는 격자 인벤토리로 구성한다. 물품의 크기와 배치가 실제 적재 가능 여부를 결정한다.
- 시작 준비의 구매·예산은 유지한다. U36에 따라 재난 진행 중에도 상대·재고·접근·지급수단 등의 조건이 맞으면 화폐 거래나 물물교환을 할 수 있는 방향으로 D16을 갱신한다. 수집·약탈·배급·지원과 구분해 연구하며, 준비 P와 작중 화폐는 자동 전환하지 않는다. 현재 시제품의 구매 제한은 기존 실험 계약으로 보존한다.
- 허용 중량 안에서도 휴대 무게에 따른 이동과 피로의 부담을 고려한다.
- 집이나 거점에 남을지, 다른 장소로 이동할지 상황에 따라 판단한다.
- 생존을 상위 목표로 두며, 같은 상황에서도 여러 목표·계획·경로를 허용한다.
- 시간 경과에 따라 건물·경로·물자·기관의 기능이 변할 수 있다.
- 주인공과 다른 인물 모두 약탈·협박·배신을 하거나 당할 수 있으며, 원정 중 사고·공격·다툼으로 물자를 잃고 부상·사망할 수도 있다. 생존과 남긴 피해·관계·인간성의 변화를 함께 다루되 구체 수치와 사건 판정은 연구한다.
- 지역·날짜·계절·날씨에 따라 같은 재난에서도 준비와 계획이 달라질 수 있다.
- 정부·구호 체계의 기능 상실과 부정확하거나 오래된 정보를 시나리오에 포함할 수 있다.
- 다회차 포인트, 포인트 상한, 무작위 후보 물품과 재추첨을 검토한다.
- 현재 GPS 위치로 시작하고 현실에서 방문한 생활권을 먼저 공개하며 나머지는 전장의 안개로 표현하는 U14의 방향을 검토한다. U35는 위치 기반 요소와 위치에 종속되지 않는 플레이를 함께 연구하라는 추가 요청이다. 현실 방문·게임 탐색·재난 상태를 구분하며, GPS 없이 완결되는 본편과 선택적 생활권 활용은 이번 연구의 우선 권고다. 상세 공개·보상·권한 규칙은 미정이다.

준비와 자원 관리에는 **60 Seconds!**, 정보를 대조하는 판단에는 **Papers, Please**, 환경·위협·생존 상태와 물자 탐색의 관계에는 **The Long Dark**를 사용자 제안 참고작으로 둔다. The Long Dark에서 외부 위협이 판단을 바꾸는 역할은 이 게임의 폭격·포격·화재·건물 붕괴 등으로 적용한다. 참고작의 사실과 적용 범위는 [자료 출처](docs/05-sources-and-data.md)에서 구분한다.

U17·U18은 **This War of Mine**과 **Frostpunk**를 민간인 생존의 비극, 선택의 장단기 대가, 정서·서사 및 시나리오/무한 생존 구조의 참고작으로 추가한다. 11 bit studios의 도시 운영·법률·전투·제작·거래 시스템을 그대로 도입하지 않는다. 실제 선택과 구현 범위는 [정서·서사·연출](docs/12-narrative-tone.md)과 [시나리오·무한 생존 모드](docs/14-game-modes.md)에서 구분한다.

v0.5는 실시간보다 턴제를 선호한다는 사용자 입력을 반영했다. 고정 시간 턴·행동별 소요시간·행동력 방식의 비교와 행동 도중 사건 처리안을 추가했다. 행동별 소요시간으로 진행하는 방식은 검토자의 권고안이며, 턴 길이·중단·저장과 회차 종료의 세부 규칙은 미정이다.

v0.6은 U12의 디아블로식 격자 인벤토리 선택을 반영했다. 시작 준비에는 예산·중량·공간 제약을 적용하고, 재난 중 획득에는 중량과 배치 조건을 적용한다. 같은 물품·잔량의 재배치는 총중량을 바꾸지 않으며, 추가 물품을 넣을 수 있는 빈 공간의 형태를 바꾼다. 격자 크기·회전·중첩·자동정리·현장 정리 시간은 별도 검토한다. 구체 참고 자료는 [Diablo II 공식 매뉴얼의 인벤토리 설명](docs/05-sources-and-data.md#s14)이다.

v0.7은 U14의 GPS·생활권 전장의 안개와 U15의 기획자 관점 공백 감사 요청을 반영한다. 세부 권한·공간 해상도·기록·교통 수단과 데이터 연결 범위는 미정이다. 기존 가상 시나리오의 산술 검증은 유지하고, 동일 규칙 위에서 지식 범위만 달리한 탐색 비교와 제한된 실제 지도 실험을 추가한다.

## 문서 안내

| 문서 | 내용 |
| --- | --- |
| [내용물·구성품 회수와 행동 후 기능·공간](docs/78-action-outcomes-contents-and-space-study.md) | U97: 미정31규칙 분류,7과제·8문서 사례, 원형 파괴·잔류 위치·목적별 공간 사용의 구별 |
| [카탈로그 전체 행동 연결](docs/77-catalogue-wide-action-coverage-study.md) | U96: 전체 정의의 대상/맥락 분류, 기능군 상속·예외와259대상×12개 선택 축, 미확정·위임 경계 |
| [분해 재료와 중단된 행동](docs/76-salvage-materials-and-interrupted-action-study.md) | U95: 최소 재료 후보, 준비 취소·중단·재개·회수, 물질계열별 보존과 보충 연구 DB |
| [물품 전용과 원래 용도의 기회비용](docs/75-item-repurposing-and-opportunity-cost-study.md) | U94: 주분류/행동 구분, 같은 물건의 역할·소모/변형과 손실, U94-RP01~05 및 전용 계약 H |
| [시설·차량 상태와 카탈로그 연결](docs/74-facility-vehicle-state-and-catalogue-binding-study.md) | U93: OP01~06, 최소 자산·상태 H 계약, currentCore 읽기 대조와 34시설 맥락·DB v0.3 |
| [대표 상황 연결·개념 연구 종료 감사](docs/73-concept-coverage-and-research-closure-audit.md) | U92: 대표 판단축 U92-CV01~06, C04 시간 조정, C01~08의 문헌·개념 종료 판정과 R/T/CAT 이관 |
| [유한 자연자원·계절별 제한적 획득](docs/72-finite-natural-resources-and-seasonal-acquisition-study.md) | U92: 국내 생태/접근 근거·공식 게임 참고, 계절/유한량/관측/접근/취득의 구별과 U92-N01~06 |
| [지역별 회복·거처 선택과 유한 목표](docs/71-regional-recovery-relocation-and-finite-goals-study.md) | U91: 국내/해외 회복 근거, U91-RP01~06, U91-G01/U91-G02 및 U92 후속 감사 연결 |
| [콘셉트 기준선](docs/01-concept-baseline.md) | 기획 의도, 핵심 경험, 논의의 발전 과정, 범위 |
| [시스템 구상](docs/02-systems-design.md) | 가방·자원·시간·장소·정보·기관·NPC·반복 플레이의 연결 |
| [결정 사항과 설계 공백](docs/03-decisions-and-open-questions.md) | 사용자 방향과 제안의 구분, 예시 수치, 우선 결정할 질문 |
| [프로토타입과 검증 계획](docs/04-prototype-validation.md) | 작은 한 판으로 검증할 가설, 반례, 관찰 방법 |
| [자료 출처와 데이터 검토](docs/05-sources-and-data.md) | 참고 게임, 생존 정보의 적용 범위, 공공데이터와 기상 자료의 한계 |
| [화면·아이템·미술 방향](docs/06-experience-ui-and-art-direction.md) | 화면 흐름, 가방·정보 인터페이스, 물품 후보, 미술 비교와 첫 제작 범위 |
| [첫 실행부터 엔딩까지의 시나리오](docs/07-first-run-scenario.md) | 60초! 중심의 전체 흐름 권고, 시작·준비·플레이·두 생존 경로·엔딩·복기, 시간·중량·격자 계산 |
| [생활권 탐색 지도](docs/08-life-space-exploration.md) | GPS 시작·방문 지식·안개·탐색·실제 지도·권한·개인정보·검증 |
| [게임 기획 감사](docs/09-game-design-audit.md) | 핵심 재미·생존·행동·콘텐츠·밸런스·경제·UX·제품 공백과 검증 게이트 |
| [상세 게임 규칙 v0.1](docs/10-game-mechanics.md) | 상태·행동·시간·무게·격자·재고·지식·사건·종료·저장 계약과 임시 수치 |
| [규칙 계산 검증 v0.1](docs/11-mechanics-validation.md) | 기존 두 경로, 계획 변경, 중단·실패·최소 준비·지원 중단의 계산 결과 및 한계 |
| [정서·서사·연출 방향](docs/12-narrative-tone.md) | This War of Mine·Frostpunk 참고, 상실·연대·선택의 무게, 미술·음향·엔딩 |
| [Simulation Core v0.1](docs/13-simulation-core.md) | 데이터 기반 상태 전이·명령·관측 투영·저장과 회귀 검증 |
| [시나리오·무한 생존 모드](docs/14-game-modes.md) | 종료 정책과 모드별 플레이 목적, 공통 엔진 및 장기 생존 검증 조건 |
| [Core v0.2 경계 보강](docs/15-core-hardening.md) | 시설 중단·정보 공개·경로 재관측·저장 호환성과 실제 Node 실행 결과 |
| [종료 정책 v0.1](docs/16-termination-policies.md) | 기간 생존·선택적 대피, 기회를 놓쳐도 계속 생존하는 계약과 세 가지 실행 예시 |
| [감도 실험 v0.1](docs/17-sensitivity-experiments.md) | 가방 4종·경로·기간·배급·난방 96조합 결과, 방법 검증 및 해석 한계 |
| [첫 필요 물품 원정 규칙서](docs/42-first-expedition-paper-protocol.md) | EX01의 한정된 행동·상태·관측·전달/마감 판정과 문서 논리 검토 |
| [첫 원정 관찰 패킷](docs/43-first-expedition-observation-packet.md) | 기존 카드 구간을 대체하는 진행·분리 공개·빈 기록 양식 및 R12 환류. 사람 관찰 미실행 |
| [라디오·통신·소문과 정보 획득 연구](docs/44-communications-radio-and-rumor-study.md) | 매체 조건·응답·공유·미검출 왜곡·순환 전달·정정 도달과 독립 작성 정보 카드 COM01~07 |

U16의 상세 규칙 설계 요청을 반영했다. 기존 콘셉트 기준선은 유지하며 [규칙 v0.1](docs/10-game-mechanics.md)을 최초 실행 가능한 모델의 검토 계약으로 둔다. 1분 단위 정수 상태 변화·연속 중량 기반 이동·소비·환경·재고·엔딩의 계산을 검증했다. [참조 스크립트](experiments/mechanics-v0.1.mjs) 및 [결과 JSON](experiments/mechanics-v0.1-results.json)을 별도 보존한다. 제품 엔진, 실제 지도, 전체 행동/정보 계약 및 밸런스까지 검증된 것은 아니다.

U17 후속 구현: [Core](src/simulation/core.mjs), [시나리오 데이터](scenarios/winter-demo.json), [회귀 테스트](tests/core-v0.1.mjs), [결과](experiments/core-v0.1-results.json). 이전 계산 참조는 비교 기준으로 보존한다. U18의 두 모드는 참고 및 설계 제안이며 무한 모드가 구현된 것이 아니다.

## 코어 실행과 검증

의존 패키지 설치 없이 Node에서 실행한다. 현재 검증 환경은 Node v24.22.3이다.

```sh
npm test
# 세부 결과 JSON 갱신
npm test -- --write-report
# npm 없이 동일 검사 실행
node tests/run.mjs
# 선택적 대피와 다른 생존 계획의 실행 예시
npm run demo:ending
# 96개 조건 조합 재실행 및 기록
npm run experiment:sensitivity
```

U19 후속: 시설 이용 중단, 접근 불가 시설의 재고 비공개, 현장 상태와 보고 수신의 분리, 경로 재관측, 설정 결합 저장을 구현했다. [변경 계약](docs/15-core-hardening.md)과 [157개 검증 기록](experiments/core-v0.2-results.json)을 함께 읽는다. `core-save-v0.2`는 이전 저장을 자동 이전하지 않으며 새 회차가 필요하다. UI에는 원본 상태/저장 대신 `view`를 전달한다.

U20 후속: [종료 정책](src/simulation/termination.mjs)을 분리하고 선택적 대피를 추가했다. 같은 시작에서 대피 완료, 집 잔류, 대피 기회를 놓친 뒤 잔류가 각각 생존 결과로 끝나는 [예시](experiments/termination-demo-results.json)를 확인했다. 기존 v0.2 기간 시나리오 저장은 같은 설정이면 v0.3에서도 복원한다. [현재 216개 검증 기록](experiments/core-v0.3-results.json)과 [96개 감도 실험](experiments/sensitivity-v0.1-results.json)을 보존한다. 24/72/168시간에 생존한 조합은 32/21/6개(각 32개 중)이며, 이는 고정 행동 방식의 결과 수이고 생존 확률이 아니다.

## 다음 설계에서 먼저 정할 내용

**현재는 연구 게이트가 우선이다.** 아래의 이전 권고는 역사적 계획이며 신규 기능 착수 조건이 아니다.

2026-11-30 진행 상황: U13에 따라 첫 실행부터 엔딩까지의 시나리오 초안을 작성했다. 가상 겨울 지역의 같은 시작에서 집을 거점으로 삼는 경로와 지원 거점으로 이동하는 경로를 비교하며, 두 기록의 시간·물품·격자 계산을 확인했다. 다음은 연결된 화면에서 조작과 판단을 시험하는 단계다. 전체 생리·행동 판정과 밸런스, 다회차 경제, 실제 지도·날씨·GPS 연결은 아직 검증하지 않았다. 아래 항목의 적용 시점과 완료 기준은 [설계 공백 기록](docs/03-decisions-and-open-questions.md)에 정리했다.

1. 플레이어가 조작하는 대상, 누구의 생존을 판정할지, 한 판의 시작·종료·실패 조건.
2. 턴제의 세부 시간 체계, 보유 정보 열람과 새 정보 획득의 구분, 행동 도중 사건·중단·저장의 처리.
3. 현재 위치 스냅샷·생활권 공개·게임 내 탐색, 신규/권한 거부 시 시작, 실제 경로 그래프.
4. 최소 관리 자원, 물품별 가격·무게·점유 모양과 한도 수치, 가방 격자·재배치, 휴대량·시간·소모량의 관계.
5. 플레이어가 얻을 수 있는 정보와 정보가 틀렸을 때의 판단·복기 기준.
6. 누적 포인트, 회차 준비 예산, 해금, 재추첨, 재시작의 관계.
7. 재난 중 수집·약탈·배급의 가용 조건, 시간·자원 비용, 재공급과 획득 후 휴대량 처리.
8. 작성한 첫 시나리오의 서로 다른 생존 계획을 화면에서 비교하고, 임의 행동·상태 변화·중단의 규칙을 보완한다.
9. 첫 시나리오에 맞춘 연결 화면과 물품 기능표를 구체화하고, 같은 내용의 도트·일러스트 표현을 비교한다.

첫 시나리오에는 시작 상태표, 최소 물품표, 작성된 행동의 비용, 사건·정보표, 서로 다른 생존 계획의 진행 기록을 담았다. 모든 자유 행동·중단·신체 상태의 결과를 정의한 완성 사양은 아니다. 임시 실험 규칙과 제품의 최종 결정을 구분한다. 연결 화면 실험을 시작하기 위해 출시 플랫폼·엔진·전국 데이터 연결을 먼저 완성할 필요는 없다.

U11·U13에 따라 화면·인터페이스·아이템·스타일을 구체화한다. 최신 우선 권고안 P20은 **60 Seconds!를 전체 흐름의 기준으로 삼고 현재 장소·사건을 주 화면으로 두는 구성**이다. 지도·가방·정보 기록은 필요할 때 연다. 이전 지도 중심 구성은 비교안으로 남긴다. 기능을 구별하기 쉬운 아이템 삽화와 절제된 반실사 장소·사건 일러스트, 모바일 세로 배치는 여전히 검토자의 비교안이다. 미술·플랫폼·화면 방향이나 시나리오의 임시 수치가 사용자 확정 사항으로 바뀐 것은 아니다.

U12로 가방의 격자 배치는 실제 공간 제약으로 채택했다. 단순 목록·카드만으로 시작하자는 기존 권고를 갱신하며, 선택한 물품과 최종 배치·휴대량을 함께 비교하는 화면을 설계한다.

**최신 권고:** 상세 규칙 v0.1의 계산 결과를 바탕으로 범용 행동 전이·정보 누출 방지·위험과 중단·저장 불변식을 구현하고 첫 연결 화면(V0→V1)을 시험한다. 특히 40P 최소 준비·집 잔류도 24시간 생존하는 결과를 반례 후보로 보존해 종료 시점·위험·후속 상태·대기의 가치를 검증한다. 이후 동일 규칙으로 안개 비교와 제한된 실제 지도 검증. 전국·상시 추적·차량·다중 보관은 후속 선택이다.

U20 최신 후속: 기간·선택적 대피 정책과 감도 실험을 구현했다. 다음은 보온을 사용할 수 있는 장소의 의미, 난방/배급 변화 관측 후 재계획, 정보·도구의 가치를 비교하고 작은 연결 화면을 만드는 단계다. 고정 경로·공개 일정·무제한 휴식의 실험 한계를 최적 플레이로 해석하지 않는다. 미확인 지리 탐색·이동 중 여러 대응·범용 행동 재개·장기 세계 변화·무한 모드는 남아 있다.

## 문서의 해석 원칙

- 현실에서 가져온 위치·시설·기상 자료와 게임이 만든 피해·재고·기관 상태를 구분한다.
- U07의 재난 중 구매 제한은 당시 기획과 현재 시제품의 실험 계약이다. 최신 U36 연구는 조건부 현장 거래·교환을 포함한다. 어느 쪽도 현실 재난의 상거래가 한꺼번에 사라진다는 사실 주장으로 사용하지 않는다.
- 333법칙은 검토 대상인 생존 기억법이며, 정확한 사망 시각이나 개인의 안전시간으로 검증된 게임 규칙이 아니다.
- 가상 생존 결과를 실제 사람의 생존 확률이나 실제 지역의 안전 예측으로 해석하지 않는다.
- 교육 효과와 재미는 아직 가설이다. 자료 조사나 문서 작성만으로 검증된 것으로 기록하지 않는다.
- 새 결정은 [결정 기록](docs/03-decisions-and-open-questions.md)에 근거와 상태를 남긴다. 기존 제안을 사용자 확정 사항으로 소급해서 바꾸지 않는다.

저장소 표기는 기존 이름인 servive-game-project를 유지한다. 1차 출시 대상은 Windows·macOS 데스크톱으로 확정했다(2026-12-06). 제품명, 게임 엔진, 배포 경로와 수익모델은 미정이다.

## 연결 플레이 시제품 v0.1

[시제품 설계·실행 안내](docs/18-playable-prototype.md). 기존 Core v0.3을 사용하여 한국어 브라우저 UI에서 준비·격자 배치·행동·지도·정보·수납·저장·엔딩을 연결한다. `npm run play` 후 http://127.0.0.1:4173/ 접속. `npm run test:prototype` 및 `npm test`에 통합 검사를 추가했다. 첫 PR CI에서 기존 216개와 신규 33개, 총 249개 Node 검사가 통과했다. 최종 PR CI에서 모바일 Chromium 12개까지 통과했고 PR #1을 병합했다. 사람의 플레이 관찰과 자동 검증을 구분한다. 기존 216개 검사 기록은 변경하지 않는다.

### 추가 프리프로덕션 연구

[생존주의·단기/장기 생존·거점 및 수면 연구](docs/21-survivalism-duration-and-shelter-study.md) — R04/R05/R06/R08에 연결한다. 나무위키 원문 접근 제한과 대체 공개자료의 적용 한계, 사용자 제안과 검증 가설을 구분한다. 기능 개발 동결 유지.

[R04 국내 사례·서비스 연쇄 장애/복구 연구 v0.2](docs/22-disaster-services-and-community-study.md) — 국내 재난/생활 인프라 사례 6종, 폭염 대응 정책, 장기 도시 분쟁·사회행동 문헌, 서비스 상태 전이·예외 매트릭스·가상 시나리오 카드 4개. 연구 #6 진행 중. 제품 코드 변경 없음.

[R05 캐릭터·생존 과학·환경·아이템 연구](docs/23-survival-character-and-items-study.md) — 공식/학술 근거, 현재 가방 최대 중량 제약의 정적 상계(준비 6150g, 현장 7850g), 보온 중첩 반례, 상태/품목/보관 가설과 비교 계획. #7 진행 중. 기존 수치·제품 코드 보존.

[정신 상태·판단 경험·적응형 연출 연구 v0.1](docs/24-psychological-state-and-adaptive-presentation.md) — U25의 정신 상태에 따른 선택지/시간 압박, 장기 요인·관계·수면과 음악/음향/문구 변화. 급성 스트레스·인지 부담·정서·지원의 구분, Frostpunk 원작 자료와 2차 관찰, 접근성·정보 투영·후속 비교. 연구/제안이며 기능 개발 동결 유지.

[R06 NPC·사회·정보·윤리적 선택 연구 v0.1](docs/25-social-agents-and-information-study.md) — 재난 사회행동·사회적 자본·구호 원칙·위험소통 근거, 행위자/관계/소유·합의·한 세계 시계·정보 원천, 5개 가상 선택 카드와 12개 예시 논리 검사. #8 진행 중. 제품 코드·기존 규칙 동결 유지.

[동행자 자율성·갈등·상실 보완](docs/26-companion-conflict-and-loss.md) 및 [R07 지도·GPS·생활권·데이터 권리](docs/27-location-data-and-exploration-study.md) — U27, 관계/자원·죄책감과 추가 카드, 공급자 권리·기상·위치권한·합성 투영의 10개 축약 논리 확인. #8/#9 진행 중. 코드 동결 유지.

[R08 시나리오·사건·장기 세계·모드 연구 v0.1](docs/28-scenarios-events-and-long-term-world-study.md) — 4개 가상 시나리오 카드, 사건 인과/공통 시간/관측 계약, 작성·조건부·장기 사건 공급 비교, 30/90주기 축약 자원 장부 및 25개 예시 논리 검사. #10 진행 중, 제품 기능 개발 동결 유지.

[R09 회차 경제·해금·난이도·재플레이 연구 v0.1](docs/29-progression-economy-and-replay-study.md) — 누적 성장/준비 예산/회차 자원 분리 후보, 해금 후보 희석/실패 보상 우회, 실제 8종의 6,675개 수량 벡터 정적 열거와 6,556개 배치 가능, 98개 면적 이내 실패, 19개 축약 검사 및 후속 비교. #11 진행 중, 기존 코드/수치 동결 유지.

[인물의 생활 배경·가방 종류 연구 v0.1](docs/30-character-background-and-container-study.md), [R10 UX·온보딩·플레이 관찰 연구 v0.1](docs/31-ux-onboarding-and-playtest-study.md) — U30 직업·나이·성별과 개인 필요/생활권, 가방 물성/사회적 인식 및 9개 정적 가상 배치 비교, 현 시제품 소스 감사·화면 후보·10개 관찰 과제. 사람의 관찰/실기기·최종 사양은 미완료. 개발 동결 유지.

[U31 캐릭터 상태·동적 휴대 부담](docs/32-condition-dependent-load-study.md), [R11 아트·사운드·서사·적응형 표현](docs/33-art-audio-and-narrative-direction-study.md) — 가방의 물리 한도와 개인의 부담 분리, 9개 가상 계산 및 13개 축약 논리 검사, 스타일/한국 생활공간·자산 레이어·음향·서사 비교 브리프. 제품 계수/코드/개발 동결 유지. 실제 시안·음원/사용자 관찰 미실행.

[R03 인접 경쟁작·시장·제품 포지셔닝 연구 v0.1](docs/34-competition-market-and-positioning-study.md) — U32, 인접 6작품의 공식 자료·판본/플랫폼, 한국 Steam 가격 6건 동일 조건 조회, 공개 리뷰 24요청/36반환/30고유 사례의 목적 표본 분석. [가격 기록](docs/research-data/r03-store-prices-2026-11-30.json) · [리뷰 사례](docs/research-data/r03-review-cases-2026-11-30.md) · [표본 메타데이터](docs/research-data/r03-reviews-2026-11-30.json). 타깃/한 문장 설명과 R01/R10/R12 전달 과제, 7사례 의역 대조·별도 수치/필터 감사 포함. 수요·판매량·실제 사람 플레이 검증은 미완료. #5 열린 상태, 제품 기능 개발 동결 유지.

[R01 디자인 헌장·대상 이용자·성공 기준 v0.1](docs/35-design-charter-and-success-criteria.md) · [관찰 과제·결정 카드·기록 양식 v0.1](docs/36-charter-playtest-protocol.md) — U33, 기존 R02~R11을 중심 경험·역할 A/B/C·다섯 기둥·생존/관계/계획의 결과·시간/정서·7개 관찰 기준으로 연결했다. 주인공 한 명과 자율 동행을 우선 비교하되 사용자 확정으로 기록하지 않는다. 기존 UI 과제와 RC01~04 종이 카드를 분리한 5~8명 형성평가 계획이며 실제 참가자 결과는 없다. S124~S126의 설계·동기·학습 근거와 적용 한계 포함. 다음 연구는 R12 첫 제품 범위·플랫폼·콘텐츠 제작량·검증 순서. #3/#12/#14 및 R00 열린 상태, 제품 코드·기존 수치·개발 동결 유지.

[R02·R07 Pokémon GO와 공간 플레이 연구 v0.1](docs/39-pokemon-go-and-hybrid-spatial-play-study.md) — U35, 공식 기능과 적용 가설을 분리하고 도로 연결·건물 템플릿·현재 상태·관측·가상 이동을 기존 다섯 레이어에 연결했다. 같은 6kg 짐의 낮은/높은 피로 조건, 알려진 차단, 뒤늦은 차단 관측의 가상 카드 및 산술을 보존한다. 직접 게임 플레이·실제 지도/GPS·사람 관찰은 미실행. 선행 R12 37·38 초안은 이 연구 기준 main에 미포함이며 발행/승인 완료로 취급하지 않는다. 문서 번호를 보존하고 이번 39 연구를 독립 작성했다. R02/R07/R12/R00와 제품 기능 개발 동결 유지.

[U36 시설의 변화·조건부 경제·필요에서 시작되는 원정 연구 v0.1](docs/40-facility-economy-and-need-driven-expeditions-study.md) — 물리적 피해·운영·품목별 재고·공급·소유/관리·접근·거래·현장 필요를 분리하고 관측 시각/범위를 연결했다. D16을 최신 입력에 맞게 갱신하고 준비 P·작중 화폐·물물교환을 구분한다. 가상 FE01은 오래된 재고 보고와 필요 발생 전 소실 사건, 35분 이동+10분 수색의 빈손 결과를 설명하는 인과 예시다. 완전한 참가자 카드·임상·시장 확률·새 엔진 검증이 아니다. S167~S171, R06/R08/R09/R00로 연결하며 기존 코드·계수·실험 기록과 제품 기능 개발 동결을 유지한다.

[U37 약탈·협박·배신과 생존이 남기는 대가 연구 v0.1](docs/41-coercion-betrayal-and-cost-of-survival-study.md) — 2026-12-01. Frostpunk 원작의 공식 공지·개발자 인터뷰와 The Little Ones 개발자 글 S172~S174를 확인했다. 주인공/NPC의 가해·피해, 강압 인계와 자발적 동의의 차이, 배신과 불가피한 미이행, 이동 중 사건·치명적 실패·동일 시간/재고/관측, 생존과 피해/인간성의 분리를 4개 작성 사례로 연결했다. 25에 남아 있던 U36 이전 D16 문구도 바로잡았다. 사례는 전체 분기·실행 결과가 아니며 전투·관계·도덕 수치의 구현·사람 관찰은 남아 있다. 제품 기능 개발 동결 유지.

### U44 — 식량 부패·도구·호신과 집단 질서

[연구 47](docs/47-food-decay-tools-and-faction-governance-study.md): 더 롱 다크의 과거 부패·조리·보존·재공급과 폴아웃의 세력·내부 갈등 사례. 물품 기능/상태·공적 규칙/서비스·사적 통제·집단의 신념/행위/관측을 분리한다. 작성 사례와 실제 검증을 구분하며 기능 개발 동결을 유지한다.

### U45 — 장기 생존의 생산·유지보수·기술 전승

[연구 48](docs/48-long-term-production-maintenance-and-skill-transmission-study.md): 수확 전 생활 유지, 생산/작업/검수·가동/수령, 기술 교육/검증·노동 분담·공동체 회복. 독립 가상 장부 19개 단언, 실제 제품·사람 검증 아님. 개발 동결 유지.

### U46 — 아이템 종류·기능적 추상화·구현 범위

[연구 49](docs/49-item-taxonomy-and-abstraction-study.md) · [후보 카탈로그](docs/research-data/item-catalogue-candidates-2026-12-01.json): 12개 대분류/41개 기능군/89개 명시 변형의 연구 후보와 20개 첫 종이 비교 후보. 브랜드/표현·물리 규격·상태·사회 맥락을 분리한다. 독립 20개 단언이며 제품 구현/실물/사람 검증 아님. 동결 유지.

### U47 — 물품 분포·의료/생활 카탈로그 확장

[연구 50](docs/50-item-distribution-medical-and-supply-study.md) · [후보 카탈로그 v0.2](docs/research-data/item-catalogue-candidates-v0.2-2026-12-01.json) · [시설 후보](docs/research-data/facility-distribution-candidates-2026-12-01.json). 12개 대분류/51개 기능군/159개 변형 후보(+70), 기존 89 ID 및 probe 20 유지. 의료/위생 6→50, 새 항목 later, 의료 비교 10개 별도. 12개 시설 후보 및 독립 27개 단언은 제품/사람 검증 아님. 기존 개발 동결 유지.

### U48 — 거점·이동수단·정착과 이주

[연구 51](docs/51-shelter-mobility-and-relocation-study.md) · [독립 비교 결과](docs/research-data/shelter-mobility-relocation-verification-2026-12-01.json): 공간/서비스·사용권, 인원/화물/하중·에너지/경로, 이동/수용·남은 물품/관계의 지속. 가상 24개 단언 통과; 제품·실물·사람 검증 아님. 기존 카탈로그 159/20 probe와 개발 동결 유지.

### U49 — 세계 시간·기상·수면 및 민간 필드 물품

[연구 52](docs/52-world-time-weather-sleep-and-field-supplies-study.md) · [카탈로그 v0.3](docs/research-data/item-catalogue-candidates-v0.3-2026-12-01.json). 카탈로그 v0.3 167개(+8), 기존 159개 및 probe 20 보존. CLK01~03 독립 20개 단언, 실제 제품/생리/기상/사람 검증 아님. 개발 동결 유지.

### U50 — 건강·부상·질환·위생·회복

[연구 53](docs/53-health-injury-illness-hygiene-and-recovery-study.md) · [독립 비교 기록](docs/research-data/health-function-and-care-verification-2026-12-01.json). HL01~03 독립 23개 단언; 동일 요약 건강/다른 기능, 실제 돌봄과 후속 회복, 위생 서비스·노출·상태/관측 분리. 실제 의료/제품/사람 검증 아님. 167개 카탈로그/20 probe·기존 제품 개발 동결 유지.

### U51 — 화생방·환경 위험과 감염병 대응

[연구 54](docs/54-cbrn-environmental-hazards-and-outbreak-response-study.md) · [독립 비교](docs/research-data/public-health-response-verification-2026-12-01.json). PH01~03의 가상 이용/공지·물품·보건서비스 장부 18개 단언. The Cure의 대응·지원·신뢰 관점, 화생방 위험 종류 및 평가/접근·건강/오염/관측의 독립성. 실제 확산·피해·선량·역학/의료 모델이나 제품/사람 검증 아님. 기존 카탈로그/개발 동결 유지.

### U52 — 인물의 지식·가치·목표와 자율 판단

[연구 55](docs/55-autonomous-characters-beliefs-goals-and-decision-study.md) · [독립 비교](docs/research-data/autonomous-character-decision-verification-2026-12-01.json). NPC01~04, 23개 독립 단언. 인물의 관측/믿음·가치/목표·의도/계획과 권위 있는 세계 판정, 동의·실제 인계 및 반복/재계획을 분리한다. 실제 NPC/LLM/사람 검증 아님. 기존 개발 동결 유지.

### U53 — 건물·시설·이동수단 카탈로그

[연구 56](docs/56-building-facility-and-vehicle-catalogue-study.md) · [건물·시설 후보](docs/research-data/building-facility-catalogue-candidates-2026-12-01.json) · [이동수단 후보](docs/research-data/mobility-catalogue-candidates-2026-12-01.json). 건물 형태 18·시설 기능 54·구역 17, 차체 19·동력 9·명시 차량 38·이동/수송 7 후보. 기존 12개 시설 분포·167개 아이템/20 probe 보존. 독립 22개 단언은 실제 제품/지도/차량·사람 검증 아님. 개발 동결 유지.

### U54 — 도로·지형·자연환경 카탈로그

[연구 57](docs/57-road-terrain-and-environment-catalogue-study.md) · [도로/연결 후보](docs/research-data/road-and-route-catalogue-candidates-2026-12-01.json) · [지형/환경 후보](docs/research-data/terrain-and-environment-catalogue-candidates-2026-12-01.json). 도로 역할 18·구조 11·노면 10·모드 7, 피복 7개 대분류/19개 후보·자연 지형 12·경사 6. 독립 20개 단언, 실제 지도/차량/안전/제품·사람 검증 아님. 기존 카탈로그·개발 동결 유지.

### U55 — 실제 지리 취득과 가상 세계 변환

[연구 58](docs/58-geodata-acquisition-and-world-conversion-study.md) · [교차표](docs/research-data/geodata-crosswalk-candidates-2026-12-01.json) · [검증 기록](docs/research-data/geodata-crosswalk-verification-2026-12-01.json). 실제 지역 지리 표본 취득 실패(DNS/웹 접근/대체 스냅샷 파일 용량), 공식 피복 통계 분류 열 41개 중 27개 가상 맥락 후보/14개 보류, 합성 태그·연결 및 참조 21개 독립 단언. 실제 객체 매핑률/경로/제품·사람 검증 아님. 개발 동결 유지.

### U56 — 공개 지리 표본 품질

[연구 59](docs/59-public-geodata-sample-quality-study.md) · [실측 집계/검증 기록](docs/research-data/public-geodata-sample-verification-2026-12-01.json). 국내 공개 결합 건축물 375개 레코드(등록 용도 맥락 356, 검토 19) 및 비한국 역사적 OSM 71/22/3개 node/way/relation 본문 읽기·집계. 독립 16개 단언. 직접 API/동일 지역 원본·실제 정확도/위상·제품/사람 미검증. 개발 동결 유지.


### U92 — 남은 문헌·개념 조사와 이관 판정 (2026-12-02 KST)

[연구72](docs/72-finite-natural-resources-and-seasonal-acquisition-study.md)는 제한적 채집·수렵을 유한 환경 상태와 추상 행동으로 다루고 도시형 생활권의 기본 자연 식량 공급 없음, 계절과 실제 잔량의 구별, 탐색 실패와 자원 부재의 구별을 대조한다. 현실 수율·종별 행동/식용 판별·수렵법이나 자동 재생 규칙을 추가한 것은 아니다.

[연구73](docs/73-concept-coverage-and-research-closure-audit.md)은 준비·정보·이동/탐색·획득/소비·거처 유지/이주·갈등/손실·회복/종료를 기존 연구와 대표 상황에서 연결한다. C01~08 문헌·개념 종료 판정은 현행 질문의 근거·최소 후보·반례·제외/이관 이유가 작성됐다는 뜻이다. U92-N01~06과 U92-CV01~06은 문서 대조이며 새 제품 자동 시험·게임 플레이·사람 관찰 결과가 아니다.

다음 작업은 T01~10의 실제 상태·사건·동시성/저장·성능, CAT00의 선택에 필요한 기능/상태·유한 분포와 실물 계약, R10의 이해/반복 부담·R12의 범위/플랫폼 선택 및 남은 권리/제작 검증이다. 카탈로그 전수 사양 수집이나 돌봄 일반 문헌의 반복을 기본 선행 조건으로 삼지 않는다. 기존 선택을 바꾸는 새 근거·중요한 누락/모순이 발견되면 해당 질문만 다시 연구한다. R 8/12, #9/#12/#13/#14/#2 및 T/CAT 미완료와 D25·D24·U21을 유지한다.

### U94 — 물품 전용과 원래 용도의 기회비용 (2026-12-02 KST)

[연구75](docs/75-item-repurposing-and-opportunity-cost-study.md)와 [전용 계약 H](docs/research-data/item-repurposing-contracts-v0.1-2026-12-02.json)는 책·상자·의복 등 기존 물품이 원래 분류 밖의 행동에 쓰이는 조건과 결과를 연결한다. 같은 자산의 가역 역할 변경, 실제 소모, 분해/변형과 조건부 대체를 구분하고 원래 기능·내용/지식·개인/공동 가치 및 실제 손실을 보존한다. 사용 가능성은 이름이나 가연성 하나로 확정하지 않는다.

더 롱 다크의 역사적 연구서/연소 경고 기록과 투모로우 창작자의 보존/소모 갈등 설명을 참고했다. U94-RP01~05는 합성 문서 비교이며 원작 실행·영화 직접 시청·물리 성능·사람 검증이 아니다. DB v0.3·정의440·제품 런타임은 유지한다. CAT의 전용 하위 질문을 보완하지만 소수 전원/연료 호환군과 실제 상태 전이·저장, 권리·UX·첫 범위는 남는다. C00 종료·R 8/12 이력과 CAT/T 및 R00 열린 상태, D25·D24·U87·U21을 유지한다.

### U95 — 최소 분해 재료와 중단·회수의 후속 연구 (2026-12-02 KST)

[연구76](docs/76-salvage-materials-and-interrupted-action-study.md)은 준비만 취소한 경우와 이미 변형·소모한 뒤 중단한 경우를 나누고, 재개는 현재 상태에서 이어가며 회수는 별도 행동으로 작성한다. 빠른 제거가 재료 회수를 자동 지급하지 않도록 하고, 원본과 출력·설치된 부분·회수분·손실을 물질계열별 작성 예산 안에서 대조한다. 내용물·원래 기능·기록/지식·도구와 이미 지출한 비용도 구분한다.

[재료·과정 JSON](docs/research-data/repurposing-materials-and-processes-v0.1-2026-12-02.json), [보충 연구 DB](docs/research-data/repurposing-research-v0.1-2026-12-02.sqlite)와 [적재·검토 기록](docs/research-data/repurposing-research-validation-2026-12-02.json)은 신규 H 후보3개와 기존 정의 참조·과정·문서 사례를 연결한다. 기존 DB의 정의440·아이템183·기능군54, 기존 U94 JSON과 이 작업복사에서 고정한 research-data22파일을 보존하며 끈 후보는 보류한다. 일반 효과·시간·확률·수율은 미확인이고 문서 사례의 작성값을 현실 또는 원작 수치로 전파하지 않는다. 연구용 빌더·SQLite를 제품 상태 엔진이나 T01~10 완료로 세지 않으며 새 D-ID·제품 채택·개발 재개 결정은 없다.


### U96 — 전체 카탈로그의 행동 연결과 우선순위 정정 (2026-12-02 KST)

사용자 요청은 “전체 물건에 대해 회수나 제거 등 선택 구조를 연결해야하지 않아?”다. [연구77](docs/77-catalogue-wide-action-coverage-study.md)과 [전체 연결 JSON](docs/research-data/catalogue-action-coverage-v0.1-2026-12-02.json), [보충 DB](docs/research-data/catalogue-action-coverage-v0.1-2026-12-02.sqlite), [검토 기록](docs/research-data/catalogue-action-coverage-validation-2026-12-02.json)을 연결한다. U95의 종이·직물 대표 사례를 보존하면서, 전체 카탈로그에 선택 구조를 연결하기 전에 전원/연료로 우선순위를 옮긴 판단을 수정한다.

443개는 기존440정의와 U95 연구 후보3개의 감사 목록이며 실제 물건443개나 기준 DB의 행수 증가가 아니다. 직접 물품/차량224개와 건물 형태/구역35개의259대상에12개 행동 축을 연결한다. 시설55개의 기능 맥락, 추상 냉각 구성1개와 분류/서비스 등128개를 별도 처리하며, 도로·지형의90개 맥락 정의는 이 DB 밖의 경계로 기록한다. 기능군55개 결합과 명시적 예외를 통해 미연결 대상을 찾을 수 있게 하되, 미확정과 위임을 가능 판정으로 바꾸지 않는다.

공간 비우기는 실제 이전/해제를 통한 공간 확보이고, 버림은 물리 자산 삭제가 아니며, 파괴 제거는 별도 불가역 결과를 요구한다. 내용물·설치물·공유 자원·소유와 물리 가능성·권한을 구분한다. 남는 조사는 이 연결표의 미확정·과제별 결과/비용과 실제 상태/저장·사람 검증이며, 전원/차량 연료는 그중 하나다. C00 닫힘·R8/12 이력, T01~10/CAT00/R00 미완료와 D25·D24·U87·U21을 유지한다.

U106 후속 검토: 첫 실행 사건 trace의 오래된 보고/직접 관측 충돌로 인한 반복 확인을 수정했다. 본인 직접 관측보다 이전에 발행된 동일 가변 범위 보고는 현재 판단에서만 제외하며 원기록 및 다른 인물 수신은 보존한다. 새로운 보고는 다시 불확실성을 열 수 있다. 최종 19/19 검사. 현재 의도 마진의 통합 효과는 미검증이며 제품 채택 아님.


### U129 — 전용·유한 회수·잔류/공간 정리 (2026-12-02 KST)

[연구111](docs/111-repurposing-salvage-residue-and-space-action-study.md) · [격리 실행](experiments/u129-repurposing-salvage-space-lab.mjs) · [결과](experiments/u129-repurposing-salvage-space-results.json). 동일 자산 역할·개인별 지식, 원천 토큰의 부분 이전, 원형 상실과 잔류 위치/목적별 공간, 중단/재개·경쟁 및 JSON replay의 합성 검증 초기36/36·후속 보강38/38. 실제 제품/DB/기존 시험 변경 없음. 기존 CAT 미정31/1119 및 T01~10/R00 게이트, D24/D25/D26/U87/U21 유지. U130 V2 계약 종합/권위 정본·관측 연결 우선.


### U130 — 공통 행동 레지스트리·권위 상태 전이 (2026-12-02 KST)

[연구112](docs/112-integrated-action-registry-and-authority-transition-study.md) · [실험](experiments/u130-integrated-action-registry-lab.mjs) · [결과](experiments/u130-integrated-action-registry-results.json). 13개 공통 action/14 stage operator의 단일 합성 상태·개인 공개 접수/현장 검수·원천 토큰·예약 및 commit/replay 교차 연구 초기40/40, 오류 분리 및 WIP 검수 보강 최종44/44. 제품/Core/DB/시험 변경 및 실제 통합 없음. CAT31/1119·T01~10/R00 및 D24/D25/D26/U87/U21 유지. 다음 U131 V3 관측/NPC 의도·실패/재계획을 registry에 연결.


### U131 — 오픈소스 재사용 및 V3 NPC 관측·정책 (2026-12-02 KST)

[연구113](docs/113-npc-policy-upstream-reuse-and-evidence-registry-study.md) · [실험](experiments/u131-npc-policy-upstream-reuse-lab.mjs) · [결과](experiments/u131-npc-policy-upstream-reuse-results.json). 실제 U130 코드 재사용+고정 Yuka Think 원본 함수의 격리 실행, U130 원본/확장 44/44 각각, U131 24/24. 기존 후보 make/reuse 장부, Yuka 단순 argmax 대조와 조건부 후보 유지. 제품/DB/외부 의존성 변경 없음; CAT31/1119 및 T/CAT/R00·D24/D25/D26/U87/U21 유지.


### U132 — 실제 upstream 사건 큐·관측 경로 탐색 (2026-12-02 KST)

[연구114](docs/114-upstream-scheduler-and-observed-routing-study.md) · [실험](experiments/u132-upstream-scheduler-routing-lab.mjs) · [결과](experiments/u132-upstream-scheduler-routing-results.json). 실제 U102+TinyQueue, 실제 U130 원본/경로 확장, ngraph.path 관측 graph 및 travel 연동. U132 25/25. 기존 제품/DB/의존성 변경 없음; CAT31/1119 및 T/CAT/R00·D24/D25/D26/U87/U21 유지.


### U133 — 조건부 방송·유한 전원·개인 경로 (2026-12-02 KST)

[연구115](docs/115-conditional-broadcast-shared-energy-and-routing-study.md) · [실험](experiments/u133-broadcast-energy-routing-lab.mjs) · [결과](experiments/u133-broadcast-energy-routing-results.json). 실제 U132 연구 코드+tinyqueue/ngraph.path 재사용, 장착 전지/청취·timed relay·개인별 도로 지식과 실제 travel 연동. U132 25/25, 확장 U130 44/44, U133 30/30. 제품/DB/의존성 변경 없음, CAT31/1119 및 T/CAT/R00·D24/D25/D26/U87/U21 유지.


### U134 — 공유 전력·시설 및 서비스 의존성 (2026-12-02 KST)

[연구116](docs/116-shared-energy-facility-dependency-and-service-study.md) · [실험](experiments/u134-shared-energy-service-lab.mjs) · [결과](experiments/u134-shared-energy-service-results.json). 실제 U133 코드 및 Graphlib bundle, 정성 의존/실제 배정·유한 전원/급수/충전·수리·개인 수신/경로. U133 30/30, 확장 U130 44/44, U134 29/29(초기26/26, 재연결 반례 보강). 제품/DB/의존성 변경 없음; CAT31/1119 및 T/CAT/R00·D24/D25/D26/U87/U21 유지.


### U135 — 장기 유한 자원·개인 경제·거점 (2026-12-02 KST)

[연구117](docs/117-long-horizon-finite-economy-and-shelter-study.md) · [실험](experiments/u135-long-horizon-economy-lab.mjs) · [결과](experiments/u135-long-horizon-economy-results.json). 실제 U134 runner 재사용 29/29, 비활성 확장 U130 44/44, U135 29/29(초기26/26, 거래/개인 정보 반례 추가). 유한 외부 구호/실제 식량·변질/공동 배급/합의와 이전·회원/위치 및 N 자동 명령, 40tick 유한 고갈. 제품/DB/의존성 변경 없음. CAT31/1119 및 T/CAT/R00·D24/D25/D26/U87/U21 유지.


### U136 — 인구 LOD·집계 및 안정 개별 ID (2026-12-02 KST)

[연구118](docs/118-population-lod-aggregation-and-identity-study.md) · [실험](experiments/u136-population-lod-and-aggregate-lab.mjs) · [결과](experiments/u136-population-lod-and-aggregate-results.json). 실제 U135 runner 재사용 29/29, 경제/LOD 비활성 U130 44/44, U136 최종 25/25. 배경12의 원자적 식별·재회/이동/공유 식량/원격 이력 및 16개 독립 규모 비교(100~10000명, 960turn). 방문/좁은 JSON 바이트 비교, 실기기 성능/실제 Core 통합 아님. 제품/DB/의존성 변경 없음; CAT31/1119 및 T/CAT/R00·D24/D25/D26/U87/U21 유지.


### U137 — 통합 기술 감사·전환 게이트 (2026-12-02 KST)

[연구119](docs/119-integrated-technical-audit-and-transition-gates.md) · [감사 장부](docs/research-data/integrated-technical-audit-register-v0.1-2026-12-02.json). 기준 U136/main의 전체 tree·CI·이슈·19 기존 결과 보고서 및 source pin 대조, T01~10·7개 통합 위험/종료 후보, CAT31/1119 유지, OSS 처분. 제품 CI 성공과 연구 실행·제품 통합 구분. U138~140 연구 종료용 범위 및 승인 후 V0~V6 권고. 제품/DB/의존성 변경·게이트 종료 없음; D24/D25/D26/U87/U21 유지.


### U138 — 정식 통합 인터페이스 및 상태 전이 계약 (2026-12-02 KST)

[연구120](docs/120-canonical-world-interface-and-transition-contract.md) · [구조화 계약](docs/research-data/canonical-world-interface-contract-v0.1-2026-12-02.json). PR #18 U97~137 main 병합(`28809454e7395858fbd804800b0197a050657666`), 제품 동결 유지. 15 legacy dispatch/allowlist/명세 정적 집합 일치, 14 논리 객체, 8 phase, 13 회귀 기준 후보. U138은 연구 문서/JSON만 main에 기록; 실제 통합/실행/CI 재검증 아님. 기존 두 브랜치의 미병합 commit0, 삭제 작업 미지원으로 삭제는 남음. CAT31/1119 및 T/CAT/R00·D24/D25/D26/U87/U21 유지.


### U139 — 첫 시나리오·카탈로그 범위 및 유한 초기 manifest (2026-12-02 KST)

[연구121](docs/121-first-scenario-catalogue-scope-and-finite-manifest-study.md) · [실험](experiments/u139-scenario-catalogue-manifest-lab.mjs) · [결과/범위 장부](experiments/u139-scenario-catalogue-manifest-results.json). 실제 443개 정의의 typed ref(문자열 production 중복 종류 확인), 259대상/12축 및 미정31/1119 원본 보존, 3개 기존 겨울 시나리오 manifest, 유한 seed 배정/입력 순서·설정 binding. U139 20/20, 64 seed/67 순서 대조. OSM 취득/ODbL·게임 고지/공용 타일 오프라인 정책 재확인; 실제 동일 지역 원본 취득/공간 결합/권리·기기/제품 검증 미완료. 제품/DB/의존성 변경 없음, T/CAT/R00·D24/D25/D26/U87/U21 유지.


### U140 — 재현·실제 검증 및 출시/연구 종료 게이트 (2026-12-02 KST)

[연구122](docs/122-reproduction-verification-and-release-gates-study.md) · [구조화 게이트](docs/research-data/research-reproduction-and-release-gates-v0.1-2026-12-02.json) · [native 재현 runner](experiments/u140-reproduce-research.mjs). U119/U126/U131/U136/U139 실제 고정 함수 격리 재실행 및 역사 결과 구조 일치5/5, 비교 함수 음성 포함8/8, U139 기준 기존 제품 CI 성공. Node CLI runner는 작성/미실행, actual byte/기기/사람/GIS/실제 제품 미검증. 공식 스토어 등록·비용 재확인 및 10개 실제 게이트. 일반 탐색 반복 종료 권고, 실제 데이터/권리·native 재현·사용자/표현·범위/플랫폼 승인과 V1~6 구현 단계 분리. T01~10/CAT31/1119/R00 open, D24/D25/D26/U87/U21 유지. 제품/DB/의존성/CI 변경 없음.


### U141 — 실제 국내 역사적 OSM의 topology/시설 품질 감사 (2026-12-02 KST)

[연구123](docs/123-historical-korean-osm-topology-and-facility-audit.md) · [실험](experiments/u141-historical-korean-osm-quality-lab.mjs) · [결과](experiments/u141-historical-korean-osm-quality-results.json). 직접 Overpass DNS 실패 후 고정 공개 OSM XML 실제 본문 3204객체 파싱, 동일 표본 도로295/건물 way130/시설 태그87, 원본 참조·typed crosswalk·공간 후보 검증12/12. relation91/104의 member 누락·건물 형태/시설 맥락 정보 공백; 현재 지도/다중 공급원 결합·권리/실제 region package 미완료. raw/개별 주소·좌표·ID 미커밋, © OpenStreetMap contributors ODbL. 제품/DB/의존성/CI 변경 없음, T/CAT/R00·D24/D25/D26/U87/U21 유지.

### U149 — 기술 연구 수렴·전환 게이트 재감사 (2026-12-02 KST)

[연구131](docs/131-technical-research-convergence-and-handoff-audit.md) · [구조화 재감사 장부](docs/research-data/u149-technical-research-convergence-register-2026-12-02.json). U141~148의 결과 8건, U137의 이전 보고서 pin 19건, 보호 제품 경로 21건 및 CAT31/1119를 대조. 제안 범위와 직접 교차하는 미정 2개는 후속 후보(parts.common/consume_input, outerwear.field-shell/repair). 전체 T/CAT 및 G01~10/R00 open, L1/L2 blocked. 광범위 후보 탐색·독립 모델 확대 중단 권고, 다음은 G04 실제 재현 및 #12/#13/#14/#2 실제 증거/범위·승인, 이후 V0~V6. U21 동결 유지. 연구 결과 감사와 제품 재실행을 구분.

### U150 — 실제 native 재현 및 전수 GIS 증거 (2026-12-02 KST)

[연구132](docs/132-native-research-reproduction-and-evidence-study.md) · [통합 runner](experiments/u150-reproduce-native-research.mjs) · [실제 결과](experiments/u150-native-reproduction-results.json) · [보존 감사](docs/research-data/u150-native-reproduction-audit-2026-12-02.json). Node22/Python3.12 실제 CLI로 역사 보고서12개 재현(11개 바이트 동일, U126 사전 선언 metadata3개만 제외 후 전체 내용 동일), U143 입력 미보존으로 blocked1·실행/내용 실패0. 원래 U140 5-suite도 수정 없이 통과. U144 해시가 같은19표본 재현 및377도형 전수 native 증거 추가, L1/L2 blocked 유지. 제품21경로·과거 결과/runner 보존, G04 부분 진전이며 T/CAT/R00·U21 및 사람/권리/범위 게이트 유지.

### U151 — 실제 관찰 준비 및 표현 비교 자료 (2026-12-02 KST)

[연구133](docs/133-observation-and-expression-review-kit.md) · [진행 안내](experiments/u151-review/facilitator-guide.md) · [시안 비교표](experiments/u151-review/previews/style-board.png) · [빈 관찰 기록](experiments/u151-review/observation-template.json) · [준비·보존 장부](docs/research-data/u151-observation-expression-readiness-2026-12-02.json). ART02 동일 HTML 정보에 실제 생성 이미지3장과 선택형 확인음1개를 연결한 연구 화면. 저장소 root에서 `node experiments/u151-review/server.mjs` 실행 후 `http://127.0.0.1:4183/`로 열 수 있다. 비교 화면의 제한된 브라우저 점검16/16, 기존 시제품 기본 점검22/22 및 미해결 발견2종(지도 전환 포커스 소실·선택 상태 표시 부재)을 기록. 실제 참가자0명, 시안의 미세 윤곽·명도 차이와 제작/권리/청취 미검증을 보존. 지리·기기·관계 범위는 권고만 제시하고 선택은 미승인. 제품/기존 결과/의존성/CI 변경 없음, #12/#13/#14 및 T/CAT/R00·U21 유지.

### U152 — 실제 지리 취득과 과거 거시 실험

[지리 원천135](docs/135-geodata-acquisition-and-region-input-readiness-study.md) · [취득 기록](docs/research-data/u152-geodata-source-readiness-2026-12-02.json). 복수 거시 경로와 당시 실험은 [직전 판본](https://github.com/JDeun/servive-game-project/blob/41aa3d7681a651dc8c907c940fb54043614f9465/docs/134-macro-world-scenario-contract-study.md)의 이력이며 현재 실행 입력이 아니다.

공식 공급 경로의 날짜 고정 한국OSM PBF 전체293,269,819바이트를 취득하고 공급자MD5·전체SHA-256을 확인했다. 기존GDAL로 공개 소구역의 유의미한 태그가 있는 점20개를 실제 추출·집계했다. 이는 도로/건물 도형의 완전성·실제 시설 전수 또는 국내 건물/사업체와의 동일 개체 결합 검증이 아니다. 원본 취득·실제 레코드 읽기와 RegionPackage/배포 조건은 별개이며L1/L2는 여전히blocked다. 직접 취득 실패·부분 전송·조건부 재개, 현행 필드/권리 표시와 임시 원본 보존의 한계는 연구135와 취득 JSON에 기록했다. U143의 미보존 입력을 재구성하지 않았다. 새 미술 생성·제품/기존 시나리오/시험/DB/의존성/워크플로 변경 없음. #10의 기존 문헌 종료 이력과 #9/#12/#13/#14/#15/#17/#2 및T/CAT/R00·U21·D24/D25/D26/U87을 유지한다.

### U153~158 — 근거 유지 및 고정 대본 폐기

[한국전쟁·작품 근거136](docs/136-korean-war-records-and-modern-warfare-reference-study.md) · [출처10건](docs/research-data/u159-war-reference-sources-2026-12-03.json) · [사계절139](docs/139-korean-seasons-and-survival-pressure-contract.md) · [민간 생존140](docs/140-urban-war-civilian-survival-reference-study.md) · [위험 대체 근거145](docs/145-risky-substitution-health-evidence-boundaries.md). 기존 고정 본편/작성·검수 장부는 [직전 커밋](https://github.com/JDeun/servive-game-project/tree/41aa3d7681a651dc8c907c940fb54043614f9465)에서만 확인. 과거 실험/검수 결과를 현재 시나리오/확률/플레이 검증으로 합산하지 않는다.
