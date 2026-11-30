import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { createEngine } from '../src/simulation/core.mjs';

// A fixed-controller experiment, not an optimal player or a real survival model.
export const HORIZONS = [1440, 4320, 10080];
export const ROUTES = ['home', 'support'];
export const RATIONS = ['once', 'daily'];
export const HEAT = ['kept', 'lost'];
const clone = value => JSON.parse(JSON.stringify(value));
const fixture = JSON.parse(readFileSync(new URL('../scenarios/winter-demo.json', import.meta.url), 'utf8'));
const publicCatalog = clone(fixture.items);
const publicBag = clone(fixture.bag);
const briefing = {
  id: 'sensitivity-briefing', at: 0, source: 'experiment-public-assumption',
  text: '실험 공개 가정: M 매트 제공은 75분, G 개방은 180분, M/G 물·식량 각 1개 배급은 840분부터 매 1440분 예정. 실제 이행 여부는 현장에서 확인한다.',
  schedule: { matAt: 75, supportOpenAt: 180, firstDeliveryAt: 840, deliveryEvery: 1440 },
};

const countKinds = bag => bag.reduce((result, item) => {
  result[item.kind] = (result[item.kind] ?? 0) + 1;
  return result;
}, {});
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const check = (condition, message) => { if (!condition) throw Error(message); };
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

function fitItem(bag, item, catalog = publicCatalog, geometry = publicBag) {
  const def = catalog[item.kind];
  const grams = geometry.g + [...bag, item].reduce((sum, value) => sum + catalog[value.kind].g, 0);
  if (grams > geometry.maxG) return null;
  for (let y = 0; y <= geometry.h - def.h; y++) {
    for (let x = 0; x <= geometry.w - def.w; x++) {
      const overlap = bag.some(value => {
        const other = catalog[value.kind];
        return x < value.x + other.w && x + def.w > value.x &&
          y < value.y + other.h && y + def.h > value.y;
      });
      if (!overlap) return [...bag, { ...item, x, y }];
    }
  }
  return null;
}

// A disclosed heuristic: largest area first, no rotations, no optimal packing claim.
function pack(items, catalog = publicCatalog, geometry = publicBag) {
  const sorted = [...items].sort((a, b) => {
    const x = catalog[a.kind], y = catalog[b.kind];
    return y.w * y.h - x.w * x.h || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  });
  let placed = [];
  for (const item of sorted) {
    placed = fitItem(placed, item, catalog, geometry);
    if (!placed) return null;
  }
  return placed;
}

function rows(kinds) {
  const packed = pack(kinds.map((kind, index) => ({ id: 'prep-' + index, kind })));
  check(packed, 'Preparation does not fit');
  return packed.map(item => [item.id, item.kind, item.x, item.y]);
}

export const PREPARATIONS = [
  { id: 'minimal40', label: '최소 준비 40P', rows: [['w1', 'water', 0, 0], ['f1', 'food', 1, 0], ['b', 'blanket', 2, 0]] },
  { id: 'standard100', label: '기존 표준 100P', rows: [
    ['w1', 'water', 0, 0], ['w2', 'water', 1, 2], ['f1', 'food', 1, 0], ['f2', 'food', 4, 3],
    ['b', 'blanket', 2, 1], ['r', 'radio', 4, 0], ['l', 'light', 5, 1], ['g', 'gloves', 3, 3],
  ] },
  { id: 'thermal100', label: '보온·비축 100P', rows: rows([
    'blanket', 'mat', 'water', 'water', 'water', 'food', 'food', 'food',
  ]) },
  { id: 'provisions100', label: '소모품 비축 100P', rows: rows([
    'blanket', 'water', 'water', 'water', 'water', 'food', 'food', 'food', 'food',
  ]) },
];

export function makeScenario({ horizon, rations, heat }) {
  check(HORIZONS.includes(horizon) && RATIONS.includes(rations) && HEAT.includes(heat), 'Invalid experiment factor');
  const cfg = clone(fixture);
  cfg.id = 'winter-sensitivity-v1-' + rations + '-' + heat;
  cfg.version = '1';
  cfg.horizon = horizon;
  cfg.initialReports.push(clone(briefing));
  // Every horizon receives the same complete seven-day event list.
  if (rations === 'daily') {
    for (let day = 1; day < 7; day++) {
      for (const place of ['M', 'G']) {
        cfg.events.push({
          at: 840 + day * 1440, id: 'supply-' + day + '-' + place,
          effects: ['water', 'food'].map(item => ({ type: 'stock', place, item, delta: 1 })),
        });
      }
    }
  }
  if (heat === 'lost') cfg.events.push({
    at: 960, id: 'sensitivity-heat-loss',
    effects: [{ type: 'place', place: 'G', field: 'heat', value: false }],
  });
  return cfg;
}

