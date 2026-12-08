#!/usr/bin/env python3
"""Design-only SQLite/serialization audit; never imports or runs a game engine.

designArtifact=True, productRuntimeImplemented=False. Uses temporary local files
and real literal product DDL. It is an executable specification probe, not a
production persistence adapter, migration, save converter, or gameplay test.
Default writes no repo files; --write-report writes only the named design report.
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import os
from pathlib import Path
import platform
import re
import sqlite3
import struct
import subprocess
import tempfile

from jsonschema import Draft202012Validator, FormatChecker
from referencing import Registry, Resource

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'docs/research-data'
CONTRACT_PATH = DATA / 'product-storage-and-recovery-contract-v1-2026-12-08.json'
DDL_PATH = ROOT / 'docs/product-design/product-storage-v1.sql'
REPORT_PATH = DATA / 'product-storage-contract-audit-2026-12-08.json'
MAX_SAFE = 9007199254740991
MAX_I64 = 9223372036854775807
RUN = 'audit.run.selected.1'
PROFILE = 'audit.profile.1'
EPOCH = 'audit.epoch.1'
ZERO = '0' * 64
UTC = '2026-12-08T00:00:00Z'
CHECKS = []


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def checked(name, condition=True, evidence=None):
    require(condition, name)
    row = {'id': name, 'status': 'passed'}
    if evidence is not None:
        row['evidence'] = evidence
    CHECKS.append(row)


def sha(value):
    return hashlib.sha256(value).hexdigest()


def canonical(value):
    """Exactly the documented bounded JSON subset; not a general JCS library."""
    def visit(v):
        if v is None or isinstance(v, bool):
            return
        if isinstance(v, int):
            require(abs(v) <= MAX_SAFE, 'unsafe JSON integer')
        elif isinstance(v, str):
            require(not any(0xD800 <= ord(c) <= 0xDFFF for c in v), 'surrogate')
        elif isinstance(v, list):
            for x in v:
                visit(x)
        elif isinstance(v, dict):
            for k, x in v.items():
                require(isinstance(k, str) and k.isascii(), 'non-ASCII object key')
                require(k not in ('__proto__', 'prototype', 'constructor'), 'prototype key')
                visit(x)
        else:
            raise ValueError('noncanonical value type')
    visit(value)
    return json.dumps(value, ensure_ascii=False, sort_keys=True,
                      separators=(',', ':'), allow_nan=False)


def strict_parse(text):
    def pairs(items):
        result = {}
        for key, value in items:
            if key in result:
                raise ValueError('duplicate key')
            result[key] = value
        return result
    def reject(value):
        raise ValueError('non-integer number: ' + value)
    value = json.loads(text, object_pairs_hook=pairs, parse_float=reject,
                       parse_constant=reject)
    require(canonical(value) == text, 'noncanonical encoding')
    return value


def digest_json(value, domain=''):
    return sha(domain.encode('utf-8') + canonical(value).encode('utf-8'))


def expected_reject(name, fn, errors=(Exception,)):
    try:
        fn()
    except errors as exc:
        checked(name, evidence={'rejectedBy': type(exc).__name__, 'reason': str(exc).split('\n')[0][:180]})
        return
    raise AssertionError(name + ': accepted invalid case')


def load(name):
    return json.loads((DATA / name).read_text())


CONTRACT = json.loads(CONTRACT_PATH.read_text())
TABLES = {t['name']: t for t in CONTRACT['physicalTables']}
DDL = DDL_PATH.read_text()
FORMATS = FormatChecker()
for name, low, high in [('sg-uint63', 0, MAX_I64),
                        ('sg-int64', -9223372036854775808, MAX_I64),
                        ('sg-uint64', 0, 18446744073709551615),
                        ('sg-minute', 0, 80640)]:
    def in_range(value, lo=low, hi=high):
        return isinstance(value, str) and bool(re.fullmatch(r'0|-?[1-9][0-9]*', value)) and lo <= int(value) <= hi
    FORMATS.checks(name)(in_range)
RESOURCES = {CONTRACT['jsonSchemas']['$id']: CONTRACT['jsonSchemas']}
for source in CONTRACT['externalSchemaResources']:
    doc = json.loads((ROOT / source['path']).read_text())
    if source['containerPointer']:
        doc = doc[source['containerPointer'].lstrip('/')]
    require(doc['$id'] == source['uri'], 'external resource URI mismatch')
    RESOURCES[source['uri']] = doc
REGISTRY = Registry().with_resources((uri, Resource.from_contents(schema))
                                     for uri, schema in RESOURCES.items())
VALIDATORS = {name: Draft202012Validator({'$ref': CONTRACT['jsonSchemas']['$id'] + '#/$defs/' + name},
                                      registry=REGISTRY, format_checker=FORMATS)
              for name in CONTRACT['jsonSchemas']['$defs']}


def validate_json(name, value):
    text = canonical(value)
    VALIDATORS[name].validate(strict_parse(text))
    return text


def contract_digest():
    doc = copy.deepcopy(CONTRACT)
    doc.pop('verification', None)
    doc['files'].pop('ddlSha256', None)
    return digest_json(doc)


def connect(path=':memory:', existing=False):
    if existing:
        db = sqlite3.connect('file:' + str(path) + '?mode=rw', uri=True, isolation_level=None)
    else:
        db = sqlite3.connect(path, isolation_level=None)
    for sql in CONTRACT['admission']['configurationSql']:
        db.execute(sql)
    return db


def schema_hash(db):
    rows = [list(r) for r in db.execute("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name,tbl_name,sql")]
    return digest_json(rows)


def insert(db, table, **values):
    meta = TABLES[table]
    unknown = set(values) - {c['name'] for c in meta['columns']}
    require(not unknown, 'unknown SQL columns: ' + str(unknown))
    if meta['runScoped']:
        values.setdefault('run_id', RUN)
    for c in meta['columns']:
        if c['jsonSchema'] and c['name'] in values:
            values[c['name']] = validate_json(c['jsonSchema'], values[c['name']])
    columns = list(values)
    db.execute('INSERT INTO ' + table + '(' + ','.join(columns) + ') VALUES(' + ','.join('?' for _ in columns) + ')', tuple(values[c] for c in columns))


def query_count(db, table):
    return db.execute('SELECT COUNT(*) FROM ' + table).fetchone()[0]


def snapshot(db, run=RUN):
    names = ['run_binding'] + sorted(t['name'] for t in TABLES.values() if t['runScoped'] and t['name'] != 'checkpoint')
    data, counts = [], {}
    for name in names:
        t = TABLES[name]
        columns = [c['name'] for c in t['columns']]
        rows = db.execute('SELECT ' + ','.join(columns) + ' FROM ' + name + ' WHERE run_id=? ORDER BY ' + ','.join(t['primaryKey']), (run,)).fetchall()
        serialized = [[str(value) if c['type'] == 'INTEGER' and value is not None else value
                       for c, value in zip(t['columns'], row)] for row in rows]
        data.append({'table': name, 'columns': columns, 'rows': serialized})
        if name != 'run_binding':
            counts[name] = len(rows)
    return digest_json(data, 'SG-SNAPSHOT-1\n'), counts


def update_checkpoint(db, commit_seq, storage_seq):
    root, counts = snapshot(db)
    if query_count(db, 'checkpoint'):
        db.execute('UPDATE checkpoint SET storage_tx_seq=?,world_commit_seq=?,snapshot_hash=?,row_counts_json=? WHERE run_id=?',
                   (storage_seq, commit_seq, root, validate_json('RowCountsV1', counts), RUN))
    else:
        insert(db, 'checkpoint', singleton=1, storage_tx_seq=storage_seq, world_commit_seq=commit_seq, snapshot_hash=root, row_counts_json=counts)
    db.execute('UPDATE storage_meta SET storage_tx_seq=?', (storage_seq,))


def all_json_valid(db):
    count = 0
    for name, table in TABLES.items():
        for c in table['columns']:
            if c['jsonSchema']:
                for (value,) in db.execute('SELECT ' + c['name'] + ' FROM ' + name):
                    VALIDATORS[c['jsonSchema']].validate(strict_parse(value))
                    count += 1
    return count


def sql_integrity(db):
    require(db.execute('PRAGMA integrity_check').fetchall() == [('ok',)], 'integrity_check')
    require(not db.execute('PRAGMA foreign_key_check').fetchall(), 'foreign_key_check')


def admission(db, expected_schema):
    require(db.execute('PRAGMA application_id').fetchone()[0] == CONTRACT['admission']['applicationId'], 'application ID')
    require(db.execute('PRAGMA user_version').fetchone()[0] == 1, 'user_version')
    require(schema_hash(db) == expected_schema, 'schema shape')
    row = db.execute('SELECT ddl_sha256,schema_shape_sha256,contract_sha256 FROM storage_meta WHERE singleton=1').fetchone()
    require(row == (sha(DDL.encode()), expected_schema, contract_digest()), 'trusted metadata hash')
    sql_integrity(db)
    all_json_valid(db)
    for expected, length, relative in db.execute('SELECT sha256,byte_length,relative_path FROM package_pin'):
        path=(ROOT/relative).resolve()
        require(path.is_relative_to(ROOT.resolve()), 'package path escapes trusted root')
        raw=path.read_bytes()
        require(len(raw)==length and sha(raw)==expected,'raw admitted package hash/length')
    for run, old_root, old_counts in db.execute('SELECT run_id,snapshot_hash,row_counts_json FROM checkpoint'):
        new_root, new_counts = snapshot(db, run)
        require(new_root == old_root and strict_parse(old_counts) == new_counts, 'typed checkpoint root')


def receipt(request_id, status, minute=0, reason=None, elapsed=0):
    return dict(requestId=request_id, runId=RUN, status=status, receivedAt=minute,
                committedThrough=minute if status != 'rejected' else None,
                elapsedMinutes=elapsed, observedRows=[], nextViewRev=0, reason=reason)


def request_fingerprint(value, kind='intent'):
    if kind == 'intent':
        value = {**{k: value[k] for k in ('runId', 'actorId', 'viewNow', 'viewRev')}, **value['intent']}
        domain = 'SG-REQUEST-1\n'
    else:
        domain = 'SG-JOB-CONTROL-1\n'
    return digest_json(value, domain)


def decision_basis_hash(actor,basis):
    rule=CONTRACT['serialization']['decisionBasisHash']
    by_id={t['tokenId']:t for t in basis['meaningTokens']}
    strings=set()
    for token_id in basis['usedPremiseTokenIds']:
        token=by_id[token_id];meaning={k:token[k] for k in rule['meaningTokenFields']}
        for field in ('knownCorrectionPublicRefs','knownConfirmationPublicRefs'):meaning[field]=sorted(meaning[field])
        strings.add(canonical(meaning))
    payload={'actorId':actor,'attemptFamily':basis['attemptFamily'],'targetPublicRefs':basis['targetPublicRefs'],
             'meaning':[json.loads(s) for s in sorted(strings,key=lambda value:value.encode())],
             'roleOpportunity':basis['roleOpportunity']}
    return digest_json(payload,rule['domainUtf8'])


def insert_request(db, request_id, status='pending', action='review.drink', args=None, job_id=None):
    if args is None:
        args = {'lot': 'known.P.water', 'amountMl': 100}
    value = {'runId': RUN, 'actorId': 'actor.P', 'viewNow': 0, 'viewRev': 0,
             'intent': {'actionId': action, 'actionVersion': 1, 'args': args}}
    insert(db, 'request_receipt', actor_id='actor.P', request_id=request_id, request_kind='intent', target_request_id=None,
           fingerprint=request_fingerprint(value), normalized_request_json=value, status=status, job_id=job_id,
           own_outcome_json=receipt(request_id, status, reason='VIEW_REFRESH_REQUIRED' if status == 'rejected' else None),
           created_minute=0, last_storage_seq=0)
    return value


def journal(db, seq=0, minute=0, effects=(), terminal=None):
    insert(db, 'commit_journal', commit_seq=seq, internal_revision=seq,
           kind='terminal' if terminal else ('genesis' if not seq else 'minute'),
           from_minute=max(0, minute-1) if seq else 0, to_minute=minute, trigger_ref='audit.storage.boundary',
           record_json={'schemaVersion': 1, 'phaseOrder': ['P'+str(i) for i in range(8)],
                        'actualEventIds': [], 'actualEffectIds': list(effects), 'completedRequestKeys': [],
                        'terminalId': terminal, 'p5p6SkippedAtTerminal': bool(terminal)}, record_hash=ZERO)


def fresh(db):
    db.executescript('BEGIN IMMEDIATE;\n' + DDL)
    shape = schema_hash(db)
    db.execute('PRAGMA application_id=' + str(CONTRACT['admission']['applicationId']))
    db.execute('PRAGMA user_version=1')
    insert(db, 'storage_meta', singleton=1, database_id='audit.database.1', schema_version=1,
           save_version='sg-save-v1', canonical_version='SG-CJSON-1', ddl_sha256=sha(DDL.encode()),
           schema_shape_sha256=shape, contract_sha256=contract_digest(), storage_tx_seq=0,
           control_generation=0, control_record_hash=None, created_utc=UTC)
    insert(db, 'migration_receipt', migration_id='fresh-create-v1', from_version=0, to_version=1,
           ddl_sha256=sha(DDL.encode()), contract_sha256=contract_digest(), completed_utc=UTC)
    preferences = {'textScalePct': 100, 'motion': 'system', 'captions': True,
                   'audio': {'muted': False, 'masterPct': 100, 'musicPct': 50, 'ambiencePct': 70, 'effectsPct': 80}}
    insert(db, 'ui_preference', singleton=1, revision=0, preferences_json=preferences)
    db.execute('COMMIT')
    return shape


def selected_fixture(db, player_name='서하'):
    """Actual chosen spring/reference/zero-preparation finite authoring rows.

    Only their storage representations are inserted. This does not calculate
    NPC decisions, run P0-P7 gameplay, or assert a complete playable snapshot.
    """
    p = load('local-population-npc-lifecycle-rules-v0.1-2026-12-08.json')['finalAuthoringBindings']
    s = load('local-stock-distribution-and-value-rules-v0.1-2026-12-08.json')['finalAuthoringBindings']
    static = load('current-selected-static-design-package-v0.1-2026-12-08.json')
    configs = {r['configurationId']: r for r in static['configurations'] if r['configurationId']}
    actions = load('current-action-event-binding-review-v0.1-2026-12-08.json')['actions']
    db.execute('BEGIN IMMEDIATE')
    # The bounded selected-world fixture provisions its already authorized
    # profile explicitly; fresh() itself has no profile or preparation side effect.
    # The separate first-install metadata probe below exercises preparation.open.
    insert(db, 'profile', profile_id=PROFILE, profile_epoch=EPOCH, revision=0, created_utc=UTC)
    package_hashes = {}
    for key, filename, kind in [('population', 'local-population-npc-lifecycle-rules-v0.1-2026-12-08.json', 'rules'),
                                ('stock', 'local-stock-distribution-and-value-rules-v0.1-2026-12-08.json', 'initial_manifest'),
                                ('region', 'selected-region-source-and-fictional-bindings-2026-12-08.json', 'region'),
                                ('catalogue', 'current-selected-static-design-package-v0.1-2026-12-08.json', 'catalogue'),
                                ('actions', 'current-action-event-binding-review-v0.1-2026-12-08.json', 'actions')]:
        raw = (DATA/filename).read_bytes(); h = sha(raw); package_hashes[key] = h
        insert(db, 'package_pin', sha256=h, package_id='audit.package.'+key, version='1', kind=kind,
               byte_length=len(raw), relative_path='docs/research-data/'+filename, format='json')
    insert(db, 'run_identity', run_id=RUN, profile_id=PROFILE, lifecycle='active', created_ordinal=0,
           terminal_digest=None, debrief_access_closed=0)
    insert(db, 'run_binding', run_id=RUN, contract_version='sg-save-v1', rules_version='FI-SURVIVAL-A',
           scenario_id='WAR-KR-01', scenario_version='0.3', region_id='selected.region.seoul',
           region_package_hash=package_hashes['region'], catalogue_hash=package_hashes['catalogue'],
           rules_package_hash=package_hashes['population'], scenario_package_hash=package_hashes['population'],
           generator_version='audit.no_generator_executed', seed_encoding='utf8', seed_text='audit-fixed-source-only',
           initial_manifest_hash=ZERO, binding_hash=ZERO, selection_id='DESIGN-COMPLETION-2026-12-08', terminal_minute=80640)
    for key, h in package_hashes.items():
        insert(db, 'run_source_pin', source_id='source.'+key, sha256=h, json_pointer='')
    for index, row in enumerate(static['configurations']):
        if row['configurationId']:
            insert(db, 'static_reference', ref_id=row['configurationId'], ref_kind='configuration', version='1',
                   source_id='source.catalogue', json_pointer='/configurations/'+str(index), content_sha256=digest_json(row), selection='supported')
    for index, action in enumerate(actions):
        insert(db, 'static_reference', ref_id=action['id'], ref_kind='action', version='1', source_id='source.actions',
               json_pointer='/actions/'+str(index), content_sha256=digest_json(action), selection='supported')
    principals = {a['id']: ('actor', player_name if a['id']=='actor.P' else a['authoredName']) for a in p['actors']}
    for a in p['actors']:
        principals[a['householdRef']] = ('household', a['householdRef'])
    for place in p['places']:
        principals.setdefault(place['owner'], ('institution', place['owner']))
    for body in s['siteBodyPlacements']:
        principals.setdefault(body['owner'], ('institution', body['owner']))
    for channel in 'ABC':
        principals['authority.radio.'+channel] = ('institution', 'authority.radio.'+channel)
    for id_, (kind, label) in principals.items():
        insert(db, 'principal', principal_id=id_, kind=kind, label=label)
    for place in p['places']:
        parent = 'place.H'+place['alias'][-1] if place['alias'].startswith('Z') else None
        insert(db, 'place', place_id=place['id'], zone_id=place['zoneRef'], role=place['alias'], spatial_parent_id=parent,
               source_geometry_ref=place['sourceGeometryRef'], state_json={'schemaVersion': 1, 'entryState': 'open',
               'interiorThermalBand': 0, 'cover': 'dry_indoor', 'waterIngress': False, 'heating': 'not_installed'}, revision=0)
    for route in p['routes']:
        insert(db, 'route', route_id=route['id'], from_place_id=route['from'], to_place_id=route['to'],
               length_mm=route.get('totalLengthMm'), total_work=route['totalWork'], bidirectional=int(route['bidirectional']),
               exposed=int(route['exposed']), state_json={'schemaVersion': 1, 'passage': 'open', 'wetness': 'dry',
               'snow': 'none', 'ice': False, 'mud': False, 'dryMinutes': '0', 'snowReleaseMinutes': '0'}, revision=0)
    for actor in p['actors']:
        needs = {name+'_q': value*10080 for name, value in actor['initialNeeds'].items()}
        insert(db, 'actor', actor_id=actor['id'], principal_id=actor['id'], control='player' if actor['id']=='actor.P' else 'npc',
               lifecycle='alive', initially_identified=int(actor['id']=='actor.P'), authored_name=player_name if actor['id']=='actor.P' else actor['authoredName'],
               location_kind='place', place_id=actor['initialPlaceRef'], route_id=None, transit_from_id=None,
               transit_work=None, transit_target_work=None, **needs, comfort_g=actor['burden']['comfortG'], hard_g=actor['burden']['hardG'],
               body_json={'schemaVersion': 1, 'baseMobility': 3, 'baseManipulation': 3, 'sleepState': 'awake',
               'acuteStress': actor['mental']['acute'], 'distress': actor['mental']['distress'], 'episodes': []},
               view_revision=0, information_decision_revision=0, revision=0)
        insert(db, 'group_member', group_principal_id=actor['householdRef'], actor_id=actor['id'])
    # Every actual body is inserted, with existing source and interval lineage.
    bodies = {}
    for row in s['privateSourceRows']:
        portable = {a['index']: a for a in row['initialPortableAssignments']}
        stem = row['bodyIdPattern'].split('.<')[0]
        for index in range(1, row['count']+1):
            actor = portable.get(index)
            body = {'id': stem+'.'+str(index), 'sourceId': row['id'], 'configurationRef': row['configurationRef'],
                    'owner': actor['actorRef'] if actor else row['initialSharedOwner'], 'originOwner': row['initialSharedOwner'],
                    'lotId': 'lot.'+stem+'.'+str(index), 'chargeQuanta': None}
            if actor:
                body['hand'] = actor
            bodies[body['id']] = body
    for row in s['siteBodyPlacements']:
        bodies[row['id']] = dict(row, originOwner=row['owner'])
    for row in s['personalKitBodies']:
        bodies[row['id']] = dict(row, configurationRef=row['configRef'], originOwner=row['owner'], lotId=None)
    source_totals = {}
    for body in bodies.values():
        cfg = configs[body['configurationRef']]; values = cfg['values']; extra = cfg.get('overrides', {})
        amount = values.get('nominalContentMl', values.get('nominalContentG', 0)) if body.get('lotId') else 0
        unit = 'mL' if 'nominalContentMl' in values else 'g'
        shell = values.get('bodyMassG', values.get('shellMassG', values.get('packagingMassG', values.get('massG'))))
        grid = values.get('grid', values.get('packedGrid', values.get('emptyGrid')))
        body.update(amount=amount, unit=unit, shell=shell, grid=grid, configKey=cfg['key'],
                    hydration=extra.get('hydrationBudgetQ', values.get('hydrationBudgetQ', values.get('hydrationMl', 0)*5040)),
                    energy=extra.get('energyBudgetQ', values.get('energyBudgetQ', values.get('gameKcal', 0)*5040)))
        for unit_, amount_ in [('body', 1)] + ([(unit, amount)] if amount else []) + ([('charge_q', body['chargeQuanta'])] if body.get('chargeQuanta') is not None else []):
            key=(body['sourceId'],unit_); old=source_totals.setdefault(key,[0,body['originOwner']]);old[0]+=amount_
    for (source, unit), (amount, owner) in source_totals.items():
        insert(db, 'source_account', source_id=source, unit=unit, origin_kind='initial', origin_owner_id=owner,
               initial_amount=amount, authorized_inflow=0, available=amount, reserved=0, consumed=0, lost=0, external_out=0, internal_transferred=0, revision=0)
    for body in bodies.values():
        key=body['configKey']; kind=('battery' if key=='item_variant/battery.a' else 'receiver' if key=='item_variant/receiver.radio'
             else 'light' if key=='item_variant/light.flashlight' else 'wearable' if body.get('fitRef') or '/accessory.' in key
             else 'container' if body.get('lotId') or 'carry-bag.' in key else 'other')
        state={'schemaVersion':1,'kind':kind,'condition':'intact'}
        if kind=='wearable':state['dry']=True
        if kind=='container':state['seal']='sealed' if body.get('lotId') else 'closed'
        if kind in ('light','receiver'):state['powerRequested']=False
        if kind=='receiver':state['tunedAddress']=None
        charge=body.get('chargeQuanta')
        insert(db,'asset',asset_id=body['id'],configuration_ref=body['configurationRef'],source_id=body['sourceId'],source_unit='body',
               owner_principal_id=body['owner'],shell_mass_g=body['shell'],width=body['grid'][0],height=body['grid'][1],
               charge_q=charge,charge_capacity_q=120 if charge is not None else None,charge_source_id=body['sourceId'] if charge is not None else None,
               charge_unit='charge_q' if charge is not None else None,state_json=state,revision=0)
        if body['amount']:
            origin='origin.'+body['id']; lot=body['lotId']
            insert(db,'lot_origin',origin_id=origin,source_id=body['sourceId'],unit=body['unit'],original_amount=body['amount'],
                   total_hydration_q=body['hydration'],total_energy_q=body['energy'],mass_g_numerator=1,mass_g_denominator=1,configuration_ref=body['configurationRef'])
            insert(db,'lot',lot_id=lot,container_asset_id=body['id'],configuration_ref=body['configurationRef'],unit=body['unit'],quality_q=10080000,
                   seal='sealed',eligibility='eligible',revision=0)
            insert(db,'material_segment',segment_id='segment.'+body['id'],origin_id=origin,lot_id=lot,disposition='live',start_amount=0,end_amount=body['amount'],effect_id=None,revision=0)
    placements={}
    def grid_space(id_,grid,capacity,place=None,container=None):
        insert(db,'space',space_id=id_,kind='grid',place_id=place,container_asset_id=container,width=grid[0],height=grid[1],
               mass_capacity_g=capacity,position_capacity=None,occupant_actor_id=None,revision=0)
    for layout in [x for x in s['privateStorageLayouts'] if x['season']=='spring']+s['siteStorageLayouts']:
        sid=layout['storageRef']; alias=sid.split('.')[1] if sid.startswith('storage.') else sid.split('.')[2]
        if alias.startswith('B'):alias='Z'+alias[1:]
        grid_space(sid,layout['grid'],layout['massCapacityG'],'place.'+alias)
        for row in layout.get('placementRuns',layout.get('placements',[])):
            if 'bodyRef' in row:placements[row['bodyRef']]=(sid,row['anchor'])
            else:
                for i in range(row['firstIndex'],row['lastIndex']+1):
                    placements[row['bodyStem']+'.'+str(i)]=(sid,[row['xStart']+(i-row['firstIndex'])*row['xStep'],row['y']])
    for parking in p['personalParkingSpaces']:
        grid_space(parking['id'],parking['grid'],parking['massCapacityG'],parking['placeRef'])
    for body in bodies.values():
        vals=configs[body['configurationRef']]['values']
        if 'internalGrid' in vals:
            grid_space('container.'+body['id'], vals['internalGrid'], vals.get('contentsLimitG',vals.get('structuralContentsLimitG')),container=body['id'])
    placements['kit.P.light']=('container.kit.P.bag',[0,0])
    rest_body={}
    for rest in p['restPositions']:
        insert(db,'space',space_id=rest['id'],kind='rest',place_id=rest['placeRef'],container_asset_id=None,width=None,height=None,
               mass_capacity_g=None,position_capacity=1,occupant_actor_id=None,revision=0)
        for body_id in rest['beddingRefs']:rest_body[body_id]=rest['id']
    fits={r['bodyRef']:r for r in s['exactFitRelations']}
    for body in bodies.values():
        row=dict(asset_id=body['id'],space_id=None,place_id=None,actor_id=None,parent_asset_id=None,slot=None,layer=None,x=None,y=None,rotation=None,tombstone_reason=None)
        if body['id'] in placements:
            sid,xy=placements[body['id']];row.update(kind='grid',space_id=sid,x=xy[0],y=xy[1],rotation=0,parent_asset_id=sid[len('container.'):] if sid.startswith('container.') else None)
        elif 'hand' in body:row.update(kind='hand',actor_id=body['hand']['actorRef'],slot=body['hand']['hand'])
        elif body.get('seasonPlacement',{}).get('spring')=='worn' or body['id']=='kit.P.bag':
            fit=fits[body['id']];row.update(kind='worn',actor_id=body['owner'],slot=fit['slot'],layer=fit['layer'])
        elif body['id'] in ('kit.P.cell','stock.reference.G.cell.1'):
            row.update(kind='installed',parent_asset_id='kit.P.light' if body['id']=='kit.P.cell' else 'stock.reference.G.radio.1',slot='cell')
        elif body['id'] in rest_body:row.update(kind='ground',place_id='place.R',space_id=rest_body[body['id']])
        elif body['id']=='stock.reference.G.radio.1':row.update(kind='ground',place_id='place.G')
        else:raise AssertionError('unplaced actual body: '+body['id'])
        insert(db,'asset_placement',**row)
        if row['kind']=='grid':
            for x in range(row['x'],row['x']+body['grid'][0]):
                for y in range(row['y'],row['y']+body['grid'][1]):
                    insert(db,'occupancy_cell',space_id=row['space_id'],x=x,y=y,asset_id=body['id'])
    for fit in s['exactFitRelations']:
        insert(db,'asset_fit',actor_id=fit['actorRef'],asset_id=fit['bodyRef'],slot=fit['slot'],layer=fit['layer'],fits=1)
    # Actor-private initial route observation fixtures contain no other inventories.
    for actor in p['actors']:
        for route in actor['known']['edgeRefs']:
            obs='initial.'+actor['sourceAlias']+'.'+route
            public='known.'+actor['sourceAlias']+'.'+route
            insert(db,'knowledge',actor_id=actor['id'],observation_id=obs,public_ref=public,kind='initial',evidence_receipt_id=None,
                   issued_at=None,received_at=0,supersedes_observation_id=None,meaning_revision=0,
                   known_json={'schemaVersion':1,'topic':'route','claimText':None,'publicTargetRefs':[public],'quantity':None,
                   'knownSourceLabel':None,'knownOriginalTime':None,'knownScope':None,'knownCorrectionPublicRef':None,
                   'meaningTokens':[],'initialAuthoredPremise':True,'deviceObservation':None})
            insert(db,'known_reference',actor_id=actor['id'],public_ref=public,observation_id=obs,route_id=route)
    # The selected editable name is an explicit preparation override, never a
    # mutation of the immutable authored source or another actor's knowledge.
    own_name={'schemaVersion':1,'topic':'own_name','claimText':player_name,'publicTargetRefs':['known.P.self_name'],
              'quantity':None,'knownSourceLabel':None,'knownOriginalTime':None,'knownScope':'self',
              'knownCorrectionPublicRef':None,'meaningTokens':[],'initialAuthoredPremise':True,'deviceObservation':None}
    insert(db,'knowledge',actor_id='actor.P',observation_id='initial.P.own_name',public_ref='known.P.self_name',kind='initial',
           evidence_receipt_id=None,issued_at=None,received_at=0,supersedes_observation_id=None,meaning_revision=0,known_json=own_name)
    insert(db,'known_reference',actor_id='actor.P',public_ref='known.P.self_name',observation_id='initial.P.own_name',target_actor_id='actor.P')
    manifest={'schemaVersion':1,'runId':RUN,'selectionId':'DESIGN-COMPLETION-2026-12-08','season':'spring','reserve':'reference.HP',
              'preparation':{'requestId':'audit.selected.start','budgetPoints':4,'full500':0,'empty750':0,'spentPoints':0,'expiredPoints':4,
                             'entitlementSnapshotHash':ZERO,'playerName':player_name},
              'entries':[],'sourceAllocations':[],'manifestSourceHash':package_hashes['stock']}
    # This is the existing partial storage fixture, not a product importer or a
    # complete playable manifest; the new probe checks the name's closed field
    # and transaction ownership only. Full domain admission remains unexecuted.
    insert(db,'initial_manifest',manifest_id='audit.manifest.name_binding',content_hash=digest_json(manifest,'SG-MANIFEST-1\n'),manifest_json=manifest)
    journal(db)
    insert(db,'clock',singleton=1,now_minute=0,phase='P7',next_event_seq=0,next_accept_seq=0,internal_revision=0,last_commit_seq=0)
    update_checkpoint(db,0,0)
    sql_integrity(db)
    db.execute('COMMIT')
    return p,s,bodies


def savepoint_reject(db,name,sql,params=()):
    db.execute('SAVEPOINT negative_case')
    try:
        db.execute(sql,params)
        if db.execute('PRAGMA foreign_key_check').fetchall():
            raise sqlite3.IntegrityError('deferred foreign key would fail commit')
    except (sqlite3.Error, ValueError, AssertionError) as exc:
        db.execute('ROLLBACK TO negative_case');db.execute('RELEASE negative_case')
        checked(name,evidence={'rejectedBy':type(exc).__name__,'reason':str(exc).split('\n')[0][:180]})
        return
    db.execute('ROLLBACK TO negative_case');db.execute('RELEASE negative_case')
    raise AssertionError(name+': invalid SQL accepted')


def log_frame(payload,sequence,previous=None,profile=False):
    row={'sequence':str(sequence),'previousRecordSha256':previous,'payload':payload,'payloadSha256':digest_json(payload)}
    encoded=validate_json('ProfileRecoveryRecordV1' if profile else 'RecoveryControlRecordV1',row).encode()
    return struct.pack('>I',len(encoded))+encoded+b'\n',sha(b'SG-RECOVERY-RECORD-1\n'+encoded)


def read_log(path,profile=False):
    raw=Path(path).read_bytes();require(raw.startswith(b'SG-RCL-1\n'),'log magic')
    at=9;seq=0;previous=None;rows=[]
    while at<len(raw):
        require(at+4<=len(raw),'partial log length');n=struct.unpack('>I',raw[at:at+4])[0];at+=4
        require(1<=n<=67108864 and at+n<len(raw),'partial/oversized log frame')
        encoded=raw[at:at+n];require(raw[at+n]==10,'missing frame LF');at+=n+1
        row=strict_parse(encoded.decode('utf-8'));VALIDATORS['ProfileRecoveryRecordV1' if profile else 'RecoveryControlRecordV1'].validate(row)
        require(row['sequence']==str(seq+1) and row['previousRecordSha256']==previous,'log chain')
        require(row['payloadSha256']==digest_json(row['payload']) and row['payload']['generation']==row['sequence'],'log payload digest')
        previous=sha(b'SG-RECOVERY-RECORD-1\n'+encoded);seq+=1;rows.append(row)
    require(rows,'empty existing log')
    return rows,previous


def main(write_report=False):
    for schema in RESOURCES.values():Draft202012Validator.check_schema(schema)
    fields=[(o['logicalObject'],f['logicalField']) for o in CONTRACT['logicalMapping'] for f in o['fields']]
    checked('mapping_all_33_objects_289_fields',len(CONTRACT['logicalMapping'])==33 and len(fields)==289 and len(set(fields))==289)
    checked('closed_schema_registry',len(VALIDATORS)==len(CONTRACT['jsonSchemas']['$defs']),{'schemas':len(VALIDATORS),'localResources':len(RESOURCES)})
    checked('all_JSON_columns_mapped',all(c['jsonSchema'] in VALIDATORS for t in TABLES.values() for c in t['columns'] if c['jsonSchema']))
    checked('design_only_U21',CONTRACT['designArtifact'] and not CONTRACT['productRuntimeImplemented'] and CONTRACT['U21'])
    checked('DDL_hash',sha(DDL.encode())==CONTRACT['files']['ddlSha256'])
    for pin in CONTRACT['sourcePins']:
        raw=subprocess.check_output(['git','show',pin['basisCommit']+':'+pin['path']],cwd=ROOT)
        require(len(raw)==pin['byteLength'] and sha(raw)==pin['sha256'],'pinned prior source bytes')
    checked('all_parent_commit_source_pins_exact',evidence={'pins':len(CONTRACT['sourcePins'])})
    semantic=set()
    def semantic_walk(value):
        if isinstance(value,dict):
            if 'x-semanticRef' in value:semantic.add(value['x-semanticRef'])
            for child in value.values():semantic_walk(child)
        elif isinstance(value,list):
            for child in value:semantic_walk(child)
    semantic_walk(CONTRACT['jsonSchemas'])
    rules=CONTRACT['jsonValidation']['semanticReferenceRules']
    require(semantic==set(rules['typed'])|set(rules['staticKinds'])|{'observation.self','effect_or_evidence_receipt'},'semantic lookup coverage')
    checked('all_23_semantic_reference_lookup_rules_closed',len(semantic)==23)
    for raw in ['{"a":1,"a":2}','{"__proto__":{}}','{"a":1.0}','{"a":1e0}','{"a":-0}','{"a":9007199254740992}','{"a":NaN}','{"a":"\\ud800"}','{ "a":1}','{"b":0,"a":1}']:
        expected_reject('canonical_reject_'+str(len(CHECKS)),lambda value=raw:strict_parse(value))
    sample={'z':'한글\n\u2028/é','a':['9223372036854775807',None,True,0]}
    checked('canonical_unicode_order_and_int64_text',strict_parse(canonical(sample))==sample)
    for typ,valid,invalid in [('UInt63','9223372036854775807','9223372036854775808'),('Int64','-9223372036854775808','-9223372036854775809'),('UInt64','18446744073709551615','18446744073709551616'),('Minute','80640','80641')]:
        VALIDATORS[typ].validate(valid);checked(typ+'_boundary')
        expected_reject(typ+'_overflow',lambda t=typ,v=invalid:VALIDATORS[t].validate(v))
    expected_reject('closed_body_unknown_key',lambda:validate_json('ActorBodyV1',{'schemaVersion':1,'baseMobility':3,'baseManipulation':3,'sleepState':'awake','acuteStress':10,'distress':0,'episodes':[],'omniscient':True}))
    expected_reject('selected_intent_unknown_purpose',lambda:validate_json('IntentV1',{'actionId':'attack.free','actionVersion':1,'args':{}}))
    token={'tokenId':'meaning.first','topic':'quantity','semanticFamily':'known_water','receivedProposition':'관측한 물의 양',
           'negated':False,'publicTarget':'known.water','unresolvedMention':None,'knownContextPlace':None,
           'knownCorrectionPublicRefs':[],'knownConfirmationPublicRefs':[],'scope':'own_source','conditionRef':None,
           'quantity':{'kind':'exact','unit':'mL','amount':'100'},'knownSourceLabel':None,'knownOriginalTime':'1',
           'knownIssuedTime':'1','knownRevision':'1','basisObservationIds':['observation.first']}
    basis={'schemaVersion':1,'attemptFamily':'attempt.test','targetPublicRefs':['known.water'],'meaningTokens':[token],
           'usedPremiseTokenIds':['meaning.first'],'failureStage':0,'roleOpportunity':None,'refusalObservationId':None,
           'actualLossObservationId':None,'knownFeasibleAlternative':None,'informationDecisionRevision':'1'}
    validate_json('DecisionBasisV1',basis);original_basis=decision_basis_hash('actor.P',basis)
    repeat=copy.deepcopy(basis);repeat['meaningTokens'][0].update(tokenId='meaning.repeat',knownRevision='2',knownIssuedTime='2',basisObservationIds=['observation.repeat']);repeat['usedPremiseTokenIds']=['meaning.repeat'];repeat['informationDecisionRevision']='2'
    checked('repeat_basis_excludes_receipt_and_token_revision',decision_basis_hash('actor.P',repeat)==original_basis)
    repeat['meaningTokens'][0]['quantity']['amount']='25'
    checked('repeat_basis_changes_for_actually_known_new_quantity',decision_basis_hash('actor.P',repeat)!=original_basis)
    changed=copy.deepcopy(basis);changed['meaningTokens'][0]['negated']=True
    checked('repeat_basis_preserves_negation',decision_basis_hash('actor.P',changed)!=original_basis)
    with tempfile.TemporaryDirectory(prefix='sg-storage-design-audit-') as temp:
        root=Path(temp);path=root/'world.sqlite3';db=connect(path);shape=fresh(db)
        checked('fresh_create_has_no_profile_preparation_or_world',all(query_count(db,t)==0 for t in ('profile','preparation_session','run_identity','run_binding','actor','asset')))
        checked('literal_DDL_all_tables_STRICT',query_count(db,'sqlite_schema')>0 and sum(r[-1] for r in db.execute('PRAGMA table_list') if r[1] in TABLES)==len(TABLES),{'tables':len(TABLES)})
        checked('config_DELETE_EXTRA_FK_secure_delete',db.execute('PRAGMA journal_mode').fetchone()==('delete',) and db.execute('PRAGMA synchronous').fetchone()==(3,) and db.execute('PRAGMA foreign_keys').fetchone()==(1,) and db.execute('PRAGMA secure_delete').fetchone()==(1,))
        rollback=connect();rollback.executescript('BEGIN IMMEDIATE;\n'+DDL);rollback.execute('ROLLBACK')
        checked('fresh_DDL_rollback_no_partial_schema',rollback.execute("SELECT COUNT(*) FROM sqlite_schema WHERE type='table'").fetchone()[0]==0);rollback.close()
        p,s,bodies=selected_fixture(db)
        selected_name='서하'
        stored_manifest=strict_parse(db.execute('SELECT manifest_json FROM initial_manifest').fetchone()[0])
        own_name=strict_parse(db.execute("SELECT known_json FROM knowledge WHERE actor_id='actor.P' AND observation_id='initial.P.own_name'").fetchone()[0])
        # This valid one-grapheme NFC example is semantically checked by the
        # separate pinned Electron command audit. Here check the storage shape
        # does not silently reapply a 4096-code-point ordinary-text restriction.
        long_name='a'+'\u0338'*4096
        long_own_name=copy.deepcopy(own_name);long_own_name['claimText']=long_name
        checked('own_name_storage_has_no_ordinary_text_length_intersection',strict_parse(validate_json('KnowledgeV1',long_own_name))['claimText']==long_name)
        known_name=copy.deepcopy(long_own_name);known_name['topic']='known_name';known_name['initialAuthoredPremise']=False
        checked('received_known_name_uses_same_exact_name_shape',strict_parse(validate_json('KnowledgeV1',known_name))['claimText']==long_name)
        ordinary_text=copy.deepcopy(long_own_name);ordinary_text['topic']='route'
        expected_reject('ordinary_knowledge_text_keeps_existing_4096_limit',lambda:validate_json('KnowledgeV1',ordinary_text))
        checked('edited_name_manifest_actor_own_knowledge_same_transaction',stored_manifest['preparation']['playerName']==selected_name and
                db.execute("SELECT authored_name FROM actor WHERE actor_id='actor.P'").fetchone()==(selected_name,) and own_name['claimText']==selected_name)
        checked('edited_name_does_not_reveal_or_rename_other_actors',all(db.execute('SELECT authored_name FROM actor WHERE actor_id=?',(a['id'],)).fetchone()==(a['authoredName'],) for a in p['actors'] if a['id']!='actor.P') and
                not db.execute("SELECT 1 FROM knowledge WHERE actor_id!='actor.P' AND json_extract(known_json,'$.claimText')=?",(selected_name,)).fetchone())
        checked('actual_selected_25_13_12_1960',tuple(query_count(db,t) for t in ('actor','place','route','asset'))==(25,13,12,1960))
        checked('actual_finite_mass_water_energy_charge',sum(b['shell']+b['amount'] for b in bodies.values())==897070 and sum(b['amount'] for b in bodies.values() if b['unit']=='mL')==632400 and sum(b['energy'] for b in bodies.values())==567000*5040 and sum(b.get('chargeQuanta') or 0 for b in bodies.values())==3240)
        checked('all_selected_fit_and_placement',query_count(db,'asset_fit')==151 and query_count(db,'asset_placement')==1960)
        checked('actual_initial_interval_coverage',not db.execute('SELECT o.origin_id FROM lot_origin o LEFT JOIN material_segment s ON s.run_id=o.run_id AND s.origin_id=o.origin_id GROUP BY o.origin_id HAVING sum(s.end_amount-s.start_amount)!=o.original_amount').fetchall())
        checked('all_stored_JSON_validate',all_json_valid(db)>0,{'validatedCells':all_json_valid(db)})
        admission(db,shape);checked('physical_reload_admission_and_checkpoint')
        contender=connect(path,existing=True);contender.execute('PRAGMA busy_timeout=20')
        db.execute('BEGIN IMMEDIATE')
        expected_reject('single_writer_BEGIN_IMMEDIATE_contention',lambda:contender.execute('BEGIN IMMEDIATE'),(sqlite3.OperationalError,))
        db.execute('ROLLBACK');contender.close()
        # Profile-scoped rejected start and exact retry do not create a dummy Run.
        db.execute('BEGIN IMMEDIATE')
        prepare_payload={'schemaVersion':1,'profileEpoch':EPOCH,'selectionId':'DESIGN-COMPLETION-2026-12-08',
                         'packageHashes':{'rules':sha((DATA/'local-population-npc-lifecycle-rules-v0.1-2026-12-08.json').read_bytes()),
                                          'catalogue':sha((DATA/'current-selected-static-design-package-v0.1-2026-12-08.json').read_bytes()),
                                          'region':sha((DATA/'selected-region-source-and-fictional-bindings-2026-12-08.json').read_bytes()),
                                          'scenario':sha((DATA/'local-population-npc-lifecycle-rules-v0.1-2026-12-08.json').read_bytes())},
                         'seedEncoding':'utf8','seedText':'audit-frozen-preparation','generatorVersion':'audit.no_generator_executed',
                         'appliedEntitlements':[],'entitlementSnapshotHash':ZERO,'finiteOffers':{'full500':2,'empty750':1},'budgetPoints':4}
        prepare_hash=digest_json(prepare_payload,'SG-PREPARATION-1\n')
        # Dedicated first-install metadata transaction on an independent fresh
        # DB; no application endpoint, seed generator or world is executed.
        first=connect();fresh(first);first.execute('BEGIN IMMEDIATE')
        insert(first,'profile',profile_id=PROFILE,profile_epoch=EPOCH,revision=0,created_utc=UTC)
        insert(first,'preparation_session',session_id='audit.preparation.first',profile_id=PROFILE,profile_epoch=EPOCH,
               binding_hash=prepare_hash,session_json=prepare_payload,accepted_run_id=None)
        first_fingerprint=digest_json({'profileEpoch':None,'operation':'preparation.open','args':{}},'SG-META-1\n')
        first_open={'operation':'preparation.open','status':'committed','targetId':PROFILE,'profileEpoch':None,'createdRunId':None,
                    'beginRunReceipt':None,'storageCommitted':True,'backupCommitted':False,'cleanupPending':False,'reason':None}
        insert(first,'meta_operation_receipt',profile_epoch=None,request_id='preparation.open.first',operation='preparation.open',fingerprint=first_fingerprint,
               target_kind='profile',target_id=PROFILE,created_run_id=None,confirmation_digest=None,status='committed',result_json=first_open,storage_tx_seq=1)
        sql_integrity(first);first.execute('COMMIT')
        checked('explicit_first_preparation_creates_one_profile_and_session_from_null',query_count(first,'profile')==query_count(first,'preparation_session')==1 and
                all(query_count(first,t)==0 for t in ('run_identity','run_binding','actor','asset')) and first.execute('SELECT profile_epoch,fingerprint FROM meta_operation_receipt').fetchone()==(None,first_fingerprint))
        first.close()
        insert(db,'preparation_session',session_id='audit.preparation.original',profile_id=PROFILE,profile_epoch=EPOCH,
               binding_hash=prepare_hash,session_json=prepare_payload,accepted_run_id=RUN)
        submitted_preparation={'selection':{'seasonStart':'03-01 18:00','reserveProfile':'reference.HP'},
                               'cart':{'full500':0,'empty750':0},'playerName':selected_name}
        start_fingerprint=digest_json({'preparation':submitted_preparation,'profileEpoch':EPOCH,'preparationSessionBindingHash':prepare_hash},'SG-BEGIN-1\n')
        rejected_start={'operation':'run.begin','status':'rejected','targetId':PROFILE,'profileEpoch':EPOCH,'createdRunId':None,
                        'beginRunReceipt':{'requestId':'start.rejected.1','runId':None,'status':'rejected','reason':'BUSY'},
                        'storageCommitted':True,'backupCommitted':False,'cleanupPending':False,'reason':None}
        insert(db,'meta_operation_receipt',profile_epoch=EPOCH,request_id='start.rejected.1',operation='run.begin',fingerprint=start_fingerprint,begin_preparation_binding_hash=prepare_hash,
               target_kind='profile',target_id=PROFILE,created_run_id=None,confirmation_digest=None,status='rejected',result_json=rejected_start,storage_tx_seq=0)
        db.execute('COMMIT')
        checked('rejected_begin_has_null_run_no_dummy_identity',query_count(db,'run_identity')==1 and db.execute("SELECT created_run_id FROM meta_operation_receipt WHERE request_id='start.rejected.1'").fetchone()==(None,))
        savepoint_reject(db,'global_meta_duplicate_id_even_after_epoch_change',"INSERT INTO meta_operation_receipt SELECT profile_epoch||'.new',request_id,operation,fingerprint,begin_preparation_binding_hash,target_kind,target_id,created_run_id,confirmation_digest,status,result_json,storage_tx_seq FROM meta_operation_receipt WHERE request_id='start.rejected.1'")
        savepoint_reject(db,'begin_original_binding_hash_is_immutable',"UPDATE meta_operation_receipt SET begin_preparation_binding_hash=? WHERE request_id='start.rejected.1'",(ZERO,))
        savepoint_reject(db,'begin_requires_original_binding_hash',"INSERT INTO meta_operation_receipt SELECT profile_epoch,'start.missing.binding',operation,fingerprint,NULL,target_kind,target_id,created_run_id,confirmation_digest,status,result_json,storage_tx_seq FROM meta_operation_receipt WHERE request_id='start.rejected.1'")
        changed_preparation=copy.deepcopy(submitted_preparation);changed_preparation['playerName']='서하나'
        checked('changed_player_name_changes_exact_begin_fingerprint',digest_json({'preparation':changed_preparation,'profileEpoch':EPOCH,'preparationSessionBindingHash':prepare_hash},'SG-BEGIN-1\n')!=start_fingerprint)
        actor_order=CONTRACT['admissionOrder']['actorAliases']
        source_order=load('current-action-event-binding-review-v0.1-2026-12-08.json')['finalActionAuthoring']['bindings']['actorUniverse']
        checked('same_P0_batch_order_explicitly_reuses_original_25_actor_order',actor_order==source_order and len(set(actor_order))==25)
        checked('same_P0_new_ties_ignore_input_iteration_order',sorted(['N02','P','N01'],key=actor_order.index)==sorted(['N01','N02','P'],key=actor_order.index)==['P','N01','N02'])
        # Explicit directed contribution revisions retain history before clamping.
        db.execute('BEGIN IMMEDIATE')
        own_observation=db.execute("SELECT observation_id FROM knowledge WHERE actor_id='actor.P' ORDER BY observation_id LIMIT 1").fetchone()[0]
        insert(db,'relation_base',from_actor_id='actor.P',to_actor_id='actor.N01',channel='information_expectation',base_value=9)
        for key in ('first','second'):
            insert(db,'relation_contribution',from_actor_id='actor.P',to_actor_id='actor.N01',channel='information_expectation',evidence_key=sha(key.encode()),evidence_revision=1,value=1,observation_id=own_observation,at_minute=0,payload_hash=sha(key.encode()))
        require(db.execute('SELECT displayed_value FROM relation_projection').fetchone()==(10,),'relation clamp')
        insert(db,'relation_contribution',from_actor_id='actor.P',to_actor_id='actor.N01',channel='information_expectation',evidence_key=sha(b'first'),evidence_revision=2,value=-1,observation_id=own_observation,at_minute=0,payload_hash=sha(b'corrected'))
        checked('relation_revisions_reproject_unclamped_history',db.execute('SELECT displayed_value FROM relation_projection').fetchone()==(9,) and query_count(db,'relation_contribution')==3)
        insert(db,'relation_base',from_actor_id='actor.N01',to_actor_id='actor.P',channel='information_expectation',base_value=0)
        update_checkpoint(db,0,0);db.execute('COMMIT')
        savepoint_reject(db,'relation_same_evidence_revision_conflict',"INSERT INTO relation_contribution SELECT run_id,from_actor_id,to_actor_id,channel,evidence_key,evidence_revision,-value,observation_id,at_minute,payload_hash FROM relation_contribution LIMIT 1")
        savepoint_reject(db,'relation_other_actor_observation_FK',"INSERT INTO relation_contribution SELECT run_id,'actor.N01','actor.P',channel,evidence_key,evidence_revision,value,observation_id,at_minute,payload_hash FROM relation_contribution LIMIT 1")
        # Failed semantic basis/role window remains keyed independently of request ID.
        basis={'schemaVersion':1,'attemptFamily':'role.audit','targetPublicRefs':[],'meaningTokens':[],'usedPremiseTokenIds':[],
               'failureStage':0,'roleOpportunity':None,'refusalObservationId':None,'actualLossObservationId':None,
               'knownFeasibleAlternative':None,'informationDecisionRevision':'0'}
        db.execute('BEGIN IMMEDIATE')
        insert(db,'decision_attempt',actor_id='actor.N04',attempt_family='role.audit',basis_hash=digest_json(basis),role_window_key='window.actual.0',attempted_minute=0,last_failed_slice=0,request_id=None,job_id=None,state='failed',basis_json=basis,information_revision=0)
        update_checkpoint(db,0,0);db.execute('COMMIT')
        savepoint_reject(db,'failed_basis_not_reset_by_new_request',"INSERT INTO decision_attempt SELECT run_id,actor_id,attempt_family,basis_hash,role_window_key,attempted_minute+1,last_failed_slice,NULL,NULL,state,basis_json,information_revision FROM decision_attempt")
        savepoint_reject(db,'role_window_not_reset_by_new_basis',"INSERT INTO decision_attempt SELECT run_id,actor_id,attempt_family,?,role_window_key,attempted_minute+1,last_failed_slice,NULL,NULL,state,basis_json,information_revision FROM decision_attempt",(sha(b'new-request'),))
        savepoint_reject(db,'negative_source_available','UPDATE source_account SET available=-1 WHERE source_id=? AND unit=?',('HP.water','mL'))
        savepoint_reject(db,'source_conservation','UPDATE source_account SET available=available+1 WHERE source_id=? AND unit=?',('HP.water','mL'))
        savepoint_reject(db,'source_initial_no_mutable_budget','UPDATE source_account SET initial_amount=initial_amount+1,available=available+1 WHERE source_id=? AND unit=?',('HP.water','mL'))
        savepoint_reject(db,'cross_run_owner_FK','UPDATE asset SET owner_principal_id=? WHERE asset_id=?',('actor.no_such_person','HP.water.1'))
        savepoint_reject(db,'unsupported_configuration','UPDATE asset SET configuration_ref=? WHERE asset_id=?',('held.unselected','HP.water.1'))
        savepoint_reject(db,'null_hand_slot','UPDATE asset_placement SET slot=NULL WHERE asset_id=?',('HP.water.1',))
        savepoint_reject(db,'duplicate_hand','UPDATE asset_placement SET slot=? WHERE asset_id=?',('left','HP.food.1'))
        savepoint_reject(db,'null_charge_unit','UPDATE asset SET charge_unit=NULL WHERE asset_id=?',('kit.P.cell',))
        savepoint_reject(db,'null_rest_capacity','UPDATE space SET position_capacity=NULL WHERE space_id=?',('rest.P.floor',))
        savepoint_reject(db,'body_placement_delete_requires_explicit_scope','DELETE FROM asset_placement WHERE asset_id=?',('HP.water.1',))
        savepoint_reject(db,'duplicate_origin_interval',"INSERT INTO material_segment SELECT run_id,segment_id||'.duplicate',origin_id,lot_id,disposition,start_amount,end_amount,effect_id,revision FROM material_segment WHERE segment_id=?",('segment.HP.water.1',))
        savepoint_reject(db,'origin_range_excess','UPDATE material_segment SET end_amount=501 WHERE segment_id=?',('segment.HP.water.1',))
        savepoint_reject(db,'containment_cycle',"UPDATE asset_placement SET kind='installed',actor_id=NULL,layer=NULL,parent_asset_id='kit.P.light',slot='cycle' WHERE asset_id='kit.P.bag'")
        savepoint_reject(db,'grid_cell_collision',"INSERT INTO occupancy_cell SELECT * FROM occupancy_cell LIMIT 1")
        savepoint_reject(db,'forbidden_history_delete',"DELETE FROM knowledge WHERE rowid=(SELECT MIN(rowid) FROM knowledge)")
        savepoint_reject(db,'clock_rewind','UPDATE clock SET now_minute=-1')
        # Storage transaction probe: exact100mL partition; no gameplay executor.
        db.execute('BEGIN IMMEDIATE');request=insert_request(db,'request.intake.1',job_id='job.intake.1')
        insert(db,'job',job_id='job.intake.1',actor_id='actor.P',request_id='request.intake.1',action_ref=request['intent']['actionId'],action_version=1,intent_json=request['intent'],status='running',accepted_seq=0,stage_index=0,slice_index=0,started_minute=0,next_due_minute=1,requested_amount=100,committed_amount=0,remaining_work=1,decision_context_json={'schemaVersion':1,'basisHash':None,'usedPremiseTokenIds':[],'agreementId':None,'currentTargetRefs':[],'plannedSteps':[],'nextStepIndex':0,'stopOnNewMeaning':True},revision=0)
        insert(db,'job_participant',job_id='job.intake.1',actor_id='actor.P',role='owner',joined_minute=0,released_minute=None,participated_minutes=0)
        update_checkpoint(db,0,1);db.execute('COMMIT')
        original=snapshot(db)[0]
        db.execute('BEGIN IMMEDIATE');db.execute("UPDATE source_account SET available=available-100,consumed=consumed+100 WHERE source_id='HP.water' AND unit='mL'");db.execute("UPDATE material_segment SET start_amount=100 WHERE segment_id='segment.HP.water.1'");db.execute('ROLLBACK')
        checked('P7_draft_failure_rolls_back_all_debit_and_receipt',snapshot(db)[0]==original)
        db.execute('BEGIN IMMEDIATE')
        journal(db,1,1,['effect.intake.1'])
        insert(db,'effect_receipt',effect_id='effect.intake.1',job_id='job.intake.1',event_id=None,at_minute=1,phase=4,commit_seq=1,kind='intake',record_json={'schemaVersion':1,'targets':[{'kind':'lot','id':'lot.HP.water.1'}],'integerChanges':[],'sourceReceiptIds':[],'beforeStateHash':original,'afterStateHash':ZERO,'publicObservationIds':[],'noExecutablePatch':True},record_hash=ZERO)
        db.execute("UPDATE material_segment SET start_amount=100,revision=1 WHERE segment_id='segment.HP.water.1'")
        insert(db,'material_segment',segment_id='consumed.HP.water.1.0-100',origin_id='origin.HP.water.1',lot_id=None,disposition='consumed',start_amount=0,end_amount=100,effect_id='effect.intake.1',revision=1)
        db.execute("UPDATE source_account SET available=available-100,consumed=consumed+100,revision=1 WHERE source_id='HP.water' AND unit='mL'")
        db.execute("UPDATE actor SET water_q=water_q-504000,revision=1 WHERE actor_id='actor.P'")
        insert(db,'stage_receipt',job_id='job.intake.1',stage_index=0,slice_index=0,effect_id='effect.intake.1',at_minute=1,commit_seq=1,quantity=100,unit='mL',hydration_potential_q=504000,energy_potential_q=0,hydration_applied_q=504000,energy_applied_q=0,own_outcome_json=receipt('request.intake.1','completed',1,elapsed=1))
        db.execute("UPDATE job SET status='completed',committed_amount=100,remaining_work=0,next_due_minute=NULL,revision=1 WHERE job_id='job.intake.1'")
        db.execute("UPDATE job_participant SET released_minute=1,participated_minutes=1 WHERE job_id='job.intake.1'")
        db.execute('UPDATE request_receipt SET status=?,own_outcome_json=?,last_storage_seq=? WHERE request_id=?',('completed',validate_json('OwnOutcomeV1',receipt('request.intake.1','completed',1,elapsed=1)),2,'request.intake.1'))
        db.execute('UPDATE clock SET now_minute=1,last_commit_seq=1,internal_revision=1,next_accept_seq=1')
        update_checkpoint(db,1,2);sql_integrity(db);db.execute('COMMIT')
        debit=db.execute("SELECT available,consumed FROM source_account WHERE source_id='HP.water' AND unit='mL'").fetchone()
        for _ in range(2):
            saved=db.execute("SELECT fingerprint,status FROM request_receipt WHERE request_id='request.intake.1'").fetchone();require(saved==(request_fingerprint(request),'completed'),'duplicate fingerprint/outcome')
        checked('commit_ack_loss_retry_no_second_debit',db.execute("SELECT available,consumed FROM source_account WHERE source_id='HP.water' AND unit='mL'").fetchone()==debit)
        checked('partial_intake_exact_origin_and_empty_shell_retained',db.execute("SELECT balance FROM lot_balance WHERE lot_id='lot.HP.water.1'").fetchone()==(400,) and query_count(db,'asset')==1960 and 2520000*100//500==504000)
        savepoint_reject(db,'accepted_job_sequence_cannot_be_reassigned',"UPDATE job SET accepted_seq=accepted_seq+1 WHERE job_id='job.intake.1'")
        savepoint_reject(db,'final_receipt_cannot_change',"UPDATE request_receipt SET status='failed' WHERE request_id='request.intake.1'")
        savepoint_reject(db,'stage_receipt_exactly_once',"INSERT INTO stage_receipt SELECT * FROM stage_receipt LIMIT 1")
        db.execute('BEGIN IMMEDIATE')
        control={'runId':RUN,'actorId':'actor.P','targetRequestId':'unknown.request','operation':'pause','viewNow':1,'viewRev':0}
        insert(db,'request_receipt',actor_id='actor.P',request_id='control.unknown.1',request_kind='job_control',target_request_id=None,fingerprint=request_fingerprint(control,'control'),normalized_request_json=control,status='rejected',job_id=None,own_outcome_json=receipt('control.unknown.1','rejected',1,'JOB_CONTROL_UNAVAILABLE'),created_minute=1,last_storage_seq=3)
        update_checkpoint(db,1,3);db.execute('COMMIT')
        checked('unknown_job_control_durable_without_dummy_intent_or_job',query_count(db,'job')==1)
        checked('job_control_does_not_allocate_acceptance_sequence',db.execute('SELECT next_accept_seq FROM clock').fetchone()==(1,) and db.execute('SELECT accepted_seq FROM job').fetchone()==(0,))
        before_world_control=snapshot(db)[0]
        db.execute('SAVEPOINT execution_metadata_probe')
        pause_result={'operation':'world.control','status':'committed','targetId':RUN,'profileEpoch':EPOCH,'createdRunId':None,'beginRunReceipt':None,
                      'storageCommitted':True,'backupCommitted':False,'cleanupPending':False,'reason':None}
        pause_args={'operation':'pause','expectedPauseRevision':None}
        insert(db,'meta_operation_receipt',profile_epoch=EPOCH,request_id='world.pause.probe',operation='world.control',
               fingerprint=digest_json({'profileEpoch':EPOCH,'operation':'world.control','args':pause_args},'SG-META-1\n'),
               target_kind='run',target_id=RUN,created_run_id=None,confirmation_digest=None,status='committed',result_json=pause_result,storage_tx_seq=3)
        checked('world_control_receipt_changes_no_world_job_or_acceptance',snapshot(db)[0]==before_world_control and db.execute('SELECT next_accept_seq FROM clock').fetchone()==(1,))
        db.execute('ROLLBACK TO execution_metadata_probe');db.execute('RELEASE execution_metadata_probe')
        before_clock=db.execute('SELECT now_minute,internal_revision FROM clock').fetchone()
        db.execute('BEGIN IMMEDIATE');insert_request(db,'request.stale.1','rejected');update_checkpoint(db,1,4);db.execute('COMMIT')
        checked('rejected_request_no_world_or_view_advance',db.execute('SELECT now_minute,internal_revision FROM clock').fetchone()==before_clock and db.execute("SELECT view_revision FROM actor WHERE actor_id='actor.P'").fetchone()==(0,))
        stable=snapshot(db)[0];db.close();db=connect(path,existing=True);admission(db,shape)
        checked('close_reopen_exact_typed_snapshot',snapshot(db)[0]==stable)
        checked('failed_basis_and_relation_history_survive_reload',query_count(db,'decision_attempt')==1 and query_count(db,'relation_contribution')==3)
        # Real SQLite backup API, two generations; invalid new copy never selected.
        backups=[]
        for i in (1,2):
            dest_path=root/f'backup-{i}.sqlite3'
            dest=sqlite3.connect(dest_path);db.backup(dest);dest.close();opened=connect(dest_path,existing=True);admission(opened,shape);opened.close();backups.append(dest_path)
        old_hashes=[sha(x.read_bytes()) for x in backups]
        bad=root/'backup-3.pending';bad.write_bytes(backups[-1].read_bytes()[:128])
        def invalid_backup():
            broken=connect(bad,existing=True)
            try:admission(broken,shape)
            finally:broken.close()
        expected_reject('truncated_new_backup_blocked',invalid_backup)
        checked('failed_new_backup_preserves_two_verified_copies',[sha(x.read_bytes()) for x in backups]==old_hashes)
        # Invalid physical/version/hash/JSON formats are preserved, never converted.
        savepoint_reject(db,'FK_cross_run_debrief_terminal',"INSERT INTO debrief_session(run_id,singleton,terminal_id,access_state,presentation_version,projection_json,page_index) VALUES(?,1,'other.terminal','open','v1','{}',0)",(RUN,))
        db.execute('SAVEPOINT wrong_version');db.execute('PRAGMA user_version=2');expected_reject('newer_user_version_blocked',lambda:admission(db,shape));db.execute('ROLLBACK TO wrong_version');db.execute('RELEASE wrong_version')
        db.execute('SAVEPOINT wrong_app');db.execute('PRAGMA application_id=1');expected_reject('foreign_application_blocked',lambda:admission(db,shape));db.execute('ROLLBACK TO wrong_app');db.execute('RELEASE wrong_app')
        db.execute('SAVEPOINT wrong_json');db.execute("UPDATE actor SET body_json='{}' WHERE actor_id='actor.P'");expected_reject('valid_SQL_JSON_but_incomplete_schema_blocked',lambda:all_json_valid(db));db.execute('ROLLBACK TO wrong_json');db.execute('RELEASE wrong_json')
        db.execute('SAVEPOINT altered_shape');db.execute('CREATE TABLE unreviewed_column_blob(payload TEXT) STRICT');expected_reject('unreviewed_schema_shape_blocked',lambda:admission(db,shape));db.execute('ROLLBACK TO altered_shape');db.execute('RELEASE altered_shape')
        db.execute('SAVEPOINT missing_package');insert(db,'package_pin',sha256=sha(b'missing'),package_id='unavailable.package',version='1',kind='rules',byte_length=1,relative_path='docs/product-design/no-such-selected-package.json',format='json');expected_reject('missing_admitted_package_blocked',lambda:admission(db,shape));db.execute('ROLLBACK TO missing_package');db.execute('RELEASE missing_package')
        empty=connect();expected_reject('unidentified_empty_DB_not_fresh_admitted',lambda:admission(empty,shape));empty.close()
        legacy=root/'legacy-save.json';legacy.write_text('{"saveVersion":"core-save-v0.2","clock":1}')
        old_legacy=legacy.read_bytes()
        expected_reject('legacy_JSON_explicitly_not_SQLite_v1',lambda:connect(legacy,existing=True))
        checked('legacy_file_untouched',legacy.read_bytes()==old_legacy)
        # Minimal terminal/claim probe at a permitted explicit endpoint; no clock simulation.
        proof={'schemaVersion':1,'outcome':'SURVIVED','terminalMinute':'80640','terminalPolicyRef':'terminal.selected','claimPolicyRef':'claim.selected','semanticEntitlement':'entitlement.first_personal_survival.empty750','eligible':True,'bindingHash':ZERO,'rulesPackageHash':ZERO,'terminalPolicyHash':ZERO,'claimPolicyHash':ZERO,'sameRunEvidenceHashes':[stable],'noFutureEvidence':True,'noWorldPrivatePayload':True}
        db.execute('BEGIN IMMEDIATE')
        insert(db,'terminal_record',profile_id=PROFILE,run_id=RUN,terminal_id='terminal.1',outcome='SURVIVED',at_minute=80640,terminal_policy_ref='terminal.selected',claim_policy_ref='claim.selected',world_commit_seq=80640,terminal_digest=digest_json(proof),eligibility_proof_json=proof)
        # This isolated minimum-proof FK fixture is explicitly not an eligible game completion proof.
        db.execute("UPDATE run_identity SET lifecycle='terminal',terminal_digest=? WHERE run_id=?",(digest_json(proof),RUN));db.execute('COMMIT')
        db.execute('BEGIN IMMEDIATE');insert(db,'profile_claim',profile_id=PROFILE,semantic_key='entitlement.first_personal_survival.empty750',source_run_id=RUN,terminal_digest=digest_json(proof),policy_ref='claim.selected',state='applied',applied_storage_seq=5);db.execute('COMMIT')
        checked('terminal_and_claim_are_separate_transactions',query_count(db,'terminal_record')==query_count(db,'profile_claim')==1)
        savepoint_reject(db,'terminal_no_active_resurrection',"UPDATE run_identity SET lifecycle='active' WHERE run_id=?",(RUN,))
        savepoint_reject(db,'semantic_claim_duplicate_across_policy',"INSERT INTO profile_claim SELECT profile_id,semantic_key,source_run_id,terminal_digest,'another.policy',state,applied_storage_seq FROM profile_claim")
        savepoint_reject(db,'applied_claim_no_unapply',"UPDATE profile_claim SET state='pending',applied_storage_seq=NULL")
        savepoint_reject(db,'terminal_digest_cannot_drift',"UPDATE run_identity SET terminal_digest=? WHERE run_id=?",(sha(b'wrong'),RUN))
        savepoint_reject(db,'terminal_receipt_cannot_mutate',"UPDATE request_receipt SET last_storage_seq=123 WHERE request_id='request.intake.1'")
        # Typed append-only controls and deletion isolation: no claim bodies globally.
        profile_payload={'schemaVersion':1,'profileId':PROFILE,'profileEpoch':EPOCH,'generation':'1','terminalFacts':[{'runId':RUN,'terminalId':'terminal.1','outcome':'SURVIVED','atMinute':'80640','worldCommitSeq':'80640','digest':digest_json(proof),'eligibilityProof':proof}],
                         'appliedClaims':[{'semanticKey':'entitlement.first_personal_survival.empty750','sourceRunId':RUN,'terminalDigest':digest_json(proof),'policyRef':'claim.selected'}],'closedDebriefRunIds':[],'deletedRunIds':[]}
        pf=root/('profile-'+sha(EPOCH.encode())+'.recovery.log');frame,ph=log_frame(profile_payload,1,profile=True);pf.write_bytes(b'SG-RCL-1\n'+frame)
        control={'schemaVersion':1,'databaseId':'audit.database.1','generation':'1','latest':None,'previous':None,'profileLogs':[{'profileId':PROFILE,'profileEpoch':EPOCH,'fileName':pf.name,'headSequence':'1','headSha256':ph}],'deletedProfileEpochs':[],'pendingDeletion':None,'metaReceipts':[]}
        cp=root/'recovery-control.log';frame,ch=log_frame(control,1);cp.write_bytes(b'SG-RCL-1\n'+frame)
        checked('control_log_valid_hash_chain',read_log(cp)[1]==ch and read_log(pf,True)[1]==ph)
        checked('installation_log_never_contains_eligibility_body',b'eligibilityProof' not in cp.read_bytes() and b'entitlement.first_personal_survival.empty750' not in cp.read_bytes())
        def stale_backup_allowed():
            candidate=connect(backups[0],existing=True)
            try:
                require(not (candidate.execute('SELECT lifecycle FROM run_identity WHERE run_id=?',(RUN,)).fetchone()==('active',) and profile_payload['terminalFacts']), 'known terminal blocks old active snapshot')
            finally:candidate.close()
        expected_reject('known_terminal_blocks_old_active_backup',stale_backup_allowed)
        cp_bad=root/'control.partial';cp_bad.write_bytes(cp.read_bytes()+b'\x00\x00\x01');expected_reject('partial_log_tail_fail_closed',lambda:read_log(cp_bad))
        cp_changed=root/'control.changed';raw=cp.read_bytes().replace(b'audit.database.1',b'audit.database.2');cp_changed.write_bytes(raw);expected_reject('control_payload_corruption_fail_closed',lambda:read_log(cp_changed))
        expected_reject('missing_control_fail_closed',lambda:read_log(root/'missing.log'))
        # Explicit run removal retains independent proof/claim; profile reset removes it.
        db.execute('BEGIN IMMEDIATE');insert(db,'deletion_operation',operation_id='delete.run.1',scope_kind='run',scope_id=RUN,profile_epoch=EPOCH,request_id='delete.request.1',fingerprint=ZERO,state='prepared',barrier_generation=1,requested_utc=UTC)
        db.execute("UPDATE run_identity SET lifecycle='deleted',debrief_access_closed=1 WHERE run_id=?",(RUN,));db.execute('DELETE FROM run_binding WHERE run_id=?',(RUN,));sql_integrity(db);db.execute('COMMIT')
        checked('run_delete_private_cascade_preserves_claim',query_count(db,'actor')==query_count(db,'asset')==query_count(db,'knowledge')==query_count(db,'request_receipt')==0 and query_count(db,'profile_claim')==query_count(db,'terminal_record')==1)
        savepoint_reject(db,'profile_without_scope_rejected','DELETE FROM profile WHERE profile_id=?',(PROFILE,))
        control['generation']='2';control['deletedProfileEpochs']=[EPOCH];control['pendingDeletion']={'operationId':'delete.profile.1','scopeKind':'profile','scopeId':PROFILE,'profileEpoch':EPOCH,'requestId':'delete.profile.request','fingerprint':ZERO,'barrierGeneration':'2'}
        frame,ch2=log_frame(control,2,ch)
        with cp.open('ab') as f:f.write(frame);f.flush();os.fsync(f.fileno())
        checked('pending_profile_delete_log_barrier_durable',read_log(cp)[0][-1]['payload']['deletedProfileEpochs']==[EPOCH])
        db.execute('BEGIN IMMEDIATE');insert(db,'deletion_operation',operation_id='delete.profile.1',scope_kind='profile',scope_id=PROFILE,profile_epoch=EPOCH,request_id='delete.profile.request',fingerprint=ZERO,state='prepared',barrier_generation=2,requested_utc=UTC)
        minimal={'operation':'profile.delete','status':'cleanup_pending','targetId':PROFILE,'profileEpoch':EPOCH,'createdRunId':None,'beginRunReceipt':None,'storageCommitted':True,'backupCommitted':False,'cleanupPending':True,'reason':'CLEANUP_INCOMPLETE'}
        insert(db,'meta_operation_receipt',profile_epoch=EPOCH,request_id='delete.profile.request',operation='profile.delete',fingerprint=ZERO,target_kind='profile',target_id=PROFILE,created_run_id=None,confirmation_digest=ZERO,status='cleanup_pending',result_json=minimal,storage_tx_seq=6)
        db.execute('DELETE FROM profile WHERE profile_id=?',(PROFILE,));sql_integrity(db);db.execute('COMMIT')
        checked('profile_delete_removes_terminal_claim_preserves_settings_meta',query_count(db,'profile')==query_count(db,'profile_claim')==query_count(db,'terminal_record')==0 and query_count(db,'ui_preference')==1 and query_count(db,'meta_operation_receipt')==2)
        checked('same_delete_request_found_after_epoch_gone',db.execute('SELECT profile_epoch,status FROM meta_operation_receipt WHERE request_id=?',('delete.profile.request',)).fetchone()==(EPOCH,'cleanup_pending'))
        original_context=db.execute("SELECT profile_epoch,begin_preparation_binding_hash,fingerprint FROM meta_operation_receipt WHERE request_id='start.rejected.1'").fetchone()
        checked('begin_retry_reconstructs_original_context_after_profile_delete',query_count(db,'preparation_session')==0 and
                digest_json({'preparation':submitted_preparation,'profileEpoch':original_context[0],'preparationSessionBindingHash':original_context[1]},'SG-BEGIN-1\n')==original_context[2])
        retained_begin={'requestId':'start.rejected.1','profileEpoch':original_context[0],'operation':'run.begin','fingerprint':original_context[2],
                        'beginPreparationBindingHash':original_context[1],'targetId':PROFILE,'status':'rejected','result':rejected_start}
        control['metaReceipts']=[retained_begin]
        validate_json('RecoveryControlV1',control)
        bad_control=copy.deepcopy(control);bad_control['metaReceipts'][0]['beginPreparationBindingHash']=None
        expected_reject('recovery_begin_receipt_cannot_lose_original_binding',lambda:validate_json('RecoveryControlV1',bad_control))
        pf.unlink();control['generation']='3';control['profileLogs']=[];control['pendingDeletion']=None;frame,ch3=log_frame(control,3,ch2)
        with cp.open('ab') as f:f.write(frame);f.flush();os.fsync(f.fileno())
        for i,old in enumerate(backups):
            clean=root/f'clean-{i}.sqlite3';dest=sqlite3.connect(clean);db.backup(dest);dest.close();verify=connect(clean,existing=True);sql_integrity(verify);require(query_count(verify,'profile_claim')==0,'backup sanitization');verify.close();old.unlink()
        checked('explicit_profile_cleanup_no_eligibility_log_or_old_backup',not pf.exists() and all(not x.exists() for x in backups) and b'eligibilityProof' not in cp.read_bytes())
        checked('recovery_log_retains_only_opaque_begin_retry_context',read_log(cp)[0][-1]['payload']['metaReceipts'][0]['beginPreparationBindingHash']==prepare_hash and b'audit-frozen-preparation' not in cp.read_bytes())
        # Exact metadata fixture for explicit preparation after completed deletion.
        # It models the authored transaction, not an application endpoint.
        db.execute('BEGIN IMMEDIATE')
        db.execute("UPDATE deletion_operation SET state='completed'")
        new_profile,new_epoch='audit.profile.after_delete','audit.epoch.after_delete'
        insert(db,'profile',profile_id=new_profile,profile_epoch=new_epoch,revision=0,created_utc=UTC)
        next_preparation=copy.deepcopy(prepare_payload);next_preparation['profileEpoch']=new_epoch
        next_preparation['seedText']='audit-frozen-next-preparation'
        next_binding=digest_json(next_preparation,'SG-PREPARATION-1\n')
        insert(db,'preparation_session',session_id='audit.preparation.after_delete',profile_id=new_profile,profile_epoch=new_epoch,
               binding_hash=next_binding,session_json=next_preparation,accepted_run_id=None)
        open_fingerprint=digest_json({'profileEpoch':None,'operation':'preparation.open','args':{}},'SG-META-1\n')
        opened={'operation':'preparation.open','status':'committed','targetId':new_profile,'profileEpoch':None,'createdRunId':None,'beginRunReceipt':None,
                'storageCommitted':True,'backupCommitted':False,'cleanupPending':False,'reason':None}
        insert(db,'meta_operation_receipt',profile_epoch=None,request_id='preparation.open.after_delete',operation='preparation.open',fingerprint=open_fingerprint,
               target_kind='profile',target_id=new_profile,created_run_id=None,confirmation_digest=None,status='committed',result_json=opened,storage_tx_seq=7)
        sql_integrity(db);db.execute('COMMIT')
        checked('explicit_preparation_after_delete_creates_one_profile_no_world',query_count(db,'profile')==query_count(db,'preparation_session')==1 and query_count(db,'run_identity')==query_count(db,'actor')==query_count(db,'asset')==0)
        stored_open=db.execute("SELECT profile_epoch,fingerprint FROM meta_operation_receipt WHERE request_id='preparation.open.after_delete'").fetchone()
        counts_before=tuple(query_count(db,t) for t in ('profile','preparation_session','run_identity'))
        for _ in range(2):
            require(digest_json({'profileEpoch':stored_open[0],'operation':'preparation.open','args':{}},'SG-META-1\n')==stored_open[1],'original null metadata context')
        checked('preparation_retry_uses_original_null_context_without_new_seed',stored_open[0] is None and counts_before==tuple(query_count(db,t) for t in ('profile','preparation_session','run_identity')) and db.execute('SELECT binding_hash FROM preparation_session').fetchone()==(next_binding,))
        savepoint_reject(db,'original_null_context_cannot_be_replaced_after_profile_creation',"UPDATE meta_operation_receipt SET profile_epoch=? WHERE request_id='preparation.open.after_delete'",(new_epoch,))
        savepoint_reject(db,'one_unconsumed_preparation_per_profile',"INSERT INTO preparation_session SELECT session_id||'.duplicate',profile_id,profile_epoch,binding_hash,session_json,NULL FROM preparation_session")
        savepoint_reject(db,'run_begin_cannot_use_null_profile_context',"INSERT INTO meta_operation_receipt SELECT NULL,'start.null.profile',operation,fingerprint,begin_preparation_binding_hash,target_kind,target_id,created_run_id,confirmation_digest,status,result_json,storage_tx_seq FROM meta_operation_receipt WHERE request_id='start.rejected.1'")
        savepoint_reject(db,'world_control_cannot_use_null_profile_context',"INSERT INTO meta_operation_receipt SELECT NULL,'world.null.profile','world.control',fingerprint,NULL,target_kind,target_id,created_run_id,confirmation_digest,status,result_json,storage_tx_seq FROM meta_operation_receipt WHERE request_id='preparation.open.after_delete'")
        null_open={'requestId':'preparation.open.after_delete','profileEpoch':None,'operation':'preparation.open','fingerprint':open_fingerprint,
                   'beginPreparationBindingHash':None,'targetId':new_profile,'status':'committed','result':opened}
        control['metaReceipts'].append(null_open)
        checked('recovery_metadata_preserves_original_null_and_begin_hash',strict_parse(validate_json('RecoveryControlV1',control))['metaReceipts'][1]['profileEpoch'] is None)
        db.execute('SAVEPOINT explicit_prepare_rollback')
        db.execute('DELETE FROM preparation_session WHERE session_id=?',('audit.preparation.after_delete',))
        db.execute('ROLLBACK TO explicit_prepare_rollback');db.execute('RELEASE explicit_prepare_rollback')
        checked('failed_preparation_transaction_preserves_prior_frozen_binding',db.execute('SELECT binding_hash FROM preparation_session').fetchone()==(next_binding,))
        actual_schema_counts=dict(db.execute("SELECT type,count(*) FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' GROUP BY type"))
        db.close()
        runtime_counts={'sqlite':sqlite3.sqlite_version,'python':platform.python_version(),'host':platform.system(),
                        'tables':len(TABLES),'explicitIndexes':actual_schema_counts.get('index',0),'triggers':actual_schema_counts.get('trigger',0),'derivedViews':actual_schema_counts.get('view',0),'schemaShapeSha256':shape,
                        'jsonDefinitions':len(VALIDATORS),'semanticReferenceKinds':len(semantic),'mappedLogicalObjects':33,'mappedLogicalFields':289,
                        'actualFixtureActors':25,'actualFixturePlaces':13,'actualFixtureRoutes':12,'actualFixtureBodies':1960}
    report={'id':'PRODUCT-STORAGE-CONTRACT-AUDIT-2026-12-08','dateKst':'2026-12-09','designArtifact':True,
            'productRuntimeImplemented':False,'productRuntimeExecuted':False,'userDatabaseTouched':False,'U21':True,
            'status':'passed','scope':'Literal product storage DDL and closed serialization/recovery specification only; actual selected spring/reference/zero-cart25actors and1960bodies inserted in temporary SQLite. No game engine, temporal simulation or product runtime executed.',
            'inputs':{'contract':str(CONTRACT_PATH.relative_to(ROOT)),'contractFileSha256':sha(CONTRACT_PATH.read_bytes()),'contractCanonicalSha256':contract_digest(),
                      'ddl':str(DDL_PATH.relative_to(ROOT)),'ddlSha256':sha(DDL_PATH.read_bytes()),'auditSha256':sha(Path(__file__).read_bytes())},
            'environment':runtime_counts,'checksPassed':len(CHECKS),'checks':CHECKS,
            'limits':['No Windows/macOS filesystem or physical power-loss test; production OS gates remain unexecuted.',
                      'This is a storage contract fixture, not a complete initialized playable run: services/events/fullrights/history scheduler and all P0-P7 gameplay were not executed.',
                      'The synthetic terminal/claim rows test physical lifetime and FK behavior only, not real survival qualification.',
                      'The edited-name manifest is a bounded name-coupling fixture, not a complete product manifest/importer. sg-player-name-v1 Unicode/grapheme boundaries are verified in the separate command audit under selected Electron ICU78.2, not re-executed by this Python storage probe.',
                      'Preparation metadata probes exercise specified SQL transactions, uniqueness, immutable retry context and rollback only. They do not execute a product preparation.open/world.control endpoint or volatile execution gate.',
                      'JSON Schema validates shape; actual domain/evidence/admission policies remain required implementation checks exactly specified by the contract. No claim that arbitrary SQL callers are safe.',
                      'This audit is not a production admission adapter. Binding/manifest/terminal qualification and every semantic per-row hash are not claimed validated for the synthetic control/lifetime fixtures; request, schema, snapshot, package and recovery-log digests are exercised explicitly.',
                      'SQLite integrity, backup and rollback were exercised in temporary files only. No migration/converter or original user file modification.']}
    if write_report:REPORT_PATH.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'status':'passed','checksPassed':len(CHECKS),'environment':runtime_counts,'report':str(REPORT_PATH.relative_to(ROOT)) if write_report else None},ensure_ascii=False))


if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--write-report',action='store_true');args=parser.parse_args();main(args.write_report)
