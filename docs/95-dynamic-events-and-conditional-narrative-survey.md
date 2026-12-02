# U114 — 동적 사건·Storylet·조건부 서사 및 사건 연출 선행 조사

2026-12-02 KST. 기준 `3c5094594fc49e4e705ebd8c8ce2e8b7466d1d1e` (Draft PR #18). [연구93](93-technical-research-coverage-and-gap-audit.md)의 T08, #15 T01/T02/T03/T04/T08/T10, #2 R00. [연구28](28-scenarios-events-and-long-term-world-study.md), [55](55-autonomous-characters-beliefs-goals-and-decision-study.md), [81](81-world-state-event-and-reservation-study.md), [83](83-turn-boundary-threshold-and-region-activation-study.md), [84](84-npc-policy-and-run-region-binding-study.md), [85](85-npc-social-memory-and-open-source-audit.md), [87](87-integrated-npc-world-turn-study.md), [92](92-deterministic-world-generation-and-run-persistence-survey.md), [94](94-service-dependency-and-shared-resource-algorithm-survey.md)의 책임을 재사용한다. 싱글플레이 턴제·D26 회차 지역 고정·D24 생산 경영 제외·D25 기능 추상화·U87 조사 균형·U21 동결 유지. 문헌/공개 소스 일부 판독 및 작성 비교 계획만 수행. 신규 런타임, 패키지 설치, LLM, 제품 코드·DB 변경, 실제 원작 플레이 및 사람 검증 없음.

## 1. 선행 작품·학술 근거와 전용 범위

| ID | 확인 자료 및 주장 | 적용 H / 한계 |
|---|---|---|
| U114-S01 | [This War of Mine 개발자 인터뷰, 2015](https://www.gamedeveloper.com/design/road-to-the-igf-11bit-studios-i-this-war-of-mine-i-) — 다른 성격/능력의 생존자, 여러 사전 타임라인, 무작위 장소/방문자, 숙고할 도덕적 선택 | 사전 작성 거시 사건과 개인별 상황/선택의 결합. 내부 구현·난수/인과 및 밸런스 계수 미확인 |
| U114-S02 | [RimWorld Console Edition 공식 Storytellers](https://rimworld.double11.com/features) — Cassandra의 상승·휴식, Phoebe의 사건 간 휴식, Randy의 변동성 | 허용되는 임의 사건/표현의 빈도·완급 정책만 참고. 강제 위협·자동 구제·원작 알고리즘 복제 금지 |
| U114-S03 | [Frostpunk 개발팀 인터뷰(2018, 2022 갱신)](https://www.pcgamer.com/frostpunk-developers-on-hope-misery-and-the-ultimately-terrifying-book-of-laws/) — 사회적 선택, 희망/불만의 별도 표현, 수동 법 선택을 통한 주도권 | 개인/집단 약속·권한·누적 결과. 플레이어가 모든 집단을 통치한다거나 동일 수치 체계를 채택하지 않음 |
| U114-S04 | [Emily Short, Storylets: You Want Them (2019)](https://emshort.blog/2019/11/29/storylets-you-want-them/) — 콘텐츠, 전제, 효과의 독립 조합 | 작은 조건부 사건/대화 단위. 작성한 효과는 권위 엔진에 전달할 명령 후보로 제한 |
| U114-S05 | [McCoy 외, Social Story Worlds With Comme il Faut (2014), DOI 10.1109/TCIAIG.2014.2304692](https://ieeexplore.ieee.org/abstract/document/6732913/) 및 [Prom Week 개발팀 사회 물리 설명](https://promweek.soe.ucsc.edu/2011/11/12/gameplay-and-social-physics/) — 개인 특성·관계·기억·사회 규칙이 상호작용/반응/표현을 변화 | U104/U106의 방향 관계·개인 관측과 연결. Prom Week의 모든 인물에게 사회 사건이 전파되는 전제/대량 규칙 규모를 그대로 채택하지 않음. 논문 초록/개발 글 범위 |
| U114-S06 | [Felt 저자 저장소](https://github.com/mkremins/felt) — 사건 순서·역할 바인딩·중간 제외 조건을 질의하여 의미 있는 미시 이야기 추출 | 기존 사건 로그를 후향적으로 해석. README만 노출된 저장소에서 실제 구현/라이선스 확인 불가, 코드 복제·통합 후보 제외 |

작품의 관찰/개발자 공개 설명과 우리 설계 후보는 별개다. 공개되지 않은 내부 수치, 실제 사건의 확률, NPC 기억 알고리즘을 추정해 원작 사실로 기록하지 않는다.

## 2. 오픈소스 및 직접 확인 범위

| ID / 후보 | 확인된 라이선스·표면 | 적합성 H / 제약 |
|---|---|---|
| U114-S07 [ink](https://github.com/inkle/ink), [실행 문서](https://github.com/inkle/ink/blob/master/Documentation/RunningYourInk.md) | MIT; LICENSE.txt blob `25f347be37007f41e1003e4a0862b8ab83615c30` 직접 판독. 조건/분기·외부 함수, lookahead 설명 | 장면/대화 표현 후보. 전체 세계 사건·유한 자산·일정 관리자 아님 |
| U114-S08 [inkjs](https://github.com/y-lohse/inkjs) | MIT; LICENSE.md blob `f6d4f3e6b62e8533de735a4a7ba2a04e8443b6e8`. JS/TS 실행 후보. Story.ts blob `8ea512bc7f2cf4c3f539275acc8f8beda175ebbb`, StoryState.ts blob `aa48784e7b114f6bd75287c8ea040afd4fd6b7af` 일부 직접 판독 | 현재 JS Core와 언어 적합성이 높다. Continue/ChooseChoiceIndex, BindExternalFunction(lookaheadSafe 기본 false), ToJson/LoadJson, storySeed/previousRandom 직렬화 확인. 초기 seed가 timeSeed에서 유래하는 코드 존재: 권위 RNG와 분리·고정/복원 비교 필요. 외부 명령을 lookahead 중 실행하지 않으며 UI 출력이 세계에 부작용을 내지 않도록 한다. 전체 버전/호환·재생·실행 미검증 |
| U114-S09 [json-rules-engine](https://github.com/CacheControl/json-rules-engine) | ISC; LICENSE blob `2e39c6e28ec1aea7ff01f86205704ab5ae697199`. docs/engine.md blob `7b65643def641c26a2f728eedeb4dffc568fa988` 직접 판독. 우선순위, fact, Promise run, 결과·이벤트/콜백 | 스냅샷 조건 평가 비교 후보. 성공 콜백이나 비동기 완료 순서로 정본 세계를 변경하지 않는다. 동일 사실 입력, 순수한 predicate, 결과 정렬/원자적 적용 별도 |
| U114-S10 [Storylet Studio](https://github.com/storylet-studio/storylets) / [권리 문서](https://storylets.dev/licensing/) | MIT LICENSE blob `07c4a872470eefcbf879945446fef59495777fe7`, README blob `15328888f479439dde3680115e4b402bc1b89a8a` 직접 판독. JS runtime, compiler/editor, conformance corpus 설명 | Storylet 전체 작성·선택 비교 후보. 엔진 state kernel과 우리 권위 월드의 이중 상태·효과 충돌 위험. 신규 프로젝트의 성숙도, 런타임 API, lockfile/third-party notices 및 conformance 재현 미검증 |
| U114-S11 [Yarn Spinner core](https://github.com/YarnSpinnerTool/YarnSpinner), [LICENSE.md](https://github.com/YarnSpinnerTool/YarnSpinner/blob/main/LICENSE.md) | 공개 핵심 컴파일러/엔진 독립 컴포넌트 MIT 원문 웹 확인 | 대화 작성 대안. 별도 통합 패키지에 다른 라이선스가 있을 수 있으므로 전체 도구 MIT라고 일반화하지 않음. 현 JS 기준 후순위 |

직접 판독한 파일은 조회 시점의 blob SHA이며 전체 upstream commit·배포 버전/의존성을 고정한 것이 아니다. 라이선스 표기는 코드의 해당 라이선스 확인이지 상표·샘플 콘텐츠·모든 배포 의무의 법적 승인 아님. 신규 라이브러리 채택·설치 없음.

## 3. 알고리즘 후보 및 책임 경계 H

| 후보 | 사용처 / 장단점 |
|---|---|
| NAR01 작성형 조건부 그래프 / FSM | 핵심 시나리오 경과·명시 약속/마감·회차 종료; 순환은 명시된 반복으로만, 고정 분기 전체를 세계에 강제하지 않음 |
| NAR02 Storylet + typed predicate + 역할 바인딩 | 재사용 가능한 상황·대화·선택. 우선 최소 자체 JS 평가기, NAR03/외부 구현과 비교 |
| NAR03 선언 규칙 엔진 | 다수 조건의 작성·검수, 원천/역할을 명시. json-rules-engine 후보, Storylet Studio의 콘텐츠/흐름 비교. 모호한 unknown과 false 구별 |
| NAR04 Event Director | 유효한 임의 사건의 우선도·밀도·긴장/휴식·다양성. 물리/필수 사건, NPC 행동 결정 및 자원 생성의 권위 아님 |
| NAR05 사건 이력 sifting | 실제 완료된 사건에서 관계·약속·의도 변화 등 연결을 조회. 선행 원천 ID와 시간/개인 접근 범위를 검수. 패턴은 해석이지 새 사실이나 인과 증명이 아님 |
| NAR06 Ink/inkjs 또는 간단 템플릿 | 상황 표현·대화 선택·지역화. 별도 세계 상태 복제 금지. 복잡한 서사 편집 필요 시 비교 |

권고 H: NAR02를 후보 생성의 기준, NAR01을 작성된 주요 서사/약속의 상태 계약, NAR04를 임의 후보 선택 정책, NAR05를 과거 로그 해석, NAR06을 표현 어댑터로 조합한다. LLM 없이 완결되는 구조를 기준으로 한다. T08의 이전 선택형 LLM 문구는 후속 별도 선택 사항으로 보존하되 기본 플레이의 전제·필수 생성기·권위 판정으로 두지 않는다.

사건 분류:
- 필수/실제 상태 사건: 행동 완료·약속 기한·정해진 시나리오 조건·시뮬레이션 임계 변화. T02의 단일 작중 시계/큐가 실행, Director가 숨겨서 물리 결과를 막지 않는다.
- NPC 자율 행동: T04의 개인 믿음·목표·의도가 명령 제안, T03/세계 엔진이 실제 가능성·동의·원천 검수. 관측 불가 사건도 실제 변화는 일어난다.
- 선택적 서사 기회: 검수된 조건으로 도출된 만남/요청/표현. Director는 이 종류의 후보 사이에서만 조정. 필요한 가상 인물/자산을 그 자리에서 무한 생성하지 않는다.
- 플레이어 관측/표현: 개인에게 전달 가능한 사건/대화/일지. 실제 세계 이력의 투영, 비밀 상태/타인의 기억을 누설하지 않는다.

흐름: 플레이어 명령 → 기존 T02 작중 시계 진행 및 필수 사건 적용 → 변경 사실/실제 사건 로그 → 관측 배분 및 NPC 정책 → Storylet 역할 바인딩/전제 평가 → Director 선택(선택적 후보만, 없으면 무사건) → 사용자 선택/자동 NPC 제안 → T03 검수 및 T02 일정/실행 → 원자적 실제 결과/개인 관측/서사 상태 기록. 결정 대기와 텍스트 열람 중 작중 시간 정지. 장시간 행동 중 필수 임계/관측 가능한 중요 사건에서 중단할 수 있으며, 단순 UI 열람/반복 선택지 조회로 진행하지 않는다. 원격 세계의 필수 사건은 표현되지 않아도 처리한다.

## 4. 최소 Storylet 계약 H

작성 정의에는 stable template_id, version, trigger/event_type, typed role slots, scope, known_preconditions, world_requirements, options/action refs, cooldown scope, repeat policy, expiry/time window, presentation_key, follow-up tags, estimated salience, provenance를 둔다. runtime instance는 stable instance_id, run_id, bound actor/place/asset IDs, triggering event ID(s), evaluation tick/revision, status, expiry, selected option, committed outcome event ID를 보존한다. 제안·표시·확정·실제 완료·실패·취소·만료를 구분한다.

- 세계 전제와 행위자가 아는 전제는 별도. 불확실성을 표현할 수 있고 선택 시 권위 전제는 재확인한다. 숨은 world_requirements의 실패 이유가 비밀을 직접 공개하지 않게 개인 관측을 생성한다.
- 역할 바인딩은 고정 회차/관련 장소와 실제 존재 인물/자산, 관계/관측 색인으로 제한한다. 전체 인물 쌍/조합을 매 턴 전수 생성하지 않는다. 후보 키는 template/version + 원인 사건 + 안정된 역할 ID 순서. 전역 상태/마감/동일 명령과의 경쟁을 재검수.
- Storylet의 option은 `action_id, role bindings, requested quantity/time` 등 typed intent이며 UI/Ink가 관계·자원·작중 시간 직접 변경 금지. 원천 상태·권한·시간·용량 검수 후 실제 실행; 선택은 완료와 다르다.
- 인물이 사망/이주/관계 변화/재고 소진/시설 상태 변경하면 기존 제안은 만료 또는 재평가. 현재 선택 가능한 목록을 재생성해도 새 난수를 소비하거나 동일 효과를 중복 적용하지 않는다.
- 후보 생성/사건 선택/표현 난수 스트림과 기존 월드 생성/행동 판정 스트림을 분리(U111); 안정 정렬 및 정수 가중치, 결정 시점 키/seed 기록. 무작위 결과를 사용하지 않는 표현도 허용. 저장에는 pending instance 및 이미 적용한 event_id, 버전, 결정 기록·쿨다운을 포함하며 원자적 세계 저장 경계에 연결한다. 실제 저장 스키마/마이그레이션 확정 아님.

## 5. 사건 연출 정책 및 사례 H

하드 필터 통과 뒤 선택 후보 c의 정성 가중치 예: W(c)=max(0, base + urgency + relevance + novelty - repetition - recent_intensity). 값은 작성 정책의 가상 정수 후보이며 현실 사건 발생률/검증된 밸런스가 아니다. urgency/relevance는 상황·관계·최근 기록에서, novelty/repetition은 템플릿/역할·표현 노출 이력에서만 계산. 명시 필수 사건에는 적용하지 않는다. 별도 선택적 장면 예산과 cooldown(작중 시간, 인물/장소/템플릿 범위)을 유지하고 필수 사건·동일 사실 보고를 중복 생성하지 않는다. 최대 점수+안정 동점 vs 시드 가중 추출 vs 감독 없음의 차이를 후속 비교한다. 무사건도 유효. 연출 때문에 플레이어가 확보한 물자가 사라지거나 위험이 자동 증가하지 않는다.

작성형 비교(미실행):
- N01 과거 도움 → 이후 요청: A가 실제 물자를 B에게 인계, B가 기억하고 있을 때 상호 도움 요청 후보. B가 부재/사망/물자 없음이면 동일 보상 지급 없음. A→B와 B→A 관계 별도.
- N02 동일 약속의 다른 결과: 실제 이행/자발적 철회/외부 사정에 따른 미이행을 구분. 서사적 배신이라는 명칭을 자동 부여하지 않음. 인물별 관측·신념에 따라 해석 상이.
- N03 제한 운영 시설: 운영/재고/권리·현재 위치 충족 시에만 서비스 요청 실행. 소문만 들은 인물에게는 조사 제안; 진짜 상태를 대화가 공개하지 않음.
- N04 마감과 임계: 긴 이동 중 예정된 외부 사건 발생, 작중 시각·관측·중단은 T02 판정. Director 휴식 기간에도 실제 사건 처리.
- N05 관계 갈등: 의견 차이는 대화 후보이나 즉시 피해/이탈로 강제 연결 금지; 각 인물 정책과 실제 선택/환경에 따른 후속 행동.
- N06 sifting: 도움→약속→미이행의 사실 ID/시간/대상 일치 확인. 잘못 전해진 말과 실제 행동 구분. 반대/정정 증거를 지우지 않고 개인이 알고 있는 범위로 표현.

## 6. 후속 검증 계획 (실행 0)

| ID | 비교/기대 |
|---|---|
| NV01 | 동일 입력의 단순 조건 evaluator vs 규칙엔진 후보: 후보 집합/unknown·false, 안정 역할 바인딩/정렬 일치 |
| NV02 | 직접 관측·오래된 보고·정정·비공개 사건의 인물별 가시성: UI/선택 노출 시 숨은 정보 0 누설 |
| NV03 | 사전 유효 후보의 자원 소진·대상 부재·거절: 완료 재검수로 이중 지급/동의 위반/허위 결과 0 |
| NV04 | 동일 시각 필수 사건 vs 선택적 감독, 1턴/분할턴: 동일 권위 입력·선택과 결정 경계에서 필수 결과 보존; 플레이어 선택 시점 차이는 별도 입력으로 취급 |
| NV05 | 반복 열람·대화 lookahead·다중 callback·save/load 경계: 시간·효과·RNG 소비 중복 0; pending/expiry 및 동일 이벤트 ID 재생 |
| NV06 | N01~N06 과거 사건 매칭: 동일 인물/원천/작중 시간·정정 보존, 가짜 원인/중복 서사 0 |
| NV07 | 10/100/1000 템플릿 및 100/1000 NPC 합성 크기에서 전체 탐색 대비 변경 사실/역할 색인. 후보 수, predicate/조회 수, 실기기 p50/p95 CPU/RAM·저장 증가 비교(미측정) |
| NV08 | 감독 없음/최고 점수/시드 가중 선택 비교: 의미 있는 선택 빈도, 반복·무사건 비율, 긴장 집중·정체, 선택의 결과 이해. 실제 사람 관찰 없이는 재미/균형·최적 계수 결론 금지 |
| NV09 | inkjs 최소 smoke: 조건/분기/순수 외부 함수/저장, lookahead 부작용 금지·story seed 격리·컴파일러/런타임 판본 호환 및 서사 표현 오류의 세계 영향 없음 |
| NV10 | 작성 검수: ID/역할·행동/표현 참조, 도달 불가/순환·만료·후속 상태·한글 변수/문구, 단일 사건 카탈로그의 수정/삭제 및 기존 save 정책 |

T02/T04/T08 연계 실험과 실제 디스크/제품/기기·권리·사용자 검증은 남는다. 위 사례는 문서 작성 입력이며 실행 결과가 아니다. 문서 외 연구 데이터/기존 DB·제품 시험·기존 카탈로그 변경 없음. T01~10 모두 열린 상태, CAT00 원본 미정31규칙/1,119칸, R8/12 이력 및 #16 C00 종료 판정 유지. T08 전체 완료·제품/패키지 채택·신규 D-ID·개발 재개 아님. 다음 U115: T09의 유한 사회·경제 변화, 기관/가구/이주·자원/관계의 지속, 장기 집계와 NPC/서사 사건의 연결에 대한 선행 조사. D24 생산 경영 제외를 지킨다.


## U114 보완 — 거시 시나리오의 진행과 미시 창발 서사 (2026-12-02 KST)

사용자 제안: "하나의 큰 사건(전쟁, 재난 등)의 흐름에서 플레이어와 NPC가 선택과 생존을 해나가는거니까 큰 흐름은 있어야 하지 않을까?" 시작 시점, 전황의 변화, 피해 관련 소식, 국제사회와 가상 교전 당사자의 상황 등을 예시로 들었다. [연구28 U68 B](28-scenarios-events-and-long-term-world-study.md)의 기존 고정 흐름(필수 세계 사건/주제·판단 기회/선후 조건, 단선적 퀘스트가 아님), U65의 독립 상태 축, U72의 공통 흐름과 지역별 분기, D26과 충돌하지 않는다. U114의 창발 서사는 주인공의 고정된 행동/결말을 배제한다는 뜻이며 세계의 큰 사건까지 배제하는 뜻이 아니다. 거시 시나리오 엔진의 구체 명세는 H(설계 후보)이며 새 D-ID 또는 제품 구현 승인으로 잠그지 않는다.

### A. 거시/지역/사회/개인 계층의 책임

| 계층 | 권위 상태 및 진행 |
|---|---|
| 거시 시나리오 | 시작 배경과 기준 작중 시각, 가상 광역 사건의 필수 이정표 및 제한된 조건 분기, 추상 외부 상황·정부/국제사회/지원 정책·서비스/이동 관련 조건. 플레이어와 독립적으로 동일 작중 시계에서 진행 |
| 지역 시뮬레이션 | D26의 고정 회차 지역 내부에서 실제 가상 자산·인물·시설/경로·수용/유한 공급·국지 사건의 인과 상태. 거시 변화는 명시된 적용 계약을 통해서만 유입 |
| 사회/개인 | NPC의 지식·가치·기억·목표·관계·자율 행동과 플레이어 선택·실제 결과. 거시 사건 자체를 직접 조작하지 않음. 시나리오에서 허용한 국지 기여만 명시된 전제로 반영 |
| 관측/표현 | 거시/지역/인물 사건에서 직접 관측, 라디오, 안내방송, 공지, 통신, 타인 증언·소문 등으로 개인별 수신 사실 생성. 실제 상태와 별도; Storylet/Ink는 표현 계층 |

### B. 작성 거시 흐름의 계약 H

- ScenarioDefinition: scenario_id/version, 시작 기준시각/배경, 공통 필수 milestone, 의존/전제·시간창, 선택 가능한 거시 분기/seed key, 개별 상태 축, region_role/적용 계약, 보고 템플릿, 종료/회복 조건. 회차 시작 전 확정된 패키지와 seed/판본을 RunBinding에 고정한다.
- MacroState: 시나리오 단계/진행 이력, 가상 외부 분쟁 지속/완화, 공공 정책/지원·통신 및 외부 물자 유입 가능성 등 독립 축. 반드시 동시에 악화되거나 같은 순서로 회복하지 않는다. 외부 지역은 추상 상태와 사건만 기록하며 별도의 실제 지도를 탐색 가능 지역으로 생성하지 않는다.
- MacroEvent: stable event_id/cause IDs, 발생 작중 시각, 이전/후속 상태, 필수/조건부/분기 분류, 제한된 지역 적용 및 report refs. 예정·발생·지역 효과·관측은 별개. 외부 지원 발표가 실제 도착/분배를 보장하지 않는다.
- 필수 이정표/조건부 분기/국지 효과는 권위 엔진에서 적용한다. Event Director는 관측 가능한 선택적 서사 기회만 조정한다. UI 열람 중 시계/난수 정지. 단계 진입을 플레이어의 퀘스트 성공에 묶거나 재난을 강제로 악화해 긴장을 유지하지 않는다.
- 동일 초기 시나리오/seed·버전과 동일 외생 입력에서 외부 거시 사건이 개인의 준비 정도·UI 조회·저장/재개·GPS 이동에 따라 바뀌지 않아야 한다. 제한 분기라도 조건·원인·선택 기록을 유지. 실제 지역 피해·재고·인물의 선택/결과는 입력에 따라 달라진다.
- 국가별 실제 군사력/전투 시뮬레이션, 구체 전술/실재 시설·지역에 대한 공격·피해 위험 예측은 구현하지 않는다. 모든 분쟁 단계·외부 당사자·피해/소식과 지역 적용은 가상의 저해상도 작성 데이터. 실재 지리는 생활권 배경에 한정. 범위 내에서는 기존 T02·T05·T06·T08의 연결만 요구.

### C. 정보가 전달되는 과정 H

실제 사건 → 작성된 원천의 보고 생성 → 채널의 전달 가능성·지연·수신 범위 → 개인 관측/믿음 → 선택·판단 → 새로운 실제 결과. 보고는 report_id, origin/source, referenced_event_id(확인된 경우만), claimed facts/area, occurred_at(알려진 경우), published_at, received_at(인물별), reliability/provenance, correction/supersedes를 분리한다. 직접 확인되지 않은 소문에 실제 원인 ID를 임의 부여하지 않는다. 상반된 보고·정정·채널 단절을 허용하지만 항상 허위 정보를 생성할 필요는 없다. NPC는 각자 받은 정보를 기반으로 행동하며 플레이어에게만 전지적 세계 상태를 제공하지 않는다. 세계 상황 UI는 확인/미확인과 마지막 수신 시간을 표시하는 후보.

### D. 작성 사례 및 미실행 검증

가상의 전쟁 시나리오의 시작(발생), 장기화/일부 서비스 제한, 외부 지원 발표와 실제 유입 여부, 협상/지속/완화의 분기, 부분 정상화·대피 기회 등을 시간 흐름의 작성 후보로 둔다. 재난 시나리오는 다른 전개(발생, 추가 환경 변화, 구조·지원, 회복/지속)를 갖는다. 각각의 시간표는 세계 상태를 설명하는 게임용 작성값이며 현실 예측이 아니다. 같은 외생 흐름에서 A는 동행/잔류, B는 다른 거점/지원 이용을 선택할 수 있고, 실제 인물과 자원 및 개인의 결말은 달라진다. 생존 성공·게임오버 등의 회차 종료가 거시 사건의 해결/종료를 기다려야 한다는 뜻도 아니다.

- MN01 동일 거시 입력/seed·판본에 다른 개인 행동을 제공: 외생 milestone 일치, 국지 상태/관계/결말 차이(조건 분기 허용 시 명시 원인만).
- MN02 동일 가상 광역 상황, 다른 시작 지역: 각 RunBinding 고정, 가상 지역 적용/서비스 효과와 관측 차이, 원래 자산·인물/위치 보존.
- MN03 발표와 실제 지원 유입 불일치, 채널 단절·오래된 보고·정정: 개인별 받은 정보와 정본 상태 구분, 물자 자동 지급 및 정보 누설 0.
- MN04 동일 작중 시각의 분할턴/장시간 행동·필수 사건·Director 휴식·저장/재개: 사건 발생 및 적용 ID 일관성, 표현/열람에 의한 중복 소모·재발 없음.
- MN05 지역 이동/현실 GPS 변경·데이터 갱신: 회차 지역 재바인딩 없음, 외부 추상 상황은 지속. 정본 시간과 UI 뉴스 갱신 시각 분리.
- MN06 거시 분기·부분 회복·회차 종료: 원인/전이 및 선택 결과 보존, 강제 사건/강제 퀘스트 없이 종료 가능.

이번 보완은 사용자 제안의 해석과 기존 연구 연결이며 새 문헌/실행/제품·DB 변경 없음. T08 미완료, #16 종료 이력·T01~10/CAT/R00 및 U21/D24/D25/D26/U87 유지. 다음 U115 장기 사회·경제 조사 시 이 거시 외생 흐름과 유한 지역 상태·관측을 입력으로 재사용한다.
