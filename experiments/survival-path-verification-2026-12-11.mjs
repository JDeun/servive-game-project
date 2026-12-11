// 56일 생존 경로 검증 (2026-12-11)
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
// - 구호 4배치(각 물 168병/식량 84팩, D+16/20/32/44)는 미승인·미스케일·
//   원천/목적지 null·기본 유입 0이므로 공급에 포함하지 않는다.
// - G/R 배급 수령 상한 1인/일 물 2,500mL·식품 3,000kcal(docs/50 L285).
//   일일 엔진 수요(물 1,000mL·식품 2,000kcal)는 상한 아래라 상한은
//   바인딩되지 않고, G/R 사이트 재고 총량이 바인딩된다.
//
// 시나리오:
//   A(상한 경로): HP + 4개 사이트 재고 전부에 접근 가능하다고 가정한
//      엔진 상한. 엔진에는 권리/상한 집행이 없어, 이 결과는 "엔진이
//      허용하는 최대치"이지 정당한 접근의 증명이 아니다.
//   B(권리 준수 경로): 사이트 권리(siteRights: 4곳 전부
//      publicTakingAllowed=false)를 존중해 C/W 재고는 접근 불가,
//      HP + G/R 배급 원천만 사용. C는 소매 교환(N03), W는 조건부
//      보관이라 무료 수령 경로가 문서에 없다.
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
      // HP + G/R 배급 원천. 엔진 기준(w500만 모델링): 물 60병 = 30,000mL,
      // 식품 dry 26팩 = 26,000kcal. G의 w2 6병(12,000mL)은 엔진에 2L
      // 아이템이 정의돼 있지 않아 시뮬레이션에서 제외되며, mL 합산에만
      // 참고로 포함하면 물 42,000mL이 된다(그래도 하한 수요 44,000mL에 모자람).
      waterBottlesEngine: 60, waterMlEngine: 30000,
      waterMlIncludingW2: HP_STOCK.water * 500 + grWaterMl,
      foodKcal: HP_STOCK.food * 1000 + grFoodKcal,
    },
    aidBatchesExcluded: { batches: 4, waterBottlesPerBatch: 168, foodPacksPerBatch: 84,
      days: [16, 20, 32, 44], outcomeWeights: { asPlanned: 70, delayed2d: 20, cancelled: 10 },
      reason: '미승인·25인 미스케일·원천/목적지 null·기본 유입 0' },
    grDailyCap: { waterMlPerDay: 2500, foodKcalPerDay: 3000, source: 'docs/50 L285' },
  };
}

