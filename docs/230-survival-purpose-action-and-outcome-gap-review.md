# U237 — 생존 목적 행동과 결과 공백

2026-12-04 KST · 기준 main `849bfb44f5eea881e0cd5c6868946f57a519a84a`.

[U236 범위 정정](229-survival-action-abstraction-scope-correction.md)에 따라 전체 카탈로그에서 생존 선택과 결과의 연결을 검토한다. **물건의 표현·조건·수량이 정리됐어도, 그것을 사용한 뒤 플레이어의 상황이 어떻게 달라지는지는 별도로 선정해야 한다.** 이번 산출물은 기존 연구의 목적별 연결과 결과 공백이다. 물건별 조작 목록, 새 상태 모형, 실험 또는 실행 기능을 추가하지 않는다.

[구조화 검토](research-data/u237-survival-purpose-and-outcome-review-v0.1-2026-12-04.json) · [연구 장부 v0.81](research-data/p1-research-closure-register-v0.81-2026-12-04.json). 기존 승인·보류·제외 및 비활성 상태를 유지한다.

## 1. 기존 전수 처분과 미정 수가 말해 주는 것

[U225](218-catalogue-support-scope-and-selection-gate-study.md)의 정본 443개와 보조 81개, 총 524개 검토 행을 재사용한다. 보조 행은 서비스 16개·미등록 후보 16개·과제 12개·생존기술 37개다. 아이템 185개, 차량 39개, 시설 55개는 이미 각각 전수 검토 경로가 있으며, U231의 13개 구성은 그중 첫 선정 비교다. 이를 전체 카탈로그나 출시 지원 범위로 바꾸지 않는다.

이와 별도로 [원본 행동 범위 자료](research-data/catalogue-action-coverage-v0.1-2026-12-02.json)의 `/expectedCoverage`는 아이템 185개·차량 39개·공간 35개, 총 259개 행동 대상에 12개 축을 연결한다. 기존 SQL `effective_decision`의 3108칸은 이 조합이다. 정본 수, 시설 맥락 수, 실제 물품 수와 분모가 다르다.

| 원본 `original_use` 분류 | 칸 수 | 뜻 |
|---|---:|---|
| `conditional_candidate` | 212 | 조건을 작성한 연구 후보이며 실제 조건 충족·실행 구현은 별도 |
| `context_delegate` | 33 | 실제 하위 자산·구획·운영 기능의 계약에 위임 |
| `scope_excluded` | 3 | 기존 범위 결정에 따른 기능 제외 |
| `unresolved` | 11 | 필요한 정의·조건·출력·효과가 남음 |

[기존 미정 장부](research-data/action-unresolved-register-v0.1-2026-12-02.json)의 31개 규칙이 가리키는 1119칸은 다음과 같다. 원본 SQL 분류와 규칙의 영향 칸 수를 대조한 자료 집계이며 행동의 재미·적절성·실행 결과를 검증한 수가 아니다.

| 미정 행동 축 | 칸 수 |
|---|---:|
| 파괴하여 공간 확보 | 258 |
| 다른 과제에서 소모 | 219 |
| 분해·재료 회수 | 217 |
| 수리 | 188 |
| 전용 | 132 |
| 설치·역할 해제와 회수 | 93 |
| 본래 사용 | 11 |
| 이동 | 1 |

**미정 칸 수를 줄이는 것과 생존 목적의 결과를 완성하는 것은 다르다.** `original_use`가 조건부이거나 다른 계약에 위임됐어도, 먹기·마시기·조명·휴식의 실제 결과는 남아 있을 수 있다. 반대로 모든 물건의 파괴·회수 방법을 채우는 일이 현재 생존 선택의 최우선 과제라는 뜻도 아니다. 미정은 불가능·무료·무한·안전으로 바꾸지 않는다.

## 2. 생존 목적에서 기존 연구를 찾아가는 10개 군

아래는 [U221의 37개 기술](research-data/u221-general-survival-technique-review-v0.1-2026-12-04.json) `/rows`와 [U225의 동일 37개 처분](research-data/u225-catalogue-support-scope-disposition-v0.1-2026-12-04.json) `/techniques`을 대표 목적에 연결한 찾아보기다. 각 기술은 한 대표 군에 연결했지만 실제 목적은 여러 기능을 함께 사용할 수 있다. 버튼 수, 행동 수 또는 새로운 실행 분류를 제한하는 표가 아니다.

