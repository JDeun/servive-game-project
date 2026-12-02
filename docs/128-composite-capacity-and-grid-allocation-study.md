# U146 — 복합 제약의 유한 공동 배정 및 격자 적재 연구

2026-12-02 KST. 기준 main `0ecf953f828d531afe24de9c52ae11bc74a1c601` U145. [U138](120-canonical-world-interface-and-transition-contract.md), [U139](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [U145](127-region-role-and-finite-capacity-manifest-study.md), [U90](70-functional-equipment-abstraction-and-improvised-protection-study.md). #15 T01/T03/T05/T06/T10, #17 CAT00, #2, #9 연결. D01 싱글플레이/D18 턴제/D24 생산 경영 제외/D25 기능 추상화/D26 회차 지역 고정/U87/U21 유지. 제품 개발 동결. 실제 지리 시설/인구/재고 추론 없음.

## 1. 기존 계약 및 solver 비교

고정 [Core](../src/simulation/core.mjs) blob `ef0b09239ff53f98191ae87ab2f31bc7cb4b79c0`, [contracts](../src/simulation/contracts.mjs) `fb0d2c530f9e9d278d25d14ee23e205a0bd3ec5a`, [winter-demo](../scenarios/winter-demo.json) `92b7090521100f0b73f389bba15ee586fcf16a83`, [U145 결과](../experiments/u145-region-role-capacity-manifest-results.json) `51ca8e69feaaf236f8bc49aad9d774d529528cb8` 및 U138/U90의 실제 저장소 본문을 읽었다. Core의 validBag는 가방 자체 질량+물품 질량, 위치/직사각형 경계·셀 중복·충전·ID·정의와 상한을 확인한다. fit은 현재 배치를 바꾸지 않고 행 우선 빈 위치 탐색, layout/repack은 별도 명시 배치. 현행 회전 기능 없음. 준비 구매는 실제 플레이어 입력 및 예산 검증을 유지. solver를 이동/획득 시 강제 자동 재배치하는 기능으로 채택하지 않는다.

| 후보 | 적용 범위 | 이번 검증 |
|---|---|---|
| U145 capacitated matching | 단일 unit-slot·호환 source | 기존 512 oracle 결과 재독해 |
| 다차원 knapsack / multiple knapsack | 질량/부피/가격 등 가산 예산, 다중 용기 | 기본 모델 비교 |
| CSP | 위치·호환·필수 논리 조건 | 개념적 모델 |
| MILP | 명시 유한 option의 다중 자원 동시 claim | native 실험 |
| CP-SAT | 정수 및 논리/조합 제약, 향후 대형 모델 비교 | 문서 조사만 |

공식 [OR-Tools CP-SAT](https://developers.google.com/optimization/cp/cp_solver/), [multiple knapsack](https://developers.google.com/optimization/pack/multiple_knapsack), [packing](https://developers.google.com/optimization/pack), [SciPy milp](https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.milp.html) 확인. CP-SAT은 정수 제약 및 OPTIMAL/FEASIBLE/INFEASIBLE/UNKNOWN 등 구별; 실제 패키지/성능은 미검증. 로컬 OR-Tools 및 Z3 미설치, pypi.org DNS 실패로 설치하지 않음. 설치된 SciPy 1.17.0 / NumPy 2.3.5의 scipy.optimize.milp(HiGHS backend)를 native Python CLI 실행. 새 의존성을 제품에 추가하지 않음.

## 2. 단위 matching의 복합 확장 모델 (H/P)

slot s의 admissible option o마다 이진 변수 x(s,o), 필수 slot은 합=1, 선택 slot은 합<=1. 원천/셀/좌석/그램/포인트 등 서로 다른 자원 r의 정수 capacity c(r)와 각 option의 claim a(r,s,o)>=0를 독립 제약 sum(a*x)<=c(r)로 유지. 단위 혼합 합산 금지. 단일 물품 ID, 동일 부품, 같은 셀을 독점 자원 capacity1로 모델링 가능. 복합 option은 여러 자원을 동시에 claim; 기하 위치/회전/권리/현재 상태/호환/소유·배치의 admissibility는 외부의 신뢰된 규칙이 먼저 검수해야 함. solver는 입력 호환성의 진실을 판단하지 않는다. 고정 2D 직사각형의 가능한 위치를 option으로 펼치고 점유 셀별 제약을 사용. 복잡한 물리 부피, 중첩 컨테이너, 공유 기능/전원 네트워크, 시간별 예약·상태 변경, 실제 인물 컨디션, 자동 인벤토리 재배치 미구현. 이 실험의 차량/부품 수량은 합성 H, 실제 규격이나 물품 사용 효과 아님.

목적 함수는 필수 조건 충족 후 선택 slot 수 최대(연구 목적, 게임 가치/공정성·우선순위 정책 아님). 그 최대값을 고정하고 정렬된 slot마다 option ID 사전순, 생략 마지막의 순차 최적화를 수행하여 동률 선택을 canonicalize. 단순 solver 반환 순서에 의존하지 않음. 24 slot/10000 candidate 제한, solver 호출마다 time_limit 5초, mip_rel_gap 0. 단일 전체 작업 시간 상한 아님. native status0만 채택, 최초 solve status2만 infeasible, 나머지 unknown_or_error(빈 배정·원천 잔여). 최적해 수치 결과를 정수로 반올림한 후 허용 오차와 실제 정수 제약/잔량/필수 배정/목적을 재검증. Python assert 기반 실험 코드이며 예외/solver 실패와 실제 transaction rollback, 전체 numeric overflow hardening/성능/보안 검증은 별도. 시간 제한 분기를 강제 발생시킨 실행은 하지 않음. 고정 후보 집합의 정확 최적화이지 일반 전체 공동 배정의 완성 아님.

## 3. 실행 및 결과

[코드](../experiments/u146-composite-allocation-lab.py) · [native 결과](../experiments/u146-composite-allocation-results.json). winter-demo의 가방/예산과 8개 품목의 p/g/w/h 필드를 읽고 정확한 필드 projection을 로컬 코드에 전사. 원본 파일 전체 byte 검증 모드는 작성했으나 이번 실행은 projection 사용, Git metadata와 실제 필드 비교에 한정. 각 품목 1개 후보, 물/식량 필수는 연구 fixture로 정했으며 구매 추천/현행 기본값 변경 아님. 전체 7개(필수2+선택5), 100/100점, 가방 포함3500g, 셀18/24. 회전 비활성. 실제 Core에서의 명령 dispatch/구매/재배치 및 제품 시험은 실행하지 않았다.

| 반례 | 실행 결과 |
|---|---|
| 3×3 격자에 필수 2×2 물품 둘 | 총면적8<=9이나 불가능 |
| 두 물품 질량 합6, 가방 tare3, 총 상한8(합성 단위 g) | 불가능, 가방 무게 누락 방지 |
| 2×1 격자에 회전 없는 1×2 필수 | 불가능 |
| 합성 차량 좌석2/적재 예산120000g, 필수 인물60000+50000g, 선택 화물20000g | 두 인물만 배정, 적재 잔여10000g |
| 작동 장비+호환 부품1, 같은 부품의 선택 여분 요청 | 필수 kit만 배정, 동일 부품 중복0; 비호환/파손/미상 자원은 입력 option에서 제외해 잔여 유지 |
| 필수 호환 부품 고갈 | 불가능, 빈 배정 |
| 역할 A는 필요 stock0, 역할 B는 stock1 | 역할/stock 공동 option B 선택; 단순 선행 역할 선택의 함정 회피 |

별도 seed146의 96개 합성 사례(1~4 자원, 1~6 slot, 각 0~3 option)에서 독립 option tuple 전수 탐색으로 최적 선택 수, 불가능 판정 및 사전순 최적 배정을 대조. 60 feasible/36 infeasible, 96/96 oracle 일치 및 입력 순서 반전96/96 동일. 명명 검사11/11(중첩 비교 합산 금지). 동일 Python CLI 실행2회 출력 byte identical. native Python 파일 SHA-256 `41dc2edcbbb221a11d7ce7b071c58490f77d7adc15c335d2467053c235126142`; 출력 SHA-256 `c94ecb46be93fb55164e53489612787b53e20a100f48991f2dc939da15008c44`. 실행 버전 고정 외 플랫폼/다른 solver/성능 수치 비교 없음.

재현(적법한 고정 checkout, 동일 연구 의존성 설치 후):
```sh
python experiments/u146-composite-allocation-lab.py scenarios/winter-demo.json
```
인자를 주면 파일 Git blob byte hash와 필드 projection을 검증하는 경로이며 이번 native 실행에서는 인자를 사용하지 않았다.

## 4. 제품 적용 경계 및 후속

U145의 unit-slot solver는 가산 용량만의 단순 문제에 유지. 복합 solver는 월드 초기 생성/명시 배치 검토 등 좁은 offline 후보, 턴마다 MILP 실행을 전제하지 않음. 실제 런타임은 상태/소유/권한/수용을 재검증하고 실제 확정 전 단일 writer의 atomic ledger 변경 필요. 사용자 의도·선택, 현재 위치, 체력/하중, 예약·시간 경과 및 공유 자원 호환성 판단은 U138 계약/상태 전이에서 맡음. 제약 단순화 및 작은 연구 범위 넘어 CP-SAT 실행·성능·메모리 비교 미완료. 다음 결정 질문은 명시한 상태별 용량과 실제 인벤토리/배정 commit 계약을 연결할지, 필요시 후보 수·시간 한계 및 feasible/unknown 정책을 비교할지이다. 신규 일반 solver 조사 반복 지양. #9 동일 범위 실제 원본/권리/L1/L2 blocked 및 T01~10/CAT31/1119/R00 열린 상태 유지, 제품/DB/기존 시험 변경0.
