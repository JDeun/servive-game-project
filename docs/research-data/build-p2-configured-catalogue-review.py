#!/usr/bin/env python3
"""Materialize/check the U209 candidate layer over the immutable U208 review.

This validates research data only. It does not generate a world, run actions,
rebuild SQLite, apply overlays to original profiles, or approve configurations.
"""
import argparse
import collections
import copy
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'docs/research-data'
SELECTION = DATA / 'p2-selected-item-configuration-decisions-v0.1-2026-12-03.json'
OUTPUT = DATA / 'p2-catalogue-review-package-v0.2-2026-12-03.json'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def encode(value):
    return (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + '\n').encode()


def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()


def blob(data):
    return hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()


def at(value, pointer):
    if pointer == '':
        return value
    require(pointer.startswith('/'), 'bad pointer: ' + pointer)
    for token in pointer[1:].split('/'):
        token = token.replace('~1', '/').replace('~0', '~')
        value = value[int(token)] if isinstance(value, list) else value[token]
    return value


def walk(value, path=''):
    yield path, value
    if isinstance(value, dict):
        for k, v in value.items():
            yield from walk(v, path + '/' + k.replace('~', '~0').replace('/', '~1'))
    elif isinstance(value, list):
        for i, v in enumerate(value):
            yield from walk(v, path + '/' + str(i))


def typed(value):
    return value['kind'], value['id']


