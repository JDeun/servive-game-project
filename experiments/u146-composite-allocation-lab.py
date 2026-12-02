"""U146: bounded research-only joint allocation, not a gameplay or purchase policy."""
import hashlib
import itertools
import json
import random
import sys
from pathlib import Path

import numpy as np
import scipy
from scipy.optimize import Bounds, LinearConstraint, milp


def canonical(x):
    return json.dumps(x, sort_keys=True, separators=(',', ':'), ensure_ascii=True)


def option(name, **claims):
    return {'id': name, 'claims': claims}


def slot(name, required, options):
    return {'id': name, 'required': required, 'options': options}


def normalized(spec):
    cap = spec['capacity']
    assert all(type(v) is int and v >= 0 for v in cap.values())
    slots = sorted(spec['slots'], key=lambda s: s['id'])
    assert len({s['id'] for s in slots}) == len(slots) <= 24
    for s in slots:
        assert type(s['required']) is bool
        assert len({o['id'] for o in s['options']}) == len(s['options'])
        for o in s['options']:
            assert all(k in cap and type(v) is int and v > 0 for k, v in o['claims'].items())
    return cap, [{**s, 'options': sorted(s['options'], key=lambda o:o['id'])} for s in slots]


def validate(spec, chosen):
    cap, slots = normalized(spec)
    used = dict.fromkeys(cap, 0)
    assert set(chosen) <= {s['id'] for s in slots}
    for s in slots:
        if s['id'] not in chosen:
            assert not s['required']
            continue
        o = next(o for o in s['options'] if o['id'] == chosen[s['id']])
        for k,v in o['claims'].items(): used[k] += v
    assert all(used[k] <= cap[k] for k in cap)
    return {k:cap[k]-used[k] for k in sorted(cap)}


def solve(spec, tie=True):
    cap, slots = normalized(spec)
    cols = [(s['id'],o) for s in slots for o in s['options']]
    if any(s['required'] and not s['options'] for s in slots):
        return {'status':'infeasible','chosen':{},'remaining':cap.copy(),'objective':None}
    if not cols:
        return {'status':'optimal','chosen':{},'remaining':cap.copy(),'objective':0}
    n = len(cols)
    assert n <= 10000
    rows, lower, upper = [], [], []
    def row(a, lo, hi): rows.append(a); lower.append(lo); upper.append(hi)
    for s in slots:
        row([int(k == s['id']) for k,o in cols], int(s['required']), 1)
    for k,v in sorted(cap.items()): row([o['claims'].get(k,0) for _,o in cols], 0, v)
    optional = {s['id'] for s in slots if not s['required']}
    obj = np.array([int(k in optional) for k,o in cols],dtype=int)
    def run(c):
        return milp(np.array(c,dtype=float), integrality=np.ones(n), bounds=Bounds(0,1),
                    constraints=LinearConstraint(np.array(rows),np.array(lower),np.array(upper)),
                    options={'time_limit':5.0,'mip_rel_gap':0.0})
    def integer_solution(r):
        x = np.rint(r.x).astype(int)
        assert np.max(np.abs(r.x-x)) < 1e-6 and np.all((x==0)|(x==1))
        assert np.all(np.array(rows,dtype=np.int64)@x >= np.array(lower))
        assert np.all(np.array(rows,dtype=np.int64)@x <= np.array(upper))
        return x
    r = run(-obj)
    def failed(status):
        return {'status':status,'chosen':{},'remaining':cap.copy(),'objective':None}
    if r.status != 0: return failed('infeasible' if r.status==2 else 'unknown_or_error')
    x = integer_solution(r); optimum=int(obj@x)
    if tie:
        # Canonical lexicographic choice at the proven optimum: omission last.
        row(obj.tolist(),optimum,optimum)
        for s in slots:
            indices=[i for i,(k,o) in enumerate(cols) if k==s['id']]
            if not indices: continue
            c=[0]*n
            for rank,i in enumerate(indices): c[i]=rank-len(indices)
            r=run(c)
            if r.status != 0: return failed('unknown_or_error')
            x=integer_solution(r); val=int(np.array(c)@x)
            row(c,val,val)
    chosen={k:o['id'] for i,(k,o) in enumerate(cols) if x[i]}
    remaining=validate(spec,chosen)
    assert len(chosen.keys() & optional)==optimum
    return {'status':'optimal','chosen':chosen,'remaining':remaining,'objective':optimum}


