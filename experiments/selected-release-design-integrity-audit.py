#!/usr/bin/env python3
"""Read-only audit of the selected 2026-12-08 design, not product DDL or gameplay.

Uses only the standard library and local Git. All SQLite rows, including the
six deliberately invalid references, live in memory. No input or report file
is written. The 16 start snapshots are alternatives, never a combined world.
"""

import hashlib
import json
import math
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
from fractions import Fraction


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "docs/research-data"
PARENT = "9b2d239268c9f79aa270da79c873f37cbd045e4e"
NAMES = {
    "master": "current-design-freeze-readiness-audit-2026-12-08.json",
    "population": "local-population-npc-lifecycle-rules-v0.1-2026-12-08.json",
    "stock": "local-stock-distribution-and-value-rules-v0.1-2026-12-08.json",
    "information": "information-lifecycle-and-history-bindings-v0.1-2026-12-08.json",
    "actions": "current-action-event-binding-review-v0.1-2026-12-08.json",
    "events": "detailed-civilian-event-rules-v0.1-2026-12-08.json",
    "history": "war-kr-01-detailed-civil-history-v0.3-2026-12-08.json",
    "static": "current-selected-static-design-package-v0.1-2026-12-08.json",
    "seasons": "selected-season-and-start-authoring-2026-12-08.json",
    "household": "household-food-preparation-selection-v0.1-2026-12-08.json",
    "region": "selected-region-source-and-fictional-bindings-2026-12-08.json",
    "source": "selected-region-osm-source-evidence-2026-12-08.json",
    "manifest": "selected-region-osm-source-evidence-2026-12-08.json.manifest.json",
}
EXTENSIONS = {
    "master": "completionRevision", "population": "finalAuthoringBindings",
    "stock": "finalAuthoringBindings", "information": "finalAuthoringBindings",
    "actions": "finalActionAuthoring", "events": "designCompletionRevision",
    "history": "designCompletionRevision",
}
SEASONS = ("spring", "summer", "autumn", "winter")


def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def sha(value):
    return hashlib.sha256(value).hexdigest()


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def indexed(rows, field="id"):
    result = {row[field]: row for row in rows}
    require(len(result) == len(rows), "duplicate " + field)
    return result


def expand_pattern(pattern, count):
    match = re.fullmatch(r"(.+)\.<1\.\.(\d+)>", pattern)
    require(match is not None and int(match[2]) == count, "body pattern/count mismatch")
    return [f"{match[1]}.{index}" for index in range(1, count + 1)]


