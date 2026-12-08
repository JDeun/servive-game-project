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

**사전 연구의 광범위한 탐색은 수렴했으며, 현재는 최종 승인·정본 동결 준비 단계다.** [300 §§41–42 — 출시 및 잔여 결정 감사](docs/300-first-release-scope-selection-proposal.md#41-출시비용운영-선정) · [51 주제와 기존 게이트 장부](docs/research-data/current-release-and-remaining-decisions-v0.1-2026-12-08.json).

- 게임플레이: [300 §§31–37](docs/300-first-release-scope-selection-proposal.md#31-핵심-목적-행동조건비용결과-분포의-선정안)의 26 목적·잔류/비축·46 물품 후보(36 추천/10 조건부). 일상 위생·미세 개폐 조작 제외. 첫 소형 표본/56일 연구값과 실제 출시 범위 구분.
- 표현: [292 §§23–24](docs/292-current-design-system.md#23-ui아트음악과-콘텐츠-명명-선정)의 UI-A/ART-A·한국어/고정 2D, 61+4 PNG/11 조건부 음향(첫 표본) 및 도구·비용 권고.
- 기술: [290 §31](docs/290-current-technical-design-specification.md#31-제품-런타임기술-스택-선정)의 Electron/React/SQLite/Leaflet 선정 권고. 설치/실제 runtime·저장/양 OS 테스트 미완.
- 출시: Windows MSIX 우선·itch.io 대안, macOS 비용 및 정상 서명/공증 조건·가격/국내 등급·판매 자격 별도 승인.
- 선행 blocker: [221 §§11–12](docs/221-geographic-quality-and-region-package-scope-study.md) 실제 OSM 원본/RegionPackage/권리 미확보, GET2/HEAD1 연결 실패. [현행 게이트](docs/00-current-project-baseline.md#12-작업-우선순위와-열린-게이트)와 P1 R6/P2-E/P3/U21 유지.

다음은 선택 패킷·최신 규칙/콘텐츠의 정본 판본 정렬, 실제 지도/권리 확보 및 명시 승인. 구현 이후에만 가능한 실물/기기/저장/실제 플레이·배포 인수를 사전 연구 완료로 집계하지 않는다. 과거 연구/중간 진입점은 기존 문서와 Git 이력으로 보존한다. 개발 동결 해제나 출시 승인 없음.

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
