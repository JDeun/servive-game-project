# U139 — 첫 시나리오·카탈로그 지원 범위와 유한 초기 manifest

2026-12-02 KST. 기준 main `cc0945607614863e282ff705f8256f9744ed3c1f` U138. [연구119 U137](119-integrated-technical-audit-and-transition-gates.md), [연구120 U138](120-canonical-world-interface-and-transition-contract.md), [연구07](07-first-run-scenario.md), [연구45](45-first-scope-platform-and-production-study.md), [연구59](59-public-geodata-sample-quality-study.md), [연구89~92](89-korean-geodata-source-and-integration-survey.md) 및 [연구77](77-catalogue-wide-action-coverage-study.md)의 T05/CAT00을 연결. #15/#17/#9/#14/#2. 사용자 승인 이전의 첫 수직 구현 범위 **H**이며 최종 MVP/출시 범위/재난/지역 결정 아님. D01 싱글플레이/D18 턴제/D24 농어업·축산 및 상시 자급 경영 제외/D25 기능 추상화/D26 회차 지역 고정/U87/U21 유지. 실제 지역/시설의 재고·위험·인구·통행을 추정하지 않는다.

## 1. 실제 데이터 취득·권리 게이트 (F/H/V)

OSM/Geofabrik의 공식 제공 경로 및 이용 원칙을 2026-12-02 재확인:
- [Geofabrik 한국 OSM](https://download.geofabrik.de/asia/south-korea/)의 PBF 다운로드 경로. 현재 공개 제공 확인이며 파일 취득/해시/선정 지역 추출·제품 배포 승인이 아님. 변동하는 latest를 재현용 원본으로 사용하지 않고 실제 취득 시 날짜/파일/sha256/원천 판본 기록.
- [OSM copyright](https://www.openstreetmap.org/copyright): ODbL 데이터 출처와 적용 조건. [OSMF attribution guidelines](https://osmfoundation.org/wiki/Attribution_Guidelines)의 게임/시뮬레이션 고지 범위. 고지와 파생 DB 재배포 조건, 별도 데이터의 권리 및 스토어 EULA/DRM을 독립 검토. 이 감사는 법률 의견/배포 승인 아님.
- [OSMF tile policy](https://operations.osmfoundation.org/policies/tiles/): 공용 래스터 타일의 대량 다운로드/오프라인 사전 저장 금지. 자체 추출/가공한 적법 원본의 로컬 지도 패키지 또는 별도 허용 공급자 사용 후보. 게임 런타임에 상시 원격 지도 API/요금/실제 GPS 필수 의존을 두지 않는다.

기존 [국내 공급처 12개 장부](research-data/korean-geodata-source-audit-v0.1-2026-12-02.json)를 그대로 유지:
| ID | 원천 | 우선순위 H | 역할 (기존 연구 장부) | 상태 |
|---|---|---|---|---|
| G01 | OSM/Geofabrik PBF | 우선 비교 | 도로·건물·피복 기본 후보 | 승인된 실제 배포 없음 |
| G02 | GIS건물통합정보 SHP | 필요성/권리 확인 후 보류 | 건물 외곽·등록용도 보완 | 승인된 실제 배포 없음 |
| G03 | 건축HUB 건축물대장 | 권리 확인 뒤 선택 보완 | 등록용도·표제부·층별개요·면적 보완 | 승인된 실제 배포 없음 |
| G04 | 주소정보 건물DB/도로명주소 | 필요성/권리 확인 후 보류 | 정규화/지번 및 주소 연결 보조 | 승인된 실제 배포 없음 |
| G05 | 주소정보 전자지도 | 필요성/권리 확인 후 보류 | 일반 도로 및 건물 공간 후보, 선택적 | 승인된 실제 배포 없음 |
| G06 | 소상공인 상가정보 파일 | 권리 확인 뒤 선택 보완 | 상업 시설 기능·분포 후보 | 승인된 실제 배포 없음 |
| G07 | 소상공인 상가정보 API | 필요성/권리 확인 후 보류 | 국지 표본/보조 검증, 대량 추출은 파일 우선 | 승인된 실제 배포 없음 |
| G08 | KOSIS 국내 집계통계 | 권리 확인 뒤 선택 보완 | 시군구/행정동 등 적합한 집계 인구·가구 기준 우선 | 승인된 실제 배포 없음 |
| G09 | SGIS 센서스 공간통계 | 필요성/권리 확인 후 보류 | 세분 공간 인구 분포가 필요할 때만 후보 | 승인된 실제 배포 없음 |
| G10 | ITS 표준노드링크 | 필요성/권리 확인 후 보류 | 차량 도로 위상/제약 보조 검증; OSM 보행망 유지 | 승인된 실제 배포 없음 |
| G11 | 국토지리정보원 공개 DEM | 필요성/권리 확인 후 보류 | 고도·경사 후보, 선택적 | 승인된 실제 배포 없음 |
| G12 | 환경공간정보서비스 토지피복 | 필요성/권리 확인 후 보류 | 피복/가상 환경 맥락, 자연 획득 분포 참고 | 승인된 실제 배포 없음 |

G02/G04/G05/G09~12의 개별 제공 조건/가공·국외 반출·결합 배포 관련 미확정은 계속 #9에서 추적. 현재 법령/개별 제공기관 전체를 다시 검토한 것은 아니다. 이전 U56은 국내 제3자 건물 결합 표본 두 개의375레코드, 작성 맥락 연결356/375, 현재 운영 확정0 및 해외 역사적 OSM 참조 자료였음. 동일 생활권 원본/실제 결합 정확도·접근·권리/실제 월드 package는 없음. 새 원본 지리 다운로드/저장·정확한 사용자 GPS·실제 주소/좌표·상세 민감 시설을 수집하거나 커밋하지 않는다. 연구실행은 기존 합성 winter fixture L0. L1은 OSM-only 작은 허용 표본, L2는 국내 원천 보완(개별 권리·품질 개선을 입증할 경우) 후보. 지역 선택·실제 수집/지리 패키징 실측은 U140 게이트 및 #9의 미해결 실행 항목으로 유지한다.

### RegionPackage / 초기 manifest 단계 (H/V)

| 단계 | 입력과 산출물 | 실패 정책 |
|---|---|---|
| Acquire | 공개 원천ID/판본/취득시점/해시·권리/CRS/경계/품질 기록 | 불명확/미허가 원천 격리, 데이터 취득을 제품 채택으로 승격 금지 |
| Compile | 도로 topology/모드·건물 형태/용도/시설 맥락 분리·namespace typed ref, 원본 조인 후보/결측/충돌 기록 | 기하/연결 오류·경계/권리 미확인 원천 보류; 불완전 그래프를 실제 이용 가능한 도로로 확정 금지 |
| Bind | 시나리오 역할 후보→검수된 영역 내부 장소, 실제 지리와 가상 기능/재고 구분 | 필수 역할이 없으면 명시 가상 대체 또는 해당 시나리오 미지원, 조용한 생성/재추첨 금지 |
| Allocate | 시드/레시피 버전 + 유한 원천 예산/역할/수용량·개체/lot, 가상 초기 인물 | 원천 초과·중복·미충족 필수 역할은 실패, 선택 역할 부족은 기록 |
| Freeze | immutable RunBinding/초기 manifest/카탈로그 판본, 실제 current state는 별도 저장 | 현재 회차는 D26 유지, 현실 GPS·지도 갱신·재입장 시 새 원본 재적용 금지 |
| Play/observe | 실제 권위 변경과 actor별 관측, 시간·유한 재고·저장 | 조회/지도 표시가 상태 변경/추첨 원인 아님 |

제안: 첫 실제 지역 표본은 기존 연구90의 작은 생활권 후보(예: 2×2km 비교 규모, 확정 아님)에서 권리가 확인된 일반 공개 자료만 사용. 현실 이동 없이 시작/완주 가능, GPS 거부/수동 지역 선택 및 오프라인 재개. 지도 시각화와 경로/실제 운영 및 인구/소유/재고는 별도. 세부 지역, 수집/배포 형식, 공정성·재난 시나리오, PC/모바일 최종 선택은 사용자/R07/R12 승인.

## 2. 첫 검증용 시나리오와 역할

기존 '불이 꺼진 동네'와 실제 제품의 3개 winter scenario를 기준선으로 보존. 기본 winter-demo의 1440분 생존, winter-evacuation-demo의 선택 대피, winter-disruption-demo의 도로 일시 폐쇄/회복과 지원 변동은 공통 5장소/6연결 및 8 legacy 품목 정의. 첫 수직 통합은 기존 Core의 실제 의미 보존(V1/V2), 후속 V3에서 관계 인물 한 명을 비교(현재 manifest에는 플레이어만), V4~5에서 전원/정보·유한 공급/지역/LOD 순. 실제 한국 지리 사용은 별도 L1/L2, 가상 5장소의 역할을 실제 시설 안전/기능/대피 가능으로 해석하지 않는다.

| 가상 역할 | 의도한 선택 |
|---|---|
| 주거 H | 준비·휴식·잔류/이동 |
| 소매 C | 물자 조사와 실제 유한 재고 |
| 지역 지원 M | 정보 문의/물자 획득 |
| 임시 지원 G | 개방/보온/배급/대피의 조건과 시각 |
| 교통 맥락 R | 오래된 보고와 실제 현장 조건 비교 |

준비 P와 본편 거래 분리, 식량/물·보온·조명·라디오·가방·구급/관측·실제 위치/하중/시간, 선택적 실패/종료 및 복기. 출처와 실제 수신은 독립. 다른 재난/모드·차량·복합 NPC 집단·장기 경제는 제품 전체 후보 유지, 첫 통합에서 범용 전투/전국 생성·상세 실내·모든 NPC LLM과 생산 경영 불필요. D24 금지 범위를 다시 포함하지 않음. 사용자가 첫 유료 출시 범위·플랫폼·시나리오를 결정한 것으로 간주하지 않는다.

## 3. 카탈로그 전수 연결 및 발견

[실험 코드](../experiments/u139-scenario-catalogue-manifest-lab.mjs) · [결과/manifest/전수 scope overlay](../experiments/u139-scenario-catalogue-manifest-results.json). 실제 U96 JSON definitionInventory443, 실제 대상259×12축, U97 원본31규칙/1119칸을 읽어 typed ref로 대조. 초기 구현은 untyped id Map을 만들어 443≠442에서 중단됨. 원본의 distribution_profile/production과 item_category/production이 동일 문자열 ID를 가지는 사례를 확인하고 kind+id의 복합키 사용으로 수정. 이는 원본의 namespace 중복이므로 DB 결함 단정/원본 ID 변경 없음.

| scope H | 수 | 의미 |
|---|---:|---|
| first_legacy_candidate | 9 | 기존 8 legacy 품목의 기능 비교 후보 + 일상 배낭. 실제 무게/수치/물리 동등성을 보장하지 않음 |
| next_vertical_candidate | 8 | 전지, 용기/상자, 읽을거리, 테이프, 내피/외피, 일반 부품 |
| later_output_only_candidate | 2 | 종이/직물 회수 재료. 최초 자유 stock으로 생성하지 않고 실제 유한 원천에서 출력 계약으로만 검토 |
| first_context_candidate | 14 | 5장소의 시설/형태/구역 역할 ref. 건물 하나에 여러 서비스 참조 가능, 실제 자산 복제 없음 |
| deferred | 276 | 이후 제품 지원 검토; 삭제/불가능 판정 아님 |
| reference_only | 129 | 기능/분류/추상 맥락. 정의에서 실물 자동 생성 금지 |
| background_only_D24 | 2 | 과거/배경 맥락 허용, 생산 금지 |
| production_excluded_D24 | 3 | 초기 배정 및 생산 행동 대상에서 제외 |
| 합계 | 443 | 원본 정의 그대로 |

선택한 19품목+14맥락의 33개 정의가 기존 미정 1119칸 중90칸에 참조되며 이 범위 overlay에서 당장 제안된 action axis와 교차하는 것은2칸(구체 후속 계약 요구). 선택 정의에 속한 나머지 미정88칸과 전체1029칸을 완료 처리하지 않는다. 실제 제품 지원 과제의 승인/구체 전제·원천·수량/시간·실패/부분 효과가 남음. 결과 JSON에 443개 정의별 disposition, 259대상별 후보 행동 축, 31규칙별 영향/선택된 대상 및 요구 산출물 기록. 이는 원본의 12축 판정을 대체하지 않는 scope overlay, `candidateAxes`는 해당 축의 모든 과제가 허용/구현되었다는 뜻이 아님. 기존 카탈로그 DB/coverage/미정 원본 모두 변경 없음. 실제 사용 효과와 상세 기능의 호환/의료·방호·위험 물품의 수치 및 실제 방법은 작성하지 않았다.

## 4. 유한 초기 배정 검증 (P)

기존 3개 실제 시나리오 JSON/기존 catalogue/미정/지도 장부 등 7개 Git blob metadata pin 대조 후 격리 JS에서 초기 manifest 컴파일·작은 유한 할당 함수 실행. 새 Core/시뮬레이션 엔진을 개발하지 않음. legacy stock의 0 key도 유지하고 양수 외부 이벤트 효과는 시각·이벤트/효과 index의 독립 finite pending source, 음수는 실제 적용량 미확정인 손실 요청. 기존 시작 준비 물품/수량은 선택 null 유지(자동 구매 없음). 기존 legacy_bundle 단위의 의미 유지, 새 카탈로그 ref는 H 역할 대응. 예산·시각·종료·edges 및 events 원본 보존. 결과의 initial manifest는 U138 schema의 일부를 대조하는 연구용 표현이지 실제 save/run package 아님. 설정 identity는 canonical-sorted-fixture-v1 문자열(정규화한 authored config 전체, hash 아님); 시나리오/seed/region/rules 및 실제 content 변경 시 binding 대조 거부. 저장 복구/실제 GPS·immutable storage enforcement의 제품 검증 아님.

| 시나리오 | 초기 loose stock 단위 | 예정 외부 공급 단위 | 손실 요청 단위 |
|---|---:|---:|---:|
| winter-demo | 2 | 5 | 2 |
| winter-disruption-demo | 2 | 3 | 2 |
| winter-evacuation-demo | 2 | 5 | 2 |

준비 선택은 별도. 각 외부 예정량은 아직 지급/도착되지 않은 budget. manifest의 읽기·재계산은 실제 상태 생성/변경/현재 run 재초기화가 아님.

작은 배정 비교 fixture는 기존 9개 후보 정의의 source4/필수6/선택1, 양1 슬롯의 작성 제약. 필수 슬롯의 제한된 feasibility DFS, 안정 seed/slot/source의 32bit 순위와 stable ID 동점, 이후 선택 슬롯은 순차 greedy(최대화 보장 아님). 실제 source 예산6을 필수6에 분배, 선택 slot 부족 기록. 예산 부족시 전체 필수 배정 실패와 잔량 보존. 같은 seed에서 입력/source/slot/candidate 순서가 달라져도 결과 유지. 추가 3 source/3 required slot의 두 선택 후보씩을 이용해 실제 backtracking 반례를 대조: 32 seed 중16에서 backtracking 발생, 2개의 유효 배정 trace. 이것은 합성 작은 호환/원천 제약이며 현실 재고·물품 상호대체·최적 배정/성능 및 큰 graph solver 아님. hashKey는 단순 비교용 순위로 제품 PRNG/암호학적 ID/분포 적합성 아님. bound 초과는 오류로 취급, infeasible과 구별. 실제 복합 수용·무게/공간/설치/부품 및 지역의 실제 자료를 사용한 생성기는 후속.

**20/20 명명 검사**, 64 seed 비교(32 단순 +32 multi-option), 67 순서 변경 대조. M19 같은 ID/version의 실제 stock/edge 변경 거부, M20의 비자명 backtracking 포함. 초기 untyped collision에서 fatal 후 typed 수정하여18/18, 설정 바인딩과 multi-candidate를 보강하여20/20. 신규 runtime/Node CLI/CI/GIS/실제 디스크/사람/기기/전체 권리 검증은 없음. 재현 후보 `node experiments/u139-scenario-catalogue-manifest-lab.mjs`는 7개 파일 실제 byte Git blob SHA-1 검수하도록 작성, 이번 실행의 hash metadata와 구분한다.

## 5. 완료/미완료 및 U140

U139에서 3개 고정 시나리오·scope/원천/seed 초기 생성의 좁은 계약, 원본 전체 연결 overlay, 공식 OSM 취득/배포 조건 재확인 완료. 실제 동일 생활권 허용 원본 수집/공간 품질/그래프 연결·시나리오 role binding, 유한 인구/시설/실제 자산의 일반 생성기, 최종 지원 범위와 상품/권리/플랫폼 결정은 미완료. 실제 데이터 검증을 합성 manifest 실행으로 대체하지 않는다. U140에서 재현/검증·기기/사람·배포/권리·비용과 남은 게이트를 실제 증거와 연결하여 단계별 완료/이관 계획을 정리. 추가 실제 지리/권리 검증은 #9/T05에 남김. T01~10, CAT31/1119, R00/#9/#12/#13/#14 open, C00 종료 및 R8/12 유지. U21 제품 개발 동결, D24/D25/D26/U87 유지. 새 D-ID/정식 기술·제품 범위·출시 승인 아님.
