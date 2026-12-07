"""U228: exact-source geometry, facility tags and shared-node structure aggregates."""
import argparse, hashlib, json, math, pathlib, re, runpy, subprocess, tempfile
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from shapely.geometry import Polygon, MultiPolygon

ROOT=pathlib.Path(__file__).resolve().parent.parent
CONTRACT=ROOT/"docs/research-data/u228-geographic-quality-and-region-scope-v0.1-2026-12-04.json"
FACILITY_KEYS=("amenity","shop")
CROSSWALK_PATH="docs/research-data/geodata-crosswalk-candidates-2026-12-01.json"
CROSSWALK_BLOB="6ee98b311bdc983b36f969a25b9ffbbf4b82cffc"
EXPANDED_FACILITY_BBOX=(126.972,37.5615,126.984,37.5715)

def facility_crosswalk():
    b=(ROOT/CROSSWALK_PATH).read_bytes()
    if hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()!=CROSSWALK_BLOB:
        raise ValueError("facility crosswalk pin mismatch")
    source=json.loads(b)
    return {"version":source["version"],"maps":{k:source[k] for k in FACILITY_KEYS}}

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
    nodes={};node_facility_tags={};ways={};relations={};dup=0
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
            node_facility_tags[ident]={k:tags[k] for k in FACILITY_KEYS if k in tags}
        elif typ=="way":
            dup+=ident in ways
            ways[ident]=([x.get("ref") for x in e.findall("nd")],tags)
        else:
            dup+=ident in relations
            relations[ident]=([(x.get("type"),x.get("ref"),x.get("role")) for x in e.findall("member")],tags)
        e.clear()
    return {"nodes":nodes,"node_facility_tags":node_facility_tags,"ways":ways,"relations":relations,"duplicate_ids":dup}

def facility_tag_summary(tag_sets,crosswalk,ways=False):
    """Count typed source objects and exact tag-to-role references, not facilities."""
    out={"object_count":0,"tag_occurrences":0,"mapped_tag_occurrences":0,"unmapped_tag_occurrences":0,
         "objects_with_mapped_tags":0,"objects_with_unmapped_tags":0,"objects_with_both_keys":0}
    mapped={k:Counter() for k in FACILITY_KEYS}
    unmapped={k:Counter({v:0 for v in ("empty","compound","unmapped","non_category")}) for k in FACILITY_KEYS};roles=Counter()
    if ways:out["way_objects_also_tagged_building"]=0
    for tags in tag_sets:
        present=[k for k in FACILITY_KEYS if k in tags]
        if not present:continue
        out["object_count"]+=1;out["tag_occurrences"]+=len(present)
        out["objects_with_both_keys"]+=int(len(present)==2)
        if ways:out["way_objects_also_tagged_building"]+=int(building(tags))
        hits=0
        for key in present:
            value=tags[key];role=crosswalk["maps"][key].get(value)
            if role is not None:
                mapped[key][value]+=1;roles[role]+=1;hits+=1
            else:
                # Unknown values can contain free text even when they resemble categories.
                # Report their form/count only; the pinned crosswalk is the sole value allowlist.
                if value=="":form="empty"
                elif isinstance(value,str) and len(value)<=80 and re.fullmatch(r"[a-z][a-z0-9_]*(?:;[a-z][a-z0-9_]*)*",value):form="compound" if ";" in value else "unmapped"
                else:form="non_category"
                unmapped[key][form]+=1
        out["mapped_tag_occurrences"]+=hits
        out["unmapped_tag_occurrences"]+=len(present)-hits
        out["objects_with_mapped_tags"]+=int(hits>0)
        out["objects_with_unmapped_tags"]+=int(hits<len(present))
    out["mapped_tag_values"]={k:dict(sorted(v.items())) for k,v in mapped.items()}
    out["unmapped_tag_counts_by_form"]={k:dict(sorted(v.items())) for k,v in unmapped.items()}
    out["candidate_role_reference_count"]=sum(roles.values())
    out["candidate_role_references"]=dict(sorted(roles.items()))
    return out

