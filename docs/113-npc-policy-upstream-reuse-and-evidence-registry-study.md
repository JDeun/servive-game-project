# U131 — 오픈소스 재사용 우선·V3 개인 증거/NPC 정책과 실제 U130 연결

2026-12-02 KST. 기준 Draft PR #18 `5bcae10477c26b5fcc83ca5c8034b605320c862d`. 사용자 질문: 기존 오픈소스 엔진 조사와 현재 엔진 연구가 별개인가. 연구62/85/86/87/102/104/112 직접 대조. U130 이후 독립 mock을 전부 다시 만들지 않고 실제 기존 연구 코드와 upstream을 재사용하는 우선 원칙 H를 적용한다. 제품 기술 채택/개발 재개 결정은 아니다. 싱글플레이 턴제, D24/D25/D26/U87/U21, #15 T01~10/#17 CAT00/#2 R00 미완료 유지.

## 1. Make vs reuse 후보 장부

| 대상 | 이전 근거 | 이번 판단 H |
|---|---|---|
| 권위 세계/자산/행동 규칙 | U126~130, CDDA/Concordia 참고 | 자체 도메인 규칙 필요. 렌더러/AI가 실제 상태 직접 변경 금지. 기존 Core의 전환/회귀 유지 |
| Yuka (MIT) | U105 원본 5 모듈 Node 특성 검사 | 목표 중재 실제 비교. 단순 argmax보다 효용 확인 전 제품 의존성 채택하지 않음 |
| Ensemble (BSD-4-Clause) | U105 Volition+shim의 참조 변이, 키 충돌, dense pair, 예외 | 기존 직접 통합 보류, 희소 방향 관계 및 개인 증거는 자체 도메인. 전체 라이브러리 일반화 아님 |
| Mistreevous (MIT) | 연구62 고정 소스/README | 장기 과제/BT 필요가 확인될 때 실제 adapter spike; Yuka와 중복 상태 머신 금지 |
| tinyqueue (ISC) | 연구62, U101 배열/heap 비교 | 실제 upstream 큐 대조 우선; 안정 순서·취소/저장 계약은 자체 |
| ngraph.path (MIT) | 연구62/88 | 실제 관측 그래프 경로 대조 우선; 권위 지리/조건·캐시/시간 별도 |
| Miniplex (MIT) | 연구62 | ECS 조회 실측 후 판단; 현재 단일 정본·저장/트랜잭션은 대체하지 않음 |
| SimPy/Mesa | 기존 연구62 | Python 이산사건/ABM 연구 기준·민감도, 제품 런타임 자동 도입 아님 |
| CDDA/Concordia/Little City | 기존 연구62/88 | 구조/데이터/지도 참고, 포크·이식/라이선스·자산 범위 비용 별도 |
| 렌더러/지도/저장/LLM | 기존 연구88~92/98~100 | 제품 선택 전 별도 어댑터 및 권리·배포/기기 검증 |

기존 조사에서 확인한 판본·라이선스의 범위이며 이번 모든 후보 최신판 재조사/전체 패키지 실행 아님. 오픈소스를 무조건 설치하지 않고 동일 요구를 만족하면 직접 구현보다 재사용을 우선 평가한다. 기준 모델은 검증 oracle이지 별개 제품 엔진이 아니다.

## 2. 실제 재사용 경계 및 검증

