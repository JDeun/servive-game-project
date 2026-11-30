import { createContract, SAVE_VERSION } from './contracts.mjs';

/** Deterministic design prototype. State is private; render only view(state). */
export function createEngine(input) {
  // Validate before cloning: JSON.stringify silently discards invalid values.
  const contract = createContract(input);
  const termination = contract.termination;
  const copy = value => JSON.parse(JSON.stringify(value));
  const cfg = copy(input);
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const int = (value, min = 0) => Number.isSafeInteger(value) && value >= min;
  const check = (condition, message) => { if (!condition) throw Error(message); };
  const clamp = value => Math.max(0, Math.min(6000, value));
  const bodyKeys = ['H', 'W', 'N', 'S', 'T'];
  const edges = Object.fromEntries(cfg.edges.map(edge => [edge.id, edge]));
  const events = [...cfg.events].sort((a, b) =>
    a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const place of Object.values(cfg.places)) place.stock ??= {};

  const definition = item => cfg.items[item.kind];
  const mass = bag => cfg.bag.g + bag.reduce((sum, item) => sum + definition(item).g, 0);
  const area = bag => bag.reduce((sum, item) => sum + definition(item).w * definition(item).h, 0);

  function validBag(bag) {
    if (!Array.isArray(bag)) return false;
    const ids = new Set(), cells = new Set();
    let grams = cfg.bag.g;
    for (const item of bag) {
      if (!item || !own(cfg.items, item.kind) || typeof item.id !== 'string' ||
          !item.id || ids.has(item.id)) return false;
      const def = definition(item);
      if (!int(item.x) || !int(item.y) || item.x + def.w > cfg.bag.w ||
          item.y + def.h > cfg.bag.h || !int(item.charges) ||
          item.charges > (def.charges ?? 0)) return false;
      ids.add(item.id);
      grams += def.g;
      for (let x = item.x; x < item.x + def.w; x++) {
        for (let y = item.y; y < item.y + def.h; y++) {
          const cell = x + ',' + y;
          if (cells.has(cell)) return false;
          cells.add(cell);
        }
      }
    }
    return Number.isSafeInteger(grams) && grams <= cfg.bag.maxG;
  }

  const makeItem = (id, kind, x, y) => ({ id, kind, x, y, charges: cfg.items[kind].charges ?? 0 });

  function fit(bag, id, kind) {
    for (let y = 0; y < cfg.bag.h; y++) {
      for (let x = 0; x < cfg.bag.w; x++) {
        const next = [...bag, makeItem(id, kind, x, y)];
        if (validBag(next)) return next;
      }
    }
    return null;
  }

  function layout(bag, positions) {
    check(Array.isArray(positions) && positions.length === bag.length &&
      positions.every(value => value && typeof value.id === 'string') &&
      new Set(positions.map(value => value.id)).size === bag.length, 'layout');
    return bag.map(item => {
      const position = positions.find(value => value.id === item.id);
      check(position, 'missing item');
      return { ...item, x: position.x, y: position.y };
    });
  }

  function validate(state) { contract.validateState(state, validBag); }

  function prepare(rows = []) {
    check(Array.isArray(rows) && rows.every(row => Array.isArray(row) &&
      row.length === 4 && own(cfg.items, row[1])), 'purchase');
    const bag = rows.map(([id, kind, x, y]) => makeItem(id, kind, x, y));
    const spent = bag.reduce((sum, item) => sum + definition(item).p, 0);
    check(validBag(bag) && int(spent) && spent <= cfg.budget, 'budget/packing');
    const state = {
      saveVersion: SAVE_VERSION, configBinding: contract.binding,
      version: cfg.rulesVersion, scenario: cfg.id, scenarioVersion: cfg.version,
      phase: 'ACTIVE', t: 0, loc: cfg.start,
      body: copy(cfg.initial), minimum: copy(cfg.initial), bag, spent, setup: false,
      world: { places: copy(cfg.places), blocked: {}, channels: {} },
      geo: [...new Set([cfg.start, ...cfg.known])],
      reports: copy(cfg.initialReports ?? []), observed: {}, knownBlocked: {},
      eventIndex: 0, seq: 0, transit: null, outcome: null, history: [],
    };
    validate(state);
    return state;
  }

  function observeReports(state, channel) {
    const reports = own(state.world.channels, channel) ? state.world.channels[channel] : {};
    for (const report of Object.values(reports)) {
      if (!state.reports.some(value => value.id === report.id && value.at === report.at)) {
        state.reports.push({ ...copy(report), receivedAt: state.t, channel });
      }
    }
  }

  function available(state) {
    const place = state.world.places[state.loc];
    return place && place.access !== false && place.open !== false;
  }

  // Status alone never refreshes an old stock snapshot or reads notices.
  function observePlace(state, { stock = false, reports = false } = {}) {
    if (!own(state.world.places, state.loc)) return;
    const place = state.world.places[state.loc];
    const previous = own(state.observed, state.loc) ? state.observed[state.loc] : null;
    const observation = {
      at: state.t, open: place.open ?? true, heat: place.heat ?? null,
      access: place.access ?? true,
    };
    if (stock && available(state)) {
      observation.stock = copy(place.stock);
      observation.stockAt = state.t;
    } else if (previous?.stock) {
      observation.stock = copy(previous.stock);
      observation.stockAt = previous.stockAt;
    }
    state.observed[state.loc] = observation;
    if (reports && available(state)) observeReports(state, state.loc);
  }

  function applyEvent(state, event) {
    let localStatusChanged = false;
    for (const effect of event.effects) {
      if (effect.type === 'stock') {
        const stock = state.world.places[effect.place].stock;
        const previous = own(stock, effect.item) ? stock[effect.item] : 0;
        stock[effect.item] = Math.max(0, previous + effect.delta);
      } else if (effect.type === 'place') {
        state.world.places[effect.place][effect.field] = effect.value;
        localStatusChanged ||= state.loc === effect.place;
      } else if (effect.type === 'report') {
        if (!own(state.world.channels, effect.channel)) state.world.channels[effect.channel] = {};
        state.world.channels[effect.channel][effect.report.id] = { ...copy(effect.report), at: event.at };
      } else if (effect.type === 'edge') {
        state.world.blocked[effect.edge] = effect.blocked;
      } else if (effect.type === 'injury') {
        state.body.I = Math.max(state.body.I, effect.level);
      }
    }
    return localStatusChanged;
  }

  function stop(state, reason) { state.phase = 'TERMINAL'; state.outcome = reason; }

  function tick(state, activity) {
    const body = state.body, kilograms = mass(state.bag) / 1000;
    const place = state.world.places[state.loc];
    const rates = {
      wait: [3, 2, 5], rest: [2, 2, 12], work: [4, 3, -6],
      move: [5, 4, -(12 + Math.ceil(2 * kilograms))],
    }[activity];
    const thermal = state.loc === 'TRANSIT' || activity === 'move' ? -18 :
      (place.heat && place.heatedThermal !== undefined ? place.heatedThermal : place.thermal) +
      (state.setup ? state.bag.reduce((sum, item) => sum + (definition(item).thermal ?? 0), 0) : 0);
    const damage = (body.W === 0 ? 12 : 0) + (body.N === 0 ? 5 : 0) +
      (body.T === 0 ? 12 : body.T < 1200 ? 8 : 0) +
      (activity === 'move' && body.S === 0 ? 6 : 0) + 3 * body.I;
    Object.assign(body, {
      H: clamp(body.H - damage), W: clamp(body.W - rates[0]), N: clamp(body.N - rates[1]),
      S: clamp(body.S + rates[2]), T: clamp(body.T + thermal),
    });
    for (const key of bodyKeys) state.minimum[key] = Math.min(state.minimum[key], body[key]);
    state.t++;
    if (state.transit && activity === 'move') state.transit.elapsed++;
    let localStatusChanged = false;
    while (state.eventIndex < events.length && events[state.eventIndex].at === state.t) {
      localStatusChanged = applyEvent(state, events[state.eventIndex++]) || localStatusChanged;
    }
    // Process the complete timestamp before deciding whether an action can finish.
    if (state.transit && !state.transit.returning &&
        own(state.world.blocked, state.transit.edge) && state.world.blocked[state.transit.edge]) {
      state.transit.interrupted = true;
      state.knownBlocked[state.transit.edge] = { blocked: true, at: state.t };
    }
    if (localStatusChanged && !available(state)) state.setup = false;
    if (localStatusChanged && activity !== 'rest') observePlace(state);
    if (body.H === 0) stop(state, 'DEAD');
  }

  function advance(state, minutes, activity, interrupt = null) {
    for (let elapsed = 0; elapsed < minutes && state.t < termination.deadline; elapsed++) {
      tick(state, activity);
      if (state.outcome) return { result: 'INCOMPLETE', reason: 'DEAD' };
      if (state.transit?.interrupted) return { result: 'INTERRUPTED', reason: 'ROUTE_BLOCKED' };
      const reason = interrupt?.();
      if (reason) return { result: 'INTERRUPTED', reason };
      if (elapsed + 1 === minutes) return { result: 'COMPLETED' };
    }
    return { result: 'INCOMPLETE', reason: 'HORIZON' };
  }

  function movementDuration(state, edge) {
    return Math.max(1, Math.ceil(edge.minutes * (100000 + 12 * mass(state.bag)) *
      (state.body.S < 1500 ? 125 : 100) * (100 + 15 * state.body.I) / (142000 * 10000)));
  }

  function getTool(state, id, kind) {
    const item = state.bag.find(value => value.id === id);
    check(item && definition(item).tool === kind && item.charges > 0, 'tool unavailable');
    return item;
  }

  function knownFacilityAvailable(state) {
    const observation = own(state.observed, state.loc) ? state.observed[state.loc] : null;
    check(observation?.access !== false && observation?.open !== false, 'known unavailable facility');
  }

  function knownIncidentEdge(state, id) {
    check(typeof id === 'string' && own(edges, id), 'unknown connection');
    const edge = edges[id];
    check(edge.a === state.loc || edge.b === state.loc, 'unknown connection');
    const to = edge.a === state.loc ? edge.b : edge.a;
    check(state.geo.includes(to), 'unknown destination; exploration deferred');
    return { edge, to };
  }

  function dispatch(state, command) {
    validate(state);
    check(state.phase === 'ACTIVE' && command && typeof command.type === 'string', 'invalid command/run');
    const next = copy(state), start = next.t;
    let outcome = { result: 'COMPLETED' };

    function task(minutes, activity, complete, interrupt = null) {
      check(int(minutes, 1), 'duration');
      outcome = advance(next, minutes, activity, interrupt);
      if (outcome.result === 'COMPLETED' && complete?.() === false) outcome = { result: 'FAILED' };
    }

    function facilityTask(minutes, activity, complete) {
      check(int(minutes, 1), 'duration');
      if (!available(next)) {
        // Hidden truth is discovered through an attempt, never a free error.
        task(1, 'work', () => { observePlace(next); return false; });
        return;
      }
      task(minutes, activity, complete, () => {
        if (available(next)) return null;
        observePlace(next);
        return 'FACILITY_UNAVAILABLE';
      });
    }

    if (command.type === 'abandon') {
      stop(next, 'ABANDONED');
    } else if (next.transit && command.type !== 'retreat') {
      throw Error('resolve interrupted movement');
    } else if (command.type === 'move') {
      const { edge, to } = knownIncidentEdge(next, command.edge);
      check(!(own(next.knownBlocked, edge.id) && next.knownBlocked[edge.id].blocked), 'known blocked');
      if (own(next.world.blocked, edge.id) && next.world.blocked[edge.id]) {
        task(1, 'work', () => {
          next.knownBlocked[edge.id] = {
            blocked: own(next.world.blocked, edge.id) && next.world.blocked[edge.id], at: next.t,
          };
          return false;
        });
      } else {
        const minutes = movementDuration(next, edge);
        next.transit = { edge: edge.id, from: next.loc, to, duration: minutes, elapsed: 0, interrupted: false, returning: false };
        next.loc = 'TRANSIT';
        next.setup = false;
        outcome = advance(next, minutes, 'move');
        if (outcome.result === 'COMPLETED') {
          // Nodes include the vicinity/entrance. Opening is a service condition.
          next.loc = to;
          next.transit = null;
          observePlace(next, { reports: true });
        }
      }
    } else if (command.type === 'retreat') {
      check(next.transit?.interrupted && !next.transit.returning, 'not interrupted');
      const transit = next.transit, minutes = transit.elapsed;
      check(minutes > 0, 'no traversal');
      transit.returning = true;
      transit.interrupted = false;
      transit.elapsed = 0;
      transit.duration = minutes;
      outcome = advance(next, minutes, 'move');
      if (outcome.result === 'COMPLETED') {
        next.loc = transit.from;
        next.transit = null;
        observePlace(next, { reports: true });
      }
    } else if (command.type === 'inspectEdge') {
      const { edge } = knownIncidentEdge(next, command.edge);
      task(5, 'work', () => {
        next.knownBlocked[edge.id] = {
          blocked: own(next.world.blocked, edge.id) && next.world.blocked[edge.id], at: next.t,
        };
      });
    } else if (command.type === 'wait') {
      task(command.minutes, 'wait');
    } else if (command.type === 'rest') {
      knownFacilityAvailable(next);
      const place = cfg.places[next.loc];
      check(place.rest || place.restWhenOpen && next.observed[next.loc]?.open === true, 'rest unavailable');
      facilityTask(command.minutes, 'rest');
    } else if (command.type === 'inspect') {
      task(10, 'work', () => observePlace(next, { reports: true }));
    } else if (command.type === 'radio') {
      getTool(next, command.id, 'radio').charges--;
      task(10, 'work', () => observeReports(next, 'radio'));
    } else if (command.type === 'search') {
      knownFacilityAvailable(next);
      if (cfg.places[next.loc].dark) getTool(next, command.id, 'light').charges--;
      facilityTask(10, 'work', () => observePlace(next, { stock: true, reports: true }));
    } else if (command.type === 'consume') {
      check(Array.isArray(command.ids) && command.ids.length > 0 &&
        new Set(command.ids).size === command.ids.length, 'consume ids');
      const used = command.ids.map(id => next.bag.find(item => item.id === id));
      check(used.every(item => item && definition(item).effect), 'missing consumable');
      task(5 * used.length, 'work', () => {
        for (const item of used) {
          for (const [key, amount] of Object.entries(definition(item).effect)) {
            next.body[key] = clamp(next.body[key] + amount);
          }
        }
        next.bag = next.bag.filter(item => !command.ids.includes(item.id));
      });
    } else if (command.type === 'setup') {
      knownFacilityAvailable(next);
      check(cfg.places[next.loc].setup && next.bag.some(item => definition(item).thermal), 'no setup gear');
      facilityTask(30, 'work', () => { next.setup = true; });
    } else if (command.type === 'evacuate') {
      const minutes = termination.evacuationDuration(next);
      knownFacilityAvailable(next);
      facilityTask(minutes, 'work', () => {
        if (!termination.canCompleteEvacuation(next)) return false;
        stop(next, 'EVACUATED');
      });
    } else if (command.type === 'aid') {
      const item = next.bag.find(value => value.id === command.id);
      check(item && definition(item).treat === 1 && next.body.I === 1, 'aid unavailable');
      task(10, 'work', () => {
        if (next.body.I !== 1) return false;
        next.body.I = 0;
        next.bag = next.bag.filter(value => value.id !== item.id);
      });
    } else if (command.type === 'acquire') {
      knownFacilityAvailable(next);
      check(cfg.places[next.loc].distribution || next.observed[next.loc]?.stock, 'no known acquisition');
      check(Array.isArray(command.kinds) && command.kinds.length > 0 &&
        command.kinds.every(kind => own(cfg.items, kind)), 'invalid request');
      const wanted = new Map();
      for (const kind of command.kinds) wanted.set(kind, (wanted.get(kind) ?? 0) + 1);
      let bag = copy(next.bag);
      const ids = new Set(bag.map(item => item.id));
      const additions = command.kinds.map((kind, index) => {
        let candidate = index;
        let id = 'acq:' + next.seq + ':' + candidate;
        while (ids.has(id)) id = 'acq:' + next.seq + ':' + ++candidate;
        ids.add(id);
        return { id, kind };
      });
      if (command.positions) {
        for (const item of additions) bag.push(makeItem(item.id, item.kind, 0, 0));
        bag = layout(bag, command.positions);
      } else {
        for (const item of additions) {
          bag = fit(bag, item.id, item.kind);
          check(bag, 'no space/weight');
        }
      }
      check(validBag(bag), 'invalid packing');
      facilityTask(5, 'work', () => {
        const stock = next.world.places[next.loc].stock;
        if ([...wanted].some(([kind, amount]) => (own(stock, kind) ? stock[kind] : 0) < amount)) {
          observePlace(next, { stock: true, reports: true });
          return false;
        }
        for (const [kind, amount] of wanted) stock[kind] -= amount;
        next.bag = bag;
        observePlace(next, { stock: true, reports: true });
      });
    } else if (command.type === 'repack') {
      const bag = layout(next.bag, command.positions);
      check(validBag(bag), 'invalid packing');
      task(5, 'work', () => { next.bag = bag; });
    } else {
      throw Error('unsupported command');
    }

    if (!next.outcome) {
      const ending = termination.deadlineOutcome(next);
      if (ending) stop(next, ending);
    }
    if (next.transit && next.phase === 'TERMINAL') next.transit.interrupted = true;
    const entry = { seq: next.seq++, type: command.type, start, end: next.t, result: outcome.result };
    if (outcome.reason) entry.reason = outcome.reason;
    next.history.push(entry);
    validate(next);
    return { state: next, ...outcome };
  }

  function view(state) {
    validate(state);
    return copy({
      phase: state.phase, t: state.t, location: state.loc, transit: state.transit,
      body: state.body, bag: state.bag, weightG: mass(state.bag), occupied: area(state.bag), spent: state.spent,
      geo: state.geo.map(id => ({ id, observation: own(state.observed, id) ? state.observed[id] : null })),
      edges: cfg.edges.filter(edge => state.geo.includes(edge.a) && state.geo.includes(edge.b))
        .map(edge => ({ id: edge.id, a: edge.a, b: edge.b, minutes: edge.minutes,
          observation: own(state.knownBlocked, edge.id) ? state.knownBlocked[edge.id] : null })),
      reports: state.reports, outcome: state.outcome, history: state.history,
      termination: termination.definition,
    });
  }

  return {
    prepare, dispatch, view,
    save: state => contract.save(state, validBag),
    restore: raw => contract.restore(raw, validBag),
  };
}
