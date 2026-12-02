// U152 research-only authoring validation and bounded projections into the actual legacy Core.
// This file does not implement a second world, clock, macro branch engine, or production adapter.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {createEngine} from '../src/simulation/core.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const CONTRACT = 'docs/research-data/u152-macro-world-scenarios-v0.1-2026-12-02.json';
const RESULT = 'experiments/u152-macro-world-contract-results.json';
const MAX_MINUTE = 5_256_000;
const CARD_IDS = ['SC01', 'SC02', 'SC03', 'SC04', 'W01', 'W02', 'W03', 'A01', 'A02', 'A03'];
const PUBLIC_REPORT_KEYS = ['id', 'text', 'source', 'supersedes'];
const cp = value => JSON.parse(JSON.stringify(value));
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const canonical = value => value === null || typeof value !== 'object' ? JSON.stringify(value)
  : Array.isArray(value) ? '[' + value.map(canonical).join(',') + ']'
  : '{' + Object.keys(value).sort(cmp).map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
const sha256 = value => createHash('sha256').update(value).digest('hex');
const check = (condition, message) => { if (!condition) throw Error('U152: ' + message); };
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.trim().length > 0;
const identifier = value => text(value) && /^[A-Za-z][A-Za-z0-9_.:-]{0,119}$/.test(value)
  && !['__proto__', 'constructor', 'prototype'].includes(value);
const minute = (value, min = 0, max = MAX_MINUTE) => Number.isSafeInteger(value) && value >= min && value <= max;
const unique = values => new Set(values).size === values.length;
const matches = (guard, selection) => Object.entries(guard).every(([key, value]) => selection[key] === value);
const byTime = (a, b) => a.at - b.at || cmp(a.id, b.id);

function stringList(value, label, allowEmpty = false) {
  check(Array.isArray(value) && (allowEmpty || value.length > 0) && value.every(text) && unique(value), label);
}

function keysWithin(value, required, optional, label) {
  check(record(value) && required.every(key => own(value, key))
    && Object.keys(value).every(key => required.includes(key) || optional.includes(key)), label);
}

export function branchSelections(card) {
  let selections = [{}];
  for (const branch of card.branchInputs) {
    selections = selections.flatMap(selection => branch.options.map(option => ({...selection, [branch.id]: option})));
  }
  check(selections.length <= 256, card.id + ' bounded authoring enumeration');
  return selections;
}

function validateGuard(value, branches, label) {
  check(record(value), label + ' guard object');
  for (const [key, option] of Object.entries(value)) {
    check(branches.has(key) && branches.get(key).includes(option), label + ' unknown branch/option');
  }
}

function assertPublicReport(value) {
  keysWithin(value, ['id', 'text', 'source'], ['supersedes'], 'public report payload whitelist');
  check(identifier(value.id) && text(value.text) && text(value.source), 'public report fields');
  if (own(value, 'supersedes')) check(value.supersedes === null || identifier(value.supersedes), 'public correction ref');
}

function roleReference(token, kind, roles, fixture) {
  check(typeof token === 'string' && token.startsWith('@') && token.length > 1, 'explicit role token required');
  const name = token.slice(1), role = roles[name];
  check(role && role.kind === kind && identifier(role.fixtureId), 'unresolved or wrong-kind role: ' + name);
  check(kind === 'place' ? own(fixture.places, role.fixtureId)
    : fixture.edges.some(edge => edge.id === role.fixtureId), 'role fixture target absent: ' + name);
  return role.fixtureId;
}

function validateProbe(probe, reference, fixture) {
  check(record(probe) && probe.baseScenario === 'scenarios/winter-demo.json'
    && probe.scope === 'selected_effect_projection_not_time_scaling'
    && minute(probe.durationMinutes, 1), 'probe scope/base/duration');
  check(record(probe.roles) && Object.keys(probe.roles).length > 0, 'probe roles');
  for (const [name, role] of Object.entries(probe.roles)) {
    check(identifier(name) && record(role) && ['place', 'edge'].includes(role.kind), 'role definition');
    roleReference('@' + name, role.kind, probe.roles, fixture);
  }
  const branches = new Map(reference.branchInputs.map(branch => [branch.id, branch.options]));
  const milestones = new Map(reference.milestones.map(milestone => [milestone.id, milestone]));
  check(Array.isArray(probe.events) && probe.events.length > 0 && unique(probe.events.map(event => event.id)), 'probe events');
  const allReports = new Map();
  for (const event of probe.events) {
    check(identifier(event.id) && minute(event.atMinute, 1) && milestones.has(event.macroMilestoneId)
      && Array.isArray(event.effects) && event.effects.length > 0, 'probe event/time/lineage');
    validateGuard(event.when, branches, 'probe ' + event.id);
    for (const effect of event.effects) {
      check(record(effect), 'probe effect');
      if (effect.type === 'place') {
        keysWithin(effect, ['type', 'place', 'field', 'value'], [], 'place effect fields');
        check(['open', 'heat', 'access'].includes(effect.field) && typeof effect.value === 'boolean', 'place effect values');
        roleReference(effect.place, 'place', probe.roles, fixture);
      } else if (effect.type === 'edge') {
        keysWithin(effect, ['type', 'edge', 'blocked'], [], 'edge effect fields');
        check(typeof effect.blocked === 'boolean', 'edge blocked');
        roleReference(effect.edge, 'edge', probe.roles, fixture);
      } else if (effect.type === 'report') {
        keysWithin(effect, ['type', 'channel', 'report'], [], 'report effect fields');
        if (effect.channel !== 'radio') roleReference(effect.channel, 'place', probe.roles, fixture);
        assertPublicReport(effect.report);
        check(!allReports.has(effect.report.id), 'probe duplicate report id');
        allReports.set(effect.report.id, {event, report: effect.report});
      } else throw Error('U152: probe unsupported effect; no synthetic stock/supply adapter');
    }
  }
  for (const {event, report} of allReports.values()) if (report.supersedes != null) {
    check(allReports.has(report.supersedes) && report.supersedes !== report.id
      && allReports.get(report.supersedes).event.atMinute <= event.atMinute, 'probe correction reference/time');
  }
  for (const selection of branchSelections(reference)) {
    const selected = probe.events.filter(event => matches(event.when, selection));
    for (const event of selected) {
      check(matches(milestones.get(event.macroMilestoneId).when, selection), 'probe inactive macro lineage');
      for (const effect of event.effects) if (effect.type === 'report' && effect.report.supersedes != null) {
        check(matches(allReports.get(effect.report.supersedes).event.when, selection), 'probe correction missing branch predecessor');
      }
    }
  }
}