[U130 원본](../experiments/u130-integrated-action-registry-lab.mjs) blob d4d4239f7220bb18b3183730750b95233fc893ef. [Yuka 고정판](https://github.com/Mugen87/yuka/tree/10591304811222d6856020d5de129b39ef43b58d) 원본 Logger/Goal/CompositeGoal/GoalEvaluator/Think + LICENSE의 GitHub blob metadata를 U105 pin 6/6과 대조. 격리 JS에서 import/export 줄만 제거하여 원본 함수 본문과 U130 함수 본문을 실행했다. 로컬 바이트 SHA는 이번 격리 실행에서 별도 계산하지 않았고 재현 스크립트는 U130과 upstream 6개 파일의 Git blob SHA-1을 검사한다. 실제 Node CLI/npm 전체 설치/ESM package build/제품/성능 미실행. 외부 원본 복제/의존성 추가 없음. Function 로딩은 고정 신뢰된 연구 소스 한정, 제품 로더/보안 sandbox 아님.

[실험 코드](../experiments/u131-npc-policy-upstream-reuse-lab.mjs) · [결과](../experiments/u131-npc-policy-upstream-reuse-results.json). U130 원본 44/44 재실행, 동일 코드에 좁은 증거/need/자기 job args/실패 시각 및 trusted receipt를 추가하는 연구 패치 후 기존 44/44 재실행. U131은 새 독립 엔진이 아니라 U130의 실제 registry/transact/tick/restore를 호출한다. Yuka Think.arbitrate/GoalEvaluator 실제 원본으로 점수 중재만 수행. 프로젝트의 후보 생성·점수·동점 정렬/정규화·의도 유지/중단·공개 명령 검수·실제 결과/시간은 자체. 동일 기준 JS argmax와 비교. 본 스크립트는 기존 소스를 읽고 정확한 anchor만 치환하며 원본을 수정하지 않는다.

- 개인별 수신 보고(origin/issued/received/claim/정정 참조). 같은 origin의 동일 재수신은 추가 근거/공개 revision을 만들지 않는다. 상충 origin은 불확실, 명시 정정은 해당 수신자만, 실제 관측보다 이전/같은 시각의 보고는 현재 가변 판단에서 제외하되 기록 유지. 보고 신뢰/진위, 전언 왜곡·일반 증거 스키마·시간 구간/동시시각 인과는 미완료. 이 단순 모델은 동일 병 내용물 claim만 지원.
- NPC는 자기 view만 이용. drink/inspect/salvage의 후보를 작성, 수치 임의 H. 사전 숨은 소유/잠금은 후보에 입력 안 함. 실제 실패를 해당 시도의 실패로만 취급, 숨은 원인 확정 금지. pause는 abandon, 같은 실패 시각 이전 증거의 동일 행동 반복 억제 및 제한 조사/대체; 새 증거로 재시도 가능. 비긴급 진행 유지, 임계 thirst>=9 및 가용 보고 시 salvage를 중단하는 작성 비교 정책. 실제 자원 소비는 U130 엔진.
- policy는 별도 명시 호출로 typed proposal을 생성하고 actor의 현재 viewRev/now로 U130에 제출. 자동 scheduler 통합/새로운 시계/실제 이동·욕구 생리·동의/관계/LLM/전체 Yuka Goal lifecycle은 아님. policy state는 별도 권위 저장소에 쓰지 않고 기존 actor/job/history에서 도출; 명령 journal replay로 세계를 복원하며 재결정 trace는 독립 비교.

**U131 24/24** 명명 검사 통과. U130 원본/확장 각 44개 회귀 및 54 arbitration 비교, 12 복원 경계는 범위를 구별하고 새로운 제품 시험으로 합산하지 않음. Yuka arbitration 호출 77회(실제 코드 경로 계수). 기준 JS와 원본 Yuka의 동일 후보 점수/선택 및 전체 좁은 세계 trace 일치. 이는 점수 선택 기능에 대한 일치이며 Yuka의 필요성/우월성/전체 엔진 적합성 아님.

| 검사 | 범위 |
|---|---|
| N01~03 | 실제 U130 회귀, 실제 Yuka의 점수/동점·빈 후보 |
| N04~11 | 개인 보고·숨은 소유·정정·직접 관측·중복/상충 |
| N12~18 | 실제 경쟁·실패 후 제한 재계획·새 근거·개인 욕구·진행 유지/우선 변경·종료 |
| N19~24 | projection 불변, reference/Yuka trace, replay/변조·trusted 명령 주입·정보와 물자 분리 |

재현: 고정 Yuka checkout 및 `node experiments/u131-npc-policy-upstream-reuse-lab.mjs /path/to/yuka`. 본 기록은 격리 JS 실행이며 Node CLI/CI 미실행.

## 3. 선택 및 후속

Yuka는 실제 동작이 우리 후보 점수의 단순 argmax와 일치했다. 이번 범위에서는 제품 의존성 추가를 정당화할 새 이점이 입증되지 않았다. 복합 목표/실행 수명주기에서 실제 재사용 코드량·직렬화/성능을 다시 비교할 조건부 후보로 유지. 이후는 새 mock 전수 복제보다 실제 upstream tinyqueue/경로 검색과 현재 코드의 접점, V4 조건부 방송/공유 자원과 기존 U130 단일 상태 전이의 연결을 우선한다. 사용자가 원한 직접 1:1 LLM 대화에만 LLM을 제한하는 H 유지. 제품 언어/엔진 선택·라이선스 전체 검수 및 실제 설치/성능/사용자 시험은 별도. CAT31/1119, T01~10/CAT/R00, D24/D25/D26/U87/U21 그대로.
