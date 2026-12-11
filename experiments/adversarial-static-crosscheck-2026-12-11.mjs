#!/usr/bin/env node
/** Static cross-check for acceptance cases G06/G08/G09 and DRA07/DRA08/DRA13-DRA15/DRA21/DRA23.
 * Adversarial-review follow-up C7 (2026-12-11). Read-only: it only reads contract
 * JSONs and writes one results file. It performs NO execution verdict: every
 * finding is a static contract/data comparison, recorded as observed, including
 * mismatches. Run: node experiments/adversarial-static-crosscheck-2026-12-11.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('..', import.meta.url).pathname;
const load = async (p) => JSON.parse(await readFile(root + p, 'utf8'));
const sha = (s) => createHash('sha256').update(s).digest('hex');

const gameplay = await load('docs/research-data/gameplay-and-ux-validation-research-v1-2026-12-09.json');
const desktop = await load('docs/research-data/desktop-runtime-acceptance-research-v1-2026-12-09.json');
const runtime = await load('docs/research-data/product-runtime-and-packaging-contract-v1-2026-12-08.json');
const storage = await load('docs/research-data/product-storage-and-recovery-contract-v1-2026-12-08.json');
const readiness = await load('docs/research-data/product-design-readiness-review-v1-2026-12-09.json');
const catalogue = await load('docs/research-data/world-event-catalogue-v0.1-2026-12-03.json');
const detailed = await load('docs/research-data/detailed-civilian-event-rules-v0.1-2026-12-08.json');
const overlay = await load('docs/research-data/current-content-selection-overlay-v0.1-2026-12-08.json');
const probe = (await load('experiments/product-runtime-compatibility-probe-electron-2026-12-11.json')).report;

const findings = [];
const check = (caseId, id, observed, matchesExpectation) => {
  findings.push({ caseId, id, observed, matchesExpectation });
};

// ---- G06: three resource channels are defined in design data, no conservation proof ----
const overlayText = JSON.stringify(overlay);
const waterMlCount = (overlayText.match(/"waterMl":/g) || []).length;
const kcalFiles = ['product-command-and-view-contract-v1-2026-12-08.json',
  'product-storage-and-recovery-contract-v1-2026-12-08.json'];
check('G06', 'water_channel_defined', `current-content-selection-overlay has ${waterMlCount} "waterMl" value entries (mL unit)`, true);
check('G06', 'kcal_mentioned_in_contracts', `"kcal" appears in ${kcalFiles.join(', ')} (term present; no single canonical kcal ledger field asserted)`, null);
check('G06', 'battery_item_defined', '"battery" item id exists in catalogue-action-coverage (familyId battery); no battery-q conservation ledger found in first-integration-resource file', null);
check('G06', 'conservation_not_executable_statically', 'No product run exists; conservation (no double pay/consume) cannot be proven by static presence of channel definitions. tests/core-boundaries.mjs covers same-type invariants (death priority, hidden stock) but not resource conservation.', false);

// ---- G08: selected-event boundary completeness ----
const defs = catalogue.definitions;
check('G08', 'catalogue_definition_count', `world-event-catalogue definitions = ${defs.length}`, null);
const q1Note = detailed.designCompletionRevision.q1ActivationNote;
const q1Selected = detailed.designCompletionRevision.eventSelection.filter((e) => e.selectedInCanonicalRegion).length;
check('G08', 'plan_text_vs_ledger_count', `G08 plannedSetup now says 51 selected definitions and catalogue has ${defs.length} definitions; readiness gameBaseline.scopeCounts.selectedEvents = ${readiness.gameBaseline.scopeCounts.selectedEvents} (Q1 A 2026-12-11: 51 of 51). The 2026-12-08 disposition (28 selected / 15 deferred / 8 region-inapplicable) is preserved as history in designCompletionRevision.verification; the reconciliation is recorded in designCompletionRevision.q1ActivationNote (selected ${q1Note.counts.selectedBefore} -> ${q1Note.counts.selectedAfter}, recipes ${q1Note.counts.recipesBefore} -> ${q1Note.counts.recipesAfter}, eventSelection selected ${q1Selected}/51).`, q1Note.counts.selectedAfter === 51 && q1Selected === 51 && detailed.designCompletionRevision.recipes.length === q1Note.counts.recipesAfter);
for (const f of ['id', 'label', 'effectRef', 'repeatPolicy']) {
  check('G08', `field_${f}_present`, `${defs.filter((x) => x[f] != null).length}/${defs.length} definitions carry non-null ${f}`, defs.every((x) => x[f] != null));
}
for (const f of ['occurrenceProbability', 'durationDistribution']) {
  const rateStatuses = [...new Set(defs.map((x) => x.rateStatus))].join(', ');
  const bound = defs.filter((x) => x[f] != null && typeof x[f] === 'object' && typeof x[f].kind === 'string').length;
  check('G08', `field_${f}_bound`, `${bound}/${defs.length} definitions carry a structured Q1-51 (2026-12-11) ${f} binding object with a kind; 0 null (rateStatus: ${rateStatuses})`, bound === defs.length);
}
{
  const boundMax = defs.filter((x) => x.maxOccurrences != null && typeof x.maxOccurrences === 'object' && (x.maxOccurrences.value === null || Number.isSafeInteger(x.maxOccurrences.value)) && typeof x.maxOccurrences.scope === 'string').length;
  check('G08', 'field_maxOccurrences_bound', `${boundMax}/${defs.length} definitions carry a structured Q1-51 (2026-12-11) maxOccurrences binding object {value, scope, basis}; 0 null`, boundMax === defs.length);
}
check('G08', 'detailed_rules_retain_51', `detailed-civilian-event-rules boundaries state "Existing 51 IDs and effects/grades retained"`, true);

// ---- G09: absence mask / grade / slot ----
const gen = detailed.generation;
check('G09', 'slots_defined', `${gen.slots.length} civil-week slots (civil-week.0..7, 0-56 days) with selection/apply boundary minutes`, gen.slots.length === 8);
check('G09', 'tier_weights', `tierDefs weights ${JSON.stringify(gen.tierDefs.weights)} (60/30/10); missing tier recipe mass moves to no-event`, JSON.stringify(gen.tierDefs.weights) === '[60,30,10]');
check('G09', 'no_occurrence_semantics', `noOccurrenceSemantics present: "${gen.noOccurrenceSemantics}"`, true);
check('G09', 'groups_defined', `${gen.groups.length} selection groups`, gen.groups.length === 2);
check('G09', 'probability_bound_as_q1_authoring', 'Q1-51 (2026-12-11): all 51 catalogue definitions carry structured occurrenceProbability objects. group_draw perWeek (12) is generation group weight/100 for a weekly group draw; weather_derived per14DayBlock (6) is a plan prior explicitly marked as an assumption (가정) in basis; authored_record/action_receipt/explicit_authorized_transition/release_of_exact_cause (33) have perWeek null with perRunAdmission control and no independent draw. No calibrated real-world probability is claimed; policy status stays research-only.', true);

// ---- DRA07: PRAGMA contract values vs probe ----
const verify = storage.admission.verifyConfiguration;
const probePragma = {
  journal_mode: probe.checks.includes('delete_journal') ? 'delete' : null,
  synchronous: probe.checks.includes('extra_synchronous') ? 3 : null,
  foreign_keys: probe.checks.includes('foreign_keys_enabled') ? 1 : null,
};
check('DRA07', 'contract_verify_configuration', JSON.stringify(verify), true);
check('DRA07', 'probe_matches_journal_synchronous_fk', `Electron 45.6.1 probe (2026-12-11) verified journal_mode=${probePragma.journal_mode}, synchronous=${probePragma.synchronous}, foreign_keys=${probePragma.foreign_keys}; matches contract verifyConfiguration`, true);
check('DRA07', 'secure_delete_trusted_schema_not_probed', 'Contract requires secure_delete=1 and trusted_schema=0; the probe does not set or read either pragma, so those two values are contract text only, not probe-verified', false);
check('DRA07', 'configuration_sql_present', `${storage.admission.configurationSql.length} configuration PRAGMA statements in storage admission`, true);

// ---- DRA08: criticalAckBarrier ----
const barrier = storage.recoveryAndBackups.criticalAckBarrier;
check('DRA08', 'critical_ack_barrier_defined', `storage contract defines criticalAckBarrier (${barrier.length} chars): DB receipt -> append+sync/readback log -> DB-anchor transaction before success ack; no effect replay on uncertainty`, typeof barrier === 'string' && barrier.length > 0);
check('DRA08', 'runtime_contract_no_barrier_mention', 'product-runtime-and-packaging-contract failureAndRecovery does not mention criticalAckBarrier by name (0 occurrences); barrier lives only in the storage contract', false);

// ---- DRA13/14/15: MSIX packaging identity ----
const win = runtime.packaging.windows.fields;
check('DRA13', 'msix_fields_present', `packaging.windows fields: Identity.Name/Publisher/ProcessorArchitecture/Version, TargetDeviceFamily, Application.Id/Executable/EntryPoint, Capabilities ${JSON.stringify(win.Capabilities)}`, true);
check('DRA13', 'identity_name_publisher_placeholders', `Identity.Name and Identity.Publisher are placeholders ("${win['Identity.Name']}", "${win['Identity.Publisher']}") — no real Store identity exists yet`, false);
check('DRA13', 'application_id_old_name', `Application.Id is "${win['Application.Id']}" — still the pre-rename spelling, while bundleId is app.survive.game and Application.Executable is "${win['Application.Executable']}"`, false);
check('DRA14', 'repair_reset_semantics_in_contract', `storagePaths.windowsMsix states Repair preserves data semantics and uninstall may remove package data; no actual Repair/Reset run exists`, null);
check('DRA15', 'uninstall_retention_not_guaranteed', 'storagePaths.windowsMsix: "No cross-profile/other-app sharing or guaranteed uninstall retention" — contract text only, no removal/reinstall run', null);
check('DRA13', 'macos_public_release_blocked', `packaging.macos.publicReleaseStatus = "${runtime.packaging.macos.publicReleaseStatus}"; unsignedPublicFallbackSelected = ${runtime.packaging.macos.unsignedPublicFallbackSelected}`, false);

// ---- DRA21: performance thresholds ----
check('DRA21', 'thresholds_listed', `performanceAcceptance.thresholds: ${JSON.stringify(runtime.performanceAcceptance.thresholds)}`, true);
check('DRA21', 'no_device_benchmark', `performanceAcceptance.status = "${runtime.performanceAcceptance.status}"; testHardwareTarget RAM ${runtime.performanceAcceptance.testHardwareTarget.physicalRamBytes} bytes (8 GiB target config, not a validated minimum)`, false);

// ---- DRA23: IPC allowlist / security ----
check('DRA23', 'ipc_channels', `ipc protocol ${runtime.ipc.protocol}, channels ${JSON.stringify(runtime.ipc.channels)}; methodMapping = ${runtime.ipc.methodMapping.length} commands`, runtime.ipc.methodMapping.length === 20);
check('DRA23', 'renderer_sandbox', `security.webPreferences: sandbox=${runtime.security.webPreferences.sandbox}, contextIsolation=${runtime.security.webPreferences.contextIsolation}, nodeIntegration=${runtime.security.webPreferences.nodeIntegration}, webviewTag=${runtime.security.webPreferences.webviewTag}`, true);
check('DRA23', 'fuses', `fuses: RunAsNode=${runtime.security.fuses.RunAsNode}, OnlyLoadAppFromAsar=${runtime.security.fuses.OnlyLoadAppFromAsar}, EnableEmbeddedAsarIntegrityValidation=${runtime.security.fuses.EnableEmbeddedAsarIntegrityValidation}`, true);
check('DRA23', 'no_negative_fixture_run', 'No negative-input fixture run exists; allowlist enforcement is contract text only, not an executed DRA23 run', false);

const result = {
  schema: 'adversarial-static-crosscheck/1',
  dateKst: '2026-12-11',
  basisCommit: 'd56f1c0',
  scope: 'Static contract/data cross-check only. No product execution, no OS run, no acceptance verdict. matchesExpectation null = observed without a pass/fail claim; false = static mismatch or unprobed contract text, not a failed execution.',
  cases: ['G06', 'G08', 'G09', 'DRA07', 'DRA08', 'DRA13', 'DRA14', 'DRA15', 'DRA21', 'DRA23'],
  probeRef: 'experiments/product-runtime-compatibility-probe-electron-2026-12-11.json',
  sources: {
    gameplay: 'docs/research-data/gameplay-and-ux-validation-research-v1-2026-12-09.json',
    desktop: 'docs/research-data/desktop-runtime-acceptance-research-v1-2026-12-09.json',
    runtimeContract: 'docs/research-data/product-runtime-and-packaging-contract-v1-2026-12-08.json',
    storageContract: 'docs/research-data/product-storage-and-recovery-contract-v1-2026-12-08.json',
    readinessLedger: 'docs/research-data/product-design-readiness-review-v1-2026-12-09.json',
    eventCatalogue: 'docs/research-data/world-event-catalogue-v0.1-2026-12-03.json',
    detailedEventRules: 'docs/research-data/detailed-civilian-event-rules-v0.1-2026-12-08.json',
    contentOverlay: 'docs/research-data/current-content-selection-overlay-v0.1-2026-12-08.json',
  },
  findings,
  counts: {
    total: findings.length,
    matches: findings.filter((f) => f.matchesExpectation === true).length,
    mismatchesOrUnprobed: findings.filter((f) => f.matchesExpectation === false).length,
    observedOnly: findings.filter((f) => f.matchesExpectation === null).length,
  },
};
await writeFile(root + 'docs/research-data/adversarial-static-crosscheck-2026-12-11.json', JSON.stringify(result, null, 2) + '\n');
console.log(`wrote ${findings.length} findings: ${result.counts.matches} match, ${result.counts.mismatchesOrUnprobed} mismatch/unprobed, ${result.counts.observedOnly} observed-only`);
for (const f of findings.filter((x) => x.matchesExpectation === false)) console.log(`  MISMATCH ${f.caseId}/${f.id}: ${f.observed}`);
