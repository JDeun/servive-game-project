# U116 — 시뮬레이션 상세도·집계·상태 보존 및 성능 선행 조사

2026-12-02 KST. 기준 `72592a44d962474e8fb66e95568aad0efb3319b5`, Draft PR #18. [연구93](93-technical-research-coverage-and-gap-audit.md)의 T07 우선 조사. #15 T01/T02/T04/T05/T06/T07/T08/T09/T10, #17 CAT00, #2 R00. [연구82](82-scheduler-scale-and-region-lod-study.md), [83](83-turn-boundary-threshold-and-region-activation-study.md), [84](84-npc-policy-and-run-region-binding-study.md), [85](85-npc-social-memory-and-open-source-audit.md), [87](87-integrated-npc-world-turn-study.md), [88](88-procedural-world-generation-open-source-survey.md), [90](90-location-based-games-and-fixed-region-scope-survey.md), [91](91-finite-initial-stock-and-population-allocation-survey.md), [92](92-deterministic-world-generation-and-run-persistence-survey.md), [94](94-service-dependency-and-shared-resource-algorithm-survey.md), [95](95-dynamic-events-and-conditional-narrative-survey.md), [96](96-long-term-social-economy-and-finite-resource-survey.md), [44](44-communications-radio-and-rumor-study.md)의 근거/계약을 연결한다. 싱글플레이 턴제, D26 회차 시작 영역 고정, D24 생산 경영 제외, D25 기능 추상화, U87 연구 균형, U21 제품 개발 동결 유지. 공개 자료/일부 upstream 원문 조사 및 작성 비교/검증 설계만 수행한다. 신규 실행·설치·제품/DB·실제 지도/GPS·성능/사용자 측정 없음. 실제 지역/위험 예측 없음.

## 1. 기존 실행 근거의 경계

- U101: 100/1000/5000 가상 인물, 20지역/1440분, 구간 내 일정 정수 소모율·명시 회복/율 변경과 임계 기록. 분 tick, lazy, hybrid의 상태/관측/임계 결과 비교. 5000명 행의 전체 tick 7,200,000회, lazy 24,999회, hybrid 361,862회는 갱신 호출 수이지 실행 시간/메모리/실제 사회 정책 성능이 아님. hybrid의 매분 배열 전수 검사와 기타 비용 제외. 큐 비교는 배열 매번 정렬/이진 삽입/heap 순서 일치 및 비교/이동 대상 슬롯 수이며 실제 시간/메모리 복사량 아님.
- U102: 명명 검사 13/13, 턴 120, 저장 복원 경계 39. 1000배우/2000자산 사례에서 전수 후보 방문 1,000,000/2,000,000 대비 지역 index 67,392/116,512. 모두 실체를 메모리에 유지했고 상세도 전환/집계 압축/실제 디스크·CPU/RAM·기기 검증 없음.
- U106: 19/19, 6 변형, 12 저장 경계, 단일 자산과 5인물 합성 정책. 직접 관측과 오래된 보고의 반복 확인 결함을 교정한 기록 보존. 대규모 사회/정보·공유 자원·집계 실험이 아님.
- U111 초기 manifest·정본/derived view·시드/판본 보존, 미방문 지역 소진/이전과 tombstone 계약 및 U115 ECO06/EV06/EV09는 미실행 후속 검증. 따라서 이번 문헌 조사에서 성능을 확인했다고 표현하지 않는다.

## 2. 선행 연구 및 공개 기술 근거 F

