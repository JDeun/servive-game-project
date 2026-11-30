import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';
import { createContract, SAVE_VERSION } from '../src/simulation/contracts.mjs';

const scenario = JSON.parse(readFileSync(new URL('../scenarios/winter-demo.json', import.meta.url), 'utf8'));
const clone = value => JSON.parse(JSON.stringify(value));
const checks = [];
function test(name, run) { run(); checks.push(name); }
const engine = createEngine(scenario);
const original = engine.prepare([['water', 'water', 0, 0], ['radio', 'radio', 1, 0]]);
const progressed = engine.dispatch(original, { type: 'radio', id: 'radio' }).state;
const reached = engine.dispatch(progressed, { type: 'inspect' }).state;
function badSave(name, mutation, source = reached) {
  test(name, () => {
    const altered = clone(source);
    mutation(altered);
    assert.throws(() => engine.restore(JSON.stringify(altered)), /Contract:/);
  });
}
function badConfig(name, mutation) {
  test(name, () => {
    const altered = clone(scenario);
    mutation(altered);
    assert.throws(() => createEngine(altered), /Contract:/);
  });
}

test('save round trip preserves current format and continuation', () => {
  assert.equal(reached.saveVersion, SAVE_VERSION);
  const restored = engine.restore(engine.save(reached));
  assert.deepEqual(restored, reached);
  assert.deepEqual(engine.dispatch(restored, { type: 'wait', minutes: 3 }),
    engine.dispatch(reached, { type: 'wait', minutes: 3 }));
});
test('entire changed scenario is rejected despite unchanged id/version', () => {
  const changed = clone(scenario);
  changed.places.H.thermal = -8;
  assert.throws(() => createEngine(changed).restore(engine.save(reached)), /configuration mismatch/);
});
test('object property order does not change configuration identity', () => {
  function reverse(value) {
    if (Array.isArray(value)) return value.map(reverse);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).reverse().map(([key, part]) => [key, reverse(part)]));
    return value;
  }
  const reordered = createEngine(reverse(scenario));
  assert.deepEqual(reordered.restore(engine.save(reached)), reached);
});
test('engine owns a snapshot of configuration', () => {
  const mutable = clone(scenario);
  const independent = createEngine(mutable);
  mutable.places.H.thermal = 6000;
  assert.deepEqual(independent.dispatch(independent.prepare([]), { type: 'wait', minutes: 1 }).state.body,
    engine.dispatch(engine.prepare([]), { type: 'wait', minutes: 1 }).state.body);
});
test('configuration identity stays out of the player projection', () => {
  assert.equal(Object.hasOwn(engine.view(reached), 'configBinding'), false);
  assert.equal(Object.hasOwn(engine.view(reached), 'world'), false);
});
badSave('legacy save format explicitly rejected', state => { delete state.saveVersion; });
badSave('missing exact configuration identity rejected', state => { delete state.configBinding; });
badSave('scenario version mismatch rejected', state => { state.scenarioVersion = 'changed'; });
badSave('future world-event cursor rejected', state => { state.eventIndex += 1; });
badSave('impossible body minimum rejected', state => { state.minimum.W = state.body.W + 1; });
badSave('invalid injury level rejected', state => { state.body.I = 4; });
badSave('invalid tool charges rejected', state => { state.bag.find(item => item.kind === 'radio').charges = 3; });
badSave('duplicate bag instance rejected', state => { state.bag.push({ ...state.bag[0], x: 3 }); });
badSave('negative remote stock rejected', state => { state.world.places.C.stock.water = -1; });
badSave('unknown item in remote stock rejected', state => { state.world.places.C.stock.unknown = 1; });
badSave('fixed environment cannot change inside a save', state => { state.world.places.H.thermal = -8; });
badSave('unavailable shelter cannot retain completed setup', state => {
  state.setup = true;
  state.world.places.H.access = false;
});
badSave('future observation time rejected', state => { state.observed.H.at = state.t + 1; });
badSave('unpaired stock observation metadata rejected', state => { state.observed.H.stockAt = state.t; });
badSave('unknown report channel rejected', state => {
  state.reports.push({ id: 'invalid', at: 0, receivedAt: 1, channel: 'unknown' });
});
badSave('receipt cannot precede report publication', state => {
  state.reports.push({ id: 'invalid', at: 10, receivedAt: 9, channel: 'radio' });
});
badSave('history time gap rejected', state => { state.history[1].start += 1; });
badSave('history sequence mismatch rejected', state => { state.seq += 1; });
badSave('active state cannot carry an ending', state => { state.outcome = 'SURVIVED'; });
badSave('terminal survivor cannot claim transit without a position', state => {
  state.phase = 'TERMINAL'; state.outcome = 'SURVIVED_IN_TRANSIT';
});
test('unsafe nested save property rejected without changing the original', () => {
  const raw = engine.save(reached).replace('"observed":{', '"observed":{"__proto__":{"polluted":true},');
  assert.throws(() => engine.restore(raw), /unsafe JSON key/);
  assert.equal({}.polluted, undefined);
  assert.deepEqual(engine.restore(engine.save(reached)), reached);
});
test('interrupted and terminal returning positions round trip', () => {
  const short = clone(scenario);
  short.horizon = 8;
  short.events.push({ id: 'block-start', at: 5, effects: [{ type: 'edge', edge: 'CH', blocked: true }] });
  const interruptedEngine = createEngine(short);
  const stopped = interruptedEngine.dispatch(interruptedEngine.prepare([]), { type: 'move', edge: 'CH' }).state;
  assert.equal(stopped.t, 5);
  assert.deepEqual(interruptedEngine.restore(interruptedEngine.save(stopped)), stopped);
  const altered = clone(stopped);
  altered.transit.to = 'G';
  assert.throws(() => interruptedEngine.restore(JSON.stringify(altered)), /transit endpoints/);
  const terminal = interruptedEngine.dispatch(stopped, { type: 'retreat' }).state;
  assert.equal(terminal.outcome, 'SURVIVED_IN_TRANSIT');
  assert.equal(terminal.transit.returning, true);
  assert.deepEqual(interruptedEngine.restore(interruptedEngine.save(terminal)), terminal);
});
badConfig('non-finite configuration value rejected before cloning', cfg => { cfg.items.water.g = NaN; });
badConfig('negative item effect rejected', cfg => { cfg.items.water.effect.W = -1; });
badConfig('fractional time rejected', cfg => { cfg.horizon = 3.5; });
badConfig('invalid thermal gear value rejected', cfg => { cfg.items.blanket.thermal = '6'; });
badConfig('unsupported treatment level rejected', cfg => { cfg.items.aid.treat = 3; });
badConfig('unknown event effect rejected', cfg => { cfg.events[0].effects[0].type = 'teleport'; });
badConfig('reserved transit place rejected', cfg => { cfg.places.TRANSIT = { thermal: 0 }; });
badConfig('broadcast channel cannot also be a place identifier', cfg => {
  cfg.places.radio = { thermal: 0 };
});
badConfig('producer report cannot contain observation receipt metadata', cfg => {
  Object.assign(cfg.events[0].effects[0].report, { at: 0, receivedAt: 0, channel: 'radio' });
});
badConfig('duplicate edge identifier rejected', cfg => { cfg.edges[1].id = cfg.edges[0].id; });
badConfig('unsafe movement arithmetic rejected', cfg => { cfg.edges[0].minutes = 5_256_000; cfg.bag.maxG = 1_000_000; });
badConfig('future initial report rejected', cfg => { cfg.initialReports[0].at = 1; });
test('unsafe configuration dictionary key rejected', () => {
  const unsafe = JSON.parse(JSON.stringify(scenario).replace('"water":{', '"__proto__":{'));
  assert.throws(() => createContract(unsafe), /unsafe JSON key/);
});
test('non-plain and sparse configuration values rejected', () => {
  const nonPlain = clone(scenario);
  nonPlain.extra = new Date(0);
  assert.throws(() => createContract(nonPlain), /non-plain JSON object/);
  const sparse = clone(scenario);
  sparse.known = new Array(2);
  assert.throws(() => createContract(sparse), /sparse JSON array/);
});
test('configuration getters are rejected without executing', () => {
  const accessor = clone(scenario);
  let called = false;
  Object.defineProperty(accessor, 'extra', { enumerable: true, get() { called = true; return 1; } });
  assert.throws(() => createContract(accessor), /accessor/);
  assert.equal(called, false);
});
test('configured replenishment may exceed its initial stock bound', () => {
  const abundant = clone(scenario);
  abundant.places.H.stock.water = 1_000_000;
  abundant.events.push({ id: 'replenishment', at: 1, effects: [{ type: 'stock', place: 'H', item: 'water', delta: 1 }] });
  const stocked = createEngine(abundant);
  const state = stocked.dispatch(stocked.prepare([]), { type: 'wait', minutes: 1 }).state;
  assert.equal(state.world.places.H.stock.water, 1_000_001);
  assert.deepEqual(stocked.restore(stocked.save(state)), state);
});

console.log(JSON.stringify({ version: SAVE_VERSION, checkCount: checks.length, checks }, null, 2));
