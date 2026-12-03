"""U199 bounded ordinary environment source admission, no raw output or calibration."""
import collections
import csv
import datetime as dt
import gzip
import hashlib
import http.client
import io
import json
import math
import pathlib
import statistics
import urllib.error
import urllib.parse
import urllib.request

ROOT=pathlib.Path(__file__).resolve().parents[1]
CONTRACT=json.loads((ROOT/"docs/research-data/environment-variable-source-admission-contract-v0.1-2026-12-03.json").read_text())
CAP=CONTRACT["limits"]["rawCapBytes"]
EXP=CONTRACT["limits"]["expandedStationCapBytes"]
TIMEOUT=CONTRACT["limits"]["timeoutSeconds"]
UTC=dt.timezone.utc
KST=dt.timezone(dt.timedelta(hours=9))
START,END=dt.date(2011,1,1),dt.date(2020,12,31)
FIELDS=CONTRACT["station"]["fields"]
def dates(a,b):
    return [a+dt.timedelta(days=i) for i in range((b-a).days+1)]
def unique(pairs):
    out={}
    for k,v in pairs:
        if k in out: raise ValueError("duplicate JSON key")
        out[k]=v
    return out
def get(url,r):
    r["url"]=url
    req=urllib.request.Request(url,headers={"User-Agent":"bounded civilian environment research"})
    with urllib.request.urlopen(req,timeout=TIMEOUT) as response:
        b=response.read(CAP+1)
        r.update(http_status=response.status,bytes=len(b),content_type=response.headers.get("Content-Type"))
    if len(b)>CAP: raise ValueError("response cap")
    r["sha256"]=hashlib.sha256(b).hexdigest()
    return b
def fail(r,e):
    if isinstance(e,urllib.error.HTTPError):
        r.update(status="http_blocked",http_status=e.code)
    elif isinstance(e,(urllib.error.URLError,TimeoutError,ConnectionError,http.client.HTTPException)):
        r.update(status="network_blocked",error_type=type(e).__name__)
    else:
        r.update(status="schema_or_quality_unverified",error_type=type(e).__name__,reason=str(e)[:180])
def finite(x):
    return isinstance(x,(float,int)) and not isinstance(x,bool) and math.isfinite(x)
def unit_options(field,level):
    u=CONTRACT["power"]["units"]
    return u[field+"_"+level] if field=="ALLSKY_SFC_SW_DWN" else u[field]
def valid(field,value,fill):
    if not finite(value) or value==fill: return False
    if field=="ALLSKY_SFC_SW_DWN": return value>=0
    if field in ("GWETTOP","SFMC"): return 0<=value<=1
    return True
def inspect_power(obj,r,fields,start,end,level):
    h=obj["header"]; meta=obj["parameters"]; p=obj["properties"]["parameter"]
    r.update(header={k:h.get(k) for k in ("api","sources","start","end","time_standard","fill_value")},geometry=obj.get("geometry"),
        returned_fields=sorted(p),units={f:meta.get(f,{}).get("units") for f in fields},
        longnames={f:meta.get(f,{}).get("longname") for f in fields})
    if h.get("time_standard")!="UTC" or str(h.get("start"))!=start or str(h.get("end"))!=end: raise ValueError("time or period")
    fill=h.get("fill_value")
    if not finite(fill): raise ValueError("fill sentinel")
    a=dt.datetime.strptime(start,"%Y%m%d").date();b=dt.datetime.strptime(end,"%Y%m%d").date()
    keys=[d.strftime("%Y%m%d") for d in dates(a,b)] if level=="daily" else [d.strftime("%Y%m%d")+f"{i:02d}" for d in dates(a,b) for i in range(24)]
    coverage={}; accepted={}
    for field in fields:
        rec={"expected":len(keys),"unit_accepted":r["units"][field] in unit_options(field,level)}
        col=p.get(field)
        if not isinstance(col,dict):
            rec.update(status="absent_series",valid=0,missing_keys=len(keys))
        else:
            rec.update(missing_keys=len(set(keys)-set(col)),extra_keys=len(set(col)-set(keys)))
            vals={k:col[k] for k in keys if k in col and valid(field,col[k],fill)}
            rec.update(valid_numeric_in_range=len(vals),sentinel_or_invalid=len(keys)-rec["missing_keys"]-len(vals))
            if not rec["unit_accepted"]: rec.update(status="unit_unverified",valid=0)
            elif rec["extra_keys"]: rec.update(status="extra_keys_unverified",valid=0)
            else:
                rec.update(status="candidate",valid=len(vals))
                accepted[field]=vals
                if vals: rec["summary"]={"mean":round(statistics.mean(vals.values()),5),"min":min(vals.values()),"max":max(vals.values())}
        coverage[field]=rec
    common=set(keys)
    for field in fields: common &= set(accepted.get(field,{}))
    ordered=sorted(common)
    r.update(status="complete_candidate" if len(common)==len(keys) else "partial_or_unverified_candidate",coverage=coverage,expected=len(keys),joint_valid=len(common),
        adjacent_joint_pairs=sum(a in common and b in common for a,b in zip(keys,keys[1:])),
        joint_by_month={m:sum(k[4:6]==m for k in common) for m in sorted({k[4:6] for k in keys})})
    if level=="hourly":
        days_local=collections.defaultdict(set)
        for k in ordered:
            t=dt.datetime.strptime(k,"%Y%m%d%H").replace(tzinfo=UTC).astimezone(KST)
            days_local[str(t.date())].add(t.hour)
        target=CONTRACT["power"]["hourly"]["targetKSTDays"]
        r["kst_label_coverage"]={d:len(days_local[d]) for d in target}
        r["complete_kst_label_days"]=sum(days_local[d]==set(range(24)) for d in target)
    return r
