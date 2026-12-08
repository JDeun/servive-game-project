# U228 — 실제 OSM 재현 결과, 선택적 Relation 검증 및 지역 패키지 범위

**현행 원천 선택:** [OSM 기본 원천 사용자 결정220 §9](220-geographic-release-architecture-and-source-reacquisition-study.md)와 [선행 게이트 v0.4](research-data/p2-data-rights-and-special-climate-gates-v0.4-2026-12-04.json)를 따른다. 아래 도입부와 §1~5는 U228 당시 기록이며, 옛 L1 원천 미승인·공식 자료 일괄 취득 조건을 현재 작업에 재적용하지 않는다. 실제 품질·패키지·배포 검수의 미완료는 별도로 유지한다.

2026-12-04 KST · U227 `2de0e4acc30dcedc196321177126d71e32544fd4` 기준. [구조화 계약](research-data/u228-geographic-quality-and-region-scope-v0.1-2026-12-04.json) · [비교 runner](../experiments/u228-geographic-quality-comparison.py) · [연구 CI](../.github/workflows/p2-u228-geographic-quality-comparison.yml). G06/P2-B/C/L1/L2/P3 blocked 및 D24~27/U21/P1 R6/P2-E 마지막 유지. 민간 일반 지리 품질의 구조적 집계 연구; 실제 시설/경로 안전, 위험/피해, 인구/재고, 공격/취약점 분석이나 게임 패키지 생성 아님.

## 1. U227 실제 native 결과 보존

