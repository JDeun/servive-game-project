# U130 — V2 공통 행동 레지스트리·권위 상태 전이 통합 연구

2026-12-02 KST. 기준 Draft PR #18 `41c0dc0c3c57392c3c8eca7b47ce62de7f5b85c2` (U129). 연구102 U121, 연구104 U122, 연구108 U126, 연구109 U127, 연구110 U128, 연구111 U129를 직접 대조했다. 연구102의 최초 오기 경로는 404였으나 실제 경로 [연구102](102-observation-authority-and-actor-revision-study.md)를 확인·판독했다. #15 T01~04/T06/T10, #17 CAT00, #2 R00. D24/D25/D26/U87/U21 유지. 기존 제품/DB/시험/의존성 변경 없음.

## 1. 통합 계약 H

U127~129의 별개 실험 저장소를 병렬 정본으로 채택하지 않는다. U126의 단일 commit/replay 원칙 및 U121/U122의 개인 관측 경계를 같은 독립 fixture에 재작성한다. 실제 선행 모듈 import 또는 실제 Core adapter 변경 아님.

| 계층 | 입력·출력·책임 |
|---|---|
| ActionRegistry | action ID, 허용 argument keys, 참조/예약 범위, 순서화된 stage operator IDs. 사용자 정의 effect 코드/임의 상태 patch 금지 |
| PublicProjection | actor별 관측/학습/known refs/자신의 작업 이력·viewRev·now. hidden owner/잠금/원천/내부 world rev 미노출 |
| Admission | actor/request ID, 공개 revision/time, 정확한 스키마·known refs·자기 작업 확인. 실제 가능/권한/예약은 접수 시 공개하지 않음 |
| Scheduler | actor별 1작업, 접수→queued(원격 잠금 없음)→실제 시도 시 현재 검사/예약→단계 적용. 안정 seq, 명시 tick만 시간 진행 |
| Stage operators | 현재 접근/권한·소유·실제 관계·용량/도구·원천·관련 경로 revision 검수. 허용된 공통 동작만 draft에 적용 |
| TransactionCoordinator | 외부 명령과 내부 trusted 사건을 분리. copy→execute→validate→publish, 실제 게임 단계 실패와 인프라 실패 구별, 내부 CAS/actor request idempotence |
| Repository / persistence | 고정 initial manifest, 단일 자산/토큰/작업/개인 관측·요청 기록, JSON snapshot과 journal replay 비교 |

registry에서 표현하는 것은 구체 작업의 단계/입력 계약이지 물건의 재질/이름만으로 전용 가능성을 생성하는 규칙이 아니다. 사용자 텍스트나 LLM은 registry action/참조를 제안할 수 있지만 권위 효과를 직접 지정할 수 없다. 이번 연구의 13 action/14 operator는 제한된 fixture에 대한 작성값, 12개 CAT 행동축과 동일한 분류나 제품 UI 버튼 수가 아니다.

## 2. 교차 실행 P/V

[실험 코드](../experiments/u130-integrated-action-registry-lab.mjs) · [결과](../experiments/u130-integrated-action-registry-results.json). 2인·9개 초기 자산·12 material token 및 별도 내용물2, 2개 장소(16/7 합성 슬롯). 13개 action, 14개 stage operator. 읽기/조사, 포함 이동/인출·결합 해제/재결합, 실제 내용물 소비, 전용/해제, 분해/수리, 파괴/잔류 이동을 단일 상태에서 실행한다. 수리 입력은 fixture 직물 조각 1토큰만 허용. 실제 작업법/시간/수율/장비 물성·의료/전지/구조물 절차는 미포함.

원천 보존: 초기 각 token은 정확히 한 실제 개체 held 또는 특정 repair job의 wip 또는 종결 spent/lost. lost는 회수 예산에서 제외, 물질 소멸 주장 아님. 실제 원형/fragment/잔류/소진 tombstone과 같은 ID의 빈 병을 보존. 분해 출력의 role은 독립 프로필에 따르며 원형의 기능을 상속하지 않음. 수리 완료는 해당 손상만 변경, 젖음은 유지. 파괴만으로 잔류 위치가 자동 제거되지 않음.

현장 잠금과 변경 검수: queued 때는 잠금 없음. 시작 단계에서 대상/원천·상위 관계와 기존 잠금 확인. running/paused 중 실제 예약이 있는 경우 유지하며 abandon 시 해제. 각 성공 단계에서 관련 revision signature 갱신; 외부 변경은 보수적으로 pause. 작업자가 asleep/grant 없음/현장 부재이면 단계 실행하지 않음. 예상 가능한 작중 조건(RuleFailure)에 의해 실패한 단계는 draft 폐기하되 tick·이전 단계·다른 성공 작업은 유지. 예기치 않은 실행 오류나 불변식 검수 실패는 전체 미확정 tick의 publish를 중지한다. 이미 앞선 tick에서 확정한 결과는 유지한다. 실패 이유를 공개 데이터에 직접 노출하지 않으며 이 모델은 일반적인 공개 실패 분류/추가 관측 UX가 미구현이다.

