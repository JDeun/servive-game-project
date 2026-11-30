import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';

// Endings are optional player outcomes, separate from physical action success.
const fixture = JSON.parse(readFileSync(new URL('../scenarios/winter-demo.json', import.meta.url), 'utf8'));
const clone = value => JSON.parse(JSON.stringify(value));
const checks = [], failures = [];
function test(name, run) {
  try { run(); checks.push(name); }
  catch (error) { failures.push({ name, error: error.message }); }
}
function config(termination = { version: 1, kind: 'duration', deadline: 60 }) {
  const cfg = clone(fixture);
  delete cfg.horizon;
  cfg.termination = termination;
  cfg.events = [];
  cfg.initialReports = [];
  cfg.places.H.thermal = 0;
  return cfg;
}
function evacuation(patch = {}) {
  return config({ version: 1, kind: 'evacuation', deadline: 60,
    destination: 'H', opensAt: 10, closesAt: 40, actionMinutes: 5, ...patch });
}
function advance(engine, state, minutes) {
  return engine.dispatch(state, { type: 'wait', minutes }).state;
}
function unchangedRejection(engine, state, command) {
  const before = engine.save(state);
  assert.throws(() => engine.dispatch(state, command));
  assert.equal(engine.save(state), before);
}
const closing = (at, field = 'access', value = false) => ({
  at, id: 'physical-change-' + at + '-' + field,
  effects: [{ type: 'place', place: 'H', field, value }],
});

test('explicit duration works without a legacy horizon and preserves incomplete consumption', () => {
  const engine = createEngine(config({ version: 1, kind: 'duration', deadline: 3 }));
  const start = engine.prepare([['water', 'water', 0, 0]]);
  const result = engine.dispatch(start, { type: 'consume', ids: ['water'] });
  assert.equal(result.result, 'INCOMPLETE');
  assert.equal(result.state.outcome, 'SURVIVED');
  assert.equal(result.state.t, 3);
  assert.deepEqual(result.state.bag, start.bag);
  assert.equal(result.state.body.W, start.body.W - 12);
});
test('explicit and legacy duration produce identical visible outcomes', () => {
  const explicit = config({ version: 1, kind: 'duration', deadline: 3 });
  const legacy = clone(explicit);
  delete legacy.termination;
  legacy.horizon = 3;
  const a = createEngine(explicit), b = createEngine(legacy);
  const ar = a.dispatch(a.prepare(), { type: 'move', edge: 'CH' });
  const br = b.dispatch(b.prepare(), { type: 'move', edge: 'CH' });
  assert.equal(ar.state.outcome, 'SURVIVED_IN_TRANSIT');
  assert.deepEqual(a.view(ar.state), b.view(br.state));
});
test('matching legacy horizon is accepted with explicit duration', () => {
  const cfg = config();
  cfg.horizon = cfg.termination.deadline;
  const engine = createEngine(cfg);
  assert.equal(advance(engine, engine.prepare(), 60).outcome, 'SURVIVED');
});

for (const [name, mutate] of [
  ['conflicting duration sources', cfg => { cfg.horizon = 59; }],
  ['missing duration policy', cfg => { delete cfg.termination; }],
  ['unsupported policy version', cfg => { cfg.termination.version = 2; }],
  ['unsupported endless kind', cfg => { cfg.termination.kind = 'endless'; }],
  ['fractional deadline', cfg => { cfg.termination.deadline = 60.5; }],
  ['extra policy fields', cfg => { cfg.termination.hiddenRule = true; }],
  ['unknown destination', cfg => { cfg.termination.destination = 'missing'; }],
  ['destination outside initial knowledge', cfg => { cfg.known = ['H']; cfg.termination.destination = 'R'; }],
  ['negative opening time', cfg => { cfg.termination.opensAt = -1; }],
  ['window beyond final deadline', cfg => { cfg.termination.closesAt = 61; }],
  ['window too short for the action', cfg => { cfg.termination.closesAt = 14; }],
  ['zero action duration', cfg => { cfg.termination.actionMinutes = 0; }],
  ['fractional action duration', cfg => { cfg.termination.actionMinutes = 1.5; }],
]) {
  test('invalid ending configuration rejected: ' + name, () => {
    const cfg = evacuation();
    mutate(cfg);
    assert.throws(() => createEngine(cfg));
  });
}

