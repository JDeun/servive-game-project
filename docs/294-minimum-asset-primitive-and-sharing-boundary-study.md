# R11/R12 — 에셋 추상화 및 최소 원본 구성 연구 (2026-12-07)

기준 `d356626f41a5e36ae500678320e9812af54ebfaa` · [293](293-resource-efficient-asset-architecture-study.md) · [292](292-current-design-system.md) · [전수 대조 JSON](research-data/asset-abstraction-catalogue-review-v0.1-2026-12-07.json). 사용자 요청에 따라 293의 기존 120행 routing을 유지하면서 정본 카탈로그 443개에 표현 추상화 검토 경로를 연결한다. U225의 disposition과 U232의 정의/비활성 구성/operation, 기존 13 직접 제작 후보와 15 맥락은 변경하지 않는다. 실제 제작·MVP 선정·권리/엔진/화풍·수량 동결 없음.

## 1. 추상화 계약

**Definition → representation role → visual/audio primitive → compatible recipe → authorized view**. 같은 기능군이라고 같은 그림이 아니고, 동일 형상이라도 기능/사용 권한이 같지 않다. 재사용 bucket은 원본 수가 아니라 형상·부분 텍스처·조립 anchor·색채·음향 원천을 공유할지 검토하는 묶음이다. 공유 원본을 실제 선정할 때는 다음 조건을 함께 통과해야 한다.

- 사용 자리, 시점/스케일/crop, 알파, anchor, 레이어 순서가 호환된다. 필요한 경우 별도의 출력·형상.
- 관측된 의미·기능 식별성 보존: 명칭, 규격, 현재 관측 상태, 접근/예약/실행 구분은 UI 데이터. 숨은 세계 사실을 렌더 recipe로 전달하지 않는다.
- 전지, 약품, 보호·위생, 물 처리/식수와 비식용 용기 등 안전/호환에 영향을 주는 항목은 색상만으로 구분 금지. 필요한 형태·명시 텍스트·기호 분리.
- 실제 권리, 출처/판본 및 승인된 슬롯, 실제 품질과 성능을 확인한다. 조건 실패 시 별도 검수된 원본 또는 중립 대체. 새 원본은 실제 기능·식별성/화풍 요구가 증명될 때만 추가한다.
- 직접 제작 계획 기존 13 외 430에 제작 할당하지 않는다. 검토 경로/primitive bucket은 실제 파일·에셋 ID/수량·기능 채택이 아니다. reference-only·D24 excluded·background-only·output-only의 기능적 제한 유지.

## 2. 카탈로그 전체 대조

U225 staticRows와 U232 definitions의 typed key 조인 및 원래 disposition 보존. 총 443: 아이템 253(variant185, category12/family55/component1), 공간·시설 115(form18/zone17/facility55/distribution12/assembly7/group6), 이동 75(vehicle variant39/body19/powertrain9/service8). family/category/분포/동력/서비스/assembly 등은 별도 제품 그림 수로 집계하지 않는다.

| 검토 경로 | 행 |
|---|---:|
| `background_only_no_function` | 7 |
| `shell_role_review_if_admitted` | 16 |
| `reference_only_no_production` | 145 |
| `interior_role_review_if_admitted` | 15 |
| `semantic_marker_review_if_admitted` | 52 |
| `primitive_share_review` | 73 |
| `distinct_silhouette_review_if_admitted` | 91 |
| `excluded_no_production` | 3 |
| `output_only_primitive_review` | 2 |
| `body_primitive_review_if_admitted` | 39 |
| 합계 | 443 |

### 2.1 물품 — 공유 가능한 primitive와 구분 기준

185 variant의 실제 ID를 검토하여 25개 부분 형상/재질 묶음을 후보화했다. 기존 disposition gate 적용 후 75개 variant가 25개 review bucket의 검토 대상이다. 나머지는 별도 형상 검토/원래 보류·제외·참조이며 원본 제작 할당 아님.