동일 actor/request ID와 canonicalized JSON 내용은 기록된 ack 재반환, 내용 충돌은 거절. 공개 now/viewRev와 내부 expectedRevision은 별도. U121은 진행/최종 상태 재반환 및 거절 장부도 다룬 반면 여기서는 최초 접수 ack만 재반환하고 현재 상태는 view에서 확인하며 접수 전 거절은 commit하지 않는다. 이 차이는 통합 제품 정책 미확정이다. snapshot 복원은 동일 코드와 고정 fixture에서 fresh부터 journal을 재생, 결과와 snapshot 일치 확인. 내부 trusted 환경 사건도 journal에 포함. fault injection은 in-memory publish 전 두 지점 및 stage/검수 오류 네 변형, 디스크 내구성 검증 아님.

초기 **40/40** 명명 검사 통과. 후속 검토에서 tick의 모든 예외를 작업 pause로 처리하는 문제가 발견됐다. A41~43을 초기 소스에 추가해 실제 재실행한 결과 **40/43**, 추가 3개 실패. 예상 가능한 작중 조건을 RuleFailure로 분리하고 나머지 예외/불변식 오류를 transaction까지 전파하도록 수정하여 43/43 통과. 추가 WIP 반례 A44에서 배정 단계가 정상 반환하되 실제 WIP가 없으면 43/44 실패를 확인했다. 실행 후 필수 WIP 수량 불변식 검수, 중복 출력 ID·원천 재질·완료 WIP 내부 오류 분류 보강 후 최종 **44/44** 통과. 내부 14 JSON/replay 경계, 16 조건 조합, 6 fault 변형(총수 별도 합산 안 함). 저장된 함수와 동일 본문을 격리 JS에서 실행했다. 별도 Node CLI/CI는 미실행. 재현 후보 `node experiments/u130-integrated-action-registry-lab.mjs`.

| 검사 | 검증 범위 |
|---|---|
| A01~09 | 고정 스키마, 개인별 조사, 중첩/결합·동일 용기 및 경쟁 |
| A10~20 | 원형 역할, 개인 지식, 실제 회수→수리 WIP/손상만 변경·포기·재료 guard·잔류 |
| A21~26 | 중단/재개, 숨은 owner·예약/원격 admission·수면·대상 revision |
| A27~33 | 사본 view, stale/actor ID/canonical retry·내부 CAS·fault rollback vs 작중 실패·종료 |
| A34~40 | 교차 replay, 변조, 16 조합, 부모/자식 이동 경쟁, trusted 명령 주입 거부, fragment의 원래 기능 상속 금지 |
| A41~44 | 예기치 않은 stage 오류 및 검수 실패의 전체 tick rollback, 이전 확정 부분 결과 보존, 실제 WIP 누락의 검수 거부 |

대표 인과: cloth 분해 단계에서 실제 원천 token을 새 fragment로 이전. 그 fragment를 jacket repair가 사용하면 token은 같은 root에서 WIP로 이동, 입력 fragment 소진. 재개 시 재차 배정하지 않고 WIP를 실제 소비한 뒤 jacket 손상만 회복한다. N은 P의 조사에서 얻은 note ID나 학습한 책 내용을 자동 획득하지 않는다. hidden owner/예약이 달라도 동일 공개 조건의 명령 접수는 동일하며 실제 시도에서만 차이가 난다.

## 3. 한계 및 후속

- 실제 U126/Core 및 U127~129 모듈을 import/통합하거나 이전 검사를 모두 동일 모델로 포팅한 것이 아니다. 가상 actor 직접 권위 접근/소유자 shared, 작은 공간/정수 슬롯, 단순 1tick stage·보수적 잠금, 단일 역할·repair recipe·고정 순서의 연구 정책. 실제 지리/이동 시간·질량/격자·동의/사회적 무단 행동·일반 관측 증거·기능별 임시 만료/부품 교체의 전수 포팅 미완료. 작업자에게 알려진 과거 관측은 자동 최신화하지 않으며 실제 인지/시야를 재현하지 않는다.
- 공개 명령 형식과 단일 writer 연구 wrapper의 제한적 검증. 인증/신뢰 경계 자체를 제품에서 강제한 것은 아님. trusted API 접근 차단/완전한 입력 스키마·IPC 부채널·journal 인증/rollback·크래시 복구/성능 미검증. 실제 실패 후 pause의 관측 메시지·실제 실패 원인의 내부 상세 장부, 거절 요청의 기록/최종 응답 재전송, 잠금 해제/양도·공정성 정책은 제품 선택. 작업자의 현장 접근만 검사하는 추상 목적지 배치로 실제 운반 시간/경로는 별도다. 시간/도구/가상 수치 및 플레이테스트는 미확정.
- CAT31/1,119 원본 판정, 신규 정의0·DB 변경0. T01~10/CAT/R00 미완료; #16 종료/R8/12 이력. V2의 대표 공통 실행 계약 확보이지 V2 제품 전환 gate 충족 아님.
- U131 권고 H: V3 개인별 관측·증거 갱신과 NPC 의도/재계획을 공통 action registry에 연결해 동일 행동의 관측/권리/경쟁 및 실제 실패 후 정책 변화를 검증. 이어서 V4 조건부 통신/공유 에너지. 기존 U122의 이미 검증된 방송 mock을 단순 반복하지 말고 실제 registry 행동 및 유한 자산/단일 commit/replay와의 교차 조건에 집중. 제품 개발 동결 유지.
