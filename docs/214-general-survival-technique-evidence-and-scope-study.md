# U221 — 일반 생존 기술·속설·조건부 지원 범위 연구

2026-12-04 KST · 기준 U220 `ba5fefdda4efb3f1a4b0d7a41b16357a863c459e`. 사용자 요청: 화생방 이외 일반 생존 기술 조사. [구조화 조사 장부](research-data/u221-general-survival-technique-review-v0.1-2026-12-04.json) · [감사 코드](../experiments/u221-general-survival-technique-audit.mjs). 기존 U144의 28개 주제, U92 유한 자연 획득, U200 생존 중심 환경, U50 건강, U44 식품, U49 시계/수면, U220 식수의 기술별 조건을 연결한다. 새로운 세계 사건/정본 정의/제품 행동을 추가하지 않는다. 12군 37행은 연구 routing이며 전체 기술 목록 또는 실제 구현 완성 아님.

## 1. 근거와 한계
- S01 [NPS — Ten Essentials](https://www.nps.gov/articles/10essentials.htm?prId=0009): 항법·의복·광원·응급물품·불·수리·식량·식수·거처의 준비 기능; 도구 보유와 사용 능력 구별. 2026-12-04 공개 HTML 검색 본문 확인.
- S02 [CDC — How to Make Water Safe in an Emergency](https://www.cdc.gov/water-emergency/about/index.html): 식수의 용도별 안전과 오염 평가; U220의 정수 제한 유지. 2026-12-04 공개 HTML 검색 본문 확인.
- S03 [CDC — Avoiding Carbon Monoxide Poisoning](https://www.cdc.gov/natural-disasters/psa-toolkit/avoiding-carbon-monoxide-poisoning.html): 실내 연소 장비의 일산화탄소 위해; 정상 작동과 거처 안전 구별. 2026-12-04 공개 HTML 검색 본문 확인.
- S04 [CDC — Preventing Hypothermia](https://www.cdc.gov/winter-weather/prevention/index.html): 젖음·의복·추위·피로와 저체온 위험; 단순 기온만으로 판단하지 않음. 2026-12-04 공개 HTML 검색 본문 확인.
- S05 [CDC — About Heat and Your Health](https://www.cdc.gov/heat-health/about/index.html): 그늘·휴식·활동 시간·수분·냉방의 조건부 역할. 2026-12-04 공개 HTML 검색 본문 확인.
- S06 [CDC — Discarding Food After a Power Outage](https://www.cdc.gov/natural-disasters/psa-toolkit/discarding-food-after-a-power-outage.html): 냉장 식품의 정전 이력, 맛으로 안전을 평가하지 않음. 2026-12-04 공개 HTML 검색 본문 확인.
- S07 [USDA FSIS — Why is it a food safety concern to dry meat without cooking it first?](https://ask.fsis.usda.gov/article/Why-is-it-a-food-safety-concern-to-dry-meat-without-cooking-it-first): 단순 건조가 안전한 보존을 보장하지 않음; 처리 이력의 필요. 2026-12-04 공개 HTML 검색 본문 확인.
- S08 [식품의약품안전처 — 열린마루 2024년 6월호 독버섯 판별상식](https://www.mfds.go.kr/webzine/202406/sub03.html): 색·찢어짐·곤충 흔적 등 민간 속설로 식용 여부 확정 금지. 2026-12-04 공개 HTML 검색 본문 확인.
- S09 [FDA — Investigation of Illnesses: Morel Mushrooms](https://www.fda.gov/food/outbreaks-foodborne-illness/investigation-illnesses-morel-mushrooms-may-2023): 식재료 정확 식별과 조리 후에도 남을 수 있는 위해 구별. 2026-12-04 공개 HTML 검색 본문 확인.
- S10 [CDC — Guidelines for Personal Hygiene During an Emergency](https://www.cdc.gov/water-emergency/safety/guidelines-for-personal-hygiene-during-an-emergency.html): 위생 용도, 깨끗한 물·비누, 오염수 접촉 및 상처 보호, 제한. 2026-12-04 공개 HTML 검색 본문 확인.
- S11 [AHA / American Red Cross — 2024 First Aid Guidelines](https://cpr.heart.org/en/resuscitation-science/2024-first-aid-guidelines): 초기 평가·응급 지원·훈련/장비/상황에 따른 응급처치 한계; 전문 치료와 구별. 2026-12-04 공개 HTML 검색 본문 확인.
- S12 [NPS — Outdoor Emergency Plan](https://www.nps.gov/articles/gtgemergencyplan.htm): 조난 시 위치 확인·안전한 경로·도움 요청·대기와 즉각 위험의 조건부 관계. 2026-12-04 공개 HTML 검색 본문 확인.
- S13 [NPS — Safety — Grand Teton National Park](https://www.nps.gov/grte/planyourvisit/safety.htm): 구조 신호·정확한 위치·구조의 불확실성. 2026-12-04 공개 HTML 검색 본문 확인.
- S14 [행정안전부 국민안전24 — 침수 국민행동요령](https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=inundation&menuSn=4): 지하공간·차량·교량·침수 시 접근 제한과 대피. 2026-12-04 공개 HTML 검색 본문 확인.
- S15 [NOAA NWS — Turn Around Don't Drown](https://www.weather.gov/tsa/hydro_tadd): 침수 도로는 도로 상태와 통행 위험을 알 수 없음; 거리 최단 경로 우선 금지. 2026-12-04 공개 HTML 검색 본문 확인.
- S16 [행정안전부 국민안전24 — 산불 국민행동요령](https://safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?actsHeaderTitle=%EC%82%B0%EB%B6%88&category=forestFires&menuSn=4): 건조·바람·화기 제한과 신고, 불 사용의 환경적 제약. 2026-12-04 공개 HTML 검색 본문 확인.
- S17 [행정안전부 국민안전24 — 한파 국민행동요령](https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=coldWave&menuSn=4): 한국 생활권 보온·취약 인물·동파/도로·이동 조건. 2026-12-04 공개 HTML 검색 본문 확인.
공식 자료의 정성적 역할과 반례만 사용한다. 연결 PDF/영상/생존 예능 시청 또는 원작 직접 플레이 없음. 전문 구조/의학/독성·정밀 환경/수렵·무기/함정·실제 제조나 복구 절차, 수치/안전 기준의 게임 변환은 제외. 미국 자료는 일반 개념이며 한국 법규·서비스·생태의 근거로 전용하지 않는다.

## 2. 공통 기술 분류
| 기술 | 전제 | 결과 후보 | 핵심 제한 | 처분 |
| --- | --- | --- | --- | --- |
| 채집/급수/인수 | source, finite lot, access, container, actor knowledge | transfer existing quantity and source lineage | source label or rain never certifies safety | reuse_U220 |
| 끓이기·여과·녹이기 | exact U220 capability, selected inputs | matching authored effect only | no universal potability or automatic hold removal | reuse_U220 |
| 밀봉·보관·재배분 | actual container, contents, capacity, source | preserve lot and history | no free refill or all-use safety | reuse_U220 |
| 점화 및 취사 열원 | actual authorized equipment, fuel, site, conditions | bounded heat function | no generic ignition success or hazard-free use | selected_candidate |
| 거처 난방 | compatible heater, fuel or power, space suitability | bounded thermal service | combustion in unsuitable enclosed space blocked; no ventilation recipe | selected_candidate |
| 조명과 전원 | working light, finite power, current mode | temporary visibility | no automatic unlimited light | selected_candidate |
| 의복·겹쳐 입기 | fit, insulation, actual dry/wet state | change wearing and thermal support | clothing count alone not protection | selected_candidate |
| 젖은 옷 교체·건조 | actual spare/drying space, time, access | explicit wetness change | no instantaneous drying or injury cure | selected_candidate |
| 그늘·휴식·냉방 | site, time, actual available service | reduce selected thermal burden | no immunity to heat illness | selected_candidate |
| 기존 건물 거처 확보 | U219 structure, holds, occupancy, permission | usable shelter candidate | intact appearance not safety | selected_candidate |
| 텐트·타프·침구 | actual item/config, footprint, weather, access | selected cover/rest capacity | no guaranteed warmth or unlimited occupancy | selected_candidate |
| 거처 포기/이주 | route, destination, transport, companion needs | move same actors/assets | no teleport or auto-supplies | selected_candidate |
| 기존 식량 탐색/수령 | finite stock, access, search and rights | actual transfer or no discovery | no replenishment from place label | selected_candidate |
| 제한적 자연 채집 | authored finite candidate, season, identification, access | identified/unknown finite output | folk identification and cooking not safety proof | conditional_candidate |
| 제한적 수렵 | D24 bounded authored acquisition, actual candidate | abstract finite outcome only | no method, trap, weapon or animal population model | conditional_candidate |
| 낚시/어업 | D24 excludes fishing and fisheries | none | no scope expansion by generic survival label | excluded_D24 |
| 조리 및 재가열 | supported food, actual heat/time/tools | selected preparation/quality change | not all toxins/spoilage removed | selected_candidate |
| 건조·염장 등 보존 | reviewed food-specific process, resources | selected preservation state | dryness alone not food safety; exact process deferred | deferred_specific_method |
| 냉장·냉동·냉각 | actual storage, power, history | conditional preservation | restored power not undo previous quality loss | selected_candidate |
| 부상 확인과 도움 요청 | available observations, safety, knowledge | triage/support request | no full diagnosis from a single stat | selected_candidate |
| 일반 응급처치 | selected training, kit, actual condition | authored limited initial support | not definitive treatment or guaranteed recovery | conditional_candidate |
| 환자 지원/이송 | route, receiving service, consent, capacity | handover or transport | no automatic ambulance or healing | selected_candidate |
| 손·생활도구 세척 | purpose-appropriate water and supplies | selected hygiene state | not universal disinfectant or decontamination | selected_candidate |
| 배설물·쓰레기 분리 | actual space, container, finite disposal role | relocate/contain existing waste | no deletion or disease reset | selected_candidate |
| 상처 관리 | actual condition, selected supplies, support | limited care | no automatic infection cure | conditional_candidate |
| 지도·나침반·GPS와 위치 확인 | actual tool/function and actor knowledge | bounded location/route observation | map data not current traversability | selected_candidate |
| 우회·대기·재탐색 | observed and actual route, access, time | route selection and time cost | vehicle or shortest distance not flood clearance | selected_candidate |
| 조난 시 이동 또는 대기 | current shelter/urgent danger/rescue context | conditional decision set | neither stay nor move is universally best | selected_candidate |
| 의복/가방/물품 수리 | exact compatible target, part, tool, time | selected partial function repair | no generic repair-all | reuse_existing |
| 생활물품 전용 | actual asset, compatible role, finite source | role change or limited material output | no duplication of source or new item from name | reuse_existing |
| 짐 재배치·포기 | actual mass, volume, actor and container | move same asset, change burden | no weight reset or duplicate inventories | reuse_existing |
| 호루라기·조명·가시적 구조 신호 | actual means, actor, time, possible receiver | signal emitted or not | emission != received != rescue | selected_candidate |
| 라디오·전화·공지 확인 | working channel, power, receiver, conditions | actor-specific receipt | no global knowledge update | reuse_existing |
| 도움 요청/약속·재회 | actual counterpart and communication | request or coordinated action | no guaranteed assistance | selected_candidate |
| 수면·휴식 | actual location, occupancy, time, interruption | selected recovery opportunity | not instant full recovery | reuse_existing |
| 활동량·휴식·작업 우선순위 | time, burden, weather, health | resource and effort tradeoff | no fixed universal 333 clock | selected_candidate |
| 상황 평가·불안·협의 | actual character knowledge/condition/relationships | decision and support candidates | no always-correct expertise or omniscience | reuse_existing |

조건·실제 입력·기존 행동·결과/비용·관측·위험·불확실성·원천 보존을 한 기술 계약으로 연결. 경험/직업은 숙련과 지식 차이의 입력일 뿐 확정 결과 또는 안전 인증이 아님. 불/연료/조리/난방, 열·습기·옷/쉼터, 냉각/식량 변질, 위생/응급지원, 위치/경로/구조 신호의 대표 조건 반례를 우선. 장기간 자급 생산 확대 금지. **기존 D24의 농업·어업·낚시·양식·축산 제외는 보존한다.** 제한적 유한 채집/수렵은 기존 허용 후보의 범위만 유지. 낚시 추가는 별도 범위 변경 요구가 있을 때 검토.

## 3. 우선 후속 연구
- U222: 실제 조건에서 효과가 달라지는 열원·보온/폭염·거처·식량 처리·이동/구조·위생/응급지원의 소수 비교와 기존 카탈로그/행동 ID 연결. 일반 기술 목록을 끝없이 늘리지 않는다.
- 일반적으로 알려진 속설/과장된 기술은 효과 보장 규칙으로 사용하지 않는다. 식수의 U220 gate, 야생 식재료 안전 판별의 불확실성, 가열/건조가 만능이 아님, 실내 부적합 연소, 정전 복구 후 기존 품질 손실, 침수 구간 접근, 구조 대기와 즉각 위험의 구분 등. 실제 위험을 판단하는 매뉴얼은 아니다.
- 기술별 구체 장비·상태·소모/시간/실패/지식 계약은 기존 CAT/T 및 G05에 인계. 사용자의 도덕적/위험 감수 선택을 자동 강제하지 않는다. 제품 동결 U21, P1 R6, P2-E 마지막/P3 보류, 443정본·31규칙/1119칸 유지.

## 4. 검증 및 한계
12군/37행/공식 근거17건/고정 입력8개. connector JS 33/33 통과(정적 14항목 및 작성한 route 반례19). 이는 문서/분류 정합과 최소 조건 차이를 확인한 것뿐이며 실제 행동·시간·물품·물리·의학·위험 예측·플레이 결과 검증 아님. native CLI 작성, 이번 커밋에서는 미실행. 사용 기술의 최종 선정/정량 검증 및 전체 G05/G06/G07 미완료. 별도 신규 정본/브랜치/PR/제품 기능 없음.
