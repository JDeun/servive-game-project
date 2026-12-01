PRAGMA foreign_keys = ON;
PRAGMA page_size = 4096;
PRAGMA journal_mode = DELETE;
PRAGMA auto_vacuum = NONE;

CREATE TABLE research_document (
    id TEXT PRIMARY KEY,
    version TEXT NOT NULL,
    base_commit TEXT NOT NULL CHECK(length(base_commit) = 40),
    input_sha256 TEXT NOT NULL CHECK(length(input_sha256) = 64),
    schema_sha256 TEXT NOT NULL CHECK(length(schema_sha256) = 64),
    builder_sha256 TEXT NOT NULL CHECK(length(builder_sha256) = 64),
    epistemic TEXT NOT NULL CHECK(epistemic = 'H'),
    runtime_adoption INTEGER NOT NULL CHECK(runtime_adoption = 0),
    raw_json TEXT NOT NULL CHECK(json_valid(raw_json))
);

CREATE TABLE source_reference (
    source_key TEXT PRIMARY KEY,
    path TEXT NOT NULL,
    sha256 TEXT NOT NULL CHECK(length(sha256) = 64),
    role TEXT NOT NULL
);

CREATE TABLE definition_reference (
    kind TEXT NOT NULL,
    definition_id TEXT NOT NULL,
    name TEXT NOT NULL,
    origin TEXT NOT NULL CHECK(origin IN ('base', 'u95')),
    disposition TEXT NOT NULL CHECK(disposition IN
        ('item_vehicle_target', 'spatial_target', 'facility_context',
         'abstract_function_component', 'non_object_context')),
    PRIMARY KEY(kind, definition_id)
) WITHOUT ROWID;

CREATE TABLE action_definition (
    action_id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    meaning TEXT NOT NULL
);

CREATE TABLE decision_status (
    status_id TEXT PRIMARY KEY CHECK(status_id IN
        ('conditional_candidate', 'unresolved', 'not_applicable',
         'scope_excluded', 'context_delegate')),
    meaning TEXT NOT NULL
);

CREATE TABLE action_profile (
    profile_id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    target_kinds_json TEXT NOT NULL CHECK(json_valid(target_kinds_json)),
    epistemic TEXT NOT NULL CHECK(epistemic = 'H')
);

CREATE TABLE action_rule (
    rule_id TEXT PRIMARY KEY,
    action_id TEXT NOT NULL REFERENCES action_definition(action_id),
    status_id TEXT NOT NULL REFERENCES decision_status(status_id),
    reason TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK(json_valid(raw_json)),
    UNIQUE(rule_id, action_id),
    UNIQUE(rule_id, action_id, status_id)
);

CREATE TABLE profile_rule (
    profile_id TEXT NOT NULL REFERENCES action_profile(profile_id),
    action_id TEXT NOT NULL REFERENCES action_definition(action_id),
    rule_id TEXT NOT NULL,
    PRIMARY KEY(profile_id, action_id),
    FOREIGN KEY(rule_id, action_id) REFERENCES action_rule(rule_id, action_id)
) WITHOUT ROWID;

CREATE TABLE definition_binding (
    target_kind TEXT NOT NULL,
    target_id TEXT NOT NULL,
    base_profile_id TEXT NOT NULL REFERENCES action_profile(profile_id),
    binding_kind TEXT NOT NULL CHECK(binding_kind IN ('item_family', 'vehicle', 'spatial')),
    parent_family_id TEXT,
    provenance_json TEXT NOT NULL CHECK(json_valid(provenance_json)),
    PRIMARY KEY(target_kind, target_id),
    FOREIGN KEY(target_kind, target_id) REFERENCES definition_reference(kind, definition_id)
) WITHOUT ROWID;

CREATE TABLE target_override (
    override_index INTEGER PRIMARY KEY CHECK(override_index >= 0),
    target_kind TEXT NOT NULL,
    target_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    replacement_profile_id TEXT REFERENCES action_profile(profile_id),
    FOREIGN KEY(target_kind, target_id) REFERENCES definition_binding(target_kind, target_id)
);

CREATE TABLE effective_decision (
    target_kind TEXT NOT NULL,
    target_id TEXT NOT NULL,
    action_id TEXT NOT NULL REFERENCES action_definition(action_id),
    profile_id TEXT NOT NULL REFERENCES action_profile(profile_id),
    status_id TEXT NOT NULL REFERENCES decision_status(status_id),
    rule_id TEXT NOT NULL,
    provenance_json TEXT NOT NULL CHECK(json_valid(provenance_json)),
    scope_guard_ids_json TEXT NOT NULL CHECK(json_valid(scope_guard_ids_json)),
    PRIMARY KEY(target_kind, target_id, action_id),
    FOREIGN KEY(target_kind, target_id) REFERENCES definition_binding(target_kind, target_id),
    FOREIGN KEY(rule_id, action_id, status_id) REFERENCES action_rule(rule_id, action_id, status_id)
) WITHOUT ROWID;

CREATE TABLE scope_guard (
    guard_id TEXT PRIMARY KEY,
    target_kind TEXT NOT NULL,
    target_id TEXT NOT NULL,
    aspect TEXT NOT NULL,
    scope TEXT NOT NULL,
    reason TEXT NOT NULL,
    FOREIGN KEY(target_kind, target_id) REFERENCES definition_reference(kind, definition_id)
);

CREATE TABLE predecessor_link (
    link_index INTEGER PRIMARY KEY CHECK(link_index >= 0),
    target_kind TEXT NOT NULL,
    target_id TEXT NOT NULL,
    action_id TEXT NOT NULL REFERENCES action_definition(action_id),
    source_key TEXT NOT NULL REFERENCES source_reference(source_key),
    predecessor_profile_id TEXT NOT NULL,
    role TEXT NOT NULL,
    note TEXT NOT NULL,
    FOREIGN KEY(target_kind, target_id) REFERENCES definition_reference(kind, definition_id)
);

CREATE TABLE context_route (
    target_kind TEXT NOT NULL CHECK(target_kind = 'facility'),
    target_id TEXT NOT NULL,
    mode TEXT NOT NULL,
    predecessor_id TEXT,
    raw_json TEXT NOT NULL CHECK(json_valid(raw_json)),
    PRIMARY KEY(target_kind, target_id),
    FOREIGN KEY(target_kind, target_id) REFERENCES definition_reference(kind, definition_id)
) WITHOUT ROWID;

CREATE VIEW effective_decision_detail AS
SELECT d.target_kind, d.target_id, r.name, d.action_id, d.status_id,
       b.binding_kind, b.parent_family_id, b.base_profile_id,
       d.profile_id, d.rule_id, a.reason,
       json_extract(a.raw_json, '$.conditions') AS conditions_json,
       json_extract(a.raw_json, '$.effects') AS effects_json,
       json_extract(a.raw_json, '$.unresolved') AS unresolved_json,
       d.provenance_json, d.scope_guard_ids_json
FROM effective_decision d
JOIN definition_reference r ON r.kind = d.target_kind AND r.definition_id = d.target_id
JOIN definition_binding b ON b.target_kind = d.target_kind AND b.target_id = d.target_id
JOIN action_rule a ON a.rule_id = d.rule_id;