def oracle(spec):
    # Independent exhaustive enumeration of option tuples, with exact integer claims.
    cap, slots=normalized(spec); best=None
    for combo in itertools.product(*[s['options']+([] if s['required'] else [None]) for s in slots]):
        totals=dict.fromkeys(cap,0); count=0; chosen={}; order=[]
        for s,o in zip(slots,combo):
            order.append((o is None, o['id'] if o else ''))
            if o:
                chosen[s['id']]=o['id']; count+=int(not s['required'])
                for k,v in o['claims'].items(): totals[k]+=v
        if all(totals[k]<=cap[k] for k in cap):
            key=(-count,tuple(order))
            if best is None or key<best[0]: best=(key,chosen)
    return (None,{}) if best is None else (-best[0][0],best[1])


def grid(w,h,tare,limit,budget,items,requests):
    cap={'mass_g':limit-tare,'points':budget,**{f'cell:{x}:{y}':1 for x in range(w) for y in range(h)}}
    slots=[]
    for name,kind,required in requests:
        item=items[kind]; opts=[]; cap['asset:'+name]=1
        for y in range(h-item['h']+1):
            for x in range(w-item['w']+1):
                cells={f'cell:{i}:{j}':1 for i in range(x,x+item['w']) for j in range(y,y+item['h'])}
                claims={**cells,'asset:'+name:1}
                if item['g']: claims['mass_g']=item['g']
                if item['p']: claims['points']=item['p']
                opts.append(option(f'x{x:02d}y{y:02d}',**claims))
        slots.append(slot(name,required,opts))
    return {'capacity':cap,'slots':slots}


BLOB='92b7090521100f0b73f389bba15ee586fcf16a83'
# Exact field projection from pinned winter-demo.json; no new physical measurements.
BAG={'g':650,'maxG':8000,'w':6,'h':4}; BUDGET=100
ITEMS={'water':{'p':10,'g':550,'w':1,'h':2},'food':{'p':10,'g':300,'w':1,'h':1},'blanket':{'p':20,'g':600,'w':2,'h':2},'radio':{'p':15,'g':250,'w':2,'h':1},'light':{'p':15,'g':200,'w':1,'h':2},'gloves':{'p':10,'g':100,'w':1,'h':1},'mat':{'p':20,'g':800,'w':2,'h':3},'aid':{'p':15,'g':300,'w':1,'h':2}}