def facility_input_audit(db,bbox,crosswalk):
    west,south,east,north=bbox
    if not (-180<=west<=east<=180 and -90<=south<=north<=90):raise ValueError("invalid facility bbox")
    def location(xy):
        x,y=xy
        if not (math.isfinite(x) and math.isfinite(y) and -180<=x<=180 and -90<=y<=90):return "invalid"
        return "inside" if west<=x<=east and south<=y<=north else "outside"
    locations={k:location(xy) for k,xy in db["nodes"].items()}
    inside_nodes={k for k,v in locations.items() if v=="inside"}
    node_tags=[];way_tags=[];relation_tags=[]
    excluded_nodes={"outside_bbox":0,"invalid_coordinates":0}
    way_scope={"no_confirmed_in_bbox_referenced_node":0,"candidate_ways_with_unresolved_node_coordinates":0}
    for ident,tags in db["node_facility_tags"].items():
        if not tags:continue
        if locations[ident]=="inside":node_tags.append(tags)
        else:excluded_nodes["outside_bbox" if locations[ident]=="outside" else "invalid_coordinates"]+=1
    for refs,tags in db["ways"].values():
        if not any(k in tags for k in FACILITY_KEYS):continue
        if any(k in inside_nodes for k in refs):
            way_tags.append(tags)
            way_scope["candidate_ways_with_unresolved_node_coordinates"]+=int(any(locations.get(k) in (None,"invalid") for k in refs))
        else:way_scope["no_confirmed_in_bbox_referenced_node"]+=1
    for _,tags in db["relations"].values():
        if any(k in tags for k in FACILITY_KEYS):relation_tags.append(tags)
    return {
        "status":"aggregate_tag_candidates_only_not_admitted",
        "crosswalk":{"path":CROSSWALK_PATH,"gitBlob":CROSSWALK_BLOB,"version":crosswalk["version"],"selected_rule_counts":{k:len(crosswalk["maps"][k]) for k in FACILITY_KEYS}},
        "nodes_inside_or_on_bbox":facility_tag_summary(node_tags,crosswalk),
        "ways_with_in_bbox_referenced_node":facility_tag_summary(way_tags,crosswalk,ways=True),
        "relations_location_unverified_not_admitted":facility_tag_summary(relation_tags,crosswalk),
        "excluded_tagged_nodes":excluded_nodes,"way_scope":way_scope,
        "counting":"Separate typed source objects, tag occurrences and candidate role references; mapped/unmapped object counts may overlap. No node/way/relation physical deduplication or combined facility total.",
        "limitations":[
            "Node selection includes the bbox boundary. A way is only a candidate if it references an in-bbox node; this is not clipping or polygon containment and can miss crossing/enclosing ways with all vertices outside.",
            "Ways without a confirmed in-bbox node are excluded from this candidate group, not proved geographically outside. All tagged relations remain location-unverified, even if they reference selected ways.",
            "Building and facility tags on the same way do not prove indoor location, membership or a separate physical facility.",
            "Exact existing amenity/shop mappings only; compound/generic/unmapped values are not split or inferred. Missing tags do not prove absence, closure, stock, access or operation.",
            "Only tag values already in the pinned crosswalk are printed. Unmapped values are reported by key and empty/compound/unmapped/non_category counts, never their raw text.",
            "These groups are not a complete facility inventory or runtime admission. No names, addresses, individual IDs, feature coordinates or raw files are emitted."
        ]
    }

