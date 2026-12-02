# U140 — 연구 재현·실제 검증·배포 및 종료 게이트

2026-12-02 KST. 기준 main `623dfa402d34e26cc3d478ca7f6de1072f03100d` U139. [U137 통합 감사](119-integrated-technical-audit-and-transition-gates.md), [U138](120-canonical-world-interface-and-transition-contract.md), [U139](121-first-scenario-catalogue-scope-and-finite-manifest-study.md), [U116 LOD](97-simulation-lod-aggregation-and-performance-survey.md), [R12 연구45](45-first-scope-platform-and-production-study.md), 기존 R07/R10/R11/R00 및 T/CAT. [구조화 장부](research-data/research-reproduction-and-release-gates-v0.1-2026-12-02.json). 싱글플레이 턴제, D24/D25/D26/U87/U21 유지. 사용자 승인 이전 연구 단계. 최종 플랫폼/가격/제품 범위·기기 실측/법률 의견/실제 입점/결제 아님.

## 1. 실제 재실행 및 기존 제품 CI

기준 [CI #46839755426](https://github.com/JDeun/servive-game-project/actions/runs/46839755426) completed success; job/step에서 Node22 Ubuntu의 기존 npm test(8 suite)와 Chromium test:browser 성공 확인. 연구 실행은 해당 CI에 포함되지 않음.

격리 JS에서 고정 main의 기존 원본 함수 본문 재실행. U126은 실제 termination/contracts/Core를 ESM 책임별 별도 scope와 명시 의존성으로 연결, U131은 고정 Yuka 원본 모듈, U136은 고정 U135 이하 연쇄 및 tinyqueue/ngraph.path/Graphlib를 실제 사용, U139는 고정 실제 입력 7개를 사용. 새 독립 상태 엔진 작성 없음. 역사적 결과의 실행 보고 구조와 비교(객체 키 정렬, 배열 순서 보존). U126의 저장 보고서에만 추가 기록된 sourceCommit/sourceBlobs/execution 3개 metadata 제외, 다른 필드/배열 모두 비교. 나머지는 전체 실행 JSON 일치.

| 실험 | 재실행 | 구조 일치 | 범위 |
|---|---:|---|---|
| U119 | 22/22 | 일치 | trusted label mock; no actual classifier/model |
| U126 | 26/26 | 일치 | actual existing Core, compatibility adapter; in-memory only |
| U131 | 24/24 | 일치 | actual pinned Yuka and U130; separate policy experiment |
| U136 | 25/25 | 일치 | actual U135 nested runner and LOD; homogeneous scale kernel, not full NPC product |
| U139 | 20/20 | 일치 | actual scenario/catalogue files; manifest and finite allocation, not actual GIS/runtime |

5개 상위 보고서 모두 일치. 중첩 회귀/규모/seed를 합산하지 않으며 모든 이전 코드/제품/실세계 입력·LLM을 재실행한 것은 아님. U136의 16 규모/960turn 및 기존 보고의 계수는 동일 의미. 기존 Core 소스의 초기 단일 scope 로딩에서 own 중복 선언 오류가 났고 별도 module scope로 수정한 뒤 U126 재실행 성공. 제품 코드 오류 아님.

[연구용 재현 runner](../experiments/u140-reproduce-research.mjs)를 작성. 현행 Node22의 실제 CLI를 읽기 전용 호출하도록 하며 source/report 파일 26개와 외부 원본/라이선스 16개의 Git blob 바이트 SHA-1 검수. 아래는 사용 방법(실제 외부 checkout을 해당 pin으로 준비한 뒤 사용; 본 runner는 다운로드/설치하지 않음).

```sh
node experiments/u140-reproduce-research.mjs /path/to/yuka /path/to/tinyqueue /path/to/ngraph.path /path/to/graphlib
```

외부 고정 checkout:

- yuka: https://github.com/Mugen87/yuka/tree/10591304811222d6856020d5de129b39ef43b58d
- tiny: https://github.com/mourner/tinyqueue/tree/6f4349d466d79c6ccd3d243f26356efd65ac5b05
- path: https://github.com/anvaka/ngraph.path/tree/3dba5d04ace3317b487bee1f6e0e614ae57cd4f5
- graph: https://github.com/dagrejs/graphlib/tree/b68a0f9131f35ce08b59a66f37b90e7d2de792e6

원본/라이선스·보고서 불일치, 실행 nonzero/timeout, JSON/검사 수·순서·detail mismatch는 실패. 로컬 결과를 기존 기대값으로 자동 덮어쓰지 않음. 비교 함수의 정상/음성 테스트 **8/8**를 격리 JS에서 실행. 이 중 report 동등성 검사는 새 게임 엔진 시험 아님. 현재 **native Node CLI runner 및 파일 byte SHA 재계산은 미실행**(격리 JS의 고정 GitHub metadata와 실행 비교만 완료), 기존 CI 변경 없음. native runner를 실제 실행하여 report/환경/실패의 재현성을 확정하는 후속 게이트 G04 유지.

## 2. 실제 성능·저장·UX 평가 H/V

| ID | 대상 | 입력 | 계측 | 합격/이관 |
|---|---|---|---|---|
| B01 | 현재 제품 기준선 | 기존 3 겨울 시나리오, 실제 명령과 종료/중단/복원 | npm/브라우저 pass, 동일 관측/상태 trace, 장치·Node/browser version, cold/warm | 기존 의미의 무의도 변화 0; 허용 변경은 별도 판본 |
| B02 | 새 권위 엔진 V1~4 | U138 X01~09, 실제 선택/배정/충돌, 여러 시간창·저장 후 연속 실행 | turn wall-time p50/p95/p99, peak RSS/heap, allocation/GC, event queue/stale, actual save/restore bytes/ms, journal growth | 재고/시간/원천/ID/정보/권한 보존, 사망·종료 경계, 원자성; 수치 예산은 기준선 후 합의 |
| B03 | V5 LOD 및 실제 지도 | 100/1000/5000/10000 익명 배경 비교; 독립적으로 1/10/50/100 활성 개별 후보, 30/90 합성 작중 주기, 복수 seed; 동일 작은 실제 지도 표본 별도 | full vs aggregate의 권위/분포/미충족/이동 오차, full pipeline CPU·RAM·저장·지도 로딩/상호작용 | 인구/원천/이력 정확 보존, 근사 오차 허용은 사전에 정하고 실측; 계수/좁은 JSON을 CPU/RAM으로 오인 금지 |
| B04 | 저장/복구 | 새 회차와 legacy 분리, 강제 종료·저장 중 실패·손상·판본 변경·오프라인 재실행 | 원본 유지/원자적 쓰기·백업·복구 성공, save size/time; 중복 ID/이벤트 | 손상/불일치 explicit reject, 마지막 검증된 save 유지, 기존 이력 생성 금지 |
| B05 | 실제 사용자 | 기존 가방/정보/실패·재계획·엔딩/복기, keyboard/touch 비교와 무음/텍스트 확대 | 완료/이해/오류·도움/포기/재시도, 관찰 기록, 접근성; 실제 참가자 | 관찰 P0 이슈와 수정 우선순위·재관찰, 참여 동의·최소 기록 |
| B06 | 선택형 LLM | U118 KD/U119 PV의 holdout 실제 한국어, 거부/모호/오프토픽·관계·권위/정보 경계·모델 없음/타임아웃 | schema/intent/clarification, 권위/비누출/유해출력, 한국어 평가·cold/warm latency/RSS/weight bytes | 관측된 금지 commit/hidden leak/위험 출력 0 요구, 모델 실패시 작성 fallback 완주; 실제 유한 시험이 전체 안전 보장 아님 |

수치 예산은 우선 실제 기존 시제품의 고정 환경 baseline, 목표 지원 장치 결정 후 설정. Node22 기준과 최종 실제 WebView/Chromium/모바일은 분리. 기기/OS/프로세서/메모리/전원·화면/빌드·입력/seed·작중 시간·로그/GC 및 반복 수 기록. 예시 H: warmup 후 동일 fixture 반복, 1000 이상 turn 표본을 확보할 경우 p99도 보고하되 실제 반복 수/분위수 산출법 및 worst 기록; 30/90 작중 주기와 장기 save growth, cold startup/map loading은 별도. 실제 Node/browser/Windows/Android 장치 wall-clock/RSS/heap/전력·발열·디스크·네이티브 설치·참가자 실측은 현재 0. 사용자 과제는 기존 U77의 5~8 성인 관찰 후보를 재사용, 실제 참여/동의/관찰 결과 없으므로 #12/#13 완료 아님. 측정 계획/가상 수치와 실제 결과를 구분하고 출시 성능 기준을 임의 확정하지 않는다. full NPC·LOD 근사/중요 개체/실제 지리/유한 공급·복합 사회경제의 비교 기준과 실측은 실제 V 단계에서 실시.

## 3. 공개 판매 경로와 비용 (F/H)

2026-12-02 공식 안내 재확인. 사용자의 선납 지출 최소화 및 유료 판매 방향을 반영하되 등록 무료가 전체 출시비 0원이라는 의미는 아님.

| 경로 | 공개 등록/선납 조건 | 판매 비용/조건 | 판단 후보 |
|---|---|---|---|
| itch.io | 무료 페이지/업로드 | 판매 배분 조정형, 결제·정산 비용 별도 | PC 다운로드 유료/HTML5 후원 데모 후보 |
| Microsoft Store | 신규 안내 경로 등록비 없음 | 게임 Microsoft 상거래 12% 안내 | Windows 설치형 판매 후보 |
| ONE store | 공식 개발자 가이드 무료 가입 | 대한민국 기본 20% 안내, 할인/조건/VAT 별도 | Android 후속 비교 후보 |
| Steam | 앱당 USD100 | USD1000 조정 총매출 후 등록비 회수 조건 | 선납비 조건에 따라 보류 |
| Google Play | USD25 일회 | 계약/서비스 수수료 별도 | 선납비 조건에 따라 후순위 |
| Apple App Store | USD99/년 | 프로그램/거래 조건 별도 | 선납비 조건에 따라 후순위 |

- itch.io: [공식 1](https://itch.io/docs/creators/faq) · [공식 2](https://itch.io/docs/creators/pricing) · [공식 3](https://itch.io/docs/creators/payments) · [공식 4](https://itch.io/docs/creators/html5). Collected 세무 신원 확인 USD3 계정 부과, 한국 실제 수령/세무·환불 조건과 지역 자격 미검증.
- Microsoft Store: [공식 1](https://learn.microsoft.com/en-us/windows/apps/publish/faq/open-developer-account) · [공식 2](https://learn.microsoft.com/windows/apps/publish/faq/get-started-with-the-microsoft-store). 개인/회사 자격·인증/인증된 패키지/실제 등급/정산 미검증.
- ONE store: [공식 1](https://onestore-dev.gitbook.io/dev) · [공식 2](https://onestore-dev.gitbook.io/dev/docs/payment/service_fee/korea) · [공식 3](https://onestore-dev.gitbook.io/dev/help/faq/member). 실제 판매회원/정산·심의·패키지/해당 감면 자격 미검증.
- Steam: [공식 1](https://partner.steamgames.com/doc/gettingstarted/appfee?l=english&language=english) · [공식 2](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=koreana). 실제 콘텐츠 심의/AI disclosure·계약·세금 미검증.
- Google Play: [공식 1](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en). 신규 개인 테스트/장치 요건, 실제 판매 자격 별도.
- Apple App Store: [공식 1](https://developer.apple.com/help/account/membership/program-enrollment/). 실제 가입/심사/배포 조건 미검증.

PC 설치형(Windows)과 기존 웹 시제품 유지가 첫 비교 H, itch.io 다운로드 유료 후보 및 Microsoft Store 신규 등록 경로 비교, Android는 ONE store 후속 비교. itch.io HTML5의 직접 판매 제한과 downloadable 구분; Collected 방식의 실제 판매/수령·세무 신원 확인비 및 결제·정산·환전 비용 검수. Steam/Epic/Google/iOS의 유료 등록 경로는 사용자 선납 조건상 후순위(Epic은 기존 U78 기록 유지, 이번 공식 재확인 대상 아님). 제품 가격·매출 전망 미확정. 국내 실제 사업/게임 등급/세금·정산/소비자·개인정보와 판매 지역 조건은 해당 기관/계약의 검수 필요. 실제 전체 필수 비용(등급·등록/서명/패키징/지도·자산·모델·장치 등) 중 하나라도 확인 안 된 경우 합계 unknown, 0으로 대체 금지. 예상 매출을 선납비에서 빼지 않음. 실제 계정/입점/계약·비용 결제0. 최종 PC/모바일과 출시 경로 사용자 승인 필요.

지도는 U139 L0 가상 / L1 적법 OSM-only / L2 승인된 보완 데이터. 실제 지역 원본·파생 DB/고지·국외 배포·오프라인/스토어 EULA 조건은 #9. 게임 플레이의 실제 GPS/클라우드/LLM API를 필수 비용으로 설정하지 않는다. LLM은 U118~119의 선택형 직접 1:1, 별도 모델/변환물/런타임 권리·한국어/콘텐츠 가드·기기·비용 실제 검증 및 고정 선택지 완주 조건; [Steam 콘텐츠 설문](https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=koreana)의 사전/실시간 생성 설명 및 실시간 보호 조치 확인. 출시나 등급 보장 아님. 실제 참가자·모델/아트/사운드/원본 지도 권리 시험을 연구 문서로 완료 처리하지 않는다.

## 4. 종료 판정과 실행 게이트

U137~140의 계획된 문서/대표 초기화 및 재현 작업은 산출물 작성까지 진행. 새로운 일반 문헌·오픈소스 후보 탐색은 중단 권고. **이제 남은 것은 결정·실제 입력·실측과 승인 이후 구현**이다. 단순 연구량을 늘리기 위해 새 합성 엔진/문헌 조사로 회귀하지 않는다.

| 게이트 | 책임 | 상태 | 실제 다음 증거 |
|---|---|---|---|
| G01 | #15 / before transition | research_contract_ready_with_open_execution | approve exact first scope; then implement V1 real Core adapter and product parity before V2; no source-patch production code |
| G02 | #9 / before real-region pilot or release | blocked_on_real_input_and_rights | licensed single area raw source + manifest + geometry/topology/CRS/conflict/attribution and package measurements; virtual fallback if not cleared |
| G03 | #17 / scope before V1; implementation per selected action | scope_overlay_ready_not_resolved | approve slice; write selected task contracts and actual definitions/compatibility; retain all other candidates explicitly deferred |
| G04 | #15 / research reproducibility before final verification | partial_reexecution | run native Node 22 runner with 4 pinned upstream checkouts; record environment, failures, actual report identity. Native runtime not verified here |
| G05 | #15 / after approval during V1–V6 | not_executed | measure actual full pipeline, save/disk/CPU/RAM/UI and LOD behavior using fixture workloads and physical devices |
| G06 | #12 / before scope approval / actual UX | requires_people | small actual observation with 5–8 consenting adults candidate; compare onboarding/actions/receipt/retry/save/keyboard/visible info, record blockers and priorities |
| G07 | #13 / before selecting content style / release | requires_authored_samples_and_rights | one original representative scene/state/reading/sound and silent alternative, actual rights and production effort; no copied reference game assets |
| G08 | #14 / scope/platform approval | conditional_candidate | choose PC-first or Android-first; verify seller/region rating, tax, fees, actual packaging; no paid signup without separate approval |
| G09 | #15 / optional V6 after rule-based complete slice | no_real_model_eval | actual Korean model/classifier held-out tests, guardrails, latency/memory, local/offline fallback, model/card/conversion/distribution/age rating. Omit LLM if not cleared |
| G10 | #2 / explicit development authorization | open | user chooses scope, platform, validation/rights approach, then explicit U21 release; separate approval from release certification |

기존 C00 개념·현실·참고작 문헌 현재 범위 종료 및 R8/12 보존. T01~10·CAT31/1119·R00/#9/#12/#13/#14 열린 상태. 연구 단계 결과를 실제 제품 구현/출시와 합산하거나 오래된 체크를 근거 없이 체크하지 않음. 구체 다음 행동: (1) G04 실제 native 재현, (2) #9 실제 권리/작은 동일지역 원본 또는 명시 L0 대안, (3) 기존 플레이 가능한 시제품의 #12/#13 실제 사람/시안·권리·제작량 검증, (4) #14/#2 첫 범위·플랫폼 및 U21 해제 승인 판단. 사용자가 승인한 뒤에만 V0~6 제품 단계 진행; 이후에만 가능한 기기/영속 저장/full integration/LLM 검증을 연구 완료와 구별. 연구 종료와 출시 승인도 별개다.

U140은 연구 문서·구조화 장부·native 재현 runner/README만 추가·갱신. 기존 main 연구 병합 상태 유지, 새 브랜치/PR/제품/DB/의존성/워크플로 변경 없음. 연결된 기능에서 브랜치 삭제 미지원, 기존 작업 브랜치는 main에 이미 포함되어 있고 미병합 작업 없음. 새 사용자 결정/개발 재개/게이트 종료·실기기/참가자/실제 지리·출시 검증 없음.
