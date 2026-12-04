# U213 — 식량·식수·의복·운반·쉘터 기능 및 부분 결과 계약

2026-12-04 KST · 기준 main `38a5bc27b45058dcdcab84e7f0b1d8398b7b82e3`. [U212 기능 전수 장부](205-power-mode-and-catalogue-wide-review-study.md), [U209 선정 구성](202-selected-item-representations-units-and-compatibility-study.md), [U210 두 과제](203-selected-task-stage-time-and-partial-outcome-study.md), [U207 과제](200-action-task-bindings-and-partial-outcome-study.md), [U208 논리 필드](201-logical-field-dictionary-and-catalogue-review-package-study.md). U21 제품 동결, D24 생산 제외, D25 기능 추상화, D26 회차 지역, D27 거시 역사 유지. P2 선정 연구 H, 승인·spawn·runtime 없음. 새 외부 문헌/실측 없이 이미 확인한 The Long Dark의 시간·물자·상태·기능별 관리 원리와 기존 설계를 재사용한다.

## 1. 실제 원본과 범위

[보충 장부](research-data/u213-functional-contract-review-v0.1-2026-12-04.json)에서 원본185개와 U210 검토 패키지의 동일 profile185개를 값까지 비교, U212 전수 경로185개를 ID/등급/상태 대조. 이번 10개 template 75개(핵심50/조건부25)에 명시 검토 축 및 정확한 원본/부모 패키지 pointer를 부여했다. 조건부를 자동 활성화하지 않는다. 다른110개, 정의443, 미등록16, 차량39/시설55, 원본31규칙/1119칸은 그대로.

| template | 전체 | core | conditional |
| --- | ---: | ---: | ---: |
| food-pack | 16 | 13 | 3 |
| water-pack | 4 | 4 | 0 |
| food-bundle | 3 | 0 | 3 |
| cooking-resource | 1 | 1 | 0 |
| wearable | 32 | 17 | 15 |
| carry | 6 | 5 | 1 |
| rest | 4 | 4 | 0 |
| container | 7 | 5 | 2 |
| passive-storage | 1 | 1 | 0 |
| cold-storage | 1 | 0 | 1 |

## 2. 기능 계약

- 물: 생수4종과 재사용 용기2종의 기존 명목 용량/외피 질량을 정확히 참조. 물품 본체는 같은 ID, 내용물은 실제 ml lot. 500ml→750ml 선정 조합에서 가상의 동일 water_A만 100ml/작업분, 준비1/확인1분. 실제 잔량·수용·접근·덮개·품질/원천의 명시 일치 필요. 다른 종류 혼합, 정수, 음용 및 생리 효과 미작성. 손실0은 제한 H, 유출을 모든 변형에서 없앤다는 뜻 아님.
- 음식: T02의 정확한 원본 참여자 prepared-food.meal, cookware.utensil, cookware.vessel. 선정 음식_A 100g/작업분과 독립적으로 작성된 점유 120ml/작업 단위, 용기600ml H. 두 단위의 정상 경로 준비1+작업2+확인1=4분. 일반 g↔ml 환산 금지. 360g 명목 값은 실제 초기량이 아님. 이전 완료 분량의 출처/품질·소유/placement·잔량 보존, 섭취/조리/영양/식품 안전 별도. 음식13개 핵심 profile의 준비·보존·품질 축을 연결했으나 모든 섭취량/효과나 부패율을 확정하지 않음. 조건부 특수 식품/field-meal 구성과 조리 연료는 기존 보류.
- 의복: 17개 core의 실제 원본 slot/layer/thermalClass/weatherCover를 가져옴. torso base/mid/outer, feet base/footwear 구별. 동일 슬롯·레이어 충돌과 실제 fit을 검사(unknown은 호환 아님). 물품 wetness/condition 독립, 건조가 수리를 의미하지 않음. 숫자 보온/보호/부상률 및 상세 방호 구성은 보류.
- 가방: 5개 core의 외부 격자, 내부 격자, 본체 질량, 명목 적재량을 원본과 연결. 명목 적재량은 본체 제외 내용물 한도라는 새 H 해석; 실제 캐릭터 한도 아님. 초과/가용 셀 감소와 실제 소유/위치·자산 손실 분리. U147의 기존 격자/초과 계약 유지, 자동 제거 없음. 하중 총합은 자손과 본체를 한 번씩 계산, 내부 공간과 사람 hard/comfort를 별도 검사.
- 텐트: U209 aggregate 유지, 실제 장소용 추상 site-cell 2×2와 수면자리2개 H. 설치5분/해제4분 정상 비교안, 실제 작업률 아님. 동일 자산 이동/설치, 점유자 있는 동안 해제 불가; 자리/footprint 예약과 취소/중단의 실제 시간 및 이미 확정 효과 보존. 현 비교는 단순 셀 수/점유만 확인, 연속 좌표 배정·시간·예약은 후속. 열/회복/실제 수용 효과 미정.
- T05: daypack의 선택 비하중 closure tab과 repair-tape만 좁게 연결. 패키지당 가상 적용 한도3, 적용1회/준비1+작업2+확인1=4분 H. 원래 보수량/내구도·수용량 회복의 자동 환산 없음. 작업 commit 성공시에만 유한 적용 잔량 차감과 limited_temp_support, 확인 전 중단 시 이전 결과 보존. 부품·접착제 길이·질량의 실제 물성 추정 없음. 봉제 kit 유한 사용·다른 T05/T12 후보는 보류.

