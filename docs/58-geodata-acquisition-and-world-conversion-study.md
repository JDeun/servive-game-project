# U55 — 실제 지리 자료 취득과 가상 세계 변환 연구 v0.1

- 작성/확인 2026-12-01 KST. 기준 main `569b607b947864842f4cd9fe30651b1a0fdf8b19`. U54 후속.
- 연결: [27 지도/권리](27-location-data-and-exploration-study.md), [39 공간](39-pokemon-go-and-hybrid-spatial-play-study.md), [45 범위](45-first-scope-platform-and-production-study.md), [50 시설 분포](50-item-distribution-medical-and-supply-study.md), [56 건물/시설/차량](56-building-facility-and-vehicle-catalogue-study.md), [57 도로/지형](57-road-terrain-and-environment-catalogue-study.md).
- **상태: 실제 지역 지도 취득 미완료.** F 공개 자료/메타데이터 및 공개 표의 분류 열 확인, I 해석, H 매핑 후보, V 후속. 기존 U21 개발 동결 및 모든 제품/시험·카탈로그·저장 계약 유지. 실제 위치/주소/실내/재고·위험/취약점·대피/통제 회피를 추정하지 않는다.

## 1. 실제 취득과 실패 기록 (F)

| 경로 | 확인 범위 | 결과 |
| --- | --- | --- |
| 소규모 Overpass 조회 | 사용자 위치와 무관한 일반 도시 표본, 제한된 보통 도로/건물/피복 태그. 실행 환경의 한 번의 조회 | curl exit 6, HTTP 000, DNS 해석 실패. 0 bytes |
| 웹 직접 열기 | 소규모 건물 태그 요청 | URL 접근 실패 |
| 공개 국내 OSM 스냅샷 | S310의 2026-10-31 수집 메타데이터와 파일 목록/크기, 고정 커밋 | 실제 POI/그래프 파일 fetch_file 내용 비어 있음, raw fetch도 크기/형식 오류. 좌표·객체/연결 미검증 |
| 국내 공공 통계 | S308의 공개 표, 전국 2023 행과 세분류 41개 항목 이름 | 실제 표 스키마를 확인, 클래스 열만 전사/매핑 |
| 건물·DEM·피복 원본 | S307/S309의 제공 메타데이터 및 WMS 레이어 안내 | 원본 미취득 |
| 전국 OSM 추출 | S306 Geofabrik 제공 형식의 검색 발췌 | 실제 파일 미취득, 직접 재열람 실패 |

S310은 작성자가 POI 노드 9,601개, 그래프 노드 15,574개, 간선 18,820개라고 보고한다. 해당 데이터는 일부 태그의 노드 POI와 무방향 도로 그래프이며 보행 권한/횡단이 검증되지 않았다고 명시한다. 이 수치는 우리 측 직접 계산/실제 지도 품질·분류율이 아니다. 원본 파일 재현·체크섬 검증도 하지 못했다. 공개 보고는 표본 후보의 취득 가능성과 한계에 대한 근거만 된다. 실데이터를 합성 fixture로 대체한 뒤 실측으로 부르지 않는다.

## 2. 공급원과 권리 (F/H)

