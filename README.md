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

**DESIGN-RC1 + STATIC-RC2 + INITIAL-RC3: 통합 명세·작성값·초기 가상 결속, 실제 동결 전.** [통합 승인 패킷](docs/300-first-release-scope-selection-proposal.md#43-최종-설계-후보와-승인-패킷) · [판본·범위 장부](docs/research-data/current-design-freeze-candidate-v0.1-2026-12-08.json). GDD00, TDD290, Data291, 기능 PRD257, Design292, Release300의 §0 최신 기준과 각 문서의 명시된 상세 소유 절을 사용한다. 기존 연구·fixture는 근거이지 두 번째 개발 규칙이 아니다.

26 목적/46 exact 구성 후보·443 정본/359 UI·120 표현 역할 연결; 16+1 첫 통합/19 확장/10 조건부. 실제 OSM/권리·선정 필수값/정적 package 및 명시 승인 미완. B01~05/P1 R6/P2-E/P3/U21 유지. 구현 이후의 B06~11·S3·실제 기기/사람/출시 검수 별도. 이전 일반 연구 반복은 하지 않는다.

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

[RC2 정적 값 패키지](docs/research-data/current-selected-static-design-package-v0.1-2026-12-08.json) — 36 구성 값/10 조건부·26 목적, 실제 OSM source/region/rights blocked.

[RC3 초기 배정 장부](docs/research-data/current-initial-world-binding-fixture-v0.1-2026-12-08.json) — 39 source/40 body, 3인과 별도 혼합 비축. 실제 지도/권리/정적 패키지 및 개발 승인 미완.

[RC4 사건·행동 계약](docs/research-data/current-action-event-binding-review-v0.1-2026-12-08.json) 및 [연구용 SQLite 적재 검사](experiments/current-design-static-projection-audit.py). 실제 지역/승인 미완.
