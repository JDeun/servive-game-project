-- Research catalogue only. No world instances, inventories, spawn rules,
-- transactions, ownership, combat statistics or product-runtime schema.
-- A candidate definition is H even when an external source supports a claim.
PRAGMA foreign_keys = ON;
PRAGMA user_version = 1;

CREATE TABLE schema_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
INSERT INTO schema_metadata VALUES
    ('schema_version', '1'),
    ('purpose', 'research-only catalogue; no product database adoption'),
    ('epistemic_codes', 'F=source-supported fact; I=inference; H=authored hypothesis; V=unverified'),
    ('quantity_policy', 'unknown physical values remain JSON null; a definition is not a stock instance'),
    ('scope_policy', 'aspect-specific overrides do not rewrite imported definition scope');

CREATE TABLE source_document (
    id TEXT PRIMARY KEY,
    repository TEXT NOT NULL,
    path TEXT NOT NULL,
    origin_kind TEXT NOT NULL CHECK (origin_kind IN ('repository_snapshot', 'local_extension')),
    git_commit TEXT,
    base_commit TEXT NOT NULL CHECK (length(base_commit) = 40),
    sha256 TEXT NOT NULL CHECK (length(sha256) = 64),
    byte_count INTEGER NOT NULL CHECK (byte_count >= 0),
    format_version TEXT,
    status TEXT,
    json_pointer TEXT NOT NULL DEFAULT '' CHECK (json_pointer = ''),
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    CHECK ((origin_kind = 'repository_snapshot' AND git_commit IS NOT NULL)
        OR (origin_kind = 'local_extension' AND git_commit IS NULL))
);

CREATE TABLE definition_kind (
    kind TEXT PRIMARY KEY
);
INSERT INTO definition_kind VALUES
    ('item_category'), ('item_family'), ('item_variant'), ('item_component'),
    ('building_form'), ('building_zone'), ('facility_group'), ('facility'),
    ('facility_assembly'), ('vehicle_body'), ('powertrain'), ('vehicle_variant'),
    ('mobility_service'), ('distribution_profile');

CREATE TABLE definition (
    kind TEXT NOT NULL REFERENCES definition_kind(kind),
    legacy_id TEXT NOT NULL CHECK (length(legacy_id) > 0),
    name TEXT NOT NULL CHECK (length(name) > 0),
    scope TEXT CHECK (scope IS NULL OR scope IN
        ('probe', 'later', 'candidate', 'background', 'excluded', 'comparison_only')),
    epistemic TEXT NOT NULL DEFAULT 'H' CHECK (epistemic = 'H'),
    description TEXT,
    spec_status TEXT,
    properties_json TEXT NOT NULL DEFAULT '{}' CHECK
        (json_valid(properties_json) AND json_type(properties_json) = 'object'),
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    PRIMARY KEY (kind, legacy_id),
    UNIQUE (source_document_id, json_pointer, kind)
);

-- Allowed endpoint kinds make an edge typed; related_to is descriptive only.
CREATE TABLE relationship_kind (
    type TEXT NOT NULL,
    from_kind TEXT NOT NULL REFERENCES definition_kind(kind),
    to_kind TEXT NOT NULL REFERENCES definition_kind(kind),
    PRIMARY KEY (type, from_kind, to_kind)
);
INSERT INTO relationship_kind VALUES
    ('contains_family', 'item_category', 'item_family'),
    ('contains_variant', 'item_family', 'item_variant'),
    ('has_component', 'item_variant', 'item_component'),
    ('has_component', 'item_family', 'item_component'),
    ('has_component', 'item_component', 'item_component'),
    ('has_component', 'building_form', 'item_component'),
    ('has_component', 'facility', 'item_component'),
    ('has_component', 'vehicle_body', 'item_component'),
    ('has_component', 'powertrain', 'item_component'),
    ('has_component', 'vehicle_variant', 'item_component'),
    ('contains_facility', 'facility_group', 'facility'),
    ('zone_candidate', 'facility', 'building_zone'),
    ('legacy_profile', 'facility', 'distribution_profile'),
    ('assembly_form', 'facility_assembly', 'building_form'),
    ('assembly_facility', 'facility_assembly', 'facility'),
    ('vehicle_body', 'vehicle_variant', 'vehicle_body'),
    ('vehicle_powertrain', 'vehicle_variant', 'powertrain'),
    ('distribution_family', 'distribution_profile', 'item_family');
