/** Portable JSON/save contracts for the finite simulation prototype.
 * These checks detect corruption and incompatible settings; they are not an
 * anti-cheat system, a replay proof, or an authenticated storage format.
 */
export const SAVE_VERSION = 'core-save-v0.2';

const forbidden = new Set(['__proto__', 'constructor', 'prototype']);
const stats = ['H', 'W', 'N', 'S', 'T'];
const commands = new Set([
  'abandon', 'move', 'retreat', 'wait', 'rest', 'inspect', 'inspectEdge',
  'radio', 'search', 'consume', 'setup', 'aid', 'acquire', 'repack',
]);
const results = new Set(['COMPLETED', 'FAILED', 'INCOMPLETE', 'INTERRUPTED']);
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const integer = (value, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(value) && value >= min && value <= max;
const assert = (condition, message) => {
  if (!condition) throw new Error(`Contract: ${message}`);
};
const identifier = value => typeof value === 'string' && value.length > 0 &&
  value.length <= 160 && !forbidden.has(value);
const clone = value => JSON.parse(JSON.stringify(value));

function jsonData(value) {
  let count = 0;
  const ancestors = new Set();
  function visit(node, depth) {
    assert(depth <= 64 && ++count <= 1_000_000, 'JSON structure too large');
    if (node === null || typeof node === 'boolean') return;
    if (typeof node === 'string') {
      assert(node.length <= 2_000_000, 'JSON string too large');
      return;
    }
    if (typeof node === 'number') {
      assert(Number.isFinite(node), 'non-finite JSON number');
      return;
    }
    assert(typeof node === 'object', 'non-JSON value');
    assert(!ancestors.has(node), 'cyclic JSON');
    const prototype = Object.getPrototypeOf(node);
    assert(Array.isArray(node) ? prototype === Array.prototype :
      prototype === Object.prototype || prototype === null, 'non-plain JSON object');
    ancestors.add(node);
    const names = Reflect.ownKeys(node);
    for (const name of names) {
      if (Array.isArray(node) && name === 'length') continue;
      assert(typeof name === 'string' && !forbidden.has(name), 'unsafe JSON key');
      const descriptor = Object.getOwnPropertyDescriptor(node, name);
      assert(descriptor.enumerable && own(descriptor, 'value'), 'JSON accessor or hidden property');
      if (Array.isArray(node)) {
        assert(/^(0|[1-9][0-9]*)$/.test(name) && Number(name) < node.length, 'non-index array property');
      }
      visit(descriptor.value, depth + 1);
    }
    if (Array.isArray(node)) assert(names.length === node.length + 1, 'sparse JSON array');
    ancestors.delete(node);
  }
  visit(value, 0);
}

function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (object(value)) return '{' + Object.keys(value).sort().map(key =>
    JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
  return JSON.stringify(value);
}

function record(value, label) {
  assert(object(value), `${label} must be an object`);
  return Object.entries(value);
}

function exactKeys(value, expected, label) {
  const actual = Object.keys(value).sort();
  assert(canonical(actual) === canonical([...expected].sort()), `${label} keys`);
}

function optionalBooleans(value, names, label) {
  for (const name of names) if (own(value, name)) {
    assert(typeof value[name] === 'boolean', `${label}.${name}`);
  }
}

function body(value, label) {
  record(value, label);
  exactKeys(value, [...stats, 'I'], label);
  assert(stats.every(key => integer(value[key], 0, 6000)) && integer(value.I, 0, 3), label);
}

/** Validate the original input before JSON cloning can discard invalid values. */
export function createContract(input) {
  jsonData(input);
  record(input, 'config');
  const cfg = clone(input);
  assert(identifier(cfg.id) && identifier(cfg.version) &&
    cfg.rulesVersion === 'mechanics-v0.1', 'config identity/rules');
  assert(integer(cfg.horizon, 1, 5_256_000) && integer(cfg.budget, 0, 1_000_000), 'config horizon/budget');
  record(cfg.bag, 'bag');
  assert(integer(cfg.bag.g, 0, 1_000_000) && integer(cfg.bag.maxG, cfg.bag.g, 1_000_000) &&
    integer(cfg.bag.w, 1, 100) && integer(cfg.bag.h, 1, 100), 'bag bounds');
  body(cfg.initial, 'initial body');
  assert(cfg.initial.H > 0, 'initial health');

  const itemEntries = record(cfg.items, 'items');
  for (const [id, item] of itemEntries) {
    assert(identifier(id), 'item id');
    record(item, `item ${id}`);
    assert(integer(item.g, 0, 1_000_000) && integer(item.p, 0, 1_000_000) &&
      integer(item.w, 1, 100) && integer(item.h, 1, 100) &&
      (!own(item, 'charges') || integer(item.charges, 0, 1_000_000)), `item ${id} bounds`);
    if (own(item, 'thermal')) assert(integer(item.thermal, 0, 6000), `item ${id} thermal`);
    if (own(item, 'treat')) assert(item.treat === 1, `item ${id} treatment`);
    if (own(item, 'tool')) assert(['radio', 'light'].includes(item.tool), `item ${id} tool`);
    if (own(item, 'effect')) {
      const effects = record(item.effect, `item ${id} effects`);
      assert(effects.length > 0 && effects.every(([key, amount]) =>
        stats.includes(key) && integer(amount, 0, 6000)), `item ${id} effects`);
    }
  }

  const placeEntries = record(cfg.places, 'places');
  assert(placeEntries.length > 0, 'empty map');
  const validPlace = id => identifier(id) && own(cfg.places, id);
  const validChannel = id => id === 'radio' || validPlace(id);
  const validItem = id => identifier(id) && own(cfg.items, id);
  function stock(value, label, max = Number.MAX_SAFE_INTEGER) {
    assert(record(value, label).every(([id, amount]) => validItem(id) &&
      integer(amount, 0, max)), label);
  }
  for (const [id, place] of placeEntries) {
    assert(identifier(id) && id !== 'TRANSIT' && id !== 'radio', 'place id');
    record(place, `place ${id}`);
    assert(integer(place.thermal, -6000, 6000), `place ${id} thermal`);
    if (own(place, 'heatedThermal')) assert(integer(place.heatedThermal, -6000, 6000), `place ${id} heated thermal`);
    optionalBooleans(place, ['open', 'heat', 'access', 'setup', 'rest', 'restWhenOpen', 'distribution', 'dark'], `place ${id}`);
    if (own(place, 'stock')) stock(place.stock, `place ${id} stock`, 1_000_000);
  }
  assert(validPlace(cfg.start) && Array.isArray(cfg.known) &&
    cfg.known.every(validPlace) && new Set(cfg.known).size === cfg.known.length, 'initial geography');

  assert(Array.isArray(cfg.edges), 'edges array');
  const edges = new Map();
  for (const edge of cfg.edges) {
    record(edge, 'edge');
    assert(identifier(edge.id) && !edges.has(edge.id) && validPlace(edge.a) &&
      validPlace(edge.b) && edge.a !== edge.b && integer(edge.minutes, 1, 5_256_000), 'edge');
    // Keep the integer numerator used by mechanics-v0.1 movement exact.
    assert(Number.isSafeInteger(edge.minutes * (100000 + 12 * cfg.bag.maxG) * 125 * 145), 'movement arithmetic overflow');
    edges.set(edge.id, edge);
  }

  function report(value, maxAt, label, requireTime = true) {
    record(value, label);
    assert(identifier(value.id), `${label} id`);
    if (requireTime || own(value, 'at')) assert(integer(value.at, 0, maxAt), `${label} time`);
    if (own(value, 'receivedAt') || own(value, 'channel')) {
      assert(validChannel(value.channel) && integer(value.receivedAt, value.at ?? 0, maxAt), `${label} receipt`);
    }
  }

  if (own(cfg, 'initialReports')) {
    assert(Array.isArray(cfg.initialReports), 'initial reports');
    for (const value of cfg.initialReports) report(value, 0, 'initial report');
  }
  assert(Array.isArray(cfg.events), 'events array');
  const eventIds = new Set();
  for (const event of cfg.events) {
    record(event, 'event');
    assert(identifier(event.id) && !eventIds.has(event.id) && integer(event.at, 1, 5_256_000) &&
      Array.isArray(event.effects), 'event identity/time/effects');
    eventIds.add(event.id);
    for (const effect of event.effects) {
      record(effect, 'event effect');
      if (effect.type === 'stock') {
        assert(validPlace(effect.place) && validItem(effect.item) &&
          integer(effect.delta, -1_000_000, 1_000_000), 'stock event');
      } else if (effect.type === 'place') {
        assert(validPlace(effect.place) && ['open', 'heat', 'access'].includes(effect.field) &&
          typeof effect.value === 'boolean', 'place event');
      } else if (effect.type === 'report') {
        assert(validChannel(effect.channel), 'report event channel');
        report(effect.report, event.at, 'report event', false);
        assert(!own(effect.report, 'receivedAt') && !own(effect.report, 'channel'),
          'report event cannot contain receipt metadata');
      } else if (effect.type === 'edge') {
        assert(edges.has(effect.edge) && typeof effect.blocked === 'boolean', 'edge event');
      } else if (effect.type === 'injury') {
        assert(integer(effect.level, 0, 3), 'injury event');
      } else throw new Error('Contract: unknown event effect');
    }
  }

  const binding = 'canonical-json-v1:' + canonical(cfg);

  function validateState(s, validBag) {
    jsonData(s);
    record(s, 'state');
    assert(s.saveVersion === SAVE_VERSION, 'unsupported save version; start a new run');
    assert(s.configBinding === binding, 'scenario configuration mismatch');
    assert(s.version === cfg.rulesVersion && s.scenario === cfg.id && s.scenarioVersion === cfg.version, 'state identity');
    assert(['ACTIVE', 'TERMINAL'].includes(s.phase) && integer(s.t, 0, cfg.horizon) &&
      integer(s.spent, 0, cfg.budget) && integer(s.seq), 'state bounds');
    body(s.body, 'body');
    body(s.minimum, 'minimum body');
    assert(stats.every(key => s.minimum[key] <= s.body[key] && s.minimum[key] <= cfg.initial[key]), 'minimum body bounds');
    assert(typeof validBag === 'function' && Array.isArray(s.bag) && s.bag.every(item =>
      object(item) && identifier(item.id) && validItem(item.kind) && integer(item.x) &&
      integer(item.y) && integer(item.charges)) && validBag(s.bag), 'bag invariant');
    assert(Array.isArray(s.geo) && s.geo.every(validPlace) && new Set(s.geo).size === s.geo.length &&
      s.geo.includes(cfg.start), 'known geography');
    assert(typeof s.setup === 'boolean' && ((s.loc === 'TRANSIT') === (s.transit !== null)), 'location/transit');
    if (s.transit !== null) {
      const transit = s.transit;
      record(transit, 'transit');
      const edge = edges.get(transit.edge);
      assert(edge && ((transit.from === edge.a && transit.to === edge.b) ||
        (transit.from === edge.b && transit.to === edge.a)) &&
        s.geo.includes(transit.from) && s.geo.includes(transit.to), 'transit endpoints');
      const maxDuration = Math.ceil(edge.minutes * (100000 + 12 * cfg.bag.maxG) * 125 * 145 / (142000 * 10000));
      assert(integer(transit.duration, 1, maxDuration) && integer(transit.elapsed, 1, transit.duration) &&
        transit.elapsed <= s.t && transit.interrupted === true &&
        typeof transit.returning === 'boolean' && !s.setup, 'transit progress');
      assert(s.phase === 'TERMINAL' || transit.returning === false, 'active returning transit');
    } else {
      assert(validPlace(s.loc) && s.geo.includes(s.loc), 'current place');
      if (s.setup) assert(cfg.places[s.loc].setup === true, 'setup location');
    }
    if (s.phase === 'ACTIVE') {
      assert(s.outcome === null && s.body.H > 0 && s.t < cfg.horizon, 'active outcome');
    } else if (s.outcome === 'DEAD') {
      assert(s.body.H === 0, 'death outcome');
    } else if (s.outcome === 'ABANDONED') {
      assert(s.body.H > 0 && s.t < cfg.horizon, 'abandon outcome');
    } else if (s.outcome === 'SURVIVED' || s.outcome === 'SURVIVED_IN_TRANSIT') {
      assert(s.body.H > 0 && s.t === cfg.horizon &&
        (s.outcome === 'SURVIVED_IN_TRANSIT') === (s.transit !== null), 'survival outcome/location');
    } else throw new Error('Contract: terminal outcome');

    assert(integer(s.eventIndex) && s.eventIndex === cfg.events.filter(event => event.at <= s.t).length, 'event cursor');
    record(s.world, 'world');
    record(s.world.places, 'world places');
    exactKeys(s.world.places, Object.keys(cfg.places), 'world places');
    for (const [id, place] of Object.entries(s.world.places)) {
      record(place, 'world place');
      stock(place.stock, 'world stock');
      optionalBooleans(place, ['open', 'heat', 'access'], 'world place');
      const fixedKeys = Object.keys(cfg.places[id]).filter(key => !['stock', 'open', 'heat', 'access'].includes(key));
      const actualFixed = Object.keys(place).filter(key => !['stock', 'open', 'heat', 'access'].includes(key));
      assert(canonical(fixedKeys.sort()) === canonical(actualFixed.sort()) &&
        fixedKeys.every(key => canonical(place[key]) === canonical(cfg.places[id][key])), 'changed fixed place definition');
    }
    if (s.setup) assert(s.world.places[s.loc].access !== false &&
      s.world.places[s.loc].open !== false, 'setup in unavailable place');
    for (const [id, blocked] of record(s.world.blocked, 'world blocked')) {
      assert(edges.has(id) && typeof blocked === 'boolean', 'world blocked edge');
    }
    for (const [channel, values] of record(s.world.channels, 'world channels')) {
      assert(validChannel(channel), 'world channel');
      for (const [id, value] of record(values, 'world reports')) {
        report(value, s.t, 'world report');
        assert(id === value.id, 'world report key');
      }
    }
    for (const [id, observation] of record(s.observed, 'observations')) {
      assert(validPlace(id) && s.geo.includes(id), 'observed place');
      record(observation, 'place observation');
      assert(integer(observation.at, 0, s.t) && typeof observation.open === 'boolean' &&
        typeof observation.access === 'boolean' && (observation.heat === null ||
        typeof observation.heat === 'boolean'), 'place observation fields');
      if (own(observation, 'stock') || own(observation, 'stockAt')) {
        stock(observation.stock, 'observed stock');
        assert(integer(observation.stockAt, 0, observation.at), 'stock observation time');
      }
    }
    for (const [id, observation] of record(s.knownBlocked, 'edge observations')) {
      record(observation, 'edge observation');
      const edge = edges.get(id);
      assert(edge && s.geo.includes(edge.a) && s.geo.includes(edge.b) &&
        typeof observation.blocked === 'boolean' && integer(observation.at, 0, s.t), 'known edge observation');
    }
    assert(Array.isArray(s.reports), 'reports array');
    const reportKeys = new Set();
    for (const value of s.reports) {
      report(value, s.t, 'received report');
      if (own(value, 'channel') && value.channel !== 'radio') assert(s.geo.includes(value.channel), 'unvisited report source');
      const key = canonical([value.id, value.at, value.channel ?? null]);
      assert(!reportKeys.has(key), 'duplicate received report');
      reportKeys.add(key);
    }
    assert(Array.isArray(s.history) && s.history.length === s.seq, 'history sequence');
    let end = 0;
    for (const [index, row] of s.history.entries()) {
      record(row, 'history row');
      assert(row.seq === index && commands.has(row.type) && results.has(row.result) &&
        row.start === end && integer(row.end, row.start, s.t) &&
        (row.end > row.start || row.type === 'abandon'), 'history order');
      if (own(row, 'reason')) assert(typeof row.reason === 'string', 'history reason');
      end = row.end;
    }
    assert(end === s.t, 'history final time');
    return true;
  }

  function save(state, validBag) {
    validateState(state, validBag);
    return JSON.stringify(state);
  }

  function restore(raw, validBag) {
    assert(typeof raw === 'string', 'save text');
    const state = JSON.parse(raw);
    validateState(state, validBag);
    return state;
  }

  return Object.freeze({ binding, validateState, save, restore });
}
