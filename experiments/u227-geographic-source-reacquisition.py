"""U227: bounded, exact-source structural audit; no game map or raw feature publication."""
import argparse, hashlib, json, pathlib, subprocess, tempfile, xml.etree.ElementTree as ET

ROOT=pathlib.Path(__file__).resolve().parent.parent
CONTRACT=ROOT/"docs/research-data/u227-geographic-release-and-source-reacquisition-v0.1-2026-12-04.json"

def validate_pins(c):
    sources={}
    for p in c["pins"]:
        b=(ROOT/p["path"]).read_bytes()
        got=hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()
        if got!=p["gitBlob"]:
            raise ValueError("source pin mismatch: "+p["key"])
        sources[p["key"]]=json.loads(b)
    p=c["probe"]; m=sources["osm"]["pbfMetadata"]
    if (p["url"],p["bytes"],p["md5"],p["sha256"],p["bbox"])!=(m["datedUrl"],m["completeFileBytes"],m["completeFileMd5"],m["completeFileSha256"],sources["osm"]["publicStudyArea"]["bboxWgs84"]):
        raise ValueError("exact source mismatch")
    if sources["intake"]["probe"]["adm2"]["geometry"]["actual_features"]!=228:
        raise ValueError("historical discrepancy changed")
    if c["gates"]["G06"]!="blocked" or c["approved"] or c["enabled"]:
        raise ValueError("premature admission")
    return len(sources)

def inspect_xml(path):
    nodes=set(); ways={}; rels={}
    counts={"nodes":0,"ways":0,"relations":0,"duplicate_ids":0,"road_way_candidates":0,"building_way_candidates":0,"building_closed_way_candidates":0,"building_relation_candidates":0,"missing_way_node_references":0,"missing_relation_members":0,"unknown_relation_member_type":0}
    for _,e in ET.iterparse(path,events=("end",)):
        if e.tag not in ("node","way","relation"):
            continue
        typ=e.tag; ident=e.attrib.get("id")
        if not ident: raise ValueError("missing typed identity")
        tags={x.get("k"):x.get("v") for x in e.findall("tag")}
        if typ=="node":
            counts["nodes"]+=1
            counts["duplicate_ids"]+=int(ident in nodes)
            nodes.add(ident)
        elif typ=="way":
            counts["ways"]+=1
            counts["duplicate_ids"]+=int(ident in ways)
            refs=[x.get("ref") for x in e.findall("nd")]
            ways[ident]=refs
            counts["road_way_candidates"]+=int("highway" in tags)
            if "building" in tags and tags["building"]!="no":
                counts["building_way_candidates"]+=1
                counts["building_closed_way_candidates"]+=int(len(refs)>=4 and refs[0]==refs[-1])
        else:
            counts["relations"]+=1
            counts["duplicate_ids"]+=int(ident in rels)
            rels[ident]=[(x.get("type"),x.get("ref")) for x in e.findall("member")]
            counts["building_relation_candidates"]+=int("building" in tags and tags["building"]!="no")
        e.clear()
    counts["missing_way_node_references"]=sum(r not in nodes for refs in ways.values() for r in refs)
    stores={"node":nodes,"way":ways,"relation":rels}
    for members in rels.values():
        for typ,r in members:
            if typ not in stores: counts["unknown_relation_member_type"]+=1
            elif r not in stores[typ]: counts["missing_relation_members"]+=1
    return counts

def selftest():
    text='<osm><node id="1"/><node id="2"/><node id="3"/><way id="1"><nd ref="1"/><nd ref="2"/><tag k="highway" v="residential"/></way><way id="2"><nd ref="1"/><nd ref="2"/><nd ref="3"/><nd ref="1"/><tag k="building" v="yes"/></way><relation id="1"><member type="way" ref="2"/><member type="way" ref="999"/><tag k="building" v="yes"/></relation></osm>'
    with tempfile.TemporaryDirectory() as td:
        p=pathlib.Path(td)/"f.xml";p.write_text(text)
        a=inspect_xml(p)
        assert (a["nodes"],a["ways"],a["relations"])==(3,2,1)
        assert (a["road_way_candidates"],a["building_way_candidates"],a["building_closed_way_candidates"],a["building_relation_candidates"])==(1,1,1,1)
        assert a["missing_way_node_references"]==0 and a["missing_relation_members"]==1 and a["duplicate_ids"]==0
        p.write_text(text.replace('ref="3"','ref="4"'))
        assert inspect_xml(p)["missing_way_node_references"]==1
        p.write_text(text.replace('<node id="3"/>','<node id="2"/>'))
        assert inspect_xml(p)["duplicate_ids"]==1
    return 5