def build():
    selection_bytes = SELECTION.read_bytes()
    s = json.loads(selection_bytes)
    inputs = {}
    by_path = {}
    checks = []

    def passed(name, details):
        checks.append({'id': name, 'passed': True, 'details': details})

    for pin in s['sourcePins']:
        raw = (ROOT / pin['path']).read_bytes()
        require(blob(raw) == pin['gitBlobSha'], 'input blob changed: ' + pin['path'])
        require(hashlib.sha256(raw).hexdigest() == pin['sha256'] and len(raw) == pin['byteLength'], 'input bytes changed: ' + pin['path'])
        inputs[pin['sourceId']] = json.loads(raw)
        by_path[pin['path']] = pin['sourceId']
    passed('current_input_pins', {'files': len(inputs), 'checks': ['Git blob', 'SHA256', 'byte length'], 'existingSQLiteReopened': False})

    base = inputs['baseReview']
    canonical_refs = {typed(r['value']) for r in base['tables']['definitions']}
    require(len(canonical_refs) == 443, 'canonical inventory count')
    base_digest = {k: v for k, v in base.items() if k != 'integrity'}
    require(hashlib.sha256(canonical(base_digest)).hexdigest() == base['integrity']['contentSha256'], 'parent content digest mismatch')
    require(base['integrity']['passed'] == base['integrity']['total'] == 11, 'unexpected parent evidence')
    require(base['staticReconciliation']['unregisteredProposals'] == 16, 'parent proposal count')
    passed('parent_review_identity', {'definitions': 443, 'originalTables': 43, 'originalRows': 1605, 'originalDetailedFields': 393, 'historicalParentChecks': 11, 'newCanonicalDefinitions': 0})

    aliases = s['sourceAliases']
    pointer_visits = 0
    raw_value_comparisons = 0
    for path, value in walk(s):
        if not isinstance(value, dict) or 'jsonPointer' not in value:
            continue
        source_id = value.get('sourceId')
        source_id = aliases.get(source_id, source_id)
        if 'path' in value:
            path_id = by_path.get(value['path'])
            require(path_id is not None, 'source path not pinned at ' + path)
            require(source_id is None or source_id == path_id, 'source alias/path conflict at ' + path)
            source_id = path_id
        require(source_id in inputs, 'unknown pointer source at ' + path + ': ' + str(source_id))
        original = at(inputs[source_id], value['jsonPointer'])
        pointer_visits += 1
        if 'sourceValue' in value:
            require(original == value['sourceValue'], 'raw source snapshot differs at ' + path)
            raw_value_comparisons += 1
    energy_raw_comparisons = 0
    for configuration in s['energyConfigurations']:
        for row in configuration['sourceValues']:
            locator = row['source']
            original = at(inputs[by_path[locator['path']]], locator['jsonPointer'])
            require(original == row['value'], 'energy raw source value changed: ' + configuration['id'] + '/' + row['field'])
            energy_raw_comparisons += 1
    require(energy_raw_comparisons == 34, 'energy raw snapshot count')
    passed('source_locators_and_raw_snapshots', {'pointerVisits': pointer_visits, 'exactRawSnapshotComparisons': raw_value_comparisons, 'additionalEnergyRawValueComparisons': energy_raw_comparisons})

    configuration_lists = ['representationConfigurations', 'energyConfigurations', 'taskParticipantConfigurations']
    configurations = [c for k in configuration_lists for c in s[k]]
    configuration_ids = {c['id'] for c in configurations}
    require(len(configurations) == len(configuration_ids) == 18, 'configuration identity mismatch')
    require(len({typed(c['definitionRef']) for c in configurations}) == 18, 'configured definition count')
    require({x['configurationRef'] for x in s['configurationIndex']} == configuration_ids, 'configuration index mismatch')
    for c in configurations:
        require(typed(c['definitionRef']) in canonical_refs, 'unregistered configuration target')
        require(c['configurationVersion'] == '0.1', 'missing candidate configuration version')
    typed_visits = 0
    canonical_kinds = {kind for kind, _ in canonical_refs}
    typed_reference_fields = {'definitionRef', 'definition', 'familyRef', 'targetRef', 'facilityRef', 'mainZoneCandidateRef'}
    for path, value in walk(s):
        if isinstance(value, dict) and isinstance(value.get('kind'), str) and isinstance(value.get('id'), str):
            # A research relation also has kind/id; it is not a DefinitionRef.
            if value['kind'] in canonical_kinds or path.rsplit('/', 1)[-1] in typed_reference_fields:
                require(typed(value) in canonical_refs, 'unknown typed ref at ' + path)
                typed_visits += 1
    registry_names = configuration_lists + ['optionalCompositionCandidates', 'representationFieldDecisions', 'energyEndpoints', 'energyCompatibilityRelations', 'energySupplyPaths', 'taskConfigurations', 'taskCompatibilityRelations', 'selectionDecisions']
    registry = {}
    for key in registry_names:
        for row in s[key]:
            require(row['id'] not in registry, 'duplicate research helper: ' + row['id'])
            registry[row['id']] = key
    reference_fields = {'configurationRef', 'configurationRefs', 'fromConfigurationRef', 'toConfigurationRef', 'taskConfigurationRef', 'requiredSourceConfigurationRef', 'selectedCompatibilityRelationRef', 'fromEndpointRef', 'toEndpointRef', 'consumerEndpointRef', 'externalOperationEndpointRef', 'sourceEndpointRef', 'viaEndpointRefs', 'relationRefs', 'optionalConfigurationRef'}
    helper_visits = 0
    for path, value in walk(s):
        if not isinstance(value, dict):
            continue
        for key in reference_fields & value.keys():
            refs = value[key] if isinstance(value[key], list) else [value[key]]
            for ref in refs:
                if ref is None:
                    continue
                require(isinstance(ref, str) and ref in registry, 'unknown helper at ' + path + '/' + key + ': ' + str(ref))
                helper_visits += 1
    passed('typed_and_scoped_configuration_references', {'typedVisits': typed_visits, 'helperVisits': helper_visits, 'configurationRecords': 18, 'uniqueConfiguredDefinitions': 18, 'helperRecords': len(registry)})

    source_profiles = {x['definition']['id']: x for x in inputs['items']['profiles']}
    for c in s['representationConfigurations']:
        require(c['quantityModel']['bodyUnit'] == 'asset_count', 'representation body unit')
    for c in s['energyConfigurations']:
        require(c['selected']['countUnit'] == 'asset_count', 'energy body unit')
        for source_name, selected_name in [('massG', 'massG'), ('grid', 'grid'), ('capacityUnits', 'capacityUnits'), ('resourceType', 'resourceTypeRef')]:
            if selected_name in c['selected'] and source_name in source_profiles[c['definitionRef']['id']]['draft']:
                require(c['selected'][selected_name] == source_profiles[c['definitionRef']['id']]['draft'][source_name], 'inherited selected value changed: ' + c['id'] + '/' + selected_name)
    for c in s['taskParticipantConfigurations']:
        require(c['quantityModel']['bodyCountUnit'] == 'asset_count', 'participant body unit')
        require(c['sourcePhysicalDraft'] == source_profiles[c['definitionRef']['id']]['draft'], 'participant raw physical snapshot changed')
    can = next(c for c in s['taskParticipantConfigurations'] if c['definitionRef']['id'] == 'ready-food.can')
    can_source = source_profiles['ready-food.can']['draft']
    require(can['selectedMassSemantics']['bodyMassG'] == can_source['packagingMassG'] and can['selectedMassSemantics']['nominalContentG'] == can_source['nominalContentG'] and can['selectedMassSemantics']['nominalPackedMassG'] == can_source['massG'], 'can package/content mass mapping')
    rep = {c['definitionRef']['id']: c for c in s['representationConfigurations']}
    require(rep['maintenance.sewing']['representationCandidate'] == 'indivisible_aggregate', 'sewing representation')
    require(rep['bedding.tent']['representationCandidate'] == 'indivisible_aggregate', 'tent representation')
    require(source_profiles['maintenance.sewing']['draft']['unit'] == 'explicit_assembly', 'source sewing value rewritten')
    require(len(s['representationFieldDecisions']) == 54, 'representation field count')
    for f in s['representationFieldDecisions']:
        require(f['approved'] is False and f['epistemic'] == 'H', 'field candidate adopted')
        parent = next(c for c in s['representationConfigurations'] if c['id'] == f['configurationRef'])
        require(any({k: v for k, v in f.items() if k not in {'id', 'configurationRef', 'definitionRef'}} == x for x in parent['fields']), 'field index not exact')
    optional = s['optionalCompositionCandidates'][0]
    require(optional['genericDefault'] is False and optional['totalMassG'] is None and optional['shellMassG'] is None, 'kit default/total invented')
    subtotal = sum(source_profiles[c['definitionRef']['id']]['draft']['massG'] * c['count'] for c in optional['components'])
    require(subtotal == optional['childNominalMassSubtotal']['value'] == 130, 'kit candidate subtotal')
    require(all(c['count'] == 1 for c in optional['components']) and optional['actualChildIds'] is None, 'kit actual identity/count invented')
    water = source_profiles['bottled-water.500ml']['draft']
    require(water['emptyMassG'] == 20 and water['totalPackedMassG'] == 520, 'water raw values changed')
    require(source_profiles['water-container.bottle']['draft']['nominalContentMl'] == 0, 'nominal empty reference changed')
    passed('representation_quantity_and_composition', {'scopedFieldDecisions': 54, 'bodyCountUnit': 'asset_count', 'optionalKitChildSubtotalG': 130, 'kitTotalAndShellStillNull': True, 'sourceRepresentationsAndReferenceFillsPreserved': True})

    energy = {c['id']: c for c in s['energyConfigurations']}
    endpoints = {e['id']: e for e in s['energyEndpoints']}
    resources = {r['value']['id']: r['value'] for r in base['tables']['resourceTypes']}
    ports = {r['value']['id']: r['value'] for r in base['tables']['portGroups']}
    for endpoint in endpoints.values():
        require(endpoint['configurationRef'] in energy, 'energy endpoint owner')
        require(endpoint['resourceTypeRef'] in resources and endpoint['portGroupRef'] in ports, 'energy type/port')
        require(endpoint['unit'] == resources[endpoint['resourceTypeRef']]['unit'], 'energy unit')
        require(ports[endpoint['portGroupRef']]['resourceType'] == endpoint['resourceTypeRef'], 'port resource mismatch')
    for relation in s['energyCompatibilityRelations']:
        left, right = endpoints[relation['fromEndpointRef']], endpoints[relation['toEndpointRef']]
        require(left['unit'] == right['unit'] == relation['unit'], 'relation unit')
        require(left['resourceTypeRef'] == right['resourceTypeRef'] == relation['resourceTypeRef'], 'relation resource')
    attachment = next(x for x in s['energyCompatibilityRelations'] if x['kind'] == 'replaceable_source_asset_attachment')
    require(attachment['energyTransferOnAttach'] is False and attachment['sourceCount'] == 1, 'attachment copies resource')
    flashlight = energy['U209-energy-config.one-a-cell-flashlight']['selected']
    require(flashlight['deviceBodyMassG'] == 200 and flashlight['comparisonLoadedMassG'] == 200 + 30, 'flashlight H mass calculation')
    require(flashlight['massSelectionKind'].startswith('new_H_basis_selection'), 'flashlight basis falsely inherited')
    cable = energy['U209-energy-config.portable-same-resource-cable']['selected']
    require(cable['sourceCapability'] is False and cable['conversionSupported'] is False and cable['storedCapacityUnits'] is None, 'cable invents resource')
    bridge = cable['internalBridge']
    require(endpoints[bridge['fromEndpointRef']]['configurationRef'] == endpoints[bridge['toEndpointRef']]['configurationRef'] == 'U209-energy-config.portable-same-resource-cable', 'cable bridge owner')
    path = s['energySupplyPaths'][0]
    relation_by_id = {r['id']: r for r in s['energyCompatibilityRelations']}
    first, last = [relation_by_id[r] for r in path['relationRefs']]
    require(first['fromEndpointRef'] == path['sourceEndpointRef'] and first['toEndpointRef'] == bridge['fromEndpointRef'], 'path inlet')
    require(last['fromEndpointRef'] == bridge['toEndpointRef'] and last['toEndpointRef'] == path['consumerEndpointRef'], 'path outlet')
    phone = energy['U209-energy-config.portable-external-operation-phone']['selected']
    require(phone['localEnergyStore']['externalEnergyCreditAllowed'] is False and phone['localEnergyStore']['balance'] is None, 'phone charge invented')
    require(energy['U209-energy-config.charger-deferred']['selected']['selectedConversionRelationRef'] is None, 'charger conversion invented')
    passed('energy_path_and_single_source_semantics', {'configurations': 7, 'endpoints': 7, 'externalRelations': 3, 'internalCableBridges': 1, 'portableOperationPaths': 1, 'phoneChargingSelected': False, 'numericRatesAssigned': 0})

    original_bindings = inputs['tasks']['fieldBindings']
    binding_map = {(b['definitionRef']['id'], b['field']): b for b in original_bindings}
    require(len(s['taskBindingDispositions']) == 16, 'field count')
    task_map = {t['id']: t for t in s['taskConfigurations']}
    require({t['sourceTaskRef'] for t in task_map.values()} == {'U207-T01', 'U207-T07'}, 'task scope expanded')
    selected_edges = 0
    edges = 0
    for b in s['taskBindingDispositions']:
        original = binding_map[b['definitionRef']['id'], b['field']]
        require(b['sourceTaskRefsPreserved'] == original['proposal']['taskRefs'], 'original refs changed')
        require(b['originalFieldValuePreserved'] is None and b['fieldResolved'] is False, 'original field closed')
        require([e['taskRef'] for e in b['edges']] == b['sourceTaskRefsPreserved'], 'edge projection changed')
        for edge in b['edges']:
            edges += 1
            if edge['configurationRef'] is not None:
                selected_edges += 1
                cfg = task_map[edge['configurationRef']]
                require(cfg['sourceTaskRef'] == edge['taskRef'], 'selected task source mismatch')
                require(cfg['selectedCompatibilityRelationRef'] == edge['compatibilityRelationRef'], 'selected task relation mismatch')
    require(edges == 21 and selected_edges == 2, 'task edge counts')
    durations = [v for t in inputs['tasks']['taskCards'] for v in t['durationParameters']['values'].values()]
    require(len(durations) == 36 and all(v is None for v in durations), 'duration assigned')
    for p in ['parts.common', 'parts.specific']:
        raw = source_profiles[p]['draft']
        require(raw['unit'] == 'one_authored_package_or_unit' and raw['massBasis'] == 'packed_lot_total' and raw['nominalAmount'] == 1, 'package→part conversion')
    passed('task_scope_units_and_original_edges', {'originalFields': 16, 'originalEdges': 21, 'selectedScopeCandidateEdges': 2, 'deferredEdges': 19, 'taskConfigurations': 2, 'participantConfigurations': 4, 'taskPairRelations': 2, 'sourceTimesStillNull': 36})

    for path, value in walk(s):
        if isinstance(value, dict):
            for key in ['approved', 'enabled', 'spawnEnabled', 'runtimeEnabled', 'runtimeImplemented']:
                require(value.get(key) is not True, 'unexpected activation at ' + path + '/' + key)
    require(s['policy']['actualWorldRecordsCreated'] == 0 and s['policy']['newCanonicalDefinitions'] == 0, 'world/canonical expansion')
    require(s['progress']['legacyCellsResolved'] == s['progress']['legacyRulesResolved'] == 0, 'legacy closure')
    passed('approval_world_and_legacy_boundary', {'approved': False, 'actualWorldRecords': 0, 'canonicalDefinitionsAdded': 0, 'legacyUnresolvedRules': 31, 'legacyUnresolvedTargetActionCells': 1119})

    package = copy.deepcopy(base)
    package.pop('integrity')
    package['schemaVersion'] = '0.2'
    package['researchId'] = 'U209'
    package['packageId'] = 'U209.catalogue-review.2026-12-03'
    package['basisCommit'] = s['basisCommit']
    package['status'] = 'materialized_review_with_versioned_configuration_candidates_not_approved'
    package['inheritedProjection'] = {
        'packageId': base['packageId'], 'basisCommit': base['basisCommit'],
        'sourceId': 'baseReview', 'verification': base['integrity'],
        'meaning': 'historical U208 checks retained; this run verifies its bytes and digest, not a new SQLite/engine execution',
    }
    known_pins = {p['sourceId']: p for p in package['sourcePins']}
    for pin in s['sourcePins']:
        if pin['sourceId'] in known_pins:
            require(pin['gitBlobSha'] == known_pins[pin['sourceId']]['gitBlobSha'], 'source alias rebound')
        else:
            package['sourcePins'].append(pin)
    package['sourcePins'].append({'sourceId': 'u209Selection', 'path': str(SELECTION.relative_to(ROOT)), 'gitBlobSha': blob(selection_bytes), 'sha256': hashlib.sha256(selection_bytes).hexdigest(), 'byteLength': len(selection_bytes), 'revisionScope': 'authored_same_delivery_not_present_at_parent_basis_commit'})
    package['selectionSchemaRef'] = {'sourceId': 'u209Selection', 'jsonPointer': '/schema'}
    package['selectedConfigurationReview'] = s
    cfg_by_definition = collections.defaultdict(list)
    for c in s['configurationIndex']:
        cfg_by_definition[typed(c['definitionRef'])].append(c['configurationRef'])
    binding_index = {(typed(b['definitionRef']), b['field']): index for index, b in enumerate(s['taskBindingDispositions'])}
    review_links = []
    for index, row in enumerate(base['selectedFieldReview']):
        configs = cfg_by_definition[typed(row['definitionRef'])]
        binding_index_value = binding_index.get((typed(row['definitionRef']), row['field']))
        if configs or binding_index_value is not None:
            review_links.append({'sourceCellId': row['cellId'], 'sourceFieldReviewIndex': index, 'configurationRefs': configs,
                'taskBindingDispositionPointer': None if binding_index_value is None else '/taskBindingDispositions/' + str(binding_index_value),
                'meaning': 'index to candidate review, not an applied field override or resolved source null'})
    package['configurationReviewIndex'] = review_links
    package['loadContract'] = {
        'script': 'docs/research-data/build-p2-configured-catalogue-review.py',
        'command': 'python docs/research-data/build-p2-configured-catalogue-review.py --check',
        'projection': 'immutable parent tables/contextContracts/selectedFieldReview plus exact U209 candidate selection and separate cross-index',
        'serialization': 'UTF-8 JSON, ensure_ascii=False, indent=2, trailing newline; no timestamps from current wall clock',
        'digest': 'SHA256 of sorted-key compact UTF-8 JSON without integrity; no NaN',
        'oldBuilder': 'build-p2-catalogue-review-package.py continues to reproduce v0.1 unchanged',
        'scope': 'static review reproduction; no SQLite rebuild/reopen, world generation, runtime or approval',
    }
    package['readiness']['selectedReviewScope'] = '443 identities and inherited full domain arrays;18 configuration records across18 definitions, plus1 optional aid-kit comparison;2 scoped task candidates'
    package['readiness']['configurationProgressRef'] = '/selectedConfigurationReview/progress'
    package['readiness']['staticProjection'] = 'immutable_source_projection_plus_checked_configuration_candidate_layer'
    package['readiness']['blockers'] = [
        {'id': 'B01', 'owner': 'DB-01/DB-03', 'required': 'explicit adoption of supported configuration subset, final version/unit/source-use scope and approval'},
        {'id': 'B02', 'owner': 'CAT-02/04', 'required': 'selected kit shell/fit/defaultBOM; tent footprint/rest; sewing finite-use policy; refrigerator capacities/power and remaining selected role values'},
        {'id': 'B03', 'owner': 'CAT-02/03/DB-02', 'required': 'energy operation modes/cost/time/loss plus actual-source contract; charger conversion and phone charging remainunselected; vehicle/facility residuals unchanged'},
        {'id': 'B04', 'owner': 'CAT-05', 'required': 'T01/T07 partial/completion/tool-condition/loss/time/effect policies before adoption; other19edges remaindeferred. T03 attachment, T06 individual part/package mapping and T12 materials require their own selected variants'},
        {'id': 'B05', 'owner': 'P2-B/C/F/G', 'required': 'actual selected source-use/geographic rights and combined release scope, not inferred from reference summaries'},
        {'id': 'B06', 'owner': 'DB-02', 'required': 'final typed runtime/authority/persistence contracts; P3 generation and P4/P5 execution later, no current actual-world fabrication'},
    ]
    require(package['tables'] == base['tables'] and package['contextContracts'] == base['contextContracts'] and package['selectedFieldReview'] == base['selectedFieldReview'], 'parent values overwritten')
    passed('immutable_parent_and_review_extension', {'originalTablesPreserved': 43, 'originalRowsPreserved': 1605, 'originalFieldReviewRowsPreserved': 393, 'newReviewIndexRows': len(review_links), 'newCandidateSelectionBytes': len(selection_bytes)})
    package['integrity'] = {
        'status': 'passed_bounded_candidate_data_validation', 'passed': len(checks), 'total': len(checks), 'checks': checks,
        'contentSha256': hashlib.sha256(canonical(package)).hexdigest(),
        'inputBlobsMatchedThisRevision': len(inputs), 'selectionGitBlobSha': blob(selection_bytes),
        'limits': 'Current static input/locator/identity/relationship/semantic comparisons and exact output reproduction. Prior SQLite check is historical inherited evidence. No gameplay execution, new SQLite inspection/build, native CI, physical measurements, current external research or human playtest.',
    }
    return package


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--output', type=Path, default=OUTPUT)
    args = parser.parse_args()
    package = build()
    raw = encode(package)
    if args.check:
        require(args.output.read_bytes() == raw, 'configured review package stale/modified')
        status = 'exact_bytes_reproduced'
    else:
        args.output.write_bytes(raw)
        status = 'configured_review_written'
    print(json.dumps({'status': status, 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(), 'checks': package['integrity']['passed'], 'progress': package['selectedConfigurationReview']['progress'], 'indexRows': len(package['configurationReviewIndex'])}, ensure_ascii=False))


if __name__ == '__main__':
    main()
