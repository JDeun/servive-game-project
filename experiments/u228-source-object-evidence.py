"""Optional U228 source-object evidence; no game package, permissions or routes."""
import argparse
import hashlib
import json
import math
import pathlib
import re
import tempfile
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict

BASE_REF = "3361d7d77e0319a57f28dd86fecd779e3b214b5f"
BASE_RUNNER_BLOB = "042334cb79596e158dec7db47fe976f369d0ca1f"
CANDIDATE_KEYS = ("amenity", "shop", "building", "entrance", "barrier")
# Unknown values are omitted, never copied as arbitrary text or interpreted as no.
SAFE_VALUES = {
    "amenity": {"community_centre", "social_facility", "townhall", "shelter"},
    "shop": set(),
    "building": {"yes", "no", "apartments", "house", "residential", "detached",
                 "semidetached_house", "terrace", "dormitory", "commercial",
                 "retail", "office", "public", "civic", "hospital", "school",
                 "university", "church", "industrial", "warehouse", "garage",
                 "garages", "roof", "construction", "service", "hotel"},
    "highway": {"motorway", "motorway_link", "trunk", "trunk_link", "primary",
                "primary_link", "secondary", "secondary_link", "tertiary",
                "tertiary_link", "unclassified", "residential", "living_street",
                "service", "pedestrian", "track", "road", "footway", "path",
                "steps", "cycleway", "bridleway", "corridor", "construction",
                "proposed", "platform", "bus_guideway", "no"},
    "area": {"yes", "no"},
    "access": {"yes", "no", "private", "permissive", "designated", "destination",
               "customers", "delivery", "agricultural", "forestry", "discouraged"},
    "foot": {"yes", "no", "private", "permissive", "designated", "destination",
             "customers", "discouraged", "use_sidepath"},
    "oneway": {"yes", "no", "-1", "reversible", "alternating"},
    "oneway:foot": {"yes", "no", "-1"},
    "entrance": {"yes", "no", "main", "service", "exit", "emergency", "home",
                 "staircase", "shop", "garage"},
    "barrier": {"yes", "no", "gate", "lift_gate", "swing_gate", "sliding_gate",
                "bollard", "block", "fence", "wall", "retaining_wall", "hedge",
                "kerb", "cycle_barrier", "chain", "stile", "turnstile",
                "kissing_gate", "cattle_grid", "entrance"},
    "bridge": {"yes", "no", "viaduct", "boardwalk", "movable"},
    "tunnel": {"yes", "no", "building_passage", "culvert"},
    "indoor": {"yes", "no", "room", "area", "corridor"},
}
SAFE_MEMBER_ROLES = {"", "outer", "inner", "label", "admin_centre", "stop",
                     "platform", "forward", "backward", "from", "to", "via"}
SELECTION_KEYS = (
    "highway_tag_present", "excluded_highway_no", "excluded_area_yes",
    "excluded_fewer_than_two_references", "excluded_missing_references",
    "excluded_invalid_coordinates", "selected_reference_complete_ways",
    "selected_ways_without_distinct_node_pair",
    "ignored_repeated_adjacent_references",
)

def digest(path):
    sha = hashlib.sha256()
    size = 0
    with pathlib.Path(path).open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            size += len(chunk)
            sha.update(chunk)
    return {"bytes": size, "sha256": sha.hexdigest()}

def git_blob(path):
    data = pathlib.Path(path).read_bytes()
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def typed(kind, ident):
    if kind not in ("node", "way", "relation") or not re.fullmatch(r"[1-9][0-9]*", ident or ""):
        raise ValueError("invalid source identity")
    return kind + "/" + ident

def safe_tags(tags, crosswalk):
    values = {key: set(value) for key, value in SAFE_VALUES.items()}
    for key in ("amenity", "shop"):
        values[key].update(crosswalk["maps"][key])
    kept = {}
    omitted = []
    for key in sorted(set(tags) & set(values)):
        if tags[key] in values[key]:
            kept[key] = tags[key]
        else:
            omitted.append(key)
    # Numeric strata help review grade separation but do not establish access.
    for key in ("layer", "level"):
        if key not in tags:
            continue
        if re.fullmatch(r"-?[0-9]{1,3}(?:\.[0-9])?", tags[key] or ""):
            kept[key] = tags[key]
        else:
            omitted.append(key)
    return kept, sorted(omitted)

