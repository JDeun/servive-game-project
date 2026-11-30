import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';

// Behavioral boundaries: paired worlds differ only in information the player
// cannot currently observe. These tests do not inspect engine implementation.
const fixture = JSON.parse(readFileSync(new URL('../scenarios/winter-demo.json', import.meta.url), 'utf8'));
const checks = [];
const failures = [];
const clone = value => JSON.parse(JSON.stringify(value));
const test = (name, fn) => {
  try { fn(); checks.push(name); }
  catch (error) { failures.push({ name, error: error.message }); }
};
const scenario = () => {
  const cfg = clone(fixture);
  cfg.events = [];
  cfg.places.H.distribution = true;
  cfg.places.H.stock = { food: 1 };
  return cfg;
};
const change = (at, field, value, place = 'H') => ({
  at, id: `change-${place}-${field}-${at}`,
  effects: [{ type: 'place', place, field, value }],
});
const report = (at, channel = 'H') => ({
  at, id: `report-${channel}-${at}`,
  effects: [{ type: 'report', channel, report: { id: 'new-notice', text: 'Read at the notice board', source: 'notice' } }],
});
const observe = (engine, state, place = 'H') => engine.view(state).geo.find(row => row.id === place).observation;
const hasNotice = (engine, state) => engine.view(state).reports.some(row => row.id === 'new-notice');
const gear = [['blanket', 'blanket', 0, 0]];
const commands = {
  rest: { type: 'rest', minutes: 10 },
  search: { type: 'search' },
  setup: { type: 'setup' },
  acquire: { type: 'acquire', kinds: ['food'] },
};

for (const field of ['open', 'access']) {
  for (const [type, command] of Object.entries(commands)) {
    test(`${type}: ${field} loss interrupts immediately without completion effects`, () => {
      const cfg = scenario();
      cfg.events = [change(3, field, false)];
      const engine = createEngine(cfg);
      const before = engine.prepare(gear);
      const saved = engine.save(before);
      const result = engine.dispatch(before, command);
      assert.equal(result.result, 'INTERRUPTED');
      assert.equal(result.state.t, 3);
      assert.equal(result.state.phase, 'ACTIVE');
      assert.equal(result.state.setup, false);
      assert.deepEqual(result.state.bag, before.bag);
      assert.equal(result.state.world.places.H.stock.food, 1);
      assert.equal(observe(engine, result.state)[field], false);
      assert.equal(observe(engine, result.state).stock, undefined);
      assert.equal(result.state.body.W, before.body.W - (type === 'rest' ? 2 : 4) * 3);
      assert.equal(engine.save(before), saved);
    });
    test(`${type}: known ${field} loss rejects without changing the state`, () => {
      const cfg = scenario();
      cfg.places.H[field] = false;
      const engine = createEngine(cfg);
      const known = engine.dispatch(engine.prepare(gear), { type: 'inspect' }).state;
      const saved = engine.save(known);
      assert.throws(() => engine.dispatch(known, command));
      assert.equal(engine.save(known), saved);
    });
    test(`${type}: unknown ${field} loss costs one work minute and grants nothing`, () => {
      const cfg = scenario();
      cfg.places.H[field] = false;
      const engine = createEngine(cfg);
      const before = engine.prepare(gear);
      const result = engine.dispatch(before, command);
      assert.equal(result.result, 'FAILED');
      assert.equal(result.state.t, 1);
      assert.equal(result.state.body.W, before.body.W - 4);
      assert.equal(result.state.body.S, before.body.S - 6);
      assert.equal(result.state.setup, false);
      assert.deepEqual(result.state.bag, before.bag);
      assert.equal(result.state.world.places.H.stock.food, 1);
      assert.equal(observe(engine, result.state)[field], false);
      assert.equal(observe(engine, result.state).stock, undefined);
    });
  }
}