test('published ending terms do not reveal unobserved facility truth', () => {
  const views = [];
  for (const open of [false, true]) {
    const cfg = evacuation();
    cfg.places.H.open = open;
    const engine = createEngine(cfg);
    const view = engine.view(engine.prepare());
    assert.deepEqual(view.termination, cfg.termination);
    views.push(view);
  }
  assert.deepEqual(views[0], views[1]);
});
test('evacuation is unavailable under a duration-only policy', () => {
  const engine = createEngine(config());
  unchangedRejection(engine, engine.prepare(), { type: 'evacuate' });
});
test('wrong location cannot claim evacuation', () => {
  const engine = createEngine(evacuation({ destination: 'R', opensAt: 0 }));
  unchangedRejection(engine, engine.prepare(), { type: 'evacuate' });
});
test('attempt before the public window costs nothing', () => {
  const engine = createEngine(evacuation());
  unchangedRejection(engine, engine.prepare(), { type: 'evacuate' });
});
test('an attempt that cannot finish inside the known window costs nothing', () => {
  const engine = createEngine(evacuation());
  const state = advance(engine, engine.prepare(), 36);
  unchangedRejection(engine, state, { type: 'evacuate' });
});
test('missing the optional window still leaves a living run active', () => {
  const engine = createEngine(evacuation());
  const state = advance(engine, engine.prepare(), 41);
  assert.equal(state.phase, 'ACTIVE');
  assert.equal(state.outcome, null);
  unchangedRejection(engine, state, { type: 'evacuate' });
  assert.equal(advance(engine, state, 19).outcome, 'SURVIVED');
});
test('evacuation starts at the opening and charges ordinary work time', () => {
  const engine = createEngine(evacuation());
  const state = advance(engine, engine.prepare(), 10);
  const before = engine.save(state);
  const result = engine.dispatch(state, { type: 'evacuate' });
  assert.equal(result.result, 'COMPLETED');
  assert.equal(result.state.t, 15);
  assert.equal(result.state.outcome, 'EVACUATED');
  assert.equal(result.state.body.W, state.body.W - 20);
  assert.equal(result.state.body.S, state.body.S - 30);
  assert.equal(result.state.loc, 'H');
  assert.equal(result.state.transit, null);
  assert.equal(engine.save(state), before);
});
test('completion exactly at the closing time is allowed', () => {
  const engine = createEngine(evacuation());
  const state = advance(engine, engine.prepare(), 35);
  const result = engine.dispatch(state, { type: 'evacuate' });
  assert.equal(result.state.t, 40);
  assert.equal(result.state.outcome, 'EVACUATED');
});
test('evacuation completion at the final deadline keeps its specific ending', () => {
  const engine = createEngine(evacuation({ opensAt: 0, closesAt: 5, deadline: 5 }));
  const result = engine.dispatch(engine.prepare(), { type: 'evacuate' });
  assert.equal(result.state.outcome, 'EVACUATED');
  assert.equal(result.state.t, 5);
  assert.equal(result.result, 'COMPLETED');
});
test('waiting at an evacuation destination never auto-evacuates', () => {
  const engine = createEngine(evacuation());
  assert.equal(advance(engine, engine.prepare(), 60).outcome, 'SURVIVED');
});
test('arriving inside the window still requires an explicit evacuation choice', () => {
  const engine = createEngine(evacuation({ destination: 'R', opensAt: 0, closesAt: 200, deadline: 300 }));
  const arrived = engine.dispatch(engine.prepare(), { type: 'move', edge: 'HR' }).state;
  assert.equal(arrived.loc, 'R');
  assert.equal(arrived.phase, 'ACTIVE');
  assert.equal(arrived.outcome, null);
  assert.equal(engine.dispatch(arrived, { type: 'evacuate' }).state.outcome, 'EVACUATED');
});

