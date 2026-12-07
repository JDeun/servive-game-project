"""Bounded H arithmetic/receipt audit. No product imports, scheduler or world writer."""
import argparse
import copy
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ACTORS = ["actor-slot.player", "actor-slot.npc-A", "actor-slot.npc-B"]


def load_fragment(path=None, pointer=""):
    value = json.loads(Path(path or ROOT / "behavior-device-observation-inputs.json").read_text())
    return _pointer(value, pointer) if pointer else value


def fingerprint(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()


def fixture_state(fragment=None, overrides=None):
    f = fragment or load_fragment()
    state = {"runAlias": "H.comparison.run.device-observation", "devices": {}, "ledgers": {},
             "knowledge": {a: {"records": [], "receipts": [], "knownBySegment": {}, "latestByTopic": {}} for a in ACTORS},
             "settlements": {}, "hiddenWorld": {"G.stock": None, "G.danger": None}}
    for d in f["deviceSpecs"]:
        state["devices"][d["key"]] = {
            "deviceAlias": d["deviceAlias"], "deviceConfigurationId": d["deviceConfigurationId"],
            "attachedChildAlias": d["cellAlias"], "cellConfigurationId": d["cellConfigurationId"],
            "sourceAlias": d["cellSourceAlias"], "ledgerAlias": d["ledgerAlias"],
            "sourceSlotAlias": d["sourceSlotAlias"], "deviceRevision": 1, "bindingRevision": 1,
            "deviceFunction": "serviceable", "cellFunction": "serviceable", "connectionValidH": True,
            "permissionValidH": True}
        state["ledgers"][d["ledgerAlias"]] = {"sourceAlias": d["cellSourceAlias"], "cellAlias": d["cellAlias"],
                                               "resourceKind": "electric_A", "quantityVersion": 1,
                                               "availableQuanta": d["initialQuanta"], "consumedQuanta": 0, "revision": 1}
    o = overrides or {}
    for d in f["deviceSpecs"]:
        key = d["key"]
        if key + "Balance" in o:
            state["ledgers"][d["ledgerAlias"]]["availableQuanta"] = o[key + "Balance"]
        if key + "Function" in o:
            state["devices"][key]["deviceFunction"] = o[key + "Function"]
        state["devices"][key].update(o.get(key + "ActualBindingPatch", {}))
    return state


def fixture_step(state, overrides=None, fragment=None):
    """Populate explicit comparison preconditions. The caller supplies world times."""
    f, o = fragment or load_fragment(), overrides or {}
    start = o.get("fromMinute", 0)
    step = {"fromMinute": start, "toMinute": o.get("toMinute", start+1),
            "terminalAtEndpoint": o.get("terminalAtEndpoint", False), "deviceInputs": {},
            "signalAvailable": o.get("signalAvailable", True),
            "radioChannel": o.get("radioChannel", "H.channel.A"),
            "receiverPlaceAlias": "place-role.H", "lampPlaceAlias": "place-role.H",
            "deviceExposedH": o.get("deviceExposedH", True), "surfaceOccluded": o.get("surfaceOccluded", False),
            "inspectTarget": o.get("inspectTarget", "H.storage.box.exterior-mark"),
            "actors": {}, "injectDraftFailure": o.get("injectDraftFailure", False)}
    for d in f["deviceSpecs"]:
        key, actual = d["key"], state["devices"][d["key"]]
        step["deviceInputs"][key] = {k: actual[k] for k in ["deviceAlias", "deviceConfigurationId", "attachedChildAlias",
                                                                         "cellConfigurationId", "sourceAlias", "ledgerAlias",
                                                                         "sourceSlotAlias", "deviceRevision", "bindingRevision"]}
        step["deviceInputs"][key].update({"operating": o.get(key + "On", key == "radio"),
                                          "modeId": d["modeId"], "outputAvailableH": o.get(key + "OutputAvailableH", True),
                                          "expectedLedgerRevision": o.get(key + "ExpectedLedgerRevision", state["ledgers"][d["ledgerAlias"]]["revision"])})
        step["deviceInputs"][key].update(o.get(key + "BindingPatch", {}))
    for a in ACTORS:
        step["actors"][a] = {"placeAlias": "place-role.G" if a == ACTORS[2] else "place-role.H",
                              "alive": True, "participationAllowedAfterInterruptions": True,
                              "awake": True, "activity": "awake_wait", "explicitListenIntent": True,
                              "attentionAllowsReception": True, "hearingOpportunityH": True,
                              "explicitInspectIntent": False, "attentionAllowsInspection": True,
                              "visualCapabilityH": True, "targetExteriorAccessAllowedH": True,
                              "jobStatusAtEndpoint": "running"}
    if o.get("inspectPlayer"):
        step["actors"][ACTORS[0]].update({"activity": "stationary_inspect", "explicitInspectIntent": True})
    for a, delta in o.get("actorPatch", {}).items():
        step["actors"][a].update(delta)
    return step


def actor_view(state, actor):
    """Only the actor's observed records. No clock, energy, cue or state mutation."""
    own = state["knowledge"][actor]
    return copy.deepcopy({"actorRef": actor, "observations": own["records"], "receiptHistory": own["receipts"]})


def _blank_result(step, status):
    start, end = step.get("fromMinute"), step.get("toMinute")
    interval = end-start if type(start) in (int, float) and type(end) in (int, float) else None
    return {"status": status, "fromMinute": start, "toMinute": end,
            "intervalMinutes": interval, "clockAdvancedByThisFunction": False,
            "newCostQuanta": {"radio": 0, "lamp": 0}, "output": {"radio": "not_settled", "lamp": "not_settled"},
            "newObservationRefs": {a: [] for a in ACTORS}, "newCueRefs": {a: [] for a in ACTORS},
            "privateReviewReasons": {}, "actorOutcome": {a: "이 구간에 새로 확인한 내용이 없습니다." for a in ACTORS}}


def _record(draft, actor, segment_key, payload, topic, revision, minute, correction_key, result):
    own = draft["knowledge"][actor]
    known = own["knownBySegment"].get(segment_key)
    if known is None:
        observation = f"Hobs.{actor}.{len(own['records'])+1}"
        supersedes = own["knownBySegment"].get(correction_key) if correction_key else None
        record = {"receivedByActorRef": actor, "actorId": actor, "observationId": observation,
                  "publicRef": observation, "sourceRef": payload["sourceRef"], "issuedAt": payload["issuedAt"],
                  "receivedAt": minute, "kind": payload["kind"], "scope": payload["scope"],
                  "claim": copy.deepcopy(payload["claim"]), "supersedes": supersedes}
        if payload.get("claimedSourceLabel"):
            record["claimedSourceLabel"] = payload["claimedSourceLabel"]
        own["records"].append(record)
        own["knownBySegment"][segment_key] = observation
        latest = own["latestByTopic"].get(topic)
        if latest is None or revision > latest["revision"]:
            own["latestByTopic"][topic] = {"revision": revision, "observationId": observation}
        result["newObservationRefs"][actor].append(observation)
        result["newCueRefs"][actor].append(observation)
        result["actorOutcome"][actor] = "새로 확인한 내용이 개인 기록에 추가되었습니다."
        known = observation
    own["receipts"].append({"observationId": known, "receivedAt": minute, "receiptOrdinal": len(own["receipts"])+1})


def evaluate_interval(state, step, fragment=None):
    """Return a proposed fixture state and current-effect delta; never advances time.

    P7 composition with other domains is the caller's responsibility. 'privateReviewReasons'
    is audit-only and must not become a product admission or player-facing oracle.
    """
    f = fragment or load_fragment()
    result = _blank_result(step, "settled")
    start, end = step.get("fromMinute"), step.get("toMinute")
    if type(start) is not int or type(end) is not int or start < 0 or end != start+1:
        result["status"] = "invalid_interval"
        return copy.deepcopy(state), result
    key, fp = f"{state['runAlias']}:{start}:{end}", fingerprint(step)
    if key in state["settlements"]:
        prior = state["settlements"][key]
        result["status"] = "replayed" if prior["fingerprint"] == fp else "interval_conflict"
        if result["status"] == "replayed":
            result["priorCommittedOutcome"] = copy.deepcopy(prior["result"])
        return copy.deepcopy(state), result
    draft = copy.deepcopy(state)
    if step["terminalAtEndpoint"]:
        result["status"] = "terminal_skip"
        draft["settlements"][key] = {"fingerprint": fp, "result": copy.deepcopy(result)}
        return draft, result
    try:
        for spec in f["deviceSpecs"]:
            name = spec["key"]
            device, requested = draft["devices"][name], step["deviceInputs"][name]
            ledger = draft["ledgers"][spec["ledgerAlias"]]
            if any(device.get(k) is None for k in ["deviceFunction", "cellFunction", "connectionValidH", "permissionValidH"]):
                raise ValueError("missing authoritative condition fixture")
            if not requested["operating"]:
                result["output"][name] = "off"
                continue
            expected = {"deviceAlias": spec["deviceAlias"], "deviceConfigurationId": spec["deviceConfigurationId"],
                        "attachedChildAlias": spec["cellAlias"], "cellConfigurationId": spec["cellConfigurationId"],
                        "sourceAlias": spec["cellSourceAlias"], "ledgerAlias": spec["ledgerAlias"], "sourceSlotAlias": spec["sourceSlotAlias"]}
            identity_ok = all(device[k] == v and requested[k] == v for k, v in expected.items())
            source_ok = ledger["sourceAlias"] == spec["cellSourceAlias"] and ledger["cellAlias"] == spec["cellAlias"] and ledger["resourceKind"] == "electric_A" and ledger["quantityVersion"] == 1
            revision_ok = all(requested[k] == device[k] for k in ["deviceRevision", "bindingRevision"]) and requested["expectedLedgerRevision"] == ledger["revision"]
            condition_ok = device["deviceFunction"] == "serviceable" and device["cellFunction"] == "serviceable"
            connected = device["connectionValidH"] and device["permissionValidH"]
            mode_ok = requested["modeId"] == spec["modeId"]
            enough = ledger["availableQuanta"] >= spec["costQuantaPerMinute"]
            checks = {"identity": identity_ok, "source": source_ok, "revision": revision_ok,
                      "condition": condition_ok, "connected": connected, "mode": mode_ok, "balance": enough}
            if not all(checks.values()):
                result["privateReviewReasons"][name] = [k for k, ok in checks.items() if not ok]
                continue
            cost = spec["costQuantaPerMinute"]
            ledger["availableQuanta"] -= cost
            ledger["consumedQuanta"] += cost
            ledger["revision"] += 1
            result["newCostQuanta"][name] = cost
            result["output"][name] = "active_for_settled_interval" if requested["outputAvailableH"] else "powered_no_observable_output"

        segments = {s["segmentRef"]: s for s in f["signalAndReportFixtures"]["segments"]}
        if (result["output"]["radio"] == "active_for_settled_interval" and step["signalAvailable"]
                and step["receiverPlaceAlias"] == f["signalAndReportFixtures"]["signalSource"]["authoredOutputPlaceAlias"]):
            for window in f["signalAndReportFixtures"]["broadcastWindows"]:
                if not (window["fromMinute"] == start and window["toMinute"] == end and window["channelRef"] == step["radioChannel"]
                        and window["transmitterOperatingH"] and window["receptionOpportunityH"]):
                    continue
                seg = segments[window["segmentRef"]]
                for actor, actor_input in step["actors"].items():
                    eligible = all(actor_input[k] for k in ["alive", "participationAllowedAfterInterruptions", "awake", "explicitListenIntent", "attentionAllowsReception", "hearingOpportunityH"])
                    compatible = actor_input["activity"] in ["attentive_listening"] + f["radioReceptionContract"]["passiveCompatibleForegrounds"]
                    if not (eligible and compatible and actor_input["placeAlias"] == step["receiverPlaceAlias"]):
                        continue
                    payload = {"sourceRef": seg["knownSourceRef"], "issuedAt": seg["issuedAtKnown"],
                               "kind": "received_report", "scope": {"subjectAlias": seg["claim"]["subjectAlias"], "extent": "actually_received_fragment_only"},
                               "claim": seg["claim"], "claimedSourceLabel": seg["claimedSourceLabel"]}
                    _record(draft, actor, seg["segmentRef"], payload, seg["topicRef"], seg["reportRevision"], end, seg["correctsSegmentRef"], result)
        target = f["lightObservationContract"]["target"]
        if result["output"]["lamp"] == "active_for_settled_interval" and step["deviceExposedH"] and not step["surfaceOccluded"] and step["inspectTarget"] == target["surfaceRef"]:
            for actor, actor_input in step["actors"].items():
                eligible = all(actor_input[k] for k in ["alive", "participationAllowedAfterInterruptions", "awake", "explicitInspectIntent", "attentionAllowsInspection", "visualCapabilityH", "targetExteriorAccessAllowedH"])
                if not (eligible and actor_input["activity"] == "stationary_inspect" and actor_input["placeAlias"] == step["lampPlaceAlias"] == target["targetPlaceAlias"]):
                    continue
                payload = {"sourceRef": target["targetAlias"], "issuedAt": None, "kind": "direct_surface_observation",
                           "scope": {"surfaceRef": target["surfaceRef"], "extent": "exterior_mark_only"}, "claim": target["payload"]}
                _record(draft, actor, target["surfaceRef"]+":v1", payload, target["surfaceRef"], 1, end, None, result)
        if step["injectDraftFailure"]:
            result = _blank_result(step, "draft_error")
            return copy.deepcopy(state), result
        draft["settlements"][key] = {"fingerprint": fp, "result": copy.deepcopy(result)}
        return draft, result
    except (KeyError, TypeError, ValueError) as error:
        result = _blank_result(step, "integrity_error")
        result["privateReviewReasons"] = {"integrity": str(error)}
        return copy.deepcopy(state), result


def _pointer(doc, path):
    value = doc
    for part in path.split("/")[1:]:
        part = part.replace("~1", "/").replace("~0", "~")
        value = value[int(part)] if isinstance(value, list) else value[part]
    return value


def audit(fragment=None, source_root=None, input_path=None, input_pointer=""):
    f = fragment or load_fragment()
    source_docs, source_checks, pointer_checks = {}, [], []
    if source_root is not None:
        for pin in f["sourcePins"]:
            raw = (Path(source_root) / pin["path"]).read_bytes()
            checks = {"bytes": len(raw) == pin["bytes"], "sha256": hashlib.sha256(raw).hexdigest() == pin["sha256"],
                      "gitBlob": hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest() == pin["blob"]}
            assert all(checks.values()), pin["path"]
            source_checks.append({"sourceId": pin["sourceId"], "passed": True, **checks})
            source_docs[pin["sourceId"]] = json.loads(raw) if pin["path"].endswith(".json") else raw.decode()
    def visit(value):
        if isinstance(value, dict):
            if "sourceId" in value and "jsonPointer" in value:
                if source_root is not None:
                    _pointer(source_docs[value["sourceId"]], value["jsonPointer"])
                pointer_checks.append([value["sourceId"], value["jsonPointer"]])
            for child in value.values(): visit(child)
        elif isinstance(value, list):
            for child in value: visit(child)
    visit(f)
    results = []
    for case in f["cases"]:
        state = fixture_state(f, case["initialOverrides"])
        initial_amounts = {k: v["availableQuanta"] for k, v in state["ledgers"].items()}
        previous_step = None
        for override in case["steps"]:
            if override.get("serializeBefore"):
                state = json.loads(json.dumps(state))
            step = copy.deepcopy(previous_step) if override.get("replayPrevious") else fixture_step(state, override, f)
            state, result = evaluate_interval(state, step, f)
            previous_step = step
        observed = {
            "balances": [state["ledgers"][d["ledgerAlias"]]["availableQuanta"] for d in f["deviceSpecs"]],
            "claimCounts": [len(state["knowledge"][a]["records"]) for a in ACTORS],
            "receiptCounts": [len(state["knowledge"][a]["receipts"]) for a in ACTORS],
            "costs": [result["newCostQuanta"][k] for k in ["radio", "lamp"]],
            "lastCueCounts": [len(result["newCueRefs"][a]) for a in ACTORS],
            "radioOutput": result["output"]["radio"], "lastStatus": result["status"]}
        for field, expected in case["expected"].items():
            assert observed[field] == expected, (case["caseId"], field, observed[field], expected)
        inv = case.get("invariant")
        own = state["knowledge"][ACTORS[0]]
        if inv == "idempotent_replay":
            assert result["status"] == "replayed" and sum(result["newCostQuanta"].values()) == 0
        elif inv == "scope_segment_only":
            assert list(own["knownBySegment"]) == ["H.segment.scope.v1"]
        elif inv == "private_correction":
            assert own["records"][1]["supersedes"] == own["records"][0]["observationId"]
            assert state["knowledge"][ACTORS[1]]["latestByTopic"]["G.contact"]["revision"] == 1
        elif inv == "no_phantom_supersedes":
            assert own["records"][0]["supersedes"] is None
        elif inv == "latest_received_revision_retained":
            assert own["latestByTopic"]["G.contact"]["revision"] == 2
        elif inv == "exterior_only":
            assert own["records"][0]["claim"] == f["lightObservationContract"]["target"]["payload"]
        elif inv == "identities_preserved":
            assert len(state["devices"]) == 2 and len(state["ledgers"]) == 2
        elif inv == "read_and_restore_pure":
            before = fingerprint(state)
            view = actor_view(state, ACTORS[0])
            view["observations"].clear()
            assert fingerprint(state) == before and len(actor_view(state, ACTORS[0])["observations"]) == 1
        elif inv == "hidden_world_noninterference":
            alternatives = []
            for stock, danger in [(0, True), (999, False)]:
                alt = fixture_state(f)
                alt["hiddenWorld"] = {"G.stock": stock, "G.danger": danger}
                alt, out = evaluate_interval(alt, fixture_step(alt, {}, f), f)
                alternatives.append({"views": [actor_view(alt, a) for a in ACTORS], "publicResult": out["actorOutcome"]})
            assert alternatives[0] == alternatives[1]
        # Universal checks establish only this finite fixture's privacy/conservation.
        for key, ledger in state["ledgers"].items():
            assert ledger["availableQuanta"] >= 0 and ledger["consumedQuanta"] >= 0
            assert ledger["availableQuanta"] + ledger["consumedQuanta"] == initial_amounts[key]
        for a in ACTORS:
            public = json.dumps(actor_view(state, a), ensure_ascii=False)
            for forbidden in ["internalOriginGroupRef", "H.window.", "H.segment.", "hiddenWorld", "privateReviewReasons"]:
                assert forbidden not in public, (case["caseId"], forbidden)
        assert result["clockAdvancedByThisFunction"] is False
        results.append({"caseId": case["caseId"], "title": case["title"], "passed": True, "observed": observed})
    # Boundary robustness only; malformed values never create an interval, not a schema implementation.
    malformed_checks = []
    for malformed in [{"fromMinute": "0", "toMinute": 1}, {"fromMinute": None, "toMinute": 1},
                      {"fromMinute": False, "toMinute": 1}, {"fromMinute": 0}]:
        initial = fixture_state(f)
        after, result = evaluate_interval(initial, malformed, f)
        assert result["status"] == "invalid_interval" and after == initial
        malformed_checks.append({"input": malformed, "passed": True})
    return {"documentType": "bounded_device_observation_H_audit_result", "basisCommit": f["basisCommit"],
            "inputSha256": hashlib.sha256(Path(input_path).read_bytes()).hexdigest() if input_path else None,
            "inputPointer": input_pointer, "fragmentCanonicalSha256": fingerprint(f),
            "sourceFileCount": len(source_checks), "sourceFiles": source_checks,
            "declaredSourceFileCount": len(f["sourcePins"]),
            "sourceValidationStatus": "passed_exact_bytes_hashes_and_pointers" if source_root is not None else "not_run_no_source_root",
            "sourcePointerReferenceCount": len(pointer_checks), "uniqueSourcePointerCount": len(set(map(tuple, pointer_checks))),
            "sourcePointersValidated": len(pointer_checks) if source_root is not None else 0,
            "caseCount": len(results), "passedCount": len(results), "failedCount": 0, "results": results,
            "malformedIntervalChecks": malformed_checks,
            "actualRunFactoryAdmissionAllowed": False, "wholeRunComplete": False, "productRuntimeImplemented": False,
            "interpretation": "Pinned-source/field checks and finite H arithmetic/receipt invariants only. No product engine or full-run acceptance executed."}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, default=ROOT / "behavior-device-observation-inputs.json")
    parser.add_argument("--pointer", default="", help="JSON Pointer selecting the embedded device fragment")
    parser.add_argument("--source-root", type=Path, help="Exact pinned commit snapshot; omitted means source checks explicitly NOT RUN")
    parser.add_argument("--output", type=Path, default=ROOT / "behavior-device-observation-audit-result.json")
    args = parser.parse_args()
    report = audit(load_fragment(args.input, args.pointer), args.source_root, args.input, args.pointer)
    target = args.output
    target.write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n")
    print(json.dumps({"passed": report["passedCount"], "sources": report["sourceFileCount"],
                      "pointers": report["sourcePointersValidated"], "sourceValidationStatus": report["sourceValidationStatus"], "result": str(target)}))