for (const field of ['open', 'access']) {
  for (const command of [commands.search, commands.acquire, { type: 'inspect' }]) {
    test(`${command.type}: hidden stock behind ${field}=false does not affect public view`, () => {
      const views = [];
      for (const stock of [0, 9]) {
        const cfg = scenario();
        cfg.places.H[field] = false;
        cfg.places.H.stock.food = stock;
        const engine = createEngine(cfg);
        const before = engine.prepare();
        const result = engine.dispatch(before, command);
        assert.equal(observe(engine, result.state).stock, undefined);
        views.push(engine.view(result.state));
      }
      assert.deepEqual(views[0], views[1]);
    });
  }
}

test('closure at acquisition completion takes precedence over item transfer', () => {
  const cfg = scenario();
  cfg.events = [change(5, 'open', false)];
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare(), commands.acquire);
  assert.equal(result.result, 'INTERRUPTED');
  assert.equal(result.state.t, 5);
  assert.equal(result.state.bag.length, 0);
  assert.equal(result.state.world.places.H.stock.food, 1);
});

test('search charges are spent once when an unknown closed entrance blocks the attempt', () => {
  const cfg = scenario();
  cfg.places.H.dark = true;
  cfg.places.H.open = false;
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare([['light', 'light', 0, 0]]), { type: 'search', id: 'light' });
  assert.equal(result.result, 'FAILED');
  assert.equal(result.state.t, 1);
  assert.equal(result.state.bag[0].charges, 1);
  const saved = engine.save(result.state);
  assert.throws(() => engine.dispatch(result.state, { type: 'search', id: 'light' }));
  assert.equal(engine.save(result.state), saved);
});

test('interruption preserves the previous stock observation without refreshing hidden stock', () => {
  const views = [];
  for (const delta of [-1, 8]) {
    const cfg = scenario();
    cfg.events = [{
      at: 13, id: 'close-and-stock', effects: [
        { type: 'place', place: 'H', field: 'open', value: false },
        { type: 'stock', place: 'H', item: 'food', delta },
      ],
    }];
    const engine = createEngine(cfg);
    const known = engine.dispatch(engine.prepare(), commands.search).state;
    assert.deepEqual(observe(engine, known).stock, { food: 1 });
    const result = engine.dispatch(known, commands.acquire);
    assert.equal(result.result, 'INTERRUPTED');
    assert.equal(result.state.t, 13);
    assert.equal(result.state.bag.length, 0);
    assert.deepEqual(observe(engine, result.state).stock, { food: 1 });
    assert.equal(observe(engine, result.state).stockAt, 10);
    assert.equal(observe(engine, result.state).at, 13);
    views.push(engine.view(result.state));
  }
  assert.deepEqual(views[0], views[1]);
});

test('rest does not read notice boards or refresh status for an unobserved heating change', () => {
  const cfg = scenario();
  cfg.places.H.heat = true;
  cfg.events = [report(12), change(13, 'heat', false)];
  const engine = createEngine(cfg);
  const known = engine.dispatch(engine.prepare(), { type: 'inspect' }).state;
  const result = engine.dispatch(known, { type: 'rest', minutes: 20 });
  assert.equal(result.result, 'COMPLETED');
  assert.equal(result.state.t, 30);
  assert.equal(hasNotice(engine, result.state), false);
  assert.equal(observe(engine, result.state).heat, true);
  assert.equal(observe(engine, result.state).at, 10);
});

test('awake wait observes a local physical change without reading a notice board', () => {
  const cfg = scenario();
  cfg.places.H.heat = true;
  cfg.events = [report(12), change(13, 'heat', false)];
  const engine = createEngine(cfg);
  const known = engine.dispatch(engine.prepare(), { type: 'inspect' }).state;
  const result = engine.dispatch(known, { type: 'wait', minutes: 20 });
  assert.equal(result.result, 'COMPLETED');
  assert.equal(hasNotice(engine, result.state), false);
  assert.equal(observe(engine, result.state).heat, false);
  assert.equal(observe(engine, result.state).at, 13);
  assert.equal(observe(engine, result.state).stock, undefined);
});

