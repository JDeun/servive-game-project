# U134 — V4 가상 시설·공유 전력·실제 서비스의 통합 연구

2026-12-02 KST. 기준 Draft PR #18 `34eabaaa58fcac386a716dedac2646df74d49d53`. 연구94 U113의 SVC01~05/SV01~08 및 연구74/110/115 대조. #15 T01~04/T06~08/T10, #17 CAT00, #2 R00. 싱글플레이 턴제, D24/D25/D26/U87/U21 유지. 실제 전력망/시설 위치·취약점/복구 절차·전기 물리·수질·의료 효과 아님. 모든 값은 합성 연구값. 제품/DB/의존성 변경 없음.

## 1. 원본 재사용

[코드](../experiments/u134-shared-energy-service-lab.mjs) · [결과](../experiments/u134-shared-energy-service-results.json). 실제 고정 U133 runner를 실행하여 30/30 재확인(내부 U132 25/25 및 원본 회귀 포함), U133의 실제 통신 확장 소스/경로/큐를 추출해 가상 시설 계약을 추가. 기존 코드 파일은 변경하지 않음. U130 확장 44/44(초기 자산 수 기대값 두 개 14→19만 조정). 실제 제품 Core, U131 자동 정책, U102/U130 단일 제품 시계 통합 아님.