def study():
    checks=[]
    def ck(name,ok):
        assert ok,name; checks.append(name)
    req=[(k,k,k in ('water','food')) for k in ITEMS]
    legacy=grid(BAG['w'],BAG['h'],BAG['g'],BAG['maxG'],BUDGET,ITEMS,req)
    pack=solve(legacy); ck('legacy_grid_mass_points',pack['status']=='optimal' and len(pack['chosen'])==7 and pack['remaining']['points']==0)
    square={'sq':{'w':2,'h':2,'g':1,'p':0}}
    fragment=grid(3,3,0,10,0,square,[('a','sq',True),('b','sq',True)])
    fr=solve(fragment); ck('area_is_not_packing',8<=9 and fr['status']=='infeasible' and not fr['chosen'])
    mass=grid(4,2,3,8,0,{'x':{'w':1,'h':1,'g':3,'p':0}},[('a','x',True),('b','x',True)])
    ck('tare_included',solve(mass)['status']=='infeasible')
    fixed=grid(2,1,0,10,0,{'x':{'w':1,'h':2,'g':1,'p':0}},[('a','x',True)])
    ck('no_implicit_rotation',solve(fixed)['status']=='infeasible')
    vehicle={'capacity':{'seats':2,'payload_g':120000,'cargo_cell':1},'slots':[slot('driver',True,[option('seat',seats=1,payload_g=60000)]),slot('passenger',True,[option('seat',seats=1,payload_g=50000)]),slot('cargo',False,[option('load',payload_g=20000,cargo_cell=1)])]}
    vr=solve(vehicle); ck('seat_and_payload_coupled',vr['status']=='optimal' and 'cargo' not in vr['chosen'] and vr['remaining']['payload_g']==10000)
    kit={'capacity':{'device':1,'cell_compatible':1,'cell_wrong':1,'cell_damaged':1,'cell_unknown':1},'slots':[slot('working_radio',True,[option('install_compatible',device=1,cell_compatible=1)]),slot('spare_compatible',False,[option('reserve',cell_compatible=1)])]}
    kr=solve(kit); ck('shared_component_not_double_allocated',kr['status']=='optimal' and kr['chosen']=={'working_radio':'install_compatible'} and kr['remaining']['cell_compatible']==0)
    ck('unapproved_compatibility_never_inferred',all(kr['remaining'][k]==1 for k in ('cell_wrong','cell_damaged','cell_unknown')))
    exhausted=json.loads(canonical(kit)); exhausted['capacity']['cell_compatible']=0
    ck('required_dependency_failure_atomic',solve(exhausted)=={'status':'infeasible','chosen':{},'remaining':exhausted['capacity'],'objective':None})
    joint={'capacity':{'place_A':1,'place_B':1,'stock_A':0,'stock_B':1},'slots':[slot('required_role_with_stock',True,[option('A',place_A=1,stock_A=1),option('B',place_B=1,stock_B=1)])]}
    jr=solve(joint); ck('joint_option_avoids_local_role_trap',jr['chosen']=={'required_role_with_stock':'B'})
    rng=random.Random(146); summary={'cases':0,'feasible':0,'infeasible':0,'oracle_matches':0,'permutation_matches':0}
    for _ in range(96):
        cap={f'R{i}':rng.randrange(4) for i in range(rng.randint(1,4))}
        spec={'capacity':cap,'slots':[slot(f'S{i}',rng.randrange(3)==0,[option(f'O{j}',**{k:rng.randint(1,2) for k in cap if rng.randrange(2)}) for j in range(rng.randrange(4))]) for i in range(rng.randint(1,6))]}
        exact,choices=oracle(spec); out=solve(spec); summary['cases']+=1
        assert out['status']==('infeasible' if exact is None else 'optimal') and out['objective']==exact and out['chosen']==choices
        summary['oracle_matches']+=1; summary['infeasible' if exact is None else 'feasible']+=1
        rev={'capacity':dict(reversed(list(cap.items()))),'slots':[{**s,'options':list(reversed(s['options']))} for s in reversed(spec['slots'])]}
        assert solve(rev)==out; summary['permutation_matches']+=1
    ck('independent_oracle_and_canonical_ties',summary['oracle_matches']==summary['permutation_matches']==96)
    ck('legacy_fixture_not_mutated',BAG=={'g':650,'maxG':8000,'w':6,'h':4} and BUDGET==100)
    return {'study':'U146','versions':{'scipy':scipy.__version__,'numpy':np.__version__},'solver':'scipy.optimize.milp (HiGHS)','legacy':{'bag':BAG,'points_budget':BUDGET,'requests':len(req),'chosen':pack['chosen'],'optional_filled':pack['objective'],'mass_g_including_tare':BAG['maxG']-pack['remaining']['mass_g'],'points_used':BUDGET-pack['remaining']['points'],'occupied_cells':24-sum(v for k,v in pack['remaining'].items() if k.startswith('cell:'))},'counterexamples':{'area_only':fr['status'],'vehicle':vr,'compatibility':kr,'joint':jr},'oracle':summary,'checks':{'passed':len(checks),'total':len(checks),'names':checks},'policy':'research-only; no actual purchase or world initialization; rotation off; hypothetical vehicle and compatibility quantities; solver timeout/error never committed'}


if __name__=='__main__':
    if len(sys.argv)>1:
        raw=Path(sys.argv[1]).read_bytes()
        assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==BLOB
        cfg=json.loads(raw)
        assert cfg['bag']==BAG and cfg['budget']==BUDGET
        assert {k:{a:v[a] for a in ('p','g','w','h')} for k,v in cfg['items'].items()}==ITEMS
    result=study()
    print(json.dumps(result,ensure_ascii=True,sort_keys=True,indent=2))
