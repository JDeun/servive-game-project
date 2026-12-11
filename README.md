# survive-game-project

한국의 현대 생활권을 배경으로 하는 싱글플레이 턴제 생존 시뮬레이션. 불변 거시 역사 속에서 시작 지역·계절 및 유한 자원과 인물 상태에 따라 개인 생존 이야기가 달라진다.

**현재 단계: 남은 항목의 자료 조사·실증 기준 구체화 — REMAINING-RESEARCH-2026-12-09.** [조사 결과 통합306](docs/306-remaining-research-results-and-evidence-plan.md)에 게임/UX·두 OS·국내 출시·에셋/지도/표시명 조사와 미실행 검증 사례62개를 연결했다. 구현 인계 기준은 PRODUCT-DESIGN-READINESS-2026-12-09이며 [재검토서301](docs/301-product-design-readiness-review.md)와 [현재 검토·검증 장부](docs/research-data/product-design-readiness-review-v1-2026-12-09.json)를 따른다. 자료 조사 결과를 실제 제품/OS/권리/판매 인수 통과로 취급하지 않는다. 기존 U21/S3 범위와 공개 유료 출시 보류는 유지한다.

## 프로젝트 기준

[현행 게임 기획 기준 — GDD](docs/00-current-project-baseline.md) — 플레이 규칙·D01~27·첫 출시 선정·후속 범위 및 개발에 사용할 명세를 한 곳에서 관리한다. 현재 게임값은 DESIGN-COMPLETION, 제품 기술값은 PRODUCT-DESIGN-READINESS-2026-12-09와 각 문서 최신 보완 절을 따른다. 이전 완료 선언/RC/H·미정은 당시 이력이다.

