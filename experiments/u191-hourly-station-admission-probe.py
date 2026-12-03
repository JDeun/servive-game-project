"""U191: bounded public ordinary weather sources. Preserve schema and aggregate counts.
No source rows logged, no game hazards, no station equivalence, no credentials.
"""
import csv
import datetime as dt
import hashlib
import io
import json
import math
import statistics as stats
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET

UTC=dt.timezone.utc
KST=dt.timezone(dt.timedelta(hours=9))
OLD="https://power.larc.nasa.gov/api/temporal/hourly/point?community=SB&longitude=127&latitude=37.5&start=20191231&end=20200102&format=JSON&time-standard=UTC&parameters=T2M,PRECTOT,RH2M,WS10M"
CORRECTED="https://power.larc.nasa.gov/api/temporal/hourly/point?community=SB&longitude=127&latitude=37.5&start=20191231&end=20200102&format=JSON&time-standard=UTC&parameters=T2M,PRECTOTCORR,RH2M,WS10M"
BUCKET="https://noaa-global-hourly-pds.s3.amazonaws.com"
LIST="https://noaa-global-hourly-pds.s3.amazonaws.com/?list-type=2&prefix=2020%2F471080&max-keys=20"
CAP=8*1024*1024
START=dt.datetime(2019,12,31,tzinfo=UTC)
END=dt.datetime(2020,1,3,tzinfo=UTC)
TARGET={dt.date(2020,1,1),dt.date(2020,1,2)}
KEYS=[(START+dt.timedelta(hours=i)).strftime("%Y%m%d%H") for i in range(72)]
FIXED={"T2M":"C","RH2M":"%","WS10M":"m/s"}
def unique(pairs):
    o={}
    for k,v in pairs:
        if k in o: raise ValueError("duplicate JSON key")
        o[k]=v
    return o
def get(url,record,cap=CAP):
    record["url"]=url
    req=urllib.request.Request(url,headers={"User-Agent":"bounded ordinary climate research"})
    with urllib.request.urlopen(req,timeout=40) as r:
        raw=r.read(cap+1)
        record.update(http_status=r.status,bytes=len(raw),content_type=r.headers.get("Content-Type"))
    if len(raw)>cap: raise ValueError("byte cap")
    record["sha256"]=hashlib.sha256(raw).hexdigest()
    return raw
def fail(record,e):
    if isinstance(e,urllib.error.HTTPError):
        record.update(status="http_blocked",http_status=e.code)
    elif isinstance(e,(urllib.error.URLError,TimeoutError)):
        record.update(status="network_blocked",error_type=type(e).__name__)
    else:
        record.update(status="schema_or_quality_unverified",error_type=type(e).__name__,reason=str(e)[:160])
def inspect_power(obj,record,requested):
    h=obj.get("header",{}); meta=obj.get("parameters",{}); p=obj.get("properties",{}).get("parameter",{})
    if not isinstance(h,dict) or not isinstance(meta,dict) or not isinstance(p,dict): raise ValueError("invalid response object")
    record.update(header={k:h.get(k) for k in ("api","sources","start","end","time_standard","fill_value")},
                  returned_series=sorted(p),returned_metadata_keys=sorted(meta),
                  units={k:v.get("units") for k,v in meta.items() if isinstance(v,dict)},
                  precipitation_metadata={k:{a:v.get(a) for a in ("longname","units")} for k,v in meta.items() if k in ("PRECTOT","PRECTOTCORR") and isinstance(v,dict)})
    if h.get("time_standard")!="UTC" or str(h.get("start"))!="20191231" or str(h.get("end"))!="20200102": raise ValueError("period/time standard")
    fill=h.get("fill_value")
    if not isinstance(fill,(float,int)) or not math.isfinite(fill): raise ValueError("fill sentinel")
    fields={**FIXED,requested:"mm/hour"}
    if any(k not in p or k not in meta for k in fields):
        record["missing_requested_fields"]=[k for k in fields if k not in p or k not in meta]
        raise ValueError("missing requested series or metadata (no alias)")
    if any(meta[k].get("units")!=v for k,v in fields.items()): raise ValueError("unit mismatch")
    if any(not isinstance(p[k],dict) or set(p[k])!=set(KEYS) for k in fields): raise ValueError("missing or extra hourly keys")
    rows={}
    for k in KEYS:
        v={f:p[f][k] for f in fields}
        if any(not isinstance(n,(float,int)) or isinstance(n,bool) or not math.isfinite(n) or n==fill for n in v.values()): raise ValueError("missing value")
        if not 0<=v["RH2M"]<=100 or v["WS10M"]<0 or v[requested]<0: raise ValueError("range")
        t=dt.datetime.strptime(k,"%Y%m%d%H").replace(tzinfo=UTC)
        rows[t]=v
    record.update(status="complete_requested_hourly_series",hours=len(rows),requested_precipitation=requested)
    grouped=group_days(rows,requested)
    record["kst_aggregate"]={"days":len(grouped),"hours_per_day":{str(k):v["hours"] for k,v in grouped.items()},
        "complete_day_vectors":sum(v["valid"] for v in grouped.values()),
        "temperature_definition":"min/max of 24 hourly mean temperatures; not daily instantaneous extrema",
        "precipitation_definition":"sum of 24 hourly rates times one hour, exact requested parameter only",
        "day_boundary":"start-of-hour UTC +09:00 per POWER FAQ"}
    return rows