[CI 47284326522](https://github.com/JDeun/servive-game-project/actions/runs/47284326522), job 144877246505의 `U227_AGGREGATE` 원문을 JSON에 기록했다. 날짜 고정 293269819 bytes, 기존 MD5/SHA256 일치, osmium1.16.0, 7 source pins/5 synthetic checks. 시제품 CI도 성공. 같은 소구역 complete_ways 결과 node947/way67/relation125, highway way34, building way3(폐합3), building relation2, 중복0/way node 참조 누락0/relation 구성원 참조 누락13728. 이는 누락된 **참조의 발생 횟수**이며 건물 13728개 누락이나 전체 원본 손상이라는 뜻이 아니다. 새 국내 공식 원본0/실제 RegionPackage0. 원시 데이터는 CI 임시 파일이므로 다시 사용할 수 있는 파일로 보존했다고 주장하지 않는다.

## 2. 구체 결함과 비교

- [Osmium extract](https://docs.osmcode.org/osmium/latest/osmium-extract.html): complete_ways는 way 참조를 보존하나 relation의 완전성을 보장하지 않음. smart의 types=multipolygon 선택은 필요한 면 geometry 후보를 보강할 수 있음. 경계에서 객체를 잘라내지 않음.
- [Osmium check-refs](https://docs.osmcode.org/osmium/latest/osmium-check-refs.html): way와 relation 참조 검사는 별도.
- [OSM multipolygon](https://wiki.openstreetmap.org/wiki/Relation:multipolygon): outer/inner ring과 구멍을 표현. 단순 폐합 또는 참조 존재만으로 유효 polygon/동일 개체가 되지 않음.

공식 HTML 2026-12-04 확인. U227 baseline의 실제 동일 bytes와 전체 집계를 다시 대조하고, 같은 PBF를 한 번 다운로드하여 complete_ways vs smart(types=multipolygon) 두 전략을 비교하도록 작성했다. 두 전략의 전체 객체 증가/참조 누락을 진단하되, **baseline에서 확인한 후보 ID만 동일 집합으로 비교**한다. smart가 더 확보한 구성원/태그를 지역의 새 시설·도로로 채택하지 않는다. 기존 baseline 자체도 완전한 경계 내 지물 집합으로 확정하지 않는다. multipolygon 이외 relation까지 모두 확장할 필요는 없음. 실제 제공 파일·추출 범위·시간 제한 및 64MiB XML guard 유지.

## 3. 품질 검사

도로 후보는 way node 참조의 충족만 검사한다. 교통 접근성·방향/모드·도로 교차 연결·실제 통행 권한이나 안전은 아직 확인하지 않음. 건물 후보는 Shapely 2.1.2로 폐합·유효·양의 평면 면적을 좁게 확인. split outer/inner ring은 명시된 way 멤버의 endpoint를 연결하되 분기/누락/중복/미지원 역할·구성·구멍/형상 충돌을 거부하며 자동 make_valid/병합 없음. way와 relation의 중복 표현 가능성은 후보 개수로만 기록. 좌표 기반 실제 면적·위치 정확도/현장 진실은 아님. 정적 source pin, 11개 합성 비교 및 실제 native 전략 비교 runner 작성; 이번 커밋 작성 시 새 CI 미확인. 좌표/개별 ID/속성/원시 도형은 외부 공개하지 않는다.

## 4. RegionPackage 최소 계층 후보

| 계층 | 진입 기준 |
|---|---|
| base_transport | typed node/way identity, complete node references, shared-node adjacency only; actual access, mode, direction and route safety separate |
| base_building | complete valid geometry with exact source ref, quarantine ambiguous/invalid; way and relation representation may overlap, no automatic physical building count |
| boundary_terrain | explicit supported bounds, version, CRS and broad terrain; historical ADM2 mismatch not admitted |
| facility_semantics | actual admitted official or OSM tags mapped to coarse fictional context, no inferred opening/access/stock/occupancy |
| simulation_overlay | fixed region and version, generated abstract zones, finite virtual sources/NPC state independently authored; no actual hazards or facility vulnerability |

L1은 OSM 기반 축소안일 뿐 승인되지 않았고, L2는 실제 선택된 공식 건물/상가/경계/지형 원본과 결합 권리 검수 필요. GIS건물통합정보의 속성이 충분한지 확인 전 HUB 요구 자동 제거 금지. 기존 U193 공식 원본0/ADM2 228 vs229 및 U227 권리 공백 유지. 추가 relation 비교에서 개선되어도 실제 package 권리·정답/coverage·사용자 승인 조건이 사라지지 않음. 지도에서 실제 재고·실내·NPC·재난 상태를 추론하지 않으며 작중 데이터는 독립적인 유한 생성 규칙으로 인수. 출처·판본·권리/가공 및 재배포 정책은 U227 그대로.

## 5. 후속

새 CI에서 실제 집계가 확보되면 기존 결과와 비교해 relevant building relation 개선/격리 여부를 기록한다. 추가 지도 정밀도 실험을 반복하지 말고 실제 공식 원본 확보 및 결합 이용권리, 명시적인 L1/L2 지원 범위 승인에 집중. 필요한 파일/권리 정보는 기존 U193 수신 계약 유지. G07 최소 환경/시나리오 및 P1 R6 별도. 제품·정본443·31/1119·P3 동결 유지.

## 6. OSM 채택 후 게임 입력의 최소 범위 — 2026-12-04

OSM 기본 원천 채택에 따라 실제 지리에서 필요한 입력과 작중에서 작성할 상태를 구분한다. 목적은 이동·잔류·물자 조사·지원 방문·거처 변경을 지탱하는 장소와 연결의 근거를 확인하는 것이다. 정확한 실내나 현실 재고가 없다는 이유로 지도 입력 전체를 불충분하다고 판정하지 않는다.

### 실제 지리와 작중 상태의 역할

| 게임에 필요한 역할 | OSM에서 확인할 최소 입력 | 독립적으로 작성·관리할 작중 상태 |
|---|---|---|
| 이동·우회·다른 장소 방문 | 장소 위치, 도로·보행 경로의 참조와 연결, 확인된 이동 관련 태그. 선 교차나 근접만으로 연결을 만들지 않음 | 현재의 폐쇄·장애·이동 비용·접근 조건 및 인물의 관측 |
| 거처·건물 장소 구분 | 위치와 있는 경우 유효한 외곽선, 확인된 넓은 건물 태그. 형상·세부 유형·물리 동일 개체는 구분 | 필요한 실내 구역, 거처 사용 가능 상태, 노출·휴식 조건 |
| 소매·지원 등 시설 조사 | POI의 위치·원천 참조와 확인된 넓은 기능 태그. 건물 소속이나 운영 상태를 자동 확정하지 않음 | 제공하는 서비스, 운영·배분 조건, 실제 NPC와 유한 물품·lot |
| 같은 회차의 장소 유지 | 원천 판본·추출 범위·좌표계·가공 이력과 typed 참조 | 기존 RunBinding, 진행 중 실제 상태와 개인별 지식 |

기존 §4의 지리 계층과 [첫 범위121 §1의 Bind·Allocate·Freeze](121-first-scenario-catalogue-scope-and-finite-manifest-study.md)를 재사용한다. 주거·소매·지역 지원·임시 지원·교통 맥락은 같은 문서 §2의 역할 비교 틀이며, 당시 장소 수나 초기 시제품 구성을 제품 전체 규격으로 고정하지 않는다.

### 건물·시설 정보가 부족할 때의 처리

**분류 미연결은 지도 누락과 다르다.** [역사적 OSM 감사123 §2](123-historical-korean-osm-topology-and-facility-audit.md)의 건물·시설 연결 비율은 기존 보수적 분류표에 대응한 비율이다. 일반 `building` 태그를 구체 형태로 바꾸지 않았다는 이유로 형상 자체가 없다고 판정하지 않는다. 세부 형태가 확인되지 않으면 미확인으로 유지한다.

시설 point에 유효한 건물 외곽선이나 소속 관계가 없어도 위치·태그가 확인된 POI 후보는 보존할 수 있다. 건물 소속·출입구·실내 연결은 미확인으로 남기고, 가장 가까운 건물이나 평면 포함 후보만으로 같은 시설이라고 확정하지 않는다. 지도에 태그가 없다는 사실도 현실 시설이 없다는 확정과 구분한다.

참조 누락·미지원 relation·유효하지 않은 형상은 해당 후보의 문제로 기록한다. 필요한 후보의 구체 결함만 확인하고, 모든 relation 완성이나 공식 건물 원본 일괄 취득으로 확대하지 않는다. 자동 형상 복구·근거 없는 중복 병합·새 물리 건물 수 확정은 하지 않는다.

실내 상호작용이 필요하면 기존 Bind 계약의 명시적인 창작 역할·구역과 연결한다. 이를 실제 건물 평면도를 복원한 결과로 표시하지 않는다. 시설 태그만으로 물품이나 사람을 생성하지 않으며, 재고·인물·서비스의 실제 배정과 소진은 기존 유한 원천과 작중 상태가 책임진다.

### 확인된 정보 공백과 시설 집계 보완

[기존 U228 reader](../experiments/u228-geographic-quality-comparison.py)는 XML의 node 태그를 읽지만 `nodes`에는 좌표만 보관했다. 기존 결과에는 시설 태그 값과 시설 역할 집계가 보존되지 않았다. 따라서 이전 도로·건물 구조 집계만으로 해당 구역에 시설 태그가 없거나 필요한 시설 역할이 충분하다고 결론 내릴 수 없다.

이 공백을 확인하기 위해 같은 날짜 고정 `south-korea-261201.osm.pbf`를 사용하여 기존 연구 bbox와 시청 주변 확장 연구 bbox 하나의 시설 역할 집계를 보완했다. 확장 범위는 WGS84의 `[west, south, east, north] = [126.972, 37.5615, 126.984, 37.5715]`다. 기존 범위의 성격은 [실제 취득135 §3](135-geodata-acquisition-and-region-input-readiness-study.md)을 따른다.

이 범위는 사용자 위치나 최종 지원 지역의 선택이 아니다. 시설 역할에 필요한 넓은 태그와 객체 종류를 확인하되, 추출에 따라 함께 들어온 부속 객체를 모두 영역 안의 새 장소로 세지 않는다. 태그 역할의 중복 가능성과 실제 물리 시설의 동일성도 별개로 남긴다.

새 실행 결과는 아래 §7에 기록했다. 이전 [실제 추출 결과223 §1](223-integrated-preproduction-exit-audit-and-decision-packet.md)은 당시 좁은 후보의 구조·형상 검증으로 보존하며, 이번 시설 집계와 구분한다. 어느 결과도 지역 전수성이나 실제 RegionPackage 완성을 뜻하지 않는다.

### 이번 확인의 한계와 다음 판단

모든 건물의 층별 평면도·문·창문·정확한 면적, 모든 사업체의 최신 운영 상태, 정밀 행정경계·실제 인구 수는 이번 역할 확인의 일괄 필수 입력이 아니다. 특정 생존 선택이 실제로 그 정보에 의존할 때만 관련 공백을 검토한다.

확인할 것은 같은 범위에서 필요한 장소 역할과 이동 연결을 구성할 근거가 있는지, 없는 부분은 지도 공백인지 작중 저작 항목인지다. OSM의 구체 부족분이 확인되어 보완이 필요한 경우에만 해당 원천을 검토하며, SGIS·공식 건물·상가·HUB·DEM 일괄 취득 조건을 되살리지 않는다.

새 연구 번호·승인 흐름·제품 범위 축소를 만들지 않는다. 기본 원천 선택은 이미 승인되었으며, 실제 품질·선정 패키지·배포 조건 검수와 기존 U21/P1 R6/P2-E 마지막/P3 보류는 유지한다. 이번 절은 게임 입력의 책임과 시설 태그 확인 범위에 한정한다.

## 7. 실제 시설 태그 집계와 게임 입력 판정 — 2026-12-04

[실제 결과 JSON](../experiments/u228-facility-input-audit-results.json) · [연구 CI 47350860752](https://github.com/JDeun/servive-game-project/actions/runs/47350860752), attempt2/job145103790334 · 실행 코드 `4a083a3b06b66c391c4a711eae5a4737910d0db8`. 데이터: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0; Geofabrik 배포 원본.

### 실행과 증거의 범위

이전 임시 원본·점 파일은 현재 경로에 없었고 로컬 HEAD 요청은 연결 시간 초과였다. 첫 CI 실행은 기존 11검사와 시설 보완 10검사에는 통과했으나, 취득 단계에서 curl exit7·0bytes로 실패했다. 동일 코드·원천을 한 차례 재시도하여 **293,269,819bytes 전체와 기존 MD5/SHA-256의 일치**를 확인했다. 실패 이력은 JSON의 attempt1에 보존한다.

성공한 attempt2는 기존 7개 원천 pin과 별도의 시설 분류표 blob을 대조하고, 기존 11검사·보완 10검사에 통과했다. 이전 baseline 집계가 그대로 재현되었고, 동일 원본을 한 번 내려받아 기존 추출 비교와 확장 시설 표본을 처리했다. osmium1.16.0, Shapely2.1.2 및 기존 형상 비교를 재사용했으며 새 추출 전략을 연구하지 않았다. 실행 코드의 [Prototype checks](https://github.com/JDeun/servive-game-project/actions/runs/47350860786)도 통과했다.

### 두 표본의 시설 입력 관측

아래 단위는 **시설 태그가 붙은 원천 객체**다. node/way/relation 표현은 같은 현실 시설을 가리킬 수도 있으므로 합산하거나 물리 시설 수로 읽지 않는다. 서로 겹치는 두 표본도 합산하지 않는다.

| 관측 집단 | 기존 소구역 | 확장 연구 구역 | 해석 |
|---|---:|---:|---|
| bbox 내부·경계의 시설 node 객체 | 8 | 1,855 | 시설 태그가 있는 점 객체 |
| 위 node의 태그 발생 수 | 8 | 1,856 | 확장 구역의 한 객체에 두 키 존재 |
| 위 node의 기존 분류 연결 역할 참조 | 4 | 1,395 | 기존 분류표에 대응한 태그 수; 정확도·전수성 아님 |
| 위 node의 미매핑 태그 발생 수 | 4 | 461 | 매핑 실패가 실제 시설 부재를 의미하지 않음 |
| bbox 내부 node를 참조하는 시설 way 후보 | 2 | 110 | 형상 전체 포함·완전 교차 검사 아님 |
| 위 way의 기존 분류 연결 역할 참조 | 0 | 17 | 건물·시설의 물리 동일성 검증과 별개 |
| 위치 미확인 시설 relation | 1 | 3 | 지역 내 장소 확정 집계에서 제외 |

확장 node의 매핑 객체는 1,395개, 미매핑 객체는 460개다. 태그 발생 수와 객체 수를 혼동하지 않는다. bbox 밖의 시설 node 1개를 제외했고, 시설 way 110개 중 `building` 동시 태그 57개는 같은 원천 객체의 표기 사실만 뜻한다. 실내 소속·출입구를 검증한 결과가 아니다.

| 기존 역할로 연결한 태그 | 확장 bbox 내부 node의 역할 참조 | 확장 way 후보의 역할 참조 |
|---|---:|---:|
| 식당 | 1,080 | 10 |
| 카페 | 160 | 2 |
| 편의점 | 58 | 0 |
| 슈퍼마켓 | 3 | 0 |
| 약국 | 21 | 0 |
| 의원 | 1 | 0 |
| 병원 | 2 | 0 |
| 의류점 | 62 | 1 |
| 서점 | 7 | 0 |
| 철물점 | 1 | 0 |
| 학교 | 0 | 4 |

표의 0은 해당 표본·표현·분류 규칙에서 연결된 참조가 없다는 뜻이다. 현실 부재나 폐업을 뜻하지 않는다. 위치 미확인 relation의 도서관·학교 태그는 표에 넣지 않았다. 미매핑 원문은 저장하지 않고 키별 빈 값·복합값·미매핑·비분류 형태의 건수만 남겼다. 새 카탈로그 항목이나 추측 매핑은 추가하지 않았다.

### 게임 입력에 대한 판정

1. **시설을 건물 외곽선에 먼저 연결해야만 사용할 수 있다는 전제는 필요하지 않다.** 이번 도시 표본의 점 태그에서 기존 10종 역할 후보를 확인했다. 위치·원천·확인된 유형을 보존한 장소 후보로 인수하고, 건물 소속과 실내는 별도 상태로 다룰 수 있다.
2. **이번 시설 역할 확인은 OSM 원본으로 수행했다.** 기존 도구의 태그 미보존과 분류표의 미연결을 OSM의 지리 누락으로 취급하지 않는다. 보완 자료는 실제 필요한 역할의 부족을 특정했을 때 검토한다.
3. **시설 역할과 현재 가용성은 다른 입력이다.** 약국 태그는 장소 후보를 제공한다. 약품 lot·인물·운영·배분 조건·소진은 기존 작중 manifest와 현재 상태에서 관리한다. 식당·편의점 등도 동일하다.

확장 구역의 도로·건물 형상, 장소 간 경로 연결, 실제 시설 중복, 현장 정답·전수성 및 전국 대표성은 이번 집계로 검증하지 않았다. 다음은 필요한 장소 후보를 해당 구역의 이동 연결과 기존 작중 역할·유한 배분 계약에 연결하는 검토다. 이미 관측한 시설 태그 객체·역할 참조 수를 얻기 위해 같은 원본 취득·추출 전략 비교를 반복하지 않는다.

원시 파일은 CI 임시 경로에서만 사용했으며 실제 RegionPackage는 여전히 0개다. 이번 결과는 확인한 태그와 역할 참조의 증거로 보존한다. 기본 OSM 선택은 유지하고, 최종 지원 지역·실제 패키지·배포 조건 완료나 제품 개발 착수로 확대하지 않는다.

## 8. 도로 구조·장소 접근·작중 이용의 분리 — 2026-12-04

시설 후보를 이동·물자 조사·지원 방문·거처 변경에 연결하려면 도로망 안의 연결, 장소까지의 마지막 접근, 도착 후 이용 조건을 나누어 확인해야 한다. 필요한 생존 목적지의 연결과 유한 상태 계약을 검토하며, 모든 POI 사이의 경로나 모든 출입구·실내를 재현하는 조건으로 확대하지 않는다.

### 기존 책임의 적용

| 책임 | 확인·작성할 최소 내용 | 자동으로 확정하지 않을 내용 |
|---|---|---|
| 기본 지도 | 도로 way의 연속 node와 실제 공유 node에 근거한 구조적 연결 | 평면 교차·근접·같은 좌표만으로 교량/지상·터널/지상·하천 양쪽 길을 연결하지 않음 |
| 이동 정의 | 필요한 이동 방식의 방향·명시 조건과 확인된 구조를 구분 | 도로 유형만으로 통행 허용을 확정하거나 전체 교통법규 재현을 선행 조건으로 만들지 않음 |
| 장소 접근 | POI의 위치·참조와 도로에서 장소까지 이어지는 근거를 별도로 확인 | 가장 가까운 선으로 자동 스냅하지 않으며, 접점 후보를 실제 출입구·실내 연결로 확정하지 않음 |
| 상태와 관측 | 구조·권한·물리 상태·서비스 운영·인물 관측을 기존 축으로 구분 | 지도 미확인을 작중 통행 불가나 개인의 관측 사실로 바꾸지 않음 |
| 작중 연결 저작 | 필요한 마지막 접근이나 실내 구역 연결을 명시적인 창작 연결로 기록 | 실제 지도에서 검증한 연결로 표시하거나 현실 도로망의 미확인 단절을 조용히 메우지 않음 |
| 회차와 유한 상태 | 지역·원천·기본 연결 판본을 고정하고 현재 상태·NPC·자산·lot를 별도 관리 | 장소 도달만으로 입장·서비스·물품 수령을 보장하거나 방문 시 재고·인물을 생성하지 않음 |

책임은 [도로·공간57 §1·2·4](57-road-terrain-and-environment-catalogue-study.md), [첫 범위121 §1](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [역할 배정127 §2](127-region-role-and-finite-capacity-manifest-study.md), [국지 기능171 §1·3](171-local-functional-profile-and-region-role-binding-study.md)를 재사용한다. 실제 한국 지리와 창작 상태의 구분 및 회차 고정은 [세계 구조146 §1·3·4](146-fixed-macro-world-and-procedural-survival-architecture.md)를 따른다.

### 미확인과 통행 불가의 구분

[기존 도로·경로 카탈로그](research-data/road-and-route-catalogue-candidates-2026-12-01.json)의 `structuralConnection`, `permission`, `physicalState`, `operatingService`, `observation`을 그대로 사용한다. 자료에서 구조 연결을 확인하지 못한 것, 작중 물리 상태가 통행 불가인 것, 인물이 상태를 아직 관측하지 못한 것은 서로 다른 문제다.

기존 L0 연구가 unknown/blocked를 확정 연결 탐색에서 제외한 것은 확인된 경로로 인수하지 않는 규칙이다. 자료 미확인을 게임 세계의 물리적 차단으로 바꾸지 않는다. 작중 연결 자체가 미작성이라면 그 미완성을 남기고, 이미 작성된 연결을 인물이 모르는 경우에는 기존 관측·지식 책임으로 다룬다.

마지막 접근을 추상적으로 저작할 수 있어도 그 연결은 현실 검증 결과가 아니다. 필요한 구간의 시작·끝과 작중 조건을 명시하고 원천 근거와 구분한다. 하천이나 입체 교차를 가로지르는 최근접 직선을 검증된 접근로처럼 만들지 않으며, 이를 피하기 위해 모든 문·계단·방을 추가 모델링하지도 않는다.

통상적인 마지막 접근은 [목적 중심 행동229 §2·3](229-survival-action-abstraction-scope-correction.md)의 원칙에 따라 목적지로 이동하는 행동에 포함하는 방향이다. 자료 연결의 책임을 구분한다고 플레이어에게 길 끝·현관·문마다 별도 조작이나 보편 시간 비용을 추가하지 않는다. 우회·포기·도구 사용처럼 실제 선택을 바꾸는 장애가 있을 때 기존 조건과 결과로 표현한다.

### 같은 추출물에서 확인한 구조와 접점

같은 확장 연구 bbox에서 공유 node 기반 도로 구조 graph를 확인했다. 기존 분류에 매핑된 시설 node가 도로 graph의 node와 같은 원천 ID를 갖는 직접 접점, 시설 way가 도로 node를 참조하는 접점 후보를 구분하여 살펴보았다. 이 확인은 이동 방식별 실제 통행이나 출입구 검증과 별개다.

시설 way가 여러 구조적 연결 성분의 node를 참조하더라도, 그 시설을 통과해 도로망이 이어진다고 간주하여 성분을 병합하지 않는다. 시설 외곽선이나 동일 객체의 태그는 통행 연결이 아니다. 직접 접점이 없는 시설 node도 장소 후보에서 지우지 않고 마지막 접근 미확인으로 남긴다.

- **full extract view:** 같은 추출물에 포함된 도로 node와 연결을 사용하여 구조를 확인한다. bbox 밖의 부속 node가 포함될 수 있다.
- **bbox 내부 node induced view:** 같은 graph에서 bbox 내부·경계 node와 그 사이의 기존 연결만 남겨 경계 제한의 영향을 구분한다. 새 연결을 만들지 않는다.

두 view는 동일 추출물의 경계 영향을 구분하는 것이며 새로운 추출 전략 비교가 아니다. 내부 view에서 성분이 나뉘어도 현실 길의 단절이나 통행 불가를 뜻하지 않는다. 반대로 전체 추출물의 연결이 있다고 해서 지원 구역 안에서만 이동할 수 있는 경로가 확인된 것도 아니다.

실제 구조·접점 확인 결과는 아래 §9에 기록했다. 시설 역할과 공유 node 구조를 확인한 것을 장소 접근·실제 통행·지역 충분성의 완료로 확대하지 않는다.

새 연구 번호·승인 흐름·지원 지역 결정·제품 구현은 추가하지 않는다. OSM 기본 원천 채택, 실제 한국 지리, D26 및 유한 상태 원칙을 유지하고, U21 제품 동결과 기존 P1 R6/P2-E 마지막/P3 보류도 유지한다.

## 9. 실제 도로 구조·시설 접점 집계와 최소 접근 책임 — 2026-12-04

[실제 결과 JSON](../experiments/u228-road-facility-connection-results.json) · [연구 CI 47355592561](https://github.com/JDeun/servive-game-project/actions/runs/47355592561), attempt1/job145119111452 · 실행 코드 `7410b1b8202219b3aa4e1d1904b47400b788745d`. 데이터: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0; Geofabrik 배포 원본. §7과 같은 날짜 고정 원본과 확장 연구 bbox를 사용했다.

### 실행과 기존 결과의 보존

이번 native 실행은 첫 시도에 성공했다. **293,269,819bytes와 기존 MD5/SHA-256이 일치**했고, 기존 11개 형상 검사·10개 시설 검사와 새 7개 구조 검사를 통과했다. 기존 7개 source pin과 시설 분류표 blob도 대조했다. 실행 코드의 [Prototype checks](https://github.com/JDeun/servive-game-project/actions/runs/47355592423)도 성공했다. 로컬에서는 같은 순수 구조 함수의 7개 fixture만 AST로 분리하여 실행했으며, 이를 로컬 native 원본 검사로 세지 않는다.

§7 성공 aggregate와 원본 크기·해시·baseline·형상 비교·두 범위의 시설 집계 및 확장 추출 객체를 대조하여 동일함을 확인했다. 확장 추출물은 node18,167/way2,819/relation419, 중복 ID0이다. 구조 검사는 이미 읽은 확장 DB에 추가했으며, 같은 성공 실행 안에서 추가 다운로드나 새 추출 전략을 만들지 않았다. §7의 이전 연결 실패 이력은 해당 결과 파일에 그대로 남긴다.

### 도로 구조와 경계 영향

`highway` 태그가 있는 way692개 중 `area=yes`인 58개를 제외한 **참조가 완전한 way634개**를 사용했다. 이것은 원천 way 객체 수이며 물리 도로634개라는 뜻이 아니다. 연속된 서로 다른 node ID 쌍으로 무방향 segment를 만들고, 공유 ID만 연결 근거로 사용했다. 평면 교차·같은 좌표·근접이나 시설 외곽선으로 새 edge를 만들지 않았다.

| 동일 추출물의 관측 범위 | 도로 node | 무방향 segment | 연결 성분 | 최대 성분 node | 고립 node |
|---|---:|---:|---:|---:|---:|
| 추출물 전체 구조 | 2,405 | 2,691 | 18 | 2,264 | 0 |
| bbox 내부·경계 node 유도 구조 | 1,918 | 2,187 | 23 | 1,791 | 5 |

경계 밖 node487개와 그 제거에 따른 segment504개가 내부 view에서 빠졌다. 전체 성분 하나가 내부에서 여러 성분으로 나뉘었다. 따라서 내부 성분23개나 고립 node5개를 실제 통행 차단 또는 지도 결함의 개수로 읽지 않는다. 전체 추출물의 연결도 지원 구역 안에서 완결되는 이동 경로나 실제 통행 가능성을 보장하지 않는다. 성분 순번은 이번 집계의 익명 진단 순번이며 지속적인 세계 ID가 아니다.

### 시설 후보와 마지막 접근

| 시설 관측 집단 | 원천 객체 | 기존 역할 참조 | 판정 |
|---|---:|---:|---|
| bbox 내부의 기존 분류 매핑 node | 1,395 | 1,395 | 이전 장소 후보와 역할 참조 유지 |
| 위 node 중 도로 node와 같은 ID인 직접 접점 | 0 | 0 | 엄격한 동일 ID 접점만 확인 |
| 위 node 중 직접 접점 미확인 | 1,395 | 1,395 | 마지막 접근 미확인; 후보를 삭제하지 않음 |
| 내부 도로 node를 공유하는 시설 way | 12 | 0 | 형상 접점 후보이며 출입구·통과 경로 아님 |
| 내부 형상 접점이 없는 시설 way | 98 | 17 | 이전 역할 참조 유지; 마지막 접근 미확인 |

시설 way 두 집단은 기존 후보110개를 나눈 것이다. 외부 도로 node만 접촉한 way1개는 위 98개의 부분집합이며 추가 시설로 더하지 않는다. 여러 내부 성분을 접촉하는 후보는 이번 실제 표본에서 0개였고, 검사 규칙은 그런 후보가 있어도 성분을 합치지 않는다. node와 way 표현은 물리 시설로 중복 제거되지 않았으므로 표를 합산하지 않는다. 위치 미확인 relation3개와 그 역할 참조2개도 지역 장소 확정 집계에 넣지 않았다.

**직접 접점0개는 시설1,395개가 도달 불가라는 결과가 아니다.** 시설 POI와 도로 node의 동일 ID만 확인했으며, 별도의 출입구·접근 경로·건물 소속 관계를 검사하지 않았다. node의 `entrance`/`barrier` 태그도 이번 reader에서 수집하지 않았으므로, OSM에 출입구가 없다는 결론은 낼 수 없다. [OSM entrance 정의](https://wiki.openstreetmap.org/wiki/Key:entrance) 역시 출입구 유형과 접근 권한·시설 유형을 구분한다.

선정 way의 `access`25개/`foot`32개/`oneway`150개는 태그가 존재하는 객체 수다. 값이나 이동 방식별 규칙을 해석하지 않았으므로 허용·금지·보행 가능 구간 수가 아니다. 출입구 미수집, 원천 연결 미확인, 작중 차단, 인물 미관측은 §8의 서로 다른 책임으로 유지한다.

### 게임에서 필요한 최소 처리

이번 결과로 남은 과제는 필요한 생존 목적지와 도로망 사이의 마지막 접근을 근거 있게 연결하는 것으로 좁혀졌다. 모든 장소에 상세 출입구·문·방을 만드는 조건으로 확대하지 않는다.

| 필요한 처리 | 기존 책임에 연결하는 방법 |
|---|---|
| 장소 후보 보존 | 위치·원천 참조·확인된 역할을 유지하고 마지막 접근의 확인 여부를 별도로 둠. 미확인을 현실 시설 부재나 게임상의 벽으로 바꾸지 않음 |
| 필요한 목적지의 접근 작성 | 지도에서 확인한 연결과 명시적으로 저작한 작중 연결을 구분하고 시작·끝·조건을 기록. 근접 자동 연결이나 시설 외곽선을 통한 도로 성분 병합으로 대체하지 않음 |
| 통상적인 도착 | 목적지로 이동하는 행동 안에 포함. 별도 현관·문 조작이나 보편적인 단계별 시간표를 추가하지 않음 |
| 선택을 바꾸는 장애 | 실제 작성된 우회·진입 제한·도구 필요 등만 기존 구조·권한·물리 상태와 관측으로 표현. 인물이 모르는 작성 상태와 아직 작성하지 않은 연결을 구분 |
| 도착 후 서비스·물자 | 운영·배분 조건과 실제 유한 NPC/lot 상태를 확인. 도착만으로 물자 수령을 보장하거나 방문 시 재고를 다시 생성하지 않음 |

구체 장소별 접근 연결이나 작중 재고를 이번에 작성한 것은 아니다. 위 최소 책임을 기존 목적·역할 배정 계약에 연결한 인수 기준은 후속 §10에 정리했다. 같은 시설 집계나 경계 효과를 얻기 위한 원본 취득을 반복하거나 모든 출입구 수집·전체 교통 규칙 재현·공식 원천 일괄 취득을 필수로 올리지 않는다.

원시 파일은 CI 임시 경로에서만 사용했다. 전체 확장 구역의 도로·건물 품질, 현장 정답·전수성·전국 대표성, 실제 통행·서비스 검증은 미완료이며 실제 RegionPackage0개다. OSM 기본 채택과 조건부 보완, D26/D27, 기존 기후·카탈로그 조건, G06/G07/P1 R6·P2-E 마지막/P3·U21은 유지한다.

## 10. 필요한 목적지의 최소 접근 인수 기준 — 2026-12-05

[구조화 검토표](research-data/u228-minimum-place-access-review-v0.1-2026-12-05.json) · 기준 코드 `387a3b62f99ddd59c9220041e2e77a38650caeb9`. §9의 실제 결과를 기존 장소·이동·역할 배정 책임에 연결한다. 새 원본 취득·GIS 실행·역할 배정 실험은 하지 않았다. 아래 기준은 설계 검토이며 새 제품 스키마·실행기·승인 단계가 아니다. 실제 장소별 접근 연결이나 재고도 아직 작성하지 않았다.

### 장소 후보, 작중 장소, 역할 충족을 구분한다

1. **원천 장소 후보의 보존:** 위치·원천 판본·typed 참조와 확인된 역할 태그를 유지한다. 마지막 접근·건물 소속이 미확인이어도 후보를 지우지 않는다. 후보 보존은 작중 장소 생성이나 이동 가능 판정이 아니다.
2. **작중 장소와 접근의 작성:** 필요한 목적에 대해 장소 identity, 도로 쪽 연결점과 목적지의 명시 관계, 필요한 이동 조건과 현재 상태의 책임을 작성한다. 원천에서 확인한 부분과 작중 저작을 구분한다. 닫혀 있거나 조건부로 접근하는 장소도 작성된 세계에 남을 수 있다.
3. **선정한 역할 요구의 충족:** 그 시나리오에서 요구한 정확한 시설 참조·역할 용량·필수/선택 조건과 필요한 시점·행동을 대조한다. 모든 장소가 시작부터 열려 있어야 한다는 보편 규칙을 만들지 않는다.

[U145 역할 배정127 §2](127-region-role-and-finite-capacity-manifest-study.md)의 `graph()`는 작성된 `access=allowed` 연결만 탐색하고 `bindRoles()`는 그 도달 집합에 있는 장소를 역할 후보로 사용한다. 이는 `synthetic=true`, L0 입력을 전제로 한 연구 함수다. §9의 실제 OSM 무방향 구조를 그대로 넣거나, 검사를 통과하려고 실제 자료를 가상 입력으로 표시하고 `allowed`로 바꾸지 않는다. 출처 구조와 실제 통행·작중 접근 조건은 계속 별개다.

필수 역할의 연결을 아직 작성하지 못한 것은 준비 단계의 미완성이다. 이를 플레이어가 발견해야 할 숨은 벽으로 만들지 않는다. 반대로 접근·장애가 작성됐지만 인물이 모르는 경우는 관측 문제이며, 그 장소를 작성 실패로 삭제하지 않는다. 명시된 필수 요구가 충족되지 않으면 해당 구성의 미지원으로 남기고 선택 역할 부족은 기록한다. 창작 대체를 사용한다면 기존 Bind 책임에서 명시하고 판본에 포함하며, 방문·재로딩 시 조용히 대체하거나 재추첨하지 않는다.

### 기존 책임에 연결할 최소 정보

아래 여섯 행은 새 DB 필드가 아니라 기존 입력과 책임을 연결하는 검토표다. [권위 계약120](120-canonical-world-interface-and-transition-contract.md)의 필드명도 구현 후보 지위를 유지한다.

| 확인 질문 | 최소 내용 | 재사용할 책임 |
|---|---|---|
| 어떤 장소인가 | 원천 판본·typed source ref와 작중 장소 identity, 선정 영역·연결 판본. 익명 component 순번을 영구 ID로 사용하지 않음 | Acquire/Compile/Bind/Freeze, RunBinding |
| 어떤 생존 목적에 쓰는가 | 기존 시설 참조와 역할 요구, 구조적 역할 용량, 해당 범위의 필수/선택 조건 | `places.refs`, `roles[].ref`, `roleSlots`, `roles[].required` |
| 어디에서 어떻게 접근하는가 | 명시된 도로 쪽 연결점과 목적지, 필요한 이동 방식·방향·조건, 원천 확인/작중 저작의 구분 | `connector`, graph, `structuralConnection`, 목적 행동 정의 |
| 현재 어떤 조건에서 이용하는가 | 권한·물리 상태·운영과 별도 기능 검수. 구조 역할 배정만으로 가용 상태를 만들지 않음 | `permission`, `physicalState`, `operatingService`, `functionalState` |
| 도착 뒤 무엇이 제공되는가 | 실제 서비스 조건과 유한 lot·원천·배분·소비. 도착과 인계를 구분 | Allocate, Lot, ResourceLedger |
| 인물에게 무엇이 알려져 있는가 | 실제 관측·전언·발행/수신 시점. 숨은 상태와 개인의 정보를 분리 | Knowledge, `observation`, `getView`, `submitIntent` |

근거는 [생성 단계121 §1](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [국지 기능 계약의 역할·기능](research-data/local-functional-profile-contract-v0.1-2026-12-03.json), [도로·경로 상태 축](research-data/road-and-route-catalogue-candidates-2026-12-01.json)을 재사용한다. `roleSlots`는 구조적 역할의 단위용량이며 사람 수·물자 수량·서비스 처리량이 아니다. 역할 배정 후의 기능은 기본적으로 `unresolved`이며, 명시 전제 후보가 있어도 실제 제공 완료가 아니다.

통상적 접근은 [목적 행동229 §2·3](229-survival-action-abstraction-scope-correction.md)에 따라 이동에 포함한다. 비용과 중단은 목적 행동 전체의 책임이며, 문마다 별도 시간을 추가하지 않는다. 그렇다고 아직 정하지 않은 시간을 0분·무료로 확정하거나 권한·장애를 자동 해결하지 않는다. 관측하지 않은 폐쇄나 잔량을 메뉴·경로 제안으로 미리 알려주지도 않는다.

### 기존 역할과 실제 태그의 정확한 대응

같은 생존 목적에 도움이 되는 시설도 카탈로그상 같은 참조는 아니다. U145의 매칭은 `kind+id`의 정확 일치이며, 아래는 기존 실험 역할과 §7·9의 관측을 대조한 것이다. 실제 역할 배정을 실행한 결과가 아니다.

| 기존 실험의 역할 요구 | 실제 표본의 대응 | 이번 판정 |
|---|---|---|
| U145 소매 `facility.convenience` | 매핑 node 역할 참조58개 | 정확한 유형 후보는 있으나 장소별 접근·용량·운영·재고는 미확인 |
| U186 일상 물자 `facility.grocery` | 현 crosswalk가 해당 참조를 만들지 않음 | 편의점58·슈퍼마켓3을 grocery로 자동 치환하지 않음. 실제 식료품점 부재 판정 아님 |
| U186 돌봄 `facility.clinic` | 매핑 node 역할 참조1개 | 약국21·병원2는 다른 참조. 의원 태그도 인력·운영·치료 효과를 보장하지 않음 |
| U186 시작 공간 `facility.home` | 이번 shop/amenity 역할 집계의 대상 밖 | 주거 충분성을 판정하지 않으며 모든 게임의 시작을 집으로 강제하지 않음 |
| U186 지역 지원 `facility.community` | 현 crosswalk의 정확 대응 대상 밖 | 학교·도서관을 community/shelter로 자동 치환하지 않음 |

이 표는 두 과거 실험의 서로 다른 역할 요구를 나란히 검토한 것이며 새 첫 지원 역할 목록이 아니다. 다른 기존 시설을 특정 생존 목적에 사용하려면 그 작중 역할 요구를 명시적으로 선정한다. 원천에서 확인한 유형을 덮어쓰거나 용량·서비스를 암묵적으로 추가하지 않는다. U186의 시작 공간 필수·나머지 선택도 해당 실험의 전제다.

### 도착 연결과 통과 경로를 구분한다

기존 `place.connector`는 명시된 graph node 하나를 참조한다. 장소가 두 도로에 가깝거나 시설 way가 두 성분에 닿는다는 이유로 건물을 통과하는 지름길을 만들지 않는다. 복수 접근이 작성되더라도 **그 장소에 도착하는 것과 그 장소를 통과해 반대편 도로로 나가는 것은 별도의 이동 의미**다. 통과가 필요하면 그 연결 근거와 작중 조건을 따로 작성한다. 이를 표현하기 위해 모든 문·방·계단을 모델링할 필요는 없다.

### 네 가지 문서 사례 — 미실행

다음은 기존 H/C/M/G/R 목적을 사용한 작성 사례다. 실제 지역의 장소 선택·접근 검증·서비스 실행이나 확률·시간·효과량 비교가 아니다.

| 사례 | 준비 단계에서 구분할 것 | 플레이에서 남길 의미 |
|---|---|---|
| C — 도로와 직접 접점이 없는 소매 POI | 원천 후보 유지. 필요 목적지의 마지막 접근을 명시 저작하기 전에는 이동 가능한 장소로 승격하지 않음 | 작성된 평범한 접근은 이동에 포함. 도착 후 물자 조사·인계는 실제 유한 상태에 따름 |
| H — 접근할 수 있으나 바로 머물 수 없는 주거 | 접근 관계와 점유·권한·휴식 기능을 분리. 주거 태그를 빈집이나 플레이어 집으로 바꾸지 않음 | 중요한 진입·점유 조건에 따라 머무르기·다른 장소 선택을 검토 |
| M/G — 안내를 듣고 지원 장소에 도착 | 접근과 실제 운영·배분 조건·남은 원천을 별도로 작성 | 방송·예약·도착·수령을 구분. 결과가 확정된 지급에 임의 실패 추첨을 추가하지 않음 |
| R — 오래된 접근 보고와 현재 장애 | 연결·장애는 작성됐으나 인물은 옛 보고만 알고 있다고 가정 | 알고 있는 정보로 이동·확인을 시도하고 현장 관측에 따라 우회·포기. 이미 쓴 시간·자원은 유지 |

지원 사례는 [기존 배급 검토232 §3·4](232-first-support-selection-and-ration-opportunity-review.md)를 따른다. 식품 서비스의 `context_only_function_deferred`, `candidate=null`, 비활성 처분을 유지하며 이번에 배급 기능을 채택한 것이 아니다. 장소·시설 역할이나 안내를 근거로 NPC·재고·과거 배분을 새로 만들지 않는다.

### 검수와 수렴

고정 입력11개와 JSON 포인터26개를 대조했다. 기존 역할·상태·권위 책임과 실제 집계의 정확 대응을 검토하고, 문서 사례4개는 모두 미실행으로 남겼다. §9의 28검사와 실제 원본 실행은 이전 증거이며 이번 사례의 실행 성공이나 실제 장소 인수로 합산하지 않는다. 실제 작중 접근 연결0·지역 패키지0, 새 카탈로그·제품 스키마·알고리즘·테스트·workflow0이다.

최소 접근 책임의 정리는 이 절에서 마친다. 후속은 이 기준을 사용한 선정 OSM 지리 입력의 구성과 실제 패키지 품질·권리 검수이며, 같은 원칙을 설명하기 위한 문·출입구의 미세 모델이나 반복 집계 실험을 늘리지 않는다. OSM 기본 채택·조건부 보완, 기존 기후·카탈로그 조건, D26/D27·G06/G07/P1 R6·P2-E 마지막/P3·U21을 유지한다.

## 11. 첫 통합 원천 객체 보존 확장과 취득 결과 (2026-12-07)

[첫 통합 작성 입력](research-data/first-integration-authored-inputs-v0.1-2026-12-07.json)의 `geographyAcquisition`에 기존 조사 범위의 실제 객체를 다시 취득하려는 실행 결과를 기록했다. 기존 U228은 집계만 출력하고 원본/개별 객체는 보존하지 않았다. 그 집계로 H/C/M/G/R의 source ID·좌표·마지막 접근을 만들 수 없어, [연구 커밋20536ca](https://github.com/JDeun/servive-game-project/commit/20536cabc1049fa1cf78fb7b0de718cc73f9f0c5)에 **명시 `--evidence-output` 옵션**과 stdlib helper를 추가했다.

기본 집계 함수17개와 기존 native 경로의 계산은 보존했다. 선택 모드만 고정 원본의 해시 확인 뒤 확장 bbox에서 typed ID/version·좌표·필요한 범주 태그·way node 순서·공유 source node를 JSON과 manifest로 보존한다. 이름/주소/연락처·편집자 식별값과 임의 자유문자 태그는 내보내지 않는다. 원본 PBF/XML은 임시이며 개별 객체 증거 보존은 별도로 표시한다. 이는 원래 aggregate-only 계약이 이미 보존/공개를 승인했다는 주장이 아닌 이번 연구의 명시 확장이다.

파생 지리 데이터에는 **© OpenStreetMap contributors / ODbL1.0**과 원천·추출 방법·코드 판본·해시를 함께 기록하도록 했다. [OSM 고지](https://www.openstreetmap.org/copyright), [ODbL1.0](https://opendatacommons.org/licenses/odbl/1-0/). 코드 전체 라이선스나 실제 제품 패키지 권리 인수는 변경하지 않는다. artifact의14일 보관은 영구 보존이 아니므로 성공 시 정확 파일과 manifest를 별도 검수/보존해야 한다.

| 실제 실행 | 관측 결과 |
|---|---|
| [U228 run47812044169](https://github.com/JDeun/servive-game-project/actions/runs/47812044169), attempt1·2 | 같은 커밋/동결 URL·293269819 bytes·MD5/SHA256 조건. 두 시도 모두 `download_exit=7`, `bytes=0`, `source_verified=false`, `exact_source_acquisition_blocked` |
| 기존 합성/원천 검수 | 각 시도에서 기본11·시설10·공유 노드 구조7 및 source pin7 통과 |
| 새 helper | 합성 assert15 및 집계 불일치 거부 확인. 실제 원천 처리 성공의 증거가 아님 |
| 원천/native/출력 | 원천 bytes·새 해시 검증·native 기존 집계 대조에 도달하지 못함. 객체 JSON/manifest·artifact 생성0 |
| [Prototype checks](https://github.com/JDeun/servive-game-project/actions/runs/47812044160) | 기존 npm/browser 검사가 성공. 지리 원천/제품 통합 성공으로 합산하지 않음 |

[Geofabrik 공식 목록](https://download.geofabrik.de/asia/south-korea/index.html)에는261201 판본이 표시됐으나 목록 조회는 해당 bytes 취득/해시 검증이 아니다. runner가 curl stderr를 별도 출력하지 않아 더 세부적인 연결 실패 원인·원천 내용 변화는 이번 로그로 확정하지 못한다. 같은 조건의 재시도1회 뒤 추가 반복을 멈췄다.

현재 실제 source object·H/C/M/G/R place/last access·region package는 여전히 미작성이다. 닫힘/거절 가능한 작중 장소와 데이터 준비 공백을 혼동하지 않는다. source node 공유·좌표 근접·평면 교차·건물 접촉은 통행권·출입·운영/재고·안전의 확인이 아니다. relation 위치 미확인, bbox 밖 dependency와 현지 후보의 구별, 기존 #9/#17/#15·U21 및 실제 품질/권리 게이트를 유지한다.

## 12. 고정 원천의 단일 HEAD 연결 진단 (2026-12-07)

앞선 PBF2회 실패의 stderr는 남아 있지 않아 [독립 진단 코드d4dd6f2](https://github.com/JDeun/servive-game-project/commit/d4dd6f243bdd0df20dfd5ce61f50f46218b4da53)를 추가했다. 기존 runner/workflow/원천 contract는 변경하지 않고 같은 고정 URL에 **HEAD1회·연결10초/전체30초·retry0·redirect 추적0**으로 실행했다. GET·대체 원천·네트워크/proxy/DNS/TLS 설정 변경은 없다. 원시 오류/헤더/환경/주소·인증정보는 출력하지 않고 닫힌 오류 유형과 숫자 metadata만 기록한다.

[실행47816784054](https://github.com/JDeun/servive-game-project/actions/runs/47816784054)는 진단 기록과 업로드가 성공했지만 연결 결과는 **`connection_failed`, curl7**이다. HTTP/CONNECT 응답0, 새 연결0, 본문 수신0, 전체0.716623초였다. lookup 단계 시간이 기록됐다는 사실만으로 외부 DNS나 경로의 정상 여부를 추정하지 않는다. 오류의 대상 분류는 고정 source host이며 추가 오류 유형·명시적 정책 거부 문구는 없다. 파일 존재/HTTP 거절·해시 변화·추출기 실패 또는 방화벽/허용목록 원인을 확정할 수 없다.

진단 helper의 CI 합성20개와 로컬 정적/모의23개가 통과했다. 고정22개 workflow의 trigger를 대조해 새 진단과 기존 Prototype만 실행됨을 확인했으며, [Prototype47816784034](https://github.com/JDeun/servive-game-project/actions/runs/47816784034)도 성공했다. 이는 원천 취득·지리 객체·제품 인수 성공이 아니다.

진단 artifact16057592423의 ZIP1357bytes는 GitHub digest와 일치했고 내부 JSON2130bytes를 로그와 대조했다. 정확 JSON은 [진단 결과](../experiments/u228-source-connectivity-diagnostic-result.json)로 보존했다(SHA256 `3f286a6698aa3a363b2c01cf73c744d870310bb95eb3b2077cfaea6dca3178fb`). 이것은 지리 원본이나 source object artifact가 아니다. 상세 관측/검증은 [자원·준비 입력](research-data/first-integration-resource-and-preparation-inputs-v0.1-2026-12-07.json)의 `geographyDiagnostic`에서 참조한다.

이번에는 전체 다운로드를 추가 실행하지 않았다. 같은 조건의 자동 재시도나 원천 판본 교체로 넘어가지 않으며 실제 원본 bytes/hash·H/C/M/G/R 장소/접근·region package는 미확보다. OSM 기본 원천 선정과 필요한 보완만 사용한다는 사용자 결정은 유지한다.

## 13. RC2 제한 bbox 원천 취득 확인 (2026-12-08)

[RC2](research-data/current-selected-static-design-package-v0.1-2026-12-08.json) geo.alternateAttempt. 기존 전국 PBF GET2/HEAD1 재시도 대신 동일 작업 bbox의 공식 OSM API map GET 1회를 시도했다. curl6, Could not resolve host: api.openstreetmap.org, bytes0/SHA256 null/실제 객체·패키지 없음. 이전 Geofabrik pin을 변경하지 않았으며 성공한 경우에도 새 snapshot 후보로 검수해야 한다. [OSM copyright](https://www.openstreetmap.org/copyright)·[OSMF 고지](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)·[파생 DB 지침](https://osmfoundation.org/wiki/Licence/Community_Guidelines/Produced_Work_-_Guideline)에 따라 지도 데이터와 가상 상태를 분리하고 지도/라이선스 고지 및 적용되는 파생 DB 제공 의무 검수. 실제 파일과 권리/경계/객체/관계 검수 미완. #9/G06/B01/02 blocked 유지.

## 14. 실제 원본 인계 경로

§13의 원본 URL은 이번 웹 조회에서도 파일 bytes를 취득하지 못했다. [공식 API](https://api.openstreetmap.org/api/0.6/map?bbox=126.972,37.5615,126.984,37.5715)에서 사용자 환경으로 저장한 원본 .osm XML 또는 승인된 적법 extract를 인계받아 원천 URL/취득 시점·bytes/hash·bbox 및 객체 ID/version/참조 완전성부터 확인한다. XML은 날짜 고정 Geofabrik PBF와 다른 원천 판본이므로 PBF hash/추출기 기록을 허위로 재사용하지 않는다. 기존 U228의 typed source, safe tag/geometry/topology 검사 재사용 및 누락 relation/경계 의존성 명시. 원본은 검수 전 공개 저장소에 자동 업로드하지 않고 실제 지리와 가상 인물/물자/권리를 분리. 실제 원본 취득0·B01/02/#9 blocked 유지. [OSM API bbox 규격](https://wiki.openstreetmap.org/wiki/API_v0.6#Retrieving_map_data_by_bounding_box:_GET_/api/0.6/map)은 모든 relation dependency나 bbox를 교차하지만 내부 node가 없는 way를 보장하지 않으므로 해당 범위는 검사 대상으로 남긴다.
