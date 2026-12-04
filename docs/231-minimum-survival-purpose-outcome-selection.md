# U238 — 생존 목적의 최소 결과와 책임 선정

2026-12-04 KST · 기준 main `9d71ea08693aebbd1545d38260e949bd2657b5f5`.

[U237](230-survival-purpose-action-and-outcome-gap-review.md)에서 남긴 세 목적군을 **실제 입력·현재 조건 → 직접 결과 → 기존 책임 → 개인 관측**으로 연결한다. 이번 선정은 정성 설계 후보 H다. 먹고 마시면 해당 필요에 반영되고, 실제 옷·침구 사용은 노출·휴식 조건에 기여하며, 조명·청취는 해당 인물이 얻는 관측으로 이어진다는 의미를 정한다.

[구조화 선정 자료](research-data/u238-minimum-survival-purpose-outcomes-v0.1-2026-12-04.json) · [연구 장부 v0.82](research-data/p1-research-closure-register-v0.82-2026-12-04.json). 원본 구성·처분·승인 상태를 변경하거나 제품 실행을 허용하는 문서가 아니다.

## 1. 선정 범위와 재사용할 책임

[U232 원본](research-data/u232-selected-static-load-package-v0.1-2026-12-04.json)의 `/operations/1`, `/2`, `/20`, `/3`, `/4`, `/10`, `/11`, `/6`, `/9`의 9행이 대상이다. 모두 `deferred`이며 `approved`, `enabled`, `executionAllowed`는 계속 `false`다. 아래 `op` 번호는 이 배열의 원본 인덱스이고 새 행동 ID가 아니다.

기존 [U208 논리 사전](research-data/p2-logical-field-dictionary-draft-v0.1-2026-12-03.json)의 책임을 재사용한다. 해당 객체의 지위는 `proposal_not_physical_DDL_or_implemented`다. 책임에 의미를 연결하는 것과 최종 저장 필드·실행 규칙을 확정하는 것을 구분한다.

| 결과 영역 | 기존 책임 | 정확한 논리 사전 위치 |
|---|---|---|
| 해당 인물의 필요 충족·활동 부담·몸 상태 | `ActorState` | `/logicalObjects/16/fields/3`의 `body`, `/logicalObjects/16/fields/4`의 `needs` |
| 같은 물품·내용물 lot·잔량·품질·전원 원천 | `AssetRepository` | `/logicalObjects/17`, `/logicalObjects/18`, `/logicalObjects/19` |
| 실제 장소·구획·자리·설비·운영 조건 | `WorldRepository_and_ServiceState` | `/logicalObjects/29` |
| 목적 행동의 조건·직접 효과·수행·중단 결과 | `ActionRegistry`와 `ActionExecutor` | `/logicalObjects/20/fields/8`, `/logicalObjects/20/fields/10`; `/logicalObjects/21/fields/10`, `/logicalObjects/21/fields/11` |
| 해당 인물의 관측·수신 내용·알려진 출처·시각 | `ObservationStore` | `/logicalObjects/23` |

**최종 `body`·`needs`의 세부 필드, 게이지·표시·값의 범위와 계수는 미선정이다.** 기존 시제품의 몸 상태·소비·휴식 수치를 변경하거나 새 구성의 기본 효과로 가져오지 않는다. [기존 구현 이관](105-legacy-core-bridge-and-integration-transition-study.md) §1·§3 및 [정본 계약](120-canonical-world-interface-and-transition-contract.md) §2·§5의 경계를 유지한다.

[U236](229-survival-action-abstraction-scope-correction.md)에 따라 통상적인 꺼내기·개폐·정리는 목적 행동에 흡수하는 방향을 유지한다. 실제 자산/자식·소유·위치·유한량·배낭 격자·인물 부담·의미 있는 중단 결과는 보존한다. 물건을 내려놓거나 버리는 별도의 선택까지 자동 조작으로 처리하지 않는다.

