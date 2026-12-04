# U225 — 카탈로그 전수 지원 범위·선정/보류 및 논리 스키마 게이트

2026-12-04 KST · U224 `4ec15155da45b15bb0f56dc4d1cbc16c5ab39cfe` 기준. U224 연구/시제품 CI 성공 확인. [전수 장부](research-data/u225-catalogue-support-scope-disposition-v0.1-2026-12-04.json) · [재현 감사](../experiments/u225-catalogue-support-scope-audit.mjs). U217 G05 및 U202/U218~224 연결. 기존 등급/역사 first-next slice 유지. 사용자 승인·DB/제품 동결 아님.

## 1. 전수 처분

정본443(아이템185/차량39/시설55/형태18/구역17/기타129), 별도 서비스16/미등록16/과제12/생존기술37=81, 총524 검토 행. 원본의 tier와 이번 disposition을 분리. 정본과 보조 행을 실제 자산 수로 합산하지 않는다. 모든 승인·스폰·실행 false.

| 처분 | 정본 수 |
|---|---:|
| background_only | 7 |
| core_context_review | 64 |
| defer_conditional | 88 |
| reference_only | 145 |
| core_representation_review | 101 |
| excluded_D24 | 3 |
| narrow_conditional_review | 7 |
| output_only_review | 2 |
| core_configuration_review | 24 |
| layout_review_propulsion_deferred | 2 |

191 core는 우선 표현/구성/맥락 검토 범위이지 출시 또는 실행 승인 수가 아니다. 조건부95 중 7개(분리 내피, 필드 셸, 책, 노트, 지도, 신호도구, 냉장고)는 기존 좁은 역할 검토 유지; 88개 후속. 냉장고는 표현만이며 active 냉각/전력/용량 미선정. 26 core 차량 중 24 명시 구성/동력·활동 비교, 2 HEV는 layout만, 13 conditional 보류. 36 core 시설 및 28 core 공간은 맥락/구획 역할만. 3 D24 제외, 2 유한 출력만 유지. 새 정본 등록0. U218~224의 불변식 보존. 선택 범위/정확한 기능 계약이 없는 항목의 실행 금지. 최초 문구 기반 냉장고 검증에서 실패한 검사를 명시 functionStatus 기반 검사로 정정했다.

## 2. 보조 범위

| 서비스 처분 | 수 |
|---|---:|
| narrow_service_contract_review | 10 |
| context_only_function_deferred | 6 |

| 미등록 후보 처분 | 수 |
|---|---:|
| abstract_role_review | 7 |
| priority_configuration_gap | 4 |
| defer_specific_configuration | 3 |
| reuse_existing_role | 2 |

16개 모두 미등록 유지. 점화, 전용 난방, 조리 설비, 휴대 온열의 4개 역할 공백만 우선 검토. 기존 기능·설비의 역할 통합과 선택된 구성으로 해결할지 결정; 자동 신규 정의/설치/재고 없음. 취사용 스토브를 난방기로 자동 간주하지 않는다. 실제 점화 절차·연소/CO/열역학 및 위험 계산 제외. 기존 역할 재사용2, 추상 역할7, 구체 구성 보류3, 우선 공백4.

| 과제 처분 | 수 |
|---|---:|
| narrow_task_contract_review | 9 |
| defer_care_plan | 3 |

9개 좁은 후보, 3개 돌봄계획 보류. 원본 시간 null36 및 미정31규칙1119칸 유지.

## 3. 일반 기술 37행

| 기술 처분 | 수 |
|---|---:|
| reuse_prior | 13 |
| priority_static_gap | 1 |
| bounded_contract_review | 9 |
| bounded_context_review | 8 |
| conditional_scenario_deferred | 2 |
| excluded_D24 | 1 |
| defer_specific_method | 1 |
| defer_care_plan | 2 |

