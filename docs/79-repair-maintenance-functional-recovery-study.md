# U98 — 수리·유지보수·기능 회복의 최소 계약
작성일: 2026-12-02 KST. 연구 입력이며 제품 구현/채택이 아니다. 선행 U97 연구78, #17 CAT00, #15 T01~03/T06, #2 R00에 연결한다.

## 1. 현재 공백과 접근
U97의 고정 미정 장부(커밋 96d5a0f37fc5367ce9955047f84e402684dc8d9b)에서 repair 규칙 2개, 대상 188개를 다시 읽었다. 혼합 소모품/유지 가능한 부품 29, 일반 물품 120, 차량 39이다. 각 원래 판정은 미정으로 유지한다. 188개에 개별 수리 레시피를 작성하는 대신 공통 과제와 실제 고장·부품·지원 조건을 결합한다. 표의 분류는 검색/후속 연구용으로 기능군 이름에서 수리 가능성을 확정하지 않는다.

| 후속 조사 분류 | 대상 수 |
|---|---:|
| mixed_consumable_component | 29 |
| specialized_or_safety_critical | 37 |
| wearable_or_load | 37 |
| device_or_energy | 15 |
| ordinary_or_composite | 21 |
| information_or_value | 10 |
| vehicle_function | 39 |
| 합계 | 188 |