| 영역 | 문서 |
|---|---|
| 남은 항목 조사 | [조사 결과 통합306](docs/306-remaining-research-results-and-evidence-plan.md) · [구조화 조사 장부](docs/research-data/remaining-research-results-v1-2026-12-09.json) · [게임/UX302](docs/302-gameplay-and-ux-validation-research.md) · [OS303](docs/303-desktop-runtime-acceptance-research.md) · [국내 출시304](docs/304-korean-release-prerequisite-research.md) · [권리305](docs/305-asset-and-data-rights-research.md) |
| 게임 구조와 결정 | [불변 거시 세계146](docs/146-fixed-macro-world-and-procedural-survival-architecture.md) · [결정 기록03](docs/03-decisions-and-open-questions.md) |
| 설계 완료 재검토 | [현재 재검토서301](docs/301-product-design-readiness-review.md) · [6개 보완·현재 검증 장부](docs/research-data/product-design-readiness-review-v1-2026-12-09.json) |
| 2026-12-08 기술 설계 이력 | [현재 통합본300 §59](docs/300-first-release-scope-selection-proposal.md#59-제품-기술-상세설계와-출시-조건-확정-2026-12-08) · [기술 완료/실제 인수 장부](docs/research-data/product-technical-design-completion-v1-2026-12-08.json) |
| 첫 출시 범위 | [첫 출시 통합본300 §58](docs/300-first-release-scope-selection-proposal.md#58-첫-출시-기획설계-통합본과-완료-기준-2026-12-08) · [현재 선정·완료 장부](docs/research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision. 이전 3인 통합 표본을 실제 출시 인구·물자와 합산하지 않음 |
| 기술·데이터 | [현행 TDD290](docs/290-current-technical-design-specification.md) · [통합 계약120](docs/120-canonical-world-interface-and-transition-contract.md) · [출구 감사223](docs/223-integrated-preproduction-exit-audit-and-decision-packet.md) · [현행 데이터 명세291](docs/291-current-data-specification.md) · [첫 지원 구성232](docs/232-first-support-selection-and-ration-opportunity-review.md) |
| UI/UX | [기능 PRD257](docs/257-r10-functional-ui-prd.md) · [상세 화면 HTML 목록](docs/research-prototypes/r10-desktop/README.md) · [디자인 비교269](docs/269-r11-design-direction-comparison-and-evaluation-plan.md) · [디자인 시스템 후보292](docs/292-current-design-system.md) · [경량 에셋 감사299](docs/299-lightweight-asset-design-integration-audit.md) |
| 대화 연구 | [NPC 템플릿283](docs/283-r10-npc-templates-and-intent-first-dialogue.md) · [B 의미 채점287](docs/287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md) |
| 개발·검증 도구 후보 | [Game-Anything 검토298](docs/298-game-anything-development-harness-adoption-study.md) — 선별 재사용, 채택 미승인 |

## 완료한 설계와 다음 단계

현재 선정은 단일 WAR-KR-01의 56일·4계절, 실제 원천을 연결한 13장소/12경로, 처음부터 개별인 25명, 추가 준비구매 0 기준 1,960몸체와 HP 배타 비축이다. 기존 51사건은 사용28/후속15/대상부재8로 처분했고, 26행동·36지원/10보류 구성·A/B/C 방송과 기기·장애·정보 공개를 결속했다. 51주제와 14조건부 주제의 첫 출시/후속 범위를 모두 기록했다.

[완료 장부](docs/research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision.validation과 [선정 자료 감사](experiments/selected-release-design-integrity-audit.py)에 실제 자료·원본 보존·참조·격자/수량·native SQLite 재적재/FK 검증을 기록한다. 실행: `python experiments/selected-release-design-integrity-audit.py`. 제품 엔진이나 전체 기간 플레이를 수행하는 명령이 아니다.

제품용 [SQL v1](docs/product-design/product-storage-v1.sql), [저장/복구](docs/research-data/product-storage-and-recovery-contract-v1-2026-12-08.json), [runtime exact manifest](docs/product-design/runtime-manifest-v1.json), [IPC/패키징](docs/research-data/product-runtime-and-packaging-contract-v1-2026-12-08.json), [26행동/20대화/화면 계약](docs/research-data/product-command-and-view-contract-v1-2026-12-08.json)을 구현 인계 기준으로 추가했다. [제작/출시 계약](docs/research-data/product-release-and-production-contract-v1-2026-12-08.json)은92래스터·11음향과 편집 원본·비용·현재 공개 보류 조건을 소유한다.

현재 검산 명령은 `python experiments/product-storage-contract-audit.py` 및 `python experiments/product-command-contract-audit.py`다. 전자는 임시 파일에 실제 제품 DDL을 검사하고, 후자는 닫힌 DTO/선정 연결을 검사한다. 실제 제품 P0–P7/GUI/Windows/macOS 인수는 실행하지 않는다. 원래 game audit와 이 검사들의 실제 보고서는 기술 완료 장부에 연결한다.

남은 실증은 **실제 제품 구현·자산 제작 이후의 통합 플레이·사용성·OS·권리 인수와 외부 판매 조건 확인**이다. 이번 자료 조사는 그 증거와 사례를 구체화했으며, 기존 U21/S3 단계의 변경이나 구현·제작 착수를 뜻하지 않는다. 공개 판매는 한국 거주·게임 관련 사업 등록이 없는 개인의 실제 등록/등급·판매 계정과 Apple 유료 멤버십 부재/선납0원 조건 때문에 현재 보류다. 다른 업종의 사업자등록 상태까지 추정하지 않는다. 판매 후 매출에서 스토어/결제 수수료를 공제하는 것은 사용자 확인 조건으로 허용한다. 제품명·판본·배포 경로·원본 규격의 선정과 실제 권리/계정/서명/판매 인수는 구별한다. [#19](https://github.com/JDeun/survive-game-project/issues/19)가 후속 단계와 명세를 연결한다.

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

상세 문서/재현 자료는 `docs/`, `docs/research-data/`, `experiments/`에 유지한다. 현행 기준이 대체한 가설을 다시 활성화하지 않는다. 장문의 과거 루트 진행 기록은 [정리 전 README (고정 커밋)](https://github.com/JDeun/survive-game-project/blob/a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8/README.md)에서 확인한다.

현재 교차 검산은 `python experiments/product-technical-design-integration-audit.py`이며 [2026-12-09 보고서](docs/research-data/product-design-readiness-integration-audit-2026-12-09.json)에 범위를 명시한다. 이름의 의미 검증은 선정 Electron을 지정한 command audit 결과를 따른다.
