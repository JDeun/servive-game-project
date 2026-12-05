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
