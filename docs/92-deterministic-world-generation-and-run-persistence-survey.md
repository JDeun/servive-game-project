# U111 — 결정론적 월드 생성·지연 실체화·회차 저장 지속성 선행 조사

2026-12-02 KST. 기준 `e8cb3f0f5bc726fadb5798de50bb24c58025218b`. 사용자 조사 우선 요청 유지. [연구88](88-procedural-world-generation-open-source-survey.md), [89](89-korean-geodata-source-and-integration-survey.md), [90](90-location-based-games-and-fixed-region-scope-survey.md), [91](91-finite-initial-stock-and-population-allocation-survey.md) 후속. #15 T05/T01/T02/T07/T10, #17 CAT00, #9 R07, #2 R00 연결. 싱글플레이 턴제·D26 시작 배경 지역 고정·D24/D25/U87/U21 유지. 문헌/고정 라이선스·기존 소스 판독만 진행. 신규 실행/설치/원천 파일 다운로드·제품 코드/DB 변경 없음.

## 1. 기존 저장 계약의 실제 코드 확인

- [core.mjs](../src/simulation/core.mjs) blob `ef0b09239ff53f98191ae87ab2f31bc7cb4b79c0`: 1~19행 설정 검증/복제 및 이벤트 정렬, 73~92행 prepare에서 고정 설정의 world.places와 saveVersion/configBinding, 작중 시각·eventIndex/seq/관측/이력의 초기값을 설정. 417~418행 save/restore 위임. 현행 제품 시제품은 주어진 설정의 재고를 복제하는 모델이지 실세계 지역을 컴파일하는 절차적 생성기가 아니다.
- [contracts.mjs](../src/simulation/contracts.mjs) blob `fb0d2c530f9e9d278d25d14ee23e205a0bd3ec5a`: 7행 core-save-v0.2, 64~68행 재귀 canonical(객체 키 정렬·배열 순서 유지), 197행 canonical-json-v1: + 전체 cfg의 문자열 binding, 202~203행 버전 및 전체 설정 일치, 235~243행 고정 장소 정의 검증, 298~310행 save/restore. 이는 현재 설정의 정규 문자열이지 SHA-256 해시 또는 RFC8785 완전 적합/서명·디스크 원자성 검증이 아니다.
- [save-contract.mjs](../tests/save-contract.mjs) blob `89a91771bd448de6f1f3a135765f1d2aecd0a73d`: 29~60행 round-trip/계속 진행, 동일 id/version에서 설정 차이 거부, 객체 키 순서 독립·설정 복제/화면 투영 분리. 기존 시험 본문 읽기만 했으며 실행 수에 합산하지 않는다.

기존 계약을 보존하고 U100/102/103/104/106의 권위 상태·이벤트/예약·실제 자산·회차 binding/관측 연구 계약과 연결할 H를 작성한다.

## 2. 난수/판본/저장의 근거

