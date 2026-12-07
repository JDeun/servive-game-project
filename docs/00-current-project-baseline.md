# 현행 기획·연구 기준 (Current baseline)

2026-12-07 KST · 정리 기준 `a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8` + DW01 상세 가안. 이 문서는 새로운 게임 규칙을 추가하지 않는 **현행 안내·우선순위 인덱스**다. 확정의 근거는 링크된 사용자 결정과 원래 정본에 있으며, 과거 문서의 당시 진행상황보다 여기의 최신 상태 링크를 우선한다. 상세 계약과 기존 ID/수치를 임의 수정하지 않는다.

## 1. 확정된 범위와 현행 원칙

| 주제 | 현행 기준 | 근거 |
|---|---|---|
| 장르/핵심 | 싱글플레이 턴제 민간인 생존, 전쟁·재난의 결과와 개인 선택 | [D01/D18/D21/D23](03-decisions-and-open-questions.md), [D27](146-fixed-macro-world-and-procedural-survival-architecture.md) |
| 세계 생성 | 시나리오당 불변 거시 역사 1개 → 지역·계절 조건 생성 → 유한 상태 및 유효 선택/조건부 결과 분포. 플레이어가 거시 역사를 변경하지 않음 | [146](146-fixed-macro-world-and-procedural-survival-architecture.md); 사건 overlay의 구체 규칙은 [147](147-stochastic-macro-world-events-study.md) 연구안 |
| 지역 | 시작 지역 회차 종료까지 고정; 작중 이동은 허용. OSM 기본 원천, 실재 지형과 가상 상태 분리 | [D26](03-decisions-and-open-questions.md), [지도274](274-r10-map-representation-scope.md), [220](220-geographic-release-architecture-and-source-reacquisition-study.md) |
| 시간·선택 | 턴제, 현재 상태에서 가변 후보 수. 하루 상위 주기+행동별 시간+단일 시계는 권고 연구안(세부 채택 전) | [146 U169](146-fixed-macro-world-and-procedural-survival-architecture.md), [155](155-hybrid-daily-turn-and-action-clock-study.md) |
| 생존 자원 | 유한 자원, 물품/차량/시설의 기능 추상화, 가방 격자·질량·부담. 농·어·축산 및 상시 생산 경영 제외, 제한적 자연 획득 후보 | [D19/D24/D25](03-decisions-and-open-questions.md), [72](72-finite-natural-resources-and-seasonal-acquisition-study.md), [218](218-catalogue-support-scope-and-selection-gate-study.md), [232](232-first-support-selection-and-ration-opportunity-review.md) |
| 시뮬레이션 정밀도 | 실제 생존 선택/비용/결과/관측을 바꾸는 기능만. 일반 환경 예측·일상 개폐/인출의 불필요한 세분화는 연구 확대 금지 | [193](193-survival-first-environment-scope-correction.md), [229](229-survival-action-abstraction-scope-correction.md) |
| 지식·복기 | 원인과 질문형 힌트(정답 강제 금지), 이전 회차 복기/개인 지식/자산/관계 자동 이전 금지. 보존/삭제 정책과 명시 프로필 지급은 별도 | [215](215-cause-and-inquiry-hint-learning-study.md), [216](216-run-isolated-knowledge-and-debrief-study.md) |
| 플랫폼 | Windows/macOS 1차, 모바일 제외. 출시 전 현금 지출 최소화 목표. 엔진/배포/기기 최소사양 미정 | [270](270-desktop-ui-research-closure-and-platform-scope.md), [45](45-first-scope-platform-and-production-study.md) |
| NPC 대화 | 선택적 직접 플레이어↔단일 NPC; 공통 템플릿 + 개인 상태·기억. 의도/슬롯 해석 우선, 권위 규칙/작성 응답과 실제 효과 분리. 모델·탑재·품질 미결정 | [279](279-r10-llm-dialogue-handoff-and-ui-contract.md), [283](283-r10-npc-templates-and-intent-first-dialogue.md), [287](287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md) |

## 2. 현행 명세와 근거의 읽기 순서