def group_days(rows,precip):
    g={}
    for t,v in rows.items():
        local=t.astimezone(KST)
        if local.date() in TARGET: g.setdefault(local.date(),[]).append((local.hour,v))
    if set(g)!=TARGET: raise ValueError("incomplete KST day set")
    out={}
    for d,seq in g.items():
        if sorted(h for h,v in seq)!=list(range(24)): raise ValueError("incomplete or duplicate KST hour")
        t=[v["T2M"] for h,v in seq];rain=sum(v[precip] for h,v in seq)
        out[d]={"hours":len(seq),"valid":min(t)<=max(t) and rain>=0 and 0<=stats.mean(v["RH2M"] for h,v in seq)<=100 and stats.mean(v["WS10M"] for h,v in seq)>=0}
    return out
def power(url,requested):
    r={"provider":"NASA POWER","requested_precipitation":requested,"kind":"reanalysis","raw_published":False}
    try:
        rows=inspect_power(json.loads(get(url,r),object_pairs_hook=unique),r,requested)
        return r,rows
    except (urllib.error.URLError,TimeoutError,ValueError,TypeError,KeyError,AttributeError) as e:
        fail(r,e)
        return r,{}
def isd():
    r={"provider":"NOAA NODD Global Hourly","kind":"station_observations_compiled","raw_published":False,"station_prefix_candidate":"471080","year":2020}
    try:
        listing={}
        root=ET.fromstring(get(LIST,listing,256*1024))
        keys=[x.text for x in root.findall(".//{*}Contents/{*}Key") if x.text]
        r["listing"]={**listing,"candidate_keys":keys,"truncated":root.findtext("{*}IsTruncated")}
        # No fabricated station/WBAN selection: restrict to a unique returned exact station-prefix CSV.
        candidates=[k for k in keys if k.startswith("2020/471080") and k.endswith(".csv") and len(k.split("/")[-1])==15 and k.split("/")[-1][:-4].isdigit()]
        if len(candidates)!=1 or r["listing"]["truncated"]=="true":
            r["status"]="station_identity_unresolved";return r,{}
        key=candidates[0];sid=key.split("/")[-1][:-4]
        raw=get(BUCKET+"/"+key,r)
        reader=csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
        fields=reader.fieldnames or []
        r["columns"]=fields
        if len(set(fields))!=len(fields) or not set(("STATION","DATE","NAME","TMP","DEW","WND")).issubset(fields): raise ValueError("missing or duplicate columns")
        observations={};names=set();locations=set();n=0;bad=0;duplicates=0
        flags={k:{} for k in ("TMP","DEW","WND")};rain_periods={};rain_flags={}
        quality_pairs={}
        for row in reader:
            n+=1
            if row["STATION"]!=sid: raise ValueError("mixed station ID")
            names.add(row["NAME"])
            locations.add((row.get("LATITUDE"),row.get("LONGITUDE"),row.get("ELEVATION")))
            t=dt.datetime.fromisoformat(row["DATE"])
            if t.tzinfo is None: t=t.replace(tzinfo=UTC)
            else: t=t.astimezone(UTC)
            if t.year!=2020: bad+=1;continue
            for f,i in (("TMP",1),("DEW",1),("WND",4)):
                v=(row.get(f) or "").split(",")
                flag=v[i] if len(v)>i else "missing_or_short"
                flags[f][flag]=flags[f].get(flag,0)+1
            # Count precipitation reporting period codes; do not sum amounts or impute blanks.
            for f in ("AA1","AA2","AA3","AA4"):
                v=(row.get(f) or "").split(",")
                if len(v)==4:
                    rain_periods[v[0]]=rain_periods.get(v[0],0)+1
                    rain_flags[v[3]]=rain_flags.get(v[3],0)+1
            # Strictly a provisional exact-hour temperature candidate, not admission:
            # only parse numeric non-sentinel with quality-code 1/5, preserve other counts.
            v=(row.get("TMP") or "").split(",")
            if t.minute!=0 or t.second!=0 or len(v)!=2 or v[1] not in ("1","5"): continue
            try: a=int(v[0])
            except ValueError: continue
            if abs(a)==9999: continue
            if t in observations: duplicates+=1
            observations.setdefault(t,set()).add(a/10)
        clean={t:next(iter(v)) for t,v in observations.items() if len(v)==1}
        conflicts=sum(len(v)>1 for v in observations.values())
        r.update(status="station_archive_coverage_only",station=sid,names=sorted(names),coordinate_elevation_tuple_count=len(locations),rows=n,outside_year_rows=bad,quality_code_counts=flags,reported_precip_period_code_counts=rain_periods,reported_precip_quality_code_counts=rain_flags,
                 provisional_exact_hour_temp_candidates=len(clean),duplicate_candidate_reports=duplicates,conflicting_hours_excluded=conflicts,
                 note="CSV identity/coverage audit only; station history, ISD quality codes 1/5, input-source rights, station timestamp and hourly-mean vs point sample require independent review. No actual KMA file obtained.")
        return r,clean
    except (urllib.error.URLError,TimeoutError,ValueError,TypeError,KeyError,AttributeError,ET.ParseError,UnicodeError,csv.Error) as e:
        fail(r,e);return r,{}
