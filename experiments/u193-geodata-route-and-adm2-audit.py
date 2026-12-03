"""U193: actual historical ADM2 byte/count audit and official provider landing access.
No raw geometry/individual properties, actual facility analysis or world packages published.
"""
import hashlib
import http.client
import json
import math
import urllib.request
import urllib.error
import urllib.parse
from collections import Counter
from html.parser import HTMLParser
import shapely
from shapely.geometry import shape

URL="https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/KOR/ADM2/geoBoundaries-KOR-ADM2.geojson"
EXPECTED_SHA="97f9064d72bc6a047d61eab951ba80036e22850b53dc6fc817ee21cff0f52a4f"
EXPECTED_COUNT=229
PROVIDERS=[{"id":"VWorld-18","url":"https://www.vworld.kr/dtmk/dtmk_ntads_s002.do?svcCde=NA&dsId=18"},{"id":"HUB-title-bulk","url":"https://www.hub.go.kr/portal/opn/lps/idx-lgcpt-pvsn-srvc-list.do?opnLgcptTaskSeCd=03"}]
def unique(pairs):
    d={}
    for k,v in pairs:
        if k in d: raise ValueError("duplicate JSON key")
        d[k]=v
    return d
def get(url,r,cap):
    req=urllib.request.Request(url,headers={"User-Agent":"bounded civilian public data quality research"})
    with urllib.request.urlopen(req,timeout=30) as res:
        b=res.read(cap+1)
        u=urllib.parse.urlsplit(res.geturl())
        r.update(http_status=res.status,bytes=len(b),content_type=res.headers.get("Content-Type"),final_host=u.hostname)
    if len(b)>cap: raise ValueError("byte cap")
    r["sha256"]=hashlib.sha256(b).hexdigest()
    return b
def failure(r,e):
    if isinstance(e,urllib.error.HTTPError): r.update(status="http_blocked",http_status=e.code)
    elif isinstance(e,(urllib.error.URLError,TimeoutError,ConnectionError,http.client.HTTPException)): r.update(status="network_blocked",error_type=type(e).__name__)
    else: r.update(status="schema_or_quality_unverified",error_type=type(e).__name__,reason=str(e)[:120])
def summary(obj):
    if obj.get("type")!="FeatureCollection" or not isinstance(obj.get("features"),list): raise ValueError("feature collection")
    fs=obj["features"]; ids=Counter(); names=Counter(); geom=Counter();types=Counter();miss=0;missing_names=0;bad=0;empty=0;valid=0
    for f in fs:
        p=f.get("properties",{})
        sid=p.get("shapeID"); name=p.get("shapeName")
        if not isinstance(sid,str) or not sid.strip(): miss+=1
        else: ids[sid]+=1
        if not isinstance(name,str) or not name.strip(): missing_names+=1
        else: names[name.strip().casefold()]+=1
        g=shape(f["geometry"]);types[g.geom_type]+=1
        if g.is_empty: empty+=1; continue
        if g.geom_type not in ("Polygon","MultiPolygon"): bad+=1; continue
        a,b,c,d=g.bounds
        if not all(math.isfinite(x) for x in g.bounds) or not (-180<=a<=c<=180 and -90<=b<=d<=90): bad+=1;continue
        if not g.is_valid or g.area<=0: bad+=1;continue
        valid+=1
        # Equality of canonical geometry bytes only; never infer actual administrative identity from it.
        geom[hashlib.sha256(shapely.normalize(g).wkb).hexdigest()]+=1
    extra=lambda z:sum(n-1 for n in z.values() if n>1)
    return {"actual_features":len(fs),"metadata_expected":EXPECTED_COUNT,"difference":len(fs)-EXPECTED_COUNT,
        "types":dict(types),"valid_nonempty_positive_planar_area":valid,"invalid_or_unsupported":bad,"empty":empty,
        "missing_shapeID":miss,"unique_shapeID":len(ids),"duplicate_shapeID_extras":extra(ids),
        "missing_shapeName":missing_names,"duplicate_normalized_name_extras":extra(names),"duplicate_normalized_geometry_extras":extra(geom),
        "interpretation":"Names may repeat legitimately; counts do not identify the cause of discrepancy. No geometry merging or official administrative identity assertion."}
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.forms=0;self.links=0;self.download_attrs=0
        self.text=[];self.hidden=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="form":self.forms+=1
        if tag=="a":self.links+=1
        if "download" in a:self.download_attrs+=1
        if tag in ("script","style"):self.hidden+=1
    def handle_endtag(self,tag):
        if tag in ("script","style") and self.hidden:self.hidden-=1
    def handle_data(self,data):
        if not self.hidden:self.text.append(data)
def provider(src):
    r={**src,"original_file_acquired":False}
    try:
        raw=get(src["url"],r,2*1024*1024)
        if r["final_host"] not in ("www.vworld.kr","vworld.kr","www.hub.go.kr","hub.go.kr"):raise ValueError("unexpected provider host")
        p=Page();p.feed(raw.decode("utf-8",errors="replace"));t=" ".join(p.text)
        r.update(status="provider_landing_received_only",form_count=p.forms,anchor_count=p.links,html_download_attribute_count=p.download_attrs,
                 mentions_download="다운로드" in t,mentions_title_ledger="표제부" in t,mentions_building_integrated="GIS건물통합정보" in t,
                 note="GET only; no form/purpose submission, no session/hidden fields printed, no exact file or terms acceptance")
    except (urllib.error.URLError,TimeoutError,ConnectionError,http.client.HTTPException,ValueError,TypeError,KeyError) as e:failure(r,e)
    return r
def run():
    r={"id":"KOR-ADM2-91817680","url":URL,"expected_sha256":EXPECTED_SHA,"raw_published":False}
    try:
        raw=get(URL,r,12*1024*1024)
        if r["sha256"]!=EXPECTED_SHA:
            r["status"]="source_bytes_changed";return r
        s=summary(json.loads(raw,object_pairs_hook=unique))
        r.update(status="same_pinned_bytes_count_diagnostic_only",geometry=s,admission="blocked_historical_source_count_or_rights_unresolved")
    except (urllib.error.URLError,TimeoutError,ConnectionError,http.client.HTTPException,ValueError,TypeError,KeyError,AttributeError,shapely.errors.GEOSException) as e:failure(r,e)
    return r
def selftest():
    f={"type":"Feature","properties":{"shapeID":"x","shapeName":"same"},"geometry":{"type":"Polygon","coordinates":[[[0,0],[1,0],[1,1],[0,1],[0,0]]]}}
    o=summary({"type":"FeatureCollection","features":[f,f]})
    assert o["actual_features"]==2 and o["duplicate_shapeID_extras"]==1 and o["duplicate_normalized_geometry_extras"]==1
    assert o["valid_nonempty_positive_planar_area"]==2
    error={};failure(error,http.client.RemoteDisconnected("fixture"))
    assert error["status"]=="network_blocked" and error["error_type"]=="RemoteDisconnected"
if __name__=="__main__":
    selftest()
    print(json.dumps({"study":"U193-route","selftest":"passed","adm2":run(),"providers":[provider(p) for p in PROVIDERS],"shapely":shapely.__version__,"geos":shapely.geos_version_string,"original_official_archives":0,"actual_region_packages":0},ensure_ascii=False,sort_keys=True))
