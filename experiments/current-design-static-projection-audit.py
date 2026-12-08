#!/usr/bin/env python3
"""Read-only research projection. Not a product DB, scheduler or permission gate."""
import hashlib
import json
import sqlite3
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
D = ROOT / "docs/research-data"
def read(name):
    return json.loads((D / name).read_bytes())

def canonical(obj):
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

p = read("current-selected-static-design-package-v0.1-2026-12-08.json")
w = read("current-initial-world-binding-fixture-v0.1-2026-12-08.json")
b = read("current-action-event-binding-review-v0.1-2026-12-08.json")
c = read("world-event-catalogue-v0.1-2026-12-03.json")
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys=ON")
db.executescript("""
CREATE TABLE scope(id TEXT PRIMARY KEY);
CREATE TABLE config(key TEXT PRIMARY KEY, selected INTEGER NOT NULL CHECK(selected IN(0,1)), payload TEXT NOT NULL);
CREATE TABLE actor(scope TEXT, id TEXT, zone TEXT NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(scope,id),
 FOREIGN KEY(scope,zone) REFERENCES zone(scope,id));
CREATE TABLE zone(scope TEXT REFERENCES scope(id), id TEXT, payload TEXT NOT NULL, PRIMARY KEY(scope,id));
CREATE TABLE source(scope TEXT REFERENCES scope(id), id TEXT, quantity INTEGER CHECK(quantity>=0), payload TEXT NOT NULL, PRIMARY KEY(scope,id));
CREATE TABLE asset(scope TEXT, id TEXT, key TEXT NOT NULL REFERENCES config(key),
 source TEXT NOT NULL, mass INTEGER NOT NULL CHECK(mass>=0), payload TEXT NOT NULL, PRIMARY KEY(scope,id),
 FOREIGN KEY(scope,source) REFERENCES source(scope,id));
CREATE TABLE placement(scope TEXT, id TEXT, kind TEXT NOT NULL, parent TEXT, actor TEXT, zone TEXT, payload TEXT NOT NULL,
 PRIMARY KEY(scope,id), FOREIGN KEY(scope,id) REFERENCES asset(scope,id), FOREIGN KEY(scope,parent) REFERENCES asset(scope,id),
 FOREIGN KEY(scope,actor) REFERENCES actor(scope,id), FOREIGN KEY(scope,zone) REFERENCES zone(scope,id),
 CHECK(parent IS NULL OR parent<>id));
CREATE TABLE fit(id TEXT PRIMARY KEY, actor TEXT NOT NULL, config_ref TEXT NOT NULL,payload TEXT NOT NULL);
CREATE TABLE event(id TEXT PRIMARY KEY, grade TEXT NOT NULL CHECK(grade IN('A','B','C','D','E')), effect TEXT NOT NULL, payload TEXT NOT NULL);
CREATE TABLE action(id TEXT PRIMARY KEY, scope TEXT NOT NULL CHECK(scope IN('I','R')), payload TEXT NOT NULL);
CREATE TABLE contract_case(id TEXT PRIMARY KEY, event_id TEXT REFERENCES event(id), action_id TEXT REFERENCES action(id), payload TEXT NOT NULL);
CREATE TRIGGER selected_asset_only BEFORE INSERT ON asset
WHEN (SELECT selected FROM config WHERE key=NEW.key) <> 1
BEGIN SELECT RAISE(ABORT,'held config'); END;
""")
checks = {}
def check(name, condition):
    checks[name] = bool(condition)
    if not condition:
        raise AssertionError(name)

def rows(sql, args=()):
    return db.execute(sql,args).fetchall()

def negative(name, fn):
    db.execute("SAVEPOINT probe")
    rejected = False
    try:
        fn()
    except sqlite3.IntegrityError:
        rejected = True
    finally:
        db.execute("ROLLBACK TO probe")
        db.execute("RELEASE probe")
    check(name,rejected)

# Actual checked-out bytes of selected immutable JSON sources; evolving docs not source pins here.
for pin in b["sourcePins"]:
    raw = (ROOT / pin["path"]).read_bytes()
    git_blob = hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()
    check("pin:"+pin["path"],git_blob==pin["blob"])
check("input_flags", all(not x["approved"] and x["U21"] for x in (p,w,b)))
configs=p["configurations"]+p["heldConfigurations"]
db.executemany("INSERT INTO config VALUES(?,?,?)",
 [(x["key"],int(i<len(p["configurations"])),canonical(x)) for i,x in enumerate(configs)])
check("configs",rows("SELECT selected,count(*) FROM config GROUP BY selected")==[(0,10),(1,36)])
baseline=w["baseline"]
db.execute("INSERT INTO scope VALUES('base')")
db.executemany("INSERT INTO zone VALUES(?,?,?)",[("base",x["zone"],canonical(x)) for x in baseline["placeRoles"]])
db.executemany("INSERT INTO actor VALUES(?,?,?,?)",[("base",x["id"],x["zone"],canonical(x)) for x in baseline["actors"]])
def add_sources(scope, data, count_key):
    db.executemany("INSERT INTO source VALUES(?,?,?,?)",[(scope,x["id"],x[count_key],canonical(x)) for x in data])
def add_assets(scope,data,mass_key):
    db.executemany("INSERT INTO asset VALUES(?,?,?,?,?,?)",[(scope,x["id"],x["key"],x["source"],x[mass_key],canonical(x)) for x in data])
add_sources("base",baseline["sourceRows"],"quantity")
add_assets("base",baseline["assets"],"initialMassG")
for x in baseline["assets"]:
    pos=x["placement"]
    db.execute("INSERT INTO placement VALUES(?,?,?,?,?,?,?)",("base",x["id"],pos["type"],pos.get("parent"),pos.get("actor"),pos.get("zone"),canonical(pos)))
