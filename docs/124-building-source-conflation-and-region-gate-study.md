# U142 — 동일 국내 건축물 원천 캐시의 필지 결합 실증 및 지역 패키지 게이트

2026-12-02 KST. 기준 main `bfef6706cfe962ef1c95e0d0d6dc3370e71e8e49` U141. [U56](59-public-geodata-sample-quality-study.md), [U57](60-geodata-conflation-and-conflict-policy-study.md), [U138](120-canonical-world-interface-and-transition-contract.md), [U139](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [U141](123-historical-korean-osm-topology-and-facility-audit.md). #9/#15/#17/#2. D01/D18/D24/D25/D26/U87/U21 유지. 연구용 집계만 작성, 제품/기존 자료 변경 없음.

## 1. 취득과 판본 (F)

직접 실행 환경의 DNS 재확인: download.geofabrik.de, overpass-api.de, www.data.go.kr, www.hub.go.kr, github.com 모두 Temporary failure in name resolution. 직접 HTTP/다운로드 0. Geofabrik [한국 파일 목록](https://download.geofabrik.de/asia/south-korea/)에서 south-korea-261201.osm.pbf(280 MB) 및 대응 MD5 목록, south-korea-261001.osm.pbf(275 MB) 날짜 고정 후보 확인. 실제 파일/해시 미취득. [소상공인 상가정보](https://www.data.go.kr/data/15083033/fileData.do) 공식 메타데이터 2026-10-30 수정, 분기 CSV/무료/이용허락 제한 없음 표기. 실제 분기 원본명/내용 미검증. [건축HUB 표제부 파일](https://www.data.go.kr/data/15044720/fileData.do) 메타데이터상 기관 직접 제공, [건축HUB API](https://www.data.go.kr/data/15134735/openapi.do) 월간 및 PK 전환 안내. 최신 동일시점 3종 취득 아님.

대신 U56에서 결합 결과만 분석했던 [공개 제3자 프로젝트](https://github.com/urbantraverse/map3d-korea/tree/6b82055b831847c22ef0f35bb23dbede78659a0b)의 2026-07-09 파일럿 원천별 캐시 두 개 및 비교 결과를 실제 읽었다. 선택은 기존 U56 표본 재사용/독립 검증용이며 사용자 실제 위치·제품 첫 지역 선택이 아님. 원래 API의 직접 응답/취득일·전수성·동일 bbox·원본 이용권은 독립 확인되지 않았다. 동일 법정동 코드 범위는 파일 내용에서 확인. 파일럿 보고일은 원본 snapshot 날짜 아님. 원본 데이터·주소·명칭·좌표·개별 식별자·기여자 정보는 새 파일에 커밋하지 않는다.

| 종류 | 고정 원천 | Git blob SHA-1 | UTF-8 bytes |
|---|---|---|---:|
| registry_cache | [파일](https://github.com/urbantraverse/map3d-korea/blob/6b82055b831847c22ef0f35bb23dbede78659a0b/pilots/daechang-dong/buildhub_daechang.jsonl) | `f68e595aee38bdd1be88e2e4078baada54bf3d96` | 305036 |
| geometry_cache | [파일](https://github.com/urbantraverse/map3d-korea/blob/6b82055b831847c22ef0f35bb23dbede78659a0b/pilots/daechang-dong/vworld_daechang.json) | `55645f9c70228829c22010af6cea62b89eb723cf` | 271094 |
| published_comparison | [파일](https://github.com/urbantraverse/map3d-korea/blob/6b82055b831847c22ef0f35bb23dbede78659a0b/pilots/daechang-dong/daechang_joined.geojson) | `c510d7822b8346822b071b70b4985d8e16723a66` | 197220 |

커넥터 metadata pin 대조와 별개로 반환 UTF-8 텍스트를 직접 Git blob SHA-1 재계산하여 3/3 일치. 공식 제공자 원본의 SHA-256/응답 서명 확인은 아님. 공개 캐시 접근이 데이터 제품 재배포 허락을 뜻하지 않는다. VWorld 개별 이용 조건 및 ODbL 별도 원천 의무는 #9에서 유지.

## 2. 실제 두 캐시 재결합 (P/F)

[실험](../experiments/u142-building-source-conflation-lab.mjs) · [결과](../experiments/u142-building-source-conflation-results.json). 공개 프로젝트 README의 해당 표본 PNU 규칙을 독립 코드로 적용: 등록 표제부의 시군구/법정동/대지 유형/번·지와 VWorld 건물관리번호 앞 19자리의 필지 후보를 연결한다. 이 캐시의 대장 유형 값은 모두 0, VWorld 필지 유형은 모두 1. 다른 토지 유형/PK 세대/공간 명세로 일반화하지 않으며 모르는 유형은 거부한다. 안전한 정수 대장 PK는 문자열로 변환(이번 파일 181/181 안전), 원래 문자열 ID의 앞자리/namespace 보존. 주소·좌표·이름을 출력하지 않는다.

| 관계 | 필지 | 대장 | 공간 객체 | 후보 쌍 |
|---|---:|---:|---:|---:|
| 1:1 | 72 | 72 | 72 | 72 |
| 1:N | 87 | 87 | 241 | 241 |
| N:1 | 3 | 6 | 3 | 6 |
| N:N | 6 | 13 | 18 | 39 |
| 1:0 | 3 | 3 | 0 | 0 |
| N:0 | 0 | 0 | 0 | 0 |

등록 대장 181/고유 필지171, 공간 객체377/고유 필지184; 대장과 공간 객체 모두 동일 법정동 코드, 실제 동일 bbox 또는 전수 수집은 미검증. 대장178/181(98.3%)은 PNU 후보 있음, 3건 후보 없음. 공간 객체334/377은 후보, 43건은 대장 후보 없음. 후보 쌍 총358. 1:1 후보는 대장72/181(39.8%), 다중 관계의 대장106은 보류. 1:1도 실제 SAME_ENTITY 확정 0. 원본 등록 생성일 값181개 2022-10-08~2026-03-30이며 자료 취득일이 아니다.

기존 공개 결합 산출물176/176에서 두 원천 ID와 공간 geometry 값이 대조됨. PNU 일치175(1:1 후보72, 다중 후보103), 별도 road 표기1, multi_pair=true104. 실제 대장5건은 산출물에 없음; 누락 사유/road join 정확도 미검증. 이는 동일 표본에 대한 출처 참조와 geometry 복사 일치이지 독립 정답/정확도 아님. 다중 후보를 면적·순서·근접성으로 강제 단일화하지 않는다. 원본의 레코드 수를 실제 물리 건물 수로 사용 금지. U56의 기존 결과를 덮어쓰지 않는다.

## 3. U138/U139 연결 및 불완전 패키지 차단 (H/V)

필지=연결 그룹, 대장=등록 주장, geometry=공간 객체, 상가=시설 맥락, 가상 자산/서비스=시나리오 상태. source namespace + typed ID + version, 원천별 분모 및 미확정 관계를 분리. 후보 쌍은 물리 인스턴스가 아니며 대장과 도형을 358개의 건물/재고로 만들지 않는다. 기존 U138 RunBinding은 regionPackageHash/catalogueHash/generatorVersion/seed/initialManifestHash가 승인된 초기 패키지와 결합된 이후만 생성. U139 Acquire→Compile→Bind→Allocate→Freeze의 Acquire/부분 후보 검수까지만 진행. OSM 및 상가 실제 레코드0, 동일 시점·GIS 검수·권리 미완료로 RegionPackage blocked, RunBinding/초기 manifest/실제 자산 생성0. 고정 지역/시드로 기존 회차 업데이트 금지. 실제 시설의 운영·재고·안전·통행·내부는 추정하지 않음.

다음 증거: ① 권리가 확인된 같은 범위의 날짜 명시 OSM PBF 추출/건축HUB 표제부·공간 원본/분기 상가 CSV(원본 시각·경계·CRS·sha256 보존) ② 관계/geometry validity·좌표변환 및 독립 수동 정답과 후보 precision/recall/보류율 ③ 지원 역할과 가상 유한 재고만 연결한 L1/L2 package 검증·고정 회차. 다른 지역 U141 역사적 OSM을 이 캐시와 합치지 않는다. 원본별 날짜는 완전 동일일 보장되지 않으므로 기준일과 허용 시간차를 명시하고 미확인 날짜는 보류. 새 일반 문헌 확대 없음.

## 4. 재현 및 종료 상태

16/16 명명 단언 통과: 실제 원본 pin/수량·키·분모·관계·출처 대조 및 순서 반전, 잘못된 토지 유형/건물번호/숫자 ID 음성 반례, 불완전 패키지 상태. 격리 JS의 저장된 함수 본문 실행이며 native Node CLI/실제 GIS/제품/사람 검증은 미실행. Node CLI는 적법하게 별도 취득한 고정 캐시 세 파일 순서로 실행하도록 작성:

```sh
node experiments/u142-building-source-conflation-lab.mjs registry.jsonl geometry.json published.geojson
```

CLI에서는 원본 byte Git blob 해시를 추가 확인. 현재 실제 코드/지리 데이터의 제품 배포 승인 없음. #9/#15 T01~10/#17 CAT31/1119/#2 및 기존 R8/12 유지. 신규 브랜치/PR, 제품/카탈로그 DB/기존 시험 변경 없이 main 연구 파일만 기록.