- **U111-S01 [seedrandom](https://github.com/davidbau/seedrandom/tree/4460ad325a0a15273a211e509f03ae0beb99511a)** — prior fixed README; released README rechecked; MIT (prior review). 명시 문자열 seed 및 state 저장·복원. 순차 난수열이므로 다른 소비 순서까지 독립적이지 않음.
- **U111-S02 [Random123](https://github.com/DEShawResearch/random123/tree/9545ff6413f258be2f04c1d319d99aaef7521150)** — official README/docs and pinned LICENSE read; BSD-3-Clause 계열, LICENSE blob c6094acaf20c26df516f01549101dabc7fde5c93의 세 조건 확인. Philox/Threefry 등 counter+key 기반 순서 독립 난수. C/C++ header 라이브러리. JS 포트/실행·통계 품질 검증 안 함.
- **U111-S03 [pure-rand](https://github.com/dubzzz/pure-rand/tree/809713296208a3bf073df13e8aeccd64c699563e)** — pinned README and LICENSE read; MIT, LICENSE blob 7f3e3558f6200ddf1eb93879e250a9f379f27820. 명시 seed, uniformInt, generator clone/pure wrapping 및 jump 예시. 실제 고정판 실행/seed 폭 및 state 직렬화 계약 검증 안 함.
- **U111-S04 [RFC 8785 JCS](https://www.rfc-editor.org/rfc/rfc8785.html)** — official informational RFC text. I-JSON 제약과 ECMAScript primitive serialization, UTF-16 순서의 재귀 객체 키 정렬; 배열 순서 유지. 게임 ID/입력 의미의 정규화는 별도.
- **U111-S05 [CDDA Developer FAQ](https://docs.cataclysmdda.org/DEVELOPER_FAQ.html)** — public developer documentation; unpinned. 활성 map과 submap 저장/로드, 기존 방문 submap 재사용 및 overmap 설명. 현재 원작 전체 알고리즘·성능/권리 아님. 무한 지도 확대는 D26에 적용하지 않음.
- **U111-S06 [CDDA points and coordinates](https://docs.cataclysmdda.org/c%2B%2B/POINTS_COORDINATES.html)** — public developer documentation; unpinned. map square/submap/overmap terrain/overmap 및 저장 단위의 분리. 원작 크기·코드·데이터 채택 없음.
- **U111-S07 [SQLite atomic commit](https://www.sqlite.org/atomiccommit.html)** — official documentation. rollback journal과 원자적 commit의 전제 및 디스크/파일시스템 관련 한계. 실제 기기/래퍼 내구성 실험 필요.
- **U111-S08 [SQLite WAL](https://www.sqlite.org/wal.html)** — official documentation. WAL/rollback 선택과 checkpoint, WAL 파일의 지속성·복사 주의. 단일 플레이어에 WAL 필수 아님. 채택 시 판본·설정/복구 검증.
- **U111-S09 [SQLite Backup API](https://www.sqlite.org/backup.html)** — official documentation. 일관된 DB 백업을 위한 API, 외부 파일 복사 시 동시 쓰기/전원 중단 등 문제. 플랫폼 바인딩 지원 확인 전 미채택.
- **U111-S10 [SQLite PRAGMA](https://www.sqlite.org/pragma.html#pragma_user_version)** — official documentation. user_version 등 DB 관리 필드 후보. 애플리케이션 schema/recipe/map 버전은 별도이고 SQLite가 migration 의미를 판단하지 않음.

Random123 [공식 README](https://github.com/DEShawResearch/random123/blob/main/README.md) 및 [공식 문서](https://random123.com/releases/docs/)는 key/counter 기반 CBRNG의 결정성을 설명한다. 원 논문 PDF 전문 분석 또는 특정 알고리즘의 JS 구현/통계 벤치마크는 하지 않았다. pure-rand의 고정판 README와 LICENSE, Random123의 고정판 LICENSE를 직접 읽었다. 라이선스 표시가 전체 의존성 또는 제품 배포 승인인 것은 아니다. seedrandom U107의 판본을 재사용. CBRNG는 암호 난수나 인증 목적에 사용하지 않는다. 순차 PRNG와 jump/substream도 비교 대상으로 남기고 특정 알고리즘 채택은 확정하지 않는다.

## 3. 생성 난수와 실행 난수의 책임 (H)

| 방식 | 장점 | 한계 |
|---|---|---|
| 단일 순차 PRNG | 가장 작은 기준 구현 | 호출 순서·추가 난수 사용에 민감 |
| domain별 PRNG stream | 물자/NPC/사건 간 불필요한 결합 감소 | 동일 domain 내부 호출 순서 및 stream partition 보존 필요 |
| 안정 키로 파생한 객체/슬롯별 substream | 초기 후보를 필요에 따라 재현 | 파생 seed 폭/충돌·키 및 버전/분포 매핑 검증 필요 |
| counter-based RNG | 키와 논리 draw index에서 값을 직접 접근 | key/counter 설계·충돌/word 변환·분포와 라이브러리 검증 필요; 전역 제약을 해결하지 않음 |

H: 동일한 immutable generation recipe/version + seed + 명시 domain + 안정 지역/객체/슬롯 ID + 의미 있는 drawIndex의 tuple을 형식적으로 정의한다. 타입과 길이를 구분하는 인코딩 또는 고정 배열 구조(예: ["asset-slot-v1", regionId, siteId, slotId, drawIndex]); 구분자 없는 문자열 결합/절단·동일 숫자/문자 키 혼용을 피한다. 다른 기능의 키가 동일 seed 공간으로 붕괴하지 않도록 seed 폭과 충돌 정책/검증을 둔다. 결과의 범위, 정수 추출/가중 분포의 구현 판본, 후보 및 동점의 안정 순서도 고정. hash-to-int 단순 modulo 편향을 방지하는 방법/검증은 후속. localeCompare, 환경별 수치/정규화, 비결정적 enumeration, 날짜/실제 시계·UI의 추가 난수 소비에 의존하지 않도록 한다. 모든 seed/algorithm/version/키는 재현 목적이며 암호적 안전·실제 확률 품질은 별도.

생성 시드로 초기 세계를 한번 결정한다. 작중 행동 및 외생 사건은 별도 RNG domain·명시 논리 event/action ID와 draw index(또는 저장된 RNG state/결과)를 사용한다. 이미 처리된 이벤트는 새로 추첨하지 않는다. 동일 입력/선택 이력에서 재현하는 계약이지 다른 플레이 선택에서도 같은 사건 결과를 강제한다는 의미 아님. 무작위로 결과가 겹치는 것은 가능하므로 다른 seed가 반드시 다른 모든 결과를 만들도록 주장하지 않는다. 다중 실행기의 정확한 cross-platform replay, event key 부여 및 난수 분포 검증은 미실행.

**중요 반례:** 각 장소에서 같은 seed 기반으로 후보를 생성하더라도 유한 원천 1개를 A와 B가 모두 요구하는 상황에서 첫 방문 순서대로 원천을 소비하면 최종 배분이 다르다. 전역 예산 및 공유 제약은 초기 manifest에서 안정된 대상 순서/배정 정책으로 결정해야 한다. 초기 세부 객체의 생성 순서와 실제 플레이 결과의 순서는 서로 다른 계약이다. U110의 matching/min-cost flow/CP-SAT 후보를 사용할 때 solver 판본/동점/중단 결과 및 실제 배정 manifest를 기록한다. 난수 순서 독립성과 전역 배정의 순서 독립성을 혼동하지 않는다.

## 4. 초기 명세·지연 실체화·현재 상태

| 계층 | 보존 항목 H |
|---|---|
| RegionPackage | 지도 원천·판본·coverage/경계·정적 객체/연결·권리/출처, 파일 digest |
| GenerationRecipe | schema/catalogue/scenario/solver/RNG 및 분포·정렬/키 정책 버전 |
| RunBinding | runId + 고정 region/package/recipe/seed + initial manifest identity, 시작 조건 |
| InitialManifest | 이미 결정된 시설/가구/인물 및 유한 원천/개체/소유/초기 위치·상태·외생 일정. 시작 입력/준비 결과 구분 |
| RunState | 현재 작중 시각/위치·실제 자산/소유/소모/손실·관계/관측·진행 작업/예약/대기 사건·순서·RNG 및 처리 ID·종료 상태 |
| DerivedView | 지도 화면/LOD/cache/안개·인물별 정보, 권위 상태의 비공개 정보와 분리 |

권고 H: 첫 범위는 초기 유한 배분과 논리 개체 ID/장소·상태를 모두 결정한 manifest를 저장하고, 그래픽·상세 내부 표현/현재 조회를 필요할 때 materialize하는 구조를 기준으로 비교. 더 큰 지도에서는 실제 크기/생성시간 비용을 측정한 뒤 초기 recipe+확정된 배분 및 sparse delta/tombstone로 압축하는 대안을 검토. seed만 저장하고 재로드 시 최신 데이터/라이브러리로 다시 생성하는 방식은 기존 회차를 복원하지 않는다. 공간 패키지의 일부를 아직 로딩하지 않았더라도 해당 개체가 소유 이전·소진·폐쇄·관계 변화 등의 작중 사건에서 제외되지 않는다. 삭제/소모/이전 개체를 누락으로 해석해 원래 장소에 되살리지 않도록 tombstone/명시 상태, 전역 단일 ID와 위치, 미실체화/미관측/소진/부재를 구분. 장소 개별 부재를 전역 삭제로 오인 금지. 현재 정본을 직접 조회하고 화면 cache로 새 자산을 생성하지 않는다.

작성형 반례(실행하지 않음): A 장소의 초기 가상 자산 Q가 작중 5분에 NPC 소지로 이전된 뒤 플레이어가 10분에 처음 방문한다. 초기 명세는 Q의 출발 위치가 A였다는 근거이며 현재 재고는 0. Q의 유일 현재 위치/잔량과 이전 이력을 보존해야 한다. 미방문 또는 렌더링 상태를 근거로 초기 Q를 다시 생성하면 두 개가 된다.

## 5. 저장과 업데이트의 경계

JCS(RFC8785)는 정규 직렬화 참조. 원본 바이트 해시/정규화된 논리 manifest 해시를 구분한다. key 정렬만으로 배열 의미/숫자/Unicode/중복 키 등 적합성 보장 아님. 자료별 정규 ID/좌표/단위/순서/유효값 검수 정책 및 digest 형식을 버전으로 정의. SHA-256 같은 digest는 일치/손상 검출 후보이지 신뢰하는 서명/위조 방지·권리 확인의 대체가 아니다. 지도/recipe/초기 명세와 현재 상태를 구별하고 외부 expected manifest/정확한 schema와 참조/ID/원천/순서 불변식을 확인.

| 저장 후보 | 비교 기준 |
|---|---|
| 현재 검증된 JSON 상태 계약 | 작은 월드 기준, 메모리 복제/JSON을 디스크 crash safety로 간주하지 않음 |
| JSON checkpoint 교대/임시 파일+교체 | 해당 플랫폼의 쓰기 완료·flush/rename·이전 복사본/실패 복구 검증 필요 |
| SQLite 단일 회차 DB transaction | 여러 자산/예약/사건/관계·시각의 commit 단위, 파일 내구성/백업을 검증할 후보 |
| snapshot+부분 이력 | 추적/재현과 비용 비교, 완전 event sourcing을 기본 요구하지 않음 |

WAL은 쓰기/읽기 성능 조건에 따른 옵션이며 단일 플레이어에 필수 아님. rollback/WAL 및 synchronous 등 실제 설정·플랫폼 API·파일시스템에 따라 내구성 달라질 수 있음. WAL 파일에는 미checkpoint 변경이 있을 수 있으므로 메인 DB 파일만 복사하는 방식 대신 일관된 백업/닫기·checkpoint 계약을 검토. 원자성의 경계는 회차 DB 트랜잭션이며 다른 파일/지도 패키지/회차 외 보상 장부와의 동시 원자성은 별도. 예: 회차 끝 결과와 다회차 포인트는 종료 ID의 멱등 처리 및 복구 검증 필요. 실제 디스크 쓰기·강제 종료/용량 부족·복원/백업 및 기기 성능 미실행.

호환성 H:
- 지도/카탈로그/생성 규칙 업데이트는 기본적으로 **새 회차**에 적용. 활성 회차는 고정된 map/recipe/manifest 및 기존 의미를 유지.
- 저장 포맷만 변경될 때는 명시적으로 지원하는 schema migration을 복사본에 수행하고 기존 회차 binding/ID/원천/현재 상태·예약/관측을 검증 후 전환. 과거 저장 지원 범위는 미결정, 지원하지 않는 버전은 이유를 표시하고 이전 원본을 보존. 기존 Core의 명시적 거부 정책을 자동 변경하지 않음.
- 초기 세계 recipe 변경과 save schema 변경을 혼동하지 않음. 권리/개인정보 삭제 요청 등으로 기존 지도 스냅샷을 유지할 수 없는 상황은 사전 안내·지원/종료·삭제 등의 별도 정책 검토. GPS/지도 갱신으로 조용히 다른 세계로 대체 금지.
- 회차 시작 ID/동일 seed의 비교 재현/새 회차 ID를 구별. 종료 뒤 작중 사건 처리와 초기 생성 중복을 방지. UI 표시는 저장된 실제 상태나 권위 관측에 따르며 실제 시각으로 진행하지 않음.

## 6. 검증 계획 및 선행 조사 이관

| 후속 검증 | 수용 기준 |
|---|---|
| 난수/정규화 | 같은 recipe/seed 및 키에서 동일 값; 명시 키 인코딩/동점/버전·정수 범위; 추가 UI/다른 domain 호출의 무영향; 고정 test vectors |
| 초기 유한 배분 | 동일 region/recipe/seed에서 입력/로딩 순서 변형에도 동일 초기 manifest, 희소 역할/공유 예산·실제 ID/소유/잔량 검증 |
| 지연 표현 | 미방문 지역의 소모/이전·원격 사건 후 첫 조회, 반복 재진입·LOD 전환에서 현재 상태·개체 보존 |
| 저장 복원 | 예약/진행 작업·대기 사건/RNG·관측·현재 권위 장부, 입력 이력 동일 조건에서 연속 실행과 비교 |
| 판본/손상 | 다른 지도/recipe binding 및 잘못된 ID/원천/참조·누락 거부, 허용 migration 전후 불변식 |
| 저장 내구성과 종료 | 강제 종료/쓰기 실패·디스크 부족 및 백업 복원 시 완전 이전/새 checkpoint; 회차 종료 이후 진행/보상 재처리 방지 |
| 실제 비용/품질 | 원천 자료 권리 및 대표 표본, 초기 생성/저장 용량/CPU·메모리/로딩 지연, 모바일·PC와 사람 관찰 |

U107~111의 T05 선행 문헌 조사 묶음: 실제 GIS/OSS 후보, 한국 원천 및 권리, GPS/지역 범위, 초기 배분, 결정론/지연·저장 지속성을 연결했다. **선행 조사 결과의 문서화는 했으나 T05 전체 연구 완료나 구현 승인 아님.** 실제 원천 확보/권리·실제 GIS 품질, 외부 패키지, 알고리즘 실험, 제품 저장/기기 및 사용성 검증은 남는다. U111에서 실행 실험/정량 성능 측정 없음. 향후 조사 우선 원칙을 유지해 남은 T01~10/CAT/R07/R00의 기술 질문과 기존 근거를 재감사하고, 중복·해결된 문헌과 실제 검증 과제를 분리한다. T05 최초 통합 생성 실험을 할 때는 승인된 작은 가상 표본과 최소 의존성 기준을 먼저 비교한다. 사용자 결정 D26 및 U21/D24/D25/U87 유지.

[구조화 조사 장부](research-data/deterministic-world-generation-research-register-v0.1-2026-12-02.json).