INSERT INTO relationship_kind
    SELECT 'refines', kind, kind FROM definition_kind;
INSERT INTO relationship_kind
    SELECT 'related_to', a.kind, b.kind FROM definition_kind a CROSS JOIN definition_kind b;

CREATE TABLE relationship (
    id TEXT PRIMARY KEY CHECK (length(id) > 0),
    type TEXT NOT NULL,
    from_kind TEXT NOT NULL,
    from_id TEXT NOT NULL,
    to_kind TEXT NOT NULL,
    to_id TEXT NOT NULL,
    epistemic TEXT NOT NULL DEFAULT 'H' CHECK (epistemic IN ('F', 'I', 'H', 'V')),
    properties_json TEXT NOT NULL DEFAULT '{}' CHECK
        (json_valid(properties_json) AND json_type(properties_json) = 'object'),
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    FOREIGN KEY (type, from_kind, to_kind)
        REFERENCES relationship_kind(type, from_kind, to_kind),
    FOREIGN KEY (from_kind, from_id) REFERENCES definition(kind, legacy_id),
    FOREIGN KEY (to_kind, to_id) REFERENCES definition(kind, legacy_id),
    UNIQUE (type, from_kind, from_id, to_kind, to_id),
    CHECK (from_kind <> to_kind OR from_id <> to_id)
);

-- Public availability and a citation are not a redistribution licence.
CREATE TABLE evidence_source (
    id TEXT PRIMARY KEY CHECK (length(id) > 0),
    title TEXT NOT NULL CHECK (length(title) > 0),
    url TEXT NOT NULL CHECK (url LIKE 'https://%' OR url LIKE 'http://%'),
    publisher TEXT,
    published_date TEXT,
    accessed_date TEXT,
    locator TEXT,
    rights_status TEXT NOT NULL CHECK
        (rights_status IN ('unknown', 'licensed', 'public_domain', 'restricted')),
    licence TEXT,
    rights_notes TEXT,
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json))
);

CREATE TABLE assertion (
    id TEXT PRIMARY KEY CHECK (length(id) > 0),
    subject_kind TEXT,
    subject_id TEXT,
    relationship_id TEXT REFERENCES relationship(id),
    predicate TEXT NOT NULL CHECK (length(predicate) > 0),
    value_json TEXT NOT NULL CHECK (json_valid(value_json)),
    value_status TEXT NOT NULL CHECK (value_status IN ('unknown', 'specified', 'not_applicable')),
    unit TEXT,
    epistemic TEXT NOT NULL CHECK (epistemic IN ('F', 'I', 'H', 'V')),
    note TEXT,
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    FOREIGN KEY (subject_kind, subject_id) REFERENCES definition(kind, legacy_id),
    CHECK ((subject_kind IS NOT NULL AND subject_id IS NOT NULL AND relationship_id IS NULL)
        OR (subject_kind IS NULL AND subject_id IS NULL AND relationship_id IS NOT NULL)),
    CHECK ((value_status IN ('unknown', 'not_applicable') AND json_type(value_json) = 'null')
        OR (value_status = 'specified' AND json_type(value_json) <> 'null'))
);

CREATE TABLE assertion_evidence (
    assertion_id TEXT NOT NULL REFERENCES assertion(id),
    evidence_source_id TEXT NOT NULL REFERENCES evidence_source(id),
    PRIMARY KEY (assertion_id, evidence_source_id)
);
CREATE TABLE relationship_evidence (
    relationship_id TEXT NOT NULL REFERENCES relationship(id),
    evidence_source_id TEXT NOT NULL REFERENCES evidence_source(id),
    PRIMARY KEY (relationship_id, evidence_source_id)
);