def selftest():
    def fixture():
        fields={**FIXED,"PRECTOTCORR":"mm/hour"}
        return {"header":{"time_standard":"UTC","start":"20191231","end":"20200102","fill_value":-999},
                "parameters":{f:{"units":unit} for f,unit in fields.items()},
                "properties":{"parameter":{f:{k:0.0 for k in KEYS} for f in fields}}}
    r={};rows=inspect_power(fixture(),r,"PRECTOTCORR")
    assert len(rows)==72 and r["kst_aggregate"]["complete_day_vectors"]==2
    r={}
    try: inspect_power(fixture(),r,"PRECTOT")
    except ValueError: assert r["missing_requested_fields"]==["PRECTOT"]
    else: raise AssertionError("alias accepted")
    x=fixture();x["properties"]["parameter"]["T2M"].pop(KEYS[0])
    try: inspect_power(x,{},"PRECTOTCORR")
    except ValueError: return
    raise AssertionError("missing hour accepted")
if __name__=="__main__":
    selftest()
    a,arows=power(OLD,"PRECTOT")
    b,brows=power(CORRECTED,"PRECTOTCORR")
    n,obs=isd()
    # Only match UTC labels; station point observation vs reanalysis hourly mean is not exact temporal equivalence.
    p=brows or arows
    aligned=sorted(set(p)&set(obs))
    report={"study":"U191","selftest":"passed","sources":[a,b,n],"raw_retained_or_published":False,"exact_utc_label_overlap":len(aligned),"matched_temperature_diagnostic":None}
    if len(aligned)>=2:
        errors=[p[t]["T2M"]-obs[t] for t in aligned]
        report["matched_temperature_diagnostic"]={"count":len(errors),"mean_bias_c":round(stats.mean(errors),4),"mae_c":round(stats.mean(abs(e) for e in errors),4),"note":"preliminary comparison of hourly mean versus exact-label station observation; no approved station identity/interval/homogeneity, no annual or precipitation validation"}
    print(json.dumps(report,sort_keys=True,ensure_ascii=False))