function observation(view, id = view.location) {
  return view.geo.find(place => place.id === id)?.observation ?? null;
}

function canAppend(bag, kinds, catalog, geometry) {
  let packed = bag;
  for (const [index, kind] of kinds.entries()) {
    packed = fitItem(packed, { id: 'preview-' + index, kind }, catalog, geometry);
    if (!packed) return false;
  }
  return true;
}

function acquisition(view, kinds, catalog, geometry) {
  if (!kinds.length) return null;
  if (canAppend(view.bag, kinds, catalog, geometry)) return { type: 'acquire', kinds };
  const additions = kinds.map((kind, index) => ({ id: 'preview-' + index, kind }));
  const packed = pack([...view.bag, ...additions], catalog, geometry);
  if (!packed) return null;
  const ids = new Set(view.bag.map(item => item.id));
  const positions = packed.filter(item => ids.has(item.id)).map(({ id, x, y }) => ({ id, x, y }));
  check(positions.some(position => {
    const old = view.bag.find(item => item.id === position.id);
    return old.x !== position.x || old.y !== position.y;
  }), 'Packing heuristic made no progress');
  return { type: 'repack', positions };
}

/** This controller receives only public views, a chosen route, and item/bag facts.
 * No horizon, future events, world truth, or unobserved stock enters decisions.
 * Fixed routes deliberately do not adapt to heat loss or optimise overall play.
 */
export function createController(route, catalog = publicCatalog, geometry = publicBag) {
  check(ROUTES.includes(route), 'Unknown route');
  let stage = 'inspect-start', lastDelivery = -1;
  let requested = [], lastCommand = null, lastSequence = -1;
  let installNeeded = true;
  let publishedSchedule = null;

  function next(view) {
    if (view.phase !== 'ACTIVE') return null;
    const latest = view.history.at(-1);
    if (latest && latest.seq !== lastSequence) {
      lastSequence = latest.seq;
      if (lastCommand?.type === 'acquire' && latest.type === 'acquire') {
        // An attempt is not silently repeated; failed stock is publicly refreshed.
        requested = requested.filter(kind => !lastCommand.kinds.includes(kind));
      }
    }
    check(!view.transit, 'Experiment controller cannot resolve transit interruption');
    publishedSchedule ??= view.reports.find(report => report.id === briefing.id)?.schedule;
    check(publishedSchedule, 'Missing public experimental schedule');
    const schedule = publishedSchedule;

    const emit = command => { lastCommand = clone(command); return command; };
    // A common threshold avoids wasting resources against the 100-point cap.
    const consume = [];
    for (const [kind, key] of [['water', 'W'], ['food', 'N']]) {
      if (view.body[key] <= 1800) {
        const item = view.bag.find(value => value.kind === kind);
        if (item) consume.push(item.id);
      }
    }
    if (consume.length) return emit({ type: 'consume', ids: consume });

    for (let transitions = 0; transitions < 20; transitions++) {
      if (stage === 'inspect-start') {
        stage = route === 'support' ? 'support-travel' : 'home-initial';
        return emit({ type: 'inspect' });
      }
      if (stage === 'support-travel') {
        if (view.location === 'H') return emit({ type: 'move', edge: 'HM' });
        if (view.location === 'M') return emit({ type: 'move', edge: 'GM' });
        check(view.location === 'G', 'Support route left expected graph');
        if (view.t < schedule.supportOpenAt) return emit({ type: 'wait', minutes: schedule.supportOpenAt - view.t });
        if (observation(view)?.open !== true) return emit({ type: 'inspect' });
        stage = 'routine';
      } else if (stage === 'home-initial') {
        if (view.bag.some(item => item.kind === 'mat')) { stage = 'return-home'; continue; }
        if (view.location === 'H') return emit({ type: 'move', edge: 'HM' });
        check(view.location === 'M', 'Mat visit left expected graph');
        if (view.t < schedule.matAt) return emit({ type: 'wait', minutes: schedule.matAt - view.t });
        requested = ['mat'];
        stage = 'claim-initial';
        return emit({ type: 'search' });
      } else if (stage === 'claim-initial' || stage === 'claim-daily') {
        const available = observation(view)?.stock ?? {};
        // Claim at most one of each scheduled item, not an entire stockpile.
        const desired = requested.filter(kind => (own(available, kind) ? available[kind] : 0) > 0);
        let command = acquisition(view, desired, catalog, geometry);
        if (!command && desired.length > 1) {
          // Fixed water-first fallback when both additions cannot be carried.
          for (const kind of desired) {
            command = acquisition(view, [kind], catalog, geometry);
            if (command) break;
          }
        }
        if (command) return emit(command);
        requested = [];
        stage = route === 'home' ? 'return-home' : 'routine';
      } else if (stage === 'return-home') {
        if (view.location === 'M') {
          installNeeded = true;
          return emit({ type: 'move', edge: 'HM' });
        }
        check(view.location === 'H', 'Home route left expected graph');
        if (installNeeded) {
          installNeeded = false;
          stage = 'routine';
          if (view.bag.some(item => catalog[item.kind].thermal > 0)) return emit({ type: 'setup' });
        }
        stage = 'routine';
      } else if (stage === 'daily-travel') {
        if (route === 'home' && view.location === 'H') return emit({ type: 'move', edge: 'HM' });
        check(view.location === (route === 'home' ? 'M' : 'G'), 'Delivery visit left expected graph');
        requested = ['water', 'food'];
        stage = 'claim-daily';
        return emit({ type: 'search' });
      } else if (stage === 'routine') {
        if (view.t >= schedule.firstDeliveryAt) {
          const due = Math.floor((view.t - schedule.firstDeliveryAt) / schedule.deliveryEvery);
          if (due > lastDelivery) {
            lastDelivery = due;
            stage = 'daily-travel';
            continue;
          }
        }
        const nextHour = (Math.floor(view.t / 60) + 1) * 60;
        const nextDelivery = schedule.firstDeliveryAt + (lastDelivery + 1) * schedule.deliveryEvery;
        const minutes = Math.min(nextHour, nextDelivery > view.t ? nextDelivery : nextHour) - view.t;
        const status = observation(view);
        check(status?.open !== false && status?.access !== false, 'Fixed controller encountered unusable rest facility');
        return emit({ type: 'rest', minutes });
      } else throw Error('Unknown controller stage');
    }
    throw Error('Controller made no temporal progress');
  }
  return { next };
}