## 2. 섭취 — 소비한 내용물과 해당 인물의 필요 충족

선정된 실제 lot를 해당 인물이 실제 섭취한 경우에만, **섭취한 내용물의 소모와 그 인물의 해당 필요 충족을 같은 원인으로 연결**한다. 요청량·옮긴 양·실제 섭취량은 같다고 가정하지 않는다. 품질·실제 가용량·접근과 권위 조건은 현재 상태에서 확인할 대상이다.

| 원본 행·정확 구성 | 이번에 선정하는 결과 의미 | 계속 남는 조건 |
|---|---|---|
| op1 `drink` · `U209.configuration.water-pack-500ml.v0.1` | 실제 물 lot가 섭취량만큼 줄고 해당 인물의 수분 필요 충족에 반영 | `purpose_admission`, `intake_effect_owner` 및 실제 lot·양·품질 |
| op2 `consume` · `U231.ration.A.v1` | 실제 식량 내용물 lot가 섭취량만큼 줄고 해당 인물의 식사·영양 필요 충족에 반영 | `actual_quality`, `intake_amount`, `intake_effect_owner` |
| op20 `drink` · `U209.configuration.reusable-water-bottle-750ml.v0.1` | 재사용 용기 안의 실제 물 lot 소비와 해당 인물의 수분 필요 결과를 연결 | `actual_lot`, `purpose_admission`, `intake_effect_owner` |

`AssetRepository`는 실제 소비와 남은 lot·용기·출처를, `ActorState`는 해당 필요 결과를 맡는다. `ActionRegistry`·`ActionExecutor`는 둘을 같은 실제 수행에 연결하고 이미 확정된 소비·결과를 중단 때문에 되돌리지 않는다. 남은 내용물과 용기를 일괄 삭제하거나 포장과 내용물의 효과를 중복 지급하지 않는다.

물 마시기가 영양·피로·건강까지 전부 회복시키거나, 식사가 수분·수면·질환까지 일괄 해결하지 않는다. 필요 충족과 안전 판정·치료·누적 손상의 해소를 구분한다. 물품 확보·전달·용기 간 이동에는 섭취 결과를 지급하지 않는다. 양의 단위를 인물 포인트로 환산하는 식도 선정하지 않는다.

개인은 실제 섭취와 허용된 자기 상태 변화·이미 알던 품질 정보를 관측한다. 섭취 성공으로 숨은 오염·안전성·정확한 내부 상태를 알게 되지는 않는다. 모르는 품질을 안전 또는 물리 불가능으로 바꾸지 않으며, 위험 감수 섭취의 구체 지원·결과는 계속 미선정이다.

근거는 [U184 물·인물 연결](research-data/civil-weather-and-water-state-contract-v0.1-2026-12-03.json) `/interfaces/1`, `/2`, `/3`과 [U213](research-data/u213-functional-contract-review-v0.1-2026-12-04.json) `/contracts/liquid/selectedTransfer`, `/contracts/food/noConsumption`이다. U184의 실제 lot·섭취·관측 연결은 여전히 `pending`이며, 이번 의미 선정으로 구현 완료가 되지 않는다.

## 3. 의복·침구 — 실제 사용으로 노출·휴식 조건 바꾸기

물건의 실제 사용 관계와 인물·장소의 현재 조건을 연결한다. **가방에 보유한 것만으로 착용·덮음·휴식 효과를 주지 않는다.** 같은 물건의 기여를 소지·착용·설치·회복 보상으로 여러 번 더하지 않는다.