| ID | 근거 | 적용 H 및 한계 |
|---|---|---|
| U116-S01 | [Handling multiple levels in agent-based models of complex socio-environmental systems: A comprehensive review (2022)](https://doi.org/10.3389/fams.2022.1020353), 공개 HTML 2절. Zoom 패턴의 aggregation/disaggregation transition function, 다중 수준 모델의 상호 작용 분류 | 상세화/집계 전환을 명시적 모델 계약으로 취급. 총량 일치가 행동/관계 일치까지 보장하지 않음; 원 논문의 전 모델/성능 재현 아님 |
| U116-S02 | [Multiple Resolution Modeling: A Particular Case of Distributed Simulation (2020)](https://www.mdpi.com/2078-2489/11/10/469), 공개 HTML §2.7~2.9 관련 설명. 일관된 핵심 속성과 여러 표현, 집계/상세화의 불일치/비용 문제 | 단일 권위 핵심 속성, 파생 표현과 제한된 전환의 개념 참고만. 분산/군사 응용과 실제 전술·공격/위험 모델은 전용하지 않음 |
| U116-S03 | [Cataclysm-DDA 좌표 문서](https://docs.cataclysmdda.org/c%2B%2B/POINTS_COORDINATES.html)와 공개 [Reality Bubble 관련 game.h](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/game.h) | 플레이어 중심 국지 지도/절대 좌표 분리 및 활성 영역 설계 참고. 원작의 모든 버전/외부 NPC 처리/저장 알고리즘을 확인한 것이 아님. 본 게임에서 비활성 지역의 필수 사건을 멈추지 않음 |
| U116-S04 | [SimPy Environments 4.1.2](https://simpy.readthedocs.io/en/stable/topical_guides/environments.html), peek/step/now 및 실행 경계 | U101/102의 event-driven 기준 비교. 실행 종료시각의 포함/배제는 기존 게임 계약에서 결정; SimPy가 원자적 게임 행동/저장/결정론 전체를 보장하지 않음 |
| U116-S05 | [SQLite R*Tree](https://www.sqlite.org/rtree.html), 공간 후보 조회·좌표 rounding/제약 및 동시 읽기/쓰기 제한 설명 | 메모리/저장소 공간 후보 색인 비교, 정확 geometry·실제 접근/지식은 후처리. 동적 전부를 R*Tree에 넣는 것은 기본 요구 아님 |
| U116-S06 | [Node perf_hooks](https://nodejs.org/api/perf_hooks.html), [process.memoryUsage](https://nodejs.org/api/process.html), [V8 heap statistics](https://nodejs.org/api/v8.html) | wall time, event-loop delay, RSS, heap/external/arrayBuffers 구분. 해당 Node 버전 지원/API를 고정; rss와 heap/arrayBuffers를 합산해 총량으로 표시 금지. 브라우저/WebView 수치로 일반화 금지 |
| U116-S07 | [MDN performance.now](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now), [Transferable objects](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects) | 단조 시계로 실제 지연 측정, worker의 ArrayBuffer transfer는 소유권 이전/송신측 detach. 작중 시간과 CPU 측정 시계 분리. 비동기/병렬 순서가 권위 사건 결과를 결정하면 안 됨 |

실제 원작 플레이, PDF 전문 분석, 현실 데이터/기기 실측, 새로운 엔진 실행 없음.

## 3. 오픈소스 직접 판독과 후보

| 후보 | 확인 근거/권리 | 적합성 및 제한 |
|---|---|---|
| [Flatbush](https://github.com/mourner/flatbush) | ISC LICENSE blob `0992d90e08521b139519e637c9425456c8a13c46`; README `59b67fac428cb7dd2d0db7b0ff61367067040259`; index.js `519386d76eea54d123076a2b222a4e49f8db1c96`. U107의 고정 후보/권리와 일치 | 정적 건물/영역 bbox의 packed Hilbert R-tree, ArrayBuffer. add/finish/from/search 계약. 이동 인물의 빈번한 갱신/권위 상태에는 부적합; bbox 후보 뒤 실제 geometry 및 상태 검수 |
| [RBush](https://github.com/mourner/rbush) | MIT LICENSE `48f0e8483ef0775559908e0dfbe06f55355d6621`, README `d06f2e7fd9dd86d447986f3c57c7dbed84c33551`, index.js `7a23e51ff45931420b95426c5b9f6f75e0cea2c0`. search/insert/remove, toJSON/fromJSON 확인 | 동적 공간 후보가 많은 경우. 일반 인물/물품의 장소별 Set이 더 단순한 기준. 같은 ID의 이전 위치 삭제/새 삽입, stale index/좌표 정확성 및 저장 후 rebuild 비교 |
| [Miniplex](https://github.com/hmans/miniplex) | MIT LICENSE.md `d64fd88f9a380571019d7a1316207412de1aba68`, README `dfd012e09487f0931d70a36603616b8a1619a87f`, [npm](https://www.npmjs.com/package/miniplex) 메타데이터. 초기 잘못된 owner 및 LICENSE 경로 404 후 올바른 파일 확인, 패키지 내부 경로 일부 미확인 | 기존 연구62 후보 재확인. 객체 중심 ECS/TS, 컴포넌트 조건에 맞는 entity 조회 후보. 기존 단순 Map/Set 및 권위 ID·action/event/저장 계약을 유지하며 국지 적용 비교 |
| [bitECS](https://github.com/NateTheGreatt/bitECS) | MPL-2.0 LICENSE `a612ad9813b006ce81d1ee438dd784da99a54007`, README `f7916c51ac1422ef1bbc4db610127ad7b9285fa1`, docs/Serialization.md `d16232539cbe6bb693bf43a06cebe62899518d91`. SoA/AoS/observer/snapshot 및 deserialization의 ID mapping 설명 확인 | typed array/구성 조회의 독립 비교 후보. 런타임 entity index와 저장용 stable ID 분리; 범위/정수 오버플로·참조 무결성/버전 보존 별도. MPL 파일 단위 의무·배포판 확인 전 채택 금지 |
| 기존 H3/SQLite/SimPy/Mesa/MapLibre | U107~115의 조사 및 위 공식 문서 재사용 | 공간 분할, 디스크 인덱스, 사건/ABM 비교, 지도 렌더링. 다섯 도구를 모두 런타임에 넣을 필요 없음 |

조회한 blob은 해당 파일 버전을 식별하며 upstream 전체 commit/릴리스·의존성을 동결한 것은 아니다. 코드/공개 예제의 모든 권리 검토, 설치, 전체 source audit, 실행/성능 측정 없음. 프로젝트 채택 우선순위는 최소 JS 기준 실측 이후 비교한다.

## 4. 세 축의 상세도 H

시뮬레이션 상세도(정책/상태 갱신), 렌더링 상세도(지도/화면), 저장/메모리 표현(활성 record/cache/외부 저장)을 분리한다. D26 고정 region/package/manifest·시드·판본과 논리 ID를 유지한다. 사용자의 지도 줌, 화면 위치/로드 순서, 현실 GPS/시간, 장부 조회가 세계 사건·난수/시간·실제 자원을 바꾸지 않는다. 관측 가능한 투영만 화면/추천/Storylet으로 제공. 표시는 simulation activation의 원인이 아니다.

| 후보 | 적용 대상 | 반드시 유지할 것 |
|---|---|---|
| L0 활성 상세 | 플레이어/동행·현장 상호작용, 실제 경쟁/중요 결정 | 개별 생리/필요·위치·소유/관측/관계·실제 행동/시간/예약 |
| L1 중요 개별 | 가족·과거 접촉·이력/약속·활성 사건 당사자 등 | stable ID 및 모든 의미 있는 이력, 기한/생존/유한 자원, 원거리라도 중요 상태 사건 및 필요한 판단 |
| L2 일반 개별 | 이미 생성/식별된 일반 인물/자산 | 개별 핵심 상태와 이력, 정확한 누적 갱신/사건·필요 시 제한 정책. 단순히 안 보인다고 동결하거나 익명화하지 않음 |
| L3 익명 배경 코호트 | 초기 명세에서 아직 개인 이력을 부여하지 않은 배경 인구와 동질 자산 lot | 배타적 수/잔량/특성별 분포, 이동·실제 이용/소비/손실·외부 유입. 이미 식별된 사람/물건의 과거를 없애는 용도로 사용하지 않음 |

L0~L3 번호·개수와 활성 반경/빈도/기기 예산은 설계 후보. 공간 거리뿐 아니라 동행/관계/약속, 직접 관측·보고/정정, 예약/작업·기한, 지역 이동/도착, 조건의 영향 및 다음 임계 시각으로 활성화한다. L1/L2의 개별 인물을 꺼내는 것은 상태의 복원 또는 표시/작업 상태 전환이지 새 인물 생성이 아니다. 중요한 개인을 삭제하지 않고 데이터가 메모리에서 내려갈 수 있도록 명시 저장/조회. 정확한 정책을 유지한 축약과 근사 행동 정책을 구별한다.

### 4.1 단일 권위 상태 및 전환

- 권위 핵심: run_id, stable entity/asset IDs, 실제 위치/생존·소유/내용물/잔량/품질·약속/예약/진행/기한·관계와 개인별 근거/수신·과거 event IDs. 익명 코호트는 cohort_id, 분류/위치/정원·특성 bin별 인원, 명시 공용/동질 예산과 이동/손실 이력. 동일 인물을 별도 코호트 수에 중복 포함하지 않는다.
- 시간/사건: 같은 now, pending event IDs/revisions, RNG key/시나리오 외생 이정표, 이미 적용/실패한 결과, 해당 개체의 last_update. 활성화 전 권위 세계를 현재 작중 시각까지 사건 순서대로 맞춘다. 다른 지역의 공용 자원 예약/거래/이동/보고 등 중요한 원격 사건을 필요한 시각에 처리. 장시간 행동/턴 중단과 U102 임계 예약 재검수를 재사용한다.
- 정확 모드 전환: 동기화 → 현재 상태/예약·참조 확인 → cache/표현 변경 → 필요시 index/후보 재구축. 입력/모델·외생 사건·작중 결정 경계가 동일할 때 동일 결과를 요구. 거리 때문에 원래 의사결정 시점이 생략되면 이는 별도 근사 모델이지 정확 모드로 계산하지 않음.
- L3→개별: 현재 코호트의 잔여 인원/동질 자원 및 명시 조건에서만 실체화. 인원/해당 예산 감소와 stable ID 생성·기초 상태를 원자적으로 기록한다. 당시 명시된 집단 과거와 개인별로 기록된 사실을 구별. 코호트에 없던 개인의 과거 약속·관계/기억을 사실처럼 소급 생성 금지. 개인 생성 시점과 seed key 고정, 이후 재방문으로 재추첨 금지. 전환이 발생하지 않아도 코호트의 실질 사건/유한 변화가 진행.
- 개별→저비용 저장: 해당 ID/의미 있는 이력/미결 의무·정보 상태 유지. 개인의 관계·물품 소유·행동 이력이 있으므로 단순 인구 총량으로 역변환 금지 권고. 메모리 축출/재로딩은 사실의 추가/삭제가 아니라 저장 표현 전환.
- 화면에 보이기 때문에만 world truth를 생성/소비하거나 중요 인물의 사망/이동/예약 만료를 뒤집지 않는다. NPC가 있는 지역의 상세화 자체를 플레이어에게 알려주지 않는다. 숨은 정보에 의한 후보/타이밍/장식의 간접 누출 검수.

### 4.2 작성 반례 P (실행 아님)

A지역의 명시 인물 P·N 2명 및 익명 배경 코호트 8명, 인구 10. 지역 Q 12단위(개인 P2, N2, 공용 G4, 배경 코호트 B4). N에게 미래 약속/관계 및 직접 관측이 있음. L0→L1로 N을 내리더라도 N의 ID·이력·자산 2 유지. 원격에서 N이 G로 1 이전하고 B가 1 소비하면 P2/N1/G5/B3, 총11. 코호트에서 새 인물 K 1명과 B의 Q1을 명시 분리하면 명시 인원3, 배경7, P2/N1/G5/K1/B2, 총11. N을 다시 활성화하거나 K를 다시 만나는 경우 인원/잔량·약속/기록 변경 0. K에게 N의 과거 직접 관측을 자동 상속하지 않는다. 원격 소비/이전 및 상세화가 별도 원인/ID라는 수동 산술 사례일 뿐 엔진 검증 아님.

평균 반례: 합성 인물 2명의 가상 필요 잔량이 0/100인 경우와 50/50인 경우 평균 50은 동일하지만 임계값 10 이하의 인원은 각각 1/0이다. 집계 평균만으로 기한/위험/미충족을 판정하면 오차 발생. 취약성·임계/상태 bin 또는 개별 핵심 보존, 정확 경계 전 승격을 비교. 이는 실제 의료·생존 임계값이 아니다. 관계/희소 자원·의사결정과 실제 행동의 비선형성에서도 평균만으로 재현 불가.

## 5. 알고리즘 후보 H

- LOD01 사건 기반 정확 갱신: 전수 tick의 기준과 heap/시간창·revision 무효화, 구간 단조/상수율의 closed form 비교. 임계 통과/중단·새 조건·자원 공유의 경계를 정확 처리할 수 없는 구간은 잘게 나눔. 모든 상태에 동일 lazy 식 적용 금지. stale heap/compaction의 비용 계측.
- LOD02 희소 색인/변경 의존 갱신: region→entity/asset Set, event type→적격 template, fact/claim scope→관련 인물/관측/규칙, directed relationship adjacency, pending commitment→참여자 및 기한. 현재 정본 ID·권리/관측으로 필터, 실제 원인만 dirty. 전수 기준 대조 및 index update/rebuild 비용 포함. static geometry와 동적 객체 색인 분리; 좌표 bbox/거리만으로 실제 경로/접근 확정 금지.
- LOD03 중요도 기반 활성 set: 근접/관계/약속/중요 관측/임계·실제 상호작용이 활성 조건. 시뮬레이션이 정한 작중 경계·안정 ID 순서, 명시 진입/이탈 조건(hysteresis, 중요 의무 우선)으로 반복 전환 억제. UI frame/zoom이나 CPU 부하 자체로 권위 행동/생존 결과를 변경하지 않음. 긴급/필수 사건 처리 한도를 몰래 건너뛰지 않음.
- LOD04 익명 코호트/유한 budget: 명시 배타적 인구·동질 자산, 특성 bin/임계 분리, 이벤트 기반 실제 유입/소비/이동/분배. 개별화 후 재집계를 통한 사실 소실 금지. 기준 ABM과 통계적 결과/오차 검증. 개별/코호트의 동일 공동 원천을 서로 독립적으로 사용할 수 없음.
- LOD05 저장/지연 실체화: U111 snapshot/partial history·stable IDs/manifest 및 delta/tombstone. 캐시/공간/관계 색인은 필요 시 rebuild. 파생 색인을 권위의 두번째 사본으로 취급 금지. 미방문/미표시/미상/소진/부재 구별. 의미 있는 이력·약속·관측을 archive하더라도 참조 가능하게 유지하며 안전한 이력 축약의 기준은 별도.
- LOD06 데이터 구조/배치/실행 분리: 기존 Map/Set 객체형 → hot component의 typed array/SoA/필요시 ECS 후보. 위치/시각/량의 단위·범위 및 정밀도/overflow, stable ID mapping, 메모리/GC·serialization 비용 포함. 처음부터 ECS 전환·멀티스레드 도입을 요구하지 않음.
- LOD07 UI/worker/commit 경계: 순수한 읽기 전용 후보 계산·지도 전처리와 정본 변경 분리. 단일 권위 writer, 계산된 제안의 snapshot revision과 안정 순서 확인 후 T02/T03 적용. worker 전달/복사/버퍼 소유권 이동·GC/메모리·저장/실패 처리 비용 계측. 늦은 결과 폐기/재검토, wall clock·완료 순서로 게임 RNG/행동 결정 금지. 턴제 UI의 응답성과 작중 시간 진행 분리. 실제 네트워크/서버/LLM 불필요.

권고 H: 먼저 LOD01/02/05로 개별 모델의 정확 경계 및 비용을 최적화한다. LOD03의 중요도/갱신 정책이 행동 결과를 근사하는 경우 검증, LOD04는 전수 기준과 장기 오차 비교 후에만. LOD06/07은 프로파일에서 병목이 확인되면 비교. 배경 세계 인구를 실제 도시 전 인구와 일대일로 정밀 모사하지 않는다. 세부 필요·사회/정보·서사·공급/기관 및 물품 정의는 기존 계약 유지.

## 6. 검증 설계와 계측 V (미실행)

**정확성 vs 근사:** 같은 정책/입력/seed와 작중 결정 경계의 전수 모델(A) vs 사건/index 정확 모델(B)에서 권위 상태·필수/행동 trace·개인별 공개 projection·저장/복원 비교. 후보 (C) 개인+코호트/제한 행동 정책은 동일 seed로도 모델 의미/난수 소비가 달라질 수 있으므로 A와 모든 개인 trace 동일성을 일반 요구하지 않는다. 대신 자원/인구/ID·약속/관측/원인·시계의 불변식은 정확하게 요구하고, 배경 집계 분포/미충족·기회·경계 이동 및 중요한 결과의 차이/신뢰구간을 여러 seed에서 비교. 허용 근사 오차/보존해야 할 선택 기회를 실제 비교 전에 명시한다. 대조의 두 모델이 동일 결함을 공유할 수 있으므로 독립 수동 반례도 사용.

| ID | 후속 확인 |
|---|---|
| LV01 | U101/102와 실제 Node/browser 고정 환경에서 전수/heap/lazy/region index 정합성과 비용 재현; 상태·trace·누락 임계, stale heap/compaction 및 후보 정렬 |
| LV02 | 개별 핵심 상태/ID 및 실제 자산/포함·소유/약속·수신 이력의 활성/비활성·메모리 축출/복원·재방문; 빈손/소진/tombstone·원격 이동 유지 |
| LV03 | 같은 작중 입력/seed에서 지도 줌, 표시/청크 로드 순서·현실 GPS/시간·UI 열람만 변화; world state/clock/RNG 및 관측 권한 불변 |
| LV04 | 익명 코호트→개별 원자적 전환의 잔여 인구/동질 예산 및 원천 ID, 같은 tick의 이동/소비/유입/예약·공용 자원 경쟁. 과거 개인 이력 생성/삭제 금지 |
| LV05 | 원거리 가족/약속·수신/정정·기한·생존·공급 사건. 중요도 활성/이탈·경계 반복 및 UI에 의한 정보 누설 없음 |
| LV06 | 평균/임계 및 비선형 관계 반례, 분포/미충족·거래·이동·서비스/사망 지표의 근사 오차, 30/90 합성 작중 주기·복수 seed; 허용 오차 미정 |
| LV07 | 정적 bbox/동적 위치 및 실제 경로/장소, region Set/Flatbush/RBush/SQLite 중 필요한 경우에만 비교; 후보 누락/오탐 후처리 및 업데이트/rebuild·메모리 비용 |
| LV08 | Map/Set vs 선택 ECS/SoA, 수치 범위·안정 ID/참조/저장, runtime index 재사용/overflow; 실측 없이는 승자 결정 금지 |
| LV09 | 동일 입력에서 single writer+worker 순수 제안 비교, 응답 순서/취소/오래된 revision·ArrayBuffer 전송·복사·오류 복구 및 출력 hash/관측 일치 |
| LV10 | 100/1000/5000/10000 합성 인물, 별도 명시 자산/lot 수·관계 edge 밀도·후보/보고량·지역 수·활성 비율/이동 빈도를 기록; 과거 실험 규모를 실제 출시 목표로 고정하지 않음 |
| LV11 | save/load 중단·판본/manifest, snapshot+history/압축/인덱스 rebuild 비용, 장기 기록 증가/원자성. 외부 지도/기기/권리/제품 통합은 별도 |
| LV12 | 실제 지원 기기/브라우저/WebView에서 턴별 p50/p95/p99 및 최악·취소/중단 응답, 지도 UI/입력 지연, peak RSS/heap·저장 용량/초기 로드·저장 복원, 사용자 체감·발열/배터리 비교 |

계측 후보: 동일 고정 입력/시드·코드/규칙 판본과 환경(기기/OS/Node/브라우저/전원 상태)을 기록, 초기 로드와 warm run 분리, 여러 반복/seed, 측정 순서/GC 영향 기록. 기능/조건 평가 호출·후보 방문·큐 크기/stale 수·정보/관계 edge 수·활성 전환 수·전환 비용·작중 진행량은 알고리즘 계수; wall-clock ms, RSS, heapUsed/arrayBuffers/external, 실제 저장 바이트, 사용자 명령→응답 및 지도/UI 지연은 별도. Node와 브라우저 값, 전체 프로세스/JS heap/그래픽 메모리를 섞지 않는다. p95/p99는 충분한 표본의 실제 관측이며 한 번의 수행 시간으로 추정하지 않는다. 기기별 목표 예산(예: 통상/장기 턴 최대 지연, peak RAM, save growth)은 지원 플랫폼과 실제 기준선·사람 관찰 후 결정; 이번 연구에서 FPS/메모리/CPU 수치를 제품 목표 또는 검증 결과로 승인하지 않는다.

## 7. 결론 및 이관

기존 U101/102/106의 좁은 실제 실험 근거는 유지한다. 이번에는 7개 공개 근거 항목·4개 오픈소스 원문/라이선스 재확인, 세 축/네 수준, 7개 알고리즘 후보, 2개 수동 반례 및 12개 미실행 검증을 정리했다. 신규 설치/실행/벤치마크/실제 지도/GPS/제품·DB 변경 없음. 제품 구현 채택, 대상 기기·예산/정확성·근사 오차의 승인, T07 완료가 아니다. T01~10/CAT00/R00 미완료, #16 C00 종료 및 R8/12 이력, 미정31규칙/1,119칸 및 D24/D25/D26/U87/U21 보존. 다음 U117 T10: 기존 기술 조사/실험/설계 H/사용자 확정 D 구분, 시스템 계약·최소 제품/연구 검증의 통합 명세와 의존성·라이선스·비용·미결정 장부/실제 이슈 재감사. 제품 개발은 승인 전 재개하지 않는다.