| 목적군 | 달라져야 할 생존 선택 | 기존 기술 ID |
|---|---|---|
| 수색·확보 | 어디서 무엇을 찾고 얼마나 확보할지 | `water.collect`, `food_acq.search`, `food_acq.forage`, `food_acq.hunt`, `food_acq.fish` |
| 먹기·마시기·보관·배분 | 지금 쓸 물자와 남겨 둘 물자를 고르기 | `water.store`, `food_process.preserve`, `food_process.cold` |
| 물·음식 준비 | 가진 재료·도구·자원으로 가능한 준비를 고르기 | `water.treat`, `fire.ignite`, `food_process.cook` |
| 입기·보온·건조 | 옷·열원·환경에 따른 노출 부담을 조절하기 | `fire.heat`, `thermal.layer`, `thermal.dry`, `thermal.cool` |
| 거처·휴식 | 머물 장소와 휴식 기회를 확보하기 | `shelter.existing`, `shelter.portable`, `rest.sleep`, `rest.pace`, `rest.stress` |
| 이동·운반 | 경로·수단·짐·이주 여부를 고르기 | `shelter.relocate`, `navigation.detour`, `navigation.stay`, `tools.carry` |
| 장비·서비스 | 유한 원천을 어떤 기능에 사용할지 | `fire.light` |
| 정보·연락·인계 | 무엇을 관측·전달하고 누구에게 도움을 구할지 | `navigation.orient`, `communication.signal`, `communication.report`, `communication.contact` |
| 돌봄·위생 | 현재 가능한 도움과 필요한 서비스·물자를 고르기 | `firstaid.assess`, `firstaid.initial`, `firstaid.evac`, `hygiene.hands`, `hygiene.waste`, `hygiene.wound` |
| 수리·전용·회수·공간 확보 | 무엇을 살리고 재사용하거나 포기할지 | `tools.repair`, `tools.repurpose` |

원본 37행에는 먹기·마시기가 독립 기술 행으로 없다. 두 목적이 위 표에 있다고 기존 기술을 추가하거나 섭취 결과를 완료로 처리하지 않는다. 장비·시설의 다른 기능도 37행만으로 전부 표현되는 것은 아니며 U212~216의 기존 아이템·차량·서비스 계약을 함께 참조한다.

모든 원본 처분을 보존한다. 낚시는 D24 제외, 자연 채집·수렵은 시나리오와 원천이 필요한 조건부, 구체 식품 보존법과 임상 돌봄계획은 보류다. U225의 점화 공백에는 [U226](219-thermal-ignition-and-cooking-configuration-study.md)의 좁은 미등록 역할 후보가 후속으로 연결됐으며, 이를 일반 점화·열·조리 실행 승인으로 바꾸지 않는다.

## 3. 반복 생존 행동에서 남은 결과 공백

유한량·같은 자산·구성별 기능과 결과 책임을 재사용하면 다음 세 묶음을 우선 검토할 수 있다. 공백이 있다는 이유로 새로운 생리·광학·전파 모형이 필요한 것은 아니다.

| 목적 | 이미 있는 기반 | 아직 선정할 결과 연결 |
|---|---|---|
| 먹기·마시기 | 실제 lot·남은 양·출처·품질, 물 이동과 음식 준비, 용도별 판단 구분 | 섭취한 양의 소모와 인물의 필요 충족을 연결할 책임, 섭취 기록과 후속 상태·관측의 범위 |
| 의복·침구로 노출·휴식 조건 바꾸기 | 착용 위치·겹침·적합성, 젖음과 손상 분리, 담요·매트 역할, 장소·점유 | 현재 옷·침구가 어떤 노출·휴식 기회를 바꾸는지, 기회와 실제 회복 결과의 구분 |
| 조명·라디오로 개인 관측 얻기 | 정확 구성의 유한 전력 소비, 실제 장비 기능과 개인 지식 분리 | 빛이 현재 관측·수색 등에 미치는 범위, 실제 신호에서 해당 인물의 수신 기록으로 이어지는 조건 |

