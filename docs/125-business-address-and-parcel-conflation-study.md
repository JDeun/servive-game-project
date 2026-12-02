# U143 — 동일 지역 공개 상가 관측의 주소·필지 교차 검증

2026-12-02 KST. 기준 main `2ce8d132c1850ebcea9b5d7e759547efe070357b`. [U142](124-building-source-conflation-and-region-gate-study.md), [U138](120-canonical-world-interface-and-transition-contract.md), [U139](121-first-scenario-catalogue-scope-and-finite-manifest-study.md). #9/#15/#17/#2. D01/D18/D24/D25/D26/U87/U21 유지. 실제 영업/안전/내부·재고·취약점 추정 없음. 주소/개별 시설명/좌표/원본 행을 새 파일에 저장하지 않음.

## 1. 취득 시도와 증거 수준

- 로컬 DNS: download.geofabrik.de, overpass-api.de, api.openstreetmap.org, www.data.go.kr, github.com 모두 Errno -3 Temporary failure in name resolution. 웹 도구에서 해당 표본 도형 범위 내부의 소규모 OSM API map 요청 1회도 접근 불가. HTTP 원본 취득0. [Geofabrik](https://download.geofabrik.de/asia/south-korea.html)의 2026-12-01 날짜 고정 한국 PBF 목록은 확인, 파일 미취득. [공식 상가정보](https://www.data.go.kr/data/15083033/fileData.do)는 2026-10-30 등록·수정, 분기 CSV, 무료 및 이용허락범위 제한 없음 표기 확인, 실제 파일 미취득. 공개 GitHub 코드 검색 1회에서 해당 법정동 상가 CSV 미발견(전체 웹에 없다는 뜻 아님).
- U142의 [건축HUB 캐시](https://github.com/urbantraverse/map3d-korea/blob/6b82055b831847c22ef0f35bb23dbede78659a0b/pilots/daechang-dong/buildhub_daechang.jsonl)와 [VWorld 캐시](https://github.com/urbantraverse/map3d-korea/blob/6b82055b831847c22ef0f35bb23dbede78659a0b/pilots/daechang-dong/vworld_daechang.json) 재독해, 고정 blob metadata 일치. U142에서 반환 UTF-8 byte Git blob 해시 독립 재계산 완료. 두 원천은 제3자 역사적 캐시이며 동일 시점/공식 원본/배포 허락 아님.
- [동일 법정동 공개 가게 목록](https://statnorth.kr/stores/%EA%B2%BD%EB%82%A8/%EC%B0%BD%EC%9B%90%EC%8B%9C-%EB%A7%88%EC%82%B0%ED%95%A9%ED%8F%AC%EA%B5%AC/%EB%8C%80%EC%B0%BD%EB%8F%99)의 2026-12-02 열람 본문에는 23행 및 2026-09-01 기준 표기, 소상공인시장진흥공단과 행안부를 함께 출처로 표시. 이전 검색 인덱스18개 및 본문의 추가 보기 표기가 있어 동일 모집단/완전성/업소 고유성 미확인. [다른 집계](https://www.popin.kr/legal/%EA%B2%BD%EB%82%A8%EB%8F%84/%EC%B0%BD%EC%9B%90%EC%8B%9C%20%EB%A7%88%EC%82%B0%ED%95%A9%ED%8F%AC%EA%B5%AC/%EB%8C%80%EC%B0%BD%EB%8F%99)도 2026-09 상가정보18개로 표기하지만 독립 원본 확인 아님. 23개는 페이지에 노출된 기록 분모로만 사용. 주소의 도로명과 건물번호만 21행 수기 전사, 두 마스킹 행은 null로 처리. 층·호·상호·연락처는 사용하지 않음. 제3자 가공자료의 제품 재이용 권리 미확인. 실제 상가 CSV 행/업소ID 및 좌표 없음. 관측 입력 파일 자체는 보존/공개하지 않으므로 재현 시 같은 관측 입력의 적법한 재확보 필요.

## 2. 실제 주소 조인

[실험](../experiments/u143-business-address-candidate-lab.mjs) · [집계](../experiments/u143-business-address-candidate-results.json). 동일 법정동 자료에 한정하여 VWorld rd_nm/buld_no 및 건축HUB newPlatPlc의 도로명/건물번호를 정규화(숫자 선행 0 및 부번호 0 제거, 양의 본번호, 부번호 보존). 대장의 naMainBun/naSubBun과 별도 대조. 다른 지역 전체 주소 파서/공식 주소 코드 조인 아님. 181 대장 중 179에 키(171종), 377 도형 모두 키(193종), 대장 숫자 필드 교차 179/179. 관측 23행 중 읽을 수 있는 21행은 12개 주소 키.

| 도형 후보:대장 후보 | 관측 행 | 고유 주소 |
|---|---:|---:|
| 1:1 | 12 | 7 |
| N:1 | 7 | 4 |
| 1:0 | 2 | 1 |
| 주소 마스킹 | 2 | — |

후보 도형 고유19, 대장 고유11. 주소가 같은 도형-대장 쌍 18개 모두 U142의 PNU 비교 일치. 4개 주소의 복수 도형 관계는 PNU 추가로도 해소되지 않음. 일치 쌍은 실제 동일 물리 건물의 정답 아님. 두 행의 대장 미연결 및 중복 시설/상호/기관간 레코드 식별은 원본 부재로 미검증. 주소 공유/필지 공유를 동일 인스턴스/업소의 증거로 승격 금지. 시점 차이/정답/실제 GIS point-in-polygon 미검증. 표본 21/21 공간 후보는 일치율/정확도/전수 커버리지로 해석하지 않음.

## 3. U138/U139 연결

한 주소에 복수 도형, 동일 도로명주소에 여러 업소 기록 및 복수 출처가 연결될 수 있다. source namespace + typed ID + version, 주소/필지 후보 그룹과 장소·시설 기능·가상 자산의 별도 identity 유지. 주소·PNU 교차는 후보를 보강할 뿐 강제 단일화하지 않는다. 관측 기록에는 canonical 업소ID가 없으므로 실제 시설 인스턴스 생성 0. 명시적 가상 시설 대체를 검토하는 경우에도 실제 입점 또는 실제 재고를 의미하지 않음. RegionPackage blocked, RunBinding/초기 manifest/자산 생성0. 이 상태는 연구 판정이지 제품 게이트 실행 아님.

## 4. 검증 및 잔여

14/14 명명 검증: 고정 두 원천/고유 키/법정동/주소 필드/분모/중복 보존/PNU 교차/순서 반전/음성 입력/상태 격리. 동일 함수의 격리 JavaScript 실행; native Node CLI/실제 GIS/제품 검증 미실행. 재현용 CLI는 별도 적법하게 취득한 2개 고정 캐시와 관측 JSON 배열(각 항목 [도로명, 건물번호] 문자열 2개 또는 null)을 읽으며 원천 byte hash 검증을 수행하도록 작성. 정확한 23행 관측의 원천 snapshot을 보존하지 않았으므로 입력 재현 한계 명시. 원본·좌표·개별 주소·명칭 미커밋.

다음: 같은 날짜 기준과 허용 시간차의 공식 상가 CSV 및 날짜 고정 OSM 추출, 실제 건축 표제부/도형 원본, 좌표계와 관계 검증·독립 정답 표본, 권리 검수 및 가상 finite manifest 연결. 반복적인 문헌/대체 웹 스크래핑은 완료 조건이 아니다. 네트워크 접근 가능한 취득 환경 또는 사용자 제공 원본이 필수. #9/#15/#17/#2와 T01~10/CAT31/1119 유지, 제품/DB/기존 시험 변경 없음.