function publicCheckpoint(view) {
  return {
    t: view.t, location: view.location, transit: view.transit, body: view.body,
    bag: view.bag, weightG: view.weightG, occupied: view.occupied, spent: view.spent,
    geo: view.geo, edges: view.edges, reports: view.reports,
  };
}

const activityFor = type => type === 'move' || type === 'retreat' ? 'move' :
  type === 'rest' || type === 'wait' ? type : 'work';

export function runCase(factors, { scenario = makeScenario(factors), includeTrace = false, guardView = false } = {}) {
  const preparation = PREPARATIONS.find(value => value.id === factors.preparation);
  check(preparation, 'Unknown preparation');
  const engine = createEngine(scenario);
  let state = engine.prepare(preparation.rows);
  const controller = createController(factors.route);
  const initialView = engine.view(state);
  const initial = {
    price: initialView.spent, weightG: initialView.weightG, cells: initialView.occupied,
    items: countKinds(initialView.bag),
  };
  const acquired = {}, consumed = {}, activityMinutes = { move: 0, work: 0, wait: 0, rest: 0 };
  const trace = [];
  let failedActions = 0;
  for (let decisions = 0; ; decisions++) {
    check(decisions < 3000, 'Experiment exceeded explicit decision bound');
    const view = engine.view(state);
    if (view.phase !== 'ACTIVE') break;
    const visible = guardView ? new Proxy(view, { get(target, property) {
      if (['termination', 'horizon', 'world', 'configBinding'].includes(property)) {
        throw Error('Controller attempted forbidden input: ' + String(property));
      }
      return Reflect.get(target, property);
    } }) : view;
    const command = controller.next(visible);
    check(command, 'Controller stopped an active run');
    const transition = engine.dispatch(state, command);
    const after = engine.view(transition.state);
    check(after.t > view.t, 'Controller produced zero-time action');
    activityMinutes[activityFor(command.type)] += after.t - view.t;
    if (transition.result === 'COMPLETED') {
      if (command.type === 'acquire') for (const kind of command.kinds) acquired[kind] = (acquired[kind] ?? 0) + 1;
      if (command.type === 'consume') for (const id of command.ids) {
        const kind = view.bag.find(item => item.id === id).kind;
        consumed[kind] = (consumed[kind] ?? 0) + 1;
      }
    } else if (transition.result === 'FAILED') failedActions++;
    trace.push({ start: view.t, end: after.t, command, result: transition.result,
      checkpoint: publicCheckpoint(after) });
    state = transition.state;
  }
  const final = engine.view(state);
  const result = {
    id: [factors.preparation, factors.route, factors.rations, factors.heat, factors.horizon].join('/'),
    factors: clone(factors), initial,
    final: { t: final.t, outcome: final.outcome, location: final.location, body: final.body,
      minimum: clone(state.minimum), weightG: final.weightG, cells: final.occupied, items: countKinds(final.bag) },
    acquired, consumed, activityMinutes, decisions: trace.length, failedActions,
    repacks: trace.filter(row => row.command.type === 'repack').length,
    traceSha256: createHash('sha256').update(JSON.stringify(trace)).digest('hex'),
    // Audit only after termination; never passed to the controller.
    audit: { eventIndex: state.eventIndex, worldStocks: Object.fromEntries(
      Object.entries(state.world.places).map(([id, place]) => [id, clone(place.stock)])) },
  };
  if (includeTrace) result.trace = trace;
  return result;
}