def read_source(xml, crosswalk):
    objects = {}
    for _, element in ET.iterparse(xml, events=("end",)):
        kind = element.tag
        if kind not in ("node", "way", "relation"):
            continue
        ref = typed(kind, element.get("id"))
        if ref in objects:
            raise ValueError("duplicate typed source identity")
        raw_tags = {tag.get("k"): tag.get("v") for tag in element.findall("tag")}
        tags, omitted = safe_tags(raw_tags, crosswalk)
        version = element.get("version")
        row = {
            "sourceRef": ref,
            "version": int(version) if version and version.isdigit() else None,
            "tags": tags,
            "tagValuesOmitted": omitted,
        }
        if kind == "node":
            lon, lat = float(element.get("lon", "nan")), float(element.get("lat", "nan"))
            valid = math.isfinite(lon) and math.isfinite(lat) and -180 <= lon <= 180 and -90 <= lat <= 90
            row["coordinatesWgs84"] = [lon, lat] if valid else None
        elif kind == "way":
            row["nodeRefs"] = [typed("node", n.get("ref")) for n in element.findall("nd")]
        else:
            row["members"] = []
            for member in element.findall("member"):
                role = member.get("role", "")
                row["members"].append({
                    "sourceRef": typed(member.get("type"), member.get("ref")),
                    "role": role if role in SAFE_MEMBER_ROLES else None,
                    "roleOmitted": role not in SAFE_MEMBER_ROLES,
                })
        # Private/free-form tags are kept only in this temporary selection state.
        objects[ref] = (row, raw_tags)
        element.clear()
    return objects

