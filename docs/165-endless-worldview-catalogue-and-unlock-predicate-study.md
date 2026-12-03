# U180 — 조건부 무한 세계관 카탈로그 확장 및 해금 조건 검증

2026-12-03 KST · 기준 main `6493e617157737ffac7642318507a08ed3d50ee5`. 사용자 요청: 기존 U179 무한 세계관 및 해금 조건 후보 추가. [U179 연구164](164-conditional-endless-worldview-unlock-study.md), [U178 연구163](163-endless-mode-and-shared-world-contract-study.md), [28 장기 세계](28-scenarios-events-and-long-term-world-study.md), [54 보건·환경](54-cbrn-environmental-hazards-and-outbreak-response-study.md), [139 지역·계절](139-korean-seasons-and-survival-pressure-contract.md), [29 프로필 해금](29-progression-economy-and-replay-study.md)의 기존 조사 재사용. 새 외부 사실 조사나 실제 위험 모델이 아닌 **창작 후보 및 합성 판정 계약**. D18/D24/D25/D26/U21, U168 UI 미정/U169 유지. 모든 프리셋 미승인/비활성. 실제 무기 사용으로부터 공격 조건·물리적 피해·오염/감염·기후 변화·발생률·위치를 계산하지 않는다. 56일 및 실제 시나리오 내용 승인 상태 불변.

## 1. 후보 생성 원칙

재난 이름(원인), 실제로 성립한 승인된 가상 세계 사실(후속 상태), 플레이어의 성공 종료, 해금할 지속 세계관, 현재 생활 압력을 분리한다. 같은 후속 생활 제약은 다른 원인의 시나리오에서도 공통 프로필을 해금할 수 있다. 예: 독립 감염병/환경 재난과 가상의 생물학 재난 맥락을 각각 별도 허용 조건으로 검토하되 전염병 세계는 명시된 공중보건 위기 tag가 있어야 한다. 핵전쟁 이후와 핵겨울은 구별. 장기 기능 제약은 사건 명칭/일회성 중단에서 자동 생성하지 않는다. 복합 프로필은 호환성을 검토한 작성 후보만, 모든 조합의 자동 생성 금지. 재난을 플레이어가 유발하거나 위험에 일부러 노출하도록 보상하지 않는다. 실제 지역의 위험/군사 사건 추론 없음.

## 2. 15개 후보

기존 4 + 신규 11. 각 조건은 동일 회차의 명시된 생존 성공을 공통 필요조건으로 한다. 표의 출처 가족은 아직 작성되지 않은 후보 포함, 세부 조건은 [v0.3 구조화 계약](research-data/endless-mode-contract-v0.3-2026-12-03.json)의 clauses가 정본 연구안이다.

