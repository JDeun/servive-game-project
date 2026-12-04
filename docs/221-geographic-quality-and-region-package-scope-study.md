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

### 같은 추출물에서 확인할 구조와 접점

같은 확장 연구 bbox에서 공유 node 기반 도로 구조 graph를 확인할 예정이다. 기존 분류에 매핑된 시설 node가 도로 graph의 node와 같은 원천 ID를 갖는 직접 접점, 시설 way가 도로 node를 참조하는 접점 후보를 구분하여 살펴본다. 이 확인은 이동 방식별 실제 통행이나 출입구 검증과 별개다.

시설 way가 여러 구조적 연결 성분의 node를 참조하더라도, 그 시설을 통과해 도로망이 이어진다고 간주하여 성분을 병합하지 않는다. 시설 외곽선이나 동일 객체의 태그는 통행 연결이 아니다. 직접 접점이 없는 시설 node도 장소 후보에서 지우지 않고 마지막 접근 미확인으로 남긴다.

- **full extract view:** 같은 추출물에 포함된 도로 node와 연결을 사용하여 구조를 확인한다. bbox 밖의 부속 node가 포함될 수 있다.
- **bbox 내부 node induced view:** 같은 graph에서 bbox 내부·경계 node와 그 사이의 기존 연결만 남겨 경계 제한의 영향을 구분한다. 새 연결을 만들지 않는다.

두 view는 동일 추출물의 경계 영향을 구분하는 것이며 새로운 추출 전략 비교가 아니다. 내부 view에서 성분이 나뉘어도 현실 길의 단절이나 통행 불가를 뜻하지 않는다. 반대로 전체 추출물의 연결이 있다고 해서 지원 구역 안에서만 이동할 수 있는 경로가 확인된 것도 아니다.

현재 이 구조·접점 확인의 새 실행 결과는 없다. 실제 결과는 후속 §9에 구분하여 기록하며, 시설 역할 집계의 성공을 도로 연결·장소 접근·지역 충분성의 완료로 확대하지 않는다.

새 연구 번호·승인 흐름·지원 지역 결정·제품 구현은 추가하지 않는다. OSM 기본 원천 채택, 실제 한국 지리, D26 및 유한 상태 원칙을 유지하고, U21 제품 동결과 기존 P1 R6/P2-E 마지막/P3 보류도 유지한다.
