# U147 — 동적 수용량 저하·초과 적재와 자산 동일성 보존

2026-12-02 KST. 기준 main `f2ecc0c54b36f2a20adc375198dfcede2873767e` U146. [U126](108-asset-repository-api-transaction-and-replay-study.md), [U127](109-nested-asset-content-and-attachment-action-study.md), [U138](120-canonical-world-interface-and-transition-contract.md), [U146](128-composite-capacity-and-grid-allocation-study.md). #15 T01/T02/T03/T06/T10, #17 CAT00, #2. D01 싱글플레이/D18 턴제/D24 생산 제외/D25 기능 추상화/D26 회차 지역 고정/U87/U21 유지. 제품 개발 동결. 실제 물품/차량의 하중·부상/피로 계수·실제 공간/접근/안전/이동 검증 아님.

## 1. 기존 계약과 핵심 결정 질문

[Core](../src/simulation/core.mjs)의 validBag는 nominal 격자, 겹침, ID/충전, 가방 자체 질량 및 상한을 모두 검사하고 기존 고정 cfg를 사용한다. 실제 코드에 동적 초과 적재 허용이나 파손/회전 기능이 있다고 해석하지 않는다. U127 중첩/결합의 자손 질량·ID·상위 접근, U138의 단일 권위 placement/owner/ledger, U146의 유한 동시 claim을 연결한다. 4개 고정 repo 입력의 본문과 Git blob metadata 대조; 이전 실험을 다시 실행한 것이 아니다.

**구조적 유효성과 현재 가용 수용량을 분리(H).** 물품은 하나의 실제 위치/포함/결합/화물/소유자를 갖고, 순환·누락·명목 격자 경계 밖·중복 셀/좌석·비호환 결합은 오류다. 명목 형상은 물리적 식별/위치의 기준이고 파손에 따른 가용 셀 마스크와 질량 한도는 별도. 권위 사건의 질량 한도·사용 가능 셀·좌석/차량 기능/개인의 운반 한도 저하는 기존 placement를 임의 삭제하거나 축소하지 않는다. 기존 점유 셀이 가용 영역 밖이 되면 유효한 초과 상태로 기록한다. 내용물의 실제 탈락·분실·소비·파괴는 별도 권위 사건/ledger가 필요하며 이번 고정 자산 모델에서는 미구현.

부담 기준과 이동 금지 기준을 별도 authored 수용량으로 둔다. 과부하는 상황별 상태·행동 가능성에 영향을 주되 현실의 의학/중량 공식은 도입하지 않는다. 연구 fixture에서 도보는 actor hardMass만 검사하고 comfort 초과는 burdened, hard 초과는 blocked; 가방 파손 자체가 이동을 막는 추가 조건/실제 이동 비용·피로/시간은 미정. 차량은 운전자 좌석/기계 상태/차량 payload·비가용 좌석/화물 셀 점유를 독립 검수. 차량의 실제 권한/운행/정비 방법 아님.

## 2. 상태 전이 계약 (H/P)

[실험 코드](../experiments/u147-dynamic-capacity-transition-lab.mjs) · [결과](../experiments/u147-dynamic-capacity-transition-results.json). 8개 고정 자산, 2인물, 1차량, 합성 장소 A/B. 모든 질량 수치(인물 포함)는 작성 테스트 단위이며 현실 대표값 아님. 자산 부모/자식은 하나의 트리, bag mass=본체+box와 contents+blanket+radio와 attached part. 차량 payload=탑승자 본체+휴대 트리+별도 cargo. 좌석/cell은 배타, 질량은 양적 단위. 중첩 용기의 외부 footprint는 한 번만 직접 부모 격자에서 점유하며 자손의 질량은 모든 조상 한도에는 포함되되 총량에서는 중복 가산하지 않는다.

초과 벡터 D(state)는 각 actor hardMass, container mass, 개별 disabled cell, vehicle payload, disabled seat/cargo cell의 양의 초과. 서로 다른 단위나 주체의 deficit을 한 점수로 합산하지 않음. 기존 초과가 있어도 명시 정리 행동 허용 후보: 독립 각 성분에서 D(after)<=D(before), 새 초과 발생 또는 악화 거부. 한 성분의 완화로 다른 초과를 상쇄하지 않는다. 신규 placement에는 비가용 셀/좌석의 사용을 허용하지 않는다. 기존 같은 상태의 유지와 회복은 다르며 단순한 소유권 이전을 손실로 보지 않음. 이는 보수적 H이며 중간 악화가 필수인 다단계 회복/부하 이동은 별도 검토. 고정 owner/근접·포함 조상 접근만 검증; 실제 권리/동의/다른 인물 위임·물건 공유 정책 아님.

