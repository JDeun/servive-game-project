# U192 — P2-B/C 지리 원천 선택·파일 취득 및 이용권리 검사

2026-12-03 KST · 기준 main `35b76ceafede99d71c33473d8c4ef9df460dcf13`. 사용자 지정 P2-A~E 선행, P3 보류. [U152 기존 취득135](135-geodata-acquisition-and-region-input-readiness-study.md), [P2 선행 기준174](174-p2-data-rights-and-special-climate-priority-gates.md). **민간 공간정보의 일반적인 입력 품질과 권리 연구. 실제 시설 취약점, 위험/공격 지도, 재난 피해·재고/인구 추론 또는 실제 경로 추천 없음.** 실제 지원 지역·게임 데이터셋 확정 아님.

## 1. 원천별 공식 조건

| 원천 | 공개 형식·이용 조건 | 검토 판정 |
|---|---|---|
| [GIS건물통합정보](https://www.data.go.kr/data/15083092/fileData.do) | SHP; KOGL Type 1; catalog alternate name 20260809; actual source date unresolved | retain primary candidate; actual geometry/archive CRS, schema and applicable notices required |
| [건축물대장 표제부](https://www.data.go.kr/data/15044720/fileData.do) | XLSX portal metadata; no restriction portal label; unverified | retain candidate; HUB specific access/terms and original PK/schema remain unresolved |
| [상가(상권)정보](https://www.data.go.kr/data/15083033/fileData.do) | CSV; no restriction portal label; metadata registered/modified 2026-10-30; actual file period unresolved | retain candidate; minimize business names and contacts; no actual inventory/people inferred |
| [SGIS 행정구역 통계 및 경계](https://www.data.go.kr/data/15129688/fileData.do) | CSV and SHP components advertised; no restriction portal label; 2024 stats, 2025 boundaries according to description; verify archive | preferred official administrative boundary candidate; suppression N/A is not zero; no household/business reidentification |
| [국토지리정보원 DEM](https://www.data.go.kr/data/15059920/fileData.do) | IMG; no restriction portal label; catalog 20240924; source tile epoch unresolved | preferred official elevation candidate; linked platform requires large-file transfer software; do not bypass; actual vertical datum/DTM or DSM required |
| [센서스 행정동경계](https://www.data.go.kr/data/15125055/fileData.do) | SHP; KOGL Type 4; catalog 20250120 | exclude from paid modified map data unless separate express permission; metadata only |

[공공누리 제1유형](https://www.kogl.or.kr/info/licenseType1.do)은 출처표시 하에 상업 이용과 변경 가능. [유형 안내](https://www.kogl.or.kr/info/licenseTypeEn.do)의 제4유형은 비상업/변경 금지이므로 유료 변경 지도의 입력으로 채택하지 않는다. SGIS는 2024년 통계와 2025년 경계의 설명, 인구·사업체의 비밀보호 N/A 처리 확인; N/A를 0으로 만들거나 실제 가구/업소 위치를 역추론하지 않는다. [지역별 토지피복 면적 집계](https://www.data.go.kr/data/15164500/fileData.do)는 KOGL1, 지역 환경 분류의 집계 참고 후보로만 유지(공간 도형 아님). 국토지리정보원 [DEM](https://www.data.go.kr/catalog/15059920/fileData.json)은 IMG 및 대용량 전송 S/W 안내; 원본 파일·권리 부속조건·표고 기준 미검수. 공개 메타데이터와 실제 허용 파일 다운로드를 구별한다. HUB 웹 약관의 경로별 권리 충돌은 U152 그대로 미해결.

## 2. 공개 대체 비교 자료 (채택 아님)

[geoBoundaries API](https://www.geoboundaries.org/api)와 현재 KOR ADM1/2 JSON 확인. snapshot `1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc`의 고정 다운로드 주소를 받았다. [프로젝트 이용조건](https://www.geoboundaries.org/)에서 출처별 라이선스 및 geoBoundaries 표기 요구 확인. ADM1의 Natural Earth [Public Domain 원천 조건](https://www.naturalearthdata.com/about/terms-of-use/) 확인. ADM2의 citypopulation 원천 조건 직접 열람은 실패, metadata의 CC BY3.0 표기만 확보. 최신 공식 경계로 대체 승인하지 않는다.

| 수준 | 원천 기준연도 | metadata 개수 | 이용 조건/용도 |
|---|---:|---:|---|
| [ADM1](https://www.geoboundaries.org/api/current/gbOpen/KOR/ADM1/) | 2021 | 17 | Public Domain; coarse comparison candidate only; not official 2025 boundary |
| [ADM2](https://www.geoboundaries.org/api/current/gbOpen/KOR/ADM2/) | 2020 | 229 | Creative Commons Attribution 3.0 License; research geometry comparison only; upstream terms unresolved; no substitution |

[Copernicus DEM AWS](https://registry.opendata.aws/copernicus-dem/)는 GLO90 public COG 2021 release. [공식 제품 설명](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)과 [GLO90-F 이용허락 PDF](https://dataspace.copernicus.eu/sites/default/files/media/files/2025-06/copernicus_contributing_mission_data_access_v2_cop_dem_licenses.pdf)의 19~21쪽(화면 포함) 확인. 복제·배포·가공·결합 권리의 조건과 원본/변형 출처 고지, 책임 제한 고지, 후원 오인 금지 및 후속 이용자 의무를 기록. 30m·10m의 조건으로 확대하지 않는다. 별도 동의 절차 진행 없음. DSM은 수목/건물 포함 표면으로 DTM과 다름. 실제 표고/시설/경사 위험에 대한 자료가 아님. 국내 DEM 원본 선택과 datum 및 정확도 검수 별도. 이번은 공개 object listing만 확인하도록 구성, raster 취득 아님.

## 3. 데이터 권리 및 실제 패키지 정책

[OSM 저작권](https://www.openstreetmap.org/copyright) / [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)의 정의·권리 조건. OSM 기반으로 편집한 DB와 독립 DB의 집합, Produced Work를 실제 배포 구조에서 구분한다. 같은 DB를 파일별로 나눈 것만으로 의무가 해소된다고 판정하지 않는다. 공개 사용/배포 시 적용되는 attribution, share-alike, DB 또는 변경분 제공 등 검토. 게임 코드 자체가 OSM 사용만으로 반드시 공개된다는 주장도 하지 않는다. 개별 KOGL/CC 및 제3자 권리를 concrete package에서 함께 검수하고, 출처/판본/가공 고지와 보존 정책 명시. 법률 자문/결합물 최종 승인 아님.

## 4. 실제 접근·도형 검사의 준비

[코드](../experiments/u192-geographic-source-admission-probe.py), [CI](../.github/workflows/p2-geographic-source-admission.yml), [원천/권리 계약](research-data/p2-geographic-source-admission-v0.1-2026-12-03.json). 공식 파일 5페이지의 직접 응답/해시/HTML의 명시 archive href와 다운로드 handler를 **관측만** 한다. 공개된 같은 origin 링크 개수는 실제 데이터셋 원본·권리 확인이 아니다. JS 실행, 폼 전송, 로그인 우회, 다운로드 주소 추측 금지. ADM1/ADM2는 실제 metadata가 확인한 ID/연도/개수/license/고정 URL과 일치할 때만 원본 GeoJSON을 수신하여 Shapely/GEOS 구조 유효성, polygon type/빈 도형/shapeID, 좌표 범위와 양의 면적 여부만 집계. 전체 국가의 coarse 경계 구조 확인이지 실제 시군구 정답, overlap/gap, 정밀 지리, 위험, 운영, 지형 추론 아님. geoBoundaries raw·좌표·지역별 수치·지도 공개 없음. GLO90 한 공개 타일 prefix의 object listing만(정확한 파일 key 추측 없이), 표고값 미취득. 최대 10회 요청, bounded bytes/time, 원문 저장소·로그·artifact 미공개. Python3.12 Shapely2.1.2 numpy2.2.6는 연구 CI 전용, 기존 제품 의존성 불변. **이번 커밋에서 hosted 결과는 미확인**.

## 5. 남은 선행 완료 조건

P2-B/C blocked: 공식 건물/대장/상가/행정경계/표고 원본 취득과 파일 조건, 동일 범위·시점·CRS·독립 identity 정답과 실제 combined database 권리 판정 미완료. U152 원본 OSM 취득 역사 및 실제 L1/L2 blocked 유지. coarse 대체 자료가 확보되어도 공식 파일 또는 사용자 승인 없이 범위를 줄이지 않는다. P2-A 실제 기상 원본, P2-D 상세 기후 설정 및 P2-E 모두 선행 조건, P3 보류. 제품 코드/외부 제품 의존성/브랜치/PR/이슈 없음. [장부 v0.31](research-data/p1-research-closure-register-v0.31-2026-12-03.json).

**U192 실제 결과:** [연구180](180-geographic-source-access-and-boundary-quality-results.md) · [집계](research-data/p2-geographic-source-admission-results-v0.1-2026-12-03.json). 5개 공식 page HTTP200/원본0, ADM1 17/17 valid, ADM2 metadata count 불일치 거절, DEM truncated listing만. L1/L2 및 결합 권리/실제 P2 선행 게이트 유지.