def native(c):
    p=c["probe"]
    result={"study":"U227","status":"blocked","new_region_packages":0,"official_korean_files":0,"raw_published":False,"source_verified":False}
    with tempfile.TemporaryDirectory() as td:
        td=pathlib.Path(td); src=td/"source.pbf"; cut=td/"region.pbf"; xml=td/"region.xml"
        proc=subprocess.run(["curl","--fail","--location","--silent","--show-error","--connect-timeout","30","--max-time",str(p["timeoutSeconds"]),"--max-filesize",str(p["maxBytes"]),"--output",str(src),p["url"]],capture_output=True,timeout=p["timeoutSeconds"]+20)
        result["download_exit"]=proc.returncode
        result["bytes"]=src.stat().st_size if src.exists() else 0
        if proc.returncode or result["bytes"]!=p["bytes"]:
            result["status"]="exact_source_acquisition_blocked"; return result
        h=hashlib.sha256(); md=hashlib.md5()
        with src.open("rb") as fh:
            for b in iter(lambda:fh.read(1024*1024),b""): h.update(b);md.update(b)
        result["sha256"]=h.hexdigest();result["md5"]=md.hexdigest()
        if (result["sha256"],result["md5"])!=(p["sha256"],p["md5"]):
            result["status"]="source_hash_mismatch";return result
        result["source_verified"]=True
        version=subprocess.run(["osmium","--version"],check=True,capture_output=True,text=True,timeout=20).stdout.splitlines()[0]
        result["parser_version"]=version
        bbox=",".join(map(str,p["bbox"]))
        for argv in (["osmium","extract","--strategy=complete_ways","--bbox",bbox,"--output",str(cut),str(src)],["osmium","cat","--output-format=osm","--output",str(xml),str(cut)]):
            z=subprocess.run(argv,capture_output=True,timeout=180)
            if z.returncode:
                result["status"]="extract_or_parse_blocked";result["tool_exit"]=z.returncode;return result
        if xml.stat().st_size>64*1024*1024:
            result["status"]="xml_bound_exceeded";return result
        counts=inspect_xml(xml);result["counts"]=counts
        result["status"]="exact_source_structural_sample_only" if counts["duplicate_ids"]==0 and counts["missing_way_node_references"]==0 and counts["unknown_relation_member_type"]==0 and counts["nodes"]>0 and counts["road_way_candidates"]>0 and counts["building_way_candidates"]>0 else "structural_sample_blocked"
        result["limitations"]="complete_ways extract may retain outside-bbox nodes and omit relation members; closed building way is not validated polygon; no relation completeness, geometry truth, coverage, actual matching, rights or game readiness claim"
        return result

def main():
    a=argparse.ArgumentParser();a.add_argument("--native",action="store_true");args=a.parse_args()
    c=json.loads(CONTRACT.read_text()); checks=selftest(); pins=validate_pins(c)
    if not args.native:
        print(json.dumps({"study":"U227","fixture_checks":checks,"pins_verified":pins,"raw_acquired":False},sort_keys=True));return
    try: result=native(c)
    except (subprocess.TimeoutExpired,OSError,ValueError,ET.ParseError) as exc:
        result={"study":"U227","status":"native_blocked","error_class":type(exc).__name__,"new_region_packages":0,"raw_published":False}
    result["fixture_checks"]=checks;result["pins_verified"]=pins
    print("U227_AGGREGATE "+json.dumps(result,sort_keys=True))
    if result["status"]!="exact_source_structural_sample_only":raise SystemExit(1)

if __name__=="__main__":main()
