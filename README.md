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

[300 §18](docs/300-first-release-scope-selection-proposal.md#18-인물섭취휴식관측-입력의-연결)과 [인물·목적 입력](docs/research-data/first-integration-actor-and-purpose-inputs-v0.1-2026-12-07.json)에서 NPC 두 명의 몸/의복·exact fit, P 장갑/배낭 관계와 유한 섭취·휴식·수신/조명 결과를 H 연구 입력으로 연결했다. 이전29원천/30몸체에 별도 NPC 의복12/12를 더한 후보는41원천/42몸체다. 고정39+준비 판매3을 구별하며 최대2개 구매 후 활성 후보는 최대41이다. [데이터291 §5.5](docs/291-current-data-specification.md#55-인물별-몸의복과-목적-결과의-연구-입력)가 인물/목적 데이터를, [TDD290 §13](docs/290-current-technical-design-specification.md#13-단일-시간의-목적-결과와-장치-정산)이 같은1분의 소모·개인 효과/관측·중단·재시도를 소유한다. 전체 manifest와 실제 입장·제품 구현은 미완이다.

[디자인292 §19](docs/292-current-design-system.md#19-첫-통합-s2-제작-입력)에 독립 raster 원본 역할7·XCF7·SVG3·기본 PNG63(조건부4 별도),44사용 자리와19+3 물품 표현, 조건부 음향11역할의 원본/파생 규격을 연결했다. GIMP·Inkscape·Audacity·Noto Sans KR 한 파일의 작업 후보와 공식 근거를 선택했다. [TDD290 §12](docs/290-current-technical-design-specification.md#12-첫-통합-자산의-수량과-자원-예산-입력)의 기본 전체 이미지39.83MiB/전환 묶음23.48MiB는 RGBA8 한 벌의 H 산술이며 실제 메모리/압축 패키지 측정값이 아니다.

[300 §19](docs/300-first-release-scope-selection-proposal.md#19-보관인계와-유한-원천의-h-연결)에서 동일 장소 보관/회수·NPC 물병과 공동 물병의 유한 인계·권한/동의/경쟁을 19사례/82항목으로 검산했다. 실제 route/출입/권리·자율 NPC·전체 생존 및 제품 실행은 미완이다.

[300 §20](docs/300-first-release-scope-selection-proposal.md#20-이동출입과-운반-부담의-h-연결)에서 동일 배정 질량과 합성 이동/출입·동적 부담·중단을 17사례/99항목으로 검산했다. 실제 경로·접근·개인 능력/권리 및 자율 NPC·전체 생존/제품은 미완이다. 다음은 NPC 독립 필요/관측과 유한 자원 경쟁의 자율 제안 연결이다.

[300 §21](docs/300-first-release-scope-selection-proposal.md#21-npc-자율-제안개인-필요유한-경쟁의-h-연결)에서 기존 A/B 개인 필요·지식의 공통 정책과 같은 시간의 유한 섭취/휴식 경쟁, 응답 후보를 17사례/95항목으로 대조했다. 실제 handler 통합·자율 이동/인계/서비스·전체 생존/제품은 미완이다. 다음은 시설 운영/유한 물자 서비스 계약이다.

[300 §22](docs/300-first-release-scope-selection-proposal.md#22-시설-운영유한-물자-서비스의-h-연결)에서 C 유한 식량의 명시 기부·G/M 접촉/보고·H/R 자리 사용권과 권한/운영/경쟁을 20사례/107항목으로 대조했다. 실제 운영/경제/의료/기존 handler 결합·지역/권리 및 제품은 미완이다. 다음은 배경 필요·피로·노출·품질/부패/수면 계약이다.

**현행 작업 방향: 최종 설계 수렴.** [300 §23](docs/300-first-release-scope-selection-proposal.md#23-통합-설계-수렴과-결정-장부)에서 확정 방향·수렴 권고·비교 전용·남은 승인/인수를 정렬했다. [TDD290 §18](docs/290-current-technical-design-specification.md#18-배경-생존-상태의-통합-계약-권고)·[데이터291 §5.10](docs/291-current-data-specification.md#510-생존-상태와-시간-이력의-데이터-책임)의 한 경과 정산/수면/노출/품질 계약을 작업 기준안으로 연결했다. 다음은 첫 통합 회차의 생존 예산/유효 경로·선정 범위 정합성 감사와 구체 승인 장부다. 독립 H 검산 확대는 기본 작업이 아니다.

[300 §24](docs/300-first-release-scope-selection-proposal.md#24-거시-역사부터-개인-종료까지의-정합성-감사)에서 거시 W01~06/56일 연구 후보부터 가변 사건·국지/인물·유한 물자·종료/해금까지 정합성 감사를 수행했다. 고정 역사 구조 확정과 실제 콘텐츠 미승인을 분리하고 현재 유한 재고가 전체 기간 생존 예산으로 결속되지 않았음을 기록했다. 다음은 지원 범위·유한 공급/배경 필요/수면·환경·기간/종료의 구체 승인안 수렴이다.

[300 §25](docs/300-first-release-scope-selection-proposal.md#25-장기-유한-공급과-생존-예산-선정안)의 장기 유한 공급 선정안에서 3인/56일의 초기/외부 물자 예산·계획 시점·원천과 권리/경쟁을 정렬했다. 산술 수요와 실제 생리/소비는 분리하며 소형 fixture·거시 역사와 실제 공급원/인물은 변경하지 않았다. 다음은 거시 역사 및 가변 사건의 실제 지원 범위와 정책 선정안이다.

[300 §26](docs/300-first-release-scope-selection-proposal.md#26-거시-역사-및-가변-사건-지원-범위-선정안)에서 첫 역사 콘텐츠 및 51개 사건의 A16/B17/C10 직접 효과와 D3/E5 비실행 맥락을 선정안으로 정렬했다. 원본/실제 생성/수치·권리/승인은 그대로다. 다음은 생리·수면·환경·물품 수치/조건과 장기 공급 예산의 연결이다.

[300 §27](docs/300-first-release-scope-selection-proposal.md#27-생존-상태와-장기-자원-수치-선정안)과 [TDD §21](docs/290-current-technical-design-specification.md#21-생존-상태-수치와-단일-정산-계약)에서 단일 생존 수치 프로필과 활동 비용/위생의 56일 장기 예산을 선정했다. 실제 적용/전체 생존 검증은 미완이며 초기 비축 수정은 §25의 미승인 후속 권고다. 다음은 역사 기간·개인 종료/복기·보상과 전체 설계 승인 장부다.

[300 §28](docs/300-first-release-scope-selection-proposal.md#28-음식음료의-칼로리수분-및-부분-섭취-정렬)에서 음식·음료의 물리 잔량/칼로리/수분 공급량, 실제 분량 선택·중단·재개·부분 효과를 [TDD §22](docs/290-current-technical-design-specification.md#22-칼로리수분-기반-공통-부분-섭취-계약)·[데이터 §5.14](docs/291-current-data-specification.md#514-섭취-구성과-잔량효과-계보)·[UI PRD §4.1](docs/257-r10-functional-ui-prd.md#41-부분-섭취의-입력과-실제-결과)에 정렬했다. 기존 56일 예산/식음료23 profile·실행 보류를 보존하고 별도 음료 구성 공백을 기록했다. 다음은 역사 기간·개인 종료/복기·해금이다.

[300 §29](docs/300-first-release-scope-selection-proposal.md#29-거시-기간개인-종료복기보상해금-선정안)에서 56일 첫 역사 후보와 비공개 개인 마감·종료·복기/최초 성공 구매 자격·15/16 무한 해금 조건 및 제작 우선순위를 정렬했다. 56일의 반복 입력 밀도·실제 경로·수치/콘텐츠 승인·저장/프로필 실제 인수 미완이다. 다음은 전체 통합 설계의 최종 정합성/결정/인수 장부 감사다.

**동결 전 전체 감사:** [300 §30](docs/300-first-release-scope-selection-proposal.md#30-전체-설계-정합성-감사와-남은-결정-장부)에 51개 기존 결정 주제와 359 UI/443 정본/120 에셋·MF14/V29·기존 출구의 전수 ID 대조, 남은 선택/필수 세부 규칙/외부 자료/실제 인수를 정리했다. 기본 확정 방향 재조사 금지; 다음 핵심 행동·결과/확률 및 NPC·사회·현장 경제의 실제 지원 범위 선정. 실제 승인/U21 및 출시 검증은 미완이다.

다음 입력은 실제 source/place·권한/개인 부담, 이동·보관·인계/협의와 NPC 자율 실행, 배경 필요/품질·전체 생존 모델, 준비/종료 연결, 최종 UI/ART·제작 권리/계정 조건과 runtime/양 OS 인수다. 지리는 기존 [HEAD 진단](https://github.com/JDeun/servive-game-project/actions/runs/47816784054)의 curl7·HTTP0 연결 실패를 유지하며 새 재시도0이다. 기존22구성·359 UI 요구·443 typed 정의·120 제작 역할 및 S2 수량은 보존했다. 이번 실제 이미지/음원·설치/모델 실행·제품 구현은0이며 U21, S0~S4와 [현행 열린 게이트](docs/00-current-project-baseline.md#12-작업-우선순위와-열린-게이트)를 유지한다.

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