| 기술 | 처분 | 범위 |
|---|---|---|
| water.collect | reuse_prior | finite source and lot provenance; no rain=>potable |
| water.treat | reuse_prior | exact capability and applicability only; no universal clearance |
| water.store | reuse_prior | container/lot capacity and actual transfer; no refill |
| fire.ignite | priority_static_gap | explicit selected abstract ignition role; no procedure |
| fire.heat | bounded_contract_review | dedicated compatible heat context, no stove heating approval |
| fire.light | reuse_prior | exact selected electrical mode only; others deferred |
| thermal.layer | reuse_prior | slot/layer/fit/wetness only; effect pending |
| thermal.dry | bounded_contract_review | explicit completion, same garment; rain end not dry |
| thermal.cool | bounded_context_review | shade/rest and available thermal context; active cooling deferred |
| shelter.existing | reuse_prior | assessed usable zones, occupancy, independent hazards |
| shelter.portable | bounded_contract_review | selected tent footprint and occupancy |
| shelter.relocate | reuse_prior | actual access and same actors/assets; destination capacity pending |
| food_acq.search | bounded_context_review | finite stock, discovery and transfer independent |
| food_acq.forage | conditional_scenario_deferred | D24 finite acquisition candidate; selected source and scenario required |
| food_acq.hunt | conditional_scenario_deferred | D24 finite acquisition candidate; no method or ecology model |
| food_acq.fish | excluded_D24 | fishing/fisheries excluded in current scope |
| food_process.cook | bounded_contract_review | actual compatible heat/vessel and finite lot, no generic safety |
| food_process.preserve | defer_specific_method | specific preservation support not selected |
| food_process.cold | bounded_contract_review | storage/history, active fridge operation deferred |
| firstaid.assess | bounded_context_review | observation and help request only; no diagnosis |
| firstaid.initial | defer_care_plan | person/plan/tool/consent and authorized effect required |
| firstaid.evac | bounded_context_review | actual transport and receiving service; no invented treatment |
| hygiene.hands | bounded_contract_review | purpose-authorized water and supplies, no universal clearance |
| hygiene.waste | bounded_context_review | finite placement and containment; no automatic deletion |
| hygiene.wound | defer_care_plan | selected care plan and effect owner missing |
| navigation.orient | bounded_context_review | readable map/observations, no automatically known route |
| navigation.detour | bounded_contract_review | actual passage recheck |
| navigation.stay | bounded_context_review | conditional stay or relocate, no universal rule |
| tools.repair | reuse_prior | exact components and tasks; no generic repair |
| tools.repurpose | reuse_prior | finite source/result lineage |
| tools.carry | reuse_prior | actual burden/capacity, not universal actor limit |
| communication.signal | bounded_contract_review | emission/receipt/help independent; exact device pending |
| communication.report | reuse_prior | actual individual receipt, no global knowledge |
| communication.contact | bounded_context_review | actual counterpart and request; no guaranteed help |
| rest.sleep | reuse_prior | actual place/time/occupancy; no automatic full recovery |
| rest.pace | bounded_contract_review | time and burden tradeoff |
| rest.stress | reuse_prior | observations and reflection separate; no automatic expertise |

U224의 remaining_selection 16행에 처분을 부여. 상세 실행/실제 성공률 검증 완료는 아님. 유한 자연 채집/수렵은 시나리오 및 원천을 선택할 때까지 조건부 보류, 기존 D24 낚시 제외. 정수/냉각/충전/보존/돌봄 등 미선정 효과 금지. U222 원인/질문형 힌트, U223 회차 간 전승 금지 유지.

## 4. 논리 스키마와 게이트

43표1605행, 33객체289필드, 상세393(312 present_candidate/47 explicit_null/34 absent), 권리1 licensed/2 restricted/18 unknown 유지. 정본 덮어쓰기 없이 typed ID/source/version 및 explicit nonactivation layer. 논리 33객체를 4군에 연결; DDL/물리 DB/실제 runtime 승인 없음.

| 게이트 | 상태 | 잔여 |
|---|---|---|
| G01 | bounded_candidate_not_frozen | U218 exact component, version, selected mass/compatibility and actual source binding |
| G02 | bounded_candidate_not_frozen | U218 typed resource scales; conversion/charging and unsupported modes deferred |
| G03 | bounded_candidate_not_frozen | U218 occupancy; actual geometry, access, mass/payload and atomic reservation later |
| G04 | bounded_candidate_not_frozen | U219 causes and durable authority, water lot/intake, U223 run isolation, actual transactions/save later |
| G05 | all_rows_dispositioned_proposal_approval_pending | Choose exact required fields and enabled capabilities; four priority unregistered roles, no automatic registration; user approval needed |
| G06 | blocking | Actual geographic source and reuse/redistribution rights, inherited rights counts not approval |
| G07 | blocking | Minimum environment/scenario and P1 R6 decision separate |

G05 전수 처분 제안 작성 완료, 채택/동결 미완료. 다음 U226 네 역할/정적 필수값의 좁은 선정 후 G06 실제 지리/권리, G07 최소 환경·시나리오 및 P1 R6 승인. P2-E 마지막/P3 blocked. 권리나 승인 없는 데이터는 실제 제품 사용 불가.

## 5. 검증

고정 자료 16개, 실제 connector JS 49/49 통과(정적 전수 ID/참조/처분/비활성/스키마/게이트 검수). native runner는 동일 입력 byte/hash, 재생성 및 결과 검증용; 작성 당시 CI 미확인. 실제 제품·DB 트랜잭션·지리·권리·밸런스·의학·사람/교육 검증 없음. 새 브랜치/PR/정본/제품 기능 없음. D24~27/U21 유지.
