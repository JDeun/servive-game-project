-- U93 research context overlay. Apply to an unchanged copy of the pinned U89 DB.
-- These tables document authored possibility sets; they create no world assets.
PRAGMA foreign_keys = ON;

CREATE TABLE context_document (
    id TEXT PRIMARY KEY,
    schema_version INTEGER NOT NULL CHECK (schema_version = 1),
    base_commit TEXT NOT NULL CHECK (length(base_commit) = 40),
    base_database_sha256 TEXT NOT NULL CHECK (length(base_database_sha256) = 64),
    input_path TEXT NOT NULL,
    input_sha256 TEXT NOT NULL CHECK (length(input_sha256) = 64),
    authored_date TEXT NOT NULL,
    epistemic TEXT NOT NULL CHECK (epistemic = 'H'),
    policy_json TEXT NOT NULL CHECK (json_valid(policy_json)),
    legacy_policy_json TEXT NOT NULL CHECK (json_valid(legacy_policy_json)),
    unresolved_bindings_json TEXT NOT NULL CHECK (json_valid(unresolved_bindings_json)),
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json))
);

CREATE TABLE facility_context (
    id TEXT PRIMARY KEY,
    facility_kind TEXT NOT NULL DEFAULT 'facility' CHECK (facility_kind = 'facility'),
    facility_id TEXT NOT NULL UNIQUE,
    mode TEXT NOT NULL CHECK (mode IN
        ('conditional_assets', 'composite_facilities', 'service_context', 'unknown')),
    epistemic TEXT NOT NULL CHECK (epistemic = 'H'),
    label TEXT NOT NULL CHECK (length(label) > 0),
    rationale TEXT NOT NULL CHECK (length(rationale) > 0),
    conditions_json TEXT NOT NULL CHECK
        (json_valid(conditions_json) AND json_type(conditions_json) = 'object'),
    unknown_world_state_json TEXT NOT NULL CHECK
        (json_valid(unknown_world_state_json)
         AND json_type(unknown_world_state_json) = 'object'
         AND json_type(unknown_world_state_json, '$.actualStock') IS 'null'
         AND json_type(unknown_world_state_json, '$.operatingState') IS 'null'
         AND json_type(unknown_world_state_json, '$.accessState') IS 'null'
         AND json_type(unknown_world_state_json, '$.ownerId') IS 'null'
         AND json_type(unknown_world_state_json, '$.serviceCapacity') IS 'null'
         AND json_type(unknown_world_state_json, '$.spawnProbability') IS 'null'),
    document_id TEXT NOT NULL REFERENCES context_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    FOREIGN KEY (facility_kind, facility_id) REFERENCES definition(kind, legacy_id)
);

CREATE TABLE context_definition_ref (
    context_id TEXT NOT NULL REFERENCES facility_context(id),
    ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
    target_kind TEXT NOT NULL,
    target_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN
        ('candidate_sale', 'operating_equipment', 'service_input', 'loan_candidate',
         'child_function', 'service_contract', 'compatibility_target',
         'operating_space', 'personal_allocation', 'conditional_function')),
    epistemic TEXT NOT NULL CHECK (epistemic = 'H'),
    condition_text TEXT NOT NULL CHECK (length(condition_text) > 0),
    PRIMARY KEY (context_id, ordinal),
    UNIQUE (context_id, target_kind, target_id, role),
    FOREIGN KEY (target_kind, target_id) REFERENCES definition(kind, legacy_id)
);

CREATE INDEX context_ref_target ON context_definition_ref(target_kind, target_id);

CREATE VIEW facility_context_coverage AS
    SELECT f.legacy_id AS facility_id, f.name, f.group_id,
           f.zone_candidate_id, f.legacy_profile_id,
           c.id AS context_id, c.mode AS context_mode,
           CASE
               WHEN f.legacy_profile_id = 'production' THEN 'legacy_scope_requires_review'
               WHEN c.id IS NOT NULL THEN 'context_reviewed'
               WHEN f.legacy_profile_id IS NOT NULL THEN 'legacy_mapped'
               ELSE 'unreviewed'
           END AS review_status,
           CASE WHEN f.legacy_profile_id = 'production'
                THEN 'requires_D24_filter' ELSE 'candidate_only' END AS legacy_reuse_policy,
           CASE WHEN f.legacy_profile_id = 'production' THEN 1 ELSE 0 END
                AS legacy_scope_requires_review,
           0 AS world_instances_created
    FROM facility_functions f
    LEFT JOIN facility_context c ON c.facility_id = f.legacy_id;
