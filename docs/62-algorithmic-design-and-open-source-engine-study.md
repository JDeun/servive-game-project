# U80 — 알고리즘·기술 설계 단계 및 오픈소스 엔진/AI 후보 연구 v0.1

**U92 연구 입력 및 이관 (2026-12-02 KST):** [연구72](72-finite-natural-resources-and-seasonal-acquisition-study.md)와 [종료 감사73](73-concept-coverage-and-research-closure-audit.md)의 C01~08 문헌·개념 종료 판정을 T01~10의 완료와 구분한다. 자연자원의 실제 유한량·계절 적합성·관측·접근·실제 취득, 공동공간의 시간 조정과 거처/목표의 대표 문서 대조를 기술 계약의 입력으로 받는다. 실제 상태·사건·저장/상세도·성능·밸런스 검증은 남는다. 새 구현·엔진 채택·개발 재개가 아니며 D25·D24·U21 유지.

**이력 해석:** 아래 U80의 단계 전환 해석과 U81의 정정은 당시 이력으로 보존한다. 현재의 문헌·개념 종료 근거는 U92 연구72/73이며, T01~10·CAT00 및 #9/#12/#13/#14/#2의 별도 미완료를 해소하지 않는다.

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
