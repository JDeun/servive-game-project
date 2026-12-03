"""One bounded, read-only public source acquisition probe. Never persist/print observed values.
No credentials, retries, uploads, actual weather calibration, or claim of data-use rights.
The JSON parser reports metadata/quality counts only. Actual source day-boundary compatibility remains unresolved.
"""
import datetime as dt
import hashlib
import json
import math
import urllib.request
import urllib.error

URL = "https://www.ncei.noaa.gov/access/services/data/v1?dataset=daily-summaries&stations=KSM00047108&startDate=2020-01-01&endDate=2020-12-31&dataTypes=TMAX%2CTMIN%2CPRCP&format=json&units=metric&includeAttributes=true"
STATION = "KSM00047108"
FIELDS = ("TMAX", "TMIN", "PRCP")
MAX_BYTES = 2 * 1024 * 1024

def inspect_rows(rows):
    if not isinstance(rows, list) or not rows:
        raise ValueError("expected nonempty JSON array")
    dates = set()
    counts = {f: {"numeric": 0, "missing": 0, "quality_flagged": 0, "attributes_missing_or_unrecognized": 0, "non_daily_or_uncertain_measurement": 0, "trace": 0} for f in FIELDS}
    usable = 0
    for row in rows:
        if not isinstance(row, dict) or row.get("STATION") != STATION:
            raise ValueError("unexpected station")
        date = dt.date.fromisoformat(row["DATE"])
        if date.year != 2020 or date in dates:
            raise ValueError("date outside requested year or duplicate")
        dates.add(date)
        good = {}
        for f in FIELDS:
            raw = row.get(f)
            if raw is None or str(raw).strip() == "" or str(raw).strip() == "-9999":
                counts[f]["missing"] += 1
                continue
            try:
                value = float(raw)
            except (TypeError, ValueError):
                counts[f]["missing"] += 1
                continue
            if not math.isfinite(value):
                counts[f]["missing"] += 1
                continue
            counts[f]["numeric"] += 1
            attr = row.get(f + "_ATTRIBUTES")
            parts = attr.split(",") if isinstance(attr, str) else []
            if len(parts) not in (3, 4) or any(len(x.strip()) > 1 for x in parts[:3]) or not parts[2].strip():
                counts[f]["attributes_missing_or_unrecognized"] += 1
                continue
            measurement, quality, source = (x.strip() for x in parts[:3])
            if quality:
                counts[f]["quality_flagged"] += 1
                continue
            if measurement == "T":
                counts[f]["trace"] += 1
                continue # keep trace distinct; no implicit dry-day conversion
            if measurement in ("A", "P", "L"):
                counts[f]["non_daily_or_uncertain_measurement"] += 1
                continue
            good[f] = value
        if len(good) == len(FIELDS) and good["TMIN"] <= good["TMAX"] and good["PRCP"] >= 0:
            usable += 1
    return {"requested_days":366,"received_station_days":len(dates),"candidate_complete_vectors":usable,"elements":counts,"note":"metadata and preliminary flags only; not aligned local-day records, commercial clearance, calibration or production-admissible inputs"}

def selftest():
    row = {"STATION":STATION,"DATE":"2020-01-01","TMIN":"-1","TMAX":"5","PRCP":"0","TMIN_ATTRIBUTES":",,S","TMAX_ATTRIBUTES":",,S","PRCP_ATTRIBUTES":",,S"}
    assert inspect_rows([row])["candidate_complete_vectors"] == 1
    assert inspect_rows([{**row,"PRCP_ATTRIBUTES":"T,,S"}])["candidate_complete_vectors"] == 0
    assert inspect_rows([{**row,"TMAX_ATTRIBUTES":",X,S"}])["candidate_complete_vectors"] == 0
    assert inspect_rows([{**row,"PRCP":""}])["candidate_complete_vectors"] == 0
    assert inspect_rows([{**row,"TMIN":"10"}])["candidate_complete_vectors"] == 0
    try:
        inspect_rows([row,row])
    except ValueError:
        return
    raise AssertionError("duplicate not rejected")

if __name__ == "__main__":
    selftest()
    import sys
    if "--self-test-only" in sys.argv:
        print(json.dumps({"parser_fixture_selftest":"passed","source":"not_requested"}))
        raise SystemExit(0)
    record = {"provider":"NOAA NCEI daily summaries","station":STATION,"requested_period":"2020-01-01/2020-12-31","url":URL,"raw_saved_or_redistributed":False,"parser_fixture_selftest":"passed","rights":"unresolved; non-US data and derivatives not published"}
    try:
        req = urllib.request.Request(URL, headers={"User-Agent":"bounded civilian climate research metadata probe","Accept":"application/json"})
        with urllib.request.urlopen(req, timeout=20) as response:
            raw=response.read(MAX_BYTES+1)
            record.update(http_status=response.status, content_type=response.headers.get("Content-Type"), byte_count=len(raw))
            if len(raw)>MAX_BYTES:
                raise ValueError("byte cap exceeded")
            record["sha256"]=hashlib.sha256(raw).hexdigest()
            record["status"]="response_received_metadata_only"
            record["quality_summary"]=inspect_rows(json.loads(raw))
    except urllib.error.HTTPError as e:
        record.update(status="http_blocked",http_status=e.code)
    except (urllib.error.URLError,TimeoutError) as e:
        record.update(status="network_blocked",error_type=type(e).__name__)
    except (ValueError,KeyError,TypeError) as e:
        record.update(status="schema_or_quality_unverified",error_type=type(e).__name__)
    print(json.dumps(record,ensure_ascii=False,sort_keys=True))
