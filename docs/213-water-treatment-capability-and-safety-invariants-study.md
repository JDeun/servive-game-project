# U220 — 식수 처리의 유형별 한계와 필수 회귀 불변식

2026-12-04 KST · U219 `1d10c0ef9333e73b6c426ac21002e34f018d934f` 후속. 사용자 우선 요구: 끓이기, 빗물·이슬·눈/얼음, 임시 모래·자갈·숯 필터 등 일반 야외 생존 지식이 화생방 환경에서 만능이 되지 않도록 중점 반영. [구조화 계약](research-data/u220-water-treatment-capability-and-safety-invariants-v0.1-2026-12-04.json) · [실험](../experiments/u220-water-treatment-invariants-lab.mjs). U184/U213/U219 재사용. G05 지원 범위 중 식수 우선 부분으로 연구 순서를 좁혔다. 기존 P1 R6, U21/D24~27, P2-E 마지막/P3 보류, 정본443·미정31/1119 유지.

## 1. 공식 근거
- [CDC — Food, Drinking Water, and Medicine Safety in a Radiation Emergency](https://www.cdc.gov/radiation-emergencies/safety/food-drinking-water-medicine-safety.html) · Boiling does not remove radioactive material; separate sealed contents and external packaging; official testing. · 2026-12-04 공개 HTML 확인.
- [CDC — About Water Treatment Options When Hiking, Camping, or Traveling](https://www.cdc.gov/drinking-water/prevention/water-treatment-hiking-camping-traveling.html) · Boiling kills germs; boiling/disinfection does not make water with harmful chemicals, toxins or radioactive material safe. · 2026-12-04 공개 HTML 확인.
- [CDC — About Choosing Home Water Filters](https://www.cdc.gov/drinking-water/prevention/about-choosing-home-water-filters.html) · Filters have different capabilities; choose against identified contaminants, not the filter label. · 2026-12-04 공개 HTML 확인.
- [CDC — Collecting Rainwater and Your Health: An Overview](https://www.cdc.gov/drinking-water/about/collecting-rainwater-and-your-health-an-overview.html) · Rainwater can contain germs and chemicals from air, surfaces and storage; mixing can contaminate treated water. · 2026-12-04 공개 HTML 확인.
- [CDC — Drinking Water Advisories: An Overview](https://www.cdc.gov/water-emergency/about/drinking-water-advisories-an-overview.html) · Boil-water, do-not-drink and do-not-use advisories differ; boiling does not address harmful chemicals/toxins. · 2026-12-04 공개 HTML 확인.
- [CDC — Household Water Treatment](https://www.cdc.gov/global-water-sanitation-hygiene/about/about-household-water-treatment.html) · Boiling, chlorine and sunlight do not remove chemicals; method choice depends on conditions. · 2026-12-04 공개 HTML 확인.
실제 식수의 검사·사용은 관계기관 지침에 따른다. 실제 오염 성분·제거율·검출/노출량·방법별 상세 조건·정수법 제조/제염·치료 절차를 게임 연구에서 계산하거나 안내하지 않는다. 특별한 전문 설비의 효과를 모두 불가능으로 일반화하지도 않는다. 현재 범위의 미검증 장비에는 효과 없음이 아니라 호환/성능 미확인 및 실행 보류를 적용한다.

## 2. 필수 불변식

식수원의 종류(상수도/하천·저수지/우물/빗물/이슬/눈·얼음/기존 저장수)는 오염의 증거도 안전 인증도 아니다. lot ID·원천·채집/보관 이력·수량, 탁도/외관, 유형별 위해 원인, 내용물/외부 표면 및 개인 관측/평가를 분리한다. U219 별도 hold와 source lineage 유지. 현재 연구는 합성 위해 6축(부유물, 일반 미생물 A, 미확인 생물학적 위해, 화학, 방사성, 미확인)만 비교한다. 실제 agent 분류/안전 판정이 아니다.

| 처리 후보 | 선택 비교 효과 | 보류/불변 |
| --- | --- | --- |
| 끓이기 | 합성 ordinary_microbial_A에 한해 처리 후보 | 화학/방사성/미확인 생물학적/미확인 원인 그대로, 식수 판정 자동 부여 금지 |
| 임시 여과 | 합성 visible_sediment_A 및 외관 변화 | 나머지 모든 위험 보존, 실제 제작법 없음 |
| 휴대 필터/정수제/시설 | 구체 호환/능력·작동 조건 미정 | generic 효과/안전 부여 없음 |
| 채집/녹이기 | 획득/형태 변화 역할 | 수질 정화가 아님, 실제 채집/물질 전이 구현 보류 |

처리 성공과 음용 가능 판정 분리. 유한 자원과 시간/도구 소모는 추후 실제 task contract가 필요한 부분이며 이번 수량 비교에는 임의 비용을 쓰지 않았다. 복합 오염은 일부 처리 후에도 나머지 원인을 유지하며 반복 끓이기/여과로 누적 만능 효과 없음. 공식 끓이기 안내, 음용 금지, 사용 금지의 범위/원인/목적/판본을 구별. 음용 금지와 사용 금지의 해제는 정확 원인에 대한 권위 평가로만 수행, 처리법 자체로 해제하지 않음. U219의 영역 제한 및 과거 개별 관측 유지. 실제 물품별 음용/건강 연계(P3-P4-WATER-LOT-BINDING)는 아직 open.

## 3. 카탈로그와 플레이 선택

기존 11개 참조(개인/시설 정수, 열원·용기, 생수4, 빈 용기3), 원본 개인 정수 compatibleInput/requiredResource null, 시설 draft null을 보존. 신규 정의/실제 장비 설정 없음. 소수 가상 방법 후보 7개 전부 unapproved/disabled. 플레이어/NPC가 얻는 정보는 관측과 공지에 의존하고, 명확한 음용 제한 또는 불확실성을 표현한다. 지식 부족을 이용해 오염 물을 무조건 안전으로 표시하지 않는다. 극단 상황에서 위험 감수 섭취를 허용하는 UX 및 결과, 배경/직업/정보에 따른 지식 차이, 후속 건강 효과는 P2-F/P4/P5 검토 후보로 유지. 건강 피해 확률/선량/특정 무기/물질 효과 미작성. 현실 안전 조언으로 해석하지 않도록 경계 표시.

## 4. 제한 검증 및 인수

실제 connector JS build/run 45/45 통과. 고정 JSON 5개, 공식 공개 근거6, 카탈로그 참조11, 처리 후보7. 유형별 끓이기/임시 여과/자동 안전 방지, 혼합/반복·미지원 장비·원인별 hold/assessment, 외관·source/quantity/knowledge 분리 검증. native CI는 작성 당시 미확인. 합성 단일 lot 비교로 실제 열원/시간/소모/환경/건강/저장/동시성/실기 검증 아님. 새 제품 기능 및 물리 DB 없음. **필수 회귀 후보**로 P2-F/G/E 및 P4/P5 인수 조건에 연결. 전체 G05 선정표는 다음 U221로 이동. G06 실제 지리/권리, G07 환경/시나리오, P1 R6 별도.