db.executemany("INSERT INTO fit VALUES(?,?,?,?)",[(x["id"],x["actor"],x["configId"],canonical(x)) for x in baseline["fitRelations"]])
for prof in w["reserveProfiles"]:
    scope=prof["id"]
    db.execute("INSERT INTO scope VALUES(?)",(scope,))
    db.execute("INSERT INTO zone VALUES(?,?,?)",(scope,"reserve.H",canonical({"synthetic":True})))
    db.execute("INSERT INTO actor VALUES(?,?,?,?)",(scope,"P","reserve.H",canonical({"synthetic":True})))
    add_sources(scope,prof["sourceRows"],"unitCount")
    add_assets(scope,prof["assets"],"massG")
    for x in prof["assets"]:
        storage=x["placement"]=="reserve.H"
        db.execute("INSERT INTO placement VALUES(?,?,?,?,?,?,?)",(scope,x["id"],"zone" if storage else "carry",None,None if storage else "P","reserve.H" if storage else None,canonical(x["placement"])))
    check("reserve_capacity:"+scope,prof["storage"]["massG"]<=prof["cap"]["massG"] and prof["storage"]["gridCells"]<=prof["cap"]["gridCells"])
    check("reserve_mass:"+scope,rows("SELECT sum(mass) FROM asset WHERE scope=?",(scope,))[0][0]==prof["totals"]["massG"])
db.executemany("INSERT INTO event VALUES(?,?,?,?)",[(x["id"],x["grade"],x["effect"],canonical(x)) for x in b["events"]])
db.executemany("INSERT INTO action VALUES(?,?,?)",[(x["id"],x["scope"],canonical(x)) for x in b["actions"]])
db.executemany("INSERT INTO contract_case VALUES(?,?,?,?)",[(x["id"],x.get("event"),x.get("action"),canonical(x)) for x in b["cases"]])
db.commit()
check("base_counts",rows("SELECT (SELECT count(*) FROM actor WHERE scope='base'),(SELECT count(*) FROM source WHERE scope='base'),(SELECT count(*) FROM asset WHERE scope='base')")==[(3,39,40)])
check("asset_counts",dict(rows("SELECT scope,count(*) FROM asset GROUP BY scope"))=={"base":40,"reserve.low":16,"reserve.medium":58,"reserve.long":250})
check("source_quantity",not rows("SELECT s.scope,s.id FROM source s LEFT JOIN asset a ON a.scope=s.scope AND a.source=s.id GROUP BY s.scope,s.id,s.quantity HAVING count(a.id)<>s.quantity"))
check("one_placement",not rows("SELECT a.scope,a.id FROM asset a LEFT JOIN placement p ON p.scope=a.scope AND p.id=a.id WHERE p.id IS NULL"))
check("event_counts",dict(rows("SELECT grade,count(*) FROM event GROUP BY grade"))=={"A":16,"B":17,"C":10,"D":3,"E":5})
check("context_count",rows("SELECT count(*) FROM event WHERE effect='context_only'")==[(8,)])
check("event_exact",set(x[0] for x in rows("SELECT id FROM event"))==set(x["id"] for x in c["definitions"]))
check("action_counts",dict(rows("SELECT scope,count(*) FROM action GROUP BY scope"))=={"I":20,"R":6})
check("fits",rows("SELECT count(*) FROM fit")==[(20,)])
check("cases_unexecuted",all(not x["executed"] for x in b["cases"]))
check("absence_of_product_geo",w["geo"]["actualRegionPackage"] is None and not w["geo"]["actualRightsApproved"])
check("no_implicit_activation",all(not x["enabled"] for x in b["actions"]+b["events"]))
# Actual SQL negative probes, rolled back. Do not call these runtime tests.
first=baseline["assets"][0]
negative("duplicate_asset",lambda:db.execute("INSERT INTO asset VALUES(?,?,?,?,?,?)",("base",first["id"],first["key"],first["source"],first["initialMassG"],"{}")))
negative("unknown_source",lambda:db.execute("INSERT INTO asset VALUES(?,?,?,?,?,?)",("base","negative.missing",first["key"],"missing",0,"{}")))
negative("held_configuration",lambda:db.execute("INSERT INTO asset VALUES(?,?,?,?,?,?)",("base","negative.held",p["heldConfigurations"][0]["key"],first["source"],0,"{}")))
negative("negative_mass",lambda:db.execute("INSERT INTO asset VALUES(?,?,?,?,?,?)",("base","negative.mass",first["key"],first["source"],-1,"{}")))
negative("duplicate_placement",lambda:db.execute("INSERT INTO placement VALUES(?,?,?,?,?,?,?)",("base",first["id"],"zone",None,None,"fixture.zone.H","{}")))
negative("unknown_event_case",lambda:db.execute("INSERT INTO contract_case VALUES(?,?,?,?)",("negative.case","missing",None,"{}")))
check("integrity",rows("PRAGMA integrity_check")==[("ok",)])
check("foreign_keys",rows("PRAGMA foreign_key_check")==[])
# Deterministic readback digest, over projected row values ordered by all columns.
tables=["scope","config","zone","actor","source","asset","placement","fit","event","action","contract_case"]
result={}
for table in tables:
    cols=len(rows("PRAGMA table_info("+table+")"))
    order=",".join(str(i) for i in range(1,cols+1))
    result[table]=rows("SELECT * FROM "+table+" ORDER BY "+order)
digest=hashlib.sha256(canonical(result).encode()).hexdigest()
print(canonical({"audit":"ACTION-EVENT-RC4 native research projection","checks":checks,"check_count":len(checks),"rows":{k:len(v) for k,v in result.items()},"projection_sha256":digest,"actual_product_execution":False,"actual_world_admission":False,"approved":False}))
