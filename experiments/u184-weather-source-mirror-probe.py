"""Bounded GHCN-D public mirror availability/coverage probe. Ordinary climate only.
Never prints or persists source observations; no calibration or commercial approval.
"""
import csv
import datetime as dt
import gzip
import hashlib
import io
import json
import urllib.request
import urllib.error

URL = "https://noaa-ghcn-pds.s3.amazonaws.com/csv.gz/by_station/KSM00047108.csv.gz"
STATION = "KSM00047108"
FIELDS = ("TMIN", "TMAX", "PRCP")
COMPRESSED_CAP = 4 * 1024 * 1024
EXPANDED_CAP = 32 * 1024 * 1024
START, END = dt.date(2011, 1, 1), dt.date(2020, 12, 31)

def inspect(text):
    seen, accepted = set(), {}
    counts = {f: {"records": 0, "candidate": 0, "missing": 0, "quality_flagged": 0, "measurement_flagged": 0, "source_missing": 0, "obs_time_missing": 0} for f in FIELDS}
    for i, row in enumerate(csv.reader(io.StringIO(text))):
        if i == 0 and len(row) == 8 and row[0].upper() in ("ID", "STATION"):
            continue
        if len(row) != 8 or row[0] != STATION:
            raise ValueError("unexpected station or columns")
        _, ds, element, value, m, q, source, obs = row
        if element not in counts:
            continue
        d = dt.datetime.strptime(ds, "%Y%m%d").date()
        if not START <= d <= END:
            continue
        k = (d, element)
        if k in seen:
            raise ValueError("duplicate element-day")
        seen.add(k)
        z = counts[element]
        z["records"] += 1
        try:
            v = int(value)
        except ValueError:
            z["missing"] += 1
            continue
        if v == -9999:
            z["missing"] += 1
            continue
        if q.strip():
            z["quality_flagged"] += 1
            continue
        if m.strip():
            z["measurement_flagged"] += 1
            continue  # conservative: flags including trace not treated as zero
        if not source.strip():
            z["source_missing"] += 1
            continue
        if not obs.strip():
            z["obs_time_missing"] += 1
        z["candidate"] += 1
        accepted.setdefault(d, {})[element] = v
    complete = {d for d, x in accepted.items() if len(x) == 3 and x["TMIN"] <= x["TMAX"] and x["PRCP"] >= 0}
    return {"requested_days": (END - START).days + 1, "elements": counts,
            "candidate_complete_triplets": len(complete),
            "candidate_contiguous_pairs": sum(d + dt.timedelta(days=1) in complete for d in complete),
            "candidate_by_year": {str(y): sum(d.year == y for d in complete) for y in range(2011, 2021)},
            "note": "not local-day aligned, station history/homogeneity and specific source/reuse policy unresolved; no humidity/wind"}

def selftest():
    x = STATION + ",20200101,TMIN,-1,,,S,\n" + STATION + ",20200101,TMAX,5,,,S,\n" + STATION + ",20200101,PRCP,0,,,S,\n"
    assert inspect(x)["candidate_complete_triplets"] == 1
    assert inspect(x.replace("PRCP,0,,,", "PRCP,0,T,,"))["candidate_complete_triplets"] == 0
    assert inspect(x.replace("PRCP,0,,,", "PRCP,0,,X,"))["candidate_complete_triplets"] == 0
    try:
        inspect(x + x)
    except ValueError:
        return
    raise AssertionError("duplicates accepted")

if __name__ == "__main__":
    selftest()
    out = {"provider": "NOAA NODD station mirror", "url": URL, "station": STATION, "parser_fixture_selftest": "passed",
           "raw_saved_or_redistributed": False, "rights": "NODD registry indicates CC0, verify actual source lineage and release terms before distribution"}
    try:
        req = urllib.request.Request(URL, headers={"User-Agent": "bounded ordinary climate metadata probe"})
        with urllib.request.urlopen(req, timeout=20) as r:
            raw = r.read(COMPRESSED_CAP + 1)
            out.update(http_status=r.status, compressed_bytes=len(raw))
        if len(raw) > COMPRESSED_CAP:
            raise ValueError("compressed cap")
        out["sha256"] = hashlib.sha256(raw).hexdigest()
        with gzip.GzipFile(fileobj=io.BytesIO(raw)) as f:
            data = f.read(EXPANDED_CAP + 1)
        if len(data) > EXPANDED_CAP:
            raise ValueError("expanded cap")
        out.update(status="metadata_received_only", coverage=inspect(data.decode("utf-8")))
    except urllib.error.HTTPError as e:
        out.update(status="http_blocked", http_status=e.code)
    except (urllib.error.URLError, TimeoutError) as e:
        out.update(status="network_blocked", error_type=type(e).__name__)
    except (ValueError, OSError, EOFError, UnicodeError) as e:
        out.update(status="format_or_quality_unverified", error_type=type(e).__name__)
    print(json.dumps(out, sort_keys=True))