| 후보 | 출처/추가 조건 | 주된 선택 |
|---|---|---|
| 전후 포스트 아포칼립스 (`END-WAR-AFTERMATH`) | 전쟁 | 거처 유지와 이동 / 유한 공급·교환 및 시설 복구의 비용 |
| 전염병 아포칼립스 (`END-PUBLIC-HEALTH`) | 전쟁 + CON.biological_context + fictional_public_health_crisis 또는 감염병·태풍·홍수·해일·지진·산불/화재 + fictional_public_health_crisis | 제한된 생활 자원 배분 / 정보 확인과 돌봄·고립의 절충 |
| 핵전쟁 이후 (`END-NUCLEAR-AFTERMATH`) | 전쟁 + CON.nuclear_context | 확인된 생활환경과 거처의 선택 / 수리·공급·사회관계의 비용 |
| 핵겨울 (`END-LONG-COLD`) | 전쟁 + CON.nuclear_context + fictional_persistent_cold | 거처·의복·휴식과 시간 비용 / 필요 자원과 유지·이동의 절충 |
| 불 꺼진 세계 (`END-LONG-BLACKOUT`) | 전쟁·생활 기능 위기·태풍·홍수·해일·지진·산불/화재·복합재난 + fictional_persistent_power_disruption + fictional_persistent_comm_disruption | 전력에 의존하는 물품과 비전력 대체품의 선택 / 정보의 확보·공유·확인과 생활 시간 비용 |
| 마른 세계 (`END-WATER-SCARCITY`) | 전쟁·가뭄·폭염·홍수·태풍·지진·산업재난·생활 기능 위기·복합재난 + fictional_persistent_water_scarcity | 확보한 유한 식수의 소비·보관·배분 / 확인된 이용 가능한 공급 기회와 거처 유지의 선택 |
| 물에 잠긴 도시 (`END-FLOOD-AFTERMATH`) | 홍수·태풍·해일·복합재난 + fictional_persistent_inundation | 실제 이용 가능한 거처·이동 선택 / 젖음·보관·공간 기능과 물품 가치 변화 |
| 끝나지 않는 여름 (`END-LONG-HEAT`) | 폭염·가뭄·생활 기능 위기·복합재난·전쟁 + fictional_persistent_heat | 휴식·활동 및 일과의 시간 비용 / 식수·의복·거처 기능의 절충 |
| 떠돌이들의 세계 (`END-DISPLACEMENT`) | 지진·산불/화재·태풍·홍수·해일·전쟁·복합재난 + fictional_displacement_housing_loss | 임시 거처와 자발적 이동 / 운반·공간·동행과 유한 지원 |
| 금지구역의 시대 (`END-ENV-RESTRICTED`) | 산업재난·전쟁·산불/화재·홍수·복합재난 + fictional_environment_use_restrictions | 확인된 평가와 미확인 상태의 구분 / 실제로 허용된 거처·물품과 대안 선택 |
| 고립된 생활권 (`END-SUPPLY-ISOLATION`) | 전쟁·생활 기능 위기·태풍·홍수·해일·지진·산불/화재·복합재난 + fictional_supply_isolation | 유한 재고 유지와 대체 / 지역 간 교환 및 실제 지원 기회 |
| 분열된 사회 (`END-FRAGMENTED-SOCIETY`) | 전쟁·생활 기능 위기·복합재난 + fictional_fragmented_local_administration | 서로 다른 공동체와의 관계·동의 / 독립 생활·협력·제한된 지원의 절충 |
| 의료 공백 (`END-CARE-SHORTFALL`) | 전쟁·태풍·홍수·해일·지진·산불/화재·가뭄·폭염·한파·감염병·산업재난·생활 기능 위기·복합재난 + fictional_persistent_care_shortfall | 개인·동행자의 실제 돌봄 부담과 시간 / 의료 서비스 접근·유한 물자·휴식 |
| 재건의 시대 (`END-RECOVERY`) | 전쟁·태풍·홍수·해일·지진·산불/화재·가뭄·폭염·한파·감염병·산업재난·생활 기능 위기·복합재난 + fictional_partial_civil_recovery | 생활 안정과 지속적인 유지 비용 / 자발적인 관계·지원·새 목표 |
| 암흑의 겨울 (`END-DARK-WINTER`) | 전쟁 + CON.nuclear_context + fictional_persistent_cold + fictional_persistent_power_disruption + fictional_persistent_comm_disruption | 거처의 생활 기능 유지 / 유한 자원·정보·시간의 복합 절충 |

후보 우선순위: baseline 1, priority_candidate 6, extension_candidate 7, compound_candidate 1. 이는 공통 엔진 연구의 비교 순서 후보로서 출시/해금 난이도/발생 확률 아님. 기존 전후/전염병/핵 관련/핵겨울 유지, 전염병에는 일반 재난 및 독립 감염병의 별도 OR 경로를 후보 추가. 전력/통신 제약·식수·침수를 초기 비교 후보로 권고. 의료 공백과 전염병은 독립(전염병 없어도 의료 기능 부족 가능), 공급 고립과 정전은 독립, 지진/산불/해일 등의 거주지 상실은 같은 거처 중심 profile로 묶음. 재건은 평온/회복 가능성을 시험하는 대조 후속 세계. 암흑의 겨울은 기존 핵겨울과 장기 전력·통신 부족의 명시 조건을 **같은 성공 회차에서 모두 만족**하는 별도 후보(실제 재난 인과/결합 효과 산출 아님).