일반 상태 축과 선정 mode를 구분. known schema/identity 거부는 0분, 실제 준비에서 접근/호환 실패한 경우 준비비용, 각 완료 구간의 효과/비용을 원자적으로 적용, 이전 partial 유지. U138의 요청/시계/권위, U171 관측 분리, U147 수용량 경계를 인수하며 현재 연구 모델은 실제 권위 writer가 아니다.

## 3. DB-03 보충 계약과 검증

U210 package v0.3의 43개 표/1,605행 및 상세 필드393행을 수정하지 않고 해당 profile pointer를 인덱싱한 **별도 overlay**. 75개 검토 연결, 2개 선정 과제 index, U212 전원/전수 경로 및 사전33개 객체 참조를 묶는다. 정본 추가·DDL/물리 DB 변경 없음. 원본 36개 시간 null과 31규칙/1119칸 모두 보존; T02/T05 선택 변형의 새 H는 원본 null을 덮어쓰거나 실제 실행 완료를 의미하지 않는다. 기존 T01/T07과 합쳐 U207 12개 중 4개 과제에서 제한된 단계 후보가 작성되었고 다른 8개는 미선정. 물 전송·설치 mode는 별도 추가 연구 후보, T02/T05 완료 수와 합산하지 않음.

[재현 스크립트](../experiments/u213-functional-contract-review-lab.mjs) · 동일 build 함수의 격리 JS에서 **32/32 명명 비교** 및 **144/144 전송량/수용 보존 조합** 통과. 원본 source pointer/parent 값, 중복 ID, 실제 source pin, 기존 범위 대조 포함. 이전 U212 12개 결과는 별도 역사 기록, 이번 실행수에 합산하지 않음.

`node experiments/u213-functional-contract-review-lab.mjs --check` 는 고정 Git blob SHA-1 대조 및 동일 JSON 바이트 비교를 수행하도록 작성했다. 현재 native Node CLI나 CI가 그 스크립트를 실행한 것은 아님. 실제 저장/권위/시계/동시성/격자 좌표/현장/사람 테스트 및 승인 값/정량 효과는 미검증. package v0.3 본체를 재생성하지 않았고 새 보충 레이어를 완전 동결 package로 계산하지 않는다.

## 4. 다음
남은 110개 profile(도구·재료·전원·통신·개인 위생·의료/돌봄·매체/권한 등)의 균형 있는 기능 계약. 기존 U212 전원 후보 및 이 장부를 선택/검수. U207 T03/T04/T06/T08~12(8개), 구급 키트 shell/BOM, 봉제, 냉장고와 조리·보존, 차량39/시설55의 잔여 상태/호환. CAT/DB-03의 지원 범위 선택·검증/출처·지리 이용권과 P2-E 최종 감사. P3 보류, R6 미완료.
