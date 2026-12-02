# U107 — 실제 지리 기반 절차적 월드 생성: 문헌·오픈소스 선행 조사

2026-12-02 KST. 기준 커밋 `d11065fa3c2c0696d1ddc5adc546caa7ea43836c`. 사용자는 "조사부터 하자"라고 요청했다. 이번 산출물은 T05 선행 조사만이며 신규 실행 코드, 실험/데이터 설치·다운로드·DB 변경·제품 구현을 하지 않는다. #15 T05/T01/T03/T07/T10, #9 R07, #17 CAT00, #2 R00 연결. 싱글플레이·턴제·D26 회차 배경 고정, D24/D25/U87/U21 유지.

## 1. 기존 연구와 구분

[연구27](27-location-data-and-exploration-study.md), [연구58](58-geodata-acquisition-and-world-conversion-study.md), [연구59](59-public-geodata-sample-quality-study.md), [연구28](28-scenarios-events-and-long-term-world-study.md), [연구74](74-facility-vehicle-state-and-catalogue-binding-study.md), [연구84](84-npc-policy-and-run-region-binding-study.md), [연구87](87-integrated-npc-world-turn-study.md) 재사용. U107은 새 개념 정의나 과거 합성 검사 수의 합산이 아니다. 실제 지역에서 원천 데이터/지도 객체/가상 시설 역할·실물/시나리오의 초기 생성이 어떤 도구와 알고리즘으로 연결될지 조사한다. 실제 원천·권리/동일 지역 결합·그래프 품질 및 런타임 생성/저장·사람 검증은 남는다.

일반 procedural city generator가 거리와 건물을 전부 만드는 것과 다르다. 현실 지리의 위치·형상·명시 연결 및 판본을 정적 기반으로 두고, 가상의 시설 운영/공간/인물·물자/재난 상태를 작성/생성한다. 실재 건물 내부·주민·보유품·재난 피해나 안전성을 알 수 있는 것으로 취급하지 않는다. 실재 지리의 빈칸과 게임 상 부재를 구별한다. 지도 밖 이동/지역 규모는 미결정이며 D26을 전국 상시 실시간 시뮬레이션이나 행정구역 경계 고정으로 확대하지 않는다.

## 2. 출처 및 기술 후보 감사

기본 브랜치의 10개 저장소 메타데이터(언어/라이선스 식별/확인 SHA), 일부 고정 원문 및 공개 공식 문서를 조사했다. SHA는 확인 기준이지 안정 릴리스/채택 핀이 아니다. 메타데이터만 확인한 라이선스는 실제 배포 전 원문/전이 의존성·플랫폼 적합성을 검수한다. 새 라이브러리 설치나 성능 실험 없음.