## 3. 해금 규칙 및 검증

규칙 스키마: 성공 확정 && OR(clauses). 각 clause: 시나리오 가족 membership && 모든 요구 context 발생 기록 && 모든 요구 aftermath 승인 기록. 모두 같은 runId, 실제 발생/승인/확정 기록이며 성공 종료 시각 이전. 사망/포기/미완료/무한 회차/소문/예정/다른 회차 기록은 불가. EVACUATED는 명시 자격 인정만 합성 fixture에서 비교하고 실제 정책은 미승인. 원본 U179의 프로필·회차 자산 분리, 신규 독립 회차 권고와 continuation 대안, stable grant ID 및 중복 방지 계약을 유지. 새로운 해금 판정 후보는 실제 런타임 등록이나 저장 변경 없음.

[연구 코드](../experiments/u180-endless-unlock-predicate-audit.mjs) · [결과](../experiments/u180-endless-unlock-predicate-results.json). 원본 카탈로그 blob `bcb1b6cb0f24dc88c33e0e09b166ac4626607576` 및 v0.3 계약에 대한 격리 JS의 순수 read-only predicate 실행. **355/355 명명 단언**, 15개 후보, 16개 조건절, 13개 시나리오 가족 참조(전쟁만 기존 연구 기반, 나머지는 미작성 후보), 13개 가상 tag 후보. 정상·각 필수 사실 누락·다른 회차·미승인·미확정·미래·소문·실패·다른 모드·조기 대피 정책 비교. 핵 관련 맥락만으로 핵겨울, 생물학 관련 맥락만으로 공중보건 위기 자동 해금 금지. 한 합성 성공 기록에서 5개 자격 후보가 동시에 성립하되 실제 사용 가능 프리셋은 0개. 프로필 해금 receipt/권위 coordinator, 내구성·공개 정보·실제 콘텐츠/사람/제품 통합·Native CLI/CI 미검증. 175/175의 기존 native 증거와 합산하지 않는다.

## 4. P2로 전달할 세계관 계약

세계관별 dominance axes → 가상 지역/달력·환경 입력, P3 유한 원천·서비스/건물 기능, P4 실제 행동/결과, P5 승인된 일반 생활 사건·NPC, P6 해금 희소성/장기 생존 및 유의미한 선택 차이 검증. 태그는 profile 이름과 구분: P2가 실제 자료를 넣어도 가상 세계의 특수 조건·군사/환경 위험 계수를 역산하지 않는다. 모든 장기 상태의 정량 기준, 후보 시나리오의 단일 고정 역사, 지원 범위와 실제 종료 결과·승계/저장/활성화는 미작성. D24 생산 경영 제외·D26 회차 지역 고정. 실제 모드 출시/UI 미결.

[종료 장부 v0.17](research-data/p1-research-closure-register-v0.17-2026-12-03.json). 해금 방식 자체의 방향은 사용자 확정, 15개 목록은 후보. P1-E의 후보 확장 및 predicate 연구는 제한 검증, R6 보류. 기존 P1 43/51 사건/18/19 효과/8 context-only 비실행 및 U177 native 근거 유지. 제품 코드·카탈로그/기존 연구 원본 변경 없음. 신규 브랜치/PR/이슈 없음.

**U181 참고작 보완:** [세계관별 작품 조사166](166-endless-worldview-media-reference-and-distinctness-study.md) · [참고작·P2 인수 장부](research-data/endless-worldview-media-reference-register-v0.1-2026-12-03.json). 공개 작품 23개와 기존 15개 후보 매핑. 독립 세계관/공통 제약/복합 후보 차별성은 후속 검증, 기존 15종·16절 해금 및 제품/원본 그대로. [종료 장부 v0.18](research-data/p1-research-closure-register-v0.18-2026-12-03.json).