export function validateAuthoring(input, fixture) {
  check(record(input) && input.schemaVersion === '0.1' && input.study === 'U152'
    && input.researchOnly === true && input.productIntegration === false, 'research-only schema');
  check(input.policy?.regionRebinding === false && input.policy?.productionManagement === false
    && input.policy?.runtimeMacroEngineImplemented === false, 'scope policy');
  check(['automaticHostilityByGroup', 'playerPerformanceRetunesExternalBranches',
    'UIReadsAdvanceTimeOrConsumeBranchRng', 'realMilitaryTargetOrDamagePrediction', 'newArtDirectionSelected']
    .every(key => input.policy[key] === false) && input.policy.humanParticipants === 0
    && input.policy.featureFreeze === 'U21', 'primitive scope/evidence flags');
  check(['D01', 'D18', 'D24', 'D25', 'D26'].every(id => input.policy.preservedDecisions?.includes(id)), 'preserved decisions');
  check(input.branchPolicy?.selectionTime === 'before_run_creation'
    && input.branchPolicy?.seededRuntimeImplemented === false && input.branchPolicy?.probabilityModel === null,
  'pre-run branch implementation boundary');
  check(input.composition?.crossProductImplemented === false && input.composition?.actualRegionPackagesVerified === 0,
    'composition implementation boundary');
  check(['fullScenarioRuntime', 'sourceTransferRuntime', 'realRegionValidation', 'gameBalanceValidation']
    .every(key => input.evidenceBoundaries?.[key] === false) && input.evidenceBoundaries?.actualHumanPlaytest === 0,
  'primitive evidence boundaries');
  check(canonical(input.reportContract?.publicPayloadAllowlist?.slice().sort(cmp)) === canonical(PUBLIC_REPORT_KEYS.slice().sort(cmp)),
    'declared public payload allowlist');
  check(Array.isArray(input.axes) && input.axes.length > 0 && unique(input.axes.map(axis => axis.id)), 'axis identities');
  const axes = new Map();
  for (const axis of input.axes) {
    check(identifier(axis.id), 'axis id'); stringList(axis.values, 'axis values'); axes.set(axis.id, axis.values);
  }
  check(Array.isArray(input.cards) && canonical(input.cards.map(card => card.id).sort(cmp)) === canonical(CARD_IDS.slice().sort(cmp)), 'exact ten card identities');
  const summaries = [];
  for (const card of input.cards) {
    check(text(card.title) && text(card.cardRole) && record(card.start) && card.start.fictional === true
      && text(card.start.epochLabel) && minute(card.start.elapsedBeforeStartMinutes)
      && minute(card.durationMinutes, 1), card.id + ' start/duration');
    check(record(card.initialAxes) && canonical(Object.keys(card.initialAxes).sort(cmp)) === canonical([...axes.keys()].sort(cmp)), card.id + ' all independent initial axes');
    for (const [axis, value] of Object.entries(card.initialAxes)) check(axes.get(axis).includes(value), card.id + ' initial axis value');
    check(Array.isArray(card.branchInputs) && unique(card.branchInputs.map(branch => branch.id)), card.id + ' branches');
    const branches = new Map();
    for (const branch of card.branchInputs) {
      check(identifier(branch.id) && branch.authority === 'pre_run_authored_manifest', card.id + ' branch authority');
      stringList(branch.options, card.id + ' branch options');
      check(branch.options.length >= 2, card.id + ' nontrivial explicit alternatives');
      branches.set(branch.id, branch.options);
    }
    check(Array.isArray(card.milestones) && card.milestones.length > 0 && unique(card.milestones.map(milestone => milestone.id)), card.id + ' milestone ids');
    check(Array.isArray(card.reports) && card.reports.length > 0 && unique(card.reports.map(report => report.id)), card.id + ' report ids');
    const milestones = new Map(card.milestones.map(milestone => [milestone.id, milestone]));
    const reports = new Map(card.reports.map(report => [report.id, report]));
    for (const milestone of card.milestones) {
      check(identifier(milestone.id) && minute(milestone.atMinute, 0, card.durationMinutes)
        && text(milestone.title), card.id + ' milestone time/title');
      stringList(milestone.causes, card.id + ' cause ids', true);
      validateGuard(milestone.when, branches, card.id + '/' + milestone.id);
      check(record(milestone.axisChanges), card.id + ' axis changes');
      for (const [axis, value] of Object.entries(milestone.axisChanges)) check(axes.has(axis) && axes.get(axis).includes(value), card.id + ' changed axis value');
      stringList(milestone.localConsequences, card.id + ' local consequences');
      stringList(milestone.publicReportRefs, card.id + ' public report refs', true);
      for (const id of milestone.publicReportRefs) check(reports.has(id), card.id + ' dangling public report ref');
      for (const id of milestone.causes) check(milestones.has(id) && id !== milestone.id
        && milestones.get(id).atMinute <= milestone.atMinute, card.id + ' dangling/future cause');
      if (own(milestone, 'validUntilMinute')) check(minute(milestone.validUntilMinute, milestone.atMinute + 1, card.durationMinutes),
        card.id + ' authored window end');
      if (own(milestone, 'localApplication')) {
        const application = milestone.localApplication;
        check(application.kind === 'finite_transfer_request' && identifier(application.onceKey)
          && application.runtimeImplemented === false && minute(application.recheckDeadlineMinutes, 1, 120)
          && text(application.authorityRule) && text(application.onFailure), card.id + ' unimplemented local application contract');
        stringList(application.preconditions, card.id + ' local application preconditions');
        check(card.finiteSupportManifest?.packetId === application.onceKey, card.id + ' local application finite packet reference');
      }
    }
    const visiting = new Set(), visited = new Set();
    const visit = id => {
      check(!visiting.has(id), card.id + ' causal cycle');
      if (visited.has(id)) return;
      visiting.add(id); for (const cause of milestones.get(id).causes) visit(cause);
      visiting.delete(id); visited.add(id);
    };
    for (const id of milestones.keys()) visit(id);
    for (const report of card.reports) {
      check(identifier(report.id) && text(report.source) && text(report.claim)
        && minute(report.publishedAtMinute, 0, card.durationMinutes)
        && ['announced_plan', 'reported_occurrence', 'correction', 'unconfirmed'].includes(report.knowledgeStatus), card.id + ' report fields');
      validateGuard(report.when, branches, card.id + '/' + report.id);
      check(report.referencedMilestoneId === null || milestones.has(report.referencedMilestoneId), card.id + ' report milestone ref');
      if (report.referencedMilestoneId !== null && report.knowledgeStatus !== 'announced_plan') {
        check(milestones.get(report.referencedMilestoneId).atMinute <= report.publishedAtMinute, card.id + ' report precedes occurrence');
      }
      if (report.knowledgeStatus === 'unconfirmed') check(report.referencedMilestoneId === null, card.id + ' rumor must not assert hidden cause');
      if (own(report, 'claimPublicationMilestoneId')) check(milestones.has(report.claimPublicationMilestoneId)
        && milestones.get(report.claimPublicationMilestoneId).atMinute <= report.publishedAtMinute,
      card.id + ' private claim publication lineage');
      const referencedApplication = milestones.get(report.referencedMilestoneId)?.localApplication;
      if (referencedApplication || own(report, 'requiresLocalCompletion')) {
        check(referencedApplication && report.requiresLocalCompletion?.onceKey === referencedApplication.onceKey
          && report.requiresLocalCompletion?.status === 'committed'
          && report.earliestPublishedAtMinute === report.publishedAtMinute,
        card.id + ' local acceptance report requires committed prerequisite');
      }
      check(report.supersedes === null || (reports.has(report.supersedes) && report.supersedes !== report.id
        && reports.get(report.supersedes).publishedAtMinute <= report.publishedAtMinute), card.id + ' correction ref/time');
    }
    for (const [branch, options] of branches) for (const option of options) {
      check(card.milestones.some(milestone => milestone.when[branch] === option), card.id + ' uncovered branch option: ' + branch + '=' + option);
    }
    check(record(card.closure) && card.closure.kind === 'finite_assessment'
      && card.closure.atMinute === card.durationMinutes && card.closure.doesNotResolveWorld === true, card.id + ' finite independent closure');
    stringList(card.closure.assessments, card.id + ' closure assessments');
    check(Array.isArray(card.regionRoles) && card.regionRoles.length > 0 && unique(card.regionRoles.map(role => role.id)), card.id + ' region roles');
    for (const role of card.regionRoles) check(identifier(role.id) && typeof role.required === 'boolean' && text(role.fallback), card.id + ' explicit role/fallback');
    stringList(card.localModules, card.id + ' local module refs', true);
    check(card.localModules.every(id => /^SC0[1-4]$/.test(id)), card.id + ' unresolved local module');
    stringList(card.retainedConsequences, card.id + ' retained consequences');
    stringList(card.playerInfluence?.allowedLocal, card.id + ' local player influence');
    stringList(card.playerInfluence?.cannotChange, card.id + ' external authority boundary');
    stringList(card.adapterNeeds, card.id + ' explicit unsupported adapters');
    if (own(card, 'finiteSupportManifest')) {
      const packet = card.finiteSupportManifest;
      check(identifier(packet.packetId) && identifier(packet.sourceId) && packet.maximumDeliveries === 1
        && packet.unitsAreAuthoredCatalogueUnits === true && packet.realisticBalanceClaim === false
        && packet.probeProjectsInventory === false && packet.implementationStatus === 'authoring_only_not_core_stock_effect'
        && packet.catalogueBindingStatus === 'unbound_research_unit_labels_not_product_catalogue_ids'
        && card.regionRoles.some(role => role.id === packet.destinationRole), card.id + ' finite packet authoring scope');
      check(Array.isArray(packet.contents) && packet.contents.length > 0 && unique(packet.contents.map(item => item.kind))
        && packet.contents.every(item => identifier(item.kind) && minute(item.quantity, 1, 1_000_000)), card.id + ' finite authored packet quantities');
      const branchId = packet.selectionBranchId ?? (own(packet, 'deliveryMinuteBySupport') ? 'support' : null);
      const schedule = packet.deliveryMinuteBySelection ?? packet.deliveryMinuteBySupport;
      check(branches.has(branchId) && record(schedule)
        && canonical(Object.keys(schedule).sort(cmp)) === canonical(branches.get(branchId).slice().sort(cmp))
        && Object.values(schedule).every(value => value === null || minute(value, 0, card.durationMinutes)),
      card.id + ' packet branch selection schedule');
    }
    const selections = branchSelections(card), selectedCounts = [];
    for (const selection of selections) {
      const selected = card.milestones.filter(milestone => matches(milestone.when, selection));
      const selectedIds = new Set(selected.map(milestone => milestone.id));
      check(selected.length > 0 && selected.some(milestone => milestone.atMinute === 0 && milestone.causes.length === 0), card.id + ' reachable authored start');
      for (const milestone of selected) check(milestone.causes.every(id => selectedIds.has(id)), card.id + ' branch-infeasible cause');
      for (const milestone of selected.filter(value => own(value, 'validUntilMinute'))) {
        check(selected.some(end => end.atMinute === milestone.validUntilMinute && end.causes.includes(milestone.id)),
          card.id + ' window needs selected explicit end milestone');
      }
      for (const [branch, option] of Object.entries(selection)) {
        check(selected.some(milestone => milestone.when[branch] === option), card.id + ' uncovered selected branch combination');
      }
      if (card.finiteSupportManifest) {
        const applications = selected.filter(milestone => milestone.localApplication);
        check(applications.length <= card.finiteSupportManifest.maximumDeliveries, card.id + ' duplicate selected packet request');
        const packet = card.finiteSupportManifest;
        const branchId = packet.selectionBranchId ?? 'support';
        const expectedAt = (packet.deliveryMinuteBySelection ?? packet.deliveryMinuteBySupport)[selection[branchId]];
        check(expectedAt === null ? applications.length === 0
          : applications.length === 1 && applications[0].atMinute === expectedAt, card.id + ' packet delivery branch/time');
      }
      for (const report of card.reports.filter(report => matches(report.when, selection))) {
        if (report.referencedMilestoneId !== null) check(selectedIds.has(report.referencedMilestoneId), card.id + ' report references inactive branch');
        if (report.supersedes !== null) check(matches(reports.get(report.supersedes).when, selection), card.id + ' correction without selected predecessor');
      }
      selectedCounts.push(selected.length);
    }
    summaries.push({id: card.id, durationMinutes: card.durationMinutes, milestones: card.milestones.length,
      reports: card.reports.length, preRunCombinations: selections.length,
      selectedMilestoneRange: [Math.min(...selectedCounts), Math.max(...selectedCounts)],
      authoringClosure: 'all declared combinations have a causal schedule within the independent assessment boundary'});
  }
  const reference = input.cards.find(card => card.id === input.referenceScenarioId);
  check(reference?.id === 'W01', 'reference card W01');
  check(reference.initialAxes.conflict === 'active'
    && !own(reference.milestones.find(milestone => milestone.id === 'W01-talks')?.axisChanges ?? {}, 'conflict'),
  'unconfirmed negotiations cannot change the actual conflict axis');
  check(Array.isArray(input.worldFrames) && input.worldFrames.length === 8 && unique(input.worldFrames.map(frame => frame.id)), 'eight distinct world frame references');
  for (const frame of input.worldFrames) check(frame.standalone === true && minute(frame.durationMinutes, 1)
    && Array.isArray(frame.milestoneSourceCards) && frame.milestoneSourceCards.length > 0
    && frame.milestoneSourceCards.every(id => CARD_IDS.includes(id))
    && frame.optionalLocalModules.every(id => /^SC0[1-4]$/.test(id)), 'world frame source/module references');
  for (const frame of input.worldFrames) check(frame.chapterTruncation?.permitted === true
    && frame.chapterTruncation?.chapterStatusAtFrameClosure === 'in_progress_not_completed'
    && frame.chapterTruncation?.effectsAfterClosure === 'not_applied'
    && frame.chapterTruncation?.completedMilestonesOnly === true, 'explicit chapter truncation boundary');
  validateProbe(input.coreProbe, reference, fixture);
  return summaries;
}

