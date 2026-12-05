# 244 — R10-2.7 전체 요구사항 통합 감사: 구조·원천 재조회 및 의미 감사 1차

2026-12-05 KST · 기준 main `b2525d0823e21933a0f7d517f55a2ed1dbc113ff` · [감사 장부 v0.1](research-data/r10-ui-integration-audit-v0.1-2026-12-05.json) · [기존 359행 v0.6](research-data/r10-ui-requirements-inventory-v0.6-2026-12-05.json) · [#12](https://github.com/JDeun/servive-game-project/issues/12).

**상태: R10-2.7 진행 중.** 원천 조회와 구조적 전수 검사, 일부 의미/권한 대조를 완료했다. 모든 조항의 의미 감사, 정본/구조화 원천의 양방향 추적, 카탈로그별 조건 검사는 미완료. R10-3 분류 및 정보 계층, 화면 배정, 시안, 제품 구현으로 진입하지 않는다.

## 1. 전수 구조 감사

- v0.1~v0.6 요구사항 배열 49→98→167→243→306→359. 이전 배열 prefix 완전 동일 5/5. 238~243 보고서의 표 ID 순서·집합이 각 해당 tranche와 정확히 일치 6/6.
- 고유 ID 359/359, 필수 필드 누락0, 출처 1,185 연결·169개 서로 다른 경로·현재 트리 blob SHA 불일치0·출처 절 미기입0. 관련 ID 816/816 유효, 자기 참조0. 816개 모두 후속→기존 방향(역참조 없음). 순방향을 보존하며 장부에 359개 ID의 역조회 인덱스를 별도 생성. 상호 참조를 원본에 복제하거나 선후 관계를 실행 의존성으로 해석하지 않는다.
- 상태: 사용자 방향23/연구 후보210/계약 제약89/보류35/제외2. 유형: 입력76/정보134/피드백72/제약77. 모두 authored_not_executed, 화면 배정0. asset/social/experience trace의 requirements 배열 참조 누락0(해당 참조 필드 검사이며 원천의 의미/완전성 검증 아님).
- 문구 NFKC 정규화 후 문자·숫자 이외 제거, 제목/requiredBehavior/boundary/acceptance 각각 완전 동일0. 서로 다른 359행의 64,261쌍에 제목/행동/수락기준 문자 3-gram Dice 최대값 ≥0.27 스크리닝. 14쌍. 한글 표기/낱말 유사성 도구이며 임계값은 탐색용 임의 기준; 의미 중복/상충의 부재 증명이 아니다.

## 2. 원천 인덱스와 판본

- 기준 v0.6 초기 230개: 기존 selected-clause 159, pending71. 이번에 미처분 71개 본문을 전부 조회하고 선택된 조항/키워드·제목으로 1차 분류, 70개 고정 SHA 일치. 문서237은 초기 `798405a...`에서 현재 `47510dc...`로 변화; 정확한 문자열 prefix 대조 결과 §6의 R10-2 착수 기록만 append. 기존 참고작 근거 변경 없음. 이를 별도 절차 기록으로 처분한다.
- 236개 현재 직하 Markdown 중 신규 238~243 6개는 연구 산출물로 대조 완료(ID와 순서). 새 독립 도메인 원천으로 중복 계산하지 않는다. 244 및 감사 장부는 이 기준 이후 작성.
- 71개 전부는 기존 ledger 요구사항의 직접 출처 경로로 연결되지 않았다. 관련 의무/검증/역사 문맥의 추가 추적 필요. **71개 조회 성공을 71개 의미 검토 완료로 집계하지 않으며 기존 159/230 수치와 v0.6은 그대로 유지한다.** 감사 장부에 경로, 고정/현재 SHA 및 retrieval disposition을 남김.
- 초기/시제품/거시(2,4,7,9,10,11,13,14,15,17,19,28,105,119,121,122,131,132,147,148,149,152,153,157,158,160,161,162,163): 과거 규칙/시안/계수와 정본·검증을 구분. 2·28 상단 D27 및 83 D01/D18 유지, 149의 가상 역사 초안 승인 상태 유지, 157/158/162의 혼합형 시간·일별 입력량은 연구 후보. 4 §3 비교 화면은 채택 아님.
- 지리/기상(58,59,60,89,123~126,135,167,168,172~189,191,192): 데이터 취득/품질/권리/기후 통계·정밀도와 작중 관측/기능 분리. 123/135/179 등의 이전 다원천 기술 후보는 최신 OSM 기본 방향을 뒤집지 않으며 실제 패키지·권리 승인 아님. 172 일별 집계가 분 단위 실제 관측 아님. 174 P2 선행·P3 보류. 중간 번호 없는 문서는 추가 분모에 포함하지 않음(정확한 71개는 JSON 참조).
- 기술(62,73,81,82,83,88,92,93,94,97): 정본·렌더링·상세화·저장과 실제 관측, 유한 자원·예약·미지원·권리의 경계를 확인. 97 L40,58은 지도 줌/로드/표시가 실제 생성/시간/난수 원인이 아니라고 규정한다. 계산 알고리즘을 곧바로 화면 요소로 도출하지 않음.

## 3. 중복·상충 1차 처분

14개 어휘 유사 후보는 서로 다른 대상/시점/책임을 유지하는 방향으로 판정했다(장부에 쌍별 사유). 예: PREP-008/TRD-001은 재난 전용 상점 종료 계약을 공유하나 작중 거래 책임이 추가된다. MAP-004/ITEM-008은 공간 지식과 품목 상태를 분리한다. PLC-001/EXP-002는 실제 공간 책임과 연출의 구분. 아직 삭제/병합 없음.

어휘 유사도와 별개로 다음 8개 공통 계약 묶음을 수동 대조했다. 이를 후속 공통 규칙 참조 후보로 기록하며 하나의 화면이나 동작으로 통합한다는 의미는 아니다.

- ACT-009, TIME-004, COMP-007, ACC-009, SET-004, EXP-005: 순수 UI/현실 숙고와 권위 시계 분리; 실제 관측/확정 행동만 전이
- MAP-007, ACT-002, ERR-001, INF-007, NPC-002, EXP-001: 개인 관측에 따른 공개 투영; 숨은 상태의 버튼/추천/음향/오류 우회 누출 금지
- PREP-003, INV-001, INV-004, NAV-005, NAV-006, ACC-003: 격자/배치 유효성, 초안과 확정 분리; 자동 탐색 실패는 불가능 증명 아님
- PREP-008, TRD-001, DEV-004: 준비 전용 예산, 현장 거래, 실제 결제 권리 분리
- ACT-004, ACT-008, SAVE-002, SAVE-003, ERR-003, ERR-004, ERR-005: 명시 확정/실패/중복 방지 및 호환·저장; 시스템 오류를 작중 실패로 위장 금지
- SVC-004, COMP-004, CARE-004, MOVE-004, DLG-006, TRD-005: 제안/동의/예약/실제 이행 및 권위 결과 분리
- RUN-003, SCOPE-003, EVT-001, EVT-002, EVT-003, END-008, END-009: 단일 불변 거시 역사와 가변 국지 결과, 새 회차/해금 분리
- ENV-007, SCOPE-002, ASCOPE-001, USE-005, DEV-002: 연구·후보·지원·실제 instance·실행 승인 분리

우선순위는 사용자 확정 정정/현행 정본 > 승인 범위 > 후보 > 이전 가설/시제품. 같은 시간 계약과 공개 투영의 반복은 서로 다른 수용 기준일 수 있으므로 근거를 잃는 기계적 병합 금지. PSY-004/ACC-010/ACC-009의 실제 타이머는 동의/해제 가능한 별도 연구 후보이고 기본 턴의 숙고/접근성 무벌점과 충돌하지 않도록 한다. ENV-007/ASCOPE-001/SCOPE-002는 미승인 기능의 실행을 만들지 않는다.

## 4. 명문화 공백 후보 (아직 359행에 반영하지 않음)

| ID | 원천 | 후보 보완 | 연결 |
|---|---|---|---|
| GAP-01 | docs/02-systems-design.md:L181–189; docs/17-sensitivity-experiments.md:L7 | 게임 점수·상태 지표·가상 생존 결과/확률을 현실 생존 확률이나 안전성으로 표시하지 않음. 기존 가상 범위/확률표 비공개 제약과 관련되나 수치 의미의 직접 금지가 약함. 실제 수치·표시 형식 추가 승인 아님. | ONB-001, ACT-003, END-007 |
| GAP-02 | docs/04-prototype-validation.md:L249; docs/172-rolling-weather-calendar-and-worldview-admission-study.md:L9–12 | 일별 합성 집계·현재 작중 관측·수신 예보·실제 기상 원천의 시간 해상도와 가상 가정을 혼동하지 않음. 일별 합성 수치를 특정 분의 기상·실제 예보처럼 표시 금지. 원자료 지표 전부 노출 아님. | ENV-001, ENV-005, ENV-008, DATA-005, EXP-007 |
| GAP-03 | docs/02-systems-design.md:L49; docs/172-rolling-weather-calendar-and-worldview-admission-study.md:L9 | 재난/전쟁의 가상 시작과 플레이 가능한 회차 시작, 작중 달력 및 경과일의 구분. 관계와 구체 표시 정밀도 미정. 미래 종결 시각 공개나 날짜 선택 기능 승인 아님. | RUN-003, RUN-006, TIME-001, END-002 |
| GAP-04 | docs/28-scenarios-events-and-long-term-world-study.md:L325–329 | 인과·규칙·관측의 공정성이 생존 보장이나 모든 위해의 사전 경보를 뜻하지 않음을 명문화. 종료 원인/힌트가 최적 생존 경로 존재를 보증하지 않음. 세부 난이도/치명성 미정. | ACT-003, END-004, END-005, SOC-010 |

각 후보는 기존 ID에 조건·부정 요구로 추가할지, 독립 요구로 구분할지 의미 감사 후 판정한다. 359개 분모 유지, 신규 기능/정확한 수치/화면/알림/실행 승인 0.

## 5. 다음 종료 조건

1. 원천↔요구사항 양방향 절 단위 의미 대조: 기존 159의 근거 충분성 및 새로 조회한 71의 관련/역사/기술/제외/보류/공백 처분, 237 절차 판본 및 후속 보고서 분리.
2. 359개 행의 behavior/boundary/acceptance와 관련 ID 전체에 의미 관계(중복/공통 제약/충돌/조건/제외) 및 정확한 근거를 부여. 스크리닝 이외의 낮은 유사도도 검토.
3. 정본·구조화 장부 및 전체 카탈로그 지원/조건/대상별 처분 확인. 연구의 524행·259×12 축·미정31/1119·23 operation 등을 화면/기능 승인 수로 사용 금지. U237의 survival-purpose/outcome 구조화 원천도 문서237과 별도로 추적.
4. 공백 후보와 실제 충돌 처분을 반영한 차기 inventory revision을 작성하고 추적성/부정 요구/상태 회귀를 재검사한 뒤 R10-2 수렴 여부 판단.

#12/#13 open, U21 동결, R00·P1 R6·P2-E 마지막·P3·OSM/권리·카탈로그 게이트 유지. 제품 코드/DB/새 브랜치/PR·실제 사용자/기기 검증 없음. 기존 v0.6 불변. 이번 작업은 정적 데이터 계산과 원천 조회/선별 대조이며 모든 의미 검증이나 전체 R10 완료가 아니다.

## 6. 요구사항 의미 통합안 및 중복/상충 감사 후속 (2026-12-05)

[기계판독 의미 통합안 v0.1](research-data/r10-ui-semantic-consolidation-plan-v0.1-2026-12-05.json) · [작성 커밋](https://github.com/JDeun/servive-game-project/commit/b9cdb9e98b219e3faa7887d7bec6d09762e10ae2). [248 §7](248-r10-source-authority-and-evidence-sufficiency-audit.md)에서 전체230 원천에 지정 조항/주요 근거 처분 기록을 확보한 뒤 진행. §1~5의 최초 감사 기록 및 v0.1 audit 원본을 보존한다.

- 기존51 접두어/359행의 책임 대조. 64,261쌍의 기존 3-field Dice 기준(0.27) 14개 후보 재계산·정확히 동일한 쌍 확인. 기존 816 related 중 제목/behavior/boundary/acceptance 최대 Dice <0.12인 관계 713개: 어휘 유사도는 의미 검토의 대체가 아님. 연결되지 않은 63,445쌍 중 4-field Dice ≥0.20은120개로 진단용 후보. 수치는 기준 임계값에 의존하고 모두 중복이라는 뜻이 아님.
- 기존 8개 공통 계약/14쌍 처분 유지, 추가 **50개 명시적 교차 계약 비교군**에 포함된 고유 쌍296(4-field Dice <0.12인251, 기존 직접 연결 없는171). 대표 비교의 관련 책임/시점/대상·수용 기준을 함께 읽고 공유 제약/별도 과제·문구 상충을 기록. 이는 296개 쌍 각각에 완전한 의미 판정 또는 816개 링크/64,261개 쌍 전부의 의미 증명이라는 주장이 아니다.
- GAP20 + REF39 + CONFLICT3 = **62개 후보 → 25개 통합 변경 묶음**. 원천 감사 문서의 정확한 blob/행, 기존 관련 ID 및 우선 반영 대상 연결. 25개는 통합 편집 작업 단위이며 신규 요구사항/메뉴/화면 수 아님. 기존359개 ID/지위/유형 유지. 이번 범위에서는 새 독립 ID 추가/삭제·병합(식별자 제거) 권고 없음. 공통 불변식의 참조·재사용 및 개별 맥락의 수용 기준 유지 권고.
- 상충3건의 대상4개 필드(FOOD-003/USE-004의 acceptance, SHLT-004의 acceptance, EVT-001의 boundary), 정교화4개 필드(ACT-001 후보의 parameter 단위 dedup/0개, SCOPE-001 D24 명시 제외, FOOD-002 실제 확정 이전/명시 손실 경계, POWER-004 지속 모드의 실제 구간/원천)를 before/after의 8개 수정 제안으로 기록. v0.6에는 아직 적용하지 않음. 다른 변경 묶음은 기존 ID의 조건/공통 계약/반례에 흡수할 권고. 보류/제외 상태, 사용자 확정의 상위 방향, 실제 효과/정책의 미승인 상태 불변.
- 초기 작성 preflight에서 REF-05의 변경 묶음 연결 누락을 발견해 쓰기 전에 중단했고, SC06에 포함한 뒤 누락/중복/ID 오류0으로 저장했다. 새 계획의 sourcePins, v0.6/audit 원본 blob 및 before 필드/상태를 다시 확인했다. 문구와 조건의 검증 반례는 authored_not_executed이며 실제 제품/사람/모델 실행 없음.
- 다음은 직접 참조 구조화39개 edge/22개 JSON 경로의 실제 구조 및 정본의 대상별 행동/지원/미지원/보류/위임·필드/단위·추적을 검수한다. 전체 미정 칸에 새 규칙을 작성하려는 연구가 아님. 이후 통합 제안의 정확한 출처/권위와 v0.7 반영·회귀 및 수렴 판단. 필요한 잔여 edge/조항의 의미 공백만 명시하고 이미 처분한 원천을 일괄 재조사하지 않는다. R10-2.7 최종 종료/R10-3 화면 분류·배정 미착수. #12/#13 open, U21/P1 R6/P2-E/P3/OSM·권리 및 카탈로그 게이트 유지.

## 7. 구조화 카탈로그 대상·행동·지원 범위 대조 (2026-12-05)

기준 main `0cfd494135d5a8da0a0c186fc7b832e3c8566c41`. §6의 후속 감사로 기존 자료를 읽기 전용으로 대조한다. 기존 알고리즘/문헌/카탈로그 연구를 반복하지 않고, 실제 지원·제약/조건·참여 역할과 UI 요구사항의 누락·혼동을 확인한다. 별도 연구 브랜치/PR/신규 제품 기능이나 카탈로그 선정 없음.

### 7.1 원천 및 방법

고정 기준의 JSON 원문: [행동 장부 U96](research-data/catalogue-action-coverage-v0.1-2026-12-02.json) `c5c151bb1f112`, [미정 장부 U97](research-data/action-unresolved-register-v0.1-2026-12-02.json) `c46ce8cf2172`, [P2 통합 패키지 v0.3](research-data/p2-catalogue-review-package-v0.3-2026-12-04.json) `7f75fdbffc6b`, [U225 처분](research-data/u225-catalogue-support-scope-disposition-v0.1-2026-12-04.json) `3f8a86c6d083`, [U215 차량](research-data/u215-vehicle-configuration-contract-review-v0.1-2026-12-04.json) `1930626df203`, [U216 시설](research-data/u216-facility-service-and-emp-contract-review-v0.1-2026-12-04.json) `ab87723af31e`, [U231 선정](research-data/u231-first-catalogue-configuration-selection-v0.1-2026-12-04.json) `5b9d687398e6`, [U232 정적 적재](research-data/u232-selected-static-load-package-v0.1-2026-12-04.json) `6dc3423cc95d`, [U233 상태](research-data/u233-minimum-condition-and-access-contract-v0.1-2026-12-04.json) `276f8230cfe5`, [U238 결과](research-data/u238-minimum-survival-purpose-outcomes-v0.1-2026-12-04.json) `5148ac084a56`, [U239 묶음](research-data/u239-first-support-selection-and-ration-review-v0.1-2026-12-04.json) `d441e2571aa5`, [U224 기술](research-data/u224-representative-survival-technique-contracts-v0.1-2026-12-04.json) `7dd8290f68b1`, [v0.6 요구사항](research-data/r10-ui-requirements-inventory-v0.6-2026-12-05.json) `f2f10393a7a6`. 기존 builder의 L236–324 상속/예외 의미를 확인하고 별도의 일회성 JavaScript 읽기 전용 대조를 수행했다. SQLite 실행/재생성·게임 실행·사용자 관찰 아님.

- 형식화 키 `kind/id`로 U96 definitionInventory와 U225 staticRows 443/443을 비교(누락/추가/중복0), 16 service +16 proposal +12 task +37 technique =81 보조 행. 524행의 해당 승인/활성화/스폰 플래그 true 0.
- P2 v0.3 tables.itemProfiles[].value.familyId의 **명시적** 부모를 U96 familyBindings에 연결(185개), 명시 vehicleBindings39/spatialBindings35를 합쳐259개. 이름 prefix 추정/기본 profile fallback 없이 각 12축을 초기 profile에서 얻고 overrides24를 배열 순서대로 적용(지정 profile 교체 후 개별 rule 대체). 3,108 고유 typed-target/action 키, 96개 고유 (action, 전체 rule) 형태. 기존 actionAxes12/요구사항 ID 연결 누락0.
- 미정인 31규칙의 실제 U97 targets를 펼쳐 1,119 키 대조: 대상/행동 집합, source_reason, source_questions, resulting_source_status 불일치0, 재구성 잔여/추가0. P2 legacyActionReconciliation31의 영향 수 합1,119, resolved0. 이는 기존 U96/U97의 정적 판정 보존 확인이지 1,119개 지원 결정의 해결이나 시험 성공이 아니다.
- v0.6 직접 JSON source 참조39개/22경로 중 이번 카탈로그 관련10경로/21 edge의 실제 데이터 및 고정 blob을 재확인(불일치0): U96(1), U97(1), U215(4), U216(2), U224(1), U225(2), U231(2), U233(1), U238(2), U239(5). P2 v0.3/U232는 교차 대조 근거. 기타12경로/18 edge는 본 절의 범위 밖.

### 7.2 3,108개의 과거 행동 판정 재구성

| 대상 | 조건부 후보 | 미정 | 해당 없음 | D24 제외 | 실제 하위 대상 위임 | 합계 |
|---|---:|---:|---:|---:|---:|---:|
| 물품185 | 1263 | 884 | 70 | 3 | 0 | 2220 |
| 차량39 | 273 | 195 | 0 | 0 | 0 | 468 |
| 건물 형태18 | 53 | 21 | 18 | 0 | 124 | 216 |
| 건물 구역17 | 50 | 19 | 17 | 0 | 118 | 204 |
| 합계 | 1639 | 1119 | 105 | 3 | 242 | 3108 |

| 축 | 조건부 후보 | 미정 | 해당 없음 | 제외 | 위임 |
|---|---:|---:|---:|---:|---:|
| retain | 259 | 0 | 0 | 0 | 0 |
| original_use | 212 | 11 | 0 | 3 | 33 |
| relocate | 224 | 1 | 0 | 0 | 34 |
| transfer | 224 | 0 | 0 | 0 | 35 |
| repurpose | 127 | 132 | 0 | 0 | 0 |
| consume_input | 5 | 219 | 35 | 0 | 0 |
| salvage | 7 | 217 | 0 | 0 | 35 |
| release_recover | 97 | 93 | 34 | 0 | 35 |
| clear_space | 224 | 0 | 0 | 0 | 35 |
| discard | 259 | 0 | 0 | 0 | 0 |
| repair | 0 | 188 | 36 | 0 | 35 |
| destroy_clear | 1 | 258 | 0 | 0 | 0 |

96개 규칙 형태의 reason/conditions/effects/unresolved를 읽고 §6의 기존 계약 및 241의 행동 축 trace와 비교했다. 공통 실제 개체·현재 상태/접근·권리·개인 관측·유한 자원, 같은 개체/내용물/원천 보존, 정확한 역할/출력·손상·부분 결과는 ACT-002/006, ITEM-003~008, USE-001~004, MOVE-001~008 및 INV/POWER/REP/SALV/MAINT의 기존 책임으로 포괄된다. 96개 형태와 예외·현재 처분을 검토했으나 모든 개별 목표의 물성/상태·실제 실행 조건을 독립 검증했다는 주장은 아니다. 특히 수리188 미정, 분해217 미정, 파괴258 미정은 보편 레시피/버튼으로 만들지 않는다. 조건부 회수7과 파괴1도 기존 제한 연구 입력일 뿐 지원 아님.

### 7.3 현행 범위의 우선순위 및 실제 지원의 분모

U225 정본 처분: core_representation_review101, core_configuration_review24, core_context_review64, defer_conditional88, reference_only145, background_only7, excluded_D24 3, narrow_conditional_review7, output_only_review2, layout_review_propulsion_deferred2. 각 처분은 443개 전체(행동 대상 밖 분류·기능 맥락도 포함)이다. 과거 행렬을 최신 처분과 같은 typed key로 조인한 결과 reference_only 대상의 conditional_candidate98칸, background_only6칸, excluded_D24 17칸, output_only_review12칸이 남아 있다. 모두 과거 행동 연구 지위이며 최신 처분에 우선하지 않는다. D24 제외 3개 원래 생산 기능은 제외 유지; 같은 정의의 물리 존재/별도 허용 행위까지 일괄 삭제할 근거는 아니다. 두 산출물 전용 정의는 원천과 실제 산출을 요구하며 독립 초기 물품/재고가 아니다. 기존 ASCOPE-001, USE-001/005, ITEM-008, NAT-001의 부정 조건을 적용한다.

보조 16 서비스 중 10 narrow_service_contract_review, 6 context_only_function_deferred; 16 미등록 제안은 abstract_role_review7, priority_configuration_gap4, defer_specific_configuration3, reuse_existing_role2; 12 과제 중 좁은 검토9/돌봄계획 보류3. U225 37기술은 v0.6 assetTrace.techniqueRoutes의 ID와 연결(37/37)하되 U224 route의 historical originalDisposition과 U225 처분의 문구가 다른 것은 판본별 지위이지 임의 승인/오류 아님. 예: fire.light는 전기식 선정 모드의 재사용에 한정, food_acq.forage/hunt는 조건부 시나리오 보류, food_acq.fish는 D24 제외. U219 등 구체 표현이 최신 229의 목적 행동 추상화를 뒤집지 않음.

### 7.4 실제 대상별 P2 작업 경로와 UI 계약

P2 v0.3의 itemActionRoutes185, vehicleActionRoutes39, spatialActionRoutes35, facilityActionRoutes55를 정본 typed key와 대조: 각 집합 누락/추가/중복0 및 활성/승인0. 공간35는 모두 static_spatial_context_not_asset_action_target. 물품185의 처분은 조건부 역할 연결164/참고·제외19/유한 원천 필수 산출2. 물품 taskCardRefs21개는 모두 12과제의 유효 ID. 차량39는 참여 바인딩316개(state_subject177, container_or_storage78, energy_receiver32, space_support29), 해당 27 actionProfileRef의 누락0/활성0. 시설55의 직접 대상은 별도 55개 facility context이고 U96 3,108칸에 새로 더하지 않는다.

P2 actionProfiles의 participationBoundary, resultBoundary를 읽고 기존 요구사항으로 대표 연결을 보강한다. 아래는 현재 의미 추적이며 27개 메뉴 또는 선정 작업 수가 아니다.

| 프로필(U207-A) | 의미와 연결되는 기존 UI ID |
|---|---|
| 01, 02 | 유지/개인 관측: MOVE-003, FOOD-005, ITEM-003/008, ACT-002, MAP-007 |
| 03, 04, 05 | 이동·실제 내용물·권리/인계: MOVE-001~005, VEH-005, SVC-004, TRD-005 |
| 06, 07 | 배치/착용/해제: INV-002/003, WEAR-001/002/005, MAINT-006, SHLT-006 |
| 08, 09, 10 | 실제 내용물 소비·준비·위생: FOOD-001~008, NEED-003, CAREITEM-002, SVC-006 |
| 11, 12 | 자리 점유/선정 장비 기능: SHLT-002/006, NEED-005/007, WEAR-004/005, POWER-001/004~007 |
| 13, 14, 15 | 실제 자원 이전·물 처리·돌봄/보조: FOOD-002/008, POWER-002/005/008, HAZ-005, HLTH-003/005/006/008, CAREITEM-002 |
| 16, 17, 18 | 차량 이동/배치/서비스: MOV-001/004/008, VEH-001~010, SVC-001/004, TRD-006 |
| 19, 20, 21 | 실제 수리/대체/재료 투입: MAINT-001~006, REP-001~004, USE-003/004, MOVE-006 |
| 22, 23, 24, 25 | 실제 회수·공간·남기기/잔류: SALV-001~007, MOVE-003/008, INV-006, SHLT-005 |
| 26, 27 | 개폐/권한과 매체/실제 정보: INV-007/008, ACT-010, PLC-006, MEDIA-001/002, COM-001/002/007/009/010, INF-004/013 |

12 taskCards의 기존 T01~12 결과 및 역할(실제 도구/대상/유한 입력, 정합한 과제, 실제 진행 및 결과 권위)을 해당 프로필/기존 ACT-002/006/007, USE-002/004, INV-008, FOOD/MAINT/CAREITEM 책임으로 재사용. T09~11 돌봄 계획 미정 유지; T01 등 통상 취급 조작은 229에 따라 목적 행동 안에서 필요한 의미 있는 조건/비용/결과를 보존하며 별도 클릭/시간표를 요구하지 않는다.

**차량:** U215 review39/정적 배치 후보26/추진 후보24, 배치만 2(차종 식별자 vehicle.mpv-hev, vehicle.suv-hev; propulsion=null), route의 fuel profile 미정4, 외부출력 원천 binding 미정39. 비추진 휴식 후보의 9 none/25 conditional_cabin_use/1 declared_living_layout_only/1 unresolved/3 conditional_cabin_only_cargo_rest_unresolved를 구분한다. VEH-001/003/004/006/008/009, POWER-008, SHLT-002의 기존 경계가 적용되며 차량명에서 연료, 휴식, 외부 출력, 자동 충전 능력을 전파하지 않는다. 차량의 구성·이동/화물/사용권과 실제 운행/부대 기능은 따로 판정한다. 현재 첫 정적 구성에 차량 없음.

**시설:** U216 review55, 16 서비스와 10 설비 제안, 3 공급 연결/5 차량 인터페이스를 P2 route와 대조. 실제 연결 수는 serviceRequirementRefs109, fixtureProposalRefs305, childFunctionRefs10(고유7), supplyBridgeRefs4(고유3), vehicleInterfaceRefs12(고유5); 참조 대상 ID 불일치0. 49 conditional_service_context/3 delegate_actual_child_functions(시장·백화점·대학)/2 background_only(공장·농장)/1 current_information_unknown의 역할 구분. 서비스별 requires/finiteInputs의 실제 자리·권한·유한 입력/상태/점유/출처·운영 시간·호환·인계·수령, 배출/폐기와 공급·작업의 결과 책임은 PLC-001/004~007, SVC-001~007, VEH-008/010, POWER-002/005/008, FOOD-001/002, SHLT-002, CAREITEM-002, MEDIA-001에 연결한다. 미관측 실제 재고/하위 역할 자동 공개 금지. 시설 기능 종료/전력 단절은 건물·비품 소멸이 아니며 복구와 실제 수리/재공급의 분리 및 EMP 개별 기능/외부 공급 독립성은 HAZ-007/008, SVC-002/005, MAINT-001/005로 유지. 전체 현행 시설/차량 지원 실행 승인0.

### 7.5 첫 정적 구성의 정확한 ID와 결과/보류

- U231 configs의 id는 품목 정의(예 receiver.radio), U232의 id는 정확 구성(예 U231.receiver-A.v1)이다. 처음 두 id를 직접 동등 비교하면 false였으나 실제 U232 source.pointer /configs/i와 raw.id, U239 configurationLinks 및 U233 configurationId를 사용해 **13/13 일치**했다. 동일한 정의의 다른 구성에 미지원/효과를 일반화하지 않음.
- U232 operation23을 U239 operationLinks 및 v0.6 assetTrace.firstOperations의 같은 index, configurationId, operation, disposition과 대조: 불일치0, ID 연결 누락0, 승인/활성/실행 true0. 정적 후보7/보류13/구성별 미지원3. U238 operationSelections9는 원본 deferred operation과 정확히 일치, U239 묶음6의 operationIndices가 0~22를 중복 없이 포함. 수신기 송신/비충전 A셀 충전/구급함 자체 치료 횟수의 미지원은 그대로 유지.
- U231/U232 fieldRows73의 처분 66 비교/2 해당 표현 불필요/1 파생/3 작업 보류/1 runtime-only, U232 상태 요구13 및 U233의 구성별 후보13을 확인. 실제 instance0; U232 conditionRequirements는 당시 상태 스키마 보류 기록이고 U233 후보 선정은 실제 상태/실행 채택을 뜻하지 않는다. 현재 승인/실행 false. 180개 sourceReferences의 모든 pointer 재해석, 물리 DB 적재 재실행은 이번 감사 범위가 아니다.
- U238의 실제 섭취·침구/장갑/매트의 실제 사용·휴식과 조명 출력/개인 수신의 책임은 FOOD-003, NEED-003/005/007, WEAR-001~005, SHLT-006, POWER-004~007, COM-006~008과 연결. 실제 섭취 일부 확정의 문구 상충은 이미 CONFLICT-01/SC06에 기록됨. 실제 care plan, 자원/효과/시간 미정 또는 미지원 행은 채택하지 않음.

### 7.6 실제 카탈로그 반례로 기존 통합안 보강

새 요구사항 ID나 새로운 GAP/REF를 만드는 대신 기존 25개 통합 변경 묶음에 아래 수용 기준/부정 반례를 추가로 연결할 것을 권고한다. v0.6/통합안 v0.1의 원본 변경은 아직 하지 않는다.

| 대조 | 기존 통합 묶음 및 관련 ID | 보강할 수용 반례(작성, 미실행) |
|---|---|---|
| CAT-R01 최신 범위 우선 | SC18/19; ASCOPE-001, USE-001/005, ITEM-008, NAT-001 | 과거 조건부 판정이어도 참고/배경/제외/산출 전용 또는 최신 미선정이면 새 사용·생성 버튼이 생기지 않음. 산출물은 실제 유한 원천/승인된 출력이 있어야 하며 D24 생산 제외와 기존 물리 존재를 분리. 역사적 미정과 현재 미지원/미관측/실제 부재를 구별. |
| CAT-R02 실제 대상과 참여 역할 | SC18/20/21; USE-002/004, PLC-001/006, SVC-007, MOVE-002/004, SALV-004 | 공간 위임242칸, 복합시설의 child role, task 참여 도구·재료·컨테이너가 원래 대상 자체의 직접 기능을 승인하지 않음. 시장 표지만으로 하위 상점 생성·공급/재고 공개 금지; 내용물 인출을 차량 본체 이동 또는 원형 파괴로 오인하지 않음. |
| CAT-R03 독립 기능의 현재 범위 | SC17/18/19; VEH-001/004/006/009, POWER-008, HAZ-007, SVC-002/007 | 배치만 비교된 차량의 propulsion=null을 운행 정상/연료0/무료로 표시하지 않음. 외부출력 미선정 및 알려진 실제 휴식·화물/구동 상태를 독립 취급. 외부 전력 복구로 별도 설비 손상/재고 소진을 정상화하지 않음. |
| CAT-R04 구성/단위/결과 분리 | SC06/18/19/20/23; ASCOPE-002, USE-005, FOOD-002/003, NEED-003/005/007, POWER-002/007, COM-007/009, CAREITEM-001/002 | 정의 ID와 정확 구성/실제 instance를 구분. 수신기 송신 미지원은 모든 통신기의 금지가 아님. 키트 표현만으로 치료 횟수/자식 생성, 담요/매트 준비만으로 회복, 전원 가동만으로 개인 수신이 생기지 않음. 부분 확정 결과는 기존 SC06에 따름. |

범위상 이미 있는 계약으로 연결 가능한 기능·제약에 별도 독립 요구사항을 추가할 이유를 확인하지 못했다. 구조적 대상/참조 누락0과 의미 수준의 기존 계약 연결은 모든 개별 정의의 선택·물성·과제 효과 또는 화면 완전성의 증명이 아니다. 추가 발굴보다는 기존 반례 명문화와 trace 보강에 한정한다.

### 7.7 진행 판정 및 남은 작업

이번에는 524 지원 처분, 259×12 legacy action cell, 31/1119 미정, P2 대상별 경로, 첫 구성13/작업23, 73필드/상태13의 정적 대조 결과를 확보했다. **R10-2.7 진행 중**: 잔여 JSON 직접 참조18개/12경로의 정확한 참조·의미/권위 대조, §6 통합안과 CAT-R01~04 반례를 기존 ID에 흡수한 v0.7의 정확한 편집 및 구조/상태·부정 조건 회귀 검수, 수렴 판정이 남는다. 제품 코드·DB 변경0, 원본 지원/행동/선정 변경0, 실제 게임/자동 제품 시험·사람/기기 검증0. 미지원/보류 상태 그대로, 실제 제품/권리/실행 승인 없음. R10-3 화면 분류·배정/시안 미착수, #12/#13 open, #17/#15 및 U21/R00/P1 R6/P2-E/P3/OSM·권리 게이트 유지.

## 8. 통합 명세 v0.7 반영·회귀 및 R10-2 수렴 판정 (2026-12-05)

[통합 명세 v0.7](research-data/r10-ui-requirements-inventory-v0.7-2026-12-05.json) · [작성 커밋](https://github.com/JDeun/servive-game-project/commit/7ba49542142a6a40b4f1755d1bea8e91611ab08d) · [고정 판본](https://github.com/JDeun/servive-game-project/blob/7ba49542142a6a40b4f1755d1bea8e91611ab08d/docs/research-data/r10-ui-requirements-inventory-v0.7-2026-12-05.json) · 기준 `bf9d6979978a3e63fa82af6676d39ad826fa5e9a`. 기존 v0.6 blob `f2f10393a7a6`, 통합안 v0.1 `a317a6505de4` 및 §1~7의 이력은 수정하지 않았다.

### 8.1 잔여 구조화 원천18 edge/12경로의 의미·판본 대조

| 원천 (blob 앞12자) | 관련 기존 요구 | 실제 확인 및 경계 |
|---|---|---|
| health-function-and-care-verification `07f9cd320d2f` | HLTH-001 | 23개 기존 합성 검사, 동일 건강 요약과 이동/손 기능의 다른 제한, 보조 기능과 기저 상태 구별. 의학/실물·사람 검증 아님. |
| autonomous-character-decision-verification `cc6b7c45a8c7` | COMP-003 | 23개 기존 검사, 수락과 실제 인계·거절/철회/외부 불가/중단 별도. 4-action 작성 점수/실제 NPC 엔진·LLM 미검증. |
| u228-minimum-place-access-review `4bc06b5e786c` | MAP-002, PLC-003 | OSM 원천 방향 승인과 실제 접점/last-access/패키지 0개 구별. 도착 접근과 통과 허용 분리, 미작성 필수 역할은 준비 오류, 지역/현실 출입구 승인 아님. |
| u229-minimum-environment-and-scenario-scope `3f5102b072f0` | ENV-001, ENV-007 | 6축/4계절/7지역·3 특수 프로필/15 세계관/16 조건 후보, 승인/활성 false 및 실제 지역/기후 수치 미작성. |
| u219-building-and-contamination-consequence-contract `00336ecd1ba3` | HAZ-003 | 독립 활성 위해·구조 손상·이용 제한·평가·개인 지식의 좁은 연구 계약, 실제 효과 비활성. |
| u220-water-treatment-capability-and-safety-invariants `fb063d575cc0` | HAZ-005 | 7개 방법(조건부 연구4, 보류3) 모두 비활성; 처리 결과와 남은 위해/평가·이용 판정 독립. 실물 안전성/처치·수치 채택 아님. |
| direct-npc-dialogue-evaluation-cases `be1e7b09fb29` | DLG-004/005/007/011 | KD01~09,12,21~24의 요청/제안/철회/명확화·복합·부정 수량·권위 우회/비누출/비신뢰 문서 및 paired_checks8(낡은 결과·중복·취소·timeout·재로드·no-model 포함). 작성 사례24/실제 모델 출력·실행0. |
| npc-social-open-source-audit `22991508fe9b` | DLG-013 | licenseBoundary는 후보 스크리닝·일부 파일 검토, 법적 승인/SBOM/코드 반입 아님. |
| world-event-execution-coverage-v0.2 `ba7b705a3a4f` | EVT-003 | 정의51=limited 연구43(15+17+11)+deferred context-only8; effect19=limited18+not executable1. 제한 연구의 과거 시험/권위 범위를 그대로 유지, 실제 context-only 상태 쓰기 없음. |
| u222-cause-and-inquiry-hint-contract `f7efdaf5e82c` | ONB-005 | 4개 작성 예시, 실제 직접/기여/미확인 원인과 열린 질문. 정답/미관측/권위 없는 원인 창작 금지, 효과/제품 미승인. |
| u151-observation-expression-readiness `23103bdf789c` | ACC-004/005 | F01 지도 전환 뒤 포커스 BODY로 이동, F02 CSS active와 프로그램상 선택 상태의 차이. 이전 1280×900/390×844 기술 관찰, 수정0/보조기술·사람 실증0. |
| u223-run-isolated-knowledge-and-debrief-contract `83433ba08f1e` | DATA-006 | 8 lifetime partition, 프로필 명시 allowlist·새 run cache 분리·복기/외부 메모 자동 가져오기 금지. 보존/삭제·실제 저장 보안의 보장 아님. |

직접 JSON 참조 총39/22 경로(§7 기존21/10 + 본 절18/12) 전체 판본 일치. §7의 정본 대조를 재실행하거나 새 실증으로 세지 않는다. 원래 1,185개 source edge/169 고유 경로의 트리 SHA 전수 비교 불일치0. 230 Markdown 문서는 245~249의 지정 조항·주요 근거 처분, 직접 Markdown147경로/1,146 참조를 뜻하며 모든 조항/모든 의미 쌍의 증명 완료가 아니다. v0.6 sourceIndex의 역사적 159 selected/71 초기 pending 수치는 유지하고 새 감사 범위를 v0.7 semanticIntegration.sourceCoverage로 구별한다.

### 8.2 v0.7 실제 편집·공통 계약 연결

- 기존 359 ID, 배열 순서, 유형, 상태, 출처, referenceTasks, trigger, 기존 816 relatedRequirements와 모든 trace의 원본 보존. 상태 23 user_direction/210 research_candidate/89 derived_invariant/35 deferred/2 excluded 유지.
- 8개 문구 수정은 기존 plan.proposedFieldEdits의 before/after를 그대로 적용: CONFLICT-01 FOOD-003/USE-004 acceptance, CONFLICT-02 SHLT-004 acceptance, CONFLICT-03 EVT-001 boundary, ACT-001 acceptance, SCOPE-001 requiredBehavior, FOOD-002 acceptance, POWER-004 acceptance. 3 상충 수정은 실제 게임 결함 수가 아니라 연구 문구의 해석 상충 정정이다.
- 기존62 후보(20 GAP/39 REF/3 CONFLICT) 및 CAT-R01~04를 25개 공통 계약 SC01~25의 scoped clarification66으로 명시. 후보 원문 위치/고정 blob/기준 ref, 적용 대상 및 관련 맥락, 계약과 미채택 상태를 기록. 각 기존 행의 integrationRefs가 실제 해당 clarification을 가리킴. 189개 행·324개 연결(기존 816 관계와 별도), 중복 링크0. 공통 계약은 추가 UI 요소/엔진 의존성/독립 요구사항 수가 아니다. 관련 맥락은 적용 조건이 맞는 경우에만 읽으며 모든 후보를 모든 대상에 일괄 적용하지 않음.
- POWER-004의 기존 계획은 REF-19로 연결했으나 실제 지속 가동 구간/원천 근거는 [249 L26](https://github.com/JDeun/servive-game-project/blob/bf9d6979978a3e63fa82af6676d39ad826fa5e9a/docs/249-r10-asset-action-evidence-sufficiency-audit.md#L26)의 205 지정 조항과 기존 POWER-004 직접 출처에 있다. 계획의 문구를 보존하고 supportingSource로 해당 원천을 보강했다.
- 작성한 정합성 검사는 모두 정적 inventory/trace 검수이다. 10개 preflight pass, 신규 commit 원격 파일을 재조회하여 원본과 필드별 비교: 정확한 8편집 외 기존 필드 변경0, 신규/삭제 ID0, 상태·유형·직접 출처/기존 링크 변경0, 모든 66 후보·25 묶음 및 참조의 양방향 일치, 미해결 참조0, 제품 승인·화면 배정0. 실제 운영/원작 플레이·게임/모델 실행·접근성 수정·실기기/사람 관찰0. v0.7 blob `7b90f162e91f98db2f5a890f1a55042c17e3c576`.

### 8.3 종료 게이트의 구분 및 후속

**R10-2 연구 요구사항 inventory의 현행 범위 수렴**으로 판정한다. 새로운 독립 요구사항을 생성할 근거는 확인되지 않았고 남은 조건은 기존 ID의 정합화/보강으로 보존했다. 전체 의미 완전성·제품 요구사항 동결 승인·실제 사용자 검증 완료를 주장하지 않는다. 이미 처분한 원천/합성 시험의 반복 감사를 기본 후속으로 삼지 않고, 실제 선택/표현 책임을 바꾸는 구체적 누락·상충 또는 사용자 범위 정정이 확인될 때만 재개한다.

R10-3는 v0.7의 359개 ID와 적용 가능한 공통 계약을 입력으로 **정보/입력/피드백/제약의 책임·시간/빈도·발생 맥락 및 선택 가능 조건, 우선순위와 접근 경로 분류**를 먼저 수행한다. 화면 그룹 후보 비교 이후 배정/레이아웃 설계로 넘어간다. 기존 참고작 결과를 재사용하고 모든 기능을 화면 하나/특정 형식으로 강제하거나 기술 내부 필드를 그대로 표시하지 않는다. 본 절에서 R10-3 착수·화면 배정·시안·제품 개발은 하지 않았다.

#12(R10)·#13(R11) open: 실제 참가자 관찰 및 기기/접근성 검증 별도 미완료. #17/#15, R00, U21, P1 R6, P2-E/P3, 실제 OSM 패키지/권리·카탈로그 선정 및 기존 범위/승인 게이트 그대로. 신규 브랜치·PR·제품 코드·DB 변경 없음.