def transport_components(vertices,edges):
    """Source-ID adjacency only; retain isolated vertices in an induced subgraph."""
    adjacency={n:set() for n in vertices}
    for a,b in edges:
        adjacency[a].add(b);adjacency[b].add(a)
    seen=set();components=[]
    for start in sorted(adjacency):
        if start in seen:continue
        pending=[start];seen.add(start);members=set()
        while pending:
            n=pending.pop();members.add(n)
            for other in adjacency[n]-seen:seen.add(other);pending.append(other)
        components.append(members)
    components.sort(key=lambda x:(-len(x),min(x)))
    index={n:i for i,members in enumerate(components) for n in members}
    return adjacency,components,index

def structural_transport_audit(db,bbox,crosswalk):
    """U141-style undirected shared-node structure, not permission or routing."""
    west,south,east,north=bbox
    if not (-180<=west<=east<=180 and -90<=south<=north<=90):raise ValueError("invalid transport bbox")
    valid={n for n,(x,y) in db["nodes"].items() if math.isfinite(x) and math.isfinite(y) and -180<=x<=180 and -90<=y<=90}
    inside={n for n in valid if west<=db["nodes"][n][0]<=east and south<=db["nodes"][n][1]<=north}
    selection={k:0 for k in ("highway_tag_present","excluded_highway_no","excluded_area_yes","excluded_fewer_than_two_references","excluded_missing_references","excluded_invalid_coordinates","selected_reference_complete_ways","selected_ways_without_distinct_node_pair","ignored_repeated_adjacent_references")}
    tag_presence={k:0 for k in ("access","foot","oneway")};edges=set()
    for refs,tags in db["ways"].values():
        if "highway" not in tags:continue
        selection["highway_tag_present"]+=1
        if tags["highway"]=="no":selection["excluded_highway_no"]+=1;continue
        if tags.get("area")=="yes":selection["excluded_area_yes"]+=1;continue
        if len(refs)<2:selection["excluded_fewer_than_two_references"]+=1;continue
        if any(n not in db["nodes"] for n in refs):selection["excluded_missing_references"]+=1;continue
        if any(n not in valid for n in refs):selection["excluded_invalid_coordinates"]+=1;continue
        selection["selected_reference_complete_ways"]+=1
        for key in tag_presence:tag_presence[key]+=int(key in tags)
        pairs={(min(a,b),max(a,b)) for a,b in zip(refs,refs[1:]) if a!=b}
        selection["ignored_repeated_adjacent_references"]+=sum(a==b for a,b in zip(refs,refs[1:]))
        selection["selected_ways_without_distinct_node_pair"]+=int(not pairs)
        edges.update(pairs)
    vertices={n for pair in edges for n in pair}
    full_adj,full_components,full_index=transport_components(vertices,edges)
    inside_vertices=vertices&inside
    inside_edges={pair for pair in edges if all(n in inside for n in pair)}
    inside_adj,inside_components,inside_index=transport_components(inside_vertices,inside_edges)
    def graph_summary(adjacency,components,segments):
        return {"node_count":len(adjacency),"undirected_segment_count":len(segments),"component_count":len(components),
                "largest_component_node_count":max(map(len,components),default=0),"isolated_node_count":sum(not v for v in adjacency.values())}
    def contact_summary(tags):
        counts=facility_tag_summary(tags,crosswalk)
        return {k:counts[k] for k in ("object_count","objects_with_mapped_tags","candidate_role_reference_count","candidate_role_references")}
    def has_mapped_role(tags):
        return any(k in tags and crosswalk["maps"][k].get(tags[k]) is not None for k in FACILITY_KEYS)
    node_groups={k:[] for k in ("all_mapped","direct_shared_node_contact","last_access_unverified_no_direct_shared_node","direct_contact_on_induced_isolated_node")}
    node_component_tags=[[] for _ in inside_components]
    for ident,tags in db["node_facility_tags"].items():
        if ident not in inside or not has_mapped_role(tags):continue
        node_groups["all_mapped"].append(tags)
        if ident in inside_index:
            node_groups["direct_shared_node_contact"].append(tags)
            node_component_tags[inside_index[ident]].append(tags)
            if not inside_adj[ident]:node_groups["direct_contact_on_induced_isolated_node"].append(tags)
        else:node_groups["last_access_unverified_no_direct_shared_node"].append(tags)
    way_groups={k:[] for k in ("all_candidates","inside_geometry_contact","no_inside_geometry_contact","multiple_inside_component_contacts","only_outside_full_graph_geometry_contact")}
    way_component_tags=[[] for _ in inside_components]
    for refs,tags in db["ways"].values():
        if not any(k in tags for k in FACILITY_KEYS) or not any(n in inside for n in refs):continue
        way_groups["all_candidates"].append(tags)
        contacts={inside_index[n] for n in refs if n in inside_index}
        if contacts:
            way_groups["inside_geometry_contact"].append(tags)
            if len(contacts)>1:way_groups["multiple_inside_component_contacts"].append(tags)
            for i in contacts:way_component_tags[i].append(tags)
        else:
            way_groups["no_inside_geometry_contact"].append(tags)
            if any(n in full_index for n in refs):way_groups["only_outside_full_graph_geometry_contact"].append(tags)
    rows=[{"component_rank":i+1,"node_count":len(members),"undirected_segment_count":sum(len(inside_adj[n]) for n in members)//2,
           "mapped_node_poi_contacts":contact_summary(node_component_tags[i]),"facility_way_geometry_contact_candidates":contact_summary(way_component_tags[i])}
          for i,members in enumerate(inside_components)]
    full_to_inside=defaultdict(set)
    for n,i in inside_index.items():full_to_inside[full_index[n]].add(i)
    return {
        "status":"shared_node_structure_only_not_traversability",
        "graph_definition":"Undirected consecutive distinct source-node pairs of highway-tagged ways except highway=no/area=yes; at least two references and all referenced coordinates valid. No proximity, line-intersection, facility-way or inferred last-access links.",
        "way_selection_first_exclusion_only":selection,
        "full_extract_structure":{**graph_summary(full_adj,full_components,edges),"component_node_counts_descending":[len(x) for x in full_components]},
        "bbox_inside_induced_structure":{**graph_summary(inside_adj,inside_components,inside_edges),"components":rows},
        "boundary_effect":{"full_graph_nodes_outside_bbox":len(vertices-inside),"segments_removed_by_induced_boundary":len(edges-inside_edges),
                           "full_components_with_multiple_inside_components":sum(len(v)>1 for v in full_to_inside.values())},
        "mapped_node_pois_inside_bbox":{k:contact_summary(v) for k,v in node_groups.items()},
        "facility_way_candidates_with_in_bbox_node":{k:contact_summary(v) for k,v in way_groups.items()},
        "facility_relations_location_unverified":contact_summary(tags for _,tags in db["relations"].values() if any(k in tags for k in FACILITY_KEYS)),
        "source_tags_uninterpreted":{"scope":"selected_reference_complete_ways","way_tag_presence_counts":tag_presence,"node_barrier_and_entrance":"not_collected_unknown"},
        "limitations":[
            "Full and inside are two scopes of this same complete_ways extract, not new extraction strategies. Outside dependency nodes are not local facilities; boundary-induced component splits or isolated nodes do not prove real-world disconnection.",
            "Inside membership includes isolated road nodes after boundary removal. A direct node-ID POI contact is structural evidence only, not an internal travel path, permission, mode, entrance or reachable service. No direct contact means last access unverified, not unreachable.",
            "Facility-way contacts are geometry candidates only, including incomplete shapes already reported by the facility audit. One way may contact several components; it never joins them. Component-way contact counts may overlap and are not summed as physical facilities. Relation locations remain unverified.",
            "Only exact existing amenity/shop role mappings are counted as role references. Node objects, way objects and role references remain separate. Anonymous component ranks are local to this aggregate, not persistent identities.",
            "Source access/foot/oneway tag presence is counted without interpreting values. Node barrier/entrance tags were not retained, so their state is unknown. Highway presence does not establish walkability or permission; actual availability, hazards and actor observation remain separate and unverified.",
            "No individual source IDs, coordinates, names, routes or raw files are emitted. These counts do not validate full expanded-region road/building quality, complete coverage, operational facilities or a release RegionPackage."
        ]
    }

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