test('physical interruption does not read the local report channel', () => {
  const cfg = scenario();
  cfg.events = [report(2), change(3, 'access', false)];
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare(), { type: 'rest', minutes: 10 });
  assert.equal(result.result, 'INTERRUPTED');
  assert.equal(result.state.t, 3);
  assert.equal(hasNotice(engine, result.state), false);
});

test('closed inspection and reopening require explicit later inspection to read reports', () => {
  const cfg = scenario();
  cfg.places.H.open = false;
  cfg.events = [report(1), change(20, 'open', true)];
  const engine = createEngine(cfg);
  const closed = engine.dispatch(engine.prepare(), { type: 'inspect' }).state;
  assert.equal(hasNotice(engine, closed), false);
  const opened = engine.dispatch(closed, { type: 'wait', minutes: 10 }).state;
  assert.equal(observe(engine, opened).open, true);
  assert.equal(hasNotice(engine, opened), false);
  const inspected = engine.dispatch(opened, { type: 'inspect' }).state;
  assert.equal(hasNotice(engine, inspected), true);
  assert.equal(engine.view(inspected).reports.find(row => row.id === 'new-notice').receivedAt, 30);
});

test('remote physical and stock changes do not alter a stationary player view', () => {
  const views = [];
  for (const changed of [false, true]) {
    const cfg = scenario();
    if (changed) cfg.events = [{
      at: 2, id: 'remote-change', effects: [
        { type: 'place', place: 'C', field: 'open', value: false },
        { type: 'stock', place: 'C', item: 'water', delta: 7 },
      ],
    }];
    const engine = createEngine(cfg);
    views.push(engine.view(engine.dispatch(engine.prepare(), { type: 'wait', minutes: 10 }).state));
  }
  assert.deepEqual(views[0], views[1]);
});

test('death on the closure tick takes priority and completion grants nothing', () => {
  const cfg = scenario();
  cfg.initial.H = 6;
  cfg.initial.I = 1;
  cfg.events = [change(2, 'open', false)];
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare(), commands.acquire);
  assert.equal(result.result, 'INCOMPLETE');
  assert.equal(result.state.t, 2);
  assert.equal(result.state.outcome, 'DEAD');
  assert.equal(result.state.bag.length, 0);
  assert.equal(result.state.world.places.H.stock.food, 1);
});

test('closure at the horizon stops setup before survival is recorded', () => {
  const cfg = scenario();
  cfg.horizon = 3;
  cfg.events = [change(3, 'open', false)];
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare(gear), commands.setup);
  assert.equal(result.result, 'INTERRUPTED');
  assert.equal(result.state.t, 3);
  assert.equal(result.state.outcome, 'SURVIVED');
  assert.equal(result.state.setup, false);
});

test('arrival at a closed entrance observes status without treating it as a blocked route', () => {
  const cfg = scenario();
  cfg.places.C.open = false;
  const engine = createEngine(cfg);
  const arrived = engine.dispatch(engine.prepare(), { type: 'move', edge: 'CH' });
  assert.equal(arrived.result, 'COMPLETED');
  assert.equal(arrived.state.loc, 'C');
  assert.equal(observe(engine, arrived.state, 'C').open, false);
  assert.equal(observe(engine, arrived.state, 'C').stock, undefined);
  const saved = engine.save(arrived.state);
  assert.throws(() => engine.dispatch(arrived.state, commands.search));
  assert.equal(engine.save(arrived.state), saved);
  assert.equal(engine.dispatch(arrived.state, { type: 'move', edge: 'CH' }).state.loc, 'H');
});

