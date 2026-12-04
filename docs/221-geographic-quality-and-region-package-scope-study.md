# U228 — 실제 OSM 재현 결과, 선택적 Relation 검증 및 지역 패키지 범위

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