| 후보 | 확인 커밋 | 라이선스 확인 범위 | 우선 역할 |
|---|---|---|---|
| [Osmium Tool](https://github.com/osmcode/osmium-tool/tree/b5dcfd55c28d67aa606dc5e614e4664c14e98e2a) | `b5dcfd55c` | GPL-3.0; LICENSE.txt 확인 | 지역 PBF 추출/참조 무결성; 개발용 독립 CLI 우선 |
| [GDAL](https://github.com/OSGeo/gdal/tree/3834e515ee4c61c5b160c08435119cab47ae4dfa) | `3834e515e` | 기본 MIT/X 계열; LICENSE.TXT 복합 구성요소 조건 | CRS/OSM 벡터→GeoPackage 등 전처리 우선 |
| [OSMnx](https://github.com/gboeing/osmnx/tree/af346c03401c3f6960ae84617061fa5108533183) | `af346c034` | MIT (저장소 메타데이터) | 독립 도로 그래프 기준/전처리 우선 |
| [H3 JS](https://github.com/uber/h3-js/tree/9c306d03c40b4e8dd5c38a0d482a7992f255923b) | `9c306d03c` | Apache-2.0 (메타데이터) | 계층적 chunk/지역 후보 |
| [Flatbush](https://github.com/mourner/flatbush/tree/4706916b4ce5b470fc23f1320117e5b07db36a99) | `4706916b4` | ISC (고정 package.json 확인) | 고정 지도 메모리 조회 우선 |
| [RBush](https://github.com/mourner/rbush/tree/e59712716a84dda2e31f9b471b32faa178d8056f) | `e59712716` | MIT (메타데이터/공개 LICENSE) | 동적 공간 객체가 필요할 때 비교 |
| [ngraph.path](https://github.com/anvaka/ngraph.path/tree/3dba5d04ace3317b487bee1f6e0e614ae57cd4f5) | `3dba5d04a` | MIT (메타데이터/README) | JS 이동 그래프 후보 |
| [seedrandom](https://github.com/davidbau/seedrandom/tree/4460ad325a0a15273a211e509f03ae0beb99511a) | `4460ad325` | MIT (README 라이선스) | 명시 시드/상태 저장 후보 |
| [PopulationSim](https://github.com/ActivitySim/populationsim/tree/64449c8a0c345d654a1f30fa4cd237abea67656f) | `64449c8a0` | BSD-3-Clause (LICENSE.txt 확인) | 집계 인구 합성 방법론 참고; 런타임 도입 후순위 |
| [Little City](https://github.com/yaoderek/littlecity.io/tree/3b2029e6a7f8a4a5ccaa5c98623becf3e674f595) | `3b2029e6a` | MIT (메타데이터) | 이전 U67의 표현/청크/형상 설계 참고 |

### 확인 기능과 제한
- **Osmium Tool:** 공식 extract 문서, 고정 라이선스. simple/complete_ways/smart의 참조 차이; 경계 교차 및 relation 누락을 별도 검수.
- **GDAL:** 공식 OSM driver 문서, 고정 LICENSE.TXT. 점/선/다각형/관계 및 osmconf 설정; 도로 연결 판정기 아님.
- **OSMnx:** 공식 문서와 고정 osmnx/simplification.py; 중간 노드 축약, 속성 경계·원본 링크 추적 옵션. retain_all/remove_rings 확인 필요.
- **H3 JS:** 공식 H3 region/traversal 문서. polygonToCells 중심점 포함 및 순서 비보장. 경계 정밀 포함/도로 접근 아님.
- **Flatbush:** 공식 README, package v4.9.0 확인. Packed Hilbert R-tree, ArrayBuffer, 변경 불가; 실제 성능 미검증.
- **RBush:** README 및 package 공개 본문; bbox 후보, 동적 삽입/삭제. 동적 객체 수가 작다면 Map/지역 인덱스 기준과 비교.
- **ngraph.path:** 공식 README oriented, blocked, distance/heuristic. 유효한 연결/비용/지식 투영은 애플리케이션 책임.
- **seedrandom:** 고정 README v3.0.5, state 복원. 자동 entropy/global Math.random 변경 제외; 키 인코딩/충돌/버전/호출순서 별도.
- **PopulationSim:** 공식 문서 0.5.1, 고정 README/LICENSE. 표본과 control totals 필요; 가상 인구 규모 제한 및 국내 권리/대표성 미확인.
- **Little City:** 이번 기본 브랜치 메타데이터만 확인. 실제 기능 근거는 U67 고정 b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4 코드 판독 재사용. 현판 전체 코드나 실행 미검증.
- [SQLite R*Tree 공식 문서](https://sqlite.org/rtree.html): 저장 DB와 bbox 검색을 결합할 후보. 기본 float32의 바깥 방향 반올림 때문에 후보가 늘 수 있고 contained-within 경계는 별도 검증. 정밀 geometry 판정은 별도. SQLite public-domain 코어와 실제 빌드의 R*Tree 지원 및 플랫폼 래퍼 조건 확인 필요.
- [CDDA ITEM_SPAWN](https://docs.cataclysmdda.org/JSON/ITEM_SPAWN.html), [OVERMAP](https://docs.cataclysmdda.org/JSON/OVERMAP.html), [MAPGEN](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/doc/JSON/MAPGEN.md): 공식 공개 문서의 조건부 배치·고정/가변 시설·재사용 loot group을 설계 참고. 현재 공개 문서는 이번에 SHA 미고정이며 이전 연구62 라이선스 검토(CC BY-SA 3.0, 개별 예외)를 재사용. 모든 원작 코드/자산/분포를 가져오거나 안전상 민감한 실제 시설 물자 위치를 추정하지 않는다. 참고문서에서 일부 최소 occurrence가 실행 중 보장되지 않고 별도 테스트가 필요하다고 설명하는 점은 필수 역할을 생성 결과에서 직접 검증해야 한다는 근거다.
- [Geofabrik 한국 추출](https://download.geofabrik.de/asia/south-korea/): 조사 페이지의 최신 PBF 약 280 MB, 이외 shp/gpkg 압축 배포 형태. 페이지의 가변 수치이며 원본 다운로드/파일 검증·실제 게임 지역 용량/비용 측정 아님.
- [OSM 저작권](https://www.openstreetmap.org/copyright) 및 [OSMF 출처표시](https://osmfoundation.org/wiki/Attribution_Guidelines): ODbL. 소프트웨어 라이선스와 원천/파생 데이터·표시물 라이선스는 별도. 상업 사용 금지로 오해하지 않되 배포 시 출처/공개 사용·파생 DB 조건 검토. 국가지리/건축물대장·상권/통계 등 다른 데이터는 개별 허용범위 확인 전 결합/배포 승인 아님. Osmium의 GPL은 개발용 별도 실행 도구 후보의 이유이며, 출력에 일괄 GPL 적용 또는 제품 배포 의무 면제를 주장하지 않는다.

## 3. 실제 지리 → 게임 월드

1. **Source snapshot:** 권리 확인된 PBF/공공 원천의 발행판본, 해시, 취득 시점, CRS/원천 ID 및 실제 공간 coverage를 고정. OSM 편집 API/표준 타일을 대량 오프라인 다운로드에 쓰지 않는다.
2. **Extract/normalize:** [osmium extract](https://docs.osmcode.org/osmium/latest/osmium-extract.html)의 complete_ways/smart 검토; complete_ways는 모든 relation 완전성 보장 아님. 작은 주변 buffer, 경계 관통/누락/유효 polygon/CRS·좌표 순서 검수. [GDAL OSM driver](https://gdal.org/en/stable/drivers/vector/osm.html)의 분류 및 osmconf를 카탈로그에 연결. 외부 도구는 전처리 후보로만 고려하고 게임 런타임에 Python/C++ 서비스 필수 아님.
3. **Identity/topology:** OSM node/way/relation의 유형+ID+판본 등 원천 연결; POI와 건물 포함/복수 시설을 구분. 단순 공간 겹침/최근접만으로 동일 시설 합병 금지. 교차점·육교/터널/층, 도로 방향/교통수단, 실제 태그/가상 접근 정책 분리. OSMnx [simplification](https://github.com/gboeing/osmnx/blob/af346c03401c3f6960ae84617061fa5108533183/osmnx/simplification.py)의 edge_attrs_differ/track_merged/remove_rings 및 retain_all을 대조해 재난 상태 변화에 중요한 연결·대체 경로·고립된 장소를 보존. 도로 형태가 연결이나 현실 통행 안전을 보증하지 않음.
4. **Spatial query:** [H3 지역 함수](https://h3geo.org/docs/api/regions/)와 [traversal](https://h3geo.org/docs/api/traversal/)는 coarse chunk/인접 범위. H3 셀 거리는 이동 그래프가 아니며 결과 순서/해상도에 의존한다. [Flatbush](https://github.com/mourner/flatbush/blob/4706916b4ce5b470fc23f1320117e5b07db36a99/README.md) 정적 geometry 조회와 SQLite R*Tree 디스크 조회를 같은 입력에서 비교하는 후보; 둘을 반드시 함께 도입할 이유 없음. RBush는 움직이는 공간 bbox가 많은 경우에만 비교. 인물/물품 소속은 이전 U102의 지역 ID 인덱스와 실제 자산 장부 유지. bbox 조회 후 필요시 geometry/실제 접근/관측 검사.
5. **Scenario compile:** 정적 장소/시설 후보에 연구28의 시나리오 역할 및 지역 프리셋을 바인딩한다. 필수 역할, 선택 역할, 호환 가능한 대체, 실제 후보 부재/정보 미확인/지원하지 않는 조합 구분. 불충족이면 사전 안내·정의된 대체/분기 또는 미지원 반환, 실제 병원이나 대피소라고 속여서 새로 생성하지 않는다. 선택지 변화에 필요한 경우에만 가상 내부 공간(기능 구역 및 출입 연결) 생성. WFC/완전 3D 실내·건물 생성기·도시 경제/농업 엔진은 기본 전제 아님.
6. **Finite initial state:** 가상의 운영·설치/실제 개체·소유/잔량/조건·인물/관계를 배치하고 전역 초기 예산/수용량/중복 ID/출처를 검수. 알려진 시설명에서 현실 재고/인물 수/개별 인물의 신원이나 가치관을 추정하지 않는다. D24 제외, D25 기능 추상화 유지.
7. **RunBinding:** region/snapshot/recipe/schema/catalogue/scenario/PRNG version 및 seed, 초기 manifest/digest를 고정. 작중 시간, 장소, 상태와 자산 이동은 변경 가능. 실제 GPS 이동·지역 활성화/비활성화·앱 재접속/지도 최신화가 초기 추첨을 재실행하지 않도록 한다. 기존 회차의 원천을 유지하기 어려우면 명시적 호환/실패 정책 연구. 지도 규모/초기 완전 생성 vs 지연 materialization 선택은 성능 비교 후 결정.

## 4. 유한 물자·인구 배치: 알고리즘 후보

CDDA 문서의 독립 선택 collection과 가중 단일 선택 distribution을 구분하는 데이터 작성법을 참고. 예: 가상 수납 공간에 양립 가능한 여러 종류의 물품은 독립 조건부 포함, 동일한 하나의 기능 슬롯의 여러 후보는 상호 배타 선택. 개별 선택 가중치와 절대 물량/한도를 혼용하지 않는다. 필요한 경우 무선택 후보 포함. 중첩 그룹의 순환 참조·계수 중복·용기 수용량 및 초과 정책 검사. 원작의 특정 아이템 분포/수치 복사 없음. 기능상 해당 시설이라도 영업·전원/재고가 반드시 있는 것은 아님.

H: 먼저 지역/시나리오에 선언한 유한 원천 예산, 시설/가구 단위 공간·소유 제약을 두고 조건부 그룹/수량 범위를 선택한 뒤 실제 개체 ID에 확정. 공간·상한 초과는 제한, 기록된 미배치 또는 사전 정의 대체로 처리. 시설별 독립 추첨만으로 전역 재고 상한이 보장되지 않음. 시드가 같아도 원천/규칙 판본이 다르면 같은 세계 보장 없음. 재진입/재탐색은 기존 실제 자산 조회, 외부 공급은 명시된 새로운 원천 이전 사건.

[PopulationSim 0.5.1 문서](https://activitysim.github.io/populationsim/)는 가구·개인 표본과 지역별 주변분포(control totals)에 맞추는 합성 인구 방법론. 국내 표본/집계의 권리·대표성·소규모 식별 위험을 확인하기 전 적용하지 않는다. 게임에는 전수 인구 복제/개인 주소 복원 불필요. 첫 범위는 도시/중소도시/농어촌 프로필별 작성된 가상 인물 수·가구 관계·시나리오 역할의 제한 생성, 인구 집계와 상세도/계산 예산 분리. 가상 인물 특성/가치/기술은 인구집단 특성으로 자동 결정하지 않는다. 완전한 교통수요 모델·인구 합성 도구 실행은 후순위.

## 5. 결정론적 생성 H 및 후속 검증 계획

- 단일 PRNG stream의 호출순서에 재진입/LOD/병렬 여부가 영향을 주는 문제. [seedrandom 3.0.5](https://github.com/davidbau/seedrandom/blob/4460ad325a0a15273a211e509f03ae0beb99511a/README.md)의 명시 seed/state 복원은 후보이며 호출 순서 독립성을 보장하지 않는다. 버전/정규화된 키 인코딩/안정 정렬, domain별 seed 파생(geometry/role/asset/NPC/event 분리, 실제 객체 ID·슬롯 및 생성 판본) 또는 별도 PRNG stream의 설계 검증. Math.random 전역 덮어쓰기/자동 entropy 사용 금지 후보. 키의 충돌/보존·이미 발생한 이벤트 난수와 생성 난수 분리. 암호 안전성 목적 아님.
- 처음에 전체 초기 manifest 또는 유한 lot/예약된 원천을 확정하는 방법과, 지연 로딩에서 그 manifest를 정확히 materialize하는 방법을 비교. 지연 로딩은 첫 발견 시 재고 재추첨이 아니다. 미로드 상태의 시간 경과/이전/손실도 권위 상태/사건에서 반영해야 한다.
- 후속 실험을 한 번에 통합하기 전에 다음 문헌/데이터 공백과 수용 기준을 확정한다.

| 검증 예정 | 성공 조건 | 현재 |
|---|---|---|
| 실제 원천 표본 취득/권리 | 동일 지역 판본·해시·라이선스/가공/배포 확인; 결측/충돌 표본 기록 | 미실행 |
| GIS/그래프 추출 | buffer/교차·고립·평행/단방향·경계/멀티폴리곤 유지, 원천 ID와 정확한 연결 | 미실행 |
| 공간 조회 | Flatbush/RBush 또는 SQLite 비교, 전수 대조/정밀 후처리, 메모리·시간 | 미실행 |
| 시설 역할 배치 | 다수 기능/중복/필수 역할 불충족, 명시 대체/미지원; 재고 상한 | 미실행 |
| 시드·자원 생성 | 동일 manifest+seed 결과 해시 일치, 입력 순서/지역 로딩 순서 변화, 다른 seed, 유한 예산과 소유/ID | 미실행 |
| 저장/회차 유지 | 소모/이동 후 재진입·저장/복원·GPS/지도 갱신에서 동일 상태, 종료 후 새 회차 | 미실행 |
| 대표 지역/제품 범위 | 도심/교외·중소도시/농어촌의 표본 선택 및 데이터 차이/콘텐츠 검수량, 기기 실행·사람 이해 | 미실행 |

## 6. 결론 및 다음

권고 H: Osmium/GDAL/OSMnx 개발용 전처리 검증을 우선하고, JS 런타임에서는 고정 지역 패키지, 기존 지역 인덱스·필요 시 Flatbush/SQLite R*Tree 중 적합한 조회, ngraph.path 후보, 시나리오 역할/유한 생성 및 seed 계약을 연구한다. H3는 다중 지역 분할이 실제로 필요한 경우 검증. CDDA/Little City/PopulationSim은 설계 참고이며 통합 엔진 도입 아님. T05를 완료 처리하지 않는다. 사용자의 조사 우선 요청에 따라 다음도 필요한 데이터 원천/시설 분류·실제 공간 범위·분포의 근거와 선행 알고리즘부터 조사하고, 실행 실험은 별도 단계로 구분한다. 전체 제품/권리/UX/실제 기기·T01~10/CAT00/R00 미완료와 D26/D24/D25/U87/U21 유지.

## U111 — 결정론적 초기 생성·지연 표현·회차 저장 선행 조사 (2026-12-02 KST)

[연구92](92-deterministic-world-generation-and-run-persistence-survey.md) · [장부](research-data/deterministic-world-generation-research-register-v0.1-2026-12-02.json). 고정 Core/contract/save 시험의 실제 본문과 10개 기술 문서·Random123/pure-rand의 고정 라이선스 확인. 순차 stream/안정 키/CBRNG, 전역 유한 배분의 순서 독립성, 고정 초기 manifest와 현재 장부·tombstone/LOD, 판본/정규화·checkpoint/SQLite/백업 후보 분리. 실제 실행/데이터 취득/외부 라이브러리 및 권리·성능·제품/저장 내구성 미검증, 기존 코드/DB 변경 없음. U107~111 T05 선행 조사 묶음 정리; T05 전체 완료·제품 승인 아님. 다음 기술 공백/중복 감사 및 검증 범위 선정. D26/D24/D25/U87/U21 유지.