| primitive review | 실제 정의 수(원래 후보 포함) | 예시/조건 |
|---|---:|---|
| sealed-water-bottle | 4 | same package family, adjust actual silhouette/label for capacity; seal, volume, observed contents separately; do not merge reusable container |
| flat-food-pouch | 2 | similar outer package only; preparation and contents explicit; no assumption of readiness from icon |
| field-meal-package | 3 | outer box/pouch subparts only; heating/reconstitution and readiness remain distinct; actual component contents not inferred |
| dry-staple-package | 2 | package only; cooking/water requirements and content explicit |
| rolled-dressing | 2 | common roll geometry with wrapping material/label distinction; sterile and elastic properties explicit only when observed |
| flat-dressing-package | 2 | flat pack primitive only, exact dressing name and use explicit |
| small-cell-form | 2 | shared outline/mask only if exact geometry compatible; A/B distinguished by shape/mark/text, actual fit and energy authoritative |
| portable-radio-housing | 2 | case primitive only; broadcast receiver vs two-way radio must be distinct actionable glyph/shape and text |
| backpack-outline | 3 | shared attachment/strap/outline kit only; size, layout and attachability remain distinct, no physical fit from sprite |
| glove-outline | 2 | shared outline primitive, fabric vs disposable medical material and role visibly distinct |
| folded-fabric-outline | 2 | common cloth folds only; size/use text and distinct silhouette when needed |
| shirt-outline | 4 | base garment geometry only; cut, pocket layout, fabric differences when actionable |
| trouser-outline | 5 | geometry kit; pockets/attachment/condition actual data, silhouette variants if needed |
| jacket-outline | 4 | geometry kit; insulation/compatibility and actual fit explicit; rain shell remains separately reviewed |
| midlayer-outline | 3 | shared garment primitive only; liner vs independent garment must be distinguishable |
| shoe-outline | 3 | common footwear primitive; tread and form changes where needed, no compatibility assumption |
| paper-booklet-outline | 3 | cover/page geometry; actual content/ownership not inferred |
| paper-sheet-outline | 2 | sheet primitive only; distinguish letter from map and disclose content only on authorized read |
| card-outline | 2 | rectangle primitive; exact permission/exchange purpose and issuer via text, never interchangeable |
| plastic-bottle-container | 5 | bottle geometry primitive only, no single identical finished icon for water, detergent, disinfectant, saline; exact label and shape, never infer potability |
| simple-storage-box | 3 | shared box primitive; capacity/closure/food-safe/preservation properties separate; different geometry when needed |
| rolled-tape-outline | 2 | roll primitive only; medical and repair role/name clearly distinct |
| medicine-generic-pack | 8 | generic outer packaging primitive only; dosage form and identity not assumed from broad class; exact observed labels, no treatment advice or equivalence; topical/insulin/respiratory separate review |
| flat-hygiene-pack | 3 | outer packet primitive, distinguish products by visible form/name and use |
| recovered-scrap | 2 | common fragment texture recipe only; paper/textile distinguish, output-only remains output-only |

특히 밀봉 생수 4개 규격은 공통 병 형태를 검토하되 재사용 물통과 동일 제품 그림으로 강제하지 않는다. 소형 전지 A/B는 형태 primitive만 검토하며 실제 호환·에너지 단위를 그대로 표시한다. 물통/세척제/소독제 등은 병 geometry를 재사용하더라도 물과 약품을 혼동하는 완성 아이콘은 금지. 가위/손전등/매트 등 기존 비교 원본은 무리하게 합치지 않는다. 원래 13 구성의 direct planningId는 모두 그대로다.

### 2.2 차량 — 차체·동력·구성의 분리

39 variant를 19 기존 body taxonomy 후보에 대응했다. 예시: 세단 4, SUV 6, 경차 2, 버스 2, 소형 화물차 3, 승합/화물 밴 각각 2. 공유 가능 범위는 외관의 body primitive이며 엔진/배터리·충전/연료·EMP, 실제 좌석·수납·접근성은 관측된 권위 데이터. 19는 최종 실물 이미지 수나 모든 body의 채택이 아니다. 접이식/일반 자전거, 화물/승객 밴 및 특별 설비/차체 모양이 중요한 경우 별도 geometry. 외부 silhouette로 좌석/짐칸의 실제 구조를 추정하지 않는다. 변형의 차체 연결은 ID/명칭을 통한 이번 연구 후보이지 물리 호환 데이터 변경이 아니다.

### 2.3 공간·시설 — shell, zone, service 독립

18 건물형을 11 shell role 검토군, 17 zone을 14 interior role 검토군으로 대응. 기존 6 기본 scene 역할에 속하는지 실제 구도/용도에 따라 검토한다. shell의 아파트/상가/업무형은 외관 묶음이지 내부 방 layout 확정이 아니다. 실내 주거·공용·판매·서비스·외부는 기존 15 contextLink를 그대로 이용하고, 위생·보관·지하·주차·작업 등은 실제 지원 및 고유한 선택 조건이 선정될 때만 새로운 scene/prop 검토. 알려지지 않은 공간은 중립 대체.

55 시설은 기존 roleGroup을 공유 marker 검토 경로로 대응. 예: 소매는 소형/대형/공동 시장의 실제 관측 명칭·서비스 상태를 별도 표시; 의료와 돌봄/공적 지원은 실제 기능·접근이 다르므로 같은 marker로 확정하지 않는다. OSM polygon은 외관/내부 실사 에셋이 아니며 facility 역할·현장 운영·실제 재고와 분리. 농업/생산은 D24 배경만, 서비스나 재배 기능을 부여하지 않는다.