def power(site,level,start,end,fields):
    r={"provider":"NASA POWER HY","site":site["id"],"level":level,"requested":fields,"raw_published":False}
    url="https://power.larc.nasa.gov/api/temporal/"+level+"/point?"+urllib.parse.urlencode(dict(parameters=",".join(fields),community="HY",longitude=site["lon"],latitude=site["lat"],start=start,end=end,format="JSON",**{"time-standard":"UTC"}),safe=",")
    try: return inspect_power(json.loads(get(url,r),object_pairs_hook=unique),r,fields,start,end,level)
    except (urllib.error.URLError,TimeoutError,ConnectionError,http.client.HTTPException,ValueError,TypeError,KeyError,AttributeError) as e:
        fail(r,e);return r
def station_inspect(txt,sid):
    counter={f:collections.Counter() for f in FIELDS}
    source={f:collections.Counter() for f in FIELDS}
    obs={f:collections.Counter() for f in FIELDS}
    rows={};seen=set()
    for i,row in enumerate(csv.reader(io.StringIO(txt))):
        if i==0 and len(row)==8 and row[0].upper() in ("ID","STATION"): continue
        if len(row)!=8 or row[0]!=sid: raise ValueError("station identity/columns")
        _,ds,f,value,m,q,src,time=row
        if f not in counter: continue
        day=dt.datetime.strptime(ds,"%Y%m%d").date()
        if not START<=day<=END: continue
        key=(day,f)
        if key in seen: raise ValueError("duplicate element-day")
        seen.add(key);c=counter[f];c["records"]+=1
        source[f][src.strip() or "blank"]+=1
        obs[f][time.strip() or "blank"]+=1
        if q.strip():c["quality_flagged"]+=1;continue
        if m.strip():
            c["measurement_flagged"]+=1
            c["measurement_"+m.strip()]+=1
            if m.strip()=="T":c["trace_not_numeric_zero"]+=1
            continue
        if not src.strip():c["source_missing"]+=1;continue
        try:v=int(value)
        except ValueError:c["invalid_numeric"]+=1;continue
        if v==-9999:c["missing_sentinel"]+=1;continue
        if f in ("SNOW","SNWD","PRCP") and v<0:c["invalid_range"]+=1;continue
        c["candidate"]+=1
        if v==0:c["numeric_zero"]+=1
        if v>0:c["numeric_positive"]+=1
        if not time.strip():c["candidate_obs_time_missing"]+=1
        rows.setdefault(day,{})[f]=v
    complete={d for d,v in rows.items() if all(f in v for f in FIELDS) and v["TMIN"]<=v["TMAX"]}
    depths={d:v["SNWD"] for d,v in rows.items() if "SNWD" in v}
    transitions=collections.Counter()
    for d,x in depths.items():
        nxt=d+dt.timedelta(days=1)
        if nxt not in depths:continue
        y=depths[nxt]
        transitions[("positive" if x>0 else "zero")+"_to_"+("positive" if y>0 else "zero")]+=1
        transitions["depth_decrease"]+=int(y<x)
        transitions["depth_increase"]+=int(y>x)
    n=(END-START).days+1
    for f,c in counter.items():
        c["no_record_days"]=n-c["records"]
    return {"expected_station_date_labels":n,"coverage":{f:dict(c) for f,c in counter.items()},"source_flags":{f:dict(v) for f,v in source.items()},"observation_time_flags":{f:dict(v) for f,v in obs.items()},"candidate_joint_five":len(complete),"adjacent_joint_five_pairs":sum(d+dt.timedelta(days=1) in complete for d in complete),"joint_by_year":{str(y):sum(d.year==y for d in complete) for y in range(2011,2021)},"snow_depth_adjacent_pairs":sum(d+dt.timedelta(days=1) in depths for d in depths),"depth_presence_transitions":dict(transitions),"note":"Station-day labels and SNOW/SNWD depth, not SWE, not KST/UTC matched; declining depth not attributed to melt. Trace and missing never converted to zero."}
