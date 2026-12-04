# U215 — 차량 구성·배치·동력·이동 기능 계약 연구

2026-12-04 KST · 기준 main `95382e5851f753b272f2cc0658c352775fe40191`. [U205 차량 근거](198-vehicle-functional-profiles-and-korean-reference-configurations-study.md), [U204 자원](197-item-required-fields-assembly-and-shared-resource-contract-study.md), [U147 동적 수용량](129-dynamic-capacity-and-overload-transition-study.md), [U214 아이템](207-tool-material-care-device-and-media-contract-study.md), [U138 권위](120-canonical-world-interface-and-transition-contract.md). 기존 근거 재사용, 새 실측/제조사 조사 없음. U21/D24/D25/D26/D27/P2-E 마지막/P3 보류. 모두 미승인 H.

## 1. 전수 검토 및 선정
[보충 자료](research-data/u215-vehicle-configuration-contract-review-v0.1-2026-12-04.json)에서 차량39/차체19/동력9 및 U210 package profile/정본/action route, U204 typed resource/port/39개 binding을 대조했다. 대표 구성11·공시 사실43(8개 차량 연결), 상충/출처 경계4건 유지. 전체39개 검토 경로, core26개 이름 있는 가상 배치, 그중24개 동력 후보. MPV/SUV HEV 두 개는 연료/모드 미정으로 배치만 작성. Sedan HEV만 R03 가솔린 근거 제한 재사용; 다른 HEV/PHEV에 상속 금지. 조건부13 미활성. 원본 capacity/demand null, 정본443·미등록16·31규칙/1119 미정 유지.

## 2. 배치·수송·적재 H
11개 공통 패턴을 core26개 정확한 구성 ID로 연결. 아래 값은 게임 비교를 위한 새 H, 제조사 실제 정원·적재/법적 한도·치수·부피가 아님. 모든 차체/변형에 자동 상속하지 않는다.

| 차체 | 이동 좌석 | 화물 격자 | 화물 질량 kg | 총 payload kg |
| --- | ---: | --- | ---: | ---: |
| body.handcart | 0 | 6×4 | 70 | 70 |
| body.bicycle | 1 | 2×2 | 12 | 120 |
| body.scooter | 1 | 2×3 | 15 | 120 |
| body.motorcycle | 2 | 3×2 | 20 | 200 |
| body.microcar | 4 | 4×2 | 60 | 380 |
| body.sedan | 5 | 5×3 | 100 | 470 |
| body.suv | 5 | 6×3 | 150 | 540 |
| body.mpv | 7 | 6×3 | 180 | 680 |
| body.passenger-van | 9 | 6×4 | 200 | 900 |
| body.cargo-van | 2 | 8×5 | 500 | 750 |
| body.light-truck | 2 | 8×5 | 600 | 850 |

총 payload는 탑승자와 휴대 트리, 별도 화물의 합. 비교 구성의 기본 차체·설치장비·추상 추진자원 질량 제외. 손수레의 외부 운반자는 payload 제외, 인물의 밀기 부담 별도. 자전거·이륜차 수납은 선정된 실제 구획을 전제로 함. 중량/격자/입구/실제 접근 독립, 동적 손상으로 초과가 생겨도 자산/사람 자동 삭제 없음. 배치와 점유에서 잔여 수용량 파생.

경형 BEV 선정 배치: 4석/화물8셀 → 뒤 접기2석/14셀 → 정차 휴식1자리(운전 위치 없음, 화물8·휴식6셀 H). 승객/짐이 새 배치에 맞지 않으면 전환 거부. 4인승/접기 근거 R01과 게임 셀/휴식 후보 구분. 휴식 효능·안전·환경 미정. 접이식 인력 자전거의 H 2×2/12kg footprint: 같은 ID, rider 없는 상태에서 접고 실제 화물로 싣고 하역 후 전개해야 이동. 모든 자전거에 접이식 부여 금지.