function selectedManifest(card, selection) {
  check(canonical(Object.keys(selection).sort(cmp)) === canonical(card.branchInputs.map(branch => branch.id).sort(cmp)), 'complete pre-run branch selection');
  for (const branch of card.branchInputs) check(branch.options.includes(selection[branch.id]), 'invalid selected option');
  // Static selection only: no MacroState mutation, world time advance, RNG, or runtime branch evaluation.
  return card.milestones.filter(milestone => matches(milestone.when, selection))
    .map(milestone => ({id: milestone.id, atMinute: milestone.atMinute, causes: cp(milestone.causes)}))
    .sort((a, b) => a.atMinute - b.atMinute || cmp(a.id, b.id));
}

export function compileProbe(input, fixture, selection, binding) {
  const reference = input.cards.find(card => card.id === input.referenceScenarioId);
  const manifest = selectedManifest(reference, selection), roles = cp(binding.roles);
  check(identifier(binding.id) && record(roles)
    && canonical(Object.keys(roles).sort(cmp)) === canonical(Object.keys(input.coreProbe.roles).sort(cmp)), 'fixed binding roles');
  for (const [name, declared] of Object.entries(input.coreProbe.roles)) {
    check(roles[name]?.kind === declared.kind, 'binding role kind');
    roleReference('@' + name, declared.kind, roles, fixture);
  }
  const lineage = [];
  const events = input.coreProbe.events.filter(event => matches(event.when, selection)).map(event => {
    lineage.push({eventId: event.id, macroMilestoneId: event.macroMilestoneId, when: cp(event.when)});
    return {id: event.id, at: event.atMinute, effects: event.effects.map(effect => {
      const value = cp(effect);
      if (effect.type === 'place') value.place = roleReference(effect.place, 'place', roles, fixture);
      else if (effect.type === 'edge') value.edge = roleReference(effect.edge, 'edge', roles, fixture);
      else if (effect.type === 'report') {
        assertPublicReport(value.report);
        if (effect.channel !== 'radio') value.channel = roleReference(effect.channel, 'place', roles, fixture);
      } else throw Error('U152: probe unsupported effect; no synthetic stock/supply adapter');
      return value;
    })};
  }).sort(byTime);
  const cfg = cp(fixture);
  cfg.id = 'u152-' + binding.id;
  cfg.version = 'u152-research-1';
  delete cfg.horizon;
  cfg.termination = {version: 1, kind: 'duration', deadline: input.coreProbe.durationMinutes};
  cfg.initial = {H: 6000, W: 6000, N: 6000, S: 6000, T: 6000, I: 0};
  cfg.initialReports = [];
  cfg.start = roleReference('@shelter', 'place', roles, fixture);
  cfg.known = Object.keys(cfg.places);
  // Neutralized thermal control isolates event/observation boundaries. These are authored lab values.
  for (const place of Object.values(cfg.places)) {
    place.thermal = 0;
    if (own(place, 'heatedThermal')) place.heatedThermal = 0;
  }
  // Both explicit local bindings begin with an unavailable support site, without inventing a facility.
  const supportSite = roleReference('@supportSite', 'place', roles, fixture);
  cfg.places[supportSite].open = false;
  cfg.places[supportSite].heat = false;
  cfg.events = events;
  cfg.researchBinding = {
    study: 'U152', syntheticRegionId: binding.id, roles, preRunBranchManifest: cp(selection),
    authoringContentHash: sha256(canonical(input)), selectedAuthoredMilestones: manifest,
    scope: 'legacy-config-binding-only; not implemented canonical RunBinding or macro runtime',
  };
  // Legacy config binding validates these pinned bytes; the lineage is not placed in public reports.
  return {cfg, lineage: lineage.sort((a, b) => cmp(a.eventId, b.eventId)), manifest};
}