for (const field of ['open', 'access']) {
  test('known ' + field + ' loss rejects evacuation without cost', () => {
    const cfg = evacuation();
    cfg.places.H[field] = false;
    const engine = createEngine(cfg);
    const state = engine.dispatch(engine.prepare(), { type: 'inspect' }).state;
    unchangedRejection(engine, state, { type: 'evacuate' });
  });
  test('unknown ' + field + ' loss costs one attempt minute and gives no ending', () => {
    const cfg = evacuation({ opensAt: 0 });
    cfg.places.H[field] = false;
    const engine = createEngine(cfg);
    const start = engine.prepare();
    const result = engine.dispatch(start, { type: 'evacuate' });
    assert.equal(result.result, 'FAILED');
    assert.equal(result.state.t, 1);
    assert.equal(result.state.outcome, null);
    assert.equal(result.state.body.W, start.body.W - 4);
    assert.equal(result.state.body.S, start.body.S - 6);
    const observed = engine.view(result.state).geo.find(place => place.id === 'H').observation;
    assert.equal(observed[field], false);
    assert.equal(observed.stock, undefined);
  });
  test(field + ' loss during evacuation interrupts and preserves elapsed costs', () => {
    const cfg = evacuation({ opensAt: 0 });
    cfg.events = [closing(3, field)];
    const engine = createEngine(cfg);
    const start = engine.prepare();
    const result = engine.dispatch(start, { type: 'evacuate' });
    assert.equal(result.result, 'INTERRUPTED');
    assert.equal(result.state.t, 3);
    assert.equal(result.state.phase, 'ACTIVE');
    assert.equal(result.state.outcome, null);
    assert.equal(result.state.body.W, start.body.W - 12);
    assert.equal(result.state.body.S, start.body.S - 18);
  });
}
test('closure on the evacuation completion tick prevents its ending', () => {
  const cfg = evacuation({ opensAt: 0 });
  cfg.events = [closing(5)];
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare(), { type: 'evacuate' });
  assert.equal(result.result, 'INTERRUPTED');
  assert.equal(result.state.outcome, null);
  assert.equal(result.state.t, 5);
});
test('closure at the final deadline can prevent evacuation while preserving survival', () => {
  const cfg = evacuation({ opensAt: 0, closesAt: 5, deadline: 5 });
  cfg.events = [closing(5)];
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare(), { type: 'evacuate' });
  assert.equal(result.result, 'INTERRUPTED');
  assert.equal(result.state.outcome, 'SURVIVED');
});
test('death wins over evacuation, closure and the final deadline at the same minute', () => {
  const cfg = evacuation({ opensAt: 0, closesAt: 5, deadline: 5 });
  cfg.initial.H = 15;
  cfg.initial.I = 1;
  cfg.events = [closing(5)];
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare(), { type: 'evacuate' });
  assert.equal(result.result, 'INCOMPLETE');
  assert.equal(result.state.outcome, 'DEAD');
  assert.equal(result.state.t, 5);
  assert.equal(result.state.body.H, 0);
});
test('all same-minute physical effects apply before evacuation completion', () => {
  const cfg = evacuation({ opensAt: 0 });
  cfg.events = [
    { at: 5, id: 'a-close', effects: [{ type: 'place', place: 'H', field: 'open', value: false }] },
    { at: 5, id: 'b-reopen', effects: [{ type: 'place', place: 'H', field: 'open', value: true }] },
  ];
  const engine = createEngine(cfg);
  assert.equal(engine.dispatch(engine.prepare(), { type: 'evacuate' }).state.outcome, 'EVACUATED');
});
test('interrupted evacuation can be reconsidered after explicit reinspection', () => {
  const cfg = evacuation({ opensAt: 0 });
  cfg.events = [closing(3), closing(5, 'access', true)];
  const engine = createEngine(cfg);
  const stopped = engine.dispatch(engine.prepare(), { type: 'evacuate' }).state;
  const inspected = engine.dispatch(stopped, { type: 'inspect' }).state;
  assert.equal(inspected.t, 13);
  const result = engine.dispatch(inspected, { type: 'evacuate' });
  assert.equal(result.state.t, 18);
  assert.equal(result.state.outcome, 'EVACUATED');
});

test('evacuated saves round trip and remain terminal', () => {
  const engine = createEngine(evacuation({ opensAt: 0 }));
  const ended = engine.dispatch(engine.prepare(), { type: 'evacuate' }).state;
  assert.deepEqual(engine.restore(engine.save(ended)), ended);
  unchangedRejection(engine, ended, { type: 'wait', minutes: 1 });
});
test('changing the ending policy prevents cross-configuration restoration', () => {
  const cfg = evacuation({ opensAt: 0 });
  const engine = createEngine(cfg);
  const saved = engine.save(advance(engine, engine.prepare(), 2));
  cfg.termination.closesAt = 39;
  assert.throws(() => createEngine(cfg).restore(saved), /configuration mismatch/);
});
test('restoring an active evacuation run reproduces the subsequent ending', () => {
  const engine = createEngine(evacuation());
  const state = advance(engine, engine.prepare(), 10);
  assert.deepEqual(engine.dispatch(engine.restore(engine.save(state)), { type: 'evacuate' }),
    engine.dispatch(state, { type: 'evacuate' }));
});
test('a saved evacuation cannot be claimed from the wrong location or time', () => {
  const engine = createEngine(evacuation({ opensAt: 0 }));
  const ended = engine.dispatch(engine.prepare(), { type: 'evacuate' }).state;
  for (const mutate of [state => { state.loc = 'R'; }, state => { state.t = 4; }]) {
    const invalid = clone(ended);
    mutate(invalid);
    assert.throws(() => engine.restore(JSON.stringify(invalid)));
  }
});
test('a saved evacuation requires the corresponding completed action', () => {
  const engine = createEngine(evacuation({ opensAt: 0 }));
  const ended = engine.dispatch(engine.prepare(), { type: 'evacuate' }).state;
  for (const mutate of [
    state => { state.history.at(-1).type = 'wait'; },
    state => { state.history.at(-1).result = 'INCOMPLETE'; },
    state => { state.world.places.H.access = false; },
  ]) {
    const invalid = clone(ended);
    mutate(invalid);
    assert.throws(() => engine.restore(JSON.stringify(invalid)));
  }
});
test('forged evacuation outcome is rejected under a duration-only policy', () => {
  const engine = createEngine(config());
  const ended = advance(engine, engine.prepare(), 60);
  ended.outcome = 'EVACUATED';
  assert.throws(() => engine.restore(JSON.stringify(ended)));
});

console.log(JSON.stringify({ version: 'termination-v0.1', checkCount: checks.length, checks, failures }, null, 2));
if (failures.length) process.exitCode = 1;