| 원본 행·정확 구성 | 이번에 선정하는 결과 의미 | 계속 남는 조건 |
|---|---|---|
| op3 `use_rest_cover` · `U231.blanket.A.v1` | 실제로 몸을 덮은 담요가 해당 인물의 노출·휴식 조건에 기여 | 실제 접근·사용 관계·공간·인물 맥락 |
| op4 `apply_thermal_recovery` · 같은 담요 구성 | 별도 담요 회복 보상으로 채택하지 않고 op3의 노출·휴식 지원과 기존 인물 결과에 흡수 권고 | 원본 `deferred`, `selected_numeric_effect`·`health_effect_owner` 미해소 |
| op10 `wear` · `U231.gloves.A.v1` | 실제로 맞게 착용한 장갑의 손 부위 덮음이 해당 인물의 노출 조건에 기여 | `actual_fit`, `slot_layer_compatibility`, `wetness_condition_effect` |
| op11 `use_rest_surface` · `U231.mat.A.v1` | 실제 자리에서 사용하는 매트가 해당 인물의 휴식 조건을 제공 | `actual_occupancy`, `environment`, `rest_effect_owner` |

물품의 위치·기능·상태와 사용 관계는 기존 자산 책임에, 자리·점유·환경은 기존 장소 책임에 연결한다. `ActorState`가 이 조건과 실제 활동에 따른 필요·활동 부담 결과를 맡는다. 별도 ‘담요 회복력’이나 ‘매트 피로’ 상태를 만들지 않는다.

**휴식할 수 있는 자리, 깨어 있는 휴식, 잠들 기회, 실제 수면과 그 결과는 구분한다.** 매트·담요 사용 준비를 실제로 쉰 구간이나 수면·건강 회복으로 계산하지 않는다. 준비가 포함된 목적 행동의 시간은 별도 선정 대상이다. 실제 휴식은 선정된 활동 부담 결과에, 실제 수면은 선정된 수면 필요 결과에 연결하되 회복량·수면 단계·보편 성공률은 정하지 않는다.

[U233 조건 자료](research-data/u233-minimum-condition-and-access-contract-v0.1-2026-12-04.json) `/profiles/2`, `/5`, `/6`의 역할은 각각 `cover_body`, `cover_hands`, `support_rest`다. 각 `/wetness/effect`는 계속 `not_selected`다. 마름·젖음의 상태 선정이 보온 효과표의 선정은 아니며, `limited`에 기본 감산 배수도 부여하지 않는다.

착용의 적합성·겹침은 U213 `/contracts/wearable/selectedLayerRule`, 젖음·손상 분리는 `/contracts/wearable/wetnessAndCondition`을 재사용한다. [U216](research-data/u216-facility-service-and-emp-contract-review-v0.1-2026-12-04.json) `/services/0`의 실제 자리·점유·권한과 [U224](research-data/u224-representative-survival-technique-contracts-v0.1-2026-12-04.json) `/contracts/2`, `/contracts/9`의 거처·휴식 기회도 같은 결과의 입력이다.

개인은 현재 착용·사용과 관측 가능한 불편·주변 조건을 알 수 있지만 숨은 손상·질환 원인을 자동 진단하지 않는다. [수면·휴식 연구](52-world-time-weather-sleep-and-field-supplies-study.md) §3과 [건강·회복 연구](53-health-injury-illness-hygiene-and-recovery-study.md) §4~6의 결과 분리 및 과거 손상·소비 이력 보존을 유지한다.

## 4. 조명·청취 — 실제 출력에서 개인 관측으로

| 원본 행·정확 구성 | 이번에 선정하는 결과 의미 | 계속 남는 조건 |
|---|---|---|
| op9 `illuminate` · `U209-energy-config.one-a-cell-flashlight` | 실제로 빛을 내는 기기가 현재 관측·수색/작업 조건에 기여하고, 확인한 내용만 해당 인물의 관측에 연결 | `actual_output_state`, `place_and_actor_access`, `observation_effect` |
| op6 `receive_information` · `U231.receiver-A.v1` | 실제 방송과 청취 조건이 겹친 구간에서 들은 내용·알려진 출처·시각·범위를 해당 인물의 수신 기록에 연결 | `signal_and_channel`, `listening_interval`, `actor_receipt` |

