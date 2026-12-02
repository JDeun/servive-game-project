# U103 — 회차 지역 고정과 NPC 결정 정책의 기술 비교

2026-12-02 KST. #15 T01/T04/T05/T06/T10, #9 R07, #2 R00. U102 후속. U21 제품 동결과 D24/D25/U87 유지.

## D26 — 사용자 지정: 회차 배경 지역 고정
사용자: "플레이 배경이 되는 지역은 스타트한 시점을 기준으로 하고, 게임이 게임오버되거나 생존성공 등 종료되기 전까지는 유지되도록 하자."
회차 시작에서 선택한 배경 지역(선택적 GPS 후보 또는 수동 지정)을 고정. 현실 이동/GPS 갱신, 지도 최신화, 앱 재접속·위치권한 변경으로 활성 회차 배경 지역을 변경하거나 새 재고/인물/사건을 생성하지 않는다. 작중 상태 및 위치는 변화한다. 종료 후 새 회차의 지역 선택 가능. 플레이 영역의 실제 크기·행정경계·경계 밖 가상 이동/인접 패키지 확장, 날짜/날씨 외생 입력, 권한 철회 시 개인정보 삭제/저장 호환은 별도 미정. 무한 모드의 명시적 종료 정책은 별도. 현실 위치 추적 강제 없음.

H: 기존 연구28 ScenarioBinding/RunState 및 연구58 스냅샷과 연결. immutable RunBinding(runId, regionId, mapVersion, scenarioId, scenarioVersion, seed), 가변 RunState(작중 시각·현재 위치·실제 자산·인물·관측·종료)를 분리. 시작 배경과 현재 작중 지역/활성 LOD는 다르다. 실험은 외부 expected manifest와 비교해 다른 지역의 저장 복원을 거부한다. 실제 서명·신뢰하지 않는 파일 보안/권한 삭제 보장 아님. 새 지도는 다음 회차용 후보. 권리상 기존 스냅샷 유지 불가 시 조용히 대체하지 않는 호환/안내 정책은 후속. 실제 GPS/개인 위치 조회 없음.

