# U230 — 사전 연구 종료 통합 감사와 승인 결정 패킷

2026-12-04 KST · 기준 main `531a8d46cf5a9273bb9639c8f745d1a879afd458`. [전수 장부](research-data/u230-integrated-preproduction-exit-audit-v0.1-2026-12-04.json) · [재현 감사](../experiments/u230-preproduction-exit-audit.mjs). 현재 범위의 광범위 문헌·알고리즘 탐색을 수렴하고 실제 의존/선택/통합 검증으로 전환하는 **연구자 제안**. “계속”은 연구 진행 승인이지 세부 규칙/개발 재개 승인 아님. U21, D01/D18/D24~27, 기존 회차/힌트/정수 규칙 유지.

## 1. 실제 U228 교정 결과
[CI 47288514690](https://github.com/JDeun/survive-game-project/actions/runs/47288514690) job144890956449의 U228_AGGREGATE 원문을 장부에 보존. U229 환경 및 시제품 CI 성공. 동일 날짜 PBF293269819 bytes MD5/SHA256 일치, 7 pin/11 합성 검사, osmium1.16.0/Shapely2.1.2/GEOS3.13.1. 최초 U228 실패 이력도 U229 원본 그대로. -S 수정 후 성공.

| 집계 | complete_ways | smart(types=multipolygon) |
|---|---:|---:|
| node | 947 | 962 |
| way | 67 | 68 |
| relation | 125 | 125 |
| road reference-complete | 34 | 34 |
| building way valid geometry | 3 | 3 |
| building relation valid geometry | 1 | 1 |
| building relation unsupported type | 1 | 1 |
| other multipolygon 누락 참조 | 1 | 0 |
| other relation 누락 참조 | 13727 | 13727 |

추가 구성원은 지역 내 새 시설/도로가 아니다. 좁은 baseline 후보의 참조와 planar geometry 비교일 뿐 실제 접근·현장 정확도·전수성·물리 동일 개체/권리 승인 없음. 공식 국내 원본0, 실제 region package0. 반복 추출 전략 최적화는 중단; 구체 결함·실제 선정 자료가 생길 때만 재개.

## 2. P1/P2 전수 게이트
| P1 | 기존 판정 | 현재 처분 | 잔여 |
|---|---|---|---|
| R1 | evidence_available | bounded_evidence_available | U181 synopsis/reference mapping for 15 worldview candidates; targeted civilian environmental and domain sources in P2, direct viewing/actual people evaluation separate |
| R2 | partial | partial_selected_scope_and_actual_integration_pending | U177 reference approvals and U179 conditional unlock direction; U180 expanded candidate profiles/rules, precise scenario/condition content not approved; U181 standalone-vs-modifier recommendations unapproved |
| R3 | partial | partial_selected_scope_and_actual_integration_pending | 43 limited definitions, 8 authored context definitions non-executable; all 51/19 dispositioned; actual typed domain/source guards and profile/content approval open |
| R4 | passed_bounded_native | bounded_native_verified | 12 historical native reports plus U176 native exact output/175 assertions verified; later product/domain tests separate |
| R5 | partial | partial_selected_scope_and_actual_integration_pending | bounded native integration verified, all M01–14 and 4 P0 counterexamples; actual domain bindings and accepted content/scope remain |
| R6 | blocked | approval_blocked | known scenario baseline defects native verified; reference approvals plus exact conditional endless rules/content/handoff pending, no freeze |

| P2 | 처분 | 확보 근거 | 남은 조건 |
|---|---|---|---|
| P2-A | approval_and_source_scope | U229 minimum qualitative seasonal model; retain raw source quality/rights for any actual selected data; do not resume precision-only acquisition | G07 decision, selected source notices/rights and exact authored baseline |
| P2-B | external_data_blocker | U227 exact source integrity and U228 actual narrow sample comparison; L1/L2 still blocked | choose supported geographic scope; obtain/validate actual source files and common area/identity/CRS and documented quality |
| P2-C | external_rights_blocker | U227 ODbL and official metadata; no concrete release rights | actual archive/terms/attribution and combined DB disposition; HUB clarification if required; actual package review |
| P2-D | approval_and_source_scope | U229 three special profile candidates, 15 inactive worldviews, 16 inherited clauses; bounded static/interval audit | approve minimum authored special scope; content/version and explicit persistence/recovery; exact play balance later |
| P2-F | selected_static_data_pending | U225 443+81 rows dispositioned; U226 4 priority roles and 8 field candidates | approve bounded selected scope, configurations/required fields, exact compatibility and explicit deferrals; no new generic rule |
| P2-G | selected_logical_package_pending | U217 43 tables/1605 rows, 33 objects/289 fields; U218-226 supplements | selected static package with reproducible load/typed ID/units/rights and explicit approval; runtime/physical engine boundary later |
| P2-E | blocked_last | all A/B/C/D/F/G upstream conditions open | only after all agreed upstream gates and actual evidence/approval; P3 remains blocked |

P1 R4의 제한 native 통과를 전체 R6 승인으로 바꾸지 않는다. P2-E는 마지막. G05/06/07 및 DB-01~03의 선택/데이터/권리가 남아 P3 blocked. 실제 제품 R00/U21, R10/11/12 별도.

## 3. 명시 결정 패킷 (권고안, 미승인)
| ID | 결정 | 권고 | 대안/조건 |
|---|---|---|---|
| D-A | 첫 연구 기준선 | 기존 WAR-KR-01 v0.2 하나와 W01~W06를 고정 연구 기준으로 유지. 56일은 기술 검증 기준값, 출시 기간 및 개인 성공/대피는 별도 결정. | 동일 고정 역사 구조 내 새 창작 판본은 명시 승인 시만. |
| D-B | 시간·환경 최소 범위 | 하루 상위 생활 주기 + 가변 행동 + 단일 작중 시계 후보, U229 6개 기상축/4 local group, 7 지역 유형×4 계절. 실제 지역/시점과 정확한 수치 미확정. | 정밀 물리·실황 기상은 요구하지 않음. 기후 원천·권리와 authored values 별도. |
| D-C | 실제 지리 첫 개발 범위 | L1 OSM 기반의 제한된 개발 검증 지역을 우선 비교하고 L2 공식 원천 보완을 제품 목표로 보존. 실제 L1 package·권리 검증 전 구현 입력으로 쓰지 않는다. | L2 원본과 권리 확보 후 실제 지도 기반 개발 진행. 기존 G06 필수값을 생략할 때는 명시 승인. |
| D-D | 카탈로그 및 기능 채택 | U225의 191 핵심 검토군은 출시 수량이 아니다. 좁은 기존 vertical slice와 유한 기술/공간/자원부터 구성·필드를 채택하고 88 조건부·2 HEV 동력·3 돌봄 계획 및 미등록 후보의 실제 활성화를 별도 승인. U226 조리 동일 자산 역할 우선. | 사용자 범위 조정 후 선택 필수값/NA/unsupported/미정/권리 검사. 원본 31/1119/36 전체를 임의 값으로 채우지 않음. |
| D-E | 무한 모드 및 해금 | 15 후보/16 조항 및 성공한 동일 회차 증명 구조 보존, 모두 비활성. 별도 독립 새 회차로 시작; 실제 출시 범위·종료/대피 자격·정확 조건 승인 별도. | 첫 유한 기준선 이후 우선순위와 구현 범위를 확정. |
| D-F | 제품·플랫폼 및 개발 재개 | 기존 웹 시제품을 관찰 도구로 보존하고 주인공 한 명/자율 NPC, PC 및 웹 배포 비교 후보를 검토. 실제 모바일/PC, 엔진, 스토어 비용·권리/가격, UI·제작량 미확정. R00 개발 재개 별도 명시 승인. | P3~7 연구 및 실제 검증 순서 유지, 출시 승인과 구분. |

D-C의 L1은 실제 한국 지리 목표의 삭제가 아니며 승인 전 G06 축소 없음. 기존 R09 메타 성장과 회차 독립 지식/복기는 분리. 무한/조건부 15/16은 비활성, 세계 역사 및 회차 지역 고정 유지. 제품 범위/사용성·가격·스토어 실제 비용은 현재 자료로 확정하지 않는다.

## 4. 남은 과제와 인수 조건
| ID | 성격 | 게이트 / 이슈 | 작업 및 인수 조건 |
|---|---|---|---|
| B01 | external | G06 / [#9](https://github.com/JDeun/survive-game-project/issues/9) | 공식 건물통합정보·상가 CSV·SGIS 원본과 각 파일 부속 이용조건/코드북 확보. 건물 속성 충분한지 판단 후 HUB/DEM 필수 범위 결정. 정상 제공 경로 또는 적법한 사용자 제공. **인수:** 원본 hash/판본/범위/권리 및 실제 공통 지역 검수; 확보 전 blocked |
| B02 | external | G06 / [#9](https://github.com/JDeun/survive-game-project/issues/9) | 실제 ODbL 파생/독립 DB, KOGL 및 제3자 조건·재배포/고지 및 플랫폼 제한 검토. **인수:** 선정 원천 및 실제 결합 패키지 조건 기록; 권리 승인 전 배포 금지 |
| B03 | selection | G07 / [#15](https://github.com/JDeun/survive-game-project/issues/15) | 기준 역사·혼합형 시간·최소 환경·개인 성공 및 특수 후보 채택 결정. **인수:** D-A/B/E와 실제 선택된 자료/저작 값 |
| B04 | selection | G05 / [#17](https://github.com/JDeun/survive-game-project/issues/17) | U225 전수 분류에서 첫 지원 set, exact modes, 필수 정적 값, U226 역할 및 미등록 결정. **인수:** 선택 버전·단위·호환·필수값·명시 미지원·권리 검수 |
| B05 | selection | DB-01~03 / [#17](https://github.com/JDeun/survive-game-project/issues/17) | 선정 범위와 논리 스키마/적재 패키지 version freeze. **인수:** 재현·오류·누락·중복 검증 및 명시 승인; physical DB 별도 |
| B06 | integration | P3 / [#15](https://github.com/JDeun/survive-game-project/issues/15) | 고정 RunBinding, 유한 초기 manifest 및 actual actor/asset/lot/place/stock. **인수:** 동일 seed/replay, 보존·제약/미지원 및 오류 처리; P3 선행 승인 이후 |
| B07 | integration | P4 / [#15](https://github.com/JDeun/survive-game-project/issues/15) | 상태/행동/시간/권리/부분 결과/복구·호환 및 저장 권위, 식수 lot 섭취 연결. **인수:** 실제 엔진·비용·원자성·장부·구조/서비스/오염 원인·중복/중단 |
| B08 | integration | P5 / [#15](https://github.com/JDeun/survive-game-project/issues/15) | 조건부 확률, 개인 관측, NPC, 관계/유한 자원/정보, 선택형 대화. **인수:** paired seed/공유 원인/비누출/권위 검증; LLM 선택형 실제 시험 |
| B09 | human | P6/R10 / [#12](https://github.com/JDeun/survive-game-project/issues/12) | 기존 시제품으로 형성평가; 향후 통합판 실제 밸런스/반복/교육 전이. **인수:** 실제 참여자 및 관찰; 0명 상태에서 효과 주장 금지 |
| B10 | production | P7/R11 / [#13](https://github.com/JDeun/survive-game-project/issues/13) | 시각·사운드·UI·복기와 접근성, 제작량 및 저작권 검토. **인수:** 실제 비교 화면/자산·표현·제작/사람 검증 |
| B11 | product | R12/R00 / [#14](https://github.com/JDeun/survive-game-project/issues/14) | 플랫폼/엔진/저장·오프라인·비용/판매·MVP와 명시 개발 재개. **인수:** 실제 배포/비용 검증 및 사용자 승인; 출시 별도 |

T01~T10 기존 체크박스 10개 미완료; 각각의 실제 통합 단계를 아래에 연결. 제품 코드·물리 DB·실제 지역 데이터/사용자·성능·학습 검증을 수행하지 않은 상태를 연구 자료 수로 완료 환산하지 않는다.

| 기술 | 인수 단계 | 증거 |
|---|---|---|
| T01 | P3/P4 | RunBinding, asset authority, actual save/transaction |
| T02 | P4 | single clock, event/job/interrupt and deterministic receipt |
| T03 | P4 | selected actions, typed preconditions, cost/partial/observation |
| T04 | P5 | NPC actor-local knowledge, goals/consent/relationship |
| T05 | P2-B/C/P3 | actual geodata/rights and finite world manifest |
| T06 | P4/P5 | shared finite service/resource, condition/repair/transfer |
| T07 | P6 | LOD, CPU/RAM/save/latency measurements only after bottleneck |
| T08 | P5/P7 | events, narrative and optional contact dialogue; no LLM authority |
| T09 | P5/P6 | long-run finite stock, services and autonomous social outcomes; D24 |
| T10 | P2-E/P3–P7/R00 | accepted GDD/technical specification, integration/reproduction/approval |

R10의 기존 시제품 형성평가는 P3 전에도 진행 가능한 별도 작업이며 실제 참가자0. P3~P7 통합과 제품 개발 재개/출시의 권위는 별도 유지. #2/#9/#12/#13/#14/#15/#17 열린 상태, #16 C00 문헌·개념 종료 보존, 역사적 R8/12. PR0. 두 기존 브랜치는 기준 main 대비 고유 커밋0, 각각 307/102 behind. 병합할 고유 작업 없음. 삭제 API 미지원으로 삭제하지 않음. 새 브랜치/PR 없음.

## 5. 검증/결론
고정 자료 12개, 실제 connector JS 37/37 정적/집계 검증. Native runner/CI는 작성 시 미확인. 정본443 + 별도81행=524, 43표1605행, 33객체289필드, 31규칙1119칸/시간 null36 보존. 물리 DDL/제품 변경 없음. **현재 단계의 연구 확장은 수렴했으나 사전 연구 최종 종료는 blocked.** U231에서는 구체 승인/원본 확보와 첫 지원 구성 및 필수값 선택으로 전환한다. 기존 문헌을 추가 수집하거나 조건부 미정 전체를 임의 수치로 채워 끝낸 것으로 처리하지 않는다.
