# U227 — 실제 지리 원천 재취득 및 유료 배포 권리 구조

2026-12-04 KST · U226 `bac07c612769941eab8d363528e5af393e8938a7` 기준. U226 연구/시제품 CI 성공 확인. [계약](research-data/u227-geographic-release-and-source-reacquisition-v0.1-2026-12-04.json) · [native 감사](../experiments/u227-geographic-source-reacquisition.py) · [전용 CI](../.github/workflows/p2-u227-geographic-source-reacquisition.yml). G06/P2-B/C 실제 미완료. 민간 일반 지도 품질 및 권리 연구; 실제 위험/공격·시설 취약성/운영·재고·인구·경로 안전 추론 없음. 신규 제품/정본 변경 없음.

## 1. 이전 실제 증거 보존

U152에서 날짜 고정 한국 PBF 전체 293269819 bytes, MD5 및 SHA256, GDAL 점20개를 실제 확보했다. 당시 원본은 임시 저장이며 현재 이 연구에 durable raw가 있다고 주장하지 않는다. U192/193의 국내 공식 원본0, ADM2 228/229 불일치, source rights 미해결을 보존한다. P2-B/C, L1/L2, P3 blocked. 신규 페이지 열람을 원본 파일 확보로 세지 않는다.

## 2. 이번 공식 확인
- R01 [OSMF](https://www.openstreetmap.org/copyright) — ODbL map data copy/adapt/distribute with attribution and applicable share-alike; not tile hosting entitlement. 2026-12-04 공개 HTML/메타데이터 확인.
- R02 [Open Data Commons](https://opendatacommons.org/licenses/odbl/1-0/) — Sections 4.4–4.7: independent collective database vs derivative; public use of derivative or its produced work requires machine-readable derivative or alterations offer; internet offer free; restricted distribution requires qualifying unrestricted copy. 2026-12-04 공개 HTML/메타데이터 확인.
- R03 [OSMF](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) — Computer games and simulations explicitly covered; readable splash/game view/credits/menu or suitable location plus detailed notice; revision oldid=14786. 2026-12-04 공개 HTML/메타데이터 확인.
- R04 [OSMF](https://osmfoundation.org/wiki/Licence/Community_Guidelines) — Regional cuts, horizontal layers and collective database guidance; true independence matters, not simply separate filenames. 2026-12-04 공개 HTML/메타데이터 확인.
- R05 [OSMF](https://operations.osmfoundation.org/policies/tiles/) — No bulk tile scraping or offline prefetch on standard public tile service; use original data and own render/authorized alternative. 2026-12-04 공개 HTML/메타데이터 확인.
- R06 [Geofabrik](https://download.geofabrik.de/asia/south-korea/index.html) — Dated PBF 261201 and MD5 linked; latest PBF, GPKG and SHP, experimental MBTiles available; date and permissions per exact selected product; not a newly downloaded file. 2026-12-04 공개 HTML/메타데이터 확인.
- R07 [국토교통부](https://www.data.go.kr/data/15083092/fileData.do) — GIS건물통합정보 SHP, KOGL1, incorporates building ledger attributes; catalog modified 2026-08-31, not actual record date. 2026-12-04 공개 HTML/메타데이터 확인.
- R08 [공공누리](https://www.kogl.or.kr/info/licenseType1.do) — KOGL1 attribution, commercial use and adaptation; no implied endorsement. 2026-12-04 공개 HTML/메타데이터 확인.
- R09 [소상공인시장진흥공단](https://www.data.go.kr/data/15083033/fileData.do) — CSV quarterly, listed unrestricted, metadata modified 2026-10-30; source businesses not live availability or stock. 2026-12-04 공개 HTML/메타데이터 확인.
- R10 [국가데이터처](https://www.data.go.kr/data/15129688/fileData.do) — SGIS 2024 statistics, 2025 boundaries, file with codebook; listed unrestricted; separate application for finer geography. 2026-12-04 공개 HTML/메타데이터 확인.
- R11 [공공데이터포털](https://www.data.go.kr/ugs/selectPortalPolicyView.do) — Third-party rights require permission; public listing not blanket clearance. 2026-12-04 공개 HTML/메타데이터 확인.
- R12 [건축HUB](https://www.hub.go.kr/portal/psg/idx-policy.do) — Terms effective 2024-05-01, articles 15(2)(3),16(2): prior consent restrictions on commercial use, change and redistribution; file route clarification required. 2026-12-04 공개 HTML/메타데이터 확인.
- R13 [행정안전부](https://www.data.go.kr/catalog/15050424/fileData.json) — Building address DB TXT metadata unrestricted; possible independent identity reference, not geometry, source file and rights unverified; no detailed household/unit data needed. 2026-12-04 공개 HTML/메타데이터 확인.
- R14 [행정안전부](https://www.data.go.kr/catalog/15050416/fileData.json) — Address basic-zone geometries KOGL1 but application, identity verification and purpose review required; not a zero-friction boundary replacement. 2026-12-04 공개 HTML/메타데이터 확인.

OSMF 게임 attribution: 게임 시작/뷰/크레딧/메뉴 등 읽을 수 있는 위치의 표시 및 상세 정보. 우리 게임에는 지도 화면 및 라이선스 메뉴 양쪽을 기본 후보로 둔다. ODbL 4.4–4.7에 따라 실제 derivative DB(또는 그 Produced Work) 공개 사용 시 해당 DB/변경분의 기계판독 가능 제공 의무, 인터넷 제공 무상, DRM/제한 조건 시 적절한 비제한 병행본 등을 검토. OSMF independent layer/collective guidance는 실제 독립성에 관한 것이므로 파일명을 나누는 것으로 면책되지 않는다. 게임 로직·창작 콘텐츠와 지도 DB의 권리를 별도로 설계하되 최종 결합물 검토 필요. 공식 타일의 bulk offline 캐싱 금지. GeoFabrik raw vector로 자체 렌더 후보만. 신규 데이터 법률 승인 아님.

## 3. 실제 데이터 선택 경로의 개선

| 원천 | 역할 | 처분 |
|---|---|---|
| OSM | primary base topology, building outline and general civilian land-use tags | historical complete source hash verified; bytes not retained in repository; exact reacquisition probe requested; ODbL1.0 conditional |
| KR-BUILDINGS | official building geometry and already integrated broad building attributes | missing; KOGL1 listed; exact file/notice and combined rights pending |
| KR-BUSINESS | coarse facility category mapping | missing; unrestricted listing; file/third-party review pending |
| KR-SGIS | general region selection and coarse boundary | missing; unrestricted ordinary listing; exact file notices pending |
| KR-REGISTER | additional attributes only if integrated geometry insufficient | missing; HUB route conflict; written clarification pending |
| KR-DEM | broad elevation/terrain context | missing; metadata only, exact file and route pending |
| KR-JUSO-BUILDING | alternative address identity reference only | missing; unrestricted metadata; exact provider route/rights pending |
| KR-JUSO-BOUNDARY | alternative boundary source | missing; KOGL1 metadata plus application/purpose review |
| ADM2-HISTORICAL | historical comparative reference only | 228 vs 229 confirmed; no substitution; upstream unresolved |

**중복 의존성 축소안:** GIS건물통합정보가 이미 건축대장 속성을 통합한 원천이므로 실제 공식 파일에서 필요한 넓은 용도/형태/식별 속성이 충분한지 먼저 확인한다. 충분하고 이용 조건이 승인되면 별도 HUB 표제부가 불필요할 수 있다. 지금은 파일 없음, 필드/권리/사용자 승인 미확인; 기존 L2 필수 게이트를 자동 삭제하지 않는다. JUSO 건물DB는 독립적인 주소 식별 참고 후보이지 외곽선 대체물이 아니다. 주소 기본구역 도형은 이용목적 심사 필요; 우회 없음. 상세 동층호/개인 정보/사업체 연락처는 선택 목적에 불필요하며 제품 배포 입력으로 요구하지 않는다. 민간 일반 공간의 기능 유형과 작중 가상 자산/인물/피해는 독립.

## 4. L1/L2와 유료 게임 배포 후보

L1은 OSM 기반의 제한적 일반 지리 + 창작 세계 정보. 실제 도로/건물/태그 품질과 권리, 명시적 제한 범위 승인 필요. L2는 선택된 공식 건물/상가/경계/지형 등의 정확한 원본, 동일 범위/날짜/CRS, 독립 identity 검수 및 결합 권리. L1을 택해도 실제 한국 지도라는 요구의 축소 여부를 사용자 승인 없이 확정하지 않는다. 지도 원천/버전/해시/라이선스/출처·가공 기록 및 기계판독 가능한 공개 제공 방식을 버전 관리. 플랫폼 DRM/EULA와 ODbL 대상 데이터 권리 충돌 검토; 자체 게임 코드/창작 자료까지 자동 ODbL이라는 결론도, 모두 독립이라는 결론도 내리지 않는다. 기존 G06 권리와 실제 공간 근거가 충족되지 않음.

## 5. 실제 원본 재현 시도

Geofabrik 목록에 U152와 같은 dated PBF가 현재 연결되어 있어 무작정 최신 파일로 바꾸지 않고 고정 bytes/MD5/SHA256 대조 후 기존 소구역에서 `osmium extract --strategy=complete_ways` 및 OSM XML의 aggregate 구조 검사를 하도록 전용 CI를 구성. 원본 한 번 최대600s/300MB, 해시 불일치·다운로드 실패 시 실제 검사 중지. 기존 bbox를 참조하고 사용자의 현재 위치를 사용하지 않음. node/way/relation typed ID, 중복, way node 누락, relation member 누락, highway/building 태그 및 closed-way 후보만 집계. complete_ways는 일부 relation 누락을 보장하지 않으며 closed-way는 GEOS 유효 polygon 판정 아님. 실제 지역 전수성·현장 ground truth·공식 원천 결합 미검증. 원시 지도/주소/개별 좌표·ID를 저장소/로그/artifact에 내보내지 않는다. 원본 scratch 삭제 후 재현성은 exact reacquisition 의존. 5개 합성 비교와 7개 pin 검사를 native에서 실행하도록 작성. 이번 커밋 작성 시 아직 native run 결과 미확인. 기존 공식 원본 0 및 실제 RegionPackage0은 유지.

## 6. 남은 작업

정상 제공 경로에서 건물도형/상가/SGIS 원본과 부속 이용조건을 확보하고 동일 범위에서 품질을 대조. 필요 시 사용자가 승인된 파일을 제공하되 인증키/계정/민감한 원본 공개 업로드 요구 없음. HUB 추가 속성 필요성 및 권리 확인, DEM 실제 원본/대안 범위 선택, G07 및 P1 R6 별도. U21, D24~27, 정본443·31/1119 및 P2-E 마지막/P3 blocked 유지. 추가 메타데이터 접근 반복 대신 실제 취득/결합 근거를 다음 진전 기준으로 한다.

## 7. 공개 원본 다운로드 후속 — 2026-12-04

U239 이후 계속 요청에 따라 위 R09·R10의 **정상 공개 다운로드 UI**를 실제로 조작했다. 기준 main은 `2987b972ab6398e0c017d408ea15ce0102cc2c2d`다. 새 연구 번호·원천 대체안·취득 프로그램은 만들지 않았다. 일반 공개 경계와 별도 신청이 필요한 정밀 자료를 구분하고, 로그인이나 사용자 파일 제공을 미리 요구하지 않았다.

| 대상·확인 페이지 | 이번에 실제로 관측한 단계 | 취득 결과 |
|---|---|---|
| [SGIS 행정구역 통계 및 경계](https://www.data.go.kr/data/15129688/fileData.do) | `20250630` 자료명, 2024년 통계·2025년 경계 및 참고자료 안내, 공개 다운로드 버튼 확인. 첫 시도에서 브라우저 제어 호출이 시간 초과해 재연결했고, 한 번의 재시도에서도 40초 내 완료된 다운로드 이벤트·파일 경로를 받지 못함 | 원본 미확보. 버튼과 설명을 원본 파일로 세지 않음 |
| [상가(상권)정보](https://www.data.go.kr/data/15083033/fileData.do) | `20260930` 자료명과 다운로드 버튼 확인. 버튼 조작 후 “2026년 10월 30일에 변경된 데이터입니다.”라는 안내 창 확인. 안내 닫기에서 브라우저 제어의 `prepare tab command` 시간 초과·복구 오류 발생 | 원본 미확보. 안내 확인 이후 실제 파일 수신·ZIP 내부 검수 미실행 |

두 페이지는 열렸으며 로그인 요구·CAPTCHA·자동화 거부는 관측하지 않았다. **다운로드가 끝나지 않은 원인은 확정할 수 없고, 사이트 전체 장애나 로그인 필수로 판정하지 않는다.** 로컬 연결 브라우저는 원래 브라우저 문맥이 필요하다는 연결 오류로 사용할 수 없어 클라우드 브라우저에서 확인했다. 브라우저 제어 오류와 자료 제공기관의 이용 조건은 별개다.

현재 목록의 무료·이용허락범위 표시는 목록 증거다. 실제 archive·코드집·좌표계·필드·부속 조건을 받은 증거가 아니며, 목록 날짜도 모든 개별 레코드의 관측일로 해석하지 않는다. 이번 신규 국내 공식 원본은 **0개**, 실제 RegionPackage도 **0개**다. 기존 OSM 재취득·추출 증거와 국내 원본 미확보 상태를 그대로 보존한다.

다음 진전 기준은 완료된 원본 파일과 참고자료의 수신이다. 수신 후 기존 [U193 수신 검사기](../experiments/u193-official-archive-intake.py)로 파일 길이·SHA-256·ZIP 구조·sidecar 구성을 확인하고, 실제 이용안내·판본·CRS·필드를 읽는다. 검사기의 구조 확인을 권리 승인이나 GIS 품질 검수로 확대하지 않는다. 같은 목적의 새 검사기나 메타데이터 조사 묶음은 필요하지 않다.

공통 구역에서 건물·상가·경계를 대조하기 전에는 특정 지역의 출시 지원, 별도 HUB 자료의 불필요, DEM 대체, G06 종료를 선언하지 않는다. 이미 사용한 서울 소구역은 연구 비교 범위이며 최종 지원 지역이 아니다. 원본 취득이 가능해지면 실제 자료를 우선 검수하고, 최종 지원 범위나 선행 조건을 바꾸는 결정만 별도로 다룬다.

## 8. SGIS 필요성 재검토 및 원천 선택 정정 — 2026-12-04

사용자의 “이거 없이 다른 방법은 없어? 그리고 이게 꼭 필요해?”라는 질문에 따라 SGIS 취득을 필수로 취급한 판단을 정정한다. **실제 한국 지도의 품질·권리 검증은 필요하지만, 특정 SGIS 파일을 반드시 받아야 한다는 요구는 확인되지 않았다.** SGIS의 `userDownloadRequired = false`이며, 그 파일의 미취득은 현재 기획·원천 선택 작업을 막는 사유가 아니다.

§6·7의 남은 작업은 아래 필요 기능과 실제 부족분에 따라 다시 선정한다. 건물·상가·SGIS 후보 원본을 모두 먼저 받아야 어떤 진전도 가능하다는 해석을 유지하지 않는다. 과거 취득 시도와 실패 사실은 그대로 보존한다.

### 필요한 게임 역할과 SGIS의 관계

| 필요한 역할 | 우선 사용할 근거·처리 | SGIS 필요성 |
|---|---|---|
| 실제 도로·건물 배경 | 선택한 실제 범위의 OSM 도로·건물 형상과 연결, 누락·중복 및 원천 판본을 검수한다. 기존 좁은 추출 결과만으로 범위 전체의 품질을 확정하지 않는다. | 기본 지리 검증의 필수 입력이 아니다. SGIS 취득이 도로·건물 품질 검증을 대신하지 않는다. |
| 회차 구역 고정 | 명시한 영역 또는 bbox와 원천·생성 판본을 회차에 고정한다. 실제 행정경계와 일치할 필요는 없다. | 불필요하다. 기존 연구 bbox도 행정경계가 아니다. |
| 대도심·농촌 등 정성적 지역 유형 | 기존 지역 유형을 생활 기능·구조의 창작 프리셋으로 검토한다. 실제 인구·가구 수를 검증한 결과로 표시하지 않는다. | 정성 유형을 사용하는 것만으로 통계 원본이 필수는 아니다. |
| 시설 종류 | 검수한 OSM 태그를 넓은 기능 후보로 연결하고, 모르는 유형은 미확인으로 남긴다. 필요한 시설 의미가 부족할 때 해당 공식 원천의 보완 가치를 확인한다. | 시설 종류 전반의 필수 원천이 아니다. 종류 표시는 실제 영업·접근·재고를 확정하지 않는다. |
| 가상 NPC·유한 재고 | 기존 유한 manifest와 작중 인물·자산 원천을 독립적으로 작성·배정한다. 실제 지도나 통계만으로 사람·물품을 생성하지 않는다. | 작중 자산·인물의 유한성을 성립시키는 필수 입력이 아니다. |
| 정확한 공식 행정경계·인구 통계 | 이 정확도가 필요한 구체 게임 기능을 선택한 경우에만 해당 시점·범위·정의를 충족하는 공식 자료와 이용 조건을 검수한다. | 조건부 후보로 유지한다. SGIS 또는 검증된 다른 원천의 필요성을 그 기능에서 판단한다. |

역할 구분의 근거는 [지역 패키지 최소 계층221 §4](221-geographic-quality-and-region-package-scope-study.md), [정성 지역 유형222 §2](222-minimum-environment-and-scenario-scope-study.md), [회차 고정·작중 상태146 §1·3·4](146-fixed-macro-world-and-procedural-survival-architecture.md)다. bbox의 연구 범위와 행정경계 구분은 [실제 취득135 §3](135-geodata-acquisition-and-region-input-readiness-study.md)에 이미 기록되어 있다.

### 사용자 요구와 연구 후보를 구분

[첫 범위121 §1의 G09](121-first-scenario-catalogue-scope-and-finite-manifest-study.md)는 SGIS를 “필요성/권리 확인 후 보류”, 세분 공간 인구 분포가 필요할 때만 쓰는 후보로 두었다. 같은 절의 L1은 OSM 표본, L2는 권리·품질 개선이 입증될 경우의 국내 원천 보완 후보였다.

[선행 게이트174의 도입부·§1](174-p2-data-rights-and-special-climate-priority-gates.md)에 기록된 사용자 요구는 실제 기후·지역 자료의 품질·권리를 먼저 확인하고 P3를 진행하라는 것이다. 특정 SGIS 파일을 직접 내려받아 제공하라는 요구와 같지 않다. 이후 연구에서 선택 후보를 보편 필수 조건처럼 확대한 부분을 여기서 바로잡는다.

SGIS를 생략한 사실을 정확한 공식 행정경계나 실제 인구 분포의 검증 완료로 바꾸지는 않는다. 그 정보를 사용할 경우 검수한 대체 자료 등 실제 근거가 필요하다. 다만 현재 선택된 생존 기능에 그 정확도가 필요하다는 근거 없이, 해당 파일을 기획 진행의 전제나 사용자의 수동 작업으로 요구하지 않는다.

### 원천 선택과 남은 승인

1. 필요한 실제 지리 역할과 검증 범위를 먼저 명시하고, OSM 원본에서 그 역할의 품질·출처·이용 조건을 확인한다. 기존 결과는 확인한 범위까지만 재사용한다.
2. 구체적인 누락이나 품질 부족이 확인될 때 필요한 건물·시설·경계·지형 원천만 보완 후보로 비교한다. 원천을 추가하면 실제 파일·판본·좌표계·필드와 결합·배포 조건을 함께 검수한다.
3. 자료 부족 때문에 지원 지역이나 기능을 줄여야 한다면 그 제품 범위 결정은 별도로 남긴다. OSM에 있는 내용만으로 요구 범위를 조용히 축소하지 않는다.

이 순서는 **특정 원천에 붙인 불필요한 차단 조건의 제거**다. 최종 OSM-only 출시 승인, 실제 한국 지도 요구의 축소 승인, G06 종료 또는 P3 재개가 아니다. 선택한 자료의 실제 품질·권리와 지원 범위 승인 조건은 유지한다.

§7의 SGIS·상가 다운로드 미완료, 국내 공식 원본 미확보 및 실제 RegionPackage 미생성 기록은 성공으로 바꾸지 않는다. 사용하지 않거나 보류하는 원천의 권리 공백도 검수 완료로 처리하지 않는다. 필요 기능이 확인되면 기존 수신·검수 절차를 적용하되, 새 연구 번호·전체 패킷·실험을 기본 후속으로 만들지 않는다.

U21 제품 동결, 기존 회차·세계·생존 범위와 정본, P1 R6 및 P2-E 마지막/P3 보류를 유지한다. 다음 판단은 필요한 역할에 맞는 원천 선택과 실제 부족분의 확인이며, SGIS 수동 다운로드의 재요청이 아니다.

## 9. OSM 기본 원천 사용자 결정 — 2026-12-04

사용자는 “OSM을 기준으로 하자. 그게 가장 문제 없는 방법이지 않아?”라고 결정했다. **OSM을 실제 한국 지리의 기본 원천으로 채택한다.** §8의 우선 검토 권고에서 명시 승인된 원천 선택으로 전환하며, 같은 선택을 다시 확인받지 않는다.

OSM을 기준으로 삼으면 먼저 취득·결합해야 할 원천과 이용 조건의 조합을 줄일 수 있다. 이 장점은 모든 지역의 자료가 충분하다거나 권리·배포 의무가 없다는 보장은 아니다. 실제 한국 지리를 사용한다는 요구는 유지한다.

### 현재 원천별 처분

| 원천 | 이번 결정에 따른 처분 | 다시 검토할 구체 조건 |
|---|---|---|
| OSM / Geofabrik PBF | 도로·건물·일반 지리 태그의 기본 입력으로 채택 | 선택 범위의 실제 품질과 패키지·배포 조건 검수 |
| SGIS | 필수 취득 해제, 현재 미사용 보완 후보 | 선택한 기능에 정확한 공식 행정경계·인구 통계가 필요한 경우 |
| 공식 건물통합정보 | 필수 취득 해제, 현재 미사용 보완 후보 | OSM의 필요한 건물 형상·속성에 구체 부족이 확인되는 경우 |
| 상가정보 | 필수 취득 해제, 현재 미사용 보완 후보 | 필요한 시설 종류를 OSM 태그만으로 충분히 표현할 수 없는 경우 |
| 건축HUB | 필수 취득 해제, 현재 미사용 보완 후보 | 실제 필요한 추가 건물 속성과 해당 원천의 보완 가치가 확인되는 경우 |
| DEM | 필수 취득 해제, 현재 미사용 보완 후보 | 선택한 지형 기능에 필요한 표고 근거가 부족한 경우 |

이 원천들을 일괄 취득하는 조건은 해제한다. 영구 배제하거나 미확보·미검수 기록을 성공으로 바꾸는 결정은 아니다. **현재 사용하지 않는 HUB의 미해결 조건이나 다른 공식 원본의 미취득은 선정한 OSM 범위의 진행을 막지 않는다.** 보완 원천을 실제로 추가할 때 그 원천의 품질·권리·결합 조건을 적용한다.

### 실제 지도 입력과 회차 고정

- 기본 경로는 Geofabrik이 제공하는 OSM 원본 PBF를 필요한 범위로 자체 추출·가공·패키징하는 방향이다. 원본 파일·판본·취득 시점·해시, 영역과 좌표계, 가공 이력 및 출처를 기록하고, 변동하는 최신 파일을 같은 판본으로 취급하지 않는다.
- D26에 따라 회차의 지역과 원천·생성 판본을 고정한다. 현실 위치 이동, 지도 갱신이나 저장 불러오기가 진행 중 회차의 지리를 다시 생성하지 않는다. 이 원천 선택만으로 첫 지원 지역이나 전국 지원을 확정하지 않는다.
- 무료 공용 OSM 타일 서버의 대량 다운로드·오프라인 사전 캐시는 사용하지 않는 기존 원칙을 유지한다. 원본 지리 데이터의 자체 가공과 공용 타일 서비스 사용은 구분한다.

위 입력·보존 원칙은 [첫 범위121 §1](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [실제 취득135 §2·3·8](135-geodata-acquisition-and-region-input-readiness-study.md), [회차 고정146 §1](146-fixed-macro-world-and-procedural-survival-architecture.md) 및 이 문서 §2·4·5의 기존 근거를 재사용한다.

지역 품질은 아직 완결 검증되지 않았다. 기존 [지리 검수221 §3·4](221-geographic-quality-and-region-package-scope-study.md)와 [실제 추출 결과223 §1](223-integrated-preproduction-exit-audit-and-decision-packet.md)는 확인한 구조·형상 범위의 증거이며, 현장의 모든 도로·건물·시설을 빠짐없이 반영한다는 보장이 아니다. 미확인·누락·중복을 명시하고 필요한 게임 역할에 대한 충분성을 판단한다.

작중 인물·재고·서비스 운영·피해는 OSM과 독립된 창작 상태로 유지한다. 시설 태그는 기능 후보의 근거이며 실제 사람·물품의 존재나 이용 가능성을 확정하지 않는다. 기존 [유한 manifest121](121-first-scenario-catalogue-scope-and-finite-manifest-study.md)와 [세계 상태146 §3·4](146-fixed-macro-world-and-procedural-survival-architecture.md)를 그대로 적용한다.

### 승인된 선택과 남은 검수

이번에 승인된 것은 **기본 지리 원천의 선택과 공식 원천 일괄 취득 의존성의 해제**다. 이전의 OSM 기본 원천 미선정 상태는 이 결정으로 대체한다. 실제 RegionPackage 완성, 개별 지역의 품질·지원 범위 확정, 최종 배포물 승인 또는 제품 개발 착수까지 승인된 것으로 확대하지 않는다.

G06/P2-B·C는 실제로 사용할 OSM 자료와 패키지에 필요한 품질·출처·이용 조건을 기준으로 판단한다. 출처 표시와 적용되는 ODbL 의무, 실제 데이터·게임 콘텐츠의 결합 및 배포 방식은 이 문서 §2·4와 [원천 권리179 §3](179-geographic-source-selection-and-rights-admission-study.md)에 따라 검수한다. 미사용 공식 자료의 별도 조건을 다시 보편 선행 조건으로 두지 않는다.

U21 제품 동결, P1 R6, P2-E 마지막과 P3 보류는 유지한다. 다음 작업은 선정한 OSM 원천의 기존 증거를 실제 필요한 범위와 패키지 조건에 연결하는 일이다. 이번 결정을 이유로 새 연구 번호·시뮬레이터·실험을 추가하거나 공식 자료의 일괄 다운로드를 다시 요구하지 않는다.

현행 판정은 [선행 게이트 v0.4](research-data/p2-data-rights-and-special-climate-gates-v0.4-2026-12-04.json)와 [장부 v0.86](research-data/p1-research-closure-register-v0.86-2026-12-04.json)에 연결한다. 이전 U228의 L1 기본 원천 미선정, U230 D-C의 원천 선택 대기와 B01의 공식 원본 일괄 확보 요구는 이번 결정으로 대체한다. L2 공식 보완은 반드시 거쳐야 하는 단계가 아니며, 기존 품질·취득 결과와 미확인 항목은 당시 범위의 증거로 보존한다.

### 표시·배포 문안 초안

지도 화면에는 `© OpenStreetMap contributors`를 표시하고 [OSM 저작권 안내](https://www.openstreetmap.org/copyright)에 연결하는 안을 둔다. 상세 메뉴에는 아래 출처·라이선스 안내를 제공한다. 화면과 메뉴를 함께 쓰는 것은 이 프로젝트의 권고안이며, [OSMF 게임 표시 지침](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)이 모든 게임에 두 위치를 일률적으로 요구한다는 뜻은 아니다. 읽을 수 있는 크기·시간·접근성을 실제 UI에서 확인한다.

```text
지도 데이터: © OpenStreetMap contributors
OpenStreetMap 데이터는 Open Data Commons Open Database License
(ODbL) 1.0에 따라 이용됩니다.

저작권·라이선스 안내: https://www.openstreetmap.org/copyright
ODbL 1.0 전문: https://opendatacommons.org/licenses/odbl/1-0/
원천 배포: Geofabrik
사용 자료와 판본: [실제 배포 입력의 추출물명·기준일]
사용 범위와 가공 내용: [실제 영역·추출/변환 내역]
적용 지도 DB 또는 변경 자료 제공: [배포 구성에 따른 제공 대상·실제 URL]
```

대괄호 항목은 아직 채워지지 않은 배포용 자리표시자다. 실제 출시 입력·취득 URL·날짜·해시·가공 기록과, 해당하는 공개 제공 자료·URL을 패키지에 맞추어 확정한다. 과거 연구 PBF를 자동으로 출시 판본으로 정하지 않는다. Geofabrik 원본 다운로드 링크와 프로젝트가 제공해야 할 해당 DB/변경 자료의 링크는 구별하며, 원본 링크만으로 변경 자료 제공까지 완료했다고 기록하지 않는다.

이 문안은 표시 초안이다. ODbL의 적용되는 데이터 제공·배포 조건은 실제 구성에 따라 함께 확인한다. 게임 코드 전체를 자동으로 ODbL 대상으로 보거나, 지도 파일을 분리했다는 이유만으로 DB의 독립성이 확정됐다고 판단하지 않는다. 문안 작성은 실제 공개 제공물 생성이나 배포 검수 완료가 아니다.
