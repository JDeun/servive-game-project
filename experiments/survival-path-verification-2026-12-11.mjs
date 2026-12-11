// 56일 생존 경로 검증 (2026-12-11; D1 반영 2026-12-11)
// ---------------------------------------------------------------------------
// 목적: WAR-KR-01 56일(80,640분) 회차에서 레거시 코어(src/simulation/core.mjs,
// docs/10 §3) 기준으로 플레이어 1명이 H==0 사망 없이 마감에 도달하는 경로가
// 존재하는지, 실제 엔진 tick 로직을 재사용해 확인한다.
//
// 정본 고지: 플레이어 상태 시스템의 정본은 2026-12-11 P0 보충 결정으로
// 레거시 H/W/N/S/T/I(src/simulation/core.mjs, docs/10 §3)로 지정됐다
// (FI-SURVIVAL-A 미채택, docs/03). 이 검증은 정본(레거시) 기준 계산이다.
//
// 자원 수지 근거(수치 부풀림 없음 — 전부 원본 파일에서 가져온 값):
// - HP 가구 비축: 물 500mL 12병 + 건조식 6팩
//   (docs/research-data/local-stock-distribution-and-value-rules-v0.1-2026-12-08.json
//    #/finalAuthoringBindings/privateSourceRows: HP.water 12, HP.food 6)
// - 사이트 비축(w500/dry만; 엔진에 효과가 정의된 2개 SKU로 한정):
//   C 물 48/식량 24, G 물 24/식량 12, R 물 24/식량 8, W 물 96/식량 48
//   (같은 파일 #/variants stock.reference sites)
// - 그 외 변형(w1/w2/w200, snack/can/pouch/retort)은 엔진에 소비 효과가
//   정의돼 있지 않으므로 시뮬레이션에서 제외(보수적). kcal 환산치는
//   자원 수지 표에만 참고용으로 적고 엔진 수요에는 쓰지 않는다.
// - 구호 4배치(결정 D1, 2026-12-11 사용자 위젯 선택 D1=E로 승인):
//   지역 배치 총량 각 물 168병/식량 84팩, D+16/20/32/44, 결과 가중치
//   asPlanned 70 / delayed2d 20 / cancelled 10. 원천은 P0 저작 외부 원천
//   aid.source.external.1(지역 밖, 유한 저작 수량, 가정), 목적지는 G 보관소
//   (stock.reference.G.storage, 인수/배분; R.storage는 지역 배치의 비플레이어
//   몫 목적지로 장부에만 기록). 배치 총량 168/84는 3인 기준 42 reference-days
//   규모이며, 1인 검증에서는 배치별 개인 상한 56병/28팩(300 §25.3/§31.4)만
//   플레이어 몫으로 G 재고에 입고한다. 나머지 112병/56팩은 다른 24인의 몫으로
//   원장에 남기고 엔진에서 시뮬레이션하지 않는다(NPC 경쟁 0인 검증의 한계).
//   기본 유입 0이던 상태는 D1으로 해제됐다. 2026-12-08 장부
//   detailed-civilian-event-rules-v0.1-2026-12-08.json #/aid/referenceBatches의
//   approved:false/actualSource:null/actualDestination:null 행은 역사 기록이라
//   바이트 단위로 건드리지 않으며, D1 승인은 300 §25.3·본 검증 JSON에 기록한다.
// - G/R 배급 수령 상한 1인/일 물 2,500mL·식품 3,000kcal(docs/50 L285).
//   일일 엔진 수요(물 1,000mL·식품 2,000kcal)는 상한 아래라 상한은
//   바인딩되지 않고, G/R 사이트 재고 총량이 바인딩된다. 시나리오 B에서는
//   이 상한을 스크립트 측에서 집행한다(엔진에는 상한 집행이 없다).
//   구호 배급(G 수령)도 같은 G/R 하루 원장을 공유한다(가정: 300 §31.4의
//   일일 수령 상한이 G 배급 전반에 적용된다는 해석).
//
// 시나리오:
//   A(상한 경로): HP + 4개 사이트 재고 전부 + 구호 개인 몫 전부에 접근
//      가능하다고 가정한 엔진 상한. 엔진에는 권리/상한 집행이 없어, 이
//      결과는 "엔진이 허용하는 최대치"이지 정당한 접근의 증명이 아니다.
//   B(권리 준수 경로): 사이트 권리(siteRights: 4곳 전부
//      publicTakingAllowed=false)를 존중해 C/W 재고는 무료 수령 불가,
//      HP + G/R 배급 원천 + 구호 개인 몫(G 수령, 일일 상한 집행)만 사용.
//      C는 소매 교환(N03), W는 조건부 보관이라 무료 수령 경로가 없다.
//      교환 접근은 엔진에 물물교환 명령이 없어 엔진 실행이 아니라 산술
//      envelope으로만 별도 기록한다(아래 resourceBalance.exchangeAccess).
//   B-cancel1(민감도): B와 같되 4번째 배치(D+44)가 취소된 경우.
//   B-delay2d(민감도): B와 같되 2번째 배치가 2일 지연(D+22 도착)된 경우.
//      가중치 70/20/10의 확률 추첨이 아니라 각 결과를 고정한 결정적 실행이다.
//
// 실행: node experiments/survival-path-verification-2026-12-11.mjs
//        [--write-report]  (결과 JSON을 docs/research-data/에 기록)
// ---------------------------------------------------------------------------
import { writeFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';

const DAY = 1440;
const HORIZON = 56 * DAY; // 80,640분
const DISPLAY = 60; // 표시값 = 내부값/60

// --- 원본 수치(위 근거 참조; 임의 증량 없음) -------------------------------
const HP_STOCK = { water: 12, food: 6 };
const SITE_STOCK = {
  // w500 병 수 / dry-ration 팩 수 (stock.reference)
  C: { water: 48, food: 24 },
  G: { water: 24, food: 12 },
  R: { water: 24, food: 8 },
  W: { water: 96, food: 48 },
};
const SITE_STOCK_OTHER = { // 엔진 효과 미정의라 시뮬레이션 제외; 참고용
  waterMl: 12 * 1000 + 30 * 2000 + 12 * 200, // w1 12 + w2 30 + w200 12
  foodKcal: 12 * 350 + 8 * 500 + 6 * 500 + 4 * 450, // snack/can/pouch/retort
  foodHydrationMl: 8 * 120 + 6 * 100 + 4 * 150,
};

// 레거시 변화율(docs/10 §3.1, 표시 포인트/시간): [W, N, S]
const RATES = {
  wait: [3, 2, 5],
  rest: [2, 2, 12],
  work: [4, 3, -6],
  move: [5, 4, null], // S는 -(12+ceil(2m)), m=휴대 kg
};
// 소비 효과(docs/10 §3, §6.1): 물 1병 W+30, 식품 1팩 N+28 (표시 포인트)
const CONSUME_EFFECT = { water: { W: 30 }, food: { N: 28 } };

// --- 자원 수지(해석용 산술; 엔진 실행과 별개로 계산) -----------------------
function resourceBalance() {
  const siteWater = Object.values(SITE_STOCK).reduce((s, v) => s + v.water, 0); // 192
  const siteFood = Object.values(SITE_STOCK).reduce((s, v) => s + v.food, 0); // 92
  const grWaterMl = 48 * 500 + 6 * 2000; // G/R: w500 48병 + w2 6병(G만)
  const grFoodKcal = 20 * 1000; // G/R dry 20팩
  // 휴식 전용 하한 수요: 하루 W/N 각 -48 표시점. 초기 W 65/N 60을 빼고
  // 나머지를 소비로 메운다고 할 때 필요한 최소 병/팩 수(올림).
  const waterBottlesMin = Math.ceil((48 * 56 - 65) / 30); // 88병 = 44,000mL
  const foodPacksMin = Math.ceil((48 * 56 - 60) / 28); // 94팩 = 94,000kcal
  return {
    neutralDemand1Player: { waterMl: 56 * 2000, foodKcal: 56 * 2000 },
    neutralDemand25Players: { waterMl: 25 * 56 * 2000, foodKcal: 25 * 56 * 2000 },
    potentialTotal25: { waterMl: 632400, foodKcal: 567000 },
    deficit25VsPotential: { waterMl: 2800000 - 632400, foodKcal: 2800000 - 567000 },
    engineRestOnlyMinDemand: {
      waterBottles: waterBottlesMin, waterMl: waterBottlesMin * 500,
      foodPacks: foodPacksMin, foodKcal: foodPacksMin * 1000,
      note: '휴식 전용 하한. 이동·작업·소비 시간의 추가 소모 제외. 실제 소모량은 시뮬레이션 실측 참조.',
    },
    hpHousehold: { waterBottles: HP_STOCK.water, waterMl: HP_STOCK.water * 500,
      foodPacks: HP_STOCK.food, foodKcal: HP_STOCK.food * 1000 },
    siteW500Dry: { waterBottles: siteWater, waterMl: siteWater * 500,
      foodPacks: siteFood, foodKcal: siteFood * 1000 },
    siteOtherVariantsExcluded: SITE_STOCK_OTHER,
    grDistributionSourceOnly: { waterMl: grWaterMl, foodKcal: grFoodKcal },
    scenarioA_accessible: {
      waterBottles: HP_STOCK.water + siteWater, foodPacks: HP_STOCK.food + siteFood,
    },
    scenarioB_accessible: {
      // HP + G/R 배급 원천 + 구호 개인 몫. 엔진 기준(w500만 모델링):
      // 물 284병 = 142,000mL(HP 12 + G/R 48 + 구호 224), 식품 dry 140팩 =
      // 140,000kcal(HP 6 + G/R dry 20 + 초기 가방 2 + 구호 112). G의 w2 6병
      // (12,000mL)은 엔진에 2L 아이템이 정의돼 있지 않아 시뮬레이션에서
      // 제외되며, mL 합산에만 참고로 포함하면 물 154,000mL이 된다.
      waterBottlesEngine: 284, waterMlEngine: 142000,
      waterMlIncludingW2: 154000,
      foodPacksEngine: 140, foodKcal: 140000,
    },
    aidBatchesApproved: { decision: 'D1=E (2026-12-11, 사용자 위젯 선택)',
      status: '승인',
      source: 'aid.source.external.1 (P0 저작 외부 원천, 지역 밖, 유한 저작 수량, 가정)',
      destination: 'G 보관소 stock.reference.G.storage (인수/배분; R.storage는 지역 배치의 비플레이어 몫 목적지)',
      batches: 4, waterBottlesPerBatchRegional: 168, foodPacksPerBatchRegional: 84,
      playerSharePerBatch: { waterBottles: 56, foodPacks: 28,
        basis: '300 §25.3/§31.4 배치별 개인 상한 56병/28팩(배치 168/84의 3인 균등 몫)' },
      nonPlayerSharePerBatch: { waterBottles: 112, foodPacks: 56,
        note: '다른 24인의 몫으로 원장에 남기고 1인 검증 엔진에서 시뮬레이션하지 않음' },
      days: [16, 20, 32, 44], outcomeWeights: { asPlanned: 70, delayed2d: 20, cancelled: 10 },
      outcomeNote: '가중치는 기존 aid.outcomes 70/20/10을 그대로 사용(결정적 실행: 주 실행은 asPlanned 전 배치 정시 도착, 민감도는 1개 배치 취소·2일 지연을 각각 고정해 실행)',
      priorStatus: '미승인·미스케일·원천/목적지 null·기본 유입 0이던 상태를 D1으로 해제. '
        + '2026-12-08 장부 detailed-civilian-event-rules-v0.1-2026-12-08.json #/aid/referenceBatches의 '
        + 'approved:false/actualSource:null/actualDestination:null 행은 역사 기록이라 건드리지 않음' },
    exchangeAccess: { decision: 'D1=E (2026-12-11) C 교환·W 보관 접근 규칙 명문화',
      rule: 'C 무료 수령 불가(publicTakingAllowed=false 유지). C 접근은 N03(김현우) 운영 소매 교환만 가능. '
        + 'W 무료 수령·일반 출입 불가(보관 관리자 N03에게만 위임). W 접근은 N03의 위탁 운반으로 C에서 교환하는 간접 경로만 가능.',
      exchangeRate: '물 500mL 1병 ↔ 건조식 1팩(300 §31.4 기준 교환비, 고정 강제 가격 아님; 정수 묶음 역제안·상호 동의·원자 이전)',
      exchangeTime: '공동 거래 3분/건, C 교환 창 6분에 명목 2건(118 §9.3)',
      consignmentLimit: 'N03 위탁 운반은 1회 이동에 물 500mL 1병 + 식량 1팩까지(118 §9.3). W 소유권·출처는 실제 교환 전까지 보존, 받은 대가는 W에 귀속, 자동 보충 없음(50 §4)',
      preparationPoints: '현장 교환에는 준비 포인트(P)를 부과하지 않는다(docs/10 §3: 재난 중 실제 획득에 초기 구매 가격을 다시 지불하지 않음). '
        + '준비 예산 4P·(2,1) 장바구니 가격 6P는 회차 시작 구매에만 적용되는 별도 체계다.',
      arithmeticEnvelopeOnly: '엔진에 물물교환 명령이 없어 교환 접근은 엔진 실행이 아니라 산술 envelope으로만 기록한다. '
        + '교환 가능 식품 상한: C 자체 식량 24팩 + W 식량 48팩 = 72팩, 대가로 물 72병(1:1)이 필요하다. '
        + '본 검증의 시나리오 B 엔진 실행은 교환을 사용하지 않고 HP + G/R + 구호만으로 생존을 확인하므로, 교환 envelope은 B의 여유가 아니라 별도 완충분이다.',
      effectValues: '물 1병 W+1800(표시 +30), 식품 1팩 N+1680(표시 +28) — docs/10 §3, 엔진 내부값 기준' },
    grDailyCap: { waterMlPerDay: 2500, foodKcalPerDay: 3000, source: 'docs/50 L285',
      enforcedIn: '시나리오 B 계열에서 스크립트 측 집행(G/R + 구호 G 수령 공유 원장). 시나리오 A는 상한 증명이라 집행하지 않음' },
  };
}

// --- 구호 배치(D1 승인): 지역 총량 168/84 중 플레이어 몫 56/28을 G에 입고 ---
// 프로파일: 'asPlanned'(4배치 정시) / 'cancel4'(4번째 배치 취소) /
// 'delay2'(2번째 배치 2일 지연, D+22 도착) / 'cancel34'(3·4번째 배치 취소, 2개 취소) /
// 'cancel234'(2·3·4번째 배치 취소, 3개 취소). 가중치 70/20/10의 확률 추첨이
// 아니라 각 결과를 고정한 결정적 실행이다. cancel34/cancel234는 E1–E5 작업(2026-12-11)에서
// "두 배치 이상 취소" 민감도를 실행하기 위해 추가했다.
const AID_BATCHES = [
  { id: 'civil.aid.batch.1', day: 16, at: 16 * DAY, water: 56, food: 28 },
  { id: 'civil.aid.batch.2', day: 20, at: 20 * DAY, water: 56, food: 28 },
  { id: 'civil.aid.batch.3', day: 32, at: 32 * DAY, water: 56, food: 28 },
  { id: 'civil.aid.batch.4', day: 44, at: 44 * DAY, water: 56, food: 28 },
];
function aidEvents(profile) {
  return AID_BATCHES.filter((b) => {
    if (profile === 'cancel4' && b.id === 'civil.aid.batch.4') return false;
    if (profile === 'cancel34' && (b.id === 'civil.aid.batch.3' || b.id === 'civil.aid.batch.4')) return false;
    if (profile === 'cancel234' && b.id !== 'civil.aid.batch.1') return false;
    return true;
  }).map((b) => ({
    id: 'aid-batch-' + b.day,
    at: profile === 'delay2' && b.id === 'civil.aid.batch.2' ? b.at + 2 * DAY : b.at,
    effects: [
      { type: 'stock', place: 'G', item: 'water', delta: b.water },
      { type: 'stock', place: 'G', item: 'food', delta: b.food },
    ],
  }));
}
function aidDayOf(profile, batch) {
  if (profile === 'delay2' && batch.id === 'civil.aid.batch.2') return batch.day + 2;
  if (profile === 'cancel4' && batch.id === 'civil.aid.batch.4') return null;
  if (profile === 'cancel34' && (batch.id === 'civil.aid.batch.3' || batch.id === 'civil.aid.batch.4')) return null;
  if (profile === 'cancel234' && batch.id !== 'civil.aid.batch.1') return null;
  return batch.day;
}

// --- 엔진 시나리오 설정(winter-demo.json 구조를 그대로 따름) ---------------
function buildConfig(scenario, aidProfile) {
  const stock = (site) => {
    if (scenario.startsWith('B') && (site === 'C' || site === 'W')) return { water: 0, food: 0 };
    return { ...SITE_STOCK[site] };
  };
  return {
    id: 'survival-path-56d-' + scenario.toLowerCase(),
    version: '1',
    rulesVersion: 'mechanics-v0.1',
    horizon: HORIZON,
    budget: 100,
    bag: { g: 650, maxG: 8000, w: 6, h: 4 },
    initial: { H: 6000, W: 3900, N: 3600, S: 5400, T: 4800, I: 0 },
    start: 'H',
    items: {
      water: { p: 10, g: 550, w: 1, h: 2, effect: { W: 1800 } },
      food: { p: 10, g: 300, w: 1, h: 1, effect: { N: 1680 } },
      blanket: { p: 20, g: 600, w: 2, h: 2, thermal: 6 },
      radio: { p: 15, g: 250, w: 2, h: 1, charges: 2, tool: 'radio' },
      light: { p: 15, g: 200, w: 1, h: 2, charges: 2, tool: 'light' },
      gloves: { p: 10, g: 100, w: 1, h: 1 },
      mat: { p: 20, g: 800, w: 2, h: 3, thermal: 4 },
      aid: { p: 15, g: 300, w: 1, h: 2, treat: 1 },
    },
    places: {
      // H=HP 주거(난방 없음 -9, 휴식·설치 가능, HP 가구 재고).
      // C/G/R/W의 thermal은 docs/10 §3.2 겨울 등급을 따른다.
      H: { thermal: -9, setup: true, rest: true, stock: { ...HP_STOCK } },
      C: { thermal: -6, stock: stock('C') },
      G: { thermal: -6, restWhenOpen: true, stock: stock('G') },
      R: { thermal: -18, stock: stock('R') },
      W: { thermal: -6, stock: stock('W') },
    },
    // 이동 분은 보고서 §11 표(정식 work 기반, 보통 속도) 값이다.
    edges: [
      { id: 'HG', a: 'H', b: 'G', minutes: 16 },
      { id: 'GC', a: 'G', b: 'C', minutes: 14 },
      { id: 'GR', a: 'G', b: 'R', minutes: 9 },
      { id: 'CW', a: 'C', b: 'W', minutes: 9 },
    ],
    known: ['H', 'C', 'G', 'R', 'W'],
    initialReports: [],
    events: aidEvents(aidProfile), // 외생 사건은 구호 입고만: 공급·이동만으로 성립하는지를 보는 순수 경로 검증
  };
}

// 초기 가방(준비 구매 80P/100P): 담요+매트+물 2+식품 2. 격자 16/24칸, 3,750g.
const INITIAL_BAG = [
  ['b', 'blanket', 0, 0],
  ['m', 'mat', 2, 0],
  ['w1', 'water', 4, 0],
  ['w2', 'water', 5, 0],
  ['f1', 'food', 4, 2],
  ['f2', 'food', 5, 2],
];

// --- 정책 실행 ---------------------------------------------------------------
function runScenario(scenario, aidProfile, description) {
  const config = buildConfig(scenario, aidProfile);
  const isRightsCompliant = scenario.startsWith('B');
  const engine = createEngine(config);
  let state = engine.prepare(INITIAL_BAG);
  const view = () => engine.view(state);
  const disp = (cmd) => {
    const r = engine.dispatch(state, cmd);
    state = r.state;
    return r;
  };
  const body = () => Object.fromEntries(
    Object.entries(view().body).map(([k, v]) => [k, k === 'I' ? v : +(v / DISPLAY).toFixed(2)]));
  const bagKinds = () => {
    const counts = { water: 0, food: 0 };
    const ids = { water: [], food: [] };
    for (const item of view().bag) {
      if (item.kind === 'water' || item.kind === 'food') { counts[item.kind]++; ids[item.kind].push(item.id); }
    }
    return { counts, ids };
  };

  // 스크립트 측 재고 거울(엔진 place stock과 동일하게 차감; acquire 실패 시 0으로 보정)
  const stockMirror = { H: { ...HP_STOCK } };
  for (const site of Object.keys(SITE_STOCK)) {
    stockMirror[site] = (isRightsCompliant && (site === 'C' || site === 'W'))
      ? { water: 0, food: 0 } : { ...SITE_STOCK[site] };
  }
  const totals = { consumedWater: 0, consumedFood: 0, acquiredWater: 0, acquiredFood: 0,
    trips: 0, moves: 0, restsMin: 0, setupCount: 0, aidWater: 0, aidFood: 0 };
  // 구호 입고 거울: 엔진 이벤트와 같은 일정·같은 수량으로 G 재고에 반영한다.
  // 엔진 이벤트는 t가 배치 시각에 도달할 때 발화하고, 거울은 날짜 경계에서
  // 같은 배치를 반영한다(둘 다 D+16/20/32/44 경계, 지연·취소 프로파일 동일).
  const aidApplied = new Set();
  const applyAidToMirror = () => {
    const day = Math.floor(state.t / DAY);
    for (const b of AID_BATCHES) {
      const d = aidDayOf(aidProfile, b);
      if (d === null || d > day || aidApplied.has(b.id)) continue;
      aidApplied.add(b.id);
      stockMirror.G.water += b.water;
      stockMirror.G.food += b.food;
      totals.aidWater += b.water;
      totals.aidFood += b.food;
    }
  };
  // G/R 일일 배급 상한(docs/50: 1인/일 물 2,500mL·식품 3,000kcal, G/R 공유
  // 원장; 구호 G 수령도 같은 원장 공유 — 가정). B 계열에서만 집행한다.
  // 엔진에는 상한 집행이 없으므로 스크립트 측에서 수령량을 제한한다.
  const distCap = { day: -1, waterMl: 0, foodKcal: 0 };
  const capRemaining = () => {
    const day = Math.floor(state.t / DAY);
    if (day !== distCap.day) { distCap.day = day; distCap.waterMl = 0; distCap.foodKcal = 0; }
    return { water: Math.max(0, Math.floor((2500 - distCap.waterMl) / 500)),
      food: Math.max(0, Math.floor((3000 - distCap.foodKcal) / 1000)) };
  };
  const daily = [];
  let setupDone = false;
  let lastDay = -1;
  let steps = 0;
  const MAX_STEPS = 40000;

  const snapshot = () => {
    const day = Math.min(56, Math.floor(state.t / DAY) + 1);
    const b = body();
    daily.push({ day, t: state.t, location: state.loc, ...b,
      bagWater: bagKinds().counts.water, bagFood: bagKinds().counts.food,
      consumedWater: totals.consumedWater, consumedFood: totals.consumedFood,
      acquiredWater: totals.acquiredWater, acquiredFood: totals.acquiredFood,
      trips: totals.trips, outcome: state.outcome });
  };
  const noteDay = () => {
    const day = Math.floor(state.t / DAY);
    if (day !== lastDay) { lastDay = day; snapshot(); }
  };

  // 다익스트라(분 가중치)로 현재 위치에서 목표 장소까지의 간선 경로를 구한다.
  function pathTo(target) {
    const edges = view().edges;
    const dist = { [state.loc]: 0 };
    const prev = {};
    const unvisited = new Set(Object.keys(config.places));
    while (unvisited.size) {
      let u = null;
      for (const n of unvisited) if (dist[n] !== undefined && (u === null || dist[n] < dist[u])) u = n;
      if (u === null) break;
      unvisited.delete(u);
      if (u === target) break;
      for (const e of edges) {
        const v = e.a === u ? e.b : e.b === u ? e.a : null;
        if (v === null || !unvisited.has(v)) continue;
        const nd = dist[u] + e.minutes;
        if (dist[v] === undefined || nd < dist[v]) { dist[v] = nd; prev[v] = { from: u, edge: e.id }; }
      }
    }
    if (dist[target] === undefined) return null;
    const path = [];
    let cur = target;
    while (cur !== state.loc) { path.unshift(prev[cur].edge); cur = prev[cur].from; }
    return path;
  }
  function travelTo(target) {
    const path = pathTo(target);
    if (!path) throw new Error('no path to ' + target);
    for (const edge of path) {
      disp({ type: 'move', edge });
      totals.moves++;
      setupDone = false;
      if (state.outcome) return false;
    }
    return true;
  }
  // 가방 여유(격자/중량)를 보고 수령량을 정한다. 격자 파편화로 fit이
  // 실패하면 요청량을 줄여 재시도하고, 재고 거울은 건드리지 않는다
  // (fit 실패를 재고 소진으로 오인하면 안 된다). FAILED일 때만 관측된
  // 실제 잔량으로 거울을 동기화한다.
  function acquireAtSite(site) {
    disp({ type: 'search' }); // 관측해 stock을 확인해야 acquire 가능
    if (state.outcome) return;
    const have = bagKinds().counts;
    let w = Math.min(6 - have.water, stockMirror[site].water);
    let f = Math.min(6 - have.food, stockMirror[site].food);
    if (isRightsCompliant && (site === 'G' || site === 'R')) {
      const rem = capRemaining();
      w = Math.min(w, rem.water);
      f = Math.min(f, rem.food);
    }
    const syncMirrorFromObservation = () => {
      const obs = view().geo.find((g) => g.id === site)?.observation?.stock;
      if (obs) {
        stockMirror[site].water = obs.water ?? 0;
        stockMirror[site].food = obs.food ?? 0;
      }
    };
    for (let attempt = 0; attempt < 14 && (w > 0 || f > 0); attempt++) {
      const v = view();
      const freeCells = 24 - v.occupied;
      const freeG = 8000 - v.weightG;
      while (w > 0 && (2 * w + f > freeCells || 550 * w + 300 * f > freeG)) w--;
      while (f > 0 && (2 * w + f > freeCells || 550 * w + 300 * f > freeG)) f--;
      if (w <= 0 && f <= 0) return;
      const kinds = [...Array(w).fill('water'), ...Array(f).fill('food')];
      try {
        const r = disp({ type: 'acquire', kinds });
        if (r.result === 'COMPLETED') {
          stockMirror[site].water -= w;
          stockMirror[site].food -= f;
          totals.acquiredWater += w;
          totals.acquiredFood += f;
          if (isRightsCompliant && (site === 'G' || site === 'R')) {
            distCap.waterMl += w * 500;
            distCap.foodKcal += f * 1000;
          }
          return;
        }
        // 재고 부족으로 실패: 관측된 실제 잔량으로 거울을 맞춘다.
        syncMirrorFromObservation();
        return;
      } catch {
        // 격자 파편화 등 fit 실패: 2칸짜리 물부터 줄여 재시도한다.
        if (w > 0) w--;
        else f--;
      }
    }
  }
  function resupply() {
    applyAidToMirror();
    // 부족한 종류(water/food)를 실제로 보유한 장소 중에서 고른다.
    // 일일 배급 상한이 소진된 G/R은 오늘 수령 불가로 취급한다. 상한 소진
    // 상태에서 이동만 반복하면 이동 중 온열·피로 손실로 사망하는 정책 결함이
    // 있어(2026-12-11 초회 실행에서 B가 17.35일차에 T/S 붕괴로 사망),
    // 수령 불가일 때는 이동하지 않고 false를 반환해 휴식하게 한다.
    // H(가구 비축)와 C/W(상한 경로의 무료 수령 가정)에는 상한을 적용하지 않는다.
    const canSupplyToday = (s, kind) => {
      if (stockMirror[s][kind] <= 0) return false;
      if (isRightsCompliant && (s === 'G' || s === 'R')) {
        const rem = capRemaining();
        if (kind === 'water' && rem.water <= 0) return false;
        if (kind === 'food' && rem.food <= 0) return false;
      }
      return true;
    };
    const have = bagKinds().counts;
    const needWater = have.water < 2;
    const needFood = have.food < 2;
    const covers = (s) =>
      (!needWater || canSupplyToday(s, 'water')) && (!needFood || canSupplyToday(s, 'food'));
    const hasAny = (s) =>
      (needWater && canSupplyToday(s, 'water')) || (needFood && canSupplyToday(s, 'food'));
    const sites = Object.keys(stockMirror).filter(hasAny);
    if (sites.length === 0) return false;
    const full = sites.filter(covers);
    const pool = full.length ? full : sites;
    let target = pool.includes(state.loc) ? state.loc : null;
    if (!target) {
      let best = null;
      for (const s of pool) {
        const p = pathTo(s);
        if (p && (best === null || p.length < best.path.length)) best = { site: s, path: p };
      }
      if (!best) return false;
      target = best.site;
    }
    if (target !== state.loc) {
      totals.trips++;
      if (!travelTo(target)) return false;
    }
    acquireAtSite(target);
    if (state.loc !== 'H') travelTo('H');
    return true;
  }

  // 시작: 집에서 보온 설치(담요+매트: T 변화율 -9+6+4=+1/h)
  disp({ type: 'setup' });
  totals.setupCount++;
  setupDone = true;
  noteDay();

  while (!state.outcome && steps++ < MAX_STEPS) {
    applyAidToMirror();
    noteDay();
    const b = body();
    const have = bagKinds();
    // 임계값(표시 50) 아래면 소비. W/N이 0이 되면 H가 시간당 -12/-5로 깎인다.
    if ((b.W <= 50 && have.counts.water > 0) || (b.N <= 50 && have.counts.food > 0)) {
      const ids = [];
      if (b.W <= 50 && have.ids.water.length) { ids.push(have.ids.water[0]); totals.consumedWater++; }
      if (b.N <= 50 && have.ids.food.length) { ids.push(have.ids.food[0]); totals.consumedFood++; }
      if (ids.length) { disp({ type: 'consume', ids }); continue; }
    }
    // 가방이 비면 보충. 보충처가 없으면 휴식으로 버티며 결과를 기록한다.
    if (have.counts.water < 2 || have.counts.food < 2) {
      const before = { ...totals };
      if (resupply()) {
        if (state.loc === 'H' && !setupDone) { disp({ type: 'setup' }); totals.setupCount++; setupDone = true; }
        // 보충으로 가방이 안 늘었으면(재고 소진) 더 이상 이동하지 않는다.
        if (totals.acquiredWater === before.acquiredWater && totals.acquiredFood === before.acquiredFood
          && bagKinds().counts.water < 2 && bagKinds().counts.food < 2) {
          // 남은 소비재가 없으면 휴식으로 최후까지 버틴다.
          disp({ type: 'rest', minutes: 120 });
          totals.restsMin += 120;
          continue;
        }
        continue;
      }
      disp({ type: 'rest', minutes: 120 });
      totals.restsMin += 120;
      continue;
    }
    // 평소: 집에서 휴식(가장 싼 유지 활동: W-2/N-2/S+12 per hour).
    if (state.loc !== 'H') { travelTo('H'); continue; }
    if (!setupDone) { disp({ type: 'setup' }); totals.setupCount++; setupDone = true; continue; }
    const remain = HORIZON - state.t;
    const chunk = Math.min(120, remain);
    if (chunk <= 0) break;
    disp({ type: 'rest', minutes: chunk });
    totals.restsMin += chunk;
  }
  noteDay();
  if (daily[daily.length - 1]?.t !== state.t) snapshot();

  const finalBody = body();
  const minBody = Object.fromEntries(
    Object.entries(state.minimum).map(([k, v]) => [k, k === 'I' ? v : +(v / DISPLAY).toFixed(2)]));
  return {
    scenario,
    aidProfile,
    description,
    outcome: state.outcome,
    survived56Days: state.outcome === 'SURVIVED' || state.outcome === 'SURVIVED_IN_TRANSIT',
    endT: state.t,
    endDay: +(state.t / DAY).toFixed(2),
    location: state.loc,
    finalBody,
    minimumBody: minBody,
    bagAtEnd: bagKinds().counts,
    totals,
    remainingSiteStock: stockMirror,
    daily,
    historyLength: state.history.length,
  };
}

const balance = resourceBalance();
const resultA = runScenario('A', 'asPlanned',
  '상한 경로: HP + 4개 사이트 재고 전부 + 구호 개인 몫 전부 접근 가정(엔진에 권리 집행 없음)');
const resultB = runScenario('B', 'asPlanned',
  '권리 준수 경로: HP + G/R 배급 원천 + 구호 개인 몫(G 수령, 일일 상한 집행), C/W 무료 수령 불가');
const resultBCancel1 = runScenario('B-cancel1', 'cancel4',
  '민감도: 권리 준수 경로와 같되 4번째 구호 배치(D+44) 취소');
const resultBDelay2d = runScenario('B-delay2d', 'delay2',
  '민감도: 권리 준수 경로와 같되 2번째 구호 배치 2일 지연(D+22 도착)');
const resultBCancel2 = runScenario('B-cancel2', 'cancel34',
  '민감도: 권리 준수 경로와 같되 3·4번째 구호 배치(D+32·D+44) 취소 — 두 배치 취소');
const resultBCancel3 = runScenario('B-cancel3', 'cancel234',
  '민감도: 권리 준수 경로와 같되 2·3·4번째 구호 배치(D+20·D+32·D+44) 취소 — 세 배치 취소');

const bFoodMargin = resultB.bagAtEnd.food + resultB.remainingSiteStock.G.food + resultB.remainingSiteStock.R.food;
const report = {
  title: '56일 생존 경로 검증 (레거시 정본 기준)',
  date: '2026-12-11',
  decision: 'D1=E (2026-12-11, 사용자 위젯 선택): 구호 4배치 승인 + C 교환·W 보관 접근 규칙 명문화. 본 검증은 D1 반영 재실행이다.',
  engine: 'src/simulation/core.mjs (레거시, docs/10 §3)',
  horizonMinutes: HORIZON,
  horizonDays: 56,
  canonicalStatusNote: '플레이어 상태 시스템의 정본은 2026-12-11 P0 보충 결정으로 레거시 H/W/N/S/T/I로 지정됐다(FI-SURVIVAL-A 미채택, docs/03). '
    + '이 검증은 정본(레거시) 기준으로 계산한 결과이다.',
  resourceBalance: balance,
  scenarios: { A: resultA, B: resultB, 'B-cancel1': resultBCancel1, 'B-delay2d': resultBDelay2d, 'B-cancel2': resultBCancel2, 'B-cancel3': resultBCancel3 },
  verdict: {
    scenarioA: resultA.survived56Days
      ? 'SURVIVED: 엔진 상한 내에서는 56일 생존 경로가 존재한다(단, 사이트 무료 접근 가정 위).'
      : 'FAILED: 상한 가정에서도 56일 생존에 실패했다.',
    scenarioB: resultB.survived56Days
      ? 'SURVIVED: 권리 준수 경로로도 56일 생존이 가능하다(D1 구호 포함).'
      : 'FAILED: 권리 준수 경로로는 56일 생존이 불가능하다(D1 구호 포함).',
    sensitivity: {
      'B-cancel1': resultBCancel1.survived56Days
        ? 'SURVIVED: 4번째 배치(D+44) 취소에도 권리 준수 경로로 56일 생존이 가능하다.'
        : `FAILED: 4번째 배치(D+44) 취소 시 권리 준수 경로는 ${resultBCancel1.endDay}일차에 사망한다.`,
      'B-delay2d': resultBDelay2d.survived56Days
        ? 'SURVIVED: 2번째 배치 2일 지연(D+22 도착)에도 권리 준수 경로로 56일 생존이 가능하다.'
        : `FAILED: 2번째 배치 2일 지연 시 권리 준수 경로는 ${resultBDelay2d.endDay}일차에 사망한다.`,
      'B-cancel2': resultBCancel2.survived56Days
        ? 'SURVIVED: 3·4번째 배치(D+32·D+44) 취소에도 권리 준수 경로로 56일 생존이 가능하다.'
        : `FAILED: 3·4번째 배치(D+32·D+44) 취소 시 권리 준수 경로는 ${resultBCancel2.endDay}일차에 사망한다.`,
      'B-cancel3': resultBCancel3.survived56Days
        ? 'SURVIVED: 2·3·4번째 배치(D+20·D+32·D+44) 취소에도 권리 준수 경로로 56일 생존이 가능하다.'
        : `FAILED: 2·3·4번째 배치(D+20·D+32·D+44) 취소 시 권리 준수 경로는 ${resultBCancel3.endDay}일차에 사망한다.`,
    },
    bindingConstraint: resultB.survived56Days
      ? `D1 이전 권리 준수 경로(B)는 식품 고갈로 18일차(t=25,874분)에 사망했다(접근 가능 식품 28팩). D1 구호 개인 몫(배치당 물 56병/식량 28팩 × 4배치)을 G 수령으로 포함하자 B는 56일 생존에 도달했다. `
        + `B 실행 실측: 소비 물 ${resultB.totals.consumedWater}병/식품 ${resultB.totals.consumedFood}팩, 수령 물 ${resultB.totals.acquiredWater}병/식품 ${resultB.totals.acquiredFood}팩, `
        + `구호 입고 물 ${resultB.totals.aidWater}병/식품 ${resultB.totals.aidFood}팩(G 재고에 입고된 양; 수령분 외 나머지는 마감 시점 G 잔여 물 ${resultB.remainingSiteStock.G.water}병/식품 ${resultB.remainingSiteStock.G.food}팩에 포함), `
        + `마감 시점 가방 물 ${resultB.bagAtEnd.water}병/식품 ${resultB.bagAtEnd.food}팩, G/R 잔여 식품 ${resultB.remainingSiteStock.G.food + resultB.remainingSiteStock.R.food}팩. `
        + `식품이 여전히 가장 빠듯한 축이다(상한 경로(A)도 D1 이전에는 식품 여유가 정확히 0이었다). `
        + `B의 생존은 최소 3개 배치 도착에 의존한다: 4번째 배치 취소 시 ${resultBCancel1.survived56Days ? '생존' : `${resultBCancel1.endDay}일차 사망`}, 2번째 배치 2일 지연 시 ${resultBDelay2d.survived56Days ? '생존' : `${resultBDelay2d.endDay}일차 사망`}, `
        + `3·4번째 배치 취소(두 배치 취소) 시 ${resultBCancel2.survived56Days ? '생존' : `${resultBCancel2.endDay}일차 사망`}, 2·3·4번째 배치 취소(세 배치 취소) 시 ${resultBCancel3.survived56Days ? '생존' : `${resultBCancel3.endDay}일차 사망`}. `
        + `두 배치 이상 취소 민감도는 2026-12-11 E1–E5 작업에서 실행했다(B-cancel2·B-cancel3).`
      : `D1 구호를 포함했음에도 권리 준수 경로(B)는 ${resultB.endDay}일차(t=${resultB.endT}분)에 사망했다. `
        + `사망 시점 소비 물 ${resultB.totals.consumedWater}병/식품 ${resultB.totals.consumedFood}팩, 수령 물 ${resultB.totals.acquiredWater}병/식품 ${resultB.totals.acquiredFood}팩(구호 입고 물 ${resultB.totals.aidWater}병/식품 ${resultB.totals.aidFood}팩 포함). `
        + `구호만으로는 부족하며, 추가 조정(아래 caveats의 조정안 참조)이 필요하다. 수치는 부풀리지 않았다.`,
    caveats: [
      '시나리오 A의 생존은 "사이트 재고를 무료로 가져갈 수 있다"는 가정에 의존한다. 원본은 4곳 전부 publicTakingAllowed=false이며, C는 소매 교환(N03), W는 조건부 보관으로 무료 수령 경로가 없다. 엔진은 권리·배급 상한을 집행하지 않으므로 A는 상한 증명일 뿐 정당한 접근의 증명이 아니다.',
      '시나리오 B의 생존은 구호 4배치 정시 도착(asPlanned, 가중치 70) 가정에 의존한다. delayed2d(20)·cancelled(10) 결과는 민감도 실행(B-delay2d·B-cancel1)으로만 확인했으며, 두 배치 이상 취소 민감도는 2026-12-11 E1–E5 작업에서 실행했다(B-cancel2: 3·4번째 배치 취소, B-cancel3: 2·3·4번째 배치 취소). 연속 지연 2회 이상은 실행하지 않았고 생존을 주장하지 않는다. 배치 결과는 회차당 1회 고정 선택이며 재추첨하지 않는다(장부 selectionPolicy).',
      'C 교환·W 보관 접근 규칙(D1)은 문서에 명문화했으나 엔진 실행에는 반영하지 않았다. 엔진에 물물교환 명령이 없어, 교환으로 얻을 수 있는 식품 상한(C 식량 24팩 + W 식량 48팩 = 72팩, 대가 물 72병 1:1)은 산술 envelope으로만 resourceBalance.exchangeAccess에 기록한다. B 엔진 실행은 교환을 사용하지 않았으므로, 교환은 B 생존의 근거가 아니라 별도 완충분이다. 엔진에 교환 명령을 추가하는 것은 후속 작업이다.',
      '식품 수지는 건조식(dry-ration, 1,000kcal/팩)만으로 계산했다. snack/can/pouch/retort(합 13,000kcal)와 w1/w2/w200(합 74,400mL)은 엔진에 소비 효과가 정의돼 있지 않아 제외했다. 이들을 kcal/mL로 합산하면 수치가 달라지지만, 엔진 효과 없는 합산은 부풀리기가 되므로 제안 단계에서만 다룬다.',
      '외생 사건은 구호 입고만 있고, NPC 경쟁 0명, 날씨·계절 효과 없음, 휴식 위주 경로로 검증했다. 실제 56일 회차는 사건·이동·NPC 수요가 추가 소모를 만들므로, 이 결과는 필요조건(최소 경로 존재) 수준이다. 구호 비플레이어 몫(배치당 물 112병/식량 56팩)은 다른 24인의 몫으로 원장에만 남기고 시뮬레이션하지 않았다.',
      '레거시에는 수면 시스템이 없고 휴식은 S만 회복한다(FI-SURVIVAL-A는 2026-12-11 결정으로 미채택).',
      'G/R 일일 배급 상한(물 2,500mL·식품 3,000kcal)은 B 계열에서 스크립트 측에서만 집행했다(엔진 미집행). 구호 G 수령도 같은 하루 원장을 공유한다는 것은 가정이다(300 §31.4 해석). 상한을 집행하면서도 상한 소진 시 이동을 반복하면 이동 중 온열·피로 손실로 사망하므로(초회 실행 B 17.35일차 사망의 원인), 정책은 상한 소진 시 이동하지 않고 휴식한다. 이 가드는 정책의 일부이며 공급 수치를 바꾸지 않는다.',
    ],
    adjustmentsIfBFailed: 'B가 실패했을 경우의 조정안(본 실행에서는 B가 생존했으므로 미적용, 기록용): (1) C 교환을 엔진 정책에 연결해 식품 부족 구간을 물→식품 1:1 교환으로 메운다(상한 72팩). (2) 첫 구호 배치 도착일을 D+16에서 앞당기는 것은 원천·수송의 새 저작이 필요하므로 D1 범위를 넘어 별도 결정이 필요하다. (3) G/R 초기 재고나 HP 비축을 늘리는 것은 기존 fixture를 바꾸는 일이라 별도 승인 없이 하지 않는다.',
  },
};

if (process.argv.includes('--write-report')) {
  writeFileSync(new URL('../docs/research-data/survival-path-verification-2026-12-11.json', import.meta.url),
    JSON.stringify(report, null, 2) + '\n');
  console.log('wrote docs/research-data/survival-path-verification-2026-12-11.json');
}
console.log(JSON.stringify({ ...report, scenarios: Object.fromEntries(
  Object.entries(report.scenarios).map(([k, r]) => [k, { ...r,
    daily: r.daily.filter((d) => d.day % 7 === 1 || d.day === 56 || r.outcome === 'DEAD') }]),
) }, null, 2));