def build_evidence(xml, bbox, crosswalk, source_pin, extract_pbf, expected_transport=None, provenance=None):
    west, south, east, north = bbox
    if not (-180 <= west <= east <= 180 and -90 <= south <= north <= 90):
        raise ValueError("invalid evidence bbox")
    objects = read_source(xml, crosswalk)
    nodes = {ref: row for ref, (row, _) in objects.items() if ref.startswith("node/")}
    valid = {ref for ref, row in nodes.items() if row["coordinatesWgs84"] is not None}
    inside = {ref for ref in valid if west <= nodes[ref]["coordinatesWgs84"][0] <= east
              and south <= nodes[ref]["coordinatesWgs84"][1] <= north}
    selected = set()
    candidates = []
    relation_candidates = []
    road_rows = []
    selection = dict.fromkeys(SELECTION_KEYS, 0)
    road_membership = defaultdict(set)
    edges = set()
    for ref, (row, raw_tags) in objects.items():
        if ref.startswith("node/") and ref in inside and any(key in raw_tags for key in CANDIDATE_KEYS):
            selected.add(ref)
            candidates.append(ref)
        elif ref.startswith("way/"):
            refs = row["nodeRefs"]
            if any(key in raw_tags for key in CANDIDATE_KEYS) and any(n in inside for n in refs):
                selected.add(ref)
                candidates.append(ref)
            if "highway" not in raw_tags:
                continue
            selected.add(ref)
            selection["highway_tag_present"] += 1
            if raw_tags["highway"] == "no":
                reason = "excluded_highway_no"
            elif raw_tags.get("area") == "yes":
                reason = "excluded_area_yes"
            elif len(refs) < 2:
                reason = "excluded_fewer_than_two_references"
            elif any(n not in nodes for n in refs):
                reason = "excluded_missing_references"
            elif any(n not in valid for n in refs):
                reason = "excluded_invalid_coordinates"
            else:
                reason = "selected_reference_complete_ways"
            selection[reason] += 1
            road_rows.append({"sourceRef": ref, "structureSelection": reason})
            if reason == "selected_reference_complete_ways":
                pairs = {(min(a, b), max(a, b)) for a, b in zip(refs, refs[1:]) if a != b}
                selection["ignored_repeated_adjacent_references"] += sum(a == b for a, b in zip(refs, refs[1:]))
                selection["selected_ways_without_distinct_node_pair"] += int(not pairs)
                edges.update(pairs)
                for node in {n for pair in pairs for n in pair}:
                    road_membership[node].add(ref)
        elif ref.startswith("relation/") and any(key in raw_tags for key in CANDIDATE_KEYS):
            selected.add(ref)
            relation_candidates.append(ref)
    if expected_transport is not None and selection != expected_transport["way_selection_first_exclusion_only"]:
        raise ValueError("source evidence road selection differs from aggregate")
    # Dependency closure is bounded by the existing complete_ways extract.
    pending = list(selected)
    while pending:
        ref = pending.pop()
        row = objects[ref][0]
        refs = row.get("nodeRefs", []) + [m["sourceRef"] for m in row.get("members", [])]
        for dependency in refs:
            if dependency in objects and dependency not in selected:
                selected.add(dependency)
                pending.append(dependency)
    unresolved = []
    output_objects = []
    for ref in sorted(selected):
        row = dict(objects[ref][0])
        if ref.startswith("node/"):
            row["inBbox"] = ref in inside
        elif ref.startswith("way/"):
            row["hasInBboxSourceNode"] = any(n in inside for n in row["nodeRefs"])
        else:
            row["locationStatus"] = "unverified"
        for target in row.get("nodeRefs", []) + [m["sourceRef"] for m in row.get("members", [])]:
            if target not in objects:
                unresolved.append({"from": ref, "to": target})
        output_objects.append(row)
    candidate_rows = []
    for ref in sorted(candidates):
        row, tags = objects[ref]
        source_nodes = [ref] if ref.startswith("node/") else row["nodeRefs"]
        contact_nodes = sorted(n for n in set(source_nodes) if n in inside and n in road_membership)
        candidate_rows.append({
            "sourceRef": ref,
            "candidateKeysPresent": [key for key in CANDIDATE_KEYS if key in tags],
            "exactCrosswalkRoleReferences": [
                {"tagKey": key, "role": crosswalk["maps"][key][tags[key]]}
                for key in ("amenity", "shop")
                if key in tags and crosswalk["maps"][key].get(tags[key]) is not None
            ],
            "structuralSharedRoadNodeRefs": contact_nodes,
            "lastAccessStatus": "unverified",
            "actualPlaceId": None,
            "selectedPlaceRole": None,
        })
    return {
        "schema": "u228-public-source-object-evidence-v1",
        "status": "source_evidence_only_not_admitted",
        "baselineRef": BASE_REF,
        "baselineRunnerGitBlob": BASE_RUNNER_BLOB,
        "provenance": provenance or {},
        "sourceFingerprint": {key: source_pin[key] for key in ("url", "bytes", "md5", "sha256")},
        "extraction": {"bboxWgs84": list(bbox), "strategy": "complete_ways",
                       "pbf": digest(extract_pbf), "xml": digest(xml)},
        "publication": {
            "fullSourcePbfOrXmlExported": False,
            "sourceObjectEvidenceExported": True,
            "rawSourceRetention": "temporary runner directory",
            "scope": "Optional derived evidence export; historical aggregate-only retention remains the default.",
            "attribution": "© OpenStreetMap contributors",
            "copyrightUrl": "https://www.openstreetmap.org/copyright",
            "license": {"name": "Open Database License (ODbL) 1.0",
                        "uri": "https://opendatacommons.org/licenses/odbl/1-0/",
                        "scope": "This derived geographic database only; repository code licensing is unchanged."},
            "sourceProviderUrl": "https://download.geofabrik.de/",
            "modificationMethod": "Hash-verify the frozen dated PBF; run osmium complete_ways for the fixed bbox; retain selected typed identities, source geometry dependencies and allowlisted categorical tags; derive shared-node contacts without inferring access.",
            "extractionCode": {"repository": "https://github.com/JDeun/servive-game-project",
                               "path": "experiments/u228-source-object-evidence.py",
                               "gitBlob": (provenance or {}).get("exporterGitBlob"),
                               "commit": (provenance or {}).get("executedCommit"),
                               "url": (provenance or {}).get("exporterCodeUrl")},
        },
        "actualRegionPackageId": None,
        "actualPlaceBindings": [],
        "throughTravelAdmitted": False,
        "operationalAvailability": "unverified",
        "counts": {
            "sourceExtractObjects": dict(Counter(ref.split("/")[0] for ref in objects)),
            "exportedObjects": dict(Counter(ref.split("/")[0] for ref in selected)),
            "candidateObjectsInsideBbox": len(candidate_rows),
            "relationCandidatesLocationUnverified": len(relation_candidates),
            "unresolvedReferences": len(unresolved),
            "missingSourceVersion": sum(row["version"] is None for row in output_objects),
        },
        "roadSelection": selection,
        "objects": output_objects,
        "candidateObjectsInsideBbox": candidate_rows,
        "relationCandidatesLocationUnverified": sorted(relation_candidates),
        "highwayWays": sorted(road_rows, key=lambda row: row["sourceRef"]),
        "sharedRoadNodes": [
            {"nodeRef": ref, "wayRefs": sorted(ways), "inBbox": ref in inside}
            for ref, ways in sorted(road_membership.items()) if len(ways) > 1
        ],
        "unresolvedSourceReferences": sorted(unresolved, key=lambda row: (row["from"], row["to"])),
        "limitations": [
            "Object identity is typed source identity, not a physical facility count or H/C/M/G/R binding.",
            "Inside candidates use source nodes or way vertices; enclosing/crossing ways with no inside vertex may be missed. Relation location remains unverified.",
            "Outside nodes/ways/relations retained as dependencies do not expand local candidate coverage.",
            "Only consecutive distinct source node IDs form road structure; no proximity, crossing-line, entrance or inferred last-access links are added.",
            "A shared source node or geometry contact does not establish walkability, permission, entrance, service, stock, occupancy, hazard or actor observation.",
            "Unsupported categorical values are omitted by key; omitted or absent tags are unknown, never safe/closed/nonexistent.",
            "Historical source tags and geometry do not establish present real-world conditions, residents or release rights.",
            "This optional derived artifact supplements the unchanged aggregate calculations; no product gate or package is activated.",
        ],
    }

