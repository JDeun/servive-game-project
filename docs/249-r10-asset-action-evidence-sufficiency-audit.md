# 249 — R10-2.7 원천 근거 충분성 감사 2차: 선정 자산·행동·지원 경계

2026-12-05 KST · 기준 main `66f0a6ed5ca100cac292b9eb0768ae22f685761c` · [248 근거 감사](248-r10-source-authority-and-evidence-sufficiency-audit.md) · [inventory v0.6](research-data/r10-ui-requirements-inventory-v0.6-2026-12-05.json) · [#12](https://github.com/JDeun/servive-game-project/issues/12).

**R10-2.7 진행 중.** assets_action의 기존 selected 55개 중 248에서 처분한 직접 미연결8개를 제외한 직접 연결47개/249 source 참조/108 고유 요구사항을 계산했다. 이번에는 그중 최신 선정·기능·표현 계약18개 본문을 조회하고 지정 조항과 54개 관련 기존 행의 behavior/boundary/acceptance를 대조했다. 이 18개와 관련된 직접 source 참조는92개이며, 92개 전부의 절별 의미 충분성을 개별 승인했다는 뜻이 아니다. 나머지29개와 전체 원천 조항·개별 카탈로그 셀의 전수 의미 감사는 남는다. 보조 현행 정본229/232 및 248의 이전 처분을 재사용. 실제 코드/데이터 실행/새 지원 선정/제품·화면/상태 변경 없음.

## 1. 분모와 권위

기존 v0.6 인덱스 및 source 배열 계산: 직접 연결47개, 249 source 참조, 108개 고유 행. 이번18개 관련 참조92개, 54개 행(연구 후보23, 계약 유래19, 사용자 방향2, 보류10). 이는 추출·연결 수이며 구현 기능 또는 사람 검증의 수가 아니다.

- [218](218-catalogue-support-scope-and-selection-gate-study.md) L7–45: 443 정본 +81 보조(서비스16/미등록16/과제12/기술37)=524 검토 행. 259대상×12축=3108, 31규칙1119칸 미정. 모두 활성화와 별개.
- [225](225-selected-static-catalogue-load-and-schema-audit-study.md) L44–87: 13구성/23 operation, 정적 후보7·보류13·구성별 미지원3. 원본 전부 approved/enabled/executionAllowed=false. 73개 필드의 66/2/1/3/1 처분, 별도 상태 스키마·표현 구조 검수; 실제 lot/자산 없음.
- [229](229-survival-action-abstraction-scope-correction.md) L17–47: 통상 개폐·인출·재수납의 목적 행동 통합 권고. D19 격자·실제 소유/접근·유한량·의미 있는 결과 유지. U235의 미세 조작/작업면/시간표와 추가 연구 예고를 현재 제품 요구로 가져오지 않음.
- [231](231-minimum-survival-purpose-outcome-selection.md) L9–84 및 [232](232-first-support-selection-and-ration-opportunity-review.md) L19–96: 9개 기존 deferred의 결과 책임과 6개 지원 목적 묶음 선정 후보. 원본 보류 해제 없음. 별도 배급 서비스 사례는 인계 원칙의 연구이며 실제 식품 배급 활성화가 아님.

## 2. 지정 조항의 의미/권위 대조

C=기존 의미가 해당 지정 조항에서 지지됨, H=좁은 작성 후보/실험/과거 기록이며 최종 승인 아님, T=내부 데이터/검증 책임(플레이 UI에 그대로 표시할 의무 아님), R=기존 요구사항의 문구 또는 수용 기준 보강 후보. 이 표의 ID는 관련 v0.6 행(일부는 해당 원천의 기존 직접 참조 외 교차 계약)이다. 구체 구현·전체 조항·실제 효과의 승인 판정이 아니다.

| 직접 연결 문서 및 blob 앞 12자 | 읽은 조항 | 의미/권위 판정 | 관련 행 |
|---|---|---|---|
| [197](197-item-required-fields-assembly-and-shared-resource-contract-study.md) `4124d6842ca2` | L7,24,54,72,76 | C aggregate와 실제 조립체/외피·자식 질량의 구분, 정확한 resource·role·실제 연결. H 11 endpoint/11 resource와 연료·외부 출력 미선정. T 누락 필드102칸은 승인 수 아님. | ITEM-004, POWER-002, CAREITEM-001 |
| [200](200-action-task-bindings-and-partial-outcome-study.md) `d0104ff3c66e` | L13,74,122–166,170,207,211 | C 현재 전제와 실제 접수/시도/부분 확정·비용/실패·재개 구별. 원자적 일괄/단계별 확정은 개별 계약. H 12과제/16필드/36시간 미정. R 결과 수용 기준의 부분 완료 충돌(§3). | MOVE-005, MOVE-006, USE-002, USE-003, USE-004, MAINT-002, MAINT-003, MAINT-004 |
| [201](201-logical-field-dictionary-and-catalogue-review-package-study.md) `beb53841818e` | L11,52–76,98,134–138,173 | C 원본/overlay/실제 자산/실제값·부분 결과와 데이터 수명. T 33객체의 내부 필드 사전, 실제 값 존재/단위, source mapping과 실제 JSON Pointer 구별. 미생성 세계=빈 세계 아님. H DDL/지원 범위 미승인. | ITEM-001, ITEM-004, ITEM-008, INV-010, ASCOPE-002 |
| [202](202-selected-item-representations-units-and-compatibility-study.md) `94f245de840b` | L20–53,58,101,113,149–151 | C 수동 보냉/능동 냉각 구분, 명목량/실제 lot/조립체, 전원 경로와 선택 구성. H 54필드 처분·작성 질량/격자 및 실제 기능 미승인. 보조 근거를 모든 보존 효과나 치료량의 증거로 확대 금지. | FOOD-007, POWER-002, POWER-003, POWER-008, CAREITEM-001 |
| [205](205-power-mode-and-catalogue-wide-review-study.md) `8ae04c9a6764` | L8,35,43–47,50 | C 실제 가동 구간/중단·정수량/유한 source·소비와 수신의 분리. H 두 mode/30 subunit·시험 120분/무손실 가정. R 지속 작동의 실제 소비 조건과 단순 시간 경과 구분. | POWER-001, POWER-004 |
| [206](206-food-water-wear-carry-and-shelter-contract-study.md) `0ac7dfd61324` | L7,22–31,35,39–42 | C 내용물/양/원천, 착용·핏·레이어·젖음, 가방/동적 초과·점유, 좁은 수리 역할. H 500→750ml 등 선정 H의 양/분·텐트 자리/설치·tape 조건과 효과 미승인. 음식 이전의 근거이지 조리 완료/섭취 효과의 근거 아님. | INV-001, INV-005, INV-009, FOOD-001, FOOD-002, FOOD-004, FOOD-005, FOOD-006, WEAR-001, WEAR-002, WEAR-003, WEAR-005, MAINT-005 |
| [207](207-tool-material-care-device-and-media-contract-study.md) `a0f1e7a618c2` | L7,27,43,48,51 | C 포장 단위≠치료 횟수, 실제 매체/내용/개인 지식·권리, 정확 도구/유한 자원. H 9/12 좁은 후보는 완료 아님; 돌봄/정수 실행 미선정. | CAREITEM-002, MEDIA-001 |
| [211](211-exact-component-quantity-and-occupancy-contract-study.md) `3cedb26eec5c` | L5–19,23 | C 정확 구성/부품 ID/호스트와 슬롯, 정수량의 kind/unit/scale/version, 동일 원천·공간/점유. H 작성 질량/격자/용량·87검사는 제품 스키마/실제 예약·지원 아님. | ITEM-004, INV-003, POWER-001, POWER-002, POWER-005, POWER-008, MAINT-003, MAINT-006, CAREITEM-001 |
| [214](214-general-survival-technique-evidence-and-scope-study.md) `cfa3b5fbfd1e` | L66–74 | C 생존 선택에 필요한 조건/입력/실제 비용과 결과/불확실성 분리, D24 제외, 실제 기술과 게임 결과의 비동치. H 37개 route 및 선택적 기술 검토, 실제 효과/실행 승인 없음. | FOOD-006, FOOD-008, ASCOPE-003 |
| [217](217-representative-survival-technique-and-reference-game-study.md) `0625a8e934c2` | L16,31,34,37 | C 처리≠안전, 환경 완화≠건조/수리, 조리/난방·실제 결과와 관측 구분. H 10계약의 9개 좁은 후보와 1개 보류, 실제 비용/시간/효과 미정. 원작의 규칙/실물 안전 절차를 복제하지 않음. | FOOD-006, FOOD-007, WEAR-004, ASCOPE-003 |
| [218](218-catalogue-support-scope-and-selection-gate-study.md) `89e15afd6b14` | L7,22,38,45,100,104,120 | C 정본/보조/표현·역할/실행 분모 및 유한 출력/명시 제외, 미사용 기능 활성 금지. H 냉장고 표현만, 4 열 역할 미등록, 기술37행/과제12의 지원 후보. T 논리 사전/정적 검사≠제품. | FOOD-007, REP-004, ASCOPE-001, ASCOPE-003 |
| [219](219-thermal-ignition-and-cooking-configuration-study.md) `9b10f2ee8c09` | L14,18,31,35,39 | C 같은 자산/원천의 명시 역할과 결과, 취사/난방 독립, 유한 비용·중단·준비와 실제 결과 분리. H 네 역할/모드·합성 값/실제 시간·효과 미승인, 전부 비활성. | FOOD-006, WEAR-004, POWER-008 |
| [225](225-selected-static-catalogue-load-and-schema-audit-study.md) `9a3aad8984bb` | L32–87,104,117–119 | C 정확 구성/단위/본체·자식·실제 lot, 7/13/3 처분. T 출처 namespace 소유권·73행 외 상태 스키마/구성 검수, 조회 무쓰기. H 표/필드 수 및 수치는 제품 사양 아님. R 표기 범위 명문화. | ITEM-004, ITEM-008, USE-005, POWER-002, POWER-003, ASCOPE-002 |
| [226](226-minimum-item-condition-and-access-contract-study.md) `8767bae9097d` | L11–42,66,89,108,129–131 | C 개별 기능 상태·전원·젖음·배치/권한/관측 분리. H 정확한 enum과 3종 젖음/개폐 스키마는 후보이며 229에 종속. R limited 미선정 범위 및 자료 오류/개인 무지 구분. | ITEM-003, ITEM-005, INV-007, INV-008, WEAR-003, WEAR-004, POWER-001, POWER-006, POWER-007, MAINT-001 |
| [227](227-minimum-operation-binding-and-partial-water-transfer-study.md) `cc50f1e5a1a5` | L15,45–124,128–140 | C 동일 물 이전 양쪽의 원자적 확정, 실제 접근/품질/권한 재검사, 이미 확정한 양·시간 보존, 유효 거절 재전송. H 100ml/1분·준비/확인·0손실·재진입 정책은 제한 fixture. R 재시도/부분 확정 명확화. | MOVE-005, FOOD-002, ACT-008, ERR-005 |
| [228](228-timed-opening-withdrawal-and-placement-study.md) `47972b07030e` | L25,71,83,123–150 | C 내부 확정 수≠클릭 수, 위치/소유/기존 초과·읽기 무비용. HIST 1분/작업면·9/13분 및 다음 U236 미세 연구 예고는 229로 대체. 실제 UI/사람 증거 아님. | INV-008, ACT-010 |
| [230](230-survival-purpose-action-and-outcome-gap-review.md) `800fa7e734a7` | L11,72,86,98,106–108 | C 전체 524행과 목적 중심 지원 구별, 차량 이동 불능≠화물/다른 기능 상실, 정보와 실제 출력 분리. H 3 작성 사례/결과 공백의 후보, 제품 실행 아님. | USE-001, ASCOPE-001, ASCOPE-003 |
| [231](231-minimum-survival-purpose-outcome-selection.md) `69c57ca94227` | L9–84,87,109,113–115 | C 9 deferred의 실제 섭취/사용/출력과 개인 결과 책임. 부분 비용/결과 보존, 준비≠휴식, 기능 상태≠실제 출력≠수신, 동일 기능 효과 중복 금지. H 구체 회복량·필드/효과·지원 미승인. R FOOD-003/USE-004의 수용 문구 충돌(§3). | USE-004, FOOD-003, WEAR-004, WEAR-005, POWER-004, POWER-005, POWER-006, POWER-007, COM-007 |

18개 자료 모두 지정 조항의 의미·현행 정본과 연결을 기록했다. 다른 출처와 결합한 행의 전체 의미, 모든 표/조건/개별 원천 포인터·92개 edge 각각의 충분성 판정은 미완료. 54개는 해당 원천들이 인용된 고유 행이지 54행의 전체 출처 검증 완료 수가 아니다.

## 3. 실제 발견한 문구 충돌과 보강 후보

기존 GAP-01~13 및 REF-01~14 보존. 이번 판단은 설계 문구의 감사이며 실제 런타임 결함 발견이 아니다.

| ID | 기존 행/근거 | 문제와 처분 후보 |
|---|---|---|
| CONFLICT-01 | FOOD-003, USE-004 ↔ ACT-006, NEED-003; 200 L122–166, 231 L27–43 | FOOD-003 acceptance의 “미완료 섭취는 실제 lot 차감 및 필요 충족으로 간주하지 않음”, USE-004의 “소비/사용이 완료되지 않은 요청”은 전체 요청 미완료와 실제 일부 확정의 혼동 가능성이 있다. 부분 소비를 허용하는 계약에서 이미 실제 섭취/확정된 양·결과까지 무효화하는 해석은 금지. 수정 후보: 미수행·미확정분은 차감/효과 없음; 승인된 부분 확정이 있는 경우 그 양·비용·실제 인물 결과만 유지, 잔여 요청/미확인 효과 별도. 부분 섭취 기능의 지원/수치 채택 아님. |
| GAP-14 | ACT-003, USE-004, SVC-004, TRD-005, EVT-002; 232 L44–80 | 현재 명세는 불확실성/확정 결과/재추첨 금지를 다루나 실제 조건이 이미 성립한 인계의 **추가 독립 실패 추첨 금지**를 직접 표현하지 않음. 지원된 작업에서 권위 있는 모든 결정 조건/양/순서가 확정되었다면 동일 결과의 임의 실패 보정은 도입하지 않는 권고를 명문화. 실제 확률적 조건/반응/후속 변화는 허용, 도착·공지≠모든 조건 성립. 선착순/배급 서비스 채택 아님. |
| REF-15 | ACT-008, ERR-005; 227 L106–124,132 | 유효한 접수 거절도 해당 요청의 결과로 보존. 조건 개선 후 같은 요청 재전송을 새로운 의도 확정으로 오해하지 않음. 원래 거절/현재 자기 receipt 재조회와 명시한 새 요청의 현재 조건 재검수 구분. 스키마 불량 입력의 별도 정책 보존. |
| REF-16 | FOOD-002, MOVE-005, ITEM-004; 227 L45–102 | 동일 이전의 source 차감과 destination 증가/진행은 해당 확정 단위에서 함께 성립; 송출/수신 역할을 두 개의 독립 소비 작업으로 만들지 않음. 중간 편측 반영 노출 금지. 100ml·0손실·모든 작업 부분 수행 미승인. |
| REF-17 | ITEM-003, ITEM-008, USE-002, MAINT-001; 226 L26–42 | 기능 limited 상태에서 지원 가능한 범위가 미작성이라면 정상 기능/임의 감산 배수로 치환하지 않음. 필수 권위 상태 자체의 누락은 자료 오류, 실제 기능 미관측은 개인 지식의 공백. 표시하는 상태 enum·게이지 및 정확 규칙 미정 유지. |
| REF-18 | ACT-010, INV-008, USE-005, FOOD-002; 228 L123–150,229 L17–47,232 L19–42 | 통상 조작의 통합은 독립 클릭/필수 진행 막대를 강제하지 않는 권고이지 비용0·자동 권리·자동 정리·미작성 조건 통과가 아님. 작업 중 독립 선택(내려놓기/버리기 등)·의미 있는 방해와 실제 소모는 보존. |
| REF-19 | ASCOPE-002, ITEM-004, USE-005; 225 L32–87,232 L132–182 | 73 필드 처분 외 실제 구성/슬롯/상태·명목/실제 및 파생 질량을 구분. 원천 key namespace는 내부 검증 책임, UI의 모든 필드 공개 요구 아님. 7 정적 후보/9 결과 의미 후보/13 deferred/3 unsupported는 별도 분모·중첩 관계이며 새 지원 기능 합계 아님. |

GAP-14는 232의 연구 권고이며 사용자 확정이나 새로운 결정론적 게임 전체 채택으로 표시하지 않는다. 이미 승인된 조건부 확률 결과 자체는 그대로 유지한다. CONFLICT-01은 문구 해석의 상충이므로 v0.7에서 관련 기존 행의 수용 조건을 통합해 수정하고 실제 구현 여부/승인 상태는 그대로 유지한다. REF-15는 기존 GAP-07 및 REF-12의 재시도 반례 구체화. 나머지도 기존 ID로 연결하고 새 화면/기능/수치/실제 테스트를 추가하지 않았다.

## 4. 다음

- 직접 연결 자산/행동 원천47개 중 지정 조항 18개 대조, 29개 미대상. 이후 자산 정본·포함/부착·전용/회수·손실/동적 용량 및 과거 분류/분포·차량/시설의 직접 연결 원천을 계속 대조. 전체 147개의 근거 감사와 개별 structured target/action 셀 감사 완료가 아니다.
- GAP-14(누적14), REF-15~19(누적19), 명시 문구 상충 CONFLICT-01 기록. 기존359행/승인 상태/기존 원본 보존. 신규 구현·화면·실제 사람/권리/실행 검증 없음.
- R10-3 미착수, #12/#13 open, U21/R00/P1 R6/P2-E/P3/OSM 실제 패키지·권리 및 카탈로그 게이트 유지.

## 5. 후속 대조 — 자산/행동 잔여29개 및 브랜치 중복 감사 (2026-12-05)

기준 main `1aaf5328c2633eebec0a1de6703d75cb546d6588`. 사용자가 브랜치 분리로 인한 중복 연구 여부를 확인하도록 요청했다. 기존 §1~4의 18개 대조 결과는 당시 이력으로 보존하고, 아래에 잔여29개 지정 조항의 감사 처분을 이어 붙인다. 별도 연구 문서/브랜치/PR을 생성하지 않는다.

### 5.1 저장소 위생 및 연구 중복 경계

GitHub branches/pulls/compare 및 main 커밋 목록 실제 조회:

| 브랜치 | tip | main 대비 ahead/behind | 처분 |
|---|---|---|---|
| main | `1aaf5328c263` | 기준 | 연구 정본 |
| prototype/playable-v0.1 | `cb1b8cf2ef5d` | 0/365 | 병합된 역사적 시제품 |
| research/u97-action-outcomes | `9075ddb2ef85` | 0/160 | 병합된 역사적 기술 연구 |

두 compare의 merge-base는 각각 해당 branch tip과 일치하고 unique commits0, 파일 변경0. 공개 원격 브랜치3개, 열린 PR0개, 종료 PR2개: #1(2026-11-30 병합), #18(2026-12-02 병합). 233~249와 inventory v0.1~v0.6/244~249의 최신 연구·감사 커밋은 main 선형 이력에서 확인. 원격 미병합 연구0이며 기존 브랜치/이력은 삭제하지 않는다. 이 결과로 사용자의 로컬 worktree·미커밋 파일 또는 모든 연구의 개념 중복 부재까지 보장하지 않는다.

중복 방지 운영: 기존 연구의 동일 알고리즘/문헌/합성 시험을 반복하지 않는다. 관련 조항이 요구사항의 의미·권위·조건·검증을 충분히 지지하면 재사용으로 처분하고, 실제 결정/선택 차이를 바꾸는 누락·충돌·근거 불충분만 변경 후보로 남긴다. 명세의 원천을 감사하는 것과 해당 시스템을 재연구하는 것을 구분. 다음 감사도 원천/요구사항별 근거 확인과 필요한 반례에 한정하고, 이유 없이 이미 처분한 문서를 전부 다시 읽거나 모든 문장을 제품 UI 요구로 만들지 않는다.

### 5.2 잔여29개 원천의 선별 대조

기존 18개와 중복되지 않는 직접 연결29개. 관련 source 참조157개/고유 행89개(기존 18개 집합과 겹치는 행35개, 합집합108개). 아래는 원천 지정 조항에서 판단한 주요 계약 및 현행 적용/비채택 경계다. 각 원천의 모든 문장·모든 edge·실행 결과 검증을 완료했다는 의미가 아니다.

| 원천(blob 앞12자) | 선별 조항 | 기존 행 및 처분 |
|---|---|---|
| [107](107-independent-asset-ledger-differential-study.md) `661610a54b35` | L13–19,46 | INV-010/MOVE-005/MOVE-007: 유한 원천·ID/alias 및 일괄 획득 계약 재사용. FIFO/legacy 획득, 원천을 모르는 과거 저장의 소급 추론 금지. |
| [108](108-asset-repository-api-transaction-and-replay-study.md) `1dc2859afaf6` | L9–30,58 | ITEM-005/MOVE-001/MOVE-007/TRD-005/ERR-005: 단일 정본/파생 stock, 실제 비용 및 실패 vs 미공개 transaction, receipt 재생. legacy adapter는 부분 처리 일반 승인 아님. |
| [109](109-nested-asset-content-and-attachment-action-study.md) `b8258a845773` | L9–27,34,53 | INV-002/003/007, MOVE-002/004, FOOD-004, POWER-003, MAINT-006, SALV-004: 포함·부착·설치·점유/기능 참조/소유를 구별. 포장 ID/자식 유지. 실제 운반/권리와 해제 독립. 부분 처리 후보는 개별 계약. |
| [110](110-functional-repair-component-replacement-and-finite-input-study.md) `4935343574de` | L9–32 | MOVE-006, MAINT-001~006: 특정 기능 수리·유한 입력·WIP/부품 교체·임시 회복. 포기 WIP를 lost로 정리한 좁은 구안은 후속 130의 잔류/WIP 정책 및 별도 승인에 종속(REF-20). |
| [111](111-repurposing-salvage-residue-and-space-action-study.md) `bf4e3edb37e8` | L11–23,39,47 | REP-001~003/SALV-001~003/006/007: 동일 자산 전용, 실제 유한 출력/원형 기능·잔류/공간 목적 분리. 회수불가=물질 소멸 아님. 합성 token/슬롯은 미승인. |
| [112](112-integrated-action-registry-and-authority-transition-study.md) `eee5e229fab3` | L7,23,27,42 | USE-004/ACT-006/ERR-005: 단일 정본과 단계별 실제 효과, 숨은 조건 비누출. 이전 독립 모형/실험 순서·fixture를 제품으로 복제하지 않음. CONFLICT-01 보강. |
| [116](116-shared-energy-facility-dependency-and-service-study.md) `e65b4521e882` | L13–19,34,38 | POWER-005/SVC-002/003: 가용성/실제 배정·유한 원천·운영/이용/관측 독립. 특정 냉각 품질률·서비스 배분 우선순위는 합성. |
| [117](117-long-horizon-finite-economy-and-shelter-study.md) `892711ded5d4` | L13,27,46,48–49 | MOVE-006/FOOD-005/SVC-004: 공용/개인 원천·실제 외부 도착과 안내, 장기 보관/소비. 외부 대기 stock 품질 진행 제외는 fixture이며 전역 부패 예외로 승격 금지. |
| [128](128-composite-capacity-and-grid-allocation-study.md) `001316854ac5` | L17,21–23,27,39,49 | INV-001/003/004/NAV-006: 독립 자원/기하·권한 검수, 탐색 미해결과 불가능 구별. MILP의 최적화 목적/동점/제한은 UI 사양 아님. |
| [129](129-dynamic-capacity-and-overload-transition-study.md) `55d5d760745c` | L11,15–19,36 | INV-003~006/MOVE-003/008/SALV-007: 구조 오류와 실제 초과 분리, 성분별 제약·기존 점유 보존. 중간 악화 금지의 보수적 H는 확정 아님(REF-21). |
| [130](130-incident-loss-recovery-and-lineage-study.md) `180a4d091fdd` | L13–26,43,49 | INV-005/MOVE-008/MAINT-004/005/SALV-003/006: 손상·실제 탈락/누출·잔류 구별, 취소 예약 해제와 변형된 abandoned_wip 보존, 수리 후 자동 회수 금지. REF-20. |
| [143](143-energy-opportunity-cost-and-probabilistic-consequences.md) `d41e0309c22b` | L5–32 | USE-003/POWER-004/005/ACT-003: 실제 가동 중 비용, 결합 결과와 현재 조건, 재열람/실제 새 시도 구별. 모든 가중치0의 명시 불성립 및 임의 추첨 금지(GAP-15). |
| [144](144-general-survival-possibility-and-choice-contract.md) `80533b3001c3` | L5,26,53,84–105,126,165 | USE-002/COM-003~006/INF-004/006/007/010/014: D27 이전 장면 폐기, 실제 정보 운용/전달·원문/시점과 판단 분리. 숨은 자동 경보·강제 행동 금지. GAP-12 재사용. |
| [195](195-catalogue-scope-coverage-and-choice-gap-audit.md) `97d01f1c9f7d` | L10,54,79 | ITEM-002/ASCOPE-001: 중복은 profile/관계/원천으로 해결 우선, 별도 정의는 선택 차이 필요. 기존 분류/후보 수는 실제 기능 승인 아님. |
| [198](198-vehicle-functional-profiles-and-korean-reference-configurations-study.md) `174be3bfd494` | L5,18,63,127,137,153 | VEH-001/003/004/006: 실제 차체/동력·배치, 명목 용량/효율/거리와 현재 조건 분리, 접힌 이동수단의 한 위치. 대표 실차의 공시값/후보39종을 제품 수치로 승격 금지. |
| [199](199-facility-fixture-and-distribution-role-study.md) `041d7b27153e` | L5,30,53,146,167,171,178 | PLC-005/006, VEH-008, SVC-001~003/007: 시설 역할과 실제 접근/인력/운영·공용 원천 및 가상 배정 구분. source 결손≠설비 부재, 기존 OSM 방향. |
| [47](47-food-decay-tools-and-faction-governance-study.md) `d1cf9ae9c7b9` | L25,44,77,102,124,132 | FOOD-005/007, ITEM-007, NPC-003, SOC-001~007: 보관 이력과 실제 품질, 관측된 장비 외형/집단 변화. 부패 실험률·필연적 적대화/법적 안전 판정 미채택. |
| [49](49-item-taxonomy-and-abstraction-study.md) `319bba16c962` | L13,62,76,115,142,215,242 | ITEM-001~003/006/007, INV-010, USE-002, FOOD-001, WEAR-001/002: 정의·규격·실제 개체·관측과 품목의 역할/표현 묶음 구별. 과거20개/89개/183개 등 범위는 역사. |
| [50](50-item-distribution-medical-and-supply-study.md) `6b793dc642e7` | L60,90,106,150,156 | ITEM-006/MOVE-001/007: 희소성·목적별 효용/유한 분포, 명시 공급/실제 도착·인계·소비. 실제 재고/희귀도 수치 미승인. |
| [68](68-catalogue-database-and-korean-equipment-study.md) `44ce583bbe79` | L5,52,132,172,206,342 | REP-004: 물품의 후보 범주/기능·권한·실제 보호효과 분리. 구체 실물 조사/법적 판단/성능은 승인 근거 아님, 70의 범위 정정 우선. |
| [69](69-catalogue-specification-profiles-and-compatibility-study.md) `54f44a8cd938` | L41,77,112,140,184 | ITEM-001: 일반 정의/실물 프로필/정확 구성 및 단위·출처 구분. 표본 사양/시험·설치/수납의 차이, 70의 생존 기능 추상화 우선. |
| [70](70-functional-equipment-abstraction-and-improvised-protection-study.md) `293ec2128083` | L14,36,64,95,101,103 | ITEM-002/FOOD-007/WEAR-003/POWER-001/REP-004: 기능 추상화는 사용자 방향, 개별 호환·역할의 지원·보호/보존 수치는 연구 후보. |
| [75](75-item-repurposing-and-opportunity-cost-study.md) `36feb739d9c5` | L42,81,93,119,169,181,195–197 | USE-003/REP-001~004/MEDIA-001: 역할 적합성·원래 기능/미독 정보·권리 및 실제 손실의 선택 비용. 숨은 사본/관계 누출 금지. |
| [76](76-salvage-materials-and-interrupted-action-study.md) `b7da85b443c1` | L47,59,85,101,126,157,205 | SALV-001/002/003/005: 실제 재료 원천·형상/기능 및 회수·중단, 회수 불가와 남은 이력 분리. 작성 수율/시간·정적 사례는 실행 근거 아님. |
| [77](77-catalogue-wide-action-coverage-study.md) `5b32fb4439b0` | L9,38,73,106,120,157,166 | ITEM-008/MOVE-003/004/USE-001/003/REP-001~003/SALV-001/005/MEDIA-001/002: 전수 조건부 연결이지 전 기능 허용/12버튼 강제 아님. 물리/권한/개인 지식, 제외 및 실제 기능 위임 유지. |
| [78](78-action-outcomes-contents-and-space-study.md) `a4f91b056c9d` | L56,110,154,208,243,273,277 | INV-002/007,MOVE-001~005,FOOD-004,WEAR-005,MAINT-006,SALV-003~007: 실제 부품 해제/운반/원래 기능/목적별 공간. 명시 부분 완료·잔류, 좁은 키트/가상 수량/슬롯 사례 미승인. |
| [79](79-repair-maintenance-functional-recovery-study.md) `7b1df0f47899` | L5,30,33,65,85,92,96 | ITEM-003/MAINT-001~003/005: 상태 축/정확 수리 목적·재료/숙련/권한, 임시/정상 회복·공급 분리. 188 미정 판정과 예시값 보존. |
| [80](80-material-component-resource-lineage-study.md) `ca88dccfe831` | L6,43,47,51,70,73 | FOOD-004/SALV-001/002/004: 실제 원천의 회수 출력/내용물/독립 부품과 기능 참조. 661 미정 칸은 레시피/실행 수 아님. |
| [91](91-finite-initial-stock-and-population-allocation-survey.md) `6c85ea8fdfd6` | L7,32,36,58,77 | MOVE-007: 비복원/유한 초기 배분·실제 하나의 원천 및 인물 소속과 위치 구별. 과거 440정의/기술 후보·실제 양/지역 배정 미승인. |

### 5.3 실질적 차이만 보강 (v0.7 후보)

| ID | 근거 및 관련 기존 행 | 명문화/검증 후보 |
|---|---|---|
| GAP-15 | 143 L20–31; ACT-001,ACT-003,ACT-005,ACT-006,EVT-002 | 가중치 합0/유효 결과 집합 없음은 이미 허용된 선택지의 결과 판정 경계이며 무작위로 임의 결과를 발명하거나 재추첨하지 않는다. 명시된 불성립/중단 경로 또는 자료 오류를 구분하고 실제 공개 근거·기지출만 전달. 비공개 가중치·정본/숨은 이유 노출 금지. REF-11의 행동 후보0 및 GAP-14의 확정 후 추가 추첨 금지와 별도 조건. |
| REF-20 | 110 L22–32,130 L13–26,43; MOVE-006,MAINT-004,SALV-003,SALV-006 | 실제 귀속/변형 전 예약 취소는 가용 상태를 회복할 수 있으나 변형된 포기 WIP는 별도 정책이 정해지기 전 자유 재고/완전 복원/물리적 소멸로 치환하지 않음. 명시적 손실/회수/포기·잔존 처리의 계약에 따름. 좁은 구형 fixture의 lost 정리 규칙을 보편 정책으로 승격하지 않음. |
| REF-21 | 128 L21–23,129 L15–19; INV-003,INV-004,INV-005,INV-006,NAV-006,VEH-003 | 자손 질량은 필요한 모든 조상 한도의 검사에는 포함하지만 최종 총량에서 중복 가산하지 않음. 초과 성분 간 보상 금지, 상태 유지와 회복·새 배치 검수의 구분. 비가용 셀의 기존 점유를 자료 오류/새 허용으로 해석하지 않음. 보수적 비악화 정책·복합 단계의 임시 악화 허용 여부 미정. |
| REF-22 | 47 L25,117 L13,27,107 L17,46; FOOD-005,MOVE-007,ITEM-008 | 실제 원천별 배분/보관 조건·품질/소비 이력은 재열람·로드에서 초기화하지 않음. 이전 저장에서 원천을 확인할 수 없으면 새 provenance를 과거 사실로 소급 확정하지 않음. 좁은 외부 대기 stock 품질 계산 제외나 FIFO를 일반 게임 규칙으로 확대하지 않음. |

기존 GAP-01~14/REF-01~19 및 CONFLICT-01 유지. 새 GAP-15, REF-20~22는 원칙/반례 후보이며 구현이나 기능 추가 아님. 나머지 계약은 기존 ID/보강 후보로 재사용하는 것이 적절하여 새 요구사항을 만들지 않는다.

### 5.4 진행 판정 및 후속

자산/행동 selected55 = 기존 미연결8의 248 처분 + 18(249 §2) +29(본 절)로 원천별 지정 조항과 주요 연결에 대한 처분 기록이 있다. 직접 연결47/47, 249 edge와 108 고유 요구사항의 연결 범위 확인. 개별 모든 edge/전체 조항/구조화 카탈로그 셀 전수 의미 감사 및 실제 실행의 완료는 아님. 다음은 나머지 직접 연결100개(147-47)의 관련 조항을 도메인별로 확인하여 필요한 보강만 기록하고, 기존 반례/문구 수정 후보의 통합 및 구조화 자료의 지원/조건 대조로 수렴한다. 기존 359행/승인 상태·v0.6·244 원본 불변. R10-3 미착수, #12/#13 open, U21 및 기존 게이트 유지.