def facility_selftest(crosswalk):
    from io import StringIO
    text='''<osm>
      <node id="1" lon="0.5" lat="0.5"><tag k="amenity" v="clinic"/><tag k="shop" v="convenience"/><tag k="name" v="Private Person"/><tag k="addr:street" v="Private Address"/></node>
      <node id="2" lon="1" lat="1"><tag k="amenity" v="school"/></node>
      <node id="3" lon="2" lat="2"><tag k="amenity" v="pharmacy"/></node>
      <node id="4" lon="0.25" lat="0.25"/>
      <node id="5" lon="nan" lat="0.5"><tag k="amenity" v="cafe"/></node>
      <node id="6" lon="0.6" lat="0.6"><tag k="amenity" v="restaurant"/><tag k="shop" v="unmapped_fixture_type"/></node>
      <node id="7" lon="0.7" lat="0.7"><tag k="amenity" v="Private Person"/></node>
      <node id="8" lon="-1" lat="0.5"/><node id="9" lon="2" lat="0.5"/>
      <way id="1"><nd ref="4"/><nd ref="3"/><tag k="amenity" v="cafe"/><tag k="building" v="yes"/></way>
      <way id="2"><nd ref="8"/><nd ref="9"/><tag k="amenity" v="pharmacy"/></way>
      <way id="3"><nd ref="4"/><nd ref="999"/><tag k="shop" v="books"/></way>
      <relation id="1"><member type="way" ref="1" role="outer"/><tag k="amenity" v="library"/></relation>
    </osm>'''
    db=read(StringIO(text));out=facility_input_audit(db,(0,0,1,1),crosswalk)
    n=out["nodes_inside_or_on_bbox"];w=out["ways_with_in_bbox_referenced_node"];r=out["relations_location_unverified_not_admitted"]
    checks=[]
    def ck(actual,expected):
        if actual!=expected:raise AssertionError("supplemental facility comparison failed")
        checks.append(True)
    ck((db["nodes"]["1"],db["node_facility_tags"]["1"]),((0.5,0.5),{"amenity":"clinic","shop":"convenience"}))
    ck((n["object_count"],out["excluded_tagged_nodes"]),(4,{"outside_bbox":1,"invalid_coordinates":1}))
    ck((n["tag_occurrences"],n["candidate_role_reference_count"],n["unmapped_tag_occurrences"],n["objects_with_both_keys"]),(6,4,2,2))
    ck((n["objects_with_mapped_tags"],n["objects_with_unmapped_tags"]),(3,2))
    ck(n["candidate_role_references"],{"facility.clinic":1,"facility.convenience":1,"facility.restaurant":1,"facility.school":1})
    ck((w["object_count"],r["object_count"],w["candidate_role_references"],r["candidate_role_references"]),(2,1,{"facility.bookshop":1,"facility.cafe":1},{"facility.library":1}))
    ck(out["way_scope"],{"no_confirmed_in_bbox_referenced_node":1,"candidate_ways_with_unresolved_node_coordinates":1})
    ck(w["way_objects_also_tagged_building"],1)
    ck((n["unmapped_tag_counts_by_form"],"Private Person" in json.dumps(out),"Private Address" in json.dumps(out),"unmapped_fixture_type" in json.dumps(out)),({"amenity":{"empty":0,"compound":0,"unmapped":0,"non_category":1},"shop":{"empty":0,"compound":0,"unmapped":1,"non_category":0}},False,False,False))
    compound=facility_tag_summary([{"amenity":"clinic;hospital","shop":"yes"},{"amenity":"","shop":"Private Name"}],crosswalk)
    ck((compound["object_count"],compound["tag_occurrences"],compound["unmapped_tag_occurrences"],compound["candidate_role_reference_count"],compound["unmapped_tag_counts_by_form"]),(2,4,4,0,{"amenity":{"empty":1,"compound":1,"unmapped":0,"non_category":0},"shop":{"empty":0,"compound":0,"unmapped":1,"non_category":1}}))
    return len(checks)