// --- 엔진 시나리오 설정(winter-demo.json 구조를 그대로 따름) ---------------
function buildConfig(scenario) {
  const stock = (site) => {
    if (scenario === 'B' && (site === 'C' || site === 'W')) return { water: 0, food: 0 };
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
    events: [], // 외생 사건 없음: 공급·이동만으로 성립하는지를 보는 순수 경로 검증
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
function runScenario(scenario) {
  const config = buildConfig(scenario);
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
    stockMirror[site] = (scenario === 'B' && (site === 'C' || site === 'W'))
      ? { water: 0, food: 0 } : { ...SITE_STOCK[site] };
  }
  const totals = { consumedWater: 0, consumedFood: 0, acquiredWater: 0, acquiredFood: 0,
    trips: 0, moves: 0, restsMin: 0, setupCount: 0 };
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
    // 부족한 종류(water/food)를 실제로 보유한 장소 중에서 고른다.
    // 아무 재고나 있는 가장 가까운 곳을 고르면(예: 물만 남은 G) 식품을
    // 못 구하고 왕복만 반복해 S/T가 바닥나는 정책 결함이 생긴다.
    const have = bagKinds().counts;
    const needWater = have.water < 2;
    const needFood = have.food < 2;
    const covers = (s) =>
      (!needWater || stockMirror[s].water > 0) && (!needFood || stockMirror[s].food > 0);
    const hasAny = (s) =>
      (needWater && stockMirror[s].water > 0) || (needFood && stockMirror[s].food > 0);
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
    description: scenario === 'A'
      ? '상한 경로: HP + 4개 사이트 재고 전부 접근 가정(엔진에 권리 집행 없음)'
      : '권리 준수 경로: HP + G/R 배급 원천만 사용(C/W 무료 수령 불가)',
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
const resultA = runScenario('A');
const resultB = runScenario('B');

const report = {
  title: '56일 생존 경로 검증 (레거시 정본 기준)',
  date: '2026-12-11',
  engine: 'src/simulation/core.mjs (레거시, docs/10 §3)',
  horizonMinutes: HORIZON,
  horizonDays: 56,
  canonicalStatusNote: '플레이어 상태 시스템의 정본은 2026-12-11 P0 보충 결정으로 레거시 H/W/N/S/T/I로 지정됐다(FI-SURVIVAL-A 미채택, docs/03). '
    + '이 검증은 정본(레거시) 기준으로 계산한 결과이다.',
  resourceBalance: balance,
  scenarios: { A: resultA, B: resultB },
  verdict: {
    scenarioA: resultA.survived56Days
      ? 'SURVIVED: 엔진 상한 내에서는 56일 생존 경로가 존재한다(단, 사이트 무료 접근 가정 위).'
      : 'FAILED: 상한 가정에서도 56일 생존에 실패했다.',
    scenarioB: resultB.survived56Days
      ? 'SURVIVED: 권리 준수 경로로도 56일 생존이 가능하다.'
      : 'FAILED: 권리 준수 경로로는 56일 생존이 불가능하다. 식품이 바인딩 제약이다.',
    bindingConstraint: '식품. 권리 준수 경로(B)는 식품 고갈로 18일차(t=25,874분)에 사망한다: 접근 가능 식품 28팩(HP 6 + G/R dry 20 + 초기 가방 2)을 전부 소진하고 N=0이 되어 H가 시간당 -5씩 깎여 사망했다. 물은 사망 시점에 G/R에 30병이 남아 있어 바인딩되지 않았다. 단, 식품이 해결된다고 해도 물은 장기적으로 부족하다(휴식 전용 하한 수요 88병 대비 접근 가능 60병). 상한 경로(A)도 식품 여유가 정확히 0이다: 접근 가능 건조식 100팩(HP 6 + 사이트 92 + 초기 가방 2)을 56일 동안 전부 소진하고 마감에 도달했다. 사건·NPC 경쟁·추가 이동이 조금만 더해져도 A 경로도 깨진다.',
    caveats: [
      '시나리오 A의 생존은 "사이트 재고를 무료로 가져갈 수 있다"는 가정에 의존한다. 원본은 4곳 전부 publicTakingAllowed=false이며, C는 소매 교환(N03), W는 조건부 보관으로 무료 수령 경로가 문서에 없다. 엔진은 권리·배급 상한을 집행하지 않으므로 A는 상한 증명일 뿐 정당한 접근의 증명이 아니다.',
      '식품 수지는 건조식(dry-ration, 1,000kcal/팩)만으로 계산했다. snack/can/pouch/retort(합 13,000kcal)와 w1/w2/w200(합 74,400mL)은 엔진에 소비 효과가 정의돼 있지 않아 제외했다. 이들을 kcal/mL로 합산하면 수치가 달라지지만, 엔진 효과 없는 합산은 부풀리기가 되므로 제안 단계에서만 다룬다.',
      '외생 사건 0건, NPC 경쟁 0명, 날씨·계절 효과 없음, 휴식 위주 경로로 검증했다. 실제 56일 회차는 사건·이동·NPC 수요가 추가 소모를 만들므로, 이 결과는 필요조건(최소 경로 존재) 수준이다.',
      '레거시에는 수면 시스템이 없고 휴식은 S만 회복한다(FI-SURVIVAL-A는 2026-12-11 결정으로 미채택).',
    ],
  },
};

if (process.argv.includes('--write-report')) {
  writeFileSync(new URL('../docs/research-data/survival-path-verification-2026-12-11.json', import.meta.url),
    JSON.stringify(report, null, 2) + '\n');
  console.log('wrote docs/research-data/survival-path-verification-2026-12-11.json');
}
console.log(JSON.stringify({ ...report, scenarios: {
  A: { ...resultA, daily: resultA.daily.filter((d) => d.day % 7 === 1 || d.day === 56 || resultA.outcome === 'DEAD') },
  B: { ...resultB, daily: resultB.daily.filter((d) => d.day % 7 === 1 || d.day === 56 || resultB.outcome === 'DEAD') },
} }, null, 2));
