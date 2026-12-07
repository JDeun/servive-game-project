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

[300 §10~14](docs/300-first-release-scope-selection-proposal.md#10-첫-통합-표본의-작업-기본안)에 서울시청 주변의 기존 조사 범위를 첫 작업대상으로 제안하고, 장소 역할 5개·추가 우선 역할 15개·운영 정책 9개·화면 사용 자리 44곳을 연결했다. 후속 [작성 입력](docs/research-data/first-integration-authored-inputs-v0.1-2026-12-07.json)에는 추가 9종의 정확 구성 후보와 착의 관계·위생 과제, 가상 달력/종료 fixture, 750mL 병의 준비 구매 해금 후보를 작성했다. 기존13+새 후보9=22개 구성 참조이며 실행 준비 완료 수가 아니다. 상세 책임은 [데이터291 §5.3](docs/291-current-data-specification.md#53-유한-소모와-시간을-선택한-연구-입력), [TDD290 §11](docs/290-current-technical-design-specification.md#11-준비-가격과-유한-부분-배정의-연구-입력), [디자인292 §18](docs/292-current-design-system.md#18-첫-통합-표본의-사용-자리와-제작-범위)에서 관리한다.

후속 [자원·준비 입력](docs/research-data/first-integration-resource-and-preparation-inputs-v0.1-2026-12-07.json)에 손 위생100mL·비누2g·4분/손 말리기3분, 준비 예산4연구포인트·상품2행, 유한 원천15행/16몸체의 부분 배정표를 명시 H 연구값으로 작성했다. 과제25사례·준비31항목을 실제 격리 검산했으며 제품 효과/전체 manifest 인수는 아니다. 지리의 두 PBF 취득 실패 뒤 [별도 HEAD 진단](https://github.com/JDeun/servive-game-project/actions/runs/47816784054)도 HTTP 응답 없이 연결 실패했다. 새 전체 다운로드는0이며 상세 원인은 미확인이다. 다음 입력은 실제 원천/장소·접근, 전체 필수 배정·과제/상태/생존 모델·준비 UI/효과/종료 연결, S2 원본/변형·규격·권리/도구·비용 및 runtime이다. 359 UI 요구·443 typed 정의·120 제작 역할의 원래 지위는 [기존 전수 장부](docs/research-data/first-release-scope-selection-v0.1-2026-12-07.json) 그대로다. 실제 대표 제작·제품 통합/인수 및 NPC 모델 진단은 [현행 게이트](docs/00-current-project-baseline.md#12-작업-우선순위와-열린-게이트)와 기존 [GitHub issues](https://github.com/JDeun/servive-game-project/issues)를 따른다.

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
