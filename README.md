# servive-game-project

한국의 현대 생활권을 배경으로 하는 싱글플레이 턴제 생존 시뮬레이션. 불변 거시 역사 속에서 시작 지역·계절 및 유한 자원과 인물 상태에 따라 개인 생존 이야기가 달라진다.

**현재 단계: 첫 출시 범위의 기획·상세설계 작성 완료 — DESIGN-COMPLETION-2026-12-08.** Windows/macOS 우선, 모바일 제외. 실제 OSM 원천과 선정 지역, 25명의 초기 상태·유한 물자, 세계·사건·방송·행동을 하나의 설계로 결속했다. 제품 기능 개발은 U21에 따라 동결 중이며 실제 게임 실행·밸런스·사용성·출시 인수는 별도다.

## 프로젝트 기준

[현행 게임 기획 기준 — GDD](docs/00-current-project-baseline.md) — 플레이 규칙·D01~27·첫 출시 선정·후속 범위 및 개발에 사용할 명세를 한 곳에서 관리한다. 현재값은 각 문서의 DESIGN-COMPLETION 최신 절이며 이전 RC/H는 이력이다.

| 영역 | 문서 |
|---|---|
| 게임 구조와 결정 | [불변 거시 세계146](docs/146-fixed-macro-world-and-procedural-survival-architecture.md) · [결정 기록03](docs/03-decisions-and-open-questions.md) |
| 첫 출시 범위 | [첫 출시 통합본300 §58](docs/300-first-release-scope-selection-proposal.md#58-첫-출시-기획설계-통합본과-완료-기준-2026-12-08) · [현재 선정·완료 장부](docs/research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision. 이전 3인 통합 표본을 실제 출시 인구·물자와 합산하지 않음 |
| 기술·데이터 | [현행 TDD290](docs/290-current-technical-design-specification.md) · [통합 계약120](docs/120-canonical-world-interface-and-transition-contract.md) · [출구 감사223](docs/223-integrated-preproduction-exit-audit-and-decision-packet.md) · [현행 데이터 명세291](docs/291-current-data-specification.md) · [첫 지원 구성232](docs/232-first-support-selection-and-ration-opportunity-review.md) |
| UI/UX | [기능 PRD257](docs/257-r10-functional-ui-prd.md) · [상세 화면 HTML 목록](docs/research-prototypes/r10-desktop/README.md) · [디자인 비교269](docs/269-r11-design-direction-comparison-and-evaluation-plan.md) · [디자인 시스템 후보292](docs/292-current-design-system.md) · [경량 에셋 감사299](docs/299-lightweight-asset-design-integration-audit.md) |
| 대화 연구 | [NPC 템플릿283](docs/283-r10-npc-templates-and-intent-first-dialogue.md) · [B 의미 채점287](docs/287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md) |
| 개발·검증 도구 후보 | [Game-Anything 검토298](docs/298-game-anything-development-harness-adoption-study.md) — 선별 재사용, 채택 미승인 |

## 완료한 설계와 다음 단계

현재 선정은 단일 WAR-KR-01의 56일·4계절, 실제 원천을 연결한 13장소/12경로, 처음부터 개별인 25명, 추가 준비구매 0 기준 1,960몸체와 HP 배타 비축이다. 기존 51사건은 사용28/후속15/대상부재8로 처분했고, 26행동·36지원/10보류 구성·A/B/C 방송과 기기·장애·정보 공개를 결속했다. 51주제와 14조건부 주제의 첫 출시/후속 범위를 모두 기록했다.

[완료 장부](docs/research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision.validation과 [선정 자료 감사](experiments/selected-release-design-integrity-audit.py)에 실제 자료·원본 보존·참조·격자/수량·native SQLite 재적재/FK 검증을 기록한다. 실행: `python experiments/selected-release-design-integrity-audit.py`. 제품 엔진이나 전체 기간 플레이를 수행하는 명령이 아니다.

다음 단계는 U21에 따른 개발 착수 결정 이후 제품 엔진/DDL/UI 구현, 실제 56일 플레이·밸런스·저장/복구·양 OS·접근성/성능 인수다. S3 자산 제작, 실제 제품명·스토어/서명/비용·배포 권리·최종 판매 인수도 별도다. 제작 명세는 래스터92출력·음향11역할이며 실제 제작물은 0이다. [#19](https://github.com/JDeun/servive-game-project/issues/19)는 이 후속 단계와 명세를 연결한다. 후속 차량/GPS/무한 모드/특수 재난/LLM 등을 이번에 구현·검증했다고 기록하지 않는다.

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
