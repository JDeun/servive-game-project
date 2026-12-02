#!/usr/bin/env python3
"""Load U97's authored research records; never execute game actions.

The snapshots are supplied inputs. Checks compare their references, containment,
declared budgets and explicit assertions. They do not infer or simulate outcomes.
"""
import argparse
import collections
import hashlib
import json
import os
from pathlib import Path
import sqlite3
import tempfile

REGISTER = 'docs/research-data/action-unresolved-register-v0.1-2026-12-02.json'
CONTRACTS = 'docs/research-data/action-outcome-contracts-v0.1-2026-12-02.json'
OUTPUT = 'docs/research-data/action-outcome-research-v0.1-2026-12-02.sqlite'
REPORT = 'docs/research-data/action-outcome-review-2026-12-02.json'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def encode(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'))


def pointer(value, path):
    for part in path.lstrip('/').split('/') if path else []:
        part = part.replace('~1', '/').replace('~0', '~')
        value = value[int(part)] if isinstance(value, list) else value[part]
    return value


def subtree_mass(assets, root_id):
    selected = {root_id}
    while True:
        expanded = selected | {key for key, item in assets.items() if item['parent_id'] in selected}
        if expanded == selected:
            break
        selected = expanded
    masses = [assets[key]['intrinsic_mass_tokens'] for key in selected if assets[key]['physical']]
    require(all(isinstance(value, (int, float)) and value >= 0 for value in masses), 'missing authored mass')
    return sum(masses)


def validate(root, register, data):
    checks = []
    def checked(name, condition):
        require(condition, name)
        checks.append({'name': name, 'result': 'pass'})

    input_pins = [register['baseline']['database'], register['baseline']['coverage_json'], data['baseline_coverage_db'], data['predecessor_process_source']]
    pinned_hashes = {}
    for pin in input_pins:
        path = root / pin['path']
        require(sha(path) == pin['sha256'], f'baseline hash mismatch: {pin["path"]}')
        pinned_hashes[pin['path']] = pin['sha256']
    checked('baseline_content_pins', True)
    base_path = root / register['baseline']['database']['path']
    base = sqlite3.connect(f'{base_path.as_uri()}?mode=ro', uri=True)
    base.row_factory = sqlite3.Row
    definitions = {(row['kind'], row['definition_id']): row['name'] for row in base.execute('select * from definition_reference')}
    rows = [dict(row) for row in base.execute("select * from effective_decision_detail where status_id='unresolved'")]
    base.close()
    original_cells = {(row['target_kind'], row['target_id'], row['action_id'], row['rule_id']) for row in rows}
    original_rules = {row['rule_id']: row for row in rows}
    groups = {g['id']: g for g in register['primary_groups']}
    rules = {r['rule_id']: r for r in register['rules']}
    contract_map = {c['id']: c for c in data['contracts']}
    source_map = {s['id']: s for s in data['sources']}
    checked('base_revision_consistent', register['base_commit'] == data['base_commit'])
    checked('unresolved_rules_exact', len(rules) == len(register['rules']) == 31 and set(rules) == set(original_rules))
    extracted_cells = []
    for rule in rules.values():
        source = original_rules[rule['rule_id']]
        require(rule['source_status'] == rule['resulting_source_status'] == 'unresolved', 'status escalation')
        require(rule['action_id'] == source['action_id'], 'action mismatch')
        require(rule['source_reason'] == source['reason'], 'reason mismatch')
        require(rule['source_questions'] == json.loads(source['unresolved_json']), 'question mismatch')
        require(rule['primary_cause'] in groups, 'unknown cause')
        require(set(rule['secondary_causes']) <= set(groups), 'unknown secondary cause')
        require(set(rule['u97_contract_ids']) <= set(contract_map), 'unknown contract link')
        require(rule['u97_status'] in register['followup_status_definitions'], 'unknown followup status')
        require(rule['impact_count'] == len(rule['targets']), 'impact count mismatch')
        for target in rule['targets']:
            extracted_cells.append((target['target_kind'], target['target_id'], rule['action_id'], rule['rule_id']))
        kinds = dict(collections.Counter(t['target_kind'] for t in rule['targets']))
        require(kinds == rule['target_kind_counts'], 'target kind count mismatch')
    checked('unresolved_cells_exact_and_unique', len(extracted_cells) == len(set(extracted_cells)) == 1119 and set(extracted_cells) == original_cells)
    checked('original_rule_text_and_status_preserved', True)
    for group in groups.values():
        members = [rule for rule in rules.values() if rule['primary_cause'] == group['id']]
        unique_targets = {(t['target_kind'], t['target_id']) for rule in members for t in rule['targets']}
        require(len(members) == group['rule_count'], 'group rule count mismatch')
        require(sum(r['impact_count'] for r in members) == group['impact_count'], 'group cell count mismatch')
        require(len(unique_targets) == group['unique_target_count'], 'group unique target count mismatch')
    checked('cause_groups_cover_once', len(groups) == 6 and sum(g['impact_count'] for g in groups.values()) == 1119)

    scope = data['scope']
    checked('research_only_scope', scope['runtime_adoption'] is False and scope['source_decision_overrides'] == 0
            and scope['new_catalogue_definitions'] == 0 and scope['product_actions_executed'] == 0 and scope['participants'] == 0
            and register['boundaries']['existing_coverage_rewritten'] is False
            and register['boundaries']['runtime_adoption'] is False
            and register['boundaries']['resulting_unresolved_rule_count'] == 31
            and register['boundaries']['resulting_unresolved_cell_count'] == 1119)
    require(len(source_map) == len(data['sources']) == 4, 'duplicate/missing sources')
    for contract in contract_map.values():
        require(contract['epistemic'] == 'H' and contract['runtime_adoption'] is False, 'contract status mismatch')
        require(set(contract['source_ids']) <= set(source_map), 'unknown source')
        require(all(value is None for value in contract['cost_parameters'].values()), 'unscoped general parameters')
        require(set(contract['action_axes']) <= {'relocate', 'clear_space', 'release_recover', 'original_use', 'destroy_clear'}, 'unknown axis')
    checked('contract_sources_and_unmeasured_parameters', len(contract_map) == len(data['contracts']) == 7)

    used_definitions = {(t['target_kind'], t['target_id']) for r in rules.values() for t in r['targets']}
    bindings = []
    for binding in data['target_bindings']:
        typed = (binding['target']['kind'], binding['target']['id'])
        require(typed in definitions and binding['contract_id'] in contract_map, 'unknown binding')
        require(binding['binding_status'] == 'conditional_research_scope_only', 'binding escalation')
        bindings.append((binding['contract_id'], *typed))
        used_definitions.add(typed)
    checked('target_bindings_valid_and_unique', len(bindings) == len(set(bindings)))

    assertions = 0
    snapshots = 0
    cases = {case['id']: case for case in data['paper_cases']}
    require(len(cases) == len(data['paper_cases']) == 8, 'case count/identity mismatch')
    for case in cases.values():
        require(case['epistemic'] == 'P' and case['method'] == 'authored_snapshots_not_simulation', 'case attribution')
        require(set(case['contract_ids']) <= set(contract_map), 'case contract reference')
        by_id = {s['id']: s for s in case['snapshots']}
        require(len(by_id) == len(case['snapshots']), 'duplicate snapshot id')
        for chain in case.get('alternative_paths', [list(by_id)]):
            require(set(chain) <= set(by_id), 'unknown alternative snapshot')
            times = [by_id[s]['elapsed_ticks'] for s in chain]
            require(times == sorted(times), 'authored time reversal')
        for snap in case['snapshots']:
            snapshots += 1
            require(snap['elapsed_ticks'] >= 0, 'negative elapsed time')
            assets = snap['assets']
            for asset_id, item in assets.items():
                typed = (item['definition']['kind'], item['definition']['id'])
                require(typed in definitions, 'unknown snapshot definition')
                used_definitions.add(typed)
                if item['physical']:
                    require((item['parent_id'] is None) != (item['place_id'] is None), 'asset needs exactly one physical parent/place')
                    seen = {asset_id}
                    parent = item['parent_id']
                    while parent is not None:
                        require(parent in assets and assets[parent]['physical'] and parent not in seen, 'missing/cyclic/nonphysical parent')
                        seen.add(parent)
                        parent = assets[parent]['parent_id']
                else:
                    require(item['parent_id'] is None and item['place_id'] is None and item['relation'] == 'history_only', 'history object has physical position')
            for unit, budget in case.get('ledger_budgets', {}).items():
                allocations = snap['ledgers'][unit]
                require(all(isinstance(v, (int, float)) and v >= 0 for v in allocations.values()), 'invalid budget allocation')
                require(sum(allocations.values()) == budget, 'authored budget imbalance')
                if 'residue' in allocations:
                    residues = snap.get('residues', [])
                    require(sum(r['allocation'] for r in residues if r['unit_domain'] == unit) == allocations['residue'], 'residue ledger/location mismatch')
                    for residue in residues:
                        require(residue['source_id'] in assets and residue['place_id'], 'residue missing source/location')
                if 'usable' in allocations:
                    outputs = [i['state'].get('authored_quantity', 0) for i in assets.values()
                               if i['physical'] and i['state'].get('unit_domain') == unit]
                    require(sum(outputs) == allocations['usable'], 'usable output/ledger mismatch')
        for assertion in case['assertions']:
            kind = assertion['kind']
            if kind == 'equal':
                passed = pointer(case, assertion['pointer']) == assertion['expected']
            elif kind == 'same':
                values = [pointer(case, p) for p in assertion['pointers']]
                passed = all(v == values[0] for v in values)
            elif kind == 'subtree_mass':
                passed = subtree_mass(by_id[assertion['snapshot_id']]['assets'], assertion['root_id']) == assertion['expected']
            else:
                raise ValueError(f'unsupported static assertion: {kind}')
            require(passed, f'authored assertion failed: {case["id"]}: {assertion}')
            assertions += 1
        if 'abstract_counterexample' in case:
            abstract = case['abstract_counterexample']
            typed = (abstract['target']['kind'], abstract['target']['id'])
            require(typed in definitions and abstract['actual_component_id'] is None and abstract['created_assets'] == 0, 'abstract function materialized')
            used_definitions.add(typed)
    checked('snapshot_references_single_location_and_acyclic_containment', True)
    checked('authored_budgets_outputs_and_residue_locations', True)
    checked('authored_case_assertions', assertions == 38 and snapshots == 24)
    checked('authored_path_time_order', True)
    for alternate in cases['U97-P07']['cost_sensitivity']['authored_alternatives']:
        require(alternate['destruction_total'] == 2 + alternate['destruction_transport'], 'destruction cost arithmetic')
        require(alternate['salvage_total'] == 4 + alternate['salvage_transport'], 'salvage cost arithmetic')
    checked('comparison_time_sensitivity', True)
    predecessor = json.loads((root / data['predecessor_process_source']['path']).read_text())
    predecessor_ids = {p['id'] for p in predecessor['processProfiles']}
    for reference in cases['U97-P07']['reused_process_refs']:
        require(reference['source_path'] == data['predecessor_process_source']['path'] and reference['process_id'] in predecessor_ids, 'predecessor process reference')
    checked('existing_salvage_process_reference', True)
    return checks, pinned_hashes, definitions, used_definitions, {'rules':31,'unresolved_cells':1119,'contracts':7,
       'target_bindings':len(bindings),'paper_cases':8,'authored_snapshots':snapshots,'explicit_static_assertions':assertions}


SCHEMA = '''
PRAGMA foreign_keys=ON;
CREATE TABLE research_document(id TEXT PRIMARY KEY, body_json TEXT NOT NULL);
CREATE TABLE evidence_source(id TEXT PRIMARY KEY,url TEXT NOT NULL,epistemic TEXT NOT NULL,body_json TEXT NOT NULL);
CREATE TABLE cause(id TEXT PRIMARY KEY,label TEXT NOT NULL,body_json TEXT NOT NULL);
CREATE TABLE definition_reference(kind TEXT NOT NULL,id TEXT NOT NULL,name TEXT NOT NULL,PRIMARY KEY(kind,id));
CREATE TABLE unresolved_rule(id TEXT PRIMARY KEY,action_id TEXT NOT NULL,cause_id TEXT NOT NULL REFERENCES cause(id),source_status TEXT NOT NULL CHECK(source_status='unresolved'),followup_status TEXT NOT NULL,body_json TEXT NOT NULL);
CREATE TABLE affected_cell(target_kind TEXT NOT NULL,target_id TEXT NOT NULL,action_id TEXT NOT NULL,rule_id TEXT NOT NULL REFERENCES unresolved_rule(id),PRIMARY KEY(target_kind,target_id,action_id),FOREIGN KEY(target_kind,target_id) REFERENCES definition_reference(kind,id));
CREATE TABLE action_contract(id TEXT PRIMARY KEY,title TEXT NOT NULL,body_json TEXT NOT NULL);
CREATE TABLE rule_contract_link(rule_id TEXT NOT NULL REFERENCES unresolved_rule(id),contract_id TEXT NOT NULL REFERENCES action_contract(id),PRIMARY KEY(rule_id,contract_id));
CREATE TABLE target_binding(contract_id TEXT NOT NULL REFERENCES action_contract(id),target_kind TEXT NOT NULL,target_id TEXT NOT NULL,body_json TEXT NOT NULL,PRIMARY KEY(contract_id,target_kind,target_id),FOREIGN KEY(target_kind,target_id) REFERENCES definition_reference(kind,id));
CREATE TABLE paper_case(id TEXT PRIMARY KEY,title TEXT NOT NULL,body_json TEXT NOT NULL);
CREATE TABLE case_snapshot(case_id TEXT NOT NULL REFERENCES paper_case(id),id TEXT NOT NULL,elapsed_ticks REAL NOT NULL,body_json TEXT NOT NULL,PRIMARY KEY(case_id,id));
CREATE TABLE case_assertion(case_id TEXT NOT NULL REFERENCES paper_case(id),ordinal INTEGER NOT NULL,kind TEXT NOT NULL,body_json TEXT NOT NULL,PRIMARY KEY(case_id,ordinal));
CREATE VIEW unresolved_followup AS SELECT r.id AS rule_id,r.action_id,c.label AS cause,r.source_status,r.followup_status,
 (SELECT count(*) FROM affected_cell a WHERE a.rule_id=r.id) AS affected_cells,
 (SELECT group_concat(l.contract_id,',') FROM rule_contract_link l WHERE l.rule_id=r.id) AS authored_contract_links
 FROM unresolved_rule r JOIN cause c ON c.id=r.cause_id;
'''


def build(root, force):
    register = json.loads((root / REGISTER).read_text())
    data = json.loads((root / CONTRACTS).read_text())
    checks, pins, definitions, used, counts = validate(root, register, data)
    output, report = root / OUTPUT, root / REPORT
    require(force or (not output.exists() and not report.exists()), 'output exists; use --force for this U97 supplement')
    for path in pins:
        require(sha(root / path) == pins[path], 'baseline changed during validation')
    temporary = tempfile.NamedTemporaryFile(prefix='u97-', suffix='.sqlite', dir=output.parent, delete=False)
    temporary.close()
    temp_path = Path(temporary.name)
    try:
        connection = sqlite3.connect(temp_path)
        connection.executescript(SCHEMA)
        with connection:
            connection.executemany('insert into research_document values(?,?)', [('register',encode(register)),('contracts',encode(data))])
            connection.executemany('insert into evidence_source values(?,?,?,?)', [(s['id'],s['url'],s['epistemic'],encode(s)) for s in data['sources']])
            connection.executemany('insert into cause values(?,?,?)',[(g['id'],g['label'],encode(g)) for g in register['primary_groups']])
            connection.executemany('insert into definition_reference values(?,?,?)',[(k,i,definitions[(k,i)]) for k,i in sorted(used)])
            for r in register['rules']:
                connection.execute('insert into unresolved_rule values(?,?,?,?,?,?)',(r['rule_id'],r['action_id'],r['primary_cause'],r['source_status'],r['u97_status'],encode(r)))
                connection.executemany('insert into affected_cell values(?,?,?,?)',[(t['target_kind'],t['target_id'],r['action_id'],r['rule_id']) for t in r['targets']])
            connection.executemany('insert into action_contract values(?,?,?)',[(c['id'],c['title'],encode(c)) for c in data['contracts']])
            connection.executemany('insert into rule_contract_link values(?,?)',[(r['rule_id'],c) for r in register['rules'] for c in r['u97_contract_ids']])
            connection.executemany('insert into target_binding values(?,?,?,?)',[(b['contract_id'],b['target']['kind'],b['target']['id'],encode(b)) for b in data['target_bindings']])
            for case in data['paper_cases']:
                connection.execute('insert into paper_case values(?,?,?)',(case['id'],case['title'],encode(case)))
                connection.executemany('insert into case_snapshot values(?,?,?,?)',[(case['id'],s['id'],s['elapsed_ticks'],encode(s)) for s in case['snapshots']])
                connection.executemany('insert into case_assertion values(?,?,?,?)',[(case['id'],i,a['kind'],encode(a)) for i,a in enumerate(case['assertions'],1)])
        integrity = connection.execute('pragma integrity_check').fetchone()[0]
        fk_errors = connection.execute('pragma foreign_key_check').fetchall()
        require(integrity == 'ok' and not fk_errors, 'SQLite integrity/foreign key failure')
        tables = [row[0] for row in connection.execute("select name from sqlite_master where type='table' order by name")]
        table_counts = {name:connection.execute(f'SELECT count(*) FROM "{name}"').fetchone()[0] for name in tables}
        require(connection.execute('select sum(affected_cells) from unresolved_followup').fetchone()[0] == 1119, 'view count mismatch')
        connection.close()
        checks.append({'name':'sqlite_integrity_and_foreign_keys','result':'pass'})
        checks.append({'name':'sqlite_unresolved_view_count','result':'pass'})
        for path, digest in pins.items():
            require(sha(root / path) == digest, 'baseline modified during build')
        checks.append({'name':'pinned_baseline_files_preserved','result':'pass'})
        input_hashes = {path:sha(root / path) for path in [REGISTER, CONTRACTS]}
        record = {'research_id':'U97','authored_date':'2026-12-02','base_commit':data['base_commit'],
          'method':'static authored-data audit and SQLite import; no state-transition engine',
          'counts':counts,'cause_groups':register['primary_groups'],'checks':checks,'check_count':len(checks),
          'database':{'path':OUTPUT,'tables':table_counts,'views':1,'integrity':integrity,'foreign_key_errors':0,'sha256':sha(temp_path)},
          'inputs':input_hashes,'pinned_baseline_hashes':pins,'builder_sha256':sha(Path(__file__)),
          'limits':{'runtime_adoption':False,'game_actions_executed':0,'state_transition_tests':0,'save_roundtrips':0,'concurrency_tests':0,'human_observations':0,
                    'source_unresolved_rules':31,'source_unresolved_cells':1119,'source_status_overrides':0,'new_catalogue_definitions':0,
                    'interpretation':'38 comparisons check authored snapshots, not observed play or an implementation. Grouping and narrow contracts do not resolve the full source rules.'}}
        os.replace(temp_path, output)
        report.write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
        return record
    finally:
        if temp_path.exists():
            temp_path.unlink()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo-root', type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument('--force', action='store_true')
    args = parser.parse_args()
    try:
        result = build(args.repo_root.resolve(), args.force)
    except (ValueError, KeyError, sqlite3.Error, OSError) as error:
        parser.exit(2, f'research input rejected: {error}\n')
    print(json.dumps({'result':'pass','checks':result['check_count'],'counts':result['counts'],'output':OUTPUT},ensure_ascii=False))


if __name__ == '__main__':
    main()
