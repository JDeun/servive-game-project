# U109 — 위치 기반 게임의 지도·GPS 방식과 고정 회차 공간 범위 조사

2026-12-02 KST. 기준 `1c1766dbf75e202b7dc0d74bbdadb6aee470e094`. 사용자: "계속하자. 근데 지도와 gps를 사용하는 포켓몬고 등은 어떻게 해?" [연구39](39-pokemon-go-and-hybrid-spatial-play-study.md), [27](27-location-data-and-exploration-study.md), [57](57-road-terrain-and-environment-catalogue-study.md), [88](88-procedural-world-generation-open-source-survey.md), [89](89-korean-geodata-source-and-integration-survey.md)의 후속 문헌 조사. #9 R07, #15 T05/T07 및 #2 R00 연결. 싱글플레이·턴제, D26 시작 배경 지역 고정, D24/D25/U87/U21 유지. 실제 게임 실행·패킷 분석·GPS/개인 위치 조회·지도 취득·라이브러리 설치·구현/실험 없음.

## 1. 위치 기반 게임의 공개 근거와 한계

| 사례 | 확인된 사실 | 우리 게임과의 관계 |
|---|---|---|
| [Pokémon GO, Map View](https://scopelyexplore.helpshift.com/hc/en/5-pokemon-go/faq/1084-what-is-the-map-view/) | 현재 현실 위치의 아바타, 주변 포켓몬·스톱·체육관 및 상호작용 범위 표시 | GPS/표시/가상 기능의 구분 참고. 우리 본편은 현실 위치 추종하지 않음 |
| [Pokémon GO, GPS troubleshooting](https://scopelyexplore.helpshift.com/hc/en/5-pokemon-go/faq/1326-gps-troubleshooting-guide/) | 고층 건물 주변 측위 오차·기기 센서와 인터넷 상태의 영향 | 위치는 시작 후보이며 정확도/측정시각·사용자 확인 필요. 실제 건물/층/실내를 자동 확정하지 않음 |
| [Pokémon GO Map contribution](https://niantic.helpshift.com/hc/en/6-pokemon-go/faq/41-contributing-to-the-pokemon-go-map-1694119494/?f=how-do-i-delete-my-pokemon-go-account&p=web&s=account-sign-in) | Scopely Explore Wayfarer의 제출·공동체 평가·승인, 모든 승인 Wayspot이 해당 게임의 스톱/체육관이 되지는 않음 | 기본 지리와 게임용 POI 선별/역할 배치가 다름. Wayfarer DB 재사용권이나 자체 크라우드소싱 필요성은 입증하지 않음 |
| [Download All Assets](https://niantic.helpshift.com/hc/en/6-pokemon-go/faq/3589-download-all-assets/) | 게임 리소스 일괄 다운로드로 이동 중 모바일 데이터 사용 감소 | 게임 리소스와 지역 지도·서버 상태의 구분. Pokémon GO 전체가 오프라인이라는 근거 아님 |
| [Infection Free Zone, Steam](https://store.steampowered.com/app/1465460/Infection_Free_Zone/) | 실제 OSM 기반 도시/마을 선택 후 지도 다운로드 및 가상 생존 플레이 | 지역 선택·패키지 및 가상 건물 기능의 직접적 참고. 실제 GPS 이동 강제 없음에 가까운 제품 방향; 오프라인 완주/내부 지도 엔진·현재 배포 권리까지 검증한 것은 아님 |

한국판 2017-01-24 출시 당시 개발사는 공개적으로 접근 가능한 복수 지도 자료를 이용했다고 설명했지만 내부 공급 계약/알고리즘을 밝히지 않았다. [ZDNet Korea 2017-01-25](https://zdnet.co.kr/view/?no=20170125102221)는 출시판 공지의 OSM 기여자 표기를 확인해 보도했다. [연합뉴스 2017-01-24](https://en.yna.co.kr/view/AEN20170124002951320) 및 [Korea JoongAng Daily 2017-01-24](https://www.koreajoongangdaily.com/business/pokemon-go-debuts-in-korea-six-months-late/11801597)도 공개 지도 이용 설명을 보도. 지도 반출 불허가 서비스 지연의 직접 원인이라고 단정하지 않는다. 이 자료는 한국 출시 당시의 OSM 사용 근거이며 2026년 현재 전 세계/한국의 유일 공급자, 내부 타일/셀 규격, 서버 구조나 업데이트 주기 확정 근거가 아니다. S2/특정 셀별 POI 할당 수와 비공식 커뮤니티 규칙은 이 조사에서 확정하지 않는다.

[IFZ 개발자 답변 2023-06-05](https://steamcommunity.com/app/1465460/discussions/0/3839928078018638384/)의 당시 계획은 상세 2×2 km/원정 약 20×20 km. [2024-10-29 개발자 답변](https://steamcommunity.com/app/1465460/discussions/0/4691154959837734987/)은 3×3 상세 맵 및 약 38개 원정 칸, [2025-02-20 스레드 개발자 답변](https://steamcommunity.com/app/1465460/discussions/0/592889669725777531/)은 상세 맵 밖 원정 타일 접근을 설명했다. 3×3은 타일/구역 수로 표현된 것이며 3×3 km라고 환산하지 않는다. 해당 답변들은 작성 당시 설명이며 2026-12-02 최신 게임의 정확한 면적/제한을 검증한 것은 아니다. 상세 활동 지역과 외곽 원정의 계층 구분을 참고하되 원작의 정착·생산 관리 전체를 도입하지 않는다.

## 2. GPS·지도·POI·시계의 분리

| 계층 | H 후보 | 가드 |
|---|---|---|
| 실제 위치 입력 | 시작 시 앱 사용 중 위치 1회 요청 또는 수동 지도 선택. 측정시각·수평 정확도와 거친 지역 후보 확인 | GPS 거부/실패/PC에서도 시작 가능. 백그라운드 상시 추적 불필요, 실제 주소/동선 수집 최소화 |
| 지역 패키지 | 권리 검토된 정적 OSM 기반 지리 및 필요시 허용 국내 자료. 동일 버전·coverage 및 ID, 로컬 캐시/다운로드 | 실제 재고·주민·영업/피해 추정 금지. 업데이트는 새 회차용 후보 |
| 게임용 시설 | 기존 카탈로그 분류/역할, 가상 보완은 명시 | POI와 실제 건물의 일대일 대응 가정 금지 |
| RunBinding | 시작 지역, 고정 영역/지도 판본, recipe/catalogue/scenario/seed, 초기 manifest | 현실 GPS 이동·재접속·LOD/지도 줌으로 세계 재바인딩/재추첨 금지 |
| RunState | 게임 안 위치·시간·이동/재고·NPC와 인물별 관측 | 작중 이동 비용과 사건 처리. 실제 이동으로 턴/피로/재고·게임 지식 자동 변경 금지 |
| 지도 표시 | 시각화/탐색의 안개, 권위 상태에서 관측 가능한 projection | 표시 데이터와 실제 이동 그래프·자산/상태를 분리. 현실에서 아는 지리와 가상 재난 관측 구분 |

D26은 시작 배경 유지 규칙이며 고정 지도 경계를 행정구역으로 선택했다는 뜻이 아니다. 시작 시 정한 전체 패키지 내부의 작중 이동·이주와 LOD 이동은 허용 후보. 외곽 경로/지역은 처음 manifest에 포함하거나 출구의 명시 종료/미지원 정책을 검토. 활성 회차의 새로운 현실 위치에 맞춰 지역을 변경하거나 외부 자료를 조용히 추가하지 않는다. 권한 철회 시 기존 기록 처리 및 개인정보 삭제와 회차 호환 정책은 별도 검증. U35/D20의 선택적 생활권 지식은 별도 연구: 실제 방문 이력이 자동 접근 가능하다고 가정하지 않고, 명시적 입력 및 시작 시점의 초기 지리 지식에 한정하는 후보; 도중 현실 방문 보상/강제 없음. 완전 오프라인은 지도뿐 아니라 글꼴/스타일/그래프/게임 규칙·저장도 패키지에 있어야 가능하며 실제 제품 검증 전 보장하지 않는다.

## 3. 오픈소스 렌더링·지역 패키지 후보

- **[MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js/tree/34c36daf1fbf56a8c2237c87e909eb810679c756)** — BSD-3-Clause 계열: LICENSE.txt 원문 3조건 확인. WebGL 벡터 지도 표시와 게임 UI overlay; GL JS addProtocol 예제. 한계: 렌더링 데이터는 권위 그래프/실물·상태가 아님. WebView/모바일 오프라인 성능 미검증.
- **[PMTiles JS](https://github.com/protomaps/PMTiles/tree/7f60940615abeb7f8ea0a655732b220cfa352c26)** — js/package.json의 BSD-3-Clause, version 4.5.0 표기 확인. 읽기 전용 Z/X/Y 타일 아카이브, 원격 Range 또는 구현별 로컬 파일. 한계: JS/Native의 로컬 파일 접근은 플랫폼별 검증 필요. 실제 원본 지도 권리와 별개; 동적 상태 저장 금지.
- **[Planetiler](https://github.com/onthegomap/planetiler/tree/c814b07fd1d19d1fe967390eaf784c7d76d8852f)** — Apache-2.0 LICENSE 원문 확인; 번들 런타임/의존성 및 profile 별도. 개발 단계 OSM PBF 등→MVT/MLT, MBTiles/PMTiles 생성. 한계: 렌더링 단순화·클리핑은 경로 위상과 실제 개체 식별의 권위 원천이 아님. Java 개발 도구를 게임 런타임에 포함할 필요 없음.

[MapLibre GL JS 소개](https://maplibre.org/maplibre-gl-js/docs/) 및 [PMTiles addProtocol 예제](https://maplibre.org/maplibre-gl-js/docs/examples/pmtiles-source-and-protocol/), [PMTiles v3 개념](https://docs.protomaps.com/pmtiles/), [MapLibre Android PMTiles](https://maplibre.org/maplibre-native/android/examples/data/PMTiles/), [Planetiler README](https://github.com/onthegomap/planetiler/blob/main/README.md) 확인. PMTiles는 읽기 전용 아카이브로 변경 시 재작성, 원격은 HTTP Range 요청 기반; Android 문서는 file://도 지원하는 예제를 보여주지만 PMTiles 자체의 offline-pack 다운로드/캐시는 지원하지 않는다고 명시. 앱의 파일 취득·검증·저장·배포 경로는 별도. 이 세 프로젝트의 확인 SHA/라이선스 범위는 감사용이며 최종 릴리스/의존성/모바일 지원을 승인하지 않는다.

H: OSM 추출/전처리 → (1) 정적 지도 렌더링용 지역 타일, (2) 원천 ID·geometry·연결을 보존한 별도 권위 그래프/시설 패키지 → local RunBinding/RunState. 작은 영역은 단순 GeoJSON 렌더러도 비교하고, 확대·축소/용량/속도가 실제 문제일 때 PMTiles/MapLibre를 검증한다. 타일에서 확대/축소에 따라 잘리거나 단순화된 지물을 직접 실제 자산으로 변환하지 않는다.

[OSMF 표준 타일 정책](https://operations.osmfoundation.org/policies/tiles/)은 공용 서버 대량 다운로드·오프라인 사전 저장 금지. 허용된 원본 추출에서 직접 타일 생성 또는 오프라인 허용 공급자를 사용. ODbL/출처·파생 DB 및 국내 측량성과/개별 원천 조건은 U108 미확정 그대로. 포켓몬 GO의 OSM 활용은 다른 원천을 사용·반출할 권리의 증거가 아님. [Google Maps Gaming Services](https://developers.google.com/maps/deprecations#google-maps-platform-gaming-services-october-18-2021---december-31-2022)는 2022-12-31 종료; 오래된 게임 전용 SDK 튜토리얼을 신규 후보로 삼지 않는다. [Niantic Spatial migration FAQ](https://nianticspatial.com/en/faq/scaniverse-lightship-migration)는 2026-02-28 Lightship.dev/GSB 종료 및 Scaniverse 사이트 이관을 설명하고 게임과 별도 제품이라고 명시. 기존 Lightship/Wayfarer 자원을 가져올 수 있다는 가정 금지. AR/VPS는 필요 없음. 자체 패키지 후보는 상용 지도 호출료/전용 실시간 서버 의존을 줄일 수 있으나 데이터 갱신/배포/저장/제작 비용 0 보장 아님.

## 4. 지역 규모: 조사 후보, 최종 선택 아님

| 영역 후보 | 장점 | 제한 |
|---|---|---|
| 시작 중심 원형/정사각형 | 지역 간 동일 면적 비교 및 패키징 쉬움 | 강/산/해안·행정경계에 잘리거나 시설 부족 |
| 행정구역 | 익숙한 지역명·통계 연결 | 면적과 밀도 격차, 경계와 플레이 동선 불일치 |
| 초기 그래프 이동시간 범위(isochrone) | 실제 그래프 연결/모드·행동 비용에 근접 | 단절/데이터 누락 영향, 경로·모드·초기 상태 의존 |

권고 H: 초기 생성에서 중심과 후보 외곽을 정한 뒤, 명시된 연결 및 시나리오 필수 역할/유효한 대체 후보로 coverage 검수. 고정 영역 자체와 실제 작중 도달 가능 범위를 구별. 후속 재난으로 길이 막히거나 이동 수단 변경되어도 전체 package 경계는 재계산하지 않는다. 원본 추출의 경계 buffer와 실제 플레이 허용 범위도 구별한다. 2×2, 5×5, 10×10 km 정사각형은 비교용 가상 범위 후보. 도시/농어촌에서 동일 면적에 다른 건물·연결·선택지가 발생할 수 있으므로 건물/시설·그래프 노드/이동시간 분포, 고립/필수 역할, 실제 개체/저장·CPU/메모리/조작량으로 선정. 작은 상세 범위와 이미 확정된 외곽의 성긴 처리 조합 비교. 실제 지도 파일/밀도 미취득이므로 특정 면적·NPC 수·지도 MB 확정 없음.

[H3 4.x 공식 통계표](https://h3geo.org/docs/core-library/restable/)의 세계 평균 육각형 면적을 사용한 이론적 면적 비율(반올림). 실제 polygonToCells 수나 파일 크기/메모리 측정이 아니다. 경계·위치별 셀 면적 및 pentagon 차이 있음.

| 가상 정사각형 | 면적 km² | H3 res8 | res9 | res10 |
|---|---:|---:|---:|---:|
| 2×2 km | 4 | 5 | 38 | 266 |
| 5×5 km | 25 | 34 | 237 | 1661 |
| 10×10 km | 100 | 136 | 949 | 6646 |
 
res8 평균 0.737327598 km², res9 0.105332513 km², res10 0.015047502 km². res8~9 지역 인덱스/청크·LOD 후보, res9~10 탐색 지식 후보(기존 27/08), 실제 공간 세분화는 게임 객체/연결·측위 불확실성 기반. 단일 H3 해상도를 모든 역할에 강제하지 않는다. 화면 타일 Z/X/Y, H3 인덱스, 고정 패키지 경계, 권위 장소/이동 그래프는 다른 계층. H3 인접/거리로 실제 도로 연결·통행·생존 비용을 확정하지 않는다.

## 5. 작중 이동 그래프의 책임

U107의 Osmium/OSMnx/GDAL 전처리 및 ngraph.path 후보, U57의 명시된 연결/방향/모드/권리·현재 상태/관측을 재사용. 장소/출입·연결 ID 보존, 강·고가/터널 등 평면상 교차와 실제 연결 구분. 보행/차량 등의 이동 비용·이동 중 상태·가상 사건/차단으로 경로 재계획. 실제 도로의 허용/안전 또는 대피·현장 이동 안내로 사용하지 않는다. 실제 엔진에서 계획은 인물별 알려진 연결과 조건, 실행은 권위 상태의 재확인/부분 시간·비용 및 관측 결과. 비공개 원거리 상태가 경로 후보를 통해 누출되지 않도록 한다.

## 6. 다음 검증 및 남은 조사

후속 검증은 아직 미실행: 도심/외곽/농어촌 대표 표본의 동일 영역 비교, 원천 권리/경계 buffer·공간 조인·그래프 위상, 2×2/5×5/10×10 km와 초기 이동시간 범위의 역할/대체 충족·실제 패키지 바이트 및 CPU/RAM, H3/표시/권위 ID 일관성, GPS 거부/오차/수동 시작 및 시작 후 현실 이동·재접속·지도 최신화, 로컬 패키지 오프라인 완주, 저장 상태·자원 지속성. 이번에 계산한 것은 H3 세계 평균에 따른 면적 비율뿐이며 실제 H3 polyfill도 실행하지 않았다. #9 권리/데이터, T05/T07 및 CAT/R00 미완료. 다음 U110 시설별 유한 물자 및 NPC의 초기 분포 선행 조사, U111 시드/회차 지속성 선행 조사. 사용자의 조사 우선 요청 유지. 제품 개발 재개·새 D-ID·최종 도구 선택 없음.
