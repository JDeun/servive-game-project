# U231 — 첫 통합 검증 카탈로그 구성 및 필수 필드 선정 후보

2026-12-04 KST · 기준 U230 `83afed8244ff7c89c4f667a439fdf1269299f31d`. U230 연구/시제품 CI 성공 확인. [선정 장부](research-data/u231-first-catalogue-configuration-selection-v0.1-2026-12-04.json) · [재현 감사](../experiments/u231-first-catalogue-selection-audit.mjs). 첫 검증 slice 제안이지 제품/출시 범위 축소나 개발 재개 승인이 아니다. D24~27/U21, G06/G07/P1 R6/P2-E 마지막/P3 blocked 유지.

## 1. 선정 구성
기존 U139 첫 9종을 유지. U213/U214/U218 exact scope의 battery.a 및 reusable bottle 2종, 선택적 kit 구성품 2종을 추가 의존성으로 연결. 차량, 다른 6개 next core/conditional 및 2개 output은 후속 보존. 신규 정본0, 기존443행의 tier/처분 유지 및 first slice overlay.

| 정의 | 구성 후보 | 외피/본체 g | 격자 | 한계 |
|---|---|---:|---|---|
| bottled-water.500ml | U209.configuration.water-pack-500ml.v0.1 | 20 | 1×2 | transfer selected U213; drink effect and purpose admission not selected |
| ready-food.dry-ration | U231.ration.A.v1 | 20 | 1×1 | sealed/open quality separate; no authorized nutrition/intake effect |
| bedding.blanket | U231.blanket.A.v1 | 600 | 2×2 | personal rest cover opportunity; numeric thermal/health effect deferred |
| receiver.radio | U231.receiver-A.v1 | 250 | 2×1 | exact receive-only resource mode; actual signal and actor receipt separate |
| light.flashlight | U209-energy-config.one-a-cell-flashlight | 200 | 1×2 | exact U212 lamp mode; actual light effect and access separate |
| accessory.gloves | U231.gloves.A.v1 | 100 | 1×1 | actual fit/wetness/condition required; no numeric thermal effect |
| bedding.mat | U231.mat.A.v1 | 800 | 2×3 | one rest-surface role; actual occupancy and environment separately required |
| aid-kit.basic | U214-kit-two-child-A | 40 | 2×2 | optional exact two-child fixture only; no generic default kit, no treatment |
| carry-bag.daypack | U231.daypack.A.v1 | 650 | 2×3 | separate actor burden/fit/access; nominal contents limit not actor limit |
| battery.a | U209-energy-config.replaceable-a | 30 | 1×1 | one separate asset ledger, no recharge or implicit new source |
| water-container.bottle | U209.configuration.reusable-water-bottle-750ml.v0.1 | 100 | 1×2 | empty reference, actual lot/closure/access; exact U213 transfer |
| first-aid-tool.shears | U231.kit-shears.A.v1 | 100 | 1×1 | representation only; care plan deferred |
| dressing.roll | U231.kit-roll.A.v1 | 30 | 1×1 | representation only; no treatment/dose/use outcome |

모든 질량·격자·용량은 선행 H 연구값 또는 좁은 표현 선택이며 실제 장비 규격/실측·안전 권고 아님. 500ml 물병 본체20g, 선택 물 lot500ml 비교520g. 배터리 별도30g 및 source ledger 하나; lamp body200g/receiver250g. kit 외피40g+선택 child100g+30g=170g, 기본 실제 구성/치료 효과 아님. 식량 포장20g/내용280g, 실제 품질/섭취 효과 미정. 가방 내부6×4 및 명목 내용물 한도8000g은 배우의 고정 하중 한도가 아님. 휴대/착용/실제 조건과 시간 비용 별도. U220 물 처리/섭취 권위, U222/223 복기/회차 격리, U226 조리·난방·점화 비활성 유지.

## 2. 필수 필드 검수
73개 선택 template field row를 원본 present/null/absent와 별도 선정값/상태로 연결. 원본을 덮어쓰지 않는다.

| 처분 | 개수 |
|---|---:|
| selected_comparison | 66 |
| not_required_in_selected_representation | 2 |
| derived_runtime | 1 |
| deferred_operation | 3 |
| runtime_only | 1 |

잔여(기능 미선정, runtime 및 derived는 제품 완료가 아님):
- aid-kit.basic.computedMass: derived_runtime — 실제 회차 값/계산 경계
- carry-bag.daypack.closure: deferred_operation — exact closure/access mode still unselected
- water-container.bottle.closure: deferred_operation — actual selected closure/access missing
- water-container.bottle.contentsRef: runtime_only — 실제 회차 값/계산 경계
- first-aid-tool.shears.taskRequirements: deferred_operation — clinical plan unselected
기존 수치 없는 효과·가격·실제 시간/확률은 추정하지 않음. source field ref 및 정확한 version별 comparison만 작성. 33객체289필드 논리 사전, 31/1119 미정과 36 null 보존. 물리 DDL 및 selected package 최종 동결 없음.

## 3. 공간 맥락 및 legacy 비교
U139 14 context에 facility.sports의 zone.common 의존 1개를 명시(15행). form.other-unknown은 reference only이며 실제 형상 생성 금지. 시설/구역·서비스 역할이 실제 장비/재고/서비스 가용성을 보장하지 않는다. 기존 winter-demo의 8 item key/가방을 참조로 비교. legacy mass/격자/charges/effects/가격은 원본 보존하고 변환 없음.

| legacy | 기존 g | 새 비교 g | 기존→새 격자 |
|---|---:|---:|---|
| water | 550 | 520 | 1×2 → 1×2 |
| food | 300 | 300 | 1×1 → 1×1 |
| blanket | 600 | 600 | 2×2 → 2×2 |
| radio | 250 | 280 | 2×1 → 2×1 |
| light | 200 | 230 | 1×2 → 1×2 |
| gloves | 100 | 100 | 1×1 → 1×1 |
| mat | 800 | 800 | 2×3 → 2×3 |
| aid | 300 | 170 | 1×2 → 2×2 |

## 4. 합성 인벤토리 검증
명시 가상 loadout 14 actual-fixture assets(가방 포함), 외부 수납9개, 배터리2와 kit child2는 실제 부착/내부 수납 관계. 6×4 격자 24칸을 회전 허용 비교로 배치, 내용3100g/전체3750g. 이 값은 사용자 초기 소지품 추천·실제 사람 하중·기본 자동 생성 아님. 한 자산 한 위치·중복 방지, 두 셀/kit slot 충돌, 액체/에너지 한도, 격자 초과, 질량/유한량 보존과 소비 source 분리 검사. 현재 검증은 간단 격자/장부 fixture이며 실제 장착/접근/작업 비용/권위/저장/생존 효과 미구현.

## 5. 검증과 다음
13 source pin, connector JS 42/42 실제 통과. native 재현 workflow 작성(작성 당시 미확인). 73 field rows 및 443 full disposition 별도. 기존 제품 코드/정본/브랜치/PR 변경 없음. P2-F/G 선택/정적 필수값/호환·권리 승인, G06 공식 데이터와 G07 환경/역사, P1 R6 미해결. 다음 U232는 명시 남은 operation/field disposition 및 첫 selected static load/schema audit로 이어가며 13종으로 최종 제품 범위를 제한하지 않는다. P2-E 마지막. U230 사용자 승인 패킷 전부 미승인 상태.
