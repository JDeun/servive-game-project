# U129 — V2 물품 전용·유한 재료 회수·잔류와 공간 정리

2026-12-02 KST. 기준 Draft PR #18 `ec705f7ae05520b5d781aa66ed1ae6cf2901355b` (U128). 연구75 U94, 연구76 U95, 연구78 U97, 연구80 U99, 연구108 U126, 연구109 U127, 연구110 U128을 재사용한다. #15 T01~03/T04/T06/T10, #17 CAT00, #2 R00. D24 생산 제외·D25 기능 추상화·D26 회차 지역 고정·U87/U21 제품 개발 동결 유지. 모든 수치/단위와 시간은 H/P 합성 작성값이며 현실 절차·수율·효율이나 제품 채택 수치가 아니다.

## 근거 F 및 비교

- [The Long Dark Vigilant Trespass](https://www.thelongdark.com/time-capsule/vigilant-trespass/)의 역사적 v.364 release note는 미완독 연구서의 소모 경고를 명시한다. 읽은 개인의 지식·매체의 이후 손실을 구별하는 기존 U94를 재사용한다.
- [Hinterland Part Six 개발자 설명](https://hinterlandforums.com/forums/topic/45737-part-six-setting-expectations-around-safehouse-customization-spoilers/?comment=285407&do=findComment)은 자원 회수 목적 Break Down과 빠른 Destroy 및 내용물 있는 수납장의 제거 제한을 구별한다. [v2.36 수정 기록](https://hinterlandforums.com/forums/topic/46198-the-long-dark-updated-to-v-236/)도 실제 동작과 UX 차이가 발생할 수 있음을 보인다. 출시 당시 설명/패치이며 최신 빌드 직접 검증 아님.
- 기존 연구78의 [CDDA 고정 JSON 문서](https://github.com/CleverRaven/Cataclysm-DDA/blob/27939e29b8b4ddc081490d9f51de59a459c88df6/doc/JSON/JSON_INFO.md)와 연구80의 제작 입력/재질·회수 예산 근거를 재사용한다. 이번에 CDDA를 새로 실행하거나 소스·레시피를 도입하지 않는다. 참고작과 달리 우리 H는 파괴 후에도 명시된 잔류의 위치를 유지한다.

## 공통 행동 H

| 행동 | 권위 효과 | 원래 기능/공간 |
|---|---|---|
| repurpose | 동일 개체의 제한 역할 할당 | 같은 ID·수량 유지, 역할 양립 조건 별도 |
| release | 역할 해제, 실제 남은 원천 보존 | 이미 소모한 부분 환불 아님 |
| consume_input | 명시 가용 원천 종결 소비 | 물리 매체와 개인별 얻은 지식 분리 |
| salvage | 실제 원천의 부분을 독립 출력에 이전 | 첫 불가역 변화부터 원형 기능 상실 가능 |
| destroy_clear | 원형을 잔류 상태로 전환, 해당 원천 회수 불가 | 회수품 없음, 위치/점유 남음 |
| relocate / clear_space | 실제 위치 변경, 목적지 용량 검수 | 통행·운반·수면 등 목적별 적합성 재계산 |
| pause/resume/abandon | 완료 단계와 기존 출력 유지, 다음 단계 재검수 | 재개가 원천을 복제하거나 이전 완료를 취소하지 않음 |

공통 action template는 대상/역할·재질/형태·기능·필요한 실제 관계·현재 조건·작업 단계와 비용·단계별 출력/위치 및 권리/관측의 계약을 갖는다. 이름이나 material 태그만으로 모든 작업을 허용하지 않는다. 정의·개체·실제 material token·추상 기능·잔류물을 별도 취급한다. 원천별 token은 오직 하나의 보유 개체에 귀속되거나 종결 spent/lost 상태다. lost는 회수 예산에서 제외된다는 뜻이며 물질 소멸이 아니다. 원천 없이 출력 금지. 실제 구성품 해제는 U127 동일 ID 처리로 위임한다. 부분 분해는 원형을 partial로 표시하고 이전 완료한 출력은 별도 실제 개체로 유지한다. 다른 역할과 동시 사용의 범위는 보수적 실험 정책(한 역할/대상 작업)이며 일반 동시 가능성의 결론 아님.

## 독립 실행 V/P

[코드](../experiments/u129-repurposing-salvage-space-lab.mjs) · [실행 결과](../experiments/u129-repurposing-salvage-space-results.json). 2인 P/Q, 고정 자산 6개(책·상자·직물·상자 안의 기록물·재질 미확인·추상 범주), 종이/직물 14개 합성 원천 토큰, room14/yard6의 추상 공간. 동일 salvage 함수가 종이/직물을 처리한다. 작업당 현재 조건(작업자 접근·도구·실제 남은 원천·내용물·목적지·revision)을 재검수한다. 1tick에서 active 작업은 생성 순서로 단계 실행, 각 단계 사본 검사 후 채택, 실패는 pause. 입력/열람이 별도 wall-clock 진행을 유발하지 않음. pause 보유와 고정 순서는 실험 정책이지 공정성 판정이 아니다. 실제 제품/U126/U127/U128 코드 import, DB·디스크 저장, 관측 admission 또는 LLM 통합 아님.

최초 36/36 명명 검사 통과. 후속 검토에서 2-token 조각을 그대로 새 ID에 옮긴 A28을 실제 부분 분할이라고 명명한 오류와 원래 물품의 역할 프로필을 조각이 상속하는 제약, 과다 요청이 소진된 원천을 paused 예약하는 제약을 발견했다. 1~2-token 단계 입력·재질별 별도 fragment 프로필·exhausted 종료를 추가하고 A23/A28을 수정, A37~38을 추가하여 최종 **38/38** 명명 검사 통과(내부 13 JSON/replay 경계 및 16 조합은 별도 총수로 더하지 않음). 코드와 동일 함수 본문을 격리 JavaScript에서 실행했다. 재현 후보: `node experiments/u129-repurposing-salvage-space-lab.mjs`. 별도 Node CLI/CI는 실행하지 않았다.

| 검사 | 결과 범위 |
|---|---|
| A01~07 | 동일 자산 역할·해제, 제한된 역할, 읽은 개인의 지식과 원형 기능 |
| A08~14 | 같은 분해 엔진, 실제 원천 및 내용물·중첩 이동, 미확인/추상 물품 거부 |
| A15~23 | 준비 취소, 단계별 출력, 도구/접근/목적지 제약, 경쟁, 포기/재개 및 과다 요청 |
| A24~28 | 파괴와 잔류·실제 공간 점유 및 재료 부분 계보 |
| A29~38 | 동일 요청, JSON replay, 원천/지식 변조·종결·조건 조합·paused 예약 |

대표 반례: 상자(슬롯4)는 파괴 이후에도 같은 ID의 잔류(슬롯2)를 남긴다. 초기 room 가용3은 통행 조건2를 만족하지만 수면 조건6은 못 만족한다. 상자 내용물 인출·파괴 뒤 가용5로 여전히 수면 불가이며 실제 잔류 이동 뒤 가용7에서 수면 가능. 목적지에 자리가 없으면 이전 실패한다. 책4 토큰 중 첫 단계에서2를 출력하고 중단한 뒤 재개하면 남은2만 출력한다. 이전 출력은 유지되고 읽은 P의 지식은 소모 이후 남지만 Q에 자동 지급되지 않는다. 출력은 동일 material/root token을 이전하므로 부분 분할을 반복해도 유한 예산을 늘리지 않는다.

## CAT 연계와 범위

기준 action-unresolved-register의 31규칙/1,119칸 그대로 유지. 대표 하위 근거 연결: `rule.96d08f24865e107571093622` repurpose, `rule.fe3b5c677e87f817ef7c108c` consume_input, `rule.9ba541750e2e0c5cbe1426a3` salvage, `rule.007ca85bfdc99244c74e0de5` 용기 재질 guard, `rule.2fae347e3d0b05ca6c937607` 부분 재료, `rule.ac1401e970c11df9cbeea490` 역할 해제(부분 근거만), `rule.771c4a34d4f4cc5311a4c34e` destroy_clear. 새 정의·DB/기존 판정 변경0. 전지·의약품 성분·규제 장비·전체 구조물의 실제 해체 및 개조는 본 연구 아님. 미확인·추상 물품에서 새 출력 없음. 단순 슬롯/재질·계획된 1~2-token 출력은 실제 물성/질량/연속 면적/수율을 검증하지 않는다.

## 한계 및 다음

- 실험은 일부 일반 행동을 같은 작은 엔진에서 실행한 것. 모든 카탈로그 행의 역할/적합성·원천 manifest·실제 위치/권리·NPC 정보 및 숨은 상태 admission·동시 다중 역할·상속/공간 장애는 미완료. 고정 fixture의 역할/분해 허용은 작성 정책이다. 종이/직물의 독립 fragment profile은 원래 물품 역할을 자동 상속하지 않는다. 직물 조각의 작성된 임시 역할 외 실제 형상·크기/연속 면적별 별도 적합성 필요. 과다 요청에서 exhausted는 요청 전량 성공이 아닌 부분 완료 후 종료다.
- canonical state + journal의 결정적 내부 replay 대조만 수행; 명령 journal까지 정합하게 재작성하는 경우의 인증·전체 저장 내구성·IPC/성능은 미검증. 동일 요청 fingerprint는 JSON 표현 기준이고 범용 canonicalization 아님. 시간 비용·작업 부담·폐기 후 실제 환경은 미검증.
- U130 권고 H: V2 U127~129를 종합해 공통 action registry·V1 U126 단일 정본 commit/replay 및 U121 개인 관측 경계와의 통합 기준/교차 회귀를 검증한다. 독립 모듈을 별개 정본으로 제품에 넣지 않는다. 그 뒤 V3 개인 관측/NPC 및 V4 조건부 통신/공유 전원. T01~10/CAT/R00 미완료, C00 #16 종료 및 R8/12 이력, 새 D-ID/제품 개발 재개 없음.
