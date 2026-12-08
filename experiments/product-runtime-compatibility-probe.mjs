#!/usr/bin/env node
/** Isolated compatibility probe, not product bootstrap, engine or UI.
 * Run under Node or an unmodified Electron binary in ELECTRON_RUN_AS_NODE=1.
 * Creates only a fresh temporary probe directory and removes it in finally.
 * Optional hash-pinned product DDL is compiled into a fresh memory database.
 */
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const observedAtUtc = new Date().toISOString();
const args = process.argv.slice(2);
const expected = {};
let productDdlPath;
let expectedDdlSha256;
for (let i = 0; i < args.length; i += 2) {
  if (!['--require-node', '--require-electron', '--require-sqlite', '--product-ddl', '--require-ddl-sha256'].includes(args[i]) || !args[i + 1]) {
    throw new Error('Only explicit runtime-version pairs or --product-ddl PATH with --require-ddl-sha256 HASH are supported');
  }
  if (args[i] === '--product-ddl') productDdlPath = args[i + 1];
  else if (args[i] === '--require-ddl-sha256') expectedDdlSha256 = args[i + 1];
  else expected[args[i].slice('--require-'.length)] = args[i + 1];
}
if (Boolean(productDdlPath) !== Boolean(expectedDdlSha256)) throw new Error('DDL source path and expected SHA256 must be supplied together');
const result = {
  schema: 'isolated-runtime-capability-probe/1', observedAtUtc,
  scope: productDdlPath ? 'native module/API/SQLite temporary-file and selected DDL memory compatibility only' : 'native module/API/SQLite temporary-file compatibility only',
  host: { platform: process.platform, arch: process.arch },
  mode: process.versions.electron ? 'electron_run_as_node' : 'standalone_node',
  versions: { ...process.versions }, expected,
  checks: [], productBootstrapRuns: 0, browserWindowsCreated: 0,
  productFilesWritten: 0, releaseAcceptanceClaimed: false,
};
let directory;
let database;
let restored;
let productSchema;
const check = (id, condition) => {
  assert(condition, id);
  result.checks.push(id);
};
try {
  for (const key of ['node', 'electron']) {
    if (expected[key]) check(`exact_${key}_version`, process.versions[key] === expected[key]);
  }
  const sqlite = await import('node:sqlite');
  check('DatabaseSync_export', typeof sqlite.DatabaseSync === 'function');
  check('online_backup_export', typeof sqlite.backup === 'function');
  directory = await mkdtemp(join(tmpdir(), 'servive-runtime-compatibility-'));
  const original = join(directory, 'probe.sqlite');
  const copied = join(directory, 'probe-backup.sqlite');
  database = new sqlite.DatabaseSync(original, {
    open: true, readOnly: false, enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false, allowExtension: false,
    defensive: true, timeout: 0,
  });
  database.exec('PRAGMA journal_mode=DELETE; PRAGMA synchronous=EXTRA; PRAGMA foreign_keys=ON;');
  result.sqlite = database.prepare('SELECT sqlite_version() AS version, sqlite_source_id() AS sourceId').get();
  if (expected.sqlite) check('exact_sqlite_version', result.sqlite.version === expected.sqlite);
  check('delete_journal', database.prepare('PRAGMA journal_mode').get().journal_mode === 'delete');
  check('extra_synchronous', database.prepare('PRAGMA synchronous').get().synchronous === 3);
  check('foreign_keys_enabled', database.prepare('PRAGMA foreign_keys').get().foreign_keys === 1);
  database.exec('CREATE TABLE probe_parent(id TEXT PRIMARY KEY NOT NULL, q INTEGER NOT NULL CHECK(q>=0)) STRICT; CREATE TABLE probe_child(id TEXT PRIMARY KEY NOT NULL, parent_id TEXT NOT NULL REFERENCES probe_parent(id)) STRICT;');
  const exact = 9223372036854775807n;
  database.prepare('INSERT INTO probe_parent(id,q) VALUES(?,?)').run('one', exact);
  const read = database.prepare('SELECT q FROM probe_parent WHERE id=?');
  read.setReadBigInts(true);
  check('int64_bigint_bind_and_read_exact', read.get('one').q === exact);
  let rejected = false;
  database.exec('BEGIN IMMEDIATE');
  try {
    database.prepare('INSERT INTO probe_child(id,parent_id) VALUES(?,?)').run('invalid', 'missing');
  } catch (error) {
    rejected = /FOREIGN KEY constraint failed/.test(error.message);
  }
  database.exec('ROLLBACK');
  check('FK_failure_rollback', rejected && database.prepare('SELECT count(*) AS n FROM probe_child').get().n === 0);
  database.exec('BEGIN IMMEDIATE');
  database.prepare('INSERT INTO probe_child(id,parent_id) VALUES(?,?)').run('valid', 'one');
  database.exec('COMMIT');
  check('strict_tables_and_atomic_commit', database.prepare('SELECT count(*) AS n FROM probe_child').get().n === 1);
  await sqlite.backup(database, copied);
  database.close(); database = undefined;
  restored = new sqlite.DatabaseSync(copied, { readOnly: true, enableForeignKeyConstraints: true, allowExtension: false });
  check('backup_integrity', restored.prepare('PRAGMA integrity_check').get().integrity_check === 'ok');
  const restoredRead = restored.prepare('SELECT q FROM probe_parent WHERE id=?');
  restoredRead.setReadBigInts(true);
  check('backup_readonly_reopen_exact', restoredRead.get('one').q === exact && restored.prepare('SELECT count(*) AS n FROM probe_child').get().n === 1);
  check('backup_foreign_key_integrity', restored.prepare('PRAGMA foreign_key_check').all().length === 0);
  result.logicalDigest = createHash('sha256').update(JSON.stringify({ id: 'one', q: restoredRead.get('one').q.toString(), children: restored.prepare('SELECT * FROM probe_child ORDER BY id').all() })).digest('hex');
  if (productDdlPath) {
    const bytes = await readFile(productDdlPath);
    const ddlSha256 = createHash('sha256').update(bytes).digest('hex');
    assert.match(expectedDdlSha256, /^[0-9a-f]{64}$/);
    assert.equal(ddlSha256, expectedDdlSha256, 'Exact final DDL source hash');
    const ddl = bytes.toString('utf8');
    assert(!/\b(?:ATTACH|DETACH|VACUUM|load_extension|writable_schema|temp_store_directory|data_store_directory)\b/i.test(ddl), 'DDL probe must not attach, export or redirect any database');
    const report = { scope: 'exact selected product DDL in fresh memory database only', ddlSha256, ddlBytes: bytes.length, checks: [] };
    result.productDdl = report;
    const ddlCheck = (id, condition) => { assert(condition, id); report.checks.push(id); };
    productSchema = new sqlite.DatabaseSync(':memory:', { enableForeignKeyConstraints: true, enableDoubleQuotedStringLiterals: false, allowExtension: false, defensive: true });
    // The DDL explicitly delegates these header PRAGMAs and the enclosing
    // fresh-create transaction to its caller; no application rows are created.
    productSchema.exec('BEGIN IMMEDIATE; PRAGMA application_id=1398163249; PRAGMA user_version=1;');
    productSchema.exec(ddl);
    productSchema.exec('COMMIT');
    report.callerHeaderSetup = { applicationId: 1398163249, userVersion: 1, enclosingTransaction: 'BEGIN IMMEDIATE / COMMIT', source: 'selected DDL fresh-create caller contract' };
    ddlCheck('selected_DDL_executes', true);
    ddlCheck('selected_DDL_foreign_keys_enabled', productSchema.prepare('PRAGMA foreign_keys').get().foreign_keys === 1);
    ddlCheck('selected_DDL_foreign_key_check_clean', productSchema.prepare('PRAGMA foreign_key_check').all().length === 0);
    ddlCheck('selected_DDL_integrity_check_clean', productSchema.prepare('PRAGMA integrity_check').get().integrity_check === 'ok');
    report.applicationId = productSchema.prepare('PRAGMA application_id').get().application_id;
    report.userVersion = productSchema.prepare('PRAGMA user_version').get().user_version;
    ddlCheck('selected_DDL_application_id', report.applicationId === 0x53564731);
    ddlCheck('selected_DDL_user_version', report.userVersion === 1);
    const rows = productSchema.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type COLLATE BINARY,name COLLATE BINARY,tbl_name COLLATE BINARY,sql COLLATE BINARY").all();
    report.schemaCounts = Object.fromEntries(['table', 'index', 'trigger', 'view'].map(type => [type, rows.filter(row => row.type === type).length]));
    report.schemaShapeSha256 = createHash('sha256').update(JSON.stringify(rows.map(row => [row.type, row.name, row.tbl_name, row.sql]))).digest('hex');
    report.passedChecks = report.checks.length;
    report.applicationRowsInserted = 0;
    report.productDatabaseFilesCreated = 0;
    report.excludedClaims = ['application FK behavior with populated rows', 'domain/precommit authority', 'product engine', 'filesystem crash/recovery', 'Windows/macOS packaged execution'];
    result.productDdl = report;
    productSchema.close(); productSchema = undefined;
  }
  result.status = 'passed';
} catch (error) {
  result.status = 'failed';
  result.error = { name: error.name, code: error.code ?? null, message: error.message };
  process.exitCode = 1;
} finally {
  if (productSchema) productSchema.close();
  if (restored) restored.close();
  if (database) database.close();
  if (directory) await rm(directory, { recursive: true, force: true });
  result.probeTemporaryFilesRemoved = true;
  result.passedChecks = result.checks.length;
  result.totalPassedChecks = result.passedChecks + (result.productDdl?.passedChecks ?? 0);
  result.excludedClaims = ['Electron utilityProcess bootstrap', 'Windows/macOS packaged application', 'product storage runtime/recovery behavior', 'power-loss durability', 'renderer IPC', 'signed distribution'];
  process.stdout.write(JSON.stringify(result) + '\n');
}
