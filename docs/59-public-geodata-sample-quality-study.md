# U56 — 실제 공개 건축물 결합 표본과 OSM 파일 품질 연구 v0.1

- 2026-12-01 KST. 기준 main `5062c41917a9e7dfc444ddd961ab659ac565503c`. [58 지리 취득](58-geodata-acquisition-and-world-conversion-study.md) 후속. 실제 지역 표본 0건이었던 이전 결과는 당시 기록으로 유지한다.
- 이번에는 공개 파일 3개의 본문을 실제 읽고 파싱했다. **국내 건축물 결합 결과 2개 + 비한국 역사적 OSM 파일 1개**. 원본 공공 API 직접 수집, 동일 지역의 통합 지도, 실제 지도 정확도 또는 제품 검증은 아직 아니다. U21 개발 동결, 기존 167개/20 probe·카탈로그와 코드/시험·저장/종료 계약 보존.
- 본 연구는 자료의 일반 분류/결측·참조 및 스키마 품질에 한정한다. 개별 실제 위치/건물 주소/필지·시설·지도 노드 ID, 실내·접근/재고·위험·취약성·대피 경로는 결과나 새 저장소 파일에 포함하지 않는다. 외부 파일을 복제·재배포하지 않고 집계와 고정 원천 참조만 남긴다.

## 1. 취득 경로와 판본 F

직접 실행 환경에서 Overpass 및 GitHub raw URL의 네트워크 해석을 재시도했으나 둘 다 DNS 실패(Temporary failure in name resolution). 국내 OSM 최신 표본을 새로 받지 못했다. 대신 읽을 수 있는 작은 공개 파일을 GitHub 파일 읽기로 취득했다.

