# U80 — 알고리즘·기술 설계 단계 및 오픈소스 엔진/AI 후보 연구 v0.1

**U93 연구 입력 및 미완료 경계 (2026-12-02 KST):** [연구74](74-facility-vehicle-state-and-catalogue-binding-study.md)의 OP01~06과 최소 자산/상태 H 계약, 고정 currentCore 읽기 대조 및 34시설 맥락·DB v0.3 보조표를 T01/T03/T05/T06에 연결한다. 대표 문서·연구 데이터 작성의 진척이며 실제 상태 엔진·세계 초기량·저장/동시성·호환 판정 구현은 아니다. T01~10은 전부 미완료이며 D25·U87·D24·U21을 유지한다.

**U92 연구 입력 및 이관 (2026-12-02 KST):** [연구72](72-finite-natural-resources-and-seasonal-acquisition-study.md)와 [종료 감사73](73-concept-coverage-and-research-closure-audit.md)의 C01~08 문헌·개념 종료 판정을 T01~10의 완료와 구분한다. 자연자원의 실제 유한량·계절 적합성·관측·접근·실제 취득, 공동공간의 시간 조정과 거처/목표의 대표 문서 대조를 기술 계약의 입력으로 받는다. 실제 상태·사건·저장/상세도·성능·밸런스 검증은 남는다. 새 구현·엔진 채택·개발 재개가 아니며 D25·D24·U21 유지.

**이력 해석:** 아래 U80의 단계 전환 해석과 U81의 정정은 당시 이력으로 보존한다. 현재의 문헌·개념 종료 근거는 U92 연구72/73이다. 시설·차량·카탈로그의 최신 연구 입력은 U93/연구74를 따르며 T01~10·CAT00 및 #9/#12/#13/#14/#2의 별도 미완료를 해소하지 않는다.

**U90 추상화 정정:** [연구70](70-functional-equipment-abstraction-and-improvised-protection-study.md)과 [기능 계약 초안](research-data/catalogue-functional-abstraction-v0.1-2026-12-01.json)을 T01/T03/T06의 연구 입력으로 연결한다. 냉장/전지/충전의 최소 상태·전제와 같은 자산의 임시 방호 역할을 명시한다. 새 JSON은 설계 명세이며 기존 SQLite 빌더 입력이나 제품 런타임 규칙이 아니다. U89의 모델 사양·20개 미확인을 모두 해결해야 기술 설계가 진행된다는 조건을 두지 않는다.

**U89 연결:** [연구69](69-catalogue-specification-profiles-and-compatibility-study.md)와 [선택적 프로필 DDL](research-data/catalogue-research-profiles-schema.sql)을 추가하고 기존 빌더의 `--profiles` 경로로 [DB v0.2](research-data/catalogue-research-v0.2-2026-12-01.sqlite)를 생성했다. 정의와 표본 모델·조건부 주장·출처별 불일치를 분리했다. 제품 인스턴스/상태 엔진은 구현하지 않았으며 T01/T03/T05/T06의 연구 입력으로만 연결한다. 무프로필 경로의 U88 DB 바이트 재현을 확인했다.

