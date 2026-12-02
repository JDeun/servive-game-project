"""U144 research only. Raw source and transferred sample are not committed; aggregate output only."""
import argparse
import hashlib
import json
import math
from collections import Counter
from datetime import date
from itertools import combinations
from pathlib import Path

import pyproj
import shapely
from pyproj import Transformer
from shapely.geometry import MultiPolygon, Point, Polygon, box
from shapely.ops import transform
from shapely.strtree import STRtree

BLOB = '55645f9c70228829c22010af6cea62b89eb723cf'
SOURCE = 'urbantraverse/map3d-korea@6b82055b831847c22ef0f35bb23dbede78659a0b/pilots/daechang-dong/vworld_daechang.json'
SAMPLE_FNV = 'f0c52b47'
FWD = Transformer.from_crs('EPSG:4326', 'EPSG:5179', always_xy=True)
BACK = Transformer.from_crs('EPSG:5179', 'EPSG:4326', always_xy=True)


def fnv(data):
    h = 2166136261
    for b in data:
        h = ((h ^ b) * 16777619) & 0xffffffff
    return f'{h:08x}'


def ring_ok(r):
    return (isinstance(r, list) and len(r) >= 4 and r[0] == r[-1]
            and all(isinstance(p, list) and len(p) == 2
                    and all(isinstance(n, (int, float)) and not isinstance(n, bool) and math.isfinite(n) for n in p)
                    and -180 <= p[0] <= 180 and -90 <= p[1] <= 90 for p in r)
            and len({tuple(p) for p in r[:-1]}) >= 3)


def bounds(r):
    return min(p[0] for p in r), min(p[1] for p in r), max(p[0] for p in r), max(p[1] for p in r)


def intersects_bounds(a, b):
    return a[0] <= b[2] and a[2] >= b[0] and a[1] <= b[3] and a[3] >= b[1]


def source_rings(path):
    raw = path.read_bytes()
    if hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest() != BLOB:
        raise ValueError('source blob mismatch')
    features = json.loads(raw)
    # Deliberately restricted to the pinned source schema. Do not silently drop holes/parts.
    rings = []
    for i, f in enumerate(features):
        g = f['geometry']
        c = g['coordinates']
        if g['type'] != 'MultiPolygon' or len(c) != 1 or len(c[0]) != 1 or not ring_ok(c[0][0]):
            raise ValueError('unexpected pinned-source geometry schema')
        rings.append((i, c[0][0]))
    return rings


