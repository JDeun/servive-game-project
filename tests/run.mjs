import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// No package installation or network is required. A failed suite exits nonzero.
const suites = [
  ['mechanics-reference', '../experiments/mechanics-v0.1.mjs'],
  ['core-regression', './core-v0.1.mjs'],
  ['action-and-knowledge', './core-boundaries.mjs'],
  ['save-and-config', './save-contract.mjs'],
  ['termination-policy', './termination.mjs'],
  ['optional-ending-demo', '../experiments/termination-demo.mjs'],
  ['sensitivity-method', './sensitivity.mjs'],
  ['prototype', './prototype.mjs'],
];
const results = [];
for (const [name, path] of suites) {
  try {
    const output = execFileSync(process.execPath, [fileURLToPath(new URL(path, import.meta.url))], {
      encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, timeout: 30_000,
    });
    const report = JSON.parse(output);
    if (!Array.isArray(report.checks) || report.failures?.length ||
        report.checkCount !== undefined && report.checkCount !== report.checks.length) {
      throw Error('Invalid or failed test report: ' + output);
    }
    results.push({ name, path, checkCount: report.checks.length, checks: report.checks,
      ...(report.referenceResults ? { referenceResults: report.referenceResults } : {}) });
  } catch (error) {
    console.error('FAILED: ' + name);
    if (error.stdout) console.error(String(error.stdout));
    if (error.stderr) console.error(String(error.stderr));
    console.error(error.message);
    process.exit(1);
  }
}

const report = {
  version: 'prototype-v0.1', runtime: process.version,
  totalChecks: results.reduce((count, suite) => count + suite.checkCount, 0),
  suites: results,
};
if (process.argv.includes('--write-report')) {
  writeFileSync(new URL('../experiments/prototype-v0.1-tests.json', import.meta.url),
    JSON.stringify(report, null, 2) + '\n');
}
console.log(JSON.stringify({ version: report.version, runtime: report.runtime,
  totalChecks: report.totalChecks,
  suites: results.map(({ name, checkCount }) => ({ name, checkCount })),
  referenceRuns: Object.keys(results.find(suite => suite.referenceResults).referenceResults),
}, null, 2));