| 영역 | 먼저 읽을 문서 / 자료 | 상태 |
|---|---|---|
| 기획·설계 결정 | [03 결정 원문](03-decisions-and-open-questions.md) · [헌장35](35-design-charter-and-success-criteria.md) · [146 세계 구조](146-fixed-macro-world-and-procedural-survival-architecture.md) | 사용자 결정과 H/V 구분 |
| 기술 통합 | [120 공통 인터페이스](120-canonical-world-interface-and-transition-contract.md) · [131 기술 이관](131-technical-research-convergence-and-handoff-audit.md) · [223 통합 출구](223-integrated-preproduction-exit-audit-and-decision-packet.md) | 탐색 수렴, 실제 통합/권리/검증 남음 |
| 카탈로그·최초 지원 구성 | [218 지원 범위](218-catalogue-support-scope-and-selection-gate-study.md) · [224 구성](224-first-catalogue-configuration-and-field-selection-study.md) · [225 적재](225-selected-static-catalogue-load-and-schema-audit-study.md) · [232 선정표](232-first-support-selection-and-ration-opportunity-review.md) | 443 정본 정의, 13개 첫 비교 구성(출시 범위 아님); 최종 승인 전 |
| 실제 지리·환경 | [220 원천/권리](220-geographic-release-architecture-and-source-reacquisition-study.md) · [221 지역](221-geographic-quality-and-region-package-scope-study.md) · [222 최소 환경/시나리오](222-minimum-environment-and-scenario-scope-study.md) | 원본/패키지·권리·선정 남음 |
| UI/UX | [257 기능 PRD](257-r10-functional-ui-prd.md) · [359 ID 장부](research-data/r10-functional-ui-prd-v0.1-2026-12-05.json) · [전체 상세 HTML 목록](research-prototypes/r10-desktop/README.md) | 10 화면+4 공통 책임의 배분 가안; 268 표시/54 가드/37 보류, 상세 가안 10 HTML; 전체 구현/검증 아님 |
| 디자인 | [269 UI/ART 비교](269-r11-design-direction-comparison-and-evaluation-plan.md) · [270 플랫폼](270-desktop-ui-research-closure-and-platform-scope.md) · [스타일 비교판](research-prototypes/r11-style-tiles/README.md) | A+Balanced/UI-A 및 ART-A 비교 기준일 뿐, 최종 선택 전 |
| 그래프 | [261 후보](261-survival-decision-graph-candidate-study.md) · [262 투영](262-survival-causal-graph-projection-study.md) · [289 W 비교](289-r10-desktop-end-debrief-detailed-design.md) | 목록 우선, 선택적 관계 보기 미채택; 실제 인과/접근성/사용자 검증 전 |
| NPC LLM | [283 템플릿](283-r10-npc-templates-and-intent-first-dialogue.md) · [284 매핑](284-r10-dialogue-intent-action-response-mapping.md) · [285 문맥](285-r10-dialogue-b-context-fixtures-and-evaluation-contract.md) · [286 어댑터](286-r10-dialogue-b-adapter-and-validation-study.md) · [287 채점](287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md) | 20 의도/6 행동 계열/24 응답 역할, 95 작성 자료, 첫 12 고유 입력 사전 채점. 모델 정확도/지연/메모리 미측정 |
| 전체 종료 게이트 | [223](223-integrated-preproduction-exit-audit-and-decision-packet.md) · [이전 P1 장부 v0.98](research-data/p1-research-closure-register-v0.98-2026-12-05.json) · [현행 이슈](https://github.com/JDeun/servive-game-project/issues) | U21 제품 동결, 실제 지원 범위와 인수 승인 전 |

위 링크는 실질적인 현행 시작점이며 이전 자료 전수 삭제/내용 재감사가 아니다. [19 최초 감사](19-preproduction-audit.md)와 이전 연구 일자별 문서는 근거/경위다. 참고작 목록/359개 요구사항을 반복 추출하지 않는다.

## 3. 현행에서 제외하거나 보류

| 항목 | 처분 | 대체·근거 |
|---|---|---|
| 복수 랜덤 거시 역사, 고정 개인 대본·삽입 슬롯 | 폐기된 현행 설계. 과거 자료는 Git 이력 | [D27/146](146-fixed-macro-world-and-procedural-survival-architecture.md) |
| 모바일 전용 탐색·터치·배포 | 1차 범위 제외 | [270](270-desktop-ui-research-closure-and-platform-scope.md) |
| 기상예측 수준의 추가 변수/해상도/재최적화 | 연구 확대 중지. 생존 상태에 필요한 최소 변수만 | [193](193-survival-first-environment-scope-correction.md) |
| 모든 일상 개폐·인출·재수납의 독립 비용/단계 | 세분화 연구 중단; 의미 있는 행동·예외만 | [229](229-survival-action-abstraction-scope-correction.md) |
| Reigns 카드·이지선다 강제 | UI 채택 아님; 조건부 후보 생성 원리만 | [146 U168](146-fixed-macro-world-and-procedural-survival-architecture.md) |
| Frostpunk식 고정 기술/법률 트리의 이식 | 현행 채택 아님. 선택적 인과관계 읽기 후보만 | [261](261-survival-decision-graph-candidate-study.md), [262](262-survival-causal-graph-projection-study.md) |
| LLM의 전지적 상태/세계 실행 권한 | 제외; 공통 권위 규칙으로 결과 결정 | [279](279-r10-llm-dialogue-handoff-and-ui-contract.md), [283](283-r10-npc-templates-and-intent-first-dialogue.md) |
| UI/ART 최종 선택·자동 정리/회전·실제 저장·프로필 수치·무한 모드 구체 규칙 | 보류/결정 대기. 미지원 기능을 구현·검증한 것으로 처리 금지 | [257](257-r10-functional-ui-prd.md), [216](216-run-isolated-knowledge-and-debrief-study.md), [223](223-integrated-preproduction-exit-audit-and-decision-packet.md) |

## 4. 작업 우선순위와 열린 게이트

| 기존 이슈 | 남은 책임/작업 |
|---|---|
| [#13 R11](https://github.com/JDeun/servive-game-project/issues/13) | UI/ART 방향 선정 → 공통 디자인 시스템·생산/권리/실제 표현 검증 |
| [#12 R10](https://github.com/JDeun/servive-game-project/issues/12) | 상세 화면 가안 이후 실제 화면 연속성/공통 조작·실제 기기·관찰; 독립 LLM 첫 runtime 진단(실행판, 파일 hash, 장비, 토큰/종료, 정확도/지연) |
| [#17 CAT00](https://github.com/JDeun/servive-game-project/issues/17) | 첫 지원 구성·필수값·예외 선택/실제 적재와 구현 경계; 전체 새 품목 확대 우선 아님 |
| [#9 R07](https://github.com/JDeun/servive-game-project/issues/9) | 실제 지역 원천/패키지와 배포 권리 |
| [#15 T00](https://github.com/JDeun/servive-game-project/issues/15) | 기술 통합/실제 재현·성능·권위 상태 검증; 기존 연구 확대 대신 선택된 범위 |
| [#14 R12](https://github.com/JDeun/servive-game-project/issues/14) | 첫 출시 범위/엔진·배포/비용/생산 |
| [#2 R00](https://github.com/JDeun/servive-game-project/issues/2) | 종합 승인·실제 검증·제품 동결 해제 여부. 아직 open |

순서는 현 UI/UX 트랙의 후속을 먼저 보여주는 작업 정렬이며 각 이슈의 세부 승인 조건·223의 기존 의존성은 바꾸지 않는다. 이슈를 새로 중복 생성하지 않는다. U21은 유지한다.

## 5. 문서 정리 및 중복 방지 규칙

- README는 프로젝트 진입과 현재 기준만 안내한다. 현행 변경/미결정 상태는 이 문서와 해당 이슈를 **갱신**한다. 날짜별 장문 진행 로그를 루트 README/PRD 상단마다 반복 추가하지 않는다.
- 03은 사용자 결정 및 제안 이력, 분야별 최신 명세는 상세 책임, research-data/experiments는 재현·원천·검증 증거다. 문서·결과에 붙은 F/H/V 및 승인 범위를 유지한다.
- 과거 가설/모형/작성 수치·이전 버전 장부를 현재 입력으로 재사용하지 않는다. 정본/보류/대체를 명시한다. 물리 삭제·이동은 참조/재현 runner/CI 및 실제 사용 여부를 확인한 경우만 수행한다. 증거가 없는 삭제는 하지 않는다.
- 기준 tree 913개 blob의 SHA 동일 그룹은 0개(내용 완전 동일 파일 없음). 유사 의미나 전수 본문 동일성을 입증한 것은 아니다. 이번에는 루트 README 및 데스크톱 README의 중복 이력 설명, PRD의 반복 진행상황 상단을 현행 색인으로 대체했다. 기존 문서 및 증거 파일의 내용을 임의 폐기하지 않는다. 삭제한 이력 문구는 [이전 README](https://github.com/JDeun/servive-game-project/blob/a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8/README.md), [이전 시안 안내](https://github.com/JDeun/servive-game-project/blob/a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8/docs/research-prototypes/r10-desktop/README.md), [이전 PRD](https://github.com/JDeun/servive-game-project/blob/a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8/docs/257-r10-functional-ui-prd.md)에서 그대로 조회할 수 있다.
- 기존 두 보조 브랜치는 기준 main 대비 고유 커밋 0(각 426/221 behind). 추가 병합 없음. 브랜치 삭제는 현재 연결 도구에 없어 남긴다.
