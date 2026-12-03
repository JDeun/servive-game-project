#!/usr/bin/env python3
"""Build/check the U208 static review projection from pinned repository bytes.

No network, gameplay execution, database rebuild, migration, or approval.
Run from any directory: python docs/research-data/build-p2-catalogue-review-package.py --check
"""
import argparse
import collections
import hashlib
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'docs/research-data'
DICTIONARY = DATA / 'p2-logical-field-dictionary-draft-v0.1-2026-12-03.json'
OUTPUT = DATA / 'p2-catalogue-review-package-v0.1-2026-12-03.json'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False).encode('utf-8')


def encode(value):
    return (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + '\n').encode('utf-8')


def pointer(value, path):
    if not path:
        return value
    require(path.startswith('/'), 'invalid JSON pointer: ' + path)
    for token in path[1:].split('/'):
        token = token.replace('~1', '/').replace('~0', '~')
        value = value[int(token)] if isinstance(value, list) else value[token]
    return value


def dotted(value, path):
    for part in path.split('.'):
        value = value[part]
    return value


def typed(value):
    return value['kind'], value['id']


def escape(value):
    return str(value).replace('~', '~0').replace('/', '~1')


def walk(value, path=''):
    yield path, value
    if isinstance(value, dict):
        for key, item in value.items():
            yield from walk(item, path + '/' + escape(key))
    elif isinstance(value, list):
        for index, item in enumerate(value):
            yield from walk(item, path + '/' + str(index))


