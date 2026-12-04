# U226 — 점화·난방·조리 역할 선정 및 필수 구성 후보

2026-12-04 KST · U225 `5a41611c67c5e086cb2d3d6e4eb8243f747ff3f7` 기준. U225 연구/시제품 CI 성공 확인. [구조화 계약](research-data/u226-thermal-ignition-and-cooking-configuration-v0.1-2026-12-04.json) · [재현 감사](../experiments/u226-thermal-ignition-configuration-audit.mjs). G05 네 우선 공백의 좁은 역할 후보를 작성한다. 정본/제품 승인, 물리 DB 및 실제 장비/재난 성능 연구 아님. U219 환경·오염, U220 식수, U222/223 복기/회차 격리, D24~27/U21/P1 R6/P2-E 마지막/P3 보류 유지.

## 1. 네 역할의 처분

| 후보 | 처분 | 한계 |
|---|---|---|
| ignition.general | narrow_unregistered_capability_candidate | finite abstract activation attempt bound to selected device; no autonomous fire, universal ignition, or actual technique |
| fixture.heating | dedicated_unregistered_configuration_candidate | installed heat function with explicit actual supply and zone; no building-label equipment or automatic cooling |
| fixture.cooking | reuse_existing_asset_role_not_new_asset | actual existing stove and vessel at a selected food-preparation zone; installed role is alias to the same asset and source |
| thermal-device.portable | dedicated_unregistered_configuration_candidate | personal warmth support only, separate explicit integrated reservoir; no space heating, cooking, ventilation or implied charging |

점화는 해당 선택 구성의 추상 유한 시도권이며 실제 불 피우는 방법/연료/재료/조건을 지정하지 않는다. 활성화가 모든 열 기능을 생성하지 않는다. 조리 설비는 기존 스토브 및 용기와 실제 구역의 역할 연결로 처리하여 별도 스토브·재고·자원 원천을 생성하지 않는다. 설치형 난방은 전용 가상 site_electric 구성, 휴대 온열은 독립 저장 원천에 명시 연결한 개인 온열 기회만 작성. 기존 portable_electric 30 quanta/unit를 보존하되 충전·보조배터리 호환 및 공간 난방/조리/환기 등은 승인하지 않는다. 취사용 스토브를 공간 난방기로 자동 사용할 수 없도록 U224 열원 참여자 참조의 한계를 명시한다. 다른 구현 후보는 보류. 4개 모두 등록/실행/스폰 false. 실제 적합성·환경·건강·CO·화재·열량을 계산하지 않으며 현실 장비 사용 지침이 아니다.

## 2. 선택 구성 및 필수 필드 (H)

기존 조리 연료/스토브/용기의 미정 원본을 덮어쓰지 않고 정확한 versioned 구성 overlay를 별도 작성한다. 조리 연료의 예시 4추상 quantum, 빈 외피100g/1 quantum50g/가득 찬 비교300g 및 스토브500g/용기500g은 **합성 비교값**이다. 실제 연료 종류·포장 제원·연소 시간/출력·가격·물리 환산과 무관하며 채택/밸런스 미승인. 실제 남은 양과 질량 기준을 분리하여 가득 찬 총량과 내용물을 이중 합산하지 않는다. 전력은 원래 typed resource/port/scale, 정확 구성과 source ID/consumer mode를 확인. ignition attempt는 로컬 discrete counter이며 11개 공통 자원 유형을 늘리지 않는다.

| 기존 필드 | 원본 | 선정 후보 상태 | 후보값 |
|---|---|---|---|
| cooking-energy.fuel.massG | explicit_null | specified_candidate | 300 |
| cooking-energy.fuel.capacityUnits | explicit_null | specified_candidate | 4 |
| cooking-energy.fuel.compatibleGroup | explicit_null | narrow_candidate | "port.cooking" |
| cooking-energy.stove.requiredPowerGroup | explicit_null | narrow_candidate | "port.cooking" |
| cooking-energy.stove.consumptionClass | explicit_null | specified_candidate | "U226.cook.A.v1" |
| cookware.vessel.capacity | explicit_null | scoped_candidate | 1000 |
| cookware.vessel.closure | absent | conditional_unselected | "configuration_dependent" |
| cookware.vessel.contentsRef | absent | runtime_only | null |

U204의 1000ml 용기 후보를 선택 비교에 유지하고 U213 T02의 600ml 용기는 다른 과제 구성으로 보존한다. 수납/용량과 실제 내용물, 질량/부피를 혼용하지 않는다. 실제 lid/closure와 contentsRef, 실제 작업 분·효과·확률은 미정. 휴대 온열/점화 후보의 물리 질량도 미정으로 유지해 실제 스폰/운반 승인하지 않는다. 이번 work 단위는 합성 검증용으로 분 또는 실측 사용량이 아님. 논리 사전의 13개 객체에 책임만 연결하며 새 DDL/정본 필드 확정 없음.

## 3. 행동·부분 결과 및 안전 경계

실제 동일 자산/모드와 현재 구역·권한·원천을 확인하는 합성 activation/start/work/stop/interrupt 비교. 명시된 실패 시도도 유한 비용을 쓸 수 있고, 준비 성공 자체가 열/조리/건강 효과를 부여하지 않는다. 완료한 work는 원천 잔량을 한 번 줄이고 그 기능의 기회만 기록한다. 자원이 부족하면 추가 효과 없음. 중단·제한 해제는 이전 비용/결과를 되돌리거나 자동 재가동하지 않음. role alias가 같은 assetId/ledger를 사용하도록 검증. 이미 조리되었거나 안전한 식품/식수라는 자동 결과 없음. U220 ordinary_microbial_A 한정 처리 및 화학·방사성 제한 불변. 현재 환경 위해/실제 의학적 결과, 실제 작업의 시간/비용/현장 권위, 저장 내구성, 동시성, 사람 관찰 미구현.

## 4. 검증 및 다음

고정 입력 11개, 네 역할, 네 모드, 8개 필드 후보, 한 좁은 조리 호환 경로. connector JS 실제 build/audit 42/42 통과. 합성 수량 보존, 실패 시도·중복·자원 고갈·정확 resource 타입·동일 자산/alias·용도 불일치·중단·복원 및 물/건강 자동 결과 금지. native CI 연결(작성 시 미확인), 실제 제품 실행/안전·실기·권리 검증 아님. 정본443/미정31/1119/source 시간 null36/33객체289필드 유지. G05 역할 검토 진전, 등록/지원 범위 및 실제 필드/효과 채택은 여전히 미승인. 다음 U227에서는 실제 지리 원천·이용/재배포 권리 G06에 집중하고, G07 환경/시나리오 및 P1 R6 승인과 최종 P2-E 이전 남은 선택/동결 필수값을 별도 처리한다. 불필요한 열원 모드나 장비 전수 조사 반복 금지. P3와 U21 유지.
