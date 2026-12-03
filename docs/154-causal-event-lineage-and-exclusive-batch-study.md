# U167 — P1-C2 사건 인과 이력·배타 상태 batch 및 복원 계약

2026-12-03 KST · 기준 main `8883a3130867ccf09b48ea9cfa1340a72d0638cf` · [U166 통합153](153-integrated-macro-world-research-harness-study.md) 후속. R5 부분·R6 미완료. D27/U160 및 D18/D24/D25/D26/U21 유지. 실제 시설/전력망/공공서비스 의존 구조, 군사 사건·피해 모델, 실제 장소와 작전의 정보는 사용하지 않는다. 오직 가상의 게임 기능/토큰 상태와 일반 권위 전이의 일관성 시험이다.

## 1. 기존 실행기를 직접 확장

기준 U166 [코드](../experiments/u166-integrated-macro-world-study.mjs) blob `bc28277bdba8adad3f252029e0f2bbf2467ea211`의 실제 함수 본문을 읽어 12개 위치에서 변경한 별도 연구판을 작성했다. U166 원본과 결과 파일은 보존한다. 고정 역사/51종 정의/생성 정책의 동일 3개 pin, 기존 환경 생성 및 시간/지원/복구 테스트를 유지. [U167 코드](../experiments/u167-causal-and-exclusive-world-study.mjs)는 변경된 함수 자체를 저장하며 native에서 eval을 요구하지 않는다. 이번 연결 도구 실행은 검증된 기준 함수의 수정본을 격리 JS에서 실제 실행했다. 별도 Node CLI/CI·제품 import/실기기는 미실행.

U166의 공백: 사건 ID별 receipt는 있지만 동일 인과 효과가 다른 사건 ID로 도착하는 경우 별도 검사 없음. runTo에서 복원 뒤 전달된 미래 manifest가 같은지 검증하지 않음. 동시 배타 상태를 pre-batch에서 해결하지 않음. 이번에는 이 세 계약을 구현한다.

## 2. 원인과 효과를 분리

원인 ID·명시 graph·영역/대상과 효과 종류를 구별. 완전히 가상의 기능 노드 fn-A~E, 다이아몬드 형태의 연결 A→B/C→D 및 독립 E를 사용한다. 실제 인프라의 종류·구조·영향/전파를 나타내지 않는다. DAG 검수에서 순환/미정 노드 거부. root별 방문/부모 관계를 보존하고, 동일 root/효과/대상은 한 번만 기록. 복수 root가 같은 가상 기능을 제한하는 경우 독립 blocker로 유지. root 종료는 해당 제한만 해제하고, 실제로 소진된 토큰을 복원하지 않는다.

별도의 승인된 가상 품질 손실 요청을 처리할 때 semantic identity = (root, effect kind, target); payload fingerprint 일치 재생, 충돌은 거부. 동일 원인에서 두 경로가 같은 효과를 제안해도 실제 자원은 한 번 차감. 서로 다른 root의 독립 효과는 유한 장부 범위에서 별개. root 종료 이후에도 이미 적용된 semantic receipt의 동일 재생은 무효과, 새 원인으로 root ID 재사용 금지. 실제 결과의 세분화/부분 효과는 향후 identity에 명시 effect occurrence/단계가 필요하며 이 모델은 root당 대상 손실 하나로 제한한다. 분기 추적과 실제 물리량은 별개다.

## 3. 동시 배타 상태

가상 행정 상태 영역 Z1/Z2에서 ordinary/restricted 두 값만 사용. 동일 시각·단계의 후보는 같은 snapshot에서 권한 manifest/target revision/값을 검수. 같은 범위의 서로 다른 유효 제안은 모두 거부하고 이전 값을 유지한다. 같은 값의 유효 제안은 하나만 적용해 revision을 한 번 증가시키고 나머지 receipt를 동등 제안으로 기록. 별개 영역은 독립 확정. 오래된 revision 제안은 유효 제안과 충돌 후보로 묶지 않는다. 이 정책은 게임의 보수적 초기 resolver 후보로 실제 정치/군사 통제와 무관하며, 실제 업무 우선순위나 NPC 공정성을 결정하지 않는다. 이후 명시 권위/우선순위가 있는 경우 별도 검수 필요.

