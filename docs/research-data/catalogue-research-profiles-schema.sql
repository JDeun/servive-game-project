-- Optional U89 research profiles. Apply only after the unchanged base schema.
-- A manufacturer/registry declaration is not an independently measured object.
-- Profiles are model samples mapped to generic definitions, never world assets.
PRAGMA foreign_keys = ON;
PRAGMA user_version = 2;

INSERT INTO schema_metadata VALUES
    ('profile_schema_version', '1'),
    ('profile_policy', 'declared model samples; no propagation to generic definitions or actual instances'),
    ('profile_discrepancy_policy', 'preserve independent claims; unresolved canonical value is null');

CREATE TABLE product_profile (
    id TEXT PRIMARY KEY CHECK (length(id) > 0),
    definition_kind TEXT NOT NULL CHECK (definition_kind IN ('item_variant', 'vehicle_variant')),
    definition_id TEXT NOT NULL,
    brand TEXT,
    manufacturer TEXT,
    model_name TEXT NOT NULL CHECK (length(model_name) > 0),
    model_code TEXT,
    market TEXT,
    product_version TEXT,
    configuration_json TEXT NOT NULL CHECK
        (json_valid(configuration_json) AND json_type(configuration_json) = 'object'),
    observed_at TEXT NOT NULL CHECK (length(observed_at) > 0),
    identity_evidence_source_id TEXT NOT NULL REFERENCES evidence_source(id),
    mapping_epistemic TEXT NOT NULL CHECK (mapping_epistemic = 'H'),
    note TEXT,
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    FOREIGN KEY (definition_kind, definition_id) REFERENCES definition(kind, legacy_id)
);

CREATE TABLE profile_assertion (
    id TEXT PRIMARY KEY CHECK (length(id) > 0),
    profile_id TEXT NOT NULL REFERENCES product_profile(id),
    predicate TEXT NOT NULL CHECK (length(predicate) > 0),
    value_json TEXT NOT NULL CHECK (json_valid(value_json)),
    value_status TEXT NOT NULL CHECK (value_status IN ('unknown', 'specified', 'not_applicable')),
    unit TEXT,
    qualifier TEXT NOT NULL CHECK (qualifier IN
        ('stated', 'approximate', 'lower_bound', 'upper_bound', 'range', 'unknown')),
    measurement_basis TEXT NOT NULL CHECK (measurement_basis IN
        ('manufacturer_declared', 'registry_declared', 'independently_measured', 'derived', 'unknown')),
    source_value_text TEXT,
    conditions_json TEXT NOT NULL CHECK
        (json_valid(conditions_json) AND json_type(conditions_json) = 'object'),
    source_scope_json TEXT NOT NULL CHECK
        (json_valid(source_scope_json) AND json_type(source_scope_json) = 'object'),
    axis_order_json TEXT CHECK
        (axis_order_json IS NULL OR (json_valid(axis_order_json) AND json_type(axis_order_json) = 'array')),
    source_date TEXT,
    target_profile_id TEXT REFERENCES product_profile(id),
    target_label TEXT,
    epistemic TEXT NOT NULL CHECK (epistemic IN ('F', 'I', 'H', 'V')),
    note TEXT,
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    CHECK ((value_status IN ('unknown', 'not_applicable') AND json_type(value_json) = 'null')
        OR (value_status = 'specified' AND json_type(value_json) <> 'null'))
    -- Deliberately no UNIQUE(profile_id, predicate): conditions and sources differ.
);

CREATE TABLE profile_assertion_evidence (
    assertion_id TEXT NOT NULL REFERENCES profile_assertion(id),
    evidence_source_id TEXT NOT NULL REFERENCES evidence_source(id),
    PRIMARY KEY (assertion_id, evidence_source_id)
);

CREATE TABLE profile_discrepancy (
    id TEXT PRIMARY KEY CHECK (length(id) > 0),
    profile_id TEXT NOT NULL REFERENCES product_profile(id),
    predicate TEXT NOT NULL CHECK (length(predicate) > 0),
    status TEXT NOT NULL CHECK (status = 'unresolved'),
    canonical_value_json TEXT NOT NULL CHECK
        (json_valid(canonical_value_json) AND json_type(canonical_value_json) = 'null'),
    epistemic TEXT NOT NULL CHECK (epistemic = 'H'),
    note TEXT NOT NULL CHECK (length(note) > 0),
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json))
);

CREATE TABLE profile_discrepancy_member (
    discrepancy_id TEXT NOT NULL REFERENCES profile_discrepancy(id),
    assertion_id TEXT NOT NULL REFERENCES profile_assertion(id),
    ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    PRIMARY KEY (discrepancy_id, assertion_id),
    UNIQUE (discrepancy_id, ordinal)
);

CREATE INDEX profile_assertion_subject ON profile_assertion(profile_id, predicate);
CREATE INDEX profile_discrepancy_subject ON profile_discrepancy(profile_id, predicate);