장비 기능이 `serviceable`인 것, 실제 켜짐·가동·출력, 사람이 관측하거나 들은 내용, 이해·기억·믿음을 구분한다. 실제 자산·전원 소비는 `AssetRepository`, 현재 장소·관측 조건은 기존 세계 책임, 개인 기록은 `ObservationStore`에 연결한다. `ActorState`의 현재 위치·활동 조건과 행동 수행도 재사용한다.

[U229 최소 환경](research-data/u229-minimum-environment-and-scenario-scope-v0.1-2026-12-04.json) `/environment/local/2`의 밝음·어두움 범주와 인공 조명 가용성을 재사용한다. 빛은 관측을 돕는 조건이며 방 전체 재고 공개·물건 취득·안전한 경로·작업 성공을 보장하지 않는다. 전용 출력 스키마·조도·각도·광학 엔진을 추가하지 않는다.

[조건부 개인 수신](103-conditional-channel-reception-and-personal-knowledge-study.md) §1~2의 실제 기기·전원·출력·채널·송신/청취 구간·개인 조건을 재사용한다. 기기는 켜져서 자원을 쓰면서도 유용한 정보를 주지 못할 수 있다. 여러 사람이 같은 출력을 들어도 기기 소비를 청취자 수만큼 중복 계산하지 않으며, 각자의 실제 수신은 따로 남는다.

들은 일부만 기록하고 미수신 부분·숨은 발신자·진위·정정 발행 사실을 자동 보완하지 않는다. 수신은 지원 장소의 실제 재고·서비스·관계를 생성하지 않으며 전역 지식이나 신뢰 점수로 자동 전환하지 않는다. [개인 관측·선택지 연구](156-actor-observation-and-conditional-choice-generation-study.md) §2~3의 자기 관측 범위를 유지한다.

[U212](research-data/u212-power-mode-and-catalogue-coverage-v0.1-2026-12-04.json) `/energy`와 [U214](research-data/u214-remaining-item-functional-contract-review-v0.1-2026-12-04.json) `/contracts/power/boundary`의 정확 구성·실제 유한 전원 원천을 유지한다. 원본 op7 수신기의 `transmit`, op18 비충전 A형 전지의 `recharge`는 계속 `unsupported_selected_configuration`이다.

인물이 모르는 것은 실제 부재와 다르며, 미생성 세계는 빈 세계가 아니다. 못 들은 방송을 미발행·거짓으로, 못 본 물건을 부재로 단정하지 않는다. U208 `/presenceSemantics`의 명시 `null`·미기재·미지원·미생성을 구별하고, U233 `/invariants/0`의 필수 권위 조건 누락을 개인의 무지로 대체하지 않는다.

## 5. 선택을 구체화하는 세 작성 사례 — 미실행

아래는 결과 의미를 대조하는 authored 기획 사례다. 실제 플레이·효과량·성공률·실행 결과를 검증한 자료가 아니다.

### 5.1 지금 섭취할 것인가, 이후를 위해 비축할 것인가

한 인물이 현재 가진 실제 물 lot와 식량 중 무엇을 지금 얼마나 섭취하고 남길지 고른다. 실제 섭취분만 줄고 그 인물의 해당 필요에 반영되며, 남은 내용물·용기·출처는 보존한다. 다른 사람에게 남기거나 전달한 분량은 본인의 섭취 효과가 아니다. 현재 아는 품질과 실제 품질을 구별하며 수분·식사 충족으로 피로·질환까지 해결하지 않는다.

### 5.2 그 자리에서 쉴 것인가, 다른 거처를 찾을 것인가

현재 접근 가능한 자리와 실제 사용할 담요·매트·장갑, 관측한 주변 조건을 보고 머물며 쉬기와 다른 거처로 이동하기를 비교한다. 침구 보유만으로 좋은 휴식 결과를 보장하지 않고, 다른 장소의 빈자리·안전·서비스도 미리 확보하지 않는다. 실제 사용·점유와 깨어 있는 휴식 또는 수면을 구별하며 이동·사용 전에 발생한 부담과 소비를 보존한다.