## 3. 동력/공급/이동 H
인력은 저장 자원 없이 실제 활동 요구. 보조 전력은 인물 활동과 선택 PAS(12unit 한도/분당1 H). 휘발유30/2, 경유36/2, LPG30/2, BEV40/2, 선택 sedan HEV gasoline30/1. **시험용 공통 상수**이며 실차 주행거리/연비/kWh/리터에서 환산하지 않음. 현재 잔량이나 초기 stock이 아님. 차체·하중·계절·경로별 실제 소모와 시간은 후속. 전동 보조의 무조건 전기 단독/인력 fallback, FCEV/PHEV/미선정 HEV, 충전/변환/외부 공급 기본값 금지. 각 자원 type/단위/port 엄격 분리.

5분 시험 이동 구간(실제 거리/시간 아님). 실제 성립한 분마다 추진 자원 소비와 transit progress, 중단/고장/부족 시 이미 경과한 시간/소비/진행 유지, 완주 전 도착 금지. route/권리/운전자/상태/수용량은 별도 guard; 공개 후보는 알려진 상태만 이용. 실제 clock/route 조건/도메인 권위 실행은 후속.

선정 공급4종(휘발유/경유/LPG/traction)의 동일 typed 원천→차량 실제 ledger, 1분 2unit commit H. 운영 장비, 권리, 정확 호환, 출발 원천 및 목적지 용량 검수. 중단 전 확정 debit/credit 보존, 시설 방문으로 자동 보충 금지. EV의 같은 traction 원천은 작성된 시설 allocation 전제; site_electric 변환/물리 충전 규칙 미선정. R04의 특정 SUV BEV 보조기능 별도 H: 정차·실제 인터페이스·권리에서 같은 구동 원천 1unit/분 소비. 가상 기능 가용성만, 실제 외부 저장 credit/출력·부하 변환 미작성, 다른 BEV 상속 금지.

## 4. 기능/서비스/권위
차량의 이동 불능과 수납/하역, 임시 휴식, 장비 상태는 분리. 공적 특수차·버스 서비스도 실제 차량/인력/장비/입력/권리 필요. 소유·키·물리 접근·이용권 구분. 주차/하역, 수리, 운영 교통, 대여/반납, 연료/충전 5개 인터페이스의 실제 시설 후보 연결. rail/ferry 서비스로 차량 정본 증가 없음. 수리는 특정 기능/부품/유한 입력/부분 결과를 별도 선정해야 하며, 관측/보고는 truth가 아니다. 차량 소유만으로 D26 지역이나 D27 거시 역사 변경 없음.

## 5. 검증과 DB-03
[재현 코드](../experiments/u215-vehicle-configuration-contract-review-lab.mjs)의 동일 함수 격리 JS 실행: **42/42 명명 비교**, 이동 보존 **84/84**, 공급 보존 **120/120** 조합. 좌석/화물/동적 초과, 동일 ID·중첩 질량, 이동 중단/재개, typed 공급·용량/공유 에너지·기능별 가용성의 작은 fixture. 실제 경로/좌표/적재 기하, world clock/scheduler/transaction/영구 저장/실차/사람 검증 아님. U147 전체 검증 재실행 아님.
DB-03은 기존 U210 패키지의 정확한 pointer, 8개 논리 객체와 17개 field owner 및 인터페이스5개를 연결한 보충 layer. 본체/원본 자료/상충값 보존. `node experiments/u215-vehicle-configuration-contract-review-lab.mjs --check` native Git blob 검증·byte 비교 스크립트 작성, 이번 native 실행 미수행. 통합 package 재생성과 지원 범위/밸런스/권리 승인 남음.

## 6. 다음
CAT-04 시설55의 구획/설비·운영 상태·유한 물자/전력/물/공급 원천·실제 서비스 연결. 차량 조건부13·core 동력2와 실제 수리·휴식/장비/경로 및 수치도 열린 상태. DB-03 통합 재현 및 P2-E 최종 감사; P1 R6와 지리/권리, P3 보류 유지.