## 2. 참고 근거
- U98-S01 [https://github.com/CleverRaven/Cataclysm-DDA/blob/master/doc/JSON/ITEM.md](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/doc/JSON/ITEM.md): repair item use_action: material, skill, tool quality and action cost; master search excerpt, not fixed commit or executed build. 한계: No numerical coefficients copied.
- U98-S02 [https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/activity_handlers.cpp](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/activity_handlers.cpp): repair_item_finish and repair_item_do_turn: target/tool disappearance, attempts, materials, tool charge, degradation ceiling and repeat. 한계: Static source reading of search-returned master; no runtime verification.
- U98-S03 [https://www.thelongdark.com/time-capsule/resolute-outfitter/](https://www.thelongdark.com/time-capsule/resolute-outfitter/): Historical v.386 clothing design: damage visualization, wetness, freezing and drying. 한계: Historical official description, not current gameplay tested.
- U98-S04 [https://www.ifixit.com/News/75533/how-ifixit-scores-repairability](https://www.ifixit.com/News/75533/how-ifixit-scores-repairability): Independent repairability methodology: access, tools, parts, service documentation and reassembly. 한계: Not a real repair manual or universal probability.
- U98-S05 [https://www.samsungsvc.co.kr/solution/140852](https://www.samsungsvc.co.kr/solution/140852): 2026-10-02 service FAQ: settings, door/packing, lighting versus cooling function, expert inspection. 한계: No internal repair procedures or performance coefficients.
- U98-S06 [https://www.samsungsvc.co.kr/solution/34704](https://www.samsungsvc.co.kr/solution/34704): 2025-02-12 service FAQ: outage versus internal light fault; prior food condition. 한계: Prior U93 evidence reused, not independent extra experiment.
- U98-S07 [https://support.apple.com/en-us/101575](https://support.apple.com/en-us/101575): State of charge, chemical aging, peak performance, battery replacement. 한계: Phone example; not a universal battery model or electrical repair procedure.

CDDA의 도구·재료·숙련·시간·반복 작업 및 열화 한계, TLD의 젖음과 손상 구분은 설계 비교 근거다. iFixit 및 제조사 설명은 실제 수리 가능성이 부품·접근·기술·문서·전원과 분리될 필요를 보여 준다. 게임 수치나 실제 정비·전기·의료 작업 절차를 복제하지 않는다. CDDA 고정 판본 원문 재확인은 접근 실패하여 검색 반환 master 발췌에 한정한다.

## 3. 최소 상태 계약
공통 대상: 실제 자산 ID/정의, 위치·소유·사용권, 내용물/실제 결합 부품, 대상 기능별 물리적 고장 및 지원 조건, 관측된 증상/인지, 시간·소모 이력. 기능이 실제 가능한지는 해당 과제의 조건과 현재 상태를 평가한다. 모든 물건에 모든 필드를 강제하지 않는다. 단일 내구도 수치는 표시용 집계 후보일 뿐 정본이 아니다.
- 물리 고장, 외부 공급/연결, 현재 잔량, 열화된 용량/성능 상한, 젖음/오염, 목적별 기능의 구별. 외부 지원 부족을 손상으로 기록하지 않는다.
- 기존 고장/부분 손실을 정확히 특정하지 못하면 미확인/추정/조사 상태 유지. 플레이어가 모르는 실제 고장과 알려진 증상을 구별한다.
- 입력: 호환/재료/도구/숙련·작업 장소·시간 및 실제 가용량. 실제 기능별 과제, 제약, 실패·중단 이후 효과를 작성한 경우에만 조건부 후보로 검토한다.
- 작업 전후 동일 자산을 보존. 실제 부품의 설치/회수/손실은 개체·원천을 추적한다. 추상 기능만으로 부품을 생성하지 않는다. 저장·동시성은 후속 검증.
- 소비된 재료/잔량을 수리로 되살리지 않으며 물품 보충·건조·충전·외부 서비스 복구·교체는 별도 효과다. 안전 관련 인증이나 의료 효능 회복을 임의 판정하지 않는다.
- 임시 수리는 목적·부담·사용 한계·재검수 조건을 명시한다. 정상 기능과 동일시하거나 모든 기능을 회복하지 않는다. 구체 계수/시간/확률/상한은 null(미확정)이며 아래 합성 비교와 구별한다.

| ID | 과제 | 변화/원칙 |
|---|---|---|
| U98-R01 | 상태 확인·진단 | 관측된 증상으로 후보 원인을 좁힌다. 미관측 고장 확정 금지. |
| U98-R02 | 유지보수 | 명시 상태 제거 또는 미래 열화 감소; 이미 발생한 구조 손상은 별도. |
| U98-R03 | 소모량 보충·외부 지원 복귀 | 실제 유한 원천과 호환에 따른 잔량/공급 상태 변화. |
| U98-R04 | 한정 기능 수리 | 특정 손상·기능에 한해 부분 또는 완전 회복, 검수 후 적용. |
| U98-R05 | 실제 구성품 교체 | 호환 부품의 원래 위치와 본체 관계를 변경; 기존 부품의 잔류·손실도 기록. |
| U98-R06 | 임시 기능 회복·대체 | 현재 목적의 제한 기능, 부담과 만료/재검수 조건; 원래 성능이나 인증 복구 아님. |
| U98-R07 | 수리 실패·중단·재개 | 실행한 단계의 시간·소모·실제 상태를 보존; 현재 조건 재확인. |

## 4. 결과 및 선택 비교 (작성 상태 P)
### U98-P01 — outerwear.field-shell
가상 봉합 후 젖음과 별도 기능 손상은 유지; 건조와 수리는 별개.
- 이전: {"id":"jacket1","tear":"open","wet":"wet","insulation":"degraded","material":3}
- 이후: {"id":"jacket1","tear":"closed","wet":"wet","insulation":"degraded","material":2}

### U98-P02 — carry-bag.daypack
합성 하중 단위. 임시 회복은 4까지만 지원. 물품을 자동으로 이동/복제하지 않음.
- 이전: {"id":"bag1","carry_limit":2,"normal_limit":6,"contents":["food1"],"material":4}
- 이후: {"id":"bag1","carry_limit":4,"normal_limit":6,"contents":["food1"],"material":2}

### U98-P03 — light.flashlight
추상 호환 전원, 손실 없는 합성 예. 충전에도 발광 고장은 남음.
- 이전: {"id":"light1","charge":0,"capacity":3,"source":5,"emission_fault":true}
- 이후: {"id":"light1","charge":3,"capacity":3,"source":2,"emission_fault":true}

### U98-P04 — powered-storage.refrigerator
시간 단위는 합성. 전원 복귀로 냉각 고장·이전 식품 상태를 되돌리지 않음. 내부 조작 연구 제외.
- 이전: {"id":"fridge1","power":false,"cooling_fault":true,"lighting_ok":true,"food_age":7}
- 이후: {"id":"fridge1","power":true,"cooling_fault":true,"lighting_ok":true,"food_age":8}

### U98-P05 — vehicle.cart-human
명시된 호환 가상 수납 모듈. 기존 부품 상태 유지; 이동 기능·화물은 별도.
- 이전: {"host":"cart1","installed":"module_old","spare":"module_new","old_location":"cart1","new_location":"store1","cargo":["box1"],"mobility_fault":true}
- 이후: {"host":"cart1","installed":"module_new","spare":null,"old_location":"store1","new_location":"cart1","cargo":["box1"],"mobility_fault":true}

### U98-P06 — aid-kit.basic
보충과 기존 도구 수리를 분리. 오염 의료 소모품 재사용·약효·인증 회복을 모형화하지 않음.
- 이전: {"id":"kit1","unused_supply":0,"source_supply":2,"tool_fault":true}
- 이후: {"id":"kit1","unused_supply":1,"source_supply":1,"tool_fault":true}

### U98-P07 — bedding.tent
실패 확률/재료 효율 미확정. 첫 비가역 작업 뒤 중단하면 소비분·시간·젖음 유지.
- 이전: {"id":"tent1","state":"intact_shape_damaged_function","material":3,"time":0,"wet":true}
- 이후: {"id":"tent1","state":"interrupted_workpiece","material":2,"time":2,"wet":true}

### U98-P08 — battery.a
충전 가능하다고 명시된 가상 개체에 한함. 현재 용량과 정격 용량 분리. 실물 전지 수리/개조 절차 없음.
- 이전: {"id":"cell1","charge":1,"capacity":2,"rated_capacity":5,"source":4}
- 이후: {"id":"cell1","charge":2,"capacity":2,"rated_capacity":5,"source":3}

시간·재료·용량 숫자는 합성 대조용 임의 단위이며 현장 안전 한계, 실제 제품 성능, 채택된 밸런스가 아니다.

### 선택 대조
가상의 수납 물건을 운반하기 위한 필요 기능이 4, 기존 제한 2라고 가정한다. 임시 회복은 재료 2·시간 2로 제한 4, 완전 회복 후보는 재료 4·시간 5로 제한 6, 호환 대체품은 기존 제한 6의 실제 자산이 존재할 때만 이동·내용물 인계를 수행한다. 시간 제약 3이라면 완전 회복이 불가하고 대체 자산도 없으면 임시 작업의 기회가 있다. 필요한 기능을 5로 올리면 임시 회복만으로는 불충분하다. 시간·소모·운반 조건은 별도이며 실제 채택값이 아니다. 실패/중단은 이미 발생한 소비·불가역 변화와 현재 목적 달성 여부를 반영한다.

## 5. 연결 및 검토
[연구 데이터](research-data/repair-functional-recovery-study-v0.1-2026-12-02.json)에 원본 188개 대상과 규칙 참조, 7개 과제·8개 합성 작성 비교 및 정적 검토 결과를 저장했다. 18개 검사 통과(원천/중복/분류 수량·사례 참조·작성 전후 대조). 상태 전이 엔진, 실제 수리, 게임 플레이, UX, 저장·동시성 시험은 아니다. 기존 카탈로그/행동/미정 장부 및 SQLite 원본은 건드리지 않는다. 보충 JSON만 작성하며 새 DB 생성은 하지 않았다. 새 D-ID·새 물품·판정 변경·제품 코드 변경 없음. D24/D25/U21 유지.
수리 전체 188개 판정은 미정이며 두 원본 규칙을 일괄 승격하지 않는다. 추가 전용·회수 연구에서는 실제 재료/부품/소비 자원과 기능의 관계부터 선별하고, 이후 동시 행동·재고 충돌 및 저장 문제를 T01~03/T06/T10과 연결한다.
