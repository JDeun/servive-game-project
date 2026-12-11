# 현행 게임 기획 기준 — GDD 통합 초안

<!-- PRODUCT-DESIGN-READINESS-2026-12-09 -->
> **현재 구현 인계 기준: PRODUCT-DESIGN-READINESS-2026-12-09.** 2026-12-08 완료 판정의 실제 사용 흐름 누락 6건을 재검토하여 보완했다. [재검토서301](301-product-design-readiness-review.md)와 [현재 검토·검증 장부](research-data/product-design-readiness-review-v1-2026-12-09.json)를 우선한다. 이전 기술 완료 장부는 commit `36045de`의 이력이다. 모든 조사·연구·실기 검증·출시 설정까지 끝났다는 포괄적 완료 주장은 채택하지 않는다. 기존 U21/S3 범위와 공개 출시 보류를 유지한다.
<!-- /PRODUCT-DESIGN-READINESS-2026-12-09 -->

<!-- PRODUCT-TECH-DESIGN-V1-2026-12-08 -->
> **2026-12-08 제품 기술 설계 이력: PRODUCT-TECH-DESIGN-V1-2026-12-08.** 현재 보완은 위 재검토 기준을 따른다. 첫 출시 게임·콘텐츠의 선정본 `58afbb8`을 유지하고, 제품 DDL·저장/복구·입출력·실행 판본·패키징·제작 및 비용 조건의 세부 결정을 완료했다. [통합본 §59](300-first-release-scope-selection-proposal.md#59-제품-기술-상세설계와-출시-조건-확정-2026-12-08)와 [기술 완료 장부](research-data/product-technical-design-completion-v1-2026-12-08.json)가 현재 기술 선택을 소유한다. 이전 절의 물리 DB/드라이버/OS/출시명 미정은 당시 기록이다. 실제 제품 구현·S3 자산·양 OS 인수·공개 판매는 완료되지 않았고 **기존 U21 동결을 유지한다.**
<!-- /PRODUCT-TECH-DESIGN-V1-2026-12-08 -->

<!-- DESIGN-COMPLETION-2026-12-08 -->
> **현재 첫 출시 설계: DESIGN-COMPLETION-2026-12-08.** 사용자의 “남은 부분을 진행해서 기획과 설계를 완성하자” 요청에 따라 첫 출시 범위와 실제 원천·인물·물자·사건·정보의 작성값을 하나로 결속했다. [통합본 §58](300-first-release-scope-selection-proposal.md#58-첫-출시-기획설계-통합본과-완료-기준-2026-12-08)과 [완료 장부](research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision 및 이 문서 끝의 최신 절이 적용된다. 아래 이전 RC/H/미승인/자료 미확보 표기는 당시 검토 이력이다. 기존 사용자 결정·정정은 계속 우선하며, 새 설계 선택은 제품 구현·S3 제작·출시를 허가하지 않는다. **U21 유지.**

2026-12-07 KST · 기준 `d9edb3a0442b6681cb63ac54d386bf180a13241b` · **기획 정본 후보의 통합 초안**. 확정된 사용자 방향은 그대로 적용하고, 연구 권고(H)·미결정(V)·회귀용 수치를 최종 기능으로 승격하지 않는다. 개발 동결 U21 유지. 이전 날짜별 문서의 진행 상황이나 계획이 아래 현행 방향과 충돌하면 원래 사용자 결정 및 최신 정정을 우선한다. 이 문서는 상세 UI PRD·권위 엔진·카탈로그의 단일 소유권을 대체하지 않는다.

## 0. 현행 최종 설계 후보 — DESIGN-RC1 (2026-12-08)

[통합 승인 패킷](300-first-release-scope-selection-proposal.md#43-최종-설계-후보와-승인-패킷) · [판본·선택·상충 처분 장부](research-data/current-design-freeze-candidate-v0.1-2026-12-08.json). 기준 원천 `754556242f813baa0a5b98dafd346de7004c8357`를 pin했다. **통합 최종 설계 후보(RC1), 명시 승인/정본·실제 입력 동결 전.** 기존 사용자 확정 및 최신 정정 우선; 승인되지 않은 H/V·독립 비교값·예전 본문의 수량/계획은 실제 실행 입력으로 사용하지 않는다. §0과 승인 패킷은 우선 적용할 선정안/정본 연결이고 아래 상세 책임은 유지한다. 실제 source/필수값·권리·승인 결손 시 해당 범위 blocked, 임의 보간/새 데이터 생성 금지. U21 및 기존 게이트 유지.

| 구분 | 현행 방향 / 선정 권고 | 소유 |
|---|---|---|
| 확정 | 단일 불변 거시 역사, 회차 지역 고정, 턴제 싱글, 한국 지리 OSM, Windows/macOS, 생산 경영 제외·목적 추상화, 개인별 하중/격자, 복기 비이월 | 03·146·229 및 최신 사용자 정정 |
| 회차 | WAR-KR-01 v0.2/W01~06·56일 H, 1직접 인물+자율 NPC, 공개 목표 종전까지 생존 | 300 §§26,29,37 |
| 행동 | 26 목적(I20/R6), 부분 섭취·중단/실제 이전, 단일 정수분; 손 위생/말리기와 미세 조작 제외 | 290 §§24–30 |
| 생존 | FI-SURVIVAL-A 최신 overlay, 유한 비축/잔류 및 외부 물자 선택; 배급·외출/청취를 성공 필수 조건으로 삼지 않음 | 300 §§34–37 / 291 |
| 콘텐츠 | 16 필수+1 준비 첫 통합, 19 확장, 10 조건부, 15 시설 역할/6 조건부 차량. 첫 소형 표본≠출시 전체 | 291 §6.7 / 300 §37 |
| 종료/메타 | duration 성공2/사망/포기, 질문형 복기·최소 프로필, 4P·2P/750mL 구매 자격 H; 실제 무한모드/15·16 비활성 | 300 §29 / 290 §23 |
| 제품 | UI-A/ART-A/한국어 2D, Electron/SQLite/Leaflet·단품 판매 H | 292 §§23–24 / 290 §31 / 300 §41 |

장부의 D01~27 원문 상태와 D-A~F/51 주제는 새 승인으로 바꾸지 않는다. 과거 §1/4의 위생 포함 22구성·소형 비교, §2의 56일 초기 예산 및 §11의 63PNG는 최신 §34~37 및 §23~24로 대체되어 현행 필수 범위가 아니다.

**RC2 작성용 값 결속 (2026-12-08):** [정적 값 패키지](research-data/current-selected-static-design-package-v0.1-2026-12-08.json)·[300 §44](300-first-release-scope-selection-proposal.md#44-rc2-작성값-결속-및-실제-외부-차단). 36개 구성 값/10 조건부·26 목적 및 생존/역사/합성 환경 fixture, 23/23 정적 확인. 실제 OSM API GET1 DNS 실패; source/region/rights 미확보. 실제 데이터 동결/승인/U21 해제 아님.

**RC3 초기 결속 (2026-12-08):** [초기 배정 장부](research-data/current-initial-world-binding-fixture-v0.1-2026-12-08.json)·[300 §45](300-first-release-scope-selection-proposal.md#45-rc3-초기-배정의-가상-결속-및-유한-원천-검산). 39원천/40몸체(고정37/상점3)·3인/20 fit·별도 혼합 비축16/58/250몸체와 유한 저장 검산 30/30. 가상 fixture이며 실제 OSM/region/권리·필수값/승인 미확보. U21 유지.

**RC4 사건/행동 결속 (2026-12-08):** [구조화 계약](research-data/current-action-event-binding-review-v0.1-2026-12-08.json)·[300 §46](300-first-release-scope-selection-proposal.md#46-사건행동-실행-입력과-정적-적재-검증) 우선. 51 사건/26 목적, A16의 대상 연결·조건부·미작성, 실제 없는 서비스/원천/경로 입장 거절. RC2/RC3와 원본 승인/범위 유지. 별도 연구용 정적 적재 검사 제공; 실제 실행 및 제품 승인과 분리. U21 유지.

**현행 동결 감사 (2026-12-08):** [300 §47](300-first-release-scope-selection-proposal.md#47-최종-설계-동결-가능-여부-감사) · [잔여 승인·게이트 장부](research-data/current-design-freeze-readiness-audit-2026-12-08.json). RC1~RC4 후보 작성/제한 연구용 적재 수렴, 일반 연구 확대 종료. 실제 지역/권리·선정 입력 및 명시 승인만 전환 작업. 기존 B01~05/P1 R6/P2-E/P3/U21 및 구현·제작/출시 인수 유지. 실제 동결/제품 승인 아님.

**선정 계절·시작 저작값(미승인):** [300 §48](300-first-release-scope-selection-proposal.md#48-선정-환경초기-지식의-실제-저작값-및-외부-원본-인계) · [작성값 장부](research-data/selected-season-and-start-authoring-2026-12-08.json). 4계절/8 correlated block의 가상 값, 정상 시작의 명시 관측/접근 규칙, A16 지원 처분. 실제 지역·원천/권리 및 선정 입력 결속·승인 미완. RC3 negative 보존, 일반 조사/새 RC 없음. U21 유지.

**상세 역사 작성안 v0.3 (2026-12-08):** [149 §8](149-single-war-logical-history-study.md#8-상세-창작-민간-역사-v03-작성안-2026-12-08) · [연표/상태/공식 안내 JSON](research-data/war-kr-01-detailed-civil-history-v0.3-2026-12-08.json). 6 원본 앵커+20 민생 보조 이정표, 6 국면, 26 안내문, 12 국가 축 초기값/전후 상태. 동일 판본 고정·지역 효과 별도·미래 마감 비공개. 기존 v0.2 연구 표본과 실제 승인 분리. #19 D-A/B 상세 설계 진행, U21 유지.

**국지 사건 상세 설계(미승인):** [152 §6](152-world-event-generation-and-research-closure-study.md#6-국지-민간-사건-상세-규칙-작성안-2026-12-08) · [51 사건 규칙/게임 가중치/지속/잔류·복구 장부](research-data/detailed-civilian-event-rules-v0.1-2026-12-08.json). 8 슬롯, 2 민간 그룹/12 primary 유형, 60/30/10 심도, 명시 none·지원 없는 대상의 질량 보존, 6 환경 파생/8 context/8 실제 actor 결과 및 조건 전이. 실제 군사 위험 모델 아님. 8 복합 계약, 조건부 유한 구호 계획. 실제 fictional target/recipe/권리·승인 및 전체 실행 전. 기존 U21/P2-E/P3 유지.

## 1. 게임의 핵심 및 범위

현대 한국 생활권을 배경으로, 전쟁·재난의 큰 흐름 속에서 민간인이 준비한 물품, 현재 몸 상태, 환경, 불완전한 정보 및 타인의 선택을 고려해 살아남는 싱글플레이 턴제 생존 시뮬레이션이다. 플레이어의 목적은 승전이나 국가 경영이 아니라 개인의 생존과 그 과정의 판단·관계·대가다.

- 확정 방향: 싱글플레이, 턴제, 회차별 고정된 배경 지역, 시나리오당 불변 거시 역사, 가변 행동 후보, 현실 기반 지리와 가상 작중 상태의 분리, 가방의 물리적 배치와 휴대 부담, 생존 중심 추상화.
- 사용자 방향: 전쟁 속 민간인 생존의 선택과 상실·연대, 주인공과 NPC 모두의 자율적인 이해관계·갈등·행동, 생존과 그 과정에서 남긴 피해의 구분.
- 연구 권고: 한 명의 주인공 직접 조작 + 자율 NPC/동행자(B안). 조작 인원·동행 규모·구체 난이도·종료 규칙은 미확정.
- 1차 플랫폼: Windows와 macOS. 모바일, 터치 전용 설계, iOS/Android 배포는 제외. 출시 전 현금 지출 최소화 목표. 엔진·최소 OS/CPU·스토어·가격·출시일은 미확정.

**첫 범위 권고(채택 전):** [선정안300](300-first-release-scope-selection-proposal.md)은 도시 생활권 1개·고정 역사 1개·직접 조작 인물 1명과 소수 자율 NPC 안에서 준비→정보 비교→잔류/이동→유한 자원·협력/갈등→손실/회복→개인 종료·복기·최소 메타 연결을 권고한다. 첫 통합 표본과 실제 출시 인수를 구분하며, 차량·LLM·확장 돌봄·특수 과제는 개별 조건부, 여러 지역/무한 세계관의 실제 운용은 후속 권고다. 사계절·시간 진행과 기존 사용자 방향은 보존한다. [359/443/120 전수 장부](research-data/first-release-scope-selection-v0.1-2026-12-07.json)는 원래 지위와 첫 범위 권고를 분리하며 실행/제작 승인으로 사용하지 않는다.

**첫 통합 작업안:** [300 §10~14](300-first-release-scope-selection-proposal.md#10-첫-통합-표본의-작업-기본안)과 [구조화 제작 명세](research-data/first-integration-production-brief-v0.1-2026-12-07.json)에 서울시청 주변 기존 조사 범위·장소 역할 5개·직접 인물 1명과 자율 NPC 2명·추가 우선 역할 15개·운영 정책 9개·사용 자리 44곳을 연결했다. 실제 출시 지역·기간·개체/재고·원본/파일 수의 확정이 아니다. 후속 [작성 입력](research-data/first-integration-authored-inputs-v0.1-2026-12-07.json)에서 추가9의 exact 후보·착의 관계·상자 개폐·위생 과제와 가상 달력/종료 fixture, 750mL 병 준비 구매 자격을 작성했다. 후속 [자원·준비 입력](research-data/first-integration-resource-and-preparation-inputs-v0.1-2026-12-07.json)에서 목적 시간/유한 소모·질적 결과와 준비 가격/예산, 15원천/16몸체의 부분 배정을 연구값으로 선택했다. 실제 source object/접근·전체 필수 manifest·과제/상태/생존 모델·준비 화면/효과·배포/권리 연결은 남아 있다.

참고: [D01~27 원문](03-decisions-and-open-questions.md), [헌장35](35-design-charter-and-success-criteria.md), [세계 구조146](146-fixed-macro-world-and-procedural-survival-architecture.md), [플랫폼270](270-desktop-ui-research-closure-and-platform-scope.md).

**인물·목적 후속 입력:** [291 §5.5](291-current-data-specification.md#55-인물별-몸의복과-목적-결과의-연구-입력)·[290 §13](290-current-technical-design-specification.md#13-단일-시간의-목적-결과와-장치-정산)에서 NPC별 몸/의복12개·fit와 P 장갑/배낭 관계, 별도 needs 비교값과 섭취/가벼운 휴식·실제 수신/표면 관측의 H 계약을 작성했다. 이전29원천/30몸체를 보존하고 후속 delta 적용 합계는41원천/42몸체다. 같은1분에서 유한 소모와 해당 인물의 결과를 한 번 결속하는 연구 검산이며 전체 생존 모델·실제 world 입장·제품 구현은 아니다. S2 제작 수량/권리 조건과 개발 동결은 유지한다.

**보관·인계 후속:** [300 §19](300-first-release-scope-selection-proposal.md#19-보관인계와-유한-원천의-h-연결), [291 §5.6](291-current-data-specification.md#56-보관과-인계의-연구-입력), [290 §14](290-current-technical-design-specification.md#14-보관인계의-단일-시간-연구-계약)에서 동일 장소 보관·동의 후 유한 물품 인계 H 검산을 작성했다. 실제 이동/접근/권리·자율 NPC·개인 부담 및 제품 구현은 미완이며 U21 유지.

**이동·부담 후속:** [300 §20](300-first-release-scope-selection-proposal.md#20-이동출입과-운반-부담의-h-연결), [291 §5.7](291-current-data-specification.md#57-실제-배정-질량과-이동-부담의-연구-입력), [290 §15](290-current-technical-design-specification.md#15-이동출입과-동적-부담의-제한-연구-계약)에서 물품 질량·합성 이동/출입·현재 부담·중단/재개를 제한 검산했다. 실제 지역/개인 능력/권리·NPC 자율 판단 및 제품 구현은 미완이며 U21 유지.

**NPC 자율 후속:** [300 §21](300-first-release-scope-selection-proposal.md#21-npc-자율-제안개인-필요유한-경쟁의-h-연결), [291 §5.8](291-current-data-specification.md#58-npc의-개인-필요지식정책-입력), [290 §16](290-current-technical-design-specification.md#16-개인-projection-기반-npc-제안과-유한-경쟁의-연구-계약)에서 개인 필요/관측 기반의 P6 자율 제안, 유한 경쟁 및 제한 응답 후보를 검산했다. 실제 자율 이동·인계/서비스·전체 handler 통합과 U21 해제는 미완이다.

**시설 서비스 후속:** [300 §22](300-first-release-scope-selection-proposal.md#22-시설-운영유한-물자-서비스의-h-연결), [291 §5.9](291-current-data-specification.md#59-시설-운영제공자유한-서비스의-연구-입력), [290 §17](290-current-technical-design-specification.md#17-시설-운영유한-인도개인-서비스의-연구-계약)에서 기존 유한 C 식량의 명시 기부, 개인 보고/접촉, H/R 자리 사용권을 H 조건에서 검산했다. 실제 시설/운영/권리·경제/의료·서비스/자율 handler 결합 및 제품 구현 미완, U21 유지.

## 2. 한 회차의 흐름과 세계

| 단계 | 현행 기준 | 미확정/연구안 |
|---|---|---|
| 시작 조건 | 시나리오·지역·시작 달력/계절·가상 인물 조건을 선택하고 시작 지역을 종료까지 고정한다 | 초기 실제 지리 범위·GPS 선택 경로·인물 후보와 시작 자산 |
| 준비 | 시작 물품·가방·예산·격자 배치·질량의 서로 다른 제약을 검토한다 | 가격·준비 한도·후보 추첨/재추첨·프로필 지급 조건 |
| 거시 세계 | 같은 시나리오 판본의 역사·종결은 플레이어/NPC/seed/지역으로 변경되지 않는다 | WAR-KR-01 v0.2 및 56일은 첫 연구 기준선, 출시 역사·기간 아님 |
| 국지 세계 | 지역·계절·가상 환경·시설/차량·유한 초기 자산·인물·사건을 현재 조건에 맞게 생성한다 | 실제 지역 패키지·배정·사건 overlay의 구체 규칙/계수 |
| 판단/행동 | 개인이 알고 있는 상태에서 목적·대상·가능 행동을 도출하고, 실제 요청 검수와 조건부 결과를 구분한다 | 행동 수/비용/효과·확률표의 실제 채택 |
| 종료 | 실제 생존/사망/허용된 대피/명시 포기 등 확정 결과를 구분한다. 선택적 목표 실패나 세계 전쟁 종료 자체를 개인의 종료로 자동 변환하지 않는다 | 정확한 생존 대상·기간·성공/대피·충돌 우선순위 |
| 복기/재도전 | 실제 원인과 당시 지식·미확인을 읽고 질문형 힌트를 선택적으로 본다. 새 회차에는 이전 개인 지식·물자·관계·복기 원문을 자동 이월하지 않는다 | 실제 원인 공개 필드/저장 보존·삭제/프로필 정책 |

거시 역사와 가변 외생 사건을 구분한다. 승인된 가상 상황과 지역·계절 조건에 따라 사건은 없거나 단발·복수·중첩될 수 있지만, 구체 역사와 확률은 미승인 연구안이며 실제 전쟁이나 피해를 예측하는 모델이 아니다. 회차 시작 지역은 고정하되 작중 이동·시설 변화·계절 진행은 허용한다. 모든 가능한 조합을 미리 나열해 저장하는 대신 유효 상태·조건에 맞는 후보와 분포를 도출하는 방향이다. [146](146-fixed-macro-world-and-procedural-survival-architecture.md), [147](147-stochastic-macro-world-events-study.md), [222](222-minimum-environment-and-scenario-scope-study.md).

**거시·개인 통합 감사:** [300 §24](300-first-release-scope-selection-proposal.md#24-거시-역사부터-개인-종료까지의-정합성-감사)에서 WAR-KR-01 v0.2의 고정 6앵커·56일 연구 기간, 51 가변 사건 처분과 실제 첫 표본의 0/3 작성 변형, 유한 초기 배정/추가 공급의 공백·종료/해금을 대조했다. 구조 D27은 확정, 중앙 존속 창작 가정/정확 콘텐츠·기간은 미승인. 56일과 작은 비교 재고의 결합은 전체 생존 가능성 검증이 아니다. 모든 국지 결과·미래 사실/개인 종료는 별도 권위. 새 역사/공급/수치 확정 없음.

**사건 지원 범위 작업안:** [300 §26](300-first-release-scope-selection-proposal.md#26-거시-역사-및-가변-사건-지원-범위-선정안)은 WAR-KR-01 기존6앵커와 중앙 공식 합의 이행 주체 존속 가정을 첫 역사 콘텐츠로 권고하며 56일/정확 종료·사용자 채택은 미승인이다. 원본51개 정의를 A16 첫 통합/B17 출시 확장/C10 조건부 직접 효과/D3 일반 창작 맥락/E5 조건부 맥락으로 전수 정렬한다. 43 제한 handler/8 비실행 context 유지. 사건 지원은 발생 강제가 아니며 환경 일정/실제 상태/인물 행동 결과/창작 맥락을 구별한다. 화생방·EMP/지진 및 관련 민간 결과는 조건부 지원으로 보존한다. [290 §20](290-current-technical-design-specification.md#20-선정-세계-사건의-발생과-실제-효과-계약)·[291 §5.12](291-current-data-specification.md#512-세계-사건의-선정-판본과-발생-이력).

## 3. 시간·행동·선택의 책임

턴마다 고정된 1~2개 선택지만 강제하지 않는다. 현재 장소·물품·몸 상태·관측·관계·작업에서 자발적 이동/사용/탐색과 상황 대응 행동을 함께 도출한다. 읽기·조회·설정·미확정 비교 자체는 작중 행동이 아니며 실제 실행은 명시 요청과 권위 결과로 판단한다. 하루 상위 생활 주기 + 행동별 가변 시간 + 단일 작중 시계는 우선 연구안이며 일별 1행동·현실시간 연동·초 단위 전수 tick을 제품 규칙으로 채택하지 않았다.

평범한 개폐·인출·재수납을 반복적으로 별도 선택/시간 비용으로 강제하지 않는다. 생존 목적(마시기, 옮기기, 사용, 수리 등)을 중심으로 두고 비용·부분 결과·위험·공간·권한이 달라지는 예외만 남긴다. 접근/소유/예약/실제 이전은 보존한다. 긴 작업·동시 행동·중단·실제 시간 압박의 정확한 정책은 별도 기술/UX 선택 대상이다. [155](155-hybrid-daily-turn-and-action-clock-study.md), [156](156-actor-observation-and-conditional-choice-generation-study.md), [229](229-survival-action-abstraction-scope-correction.md), [232](232-first-support-selection-and-ration-opportunity-review.md).

## 4. 인물·건강·환경

**통합 설계 작업안(2026-12-08):** 수분·식사 필요, 단기 활동 부담, 누적 수면 필요, 온열/노출, 전반 건강과 원인별 신체 기능, 주관적 정신 부담을 각각 생존 선택과 연결한다. [TDD290 §18](290-current-technical-design-specification.md#18-배경-생존-상태의-통합-계약-권고)과 [데이터291 §5.10](291-current-data-specification.md#510-생존-상태와-시간-이력의-데이터-책임)이 상태 소유·전이·비용의 우선 권고를 담당한다. 전체 건강 요약과 실제 기능 제한을 구별하고 같은 원인/채널의 효과·게이지·관측을 중복 벌점으로 계산하지 않는다. [300 §23](300-first-release-scope-selection-proposal.md#23-통합-설계-수렴과-결정-장부)에서 세부 채택을 관리한다. 아래 기존 사용자 방향 유지.

가상 인물의 배경·직업·연령·신체 기능·건강·숙련 및 현재 상태를 생존 판단에 연결한다. 허기/갈증, 피로/수면, 체온/환경 노출, 부상·질병, 기능/활동 부담 및 정신 상태를 별도 의미로 다룬다. 실제 개인의 주소·건강정보와 가상 프로필을 일치시키거나, 정체성만으로 성격·도덕성·능력을 고정하지 않는다. 333법칙은 검토된 조건부 생존 지식의 참고이며 고정 사망 타이머가 아니다.

정신적 부담과 관계·장기화·물자·수면/건강의 연결, 표현/선택 강조 변화는 연구 범위에 포함한다. 실제 응답 타이머·선택지 제거·음향 효과·계수는 미결정이다. 비그래픽·절제된 표현, 결과와 감정을 구분하고 고통을 보상하는 설계를 피한다.

기상은 생존 선택을 변화시키는 최소 배경이다. 기온·강수·바람·습도·하늘·일광의 6축 및 젖음·눈·결빙·실내 차폐/온열·조명 등의 최소 독립 상태는 [222]의 연구 후보. 화재·붕괴·전력/통신·오염·질병·복합 상황은 선택/가용 자원/건강·시설 기능의 결과를 표현하는 수준에서 연구한다. 실제 위험·피해 예측, 정밀 기상/물리 모델을 제품 목표로 두지 않는다.

참고: [인물30](30-character-background-and-container-study.md), [휴대32](32-condition-dependent-load-study.md), [정신24](24-psychological-state-and-adaptive-presentation.md), [보건53](53-health-injury-illness-hygiene-and-recovery-study.md), [환경 범위193](193-survival-first-environment-scope-correction.md), [최소 환경222](222-minimum-environment-and-scenario-scope-study.md), [물 처리213](213-water-treatment-capability-and-safety-invariants-study.md).

깨어 있는 휴식은 단기 활동 부담을 완화할 수 있으나 누적 수면 필요를 줄이지 않는다. 실제 수면 구간만 그 필요의 회복 후보를 적용하며, 수면 중 능동 작업/청취는 불가하고 다른 인물은 같은 세계 시계에서 활동한다. 침구 보유·사용권·점유·실제 사용과 효과를 구별한다. [52](52-world-time-weather-sleep-and-field-supplies-study.md), [231](231-minimum-survival-purpose-outcome-selection.md).

식품 품질의 경과 손실·보관/포장 이력과 위해 상태, 관측과 실제 섭취·노출, 증상·질병은 별개다. 재방문·재수납·시설 복구로 과거 손실/오염이 복원되지 않는다. 불확실함을 안전 또는 발병으로 확정하지 않는다. [47](47-food-decay-tools-and-faction-governance-study.md), [53](53-health-injury-illness-hygiene-and-recovery-study.md), [213](213-water-treatment-capability-and-safety-invariants-study.md). 수치와 세부 채택은 미완이다.

**생존 수치 선정 권고:** [290 §21](290-current-technical-design-specification.md#21-생존-상태-수치와-단일-정산-계약)의 FI-SURVIVAL-A는 0~1000 필요/피로/수면/건강과 부호 온열, 활동·실제 섭취/수면·환경·건강/운반·품질의 단일 정산을 구체화한다. [300 §27](300-first-release-scope-selection-proposal.md#27-생존-상태와-장기-자원-수치-선정안)에서 활동·P 위생의 가상 기준 예산을 대조해 초기 H 공동 비축 수정 후보를 작성했다. 기존 legacy 및 H 비교값과 동시 적용 금지. 선택값은 실제 인체/안전 기준·전체 생존 검증 또는 사용자 채택이 아니다. [291 §5.13](291-current-data-specification.md#513-선정-생존-수치-프로필과-원천-예산).

## 5. 아이템·인벤토리·거처·경제

- 물품의 형상/격자 배치, 가방 구조적 적재 한도, 총 휴대 질량, 개인의 현재 운반 기능/부담, 시작 예산을 구분한다. 전역 고정 8kg은 제품 규칙으로 사용하지 않는다. 개인·가방·상태·활동별 부담을 반영하는 방향이며 산식/계수는 미정이다.
- 물품·차량·시설의 기능, 상태, 호환, 소유·접근, 유한 수량 및 실제 결과를 추상화한다. 냉장고·배터리 등 모든 부품을 세밀하게 모델링하지 않는다. 원래 용도 외 사용, 수리·분해·회수·공간 정리의 의미 있는 비용과 손실을 구분한다. 격자 회전/자동정리·정확한 생산 사양은 미결정이다.
- 준비 상점·준비 포인트는 시작 단계의 별도 경제다. 작중에는 유한 물자 탐색·수집·배급·거래·물물교환·지원 및 갈등에 따른 이전을 고려하되 준비 포인트를 현장 화폐/실제 결제와 혼용하지 않는다. 상대 동의·실제 물자 이전·재고·서비스 기능은 별도 상태다.
- 집/거점 잔류, 탐색·이동·다른 거처, 차량/시설 이용과 수리·보관·단순 제작은 생존 계획의 맥락이다. 농업/어업(낚시 포함)·양식·축산/사육 번식 및 상시 자급 경영은 범위에서 제외한다. 제한적 자연 채집·수렵만 후보, 도시 생활권의 기본 공급원으로 가정하지 않는다.

카탈로그는 [218](218-catalogue-support-scope-and-selection-gate-study.md)의 정본 443개 정의 및 별도 후보 구분을 유지한다. [224](224-first-catalogue-configuration-and-field-selection-study.md)·[225](225-selected-static-catalogue-load-and-schema-audit-study.md)·[232](232-first-support-selection-and-ration-opportunity-review.md)의 13개 구성은 첫 비교 표본이다. 23개 operation(정적 후보7/보류13/선정 구성 미지원3)의 승인/실행 여부는 false. 출시 품목 13개 또는 전체 지원 확정으로 해석하지 않는다. 원본31/1,119 미정 기록을 임의 수치로 채우지 않는다. [40](40-facility-economy-and-need-driven-expeditions-study.md), [29](29-progression-economy-and-replay-study.md), [32](32-condition-dependent-load-study.md), [72](72-finite-natural-resources-and-seasonal-acquisition-study.md), [200](200-action-task-bindings-and-partial-outcome-study.md).

**장기 유한 공급 작업안:** [300 §25](300-first-release-scope-selection-proposal.md#25-장기-유한-공급과-생존-예산-선정안)에서 개인/주거 비축·기존 소매 재고·유한 외부 공급을 기본 원천으로 좁히고, 거래·지원은 같은 물품의 이전/접근으로 분리했다. 3인/56일 reference-day의 초기·외부 수량과 시점은 미승인 H 예산이다. 실제 지역/권리/서비스·수요/수면·접근·경쟁·손실과 종결 조건을 결속하기 전 전체 생존 가능성이나 물자의 보장/안전량을 의미하지 않는다. 기존 농어축산 제외/지역·고정 역사/물자 비재생을 유지한다. [290 §19](290-current-technical-design-specification.md#19-장기-유한-공급과-접근-이행-계약)·[291 §5.11](291-current-data-specification.md#511-장기-유한-공급의-데이터-계약).

**음식·음료 섭취의 정렬:** [300 §28](300-first-release-scope-selection-proposal.md#28-음식음료의-칼로리수분-및-부분-섭취-정렬)에서 물리 잔량과 칼로리·수분 공급량을 독립 정의하고, 기존 식사 필요는 칼로리 기반 에너지 필요로 일반화한다. 실제 정확 분량 선택/섭취 중단 및 남은 양·포장·품질/이력·양쪽 효과를 보존하며, 소유/준비·인계로 효과를 지급하지 않는다. [290 §22](290-current-technical-design-specification.md#22-칼로리수분-기반-공통-부분-섭취-계약)·[291 §5.14](291-current-data-specification.md#514-섭취-구성과-잔량효과-계보)·[257 §4.1](257-r10-functional-ui-prd.md#41-부분-섭취의-입력과-실제-결과). 두 선택 구성의 기존 수치/56일 비교 예산 유지; 별도 음료 정확 구성과 실제 값·효과·사용/제작 채택은 미승인. 실제 제품 실행 아님.

## 6. 지도·정보·NPC

OSM을 실제 한국 지리의 기본 원천으로 **이미 채택**했다. 선정 범위의 실제 도로·건물·넓은 시설 유형/연결, 자료 판본·결측·품질·가공/권리·배포 조건을 검수한다. 공식 건물/사업체/SGIS/HUB/지형 자료를 일괄 취득하는 구 조건은 해제되었다. OSM에서 필요한 구체 정보가 부족한 경우만 보완 원천을 선택하고 실제 선택 자료의 권리/결합 검수를 적용한다. OSM 채택은 실제 지역 패키지 생성/배포 승인이나 장소의 안전·운영·재고 확인이 아니다. [220 §9](220-geographic-release-architecture-and-source-reacquisition-study.md), [221 §6~10](221-geographic-quality-and-region-package-scope-study.md), [게이트 v0.4](research-data/p2-data-rights-and-special-climate-gates-v0.4-2026-12-04.json).

**Q3 C 확정(2026-12-11): B01을 두 단계로 나눈다 — (1) OSM 선정 지역 패키지 확보, (2) 공식 보완 원천은 실제 부족이 확인될 때만 별도 게이트로 둔다.** 본 절의 "공식 자료 일괄 취득 구 조건 해제"와 223 B01의 엄격 조건(공식 원본 확보 필수)을 둘 다 살리는 결정이다.

지도는 도로·블록·건물 관계를 읽는 2D 생활권 지도를 우선 권고하며 최종 시각 수준·축척·초기 공개 범위는 미정이다. 실제 지리와 작중 가상 재고·위험·시설 운영·통행·NPC 정보를 분리하고, 개인이 받은 정보만 관측 시각/출처와 함께 표시한다. GPS 선택·수동 대안과 개인정보/오프라인의 세부 구현은 별도 검증. 정부·방송·소문은 부분 기능/지연/오류/기만 가능성을 보존하되 자동으로 모두 거짓이라 가정하지 않는다. 라디오 정책, 실제 청취, 전원 소비, 수신 기록을 구분한다. [274](274-r10-map-representation-scope.md), [44](44-communications-radio-and-rumor-study.md), [103](103-conditional-channel-reception-and-personal-knowledge-study.md).

NPC는 재사용 템플릿/역할과 소수 개인값·기억/현재 상태·지식·가치를 분리한다. 필요·거절·협력·이탈·갈등·약속을 현재 조건에서 평가하며 타인은 플레이어가 직접 명령하는 자원 슬롯이 아니다. 발언/동의/실제 행동·인계·피해를 별도 기록한다. 선택적 플레이어↔단일 NPC 직접 대화에서 LLM 의도·대상·수량·조건 해석을 먼저 비교하고, 실제 NPC 정책·권위 엔진이 결과를 결정한다. 생성 대사나 NPC 반응 제안은 별도 비교안으로 유지하고 모델/배포·품질은 미확정. [55](55-autonomous-characters-beliefs-goals-and-decision-study.md), [279](279-r10-llm-dialogue-handoff-and-ui-contract.md), [283](283-r10-npc-templates-and-intent-first-dialogue.md), [284](284-r10-dialogue-intent-action-response-mapping.md), [287](287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md).

## 7. 종료·복기·메타 진행·무한 모드

- 개인의 생존 결과, 실제 피해·남긴 대가·관계 및 감정을 구별한다. 기록에 없는 사인·최적 선택·숨은 사실을 생성하지 않는다. 확정 원인과 질문형 힌트, 선택형 탐구로 유도한다. 복기 데이터는 다음 회차에 자동 전달되지 않는다.
- D05의 다회차 보상→시작 물품/선택지 확장 방향은 유지한다. 프로필/해금, 회차별 준비 예산, 현재 회차 자산·기억을 분리한다. 재추첨·보상 수치·실패 후 처리·수평/수직 성장·저장 보존/삭제 정책은 미확정. 동일 활성 회차의 저장 복원과 독립 새 회차를 구별한다.
- **U179 확정 방향:** 특정 세계 상황이 실제 성립한 동일 회차에서 생존 성공하면 별도 무한 세계관을 해금하는 방식이다. 기존 무조건 연장/자동 전환을 기본 모드로 사용하지 않는다. 다른 회차의 성립 조건을 합산하거나 예정/소문을 실제 발생으로 판정하지 않는다. 15개 세계관/16개 조항은 비활성 연구 후보이며 출시 모드·구체 조건/보상 값·생존 결과의 판정은 미정. 농어축산 제외와 유한 자원 원칙 유지.

[215 원인/힌트](215-cause-and-inquiry-hint-learning-study.md), [216 회차 독립](216-run-isolated-knowledge-and-debrief-study.md), [29 회차 경제](29-progression-economy-and-replay-study.md), [164 조건부 해금](164-conditional-endless-worldview-unlock-study.md), [165 후보 카탈로그](165-endless-worldview-catalogue-and-unlock-predicate-study.md), [289 복기](289-r10-desktop-end-debrief-detailed-design.md) — 기존 종료 유형 및 프로필/해금 비교를 동일 HTML에 보강; 실제 지급·권위 원인 필드·정확 재도전 미연결.

**종료/보상/해금의 구체 선택 권고:** [300 §29](300-first-release-scope-selection-proposal.md#29-거시-기간개인-종료복기보상해금-선정안)에서 WAR-KR-01의 기존 56일/종전까지 생존 목표·비공개 정확 마감, P 사망 우선/살아 있는 마감의 두 성공 유형, 첫 FI duration의 대피 보류, 원인+질문 복기와 최초 성공 구매 자격(무료 현물/예산/능력치0), 15/16 무한 세계관 및 첫 전후 확장 우선순위를 정렬했다. U179/D05·회차 독립은 기존 사용자 방향이며 구체 기간/수치/종료/보상/해금 및 실제 콘텐츠 지원은 승인 전이다. 56일의 실제 생존 경로/플레이 입력 밀도 검증이 남아 기간을 동결하지 않는다. [290 §23](290-current-technical-design-specification.md#23-개인-종료와-복기프로필-이행-계약)·[291 §5.15](291-current-data-specification.md#515-종료-세션과-최소-프로필의-데이터-경계)·[257 §4.2](257-r10-functional-ui-prd.md#42-유한-종료와-복기보상해금의-입력과-표현).

## 8. UI·UX·미술/사운드

10개 작업공간(E/P/L/I/M/N/C/K/W/X)과 4개 공통 책임(H/A/T/F)의 **기능 배분 기준선**은 [257](257-r10-functional-ui-prd.md)과 [359개 ID 장부](research-data/r10-functional-ui-prd-v0.1-2026-12-05.json)가 단일 소유한다(268 표시/54 가드/37 보류). 독립 HTML 10개는 대표 흐름의 가안이지 전체 기능 구현이나 동일 회차 통합/인수가 아니다.

A+Balanced/UI-A와 ART-A는 임시 비교 기준이다. UI/ART·팔레트/서체/아이콘·지도 표현·사운드·입력 키맵·그래프 채택은 미확정. 기존 세 UI/세 미술 후보 및 스타일 비교판을 사용하고 동일 참고작을 반복 조사하지 않는다. 그래프는 시간순 기록이 기본, 같은 허용 기록을 사용하는 선택적 인과관계 읽기 후보이며 Frostpunk식 기술·법률 트리나 미래 분기/확률 공개가 아니다. 글자 확대, 키보드/포인터·트랙패드, 무음/텍스트 등 접근성과 작은 데스크톱 창 검증을 유지한다.

[269 방향 비교](269-r11-design-direction-comparison-and-evaluation-plan.md), [270 플랫폼](270-desktop-ui-research-closure-and-platform-scope.md), [시안 목록](research-prototypes/r10-desktop/README.md), [스타일 비교](research-prototypes/r11-style-tiles/README.md), [261](261-survival-decision-graph-candidate-study.md), [262](262-survival-causal-graph-projection-study.md), [289](289-r10-desktop-end-debrief-detailed-design.md).

제작 방향 최신 정렬: [292 §19](292-current-design-system.md#19-첫-통합-s2-제작-입력) 및 [299 통합 감사](299-lightweight-asset-design-integration-audit.md). 생성형 AI와 원본/recipe 재사용 방향을 유지하며, 독립 raster 역할7·XCF7·SVG3·기본 PNG63/조건부4 및 음향11역할의 S2 수량/형식을 작성했다. 무료 편집기·한글 폰트 원본 후보와 자원 산술은 H 작업 입력이다. 실제 생성·최종 UI/ART·엔진·실물 권리·전체 비용/실측/승인은 미완. [298 Game-Anything](298-game-anything-development-harness-adoption-study.md)은 개발·검증 전용 선별 후보, 단일 권위·제품 플랫폼 유지.

## 9. 사용자 결정 ID 연결 (중복 정의 금지)

아래는 [03 결정 기록](03-decisions-and-open-questions.md)의 D01~27을 본 통합 초안에 빠짐없이 연결한 탐색표이다. D-ID의 당시 원문·권위는 수정하지 않는다. 이후 사용자 결정은 기존 원문 문서로 연결한다.

| ID | 현행 위치/요약 | 권위 |
|---|---|---|
| D01 | §1 싱글플레이 | 사용자 방향 |
| D02 | §6 실제 한국 지리 | 사용자 방향 |
| D03 | §5 가방/준비/부담 | 사용자 방향 |
| D04 | §5 잔류/이동 | 사용자 방향 |
| D05 | §7 회차 보상→준비 | 사용자 방향, 세부 미정 |
| D06 | §2/7 포인트 상한·후보·재추첨 | 검토안 |
| D07 | §4 조건부 생존 지식 | 검토안 |
| D08 | §2/6 시간에 따른 피해·경로·재고 변화 | 사용자 방향 |
| D09 | §2/4 지역/달력/계절/기상 | 검토안, 범위 축소 적용 |
| D10 | §6 기관 기능/신뢰 변화 | 사용자 방향 |
| D11 | §6/7 GPS·교육 가능성 | 사용자 방향, 구현/효과 미정 |
| D12 | §1/2 전쟁 및 여러 재난 후보 | 사용자 방향, 첫 내용 미정 |
| D13 | §6 Papers, Please 정보 판단 참고 | 검토안 |
| D14 | §5 물품 가격·무게·한도 | 사용자 방향, 값 미정 |
| D15 | §2 생존 우선, 다양한 계획/결말 | 사용자 방향 |
| D16 | §5 준비/현장 경제 분리 | U36 갱신 연구 방향, 규칙 미정 |
| D17 | §4 The Long Dark 환경/위협 참고 | 사용자 방향 |
| D18 | §1/3 턴제 | 후속 현행 턴제 방향, 상세 시간 후보 |
| D19 | §5 격자 배치 제약 | 사용자 지정 방향 |
| D20 | §6 GPS 시작/생활권 공개·안개 | 검토안 |
| D21 | §1/4/7 민간인 생존과 대가 | 사용자 방향 |
| D22 | §7/8 Frostpunk 선택/모드 참고 | 검토안, U179 해금 방향 별도 |
| D23 | §6/7 양방향 갈등/가해·피해/배신 | 사용자 방향, 규칙 미정 |
| D24 | §5 농어축산 생산 제외 | 사용자 범위 결정 |
| D25 | §5 기능·상태·호환 추상화 | 사용자 정정 |
| D26 | §2 회차 배경 지역 고정 | 사용자 지정 규칙 |
| D27 | §2 단일 불변 역사·조건부 결과 | 사용자 확정 |

후속 적용 결정: U61 고정8kg 전역 상한 배제([32](32-condition-dependent-load-study.md)), U168/U169 Reigns UI 채택 아님/가변 후보([146](146-fixed-macro-world-and-procedural-survival-architecture.md)), U179 조건부 무한 모드([164](164-conditional-endless-worldview-unlock-study.md)), 환경/행동 범위 정정([193](193-survival-first-environment-scope-correction.md), [229](229-survival-action-abstraction-scope-correction.md)), 복기/격리([215](215-cause-and-inquiry-hint-learning-study.md), [216](216-run-isolated-knowledge-and-debrief-study.md)), OSM([220 §9](220-geographic-release-architecture-and-source-reacquisition-study.md)), 데스크톱([270](270-desktop-ui-research-closure-and-platform-scope.md)), 템플릿/의도 우선([283](283-r10-npc-templates-and-intent-first-dialogue.md)). 새 D-ID·선정 승인 없음.

## 10. 중복·상충 설계 처분

| 구 내용/가정 | 현재 처분 | 대체 근거 |
|---|---|---|
| 복수 랜덤 거시 역사, 고정 개인 대본/삽입 슬롯 | 폐기된 설계. 재생성/실행 입력 금지 | D27/146 |
| 8kg·100P·24시간·6×4 및 최초 계수 | 초기 Core 회귀값으로만 보존. 전역 제품 규칙 아님 | [10](10-game-mechanics.md), [32 U61](32-condition-dependent-load-study.md) |
| 시작 후 모든 구매 금지 | U36 이후 현장 조건부 거래/물물교환 포함, 준비 상점만 종료 | [40](40-facility-economy-and-need-driven-expeditions-study.md) |
| 무조건 무한 모드/자동 연장 | U179 조건부 해금형으로 대체, 후보15/16 비활성 | [164](164-conditional-endless-worldview-unlock-study.md) |
| 공식 자료 전부 확보·공급자 선택 재승인 요구 | 현재 선택된 OSM 범위에서 제외. 부족할 때만 공식 보완, 실제 품질/권리 검수 유지 | [220 §9](220-geographic-release-architecture-and-source-reacquisition-study.md), [221](221-geographic-quality-and-region-package-scope-study.md) |
| 실황 기상/정밀 물리·환경 재최적화 | 연구 확대 중지, 최소 생존 환경 선택 | [193](193-survival-first-environment-scope-correction.md) |
| 모든 개폐/인출/재수납의 미시 시간·작업면 강제 | 목적 행동 중심으로 축소, 중요 예외/실제 상태는 보존 | [229](229-survival-action-abstraction-scope-correction.md) |
| Reigns 카드/스와이프/이지선다 강제, Frostpunk 고정 기술·법률 트리 | 채택 안 함. 후보 생성 및 관계 시각화 원리만 | [146](146-fixed-macro-world-and-procedural-survival-architecture.md), [262](262-survival-causal-graph-projection-study.md) |
| 모바일 1차/모바일 전용 터치 | 현재 출시 범위 제외 | [270](270-desktop-ui-research-closure-and-platform-scope.md) |
| NPC별 무한 수작업 페르소나, LLM 전지적 판정 | 템플릿/개인 상태·의도 우선, 실제 권위 분리 | [283](283-r10-npc-templates-and-intent-first-dialogue.md) |
| legacy H/W/N/S/T/I 및 여러 H needs/threshold를 병렬 누적 | legacy 회귀와 신규 프로필 분리; 290 §18의 한 경과 정산 권고, 수치 미승인 | [290 §18](290-current-technical-design-specification.md#18-배경-생존-상태의-통합-계약-권고) |
| 격리 mock의 수치·가상 권한/경로·CI를 최종 규칙/통합 증거로 승격 | 비교 원본 보존, 실제 선정·통합·인수 별도 | [300 §23](300-first-release-scope-selection-proposal.md#23-통합-설계-수렴과-결정-장부) |
| 최종 UI/ART, 제품 엔진, 정확한 종료/시간/확률/수치, 실제 저장/보상 | 미결정; 실제 구현/인수라고 기록 금지 | [257](257-r10-functional-ui-prd.md), [223](223-integrated-preproduction-exit-audit-and-decision-packet.md) |

## 11. 개발에 사용할 소수의 명세와 보존 자료

| 책임 | 단일 우선 명세 | 보조 근거/현재 지위 |
|---|---|---|
| GDD/기획·범위 | **이 문서** | [03](03-decisions-and-open-questions.md) 결정 원문, [300 첫 범위 선정 권고](300-first-release-scope-selection-proposal.md). [01](01-concept-baseline.md)·[02](02-systems-design.md)·[14](14-game-modes.md)·[35](35-design-charter-and-success-criteria.md)는 당시 제안/검증 근거. 다시 독립 현행 GDD로 사용하지 않음 |
| 기술 설계(TDD 통합 초안) | [290 현행 TDD](290-current-technical-design-specification.md) | [120 상세 권위 계약](120-canonical-world-interface-and-transition-contract.md), [131 기술 수렴](131-technical-research-convergence-and-handoff-audit.md), [223 출구 감사](223-integrated-preproduction-exit-audit-and-decision-packet.md); 실제 선정·승인/통합 전 |
| 데이터 명세(Data Specification 통합 초안) | [291 현행 데이터 명세](291-current-data-specification.md) | [218 전수 처분](218-catalogue-support-scope-and-selection-gate-study.md), [201 필드 사전](201-logical-field-dictionary-and-catalogue-review-package-study.md), [225 정적 적재](225-selected-static-catalogue-load-and-schema-audit-study.md), [232 첫 지원](232-first-support-selection-and-ration-opportunity-review.md); 실제 선정/동결 전 |
| 지리·환경 | [220](220-geographic-release-architecture-and-source-reacquisition-study.md) §9, [221](221-geographic-quality-and-region-package-scope-study.md) 후속, [222](222-minimum-environment-and-scenario-scope-study.md) | 실제 선택 패키지/권리/환경·시나리오 승인 전 |
| UI 기능/표현 | [257 기능 PRD](257-r10-functional-ui-prd.md), [292 디자인 시스템 후보](292-current-design-system.md) | [전체 HTML](research-prototypes/r10-desktop/README.md), [269](269-r11-design-direction-comparison-and-evaluation-plan.md); 최종 UI/ART·공통화·인수 전 |
| NPC 직접 대화 | [283](283-r10-npc-templates-and-intent-first-dialogue.md), [284](284-r10-dialogue-intent-action-response-mapping.md) | [285](285-r10-dialogue-b-context-fixtures-and-evaluation-contract.md), [286](286-r10-dialogue-b-adapter-and-validation-study.md), [287](287-r10-dialogue-b-semantic-rubric-and-first-runtime-study.md); 20/6/24 후보, 95 작성 자료, 12 고유 입력의 사전 rubric. 실제 모델 성능 미측정 |
| 승인/출구 | [223](223-integrated-preproduction-exit-audit-and-decision-packet.md) 및 아래 현행 게이트 | [19](19-preproduction-audit.md) 최초 감사·후속 이력. 223의 D-C/D-F 및 B01의 당시 원천/플랫폼 가정은 §6/1에 맞춰 읽는다. 나머지 승인/인수 조건 유지 |

현행 명세를 수정할 때 해당 한 곳만 갱신하고 다른 파일에 날짜별 전문을 반복하지 않는다. 조사·검증 수치/실행 증거의 원본은 현재 채택 규칙과 분리한다. 현행 [TDD 통합 초안290](290-current-technical-design-specification.md)은 120 및 최신 계약을 기준으로 작성했다. 초기 Core 수치나 폐기된 미시 조작을 제품 계약으로 가져오지 않는다. [현행 데이터 명세291](291-current-data-specification.md)에 기존 정본/스키마/정적 비교/선정 및 권위 상태 연결을 통합했다. [공통 디자인 시스템 후보292](292-current-design-system.md)의 §9~10에서 미술·음악 제작 명세 우선 원칙과 제작 가이드(작업 색채/구도/원본·출력·음향/작곡·검수 후보)를 작성했다. 기존 29 판단/16 제작군/14 화면을 보존한다. §11의 [구조화 에셋 제작 목록](research-data/current-asset-production-plan-v0.1-2026-12-07.json)에 120개 계획 행/63 component/13 비교 구성/15 맥락을 연결했다(실제 파일 수량/승인 아님). 경량 에셋 설계 탐색은 292 §17에서 수렴했다. 첫 통합의 지원 프로필·운영 정책·사용 자리는 300 §10~14와 291 §5.1/290 §9/292 §18에 구체화했다. 이후 291 §5.2~5.3/290 §10~11에서 exact 후보·연구 달력/종료·과제 소모/시간·준비 가격과 부분 원천 배정을 작성했다. 후속 [291 §5.4](291-current-data-specification.md#54-선정-구성의-유한-배정과-기능-공백)에서 선정22구성의 물품 배정을 기본29원천/30몸체와 조건부3으로 구체화하고, [292 §19](292-current-design-system.md#19-첫-통합-s2-제작-입력)·[290 §12](290-current-technical-design-specification.md#12-첫-통합-자산의-수량과-자원-예산-입력)에서 S2 제작/도구·자원 입력을 작성했다. 후속 [291 §5.5](291-current-data-specification.md#55-인물별-몸의복과-목적-결과의-연구-입력)·[290 §13](290-current-technical-design-specification.md#13-단일-시간의-목적-결과와-장치-정산)에서 인물별 몸/의복·fit 후보와 섭취/휴식·수신/조명 H 결과를 연결했다. 다음은 실제 장소/접근·body/fit/개인 부담, 이동/보관·협의/인계·NPC 자율 실행과 전체 생존 모델·준비/종료의 권위 상태, 최종 스타일·제작 입력/계정 비용/권리·별도 허용된 제작과 runtime/양 OS 인수다. 298 외부 하네스는 기존 S2/TDD 검증의 선택 후보로 이관한다.

## 12. 작업 우선순위와 열린 게이트

**현행 단일 진입점:** [300 §§41–42](300-first-release-scope-selection-proposal.md#41-출시비용운영-선정) 및 [출시·잔여 결정 장부](research-data/current-release-and-remaining-decisions-v0.1-2026-12-08.json). 51개 주제의 최신 처분과 B01~11의 선행/실제 인수를 분리한다. 기존 7개 열린 이슈 유지. 일반 문헌/알고리즘 탐색의 재확대 금지; 실제 필수값/원천/권리/검증에만 후속 조사.

| 이슈 | 남은 현행 책임 |
|---|---|
| [#2 R00](https://github.com/JDeun/survive-game-project/issues/2) | D-A~F/선택·정본 동결, P1 R6 및 P2-E 마지막, P3/U21 명시 재개·별도 출시 승인 |
| [#9 R07](https://github.com/JDeun/survive-game-project/issues/9) | OSM 원천 결정 완료, 실제 지역/bytes/hash/source object/접근·RegionPackage/ODbL 권리 미확보. [221 §§11–12](221-geographic-quality-and-region-package-scope-study.md): GET2/HEAD1 연결 실패, 이번 재시도0. |
| [#17 CAT00](https://github.com/JDeun/survive-game-project/issues/17) | [300 §37](300-first-release-scope-selection-proposal.md#37-실제-지원-후보초기-비축환경지역-입장-선정) 46 exact(36 추천/10 조건부), 등록 음료 공백·MF14/정확 값·논리 package/B04–05 동결 및 실제 manifest |
| [#15 T00](https://github.com/JDeun/survive-game-project/issues/15) | 최신 [290 §§24–31](290-current-technical-design-specification.md#24-목적-행동과-공통-실행-경계-선정)의 26 목적·핵심 규칙/실제 선택과 single authority, Electron/SQLite/Leaflet 선정안, T01~10/X01~13 실제 인수 |
| [#12 R10](https://github.com/JDeun/survive-game-project/issues/12) | 359 요구의 선정/연속 화면·접근성, 실제 사람/양 OS 및 선택 시 B LLM 검증 |
| [#13 R11](https://github.com/JDeun/survive-game-project/issues/13) | [292 §§23–24](292-current-design-system.md#23-ui아트음악과-콘텐츠-명명-선정) UI/ART·명명·61+4 PNG/11 음향 첫 표본, 비용/권리/실제 S3·V 검수 |
| [#14 R12](https://github.com/JDeun/survive-game-project/issues/14) | [300 §41](300-first-release-scope-selection-proposal.md#41-출시비용운영-선정) 첫 출시/가격·MSIX/itch/macOS 비용/법적 자격, OS/실제 package/운영, 사용자 승인 |

[300 §42](300-first-release-scope-selection-proposal.md#42-연구-수렴-후-잔여-결정동결-감사): 묶음1~5 선정안 정렬까지, A/B 정확 최종 승인 패킷/정본·C 실제 OSM/권리, D 동결 및 명시 재개, E 실제 인수. 승인되지 않은 선정안/실물 검증을 완료로 표시하지 않는다. 일상 개인위생·미세 개폐/시간·마모 단계·농어축산·모바일·다중 거시 역사 등의 폐기/제외를 되살리지 않는다. #16 개념 종료 이력 보존. U21 유지.

## 13. 문서 정리 이력 및 자료 보존

- 기준 tree 917개 blob, P1 종료 장부 98개(합계 7,433,932 bytes) 확인. 이전 v0.1~v0.97은 현행 작업 입력으로 신규 재사용하지 않고, 최신 historical v0.98과 현재 GDD/이슈를 진입점으로 한다. 이전 버전 중 [v0.73](research-data/p1-research-closure-register-v0.73-2026-12-04.json)이 [U230 장부](research-data/u230-integrated-preproduction-exit-audit-v0.1-2026-12-04.json)의 고정 blob `c506c40ed779b8f379a5381e425bfd01d469b9fa` 입력이며 [재현 스크립트](../experiments/u230-preproduction-exit-audit.mjs)가 실제 경로/해시를 검사한다. 그러므로 전체 옛 판본을 일괄 물리 삭제하지 않는다.
- R10 요구사항 원천에 01/03/35 등 원본 blob이 참조된다. [원천/요구사항 v0.7](research-data/r10-ui-requirements-inventory-v0.7-2026-12-05.json). 위 문서와 개별 연구·실험/CI를 변경하지 않는다. 정본 역할에서 제외하는 것과 근거 원본의 물리 삭제는 다르다.
- 이번 통합은 이전 00의 짧은 상태표를 제품 범위·플레이 규칙·결정 매핑·폐기/보류·인수의 단일 GDD 초안으로 교체한다. 별도 GDD 파일을 추가하지 않는다. [직전 00](https://github.com/JDeun/survive-game-project/blob/d9edb3a0442b6681cb63ac54d386bf180a13241b/docs/00-current-project-baseline.md), [초기 정리 전 README](https://github.com/JDeun/survive-game-project/blob/a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8/README.md), [이전 상세 안내](https://github.com/JDeun/survive-game-project/blob/a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8/docs/research-prototypes/r10-desktop/README.md), [이전 PRD](https://github.com/JDeun/survive-game-project/blob/a40e9ca8a2eca496529b1d2a03d9a4fb7ea33ea8/docs/257-r10-functional-ui-prd.md)로 이력을 확인한다.
- 전수 문서 본문 유사도/모든 역참조·실제 실행은 이번 검토 범위가 아니다. 모든 파일의 불필요성을 입증하지 않았으며 물리 삭제0. 실제 고유 근거를 보존하고 대체된 규칙·반복 검토를 작업 기준에서 제거한다. 이전 보조 브랜치 2개의 고유 커밋0 및 삭제 기능 미지원 이력 유지.

**2026-12-08 핵심 행동 선정 후속(미승인):** [300 §31](300-first-release-scope-selection-proposal.md#31-핵심-목적-행동조건비용결과-분포의-선정안)에서 28 목적(I22/R6)·27 profile/23 operation 전수 처분, 가상 조건부 결과 분포, NPC·기부/배급·물물교환, [290 §24](290-current-technical-design-specification.md#24-목적-행동과-공통-실행-경계-선정)의 단일 시계/마지막 출력 정산 및 [291 §6.1](291-current-data-specification.md#61-선정-목적행동과-분포의-데이터-연결)·[257 §4.3](257-r10-functional-ui-prd.md#43-선정-행동과-사회경제-입력의-연결)을 정렬했다. 원본 승인/미정·U21 유지. 다음은 실제 갈등/부상/기능/정신/관계·돌봄 결과 recipe 및 전체 기간 NPC/배급·전력/위생·행동 밀도의 수치 정합성이다. 새 승인 ID/게이트 없음.

**2026-12-08 상태·복합 결과 상세 선정 권고(미승인):** [300 §32](300-first-release-scope-selection-proposal.md#32-부상기능정신관계-및-복합-결과의-선정안)에서 원인별 episode/기능과 적격 회복, 관측 기반 정신 부담 및 방향 관계·약속, 갈등 3목적×5결과/실제 대가·비임상 도움을 선정하고 [290 §25](290-current-technical-design-specification.md#25-원인별-상태와-복합-결과-실행-계약)·[291 §6.2](291-current-data-specification.md#62-원인별-상태관계-근거와-결과-데이터)·[257 §4.4](257-r10-functional-ui-prd.md#44-건강기능정신관계-결과의-표현)에 연결했다. 기존 사용자의 방향·U21·원본 미정/승인 상태 유지. 새 수치/recipe는 실제 실행·균형 승인 아님. 다음은 56일 NPC/유한 물자 경제·전력/위생·행동 밀도의 정합성.

**2026-12-08 장기 경제·경과·입력 수렴(미승인):** [300 §33](300-first-release-scope-selection-proposal.md#33-56일-유한-경제인물-경과행동-밀도의-통합-검산)의 56일 3인 수요/원천별 prefix·개인 포장 및 독립 분 경과, 배급5/3/물6 예외·H165/67 및 전지46/비누6/NPC 가방·수건 각2 추가·명시 반복 계획 권고를 [290 §26](290-current-technical-design-specification.md#26-장기-유한-원천과-계획-실행의-경계)·[291 §6.3](291-current-data-specification.md#63-장기-수량-overlay와-개인-배정-경계)·[257 §4.5](257-r10-functional-ui-prd.md#45-장기-회차의-계획과-수령-입력)로 정렬. 실제 접근/권리/운반·부상/NPC·서비스/전체 runtime·UI/밸런스는 미검증. 소형 원본·U21 유지. 다음은 실제 콘텐츠/정적 구성/논리 데이터와 환경·manifest/필수값·권리의 선택 장부.

**2026-12-08 사용자 범위 정정 및 잔류 경로(현행 우선):** [300 §34](300-first-release-scope-selection-proposal.md#34-개인위생-범위-정정과-사전-비축잔류-생존의-선정)에서 일상 개인위생/손 씻기·말리기 및 필수 비누·수건/위생용 물 예산을 제외, 환경·오염/질병·특수 기능은 조건부 보존. 26 목적(I20/R6), 20 exact 후보(16/1/3), 기존 원본 보존. 사전 비축/잔류를 유효한 경로로 두고 배급·외출·채집/수색을 개인 성공 필수 조건에서 제외. 3/14/64일 비축·56일 외부 유입/외출0 독립 비교와 수정 활동 예산은 미승인 H, 실제 저장/권리/지역·NPC/환경/제품 인수 미완. [290 §27](290-current-technical-design-specification.md#27-개인위생-제외와-잔류-원천-실행-경계)·[291 §6.4](291-current-data-specification.md#64-비축-원천과-필수-구성-범위-정정)·[257 §4.6](257-r10-functional-ui-prd.md#46-비축과-잔류-플레이의-표현)·[292 §20](292-current-design-system.md#20-개인위생-제외와-비축-표현-범위-정정). 이전 §31/33의 위생 의무/단일 공급 경로 가정은 비교 이력. 기존 D24~27/U21/승인 false·실제 null 유지.

**2026-12-08 콘텐츠 전수 선택(미승인):** [300 §35](300-first-release-scope-selection-proposal.md#35-기존-443개-콘텐츠의-전수-선정-및-초기-배정-계약)·[구조화 overlay](research-data/current-content-selection-overlay-v0.1-2026-12-08.json)에 443 exact ID 전수 처분, 기존20+출시 확장14 구성 검토(생수/즉석식량/용기·가방·외투·기록), 미등록 음료1, 우선 과제11, 시설15/조건부 차량6 및 3/14/64 혼합 비축·유한 배정/배급 단위를 정렬. [291 §6.5](291-current-data-specification.md#65-전수-콘텐츠-선정과-초기-배정-필수값)·[290 §28](290-current-technical-design-specification.md#28-선정-콘텐츠와-초기-원천의-입장-계약)·[257 §4.7](257-r10-functional-ui-prd.md#47-다양한-콘텐츠와-초기-비축-표현)·[292 §21](292-current-design-system.md#21-콘텐츠-선정에-따른-표현-범위-연결). 기존 원본 443/22/23/359, §34 위생 제외·잔류 및 U21 유지. 새 정본/실제 개체/지원 승인 없음. 다음 냉장·조리/저장수·개봉 과제·음료 등록 및 actual 필수값/지역·권리/정적 패키지.

**2026-12-08 사용자 정정/가정 식품 선정:** [229/U236](229-survival-action-abstraction-scope-correction.md) 및 [300 §36](300-first-release-scope-selection-proposal.md#36-가정-식품냉장조리와-조작-추상화-정렬) 우선. U210-T01의 캔 개봉 준비1/작업2/확인1분과 마모 카운터는 연구 이력 전용, 현행 실행/인수에서 제외. 통상 개폐·인출은 목적 흡수, 실제 도구 조건·의미 있는 봉인/접근만 유지. 냉장/조리/저장수의 12 정의 연결 H·미등록 음료2 키 후보 및 단일 목적 실행 계약은 미승인. 원본443/26 목적/§34 위생 제외·잔류/U21 유지. 실제 지역/권리·원천/제품 검증 미완.

**2026-12-08 현재 콘텐츠·초기 월드 입장 정렬(미승인):** [300 §37](300-first-release-scope-selection-proposal.md#37-실제-지원-후보초기-비축환경지역-입장-선정) 및 [입장 선정 장부](research-data/current-world-admission-selection-v0.1-2026-12-08.json)의 46 정의 연결(16 I/1 준비/19 출시 검토/10 조건부), MF14 필수/조건부/범위 제외, 거처의 저장점·질량/가방 격자 구분과 혼합 비축 56일 독립 검산. 환경 6/4 축과 actual OSM/권리/장소·원천/실제 실행 미완을 구별. [290 §30](290-current-technical-design-specification.md#30-실제-선정-패키지와-거처-저장-입장-계약)·[291 §6.7](291-current-data-specification.md#67-선정-입장-데이터와-필수값)·[257 §4.9](257-r10-functional-ui-prd.md#49-거처-비축과-선택-지원-표현). 원본443/26/359·229/§34/36의 위생·미세 조작 제외 및 U21 유지. 다음 묶음3 UI·아트·음악 제작 범위와 선정·권리/인수; 실제 지도/승인 및 패키지 게이트 별도.

**2026-12-08 표현/명명 선정 권고(미승인):** [292 §23](292-current-design-system.md#23-ui아트음악과-콘텐츠-명명-선정)·[300 §38](300-first-release-scope-selection-proposal.md#38-표현-방향과-명명제작-범위-선정)에서 UI-A/A+Balanced·ART-A/2D·한국어/절제 음향·시간순 복기, 443 원본 명칭/67 표시명·480 가상 이름 조합/개인 공개, 120/29 전수 및 소형61+4 PNG/11 음향 역할·출시19 공유 표현 후보를 정렬했다. 실제 에셋/이름 적용·권리/비용/사용자/양 OS 인수 및 최종 승인 없음. 26 목적·위생/미시 조작 제외/U21 유지.

**2026-12-08 제작 선정안(미승인):** [292 §24](292-current-design-system.md#24-제작-도구원본출력비용권리-및-검수-선정)·[300 §39](300-first-release-scope-selection-proposal.md#39-제작-도구수량비용권리-및-검수-수렴)·[장부](research-data/current-asset-toolchain-budget-selection-v0.1-2026-12-08.json): 기존7+3 master/61+4 PNG/11 음향 역할, 확장19의 +6/+7 조건부 식별형, Csound/FFmpeg 후보, 0원 추가 지출 상한 권고 및 21/24 요청 cap, 기본29.85~63.5시간 H와 기존 12gate/권리 및 검수. 16/16 정적 참조·산술 검산; 실제 제작/도구 설치/권리 승인/비용 실측/사용자·runtime 검증 없음. 기존 U21/S3 및 승인 상태 유지. 다음 묶음4 엔진/기술 스택/저장/패키징 선정.

**2026-12-08 제품 스택 선정안(미승인):** [290 §31](290-current-technical-design-specification.md#31-제품-런타임기술-스택-선정)·[291 §7](291-current-data-specification.md#7-물리-저장-기술-선정과-패키지-경계)·[300 §40](300-first-release-scope-selection-proposal.md#40-제품-엔진기술-스택-선정-수렴)·[장부](research-data/current-product-technology-stack-selection-v0.1-2026-12-08.json): Electron/React/점진 TS/SQLite/Leaflet/Forge 선정 권고, 단일 utility authority/IPC, actual embedded SQLite·정적 OSM·양 OS/arch·권리/내구성/성능 미검증. 기존 14권위/33논리 객체·61+4 PNG와 X01~13 유지, 24/24 정적 검산. U21/S3 유지. 다음 묶음5 출시·비용·운영, 6 동결/승인.


**2026-12-08 출시/잔여 결정 감사:** [300 §§41–42](300-first-release-scope-selection-proposal.md#41-출시비용운영-선정)·[장부](research-data/current-release-and-remaining-decisions-v0.1-2026-12-08.json)로 51 주제·B01~11/D-A~F 및 기존 P게이트 최신 처분 연결. 일반 조사 수렴, actual 정본/자료/권리/승인 및 U21 미완. Windows MSIX·macOS 비용 갈등과 법적 자격 미승인. 22/22 정적 검사. README 현행 진입점 정정.

**RC4 실제 CI 인수 증거 (2026-12-08):** [적재 감사 실행48006230510](https://github.com/JDeun/survive-game-project/actions/runs/48006230510) 및 job147272998290 완료/success, 고정 commit `1cd4579dad42a751652d7508ae616ea1cae6020c`의 "Load selected research projection twice" 단계 success. Python sqlite3 메모리 투영 두 번 실행 및 stdout `cmp` 일치, 원천 blob 검증·46구성/39 원천/40 기본 몸체 및 독립 비축16/58/250(총364행), 51 사건·26 행동·20 fit의 선언된 적재 검사, FK/무결성과 부정 probe6개(중복 ID/없는 원천/held 구성/음수 질량/중복 배치/없는 사건 참조) 성공. 기존 [Prototype checks48006230426](https://github.com/JDeun/survive-game-project/actions/runs/48006230426)도 동일 commit success. [증거 장부](research-data/current-design-static-projection-audit-evidence-v0.1-2026-12-08.json). raw job logs 직접 요청은 connector에서 거절되어 stdout SHA256/출력 전문은 미취득; 결과 digest를 추정하지 않는다. 13 행동·사건 기대 사례는 게임 handler 실행으로 확인한 것이 아니며 실제 제품 DB/OSM·권리·환경/recipe·개발 및 최종 승인 미완. B05의 연구용 정적 적재 검증 부분만 충족, 실제 선정 정본 동결과 U21/P2-E/P3 별도.

**지역 민생·사회경제 상세 작성안(미승인, 2026-12-08):** [96 §9 지역 민생 상세](96-long-term-social-economy-and-finite-resource-survey.md) · [구조화 장부](research-data/local-civil-society-transition-rules-v0.1-2026-12-08.json). 26 고정 사실의 방침/지역 효과 분리, 7 독립 상태축, 기존 31 관련 사건/effect 참조, 실제 운영자·권한·시간창·의존 capacity 및 원인 min, 유한 물자/인계·공적 도움/협력·정보의 독립 상태. I 기부/배급, R 물물교환, 현금/자동 가격 보류; 단일 붕괴 게이지·일괄 적대화/공급 생성 없음. 33/33 정적 JS 대조, 실제 지역/운영자/권한/원천/실행·56일 플레이 및 승인 미완. U21 유지.

**지역 인구·NPC 장기 행동 상세 작성안(미승인, 2026-12-08):** [118 §7](118-population-lod-aggregation-and-identity-study.md#7-지역-인구-편성개별-npc-및-배경-생활의-상세-설계-2026-12-08) · [구조화 장부](research-data/local-population-npc-lifecycle-rules-v0.1-2026-12-08.json). 기존 RC3 3인 유지, 별도 13/25/45인 밀도 비교(25=1 P+8 개별 NPC+16 익명 기준 권고), 8 역할/동기·5 가구/4 cohort 유한 source, 1회 ID 식별/실제 개인·배경 시계/재고 분리. 최신 FI-SURVIVAL-A 유지, 별도 360분 익명 필요·소비 proxy와 56일 산술(실제 physiology/사망/terminal/게임 실행 아님), 43/43 검산. 실제 지역·인구 규모·배경 기능 채택/인물/자리/원천/권한/fit·품질·관측·실행 및 사람/기기 인수 미완. U21 유지.

**지역 물자·소진·유통·가치 상세 작성안(미승인, 2026-12-08):** [50 후속](50-item-distribution-medical-and-supply-study.md) · [구조화 장부](research-data/local-stock-distribution-and-value-rules-v0.1-2026-12-08.json). 기존 25인 개인/가구·cohort 18원천 유지, 16 exact 구성·4 가상 역할의 독립 초기 물량/3 배타 profile, reference site 물170.4L/105000 game kcal/421몸체, 4×56일 유한 인계/품질·가치/교환 비교, 77/77 검산. 실제 지리 재고 추정/자동 생성·가격 없음. 실제 배정/형상·권리/품질·기능/지원 선택·승인 및 장기 플레이 검증 미완. U21 유지.

**정보 생성·전달·장기 변화 상세 작성안(미승인, 2026-12-08):** [44 후속](44-communications-radio-and-rumor-study.md#2026-12-08-후속--고정-역사와-지역-생활에-연결한-정보-상세-설계) · [구조화 장부](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json) · [300 §54](300-first-release-scope-selection-proposal.md#54-정보-생성전달왜곡과-장기-변화-상세-작성). 기존 6국면/26 사실·원문 보존, 일반25/W06 종료 전용, 07·19시 각4분/112 예정창과 유한 전원, 22 민간 사건/3 context 참조·16 작성 문안, 개인별 수신·시점/정정·원출처와 현재 미확인 분리. 27/27 정적 검산, 8 장면은 미실행 기대 사례. 실제 채널·원천/매체/발행 권한·개인 지식 결속과 승인/제품·전체 플레이 인수 별도. 초기 인물·물자 추가0, 필수 청취/외출·자동 망각0, U21 유지.

**복수 방송·기기·수신 장애 상세(미승인, 2026-12-08):** [44 추가](44-communications-radio-and-rumor-study.md#2026-12-08-추가--복수-방송-채널과-수신-장애) · [275 §10](275-r10-desktop-communications-information-detailed-design.md#10-복수-채널수신-불량과-공통-기기-패널-상세-2026-12-08) · [정보 장부 확장](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). 기존 공공 A의 112개 예정창과 한 채널 통합 표본을 보존한다. 공공/지역/민간의 세 역할(A 112/B 112/C 56, 합계 280개 예정창), 한 기기의 한 채널 선택과 한 인물의 주의 대상 1기기, N.device 공통 조작과 조건부 유한 채널 찾기, 실제 통신 제약·부분 수신·원인별 복구를 상세 작성했다. 추가 검산은 정적·산술 26/26이며, 기존 27개와 합산한 제품 인수가 아니다. 실제 기기 UI·송수신·지역 결속과 전체 플레이는 미실행이다. 실제 지원과 범위 승인은 남아 있으며 U21을 유지한다.

**초기 정보 접근·부분 인수 상세(미승인, 2026-12-08):** [44 초기 정보](44-communications-radio-and-rumor-study.md#2026-12-08-추가--초기-정보-접근과-편집-인수의-실제-범위) · [118 §8](118-population-lod-aggregation-and-identity-study.md#8-개인별-초기-채널-지식과-공용-수신기-접근-2026-12-08) · [정보 장부 확장](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). 기존 25인 reference와 stock.reference에 선택 적용하는 9인 개인 초기 지식·공용 수신기 배치를 작성했다. 주소·표방명·편성·기기 접근은 각각 구별하며 기존 라디오 2대·전지 6개 안에서 1대/1개 설치와 N04의 제한 관리권만 연결한다. RC3·인구·물자 원본은 보존한다. 편집 인수의 본문 조각과 메타데이터, P7 확정 상태에 묶인 다음 실제 프레임, 후속 청취자의 실제 수신 조각을 연결했다. 추가 25/25 정적 참조·산술 대조이며 8개 기대 장면은 미실행이다. 실제 지역·권리·UI·엔진 및 최종 지원 선정은 별도이며 U21을 유지한다.

**정보 반응·재시도·관계 정정 상세(미승인, 2026-12-08):** [283 §7](283-r10-npc-templates-and-intent-first-dialogue.md#7-정보-갱신과-npc-제안진행-작업의-구별-2026-12-08) · [284 §12](284-r10-dialogue-intent-action-response-mapping.md#12-소식정정-수신-뒤의-반응과-판단-연결-2026-12-08) · [정보 장부 확장](research-data/information-lifecycle-and-history-bindings-v0.1-2026-12-08.json). 기존 정보 수신을 개인 기록·현재 판단·미실행 제안·진행 Job·방향별 정보 기대에 연결했다. 필요 증가와 재시도 근거를 구별하고, 같은 소식/시계·제안 ID·제안 만료로 실패 억제를 초기화하지 않는다. 실제 새 허용량·자기 조건·알려진 시간창은 관련 목적만 재검토한다. 6개 응답 문안과 10개 미실행 판단 장면, 13개 반복 근거·6개 관계 기여 산술을 작성했다. 추가 정적 참조·산술 대조는 20/20이며 실제 NPC 정책·엔진·대화·UI 실행은 없다. 초기 지식·물자·기존 정책과 U21을 유지한다.


## 14. 첫 출시 기획·상세설계 작성 완료본 (2026-12-08)

현행 선정 ID는 **DESIGN-COMPLETION-2026-12-08**이다. [통합본 300 §58](300-first-release-scope-selection-proposal.md#58-첫-출시-기획설계-통합본과-완료-기준-2026-12-08)의 범위와 [완료 장부](research-data/current-design-freeze-readiness-audit-2026-12-08.json)의 completionRevision을 함께 읽는다. 이전 3인 통합 표본과 출시 실제 인구·물자는 합산하지 않는다.

| 책임 | 이번 판본의 구체 선택 |
|---|---|
| 세계 | WAR-KR-01의 단일 56일 역사, 6국면·26개 사실·12상태축 유지. 사전 배경·기관·국면별 생활 압력·정보 공개와 종결의 의미까지 작성 |
| 회차 | 한국어 턴제 싱글, 1명 직접 조작. 3/6/9/12월 1일 18시 시작의 네 저작 계절. 지역·원천 판본은 회차 종료까지 고정 |
| 지역 | 실제 OSM XML을 확보한 서울시청 주변 bbox. 검증된 건물 9개에 가상 역할을 배정하고 배경 공간 4개를 추가한 13장소, 12이동 연결 |
| 인물 | 주인공 1명, 상세 NPC 8명, 처음에는 이름을 모르는 NPC 16명. 25명 모두 독립된 동일 생리·행동 상태를 가지며, 만남은 기존 인물의 정보만 공개 |
| 물자 | 기본 배정 1,960몸체. 실제 유한 원천·소유·보관·휴대·맞음·개별 지식을 연결. HP의 기존 3/14/64일 비축 선택은 기본 HP 음식·물만 배타 교체 |
| 사건 | 51개 전체를 처분: 첫 출시 사용 51개(Q1 답변 A 확정, 2026-12-11). 이전 처분(사용28/후속15/대상부재8)은 폐기. 선정 결과 17recipe와 34대상의 조건·잔류·해제·정보 범위를 연결 |
| 행동 | 기존 26목적 유지. 강제 취득·저항·철수의 공동 3분 결과, H 부상, 운반·관측·재시도 경계까지 작성 |
| 방송 | A/B/C 세 채널, 실제 기기별 한 채널 동조. 유한 수신·편집·송출 계획과 기기·전지·개인 청취·장애·부분 정보·정정 계약 |
| 표현 | UI-A 확정(Q12 A)·ART-B 확정(Q13 B, 2026-12-11), A+Balanced, 한국어. 선정 제작 계획은 래스터 92출력·음향 11역할이며 실제 제작물 수와 구별. (본 행의 종전 "ART-A" 표기는 Q13 B 결정 이전의 권고로, Q13 B가 우선한다.) |

거처 잔류·비축 사용·청취하지 않기·외출하지 않기도 유효하다. 배급·방송·특정 NPC 협력을 성공 필수 조건으로 삼지 않는다. 기본 외부 물자 유입은 0이며, 재방문·저장 불러오기·새 요청으로 자원이나 시도를 재생하지 않는다. 장기 비축 일수는 비교용 명칭이며 체감 생존기간이나 성공 보장이 아니다.

51개 기존 결정 주제와 14개 조건부 주제의 처분은 완료 장부가 소유한다. 차량·GPS 실위치·무한 모드·특수 재난·자연 획득·물 처리·능동 조리·충전·새 제작/분해·청취 매크로·개인 원격 통신·LLM 입력은 이번 출시에서 전부 활성화하지 않는다. (단, LLM 입력은 Q10 B 확정(2026-12-11)에 따라 첫 출시부터 포함하는 것이 기본값인 조건부 확정이다. 본 문장의 "LLM 입력 전부 활성화하지 않는다"는 Q10 결정 이전의 서술로, Q10 B가 우선한다. — C18a.) 기존 방향은 보존하고 구체 선정 범위만 노출한다. 농어업·상시 생산 경영, 일상 손 씻기/말리기, 식사마다 캔 따기 미세 조작은 계속 제외한다.

여기서 완료는 **첫 출시 범위·상세 규칙·시나리오·초기 데이터 작성과 정적 결속의 완료**다. 실제 실행·56일 플레이·밸런스·양 OS·접근성·S3 제작·상용 배포는 후속 단계다. 해당 단계의 미실행을 “세계관이나 필수 설계값이 아직 비어 있음”으로 되돌리거나, 설계 검산을 실제 게임 인수로 올려 적지 않는다.

## 15. 제품 기술 상세설계와 구현 인계 기준 (2026-12-08)

사용자의 “남은 작업 진행해” 요청에 따라, §14의 첫 출시 게임 설계를 바탕으로 제품 구현에 필요했던 세부 기술 선택을 작성했다. [기술 완료 장부](research-data/product-technical-design-completion-v1-2026-12-08.json)와 [출시 통합본 §59](300-first-release-scope-selection-proposal.md#59-제품-기술-상세설계와-출시-조건-확정-2026-12-08)를 현재 인계 기준으로 사용한다. 56일·25명·유한 물자·선정 26목적·51사건(Q1 A 확정, 2026-12-11)·A/B/C 방송·후속 기능 처분은 바뀌지 않는다.

제품용 물리 SQL, 기존 33논리 객체/289필드의 저장 위치, 엄격한 저장/전송 판본, 원자 commit·재시도·백업·삭제, 실제 판본을 고정한 Electron/node:sqlite·패키징, 26목적/20대화 의도의 정확 입력과 10작업공간/4공통 책임의 공개 투영을 정했다. 진행 중 작업의 pause/resume/cancel은 기존 목적을 제어하는 기술 API이며 새로운 게임 목적이 아니다.

출시 표시명은 **'Til When?'**, 한국어 오프라인 단품 USD4.99를 설계값으로 선택했다. 사용자 확인 조건은 한국 거주 개인·게임 관련 사업 등록 없음, Apple 유료 멤버십 없음, 출시 전 선납/새 구독0원·판매 후 매출에서 수수료 공제 허용이다. Windows MSIX/Microsoft Store와 macOS 서명·공증 DMG/itch.io 경로는 선택했지만, 현재 등록·등급·계정·비용 조건으로 공개 판매는 보류다. 두 OS의 지원 설계와 동시 공개 가능성을 같다고 표시하지 않는다.

다음 작업의 성격은 **실제 제품 구현, 실제 자산 제작, 통합 플레이/양 OS 인수, 출시 요건의 실제 이행**이다. 구현에 앞서 다시 고를 물리 DB·드라이버·전송 형식·제작 규격은 남기지 않았다. 실제 실행 중 드러나는 결함·사용성·밸런스 조정과 후속 기능의 별도 설계는 이 판본의 완료 의미에 포함하지 않는다. 이번 작업은 기존 U21/S3/공개 단계의 권한을 변경하지 않는다.

## 16. 완료 판정 재검토와 현재 인계 기준 (2026-12-09)

사용자의 “정말 조사·연구·기획·설계를 더 할 것이 없는가”라는 질문으로 완료 판정을 독립 재검토했다. 문서 수·필드 매핑·닫힌 스키마·격리 SQL 통과만으로 정상 사용 흐름의 완전성을 입증할 수 없었다. 원래 준비 문맥의 재전송 보존, 다음 회차/삭제 후 준비 생성, 실제 사용자 휴식의 세계 정지, 일반 동시 접수 순서, 편집 이름 전달, 닫힌 회차의 재개 응답에 실제 누락 6건이 있었다.

[재검토서301](301-product-design-readiness-review.md)와 [현재 검토 장부](research-data/product-design-readiness-review-v1-2026-12-09.json)가 수정된 계약·원천·검산·한계를 소유한다. 기존 56일·25명·26목적·20대화 의도·28선정 사건·A/B/C 방송·63컴포넌트는 유지한다. 추가한 preparation.open/world.control은 준비 및 세계 실행 제어이며 게임 목적을 늘리지 않는다.

현재 확인한 결손은 명세에 반영했고 구현 기준은 구체화했다. 실제 전체 플레이·생존/경쟁/재미·사용성·성능·운영체제 내구성 연구와 실제 권리/판매/계정/비용 조건은 여전히 수행 대상이다. 기존 U21 개발 착수 동결·S3 제작 범위·공개 판매 보류는 변경하지 않았다. “모든 조사와 설계가 영구히 끝났고 코딩만 남았다”는 의미로 완료를 사용하지 않는다.