def station(sid):
    r={"provider":"NOAA NODD GHCND","station":sid,"raw_published":False}
    try:
        raw=get("https://noaa-ghcn-pds.s3.amazonaws.com/csv.gz/by_station/"+sid+".csv.gz",r)
        with gzip.GzipFile(fileobj=io.BytesIO(raw)) as z: data=z.read(EXP+1)
        if len(data)>EXP:raise ValueError("expanded cap")
        r.update(status="station_candidate_coverage",coverage=station_inspect(data.decode("utf-8"),sid))
    except (urllib.error.URLError,TimeoutError,ConnectionError,http.client.HTTPException,ValueError,TypeError,KeyError,OSError,EOFError,UnicodeError,csv.Error) as e:fail(r,e)
    return r
def selftest():
    fields=CONTRACT["power"]["fields"]
    def fixture():
        return {"header":{"time_standard":"UTC","start":"20200101","end":"20200102","fill_value":-999},"parameters":{f:{"units":unit_options(f,"daily")[0]} for f in fields},"properties":{"parameter":{f:{"20200101":0.0,"20200102":0.5} for f in fields}}}
    x=fixture();r=inspect_power(x,{},fields,"20200101","20200102","daily");assert r["joint_valid"]==2
    x=fixture();x["properties"]["parameter"]["SFMC"]["20200101"]=-999
    assert inspect_power(x,{},fields,"20200101","20200102","daily")["joint_valid"]==1
    x=fixture();x["parameters"]["ALLSKY_SFC_SW_DWN"]["units"]="kWh/m^2/day"
    assert inspect_power(x,{},fields,"20200101","20200102","daily")["joint_valid"]==0
    x=fixture();x["properties"]["parameter"].pop("GWETTOP")
    assert inspect_power(x,{},fields,"20200101","20200102","daily")["joint_valid"]==0
    sid="USW00026411"
    txt="\n".join([f"{sid},20200101,SNOW,0,T,,S,",f"{sid},20200101,SNWD,100,,,S,0700",f"{sid},20200102,SNWD,80,,,S,0700",f"{sid},20200103,SNWD,0,,X,S,0700"])
    v=station_inspect(txt,sid);assert v["coverage"]["SNOW"]["trace_not_numeric_zero"]==1 and v["coverage"]["SNOW"].get("candidate",0)==0
    assert v["snow_depth_adjacent_pairs"]==1 and v["depth_presence_transitions"]["depth_decrease"]==1
    try:station_inspect(txt+"\n"+txt,sid)
    except ValueError:pass
    else:raise AssertionError("duplicate accepted")
    return "passed"
def main():
    status=selftest()
    p=CONTRACT["power"];records=[power(site,"daily","20200101","20201231",p["fields"]) for site in p["sites"]]
    h=p["hourly"];records.append(power(h["site"],"hourly","20191231","20200102",h["fields"]))
    stations=[station(s) for s in CONTRACT["station"]["ids"]]
    print(json.dumps({"study":"U199","parser_fixture_selftest":status,"power":records,"stations":stations,"raw_retained_or_published":False,"independent_aligned_validation":False,"approved":False},sort_keys=True,allow_nan=False))
if __name__=="__main__":main()
