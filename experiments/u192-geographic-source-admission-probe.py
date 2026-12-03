"""U192 bounded civilian geography source and aggregate quality inspection.
Public metadata / coarse administrative boundary geometry only.
No actual building/POI records, hazard modelling, real access or risk mapping.
No credentials, forms, script execution, or publication of raw source bodies.
"""
import hashlib
import json
import math
import urllib.parse
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
import shapely
from shapely.geometry import shape

OFFICIAL=[{"id":"KR-BUILDINGS","dataset":"15083092","url":"https://www.data.go.kr/data/15083092/fileData.do"},{"id":"KR-REGISTER","dataset":"15044720","url":"https://www.data.go.kr/data/15044720/fileData.do"},{"id":"KR-BUSINESS","dataset":"15083033","url":"https://www.data.go.kr/data/15083033/fileData.do"},{"id":"KR-SGIS","dataset":"15129688","url":"https://www.data.go.kr/data/15129688/fileData.do"},{"id":"KR-DEM","dataset":"15059920","url":"https://www.data.go.kr/data/15059920/fileData.do"}]
BOUNDARIES=[{"level":"ADM1","id":"KOR-ADM1-68945753","year":"2021","count":17,"sourceLicense":"Public Domain","metadata":"https://www.geoboundaries.org/api/current/gbOpen/KOR/ADM1/","geojson":"https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/KOR/ADM1/geoBoundaries-KOR-ADM1.geojson"},{"level":"ADM2","id":"KOR-ADM2-91817680","year":"2020","count":229,"sourceLicense":"Creative Commons Attribution 3.0 License","metadata":"https://www.geoboundaries.org/api/current/gbOpen/KOR/ADM2/","geojson":"https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/KOR/ADM2/geoBoundaries-KOR-ADM2.geojson"}]
DEM_LIST="https://copernicus-dem-90m.s3.amazonaws.com/?list-type=2&prefix=Copernicus_DSM_COG_30_N37_00_E127_00_DEM%2F&max-keys=10"
def unique(pairs):
    out={}
    for k,v in pairs:
        if k in out: raise ValueError("duplicate JSON key")
        out[k]=v
    return out
def get(url,rec,cap):
    rec["url"]=url
    req=urllib.request.Request(url,headers={"User-Agent":"bounded civilian geographic data research"})
    with urllib.request.urlopen(req,timeout=30) as resp:
        raw=resp.read(cap+1)
        final=resp.geturl()
        u=urllib.parse.urlsplit(final)
        rec.update(http_status=resp.status,bytes=len(raw),content_type=resp.headers.get("Content-Type"),final_host=u.hostname)
    if len(raw)>cap: raise ValueError("response exceeds cap")
    rec["sha256"]=hashlib.sha256(raw).hexdigest()
    return raw
def fail(rec,e):
    if isinstance(e,urllib.error.HTTPError): rec.update(status="http_blocked",http_status=e.code)
    elif isinstance(e,(urllib.error.URLError,TimeoutError)): rec.update(status="network_blocked",error_type=type(e).__name__)
    else: rec.update(status="schema_or_quality_unverified",error_type=type(e).__name__,reason=str(e)[:120])
