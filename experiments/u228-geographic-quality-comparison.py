"""U228: compare exact-source extracts; aggregate structural/geometry diagnostics only."""
import argparse, hashlib, json, math, pathlib, runpy, subprocess, tempfile
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from shapely.geometry import Polygon, MultiPolygon

ROOT=pathlib.Path(__file__).resolve().parent.parent
CONTRACT=ROOT/"docs/research-data/u228-geographic-quality-and-region-scope-v0.1-2026-12-04.json"
def verify(c):
    for p in c["pins"]:
        b=(ROOT/p["path"]).read_bytes()
        if hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()!=p["gitBlob"]:
            raise ValueError("pin mismatch "+p["key"])
    if c["approved"] or c["enabled"] or c["gates"]["G06"]!="blocked":
        raise ValueError("scope activation forbidden")
    p=json.loads((ROOT/next(x["path"] for x in c["pins"] if x["key"]=="u227")).read_text())
    if p["probe"]!=c["experiment"]["input"]:raise ValueError("source mismatch")
    return len(c["pins"])

def read(path):
    nodes={};ways={};relations={};dup=0
    for _,e in ET.iterparse(path,events=("end",)):
        typ=e.tag
        if typ not in ("node","way","relation"):continue
        ident=e.get("id")
        if not ident:raise ValueError("missing ID")
        tags={x.get("k"):x.get("v") for x in e.findall("tag")}
        if typ=="node":
            dup+=ident in nodes
            xy=(float(e.get("lon","nan")),float(e.get("lat","nan")))
            nodes[ident]=xy
        elif typ=="way":
            dup+=ident in ways
            ways[ident]=([x.get("ref") for x in e.findall("nd")],tags)
        else:
            dup+=ident in relations
            relations[ident]=([(x.get("type"),x.get("ref"),x.get("role")) for x in e.findall("member")],tags)
        e.clear()
    return {"nodes":nodes,"ways":ways,"relations":relations,"duplicate_ids":dup}

def building(tags):return "building" in tags and tags["building"]!="no"
def candidates(db):
    return {"road":{k for k,(_,t) in db["ways"].items() if "highway" in t},"way":{k for k,(_,t) in db["ways"].items() if building(t)},"relation":{k for k,(_,t) in db["relations"].items() if building(t)}}
def direct_missing(db,members):
    stores={"node":db["nodes"],"way":db["ways"],"relation":db["relations"]}
    return sum(typ not in stores or r not in stores[typ] for typ,r,_ in members)
def ring_polygon(db,ids):
    if len(ids)<4 or ids[0]!=ids[-1] or any(k not in db["nodes"] for k in ids):return None
    xy=[db["nodes"][i] for i in ids]
    if any(not math.isfinite(x) or not math.isfinite(y) or not -180<=x<=180 or not -90<=y<=90 for x,y in xy):return None
    p=Polygon(xy)
    return p if not p.is_empty and p.is_valid and p.area>0 else None

def assemble_rings(segments):
    """Strict endpoint join; do not guess at branching joins or reverse semantics."""
    if any(len(x)<2 for x in segments):return None
    rings=[x[:] for x in segments if x[0]==x[-1]]
    pending={i:x[:] for i,x in enumerate(segments) if x[0]!=x[-1]}
    degree=Counter(v for x in pending.values() for v in (x[0],x[-1]))
    if any(n!=2 for n in degree.values()):return None
    while pending:
        i=min(pending);ring=pending.pop(i)
        while ring[-1]!=ring[0]:
            matches=[(j,x) for j,x in pending.items() if ring[-1] in (x[0],x[-1])]
            if len(matches)!=1:return None
            j,x=matches[0];del pending[j]
            if x[0]!=ring[-1]:x=x[::-1]
            ring+=x[1:]
        rings.append(ring)
    return rings

def building_relation(db,rid):
    if rid not in db["relations"]:return "absent"
    members,tags=db["relations"][rid]
    if tags.get("type")!="multipolygon":return "unsupported_type"
    if direct_missing(db,members):return "missing_members"
    if not members or any(t!="way" or role not in ("outer","inner") for t,_,role in members):return "unsupported_role"
    if len({r for _,r,_ in members})!=len(members):return "duplicate_member"
    if any(n not in db["nodes"] for _,r,_ in members for n in db["ways"][r][0]):return "missing_way_nodes"
    rings={}
    for role in ("outer","inner"):
        rings[role]=assemble_rings([db["ways"][r][0] for _,r,rr in members if rr==role])
        if rings[role] is None:return "ring_assembly_rejected"
    shells=[ring_polygon(db,x) for x in rings["outer"]]
    holes=[ring_polygon(db,x) for x in rings["inner"]]
    if not shells or any(x is None for x in shells+holes):return "invalid_ring"
    assigned=defaultdict(list)
    for h in holes:
        owners=[i for i,p in enumerate(shells) if p.contains(h) and not p.boundary.intersects(h.boundary)]
        if len(owners)!=1:return "ambiguous_hole"
        assigned[owners[0]].append(list(h.exterior.coords))
    polygons=[Polygon(p.exterior.coords,assigned[i]) for i,p in enumerate(shells)]
    shape=MultiPolygon(polygons)
    return "valid_geometry_candidate" if shape.is_valid and not shape.is_empty and shape.area>0 else "invalid_multipolygon"

