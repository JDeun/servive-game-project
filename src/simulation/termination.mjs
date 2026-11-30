/** Finite ending policies. These are game rules, not forecasts of real survival. */
export const TERMINATION_VERSION = 1;

const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const integer = (value, min = 0, max = 5_256_000) =>
  Number.isSafeInteger(value) && value >= min && value <= max;
const check = (condition, message) => {
  if (!condition) throw Error('Contract: termination ' + message);
};

export function createTerminationPolicy(config) {
  // Keep the old config untouched so existing v0.2 save bindings remain valid.
  const explicit = own(config, 'termination');
  const value = explicit ? config.termination : {
    version: TERMINATION_VERSION, kind: 'duration', deadline: config.horizon,
  };
  check(value && typeof value === 'object' && !Array.isArray(value), 'definition');
  check(value.version === TERMINATION_VERSION && ['duration', 'evacuation'].includes(value.kind), 'version/kind');
  const expected = ['version', 'kind', 'deadline'];
  if (value.kind === 'evacuation') expected.push('destination', 'opensAt', 'closesAt', 'actionMinutes');
  check(Object.keys(value).length === expected.length && expected.every(key => own(value, key)), 'fields');
  check(integer(value.deadline, 1), 'deadline');
  if (explicit && own(config, 'horizon')) check(config.horizon === value.deadline, 'conflicting horizon');

  if (value.kind === 'evacuation') {
    check(typeof value.destination === 'string' && own(config.places, value.destination) &&
      (config.start === value.destination || config.known.includes(value.destination)), 'known destination');
    check(integer(value.opensAt) && integer(value.closesAt, value.opensAt + 1, value.deadline) &&
      integer(value.actionMinutes, 1) && value.opensAt + value.actionMinutes <= value.closesAt, 'window/duration');
  }
  const definition = Object.freeze({ ...value });

  function evacuationDuration(state) {
    check(definition.kind === 'evacuation', 'evacuation unavailable');
    check(state.loc === definition.destination && !state.transit, 'evacuation location');
    check(state.t >= definition.opensAt && state.t + definition.actionMinutes <= definition.closesAt,
      'evacuation window');
    return definition.actionMinutes;
  }

  function canCompleteEvacuation(state) {
    if (definition.kind !== 'evacuation' || state.body.H <= 0 || state.transit ||
        state.loc !== definition.destination || state.t < definition.opensAt ||
        state.t > definition.closesAt) return false;
    const place = state.world?.places?.[definition.destination];
    return Boolean(place && place.open !== false && place.access !== false);
  }

  function deadlineOutcome(state) {
    if (state.t !== definition.deadline || state.body.H <= 0) return null;
    return state.transit ? 'SURVIVED_IN_TRANSIT' : 'SURVIVED';
  }

  function validateState(state) {
    if (state.phase === 'ACTIVE') {
      check(state.outcome === null && state.body.H > 0 && state.t < definition.deadline, 'active outcome');
    } else if (state.outcome === 'DEAD') {
      check(state.body.H === 0, 'death outcome');
    } else if (state.outcome === 'ABANDONED') {
      check(state.body.H > 0 && state.t < definition.deadline, 'abandon outcome');
    } else if (['SURVIVED', 'SURVIVED_IN_TRANSIT'].includes(state.outcome)) {
      check(deadlineOutcome(state) === state.outcome, 'survival outcome/location');
    } else if (state.outcome === 'EVACUATED') {
      const action = state.history?.at(-1);
      check(canCompleteEvacuation(state) && action?.type === 'evacuate' &&
        action.result === 'COMPLETED' && action.start >= definition.opensAt &&
        action.end === state.t && action.end - action.start === definition.actionMinutes,
      'evacuation outcome/action');
    } else throw Error('Contract: termination terminal outcome');
  }

  return Object.freeze({
    definition, deadline: definition.deadline,
    evacuationDuration, canCompleteEvacuation, deadlineOutcome, validateState,
  });
}