def structural_transport_selftest(crosswalk):
    checks=[]
    def ck(actual,expected):
        if actual!=expected:raise AssertionError("supplemental structural transport comparison failed")
        checks.append(True)
    def audit(nodes,ways,node_tags=None,relations=None):
        return structural_transport_audit({"nodes":nodes,"node_facility_tags":node_tags or {},"ways":ways,"relations":relations or {},"duplicate_ids":0},(0,0,1,1),crosswalk)
    road={"highway":"footway"}
    nodes={"1":(0.1,0.5),"2":(0.9,0.5),"3":(0.5,0.1),"4":(0.5,0.9)}
    crossing=audit(nodes,{"a":(["1","2"],road),"b":(["3","4"],road)})
    ck((crossing["full_extract_structure"]["component_count"],crossing["bbox_inside_induced_structure"]["component_count"]),(2,2))
    shared=audit({**nodes,"5":(0.5,0.5)},{"a":(["1","5","2"],road),"b":(["3","5","4"],road)})
    ck((shared["bbox_inside_induced_structure"]["component_count"],shared["bbox_inside_induced_structure"]["node_count"],shared["bbox_inside_induced_structure"]["undirected_segment_count"]),(1,5,4))
    boundary=audit({"a":(0.25,0.25),"b":(0.75,0.25),"x":(-0.1,0.25)},{"w":(["a","x","b"],road)},{"a":{"amenity":"clinic"}})
    b=boundary["bbox_inside_induced_structure"];p=boundary["mapped_node_pois_inside_bbox"]
    ck((boundary["full_extract_structure"]["component_count"],b["component_count"],b["undirected_segment_count"],b["isolated_node_count"],boundary["boundary_effect"]["full_components_with_multiple_inside_components"],p["direct_shared_node_contact"]["object_count"],p["direct_contact_on_induced_isolated_node"]["object_count"]),(1,2,0,2,1,1,1))
    coincident=audit({"1":(0.1,0.5),"2":(0.5,0.5),"3":(0.5,0.5),"4":(0.9,0.5)},{"a":(["1","2"],road),"b":(["3","4"],road)})
    ck((coincident["full_extract_structure"]["node_count"],coincident["full_extract_structure"]["component_count"]),(4,2))
    roles=audit({"a":(0.1,0.5),"b":(0.9,0.5),"p":(0.5,0.6)},{"w":(["a","b"],road)},{"a":{"amenity":"clinic","shop":"convenience"},"p":{"amenity":"cafe"}})
    p=roles["mapped_node_pois_inside_bbox"];c=roles["bbox_inside_induced_structure"]["components"][0]
    ck((p["all_mapped"]["object_count"],p["all_mapped"]["candidate_role_reference_count"],p["direct_shared_node_contact"]["object_count"],p["direct_shared_node_contact"]["candidate_role_reference_count"],p["last_access_unverified_no_direct_shared_node"]["object_count"],c["mapped_node_poi_contacts"]["candidate_role_references"]),(2,3,1,2,1,{"facility.clinic":1,"facility.convenience":1}))
    excluded=audit({"a":(0.1,0.1),"b":(0.9,0.9),"z":(0.2,0.2),"bad":(float("nan"),0.5)},
        {"valid":(["a","b"],{**road,"access":"private","foot":"no","oneway":"yes"}),"area":(["a","b"],{**road,"area":"yes"}),
         "missing":(["a","absent","b"],road),"invalid":(["a","bad"],road),"no":(["a","b"],{"highway":"no"}),"short":(["a"],road),"repeated":(["z","z"],road)})
    s=excluded["way_selection_first_exclusion_only"]
    ck((tuple(s[k] for k in ("excluded_highway_no","excluded_area_yes","excluded_fewer_than_two_references","excluded_missing_references","excluded_invalid_coordinates","selected_reference_complete_ways","selected_ways_without_distinct_node_pair","ignored_repeated_adjacent_references")),excluded["full_extract_structure"]["node_count"],excluded["full_extract_structure"]["undirected_segment_count"],excluded["source_tags_uninterpreted"]),
       ((1,1,1,1,1,2,1,1),2,1,{"scope":"selected_reference_complete_ways","way_tag_presence_counts":{"access":1,"foot":1,"oneway":1},"node_barrier_and_entrance":"not_collected_unknown"}))
    geometry=audit({"a":(0.1,0.1),"b":(0.2,0.2),"c":(0.8,0.8),"d":(0.9,0.9),"x":(-0.5,0.5),"y":(-0.4,0.5),"p":(0.5,0.5)},
        {"ab":(["a","b"],road),"cd":(["c","d"],road),"xy":(["x","y"],road),"multi":(["a","c"],{"amenity":"cafe"}),"outside":(["p","x"],{"amenity":"pharmacy"})},
        relations={"r":([("way","multi","outer")],{"amenity":"library"})})
    g=geometry["facility_way_candidates_with_in_bbox_node"];rows=geometry["bbox_inside_induced_structure"]["components"]
    ck((geometry["full_extract_structure"]["component_count"],len(rows),g["all_candidates"]["object_count"],g["inside_geometry_contact"]["object_count"],g["multiple_inside_component_contacts"]["object_count"],g["only_outside_full_graph_geometry_contact"]["object_count"],[x["facility_way_geometry_contact_candidates"]["object_count"] for x in rows],geometry["facility_relations_location_unverified"]["object_count"]),(3,2,2,1,1,1,[1,1],1))
    return len(checks)

