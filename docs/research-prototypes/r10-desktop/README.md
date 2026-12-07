# R10 데스크톱 상세 화면 설계 가안

Windows/macOS · A+Balanced/UI-A 임시 기준 · [현행 프로젝트 기준](../../00-current-project-baseline.md) · [기능 PRD257](../../257-r10-functional-ui-prd.md)

10개 화면 책임(E/P/L/I/M/N/C/K/X/W)의 대표 상세 가안이 작성되었다. 독립 HTML 10개(C 2개, E/P 결합 1개)이며 전체 359개 요구사항의 실제 실행/인수 또는 동일 회차 화면 통합을 의미하지 않는다. 각 HTML을 로컬 브라우저에서 열어 비교한다. 기존 파일을 수정하지 않았다.

| 시안 | HTML | 상세 설계 및 대표 과제 |
|---|---|---|
| DEP01 초기 진입·준비 E/P | [열기](entry-preparation.html) | [281](../../281-r10-desktop-entry-preparation-detailed-design.md) — 조건·준비품·가방·배치→명시 시작 |
| DL01 현재 장소 L | [열기](current-place.html) | [271](../../271-r10-desktop-current-place-detailed-design.md) — 관측·휴식 검토→확정 결과 |
| DI01 소지품 I | [열기](inventory.html) | [272](../../272-r10-desktop-inventory-detailed-design.md) — 물품 선택·격자·미확정 배치·실제 이전 |
| DM01 지도·이동 M | [열기](map-movement.html) | [273](../../273-r10-desktop-map-movement-detailed-design.md), [274](../../274-r10-map-representation-scope.md) — 경로 초안·출발/진행/중단/도착 |
| DN01 통신·정보 N | [열기](communications-information.html) | [275](../../275-r10-desktop-communications-information-detailed-design.md) — 정책과 별도 청취, 받은 기록/정정 |
| DC01 인물·접촉 C | [열기](people-contact.html) | [276](../../276-r10-desktop-people-contact-detailed-design.md) — 현재/마지막 접촉, 동의/실제 인계 |
| DC02 접촉 선택 C | [열기](contact-choices.html) | [278](../../278-r10-contact-choice-scenarios-and-interface.md) — 5개 독립 상황, 발화/반응/실제 결과 |
| DK01 개인 상태 K | [열기](personal-state.html) | [280](../../280-r10-desktop-personal-state-detailed-design.md) — 다섯 상태 축·근거·휴식 |
| DX01 설정·지원 X | [열기](settings-support.html) | [288](../../288-r10-desktop-settings-support-detailed-design.md) — 배치 초안 보존·설정·복귀·거절/재조회 |
| DW01 종료·복기 W | [열기](end-debrief.html) | [289](../../289-r10-desktop-end-debrief-detailed-design.md) — 미확인 종료/포기, 기존 대피·생존 실행 기록3개, 작성 사망/이동 중 생존·프로필5상태, 명시 새 준비·목록/그래프 비교 |

## 공통 검토

[공통 디자인 시스템 후보292](../../292-current-design-system.md) · [DS01 표본](../r11-style-tiles/design-system.html). 8개 공통 계열과 X/W의 CSS 편차를 확인했으며 최종 UI/ART 선정 전에는 독립 HTML 원본을 유지한다.

원본 모형/작성 자료와 실제 제품의 동작을 구별한다. 읽기/비교/미확정 취소는 세계 결과를 바꾸지 않으며 실제 실행은 명시 요청과 receipt로 확인한다. 비공개 상태·미지원 저장·기기/권한·LLM을 성공한 것처럼 표현하지 않는다. 별도 연구 초기화는 게임 내부 복원/되감기가 아니다.

[269 디자인 비교](../../269-r11-design-direction-comparison-and-evaluation-plan.md) · [스타일 비교판](../r11-style-tiles/README.md) · [원본 와이어프레임](../r10-wireframe/index.html) · [279 대화 계약](../../279-r10-llm-dialogue-handoff-and-ui-contract.md) · [287 모델 채점 준비](../../287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md).

다음 작업은 최종 UI/ART 선정 및 공통 디자인 시스템, 동일 회차 통합과 실제 검증이다. 실제 브라우저 렌더·키보드/초점·Windows/macOS·참가자 검증과 모델 추론 실측은 완료되지 않았다. 각 상세 문서의 검토 과제·검사 장부를 사용한다. [정리 전 세부 검토 순서/이력](https://github.com/JDeun/servive-game-project/blob/a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8/docs/research-prototypes/r10-desktop/README.md)도 보존되어 있다.