권위 사건은 고정 fixture shock/recovery만, 사용자 행동은 move/detach/attach/repack/board/unboard/walk/drive allowlist. 계획은 사본에 적용한 후 구조/현재 용량 재검수하고 revision을 증가시켜 확정. 실패하면 draft 폐기, 물품/좌석/위치/세계 revision 변화 없음. 같은 request ID/입력은 receipt 재사용, 다른 payload conflict, 오래된 revision 신규 요청 stale. 이벤트 반복도 같은 receipt. 실제 권위와 사용자 채널은 실험의 신뢰 경계일 뿐 인증/공개 API를 구현하지 않는다. 예외는 이 실험에서 거부 처리하나 제품의 system_error와 게임 실패 분리는 U138 책임. rejected receipt 복원/동시 writer/CAS/DB transaction/crash/디스크 저장 없음. 7개 성공 명령의 메모리 journal을 JSON roundtrip 후 초기 fixture에 순서대로 다시 적용한 결과 비교에 한정.

## 3. 실행 결과 (P)

| 대표 합성 상태 | 결과 |
|---|---|
| 초기 bag/중첩 box/radio+cell 질량 | 560 / 170 / 110 |
| 가방 한도 저하 + 피로 | 가방 내부 질량 초과160, actor 최대 운반 초과110, 비가용 셀 점유1; 자산8 유지 |
| 담요 명시 내려놓기 | bag/actor load380, 초과0, 소유자/ID 보존 |
| 수용력 회복 | 바닥 담요 자동 회수0, 명시 회수만 허용 |
| loaded box 이동 | 물품 포함 관계 유지, box subtree170 |
| 차량 탑승 후 payload | 2750 |
| 차량 손상 | payload 초과550, disabled 좌석1·화물 셀1; 자동 하차/화물 탈락0 |
| 화물 내리기 | payload2500, 초과300 및 좌석 결함 유지 |
| 명시 하차 | payload940, 초과0 |
| 차량 복구 | 내린 화물 자동 재탑재0 |

40/40 명명 검사 통과. 별도 2개 시작 위치(탑승/미탑승) × 8개 사건 조합(가방 손상/피로/차량 손상) × 5개 행동의 80 사례 실행: 40 확정/40 거부, 80/80 자산 ID/질량 보존 및 구조 검사, 거부 40/40 전체 상태 불변. matrix는 named 검사에 포함하며 합산하지 않는다. 순환/겹침/누락/좌석 중복, 잘못된 comfort>hard, 접근/명시 detach·재부착, 배치 묶음 실패, 권위 사건/요청 재시도, stale proposal 및 성공 journal replay. 최초 실행의 성분 비교 테스트에서 hard만 낮추고 comfort를 유지해 잘못된 입력을 만들었으므로 구조 검증에서 실제 중단. 수정하여 comfort350/hard450으로 재실행하고 잘못된 한도 자체의 거부 검사를 추가했다. 전후 수치는 완성 코드의 실제 격리 JS 실행 결과. 제품 저장 및 동적 이동/시간/물리 계수 검증 아님.

## 4. 다음 결정과 검증 범위

U145/146 solver는 초기 배정 및 명시 후보 계획에 유지. 실행 시점에는 실제 권위의 최신 revision과 현재 상태로 제약 확인, 오래된 최적화 결과 자동 확정 금지. 초과 상태를 모든 상태 저장에서 거부하지 말고 구조 오류와 별도 검증할 후보. 이번에는 좁은 합성 관계의 질량/격자/좌석만 검증; 실제 Core의 고정 가방 계약을 수정하지 않았다. 최적화된 recovery planner, 다단계 action·부분 효과·reservation 및 가방 손상으로 인한 실제 이탈/손실과 수리 부품 소비, 이동 시간/피로 계수 및 UX 선택, persistence/durable transaction 후속. 일반 solver 추가 조사 반복 지양.

격리 JS 동일 함수 실행; native Node CLI와 입력 byte 해시 재검증은 미실행. 재현용 `node experiments/u147-dynamic-capacity-transition-lab.mjs`는 4개 파일 실제 Git blob 해시를 검증하도록 작성. 신규 제품/DB/기존 시험 변경0. #9 L1/L2 blocked, #15 T01~10/#17 CAT31/1119/#2 유지. 제품 기능 개발 승인/완료 처리 없음.