def native(c, evidence_output=None):
    crosswalk=facility_crosswalk()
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
            for opt in q["options"]:cmd+=["-S",opt]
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
        out["facility_input_audit"]=facility_input_audit(dbs["baseline"],p["bbox"],crosswalk)
        # Same already-verified source; this is one larger facility sample, not a new strategy comparison.
        cut=td/"expanded-facility.pbf";xml=td/"expanded-facility.xml"
        bbox=",".join(map(str,EXPANDED_FACILITY_BBOX))
        for argv in (["osmium","extract","--strategy=complete_ways","--bbox",bbox,"--output",str(cut),str(src)],
                     ["osmium","cat","--output-format=osm","--output",str(xml),str(cut)]):
            z=subprocess.run(argv,capture_output=True,timeout=180)
            if z.returncode:
                out["status"]="expanded_facility_extract_or_parse_blocked";out["tool_exit"]=z.returncode;return out
        if xml.stat().st_size>c["experiment"]["maxXmlBytes"]:
            out["status"]="expanded_facility_xml_bound_exceeded";return out
        expanded=read(xml)
        out["expanded_facility_sample"]={
            "bboxWgs84":list(EXPANDED_FACILITY_BBOX),"strategy":"complete_ways",
            "selection_reason":"Public research comparison around Seoul City Hall, approximately 1 km scale; the original small square sample is too narrow to inspect facility-role variety.",
            "source":"same verified dated PBF; no additional download",
            "source_extract_objects":{"nodes":len(expanded["nodes"]),"ways":len(expanded["ways"]),"relations":len(expanded["relations"]),"duplicate_ids":expanded["duplicate_ids"]},
            "facility_input_audit":facility_input_audit(expanded,EXPANDED_FACILITY_BBOX,crosswalk),
            "structural_transport_audit":structural_transport_audit(expanded,EXPANDED_FACILITY_BBOX,crosswalk),
            "limitations":"Overlapping samples are reported separately and never summed. No full expanded-region road/building quality validation, physical facility count, completeness, launch/support-region adoption or user-location inference."
        }
        if evidence_output is not None:
            helper_path=ROOT/"experiments/u228-source-object-evidence.py"
            helper=runpy.run_path(str(helper_path))
            import os
            provenance={"exporterGitBlob":helper["git_blob"](helper_path),
                        "runnerGitBlob":helper["git_blob"](__file__),
                        "contractGitBlob":helper["git_blob"](CONTRACT),
                        "crosswalkGitBlob":CROSSWALK_BLOB,"osmium":out["osmium"]}
            commit=os.environ.get("GITHUB_SHA","")
            provenance["executedCommit"]=commit if re.fullmatch(r"[0-9a-f]{40}",commit) else None
            provenance["exporterCodeUrl"]=(
                "https://github.com/JDeun/servive-game-project/blob/"+commit+"/experiments/u228-source-object-evidence.py"
                if provenance["executedCommit"] else None)
            manifest=helper["write_evidence"](
                evidence_output,xml=xml,bbox=EXPANDED_FACILITY_BBOX,crosswalk=crosswalk,
                source_pin=p,extract_pbf=cut,
                expected_transport=out["expanded_facility_sample"]["structural_transport_audit"],
                provenance=provenance)
            # Aggregate calculations remain unchanged; this optional extension is explicit.
            out["raw_published_scope"]="full source PBF/XML only; derived source-object evidence is separate"
            out["sourceObjectEvidenceExported"]=True
            out["source_object_evidence"]={"schema":manifest["schema"],"bytes":manifest["bytes"],
                                           "sha256":manifest["sha256"],"actualRegionPackageId":None,
                                           "scope":"separately requested optional research export; original aggregate-only contract does not authorize this extension"}
            # IDs/coordinates stay in the artifact; this separate log line is metadata only.
            print("U228_SOURCE_EVIDENCE "+json.dumps(manifest,sort_keys=True))
        out["status"]="exact_source_comparison_observed_not_admitted"
        out["limitations"]="sample only; baseline candidates not verified in-bounds/exhaustive; dependency expansion is not local coverage; valid planar topology is not positional or physical identity accuracy; no real access, risk, official join, release rights or package approval"
        return out