### 5.3 전원을 써서 수색·청취할 것인가, 남길 것인가

어두운 곳에서 조명을 사용해 확인할지, 현재 들을 수 있는 방송을 청취할지, 해당 기기의 자원을 남길지 비교한다. 조명과 라디오는 **각자의 실제 호환 전원 원천과 잔량**을 확인하며 서로 다른 기기의 전원을 하나의 공용 잔량으로 합치지 않는다. 비교하는 목적이 같아도 전지 이동·공유를 자동 허용하지 않는다.

조명은 실제 확인한 범위만, 청취는 실제 들은 내용만 남긴다. 전원 소진이나 중단 이후 내용을 자동으로 채우지 않고 이미 쓴 자원·얻은 관측은 보존한다. ‘지원 장소가 있다’는 방송을 들었어도 실제 이용 가능 여부는 이후의 관측·접근·서비스 조건으로 확인할 일이다.

## 6. 이번 선정의 수렴과 다음 단계

세 군의 **정성 결과 후보와 기존 책임 선정은 여기서 수렴**한다. 섭취·노출·휴식·조명·수신의 전용 게이지·스키마·수치·엔진·테스트·workflow를 추가하지 않는다. 기존 시제품 수치와 U234·235의 합성 시간·진행 단위를 변경하거나 제품 기본값으로 전용하지 않으며, 미정 시간을 0으로 바꾸지도 않는다.

원본 9행의 공통 blocker `explicit_adoption`, `actual_state_and_authority`, `selected_condition_model`, `product_integration`과 각 행의 추가 조건은 유지한다. 결과 책임을 설명했어도 원본 blocker의 충족 판정은 별도다. 실제 상태 배정·권위 변경·시간·중단·저장 및 개인 관측 통합은 기존 P3~P5의 미완료 책임이다.

다음 **U239는 기존 P2-F/G 패킷의 첫 지원 목적·구성, 명시 보류, 남은 승인과 원본 조건을 한 선정표로 정리**한다. [U230 출구 감사](223-integrated-preproduction-exit-audit-and-decision-packet.md) §3의 D-D와 §4의 B04·B05에 이번 결과를 반영하는 범위이며, 기존 13개 구성·23개 operation의 원본 참조와 처분을 보존한다. 새 전체 패킷을 복제하거나 새로운 미시 후속 연구를 기본 과제로 예고하지 않는다.

[U222](215-cause-and-inquiry-hint-learning-study.md)의 원인·질문형 복기와 [U223](216-run-isolated-knowledge-and-debrief-study.md)의 개인 관측·회차 격리를 유지한다. D24~27, 고정 거시 역사·시작 지역과 회차의 유한 자산, U21 제품 동결, P2-F/G 최종 범위·채택, G06 실제 지리/권리, G07 환경·역사 및 P1 R6, P2-E 마지막/P3 보류 게이트는 모두 그대로다.

자료 검수에서 고정 원천 16개와 고유 참조 44개(JSON 39개·Markdown 5개)를 대조했고, 9개 보류 행과 2개 구성별 미지원 행의 원본 전체가 일치함을 확인했다. 독립 검토에서도 결과 의미·기존 책임·미확인 정보·중복 효과·보류 범위에 실질적 모순은 발견되지 않았다. 준비를 실제 휴식으로 세지 않되 시간을 0으로 정한 것으로 읽히지 않도록 문구를 명확히 했다.

기존 31규칙/1119칸의 미정과 36개 시간 `null`도 유지한다. 위 결과는 문서·자료 검수이며 실제 게임 실행·효과·재미·밸런스의 증거가 아니다. 기존 실험 수를 이번 정성 후보의 검증 수로 합산하지 않으며, 게시 커밋의 기존 Prototype checks 결과는 별도로 확인한다.