function material(state) {
  const value = cp(state); delete value.history; delete value.seq; return value;
}

const advance = (engine, state, minutes) => engine.dispatch(state, {type: 'wait', minutes}).state;
const terminalView = (engine, state) => ({minute: state.t, outcome: state.outcome,
  dueEventsApplied: state.eventIndex, receivedReports: engine.view(state).reports.map(report => report.id)});

function controls(fixture, {deadline = 30, events = [], evacuation = false} = {}) {
  const cfg = cp(fixture); delete cfg.horizon;
  cfg.id = 'u152-boundary-control'; cfg.version = '1'; cfg.start = 'H';
  cfg.initial = {H: 6000, W: 6000, N: 6000, S: 6000, T: 6000, I: 0};
  cfg.initialReports = []; cfg.events = cp(events);
  cfg.places.H.thermal = 0; cfg.places.H.open = true; cfg.places.H.access = true;
  cfg.termination = evacuation
    ? {version: 1, kind: 'evacuation', deadline, destination: 'H', opensAt: 0, closesAt: Math.min(20, deadline), actionMinutes: 5}
    : {version: 1, kind: 'duration', deadline};
  return cfg;
}

export function runStudy(input, fixture) {
  const rows = [], branchRuns = [], negativeCases = [];
  function test(id, name, run) {
    try { const details = run(); rows.push({id, name, status: 'passed', ...(details ? {details} : {})}); }
    catch (error) { rows.push({id, name, status: 'failed', error: error.message}); }
  }
  function rejects(id, name, mutate, expected = /U152:/) {
    test(id, name, () => {
      const bad = cp(input); mutate(bad);
      assert.throws(() => validateAuthoring(bad, fixture), expected);
      negativeCases.push(id);
    });
  }
  const authoring = validateAuthoring(input, fixture);
  const reference = input.cards.find(card => card.id === input.referenceScenarioId);
  const selections = branchSelections(reference);
  const bindings = [
    {id: 'L0_AUTHORED_A', roles: cp(input.coreProbe.roles)},
    {id: 'L0_AUTHORED_B', roles: {...cp(input.coreProbe.roles),
      supportSite: {kind: 'place', fixtureId: 'M'}, exitSite: {kind: 'place', fixtureId: 'M'}}},
  ];
  const nominal = compileProbe(input, fixture, selections[0], bindings[0]);
  test('A01', 'Ten card authoring contracts, declared alternatives and independent closure are structurally complete', () => {
    assert.equal(authoring.length, 10); assert.equal(selections.length, 6);
    return {cards: authoring.length, allCardBranchCombinations: authoring.reduce((sum, card) => sum + card.preRunCombinations, 0), referenceCombinations: selections.length};
  });
  test('A02', 'Probe lineage stays outside the public report payload and supported effects stay bounded', () => {
    for (const event of nominal.cfg.events) for (const effect of event.effects) {
      assert.ok(['place', 'edge', 'report'].includes(effect.type));
      if (effect.type === 'report') assert.ok(Object.keys(effect.report).every(key => PUBLIC_REPORT_KEYS.includes(key)));
    }
    assert.equal(nominal.lineage.length, nominal.cfg.events.length);
  });
  rejects('N01', 'Dangling milestone cause is rejected', bad => { bad.cards[0].milestones[0].causes = ['MISSING']; }, /dangling\/future cause/);
  rejects('N02', 'Unknown branch option is rejected', bad => { bad.cards.find(card => card.id === 'W01').milestones[0].when.support = 'magic'; }, /unknown branch\/option/);
  rejects('N03', 'An advertised branch option without any authored milestone is rejected', bad => {
    bad.cards.find(card => card.id === 'W01').branchInputs.find(branch => branch.id === 'support').options.push('undeveloped');
  }, /uncovered branch option/);
  rejects('N04', 'A closure after the declared assessment boundary is rejected', bad => { bad.cards[0].closure.atMinute++; }, /finite independent closure/);
  rejects('N05', 'A missing initial independent axis is rejected', bad => { delete bad.cards[0].initialAxes[bad.axes[0].id]; }, /all independent initial axes/);
  rejects('N06', 'A report that points to an absent milestone is rejected', bad => { bad.cards[0].reports[0].referencedMilestoneId = 'MISSING'; }, /report milestone ref/);
  rejects('N07', 'Private macro cause metadata in a public probe report is rejected', bad => {
    bad.coreProbe.events.find(event => event.effects.some(effect => effect.type === 'report')).effects.find(effect => effect.type === 'report').report.privateCauseId = 'hidden-branch';
  }, /public report payload whitelist/);
  rejects('N08', 'An unknown regional role is rejected without substitution', bad => {
    bad.coreProbe.events.find(event => event.effects.some(effect => effect.type === 'place')).effects.find(effect => effect.type === 'place').place = '@missing';
  }, /unresolved or wrong-kind role/);
  rejects('N09', 'Unsupported stock injection is rejected instead of pretending finite external transfer', bad => {
    bad.coreProbe.events[0].effects.push({type: 'stock', place: '@supportSite', item: 'water', delta: 1});
  }, /unsupported effect/);
  rejects('N10', 'Run-region rebinding violates the authoring boundary', bad => { bad.policy.regionRebinding = true; }, /scope policy/);
  rejects('N11', 'Excluded production management cannot be enabled', bad => { bad.policy.productionManagement = true; }, /scope policy/);
  rejects('N12', 'A false claim of an implemented macro runtime is rejected', bad => { bad.policy.runtimeMacroEngineImplemented = true; }, /scope policy/);
  rejects('N13', 'An unresolved local module is rejected', bad => { bad.cards[0].localModules.push('SC99'); }, /unresolved local module/);
  rejects('N14', 'A conditional milestone cannot depend on an unselected alternative', bad => {
    const card = bad.cards.find(card => card.id === 'W01');
    const guarded = card.milestones.filter(milestone => own(milestone.when, 'support'))
      .sort((a, b) => a.atMinute - b.atMinute || cmp(a.id, b.id));
    const first = guarded[0], alternate = guarded.find(milestone => milestone.when.support !== first.when.support);
    alternate.causes.push(first.id);
  }, /branch-infeasible cause/);
  rejects('N15', 'A causal cycle is rejected even if both timestamps are individually valid', bad => {
    const [first, second] = bad.cards[0].milestones;
    second.atMinute = first.atMinute;
    first.causes = [second.id]; second.causes = [first.id];
  }, /causal cycle/);
  rejects('N16', 'A later cause cannot explain an earlier milestone', bad => {
    const card = bad.cards[0], first = card.milestones.find(milestone => milestone.atMinute === 0);
    const later = card.milestones.find(milestone => milestone.atMinute > 0);
    first.causes = [later.id];
  }, /dangling\/future cause/);
  rejects('N17', 'Each advertised alternative must be authored in every compatible joint branch combination', bad => {
    const card = bad.cards.find(card => card.id === 'W01');
    for (const milestone of card.milestones.filter(value => value.when.support === 'on_time')) milestone.when.ceasefire = 'confirmed';
  }, /uncovered selected branch combination/);
  test('N18', 'Each local acceptance report cannot omit its actual committed-transfer prerequisite', () => {
    let variants = 0;
    for (const card of input.cards) for (const report of card.reports.filter(value => value.requiresLocalCompletion)) {
      const bad = cp(input);
      delete bad.cards.find(value => value.id === card.id).reports.find(value => value.id === report.id).requiresLocalCompletion;
      assert.throws(() => validateAuthoring(bad, fixture), /local acceptance report requires committed prerequisite/);
      variants++;
    }
    assert.ok(variants > 0); negativeCases.push('N18');
    return {individuallyMutatedAcceptanceReports: variants, scope: 'authored prerequisites, no actual transfer execution'};
  });
  rejects('N19', 'An unconfirmed negotiation report cannot confirm the actual conflict state', bad => {
    bad.cards.find(card => card.id === 'W01').milestones.find(milestone => milestone.id === 'W01-talks').axisChanges.conflict = 'ceasefire_confirmed';
  }, /unconfirmed negotiations cannot change/);

  test('C01', 'Six pre-run branch manifests run in each of two explicitly fixed synthetic local bindings', () => {
    for (const binding of bindings) for (const selection of selections) {
      const compiled = compileProbe(input, fixture, selection, binding);
      const engine = createEngine(compiled.cfg), initial = engine.prepare();
      const final = advance(engine, initial, input.coreProbe.durationMinutes);
      assert.equal(final.phase, 'TERMINAL'); assert.equal(final.outcome, 'SURVIVED');
      assert.equal(final.t, input.coreProbe.durationMinutes);
      assert.deepEqual(Object.keys(final.world.places).sort(cmp), Object.keys(initial.world.places).sort(cmp));
      for (const id of Object.keys(initial.world.places)) assert.deepEqual(final.world.places[id].stock, initial.world.places[id].stock);
      branchRuns.push({bindingId: binding.id, roleTargets: cp(binding.roles), selection, authoredMilestones: compiled.manifest.length,
        compiledProbeEvents: compiled.cfg.events.length, ...terminalView(engine, final),
        futureEventsNotExecuted: compiled.cfg.events.filter(event => event.at > final.t).map(event => event.id),
        actualStateDigest: sha256(canonical(material(final)))});
    }
    assert.equal(branchRuns.length, 12);
    return {runs: branchRuns.length, dynamicRegionCreation: 0, stockEffects: 0};
  });
  test('C02', 'Long and partitioned waits have identical material state in all twelve Core runs', () => {
    for (const binding of bindings) for (const selection of selections) {
      const engine = createEngine(compileProbe(input, fixture, selection, binding).cfg);
      const whole = advance(engine, engine.prepare(), input.coreProbe.durationMinutes);
      let split = engine.prepare();
      for (const minutes of [60, 60, input.coreProbe.durationMinutes - 120]) split = advance(engine, split, minutes);
      assert.deepEqual(material(split), material(whole));
      assert.notDeepEqual(split.history, whole.history);
    }
    return {comparisons: 12, excludedFromEquality: ['history', 'seq'], reason: 'one receipt per actual command is intentionally preserved'};
  });
  test('C03', 'Repeated public views do not advance time, apply events, mutate state or regenerate a binding', () => {
    const engine = createEngine(nominal.cfg); const state = advance(engine, engine.prepare(), 35), before = engine.save(state);
    const first = engine.view(state);
    for (let i = 0; i < 20; i++) assert.deepEqual(engine.view(state), first);
    assert.equal(engine.save(state), before);
    assert.ok(!own(first, 'world') && !own(first, 'researchBinding') && !own(first, 'configBinding'));
  });
  test('C04', 'Publication is private until an actual completed receiver action, with no automatic inventory grant', () => {
    const engine = createEngine(nominal.cfg), initial = engine.prepare([['receiver', 'radio', 0, 0]]);
    const firstRadio = nominal.cfg.events.find(event => event.effects.some(effect => effect.type === 'report' && effect.channel === 'radio'));
    assert.ok(firstRadio && firstRadio.at + 10 < input.coreProbe.durationMinutes);
    const published = advance(engine, initial, firstRadio.at);
    assert.ok(Object.keys(published.world.channels.radio).length > 0);
    assert.equal(engine.view(published).reports.length, 0);
    assert.deepEqual(published.bag, initial.bag);
    const received = engine.dispatch(published, {type: 'radio', id: 'receiver'}).state;
    assert.ok(received.reports.length > 0);
    assert.ok(received.reports.every(report => report.at <= report.receivedAt && report.receivedAt === received.t));
    assert.equal(received.bag[0].charges, initial.bag[0].charges - 1);
    assert.deepEqual(received.world.places, published.world.places);
    for (const report of received.reports) assert.ok(Object.keys(report).every(key => [...PUBLIC_REPORT_KEYS, 'at', 'receivedAt', 'channel'].includes(key)));
    return {publishedAt: firstRadio.at, receivedAt: received.t, noNewItems: received.bag.length === initial.bag.length};
  });
  test('C05', 'Different player actions preserve the same applied exterior schedule while own receipt and charge differ', () => {
    for (const selection of selections) {
      const compiled = compileProbe(input, fixture, selection, bindings[0]); const engine = createEngine(compiled.cfg);
      const initial = engine.prepare([['receiver', 'radio', 0, 0]]);
      const silent = advance(engine, initial, input.coreProbe.durationMinutes);
      let listening = advance(engine, initial, 10);
      listening = engine.dispatch(listening, {type: 'radio', id: 'receiver'}).state;
      listening = advance(engine, listening, input.coreProbe.durationMinutes - 20);
      assert.deepEqual(listening.world, silent.world); assert.equal(listening.eventIndex, silent.eventIndex);
      assert.equal(listening.configBinding, silent.configBinding);
      assert.ok(listening.reports.length > silent.reports.length);
      assert.equal(listening.bag[0].charges + 1, silent.bag[0].charges);
    }
    return {pairedComparisons: 6, scope: 'single player information/charge differences; no NPC relationship claim'};
  });
  test('C06', 'Save and restore followed by the same commands reproduce exact legacy save bytes', () => {
    for (const binding of bindings) for (const selection of selections) {
      const engine = createEngine(compileProbe(input, fixture, selection, binding).cfg);
      const checkpoint = advance(engine, engine.prepare([['receiver', 'radio', 0, 0]]), 70);
      const restored = engine.restore(engine.save(checkpoint));
      let a = engine.dispatch(checkpoint, {type: 'radio', id: 'receiver'}).state;
      let b = engine.dispatch(restored, {type: 'radio', id: 'receiver'}).state;
      a = advance(engine, a, input.coreProbe.durationMinutes - 80);
      b = advance(engine, b, input.coreProbe.durationMinutes - 80);
      assert.equal(engine.save(a), engine.save(b));
    }
    return {comparisons: 12, storageScope: 'in-memory serialized legacy save, not crash-safe disk persistence'};
  });
  test('C07', 'Changing pinned scenario content, pre-run branch or synthetic region rejects an old save', () => {
    const engine = createEngine(nominal.cfg), raw = engine.save(advance(engine, engine.prepare(), 35));
    for (const modify of [cfg => { cfg.researchBinding.syntheticRegionId = 'CHANGED'; },
      cfg => { cfg.researchBinding.preRunBranchManifest.support = 'changed'; },
      cfg => { cfg.events[0].at++; }]) {
      const changed = cp(nominal.cfg); modify(changed);
      assert.throws(() => createEngine(changed).restore(raw), /scenario configuration mismatch/);
    }
    assert.equal(engine.restore(raw).configBinding, engine.prepare().configBinding);
    return {rejectedConfigChanges: 3, scope: 'legacy exact config binding, not a production GIS/GPS adapter'};
  });
  test('C08', 'Finite run ends while a later authored exterior event remains unexecuted', () => {
    const engine = createEngine(nominal.cfg), final = advance(engine, engine.prepare(), input.coreProbe.durationMinutes);
    const future = nominal.cfg.events.filter(event => event.at > final.t);
    assert.ok(future.length > 0);
    assert.equal(final.eventIndex, nominal.cfg.events.filter(event => event.at <= final.t).length);
    const futureReportIds = future.flatMap(event => event.effects.filter(effect => effect.type === 'report').map(effect => effect.report.id));
    const publishedIds = Object.values(final.world.channels).flatMap(channel => Object.keys(channel));
    assert.ok(futureReportIds.every(id => !publishedIds.includes(id)));
    const before = engine.save(final);
    assert.throws(() => engine.dispatch(final, {type: 'wait', minutes: 30}));
    assert.equal(engine.save(final), before);
    return {runEndedAt: final.t, outcome: final.outcome, unexecutedEventIds: future.map(event => event.id)};
  });
  test('C09', 'Same-time events use lexical IDs and all apply before an evacuation completion', () => {
    const close = {id: 'z-close', at: 5, effects: [{type: 'place', place: 'H', field: 'open', value: false}]};
    const open = {id: 'a-open', at: 5, effects: [{type: 'place', place: 'H', field: 'open', value: true}]};
    for (const events of [[close, open], [open, close]]) {
      const engine = createEngine(controls(fixture, {events, evacuation: true}));
      const result = engine.dispatch(engine.prepare(), {type: 'evacuate'});
      assert.equal(result.state.eventIndex, 2); assert.equal(result.state.world.places.H.open, false);
      assert.notEqual(result.state.outcome, 'EVACUATED'); assert.equal(result.state.t, 5);
      assert.equal(result.result, 'INTERRUPTED');
    }
    return {tieRule: 'at then lexical id; not source array order or authored priority'};
  });
  test('C10', 'The whole timestamp drains before interruption: close then reopen permits completion', () => {
    const events = [
      {id: 'z-open', at: 5, effects: [{type: 'place', place: 'H', field: 'open', value: true}]},
      {id: 'a-close', at: 5, effects: [{type: 'place', place: 'H', field: 'open', value: false}]},
    ];
    const engine = createEngine(controls(fixture, {events, evacuation: true}));
    const result = engine.dispatch(engine.prepare(), {type: 'evacuate'});
    assert.equal(result.state.eventIndex, 2); assert.equal(result.state.world.places.H.open, true);
    assert.equal(result.state.outcome, 'EVACUATED'); assert.equal(result.result, 'COMPLETED');
  });
  test('C11', 'Missing the optional evacuation window still permits the duration ending', () => {
    const engine = createEngine(controls(fixture, {evacuation: true}));
    const missed = advance(engine, engine.prepare(), 21); assert.equal(missed.phase, 'ACTIVE');
    const before = engine.save(missed);
    assert.throws(() => engine.dispatch(missed, {type: 'evacuate'}), /evacuation window/);
    assert.equal(engine.save(missed), before);
    assert.equal(advance(engine, missed, 9).outcome, 'SURVIVED');
  });
  test('C12', 'A correction receipt retains the earlier claim and its distinct publication time', () => {
    const report = (id, at, extra = {}) => ({id: 'event-' + id, at, effects: [{type: 'report', channel: 'radio',
      report: {id, text: id === 'plan' ? '지원 예정이라는 공지' : '이전 지원 예정의 정정', source: 'fictional-notice', ...extra}}]});
    const engine = createEngine(controls(fixture, {deadline: 50, events: [report('plan', 1), report('correction', 25, {supersedes: 'plan'})]}));
    let state = advance(engine, engine.prepare([['receiver', 'radio', 0, 0]]), 1);
    state = engine.dispatch(state, {type: 'radio', id: 'receiver'}).state;
    assert.equal(state.reports.length, 1);
    state = advance(engine, state, 14);
    assert.equal(state.reports.length, 1);
    state = engine.dispatch(state, {type: 'radio', id: 'receiver'}).state;
    assert.deepEqual(state.reports.map(value => [value.id, value.at, value.receivedAt]), [['plan', 1, 11], ['correction', 25, 35]]);
    assert.equal(state.reports[1].supersedes, 'plan');
    return {scope: 'distinct historical claims and receipt metadata only; no interpreted belief or source-truth system'};
  });
  test('C13', 'Schema-invalid authoring and missing local bindings never reach a running Core', () => {
    const wrong = cp(bindings[0]); delete wrong.roles.supportSite;
    assert.throws(() => compileProbe(input, fixture, selections[0], wrong), /fixed binding roles/);
    const start = createEngine(nominal.cfg).prepare();
    const before = canonical(start);
    assert.throws(() => compileProbe(input, fixture, {...selections[0], extra: 'hidden'}, bindings[0]), /complete pre-run branch selection/);
    assert.equal(canonical(start), before);
  });
  test('C14', 'A lethal boundary still applies all due exterior events and cannot complete the action', () => {
    const events = [
      {id: 'z-status', at: 1, effects: [{type: 'place', place: 'H', field: 'heat', value: true}]},
      {id: 'a-publication', at: 1, effects: [{type: 'report', channel: 'radio', report: {id: 'boundary', text: '가상 경계 공지', source: 'fixture'}}]},
    ];
    const cfg = controls(fixture, {events, evacuation: true});
    cfg.initial.H = 1; cfg.initial.W = 0;
    const engine = createEngine(cfg), result = engine.dispatch(engine.prepare(), {type: 'evacuate'});
    assert.equal(result.state.t, 1); assert.equal(result.state.outcome, 'DEAD');
    assert.equal(result.result, 'INCOMPLETE'); assert.equal(result.state.eventIndex, 2);
    assert.equal(result.state.world.places.H.heat, true);
    assert.ok(result.state.world.channels.radio.boundary);
    assert.equal(result.state.reports.length, 0);
    return {scope: 'existing fictional game-rule ordering only, not an actual survival forecast'};
  });
  return {
    study: 'U152', execution: 'native Node.js; actual src/simulation/core.mjs imported; authoring compiler and bounded legacy boundary fixtures',
    runtime: process.version, researchOnly: true, productIntegration: false,
    developmentHistory: [{status: 'first_actual_authoring_attempt_rejected_before_Core_runs',
      reportIds: ['W01-R-talks', 'A02-R-claim'],
      reason: 'unconfirmed reports had non-null referencedMilestoneId, conflating claim publication lineage with a known actual cause',
      correction: 'author changed referencedMilestoneId to null and retained private claimPublicationMilestoneId outside the public payload',
      countedAsFinalCheck: false}],
    authority: {stateWriter: 'existing legacy Core only', clock: 'existing integer minute tick only',
      branchResolution: 'static pre-run authored selection, not RNG/runtime macro branch engine',
      physicalProjection: 'place.open/heat/access, edge.blocked, public reports only',
      authoringDAG: 'static reference/time/branch feasibility validation; no second simulated world'},
    authoring, worldFrameReferenceValidation: {frames: input.worldFrames.length, compositionExecution: false,
      chapterTruncation: 'authored in_progress_not_completed and no post-frame effects; no composition runtime executed'},
    referenceProbe: {cardId: reference.id, authoredDurationMinutes: reference.durationMinutes,
      probeDurationMinutes: input.coreProbe.durationMinutes, timeScalingClaim: false,
      syntheticBindings: bindings.map(binding => ({id: binding.id, roles: binding.roles})), branchRuns},
    checks: {passed: rows.filter(row => row.status === 'passed').length, failed: rows.filter(row => row.status === 'failed').length,
      total: rows.length, negativeAuthoringCases: negativeCases.length, rows},
    mnCoverage: [
      {id: 'MN01', status: 'partial', evidence: ['C01', 'C05'], missing: 'NPC relations, local authoritative contribution and runtime branch transitions'},
      {id: 'MN02', status: 'partial', evidence: ['C01', 'C07'], missing: 'actual region package, actual actor/asset manifest and geographic service integration'},
      {id: 'MN03', status: 'partial', evidence: ['A02', 'C04', 'C12'], missing: 'finite external source transfer, communication outage, timed reception and separate NPC beliefs'},
      {id: 'MN04', status: 'partial', evidence: ['C02', 'C03', 'C06', 'C09', 'C10', 'C14'], missing: 'canonical macro event journal, Event Director and crash-safe durable storage'},
      {id: 'MN05', status: 'partial', evidence: ['N10', 'C03', 'C07'], missing: 'real GPS/map update adapter and production RunBinding'},
      {id: 'MN06', status: 'partial', evidence: ['A01', 'C08', 'C11'], missing: 'runtime macro transitions, long-term recovery and actual NPC choice/result history'},
    ],
    limitations: [
      'Authoring completion and static causal/branch feasibility are not a playable macro scenario engine or product approval.',
      'The 240-minute probe is an independently authored boundary fixture, not compression or simulation of the fourteen-day W01 chronology.',
      'Neutralized thermal controls and high initial body values isolate event contracts, not medical or long-term survival validity.',
      'Two local bindings name existing synthetic fixture places; no actual Korean geography, map acquisition, GPS permission, adjacent region expansion or new asset generation.',
      'No stock effect is compiled. Announcement/receipt separation does not establish finite external source accounting or distribution.',
      'Packet quantities, mutually exclusive request IDs and acceptance-report prerequisites are checked as authored data only; no transfer, retry or capacity adapter executes them.',
      'The legacy report payload is whitelisted because Core exposes received fields verbatim; no authentication, semantic belief revision or per-NPC observation is implemented.',
      'Save/restore equivalence covers in-memory serialized legacy saves with exact config binding, not disk atomicity, tamper-proof history or migration.',
      'No new art, agriculture/fishing/livestock/aquaculture/continuous production management, dependencies, product files, CI workflows or remote mutations.',
      'All MN01–MN06 remain partial; all production/rights/people/technical gates retain their previous status.',
    ],
  };
}

function main() {
  const inputBytes = readFileSync(resolve(ROOT, CONTRACT));
  const input = JSON.parse(inputBytes.toString('utf8'));
  const fixture = JSON.parse(readFileSync(resolve(ROOT, input.coreProbe.baseScenario), 'utf8'));
  const report = runStudy(input, fixture);
  report.sourcePins = Object.fromEntries([CONTRACT, 'scenarios/winter-demo.json', 'src/simulation/core.mjs',
    'src/simulation/contracts.mjs', 'src/simulation/termination.mjs', 'experiments/u152-macro-world-contract-lab.mjs']
    .map(path => [path, {sha256: sha256(readFileSync(resolve(ROOT, path)))}]));
  writeFileSync(resolve(ROOT, RESULT), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({study: report.study,
    checks: {passed: report.checks.passed, failed: report.checks.failed, total: report.checks.total,
      negativeAuthoringCases: report.checks.negativeAuthoringCases},
    failures: report.checks.rows.filter(row => row.status === 'failed'),
    result: RESULT, authoringCards: report.authoring.length, coreRuns: report.referenceProbe.branchRuns.length}, null, 2));
  if (report.checks.failed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
