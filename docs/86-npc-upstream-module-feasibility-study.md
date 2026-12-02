# U105 — Yuka 및 Ensemble 실제 원본 모듈 도입 타당성

2026-12-02 KST. U104 연구85 후속, #15 T04/T08/T10. 싱글플레이 턴제, D26 회차 배경 고정, D24/D25/U87/U21 유지.

## 1. 확보·실행 경계
Node v22.16.0, npm 10.9.2. registry.npmjs.org 및 raw.githubusercontent.com DNS 조회 실패(curl 6), 설치 캐시 및 로컬 패키지 부재. npm 전체 설치·원래 빌드·CI·제품 통합은 불가능했다. GitHub 커넥터에서 다음 고정 판본의 개별 원문을 가져와 UTF-8 바이트로 격리 경로에 재구성하고 Git blob SHA-1(`blob <byte count>\0`+bytes) 8/8 일치 확인. 라이선스 원문도 검증하고 격리 복사에 동반했다. 원본 파일·외부 패키지를 이 저장소에 복제하지 않는다.
- [Yuka 고정 판본](https://github.com/Mugen87/yuka/tree/10591304811222d6856020d5de129b39ef43b58d): MIT. Think, GoalEvaluator, CompositeGoal, Goal, Logger 5모듈+LICENSE. 임시 ESM package 설정, 실제 상호 import 후 Node 실행. 전체 패키지/MemorySystem/NavMesh/다른 기능 미실행.
- [Ensemble 고정 판본](https://github.com/ensemble-engine/ensemble/tree/8b74bdec4ba2ef4e14795b7591df3b5d73f283e3): BSD-4-Clause 광고 조항. Volition.js+LICENSE.md. 원래 build-library.js의 IIFE 래핑을 따르는 테스트 실행; Underscore 실물 부재로 keys와 안정 sortBy 두 API만 작성 shim 제공. 전체 RuleLibrary/socialRecord/actionLibrary, 원래 Underscore/build 실행 아님. Node vm은 테스트 문맥 분리용이며 보안 sandbox 보장 아님.
- [재현 스크립트](../experiments/u105-upstream-module-spike.mjs) · [실제 출력](../experiments/u105-upstream-module-results.json). 실제 실행 파일 Git blob `8ffd1385982af603b52c09a908e0d9e5fa6abd14`, 출력 blob `62d9df59d20f1f03bcdbf175ff73a717f6e7a295`. 네트워크 가능한 환경에서는 두 공개 저장소를 위 SHA로 checkout한 뒤 Yuka의 ESM 모듈 로딩 가능한 환경(필요한 경우 외부 임시 복사에 type:module 지정)에서 `node experiments/u105-upstream-module-spike.mjs /path/to/yuka /path/to/ensemble` 실행. 검사기는 원본 해시가 달라지면 실행 전 거절. 로컬 Node 실행 결과이며 사용자 기기 성능 아님.

## 2. Yuka: 제한 후보 유지
실제 원본 arbitrate/execute/JSON 경로와 작성된 Eval/Task 및 adapter를 함께 실행. U103의 점수 사례와 비교하되 U103 전체 엔진·신념 모델의 동등성 시험이 아니다.
- 가상 Utility의 세 독립 순위에서 water/share/contact 선택 일치.
- 원본은 동점에서 나중에 등록된 evaluator 선택. 순서를 뒤집으면 결과가 뒤집힘. U103의 결정론적 ID 순 동점과 같은 결과가 되도록 등록 순서를 명시. 음수 점수를 직접 입력하면 평가자가 없을 수 있음(-1 초기 경계). [0,1]로 정규화, 알려진 후보 필터와 대체 행동은 adapter 책임.
- U103의 근소한 점수 교차 8개 결정에서 전환7→0은 작성 의도 유지 정책 결과이며 Yuka 내장 기능/일반 우월성 아님.
- 명시 execute 호출 2회에 작업 호출2회. Think에 별도 작중 시간 스케줄러를 두지 않는다. 실제 비용·중단·완료는 세계 엔진 책임.
- JSON 복원 시 custom evaluator/goal type 등록 누락으로 기존 요소가 빠짐(0개); 등록 및 owner UUID resolveReferences 뒤 작성 Task의 호출횟수 보존 및 JSON 일치. 저장 schema/type/version 가드 필요.
- 정책 입력의 projection-only와 출력 proposal-only는 작성 adapter의 좁은 계약, 외부 패키지 전체의 정보격리 보장 아님.
결론: Yuka는 목표/복합 작업 생명주기 후보, 신념·사회 규칙·Utility의 실제 평가 계수·의도 유지·시간·유한 자원·권위 상태를 대신하지 않는다. 단순 기준보다 통합 코드가 작아지는지 확인 전 채택 미확정.

## 3. Ensemble: 직접 통합 보류
실제 원본 Volition 모듈의 작은 사례에서 방향과 순위 동작은 확인. 그러나 다음은 우리가 요구하는 계약을 그대로 충족하지 못한다.
| 원본 동작 | 실험 관측 | 필요한 조치 |
|---|---|---|
| 일치하는 의사 규칙 없음 | accepted=true | 명시적 미확인/동의 판정과 분리 |
| 반환된 cache 값 참조 | 외부에서 weight2→99 변경 | 복제/불변 제안 및 권위 세계 엔진 |
| cachePositions 키 문자열 결합 | (a,bc)와 (ab,c) 충돌: 3번째 대신 2번째 재반환 | typed tuple/키 또는 순회 구조 교체 |
| getWeight(일치 intent, weight7) | TypeError 발생 | 원본 함수 사용 보류, 원인/전체 build 후속 확인 |
| newSet | 인물10/100/500에 100/10,000/250,000 방향 쌍 슬롯 | 실제 관계/상호작용 중심 sparse graph |
첫 실험 E05는 예상값0과 실제 TypeError 불일치로 전체12/13. 실제 예외를 재현하는 characterization test로 수정 후 재실행13/13. 이는 결함을 고친 것이 아니라 원본 동작을 문서화한 것이다. 표의 예외는 이 고정 판본 및 모듈/shim 실행에 한정. 라이브러리 전체에 일반화하지 않는다. n² 쌍 슬롯 수는 직접 확인한 구조 수량이지 메모리 바이트나 CPU 벤치마크가 아니다. 1,000명은 이 구조의 계산상 1,000,000 슬롯이며 미실행. 관계가 실제로 발생한 인물만 저장하는 기준 모델과 비교하면 전역 dense set을 그대로 쓰기 어렵다. BSD-4-Clause 추가 광고 의무와 구형 빌드/유지보수 비용도 남는다. 원본 코드를 가져와 포크하거나 패키지 추가하지 않고 사회 조건/가중 동기 규칙 작성 방식 참고를 우선 권고한다.

## 4. 결과 및 다음
13개 characterization/adapter assertion(7 Yuka, 6 Ensemble) 전부 기대 관측. 13/13은 제품 요구사항/두 라이브러리의 적합성 통과가 아니다. 실제 CPU/RAM, 전체 upstream npm 설치 및 원래 Ensemble 의존성, 실제 U103/U104 전체 통합·동시 NPC·지역/저장, 제품/CI/사람 검증 없음. 외부 소스와 라이선스는 임시 실험 환경에서만 사용.
권고 H: 우선 기존 단순 JS 기준 정책과 희소 방향 관계/개인 증거 장부 유지. Yuka는 복합 목표 라이프사이클에 한정해서 비교하고 필요 없으면 도입하지 않는다. Ensemble은 직접 도입 후보에서 설계 참고로 하향 권고(최종 결정 아님). 이후 T04 다중 NPC의 실제 턴·정보 전달·약속/경쟁을 U100/U102와 연결하고 T05 시작 지역 고정 세계 생성/유한 초기량과 지리 검수로 이동한다. 이미 연구한 기본 규칙/개념을 끝없이 반복하지 않는다. T01~10/CAT/R00 미완료, 제품 동결 U21, 새 사용자 결정 없음.
