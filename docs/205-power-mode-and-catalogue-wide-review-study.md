# U212 — 전원 작동 후보와 전체 아이템 기능군 검토 경로
2026-12-04 KST · 기준 main `91fbbb831e0336eae592122a8a8335fb41edf122`. [U209 구성](202-selected-item-representations-units-and-compatibility-study.md), [U210 단계 결과](203-selected-task-stage-time-and-partial-outcome-study.md), [U207 과제](200-action-task-bindings-and-partial-outcome-study.md), [보충 장부/산술 비교](research-data/u212-power-mode-and-catalogue-coverage-v0.1-2026-12-04.json). H 연구 후보, 제품/실제 사용 시간/물성 승인 없음.

## 1. The Long Dark 참고
[공식 Survival Mode](https://www.thelongdark.com/survival-mode/)는 시간/칼로리/상태, 도구·조명·의료·의복 및 장비 유지 관리가 자원 획득 비용과 연결됨을 설명한다. [확장 공식 소개](https://www.thelongdark.com/expansion/)는 보존/거점/도구의 추가 기능을 보여준다. 현재 전 아이템·직접 플레이·밸런스/원작 값 검증 없음. 원작의 생산/낚시/실시간 규칙을 일괄 도입하지 않으며 D24/D25 유지. 정의/기능→구성/호환→유한 실제 자산·lot→행동/과제→결과 공통 계약으로, 상품별 독립 시뮬레이터 대신 기능별 생존 선택을 연구한다.

## 2. 전수 검토 경로
U203 원본 185개 정의를 중복 없이 22개 template, 55개 family에 연결하고 U207 12과제의 상세 상태를 기록했다. 적용 가능/NA/보류/참고/제외와 근거를 구별하며 실제 판정 완료나 승인 아님. 원본 보존.

| template | 정의 수 | 검토 축 |
| --- | ---: | --- |
| assembly | 2 | component vs aggregate, finite use |
| carry | 6 | capacity, load, access, movement |
| cold-storage | 1 | active power, contents and preservation |
| consumable | 20 | typed amount, quality, depleted state |
| container | 7 | body, contents, capacity, closure and placement |
| cooking-resource | 1 | finite compatible resource, consumption |
| device | 13 | mode, input, time, function and observation |
| energy-interface | 2 | explicit endpoints, direction, conversion/loss |
| energy-store | 3 | typed finite source and debit |
| food-bundle | 3 | composition, finite contents, distribution |
| food-pack | 16 | package, lot, amount, quality, portion |
| material | 7 | source, lot, output, residual and loss |
| media | 9 | content, access and authored informational/emotional role |
| passive-storage | 1 | passive contents and environment |
| permission | 3 | right, owner, access, revocation |
| personal-care | 18 | need, finite inputs, time, waste |
| reference | 19 | reference/exclusion and scope |
| rest | 4 | packed/deployed, space, occupants, recovery |
| tool | 12 | capability, target, wear, task and partial effect |
| water-pack | 4 | body/lot, volume, quality, partial use |
| water-treatment | 2 | selected fictional compatibility; no real safety guarantee |
| wearable | 32 | layer, fit, wetness, condition, repair |

정본443, 미등록16, 차량39, 기존 미정31규칙/1,119칸 보존. 기존 캔·닦기 2/12 선정 variant만 시간·부분 결과 상세화, 다른 10개 과제는 미정. 두 전원 mode는 추가 후보로 기존 과제 완료 수에 포함하지 않는다. 차량39/시설55의 별도 기능 연구 계속.

## 3. 전원 H 비교
| 구성 | 원본 한도 | H 비용 | 효과 |
| --- | --- | --- | --- |
| A 전지 하나 장착 손전등 | electric_A 4 unit | 30분당 1 unit | 작동 구간 조명 기능 가용성 |
| 보조배터리–케이블–휴대전화 외부 작동 | portable_electric 12 unit | 10분당 1 unit | 해당 구간 외부 작동 가용성 |

정수 작중 분을 위해 1 unit = 30 정수 subunit 비교안(램프 1/min, 전화 3/min). 두 자원 별도 단위, 합산/교환 금지. full capacity 가상 비교 시 각각 120분, 실제 잔량/배터리 수명/Wh/권장 밸런스 아님. 원본 ledger/단위/모든 null 변경 없음. 선불 블록은 단순하나 중단 때 낭비와 비용 정책 필요, 고정소수점은 실제 작동 분 비례 차감. 정확한 분모/손실 정책은 별도 선정 필요. 좁은 케이블 pass-through 손실 0 후보는 물리 효율 100% 주장 아님.

실제 [t,t+1) 구간 제공한 기능/소비와 경과를 보존; t+1 외생 사건은 이후 구간/별도 완료 효과를 막을 수 있음. U138 P1 경과 및 P2/P3/P4 검수·P7 원자성 유지; 정확한 통합 순서는 P4 검증. 경로 단절/부족 후 추가 구간 없음. 전화 저장 credit 없음, 케이블 잔량 없음, 충전/충전기 변환 보류, 통신/수신/관측은 별도 전제. 전지/보조배터리의 유한 실제 원천만 차감.

격리 JS에서 12/12 기대 사례 일치: 정상·중단·소진·시작 불가·동일 경계·부족 subunit, source debit+remaining 보존, destination credit 0. 입력·결과·비교 함수는 보충 JSON에 저장. 실제 clock/작업 예약/권위 엔진/세이브/CI·실기기·사람 검증 없음. 기존 v0.3 검토 패키지 변경 없음; 새 보충 자료 적재/재현 빌더는 후속.

## 4. 다음 순서 H
식량·물·열원, 의복·운반·수면, 조명/통신, 공구·부품·회수, 위생·돌봄을 균형 있게 검토. U207 미선정 10과제, 키트 구성·텐트 점유·봉제 유한 사용·냉장고 기능, 차량·시설 잔여 및 실제 권리/데이터. 모든 185개 물건에 같은 세부 작업을 강제하지 않고 생존 결정에 영향을 주는 필요한 기능만 선정. DB-03의 원본/필드·자료 패키지 및 승인, P2-E 마지막, P3 보류. [U211 Disco Elysium](204-disco-elysium-character-perception-and-consequence-study.md)은 P5/P7 참고로 연결, P2 지연/제품 구현 승인 근거 아님.
