"""U196 public ordinary climate reference. Pinned U194/U190 fetch/validation.
Fixed six grids, 2011–2024 UTC. No raw publication or special climate model.
"""
import datetime as dt
import hashlib
import http.client
import json
import pathlib
import runpy
import sys
import urllib.error
src=pathlib.Path(__file__).with_name("u194-climate-analogue-input.py")
b=src.read_bytes()
if hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()!="b358bbe9b9c10e441fa50853ad63a7e4cd17c28f":raise RuntimeError("U194 pin mismatch")
old=runpy.run_path(str(src))
u=old["u"]
def main(out):
    u["selftest"]()
    fields=u["DAILY"]
    keys=[d.strftime("%Y%m%d") for d in u["days"](dt.date(2011,1,1),dt.date(2024,12,31))]
    if len(keys)!=5114:raise RuntimeError("calendar")
    data={};records=[]
    for site in old["SITES"]:
        try:
            rec,p,fill=u["retrieve"](site,"daily",fields,"20110101","20241231")
            vals=u["validate_rows"](p,fill,keys,fields)
            data[site["id"]]=[{"d":(dt.datetime.strptime(k,"%Y%m%d").date()-dt.date(1970,1,1)).days,"tmin":v["T2M_MIN"],"tmax":v["T2M_MAX"],"prcp":v["PRECTOTCORR"],"rh":v["RH2M"],"wind":v["WS10M"]} for k,v in vals]
            rec.update(status="candidate_complete_UTC_daily_series",days=len(vals),adjacent_pairs=len(vals)-1)
            records.append(rec)
        except (urllib.error.URLError,TimeoutError,ConnectionError,http.client.HTTPException,ValueError,TypeError,KeyError,AttributeError) as e:
            error=u["failure"](e)
            if isinstance(e,(ConnectionError,http.client.HTTPException)):error={"status":"network_blocked","error_type":type(e).__name__}
            records.append({"site":site["id"],"level":"daily",**error})
    pathlib.Path(out).write_text(json.dumps(data,separators=(",",":")),encoding="utf-8")
    print(json.dumps({"study":"U196-source","records":records,"source":"NASA POWER gridded reanalysis UTC","candidate_sites":len(data),"candidate_days":sum(len(v) for v in data.values()),"raw_retained_or_published":False,"parser_fixture_selftest":"passed"},sort_keys=True))
if __name__=="__main__":main(sys.argv[1])