def assess(db,baseline):
    ways=db["ways"];rel=db["relations"];nodes=db["nodes"];now=candidates(db)
    missing_by_group=Counter()
    incomplete_by_group=Counter()
    for rid,(members,tags) in rel.items():
        group="building" if building(tags) else ("other_multipolygon" if tags.get("type")=="multipolygon" else "other")
        missing=direct_missing(db,members)
        missing_by_group[group]+=missing
        incomplete_by_group[group]+=int(missing>0)
    # Only assess the original candidate identities, not additional dependency geometry.
    w=Counter()
    for k in baseline["way"]:
        if k not in ways:w["absent"]+=1
        elif any(n not in nodes for n in ways[k][0]):w["missing_nodes"]+=1
        elif ring_polygon(db,ways[k][0]) is None:w["invalid_or_unclosed"]+=1
        else:w["valid_geometry_candidate"]+=1
    r=Counter(building_relation(db,k) for k in baseline["relation"])
    roads=Counter()
    for k in baseline["road"]:
        if k not in ways:roads["absent"]+=1
        elif len(ways[k][0])<2:roads["degenerate"]+=1
        elif any(n not in nodes for n in ways[k][0]):roads["missing_nodes"]+=1
        else:roads["reference_complete"]+=1
    overlap={k for rid in baseline["relation"] if rid in rel for typ,k,_ in rel[rid][0] if typ=="way" and k in baseline["way"]}
    return {"objects":{"nodes":len(nodes),"ways":len(ways),"relations":len(rel),"duplicate_ids":db["duplicate_ids"]},"all_missing_way_nodes":sum(n not in nodes for refs,_ in ways.values() for n in refs),"relation_missing_members_by_group":dict(missing_by_group),"relation_incomplete_by_group":dict(incomplete_by_group),"same_baseline_candidates":{"road":dict(roads),"building_way":dict(w),"building_relation":dict(r)},"additional_tagged_candidates_not_admitted":{k:len(now[k]-baseline[k]) for k in now},"building_way_member_overlap_candidates":len(overlap)}

def selftest():
    db={"nodes":{"1":(0,0),"2":(4,0),"3":(4,4),"4":(0,4),"5":(1,1),"6":(2,1),"7":(2,2),"8":(1,2)},"ways":{"a":(["1","2","3"],{}),"b":(["1","4","3"],{}),"h":(["5","6","7","8","5"],{}),"w":(["1","2","3","4","1"],{"building":"yes"}),"road":(["1","2"],{"highway":"residential"})},"relations":{"r":([("way","a","outer"),("way","b","outer"),("way","h","inner")],{"type":"multipolygon","building":"yes"})},"duplicate_ids":0}
    from copy import deepcopy
    checks=[]
    def ck(a,b):
        if a!=b:raise AssertionError("synthetic comparison failed")
        checks.append(True)
    ck(building_relation(db,"r"),"valid_geometry_candidate")
    x=deepcopy(db);del x["ways"]["b"];ck(building_relation(x,"r"),"missing_members")
    x=deepcopy(db);del x["nodes"]["2"];ck(building_relation(x,"r"),"missing_way_nodes")
    x=deepcopy(db);x["relations"]["r"][0][0]=("way","a","");ck(building_relation(x,"r"),"unsupported_role")
    x=deepcopy(db);x["relations"]["r"][0].append(("way","a","outer"));ck(building_relation(x,"r"),"duplicate_member")
    x=deepcopy(db);x["relations"]["r"][1]["type"]="boundary";ck(building_relation(x,"r"),"unsupported_type")
    ck(assemble_rings([["1","2"],["2","3"]]),None)
    ck(ring_polygon(db,["1","3","2","4","1"]),None)
    sel=candidates(db);ck(assess(db,sel)["same_baseline_candidates"]["building_way"],{"valid_geometry_candidate":1})
    x=deepcopy(db);x["ways"]["extra"]=(["1","2","3","4","1"],{"building":"yes"})
    ck(assess(x,sel)["additional_tagged_candidates_not_admitted"]["way"],1)
    ck(assess(x,sel)["same_baseline_candidates"]["building_way"],{"valid_geometry_candidate":1})
    return len(checks)