test('facility closure still allows personal supplies and onward movement', () => {
  const cfg = scenario();
  cfg.events = [change(3, 'access', false)];
  const engine = createEngine(cfg);
  const interrupted = engine.dispatch(engine.prepare([['water', 'water', 0, 0]]), commands.rest);
  assert.equal(interrupted.result, 'INTERRUPTED');
  const consumed = engine.dispatch(interrupted.state, { type: 'consume', ids: ['water'] });
  assert.equal(consumed.result, 'COMPLETED');
  assert.equal(consumed.state.bag.length, 0);
  assert.equal(engine.dispatch(consumed.state, { type: 'move', edge: 'HM' }).state.loc, 'M');
});

test('losing shelter access removes the installed thermal bonus while retaining the gear', () => {
  const cfg = scenario();
  cfg.events = [change(35, 'access', false), change(50, 'access', true)];
  const engine = createEngine(cfg);
  const installed = engine.dispatch(engine.prepare(gear), commands.setup).state;
  assert.equal(installed.setup, true);
  const closed = engine.dispatch(installed, { type: 'wait', minutes: 5 }).state;
  assert.equal(closed.t, 35);
  assert.equal(closed.setup, false);
  assert.deepEqual(closed.bag, installed.bag);
  const exposed = engine.dispatch(closed, { type: 'wait', minutes: 5 }).state;
  assert.equal(exposed.body.T, closed.body.T + cfg.places.H.thermal * 5);
  const reopened = engine.dispatch(exposed, { type: 'wait', minutes: 10 }).state;
  assert.equal(reopened.setup, false);
  assert.equal(engine.dispatch(reopened, commands.setup).state.setup, true);
});

test('edge reinspection refreshes a stale blocked report and restores route choice', () => {
  const cfg = scenario();
  cfg.events = [
    { at: 1, id: 'block', effects: [{ type: 'edge', edge: 'CH', blocked: true }] },
    { at: 10, id: 'clear', effects: [{ type: 'edge', edge: 'CH', blocked: false }] },
  ];
  const engine = createEngine(cfg);
  const hidden = engine.dispatch(engine.prepare(), { type: 'wait', minutes: 1 }).state;
  assert.equal(engine.view(hidden).edges.find(row => row.id === 'CH').observation, null);
  const blocked = engine.dispatch(hidden, { type: 'inspectEdge', edge: 'CH' }).state;
  assert.equal(blocked.t, 6);
  assert.deepEqual(engine.view(blocked).edges.find(row => row.id === 'CH').observation, { blocked: true, at: 6 });
  const cleared = engine.dispatch(blocked, { type: 'wait', minutes: 4 }).state;
  assert.equal(engine.view(cleared).edges.find(row => row.id === 'CH').observation.blocked, true);
  assert.throws(() => engine.dispatch(cleared, { type: 'move', edge: 'CH' }));
  const refreshed = engine.dispatch(cleared, { type: 'inspectEdge', edge: 'CH' }).state;
  assert.equal(refreshed.t, 15);
  assert.deepEqual(engine.view(refreshed).edges.find(row => row.id === 'CH').observation, { blocked: false, at: 15 });
  assert.equal(engine.dispatch(refreshed, { type: 'move', edge: 'CH' }).state.loc, 'C');
});

test('edge inspection observes the completion-time state without unrelated information', () => {
  const cfg = scenario();
  cfg.events = [report(1), { at: 3, id: 'block', effects: [{ type: 'edge', edge: 'CH', blocked: true }] }];
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare(), { type: 'inspectEdge', edge: 'CH' });
  assert.equal(result.result, 'COMPLETED');
  assert.equal(result.state.t, 5);
  assert.deepEqual(engine.view(result.state).edges.find(row => row.id === 'CH').observation, { blocked: true, at: 5 });
  assert.equal(hasNotice(engine, result.state), false);
  assert.equal(observe(engine, result.state), null);
});

