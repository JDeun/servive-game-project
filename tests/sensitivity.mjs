import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';
import { HORIZONS, RATIONS, HEAT, PREPARATIONS, makeScenario, runCase, runMatrix } from '../experiments/sensitivity-v0.1.mjs';

const checks = [], failures = [];
const test = (name, run) => {
  try { run(); checks.push(name); }
  catch (error) { failures.push({ name, error: error.message }); }
};
const fixture = JSON.parse(readFileSync(new URL('../scenarios/winter-demo.json', import.meta.url), 'utf8'));
const clone = value => JSON.parse(JSON.stringify(value));
const baseFactors = { preparation: 'minimal40', route: 'home', rations: 'daily', heat: 'kept', horizon: 1440 };

test('all four preparations obey original price, weight and geometric constraints', () => {
  const engine = createEngine(fixture);
  const expectedPrice = [40, 100, 100, 100];
  for (const [index, preparation] of PREPARATIONS.entries()) {
    const view = engine.view(engine.prepare(preparation.rows));
    assert.equal(view.spent, expectedPrice[index]);
    assert(view.weightG <= 8000);
    assert(view.occupied <= 24);
  }
});

test('event streams and public briefings are identical across horizons', () => {
  for (const rations of RATIONS) for (const heat of HEAT) {
    const configs = HORIZONS.map(horizon => makeScenario({ horizon, rations, heat }));
    for (const cfg of configs) {
      assert.deepEqual(cfg.events, configs[0].events);
      assert.deepEqual(cfg.initialReports, configs[0].initialReports);
    }
  }
});

test('experimental factors do not change body, item, map or preparation coefficients', () => {
  const first = makeScenario(baseFactors);
  for (const key of ['initial', 'items', 'bag', 'budget', 'places', 'edges', 'start', 'known']) {
    assert.deepEqual(first[key], fixture[key]);
  }
  const reports = [];
  for (const rations of RATIONS) for (const heat of HEAT) {
    reports.push(makeScenario({ ...baseFactors, rations, heat }).initialReports);
  }
  for (const value of reports) assert.deepEqual(value, reports[0]);
});

let report;
test('all 96 distinct factor combinations reach a real terminal state', () => {
  report = runMatrix();
  assert.equal(report.runCount, 96);
  assert.equal(new Set(report.runs.map(run => run.id)).size, 96);
  for (const run of report.runs) {
    assert(['SURVIVED', 'SURVIVED_IN_TRANSIT', 'DEAD'].includes(run.final.outcome));
    assert(run.final.t <= run.factors.horizon);
    if (run.final.outcome === 'DEAD') assert.equal(run.final.body.H, 0);
    else assert.equal(run.final.t, run.factors.horizon);
  }
});

test('completed transfers conserve carried items and initial expenditure in every run', () => {
  assert(report, 'Matrix must complete');
  for (const run of report.runs) {
    const kinds = new Set([...Object.keys(run.initial.items), ...Object.keys(run.acquired), ...Object.keys(run.consumed)]);
    for (const kind of kinds) {
      assert.equal((run.initial.items[kind] ?? 0) + (run.acquired[kind] ?? 0) -
        (run.consumed[kind] ?? 0), run.final.items[kind] ?? 0, run.id + ':' + kind);
    }
    assert(run.initial.price <= fixture.budget);
  }
});

test('world stock audit reconciles scheduled deliveries and successful collections', () => {
  assert(report, 'Matrix must complete');
  for (const run of report.runs) {
    const cfg = makeScenario(run.factors);
    const expected = Object.fromEntries(Object.entries(cfg.places).map(([id, place]) => [id, clone(place.stock ?? {})]));
    const due = [...cfg.events].filter(event => event.at <= run.final.t)
      .sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
    for (const event of due) for (const effect of event.effects) if (effect.type === 'stock') {
      expected[effect.place][effect.item] = Math.max(0, (expected[effect.place][effect.item] ?? 0) + effect.delta);
    }
    for (const [kind, count] of Object.entries(run.acquired)) {
      expected[run.factors.route === 'home' ? 'M' : 'G'][kind] -= count;
    }
    assert.deepEqual(run.audit.worldStocks, expected, run.id);
    assert.equal(run.audit.eventIndex, due.length);
  }
});

test('reported activity durations account for every elapsed minute', () => {
  assert(report, 'Matrix must complete');
  for (const run of report.runs) {
    assert.equal(Object.values(run.activityMinutes).reduce((a, b) => a + b, 0), run.final.t, run.id);
    assert(run.decisions > 0 && run.decisions < 3000);
    assert(run.final.weightG <= fixture.bag.maxG && run.final.cells <= 24);
  }
});

test('64 shared-prefix comparisons preserve decisions and complete public checkpoints', () => {
  assert.equal(report.prefixComparisonCount, 64);
  assert.equal(report.prefixChecks.length, 64);
  assert(report.prefixChecks.every(value => value.passed && value.completedBoundaries > 0));
});

test('controller never reads horizon, termination settings or hidden world state', () => {
  for (const route of ['home', 'support']) {
    const factors = { ...baseFactors, route };
    assert.deepEqual(runCase(factors, { guardView: true }), runCase(factors));
  }
});

test('unobserved remote stock cannot change decisions or public checkpoints', () => {
  const cfgA = makeScenario(baseFactors), cfgB = clone(cfgA);
  cfgB.places.C.stock.water = 17;
  const a = runCase(baseFactors, { scenario: cfgA, includeTrace: true });
  const b = runCase(baseFactors, { scenario: cfgB, includeTrace: true });
  assert.deepEqual(a.trace, b.trace);
  assert.deepEqual(a.final, b.final);
  assert.notDeepEqual(a.audit.worldStocks.C, b.audit.worldStocks.C);
});

test('same scenario and controller reproduce transfers, outcomes and trace digest', () => {
  const factors = { ...baseFactors, preparation: 'thermal100', horizon: 4320, heat: 'lost' };
  assert.deepEqual(runCase(factors), runCase(factors));
});

console.log(JSON.stringify({ version: 'sensitivity-v0.1-tests', checkCount: checks.length, checks, failures }, null, 2));
if (failures.length) process.exitCode = 1;