**U88 연결:** [카탈로그 연구68](68-catalogue-database-and-korean-equipment-study.md)·[#17 CAT00](https://github.com/JDeun/servive-game-project/issues/17)에서 정규화된 연구용 SQLite 스키마/빌더를 실행했다. 후보 정의·관계·출처·주장·범위 조정의 가져오기이며 제품 권위 상태·실물 재고·저장/재생 엔진을 구현한 결과가 아니다. T01/T03/T05/T06 후속 계약과 U21 동결 유지.

**U83 기술 범위 정정:** [U83 범위 정정](64-ecology-seasonal-livelihoods-and-precrisis-life-study.md#u83--사용자-결정-생존-중심-범위-정정). T06/T09의 경제·생계는 유한 기존 재고/획득·이전·품질/소비·간단 수리/제작·조건부 공급/서비스 회복·관계/이동/거점 유지에 한정. T03에 지역 조건부 추상 채집/수렵을 검토하고 농어업·축산/양식/자급 생산·상세 생태 모델을 구현/알고리즘 후보에서 제외. 무한 경제 구축을 목표로 하지 않는다. 기존 후보·기술 게이트와 U21 동결 유지.

**U81 정정(2026-12-01):** 사용자는 개념/현실/참고작 연구의 공백이 없을 때까지 조사하도록 요청했다. 아래 U80의 완료/단계 전환 해석을 철회한다. [63 공백 감사](63-concept-coverage-and-household-daily-life-study.md) · [#16 C00](https://github.com/JDeun/servive-game-project/issues/16)가 우선 연구 장부다. 기존 오픈소스 후보와 기술 T00은 보존한다. 개념 연구 종료 및 제품 개발 승인은 아님.

- 기준일 2026-12-01 KST. 기준 main: 51a507760c1de767a9174ea3333dab1a8b6e51cb.
- U80 당시의 해석(오류, U81 정정): 게임 개념·현실 근거·참고작 조사를 완료 처리한다고 해석했다. 기존 [35 헌장](35-design-charter-and-success-criteria.md), [20 참고작](20-reference-game-study.md), [22 현실 근거](22-disaster-services-and-community-study.md), [34 포지셔닝](34-competition-market-and-positioning-study.md)와 U65~79의 확장 자료를 개념 연구 기준선으로 보존. 새로운 기능 아이디어를 무한히 늘리는 단계가 아니라 통합 논리·수학·알고리즘의 구체화 단계로 넘어간다.
- 기존 R01~12의 8/12 종료 이력과 #9 권리/실제 자료, #12 사람 관찰, #13 실제 시안/제작량/권리, #14 MVP·배포·사용자 승인 및 #2 R00의 미충족 조건은 변경하지 않는다. 개념/참고작 조사 완료는 플레이테스트, 법률·권리, 제품 구현/출시 승인 또는 최종 기술 채택 완료와 다르다. U21 제품 기능 개발 동결 유지.
- F: 확인한 공식 문서/공개 소스/라이선스 표시, H: 설계·선정 가설, P: 작성 반례, V: 미실행. 신규 코드, 패키지 설치/모델 다운로드·호출/실제 벤치마크·제품 실행/자동 시험/참가자 관찰/외부 비용 없음. 특정 모형의 실제 인간 행동·생존율, 전쟁/시설 취약성·위험 또는 전술을 예측하는 연구 아님.

## 1. 기존 Core와 새로운 책임

[13 Core](13-simulation-core.md), [15 경계](15-core-hardening.md), [16 종료](16-termination-policies.md), [55 NPC](55-autonomous-characters-beliefs-goals-and-decision-study.md), [52 시간](52-world-time-weather-sleep-and-field-supplies-study.md)을 대조. 기존 JS ESM Core v0.3은 고정 가상 시나리오, 단일 주인공, 준비/격자·상태/관측·행동·분 단위 진행 및 저장/복원. package.json에 런타임 의존성 선언 없음. 기존 코드/회귀/저장 규칙을 보존하는 기술 비교의 기준선. 전 세계 다중 인물·동시 예약/실제 이행·장기 사건/인구·절차적 생성·실제 지도 및 완전 재생 로그는 구현하지 않았다. 기존 249 Node + 12 Chromium 검사 및 96개 고정 정책 실험은 과거 기록이며 이번 재실행/새 실증 아님.

핵심 H: 세계의 권위 엔진(시간·실제 자원/건강·소유/동의·행동/결과·저장)은 프로젝트가 정의한다. 범용 자료구조/탐색·상태관리, NPC 선택/계획, 표시/서사 및 연구 도구는 교체 가능한 어댑터로 비교. 렌더러/LLM/행동 트리 라이브러리가 세계의 최종 상태를 독립 변경하지 않는다. 기존 JS Core와 같은 입력·조건·결과를 비교하고 성능/유지보수의 근거 없이 전면 이식하지 않는다.

## 2. 공식 문서 기반 오픈소스 후보 (F/H, 확인일 2026-12-01)

| 후보/공식 링크 | 제공 범위·라이선스 | 우리 프로젝트 판단 |
| --- | --- | --- |
| [CDDA](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/CONTRIBUTING.md) | C++ 턴제 생존. 코드·콘텐츠 CC BY-SA 3.0, 개별 예외 가능. U68의 시나리오/맵/거점 문서 연구 재사용. | 개념 단계가 끝났으므로 이제 엔진의 데이터/행동·시간·NPC/장부와 저장 구조만 기술 참고. 유료 판매가 금지되지 않으나 파생물 공유조건과 이식/장르 범위가 커 전체 포크 후순위. 원작 기여 규칙 및 코드/자산 복제 금지. |
| [Little City, U67 고정판](https://github.com/yaoderek/littlecity.io/tree/b8fa39b5779db8dd8d6b21bc5f3175aff5e144a4) | TypeScript/Three.js, MIT. 기존 실제 소스 읽기 결과의 World/Shape/Dressing/메시·청크와 시드/시각 갱신. | 세계 생성/표시용 기술 참고. 가상 권위 재고/인구·장기 노동/기억·시간과 화면 군중/시각적 재고를 분리해야 한다. 자체 게임의 완전한 엔진 아님. |
| [Mesa](https://github.com/mesa/mesa) | Python ABM, Apache-2.0. 공간·에이전트 스케줄링·분석·시각화, 공식 README의 안정 3/개발 4 구분. | 사회/경제·인구 집계 근사와 개별 모형, 분포/민감도 연구의 비교 도구. 플레이어 PC 필수 Python 런타임/별도 서버로 확정하지 않음. 모델/행동규칙은 직접 정의해야 함. |
| [SimPy](https://simpy.readthedocs.io/en/latest/) | MIT, Python 프로세스 기반 이산사건 시뮬레이션, 공유 자원/이벤트 진행. 열람 문서 4.1.2.dev16+gf43816490 표기. | 사건 경계·유한 자원·대기/경쟁의 독립 비교 참조. 실제 게임의 전제/소유/동의·시간/재고·저장 규칙은 별도. 문서 개발판을 안정 배포판으로 간주하지 않음. |
| [AgentScript](https://github.com/backspaces/agentscript) | JS ABM·모델/뷰 분리 및 GIS/Three.js 지원, GPLv3 또는 이후 버전. | 기존 JS와 가까운 ABM 비교 후보이나 배포할 결합 저작물의 소스 제공 의무 검토가 필요. 유료 판매 자체 금지 아님. 별도 연구 참조 우선. |
| [Concordia](https://github.com/google-deepmind/concordia) | Python 생성형 ABM, Apache-2.0. LLM API·텍스트 임베더 필요, entity/prefab/component와 GM의 관측·행위 제안·판정. | 55의 NPC 판단과 세계 판정 분리에 강한 구조적 참고. 전체 제품 런타임/LLM GM의 권위 판정은 채택하지 않음. |
| [Generative Agents](https://github.com/joonspk-research/generative_agents) · [Park et al. 2023](https://arxiv.org/abs/2304.03442) | 연구 코드 Apache-2.0. 25명 가상 마을의 관측→기억→성찰→계획, 자연어 상호작용 논문 초록. | NPC의 기억/경험·반성·장기 관계/목표 갱신 설계 참고. 인간 행동 예측 정확도나 수천 NPC 로컬 실행 근거 아님. 원 논문 전문·실제 실행 없음. |

## 3. 직접 재사용에 가까운 JS 라이브러리의 읽기 전용 감사 (F/H)

아래는 고정 커밋의 일부 실제 소스·package/라이선스를 읽었거나 공식 설명을 확인한 결과. 버전은 해당 커밋의 package 표기이며 최신 npm 릴리스임을 단정하지 않는다. 설치·테스트/전체 코드 보안 감사·의존성 라이선스 전수 검증은 미실행.

| 후보와 고정 ref | 읽은 근거 | 적용 후보·반례 |
| --- | --- | --- |
| [Yuka](https://github.com/Mugen87/yuka/tree/10591304811222d6856020d5de129b39ef43b58d), package 0.7.8 / MIT | LICENSE, package.json, src/goal/GoalEvaluator.js, Think.js. 목표 평가 점수×characterBias, arbitrate에서 >= 비교로 동점이면 배열 뒤쪽 평가자 선택. 완료/실패 후 비활성화 및 목표/하위목표의 실행. 공식 README의 FSM/단기 기억/탐색. | NPC 목표 평가·상태 전이의 1차 후보. GOAP 자동 계획기/완전한 BDI·사회 모델이 아님. 동일 점수에서 등록 순서가 행동을 바꾸는 반례, 목표 지속/재검토·현재 관측/실제 판정, 직렬화·실제 시간과의 연결을 검증. 전지적 owner 접근, 프레임 시간·시각/거리·소유/재고의 자동 확정 금지. |
| [tinyqueue](https://github.com/mourner/tinyqueue/tree/6f4349d466d79c6ccd3d243f26356efd65ac5b05), 3.0.0 / ISC | LICENSE, package, index.js의 이진 힙/custom comparator/push/pop/peek. | 사건 우선순위 큐의 최소 의존성 후보. 동일 시각의 안정 순서/취소·중복 처리·저장/복원은 라이브러리가 해결하지 않음. 고유 이벤트 키와 동시 판정 정책을 설계하고 현재 배열 스케줄러와 비교. |
| [ngraph.path](https://github.com/anvaka/ngraph.path/tree/3dba5d04ace3317b487bee1f6e0e614ae57cd4f5), 1.6.1 / MIT | LICENSE, package.json 및 공식 README의 임의 그래프 경로 탐색. | 가상 노드 그래프/알려진 연결·행동 비용의 탐색 후보. 개인이 모르는 실제 세계 상태로 우회하지 않게 관측 투영을 입력으로 함. 탐색의 휴리스틱/동점·비용 갱신/캐시·성능과 실제 지리 권리는 별도. |
| [Miniplex](https://github.com/hmans/miniplex/tree/7d1ff8fd499a465225e45fbd896a746dcd18ffb0) / MIT | LICENSE.md, 루트 package 및 README의 JS/TS ECS 엔티티 관리. 루트 버전은 라이브러리 배포 버전이 아님. | 많은 NPC/자산/시설의 컴포넌트 조회·데이터 정리 후보. 순서/동시성·저장/보존·경제를 자동 구현하는 엔진은 아님. 기존 명시 객체/Map 대비 실제 측정 뒤 도입 여부 판단. |
| [Mistreevous](https://github.com/nikkorn/mistreevous/tree/be8f980620b0be430cf22f1db4ef9334186335f1), 4.3.1 / MIT | LICENSE, package 및 공개 README의 JS/TS 행동 트리, guard/중단, 비동기 액션·라이프사이클·seedable RNG. | 진행 중 과제/일과·조건/중단의 작성 후보. Promise·현실 시간/랜덤과 작중 시간·저장을 구분하고 부작용 없는 제안/세계 커밋을 유지. NPC 선택과 일과의 중복 엔진을 자동 설치하지 않음. |
| [Three.js](https://github.com/mrdoob/three.js) / MIT | 공식 README의 WebGL/WebGPU 렌더링 및 U76의 InstancedMesh 연구. | 선택적 등각형 표시 후보. 권위 세계/시뮬레이션 엔진이 아님. |
| [GOAP for Unity](https://github.com/crashkonijn/GOAP) / Apache-2.0 | Unity/C# 전용 Job System·GOAP와 디버그 시각화의 공식 README. | 제한된 전제/효과·목표 탐색/디버깅 기술 참고. Unity 의존이 생기므로 기존 JS 제품에 바로 도입할 라이브러리로 보지 않음. |

Concordia 추가 확인: [고정 커밋 b79e63bdde0cce2bc67430a54f25822217abd5ce](https://github.com/google-deepmind/concordia/tree/b79e63bdde0cce2bc67430a54f25822217abd5ce)의 LICENSE, README, concordia/environment/README.md에서 Engine의 observing/scheduling/resolving/terminating, 순차/동시 엔진 구분 및 묶음 행위 판정을 확인. 우리의 GM 대응은 LLM이 아니라 명시 전제·실제 자산/권한·시간·관측을 판정하는 결정론적 코어 후보. 문서의 엔진 설명을 실제 코드 실행/성능 보장으로 간주하지 않는다.

## 4. AI 모델 및 추론 런타임 후보 (F/H)

- [Qwen3-0.6B](https://huggingface.co/Qwen/Qwen3-0.6B), [Qwen3-1.7B](https://huggingface.co/Qwen/Qwen3-1.7B), [Qwen3-4B](https://huggingface.co/Qwen/Qwen3-4B) 공식 가중치 모델 카드의 Apache-2.0 표시 확인. 크기별 비교를 위한 고정 후보이며 최신/최고 모델이라는 주장 아님. 실제 GGUF 변환·양자화 배포물의 출처/라이선스, 모델 버전·한국어 대화/지시/행동 선택 정확도·메모리/지연은 미검증. 공개 가중치와 전체 훈련 재현/데이터 공개 또는 상용 사용의 모든 권리가 같다고 보지 않는다.
- [llama.cpp](https://github.com/ggml-org/llama.cpp) 및 [LICENSE](https://github.com/ggml-org/llama.cpp/blob/master/LICENSE): C/C++ 추론 런타임 MIT. [GBNF 공식 문서](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)의 JSON/지원되는 일부 JSON Schema의 구문 제한. 유효한 JSON 출력이 실제 행동의 전제/합의·재고/권한을 만족한다는 보장은 아님.
- 사용 후보: 관측한 사건의 요약/대화 표현, 검증된 유한 actionId 중 의향 제안, 기억 검색/다음 목표의 후보. 모델은 실제 세계/숨은 재고·다른 인물의 의도에 접근하지 않고 자산 생성/거래 성공/시간·상태 변경을 직접 커밋하지 않는다. 사용자 PC에서 매 NPC·매 턴에 추론하는 방식을 필수로 만들지 않는다. 선택적 공유 로컬 추론기(또는 개발 시 오프라인 저작·검수)와 작성 문구/규칙의 완전한 대체 경로를 비교. 학습/파인튜닝·강화학습, 유료 API, 모델 탑재는 승인하지 않음.
- 저비용 상용 배포 기준: MIT/ISC/Apache의 해당 소프트웨어·가중치의 이용 조건/고지·Apache NOTICE/변경 표시·특허/제3자 의존성 및 모델의 실제 파일 조건 확인. CC BY-SA/GPL의 파생 저작물/배포 의무를 상업 이용 금지와 혼동하지 않는다. 소스와 자산/데이터·모델 라이선스를 별도 추적하고 라이선스/버전/출처·전이 의존성 SBOM 후보를 검토. 기존 ODbL 지도 권리 및 국내 국외 배포·실제 스토어 계약(#9/#14)은 별도. 무상 모델/오프라인 추론도 사용자 하드웨어·전력/다운로드·패키징/검수 비용 0 보장 아님.

## 5. 통합 책임의 최초 후보 H

1. 독자적인 WorldKernel: 사건·시간/상태/유한 재고·소유/인구·진행/예약/실제 커밋 및 동시성·종료.
2. 교체 가능한 Scheduler/Query/Path interfaces: tinyqueue 후보/현재 배열 비교, Map/Miniplex 후보, ngraph.path 후보. 실제 시간 아닌 작중 시각·순서와 관측 투영을 입력.
3. NPC Policy interface: 개인 Belief/Value/Bond/Need/Memory→유한 후보 생성·평가/제한 계획→Intent/ActionRequest. Yuka/작성 기준 정책 비교, 필요 시 행동 트리. 후보와 실제 결과는 구별.
4. Content/Projection: 독립 시나리오·지역/시설 카탈로그·역할 바인딩, 인물별 지식·표시와 대화. Little City/Three.js는 표시·절차적 표현 참고. LLM 어댑터는 문구/제안만, 반드시 미사용 상태로도 완주 가능.
5. Reference research: Mesa/SimPy의 독립 작은 실험 기준과 Concordia/Generative Agents의 구조 참조. 서로 다른 엔진을 모두 게임 실행 파일에 넣는 안 아님.

실제 구현 전 정해야 할 기본 반례: 동점 요청의 재현/공정한 승인, 동시 수령 1단위에 두 요청, 예약과 실제 차감/중단, 원인 ID의 중복 효과, 동일 시간 4 vs 2+2, 관측이 같고 숨은 세계만 다른 두 정책의 입력 동일, 지연 로딩·NPC 상세도 전환의 재고/인구·시간/관계 보존, 중간 저장/재개와 모델 오류/미사용의 동일 권위 판정. 렌더 FPS나 토큰 생성 순서가 세계 시계/결과를 바꾸지 않도록 설계. 기존 28/55의 연구 반례를 재사용하고 새 테스트 수에 합산하지 않는다.

## 6. 새 기술 설계 단계의 작업 순서 및 산출물 V

| ID | 주제 | 사전 설계 산출물/판정 |
| --- | --- | --- |
| T01 | 통합 상태/모듈·권위 및 명시 인터페이스 | 상태 스키마, 의존 방향과 상태 전이/보존, 기존 Core 호환 범위. |
| T02 | 시간/사건·동시성 | 사건 큐·동일 시각의 단계/충돌·예약/중단, 저장/재생·난수 계약, 직접 큐 vs tinyqueue/SimPy 참고. |
| T03 | 행동 카탈로그 | 공통 actionId, 필요 기능/자산·권한/동의·소요/예약·진행/완료/실패/부분 효과·관측, 상태/장부·작성 스키마. |
| T04 | NPC 결정 | 기본 작성 정책 대비 Utility/BDI/제한 GOAP/BT, Yuka/기타 후보, 의도 유지·정보/가치/유대·동점 및 실측 계획. |
| T05 | 절차적 세계 생성/시나리오 컴파일 | 지역/시설/인구·유한 자산/역할 및 고정 시드/검수·미지원/실제 지리 권리. |
| T06 | 서비스·기반시설과 유한 재고/공급 경제 | 가상 기능 의존·용량/부분 복구·유한 자산/이전·시간/품질 및 보존, 수리/간단 제작. 농어업·축산 생산 제외(U83). 실제 시설 취약성/위험 예측 아님. |
| T07 | 다중 상세도/로컬 성능 | 개별/지역 집계·갱신과 오차, 동일 시드/저장·권위 상태/표시 분리 및 CPU·메모리/디스크 예산 실측 계획. |
| T08 | 동적 사건·서사/기억 | 작성 사건/가상 조건/인과와 관측·관계, 템플릿 및 선택형 로컬 모델, 권위 판정/실패 대체. |
| T09 | 장기 사회/경제 | 지역 간 가상 이동·거점 유지/이주·기관/조직 기능과 유한 재고/공급·관계, 적응형 정책. 자급 생산/경영 제외(U83). |
| T10 | 검증·기술 선택/통합 설계 | 동일 초기 조건의 기준 구현 대조, 재현·장부/비누출·오류/실패·저장·작업량/실제 성능 및 라이선스/제품 승인과 통합 GDD/기술 명세. |

T01~10은 신규 기술 단계의 별도 연구 장부. R01~12를 재개하거나 8/12 분모를 바꾸지 않음. 우선 T01~03의 논리 계약을 구체화하고 소수 JS 라이브러리를 비교, 그 뒤 T04~10. 향후 승인된 실험에서 기준 정책(LLM 없음)·Yuka 등 교체 정책·선택적 Qwen 모델을 동일 가상 입력으로 비교: 실제 가능한 행동 제안/이행의 정확성, 비누출/자원·시간 보존, 결정 재현·중단/재계획/실패 대체, CPU/GPU/RAM·디스크/응답 지연·패키지와 개발/검수량. 참가자 행동·재미/임상·현실 행동 확률과 기술 지표를 구분. 아직 실제 성능·비용·최종 엔진/모델 및 구현 재개를 승인하거나 검증한 바 없다. 기존 #9/#12/#13/#14 및 #2 미충족 게이트 유지.

## U88 — 연구용 카탈로그 파이프라인과 T 단계의 연결

[DDL](research-data/catalogue-research-schema.sql), [Python 빌더](research-data/build-catalogue-research-db.py), [확장 JSON](research-data/catalogue-research-extension-2026-12-01.json), [생성 DB](research-data/catalogue-research-2026-12-01.sqlite), [실행 보고서](research-data/catalogue-research-validation-2026-12-01.json)를 작성했다. Python 표준 라이브러리로 고정 원본4+확장1을 가져오며 외부 자료를 자동 다운로드하거나 제품 모듈을 실행하지 않는다.

연결별 FK 활성화·FK 검사·SQLite 무결성 검사를 분리하고 종류+기존ID, 원본hash/pointer, 부모/구성 관계, F/I 근거·H 비승격, null/물리수치 단위, U83 override를 검사했다. 실제 원본의 Git blob 매니페스트를 고정해 내용이 달라지면 같은 커밋 출처로 가져오지 않는다. 이번 실행은 연구 데이터 무결성 검증이며 SQLite의 최종 제품 적합성·성능 비교를 완료하지 않는다.

후속 책임은 T01의 정의/규격/실물/관측 구분, T03의 공통 행동·전제·소모·호환, T05의 지역/시설 바인딩과 유한 초기 자산, T06의 서비스·실제 예약/인계·부분 운영이다. 새 카탈로그 행만으로 실제 소유·재고·전원·허가·접근이나 행동 성공을 생성하지 않는다. T01~10의 사전 설계 체크를 이 연구 DB만으로 완료 처리하지 않는다.

## U89 — 출처별 사양과 호환 주장 보존

별도 `product_profile`, `profile_assertion`, `profile_assertion_evidence`, `profile_discrepancy`, `profile_discrepancy_member`를 추가했다. `profile_id + predicate`를 유일키로 만들지 않아 다른 모드·대상·출처의 주장이 서로 덮어써지지 않는다. 값/단위·한계/근사·측정 기준·구성/환경·문서 범위·축 순서·날짜를 보존하며 미확인 값은 null이다.

`--profiles` 선택 경로는 U88 확장 blob을 추가 고정하고 U88 DB/검증 보고서의 덮어쓰기를 거부한다. 불일치 묶음은 같은 프로필/속성의 최소2개 출처 주장을 연결하고 H·unresolved·canonical null을 유지한다. 범용 카탈로그 행이 프로필 도입으로 변하지 않는지 전후 해시로 확인한다. [검증 기록](research-data/catalogue-research-validation-v0.2-2026-12-01.json)의18개 검사는 자료 무결성의 범위이며 제품 런타임·행동 성능·인버터/운송 적합성 또는 실제 규격 검증을 대신하지 않는다.

T01은 정의/표본/개별 자산/관측, T03은 실제 부품·전원·설치/작동 전제, T05는 지역별 대표성·유한 실제 재고, T06은 기반 기능/대여·소유와 부분 운영을 이어서 다룬다. 최종 엔진 선정과 T01~10의 전체 설계 완료는 별도다.

## U90 — 기능 계약과 역할 기반 상태의 연구 입력

[기능 추상화 JSON](research-data/catalogue-functional-abstraction-v0.1-2026-12-01.json)은 제품 실행 데이터가 아닌 설계 명세다. 기존 builder/SQLite에 자동 적재하는 새 옵션을 만들지 않았다. 냉장/전지/충전의 선택에 필요한 최소 상태, 같은 개별 물품의 임시 방호 역할과 참조를 기록했다.

T01은 정의·현재 자산/역할·내용물·관측의 구별, T03은 전원/호환·잔량/소모·전용/해제·부분 변형의 전제와 보존, T06은 유한 공급·전원 상실/회복과 보관 이력을 다룬다. 모델표의 수치를 전부 채우거나 모든 호환 규격을 재현하는 일을 전제하지 않는다. 연구 V/null을 제품 판정의 무조건0·허용·보호로 변환하지 않으며, 실제 채택할 추상 효과는 명시한 H로 작성·검증해야 한다.

AB01~06은 작성된 문서 반례다. 실제 실행 엔진·시간/재고 보존 시험·물리 성능·사용자 이해 검증과 다르다. T01~10과 U21 제품 기능 동결은 유지한다.


## U92 — 문헌·개념 조사에서 기술 계약으로 이관한 질문 (2026-12-02 KST)

[연구72](72-finite-natural-resources-and-seasonal-acquisition-study.md)의 U92-N01~06과 [연구73](73-concept-coverage-and-research-closure-audit.md)의 U92-CV01~06은 작성한 문서 대조다. 아래 책임 연결은 후속 연구 범위를 명확히 할 뿐, 새 실행 데이터·알고리즘·검사 구현 또는 T 완료 표시가 아니다.

| 기술 장부 | 이관하는 질문 |
| --- | --- |
| T01 상태/권위 | 실제 유한 자원·계절/환경 조건·접근 상태·관측/지식·실제 취득을 구별하고 정의/개별 자산/완료 이력을 연결하는 최소 계약 |
| T02 시간/사건 | 탐색/작업 시간과 외생 변화, 동일 시각의 경쟁, 예약·완료·중단, 한 번의 차감/인계, 저장/재개에서의 사건 중복 방지 |
| T03 행동 | 조건부 자연 획득과 공동공간 이용의 전제·접근·시간·부담·실패/부분 결과. 관측 실패를 자원 부재나 자동 지급으로 바꾸지 않는 계약 |
| T04 인물 판단 | 실제 세계와 인물의 관측/믿음·의도 구분, 다른 사용자의 유한 자원 이용·연락/참여와 실제 이행 |
| T05 지역/세계 작성 | 도시 기본 자연 식량 공급 없음, 비도시의 별도 작성 자원·접근 조건, 기존 시나리오/지역·시점과 유한 초기 상태 연결 |
| T06 서비스/재고 | 계절 적합성과 실제 잔량·품질, 작성된 갱신/공급 사건과 실제 이전을 분리. 농어업·축산/양식 및 자급 생산 경영 제외 |
| T07 상세도/성능 | 지역을 떠남·재방문·시간 압축·상세도 전환이 자원/이력을 초기화하지 않는지, 실제 메모리·갱신 비용과 성능 |
| T08 사건/기억 | 변한 접근/잔량/운영 일정의 원인·발생 시각·관측/정정 도달, 목표 완료 이력과 현재 사용 가능성의 분리 |
| T09 장기 이동/사회 | 유한 공급·공동시설 조정·거처 유지/이주/귀환과 유한 목표를 연결하되 무제한 생산/납품으로 확장하지 않는 범위 |
| T10 통합 검증 | 보존·비누출·동시성·저장/재현의 실제 검사, 기준 정책 대조와 성능, 실패 양상·밸런스/제품 범위의 담당 장부 연결 |

C03의 구체 획득/갱신 계수와 시간 비용, C04의 이용 순서/취소·참여 정보, C07의 목표 채택·마감/계속은 아직 H/V다. R10의 실제 이해·반복 부담, R12의 첫 범위/플랫폼, CAT00의 유한 분포34개·실물 자산/기능·선택에 필요한 호환·권리는 별도다. 냉장고·배터리의 D25 기능 추상화를 유지하며 전수 사양 작성이나 실제 종별 생태/수렵 모형을 기술 연구의 기본 완료 조건으로 삼지 않는다. R 8/12 이력과 T01~10 미완료·U21 동결 유지.

## U93 — 정의와 현재 자산·운영의 최소 계약 입력 (2026-12-02 KST)

[연구74](74-facility-vehicle-state-and-catalogue-binding-study.md)는 main `99b57fd23bc2919e5508bc181ccc895448a6ab6e`에 고정한 currentCore의 기존 표현과 OP01~06에 필요한 책임을 읽기 대조한다. 코드에 존재하는 표현과 문헌/설계의 H를 구별하며 새 제품 실행·상태 엔진·회귀 검증을 수행한 것으로 기록하지 않는다.

| 장부 | U93에서 넘기는 입력 | 아직 구현·검증할 질문 |
| --- | --- | --- |
| T01 | 정의·유한 개별 자산·소유/사용·위치·기능·관측의 최소 H 계약 | 권위 상태와 관측의 분리, 같은 자산의 식별·중복 방지·저장 |
| T03 | 전원/접근·운영·좌석/적재·대여 인도에 따른 행동 전제 | 부분 기능·실제 호환·시간/소모·실패/취소의 전이 |
| T05 | 기존 미연결34시설 전부의 맥락 H와 coverage view | 유한 초기 자산량, 서비스/하위시설 연결과 소유·위치·관측을 가진 가상 월드 작성 |
| T06 | 같은 공간/자산의 부분 운영·예약/실제 인도·반환 조건 | 서비스와 실제 재고의 동시성·이행·보존, 공급과 기능 회복의 분리 |

factory/farm/workshop의 기존 `production` 프로필이 연결된3시설은 D24 필터 검토 표시이며 실제 런타임 필터 구현이 아니다. cooking-energy와 차량 연료를 자동 결합하지 않으며 차량 연료 결합은 미해결이다. 나머지 T02/T04/T07~10을 포함한 T01~10 전부 미완료, CAT00 #17 열린 상태, C00 #16 종료와 R 8/12 이력을 유지한다. 연구 데이터 무결성 결과를 제품 성능·권리·사람 검증으로 승격하지 않는다.

## U97 — 내용물·구성품·잔류 공간 결과의 기술 입력 (2026-12-02 KST)

[연구78](78-action-outcomes-contents-and-space-study.md)의7과제와8작성 사례를 T01~03/T06/T08에 연결한다. [미정 장부](research-data/action-unresolved-register-v0.1-2026-12-02.json)는 원본31규칙/1,119판정을 보존하고 담당·다음 산출물을 구별한다.

| 책임 | 이번 입력 | 실제로 남는 검증 |
| --- | --- | --- |
| T01 | 본체/내용물·실제 부품·추상 기능, 단일 위치/포함·원천 이력 | 자산 동일성·중첩/집계 및 기존 Core와 새 저장 계약 |
| T02/T03 | 개별 인출의 부분 완료, 설치 해제·기능 기여 종료, 준비와 현재 조건 재확인 | 동일 자산/목적지 경쟁, 완료 순서·실패/중단·저장 재개 |
| T05/T06 | 명시된 초기 구성·현재 소모와 포장, 잔류의 위치·목적별 공간 조건 | 실제 유한 초기량·상태 전이·서비스/수용량의 연결 |
| T04/T08 | 실제 변한 거처/구성/내용물과 인물별 과거 보고·관측 | 숨은 내용/정확한 질량의 비누출, 인지/기억의 갱신 |
| T10/R10 | 같은 목표까지의 비용 비교와 과제 의미 구별 | 실제 실행/저장·사용자 이해·반복 부담 |

새 연구 빌더는 주어진 JSON의 참조·작성 상태/예산을 대조해 SQLite에 적재한다. 상태 전이를 계산하거나 NPC/게임 행동을 실행하지 않는다. 18검토와38작성 비교를 실행 엔진·실제 동시성/저장 시험으로 세지 않는다. 고정CDDA 문서/코드 판독도 API·엔진 채택이 아니다. T01~10 전부 미완료와 U21 제품 기능 동결을 유지한다.

## U98~U99 — 수리·재질·구성품 원천 (2026-12-02 KST)

[연구79](79-repair-maintenance-functional-recovery-study.md)의 수리7계약/8사례와 [연구80](80-material-component-resource-lineage-study.md)의 23규칙/661미정/225고유대상·6프로필·10후보·10작성 사례를 연결한다. U95 종이/직물 출력 H만 유지. 내부 전원·약품 성분 회수14판정의 초기 범위 제외는 미승인 권고. 정적 원천 구간 검사에서 정상4·오류6 확인; 실행 엔진·저장·동시성·사람 검증 아님. 기존 정의/판정/DB 보존, 새 D-ID 없음. T01~03/T06은 실제 자산/원천 예약·경쟁·소모·부분 완료·저장을 후속 검증. CAT/T 미완료·D24/D25/U87/U21 유지.

## U100 — 권위 상태·이벤트/예약 연구 실험 (2026-12-02 KST)

[연구81](81-world-state-event-and-reservation-study.md) · [독립 결과](../experiments/u100-world-state-results.json). 기존 Core의 분 tick/획득 완료 시 재고 재확인/저장 계약과 별도로, 전역 실제 개체·단계·예약/재확인 경쟁 및 관측을 작은 JS 참조 모델에서 실행했다. 20/20 검사, 11 저장 경계 및 72 경쟁 조합 대조. 결정론적 이벤트 처리와 단계별 소모, 취소·stale 이벤트·예약 해제를 보았으나 완전한 위치/포함·소유권·재료 원천/대규모 NPC·디스크 내구성·RNG·성능 및 UX 검증은 남는다. 제품 테스트 및 별도 Node CLI/CI 미실행. T01~10 및 CAT00/R00 열린 상태, 제품 동결 U21/D24/D25/U87 유지. 다음은 큐/시간 처리 비용 및 결과 정합성 비교.

## U101 — 사건 큐·시간 처리·지역 상세도 연구 (2026-12-02 KST)

[연구82](82-scheduler-scale-and-region-lod-study.md) · [실행 결과](../experiments/u101-scheduler-lod-results.json). 자체 연구 함수의 동적 큐3정책/4규모 trace, 인물100/1000/5000·1440분의 tick/lazy/hybrid 상태/관측/임계 이력, JSON 재구성 대조가 일치했다. 인과에 영향을 주는 임계값은 늦은 누적 계산으로 대체할 수 없다는 반례와 지역 간 실제 자산 이동의 동일성 확인. 호출/배열 이동 슬롯 수 계측이며 CPU/메모리/디스크·기존 제품 시험·Node CLI/CI 미실행. 동적 임계 예약/무효화·지역 인덱싱·활성화/저장·실제 기기 성능은 후속 연구. T01~10/CAT00/R00 미완료, D24/D25/U87/U21 유지.

## U102 — 턴 경계·임계 예약·지역 인덱스 (2026-12-02 KST)

사용자는 싱글플레이 및 턴제를 전제로 연구했는지 확인했다. 연구 제약으로 명시하되 P15 행동별 시간·무료 열람 및 세부 중단/정신 상태 타이머를 새 승인된 D-ID로 바꾸지 않는다. [연구83](83-turn-boundary-threshold-and-region-activation-study.md)·[실행 결과](../experiments/u102-turn-threshold-region-results.json): heap 예정 경계의 revision 무효화·동일 시각 정책·행동 시간 최대 경계/플레이어 임계 중단·지역 인덱스/관측, 새 인스턴스 JSON 복원. 13/13검사·120턴·39복원 경계 대조. 분 tick 기준과 외부 효과 일부 공유; 제품 통합/실제 저장·기기 성능·LOD 압축·Node CLI/CI 미검증. T01~10/CAT00/R00 미완료. 다음은 T04 관측·신념/가치·목표와 행동 선택 비교. U21/D24/D25/U87 유지.

## U103 — 회차 바인딩과 NPC 정책 기술 비교 (2026-12-02 KST)

[연구84](84-npc-policy-and-run-region-binding-study.md)·[실행 결과](../experiments/u103-npc-policy-run-binding-results.json). D26 회차 지역 고정과 U102 싱글플레이 턴제. T01/T05: immutable RunBinding 후보와 mutable RunState, 다른 region/map manifest 복원 거부. T04: fixed priority/Utility/의도 유지, bounded plan, 알려진 전제 vs 실제 시도/관측, 거절·유한 자원 이전. 15/15 검사; 제품 Core/DB·실제 GPS·CLI/CI·외부 패키지/LLM/사람 검증 없음. T01~10 및 R/CAT 열린 상태. 다음 개인 믿음/정정·관계/의도와 다중 인물 시간/경쟁. U21/D24/D25/U87 유지.

## U104 — NPC 사회 기억 및 오픈소스 소스 감사 (2026-12-02 KST)

[연구85](85-npc-social-memory-and-open-source-audit.md) · [감사 장부](research-data/npc-social-open-source-audit-v0.1-2026-12-02.json) · [독립 실행 결과](../experiments/u104-social-evidence-contract-results.json). Ensemble 1.1.1 소스/라이선스 광고 조항, Yuka 기억 범위, Talk of the Town 공개 코드와 연구 소개의 차이, FAtiMA/Empneon 소스 일부를 직접 확인. Concordia/CDDA 재연결, BUSL 후보 기본 제외. 개인 수신/원천 중복·정정/방향 관계·약속과 실제 이전의 15/15 합성 검사. 외부 패키지 실행·제품 통합·CLI/CI·성능/사람 검증 없음. 우선 고정 JS 후보 adapter smoke와 기준 비교 후 T04/T05 진행. 새 D-ID 없음, D26·D24/D25/U87/U21 유지.

## U105 — 외부 원본 모듈의 실제 Node 실행 (2026-12-02 KST)

[연구86](86-npc-upstream-module-feasibility-study.md) · [결과](../experiments/u105-upstream-module-results.json). 전체 패키지 DNS/설치 실패로 고정 원본 8파일 blob 검증, Yuka 5모듈 및 Ensemble Volition+작성 Underscore 2API shim을 실제 Node22.16에서 실행. 13/13은 characterization/adapter 검사(예외·충돌·기본 수락 등 원본 동작 재현 포함). Yuka 목표/작업 후보, Ensemble 직접 통합 보류 권고와 희소 관계 유지. 전체 빌드/MemorySystem/RuleLibrary·제품·CI·CPU/RAM 미검증, 외부 코드/의존성 추가 없음. T04 다중 NPC/실제 시간 및 T05 후속, D26/U21/D24/D25/U87 유지.

## U106 — 다중 NPC·세계 시간·정보·관계 통합 (2026-12-02 KST)

[연구87](87-integrated-npc-world-turn-study.md) · [실행 결과](../experiments/u106-integrated-npc-world-results.json). U100/102~105의 축소 계약을 한 독립 권위 상태에 재작성해 인물5/자산1, 6합성 변형에서 행동 경쟁·개인 신념/정정·약속과 실제 이전·거절/철회/외부 장애·턴 중단/종료·D26·저장 경계를 대조. 19/19검사 및 12복원 경계. 기존 모듈 직접 import/제품 통합이 아니며 동적 임계·복합 작업/예약/자원·집단·실제 지도·성능/CLI/CI 미검증. T04 미완료 유지하되 후속은 T05 고정 회차 초기 생성 및 유한 자산·시설 역할. D24/D25/D26/U87/U21 유지.

U106 후속 검토: 첫 실행 사건 trace의 오래된 보고/직접 관측 충돌로 인한 반복 확인을 수정했다. 본인 직접 관측보다 이전에 발행된 동일 가변 범위 보고는 현재 판단에서만 제외하며 원기록 및 다른 인물 수신은 보존한다. 새로운 보고는 다시 불확실성을 열 수 있다. 최종 19/19 검사. 현재 의도 마진의 통합 효과는 미검증이며 제품 채택 아님.

## U107 — 절차적 월드 생성 선행 조사 (2026-12-02 KST)

[연구88](88-procedural-world-generation-open-source-survey.md). 사용자 조사 우선 요청에 따라 10개 OSS 저장소의 확인 커밋/라이선스 범위, 공식 문서·일부 원문 및 기존 U67/CDDA 연구 참조. 전처리 GIS/도로 위상·정적/동적 공간 인덱스·시나리오 역할·유한 가상 인물/실물 및 seed/RunBinding의 후보와 후속 검증 항목을 분리. 실제 원천 취득/권리·그래프 품질·실행·성능·제품/CI 검증 없음. 신규 코드/DB/의존성 변경 없음. T05·#9·CAT/R00 미완료, D26/D24/D25/U87/U21 유지.

## U108 — 국내 공간 데이터 공급 경로 및 권리 조사 (2026-12-02 KST)

[연구89](89-korean-geodata-source-and-integration-survey.md) · [감사 장부](research-data/korean-geodata-source-audit-v0.1-2026-12-02.json). 12개 공급 경로의 공식 설명/권리·확인 수준과 키·CRS·시점 결합 공백을 기록했다. GIS건물통합/VWorld 실제 파일 약관 및 WMS/WFS 접근 미확인, 건축HUB PK 변경 안내, 주소정보 제공 신청/권리, SGIS 비공개 수치/경계 및 KOSIS 허용 집계 통계, ODbL 및 측량성과 반출의 개별 검토. 실제 다운로드/실험/코드/DB/제품 변경 없음. U109 공간 범위·분할·이동 그래프 선행 조사 예정. T05/R07/CAT00/R00 및 D26/D24/D25/U87/U21 유지.

## U109 — 위치 기반 게임과 고정 지역 패키지 선행 조사 (2026-12-02 KST)

[연구90](90-location-based-games-and-fixed-region-scope-survey.md). Pokémon GO 한국 출시 당시 OSM 사용 보도/표기 및 공개 위치/POI·자산 다운로드 문서, IFZ OSM 지역 선택/다운로드와 과거 개발자 상세·외곽 원정 설명을 비교했다. 현재 proprietary 지도 엔진/POI 규칙/원작 면적은 미확인. GPS는 선택 시작 후보, D26 고정 RunBinding 및 작중 이동·권위 상태/관측 분리. MapLibre GL JS/PMTiles/Planetiler의 표시/배포 역할과 2×2/5×5/10×10 km·초기 그래프 범위, H3 평균 면적 비율(실제 셀수 아님)을 연구 후보로 추가. 공용 타일 오프라인 사전 저장 금지, 원천/파생 DB 권리 별도, Google 게임 SDK/Lightship 구형 경로 종료 확인. 실제 패키지/GPS/게임/성능 실행 없음. 새 D-ID/도구 선택 없음. U110 물자·NPC 초기 분포 조사 예정. #9/T05/T07/R00 및 U21/D24/D25/D26/U87 유지.

## U110 — 유한 초기 자산·가상 인물 배분 선행 조사 (2026-12-02 KST)

[연구91](91-finite-initial-stock-and-population-allocation-survey.md) · [참조 장부](research-data/initial-allocation-research-register-v0.1-2026-12-02.json). 기존 분포12/맥락34의 ID·유형과 원본 DB/정의를 보존한다. 8개 공식/커뮤니티 기술문서의 범위와 한계를 기록. 조건부 group/비복원 원천 예산/용량 제한 matching·min-cost flow/필요 시 CP-SAT/거친 가상 가구 템플릿을 연구 후보로 구분. 초기 유한 원천과 실제 개체/소유·위치, 상위/하위 시설 참조·서비스, 인물별 관계와 단일 위치를 분리하고 필수 역할/대체·미지원, 불가능/미해결을 구별. 실제 시설 재고/주민 추정 및 분포 복제 없음. 조사·작성 반례만, 생성기/실험·권리·기기·제품 검증 없음. 다음 U111 시드/초기 manifest/저장 지속성. T05/CAT00/R07/R00 및 D24/D25/D26/U87/U21 유지.

## U111 — 결정론적 초기 생성·지연 표현·회차 저장 선행 조사 (2026-12-02 KST)

[연구92](92-deterministic-world-generation-and-run-persistence-survey.md) · [장부](research-data/deterministic-world-generation-research-register-v0.1-2026-12-02.json). 고정 Core/contract/save 시험의 실제 본문과 10개 기술 문서·Random123/pure-rand의 고정 라이선스 확인. 순차 stream/안정 키/CBRNG, 전역 유한 배분의 순서 독립성, 고정 초기 manifest와 현재 장부·tombstone/LOD, 판본/정규화·checkpoint/SQLite/백업 후보 분리. 실제 실행/데이터 취득/외부 라이브러리 및 권리·성능·제품/저장 내구성 미검증, 기존 코드/DB 변경 없음. U107~111 T05 선행 조사 묶음 정리; T05 전체 완료·제품 승인 아님. 다음 기술 공백/중복 감사 및 검증 범위 선정. D26/D24/D25/U87/U21 유지.

## U112 — 전체 기술 연구 근거·공백 재감사 (2026-12-02 KST)

[연구93](93-technical-research-coverage-and-gap-audit.md) · [장부](research-data/technical-research-gap-register-v0.1-2026-12-02.json). 실제 #15 T01~10 전부 열린 체크, R8/12·#16 C00 종료·7개 열린 이슈(#2/#9/#12/#13/#14/#15/#17), U100~106 독립/외부 제한 실행 및 U107~111 선행 조사 기록을 재대조했다. 감사 기준 PR head와 main의 blob 차이 56개(신규42/수정14/삭제0), 제품/기존 시험 보존; 기준 head의 Prototype checks #46808002360 성공(기존 npm/browser 시험, 연구 전체 재실행 아님). 신규 실행·코드/DB·판정 변경 없음. T06 시설 의존/공유 자원(U113), T08 사건/서사(U114), T09 장기 사회·경제(U115), T07 집계/성능(U116), T10 통합(U117) 순 조사 권고. T01~05 실제 통합 및 권리/기기/사람 검증, CAT 미정31/1,119 유지. 제품 개발 재개·새 D-ID·이슈 종료 없음. D24/D25/D26/U87/U21 유지.

## U113 — 가상 시설 기능 의존성 및 공유 자원 선행 조사 (2026-12-02 KST)

[연구94](94-service-dependency-and-shared-resource-algorithm-survey.md) · [조사 장부](research-data/service-dependency-research-register-v0.1-2026-12-02.json). 7개 기술 근거, Graphlib 고정 Tarjan/topsort/라이선스 및 SNAKES LGPL 문서 확인. AND/OR·정성적 최소 고정점과 실제 유한 배정·권리/예약/시간·기능별 운영을 구별하고 SimPy/OR-Tools/Petri net의 제한을 연결. 5후보와 8미실행 검증, 기존 12분포/34맥락·31/1,119 미정 보존. D25 소수 기능/전원·차량 연료 호환의 미정 유지, 실제 시설/기반망 분석 없음. 신규 실행/설치·제품/DB 변경 없음. T06/CAT00/R00 미완료 및 U21/D24/D25/D26/U87 유지. 다음 U114 T08 동적 사건·서사 선행 조사.
