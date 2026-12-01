-- U95 research-only supplement. No runtime inventory or action engine.
-- Only explicitly referenced base definitions and three H candidates are stored.
PRAGMA foreign_keys = ON;
PRAGMA page_size = 4096;

CREATE TABLE research_document (
    id TEXT PRIMARY KEY,
    version TEXT NOT NULL,
    authored_date TEXT NOT NULL,
    base_commit TEXT NOT NULL,
    input_sha256 TEXT NOT NULL CHECK (length(input_sha256) = 64),
    base_database_sha256 TEXT NOT NULL CHECK (length(base_database_sha256) = 64),
    predecessor_contract_sha256 TEXT NOT NULL CHECK (length(predecessor_contract_sha256) = 64),
    runtime_adoption INTEGER NOT NULL CHECK (runtime_adoption = 0),
    evidence_sources_json TEXT NOT NULL CHECK (json_valid(evidence_sources_json)),
    policy_json TEXT NOT NULL CHECK (json_valid(policy_json)),
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json))
);

CREATE TABLE definition_reference (
    kind TEXT NOT NULL CHECK (kind IN ('item_category', 'item_family', 'item_variant')),
    id TEXT NOT NULL,
    origin TEXT NOT NULL CHECK (origin IN ('base', 'candidate')),
    name TEXT NOT NULL,
    epistemic TEXT NOT NULL CHECK (epistemic = 'H'),
    parent_kind TEXT,
    parent_id TEXT,
    reference_json TEXT NOT NULL CHECK (json_valid(reference_json)),
    PRIMARY KEY (kind, id),
    CHECK ((parent_kind IS NULL) = (parent_id IS NULL)),
    FOREIGN KEY (parent_kind, parent_id) REFERENCES definition_reference(kind, id)
        DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE process_profile (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    operation TEXT NOT NULL,
    epistemic TEXT NOT NULL CHECK (epistemic = 'H'),
    runtime_adoption INTEGER NOT NULL CHECK (runtime_adoption = 0),
    executable_rule INTEGER NOT NULL CHECK (executable_rule = 0),
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json))
);

CREATE TABLE process_definition_ref (
    process_id TEXT NOT NULL REFERENCES process_profile(id),
    ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
    target_kind TEXT NOT NULL,
    target_id TEXT NOT NULL,
    role TEXT NOT NULL,
    epistemic TEXT NOT NULL CHECK (epistemic = 'H'),
    condition_text TEXT NOT NULL CHECK (length(condition_text) > 0),
    PRIMARY KEY (process_id, ordinal),
    UNIQUE (process_id, target_kind, target_id, role),
    FOREIGN KEY (target_kind, target_id) REFERENCES definition_reference(kind, id)
);

CREATE TABLE paper_case (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    primary_process_id TEXT NOT NULL REFERENCES process_profile(id),
    epistemic TEXT NOT NULL CHECK (epistemic = 'H'),
    material_kind TEXT NOT NULL CHECK (material_kind IN ('paper', 'textile', 'tape')),
    budget_unit TEXT NOT NULL,
    budget_total INTEGER NOT NULL CHECK (typeof(budget_total) = 'integer' AND budget_total > 0),
    prior_setup_time_ticks INTEGER NOT NULL CHECK (prior_setup_time_ticks >= 0),
    process_ids_json TEXT NOT NULL CHECK (json_valid(process_ids_json)),
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    UNIQUE (id, budget_total, budget_unit, material_kind)
);

CREATE TABLE case_snapshot (
    id TEXT PRIMARY KEY,
    case_id TEXT NOT NULL,
    ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
    branch TEXT NOT NULL,
    previous_snapshot_id TEXT,
    stage TEXT NOT NULL,
    elapsed_ticks INTEGER NOT NULL CHECK (typeof(elapsed_ticks) = 'integer' AND elapsed_ticks >= 0),
    total_spent_ticks INTEGER NOT NULL CHECK (typeof(total_spent_ticks) = 'integer' AND total_spent_ticks >= elapsed_ticks),
    material_kind TEXT NOT NULL,
    budget_unit TEXT NOT NULL,
    budget_total INTEGER NOT NULL,
    original_remaining INTEGER NOT NULL CHECK (typeof(original_remaining) = 'integer' AND original_remaining >= 0),
    work_in_progress INTEGER NOT NULL CHECK (typeof(work_in_progress) = 'integer' AND work_in_progress >= 0),
    usable_output INTEGER NOT NULL CHECK (typeof(usable_output) = 'integer' AND usable_output >= 0),
    installed INTEGER NOT NULL CHECK (typeof(installed) = 'integer' AND installed >= 0),
    recovered_limited INTEGER NOT NULL CHECK (typeof(recovered_limited) = 'integer' AND recovered_limited >= 0),
    loss_or_unrecovered INTEGER NOT NULL CHECK (typeof(loss_or_unrecovered) = 'integer' AND loss_or_unrecovered >= 0),
    original_function_available INTEGER NOT NULL CHECK (original_function_available IN (0, 1)),
    irreversible_changed INTEGER NOT NULL CHECK (irreversible_changed IN (0, 1)),
    source_location TEXT NOT NULL,
    output_location TEXT,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    CHECK (original_remaining + work_in_progress + usable_output + installed + recovered_limited + loss_or_unrecovered = budget_total),
    UNIQUE (case_id, ordinal),
    UNIQUE (case_id, branch, id),
    FOREIGN KEY (case_id, budget_total, budget_unit, material_kind)
        REFERENCES paper_case(id, budget_total, budget_unit, material_kind),
    FOREIGN KEY (case_id, branch, previous_snapshot_id)
        REFERENCES case_snapshot(case_id, branch, id) DEFERRABLE INITIALLY DEFERRED
);
