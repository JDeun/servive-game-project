# 247 — R10-2.7 원천 의미 감사 4차: 지리·기후·환경 및 참고작 절차 판본

2026-12-05 KST · 기준 main `c97816bbfd502dfe6f0cfe5138e412919ac6dfc4` · [244 통합 감사](244-r10-ui-requirements-integration-audit.md) · [245](245-r10-source-semantic-audit-lifecycle-and-authority.md) · [246](246-r10-source-semantic-audit-technical-contracts.md) · [inventory v0.6](research-data/r10-ui-requirements-inventory-v0.6-2026-12-05.json) · [#12](https://github.com/JDeun/servive-game-project/issues/12).

**R10-2.7 진행 중.** 남은 지리·기후·환경 원천 30개와 절차 문서237의 본문을 조회하고 지정 조항을 기존 요구사항과 대조했다. 245의 12개, 246의 28개와 합쳐 기존 미처분 71개 전부에 선별 조항 대조 기록이 생겼다. 이는 원천 230개 모든 문장/표/부록/정본 및 구조화 데이터에 대한 양방향 완전 의미 감사와 다르다. 기존 v0.6의 selected-clause 159/230, 359행과 승인 지위를 보존한다. 이번에는 GIS/기상 실행, 실제 원천 재취득, 권리 재판정, 화면/지원 기능 승인 없음.

## 1. 정본 우선순위

- [220 §9](220-geographic-release-architecture-and-source-reacquisition-study.md) L111–150: OSM을 한국 지리 기본 원천으로 채택한 사용자 결정. SGIS, 공식 건물통합정보, 상가정보, 건축HUB, DEM은 현재 미사용 보완 후보이며 일괄 필수 취득 해제. 미사용 원천의 과거 차단을 OSM-only 필수 게이트로 되살리지 않는다. 필요한 실제 보완을 선정하면 그 원천의 품질·권리·결합 검수 적용. OSM의 실제 패키지/지원 범위/권리·출시 승인과 구분.
- [221](221-geographic-quality-and-region-package-scope-study.md) L231–295: 원천 장소 후보→작중 장소/접근 작성→역할 충족의 독립. roleSlots는 실제 인원/재고/서비스 용량이 아니다. 미작성 필수 역할은 구성 미지원, 작성된 상태의 미관측은 작중 지식 문제. 정확한 카탈로그 역할 참조를 근거 없이 치환하지 않으며 통상 접근은 목적 이동에 포함하는 후보. 작중 접근 연결 및 지역 패키지 0은 해당 연구 기록의 범위.
- [193](193-survival-first-environment-scope-correction.md) L7,24,30,45,49 및 [222](222-minimum-environment-and-scenario-scope-study.md) L8–21: 생존 선택 중심 최소 환경. 6축·4 local group 및 3 특수 기후는 연구 후보, 화면의 필수 게이지 수 아님. 과거 통계/알고리즘 비교와 실제 채택 자료의 적정 품질/권리는 분리. 정밀 기상 연구 재개는 구체적 생존 선택 공백 또는 채택 자료 문제에 한정. P2-E 최종 및 실제 개발 승인 아님.

## 2. 31개 원천의 지정 조항 의미 매핑

C=기존 요구사항으로 대응 가능한 계약, H=역사적 제안/제한 증거, T=기술·품질·권리/연구 검증 책임, G=명문화 후보. 표의 참조 ID는 v0.6 행과 관련된 의미 연결이며 sources의 실제 변경 아님. UI에 원천 데이터의 모든 내부 필드나 품질 통계/연구 차단 사유를 그대로 보여주어야 한다는 뜻이 아니다.

| 원천 및 blob 앞 12자 | 선별 조항 | 처분·의미 | 요구사항 ID |
|---|---|---|---|
| [58](58-geodata-acquisition-and-world-conversion-study.md) `52719ab8f411` | L24,32,44,65,71,87 | C 실제 지리와 AuthoredWorld·형태/용도·가상 상태 분리. H/T 과거 취득 실패와 합성21 검사, WMS/집계/DEM의 다른 의미. OSM 공용 타일 사전 캐시와 원본 가공 구별. | RUN-007, MAP-002, PLC-001, PLC-003, MOV-001, DATA-005, DEV-002 |
| [59](59-public-geodata-sample-quality-study.md) `e37f7f4103f0` | L5,37,51,72,87–88 | H/T 과거 375 결합 레코드 및 해외 OSM fixture는 실제 시설수/완전한 도로 증거 아님. C 동일 필지/도형/시설 단위 구별, 누락을 실제 부재로 바꾸지 않음. | MAP-002, MAP-004, PLC-001, PLC-003, MAP-009 |
| [60](60-geodata-conflation-and-conflict-policy-study.md) `38fc46ca28cc` | L5,33,74,80,83,92 | T/H 후보 결합/경쟁 관계·보류·권리; 작성 12례는 실측 아님. C 출처·판본·미확인과 가상 시설 분리. 보완 필요시만 220 기준 적용. | MAP-002, PLC-001, PLC-003, DATA-005, DEV-002 |
| [89](89-korean-geodata-source-and-integration-survey.md) `772e1a7b0a08` | L7,45,57,65 | H 과거 공급 경로 전부 미채택 판정은 220 사용자 결정으로 대체. C 개체/기능·통계 단위, 개인정보 최소화, source snapshot/D26. G 미사용 자료 차단 방지(GAP-10). | RUN-004, RUN-007, MAP-002, PLC-001, DATA-001, DATA-005, DEV-002 |
| [123](123-historical-korean-osm-topology-and-facility-audit.md) `892635276545` | L8,11,38,55–58 | T 구조 node 연결과 relation 누락/구조 성분, 실제 통행 조건 구별. H 과거 snapshot과 미승인 원천 상태. C 평면 교차·근접으로 연결 생성 금지, 미확인 필수 역할 대체/보류. | MAP-002, MAP-009, MOV-001, PLC-003, PLC-004 |
| [124](124-building-source-conflation-and-region-gate-study.md) `cfb6e015fd6f` | L9,32,38,44,50 | T 실제 과거 캐시의 PNU 후보이지 물리 개체 매칭 확정 아님. C 동일 필지 다수 공간과 등록 주장/실물/역할 분리. H L1/L2 차단 조건은 당시 입력, 220으로 갱신. | MAP-002, PLC-001, PLC-003, ASCOPE-001, DEV-002 |
| [125](125-business-address-and-parcel-conflation-study.md) `49f3f664f976` | L9,13,26,30,32 | T 후보 주소 정규화·보존되지 않은 원본의 한계. C 주소/상호/태그를 실제 시설 운영·자산으로 승격 금지. H 공식 상가 일괄 필요 조건은 현재 OSM 범위의 필수 gate 아님. | MAP-002, PLC-001, PLC-003, PLC-005, DATA-005 |
| [126](126-native-gis-and-region-package-gate-study.md) `0cb2851e9040` | L10,30,34,40,46 | T 실제 geometry/합성 검증·scope/권리/날짜를 분리. H 31일 시차, 19개 표본 및 당시 L1/L2 입력 차단. C 준비 단계 미지원과 작중 미관측 차이; 후속 132 증거는 별도. | RUN-007, MAP-002, MAP-009, PLC-003, DEV-002 |
| [135](135-geodata-acquisition-and-region-input-readiness-study.md) `03f8bf3e1e68` | L11,48,116,134,197,199 | T 원천 목록·일부 전송·실제 원본 수신·실제 파서/패키지 검수 구별. H 20개 점 출력은 지원 지역/모든 도로 승인 아님. 고정 원본/판본 유지, 220 적용. | RUN-004, RUN-007, MAP-002, DEV-002, DEV-003 |
| [167](167-world-environment-profile-and-regional-calendar-study.md) `917326d304bc` | L21,33,55,63–67 | C 지역 유형/국지 태그/기상 지점/달력·기후 및 서비스·개인 상태 분리. G 달력 계절과 특수 기후 혼동 방지(GAP-11). H 7개 지역/26 사용 축·계절 레이블/수치 후보. | RUN-006, ENV-001, ENV-003, ENV-007, ENV-008, TIME-001 |
| [168](168-weather-data-readiness-and-generator-comparison-study.md) `5e869f529f08` | L20,34,38,52,54 | T 시간 경계·단위/QC·결측과 실측0, 일별 벡터와 시간별 상태 구별(GAP-02). H 5방식/합성80계열과 block7/k8, 정밀 보정은 현재 필수 아님. | ENV-001, ENV-005, ENV-008, ITEM-008, DATA-005, EXP-007 |
| [173](173-special-climate-analogues-and-p2-handoff-audit.md) `5c844c685eee` | L3,18,34,42,56,58 | H 참고군·원작의 환경 압박 및 기간/측정 정의가 다른 통계. C 유한 비용/환경 변화에 따른 선택, 실제 기후 이식 금지. T L0 인수와 실제 승인, U189 후속 및 193 범위 정정. | ENV-001, ENV-006, ENV-007, ENV-008, RUN-002, DATA-005 |
| [174](174-p2-data-rights-and-special-climate-priority-gates.md) `215ef99cd5b5` | L3,31,35,42,46,48 | H 당시 P2 순서 및 원본 요청; 최신 193/220의 정정에 종속. T 재분석≠관측, UTC/LST≠KST, 권리/실제 입력별 검수. G GAP-10. | RUN-007, ENV-005, ENV-008, DATA-005, DEV-002 |
| [175](175-power-actual-reanalysis-and-empirical-comparison-study.md) `2efe7b1d8b75` | L6,9,11,15,18,20 | T POWER 재분석 자료/원천/시간과 실제 관측 구별. H 3653일 및 72h pilot은 실제 작중 날씨/정밀 모델의 승인 아님. GAP-02 유지. | ENV-001, ENV-005, ENV-008, DATA-005, EXP-007 |
| [176](176-power-empirical-comparison-results-and-hourly-schema-gap.md) `e076bde64fd3` | L7,21,25,29,31 | T 원천 스키마 불일치·미량 강수/결측0 금지, 분할 복원. H 40계열/두 격자·block7/kNN 당시 기준 및 PRECTOT 실패 후속 178. | ENV-001, ENV-005, ENV-008, ITEM-008, EXP-007 |
| [177](177-power-hourly-schema-and-station-observation-readiness-study.md) `ec3d919b0e96` | L15,19–20,24,26 | T 접근 실패≠실제 자료 부재, 동일 레이블/평균/극값의 비동치, 강수 구간과 결측. H 당시 계획이며 공식 원본·키 요청을 UI 기능으로 삼지 않음. | ENV-005, ENV-008, ITEM-008, DATA-005, DEV-002 |
| [178](178-power-hourly-schema-resolution-and-isd-observation-pilot.md) `0a1bfa8fe1c3` | L11,14,30,33,35 | T 당시 명시 PRECTOTCORR 검수 및 관측 16점 비교, 원천/시간/단위의 한계. H 전체 기후 성능/작중 값/전국 검증 아님; 정밀 검증은 193으로 범위 조정. | ENV-005, ENV-008, DATA-005, EXP-007 |
| [179](179-geographic-source-selection-and-rights-admission-study.md) `da406f5b9840` | L27,31,35,39,41 | T ODbL·별도 데이터/Produced Work와 실제 패키지 권리, 페이지 접근과 원본 확보의 차이. H 당시 공식 원천 일괄 차단은 220으로 대체. G GAP-10 및 출처표시 검증 정교화. | RUN-007, MAP-002, DATA-005, DEV-002 |
| [180](180-geographic-source-access-and-boundary-quality-results.md) `ce46c9253faf` | L15,24,30,32 | T HTTP200/링크 count/역사 경계의 geometry 유효성은 실제 원본·최신 정확도·권리 승인 아님. H 당시 ADM2/원천 차단은 보완 선정시에만 재검토. | RUN-007, MAP-002, DEV-002, DATA-005 |
| [181](181-official-geodata-intake-and-adm2-count-audit.md) `8d5ffb4ca2c9` | L15,19,23,27,31 | T 원본 제공자 조건 및 실제 파일 preflight/shape count, 후보와 확정의 구분. H 과거 원천 확보 순서. 개인정보/키·원본을 UI 필수 입력으로 추가하지 않음. | RUN-007, DATA-003, DATA-005, DEV-002 |
| [182](182-adm2-count-discrepancy-and-official-file-blockers.md) `400ec40508d9` | L20,31,35,37 | T 228/229 불일치 원인을 단정하거나 가상 경계로 메우지 않음. H 공식 원본 미취득/접근 오류는 220 이후 미사용 원천의 필수 차단이 아님. | MAP-002, MAP-009, RUN-007, DEV-002 |
| [183](183-climate-analogue-series-and-generator-comparison-study.md) `c2bbc0ac17bf` | L24,28,30 | T 실제 유사 기후 자료와 별도 창작 환경/일별 통계 구분. H 6격자·48계열·알고리즘 설정은 실제 환경/물자/전력/위해 계산의 승인 아님. | ENV-001, ENV-006, ENV-007, ENV-008 |
| [184](184-climate-analogue-empirical-results-and-threshold-audit.md) `14d45cb35855` | L22,39,52,54 | T 남반구 달력과 기후 수치를 국내 달력·일장/시설로 이식하지 않음. H threshold/실증 비교는 통계 참조. G GAP-11. | RUN-006, ENV-001, ENV-004, ENV-007, ENV-008 |
| [185](185-weather-spell-and-block-length-sensitivity-study.md) `8e4cea907c48` | L6,9,12,14 | T >0/≥0.2/≥1mm 통계 기준은 실제 위해/행동 임계가 아님. H block 후보/기간/seed 비교, 새 UI 표시 축 요구 아님. | ACT-003, ENV-001, ENV-005, ENV-008 |
| [186](186-weather-spell-block-comparison-results-and-selection-boundary.md) `102d6d9f12e6` | L7,39,41 | T 240계열/복원·원본 해시/정규값 차이와 실제 자료 검증. H 강수/블록 비교 및 14일 잠정 후보, 달력·관측과 별도. | ENV-001, ENV-005, ENV-008, SAVE-003 |
| [187](187-frozen-weather-candidates-external-period-validation-study.md) `bc6734aba09c` | L7,18,22,26,28 | T 정확한 학습 digest 및 외부기간, 같은 공급자와 독립 관측 구별. H 통계 평가 사전 고정 규칙은 게임 효과/난이도/원인 모델 아님. | ENV-005, ENV-008, DATA-005 |
| [188](188-weather-external-period-results-and-reference-selection.md) `4bdd0743b0d6` | L7,26,28 | H 14일 block 잠정 연구 기준 및 해당 범위 비교 종료. T 6/6 학습 배열 일치≠원본 bytes/관측소/최종 제품 승인; 193으로 정밀 연구 중지. | ENV-001, ENV-005, ENV-007, ENV-008 |
| [189](189-authored-special-climate-profile-study.md) `4031254ceecf` | L13,27,43,51,55 | C 창작 profile과 일반 기후, 일시적인 완화와 지속 regime/실제 서비스 회복 독립. G GAP-11. H 창작 오프셋/전이 정책 및 40/40 연구값, 실제 활성화 0. | RUN-003, RUN-006, ENV-001, ENV-006, ENV-007, SVC-005, HAZ-008 |
| [191](191-environment-variable-source-admission-study.md) `e2bab8bfadf3` | L7–10,14,18–22,26 | T 일사/수분/적설/강설/시간/단위·QC 구분. C trace·결손≠0/실제 건조, 깊이 변화≠원인 확정. H 자료 수신 준비, 상세 변수 UI나 물리 모델 필수 아님. | ENV-002, ENV-003, ENV-004, ENV-005, ENV-008, ITEM-008, EXP-007 |
| [192](192-environment-source-intake-results-and-admission-boundaries.md) `0e621548d5d7` | L20,39,43,45 | T SFMC/GWETTOP 비동치, 격자 지표≠노면/실내 상태, 실제 상관 미계산. C 자료 결손의 자동 대체 금지. H 실제 원천 부분 결과 및 193 이후 상세 검증 축소. | ENV-002, ENV-003, ENV-005, ENV-008, ITEM-008 |
| [237](237-reference-corpus-convergence-and-requirements-handoff.md) `47510dc0ec26` | L34–38,40–55,57–68 | 절차 판본: 35게임군 중 UI 관련31·범위 제한4, SC classic 원문 텍스트 확보/페이지 이미지 실패, 실제 플레이0. C 지도/관측·목적 행동·상태/관계/복기 추출 근거. H §5 ready_not_started는 §6 실제 착수 기록으로 대체. 신규 도메인 원천 아님. | MAP-003, MAP-004, MAP-005, MAP-007, ACT-009, END-004, END-006, ACC-001 |

## 3. 문서237 판본 재검증

최초 작업 인덱스 commit `4898fe8120daf49f9822c7a4338e94ac2aefc098`의 blob `798405a0317f2dd7a385d01a11598899e5bb1319`과 이번 기준의 blob `47510dc0ec26dba4a682a2a33829d058f594a147` 본문을 직접 비교. 정확한 문자열 prefix 일치, 기존 본문 뒤에 §6 착수 기록만 추가. 원작 근거의 변경/삭제 없음. R10-1 bounded_public_scope_converged 유지, R10-2 진행 중(§5 ready_not_started는 당시 상태). 직접 플레이/접근성/사람·시안 검증 미완료, 참고작의 표현 방식 또는 화면 구조를 채택하지 않는다. 기존 v0.6의 원천 SHA와 244의 판본 처분을 수정하지 않음.

## 4. 추가 보강 후보 및 기존 반례 정교화

기존 GAP-01~09 및 REF-01~05 보존. 다음 후보는 기존 행의 조건/부정 요구를 명시하는 것이며 신규 기능이나 데이터/기후 모델 채택이 아니다. 기존 승인 상태 불변, v0.7 작성 전까지 후보.

| ID | 근거 | 기존 ID | 보강 후보 및 작성 반례 |
|---|---|---|---|
| GAP-10 | 220 L113–150, 221 L3,235–241 | RUN-007, MAP-002, PLC-003, DEV-002, DATA-005 | 선정한 지역의 필수 자료·역할/연결 미충족과 **미사용 보완 원천**의 미취득·미승인을 구별한다. 미사용 SGIS/HUB 등 차단을 기본 OSM 회차 시작의 필수 조건으로 제시하지 않는다. 실제 보완을 채택한 구성은 해당 자료의 품질/권리·필수 역할을 검수. 작성 반례: OSM-only 구성의 다른 필수 조건이 모두 충족된 경우 미사용 HUB의 권리 미확인만으로 해당 구성을 차단하지 않음. 실제 OSM 패키지 준비/권리 승인이나 지원 지역 추가는 아님. |
| GAP-11 | 167 L33,55; 183 L28; 189 L27; 193 L24; 222 L10–15 | RUN-006, TIME-001, ENV-001, ENV-006, ENV-007, SVC-005 | 달력상 계절·현재 관측 날씨·지속적 창작 환경 profile을 분리. 일시 완화가 특수 기후 종료 또는 시설/물품 복구를 뜻하지 않으며 지역·계절 레이블만으로 환경/서비스/위해 값을 단정하지 않는다. 작성 반례: 승인된 지속 한랭 후보의 달력상 여름/일시적 완화에서 날짜·regime 유지; 실제 고장/손실도 독립. 숨은 미래 profile·미승인 특수 세계관을 UI에 공개하지 않음. |

| REF | 근거 | 기존 ID | 수용 반례 정교화 |
|---|---|---|---|
| REF-06 | 221 L249–272, 256 | PLC-001, PLC-003, SVC-001, SVC-003 | 구조 역할 capacity/roleSlots와 실제 사람·서비스량/재고를 일대일 환산하지 않는다. 정확한 역할 매핑에서 미지원 참조를 근접 유형으로 자동 치환하지 않는다. 해당 유형 미매핑≠현실 시설 부재. |
| REF-07 | 123 L38,55–56; 221 L235–241,274–287 | MAP-009, PLC-003, PLC-004, MOV-001, MOV-003 | source 결손/구조 연결·작성된 작중 접근/통행 조건·개인 관측을 분리. 원천 후보를 숨은 벽이나 통과 지름길로 변환 금지. 통상 접근의 목적 이동 흡수는 조건/비용 무시가 아님. |
| REF-08 | 168 L20; 174 L31; 191 L22; 192 L20,43 | ENV-002, ENV-003, ENV-005, ITEM-008, EXP-007 | 미측정/미량/실측0 및 평균/극값/특정 시각·UTC/LST/KST와 실제 동시관측 차이. 원천 내부 단위·시간/QC를 UI에 전부 노출하지 않고 선택에 필요한 의미를 보존. GAP-02 보강; 원천 대체/실제 정밀 계산 승인 아님. |
| REF-09 | 179 L31; 220 L130–150,169–171 | RUN-007, DATA-005, DEV-002 | 실제 사용 원천의 출처·판본/가공 표시 및 적용되는 제공 경로가 작중 정보 출처·가상 위험과 분리되어야 함. 원천 다운로드 링크만으로 해당 변경 자료의 제공이 끝났다고 표기 금지. 실제 최종 권리 조건/표시 위치 미정. |
| REF-10 | 173 L18; 185 L6; 188 L26; 222 L11–18 | ACT-003, ENV-001, ENV-008, ONB-001 | 과거 연구의 통계 분류/평균/블록 길이를 실제 행동 위험·확률·건강 임계·게임 마감일로 표시하지 않음. 신규 상세 게이지 요구 아님. |

## 5. 상충·범위 처분

1. 58~60/89/123~126/135/179~182의 과거 다원천/공식 파일 확보 조건은 보존하되 220의 사용자 결정에 우선시키지 않음. 미사용 원천의 원래 결과를 성공으로 바꾸지도 않음.
2. 167~178/183~192의 장기간 실증·세부 기상/지면 변수 연구는 193 생존 범위 정정에 따라 최소 필요 조건·선택된 자료의 품질/권리·실제 작중 관측으로 연결. 과거 연구 모델·수치·지표를 UI 필수 기능으로 승격하지 않음.
3. 173의 L0 인수 및 174의 P3 보류는 해당 판본의 기록. 실제 제품·지원 범위·후속 단계는 최신 게이트 및 사용자 승인으로만 변경.
4. 189의 창작 profile은 222의 기존 3개 특수 후보/15 세계관/16 해금 절의 비활성 상태를 유지. 추가 수치나 실제 기후 생성·세계관/회복 조건 승인 없음.
5. 237의 원작 자료 범위와 추출 영역은 화면 설계 결과가 아님. §6의 착수 기록만 절차 상태를 갱신.

## 6. 완료 범위와 다음 단계

- 기존 잔여 71개 가운데 245 12개 + 246 28개 + 247 31개 = **71/71 선별 조항 대조 기록**. 그중 237은 절차 기록, 지리/기후 30개. 아직 문서 전체 조항의 완전한 의미 감사 또는 230개 원천의 전수 의미 완료가 아니다.
- 신규 GAP-10~11(누적 11후보), REF-06~10(누적 10개 정교화), 위 5개 상충/범위 처분. 실제 실행/권리/사용자 검증·승인 변경·신규 화면/기능/카탈로그 변경 0. 기존 v0.6 359행 보존.
- 다음은 **기존 159개 선택 조항의 근거 충분성·권위 수준·음성 요구 대조**, 이어 230개 전체의 필요한 조항 처분 및 359개 행의 source/behavior/boundary/acceptance·의미상 중복/상충·조건/부정 요구 검토. 구조화 카탈로그 개별 대상별 지원/조건 추적은 별도 필수. 미처분 원천의 선별 대조 완료만으로 R10-2.7을 종료하거나 R10-3을 시작하지 않는다.
- 최종 v0.7 반영 여부/기존 ID 보존·상태/출처·검증 회귀 및 수렴 판정 이후 R10-3. #12/#13 open, U21, R00/P1 R6/P2-E/P3/OSM 실제 패키지·권리·카탈로그 gate 유지.

## 7. 후속 근거 충분성 감사 — 기존 직접 연결 공간·환경 원천36개

2026-12-05 KST · 기준 main `930a1c53eabd8949f7d7f0e554c63eab73846c66` · [248 근거 충분성](248-r10-source-authority-and-evidence-sufficiency-audit.md), [249 §5 중복 방지 및 자산/행동](249-r10-asset-action-evidence-sufficiency-audit.md). §1~6의 미처분31개 감사 이력을 보존하고, 다른 직접 연결36개의 선별 근거 처분을 추가한다. 기존 알고리즘·합성 시험·외부 자료 취득을 반복하지 않으며 기존 명세의 실질적 누락/상충/권위·조건/부정 경계에 집중한다.

### 7.1 범위와 선별 근거

v0.6 selected-clause index의 space_environment36개 전부 직접 연결, 257개 source 참조, 121개 고유 요구사항. 31개 원천의 지정 조항을 다시 읽고 193/220/221/222/232의 5개는 앞선 감사에서 확인한 동일 blob의 조항을 재사용하여 현재 행과 대조했다. 121개 관련 행의 경계/수용 기준과 핵심 후보의 실제 behavior/source 확인. 모든 문장·표·257개 개별 edge의 충분성, 구조화 포인터·실제 실행까지 완료한 것이 아니다. C=기존 계약 재사용, H=과거 가설/제한 후보·시험값, T=기술/검증 근거. 아래 표는 주요 의미 연결이며 모든 직접 참조의 전수 판정 아님.

| 원천(blob 앞12자) | 지정 조항 | 처분 및 관련 행 |
|---|---|---|
| [08](08-life-space-exploration.md) `69e23310ec63` | L13–59 | C 5계층/실제·작중 위치·열람, 회차 지식 및 비GPS 대안. H 안개·친숙함·보존 정책 미정. GAP-16. MAP-001, MAP-003, DATA-001, DATA-002, DATA-006. |
| [114](114-upstream-scheduler-and-observed-routing-study.md) `50c1c61dcabd` | L18,22,26 | C 알려진 그래프와 실제 연결·시도 비용·개인 관측, 미인지 재개방. T/H 라이브러리·1tick 간선/시험값 비채택. MAP-007, MAP-009, MOV-004. |
| [127](127-region-role-and-finite-capacity-manifest-study.md) `8e31e1471c3a` | L19–23,39,43 | C 역할·실제 연결·필수 실패/선택 부족·유한 배정. H fixture 및 과거 L1/L2 차단, 220/221 우선. PLC-003, MAP-009, DEV-002. |
| [136](136-korean-war-records-and-modern-warfare-reference-study.md) `c54909842e0f` | L6,21,44,57,62 | C 주장·계획·실제 시행/수신 분리. H 역사 자료를 현대 수치·고정 개인 대본으로 이식 금지. INF-002, SVC-004. |
| [139](139-korean-seasons-and-survival-pressure-contract.md) `9ef246471bf6` | L80,119,145,161 | C 계절/현재 국지 조건·부담/관측·미작성 구분. 직접 본 날씨는 예보 수신 없이 관측 가능. H 장면/기간/정밀도는 D27/193 정정. MOV-002, ENV-001, ENV-005, ENV-006. |
| [140](140-urban-war-civilian-survival-reference-study.md) `6755525a2a7b` | L40,44,90 | C 계획/실제 배분, 귀환/생활 회복·실제 행동과 관계 결과. H 고정 장면과 과거 수치 비채택. INF-012, NPC-005, SOC-007, SOC-010. |
| [169](169-compound-civil-weather-and-water-state-study.md) `b756528860bb` | L11,21,33,36 | C 일반 날씨/이용 제한/개별 lot·건강 독립. 실제 물품 binding 미작성, 별개 토큰 소비를 해당 lot의 사용으로 소급 금지. ENV-006, HAZ-004, HAZ-005. |
| [170](170-compound-state-interaction-contract-and-use-constraint-study.md) `27ba7fd7a77e` | L21,48,56,67 | C 독립 원인·중복 효과 방지, 실제 평가와 개인 관측. 제한 없음의 관측≠안전. T typed guard 및 실제 통합 후속. HAZ-003, HAZ-008. REF-23. |
| [171](171-local-functional-profile-and-region-role-binding-study.md) `4ae08cc15ec0` | L11,33,47,58,62 | C 지역/국지 태그·역할과 실제 기능/재고 구분. H 14태그/9 layout·시작 역할 fixture는 제품 강제 아님. PLC-003, ENV-001. |
| [190](190-surface-light-and-indoor-environment-state-study.md) `b29b12d66291` | L7,32,50,67,73–75 | C 지면 잔류·일광/국지 밝기·실내/인공 조명 독립. H SWE/1RC/광량 등 정밀도는 193의 범위 정정 우선. ENV-002, ENV-003, ENV-004, ENV-006, ENV-008. |
| [193](193-survival-first-environment-scope-correction.md) `8dfb13cc7ea7` | L7,24,30,45,49 (§1 재사용) | C 생존 중심 최소 환경, 6축/국지/특수 기후는 후보, 선택 차이 없는 정밀 계산/표시 확대 금지. ENV-001, ENV-007, ENV-008, WEAR-003. |
| [208](208-vehicle-selected-layout-energy-and-mobility-contract-study.md) `14128196ef52` | L6,25,30–37,40–44 | C 실제 이동/좌석·화물·원천/권한/부대 기능, 확정 공급·중단의 비용. H 26배치/24동력/시험 상수 및 외부 출력·HEV 미정. MOV-004, MOV-005, VEH-003, VEH-006, VEH-007, VEH-008, HAZ-007. |
| [209](209-facility-service-and-emp-consequence-contract-study.md) `ecdb4ed6e5ca` | L8,11,28,31 | C 개별 기능/외부 공급·운영·실제 인계 분리. H EMP context_only/deferred, 실제 효과 후보 및 일률 파괴/생존 금지. HAZ-007, VEH-009, SVC-002, SVC-003. |
| [21](21-survivalism-duration-and-shelter-study.md) `71bf027383f3` | L4,35,43,60,63,69 | C 거처 기능/협력·갈등/실제 경보·수신. H 구체 등화·경계/기간·확률·안전 보장 아님. SHLT-001, SHLT-003, ENV-004. |
| [212](212-building-contamination-and-durable-consequence-study.md) `b744565eda47` | L11,22,25,28,31 | C 사건·잔류 구조/접근·실제 손실, 원천/lot·내용물/표면·평가/건강. H 실제 위험·효과·수치 승인 없음. HAZ-002, HAZ-003, HAZ-004, HAZ-008, MOVE-008, SVC-005. |
| [213](213-water-treatment-capability-and-safety-invariants-study.md) `8bbba3d1e16e` | L12,16,25,29,33 | C 처리와 음용/이용 판정·원인별 제한, 미평가≠안전. 7개 비활성·lot-섭취 연결 미작성. HAZ-004, HAZ-005, HAZ-008, FOOD-008. REF-23. |
| [22](22-disaster-services-and-community-study.md) `41efa312b2de` | L51,150,210,242,254 | C 서비스별 상태·복구/재중단/실제 수신과 손실 보존. H 과거 생산/기간은 D24/D27 종속. SVC-001, SVC-002, SVC-005, HAZ-006, SOC-002. |
| [220](220-geographic-release-architecture-and-source-reacquisition-study.md) `fcbfe4ede8e7` | L113–150,169–171 (§1 재사용) | C 사용자 OSM 기본 원천 채택, 미사용 보완의 필수 취득 해제. 실제 package/품질·권리 미완료. GAP-10/REF-09 재사용. RUN-004, RUN-007, DATA-005. |
| [221](221-geographic-quality-and-region-package-scope-study.md) `04651361f804` | L231–295 (§1/§4 재사용) | C 원천 후보/작성 장소/역할 및 실제 서비스·도착/통과·관측. H 접근 조건/패키지·표시 미정. REF-06/07 재사용. MAP-002, PLC-003, PLC-004, MOV-001, SVC-004. |
| [222](222-minimum-environment-and-scenario-scope-study.md) `dbfdd2da66b3` | L8–21 (§1 재사용) | C 지역·계절·현재 기상·지속 기후/서비스 축 독립. H 56일/7지역×4계절/6축 및 15/16/3 후보 미승인. GAP-11 재사용. RUN-006, SCOPE-002, ENV-007, ENV-008. |
| [232](232-first-support-selection-and-ration-opportunity-review.md) `4a7186485a7a` | L19–96,128,132–182 (249 §1~3 재사용) | C 6 목적/13 구성/23 operation과 실제 지원 구분, 실제 인계/섭취. GAP-14, CONFLICT-01, REF-18/19 재사용. 배급/돌봄 활성화 아님. USE-005, NEED-003, SVC-004, FOOD-003, ASCOPE-002. |
| [27](27-location-data-and-exploration-study.md) `4660a2d818c9` | L40–52,88,153,226,348 | C 5계층·개인 공개 범위, 외부 지도/GPS 인증 강제 금지, D26. H 초기 공개 및 과거 지도 원천 후보는 220 이후 상태 적용. MAP-001, MAP-003, MAP-007, INF-002. |
| [39](39-pokemon-go-and-hybrid-spatial-play-study.md) `f1168913cd92` | L147,157–193,256,297 | C 동일 공개 정책·요약 이동/비용·동행자·GPS 비강제. H 초기 지도 공개·장소/지도 중심 구조 미정. MAP-007, MAP-008, MOV-006, MOV-007. |
| [40](40-facility-economy-and-need-driven-expeditions-study.md) `0a29a77e376b` | L65,97,118,149,212 | C 시설 상태·조사 범위/원정 손실과 빈 결과·동의와 실제 이전. H 종이 사례 시간/물품/시장 규칙 비채택. PLC-005, PLC-007, TRD-001, TRD-002, TRD-007. |
| [51](51-shelter-mobility-and-relocation-study.md) `b1346c54c722` | L46,64–82,160,166 | C 실제 이동/비용·거처 수용/설치·남은 인물/자산·목표 분리, 이주 고정 퀘스트 아님. SHLT-004 수용문구 상충 가능(CONFLICT-02). MOV-004, MOV-005, SHLT-003, SHLT-004, SHLT-005, VEH-009. |
| [52](52-world-time-weather-sleep-and-field-supplies-study.md) `5e124b82c7b8` | L26,42–51,91 | C 실제 수면/기회/즉시 부담·관측 공백, 타인 활동/강제 비극 금지. H 수면량·게이지/효과 미정. NEED-004, NEED-005, NEED-006. |
| [54](54-cbrn-environmental-hazards-and-outbreak-response-study.md) `64ab1279c6be` | L24,30,38,55,74 | C 위해 종류·평가/접근·개인 건강/공중보건·지원. H 실제 전파·효과/의학·보호 기능 승인 없음. HAZ-003, HAZ-006, HAZ-008, ENV-005. |
| [56](56-building-facility-and-vehicle-catalogue-study.md) `ea898b908918` | L31,173,198,216 | C 형태/시설·역할/정확한 필요한 기능과 실제 이용·교통. H 과거 정본/실물 사양 및 대체는 별도 선정. PLC-001, PLC-005, MOV-008, VEH-010. |
| [57](57-road-terrain-and-environment-catalogue-study.md) `c7d62a0d6d6c` | L36,58,69,88 | C 도로 유형·실제 연결/모드·관측, 날씨≠일괄 차단/재개방 미인지. H 실물·이동 비용/경로 추천 미승인. MOV-001, MOV-002, MAP-009, ENV-002. |
| [61](61-fictional-interior-space-abstraction-study.md) `374b89fc7ce5` | L23,31–33,47,74,76 | C 가상 구역의 범위와 상세도/기능 참조에서 동일 자산·시간·인물 보존. H L1/반복층 표현·제작 미정. MAP-008, PLC-002, PLC-007, PLC-008. |
| [64](64-ecology-seasonal-livelihoods-and-precrisis-life-study.md) `46fc00deee09` | L5,120,174,201–203 | C D24 제외/유한 자연 획득·일상 자산 위치/고정 회차. H 과거 생산 모형 비채택. REF-13 재사용. NAT-001, NAT-002, NAT-004. |
| [66](66-domestic-support-seasonal-access-and-start-context-study.md) `6b97abbca088` | L41–65,141,160 | C 실제 거주/권한/기록·지원 판단, 필요한 단계만, 처리와 반환/보관 관계. H 국내 행정 절차/동반 승인/수치 비채택. SHLT-002, SVC-004, SVC-006, TRD-006. REF-24. |
| [71](71-regional-recovery-relocation-and-finite-goals-study.md) `8a05cb0e8993` | L21,83,105,128,153,205 | C 서비스 시간창·실제 이주/기능·완료 이력. H 작은 목표/지역 양·마감 미정, 복구 경영 자동 도입 금지. SHLT-003, SHLT-004, SHLT-007, SVC-005. |
| [72](72-finite-natural-resources-and-seasonal-acquisition-study.md) `81fa7c499ad5` | L6,71–82,121,150 | C 미발견/발견/실제 취득, 동일 대상 이동·유한량/명시 갱신, D24 유지. H 생태/획득 방식·확률/시간 미정. NAT-001, NAT-002, NAT-003, NAT-004. |
| [74](74-facility-vehicle-state-and-catalogue-binding-study.md) `6c078721cb6e` | L48,107,154,179,253 | C 실제 시설/차량/권리/공유 원천·상태와 대여. H 외부 공급은 선택 후보, 생산 필터 유지. VEH-002, VEH-003, SVC-002, SVC-003, TRD-006. |
| [90](90-location-based-games-and-fixed-region-scope-survey.md) `29b214d1e499` | L19–31,35,52,66,70 | C 고정 지역/현재 도달/패키지·권리/전체 오프라인 조건, GPS 비강제. H 면적/렌더러/LOD 도입 미정. DATA-001, DATA-002, DATA-005, DEV-002, EXP-002. REF-25. |

### 7.2 실질적 문구 상충 및 필요 보강

| ID | 근거 및 관련 행 | 변경 후보 |
|---|---|---|
| CONFLICT-02 | 51 L64–82,71 L21,83; SHLT-004 ↔ MOV-004, MOV-005, ACT-006, SHLT-005 | SHLT-004 acceptance의 “도착 후 수용 거절 또는 기능 미개시인 경우 원래 상태에서 실제 비용만 보존”은 이미 확정한 위치/하역/결과를 출발지로 되돌리는 것으로 읽힐 수 있음. 수정 후보: 실제 확정한 이동·현재 위치·하역·자산·시간/비용을 유지하고 성립하지 않은 수용·이용/설치만 미완료로 기록. 실제 회항은 별도 행동. 수용 기능/시간 승인 아님. |
| GAP-16 | 08 L55–59,90 L19–31; DATA-001, DATA-002, DATA-006, RUN-005 | 실제 위치/방문 기록과 이를 유추할 공간 인덱스가 로그·공유 화면/내보내기에 기본 공개되지 않도록 명시. 선택적 사용/최소 수집, 활성 회차의 고정 판본·삭제 정책 독립. 반례: 생활권 기능 거절 또는 기록 공유를 선택하지 않은 경우 실제 집/직장·동선이 자동 출력되지 않음. 보존·동기화·공유 기능 선정 아님. |
| REF-23 | 170 L56,213 L25,29,212 L25; HAZ-005, HAZ-008, FOOD-008 | 현재 확인한 제한/평가 없음과 특정 목적의 이용 허가, 알려진 음용 금지와 더 넓은 사용 제한을 구별. 원인·범위별 실제 권위 평가와 관측 후 해제. 한 제한 해제/처리 완료/무경고가 모든 목적의 안전·허용을 의미하지 않음. 실제 위험 판정/정수법 안내·의학 효과 승인 없음. |
| REF-24 | 66 L41–65,74 L48; SVC-004, SVC-006, MOVE-004, TRD-006 | 지원 기록/실제 상태/기관 판단 불일치와 지원별 인계, 맡긴 물품의 처리 완료와 반환 구분. 반환 전 실제 보관 주체·위치 유지, 이용자 보유로 순간 복제 금지. 모든 지원에 행정 단계를 강제하지 않음. 실제 세탁/지원 operation 보류. |
| REF-25 | 90 L19–31,52; RUN-004, RUN-007, MAP-008, MAP-009, DEV-002 | 원본 추출 buffer/렌더 범위와 승인된 이동·지원 영역, 인물의 알려진 도달 범위 분리. 외곽 표시/캐시로 새 이동·패키지·지역 생성 금지. 외곽 정책·실제 지원 지역·오프라인 사양 미승인. |
| REF-26 | 08 L29–41,27 L40–52,39 L157–193; MAP-003, MAP-007, RUN-005, DATA-001 | 외부 지도 열람 DRM/현실 방문 인증·GPS 전용 핵심 보상으로 사실상 강제하지 않음. 초기 친숙함 후보와 게임 내 신규 관측은 별개. 초기 공개 수준/생활권 기록 채택 미정. |

기존 GAP-01~15/REF-01~22 및 CONFLICT-01 보존. 추가 GAP-16/REF-23~26/CONFLICT-02는 v0.7의 기존 행 보강 후보. 새 위치 수집·GIS/기상·위해 모델·실제 지원·화면 승인 없음.

### 7.3 누적과 수렴

직접 연결147개 중 자산/행동47(249 §2/§5)+공간/환경36(본 절)=83개 원천의 지정 조항/주요 근거 처분, 남은64개(캐릭터/사회·회차·표현·정보·권위). 기존 미연결12(248), 미처분71(245~247 §2) 선별 기록과 분모 구분. 모든 edge 및 구조화 대상/개별 행동 판정의 전수 의미 감사 미완료. 기존359행/상태/장부 불변, 누적 GAP16/REF26/CONFLICT2. 실제 사람/제품/권리/지원 실행 검증 없음. 다음 남은64개에서 선택을 바꾸는 의미/권위 공백만 대조하고 기존 연구 반복을 피하면서 구조화 대상 검수/v0.7 통합으로 수렴. R10-3 미착수, #12/#13 open, U21/P1 R6/P2-E/P3/실제 OSM 패키지·권리/카탈로그 gate 유지.