- OSM 원본/파생 데이터: ODbL 및 © OpenStreetMap contributors 출처표시, 공개 사용/배포에 따른 의무를 확인한다. 데이터와 렌더링 타일/SDK는 다른 이용 조건. 공개 편집 API/표준 타일 서버를 게임의 대규모 수집/오프라인 다운로드 백엔드로 쓰지 않는다. 소량 조회는 운영자 정책 안에서, 이후 허용된 추출 파일/자체 공급을 비교. 데이터 분리만으로 ODbL 의무가 없어지지 않으며 원본·파생 DB·제작물의 범위는 법률 검토.
- 국토교통부 SHP/WMS/WFS: 건물 외곽 및 건축물대장 속성 통합. 파일과 API의 허락 범위/승인·판본/부속 조건을 각각 확인해야 한다. 실제 실내 또는 현재 영업/거주/안전의 근거가 아님.
- 토지피복 WMS/파일과 통계 CSV는 서로 다른 산출물. 실제 공간 객체와 전국 집계의 차이를 보존. DEM은 지면 고도이며 도로의 실제 높이/구조를 대체하지 않음.
- 소상공인 상가(상권)정보 API([공공데이터포털](https://www.data.go.kr/data/15012005/openapi.do))는 시설 기능 교차검토의 후속 후보. 실제 API 승인/사업자·주소 정보·결합 권리 검토 필요. 현재 운영·재고 확인 자료로 사용하지 않음.

## 3. 변환 경계 (H)

1. AcquisitionManifest: sourceId, provider, 이용 조건/출처표시, 원본 버전/관측·수집 시각, 허용된 공간 범위/좌표계·해상도, 파일 형식, 해시와 검증/결측 기록. 실제 취득 전에는 값의 부재를 명시한다.
2. Raw/NormalizedGeo: 원본 객체·속성·형상과 참조를 보존. CRS/단위·축 순서, geometry 유형/유효성, 노드·way·relation/멤버 결손, 경계·중복·충돌/출처 구분. 좌표를 근거 없이 합치거나 지리·공간 참조 누락을 수정한 것으로 취급하지 않는다.
3. CatalogueCandidate: 건물 형태, 시설 용도, 도로 기능/노면, 피복 등 독립 축과 매핑 판본/원본 근거. 일반/지원되지 않는 태그·여러 근거의 충돌은 미확인/검토 큐. 동일 장소라도 개별 시설 또는 중복 표기인지 확인하기 전 합치지 않음. 실제 세계 사실을 가상 기능으로 곧장 확정하지 않는다.
4. AuthoredWorld: 허용된 가상 연결, 구역, 운영/서비스·권리·유한 물자·인물·사건을 별도 작성. 실제 재고/실내/통행 권한/안전은 원본 태그에서 생성하지 않는다. 관계 없는 지역·시설의 특성을 추정하지 않는다.
5. RunState/Observation: 회차 snapshot ID·catalogue version·scenario version과 시드, 시간/행동·상태 및 인물별 실제 관측. 새 원본이 나와도 기존 회차의 공간/재고/기록을 자동 변경하지 않는다. 원본 지리의 최신화와 작중 재난 변화는 서로 다른 사건.

가상 지도에 대해 topology를 확인할 때 원래의 명시 연결·방향·권한·mode와 현재 실제 작중 상태가 필요하다. 실제 원본 oneway/access는 그 범위와 예외가 있을 수 있으므로 이 초안에서 전체 통행을 추론하지 않는다. geometry 교차·근접·동일 셀을 연결로 취급하지 않는다. 실제 장소 내부나 출입 구조를 만들어 내지 않는다. 변환 결과의 공개 투영은 기존 27/39/44의 정보 비누출 규칙을 적용한다.

## 4. 매핑 후보 작성 및 확인

[교차표 JSON](research-data/geodata-crosswalk-candidates-2026-12-01.json)에는 실제 공식 표에서 읽은 분류 열 41개와 작성한 매핑 규칙, 실패 기록을 포함한다. 좌표, 실제 지물 ID/개별 건물·시설·도로 상세는 없다.

- 41개 피복 분류 열 중 27개는 기존 카탈로그의 17개 유형에 **대략적 맥락 후보**로 연결, 14개는 보류. 행/면적/객체의 분류 성공률이 아니다. 집계 표에서 면적을 계산하지 않았고 원시 피복 폴리곤의 매핑을 검증하지 않았다. 분류 열 외의 행 메타데이터/부가 집계는 제외.
- 예: 단독·공동주거시설→주거 피복 후보, 경지정리 여부가 다른 논→논 후보, 산림 유형→산림 후보, 하천/호소→내륙 수역 후보. 농경지/물의 존재만으로 식량·식수를 생성하지 않는다. 문화체육휴양시설, 목장양식장, 염전, 해변 등 현재 후보의 의미가 충분히 명확하지 않은 경우 원본 값을 보존하고 검토.
- OSM 태그 문서에 기초한 작성형 변환표: building=apartments→아파트형 후보, building=yes/residential→구체 형태 미확인, building=warehouse + building:use=residential→창고형과 주거 기능 후보 별도. shop=convenience는 시설 후보일 뿐 건물/영업/재고가 아님. 복수 사용 태그는 수용 가능한 다중 기능과 충돌을 실제 근거로 판별하기 전 검토 상태. highway/surface 별도, 미확인 표면 유지.
- [검증 기록](research-data/geodata-crosswalk-verification-2026-12-01.json)과 [코드](research-data/geodata-crosswalk-audit.mjs). 독립 JS에서 21개 단언 통과. 재현: `node docs/research-data/geodata-crosswalk-audit.mjs`. 실제 공개 표 분류 열 검사와 12개 **합성** 태그 레코드 및 4개 합성 연결 검사를 구분. 기존 카탈로그 참조/미확인·충돌/형태·용도·재고 및 운영 독립, 정렬 재현과 회차 스냅샷/관측 분리, 명시 연결/누락/방향 검증. 연결 1개만 허용(작성된 조건), 3개 보류. 실제 OSM 파서·CRS 변환/geometry clipping·multipolygon·topology·공간 조인·실제 그래프·제품/저장·사람 시험은 아님.

## 5. 다음 실측의 합격 기준 (V)

L0~L3 및 R00의 기존 게이트 유지. 이번에는 실제 지도 표본 취득과 매핑률/품질 측정에 실패했으므로 L0 전체 통과 또는 데이터 공급원 확정으로 보지 않는다.

| 검증 | 필요한 관측/기록 |
| --- | --- |
| 원본 취득 | 권리 확인된 작은 일반 생활권의 원본 파일/응답, 판본·취득 시각·해시, CRS/누락/범위. 원본은 권리/보안 검토 후 별도 보관 |
| 객체 매핑 | 종류별 총수/유효/미확인/충돌/보류 및 수동 검수 표본의 분모. 출처 사이의 시간 차이·기하/분류 불일치; 동일 객체의 중복 여부 |
| 연결 품질 | 명시 연결/방향 및 허용 조건, 경계 잘림·참조 누락/교차/모드 오류, 실제 공간 조인. 현실의 이동 안전성 인증 아님 |
| 가상화 | 같은 지리 snapshot의 다른 가상 재난/재고, 누락/권리·공개 정책, 실제 관측 및 저장 재현·출처표시 |
| 비용/사람 | 변환 및 검수 시간·용량/성능, 합성 지도와 실제 기반 지도에서 동일한 가상 원정 비교 및 이해·재시도 관찰. 참가자 0명 |

실제 원본 없이 정량 매핑률/데이터 정확도·비용/시스템 완료율을 보고하지 않는다. 167개 아이템, 건물18/시설54/구역17, 차량38 및 기존 도로/지형 카탈로그는 미변경. 전국 제작·GPS/실기기·제품 테스트·실제 사람 관찰 미실행. R07/R12/R00과 개발 동결 유지.

## 6. 근거와 확인 범위

2026-12-01 확인. 신규 색인 8개 묶음(기존 자료 재확인 포함). 실제 자료 취득의 성공 여부는 1절/JSON에 기록했다.

- **S304** — [OpenStreetMap copyright and OSMF attribution guidelines](https://www.openstreetmap.org/copyright). ODbL 및 기여자 출처표시. [Attribution Guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)와 [Legal FAQ](https://osmfoundation.org/wiki/Licence/Licence_and_Legal_FAQ)의 파생/공개 사용 관련 안내를 확인. 별도 데이터 분리가 모든 라이선스 의무를 없애지 않음.
- **S305** — [OSMF API / Tile usage policy 및 Overpass 안내](https://operations.osmfoundation.org/policies/api/). 편집 API는 읽기 전용 프로젝트용이 아님. [Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/)의 표준 타일 사전다운로드/오프라인 금지와 [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API)의 소규모 조회/운영자 정책을 확인. 실제 API 응답 취득 실패.
- **S306** — [Geofabrik, South Korea extract](https://download.geofabrik.de/asia/south-korea/). 검색 결과에서 PBF·SHP·GPKG 등 다운로드 형식 확인. 직접 페이지 재열람 cache miss. 전국 파일 미취득·용량/다운로드 시각을 고정된 사양으로 사용하지 않음.
- **S307** — [국토교통부 GIS건물통합정보](https://www.data.go.kr/catalog/15083092/fileData.json). 공공데이터포털 실제 메타데이터의 SHP, 공공누리 제1유형 및 수정일 확인. [WMS/WFS API](https://www.data.go.kr/data/15123970/openapi.do)는 별도 이용 조건/승인 항목을 제공. 실제 건물 객체/파일/API 응답 미취득, 제공처 약관/공간정보 관련 제한 별도 검토.
- **S308** — [기후에너지환경부 국가 토지피복 통계 (2024-12-31 표기)](https://www.data.go.kr/data/15163128/fileData.do). 공식 공개 페이지의 CSV 표 미리보기와 전국 2023년 면적/비율 행, 41개 분류 열 명칭, 공공누리 제1유형 확인. 분류 열만 수기 전사/매핑. 실제 면적 합산·지형 경계·지역 정확도 계산 없음. [토지피복 WMS 레이어 안내](https://aid.mcee.go.kr/api/land.do) 재확인.
- **S309** — [국토지리정보원 DEM 메타데이터](https://www.data.go.kr/catalog/15059920/fileData.json). 기존 S302의 공개 메타데이터 재확인. IMG 제공·이용허락범위 제한 없음 표기 및 플랫폼 다운로드 안내. 실제 파일/기준면/해상도·이용 조건 전체 검증 없음.
- **S310** — [DongsooJung/smart-city-gis 공개 스냅샷 메타데이터](https://github.com/DongsooJung/smart-city-gis/blob/74545e210644b35a3eb2fa246898ca3f1d127bf0/data/actual/metadata.json). 고정 커밋의 2026-10-31 수집 메타데이터 실제 읽음. 저자가 보고한 9601 POI 노드/15574 그래프 노드/18820 간선과 무방향·선택된 도로 및 접근/교차 미검증의 한계. 원본 POI/그래프는 크기 제한으로 읽지 못함. 실제 지도/검증 수로 계상하지 않음. OSM 기여자 ODbL 표기 확인; 코드 MIT와 별도.
- **S311** — [OpenStreetMap Wiki Elements / building / building:use](https://wiki.openstreetmap.org/wiki/Element). 노드/way/relation과 태그, [building](https://wiki.openstreetmap.org/wiki/Key:building)·[building:use](https://wiki.openstreetmap.org/wiki/Key:building:use)의 형태/현재 용도 차이. 기존 S157/S158/S298 등 재사용; 공식/커뮤니티 태그 문서로 실제 국내 매핑 정확도를 입증하지 않음.

## U56 후속 — 공개 표본 읽기 성공, 통합 지도는 미완료

[연구 59](59-public-geodata-sample-quality-study.md). 국내 공개 결합 건축물 375개 레코드(등록 용도 맥락 356, 검토 19) 및 비한국 역사적 OSM 71/22/3개 node/way/relation 본문 읽기·집계. 독립 16개 단언. 직접 API/동일 지역 원본·실제 정확도/위상·제품/사람 미검증. U55의 원본 미취득 및 합성 검증 기록은 당시 사실로 보존. 제3자 파일 본문 취득을 원본 API 직접 수집이나 실제 통합 지도 검증으로 바꾸지 않는다.

## U103 / D26 — 회차 시작 지역의 유지 (2026-12-02 KST)

사용자는 시작 시 확정한 배경 지역을 생존 성공·게임오버 등 회차 종료까지 유지하도록 지정했다. [연구84](84-npc-policy-and-run-region-binding-study.md)의 RunBinding H와 RunState를 구별한다. 현실 GPS 이동/지도 갱신/권한 변화/재접속은 새 월드·재고·NPC 생성을 일으키지 않는다. 작중 이동·시설 변화·소진·시계·관측은 진행. 새 회차는 새 지역 선택 가능. 정확한 경계/작중 이주·인접 패키지 확장, 지도 권리·위치정보 삭제/저장 호환은 미정. GPS 조회/수집, 실제 GIS·제품 구현 없음. #9/#15/#2 및 U21 유지.

## U107 — 절차적 월드 생성 선행 조사 (2026-12-02 KST)

[연구88](88-procedural-world-generation-open-source-survey.md). 사용자 조사 우선 요청에 따라 10개 OSS 저장소의 확인 커밋/라이선스 범위, 공식 문서·일부 원문 및 기존 U67/CDDA 연구 참조. 전처리 GIS/도로 위상·정적/동적 공간 인덱스·시나리오 역할·유한 가상 인물/실물 및 seed/RunBinding의 후보와 후속 검증 항목을 분리. 실제 원천 취득/권리·그래프 품질·실행·성능·제품/CI 검증 없음. 신규 코드/DB/의존성 변경 없음. T05·#9·CAT/R00 미완료, D26/D24/D25/U87/U21 유지.

## U108 — 국내 공간 데이터 공급 경로 및 권리 조사 (2026-12-02 KST)

[연구89](89-korean-geodata-source-and-integration-survey.md) · [감사 장부](research-data/korean-geodata-source-audit-v0.1-2026-12-02.json). 12개 공급 경로의 공식 설명/권리·확인 수준과 키·CRS·시점 결합 공백을 기록했다. GIS건물통합/VWorld 실제 파일 약관 및 WMS/WFS 접근 미확인, 건축HUB PK 변경 안내, 주소정보 제공 신청/권리, SGIS 비공개 수치/경계 및 KOSIS 허용 집계 통계, ODbL 및 측량성과 반출의 개별 검토. 실제 다운로드/실험/코드/DB/제품 변경 없음. U109 공간 범위·분할·이동 그래프 선행 조사 예정. T05/R07/CAT00/R00 및 D26/D24/D25/U87/U21 유지.