def select_sample(rings):
    bb = [bounds(r) for _, r in rings]
    pairs = [(i, j) for i, j in combinations(range(len(bb)), 2) if intersects_bounds(bb[i], bb[j])]
    keep = {i for k in range(6) for i in pairs[k * (len(pairs)-1) // 5]}
    keep.update(k * (len(rings)-1) // 7 for k in range(8))
    keep.add(max(range(len(rings)), key=lambda i: len(rings[i][1])))
    keep.update(i for i, (_, r) in enumerate(rings) if len({tuple(p) for p in r[:-1]}) != len(r)-1)
    return [rings[i] for i in sorted(keep)]


def pairset(gs):
    if not gs:
        return set()
    return {(int(i), int(j)) for i, j in STRtree(gs).query(gs).T if i < j}


def classify_point(p, gs):
    # Explicitly separate strict interior, boundary and ambiguity; never select arbitrary nearest.
    found = [gs[int(i)] for i in STRtree(gs).query(p)] if gs else []
    inside = sum(g.contains(p) for g in found)
    boundary = sum(g.covers(p) and not g.contains(p) for g in found)
    return 'multiple' if inside+boundary > 1 else 'inside' if inside else 'boundary' if boundary else 'outside'


def audit(rings):
    if any(not ring_ok(r) for _, r in rings) or len({i for i, _ in rings}) != len(rings):
        raise ValueError('sample structure or ordinal mismatch')
    src = [MultiPolygon([Polygon(r)]) for _, r in rings]
    geographic_valid = sum(g.is_valid and not g.is_empty for g in src)
    projected = [transform(FWD.transform, g) for g in src]
    valid = [g for s, g in zip(src, projected) if s.is_valid and g.is_valid and not g.is_empty and math.isfinite(g.area) and g.area > 0]
    pair = pairset(valid)
    brute = {(i,j) for i,j in combinations(range(len(valid)),2) if intersects_bounds(valid[i].bounds,valid[j].bounds)}
    relation = Counter(dict.fromkeys(('equal','touch','positive_area','disjoint','other_zero_area'), 0))
    for i,j in sorted(pair):
        a,b = valid[i],valid[j]
        if a.equals(b): rel = 'equal'
        elif a.touches(b): rel = 'touch'
        elif a.disjoint(b): rel = 'disjoint'
        elif a.intersection(b).area > 0: rel = 'positive_area'
        else: rel = 'other_zero_area'
        relation[rel] += 1
    # This is a numerical roundtrip check, not survey accuracy.
    err = 0.0
    for _, r in rings:
        x,y = FWD.transform([p[0] for p in r], [p[1] for p in r], errcheck=True)
        lon,lat = BACK.transform(x,y,errcheck=True)
        err = max(err, max(abs(a-p[0]) for a,p in zip(lon,r)), max(abs(a-p[1]) for a,p in zip(lat,r)))
    return {'records':len(rings), 'vertices_including_closure':sum(len(r) for _,r in rings),
            'geographic_valid':geographic_valid, 'projected_admitted_for_research':len(valid),
            'quarantined':len(rings)-len(valid), 'geographic_bbox_pairs':len(pairset(src)),
            'projected_bbox_pairs':len(pair), 'bbox_index_matches_brute_force':pair==brute,
            'pair_relations':dict(relation), 'roundtrip_max_abs_degree_error':err,
            'point_self_representative_inside':sum(g.contains(g.representative_point()) for g in valid),
            'source_crs':'EPSG:4326 (publisher request code; original response CRS metadata unavailable)',
            'metric_crs':'EPSG:5179', 'actual_same_entity_confirmed':0}


def gate(level, sources, max_lag_days):
    required = {'osm'} if level == 'L1' else {'osm','geometry','registry','business'} if level == 'L2' else None
    if required is None or type(max_lag_days) is not int or max_lag_days < 0:
        raise ValueError('explicit level and time policy required')
    reasons = []
    dates, scopes = [], []
    for role in sorted(required):
        s = sources.get(role)
        if not s:
            reasons.append(role+':missing'); continue
        for field in ('official_or_approved_origin','byte_hash_verified','rights_approved','complete_for_scope','quality_verified'):
            if s.get(field) is not True: reasons.append(role+':'+field)
        if not s.get('scope'): reasons.append(role+':scope')
        else: scopes.append(s['scope'])
        try: dates.append(date.fromisoformat(s['snapshot_date']))
        except (ValueError, TypeError, KeyError): reasons.append(role+':snapshot_date')
    if len(set(scopes)) > 1: reasons.append('scope_mismatch')
    if dates and (max(dates)-min(dates)).days > max_lag_days: reasons.append('snapshot_lag')
    return {'admission':'blocked' if reasons else 'eligible_for_further_compile_review', 'reasons':sorted(reasons)}


def selftest():
    checks=[]
    def ck(name, ok):
        if not ok: raise AssertionError(name)
        checks.append(name)
    a,b,c = box(0,0,2,2), box(2,0,4,2), box(1,1,3,3)
    h = Polygon([(0,0),(6,0),(6,6),(0,6),(0,0)], holes=[[(2,2),(4,2),(4,4),(2,4),(2,2)]])
    ck('inside', classify_point(Point(.5,.5),[a])=='inside')
    ck('boundary_not_inside', classify_point(Point(2,1),[a])=='boundary')
    ck('multiple_not_nearest', classify_point(Point(1.5,1.5),[a,c])=='multiple')
    ck('shared_boundary_multiple', classify_point(Point(2,1),[a,b])=='multiple')
    ck('hole_outside', classify_point(Point(3,3),[h])=='outside')
    ck('hole_boundary', classify_point(Point(2,3),[h])=='boundary')
    ck('outside', classify_point(Point(9,9),[a])=='outside')
    ck('touch_vs_positive_area', a.touches(b) and a.intersection(b).area==0 and a.intersection(c).area>0)
    ck('duplicate_geometry_not_identity', a.equals(Polygon(list(reversed(a.exterior.coords)))) and len(pairset([a,a]))==1)
    invalid = [(0,[[127,37],[127.001,37.001],[127,37.001],[127.001,37],[127,37]])]
    iv=audit(invalid)
    ck('invalid_polygon_quarantined_without_repair', iv['quarantined']==1 and iv['projected_admitted_for_research']==0)
    ck('unclosed_ring_rejected', not ring_ok([[0,0],[1,0],[1,1],[0,1]]))
    ck('bad_coordinate_rejected', not ring_ok([[0,0],[1,0],[1,91],[0,0]]))
    good=dict(official_or_approved_origin=True,byte_hash_verified=True,rights_approved=True,complete_for_scope=True,quality_verified=True,scope='synthetic-A',snapshot_date='2026-12-01')
    sources={k:dict(good) for k in ('osm','geometry','registry','business')}
    ck('L1_explicit_scope', gate('L1',{'osm':good},31)['admission']=='eligible_for_further_compile_review')
    ck('L2_complete_evidence_only_eligible', gate('L2',sources,31)['admission']=='eligible_for_further_compile_review')
    ck('L2_missing_business_blocked', 'business:missing' in gate('L2',{k:v for k,v in sources.items() if k!='business'},31)['reasons'])
    ck('rights_missing_blocked', 'osm:rights_approved' in gate('L1',{'osm':dict(good,rights_approved=False)},31)['reasons'])
    ck('scope_mismatch_blocked', 'scope_mismatch' in gate('L2',{**sources,'business':dict(good,scope='synthetic-B')},31)['reasons'])
    ck('date_lag_blocked', 'snapshot_lag' in gate('L2',{**sources,'business':dict(good,snapshot_date='2026-09-01')},31)['reasons'])
    ck('unknown_date_blocked', 'osm:snapshot_date' in gate('L1',{'osm':dict(good,snapshot_date=None)},31)['reasons'])
    return {'passed':len(checks),'total':len(checks),'names':checks}


def main():
    p=argparse.ArgumentParser(); group=p.add_mutually_exclusive_group(required=True)
    group.add_argument('--source',type=Path); group.add_argument('--sample',type=Path)
    args=p.parse_args()
    if args.source:
        rings=source_rings(args.source); sample=select_sample(rings)
        full=audit(rings); mode='native_full_pinned_source'
    else:
        raw=args.sample.read_bytes().strip()
        if fnv(raw)!=SAMPLE_FNV: raise ValueError('transferred sample checksum mismatch')
        sample=json.loads(raw); full=None; mode='native_transferred_sample_only'
    evidence={'geometry':{'official_or_approved_origin':False,'byte_hash_verified':True},'registry':{'official_or_approved_origin':False,'byte_hash_verified':True},'business':{'official_or_approved_origin':False}}
    result={'study':'U144','mode':mode,'source':SOURCE,'blob':BLOB,'versions':{'shapely':shapely.__version__,'GEOS':shapely.geos_version_string,'pyproj':pyproj.__version__,'PROJ':pyproj.proj_version_str},'sample':audit(sample),'full_native_audit':full,'synthetic_checks':selftest(),'actual_evidence_gate':{'L1':gate('L1',evidence,31),'L2':gate('L2',evidence,31)},'policy_note':'31-day lag is an illustrative test parameter, not an approved production policy; no package or manifest generated'}
    print(json.dumps(result,ensure_ascii=False,indent=2,sort_keys=True))


if __name__=='__main__': main()
