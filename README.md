# servive-game-project

한국의 현대 생활권을 배경으로 하는 싱글플레이 턴제 생존 시뮬레이션. 불변 거시 역사 속에서 시작 지역·계절 및 유한 자원과 인물 상태에 따라 개인 생존 이야기가 달라진다.

**현재 단계: 프리프로덕션 연구 및 상세 화면 가안.** Windows/macOS 우선, 모바일 제외. 제품 기능 개발은 U21에 따라 동결 중이다. 실제 게임 출시·사용성 검증 완료가 아니다.

## 프로젝트 기준

[현행 게임 기획 기준 — GDD 통합 초안](docs/00-current-project-baseline.md) — 플레이 규칙·D01~27·대체/폐기·미결정 및 개발에 사용할 명세를 한 곳에서 관리한다.

| 영역 | 문서 |
|---|---|
| 게임 구조와 결정 | [불변 거시 세계146](docs/146-fixed-macro-world-and-procedural-survival-architecture.md) · [결정 기록03](docs/03-decisions-and-open-questions.md) |
| 첫 제작 범위 | [첫 출시(MVP)·첫 통합 표본 선정안300](docs/300-first-release-scope-selection-proposal.md) — 첫 통합 작업 지역·지원 프로필·정책·화면 사용 자리 구체안 및 [구조화 제작 명세](docs/research-data/first-integration-production-brief-v0.1-2026-12-07.json), 채택 전 |
| 기술·데이터 | [현행 TDD290](docs/290-current-technical-design-specification.md) · [통합 계약120](docs/120-canonical-world-interface-and-transition-contract.md) · [출구 감사223](docs/223-integrated-preproduction-exit-audit-and-decision-packet.md) · [현행 데이터 명세291](docs/291-current-data-specification.md) · [첫 지원 구성232](docs/232-first-support-selection-and-ration-opportunity-review.md) |
| UI/UX | [기능 PRD257](docs/257-r10-functional-ui-prd.md) · [상세 화면 HTML 목록](docs/research-prototypes/r10-desktop/README.md) · [디자인 비교269](docs/269-r11-design-direction-comparison-and-evaluation-plan.md) · [디자인 시스템 후보292](docs/292-current-design-system.md) · [경량 에셋 감사299](docs/299-lightweight-asset-design-integration-audit.md) |
| 대화 연구 | [NPC 템플릿283](docs/283-r10-npc-templates-and-intent-first-dialogue.md) · [B 의미 채점287](docs/287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md) |
| 개발·검증 도구 후보 | [Game-Anything 검토298](docs/298-game-anything-development-harness-adoption-study.md) — 선별 재사용, 채택 미승인 |

## 다음 작업

**최종 동결 감사 완료 — 설계 후보 작성 수렴, 실제 동결 차단.** [현행 감사 §47](docs/300-first-release-scope-selection-proposal.md#47-최종-설계-동결-가능-여부-감사) · [승인/게이트 장부](docs/research-data/current-design-freeze-readiness-audit-2026-12-08.json). GDD/TDD/Data/PRD/Design/Release 6종 §0 및 RC1~RC4를 검토 기준으로 사용한다. [정적 SQLite 감사](https://github.com/JDeun/servive-game-project/actions/runs/48006230510), 기존 시제품 검사 success는 제한 연구 증거이며 제품 구현 인수가 아니다.

잔여: (1) 실제 OSM 원본/지역·권리 B01/02, (2) 선택된 초기 지식·계절/이벤트/결과·지원 구성/필수값 및 실제 정적 패키지 B03~05, (3) D-A~F 사용자 승인·P1 R6/P2-E 마지막·P3/U21 별도 승인. [선정 계절·시작 작성값](docs/research-data/selected-season-and-start-authoring-2026-12-08.json)으로 지역과 독립된 저작 후보를 구체화. 실제 OSM 원본 파일 인계 필요. [고정 역사 상세 v0.3](docs/research-data/war-kr-01-detailed-civil-history-v0.3-2026-12-08.json) 및 [국지 사건 상세 규칙](docs/research-data/detailed-civilian-event-rules-v0.1-2026-12-08.json) 작성. [#19](https://github.com/JDeun/servive-game-project/issues/19)의 D-A/B 상세 채택·실제 가상 대상/recipe/원천 결속 및 검증은 미완. 새 일반 조사/RC 반복 금지. 실기기·저장·성능·사람·S3/실제 판매 인수는 별도. 모든 조건부/후속 기능은 승인 전 비활성.

## 기존 시제품 실행 (연구용)

```sh
npm test
npm run play
npm run test:prototype
npm run test:browser
npm run demo:ending
npm run experiment:sensitivity
```

브라우저 검사에는 기존 환경과 의존성이 필요하다. 시제품은 기존 제한 범위이며 최신 기능 PRD 전체 구현이 아니다. 실행 결과와 사용자 평가·제품 승인·라이선스 승인은 구별한다.

## 연구 기록

상세 문서/재현 자료는 `docs/`, `docs/research-data/`, `experiments/`에 유지한다. 현행 기준이 대체한 가설을 다시 활성화하지 않는다. 장문의 과거 루트 진행 기록은 [정리 전 README (고정 커밋)](https://github.com/JDeun/servive-game-project/blob/a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8/README.md)에서 확인한다.