def native(c):
    p=c["experiment"]["input"];out={"study":"U228","status":"blocked","source_verified":False,"raw_published":False,"actual_region_packages":0,"official_korean_files":0}
    with tempfile.TemporaryDirectory() as td:
        td=pathlib.Path(td);src=td/"source.pbf"
        z=subprocess.run(["curl","--fail","--location","--silent","--show-error","--connect-timeout","30","--max-time",str(p["timeoutSeconds"]),"--max-filesize",str(p["maxBytes"]),"--output",str(src),p["url"]],capture_output=True,timeout=p["timeoutSeconds"]+20)
        out["download_exit"]=z.returncode;out["bytes"]=src.stat().st_size if src.exists() else 0
        if z.returncode or out["bytes"]!=p["bytes"]:out["status"]="exact_source_acquisition_blocked";return out
        h=hashlib.sha256();m=hashlib.md5()
        with src.open("rb") as fh:
            for b in iter(lambda:fh.read(1024*1024),b""):h.update(b);m.update(b)
        out["sha256"]=h.hexdigest();out["md5"]=m.hexdigest()
        if (out["sha256"],out["md5"])!=(p["sha256"],p["md5"]):out["status"]="source_hash_mismatch";return out
        out["source_verified"]=True
        out["osmium"]=subprocess.run(["osmium","--version"],check=True,capture_output=True,text=True,timeout=20).stdout.splitlines()[0]
        import shapely
        out["shapely"]=shapely.__version__;out["geos"]=shapely.geos_version_string
        dbs={};xmls={}
        for q in c["experiment"]["strategies"]:
            ident=q["id"];cut=td/(ident+".pbf");xml=td/(ident+".xml");bbox=",".join(map(str,p["bbox"]))
            cmd=["osmium","extract","--strategy="+q["strategy"],"--bbox",bbox,"--output",str(cut)]
            for opt in q["options"]:cmd+=["--strategy-option",opt]
            cmd.append(str(src))
            for argv in (cmd,["osmium","cat","--output-format=osm","--output",str(xml),str(cut)]):
                z=subprocess.run(argv,capture_output=True,timeout=180)
                if z.returncode:out["status"]="extract_or_parse_blocked";out["strategy"]=ident;out["tool_exit"]=z.returncode;return out
            if xml.stat().st_size>c["experiment"]["maxXmlBytes"]:out["status"]="xml_bound_exceeded";return out
            dbs[ident]=read(xml);xmls[ident]=xml
        prev=runpy.run_path(str(ROOT/"experiments/u227-geographic-source-reacquisition.py"))
        actual=prev["inspect_xml"](xmls["baseline"])
        out["baseline_regression_equal"]=actual==c["priorNative"]["aggregate"]["counts"]
        if not out["baseline_regression_equal"]:out["status"]="prior_baseline_drift";return out
        sel=candidates(dbs["baseline"])
        out["baseline_candidate_counts"]={k:len(v) for k,v in sel.items()}
        out["comparison"]={k:assess(v,sel) for k,v in dbs.items()}
        out["status"]="exact_source_comparison_observed_not_admitted"
        out["limitations"]="sample only; baseline candidates not verified in-bounds/exhaustive; dependency expansion is not local coverage; valid planar topology is not positional or physical identity accuracy; no real access, risk, official join, release rights or package approval"
        return out

def main():
    ap=argparse.ArgumentParser();ap.add_argument("--native",action="store_true");args=ap.parse_args()
    c=json.loads(CONTRACT.read_text());pins=verify(c);checks=selftest()
    if not args.native:print(json.dumps({"study":"U228","pins_verified":pins,"fixture_checks":checks,"native":False},sort_keys=True));return
    try:out=native(c)
    except (subprocess.TimeoutExpired,OSError,ValueError,ET.ParseError) as exc:
        out={"study":"U228","status":"native_blocked","error_class":type(exc).__name__,"raw_published":False,"actual_region_packages":0}
    out["pins_verified"]=pins;out["fixture_checks"]=checks
    print("U228_AGGREGATE "+json.dumps(out,sort_keys=True))
    if out["status"]!="exact_source_comparison_observed_not_admitted":raise SystemExit(1)
if __name__=="__main__":main()
