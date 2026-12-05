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