class PageLinks(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links=[]
        self.form_count=0
        self.button_or_script_hooks=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="form": self.form_count+=1
        if any(k.startswith("on") and isinstance(v,str) and "download" in v.lower() for k,v in attrs):
            self.button_or_script_hooks+=1
        if tag=="a" and isinstance(a.get("href"),str): self.links.append(a["href"])
def official_route(src):
    rec={"id":src["id"],"dataset":src["dataset"],"raw_acquired":False}
    try:
        raw=get(src["url"],rec,2*1024*1024)
        if rec["final_host"]!="www.data.go.kr":
            raise ValueError("nonportal final host; no route admission")
        parser=PageLinks();parser.feed(raw.decode("utf-8",errors="replace"))
        # Only count explicitly exposed same-origin direct archive links. Do not execute handlers,
        # send form/hidden tokens, guess URLs or fetch bulk files from unrelated page links.
        files=set();external=set()
        for link in parser.links:
            url=urllib.parse.urljoin(src["url"],link)
            p=urllib.parse.urlsplit(url)
            if p.scheme=="https" and p.hostname=="www.data.go.kr" and p.path.lower().endswith((".zip",".shp",".csv",".xlsx",".img",".tif")):
                files.add(p.path)
            if p.scheme=="https" and p.hostname and p.hostname!="www.data.go.kr":
                external.add(p.hostname)
        rec.update(status="page_received_route_inspection_only",explicit_same_origin_archive_link_count=len(files),
            form_count=parser.form_count,download_handler_count=parser.button_or_script_hooks,
            external_host_count=len(external),raw_acquired=False)
        # Links alone do not establish the exact dataset or anonymous rights.
    except (urllib.error.URLError,TimeoutError,ValueError,TypeError,KeyError) as e: fail(rec,e)
    return rec
def geometry_summary(obj,expected):
    if obj.get("type")!="FeatureCollection" or not isinstance(obj.get("features"),list):
        raise ValueError("expected feature collection")
    features=obj["features"]
    if len(features)!=expected: raise ValueError("count differs from pinned source metadata")
    ids=set();valid=0;empty=0;invalid=0;missing_id=0;duplicate_id=0;types={}
    for f in features:
        g=shape(f["geometry"]);typ=g.geom_type;types[typ]=types.get(typ,0)+1
        if typ not in ("Polygon","MultiPolygon"): raise ValueError("unexpected geometry type")
        if g.is_empty: empty+=1;continue
        a,b,c,d=g.bounds
        if not all(math.isfinite(v) for v in g.bounds) or not (-180<=a<=c<=180 and -90<=b<=d<=90):
            raise ValueError("invalid bounds")
        sid=f.get("properties",{}).get("shapeID")
        if not isinstance(sid,str) or not sid: missing_id+=1
        elif sid in ids: duplicate_id+=1
        else: ids.add(sid)
        if g.is_valid and g.area>0: valid+=1
        else: invalid+=1
    return {"feature_count":len(features),"types":types,"valid_nonempty_positive_planar_area":valid,
            "invalid":invalid,"empty":empty,"missing_shapeID":missing_id,"duplicate_shapeID":duplicate_id,
            "note":"GEOS structural geometry only; geographic degree area used only for positivity, not area measurement; no actual current boundary truth, overlap/gap, legal boundary or real map approval"}
def boundary(src):
    r={"id":src["id"],"level":src["level"],"raw_published":False}
    try:
        m={}
        meta=json.loads(get(src["metadata"],m,256*1024),object_pairs_hook=unique)
        r["metadata_response"]={**m,"boundaryID":meta.get("boundaryID"),"year":meta.get("boundaryYearRepresented"),"admUnitCount":meta.get("admUnitCount"),"sourceLicense":meta.get("boundaryLicense"),"source":meta.get("boundarySource"),"gjDownloadURL":meta.get("gjDownloadURL")}
        if (meta.get("boundaryID")!=src["id"] or str(meta.get("boundaryYearRepresented"))!=src["year"] or
            int(meta.get("admUnitCount"))!=src["count"] or meta.get("boundaryLicense")!=src["sourceLicense"] or
            meta.get("gjDownloadURL")!=src["geojson"]):
            raise ValueError("current metadata differs from pinned snapshot; no substitution")
        raw=get(src["geojson"],r,12*1024*1024)
        geo=json.loads(raw,object_pairs_hook=unique)
        r.update(status="historical_boundary_geometry_received",geometry=geometry_summary(geo,src["count"]))
    except (urllib.error.URLError,TimeoutError,ValueError,TypeError,KeyError,AttributeError,shapely.errors.GEOSException) as e: fail(r,e)
    return r
def dem_listing():
    r={"id":"COP-DEM-GLO90","raw_acquired":False}
    try:
        raw=get(DEM_LIST,r,256*1024);root=ET.fromstring(raw)
        entries=root.findall(".//{*}Contents")
        sizes=[int(e.findtext("{*}Size")) for e in entries]
        tif=[int(e.findtext("{*}Size")) for e in entries if (e.findtext("{*}Key") or "").lower().endswith(".tif")]
        r.update(status="public_object_listing_only",listed_objects=len(sizes),listed_tiff_objects=len(tif),listed_tiff_total_bytes=sum(tif),truncated=root.findtext("{*}IsTruncated"),note="No elevation values retrieved, no tile coverage or terrain quality admission")
    except (urllib.error.URLError,TimeoutError,ValueError,TypeError,KeyError,ET.ParseError) as e: fail(r,e)
    return r
def selftest():
    f={"type":"Feature","properties":{"shapeID":"x"},"geometry":{"type":"Polygon","coordinates":[[[0,0],[1,0],[1,1],[0,1],[0,0]]]}}
    s=geometry_summary({"type":"FeatureCollection","features":[f]},1)
    assert s["valid_nonempty_positive_planar_area"]==1
    dup=geometry_summary({"type":"FeatureCollection","features":[f,f]},2)
    assert dup["duplicate_shapeID"]==1
    bad={"type":"Feature","properties":{"shapeID":"bad"},"geometry":{"type":"Polygon","coordinates":[[[0,0],[1,1],[1,0],[0,1],[0,0]]]}}
    assert geometry_summary({"type":"FeatureCollection","features":[bad]},1)["invalid"]==1
    p=PageLinks();p.feed('<a href="/fake.zip">file</a><button onclick="download()">x</button>')
    assert len(p.links)==1 and p.button_or_script_hooks==1
if __name__=="__main__":
    selftest()
    with ThreadPoolExecutor(max_workers=3) as ex:
        jobs=[ex.submit(official_route,s) for s in OFFICIAL]+[ex.submit(boundary,s) for s in BOUNDARIES]+[ex.submit(dem_listing)]
        results=[j.result() for j in jobs]
    print(json.dumps({"study":"U192","shapely":shapely.__version__,"geos":shapely.geos_version_string,"selftest":"passed","sources":results,"raw_retained_or_published":False,"actual_region_packages":0},sort_keys=True,ensure_ascii=False))