function comparePrefix(short, long) {
  let completedBoundaries = 0, clippedLastAction = false;
  for (const [index, row] of short.trace.entries()) {
    const other = long.trace[index];
    check(other && row.start === other.start && same(row.command, other.command), 'Horizon altered decision prefix: ' + short.id);
    if (row.end === other.end) {
      check(row.result === other.result && same(row.checkpoint, other.checkpoint), 'Horizon altered complete boundary: ' + short.id);
      completedBoundaries++;
    } else {
      check(index === short.trace.length - 1 && row.end === short.factors.horizon &&
        row.end < other.end && row.result === 'INCOMPLETE', 'Unexpected prefix truncation: ' + short.id);
      clippedLastAction = true;
    }
  }
  return { short: short.id, long: long.id, completedBoundaries, clippedLastAction, passed: true };
}

export function runMatrix() {
  const runs = [], prefixChecks = [];
  for (const preparation of PREPARATIONS) for (const route of ROUTES) {
    for (const rations of RATIONS) for (const heat of HEAT) {
      const family = HORIZONS.map(horizon => runCase({ preparation: preparation.id, route, rations, heat, horizon }, { includeTrace: true }));
      for (const short of family.slice(0, -1)) prefixChecks.push(comparePrefix(short, family.at(-1)));
      for (const run of family) { delete run.trace; runs.push(run); }
    }
  }
  return {
    version: 'sensitivity-v0.1', rulesVersion: fixture.rulesVersion,
    controller: 'fixed-route-public-schedule-v1', runtime: process.version,
    scenarioSource: 'scenarios/winter-demo.json',
    scenarioSha256: createHash('sha256').update(JSON.stringify(fixture)).digest('hex'),
    design: {
      matrix: '4 preparations x 2 fixed routes x 3 horizons x 2 ration schedules x 2 heat states',
      horizonsMinutes: HORIZONS, announcedSchedule: briefing,
      actualRations: { once: 'water1+food1 at840 only', daily: 'water1+food1 at840+n*1440, n=0..6, atM andG' },
      actualHeat: { kept: 'G heating from180 onward', lost: 'G heating from180 until960; home unaffected directly' },
      consumeThreshold: { W: 1800, N: 1800, scaleMaximum: 6000 },
      restCheckpointMinutes: 60,
      preparations: PREPARATIONS,
      limits: [
        'Deterministic fixed-route controllers, not optimal play or survival probabilities.',
        'Every profile has the same announced daily supply schedule; once means unannounced non-delivery after the first.',
        'Home obtains the announced M mat if needed, then visits M daily; support remains at G without heat-loss replanning.',
        'Repeated missed deliveries do not cancel later scheduled visits; the results include this fixed-controller response cost.',
        'G does not permit setup in the unchanged scenario; carried thermal gear cannot substitute for its heating in this controller.',
        'One water/food per day restores30/28 display points versus48/48 consumed by24h of pure rest; supply is under replacement.',
        'Controllers rest at hourly boundaries without a sleep quota, use no radios/lights, and do not value spare tools.',
        'Original passive E_minimal path is preserved separately; this minimal40 controller actively collects supplies and a mat.',
        'Core parameters and original scenario are unchanged; longer supply schedules are experimental assumptions.',
        'Reaching an evaluation horizon means the run was still alive there, not indefinite sustainability.',
      ],
    },
    runCount: runs.length, prefixComparisonCount: prefixChecks.length, prefixChecks, runs,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = runMatrix();
  if (process.argv.includes('--write-report')) writeFileSync(
    new URL('./sensitivity-v0.1-results.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ version: report.version, runCount: report.runCount,
    prefixComparisonCount: report.prefixComparisonCount,
    outcomes: Object.fromEntries(HORIZONS.map(horizon => [String(horizon), report.runs.filter(run =>
      run.factors.horizon === horizon).reduce((counts, run) => {
      counts[run.final.outcome] = (counts[run.final.outcome] ?? 0) + 1; return counts;
    }, {})])),
  }, null, 2));
}