## 4. manifest 복원 및 범위

정렬된 전체 fixture manifest의 canonical JSON을 최초 진행 시 snapshot에 고정. 동일 내용의 열거 순서 변경은 허용, 다른 이벤트·내용·중복 ID·잘못된 작중 시각은 거부. 기존 고정 anchor→종료→일반 전이→배타 batch 순서 유지. 정적 일정의 재현을 위한 계약이며 동적 권위 사건 enqueue·작업 중 저장·신뢰하지 않는 save 서명/변조 방어는 아님. canonical JSON 전체를 저장하므로 규모/메모리 비용은 미측정; 실제 구현에서는 버전된 digest와 정본 pending/journal을 검토한다. 기존 복구 예약 revision/유한 예산·지원 원천 검증 재실행. 신규 2개 typed 정의(PHY.stock_quality_loss/GOV.local_control_change)를 제한적으로 연결했고, 기존 SVC.power_interruption에 가상의 기능 root/episode 처리 경로를 추가. 15/51 지원, 36개 미지원. 19개 효과 계약 전부의 실행은 아니다.

## 5. 실행 결과

[결과](../experiments/u167-causal-and-exclusive-world-results.json) · 52/52 명명 검증 통과. 기존 U166 128계획/30단언을 수정본에서 재실행하고 신규 인과/배타/manifest 검증을 추가. C2 fixture 32 seed × 2 합성 프로필 = 64개 비교에서 역순 열거·복원·정본/유한 장부를 대조했다. 합성 환경/지원 원천은 U166과 동일, 실제 빈도/피해량 아님.
- 다이아몬드 root r1의 제약 4개, 공통 노드 D의 부모 2개·동일 root blocker 1개. 독립 E 변화 없음.
- 토큰 초기 5, 동일 root 두 제안 2를 한 번 차감, 다른 root 1 차감, 최종 usable 2/lost 3. 같은 키의 다른 양/미확인 root/종료 후 root 재사용 거부, 종료/동일 재생 후에도 손실 보존.
- Z1 상충 후보 모두 거부, Z2 독립 제안 수용, 다음 동등 제안 1회 적용, 이후 stale 제안과 valid 제안 분리. 입력 순서에 무관한 결과.
- 저장 이후 변경 manifest·중복 ID 거절, 동일 manifest 역순·시간 분할/복원 일치.

| 기준 | 변경 판정 |
|---|---|
| M06 공통 원인/연쇄 | limited_pass (가상 DAG/semantic receipt/유한 토큰) |
| M14 배타 상태 | limited_pass (동시 유효 제안 snapshot 검수) |
| M03 단발/반복 | partial 유지 |
| M08 지역·계절 영향 | partial 유지 |
| M13 개인 정보 | not_run 유지 |

기존 9개 제한 통과의 회귀를 재실행했다. 전체 14개 기준은 제한 통과 11, 부분 2, 미실행 1이며 제품 완전 검증이 아니다. 실제 물리/의료/군사 영향, 동적 조건/지연/피드백, 다종 공유 자원·일반 권위 발생 장부, 동시 다른 효과의 공정성, 원인/물자 세분화, 상태 저장 내구성, 기후/게임 계수/실제 사람/성능/CLI/CI는 미검증.

## 6. 다음과 종료 상태

[P1 종료 장부 v0.3](research-data/p1-research-closure-register-v0.3-2026-12-03.json) R5 부분/R6 미완료. 다음 C3는 개인별 발행·송신·수신·정정, 관측으로부터 Reigns식 상황 카드 후보, hidden-state paired regression 및 M13. C4에서 단발 제약·다회차·지역 계절 입력과 실행 범위, C5 결함/미지원 범위 보완, C6 종료 감사. 56일 역사 후보/정본 승인·카탈로그 미지원 범위·실제 지역 환경 입력·native 재현·사용성/권리/제품 gates는 남는다. 신규 브랜치/PR/이슈 없음. 제품 코드와 기존 연구 원본 유지.