| ID | 출처/판본 | 읽은 범위 |
| --- | --- | --- |
| KR-A | [고정 파일](https://github.com/urbantraverse/map3d-korea/blob/6b82055b831847c22ef0f35bb23dbede78659a0b/pilots/daechang-dong/daechang_joined.geojson) | published joined building sample; publisher describes pilot 2026-07-09; original acquisition timestamps not independently verified; connector reported blob `c510d7822b8346822b071b70b4985d8e16723a66` |
| KR-B | [고정 파일](https://github.com/urbantraverse/map3d-korea/blob/6b82055b831847c22ef0f35bb23dbede78659a0b/pilots/munhwa-dong/munhwa_joined_v2.geojson) | published joined building sample v2; not the v3 or legacy result; original acquisition timestamps not independently verified; connector reported blob `e2f0d81aec5a17fe0e303ff215f6951dc44f8179` |
| OSM-H | [고정 파일](https://github.com/tyrasd/osmtogeojson/blob/c97381a0c86c0a021641dd47d7bea01fb5514716/test-cli/data/map.json) | historical Overpass-format test fixture with OSM timestamp/copyright; not Korea and not live data; connector reported blob `1c9725f2007be8fc3e143a4619d33fc306935280` |

각 파일의 고정 커밋/경로와 반환된 Git blob 식별자를 대조했다. 독립 해시 검증은 아직 아니다. 국내 파일은 제3자 결합 표본이며, 배포자 README의 원천/조인 설명을 확인했으나 원본·누락 분모/조인 정확도/권리 검증을 독립적으로 재현하지 않았다. 작은 파일을 선택한 비확률 편의 표본이고 두 파일은 동일 프로젝트의 결합 산출물이다. 전체 도시/한국의 대표 표본이 아니다. OSM-H는 역사적 테스트 저장본으로 원본 질의·실제 현장 확인을 재현하지 않았다. 실제 한국 생활권의 도로/POI/피복·DEM 원본을 함께 읽은 것은 아니다.

## 2. 국내 건축물 실제 레코드 검사 (F/H)

[재현 스크립트](research-data/public-geodata-sample-audit.mjs) · [집계 결과](research-data/public-geodata-sample-verification-2026-12-01.json). 직접 읽은 객체를 독립 JavaScript 함수에 넣어 아래 수치를 계산했다. 주소·좌표·개별 ID는 출력하지 않았다.

| 검사 | KR-A | KR-B | 파일별 합계 |
| --- | ---: | ---: | ---: |
| 레코드 | 176 | 199 | 375 |
| 등록 용도 맥락 연결 | 165 | 191 | 356 |
| 용도 검토 보류 | 11 | 8 | 19 |
| 구체 건물 형태 확정 | 0 | 0 | 0 |
| 기본 ring 구조 검사 통과 | 176 | 199 | 375 |
| ring 수 | 176 | 199 | 375 |
| 방향 규약과 다른 ring | 176 | 199 | 375 |
| 필지 ID 고유값(파일별) | 169 | 193 | 362 |
| 대장 ID 고유값(파일별) | 176 | 199 | 375 |
| 사용승인연도 결측 | 50 | 37 | 87 |
| 원본 multi_pair=true | 104 | 80 | 184 |

375개는 **결합된 레코드 수**이지 현장 실재 건물 수가 아니다. 두 파일에 공통 식별자가 있는지 별도로 확인했다(공통 필지 0, 공통 대장 0, 공통 공간 ID 0). 파일별 고유 필지 수는 실제 건물 수/전체 원본의 매칭 성공률이 아니다. 동일 필지 내 복수 건물은 가능하므로 PNU만으로 인스턴스 ID를 정하거나 중복 제거하지 않는다. multi_pair 플래그의 의미와 원천 양쪽 조인 후보는 배포자 설명/코드에 의존하고 오류로 일률 판정하지 않는다. KR-B에서는 match_via 자체가 누락되어 있어 최신 판본의 필드를 소급 부여하지 않는다.

### 2.1 등록 용도와 카탈로그

가상의 등록 용도 맥락 매핑은 이 연구의 작성 후보다. 단독주택/공동주택→facility.home, 업무시설→facility.office, 종교시설→facility.religious. 제1/2종근린생활시설, 교육연구시설, 노유자시설은 세부 기능을 충분히 확인하지 못해 보류. 등록 용도와 구체 물리 형태/현재 시설 운영은 별개. 단독주택이 모두 단독 건물, 공동주택이 모두 고층 아파트라는 결론 금지. 따라서 형태 자동 확정 및 운영/재고/권한 자동 생성은 0건.

356/375(94.9%)는 **이 표본에서 작성한 용도 맥락 교차표에 연결된 레코드 비중**이다. 실제 정답/현장 검수와 비교하지 않았으므로 정확도가 아니다. 주거 등록 용도가 집중된 표본이어서 상업/교육/다른 용도의 성능을 대표하지 않는다. 14개 미매핑 피복 분류 및 기존 카탈로그를 변경하지 않았다.

### 2.2 기하/결측

RFC 7946의 기본 구조를 참고해 Polygon/MultiPolygon, ring 길이 4 이상·첫끝 값 동일 및 유한한 좌표/위경도 범위만 확인했다. ring 방향/평면상의 부호 0을 별도 기록. 결과는 기하의 최소 구조 검사이며 자기교차·hole 위상/겹침·정확한 면적·CRS/실제 건물 외곽 일치 검증이 아니다. 원본 표기나 층·높이에서 실제 건물 안전/출입을 추정하지 않는다. 사용승인연도 87개 결측(23.2%); 지하층 0 및 연면적 0 같은 실제 값은 결측과 구분한다. height_m은 결합 산출물의 속성이며 실측값/정확한 층수로 간주하지 않는다.

## 3. 역사적 OSM 입력 검사 F

OSM-H에는 노드 71, way 22, relation 3개가 있으며 타입별 ID/노드 참조·relation 멤버 참조를 집계했다. 누락된 way-node 참조 108건, relation member 참조 36건. 오래된 작은 해외 fixture의 파일 수준 검사일 뿐 최신 한국 도로 데이터가 아니다.

| 항목 | 실제 파일 내 집계 |
| --- | ---: |
| highway 태그 way | 8 |
| 기존 role 교차표에 연결 | 8 |
| surface 태그 있음 | 0 |
| access 명시 | 1 |
| oneway 명시 | 1 |
| 2개 이상 highway way가 공유하는 노드 | 8 |
| building 태그 way | 9 |
| 기존 구체 형태 교차표 연결 | 1 |
| 형태 보류 | 8 |
| amenity/shop 태그 객체 | 4 |

노드 공유는 구조상 연결의 근거 후보이지 실제 통행/회전·법적 권한을 확정하지 않는다. tag 누락을 평탄/허용/양방향으로 변환하지 않는다. 실제 경로 또는 통행 가능 그래프 생성 0. 파일은 ODbL을 명시한다(© OpenStreetMap contributors). 사용자 지역이나 실제 시설의 개별 정보는 분석 결과에 포함하지 않는다.

## 4. 연구 결론과 다음 기술 게이트 H/V

- 실데이터 분류에서 형태·등록 용도·현재 운영을 분리하는 규칙은 더욱 필요하다. 시설의 실제 영업/권한 및 물품은 별도 가상 상태. 기존 56/57/58의 후보 유지.
- 식별자: 원본 namespace+객체 종류+ID+판본을 보존, 필지/주소·공간 ID/대장 ID 사이의 다중 관계를 지원할 후보. 실제 공간 조인 정확도와 양쪽 누락 검증 전 자동 통합 금지. 누락·충돌·조인 후보를 검토 큐로 보존.
- GeoJSON 구조 검사 후 실제 공간 엔진의 geometry validity/CRS/경계·공간 조인, 방향/모드별 명시 연결 검수 및 표본 원본과 수동 ground truth 비교가 필요. 자료 공급원의 이용 조건 및 저장/표시·ODbL/공공 원천별 의무 검토 후만 원본 보관·배포.
- 다음 실측은 동일한 일반 생활권의 실제 건물·OSM 도로/시설·피복/DEM 원본을 권리 확인 후 확보하고 원본 모집단·매핑/미확인·충돌/수동 검수 분모를 고정한다. 서로 다른 표본의 건물/도로를 하나의 지도처럼 합치지 않는다.
- 실제 비용/처리시간·공간 join 성능/사용자 관찰·기기/제품/저장 시험은 미실행. 실제 지도 기반 원정의 품질/제작량/R07·R12·R00 미완료. 기존 개발 동결 유지.

## 5. 재현 범위

16개 독립 단언 통과. 입력 파일을 적법하게 별도 취득한 경우 저장소 루트에서 `node docs/research-data/public-geodata-sample-audit.mjs <KR-A.json> <KR-B.json> <OSM-H.json>` 실행. 입력의 Git blob SHA-1 일치 여부를 Node 스크립트에서 추가 확인하도록 작성(이번 독립 함수에서는 실행하지 않음). 외부 파일의 주소/개별 ID/좌표를 출력/커밋하지 않는다. 파일 경로 인자는 외부 원본의 위치를 말하며 저장소에는 원본을 넣지 않는다. 제품 자동 테스트 수와 합산하지 않는다.

## 6. 근거

2026-12-01 확인. 신규 S312~315 4개 출처 및 기존 라이선스 S304 재확인(S316). 공개 문서/파일에 한정.

- **S312** — [urbantraverse/map3d-korea — 공개 건축HUB×VWorld 결합 파일](https://github.com/urbantraverse/map3d-korea/tree/6b82055b831847c22ef0f35bb23dbede78659a0b). README 및 고정 커밋의 두 실제 GeoJSON 파일을 읽음. README에 건축HUB와 VWorld LT_C_SPBD를 PNU 등으로 조인한다고 설명. 첫째 파일과 v2를 선택(읽기 가능한 크기); 원본 API/일시·조인 알고리즘/전체 모집단/실제 현장 검증 없음. 저장소의 코드·데이터 재배포 허락을 확정하지 않음.
- **S313** — [국토교통부 건축HUB 건축물대장정보 서비스](https://www.data.go.kr/data/15134735/openapi.do). 공식 메타데이터에서 REST JSON/XML, 표제부·층별개요 등 속성, 월간 갱신, 이용허락범위 제한 없음 표기(2026-07-10 수정)를 확인. API 키/실제 응답 미취득. 결합된 VWorld 데이터의 이용 조건을 별도로 확인해야 함.
- **S314** — [IETF RFC 7946 — The GeoJSON Format (2016-08)](https://www.rfc-editor.org/rfc/rfc7946.html). Polygon/MultiPolygon의 ring 구조·닫힘·위경도 순서·WGS84와 winding 규칙 참고. 전체 지리 위상 검사나 CRS 확인을 대신하지 않음.
- **S315** — [tyrasd/osmtogeojson — historical Overpass test data](https://github.com/tyrasd/osmtogeojson/blob/c97381a0c86c0a021641dd47d7bea01fb5514716/test-cli/data/map.json). 고정 커밋의 파일 본문 직접 읽고 JSON 파싱. 파일 자체의 Overpass API generator 및 2014-03-13T12:44:02Z OSM base timestamp와 ODbL 표시 확인. 한국 표본 아님. 실제 현재/전체 지역 완전성 및 원본 수집 질의 미검증. © OpenStreetMap contributors, ODbL 1.0.
- **S316** — [OpenStreetMap copyright](https://www.openstreetmap.org/copyright). 기존 S304의 원본 ODbL 및 출처표시 원칙 재사용. 제3자 코드 라이선스와 데이터 라이선스 별도.
