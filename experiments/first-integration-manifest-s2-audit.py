"""Read-only validation of first-integration research inputs.

No product state, media, network calls, source downloads or engine execution.
Historical source bytes must be supplied explicitly; the current checkout is
not assumed to equal the pinned parent revision.
"""

import argparse
from collections import Counter
from fractions import Fraction
import hashlib
import json
from pathlib import Path
import sys


def git_blob(raw):
    return hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest()


def at_pointer(value, pointer):
    if pointer == "":
        return value
    if not pointer.startswith("/"):
        raise ValueError("not a JSON pointer: " + pointer)
    for token in pointer[1:].split("/"):
        token = token.replace("~1", "/").replace("~0", "~")
        value = value[int(token)] if isinstance(value, list) else value[token]
    return value


def walk(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from walk(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk(child)


class Review:
    def __init__(self):
        self.checks = []

    def check(self, name, actual, expected=True):
        def compact(value):
            raw = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()
            if len(raw) <= 1800:
                return value
            return {"serializedBytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest(),
                    "entries": len(value) if isinstance(value, (list, dict)) else None}
        self.checks.append({"name": name, "passed": actual == expected,
                            "actual": compact(actual), "expected": compact(expected)})

    def grid(self, name, grid, positions, anchor_key, shape_key, expected_cells):
        occupied = set()
        valid = True
        for pos in positions:
            x, y = pos[anchor_key]
            width, height = pos[shape_key]
            if min(x, y) < 0 or min(width, height) <= 0:
                valid = False
            cells = {(a, b) for a in range(x, x + width)
                     for b in range(y, y + height)}
            if any(a >= grid[0] or b >= grid[1] for a, b in cells):
                valid = False
            if occupied & cells:
                valid = False
            occupied |= cells
        self.check(name + ".bounds_and_no_overlap", valid)
        self.check(name + ".occupied_cells", len(occupied), expected_cells)


def audit_manifest(d, review, source_root):
    c = d["counts"]
    configs = d["configurationDecisions"]
    units = d["mainMaterialUnits"]
    by_unit = {r["unitAlias"]: r for r in units}
    origins = d["inheritedSourceRows"] + d["addedSourceRows"]
    by_origin = {r["sourceAlias"]: r for r in origins}
    review.check("manifest.config_unique22", len({r["configurationId"] for r in configs}), 22)
    review.check("manifest.config_partition", dict(Counter(r["selection"] for r in configs)),
                 {"required_selected_material_role": 18, "optional_preparation_offer": 1,
                  "conditional_care_branch": 3})
    review.check("manifest.source_rows", [len(origins), len(by_origin)], [29, 29])
    review.check("manifest.bodies", [len(units), len(by_unit)], [30, 30])
    flattened = [a for r in origins for a in r["unitAliases"]]
    review.check("manifest.one_origin_per_body", sorted(flattened), sorted(by_unit))
    review.check("manifest.source_quantity", all(
        r["initialUnitCount"] == len(r["unitAliases"]) for r in origins))
    review.check("manifest.exact_configuration_source_join", all(
        by_unit[a]["sourceAlias"] == r["sourceAlias"] and
        by_unit[a]["configurationId"] == r["exactConfigurationRef"]
        for r in origins for a in r["unitAliases"]))
    review.check("manifest.new_origin_mass_and_contents_match_units", all(
        by_unit[a]["bodyMassG"] == r["bodyMassG"]
        and by_unit[a]["foodContentG"] == r["initialContentG"]
        for r in d["addedSourceRows"] for a in r["unitAliases"]))
    review.check("manifest.no_unselected_configuration", set(
        r["configurationId"] for r in units).issubset(
        r["configurationId"] for r in configs))
    review.check("manifest.config_unit_counts_and_aliases", all(
        r["mainPoolBodyUnits"] == sum(u["configurationId"] == r["configurationId"] for u in units)
        and sorted(r["unitAliases"]) == sorted(
            u["unitAlias"] for u in units if u["configurationId"] == r["configurationId"])
        for r in configs))
    review.check("manifest.fixed_and_preparation_partition",
                 dict(Counter(r["activation"] for r in units)),
                 {"fixed_material_allocation_candidate": 27, "accepted_preparation_purchase_only": 3})
    review.check("manifest.preparation_maximum_is_not_all_stock",
                 [c["maximumAcceptedPreparationPurchaseBodies"],
                  c["maximumActiveMaterialBodiesAfterPreparation"]],
                 [2, 27 + 2])
    masses_valid = all(r["derivedInitialMassG"] == (
        r["bodyMassG"] + r["waterContentMl"] + r["foodContentG"] + r["soapMaterialG"])
        for r in units)
    review.check("manifest.each_body_mass_counted_once", masses_valid)
    review.check("manifest.main_pool_mass", sum(r["derivedInitialMassG"] for r in units),
                 c["mainPoolModeledInitialMassG"])
    review.check("manifest.fixed_mass", sum(r["derivedInitialMassG"] for r in units
                 if r["activation"] == "fixed_material_allocation_candidate"),
                 c["fixedMaterialModeledInitialMassG"])
    review.check("manifest.water_all_origins_not_player_total",
                 sum(r["waterContentMl"] for r in units), 3000)
    food = [r for r in units if r["foodContentG"]]
    review.check("manifest.food_body_content_partition",
                 [len(food), sum(r["bodyMassG"] for r in food),
                  sum(r["foodContentG"] for r in food)], [4, 80, 1120])
    review.check("manifest.soap_not_extra_shell",
                 [by_unit["P.soap.base"]["bodyMassG"], by_unit["P.soap.base"]["soapMaterialG"]],
                 [0, 100])

    cyclic = []
    for alias in by_unit:
        seen = set()
        current = alias
        while current in by_unit:
            if current in seen:
                cyclic.append(alias)
                break
            seen.add(current)
            current = by_unit[current]["physicalParentAlias"]
    review.check("manifest.physical_parent_graph_acyclic", cyclic, [])
    gaps = {r["id"] for r in d["fieldLevelCompletionGaps"]}
    review.check("manifest.purpose_material_and_gap_references", all(
        r["sources"] and set(r["sources"]).issubset(by_unit) and set(r["gaps"]).issubset(gaps)
        for r in d["mandatoryPurposeRows"]))
    review.check("manifest.fourteen_unresolved_gaps",
                 [len(gaps), sum(r["resolved"] is False for r in d["fieldLevelCompletionGaps"])],
                 [14, 14])
    review.check("manifest.whole_run_and_admission_remain_false", all(
        d[k] is False for k in ["wholeScenarioManifestComplete",
                               "actualRunFactoryAdmissionAllowed", "actualSourceVerified",
                               "actualPlaceVerified", "actualFitVerified"]))
    review.check("manifest.closure_does_not_admit_whole_run", all(
        d["closureBoundaries"][k] is False for k in
        ["authoredWholeFirstRunManifestComplete", "actualRunFactoryAdmissionAllowed"]))
    false_flags = ["approved", "enabled", "spawnEnabled", "executionAllowed",
                   "actualSourceVerified", "actualPlaceVerified", "actualFitVerified",
                   "actualOwnershipOrAccessAdmitted", "actualRunFactoryAdmissionAllowed"]
    review.check("manifest.no_material_activation_including_conditional", all(
        obj[k] is False for obj in walk(d)
        for k in false_flags if k in obj))
    actual_refs = ["actualAssetRef", "actualSourceRef", "actualPlaceRef", "actualActorRef", "actualLotRef"]
    review.check("manifest.actual_refs_remain_null", all(
        obj[k] is None for obj in walk(d) for k in actual_refs if k in obj))
    review.check("manifest.no_actual_source_or_world_instances",
                 [d["actualWorldObjectsCreated"],
                  sum(r["actualSourceRef"] is not None or r["actualPlaceRef"] is not None for r in units)],
                 [0, 0])

    energy = d["energyBindings"]
    review.check("manifest.two_independent_cells_and_ledgers",
                 [len(energy), len({r["cellAlias"] for r in energy}),
                  len({r["ledgerAlias"] for r in energy})], [2, 2, 2])
    review.check("manifest.energy_parent_and_loaded_mass_once", all(
        by_unit[r["cellAlias"]]["physicalParentAlias"] == r["deviceAlias"]
        and r["loadedComparisonMassG"] ==
        by_unit[r["cellAlias"]]["derivedInitialMassG"] + by_unit[r["deviceAlias"]]["derivedInitialMassG"]
        and r["deviceIndependentEnergyStore"] is False
        and by_unit[r["cellAlias"]]["initialEnergyQuanta"] == r["initialQuanta"]
        and by_origin[by_unit[r["cellAlias"]]["sourceAlias"]]["initialEnergyQuanta"] == r["initialQuanta"]
        and by_unit[r["deviceAlias"]]["initialEnergyQuanta"] is None
        for r in energy))
    review.check("manifest.energy_initial_and_one_minute_sensitivity",
                 [sum(r["initialQuanta"] for r in energy),
                  sum(r["initialQuanta"] - r["costQuantaPerMinute"] for r in energy)], [240, 237])
    care = d["conditionalCareBranch"]
    composition = care["composition"]
    review.check("manifest.care_default_inactive",
                 [care["selectedForDefaultMaterialPool"], care["actualAdmissionAllowed"]], [False, False])
    review.check("manifest.care_shell_and_children_mass",
                 composition["shellMassG"] + sum(r["bodyMassG"] for r in composition["children"]),
                 composition["derivedLoadedMassG"])
    review.check("manifest.care_top_level_and_physical_units",
                 [composition["topLevelKitUnits"], composition["physicalBodyUnits"],
                  len(care["sourceRows"]), composition["derivedLoadedMassG"]], [1, 3, 3, 170])
    review.check("manifest.care_not_in_main_pool", all(
        a not in by_unit for r in care["sourceRows"] for a in r["unitAliases"]))
    care_masses = {composition["parentAlias"]: composition["shellMassG"],
                   **{r["alias"]: r["bodyMassG"] for r in composition["children"]}}
    review.check("manifest.care_origin_and_composition_mass_agree", all(
        len(r["unitAliases"]) == 1 and care_masses[r["unitAliases"][0]] == r["bodyMassG"]
        for r in care["sourceRows"]))
    review.grid("manifest.care_inner_grid", composition["innerGrid"], composition["children"],
                "position", "grid", 2)
    pack = d["packingCandidate"]
    review.grid("manifest.player_bag_grid", pack["internalGrid"], pack["positions"],
                "anchor", "shape", 13)
    review.check("manifest.player_bag_position_count", len(pack["positions"]), 8)
    box = d["sharedBoxPackingCandidate"]
    review.grid("manifest.shared_box_grid", box["internalGrid"], box["positions"],
                "anchor", "shape", 2)
    descendants = set()
    changed = True
    while changed:
        changed = False
        for r in units:
            if r["physicalParentAlias"] in descendants | {"P.bag.base"} and r["unitAlias"] not in descendants:
                descendants.add(r["unitAlias"])
                changed = True
    contents = sum(by_unit[a]["derivedInitialMassG"] for a in descendants)
    review.check("manifest.player_bag_max_mass_with_two_full500",
                 contents + 2 * by_unit["PREP.water.500.1"]["derivedInitialMassG"],
                 pack["maxSelectedMaterialContentsMassG"])
    worn_mass = sum(r["derivedInitialMassG"] for r in units
                    if r["physicalParentAlias"] == "actor-slot.player.worn-candidate")
    review.check("manifest.player_total_mass_not_burden_admission",
                 pack["maxSelectedMaterialContentsMassG"] + by_unit["P.bag.base"]["derivedInitialMassG"] + worn_mass,
                 c["maximumPComparedTotalMassG"])
    if source_root:
        source_by_id = {r["sourceId"]: r for r in d["sourcePins"]}
        data = {sid: json.loads((source_root / r["path"]).read_text())
                for sid, r in source_by_id.items() if r["path"].endswith(".json")}
        prior = data["resourceInputs"]["preparationInputs"]
        review.check("manifest.prior_fifteen_origins_deep_equal", d["inheritedSourceRows"],
                     prior["boundedInitialManifest"]["sourceRows"])
        exact = {r["id"] for r in data["u232"]["configurations"]}
        exact |= {r["exactConfigurationId"]
                  for r in data["authored"]["supportConfigurations"]["candidateConfigurations"]}
        review.check("manifest.exact_prior13_plus_authored9_ids",
                     sorted(r["configurationId"] for r in configs), sorted(exact))
        unresolved = []
        references = 0
        for obj in walk(d):
            if "sourceId" in obj and "jsonPointer" in obj:
                references += 1
                try:
                    at_pointer(data[obj["sourceId"]], obj["jsonPointer"])
                except (KeyError, IndexError, ValueError, TypeError):
                    unresolved.append([obj["sourceId"], obj["jsonPointer"]])
        review.check("manifest.direct_source_pointers_resolve", unresolved, [])
        return {"sourceFiles": len(source_by_id), "jsonSourceFiles": len(data),
                "directPointerOccurrences": references}
    return {"sourceFiles": None, "directPointerOccurrences": None}


def audit_production(d, manifest, budget, toolchain, review, source_root):
    outputs = d["imageExportSpecs"]
    output_by_id = {r["outputSpecId"]: r for r in outputs}
    base_outputs = [r for r in outputs if r["scope"] == "base"]
    conditional_outputs = [r for r in outputs if r["scope"] != "base"]
    audio = d["audioRoleSpecs"]
    audio_by_id = {r["audioSpecId"]: r for r in audio}
    items = d["itemRepresentations"]
    slots = d["slotProductionBindings"]
    rules = {r["productionSpecId"] for r in d["commonRuleAndTextFileSpecs"]}
    source_ids = (
        {r["productionSpecId"] for r in d["rasterEditableMasterSpecs"]}
        | {r["representationSpecId"] for r in items}
        | {r["symbolSpecId"] for r in d["uiSemanticSymbols"]}
        | {r["symbolSpecId"] for r in d["placeMarkerSymbols"]}
    )
    review.check("production.logical_slot_count_unique", [len(slots), len({r["proposalSlotId"] for r in slots})], [44, 44])
    review.check("production.original_planning_overlay120",
                 [len(d["sourcePlanningOverlay"]), len({r["planningId"] for r in d["sourcePlanningOverlay"]})],
                 [120, 120])
    review.check("production.separate_native_targets", dict(Counter(
        r["scope"] for r in d["nativeImageInputTargets"])), {"base": 7, "conditional_scene": 1})
    review.check("production.separate_editable_raster_masters", dict(Counter(
        r["scope"] for r in d["rasterEditableMasterSpecs"])), {"base": 7, "conditional_scene": 1})
    review.check("production.native_dimensions_and_calls_not_promised", all(
        r["nativeWidthPx"] is None and r["nativeHeightPx"] is None
        and r["generationCallsRequired"] is None
        for r in d["nativeImageInputTargets"]))
    review.check("production.raster_masters_xcf_not_flat_raw", all(
        r["editableMaster"]["format"] == "XCF" and len(r["editableMaster"]["layerRoles"]) >= 2
        for r in d["rasterEditableMasterSpecs"]))
    vectors = d["vectorEditableSourceSpecs"]
    review.check("production.vector_files_and_symbols", [
        len(vectors), sum(r["baseSymbolCount"] for r in vectors),
        sum(r["conditionalAdditionalSymbolCount"] for r in vectors)], [3, 50, 3])
    review.check("production.item_configurations_equal_manifest", sorted(
        r["exactConfigurationRef"] for r in items),
        sorted(r["configurationId"] for r in manifest["configurationDecisions"]))
    mandatory = {r["configurationId"] for r in manifest["configurationDecisions"]
                 if r["selection"] != "conditional_care_branch"}
    review.check("production.item_base19_and_conditional3", [
        sorted(r["exactConfigurationRef"] for r in items if r["scope"] == "base"),
        sum(r["scope"] == "conditional_care" for r in items)], [sorted(mandatory), 3])
    review.check("production.png_counts", [len(output_by_id), len(base_outputs), len(conditional_outputs)], [67, 63, 4])
    review.check("production.png_sources_resolve", all(r["sourceSpecRef"] in source_ids for r in outputs))
    review.check("production.png_format_count_and_depth", all(
        r["format"] == "PNG" and r["plannedFileCount"] == 1
        and r["bitDepthPerChannel"] == 8 and r["colorSpace"] == "sRGB" for r in outputs))
    dimensions = Counter(f'{r["widthPx"]}x{r["heightPx"]}' for r in base_outputs)
    review.check("production.base_dimensions_and_counts", dict(dimensions),
                 {"1920x1080": 4, "96x96": 3, "192x192": 3, "480x480": 3,
                  "256x256": 19, "48x48": 31})
    review.check("production.conditional_dimensions_and_counts", dict(Counter(
        f'{r["widthPx"]}x{r["heightPx"]}' for r in conditional_outputs)),
        {"1920x1080": 1, "256x256": 3})
    review.check("production.slot_output_and_rule_references", all(
        set(r["baseOutputRefs"]).issubset(output_by_id)
        and all(output_by_id[x]["scope"] == "base" for x in r["baseOutputRefs"])
        and set(r["conditionalVisualOutputRefs"]).issubset(output_by_id)
        and all(output_by_id[x]["scope"] != "base" for x in r["conditionalVisualOutputRefs"])
        and set(r["conditionalAudioRoleRefs"]).issubset(audio_by_id)
        and set(r["commonRuleRefs"]).issubset(rules)
        for r in slots))
    used_outputs = {x for r in slots for key in ["baseOutputRefs", "conditionalVisualOutputRefs"] for x in r[key]}
    review.check("production.all_planned_png_have_usage", sorted(used_outputs), sorted(output_by_id))
    review.check("production.slot_media_is_not_semantic_requirement", all(
        r["sameMeaningWithoutMedia"] is True and r["newIndependentPanelOrMediaPerSlotRequired"] is False
        for r in slots))
    review.check("production.audio_kind_counts", dict(Counter(r["kind"] for r in audio)),
                 {"music": 3, "ambience": 2, "ui_cue": 6})
    review.check("production.audio_rate_channels_and_duration", all(
        r["sampleRateHz"] == 48000 and r["channels"] == (1 if r["kind"] == "ui_cue" else 2)
        and Fraction(r["durationSeconds"]["numerator"], r["durationSeconds"]["denominator"])
        == Fraction(r["sampleFrames"], r["sampleRateHz"]) for r in audio))
    review.check("production.audio_loop_bounds", all(
        r["loop"]["startFrame"] == 0 and r["loop"]["endFrameExclusive"] == r["sampleFrames"]
        and r["loop"]["enabled"] == (r["kind"] != "ui_cue") for r in audio))
    review.check("production.music_16_bars_at_72bpm", [
        r["sampleFrames"] for r in audio if r["kind"] == "music"],
        [int(Fraction(16 * 4 * 60 * 48000, 72))] * 3)
    review.check("production.audio_master24_review16", all(
        r["master"]["bitsPerSample"] == 24 and r["reviewExport"]["bitsPerSample"] == 16
        and r["master"]["plannedBasename"] != r["reviewExport"]["plannedBasename"]
        for r in audio))
    project_ids = {r["projectSpecId"] for r in d["audioProjectSpecs"]}
    review.check("production.audio_project_references", len(project_ids) == 3 and all(
        r["projectSpecRef"] in project_ids for r in audio))
    review.check("production.audio_source_rights_and_measurement_pending", all(
        r["actualAudioProvider"] is None and r["actualGenerationTool"] is None
        and r["sourceInstrumentOrSampleRights"] is None and r["actualLoudnessMeasured"] is None
        and r["actualAuditionExecuted"] is False for r in audio))
    false_flags = ["approved", "productionAuthorized", "generated", "materialized", "rightsApproved",
                   "productDevelopmentResumed", "worldSpawnEnabled", "actualFitInferred"]
    review.check("production.all_media_nonproduction_flags", all(
        obj[k] is False for obj in walk(d) for k in false_flags if k in obj))
    review.check("production.actual_media_ids_paths_hashes_null", all(
        obj[k] is None for obj in walk(d) for k in
        ["actualAssetId", "actualPath", "actualHash", "actualRuntimeBinding"] if k in obj))
    review.check("production.acceptance_plan_not_executed", all(
        r["executed"] is False for r in d["acceptancePlan"]))
    review.check("production.font_candidate_matches_toolchain",
                 toolchain["koreanFontSelection"]["filename"], budget["font"]["candidate"])
    review.check("production.zero_actual_media", [
        d["counts"]["actualAssetsCreated"], d["counts"]["actualMediaFilesExported"],
        d["decisionMeaning"]["actualGenerationCalls"]], [0, 0, 0])
    if source_root:
        data_dir = source_root / "docs/research-data"
        prior = json.loads((data_dir / "first-integration-production-brief-v0.1-2026-12-07.json").read_text())["screenUsage"]
        ledger = json.loads((data_dir / "current-asset-production-plan-v0.1-2026-12-07.json").read_text())
        original_slots = {r["proposalSlotId"]: r for r in prior["slots"]}
        original_rows = {r["planningId"]: r for r in ledger["rows"]}
        review.check("production.original44_slot_ids", sorted(r["proposalSlotId"] for r in slots), sorted(original_slots))
        review.check("production.original_slot_semantics_preserved", all(
            r["sourceComponentRefs"] == original_slots[r["proposalSlotId"]]["componentRefs"]
            and r["sourcePlanningRefs"] == original_slots[r["proposalSlotId"]]["planningRefs"]
            and r["sourceAudioPlanningRefs"] == original_slots[r["proposalSlotId"]]["audioAlternative"]["candidatePlanningRefs"]
            and r["requiredTextSourcePreserved"] == original_slots[r["proposalSlotId"]]["requiredText"]
            for r in slots))
        review.check("production.all63_component_refs", len({
            x for r in slots for x in r["sourceComponentRefs"]}), 63)
        planning = {x for r in slots for k in ["sourcePlanningRefs", "sourceAudioPlanningRefs"] for x in r[k]}
        review.check("production.distinct_original_planning_ids106", len(planning), 106)
        mapping = {"sourceFamily": "family", "sourceMode": "mode", "sourcePriority": "priority",
                   "sourceComponents": "components", "sourceAssetId": "assetId", "sourceQuantity": "quantity",
                   "sourceApproved": "approved", "sourceProductionAuthorized": "productionAuthorized",
                   "sourceMaterialized": "materialized"}
        review.check("production.original120_roles_unchanged", all(
            r["planningId"] in original_rows and all(
                r[k] == original_rows[r["planningId"]][old] for k, old in mapping.items())
            for r in d["sourcePlanningOverlay"]))
        pointer_errors = []
        pointer_count = 0
        cache = {}
        for obj in walk(d):
            if "path" in obj and "jsonPointer" in obj:
                path = obj["path"]
                if not path.endswith(".json"):
                    continue
                pointer_count += 1
                try:
                    if path not in cache:
                        cache[path] = json.loads((source_root / path).read_text())
                    at_pointer(cache[path], obj["jsonPointer"])
                except (OSError, KeyError, IndexError, ValueError, TypeError):
                    pointer_errors.append([path, obj["jsonPointer"]])
        review.check("production.direct_source_pointers_resolve", pointer_errors, [])
        return {"directPointerOccurrences": pointer_count, "distinctPlanningIds": len(planning),
                "planningReferenceOccurrences": sum(len(r[k]) for r in slots for k in
                    ["sourcePlanningRefs", "sourceAudioPlanningRefs"])}
    return {"directPointerOccurrences": None, "distinctPlanningIds": None}


def audit_resources(budget, production, review):
    raster = budget["raster"]
    rows = raster["baseRows"] + raster["conditionalRows"]
    review.check("resources.each_raster_formula", all(
        r["rawRgba8Bytes"] == r["fileCount"] * r["widthPx"] * r["heightPx"] * 4 for r in rows))
    outputs = production["imageExportSpecs"]
    base = sum(r["widthPx"] * r["heightPx"] * 4 for r in outputs if r["scope"] == "base")
    conditional = sum(r["widthPx"] * r["heightPx"] * 4 for r in outputs if r["scope"] != "base")
    review.check("resources.base_pixels_from_actual_plan_rows", raster["allBaseRawRgba8Bytes"], base)
    review.check("resources.conditional_pixels_from_actual_plan_rows", raster["conditionalIncrementRawRgba8Bytes"], conditional)
    review.check("resources.complete_pixel_ledger", raster["allBasePlusConditionalRawRgba8Bytes"], base + conditional)
    active = 1920*1080*4 + 3*480*480*4 + 19*256*256*4 + 31*48*48*4
    scene = 1920*1080*4
    a = raster["activeSet"]
    review.check("resources.active_and_transition_ledger",
                 [a["rawRgba8Bytes"], a["sceneTransitionRawRgba8Bytes"],
                  a["conditionalItemsTransitionRawRgba8Bytes"]],
                 [active, active + scene, active + scene + 3*256*256*4])
    limits = raster["authoredLedgerCeilings"]
    review.check("resources.H_pixel_ceiling_comparison",
                 a["conditionalItemsTransitionRawRgba8Bytes"] <= limits["activeIncludingOneSceneTransitionBytes"]
                 and base + conditional <= limits["allPlannedRasterOutputsBytes"])
    for bytes_per_sample, field in [(3, "pcm24PayloadBytes"), (2, "pcm16PayloadBytes"), (4, "float32DecodedPayloadBytes")]:
        expected = sum(r["sampleFrames"] * r["channels"] * bytes_per_sample for r in production["audioRoleSpecs"])
        review.check("resources.audio_plan_" + field, budget["audio"]["totals"][field], expected)
        review.check("resources.audio_grouped_rows_" + field, all(
            r[field] == r["fileCount"] * r["framesPerFile"] * r["channels"] * bytes_per_sample
            for r in budget["audio"]["rows"]))
    stream = budget["audio"]["streamingBudgetHypothesis"]
    expected = ((stream["musicVoices"] + stream["ambienceVoices"]) *
                stream["secondsPerStreamingVoiceBuffer"] * 48000 * stream["streamingVoiceChannels"] * 4
                + stream["cueVoices"] * stream["cueMaxFrames"] * stream["cueChannels"] * 4)
    review.check("resources.audio_voice_sum", stream["musicVoices"] + stream["ambienceVoices"] + stream["cueVoices"], 5)
    review.check("resources.audio_buffer_payload", stream["decodedBufferPayloadBytes"], expected)
    review.check("resources.audio_H_buffer_ceiling", expected <= stream["authoredPayloadCeilingBytes"])
    review.check("resources.package_totals_still_unknown", all(budget["package"][k] is None for k in
        ["packageDownloadTargetBytes", "actualDownloadBytes", "actualInstalledBytes", "actualRuntimeResidentBytes"]))
    review.check("resources.no_runtime_streaming_claim", [stream["engineStreamingSelected"], stream["measured"]], [False, False])


def audit_toolchain(d, review):
    refs = {r["id"] for r in d["references"]}
    formal = [x for obj in walk(d) if "sourceRefs" in obj for x in obj["sourceRefs"]]
    review.check("tools.official_or_capability_references_resolve", sorted(set(formal) - refs), [])
    review.check("tools.no_installed_or_admitted_toolchain", all(
        r.get("installed", False) is False and r.get("roundTripTested", False) is False
        and r.get("outputRightsApproved", False) is False for r in d["researchSelections"]))
    review.check("tools.image_account_model_and_price_not_invented", all(
        d["imageGeneration"][k] is None for k in
        ["exposedModelName", "exposedModelVersion", "currentAccountPlan", "applicableContract", "remainingQuota", "perCallPriceUsd"]))
    review.check("tools.music_sources_still_unselected", all(
        d["musicProduction"][k] is None for k in ["provider", "model", "midiRenderer", "instrumentSet", "soundfont", "sampleLibrary"]))
    review.check("tools.font_metadata_not_binary_acquisition", all(
        d["koreanFontSelection"][k] is False for k in
        ["sourceFileDownloaded", "sourceFileByteVerified", "actualFontArtifactApproved"]))
    review.check("tools.action_counters_zero", all(v == 0 for k, v in d["actionCounters"].items() if k != "note"))


def run_audit(document, source_root=None):
    review = Review()
    review.check("boundary.no_production_or_run_admission", all(document[k] is False for k in
        ["approved", "enabled", "executionAllowed", "spawnEnabled", "productionAuthorized",
         "productRuntimeImplemented", "actualUserProfileGrantAllowed", "wholeScenarioManifestComplete",
         "actualRunFactoryAdmissionAllowed"]))
    review.check("boundary.no_actual_world_objects", document["actualWorldObjectsCreated"], 0)
    review.check("boundary.desktop_platforms_preserved", document["targetPlatforms"], ["Windows", "macOS"])
    source_evidence = {"status": "not-executed-no-historical-source-root", "verifiedFiles": None}
    if source_root:
        errors = []
        for pin in document["sourcePins"]:
            path = source_root / pin["path"]
            if not path.is_file():
                errors.append({"path": pin["path"], "reason": "missing"})
                continue
            raw = path.read_bytes()
            actual = (len(raw), git_blob(raw), hashlib.sha256(raw).hexdigest())
            expected = (pin["bytes"], pin["blob"], pin["sha256"])
            if actual != expected:
                errors.append({"path": pin["path"], "actual": actual, "expected": expected})
        review.check("sources.pinned_historical_bytes", errors, [])
        review.check("sources.pinned_path_unique", len({r["path"] for r in document["sourcePins"]}), len(document["sourcePins"]))
        source_evidence = {"status": "verified" if not errors else "failed",
                           "verifiedFiles": len(document["sourcePins"]) - len(errors),
                           "basisCommit": document["basisCommit"]}
    manifest_evidence = audit_manifest(document["manifestInputs"], review, source_root)
    production_evidence = audit_production(document["s2ProductionInputs"], document["manifestInputs"],
        document["resourceBudget"], document["toolchainInputs"], review, source_root)
    audit_resources(document["resourceBudget"], document["s2ProductionInputs"], review)
    audit_toolchain(document["toolchainInputs"], review)
    subject = {k: v for k, v in document.items() if k != "verification"}
    canonical = json.dumps(subject, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()
    return {"kind": "static-source-join-allocation-and-resource-arithmetic-only",
            "subjectSha256ExcludingVerification": hashlib.sha256(canonical).hexdigest(),
            "auditScriptSha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
            "passed": sum(r["passed"] for r in review.checks),
            "failed": sum(not r["passed"] for r in review.checks),
            "checks": review.checks, "sourceVerification": source_evidence,
            "manifestSourceReferences": manifest_evidence, "productionSourceReferences": production_evidence,
            "actualMediaGenerated": 0, "actualRuntimeOrDeviceTests": 0,
            "actualGeographicRequests": 0, "actualWorldObjectsCreated": 0,
            "boundary": "Research document validation only. No survival sufficiency, game behavior, image/audio quality, rights approval or package performance inferred."}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--source-root", type=Path,
                        help="Historical e04b57d source snapshot; omit to report byte/pointer checks not executed.")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    document = json.loads(args.input.read_text())
    report = run_audit(document, args.source_root)
    rendered = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        args.output.write_text(rendered)
    print(json.dumps({k: report[k] for k in ["passed", "failed", "sourceVerification",
                                           "manifestSourceReferences", "productionSourceReferences"]},
                     ensure_ascii=False))
    for check in report["checks"]:
        if not check["passed"]:
            print(json.dumps(check, ensure_ascii=False))
    return 1 if report["failed"] else 0


if __name__ == "__main__":
    sys.exit(main())