CREATE TABLE scope_override (
    id TEXT PRIMARY KEY CHECK (length(id) > 0),
    target_kind TEXT NOT NULL,
    target_id TEXT NOT NULL,
    aspect TEXT NOT NULL CHECK (length(aspect) > 0),
    scope TEXT NOT NULL CHECK (scope IN
        ('probe', 'later', 'candidate', 'background', 'excluded', 'comparison_only')),
    reason TEXT NOT NULL CHECK (length(reason) > 0),
    basis TEXT,
    epistemic TEXT NOT NULL DEFAULT 'H' CHECK (epistemic = 'H'),
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    FOREIGN KEY (target_kind, target_id) REFERENCES definition(kind, legacy_id),
    UNIQUE (target_kind, target_id, aspect)
);

-- Authored paper-slice / refinement selections have FKs but create no stock.
CREATE TABLE catalogue_selection (
    id TEXT PRIMARY KEY,
    selector TEXT NOT NULL,
    target_kind TEXT NOT NULL,
    target_id TEXT NOT NULL,
    source_document_id TEXT NOT NULL REFERENCES source_document(id),
    json_pointer TEXT NOT NULL,
    raw_json TEXT NOT NULL CHECK (json_valid(raw_json)),
    FOREIGN KEY (target_kind, target_id) REFERENCES definition(kind, legacy_id)
);

CREATE INDEX relationship_from ON relationship(from_kind, from_id, type);
CREATE INDEX relationship_to ON relationship(to_kind, to_id, type);
CREATE INDEX assertion_subject ON assertion(subject_kind, subject_id, predicate);

CREATE VIEW item_variants AS
    SELECT d.legacy_id, d.name, parent.from_id AS family_id,
           grandparent.from_id AS category_id, d.scope, d.properties_json,
           d.source_document_id, d.json_pointer
    FROM definition d
    LEFT JOIN relationship parent ON parent.type = 'contains_variant'
        AND parent.to_kind = d.kind AND parent.to_id = d.legacy_id
    LEFT JOIN relationship grandparent ON grandparent.type = 'contains_family'
        AND grandparent.to_id = parent.from_id
    WHERE d.kind = 'item_variant';
CREATE VIEW item_components AS
    SELECT * FROM definition WHERE kind = 'item_component';
CREATE VIEW building_shapes AS
    SELECT * FROM definition WHERE kind = 'building_form';
CREATE VIEW facility_functions AS
    SELECT d.legacy_id, d.name, g.from_id AS group_id,
           z.to_id AS zone_candidate_id, p.to_id AS legacy_profile_id,
           d.scope, d.properties_json, d.source_document_id, d.json_pointer
    FROM definition d
    LEFT JOIN relationship g ON g.type = 'contains_facility'
        AND g.to_kind = d.kind AND g.to_id = d.legacy_id
    LEFT JOIN relationship z ON z.type = 'zone_candidate'
        AND z.from_kind = d.kind AND z.from_id = d.legacy_id
    LEFT JOIN relationship p ON p.type = 'legacy_profile'
        AND p.from_kind = d.kind AND p.from_id = d.legacy_id
    WHERE d.kind = 'facility';
CREATE VIEW vehicle_variants AS
    SELECT d.legacy_id, d.name, b.to_id AS body_id, p.to_id AS propulsion_id,
           d.scope, d.spec_status, d.properties_json,
           d.source_document_id, d.json_pointer
    FROM definition d
    LEFT JOIN relationship b ON b.type = 'vehicle_body'
        AND b.from_kind = d.kind AND b.from_id = d.legacy_id
    LEFT JOIN relationship p ON p.type = 'vehicle_powertrain'
        AND p.from_kind = d.kind AND p.from_id = d.legacy_id
    WHERE d.kind = 'vehicle_variant';
CREATE VIEW powertrains AS
    SELECT * FROM definition WHERE kind = 'powertrain';
CREATE VIEW distribution_families AS
    SELECT from_id AS profile_id, to_id AS item_family_id,
           source_document_id, json_pointer
    FROM relationship WHERE type = 'distribution_family';
CREATE VIEW scope_by_aspect AS
    SELECT d.kind, d.legacy_id, d.scope AS imported_scope,
           o.aspect, o.scope AS aspect_scope, o.reason, o.basis
    FROM definition d
    LEFT JOIN scope_override o ON o.target_kind = d.kind AND o.target_id = d.legacy_id;
