# U144 — 실제 건물 표본의 native GIS 검증 및 지역 패키지 증거 게이트

2026-12-02 KST. 기준 main `a3786ee757ea93bb83bc092f3f8f6d1812df71a9`. [U138](120-canonical-world-interface-and-transition-contract.md), [U139](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [U142](124-building-source-conflation-and-region-gate-study.md), [U143](125-business-address-and-parcel-conflation-study.md). D01/D18/D24/D25/D26/U87/U21 유지. #9/#15/#17/#2. 제품/DB/기존 시험 변경 없음. 실제 영업·출입·안전·재고·위험·취약점 추정 없음.

## 1. 원천과 실행 범위

- [기존 VWorld 역사적 제3자 캐시](https://github.com/urbantraverse/map3d-korea/blob/6b82055b831847c22ef0f35bb23dbede78659a0b/pilots/daechang-dong/vworld_daechang.json), Git blob `55645f9c70228829c22010af6cea62b89eb723cf` metadata 확인. U142에서 원본 텍스트 Git blob 해시 독립 대조. 이번 connector 재독해에서 377개 MultiPolygon, 각각 1 polygon/1 ring, 폐합 377, 전체 3204 좌표점(폐합점 포함), 내부 중복 꼭짓점이 있는 ring 0, 최대 ring 53점. 원 좌표 AABB의 전수 비교 후보 473쌍(전체 가능한 쌍 70,876). 이 검사는 native GEOS 전체 유효성 검사가 아님.
- 로컬 DNS 5개 호스트 실패(raw.githubusercontent.com, api.github.com, download.geofabrik.de, api.openstreetmap.org, www.data.go.kr). 웹 raw 파일 열기·다운로드도 실패. 최신 원본 추가 취득 0. 공급원 전체 파일의 native 전달은 하지 못했다. 같은 고정 캐시의 deterministic 선택 19개(외접 사각형 후보 쌍의 정렬 인덱스 6개 균등 선택, 원본 순번 8개 균등 선택, 최대 꼭짓점 ring, 내부 중복 꼭짓점 ring의 합집합)만 원래 숫자 정밀도로 추출·전달, 208점. 전수/무작위 대표 표본이 아닌 연구 편의 표본.
- 추출 JSON ASCII 8225바이트의 전달 FNV-1a `f0c52b47` 송수신 일치. 로컬 저장 sample 파일은 끝 줄바꿈 포함 8226바이트, SHA-256 `f0b334589215232ef541de4a23f5d35a409151f58d08312cb9fae81c535656cb`. FNV는 비암호학적 전달 검사이며 공식 원천 인증 아님. 주소·좌표·ID·표본 원문을 저장소에 커밋하지 않는다.
- [원천 제공자 pipeline.py](https://github.com/urbantraverse/map3d-korea/blob/6b82055b831847c22ef0f35bb23dbede78659a0b/pipeline.py)의 VWorld 요청 `crs=EPSG:4326` 확인. 캐시의 공식 응답 CRS metadata 자체는 미보존. 연구 가정 EPSG:4326→EPSG:5179, `always_xy=True`. [pyproj Transformer](https://pyproj4.github.io/pyproj/stable/api/transformer.html) 및 [Shapely STRtree](https://shapely.readthedocs.io/en/stable/strtree.html) 참고. 원천 측량 정확도/현장 정답과 구분. Shapely 2.1.2/GEOS 3.13.1, pyproj 3.7.2/PROJ 9.5.1 설치 환경에서 native Python CLI 실제 실행.

## 2. Native 공간 검증 (19개 실제 도형)

[코드](../experiments/u144-gis-region-gate-lab.py) · [native 출력](../experiments/u144-gis-region-gate-results.json).

| 항목 | 결과 |
|---|---:|
| 지리 좌표 GEOS 유효성 | 19/19 |
| 투영·유효성·유한 양의 면적 | 19/19 |
| 격리 도형 | 0 |
| 원 좌표 AABB 후보 | 6 |
| 투영 좌표 STRtree 후보 | 6 |
| 투영 AABB 전수 비교 일치 | true |
| 실제 disjoint | 6 |
| equal/touch/positive area/other | 0 |
| 자체 representative point 내부 | 19 |
| 좌표 왕복 최대 절대 오차(degree) | 2.842170943040401e-14 |
| 실제 동일 물리 개체 확정 | 0 |

AABB 후보를 동일 도형·물리 개체·입점 시설로 해석하지 않는다. 좌표 왕복 수치 오차는 정확도 지표가 아님. 6쌍 disjoint 결과를 전체 473쌍으로 확대하지 않는다. 실제 시설 좌표/공간 정답이 없어 실제 시설 point-in-polygon 검증 0. 중복/교차/공유 경계/홀은 별도 합성 검증. 선택된 source schema는 단일 polygon·외곽 ring에 한정; 다중 polygon/홀 전체 원본 파서가 아님. 고정 캐시가 예상 schema와 다르면 거부. 동일 geometry도 ID 자동 병합하지 않는다.

## 3. U139 Compile 진입의 증거 게이트 (H/V)

연구용 gate는 실제 입력 evidence를 평가하고 차단 사유를 반환한다. L1은 OSM-only 후보, L2는 OSM/공간도형/건축대장/상가 원천 후보. 각 원천 승인된 기원, hash, 권리, 범위 전수성, 품질 검증, scope, snapshot_date를 요구. 일치 scope 및 명시 날짜 차이 정책 검수. 31일은 합성 실험 입력일 뿐 제품 허용 시간차 승인 아님. 완전한 합성 evidence도 further compile review eligible이지 제품 채택/RegionPackage 생성 아님. 실제 U142/U143 증거에서 L1 blocked(OSM missing), L2 blocked(18개 사유: OSM missing 및 각 원천의 불충분한 권리/출처·품질/범위/시점 등). RunBinding/초기 manifest/자산 생성 0. L1/L2 전수성·공간 정답·권리 해소 전 실제 지명/시설을 시나리오 실물로 승격하지 않는다.

공간 관계는 strict interior/boundary/multiple/outside 후보 분리. invalid geometry 격리, 자동 make_valid/nearest 선택/merge 금지. 원천별 typed ref 유지. 중복 도형·접촉/겹침은 별도 후보 관계. 동적 상태·유한 재고·이동·서비스는 지리 도형의 직접 속성이 아님.

## 4. 검증 및 재현 한계

합성 19/19 실제 native 검증: point 경계·홀·다중·외부, 교차/접촉, 중복 도형, invalid polygon 격리 및 비폐합/좌표 범위, L1/L2 eligibility와 원천/권리/범위/시차/미상 날짜 차단. 실제 19개 도형 결과와 합성 결과 구분. native 실행 두 번의 출력 byte-identical. 원본 그대로의 전체 `--source` 모드는 작성했으나 실행하지 못함. 원본 적법 취득 이후 다음 명령으로 해시 검증 및 전수 GEOS/PROJ 검사 가능:

```sh
python experiments/u144-gis-region-gate-lab.py --source /path/to/pinned-vworld-cache.json
```

제품 컴파일러·실제 GIS 엔진 전체 파서·실제 공간 결합·RunBinding/manifest·제품 테스트 구현 아님. 실험 코드의 local byte SHA-256 `5eb21ee6e17e6ef141d37e7f00af71683de659dc7f7e6dce4ea4010d89525e8b`, native 출력 SHA-256 `727fe6bcd321e8a75d37c31339c890994ee7eeed4c3eabedbd1a310fdeec444e`. 다음은 동일 생활권 OSM/공식 상가/건축 원천 취득, 전체 native 검사 및 실제 시설 좌표·공간 정답/권리 확인 이후 region package 검수. 더미 원천으로 실제 package/초기 배정을 생성하지 않는다. #9/#15/#17/#2, T01~10/CAT31/1119/U21 유지.