**섭취:** [U213 자료](research-data/u213-functional-contract-review-v0.1-2026-12-04.json) `/contracts/liquid/selectedTransfer`는 자동 음용·안전 효과를 부여하지 않으며 `/contracts/food/noConsumption`은 `true`다. [U231 자료](research-data/u231-first-catalogue-configuration-selection-v0.1-2026-12-04.json) `/configs/0/operation`, `/configs/1/operation`도 음용 목적·영양/섭취 효과를 미선정으로 명시한다. [U232 자료](research-data/u232-selected-static-load-package-v0.1-2026-12-04.json) `/operations/1`, `/operations/2`, `/operations/20`에는 실제 품질·섭취량·`intake_effect_owner` 등이 남아 있다.

**노출·휴식:** U213 `/contracts/wearable/wetnessAndCondition`, `/contracts/tent/rule`은 마름과 수리, 자리 확보와 보온·휴식을 구별한다. U231 `/configs/2/operation`, `/configs/5/operation`, `/configs/6/operation`과 U232 `/operations/3`, `/operations/4`, `/operations/10`, `/operations/11`에는 실제 적합성·환경·점유·결과 책임이 남아 있다. [U224 자료](research-data/u224-representative-survival-technique-contracts-v0.1-2026-12-04.json) `/contracts/1`, `/contracts/2`, `/contracts/9`의 건조·거처·휴식 기회도 무조건 회복을 뜻하지 않는다.

**관측:** [U212 자료](research-data/u212-power-mode-and-catalogue-coverage-v0.1-2026-12-04.json) `/energy`와 [U214 자료](research-data/u214-remaining-item-functional-contract-review-v0.1-2026-12-04.json) `/contracts/power/boundary`는 정확한 전력 경로의 후보다. U231 `/configs/3/operation`, `/configs/4/operation`은 실제 수신·빛의 결과를 따로 남긴다. U232 `/operations/6`의 `actor_receipt`, `/operations/9`의 `observation_effect`를 연결해야 한다. 수신 전용 라디오의 송신과 선정 A형 전지의 충전은 해당 구성 미지원 처분을 유지한다.

[U218](211-exact-component-quantity-and-occupancy-contract-study.md)의 정확한 자원 단위·부품·점유는 보존 기반이다. 그것만으로 필요 충족·보온·정보 획득이 발생하지 않는다. [U220 자료](research-data/u220-water-treatment-capability-and-safety-invariants-v0.1-2026-12-04.json) `/policy/treatment`, `/policy/preservation`의 처리와 음용 판단 분리, 기존 물 lot와 인물 결과 연결의 미정도 유지한다. U226 `/policy/effects`의 열 지원 역시 조리 완료·식수 안전·건강 결과를 자동 생성하지 않는다.

## 4. 세 가지 기획 사례로 보는 선택의 의미

### 4.1 발견한 물자를 얼마나 챙길 것인가

수색으로 물자를 발견하는 것, 물자의 상태를 아는 것, 실제 소지품으로 취득하는 것을 구별한다. 플레이어는 필요한 물자와 남은 수납 공간·운반 부담을 보고 챙길 양과 남길 물건을 고른다. 공간이 부족하면 기존 짐을 두고 가거나 발견한 물자를 남기는 등의 명시 선택이 필요하다. 자동 재배열·물품 삭제·복제로 부족분을 해결하지 않는다.

이 사례에는 U221 `/rows/12`의 유한 재고·발견/이전 분리와 U213 `/contracts/carry/rule`의 같은 자산·중첩 질량·수납 제약이 이미 있다. 발견은 소유권이나 이용 권한을 자동 부여하지 않는다. 추가할 기획은 탐색·취득·운반 결과의 연결이며, 배낭을 열고 물건마다 꺼내는 필수 작업 순서가 아니다.

### 4.2 차량이 움직이지 않을 때 화물과 다른 수단을 어떻게 할 것인가

차량의 이동 기능이 불능이어도 실제 화물·보관·접근 기능은 별도로 남을 수 있다. 현재 위치에서 필요한 짐을 옮길지, 차에 남겨 둘지, 가능한 다른 운반·이동 수단을 찾을지 선택한다. 중단 전에 이동한 진행·쓴 자원·현재 위치와 화물 ID를 보존하며, 목적지 도착이나 다른 수단의 가용성을 자동 부여하지 않는다. 옮길 짐은 새 목적지의 용량과 인물 부담을 다시 확인한다.