def main():
    ap=argparse.ArgumentParser();ap.add_argument("--native",action="store_true")
    ap.add_argument("--evidence-output",type=pathlib.Path,help="Optional derived source-object JSON; full raw PBF/XML remain temporary")
    args=ap.parse_args()
    if args.evidence_output is not None and not args.native:ap.error("--evidence-output requires --native")
    c=json.loads(CONTRACT.read_text());pins=verify(c);crosswalk=facility_crosswalk();checks=selftest();facility_checks=facility_selftest(crosswalk);structural_checks=structural_transport_selftest(crosswalk)
    if not args.native:print(json.dumps({"study":"U228","pins_verified":pins,"fixture_checks":checks,"facility_fixture_checks":facility_checks,"structural_transport_fixture_checks":structural_checks,"facility_crosswalk_git_blob":CROSSWALK_BLOB,"native":False},sort_keys=True));return
    try:out=native(c,args.evidence_output)
    except (subprocess.TimeoutExpired,OSError,ValueError,ET.ParseError) as exc:
        out={"study":"U228","status":"native_blocked","error_class":type(exc).__name__,"raw_published":False,"actual_region_packages":0}
    out["pins_verified"]=pins;out["fixture_checks"]=checks
    out["facility_fixture_checks"]=facility_checks;out["facility_crosswalk_git_blob"]=CROSSWALK_BLOB
    out["structural_transport_fixture_checks"]=structural_checks
    print("U228_AGGREGATE "+json.dumps(out,sort_keys=True))
    if out["status"]!="exact_source_comparison_observed_not_admitted":raise SystemExit(1)
if __name__=="__main__":main()