def build():
    dictionary_bytes = DICTIONARY.read_bytes()
    d = json.loads(dictionary_bytes)
    sources = {}
    checks = []

    def passed(name, details):
        checks.append({'id': name, 'passed': True, 'details': details})

    for pin in d['sourcePins']:
        b = (ROOT / pin['path']).read_bytes()
        blob = hashlib.sha1(b'blob ' + str(len(b)).encode() + b'\0' + b).hexdigest()
        require(blob == pin['gitBlobSha'], 'Git blob mismatch: ' + pin['path'])
        require(hashlib.sha256(b).hexdigest() == pin['sha256'], 'SHA256 mismatch: ' + pin['path'])
        require(len(b) == pin['byteLength'], 'byte length mismatch: ' + pin['path'])
        if pin['format'] == 'json':
            sources[pin['sourceId']] = json.loads(b)
    passed('pinned_input_bytes', {'files': len(d['sourcePins']), 'gitBlobAndSHA256AndLengthMatched': True})

    definitions = sources['scope']['rows']
    canonical_refs = {typed(x) for x in definitions}
    coverage = sources['coverage']['definitionInventory']
    require(len(definitions) == len(canonical_refs) == 443, 'definition duplicate/count')
    require(canonical_refs == {typed(x) for x in coverage}, 'coverage/scope identity mismatch')
    require(collections.Counter(x['origin'] for x in coverage) == {'base': 440, 'u95': 3}, '440+3 mismatch')
    passed('canonical_inventory', {'typedDefinitions': 443, 'kinds': len({k for k, _ in canonical_refs}), 'base': 440, 'u95': 3})

    db_pin = next(x for x in d['sourcePins'] if x['sourceId'] == 'legacyDB')
    db_path = (ROOT / db_pin['path']).resolve()
    with sqlite3.connect(db_path.as_uri() + '?mode=ro', uri=True) as conn:
        conn.row_factory = sqlite3.Row
        tables_in_db = [r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")]
        integrity = [r[0] for r in conn.execute('PRAGMA integrity_check')]
        foreign_keys = [list(r) for r in conn.execute('PRAGMA foreign_key_check')]
        require(integrity == ['ok'] and not foreign_keys, 'existing SQLite integrity failure')
        db_refs = {(r['kind'], r['legacy_id']) for r in conn.execute('SELECT kind, legacy_id FROM definition')}
        require(db_refs == {typed(x) for x in coverage if x['origin'] == 'base'}, 'old SQLite typed identity mismatch')
        db_counts = {}
        for name in tables_in_db:
            quoted = '"' + name.replace('"', '""') + '"'
            db_counts[name] = conn.execute('SELECT count(*) FROM ' + quoted).fetchone()[0]
        evidence_rows = [dict(r) for r in conn.execute('SELECT * FROM evidence_source ORDER BY id')]
        discrepancies = [dict(r) for r in conn.execute('SELECT * FROM profile_discrepancy ORDER BY id')]
        rights_counts = dict(sorted(collections.Counter(r['rights_status'] for r in evidence_rows).items()))
        db_audit = {
            'sourceId': 'legacyDB', 'mode': 'read_only_existing_database_not_rebuilt',
            'integrityCheck': integrity, 'foreignKeyViolations': foreign_keys, 'tableCounts': db_counts,
            'rightsStatusCounts': rights_counts,
            'rightsCountScope': 'only21 legacyDB evidence_source rows, not combined package source rights coverage',
            'evidenceSourceRowsQuery': 'SELECT * FROM evidence_source ORDER BY id',
            'evidenceSourceRows': evidence_rows,
            'discrepancyRowsQuery': 'SELECT * FROM profile_discrepancy ORDER BY id',
            'discrepancyRows': discrepancies,
        }
    require(len(tables_in_db) == 20 and len(db_refs) == 440, 'old SQLite structure changed')
    passed('existing_sqlite_read_only', {'tables': 20, 'definitions': 440, 'integrity': 'ok', 'foreignKeyViolations': 0, 'rebuilt': False})

    tables = {}
    all_keys = set()
    for mapping in d['tableMappings']:
        rows = pointer(sources[mapping['sourceId']], mapping['jsonPointer'])
        require(isinstance(rows, list) and len(rows) == mapping['expectedRows'], 'mapped row count: ' + mapping['table'])
        out = []
        for index, value in enumerate(rows):
            key = mapping['namespace'] + '/' + '/'.join(escape(dotted(value, x)) for x in mapping['keyFields'])
            require(key not in all_keys, 'duplicate review key: ' + key)
            all_keys.add(key)
            out.append({'key': key, 'source': {'sourceId': mapping['sourceId'], 'jsonPointer': mapping['jsonPointer'] + '/' + str(index)}, 'value': value})
        tables[mapping['table']] = out
    context_contracts = {}
    for mapping in d['contextMappings']:
        context_contracts[mapping['name']] = {
            'source': {'sourceId': mapping['sourceId'], 'jsonPointer': mapping['jsonPointer']},
            'value': pointer(sources[mapping['sourceId']], mapping['jsonPointer']),
        }
    source_values = [r for rows in tables.values() for r in rows] + list(context_contracts.values())
    for r in source_values:
        require(r['value'] == pointer(sources[r['source']['sourceId']], r['source']['jsonPointer']), 'source projection changed')
    passed('exact_materialized_rows_and_contexts', {'tables': len(tables), 'rows': len(all_keys), 'contexts': len(context_contracts), 'uniqueKeys': True})

    proposals = {typed(x['proposalRef']) for x in sources['facilities']['fixtureProposals'] + sources['facilities']['portableSupplementReview']}
    require(proposals == {typed(x) for x in sources['items']['supplements']} and len(proposals) == 16, 'proposal16 mismatch')
    require(not (proposals & canonical_refs), 'proposal accidentally canonical')
    typed_count = 0
    for path, value in walk(tables):
        if isinstance(value, dict) and isinstance(value.get('kind'), str) and isinstance(value.get('id'), str):
            ref = typed(value)
            require(ref in canonical_refs or ref in proposals, 'unknown typed ref at ' + path + ': ' + repr(ref))
            typed_count += 1
    passed('typed_references_and_proposal_namespaces', {'typedReferencesVisited': typed_count, 'unregisteredProposals': 16, 'newCanonicalDefinitions': 0})

    ids = lambda name, field='id': {r['value'][field] for r in tables[name]}
    item_templates = ids('itemTemplates')
    resources = ids('resourceTypes')
    ports = ids('portGroups')
    task_ids = ids('taskCards')
    action_ids = ids('actionProfiles')
    service_ids = ids('serviceRequirements')
    representative_ids = ids('representativeConfigurations')
    fixture_ids = {p['id'] for p in (r['value']['proposalRef'] for r in tables['fixtureProposals'])}
    simple_refs = {
        'actionProfileRef': action_ids, 'actionProfileRefs': action_ids,
        'taskRefs': task_ids, 'taskCardRefs': task_ids, 'timeProfileRef': ids('timeProfiles'),
        'sourceServiceRequirementRef': service_ids, 'serviceRequirementRef': service_ids, 'serviceRequirementRefs': service_ids,
        'fixtureProposalRefs': fixture_ids, 'roleGroupRef': ids('itemRoleGroups'),
        'supplyBridgeRefs': ids('supplyBridges'), 'vehicleInterfaceRefs': ids('vehicleInterfaces'),
        'representativeConfigurationRefs': representative_ids,
    }
    candidate_count = 0
    for path, value in walk(tables):
        if not isinstance(value, dict):
            continue
        for field, valid in simple_refs.items():
            if field not in value or value[field] is None:
                continue
            refs = value[field] if isinstance(value[field], list) else [value[field]]
            for ref in refs:
                require(ref in valid, 'unknown candidate ref at ' + path + '/' + field + ': ' + str(ref))
                candidate_count += 1
    for row in sources['items']['profiles']:
        require(typed(row['definition']) in canonical_refs and row['templateId'] in item_templates, 'item profile refs')
        require(('item_family', row['familyId']) in canonical_refs, 'family ref')
    for row in sources['vehicles']['vehicleProfiles']:
        for kind, field in [('vehicle_variant', 'vehicleId'), ('vehicle_body', 'bodyId'), ('powertrain', 'propulsionId')]:
            require((kind, row[field]) in canonical_refs, 'vehicle typed ref: ' + row[field])
    for row in sources['itemFields']['resourceContract']['ports']:
        require(row['resourceType'] in resources, 'port resource ref')
    for row in sources['itemFields']['resourceContract']['endpointChoices']:
        require(row['port'] in ports and typed(row['definitionRef']) in canonical_refs, 'endpoint refs')
    require(len(resources) == len(ports) == 11, 'resource count; water is not an added energy type')
    passed('scoped_candidate_references', {'candidateReferencesVisited': candidate_count, 'resourceTypes': 11, 'ports': 11})

    tasks = sources['tasks']['taskCards']
    bindings = sources['tasks']['fieldBindings']
    durations = {key: value for task in tasks for key, value in task['durationParameters']['values'].items()}
    require(len(durations) == 36 and all(v is None for v in durations.values()), 'task times changed')
    edges = sum(len(x['proposal']['taskRefs']) for x in bindings)
    require(len(bindings) == 16 and edges == 21, 'task binding counts')
    for b in bindings:
        require(b['originalFieldValuePreserved'] is None, 'binding replaced original null')
        source = b['sourceFieldRef']
        require(source['path'] == next(p['path'] for p in d['sourcePins'] if p['sourceId'] == 'itemFields'), 'binding source file')
        require(b['sourceFieldMetadata'] == pointer(sources['itemFields'], source['jsonPointer']), 'binding source metadata mismatch')
    require(sum(r['sourceImpactCount'] for r in sources['tasks']['legacyReconciliation']) == 1119, 'legacy cell total')
    require(all(r['resultingSourceStatus'] == 'unresolved' and r['legacyMatrixCellsResolved'] == 0 for r in sources['tasks']['legacyReconciliation']), 'legacy status changed')
    passed('task_and_legacy_boundaries', {'taskCards': 12, 'fieldBindings': 16, 'taskEdges': edges, 'nullDurationParameters': 36, 'legacyRules': 31, 'unresolvedTargetActionCells': 1119})

    selected = {typed(p['definitionRef']) for t in tasks for p in t['canonicalParticipants']}
    task_participant_refs = set(selected)
    selected |= {('item_variant', x) for x in d['selectedFieldReview']['additionalItemIds']}
    profile_by_id = {typed(x['definition']): (i, x) for i, x in enumerate(sources['items']['profiles'])}
    template_by_id = {x['id']: x for x in sources['items']['templates']}
    decisions = {(x['itemId'], x['field']): x for x in sources['itemFields']['fieldCells']}
    overlays = collections.defaultdict(list)
    for i, x in enumerate(sources['itemFields']['overlays']):
        overlays[x['itemId'], x['field']].append({'source': {'sourceId': 'itemFields', 'jsonPointer': '/overlays/' + str(i)}, 'value': x})
    binding_map = {(b['definitionRef']['id'], b['field']): (i, b) for i, b in enumerate(bindings)}
    detailed = []
    disposition_states = {
        'candidate_value_written': 'candidate_overlay_pending_approval',
        'assembly_or_deployment_review': 'representation_review',
        'move_to_dynamic_contract': 'runtime_or_derived_not_static_fill',
        'still_unresolved_static': 'unresolved_static',
        'CAT05_action_binding': 'task_reference_only',
    }
    for ref in sorted(selected):
        index, profile = profile_by_id[ref]
        draft = profile['draft']
        fields = set(template_by_id[profile['templateId']]['requiredFieldKeys']) | set(draft or {})
        for field in sorted(fields):
            present = isinstance(draft, dict) and field in draft
            value = draft[field] if present else None
            presence = 'absent' if not present else ('explicit_null' if value is None else 'present_candidate')
            decision = decisions.get((ref[1], field))
            state = disposition_states[decision['disposition']] if decision else ('source_candidate_pending_approval' if presence == 'present_candidate' else 'unresolved_not_in_prior_core_gap_audit')
            if ref[1] == 'maintenance.sewing' and field == 'unit':
                state = 'representation_conflict_requires_selected_revision'
            binding = binding_map.get((ref[1], field))
            detailed.append({
                'cellId': ref[0] + '/' + ref[1] + ':' + field,
                'definitionRef': {'kind': ref[0], 'id': ref[1]}, 'templateId': profile['templateId'], 'field': field,
                'sourcePresence': presence, 'sourceValue': value,
                'source': {'sourceId': 'items', 'jsonPointer': '/profiles/' + str(index) + '/draft' + ('/' + escape(field) if present else '')},
                'ownershipDecision': decision, 'candidateOverlays': overlays.get((ref[1], field), []),
                'taskBinding': None if binding is None else {'source': {'sourceId': 'tasks', 'jsonPointer': '/fieldBindings/' + str(binding[0])}, 'value': binding[1]},
                'reviewState': state,
            })
    require(len(task_participant_refs) == 30 and len(selected) == 38, 'detailed review selection changed')
    require(len({r['cellId'] for r in detailed}) == len(detailed), 'duplicate detailed field')
    for r in detailed:
        source_value = pointer(sources['items'], r['source']['jsonPointer'])
        if r['sourcePresence'] == 'absent':
            require(source_value is None or r['field'] not in source_value, 'absent source key mismatch')
        else:
            require(source_value == r['sourceValue'], 'field source changed')
    passed('detailed_field_presence_and_ownership', {'items': len(selected), 'taskParticipantItems': 30, 'extraBoundaryItems': 8, 'fields': len(detailed), 'sourcePresenceCounts': dict(sorted(collections.Counter(r['sourcePresence'] for r in detailed).items()))})

    moved = [r for r in sources['itemFields']['fieldCells'] if r['disposition'] == 'move_to_dynamic_contract']
    require(len(moved) == 11 and collections.Counter(r['field'] for r in moved) == {'contentsRef': 5, 'originRef': 4, 'computedMass': 2}, 'dynamic ownership mismatch')
    water = profile_by_id[('item_variant', 'bottled-water.500ml')][1]['draft']
    require(water['massG'] == water['emptyMassG'] == 20 and water['totalPackedMassG'] == 520, 'water source values changed')
    battery = profile_by_id[('item_variant', 'battery.a')][1]['draft']
    require(battery['chargeable'] is None and battery['portGroup'] is None, 'battery source null changed')
    require(overlays['battery.a', 'chargeable'][0]['value']['value'] is False, 'battery source-only candidate lost')
    require(overlays['battery.a', 'portGroup'][0]['value']['value'] == 'port.A', 'battery port candidate lost')
    require(all(r['distributionLimitAsAutomaticActionGate'] is False for r in sources['tasks']['facilityRoutes']), 'profile-wide limit changed into item action gate')
    passed('domain_semantic_preservation', {'runtimeMovedFields': 11, 'waterMassBasisSeparated': True, 'batteryNullAndFalseCandidateSeparated': True, 'facilityProfileLimitNotAutomaticGate': True, 'sewingRepresentationConflictPreserved': True})

    approved_fields = {'approved', 'approval', 'enabled', 'spawnEnabled', 'runtimeEnabled', 'adopted'}
    for path, value in walk(tables):
        if isinstance(value, dict):
            for key in approved_fields:
                require(value.get(key) is not True, 'unexpected enabled/approved source at ' + path + '/' + key)
    require(len(sources['world']['components']) == 14, 'U138 component count')
    runtime_names = {x['name'] for x in d['logicalObjects'] if x['layer'] == 'runtime_or_binding'}
    require(runtime_names == {x['name'] for x in sources['world']['components']}, 'runtime dictionary owner coverage')
    passed('adoption_and_dynamic_boundary', {'inheritedRuntimeOwners': 14, 'logicalObjects': len(d['logicalObjects']), 'logicalFields': sum(len(x['fields']) for x in d['logicalObjects']), 'actualWorldRecords': 0, 'runtimeAdoption': False})

    participant_edges = collections.Counter(p['participationRole'] for t in tasks for p in t['canonicalParticipants'])
    sources21 = sum(len(sources[s]['sources']) for s in ['items', 'vehicles', 'facilities'])
    facts43 = sum(len(c['facts']) for c in sources['vehicles']['representativeConfigurations'])
    require(sources21 == 21 and facts43 == 43, 'new source/configuration claim counts')
    passed('evidence_and_selection_scope', {'newerSourceSummaryRows': 21, 'legacySourceRows': 21, 'vehiclePublishedClaims': 43, 'participantEdges': sum(participant_edges.values()), 'participantRoles': dict(sorted(participant_edges.items()))})

    package = {
        'schemaVersion': '0.1', 'researchId': 'U208', 'packageId': 'U208.catalogue-review.2026-12-03',
        'date': '2026-12-03', 'timezone': 'Asia/Seoul', 'basisCommit': d['basisCommit'],
        'status': 'materialized_static_review_candidate_not_approved_catalogue_or_runtime',
        'dictionaryPath': str(DICTIONARY.relative_to(ROOT)), 'dictionarySha256': hashlib.sha256(dictionary_bytes).hexdigest(),
        'sourcePins': d['sourcePins'],
        'loadContract': {
            'script': 'docs/research-data/build-p2-catalogue-review-package.py',
            'command': 'python docs/research-data/build-p2-catalogue-review-package.py --check',
            'inputPolicy': 'verify all18 input Git blob/SHA256/length pins, fail on missing or changed source',
            'projection': 'exact source rows and policy values; no candidate overlay application, unit conversion, null fill or registration',
            'serialization': 'UTF-8 JSON, ensure_ascii=False, indent=2, trailing newline; mapping/list order preserved',
            'digest': 'SHA256 of UTF-8 canonical JSON with sorted object keys, compact separators, no NaN, excluding integrity',
            'scope': 'reproduce this review JSON; existing SQLite read-only, no engine/build or new DB',
        },
        'tables': tables, 'contextContracts': context_contracts,
        'selectedFieldReview': detailed, 'legacyDatabaseAudit': db_audit,
        'staticReconciliation': {
            'oldDatabaseDefinitions': 440, 'catalogueDefinitions': 443,
            'supplementsAlreadyInCatalogue': [x for x in coverage if x['origin'] == 'u95'],
            'unregisteredProposals': 16, 'fixtureProposals': 10, 'portableProposals': 6,
            'unregisteredSourceIdentity': 'U20316 and U20610+6 are the same set, not32',
            'legacyItemFieldCells': 102, 'legacyTargetActionRules': 31, 'legacyTargetActionCells': 1119,
            'detailedReviewItems': 38, 'detailedReviewFields': len(detailed),
            'detailedFieldUniverse': 'all selected template required keys plus original draft keys; different from102 U204 gap cells and1119 legacy action decisions',
            'worldRecordState': 'not_materialized_unknown_world_not_empty', 'actualWorldRecords': 0,
            'ordinaryPurchasingEnabled': False, 'productImplementation': False, 'P3': 'blocked',
        },
        'readiness': {
            'staticProjection': 'checked_materialized_reproducible_candidate', 'freeze': 'blocked', 'explicitApproval': False,
            'selectedReviewScope': '443 identities; full latest selected domain arrays; detailed38 items',
            'notSelected': ['supported gameplay configuration set', 'physical database engine', 'production serialization/migration contract'],
            'blockers': [
                {'id': 'B01', 'owner': 'DB-01/DB-03', 'required': 'explicit selected gameplay scope, profile/version and approval; review selection does not enable assets'},
                {'id': 'B02', 'owner': 'CAT-02/DB-01', 'required': 'resolve representation conflicts including sewing unit/aggregate; selected BOM/mass/unit/state basis and explicit NA/unsupported decisions'},
                {'id': 'B03', 'owner': 'CAT-03/04', 'required': 'selected vehicle layouts/capacities/resource units and facility/fixture/service capacities, inputs and scoped compatibility'},
                {'id': 'B04', 'owner': 'CAT-05', 'required': 'for task variants actually selected for adoption: configuration, explicit alternatives/compatibility, quantities/units, durations and effect/failure/WIP policies; current review includes12 task cards and36 null times, and unselected tasks may be explicitly deferred'},
                {'id': 'B05', 'owner': 'P2-B/C/F/G', 'required': 'source reuse/rights scope for actually selected input; public metadata/reference summaries do not approve redistribution or world geography'},
                {'id': 'B06', 'owner': 'DB-02', 'required': 'finalize logical normalization, tagged references/units/authority/serialization contracts; no runtime implementation in this step'},
            ],
            'laterHandoff': 'P3 finite instance/lot/space/source manifest generation and P4/P5 execution/durability remain later; actual world records are not fabricated to close a static package gate',
            'P2FinalAudit': 'E last; A/B/C/D/F/G acceptance not claimed',
        },
    }
    package['integrity'] = {
        'status': 'passed_bounded_static_reproduction', 'checks': checks, 'passed': len(checks), 'total': len(checks),
        'tableRows': {name: len(rows) for name, rows in tables.items()},
        'totalMaterializedTableRows': len(all_keys), 'materializedContextContracts': len(context_contracts),
        'detailedFieldReviewRows': len(detailed), 'inputBlobsMatched': len(d['sourcePins']),
        'contentSha256': hashlib.sha256(canonical(package)).hexdigest(),
        'limits': 'Local pinned-byte and actual data comparisons plus old SQLite read-only queries. No SQLite rebuild, native CI, gameplay engine, physical measurement, current external-source acquisition or human playtest.',
    }
    return package


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='rebuild in memory and require exact existing output bytes')
    parser.add_argument('--output', type=Path, default=OUTPUT)
    args = parser.parse_args()
    package = build()
    data = encode(package)
    if args.check:
        require(args.output.read_bytes() == data, 'review package is stale or modified: ' + str(args.output))
        status = 'exact_bytes_reproduced'
    else:
        args.output.write_bytes(data)
        status = 'review_package_written'
    print(json.dumps({'status': status, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'tables': len(package['tables']), 'rows': package['integrity']['totalMaterializedTableRows'], 'detailedFields': package['integrity']['detailedFieldReviewRows'], 'checks': package['integrity']['passed'], 'freeze': package['readiness']['freeze']}, ensure_ascii=False))


if __name__ == '__main__':
    main()