근거는 [U215](208-vehicle-selected-layout-energy-and-mobility-contract-study.md) §3~4 및 [자료](research-data/u215-vehicle-configuration-contract-review-v0.1-2026-12-04.json) `/relations/travel`, `/powerSemantics`다. 동력 상실에서 화물 상실이나 무조건적인 인력 이동 가능성을 도출하지 않는다. 본 사례는 실패율·수리 시간·경로 수치를 새로 정하지 않는다.

### 4.3 거점 서비스 일부가 저하됐을 때 머물 것인가, 부족분을 구할 것인가

전력·급수·정보·난방 중 일부가 끊겼다는 이유로 건물 전체를 폐기하지 않는다. 실제로 남은 구획과 서비스, 필요한 물자, 현재 관측을 토대로 머무름·부족분 확보·다른 거점으로 이동을 비교한다. 외부 공급의 복구도 고장난 장비를 수리하거나 소비한 재고를 채우는 결과와 구별한다.

근거는 [U216 자료](research-data/u216-facility-service-and-emp-contract-review-v0.1-2026-12-04.json) `/services`, `/emp/rules`와 [U219](212-building-contamination-and-durable-consequence-study.md)의 기능·구역·원인별 제약이다. 물리적으로 성립하지 않는 행동과 성립할 수 있으나 위험을 감수하는 행동의 지원 범위를 구별한다. 정보 부족·사회적 권한·실제 접근·위험을 하나의 불가 상태로 합치지 않으며, 숨은 원인을 공개 선택지에 그대로 노출하지 않는다. 구체 위험 감수 행동과 결과가 미선정이면 그 보류를 남긴다.

## 5. 연구 결과의 지위와 다음 단계

이번에는 기존 자료의 집계·참조·미정 경계를 정리했다. 새 실험·workflow·시간표·효과량·확률·제품 변경은 없으며 실제 플레이의 성공·재미·밸런스를 검증했다고 주장하지 않는다. 기존 실험의 정합성 결과도 이번 목적 행동의 필요성이나 효과를 입증하는 수로 합산하지 않는다.

원본 DB는 읽기 전용으로 조회했고 미정 집계는 U97의 규칙별 영향 수 합산과 일치했다. 고정 원천12개와 source 참조88개(구조화 참조87개·U236 문서 전체 참조1개), 37기술의 중복 없는 연결, 원본 처분과 한계를 대조했다. 독립 검토에서도 자료·범위 오류는 발견되지 않았으며, 차량 수리는 별도 지원 범위가 선정된 경우에만 검토한다는 조건을 분명히 했다. 이는 문서·자료 검수이며 게임 실행 검증이 아니다.

U236의 통상 보조 조작 통합 방향을 유지한다. 개폐·인출·작업면의 미세 후속 연구를 다시 시작하지 않으며, U235의 시간과 U234의 합성 진행 단위를 목적 행동의 제품 기본값으로 전용하지 않는다. 유한 재고·자산/자식·위치/소유권·배낭 격자·인물 부담과 의미 있는 중단 결과는 보존한다.

다음 **U238은 반복 생존 행동의 정성 결과 세 묶음—섭취/필요 충족, 의복·침구/노출·휴식, 조명·라디오/개인 관측—을 함께 선정하는 연구**를 권고한다. 각 묶음에서 목적, 실제 입력과 현재 조건, 변하는 결과와 그 책임, 인물이 알 수 있는 정보, 계속 보류할 범위를 적는다. 기존 인물·행동·정보 계약으로 표현할 수 있는 최소 결과를 우선하며 새 생리·광학·전파 모형, 효과 수치, 클릭 설계는 제외한다.

P2에서는 필요한 목적·입력·결과·보류 범위의 후보를 정리한다. 이후 P3~P5에서 실제 자산·권위·시간·저장·행동과 연결하는 작업 및 그 승인은 별도다. 이번 문서가 해당 구현이나 최종 지원 범위를 승인하지 않는다.

[U222](215-cause-and-inquiry-hint-learning-study.md)의 원인과 질문형 복기, [U223](216-run-isolated-knowledge-and-debrief-study.md)의 개인 관측·회차 격리를 세 묶음 모두에 유지한다. D24~27, 고정 거시 역사와 회차 조건, U21 제품 동결, P2-F/G 최종 범위·채택, G06 실제 지리/권리, G07 환경·역사 및 P1 R6, P2-E 마지막/P3 보류 상태를 바꾸지 않는다.
