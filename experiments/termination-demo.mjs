import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createEngine } from '../src/simulation/core.mjs';

const config = JSON.parse(readFileSync(new URL('../scenarios/winter-evacuation-demo.json', import.meta.url), 'utf8'));
const bag = [
  ['w1', 'water', 0, 0], ['w2', 'water', 1, 2], ['f1', 'food', 1, 0], ['f2', 'food', 4, 3],
  ['b', 'blanket', 2, 1], ['r', 'radio', 4, 0], ['l', 'light', 5, 1], ['g', 'gloves', 3, 3],
];
const checks = [], results = [];
function run(name, play, expected) {
  const engine = createEngine(config);
  let state = engine.prepare(bag);
  const actions = {
    act(command) { state = engine.dispatch(state, command).state; },
    until(t, type = 'wait') { if (state.t < t) this.act({ type, minutes: t - state.t }); },
    rejectEvacuation() {
      const before = engine.save(state);
      assert.throws(() => engine.dispatch(state, { type: 'evacuate' }), /window/);
      assert.equal(engine.save(state), before);
      checks.push('missed optional window rejects without time/state change');
    },
  };
  play(actions);
  assert.equal(state.outcome, expected);
  assert.deepEqual(engine.restore(engine.save(state)), state);
  checks.push(name + ': expected ending and save round trip');
  results.push({ name, outcome: state.outcome, t: state.t, location: state.loc,
    body: state.body, weightG: engine.view(state).weightG, spent: state.spent,
    actions: state.history });
}
const travel = a => { a.act({ type: 'move', edge: 'HM' }); a.act({ type: 'move', edge: 'GM' }); };
const eat = (a, n) => a.act({ type: 'consume', ids: ['w' + n, 'f' + n] });
run('take_optional_evacuation', a => {
  travel(a); a.until(180); a.act({ type: 'evacuate' });
}, 'EVACUATED');
run('stay_home', a => {
  a.act({ type: 'inspect' }); a.act({ type: 'setup' });
  a.until(180, 'rest'); eat(a, 1); a.until(900, 'rest'); eat(a, 2); a.until(1440, 'rest');
}, 'SURVIVED');
run('miss_window_keep_surviving', a => {
  travel(a); a.until(361); a.rejectEvacuation(); eat(a, 1);
  a.until(900, 'rest'); eat(a, 2); a.until(1440, 'rest');
}, 'SURVIVED');
const report = { version: 'termination-demo-v0.1', runtime: process.version,
  scenario: config.id, checkCount: checks.length, checks, results };
if (process.argv.includes('--write-report')) {
  writeFileSync(new URL('./termination-demo-results.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
}
console.log(JSON.stringify(report, null, 2));