test('edge inspection rejects unknown and nonincident routes without time or information', () => {
  const cfg = scenario();
  cfg.known = ['H'];
  const engine = createEngine(cfg);
  const state = engine.prepare();
  const saved = engine.save(state);
  for (const edge of ['CH', 'GM', 'absent']) assert.throws(() => engine.dispatch(state, { type: 'inspectEdge', edge }));
  assert.equal(engine.save(state), saved);
  assert.deepEqual(engine.view(state).edges, []);
});

test('incomplete edge inspection at the horizon discloses no route observation', () => {
  const cfg = scenario();
  cfg.horizon = 3;
  cfg.events = [{ at: 1, id: 'block', effects: [{ type: 'edge', edge: 'CH', blocked: true }] }];
  const engine = createEngine(cfg);
  const result = engine.dispatch(engine.prepare(), { type: 'inspectEdge', edge: 'CH' });
  assert.equal(result.result, 'INCOMPLETE');
  assert.equal(result.state.t, 3);
  assert.equal(result.state.outcome, 'SURVIVED');
  assert.equal(engine.view(result.state).edges.find(row => row.id === 'CH').observation, null);
});

test('a blocked-route attempt observes a clearing that occurs during its cost minute', () => {
  const cfg = scenario();
  cfg.events = [
    { at: 1, id: 'block', effects: [{ type: 'edge', edge: 'CH', blocked: true }] },
    { at: 2, id: 'clear', effects: [{ type: 'edge', edge: 'CH', blocked: false }] },
  ];
  const engine = createEngine(cfg);
  const hidden = engine.dispatch(engine.prepare(), { type: 'wait', minutes: 1 }).state;
  const attempt = engine.dispatch(hidden, { type: 'move', edge: 'CH' });
  assert.equal(attempt.result, 'FAILED');
  assert.equal(attempt.state.t, 2);
  assert.equal(attempt.state.loc, 'H');
  assert.deepEqual(engine.view(attempt.state).edges.find(row => row.id === 'CH').observation,
    { blocked: false, at: 2 });
  assert.equal(engine.dispatch(attempt.state, { type: 'move', edge: 'CH' }).state.loc, 'C');
});

test('acquisition resolves many item ID collisions without overflowing the ID limit', () => {
  const cfg = scenario();
  cfg.items.food.p = 0;
  cfg.items.food.g = 0;
  cfg.bag.w = 100;
  cfg.bag.h = 1;
  const rows = Array.from({ length: 31 }, (_, index) =>
    ['acq:0:0' + ':next'.repeat(index), 'food', index, 0]);
  const engine = createEngine(cfg);
  const before = engine.prepare(rows);
  const result = engine.dispatch(before, commands.acquire);
  assert.equal(result.result, 'COMPLETED');
  assert.equal(result.state.t, 5);
  assert.equal(result.state.bag.length, 32);
  assert.equal(result.state.world.places.H.stock.food, 0);
  const ids = new Set(result.state.bag.map(item => item.id));
  assert.equal(ids.size, 32);
  assert.ok(result.state.bag.every(item => item.id.length <= 160));
  assert.ok(rows.every(([id]) => ids.has(id)));
});

test('private edge metadata cannot enter the public view', () => {
  const views = [];
  for (const hiddenRisk of [1, 99]) {
    const cfg = scenario();
    cfg.edges[0].privateMetadata = { hiddenRisk, plannedBlockAt: hiddenRisk + 100 };
    const engine = createEngine(cfg);
    const visible = engine.view(engine.prepare());
    assert.deepEqual(Object.keys(visible.edges[0]).sort(), ['a', 'b', 'id', 'minutes', 'observation']);
    views.push(visible);
  }
  assert.deepEqual(views[0], views[1]);
});

console.log(JSON.stringify({ version: 'core-v0.2-boundaries', checkCount: checks.length, checks, failures }, null, 2));
if (failures.length) throw new Error(`${failures.length} behavioral boundary checks failed`);
