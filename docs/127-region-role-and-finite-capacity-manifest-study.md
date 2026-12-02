# U145 — L0 월드 역할/공간 변환과 용량 제한 유한 초기 배정 검증

2026-12-02 KST. 기준 main `682ce123474ddcb8428b91251d56dc2f66e3440d`. [U138](120-canonical-world-interface-and-transition-contract.md), [U139](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [U141](123-historical-korean-osm-topology-and-facility-audit.md), [U144](126-native-gis-and-region-package-gate-study.md). #9/#15/#17/#2. D01 싱글플레이/D18 턴제/D24 생산 경영 제외/D25 기능 추상화/D26 회차 지역 고정/U87/U21 유지. 제품 개발 동결. 실제 지리에서 시설의 재고·인물·접근·위험/취약점·실내·안전 경로를 유추하지 않는다.

## 1. 입력과 검증 경계

[실험 코드](../experiments/u145-region-role-capacity-manifest-lab.mjs) · [실행 결과](../experiments/u145-region-role-capacity-manifest-results.json). 고정 저장소 파일 7개 실제 본문을 읽고 Git blob metadata를 대조했다(U139 연구 manifest, U141/U144 집계, U96 catalogue 443정의, 기존 winter scenario 3개). 이번에는 신규 원본 지리 취득이나 실제 GIS 재실행을 하지 않았다. 역사적 OSM의 구조상 연결 성분4, 객체3204, 미완전 relation91/104, 실제 통행 검증0이라는 기존 집계와 U144 L1/L2 blocked를 읽어 실제 package 미생성을 검수했다. 다른 지역의 OSM과 VWorld를 합치거나 지리 객체에서 재고·인구를 생성하지 않는다.

기존 3개 실제 repo 시나리오는 저작된 가상 L0 데이터이다. U139의 manifest와 원 시나리오의 stock key/수량, event effect index/시각/대상/수량 및 edge 원본을 대조하고 한 장소당 기능 구역1을 추상 projection으로 생성. 기존 역할의 typed facility/form/zone 및 item ref 확인. 신규 제품 세이브/현실 실내 모델 아님. 초기 물자0인 key도 유지, 양수 공급은 pending, 음수는 요청, 자동 준비 구매 없음. 기존 시나리오에 NPC를 추가하지 않음.

| 기존 시나리오 | 장소/구역 | 연결 | 초기 loose stock 단위 | 예정 공급 | 손실 요청 |
|---|---|---:|---:|---:|---:|
| winter-demo | 5/5 | 6 | 2 | 5 | 2 |
| winter-disruption-demo | 5/5 | 6 | 2 | 3 | 2 |
| winter-evacuation-demo | 5/5 | 6 | 2 | 5 | 2 |

## 2. 지리→역할→자산의 좁은 알고리즘 (H/P)

가상 새 fixture는 명시 이동 node5, edge4, 후보 장소4, role4. 실제 좌표/도로/시설이 아님. 명시 허용 연결만 탐색하고 unknown/blocked는 격리; 방향성 별도. 장소의 명시 connector와 시설 typed ref를 요구한다. 거리/외접 사각형/교차로의 근접성만으로 연결을 만들지 않는다. 이 fixture에서 시작점 도달 node3, 미확정/차단 edge2. 하나의 장소가 2가지 기능 후보를 가질 수 있어도 역할 용량1이라면 두 역할 동시 배정 불가. 소매 후보2/지원 후보1을 함께 고려해 필수 역할3을 만족, 도달 불가능한 선택 지원 역할1은 누락으로 기록. 필수로 변경하면 전체 manifest 생성 거부; 자동 대체·재추첨·근접 연결 없음. D26 고정. 실제 도로→건물 connector 추출은 미검증.

U139의 작은 required DFS + optional greedy와 비교해 **용량 제한 이분 매칭의 augmenting path**를 사용. source는 같은 자원 종류의 유한 용량, slot은 단위1 및 명시 compatible source 목록. 필수 slot 모두 배정 후 선택 slot의 잔여 경로를 탐색, 기존 slot의 source 변경은 허용하되 필수 충족을 잃지 않는다. 필수 불가면 배정 전체 취소, 원천 잔량 보존. BFS 잔여 경로 및 stable ID/seed 순서; 후보 우선순위는 비교용 FNV-1a이며 제품 난수·분포 모델 아님. 상한 source200, slot400, 탐색 edge32,000,000 초과는 오류. 단일 종류의 단위 슬롯/용량 문제에 한정, 일반 복합 제약·물품 질량/부피/격자·여러 자원 동시 사용·지역별 수용/장소와 인구/재고의 공동 최적화는 미해결. 필수 역할과 장소 수용을 먼저 구하고 stock/actor 예산을 별도 검수; 복수 단계 조합 자체의 전역 최적화 보장 없음.

가상 stock source3/총3단위, 필수2/선택2 slot. 실제 호환 definition과 같은 장소 구역만 후보; 다른 구역으로 초기 재고 순간이동 금지. 초기 asset3, 선택 부족1. 별도 가상 인구 budget4(플레이어 포함), 공간 좌석3, actor3(플레이어1·NPC2), 미배정 budget1. 미배정 budget은 살아 있는 익명 인물/실제 주민을 의미하지 않는다. 위치 조회/지도·시설/LOD가 원천을 자동 재생성하지 않음. 실제 지역 인구·실제 재고와 관련 없음. 필수 player 좌석/stock 부족시 manifest 전체 거부. 기존 겨울 시나리오 숫자 수정 없음. 각 source에 초기=배정+잔여, 각 slot/actor/asset ID 유일 및 유형·위치 호환.

## 3. 실행 결과

| 비교 | 실행 결과 |
|---|---:|
| 고정 seed 비교 | 128 |
| 잔여 경로 방식이 greedy optional보다 더 많은 단위를 충족 | 62 |
| 같은 충족 수 | 66 |
| 작은 그래프 exhaustive oracle 대조 | 512/512 |
| 필수 배정 가능/불가능 | 329/183 |
| 작은 그래프 입력 순서 변경 일치 | 512 |
| 큰 합성 fixture source/slot | 100/360 |
| 큰 fixture 충족/미충족 | 300/60 |
| 명명 검사 | 24/24 |

비교 greedy는 같은 mandatory augmenting solver에서 optional 재배정만 끈 통제 baseline, U139 원 코드의 end-to-end 성능 비교가 아님. exhaustive oracle은 별도 작은 열거(1~4 source, 1~7 slot, 각 capacity0~3, 512 결정론적 합성 입력); 모든 필수 충족 또는 실패/최대 slot 수 대조. 큰 fixture는 실행 가능성과 용량 보존 검증이지 시간/메모리 벤치마크 또는 실제 규모 대표 아님. 실제 source pin과 순서/원본값 보존, negative/중복/권한 경계, 실제 evidence 차단/필수 실패 및 canonical binding 일치 검증. `RunBinding` 후보는 region/config/recipe/manifest canonical 전체 문자열과 catalogue blob/seed/generator version을 비교(암호학 hash/실제 저장 내구성 아님). 같은 ID라도 내용이 바뀌면 binding 변경. 실제 세이브/재입장/GPS 재생성/IO atomicity는 미실행.

## 4. 상태 및 다음 게이트

격리 JS에서 같은 함수 본문을 실제 실행; native Node CLI 및 바이트 원본 재해시는 미실행. CLI는 고정 repo 파일의 실제 byte Git blob SHA-1을 검증하도록 작성. 재현: `node experiments/u145-region-role-capacity-manifest-lab.mjs`. 실제 지도/권리 검증과 L1/L2 package는 차단 유지. 연구용 L0 projection과 작은 synthetic manifest만 생성. 기존 catalogue/미정31규칙/1119칸 판정과 DB, 제품 코드·기존 시험 불변. #9/#15 T01~10/#17 CAT00/#2 유지. 다음은 복합 수용(질량/부피/격자)과 source/slot의 실제 계약 연결을 필요한 범위에서 검증하거나, 승인된 동일 범위 실데이터 확보 후 공간 connector/정답 검수로 넘어감. 신규 제품 기능이나 실제 지리 패키지를 완료로 계산하지 않는다.
