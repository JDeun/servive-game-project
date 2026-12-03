"""P2-A bounded ordinary climate reanalysis acquisition/coverage check.
No station-level equivalence or calibration; raw values are not printed or committed.
One public representative Korean grid request, not a user location or hazard input.
"""
import datetime as dt
import hashlib
import json
import math
import urllib.request
import urllib.error

URL = "https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MIN,T2M_MAX,PRECTOTCORR,RH2M,WS10M&community=RE&longitude=127&latitude=37.5&start=20110101&end=20201231&format=JSON&time-standard=UTC"
START, END = dt.date(2011, 1, 1), dt.date(2020, 12, 31)
FIELDS = ("T2M_MIN", "T2M_MAX", "PRECTOTCORR", "RH2M", "WS10M")
CAP = 4 * 1024 * 1024

def inspect(obj):
    if not isinstance(obj, dict):
        raise ValueError("not an object")
    header = obj.get("header", {})
    props = obj.get("properties", {}).get("parameter", {})
    descriptions = obj.get("parameters", {})
    fill = header.get("fill_value")
    if not isinstance(fill, (int, float)) or not math.isfinite(fill):
        raise ValueError("unknown missing sentinel")
    if not all(isinstance(props.get(f), dict) for f in FIELDS):
        raise ValueError("missing parameter")
    # Retain returned units; do not assume they match an observation source.
    units = {f: descriptions.get(f, {}).get("units") for f in FIELDS}
    days = [(START + dt.timedelta(days=i)).strftime("%Y%m%d")
            for i in range((END - START).days + 1)]
    requested = set(days)
    if any(set(props[f]) - requested for f in FIELDS):
        raise ValueError("out-of-window key")
    counts = {f: {"present": 0, "finite_not_fill": 0, "missing_or_fill": 0}
              for f in FIELDS}
    complete = []
    invalid = 0
    for d in days:
        row = {}
        for f in FIELDS:
            z = counts[f]
            if d in props[f]:
                z["present"] += 1
            v = props[f].get(d)
            if isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) and v != fill:
                z["finite_not_fill"] += 1
                row[f] = v
            else:
                z["missing_or_fill"] += 1
        if len(row) == len(FIELDS):
            if row["T2M_MIN"] > row["T2M_MAX"] or row["PRECTOTCORR"] < 0 or not 0 <= row["RH2M"] <= 100 or row["WS10M"] < 0:
                invalid += 1
            else:
                complete.append(d)
    valid = set(complete)
    pairs = sum((dt.datetime.strptime(d, "%Y%m%d").date() + dt.timedelta(days=1)).strftime("%Y%m%d") in valid for d in valid)
    return {"requested_days":len(days), "candidate_complete_vectors":len(complete),
            "candidate_adjacent_pairs":pairs, "invalid_complete_vectors":invalid,
            "per_year":{str(y):sum(d.startswith(str(y)) for d in complete) for y in range(2011,2021)},
            "elements":counts, "returned_units":units, "returned_header":{k:header.get(k) for k in ("title","api","sources","time_standard","fill_value","start","end")},
            "note":"UTC request, reanalysis grid only; returned time standard and units must be checked; no KST station validation, full quality or distribution approval"}

def selftest():
    obj={"header":{"fill_value":-999.0},"properties":{"parameter":{f:{"20110101":1.0} for f in FIELDS}},
         "parameters":{f:{"units":"fixture"} for f in FIELDS}}
    assert inspect(obj)["candidate_complete_vectors"] == 1
    obj["properties"]["parameter"]["PRECTOTCORR"]["20110101"]=-999.0
    assert inspect(obj)["candidate_complete_vectors"] == 0
    obj["properties"]["parameter"]["PRECTOTCORR"]["20110101"]=0.0
    obj["properties"]["parameter"]["RH2M"]["20110101"]=101.0
    assert inspect(obj)["invalid_complete_vectors"] == 1

if __name__ == "__main__":
    selftest()
    record={"provider":"NASA POWER","kind":"gridded_reanalysis","url":URL,
            "raw_saved_or_redistributed":False,"parser_fixture_selftest":"passed",
            "rights":"CC BY 4.0 registry label; exact response attribution/release review pending"}
    try:
        req=urllib.request.Request(URL,headers={"User-Agent":"bounded ordinary climate coverage research","Accept":"application/json"})
        with urllib.request.urlopen(req,timeout=45) as r:
            raw=r.read(CAP+1)
            record.update(http_status=r.status,byte_count=len(raw),content_type=r.headers.get("Content-Type"))
        if len(raw)>CAP:
            raise ValueError("byte cap")
        record["sha256"]=hashlib.sha256(raw).hexdigest()
        record.update(status="coverage_received_only",coverage=inspect(json.loads(raw)))
    except urllib.error.HTTPError as e:
        record.update(status="http_blocked",http_status=e.code)
    except (urllib.error.URLError,TimeoutError) as e:
        record.update(status="network_blocked",error_type=type(e).__name__)
    except (ValueError,KeyError,TypeError,AttributeError) as e:
        record.update(status="schema_unverified",error_type=type(e).__name__)
    print(json.dumps(record,sort_keys=True))
