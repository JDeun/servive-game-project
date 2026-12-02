# U141 — 동일 국내 역사적 OSM 원본의 도로·건물·시설 품질 감사

2026-12-02 KST. 기준 main `3befdc75121283dd337f220eb8213a2607cce10d` U140. [U56](59-public-geodata-sample-quality-study.md), [U57](60-geodata-conflation-and-conflict-policy-study.md), [U139](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [U140](122-reproduction-verification-and-release-gates-study.md)의 실제 자료 공백을 좁힌다. #9 R07/#15 T05/#17 CAT00/#2 R00. D01 싱글플레이/D18 턴제/D24 생산 경영 제외/D25 기능 추상화/D26 회차 지역 고정/U87/U21 동결 유지. 실제 재난 위험·접근·현실 이용·시설의 재고나 인원·내부 구조를 추정하지 않는다. 제품/DB/의존성/기존 시험 변경 없음.

## 1. 취득 사실과 한계 F

- 공개 Overpass에 사용자 위치가 아닌 독립적으로 선택한 소규모 일반 도시 구역의 단일 제한 query를 시도했으나 로컬 실행 환경에서 DNS `Temporary failure in name resolution`로 실패. HTTP 응답/원본 0. 재시도 폭주·우회·유료 API 없음.
- [Geofabrik 한국](https://download.geofabrik.de/asia/south-korea/) 공개 원본 제공 목록을 확인. 변동 PBF의 최신 표기/크기는 직접 내려받은 파일 또는 실제 날짜·해시 확인이 아니다. 전체 국가 PBF와 원격 타일을 내려받지 않았다.
- 공개 제3자 프로젝트 [T-Design](https://github.com/ahmedshingaly/T-Design/tree/7e878c19ba0243c46e874bef7ac25e01592fb3f9)의 **실제 OSM 0.6 XML 파일** 본문을 읽고 파싱. 고정 원천 [openstreetmap.osm](https://github.com/ahmedshingaly/T-Design/blob/7e878c19ba0243c46e874bef7ac25e01592fb3f9/openstreetmap.osm), Git blob `dfb864267ab332cbfeff2d13150e45aa7375d032` 및 tree size 872999 bytes. 커넥터 반환 metadata 대조, 독립 byte hash 재계산은 이번 실행에 포함되지 않음. 원본 XML generator CGImap, OSM 저작권/ODbL 표기 확인. 함께 보존된 서울 기상 파일 및 XML bounds의 광역 국내 범위 대조로 국내 역사적 표본 후보. 정확한 원래 bbox 요청·취득 일시·현재 행정경계·지리 정확도를 독립 검증하지 않았다. 객체 마지막 수정 시각 2009-07-08~2020-01-28 UTC(3204/3204). 전체 자료의 snapshot 날짜로 간주하지 않음. 공개 프로젝트에 보존된 오래된 편의 표본이며 실제 현재 한국 생활권의 대표성 없음.
- OSM 원본의 contributor user/uid/changeset·개별 주소/명칭·좌표/ID는 분석 결과나 새 파일에 남기지 않는다. 파서에서 필요한 typed ref/좌표와 제한된 태그만 메모리에서 처리, 실제 파일 재배포 없음. 원본 프로젝트의 디자인/기상/기타 저작물은 사용하지 않는다. 데이터: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. [OSMF attribution guidelines](https://osmfoundation.org/wiki/Attribution_Guidelines) 및 [API v0.6 map endpoint](https://wiki.openstreetmap.org/wiki/OpenStreetMap_API), [Elements](https://wiki.openstreetmap.org/wiki/Elements) 대조. 실제 배포물의 ODbL 파생 DB/별도 국내 자료/국외 반출·스토어 조건/가공 권리 검수는 #9 유지. 권리 최종 승인 아님.
- 이전 U56의 두 국내 VWorld/건축 결합 파일 375 레코드 및 별도 해외 OSM fixture와 합산/결합하지 않는다. 이번 1개 동일 파일은 도로·건물·시설 태그/기본 공간 후보를 실제 함께 검수한 것으로 신규 독립 공급원 간 conflation 정확도, 최신 PBF/실제 L1 region package 완성과 다르다.

## 2. 실행 및 실제 표본 집계 P/F

[코드](../experiments/u141-historical-korean-osm-quality-lab.mjs) · [결과](../experiments/u141-historical-korean-osm-quality-results.json). 실제 XML 본문 및 기존 crosswalk/catalogue/route 3개 입력 고정 blob 대조. 새 제품 또는 범용 XML/GIS 엔진 작성 아님. 제한된 XML 토큰 파서(외부 엔티티/DTD, 중복 typed ID/선택 태그, 비정상 좌표·참조·구문 거부)에서 원본 태그와 node/way/relation 참조 검사. 허용 태그 이외의 속성/개인정보는 parsed object에 보존하지 않는다. XML 속성 전체의 일반 엔티티 해석/네임스페이스/모든 XML 문서 지원 아님. 실제 데이터와 작은 음성 fixture의 검사를 구분. 이전 연구의 동일 분류표 사용, 임의 새 카탈로그 항목 추가 없음.

| 검사 | 실제 수 |
|---|---:|
| node / way / relation | 2647 / 453 / 104 |
| 전체 원본 객체 | 3204 |
| way-node 참조 | 3204 |
| 누락된 way-node 참조 / 영향 way | 0 / 0 |
| relation member 참조 | 2152 |
| 누락 member 참조 / 영향 relation | 1786 / 91 |
| highway-tagged way / 완전한 선 후보 | 295 / 295 |
| 기존 도로 유형 연결 / 보류 | 294 / 1 |
| topology 고유 node / 무방향 segment | 877 / 1132 |
| 구조적 연결 성분 / 최대 성분 node | 4 / 859 |
| access / foot / oneway / surface 태그 명시 way | 0 / 0 / 17 / 19 |
| building-tagged way / 기본 ring 구조 | 130 / 130 |
| 기존 건물 형태 연결 / 검토 보류 | 12 / 118 |
| amenity 또는 shop 객체 | 87 |
| 기존 시설 맥락 연결 / 보류 | 18 / 69 |
| 건물 way와 시설 태그 동시 존재 | 1 |
| 시설 point 객체 | 80 |
| 단일 외곽선 포함 후보 / 다중 / 경계 / 후보 없음 | 9 / 0 / 0 / 71 |

도로 구조 연결은 원본의 같은 node ID에 기반(점 좌표의 근접/선 교차를 연결로 생성하지 않음). 완전한 way 중 area=yes 제외, 중복 segment는 무방향 구조 분석에서 한 번, 개별 way 역할/태그 기록과 구별. topology component4는 해당 파일의 구조적 연결 성분; 실제 도보/차량 이동·권리·안전·폐쇄/회전·횡단/입체 연결·이동 비용 검증 아님. 전체 relation의 91/104에 누락 member가 존재한다. OSM map endpoint의 일반 bbox 반환은 모든 relation member의 완전한 재귀 수집을 보장하지 않는다. 따라서 이 수치만으로 전역 OSM이 잘못됐거나 실제 도로가 단절됐다고 결론 내리지 않는다. relation 기반 다각형/회전 제약 및 구역 경계는 완전성 검수 전 격리, 누락을 무시해 통행·경계 확정 금지.

건물 130개는 way 기반의 닫힘·3개 이상 고유 node·참조 완전·비영면적의 기본 구조 통과, multipolygon relation/홀·자기교차/실제 좌표·현장 검수 및 수치 정확도 아님. 형태12/130(9.2%)는 기존 보수적 정확 문자열 crosswalk에 연결된 수, 실제 건물 형태 정답률 아님. building=yes/residential/commercial/house 등 일반 태그를 구체 형태로 강제 확정하지 않는다. 시설18/87(20.7%)도 기존 분류와의 연결 비율, 시설의 존재/운영·서비스/재고·접근 증명 아님. 태그가 같은 way에 붙는 1건은 공통 원본 참조, 시설 point의 단일 외곽선 포함9/80은 기초 평면 ring point-in-polygon 후보(경계·다중 포함 분리), 71개 미연결은 위치 데이터 결함으로 단정하지 않음. 실제 같은 개체/출입구/소유권/운영/재고 자동 연결0. 필요하면 합법적인 별도 국내 원천과 시간/공간 및 유형이 일치하는 근거를 검수.

## 3. 검사 결과 및 재현

**12/12** 명명 검사. 실제 원본/라이선스·typed catalogue 매핑, 원본 분모/부분 집합·실제 연결 통계·개체 분리 및 permutation 재집계; synthetic 반례의 typed ID, 동일 node/선 교차, 누락 참조, 방향/권한 미지, 다중 polygon 후보, 악성/비정상 XML 거부. 이 연구의 실행은 격리 JS, 저장한 결과와 동일 함수 본문. Node CLI/npm/실제 GIS 엔진/실제 제품/기기·사용자 시험은 미실행. 적법한 별도 취득본과 fixed checkout에서 다음 명령은 raw XML 및 자체 3개 입력의 실제 Git blob bytes를 검증하도록 작성(이번 실행에서 해당 CLI/byte SHA 미검증).

```sh
node experiments/u141-historical-korean-osm-quality-lab.mjs /path/to/pinned/openstreetmap.osm
```

## 4. 전환 판정 및 다음 실제 게이트

실제 같은 국내 역사적 표본에서 분류·참조/공간 후보를 한 번 실행하여 T05/R07의 자료 검증 근거를 보강. 기존 도로 crosswalk는 이 표본에서 높은 연결률이었으나 건물/시설은 정보 보완의 필요성이 드러남. OSM-only 첫 지역의 지형/연결 바탕과 실제 기능/가상 역할을 독립 관리. 국내 건물대장/상가업소의 원천별 rights 및 같은 영역/시점 결합은 여전히 필요. 아래는 실행 순서의 제한된 H이며 현재 완료 판정 아님.

1. 적법한 **현재 또는 날짜가 고정된 동일 생활권** 원본(road/building/POI 및 필요한 relation dependency) 준비. raw는 연구 repo에 넣지 않고 출처·파일 해시·판본·권리·CRS·범위·참조 분모·개인정보 제외 조건을 기록. PBF 추출/공식 공개 API/별도 사용권 보유 원천을 선택. 공개 API에 대량 재시도하지 않음.
2. 실제 GIS/OSM parser 및 projection으로 topology/geometry·경계/관계 완전성 검수. 동일 원천 ID와 출처 간 같은 개체는 별개, 모드·방향/권한 및 실제 운영을 태그 누락으로 자동 확정 금지. #9의 실제 시점/결합/권리/오프라인/비용 검증 유지.
3. D26 region package와 U138 typed ref, U139의 finite source/role binding에 연결. 실제 지역의 시설 이름을 게임 재고·안전·실내·대피 승인으로 쓰지 않음. 가상 시나리오 role/stock/actor 생성은 별도이고 제품 패키지/실제 길찾기 배포 없음. 필요한 역할 누락/불완전 package는 명시 가상 대체 또는 지원 보류.

T05, #9 및 CAT00 31/1119, T01~10/R00 열린 상태. C00 및 R8/12 이력 유지. 이번 U141에서 최신 한국 원본·복수 공급원 결합 및 실제 제품 월드 생성/권리 승인/기기/사람 검증 완료로 표기하지 않는다. 기존 U140의 native runner 실행, UX·표현·플랫폼·개발 승인도 미완료. 새 일반 기술 조사 확대 금지. main 연구 파일만 기록하며 새 브랜치/PR/제품/DB/의존성/워크플로 변경 없음.