[Graphlib 고정판](https://github.com/dagrejs/graphlib/tree/b68a0f9131f35ce08b59a66f37b90e7d2de792e6) MIT. U113의 원본 tarjan.ts/topsort.ts와 LICENSE 및 package.json 재대조. 실제 CJS bundle `efbf962fc3f719832ce43d32baea9ce25abb504a`를 격리 JS에서 실행해 Graph/alg.tarjan/alg.topsort 사용. manifest 4.0.9-pre와 bundle export.version 4.0.8 불일치를 명시, 안정판/동일 소스 빌드 재현 아님. 구조 검사만 외부 라이브러리 활용, AND/OR 의미·최소 고정점과 실제 배정/소비는 자체 도메인 책임. 원천 없는 양의 순환 x↔y는 정성 판정 false, 명시 seed로 가능; 순환 자체가 실제 가동 가능성을 증명하지 않음. 실제 Graphlib npm/빌드/성능/전체 라이선스 검수 없음. 기존 4 소스·tinyqueue/ngraph.path 8 파일·Graphlib bundle/LICENSE metadata pin 대조; 재현 스크립트 Git blob SHA-1 바이트 검수, 이번 격리 실행에서 별도 byte SHA 계산 안 함. 외부 코드는 커밋하지 않음.

## 2. 상태 및 공통 작중 순서 H

기존 14 자산 + lane의 고정 sitePower/coldStore/waterUnit/txUnit/lightUnit 5개. 정상/요청/공급/실제 운영/이용 결과/개인 관측은 구별. 기능별 독립 on, damaged, site source 12 가상 단위, 1tick 공급 상한3. raw water4, ready capacity2, 유지 재료2. foodAge는 합성 품질 저하 이력; 냉장 full/limited/off에서 각 tick 0/1/2 누적, 실제 시간·온도·수질 아님. 정성 최소 고정점은 고정 snapshot의 positive 전제만 평가, 실제 allocated/used/transfer는 따로 처리. 사용자 또는 NPC가 실제 접근 가능한 facility action으로 전원/장비 요청·배분 정책을 조작. 관리 범위 밖의 실제 장비·소유/권리·복합 시간창은 미구현.

공통 tick: due 방송 인출 → 기존 작업 실행 → site 서비스 배분 및 실제 효과 → 기존 radioPhase 수신 → 단일 transaction 확정. 통신/보존/급수 우선순위는 작성된 결정론적 순차 정책이며 전체 최적화/공정성 보장 아님. 냉장2(full) 또는1(limited), 급수2로 raw1→ready1(공간 부족/원천 없음에선 배정 없음), 송신/조명/연결 라디오 각1, 충전1. 장비마다 배타적인 모드, 유한 source cap와 잔량. 충전은 실제 lane의 분리 셀을 등록한 후 서비스 phase에서 처리, 기존 요청은 그 자체가 이전/충전 완료 아님. 충전과 셀 실제 소비를 분리하고 attached 셀 충전 금지. 전원 선택은 explicit cell/grid, grid 선택 후 이동/공급 중단 때 자동 fallback 없음. 실제 연결은 gridConnected로 별도 보존하며 이동으로 해제, 재입장만으로 복원되지 않는다. 실제 셀의 이동/결합도 이전 충전 등록을 해제하고 명시 재등록 필요. 같은 radio에 source+cell 이중 차감 없음. 송신기 managed mode는 최초 txUnit 설정부터 적용; 그 전 U133 외생 송신 bool 유지. managed 상태에서 전력 못 받으면 송신 bool이 true여도 해당 방송은 미전달. 실제 도로 진실은 그대로.

- source 보존: remaining + used + sum(charged) = 12; 각 cell charge + used = initial + charged, 현재 capacity 제한. 실제 지급/소비/전송은 단일 ledger. 배터리 교체/전원망·변환 손실·충전 효율 전수 검증 아님.
- 급수: raw + ready + delivered = 4; 실제 actor별 수령 합=delivered. 실제 이전은 collectWater 명령의 완료 시 기존 ready에서 차감, 같은 tick 뒤에 만들어진 물은 앞선 실패를 소급 성공시키지 않음. 전원 복귀는 고장 회복이 아니며 재료2의 한정 수리 action이 해당 damaged만 변경. 소비/품질 이력 보존.
- 관측: 시설 운영 결과는 private state, inspectSite 실제 행동 후 지난 서비스 구간과 시각을 구별한 관측. 실제 이력과 현재 발생 효과를 혼동하지 않음. 기존 개인별 receipt/route는 그대로. 종료, fault rollback, JSON replay는 기존 권위 transaction에 따름.

## 3. 실행 및 결과

**29/29 명명 검사**, 내부 10 replay 경계·12 조건 조합. U133 원본 30/30 및 U130 확장 44/44 별도 회귀. 초기 26/26. 추가 S27~29를 초기 소스에 넣어 실행한 결과 27/29로 연결 재진입/충전 등록의 2건 실패 확인. 실제 이동/결합 시 연결 해제와 명시 재연결을 보강한 뒤 최종 29/29. S29는 방송 예정 사건·시설/배터리 에너지·수신의 rollback을 실제로 함께 검사했다.

| 검사 | 내용 |
|---|---|
| S01~04 | 원본 재사용, 실제 Graphlib SCC/위상 정렬과 긍정 규칙 cycle/seed/OR |
| S05~11 | 유한 전력/부분 냉장/경쟁/고장과 복구·수리/품질 이력 |
| S12~16 | 유한 급수/실제 인도·경합·용량, 유한 실제 셀 충전/호환 조건 |
| S17~21 | grid/cell 배타 선택·실제 연결 위치·통신 전력과 수신/경로·개인 관측/고정 시설 |
| S22~26 | fault, replay, 변조 거부, 종료 및 배분 조건 조합 |
| S27~29 | 이동 후 이전 전원/충전 자동 복원 금지 및 방송·양 전원 동시 rollback |

대표 S06/S19의 작성 정책에서 동일 소스3에 통신 우선은 tx1+cold2, 급수 우선은 water2+cold1, 보존 우선은 cold2+light1. 실제 전력 공급량/냉장 성능이나 보편 최적 배분 아님. 관리 송신이 배정을 못 받은 경우 다른 인물의 수신/경로가 달라질 수 있다. 확정된 결과와 후보 가능성은 별도.

## 4. 한계·다음

격리 JS 실행. 실제 Node CLI/npm/CI·기기/성능/디스크·실제 지도/사용자 검증 없음. 재현 후보 `node experiments/u134-shared-energy-service-lab.mjs /path/to/tinyqueue /path/to/ngraph.path /path/to/graphlib`. 가상 고정 시설·운영자 협조적 권한·동일 장소 연결·손실 없는 정수 전송·한 charging slot·순차적 greedy 배분. 여러 공급망/복합 자원·공정성/장기 예약·실제 물품별 품질·실제 전기/수리 방법·복수 서비스의 진짜 이용권/수요와 간선 용량은 미검증. 이번에 OR-Tools/SimPy/CP-SAT 등의 런타임 추가하지 않음. 실제 데이터/배포/기술 선택·전체 패키지 검수는 별도. 다음 U135: V4 통합 경계 및 V5 장기 사회경제/거점·유한 서비스/공급 소진과 NPC 계획 연결을 우선하며 남은 U113 SV04/05의 장기 예약/복합 자원·V3 자동 정책 통합과 기기 실측은 별도 추적. CAT31/1119, T01~10/CAT/R00 열린 상태, D24/D25/D26/U87/U21 유지.