def main():
    raw = {key: (DATA / name).read_bytes() for key, name in NAMES.items()}
    documents = {key: json.loads(value) for key, value in raw.items()}
    selected = {key: documents[key][ext] for key, ext in EXTENSIONS.items()}
    m, p, s, inf, action, events = [selected[key] for key in
                                  ("master", "population", "stock", "information", "actions", "events")]
    static, region, source, manifest = [documents[key] for key in ("static", "region", "source", "manifest")]
    checks = []
    for key, ext in EXTENSIONS.items():
        prior = json.loads(subprocess.check_output(
            ["git", "show", f"{PARENT}:docs/research-data/{NAMES[key]}"], cwd=ROOT))
        # sourcePins is excluded alongside the extension field: pins are
        # re-bound pointers that must track their sources as those sources
        # evolve (PR #24 changed the item profiles; the world-event
        # catalogue changed after the freeze), not frozen content. Pin
        # accuracy is still verified by the audits that consume them: the
        # static projection audit checks the actions pins against disk
        # hashes, and the command contract audit checks the actions file
        # bytes against the sha recorded in the command contract. Only the
        # remaining keys are required to match the parent commit byte for
        # byte in content.
        require({k: v for k, v in documents[key].items() if k not in (ext, "sourcePins")} ==
                {k: v for k, v in prior.items() if k != "sourcePins"},
                "original JSON changed: " + key)
    for key in ("static", "seasons", "household"):
        prior = subprocess.check_output(["git", "show", f"{PARENT}:docs/research-data/{NAMES[key]}"], cwd=ROOT)
        require(json.loads(prior) == documents[key], "selected baseline changed: " + key)
    checks.append("seven_original_JSON_values_and_three_selected_baselines_preserved")
    require(len(indexed(m["topicDispositions"])) == 51, "master topic coverage")
    supported_configs = indexed(static["configurations"], "key")
    configs = indexed([r for r in static["configurations"] if r["configurationId"] is not None], "configurationId")
    require(len(supported_configs) == 36 and len(configs) == 31 and len(static["heldConfigurations"]) == 10, "configuration scope")
    require(set(m["release"]["supportedConfigurationKeys"]) == set(supported_configs), "selected config keys")
    require(set(m["release"]["heldConfigurationKeys"]) == {r["key"] for r in static["heldConfigurations"]}, "held config keys")
    qualified = m["configurationIdentity"]["sourceQualifiedConfigurations"]
    require(len(qualified) == 5 and {r["key"] for r in qualified} == {r["key"] for r in supported_configs.values() if r["configurationId"] is None}, "five source-qualified configurations")
    for row in qualified:
        require(row["sourceFile"] == NAMES["household"] and row["sourceSha256"] == sha(raw["household"]), "qualified configuration source hash")
        source_row = documents["household"]["rows"][int(row["sourcePointer"].split("/")[-1])]
        static_row = static["configurations"][int(row["selectedStaticRowPointer"].split("/")[-1])]
        require(source_row["typedKey"] == static_row["key"] == row["key"] and source_row["values"] == static_row["values"], "qualified source row mismatch")
    purposes = indexed(documents["actions"]["actions"])
    require(len(purposes) == 26 and set(purposes) == set(m["release"]["purposes"]), "26 existing purposes")
    for key, value in selected.items():
        for flag in ("runtimeEnabled", "runtimeImplemented", "executionAllowed", "developmentAuthorized", "releaseAuthorized"):
            require(value.get(flag, False) is False, key + " claims actual execution/authorization")
        require(value["U21"] is True, "U21 changed")
    checks.append("51_topic_dispositions_36_supported_10_held_26_purposes_no_runtime_claim")

    # This is a typed audit projection, deliberately not the product schema.
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys=ON")
    db.executescript("""
      CREATE TABLE entity(kind TEXT NOT NULL, id TEXT NOT NULL, payload TEXT NOT NULL,
                          PRIMARY KEY(kind,id));
      CREATE TABLE binding(from_kind TEXT NOT NULL, from_id TEXT NOT NULL, role TEXT NOT NULL,
                           to_kind TEXT NOT NULL, to_id TEXT NOT NULL,
                           PRIMARY KEY(from_kind,from_id,role,to_kind,to_id),
                           FOREIGN KEY(from_kind,from_id) REFERENCES entity(kind,id) DEFERRABLE INITIALLY DEFERRED,
                           FOREIGN KEY(to_kind,to_id) REFERENCES entity(kind,id) DEFERRABLE INITIALLY DEFERRED);
    """)

    def entity(kind, identity, payload):
        db.execute("INSERT INTO entity VALUES(?,?,?)", (kind, identity, canonical(payload)))

    def bind(kind, identity, role, target_kind, target):
        if target is not None:
            db.execute("INSERT INTO binding VALUES(?,?,?,?,?)", (kind, identity, role, target_kind, target))

    require(sha(raw["source"]) == manifest["artifactSha256"] == region["sourceEvidenceSha256"], "derived source hash")
    require(len(raw["source"]) == manifest["artifactBytes"], "derived source byte count")
    # Keep the literal independently pinned, not computed from another manifest.
    raw_hash = "a561c95ded8860711179d70452b5866fdc409e58e98add1738e4e67e0a8f8103"
    require(source["sourceFingerprint"]["sha256"] == manifest["sourceFingerprint"]["sha256"] == region["sourceSha256"] == raw_hash,
            "original-source identity mismatch")
    objects = indexed(source["objects"], "sourceRef")
    nodes = {k: v for k, v in objects.items() if k.startswith("node/")}
    ways = {k: v for k, v in objects.items() if k.startswith("way/")}
    require((len(nodes), len(ways), len(objects)) == (344, 68, 412), "selected source object count")
    for identity, row in objects.items():
        require(isinstance(row["version"], int) and row["version"] > 0, "missing source version")
        entity("source.node" if identity in nodes else "source.way", identity, row)
        for index, node in enumerate(row.get("nodeRefs", [])):
            bind("source.way", identity, f"node[{index}]", "source.node", node)
    geo_places = indexed(region["places"])
    footprints = {row["sourceGeometryRef"] for row in geo_places.values()}
    require(len(footprints) == 9, "nine distinct footprints")
    for identity in footprints:
        ring = ways[identity]["nodeRefs"]
        require(ring[0] == ring[-1] and len(set(ring)) >= 3 and ways[identity]["tags"].get("building") == "yes", "building ring")
        points = [nodes[n]["coordinatesWgs84"] for n in ring]
        require(abs(sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(points, points[1:]))) > 1e-12, "zero area ring")
    actors, places, routes, services = [indexed(p[k]) for k in ("actors", "places", "routes", "services")]
    require(tuple(map(len, (actors, places, routes, services))) == (25, 13, 12, 7), "selected population topology")
    require(set(places) == set(geo_places), "place binding mismatch")
    require(p["selectedPopulation"]["anonymousPhysiologyProxySelected"] is False, "anonymous proxy reintroduced")
    require({r["sourceAlias"] for r in actors.values()} == set(action["bindings"]["actorUniverse"]), "conflict actors")
    owners = {row["owner"] for row in places.values()} | set(actors)
    for identity in sorted(owners):
        entity("owner", identity, {"id": identity, "declaredBy": "actor or fictional place owner"})
    for identity, row in places.items():
        require(row["sourceGeometryRef"] == geo_places[identity]["sourceGeometryRef"], "place geometry divergence")
        entity("place", identity, row)
        bind("place", identity, "geometry", "source.way", row["sourceGeometryRef"])
        bind("place", identity, "owner", "owner", row["owner"])
        for kind, field in (("zone", "zoneRef"), ("entry", "entryRef")):
            entity(kind, row[field], {"place": identity})
            bind(kind, row[field], "place", "place", identity)
    for identity, row in actors.items():
        entity("actor", identity, row)
        bind("actor", identity, "home", "place", row["homePlaceRef"])
        bind("actor", identity, "initial", "place", row["initialPlaceRef"])
        bind("actor", identity, "zone", "zone", row["initialZoneRef"])
        for edge in row["known"]["edgeRefs"]:
            bind("actor", identity, "known_edge", "route", edge)
    for identity, row in configs.items():
        entity("configuration", identity, row)
    for identity, row in supported_configs.items():
        entity("configuration.binding",identity,row)
        bind("configuration.binding",identity,"named_configuration","configuration",row["configurationId"])
        require(row["configurationId"] is not None or (row["source"]["id"] and row["source"]["pointer"]), "unnamed configuration lacks exact static source pointer")
    for identity, row in purposes.items():
        entity("purpose", identity, row)
    geo_routes = indexed(region["routes"])
    for identity, row in routes.items():
        entity("route", identity, row)
        for end in ("from", "to"):
            bind("route", identity, end, "place", row[end])
        require(row["normalMinutes"] == math.ceil(row["totalWork"]/4), "route ordinary duration")
        require(row["limitedMinutes"] == math.ceil(row["totalWork"]/3), "route limited duration")
        if identity in geo_routes:
            src = geo_routes[identity]
            require((src["from"], src["to"]) == (row["from"], row["to"]), "route endpoint disagreement")
            require(src["designDistanceMm"] == row["totalLengthMm"] and row["totalWork"] == (row["totalLengthMm"]+12499)//12500, "route work mapping")
            path = src["sourcePathNodeRefs"]
            require(len(src["sourceSegments"]) == len(path)-1, "source path segmentation")
            for index, segment in enumerate(src["sourceSegments"]):
                require((segment["from"], segment["to"]) == tuple(path[index:index+2]), "source path continuity")
                way = ways[segment["wayRef"]]
                pairs = set(zip(way["nodeRefs"], way["nodeRefs"][1:]))
                require((segment["from"],segment["to"]) in pairs or (segment["to"],segment["from"]) in pairs, "invented source edge")
                bind("route", identity, f"segment[{index}]", "source.way", segment["wayRef"])
                tags = way["tags"]
                require(tags.get("highway") not in ("motorway", "trunk") and tags.get("foot") not in ("no", "private", "use_sidepath") and tags.get("access") not in ("no", "private", "customers", "delivery"), "explicit source restriction ignored")
        else:
            require(row["totalLengthMm"] is None and row["totalWork"] == 4, "fictional interior connector mislabeled measured")
    reached = {"place.HP"}
    while True:
        new = reached | {r["to"] for r in routes.values() if r["from"] in reached} | {r["from"] for r in routes.values() if r["to"] in reached}
        if new == reached:
            break
        reached = new
    require(reached == set(places), "disconnected selected region")
    checks.append("344_nodes_68_ways_9_rings_13_places_12_connected_routes_and_work")
    for identity, row in services.items():
        entity("local.service", identity, row)
        for field, kind in (("place", "place"), ("operator", "actor"), ("authority", "owner"), ("purpose", "purpose")):
            bind("local.service", identity, field, kind, row[field])
    # Explicit integer windows avoid floor(1 * one-half) accidentally closing a service.
    for identity, duration in (("svc.C.exchange", 6), ("svc.W.storage", 2), ("svc.G.distribution", 2), ("svc.G.information", 2), ("svc.R.admission", 2), ("svc.R.distribution", 2)):
        window = services[identity]["capacityWindow"]
        require((window["minutes"],window["nominal"],window["halfRestricted"],window["blocked"]) == (duration,2,1,0), "service capacity window: " + identity)
    require(services["svc.R.rest"]["capacity"] == 4, "rest concurrent cap")
    checks.append("seven_services_provider_purpose_and_integer_capacity_windows")

    definitions = documents["stock"]["definitions"]
    require(s["privateLotInitializer"]["water"]["perBodyVolumeMl"] == 500 and s["privateLotInitializer"]["water"]["hydrationQ"] == 500*static["survival"]["intakeQPerHydrationMl"], "private water lot initializer")
    require(s["privateLotInitializer"]["food"]["perBodyMassG"] == 280 and s["privateLotInitializer"]["food"]["gameKcal"] == 1000 and s["privateLotInitializer"]["food"]["energyQ"] == 1000*static["survival"]["intakeQPerGameKcal"], "private food lot initializer")
    def_by_config = {row["configurationId"]: row for row in definitions.values()}
    base_sources = indexed(s["privateSourceRows"])
    site_variant = next(v for v in documents["stock"]["variants"] if v["id"] == s["selectedVariant"])
    site_sources = {r["sourceId"]: r for site in site_variant["sites"] for r in site["sourceRows"]}
    kit_sources = indexed(s["personalKitSourceRows"])
    home_storage_place = {r["initialStorageRef"]: next(q["id"] for q in places.values() if q["owner"] == r["initialSharedOwner"]) for r in base_sources.values()}
    site_storage_place = {f"stock.reference.{site['id']}.storage": f"place.{site['id']}" for site in site_variant["sites"]}
    rest_positions = indexed(p["restPositions"])
    variant_rows = {"reference.HP": None, **{r["id"]: r for r in s["householdReserveChoices"]["alternatives"]}}
    require(s["householdReserveChoices"]["maximumOneChoice"] is True and s["householdReserveChoices"]["appliesAfterRunStart"] is False, "reserve replacement boundary")
    expected_counts = {"reference.HP":1960,"reserve.low":1958,"reserve.medium":2000,"reserve.long":2192}
    snapshot_counts = {}
    layout_count = 0
    baseline_bodies = None
    for variant, replacement in variant_rows.items():
        sources = {**base_sources, **site_sources, **kit_sources}
        if replacement:
            require(set(replacement["replacesSourceIds"]) == {"HP.water", "HP.food"} and replacement["removedDefaultBodyCount"] == 18, "reserve overlays instead of replacing")
            for remove in replacement["replacesSourceIds"]:
                sources.pop(remove)
            sources.update(indexed(replacement["preservedSourceRows"]))
        for identity, row in sources.items():
            sid = variant + "/" + identity
            entity("stock.source", sid, row)
            bind("stock.source", sid, "configuration", "configuration", row.get("configurationRef",row.get("configurationId")))
        for season in SEASONS:
            snapshot = variant + "/" + season
            entity("start.snapshot", snapshot, {"variant":variant,"season":season,"mutuallyExclusive":True})
            bodies = {}
            def add_body(row, holder=None, parent=None):
                require(row["id"] not in bodies, "duplicate actual body")
                bodies[row["id"]] = dict(row, holder=holder, parent=parent)
            for source_id, row in base_sources.items():
                if source_id not in sources:
                    continue
                definition = def_by_config[row["configurationRef"]]
                assignments = {a["bodyRef"]:a for a in row["initialPortableAssignments"]}
                ids = expand_pattern(row["bodyIdPattern"],row["count"])
                require(set(assignments) <= set(ids) and row["storedCountAfterPortableAllocation"] == len(ids)-len(assignments), "portable amount duplication")
                for identity in ids:
                    a = assignments.get(identity)
                    holder = a["actorRef"] if a else None
                    add_body({"id":identity,"sourceId":source_id,"configurationRef":row["configurationRef"],"owner":holder or row["initialSharedOwner"],"placement":f"hand.{actors[holder]['sourceAlias']}.{a['hand']}" if a else row["initialStorageRef"],"place":actors[holder]["initialPlaceRef"] if a else home_storage_place[row["initialStorageRef"]],"massG":definition["packedMassG"],"grid":definition["grid"],"waterMl":definition["waterMl"],"gameKcal":definition["gameKcal"],"foodHydrationMl":definition["foodHydrationMl"],"lotId":"lot."+identity},holder)
            for original in s["siteBodyPlacements"]:
                row = dict(original)
                definition = definitions[row["key"]]
                require((row["configurationRef"],row["grid"],row["massG"],row["waterMl"],row["gameKcal"]) == (definition["configurationId"],definition["grid"],definition["packedMassG"],definition["waterMl"],definition["gameKcal"]), "site body differs from selected configuration")
                location = row["placement"]
                parent = "stock.reference.G.radio.1" if location == "slot.stock.reference.G.radio.1.cell" else None
                row["place"] = site_storage_place.get(location) or ("place.G" if location == "position.G.listening" or parent else rest_positions[location]["placeRef"])
                row["foodHydrationMl"] = definitions[row["key"]]["foodHydrationMl"]
                add_body(row,parent=parent)
            for original in s["personalKitBodies"]:
                row = dict(original,configurationRef=original["configRef"],lotId=None,waterMl=0,gameKcal=0,foodHydrationMl=0)
                holder = row["owner"]
                parent = None
                if "seasonPlacement" in row:
                    values = configs[row["configurationRef"]]["values"]
                    require(row["massG"] == values["massG"] and row["grid"] == values["grid"], "clothing differs from selected configuration")
                    if row["seasonPlacement"][season] == "home_storage":
                        row["placement"] = "storage.HP.reserve" if replacement and holder == "actor.P" else row["homeStorageRef"]
                        row["place"] = actors[holder]["homePlaceRef"]
                        holder = None
                    else:
                        require(row["seasonPlacement"][season] == "worn", "unselected season placement")
                        row["placement"] = "worn."+row["owner"]+"."+row["slot"]+"."+row["layer"]
                elif row["id"] == "kit.P.light":
                    parent = "kit.P.bag"
                elif row["id"] == "kit.P.cell":
                    parent = "kit.P.light"
                row.setdefault("place",actors[row["owner"]]["initialPlaceRef"])
                add_body(row,holder,parent)
            if replacement:
                for original in replacement["selectedBodies"]:
                    row = dict(original,place="place.HP")
                    add_body(row,"actor.P" if row["placement"].startswith("hand.P.") else None)
                require(not any(r["sourceId"] in {"HP.water","HP.food"} for r in bodies.values()), "default reserve bodies survived replacement")
            require(len(bodies) == expected_counts[variant], "finite body count " + snapshot)
            require(sum(r["massG"] for r in bodies.values()) == (replacement["globalAfterReplacement"]["massG"] if replacement else s["conservation"]["globalInitialMassG"]), "global mass")
            for field, expected in (("waterMl", replacement["globalAfterReplacement"]["waterMl"] if replacement else s["conservation"]["privateWaterMl"]+s["conservation"]["siteWaterMl"]),("gameKcal",replacement["globalAfterReplacement"]["gameKcal"] if replacement else s["conservation"]["privateGameKcal"]+s["conservation"]["siteGameKcal"])):
                require(sum(r.get(field,0) for r in bodies.values()) == expected, "global conserved " + field)
            require(sum(r.get("chargeQuanta") or 0 for r in bodies.values()) == 3240, "initial charge changed")
            for identity, row in bodies.items():
                key = snapshot+"/"+identity
                entity("body",key,row)
                bind("body",key,"snapshot","start.snapshot",snapshot)
                for field, kind in (("owner","owner"),("configurationRef","configuration"),("place","place"),("holder","actor")):
                    bind("body",key,field,kind,row[field])
                bind("body",key,"source","stock.source",variant+"/"+row["sourceId"])
                bind("body",key,"parent","body",snapshot+"/"+row["parent"] if row["parent"] else None)
                if row["lotId"]:
                    lot_key = snapshot+"/"+row["lotId"]
                    require(row["lotId"] == "lot."+identity, "lot/body identity")
                    entity("lot",lot_key,{"body":identity,"waterMl":row["waterMl"],"gameKcal":row["gameKcal"],"foodHydrationMl":row.get("foodHydrationMl",0)})
                    bind("lot",lot_key,"body","body",key)
            for identity, row in sources.items():
                actual = sum(b["sourceId"] == identity for b in bodies.values())
                expected = row.get("count",row.get("unitCount",len(row.get("bodyRefs",[]))))
                require(actual == expected, "source budget: " + identity)
            for row in s["exactFitRelations"]:
                key = snapshot+"/"+row["id"]
                require(bodies[row["bodyRef"]]["configurationRef"] == row["configurationRef"], "fit configuration mismatch")
                entity("fit",key,row)
                for field,kind,target in (("actor","actor",row["actorRef"]),("body","body",snapshot+"/"+row["bodyRef"]),("configuration","configuration",row["configurationRef"])):
                    bind("fit",key,field,kind,target)
            seasonal = [r for r in s["seasonalStartingPlacement"] if r["season"] == season]
            require(len(seasonal) == 25, "season actor coverage")
            for row in seasonal:
                actor_id = row["actorRef"]
                actual = sum(b["massG"] for b in bodies.values() if b["holder"] == actor_id)
                require(actual == row["initialCarriedMassG"] and actual <= actors[actor_id]["burden"]["hardG"], "season burden " + actor_id)
                require(set(row["wornBodyRefs"]) == {b["id"] for b in bodies.values() if b["owner"] == actor_id and b.get("seasonPlacement",{}).get(season) == "worn"}, "season worn set")
            layouts = [r for r in s["privateStorageLayouts"] if r["season"] == season and not (replacement and r["storageRef"] == "storage.HP")]
            layouts += s["siteStorageLayouts"]
            if replacement:
                layouts += [r for r in replacement["seasonLayouts"] if r["season"] == season]
            bag = s["playerBagLayout"]
            layouts += [dict(bag,storageRef="container.kit.P.bag",placements=bag["contents"],massCapacityG=bag["contentsLimitG"],packedMassG=bag["contentsMassG"])]
            packed = set()
            child_mass = {}
            for body in bodies.values():
                if body["parent"]:
                    child_mass[body["parent"]] = child_mass.get(body["parent"],0)+body["massG"]
            for layout in layouts:
                placements = list(layout.get("placements",[]))
                for run in layout.get("placementRuns",[]):
                    if "bodyRef" in run:
                        placements.append(run)
                    else:
                        placements += [{"bodyRef":f"{run['bodyStem']}.{index}","anchor":[run["xStart"]+(index-run["firstIndex"])*run["xStep"],run["y"]],"grid":run["grid"]} for index in range(run["firstIndex"],run["lastIndex"]+1)]
                cells = set()
                mass = 0
                layout_key = snapshot+"/"+layout["id"]
                entity("layout",layout_key,layout)
                for placement in placements:
                    identity = placement["bodyRef"]
                    body = bodies[identity]
                    require(identity not in packed and body["placement"] == layout["storageRef"], "body placed twice or in wrong location")
                    require(placement["grid"] == body["grid"], "packing shape changed")
                    packed.add(identity)
                    x,y = placement["anchor"];width,height=placement["grid"]
                    occupied = {(xx,yy) for xx in range(x,x+width) for yy in range(y,y+height)}
                    require(all(0<=xx<layout["grid"][0] and 0<=yy<layout["grid"][1] for xx,yy in occupied) and not cells.intersection(occupied), "packing bounds/overlap")
                    cells.update(occupied)
                    mass += body["massG"] + child_mass.get(identity,0)
                    bind("layout",layout_key,"body","body",snapshot+"/"+identity)
                require(mass == layout["packedMassG"] and mass <= layout["massCapacityG"], "layout mass")
                if "occupiedCells" in layout:
                    require(len(cells) == layout["occupiedCells"], "occupied cell total")
                layout_count += 1
            stored = {r["id"] for r in bodies.values() if r["placement"] in {q["storageRef"] for q in layouts}}
            require(packed == stored, "stored body lacks an exact placement")
            for actor_id,row in actors.items():
                known_bodies = list(row["known"]["initialOwnedBodyRefs"])
                known_sources = list(row["known"]["initialSharedStoredSourceRefs"])
                if replacement and actor_id == "actor.P":
                    sub = replacement["initialKnowledgeSubstitution"]
                    known_bodies = [b for b in known_bodies if b not in sub["removeBodyRefs"]] + sub["selectedOwnBodyRefs"]
                    known_sources = [b for b in known_sources if b not in sub["removeSourceRefs"]]
                for body in set(known_bodies):
                    require(bodies[body]["owner"] == actor_id, "initial known own body is not owned")
                    bind("start.snapshot",snapshot,"known."+actor_id,"body",snapshot+"/"+body)
                for source_id in known_sources:
                    require(source_id in sources, "stale known source after replacement")
                    bind("start.snapshot",snapshot,"known_source."+actor_id,"stock.source",variant+"/"+source_id)
            snapshot_counts[snapshot] = len(bodies)
            if snapshot == "reference.HP/spring":
                baseline_bodies = bodies
    checks.append("16_exclusive_start_snapshots_finite_bodies_lots_owners_sources_fit_grids_mass_and_knowledge")

    prep = m["preparationBinding"]
    offers = indexed(prep["offers"],"sourceAlias")
    prep_bodies = indexed(prep["sourceBodies"])
    require(prep["budgetPoints"] == 4 and prep["defaultCart"] == {"full500":0,"empty750":0} and len(offers) == 2 and len(prep_bodies) == 3, "preparation scope")
    for identity,row in offers.items():
        require(row["unitPrice"] == 2, "preparation price")
        entity("preparation.source",identity,row)
        bind("preparation.source",identity,"configuration","configuration",row["configurationRef"])
        require(sum(r["sourceRef"] == identity for r in prep_bodies.values()) == row["initialSaleUnits"], "finite preparation source count")
    for identity,row in prep_bodies.items():
        entity("preparation.body",identity,row)
        bind("preparation.body",identity,"configuration","configuration",row["configurationRef"])
        bind("preparation.body",identity,"source","preparation.source",row["sourceRef"])
        require(row["grid"] == [1,2] and row["massG"] == (520 if row["waterMl"] else 100), "preparation body shape/mass")
        require(row["lotRef"] == ("lot."+identity if row["waterMl"] else None), "preparation lot identity")
    def cart_eligible(entitled,full,empty):
        return type(full) is int and type(empty) is int and 0<=full<=2 and 0<=empty<=1 and 2*(full+empty)<=4 and (entitled or empty == 0)
    expected_carts = {(entitled,full,empty) for entitled in (False,True) for full in range(3) for empty in range(2) if cart_eligible(entitled,full,empty)}
    require({(r["entitlement"],r["full500"],r["empty750"]) for r in prep["acceptedCartCases"]} == expected_carts and len(prep["acceptedCartCases"]) == 8, "eight exact eligible preparation carts")
    invalid_carts = [(False,-1,0),(True,3,0),(True,0,2),(True,2,1),(False,0,1)]
    require(all(not cart_eligible(*v) for v in invalid_carts), "invalid preparation cart admitted")
    prep_combinations = 0
    for cart_index,row in enumerate(prep["acceptedCartCases"]):
        identity = "cart."+str(cart_index)
        entity("preparation.cart",identity,row)
        expected_bodies = [f"PREP.water.500.{i}" for i in range(1,row["full500"]+1)] + (["PREP.bottle.750.1"] if row["empty750"] else [])
        require(row["bodyRefs"] == expected_bodies and row["additionalBodyCount"] == len(expected_bodies), "preparation stable selected body order")
        mass = sum(prep_bodies[b]["massG"] for b in expected_bodies)
        water = sum(prep_bodies[b]["waterMl"] for b in expected_bodies)
        require(row["additionalMassG"] == mass and row["additionalWaterMl"] == water and row["costPoints"] == 2*len(expected_bodies) and row["expiredPoints"]+row["costPoints"] == 4, "preparation points/mass/water conservation")
        require(row["placement"] == [{"bodyRef":b,"anchor":[2+2*i,0],"grid":[1,2]} for i,b in enumerate(expected_bodies)], "preparation exact placement order")
        for body in expected_bodies:
            bind("preparation.cart",identity,"selected_body","preparation.body",body)
        for variant in variant_rows:
            for season in SEASONS:
                cells = {(0,0),(0,1)}
                for placement in row["placement"]:
                    x,y=placement["anchor"];w,h=placement["grid"]
                    occupied={(xx,yy) for xx in range(x,x+w) for yy in range(y,y+h)}
                    require(not cells.intersection(occupied) and all(0<=xx<6 and 0<=yy<4 for xx,yy in occupied), "preparation grid overlap/bounds")
                    cells.update(occupied)
                carry = next(v["initialCarriedMassG"] for v in s["seasonalStartingPlacement"] if v["actorRef"] == "actor.P" and v["season"] == season)
                require(s["playerBagLayout"]["contentsMassG"]+mass <= s["playerBagLayout"]["contentsLimitG"] and carry+mass <= actors["actor.P"]["burden"]["hardG"], "preparation bag/personal hard capacity")
                combination=variant+"/"+season+"/"+identity
                entity("preparation.combination",combination,{"bodyCount":expected_counts[variant]+len(expected_bodies),"additionalMassG":mass,"additionalWaterMl":water,"carriedMassG":carry+mass,"mutuallyExclusive":True})
                bind("preparation.combination",combination,"base","start.snapshot",variant+"/"+season)
                bind("preparation.combination",combination,"cart","preparation.cart",identity)
                prep_combinations += 1
    require(prep_combinations == 128, "preparation combination coverage")
    checks.append("two_finite_preparation_sources_three_bodies_eight_carts_128_exclusive_geometry_load_budgets_and_five_rejections")

    for row in inf["addressBindings"]:
        entity("radio.address",row["id"],row)
        bind("radio.address",row["id"],"channel","radio.channel",row["channelRef"])
    channels = indexed(documents["information"]["multiChannelRevision"]["channels"])
    require(set(channels) == {"RADIO.A","RADIO.B","RADIO.C"}, "three selected radio channels")
    for identity,row in channels.items():
        entity("radio.channel",identity,row)
    for row in inf["externalPublishers"]:
        entity("radio.service",row["serviceRef"],row)
        bind("radio.service",row["serviceRef"],"channel","radio.channel",row["channelRef"])
        schedule = channels[row["channelRef"]]["schedule"]
        count = len(range(schedule["startMinute"],m["release"]["durationMinutes"],schedule["repeatEveryMinutes"]))
        require(count == schedule["windowCount"] and count*schedule["windowMinutes"] == row["plannedTransmissionMinutes"], "radio finite schedule")
    for row in (inf["receiverPlacement"],inf["receiver2"]):
        entity("radio.receiver",row["bodyRef"],row)
        bind("radio.receiver",row["bodyRef"],"body","body","reference.HP/spring/"+row["bodyRef"])
        bind("radio.receiver",row["bodyRef"],"address","radio.address",row["tunedAddressRef"])
        bind("radio.receiver",row["bodyRef"],"cell","body","reference.HP/spring/"+row["installedCell"] if row["installedCell"] else None)
    require(inf["receiverPlacement"]["maximumTunedChannelsPerReceiver"] == 1 and inf["receiverPlacement"]["maximumForegroundAttentionPerActor"] == 1, "radio attention")
    checks.append("three_radio_channels_publishers_finite_schedule_and_exact_receiver_cell_refs")

    for row in documents["events"]["events"]:
        entity("event.definition",row["id"],row)
    recipes = indexed(events["recipes"])
    targets = indexed(events["targetRegistry"])
    # P0 baseline update 2026-12-11: Q1-51 authoring raised recipes 17->37 and targets
    # 34->35 (events worker, PR scope). The guard still asserts exact counts.
    require(len(recipes) == 37 and len(targets) == 35, "event recipe/target counts")
    require(len(events["eventSelection"]) == len(documents["events"]["events"]) == 51, "event disposition coverage")
    for identity,row in targets.items():
        entity("event.target",identity,row)
        kind = row["kind"]
        # P0 baseline update 2026-12-11: Q1-51 added kind "authored_external_source"
        # (aid.source.external.1). It has no separate physical referent in this
        # projection (unlike zone/entry/route/service/lot), so it binds to itself
        # as an event.target. Its operatorRef is null (external authority is not
        # an in-world actor, same pattern as svc.radio.A/B/C).
        target_kind = {"authored_zone":"zone","authored_entry":"entry","authored_edge":"route","authored_local_service":"local.service","authored_external_transmission_service":"radio.service","authored_external_source":"event.target","existing_food_lot":"lot"}[kind]
        bind("event.target",identity,"bound","lot" if kind == "existing_food_lot" else target_kind,"reference.HP/spring/"+identity if kind == "existing_food_lot" else identity)
        bind("event.target",identity,"operator","actor",row.get("operatorRef"))
    for identity,row in recipes.items():
        entity("event.recipe",identity,row)
        for target in row["semanticTargetRefs"]:
            bind("event.recipe",identity,"target","event.target",target)
    for row in events["eventSelection"]:
        identity = row["eventDefinitionRef"]
        require(bool(row["recipeRef"]) == row["selectedInCanonicalRegion"], "unselected event has active recipe or selected event missing one")
        entity("event.selection",identity,row)
        bind("event.selection",identity,"definition","event.definition",identity)
        bind("event.selection",identity,"recipe","event.recipe",row["recipeRef"])
        for target in row["semanticTargetRefs"]:
            bind("event.selection",identity,"target","event.target",target)
    outcomes = ["succeed_no_cost","fail_no_cost","succeed_cost","fail_cost","self_interrupt"]
    conflict_purposes = ["review.nonconsensual_transfer","review.resist","review.withdraw"]
    rows = {(r["purposeRef"],r["outcome"]):r for r in action["resultRows"]}
    require(len(rows) == 15 and set(rows) == {(p,o) for p in conflict_purposes for o in outcomes}, "3x5 conflict matrix")
    for row in rows.values():
        entity("conflict.row",row["id"],row)
        bind("conflict.row",row["id"],"purpose","purpose",row["purposeRef"])
        require(row["eligibility"]["requiresAliveAfterCandidateH"] is False and row["eligibility"]["requiresParticipationAfterCandidateH"] is False, "H death was filtered away")
        take = row["outcome"].startswith("succeed") if row["purposeRef"] == conflict_purposes[0] else row["outcome"].startswith("fail")
        require(row["transfer"]["bodyCount"] == int(take) and row["transfer"]["ownershipClaims"] == "unchanged", "conflict quantity/rights")
        require(row["contact"]["locationChange"] is False and row["contact"]["exitEdgeProgressWork"] == 0, "withdraw teleport")
    require(action["coordinator"]["durationGameMinutes"] == 3 and action["coordinator"]["singleResolution"] is True, "joint conflict clock")
    h = action["selectedCostRecipe"]
    require((h["healthDelta"],h["functionalUpperBound"],h["eligibleRecoveryMinutes"],h["channel"]) == (-30,2,2880,"hand") and h["resultingHealthZeroAllowed"] is True, "H recipe")
    require(max(0,20+h["healthDelta"]) == 0 and 4000+520 <= 10000*7//10, "fatal H numeric fit example")
    policy = p["rolePolicies"]["initiativePolicy"]
    require(policy["id"] == action["NPCDefensivePolicy"]["proactiveInitiation"]["policyId"] == "NPC-INITIATIVE-N08-01" and policy["actorRef"] == "actor.N08", "initiative binding")
    for key, weights in action["distribution"]["weights"].items():
        require(weights == static["survival"]["conflict"][key] and sum(weights) == 100, "C weights")
        for transfer,cost in ((True,True),(False,True),(True,False),(False,False)):
            for purpose in conflict_purposes:
                mask = [(not rows[purpose,o]["eligibility"]["requiresTakeDestinationFit"] or transfer) and (not rows[purpose,o]["eligibility"]["requiresCostH"] or cost) for o in outcomes]
                kept = [w if allowed else 0 for w,allowed in zip(weights,mask)]
                require(sum(Fraction(w,sum(kept)) for w in kept) == 1, "C masked normalization")
    checks.append("51_event_dispositions_37_recipes_typed_targets_and_3x5_conflict_H_terminal_boundary")
    closure = m["npcDecisionClosure"]
    for example in closure["examples"]:
        ratios = {k:Fraction(max(0,min(1000,v)-closure["thresholdPoints"][k]),1000-closure["thresholdPoints"][k]) for k,v in example["needs"].items() if v >= closure["thresholdPoints"][k]}
        winner = max(closure["tie"],key=lambda k:(ratios.get(k,Fraction(-1)), -closure["tie"].index(k))) if ratios else None
        require(winner == example["winner"], "NPC exact normalized excess example")
    starts = documents["seasons"]["environment"]["calendar"]["additionalStartCandidates"]
    require({r["season"] for r in starts} == set(SEASONS) and [f"{r['month']:02}-{r['day']:02} {r['hour']:02}:{r['minute']:02}" for r in starts] == m["release"]["seasonStarts"] and m["release"]["durationMinutes"] == documents["history"]["durationMinutes"] == 80640, "four starts and fixed history")
    checks.append("exact_NPC_ratio_examples_four_calendar_starts_and_fixed_80640_minutes")
    db.commit()
    require(not db.execute("PRAGMA foreign_key_check").fetchall(), "projection FK failure")

    def digest(connection):
        payload = [connection.execute("SELECT * FROM entity ORDER BY kind,id").fetchall(),connection.execute("SELECT * FROM binding ORDER BY from_kind,from_id,role,to_kind,to_id").fetchall()]
        return sha(canonical(payload).encode())

    before = digest(db)
    reloaded = sqlite3.connect(":memory:")
    reloaded.deserialize(db.serialize())
    reloaded.execute("PRAGMA foreign_keys=ON")
    require(not reloaded.execute("PRAGMA foreign_key_check").fetchall() and digest(reloaded) == before, "native SQLite reload altered projection")
    checks.append("native_SQLite_memory_commit_FK_check_and_serialized_reload_digest")
    probes = [
        ("dangling_way_node","source.way",next(iter(ways)),"source.node"),
        ("unknown_actor_place","actor","actor.P","place"),
        ("unknown_route_endpoint","route","edge.HP-G","place"),
        ("unknown_body_owner","body","reference.HP/spring/HP.water.1","owner"),
        ("unknown_lot_body","lot","reference.HP/spring/lot.HP.water.1","body"),
        ("unknown_event_recipe","event.selection","PHY.fire","event.recipe"),
    ]
    rejected = []
    for name,kind,identity,target_kind in probes:
        try:
            bind(kind,identity,"negative_probe."+name,target_kind,"__missing__")
            db.commit()
        except sqlite3.IntegrityError as error:
            require("FOREIGN KEY" in str(error), "negative probe failed for wrong reason")
            db.rollback()
            rejected.append(name)
        else:
            raise AssertionError("dangling reference accepted: " + name)
    require(len(rejected) == 6 and digest(db) == before and not db.execute("PRAGMA foreign_key_check").fetchall(), "negative probes mutated valid projection")
    checks.append("six_concrete_FK_negative_probes_rejected_and_rolled_back_without_mutation")
    changed = [key for key,value in raw.items() if (DATA / NAMES[key]).read_bytes() != value]
    require(not changed, "input changed during audit; rerun on a coherent snapshot: "+",".join(changed))
    snapshot_digests = {}
    for snapshot in snapshot_counts:
        prefix = snapshot+"/"
        rows = db.execute("SELECT * FROM entity WHERE kind IN ('body','lot','fit','layout') AND substr(id,1,?)=? ORDER BY kind,id",(len(prefix),prefix)).fetchall()
        snapshot_digests[snapshot] = sha(canonical(rows).encode())
    report = {
        "status":"passed", "scope":"selected design static data, exact arithmetic and isolated audit SQLite projection only",
        "parent":PARENT, "checksPassed":len(checks), "checksTotal":len(checks), "checks":checks,
        "selectedCounts":{"actors":25,"places":13,"routes":12,"localServices":7,"sourceNodes":344,"sourceWays":68,"distinctFootprints":9,"referenceBodies":1960,"referencePrivateBodies":1386,"referenceSiteBodies":421,"referenceKitBodies":153,"eventDefinitions":51,"eventRecipes":len(recipes),"conflictRows":15,"radioChannels":3},
        "exclusiveStartSnapshots":snapshot_counts,"checkedGridLayouts":layout_count,"exclusivePreparationCombinations":prep_combinations,
        "sqlite":{"version":sqlite3.sqlite_version,"schema":"entity(kind,id,payload) PK(kind,id); binding(from_kind,from_id,role,to_kind,to_id) with two deferred composite FKs to entity; audit-only typed projection","entities":db.execute("SELECT count(*) FROM entity").fetchone()[0],"bindings":db.execute("SELECT count(*) FROM binding").fetchone()[0],"foreignKeyErrors":0,"projectionSha256":before,"reloadDigestEqual":True,"snapshotBodyLotFitLayoutSha256":snapshot_digests,"negativeProbesRejected":rejected},
        "inputSha256":{key:sha(value) for key,value in raw.items() if key != "master"},
        "masterSelectionSha256":sha(canonical({key:value for key,value in m.items() if key not in {"validation","sourcePins","rootClosureChecks","status","authoringComplete","finalDesignFreezeAccepted"}}).encode()),
        "masterDigestRule":"Exclude validation/sourcePins/rootClosureChecks and completion status flags to prevent the final report from hashing itself. SQLite projection contains selected data only, never the master report.",
        "limitations":["Audit projection is not product DDL, an engine execution, a save-driver acceptance test or a whole-run playtest.","Sixteen start snapshots are mutually exclusive alternatives; their bodies are not summed into one world.","Original private OSM XML is not reread here; this audit verifies the retained source identity and public derivative hashes/references. Full polygon quality, real walkability and legal/product release approval are not certified."],
        "runtimeRuns":0,"productWrites":0,"reportFilesWritten":0,"developmentAuthorized":False,"releaseAuthorized":False,"U21":True,
    }
    print(json.dumps(report,ensure_ascii=False,separators=(",",":")))


if __name__ == "__main__":
    try:
        main()
    except (AssertionError, KeyError, ValueError, OSError, sqlite3.Error, subprocess.CalledProcessError) as error:
        print(json.dumps({"status":"failed","error":str(error),"runtimeRuns":0,"productWrites":0},ensure_ascii=False))
        sys.exit(1)
