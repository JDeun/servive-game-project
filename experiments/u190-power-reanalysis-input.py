"""U190: bounded ordinary climate reanalysis experiment. Never log raw observations.
Ephemeral data only; not a station observation, calibrated model, real hazard or approved distribution.
"""
import datetime as dt
import hashlib
import json
import math
import pathlib
import sys
import urllib.parse
import urllib.request
import urllib.error

SITES = [{"id":"KR-CENTRAL-GRID","lat":37.5,"lon":127},{"id":"KR-SOUTH-GRID","lat":35.5,"lon":129}]
DAILY = {"T2M_MIN":"C","T2M_MAX":"C","PRECTOTCORR":"mm/day","RH2M":"%","WS10M":"m/s"}
HOURLY = {"T2M":"C","PRECTOT":"mm/hour","RH2M":"%","WS10M":"m/s"}
CAP = 4 * 1024 * 1024
UTC=dt.timezone.utc
KST=dt.timezone(dt.timedelta(hours=9))
def days(a,b):
    return [a+dt.timedelta(days=i) for i in range((b-a).days+1)]
def unique_pairs(pairs):
    o={}
    for k,v in pairs:
        if k in o:
            raise ValueError("duplicate JSON key")
        o[k]=v
    return o
def retrieve(site, level, fields, start, end):
    args=dict(parameters=",".join(fields),community="RE" if level=="daily" else "SB",longitude=site["lon"],latitude=site["lat"],start=start,end=end,format="JSON",**{"time-standard":"UTC"})
    url="https://power.larc.nasa.gov/api/temporal/"+level+"/point?"+urllib.parse.urlencode(args,safe=",")
    record={"site":site["id"],"level":level,"url":url,"raw_published":False}
    req=urllib.request.Request(url,headers={"User-Agent":"bounded civilian ordinary climate research","Accept":"application/json"})
    with urllib.request.urlopen(req,timeout=45) as r:
        raw=r.read(CAP+1)
        record.update(http_status=r.status,bytes=len(raw))
    if len(raw)>CAP:
        raise ValueError("byte cap")
    record["sha256"]=hashlib.sha256(raw).hexdigest()
    obj=json.loads(raw,object_pairs_hook=unique_pairs)
    h=obj["header"]
    if h.get("time_standard")!="UTC" or str(h.get("start"))!=start or str(h.get("end"))!=end:
        raise ValueError("unexpected time or period")
    record["header"]={k:h.get(k) for k in ("api","sources","time_standard","start","end","fill_value")}
    unit={f:obj["parameters"][f].get("units") for f in fields}
    record["units"]=unit
    if unit!=fields:
        raise ValueError("unexpected units "+str(unit))
    fill=h["fill_value"]
    if not isinstance(fill,(int,float)) or not math.isfinite(fill):
        raise ValueError("unrecognized missing sentinel")
    p=obj["properties"]["parameter"]
    if not all(isinstance(p[f],dict) for f in fields):
        raise ValueError("invalid parameter columns")
    return record,p,fill
def validate_rows(p,fill,keys,fields):
    target=set(keys)
    if any(set(p[f])!=target for f in fields):
        raise ValueError("missing or extra date key")
    out=[]
    for k in keys:
        v={f:p[f][k] for f in fields}
        if any(not isinstance(x,(int,float)) or isinstance(x,bool) or not math.isfinite(x) or x==fill for x in v.values()):
            raise ValueError("missing or invalid value")
        if v["WS10M"]<0 or not 0<=v["RH2M"]<=100:
            raise ValueError("invalid range")
        if "T2M_MIN" in v and (v["T2M_MIN"]>v["T2M_MAX"] or v["PRECTOTCORR"]<0):
            raise ValueError("invalid daily values")
        if "PRECTOT" in v and v["PRECTOT"]<0:
            raise ValueError("negative hourly precip")
        out.append((k,v))
    return out
def kst_groups(rows,requested):
    g={}
    for k,v in rows:
        t=dt.datetime.strptime(k,"%Y%m%d%H").replace(tzinfo=UTC).astimezone(KST)
        if t.date() in requested:
            g.setdefault(t.date(),[]).append((t.hour,v))
    if set(g)!=set(requested) or any(sorted(h for h,v in g[d])!=list(range(24)) for d in requested):
        raise ValueError("partial KST day")
    return {str(d):len(g[d]) for d in sorted(g)}
def selftest():
    days_utc=days(dt.date(2019,12,31),dt.date(2020,1,2))
    keys=[d.strftime("%Y%m%d")+f"{h:02d}" for d in days_utc for h in range(24)]
    p={f:{k:0.0 for k in keys} for f in HOURLY}
    z=validate_rows(p,-999.0,keys,HOURLY)
    targets=[dt.date(2020,1,1),dt.date(2020,1,2)]
    assert kst_groups(z,targets)=={"2020-01-01":24,"2020-01-02":24}
    p["RH2M"][keys[0]]=-999
    try:
        validate_rows(p,-999.0,keys,HOURLY)
    except ValueError:
        return
    raise AssertionError("missing sentinel accepted")
def failure(e):
    if isinstance(e,urllib.error.HTTPError): return {"status":"http_blocked","http_status":e.code}
    if isinstance(e,(urllib.error.URLError,TimeoutError)): return {"status":"network_blocked","error_type":type(e).__name__}
    return {"status":"schema_unverified","error_type":type(e).__name__,"reason":str(e)[:160]}
def main(out):
    selftest()
    records=[]
    data={}
    keys=[d.strftime("%Y%m%d") for d in days(dt.date(2011,1,1),dt.date(2020,12,31))]
    for site in SITES:
        try:
            r,p,f=retrieve(site,"daily",DAILY,"20110101","20201231")
            vals=validate_rows(p,f,keys,DAILY)
            data[site["id"]]=[{"d":(dt.datetime.strptime(k,"%Y%m%d").date()-dt.date(1970,1,1)).days,"tmin":v["T2M_MIN"],"tmax":v["T2M_MAX"],"prcp":v["PRECTOTCORR"],"rh":v["RH2M"],"wind":v["WS10M"]} for k,v in vals]
            r.update(status="candidate_complete_UTC_daily_series",days=len(vals),adjacent_pairs=len(vals)-1)
            records.append(r)
        except (urllib.error.URLError,TimeoutError,ValueError,TypeError,KeyError) as e:
            records.append({"site":site["id"],"level":"daily",**failure(e)})
    try:
        r,p,f=retrieve(SITES[0],"hourly",HOURLY,"20191231","20200102")
        hkeys=[d.strftime("%Y%m%d")+f"{h:02d}" for d in days(dt.date(2019,12,31),dt.date(2020,1,2)) for h in range(24)]
        v=validate_rows(p,f,hkeys,HOURLY)
        r.update(status="KST_label_coverage_verified",hours=len(v),KST_days=kst_groups(v,[dt.date(2020,1,1),dt.date(2020,1,2)]),note="timestamp label grouping only; source hourly interval semantics and PRECTOT vs PRECTOTCORR equivalence not established")
        records.append(r)
    except (urllib.error.URLError,TimeoutError,ValueError,TypeError,KeyError) as e:
        records.append({"site":SITES[0]["id"],"level":"hourly",**failure(e)})
    pathlib.Path(out).write_text(json.dumps(data,separators=(",",":")),encoding="utf-8")
    print(json.dumps({"study":"U190","parser_fixture_selftest":"passed","source_records":records,"eligible_daily_sites":len(data),"raw_retained_or_published":False},sort_keys=True))
if __name__=="__main__":
    main(sys.argv[1])