## 3. 인물/UI/환경·음향의 최소 원본 전략

이 부분은 정본 물품/시설 443개와 다른 영역이므로 기존 120 planningId의 표현 책임을 재사용한다.

| 영역 | 공유 최소 단위 후보 | 분리 조건 |
|---|---|---|
| NPC | identity master, crop, 같은 pose/anchor의 의복·가방 layer | 주요 인물 식별 실패/다른 시점·체형·자세; 실제 착용/관측된 상태만 |
| 장면 | 고정 배경/부분 prop/공통 조명·기상·보이는 흔적 recipe | 실내/실외·소실점·가림·광원 충돌; 관측 불가 상태 금지 |
| UI | vector path/token, 의미별 icon, nine-slice/컴포넌트 | semantic action/상태 차이, 색상 외 구분 |
| 환경음 | room/outside/wind/rain/device loop의 mix와 감쇠 | 소리 출처 및 청취 가능 여부/공간 차이 |
| 행동음 | action+material family; 동일 의미의 공통 소리 및 제한적 변조 | 실패/접수/완료·실제 수신의 구분 유지 |
| 음악 | 공통 motif/neutral-tension-relief section, entry/end reuse 및 silence | 실제 청취 피로·전환·정보 비누출; stem 증가는 선택적 |
| 대사 | 텍스트/공통 템플릿; voice deferred | 실제 발화·인물 identity/허용 정보·접근성. 음성 일괄 생성 제외 |

기본 후보는 기존 plan의 actor.identity/crop/generic, variant.*, map.*, ui.*, icon.*, amb.*, sfx.*, ui-sound.*, music.*, voice.*, text.*. 현재 AUD-02 실제 cue 및 UI cue를 임의 병합하지 않는다. 행동/재질 primitive 분해는 의미가 동일함을 검증하는 방법이지 새 행동이나 음원 수 확정이 아니다.

## 4. 원본 최소화 절차와 평가

선정된 지원 범위/슬롯의 요구 집합 R을 먼저 정한다. 원본 후보 m의 표현 가능 집합 C(m)은 호환·관측 guard·실제 식별성·권리 확인을 통과한 경우만 등록. 필요한 R 전체를 포괄하되 독립 제작, 파생, 파일 bytes, 검수 시간 및 실행 비용을 각각 최소화하는 문제로 관리한다. 단순 set cover는 후보 제안에 한정; 품질 hard constraint를 비용과 교환하지 않으며, 검증되지 않은 pair를 연결하거나 추이적 동치로 자동 병합하지 않는다. 같은 원본 선택이 합성 부하/QA를 높일 수 있으므로 단일 파일 수 최소화 금지. 선택·검수 후 manifest는 stable masterId/version, recipe, crop/anchor, visibility, export profile, file hash, fallback, rights evidence를 사용. 293 RE01~06에 실제 비교를 연결한다.

### 4.1 작은 사례의 비교 (산술, 실제 제작 아님)

- 4 생수 규격: 4 독립 완성 이미지 vs 공통 병 primitive 1 + 4 규격 recipe 후보. 실제 비율/형상이 달라 독립 원본이 필요할 수 있음. 3개의 실제 파일 감소를 확정하지 않음.
- 세단 4 + SUV 6: 10 variant vs 2 차체 외관 review bucket + 10 관측 가능한 동력/구성 표현; 실제 그릴/충전구/형상/seat layout 차이 검수. 2 이미지로 확정하지 않음.
- 시설 55는 marker 역할 공유 검토 가능; 정확한 종류/상태/기능은 권위 UI. 기존 5 기본 marker 후보와 별개로 모든 서비스에 개별 신규 marker 요구 없음.

## 5. 이번 검사 및 다음

전수 typed key 443, 원래 disposition·정의 pointer 일치, item membership/차체/공간/시설 대응, 기존 13 직접 연결과 15 context, 비활성 flag, 기존 120 routing 보존의 10/10 정적 검사 통과. 실제 아트·음원·기능/제품 코드·렌더/빌드/성능·권리·사람 검증 없음. 기존 443 정의와 120 계획 수정 없음, 실제 수량 null, U21 유지, #13/#14 open.

다음 연구는 위 primitive/recipe의 **실제 표현 호환성 및 재사용 예외 규칙**을 명세한다. 특히 palette/material, 좌표·mask·anchor, visibility/occlusion, 텍스처 packing, export profile과 음향 loop/cue의 경계를 공통 계약으로 정리한다. 새로운 전체 에셋 생성/제품 개발 대신 기존 비교 범위의 테스트 계획을 구체화한다.