def write_evidence(output, **kwargs):
    output = pathlib.Path(output)
    manifest_path = output.with_name(output.name + ".manifest.json")
    if output.exists() or manifest_path.exists():
        raise ValueError("evidence output already exists")
    data = build_evidence(**kwargs)
    payload = (json.dumps(data, ensure_ascii=False, sort_keys=True, indent=2, allow_nan=False) + "\n").encode("utf-8")
    # Same 64 MiB order of bound as the existing XML experiment.
    if len(payload) > 64 * 1024 * 1024:
        raise ValueError("evidence output bound exceeded")
    manifest = {
        "schema": data["schema"],
        "artifactFile": output.name,
        "bytes": len(payload),
        "sha256": hashlib.sha256(payload).hexdigest(),
        "sourceFingerprint": data["sourceFingerprint"],
        "extractFingerprints": data["extraction"],
        "counts": data["counts"],
        "fullSourcePbfOrXmlExported": False,
        "sourceObjectEvidenceExported": True,
        "actualRegionPackageId": None,
        "lastAccessStatus": "unverified",
        "publication": data["publication"],
        "provenance": data["provenance"],
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("xb") as handle:
        handle.write(payload)
    with manifest_path.open("x", encoding="utf-8") as handle:
        handle.write(json.dumps(manifest, ensure_ascii=False, sort_keys=True, indent=2) + "\n")
    return manifest

def selftest():
    crosswalk = {"maps": {"amenity": {"clinic": "medical_clinic"}, "shop": {"convenience": "retail_convenience"}}}
    xml = b"""<osm version="0.6">
      <node id="1" version="2" lon="0" lat="0"><tag k="shop" v="convenience"/><tag k="name" v="Private Name"/><tag k="addr:full" v="Private Address"/></node>
      <node id="2" version="1" lon="1" lat="0"><tag k="entrance" v="Private Entry"/><tag k="barrier" v="gate"/></node>
      <node id="3" version="1" lon="2" lat="0"/>
      <node id="4" lon="0.2" lat="0.2"><tag k="amenity" v="clinic"/></node>
      <node id="5" version="1" lon="0.3" lat="0.3"><tag k="amenity" v="Private Person"/></node>
      <node id="6" version="1" lon="0.4" lat="0.4"/>
      <way id="1" version="3"><nd ref="1"/><nd ref="2"/><tag k="highway" v="footway"/><tag k="access" v="private"/></way>
      <way id="2" version="1"><nd ref="2"/><nd ref="3"/><tag k="highway" v="service"/></way>
      <way id="3" version="1"><nd ref="3"/><nd ref="1"/><tag k="highway" v="pedestrian"/><tag k="area" v="yes"/></way>
      <way id="4" version="1"><nd ref="1"/><nd ref="6"/><tag k="building" v="house"/></way>
      <relation id="1" version="1"><member type="way" ref="4" role="outer"/><member type="way" ref="999" role="Private Role"/><tag k="building" v="apartments"/></relation>
    </osm>"""
    with tempfile.TemporaryDirectory() as folder:
        source = pathlib.Path(folder) / "sample.xml"
        source.write_bytes(xml)
        pin = {"url": "synthetic://fixture", "bytes": len(xml), "md5": hashlib.md5(xml).hexdigest(), "sha256": hashlib.sha256(xml).hexdigest()}
        data = build_evidence(source, (-0.5, -0.5, 1.5, 1.5), crosswalk, pin, source)
        encoded = json.dumps(data, sort_keys=True)
        assert not any(text in encoded for text in ("Private Name", "Private Address", "Private Entry", "Private Person", "Private Role", "addr:full"))
        by_ref = {row["sourceRef"]: row for row in data["objects"]}
        candidates = {row["sourceRef"]: row for row in data["candidateObjectsInsideBbox"]}
        assert "node/1" in by_ref and "way/1" in by_ref
        assert by_ref["node/1"]["version"] == 2 and by_ref["node/4"]["version"] is None
        assert by_ref["node/3"]["inBbox"] is False and "node/3" not in candidates
        assert by_ref["node/2"]["tags"]["barrier"] == "gate" and "entrance" in by_ref["node/2"]["tagValuesOmitted"]
        assert data["roadSelection"]["selected_reference_complete_ways"] == 2
        assert data["roadSelection"]["excluded_area_yes"] == 1
        assert data["sharedRoadNodes"] == [{"nodeRef": "node/2", "wayRefs": ["way/1", "way/2"], "inBbox": True}]
        assert candidates["node/1"]["structuralSharedRoadNodeRefs"] == ["node/1"]
        assert candidates["node/4"]["structuralSharedRoadNodeRefs"] == []
        assert all(row["lastAccessStatus"] == "unverified" and row["actualPlaceId"] is None for row in candidates.values())
        assert data["unresolvedSourceReferences"] == [{"from": "relation/1", "to": "way/999"}]
        assert data["actualRegionPackageId"] is None and data["throughTravelAdmitted"] is False
        expected = {"way_selection_first_exclusion_only": data["roadSelection"]}
        build_evidence(source, (-0.5, -0.5, 1.5, 1.5), crosswalk, pin, source, expected)
        bad = {"way_selection_first_exclusion_only": dict(data["roadSelection"], selected_reference_complete_ways=99)}
        try:
            build_evidence(source, (-0.5, -0.5, 1.5, 1.5), crosswalk, pin, source, bad)
        except ValueError:
            pass
        else:
            raise AssertionError("aggregate drift accepted")
        destination = pathlib.Path(folder) / "evidence.json"
        manifest = write_evidence(destination, xml=source, bbox=(-0.5, -0.5, 1.5, 1.5), crosswalk=crosswalk,
                                  source_pin=pin, extract_pbf=source, expected_transport=expected)
        assert digest(destination) == {"bytes": manifest["bytes"], "sha256": manifest["sha256"]}
        assert destination.with_name(destination.name + ".manifest.json").exists()
    return {"assertions": 15, "status": "synthetic_only_no_external_fetch"}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--self-test", action="store_true", required=True)
    parser.parse_args()
    print("U228_EVIDENCE_SELFTEST " + json.dumps(selftest(), sort_keys=True))

if __name__ == "__main__":
    main()