## 1. 기존 연구와 선행 근거
[연구55](55-autonomous-characters-beliefs-goals-and-decision-study.md)의 BDI·Utility/제한 계획, 페르소나·신념/정정·개별 가치·동의, U52 작성 비교23단언을 보존한다. U103은 작은 정책 비교의 기술 실행이지 개념 재조사나 전체 NPC 엔진 채택이 아니다.
- [Dill & Mark, Improving AI Decision Modeling Through Utility Theory, GDC 2010](https://gdcvault.com/play/1012841/Improving-AI-Decision-Modeling-Through): 이산 if/then의 급격한 반응과 graded 평가/response curves. 세션 소개 확인; 수식·계수 복제 없음.
- [Orkin, Three States and a Plan, GDC 2006](https://www.gdcvault.com/play/1013282/Three-States-and-a): 상태 기계/행동 계획 및 동적 재계획의 일반 원리. 공식 세션 소개; 원작 전투 구현/전술 사용 없음.
- [Rao & Georgeff, BDI Agents: From Theory to Practice, ICMAS 1995](https://apice.unibo.it/bin/view/Publication/BdiIcmas95?language=en&mode=data): 정보·동기·숙고 상태 분리의 학술 초록. 전체 형식 논리/논문 전문 채택 아님.
- [Colledanchise & Ögren, Behavior Trees in Robotics and AI](https://arxiv.org/abs/1709.00084): 모듈성과 반응적 작업 전환의 공개 초록. BT 라이브러리 실행 아님.
- [Yuka 공식 문서](https://mugen87.github.io/yuka/docs/): GoalEvaluator/Think 계열은 연구62 고정 판본 검토를 참조. 이번 패키지 설치/성능 비교 아님.

## 2. 싱글플레이 턴제 NPC 책임
U102/P15 후보: 게임 시간은 행동 확정 후만 진행, 결정 호출은 작중 필요 사건/작업 경계에서 수행. 계산시간 자체는 작중 시간에 가산하지 않고 정보 확인·실제 행동은 별도 작중 비용. 권위 엔진만 실제 물자·소유·동의·시간·작업 결과를 변경한다. NPC는 자기 관측/기억과 가치·필요·관계·약속으로 후보 생성; 숨은 장애/재고를 입력으로 제공하지 않는다. 목표/의도/실행 단계/관측 구분. 페르소나는 가상 개인 우선순위 후보이지 실제 인구집단·고정 선악 자동 판정이 아니다.

| 방식 | 첫 범위 H |
|---|---|
| Rule/FSM | 비교 기준, 작업 생명주기·명시적 불가 조건 |
| Utility AI | 유한 행동/목표의 필요·가치·관측·비용 평가 |
| BDI 개념/의도 유지 | 이전 의도와 변경 이유, 근소한 차이에서 과도한 전환 억제; 긴급/불가 시 해제 |
| 제한 GOAP | 필요한 다단계 목표에만 깊이/노드 예산; 계획은 믿음 기반 가설 |
| Behavior Tree | 공통 작업 실행/실패/중단 분기 후보. 이번 실행 아님 |
| LLM | 선택적 대화 표현·허용 후보 제안 연구; 필수 아님. 검증 전 권위 상태 접근·변경 금지 |

## 3. 실행 실험
[독립 연구 코드](../experiments/u103-npc-policy-run-binding-lab.mjs) · [결과](../experiments/u103-npc-policy-run-binding-results.json). 고정 우선순위, Utility, 의도 유지 마진을 같은 작성 입력으로 비교. score = sum(benefit × need × value)에 보고 신뢰 가중(정수 백분율), 명시 약속 보너스, 시간 비용 적용. 점수·유지마진5는 합성값이며 실제 심리/밸런스 아님. 알려진 능력/재료·후보 조건·긴급 우선 별도. 동점 ID 순, 현재 의도 무효/긴급하면 마진보다 우선 해제. 계획 탐색은 알려진 Boolean 전제·효과의 비용 오름차순 탐색, 확장/깊이 한도. 실제 실행과 완전히 연결된 GOAP 엔진은 아니며 계획 효과는 믿음상 예측.

같은 필요/관측에서 물 우선/돌봄 우선/연락 우선의 Utility 결과: seekWater, share, seekContact; 고정 규칙 결과: seekWater, seekWater, seekWater. 작성 값 작동 대조이지 사람 행동 타당성 평가 아님. 8개 선택 입력에서 Utility 전환 7, 의도 유지 0. 초기 실험의 입력은 양쪽 점수가 역전되지 않아 비교 실패했고, 역전하되 차이가 작은 작성 입력으로 교정했다. 최종 사례는 명시 마진 효과의 반례/동작 검사이며 실제 분포·우월성 검증 아님. 숨은 시설 상태는 같은 결정 후 실제 시도에서만 갈라지고 실패 비용/관측 반영. 동일 근거 반복 확인 억제, 새 근거 허용. 수락/거절 및 실제 이전량 분리. 관계 신뢰 변화·다중 동시행동은 U100 계약과 통합 필요.

- 01_run_fixed_after_gps_and_map_update: pass
- 02_restore_rejects_different_manifest: pass
- 03_no_rebind_during_active_run: pass
- 04_new_run_after_success_or_gameover: pass
- 05_same_belief_different_values: pass
- 06_same_values_different_beliefs: pass
- 07_hidden_state_not_decision_input: pass
- 08_known_constraint_and_urgent_override: pass
- 09_oscillation_comparison: pass
- 10_no_repeat_without_new_evidence: pass
- 11_refusal_and_conservation: pass
- 12_deterministic_tie_and_restore: pass
- 13_bounded_plan_multistep: pass
- 14_bounded_plan_budget_and_unknown_route: pass
- 15_plan_alternative_and_failed_execution: pass

15/15 명명 검사 통과. 회차 지역 4, NPC/계획 11. 첫 실행에서 입력 역전 부족 및 계획 결과 status를 검사 상태와 혼용한 집계 결함을 발견해 수정했다. 같은 함수 본문을 격리 JS에서 실행; 별도 node CLI/CI, 제품 회귀, Yuka/BT/LLM 실제 실행·성능/사람 검증 없음. 기존 제품·DB·카탈로그·시나리오 원본 미변경. 연구용 map fixture 3장소는 실제 경계 확정 아님.

## 4. 다음
T04 완료 처리하지 않는다. 개인별 기억/보고 원천·시간/모순/정정, 가치·필요·유대와 의도 변경/다중 NPC 경쟁, U100/U102 작중 시간 계약을 좁은 합성 사례로 연결. T05 고정 회차 생성/지도 권리와 초기 재고는 별도. 전체 기술/CAT/R00 미완료, 제품 재개 없음.
