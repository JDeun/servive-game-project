"""U194 ordinary worldwide climate reference series, not hazard or disaster prediction.
Reuse U190 strict data fetch/validation. All raw values ephemeral and unprinted.
"""
import datetime as dt
import hashlib
import http.client
import json
import pathlib
import runpy
import sys
import urllib.error
SITES=[{"id":"CL-FAI-grid","lat":64.85,"lon":-147.72},{"id":"CL-UTQ-grid","lat":71.28,"lon":-156.78},{"id":"CL-YAK-grid","lat":62,"lon":129.7},{"id":"CL-KWT-grid","lat":29.4,"lon":48},{"id":"CL-ASP-grid","lat":-23.8,"lon":133.89},{"id":"CL-SIN-grid","lat":1.35,"lon":103.994}]
SOURCE=pathlib.Path(__file__).with_name("u190-power-reanalysis-input.py")
buf=SOURCE.read_bytes()
if hashlib.sha1(b"blob "+str(len(buf)).encode()+b"\0"+buf).hexdigest()!="be9f505b5d3544fcc1fcba4e2a6fd9f743d9ee2b": raise RuntimeError("source pin mismatch")
u=runpy.run_path(str(SOURCE))
def main(out):
    u["selftest"]()
    fields=u["DAILY"]
    keys=[d.strftime("%Y%m%d") for d in u["days"](dt.date(2011,1,1),dt.date(2020,12,31))]
    data={}; records=[]
    for site in SITES:
        try:
            rec,p,fill=u["retrieve"](site,"daily",fields,"20110101","20201231")
            rows=u["validate_rows"](p,fill,keys,fields)
            data[site["id"]]=[{"d":(dt.datetime.strptime(k,"%Y%m%d").date()-dt.date(1970,1,1)).days,"tmin":v["T2M_MIN"],"tmax":v["T2M_MAX"],"prcp":v["PRECTOTCORR"],"rh":v["RH2M"],"wind":v["WS10M"]} for k,v in rows]
            rec.update(status="candidate_complete_UTC_daily_series",days=len(rows),adjacent_pairs=len(rows)-1)
            records.append(rec)
        except (urllib.error.URLError,TimeoutError,ConnectionError,http.client.HTTPException,ValueError,TypeError,KeyError,AttributeError) as e:
            result=u["failure"](e)
            if isinstance(e,(ConnectionError,http.client.HTTPException)): result={"status":"network_blocked","error_type":type(e).__name__}
            records.append({"site":site["id"],"level":"daily",**result})
    pathlib.Path(out).write_text(json.dumps(data,separators=(",",":")),encoding="utf-8")
    print(json.dumps({"study":"U194-source","source":"NASA POWER gridded reanalysis, UTC","parser_fixture_selftest":"passed","records":records,"admitted_candidate_sites":len(data),"candidate_daily_vectors":sum(len(v) for v in data.values()),"raw_retained_or_published":False},sort_keys=True))
if __name__=="__main__": main(sys.argv[1])
