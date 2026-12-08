-- product-storage-v1.sql
-- designArtifact=true; productRuntimeImplemented=false; U21 remains frozen.
-- This is the selected physical storage DESIGN, exercised only by an isolated audit.
-- Fresh-create only. The caller starts BEGIN IMMEDIATE, executes this DDL, inserts
-- validated storage_meta + migration_receipt + installation settings, then COMMITs.
-- Only explicit preparation.open creates the first/later profile and preparation.
-- Do not execute on an existing or unidentified file. No IF NOT EXISTS / REPLACE.
-- Connection admission: foreign_keys=ON, journal_mode=DELETE, synchronous=EXTRA,
-- busy_timeout=5000, secure_delete=ON, trusted_schema=OFF; verify returned values.
-- application_id=1398163249 (0x53564731), user_version=1 are set inside fresh create.
-- Every mutable world row is run-scoped. JSON is canonical SG-CJSON-1 TEXT, not JSONB.
-- JSON shape/hash/semantic-reference and cross-row assertions are specified exactly
-- in product-storage-and-recovery-contract-v1-2026-12-08.json. SQL json_valid alone
-- is deliberately NOT claimed to implement those assertions.

-- One format/admission header and exact acknowledged recovery-log anchor. Wall UTC is metadata only; never a simulation clock.
CREATE TABLE storage_meta (
  singleton INTEGER NOT NULL CHECK(singleton BETWEEN 1 AND 1),
  database_id TEXT NOT NULL,
  schema_version INTEGER NOT NULL CHECK(schema_version BETWEEN 1 AND 1),
  save_version TEXT NOT NULL CHECK(save_version='sg-save-v1'),
  canonical_version TEXT NOT NULL CHECK(canonical_version='SG-CJSON-1'),
  ddl_sha256 TEXT NOT NULL CHECK(length(ddl_sha256)=64 AND ddl_sha256 NOT GLOB '*[^0-9a-f]*'),
  schema_shape_sha256 TEXT NOT NULL CHECK(length(schema_shape_sha256)=64 AND schema_shape_sha256 NOT GLOB '*[^0-9a-f]*'),
  contract_sha256 TEXT NOT NULL CHECK(length(contract_sha256)=64 AND contract_sha256 NOT GLOB '*[^0-9a-f]*'),
  storage_tx_seq INTEGER NOT NULL CHECK(storage_tx_seq BETWEEN 0 AND 9223372036854775807),
  control_generation INTEGER NOT NULL CHECK(control_generation BETWEEN 0 AND 9223372036854775807),
  control_record_hash TEXT  CHECK(length(control_record_hash)=64 AND control_record_hash NOT GLOB '*[^0-9a-f]*'),
  created_utc TEXT NOT NULL,
  PRIMARY KEY(singleton),
  CHECK((control_generation=0 AND control_record_hash IS NULL) OR (control_generation>0 AND control_record_hash IS NOT NULL))
) STRICT;

-- Only the actual v1 fresh-create operation exists. No fabricated v2 migrator.
CREATE TABLE migration_receipt (
  migration_id TEXT NOT NULL CHECK(migration_id='fresh-create-v1'),
  from_version INTEGER NOT NULL CHECK(from_version BETWEEN 0 AND 0),
  to_version INTEGER NOT NULL CHECK(to_version BETWEEN 1 AND 1),
  ddl_sha256 TEXT NOT NULL CHECK(length(ddl_sha256)=64 AND ddl_sha256 NOT GLOB '*[^0-9a-f]*'),
  contract_sha256 TEXT NOT NULL CHECK(length(contract_sha256)=64 AND contract_sha256 NOT GLOB '*[^0-9a-f]*'),
  completed_utc TEXT NOT NULL,
  PRIMARY KEY(migration_id)
) STRICT;

-- Independent local profile identity; a reset creates a new epoch, never reuses the deleted one.
CREATE TABLE profile (
  profile_id TEXT NOT NULL,
  profile_epoch TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  created_utc TEXT NOT NULL,
  PRIMARY KEY(profile_id),
  UNIQUE(profile_epoch)
) STRICT;

-- Minimal explicit-delete recovery record, retained without private world data. It intentionally survives deletion of its target.
CREATE TABLE deletion_operation (
  operation_id TEXT NOT NULL,
  scope_kind TEXT NOT NULL CHECK(scope_kind IN ('run','profile')),
  scope_id TEXT NOT NULL,
  profile_epoch TEXT NOT NULL,
  request_id TEXT NOT NULL,
  fingerprint TEXT NOT NULL CHECK(length(fingerprint)=64 AND fingerprint NOT GLOB '*[^0-9a-f]*'),
  state TEXT NOT NULL CHECK(state IN ('prepared','database_deleted','backups_replaced','cleanup_pending','completed')),
  barrier_generation INTEGER NOT NULL CHECK(barrier_generation BETWEEN 0 AND 9223372036854775807),
  requested_utc TEXT NOT NULL,
  PRIMARY KEY(operation_id),
  UNIQUE(profile_epoch,request_id)
) STRICT;

-- Installation-scoped request lookup survives target/profile deletion and epoch replacement. Rejected start has no Run FK/dummy run; no private world data or authority by token possession.
CREATE TABLE meta_operation_receipt (
  profile_epoch TEXT,
  request_id TEXT NOT NULL,
  operation TEXT NOT NULL CHECK(operation IN ('preparation.open','world.control','run.begin','settings.update','run.resume','run.save','run.abandon','run.closeReview','run.delete','profile.delete','backup.restore','support.export')),
  fingerprint TEXT NOT NULL CHECK(length(fingerprint)=64 AND fingerprint NOT GLOB '*[^0-9a-f]*'),
  begin_preparation_binding_hash TEXT CHECK(length(begin_preparation_binding_hash)=64 AND begin_preparation_binding_hash NOT GLOB '*[^0-9a-f]*'),
  target_kind TEXT NOT NULL CHECK(target_kind IN ('installation','profile','run','backup')),
  target_id TEXT NOT NULL,
  created_run_id TEXT,
  confirmation_digest TEXT  CHECK(length(confirmation_digest)=64 AND confirmation_digest NOT GLOB '*[^0-9a-f]*'),
  status TEXT NOT NULL CHECK(status IN ('pending','committed','rejected','cleanup_pending')),
  result_json TEXT NOT NULL CHECK(json_valid(result_json) AND json_type(result_json) = 'object'),
  storage_tx_seq INTEGER NOT NULL CHECK(storage_tx_seq BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(request_id),
  CHECK(profile_epoch IS NOT NULL OR operation IN ('preparation.open','settings.update','support.export')),
  CHECK((operation='run.begin' AND begin_preparation_binding_hash IS NOT NULL) OR (operation!='run.begin' AND begin_preparation_binding_hash IS NULL))
) STRICT;
CREATE TRIGGER meta_request_context_immutable BEFORE UPDATE ON meta_operation_receipt
WHEN OLD.request_id IS NOT NEW.request_id OR OLD.profile_epoch IS NOT NEW.profile_epoch
  OR OLD.operation IS NOT NEW.operation OR OLD.fingerprint IS NOT NEW.fingerprint
  OR OLD.begin_preparation_binding_hash IS NOT NEW.begin_preparation_binding_hash
BEGIN SELECT RAISE(ABORT,'original metadata request context is immutable'); END;

-- Minimal run identity survives explicit run-content deletion; it cannot authorize a new run or revive terminal.
CREATE TABLE run_identity (
  run_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  lifecycle TEXT NOT NULL CHECK(lifecycle IN ('active','terminal','deleted')),
  created_ordinal INTEGER NOT NULL CHECK(created_ordinal BETWEEN 0 AND 9223372036854775807),
  terminal_digest TEXT  CHECK(length(terminal_digest)=64 AND terminal_digest NOT GLOB '*[^0-9a-f]*'),
  debrief_access_closed INTEGER NOT NULL DEFAULT 0 CHECK(debrief_access_closed BETWEEN 0 AND 1),
  PRIMARY KEY(run_id),
  FOREIGN KEY(profile_id) REFERENCES profile(profile_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,terminal_digest) REFERENCES terminal_record(run_id,terminal_digest) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(profile_id,created_ordinal),
  UNIQUE(profile_id,run_id),
  CHECK(lifecycle!='terminal' OR terminal_digest IS NOT NULL)
) STRICT;
CREATE UNIQUE INDEX one_active_run_per_profile ON run_identity(profile_id) WHERE lifecycle='active';

-- Trusted frozen preparation/source/entitlement/seed binding. A draft or rejected start creates no run; one actual accepted run per session.
CREATE TABLE preparation_session (
  session_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  profile_epoch TEXT NOT NULL,
  binding_hash TEXT NOT NULL CHECK(length(binding_hash)=64 AND binding_hash NOT GLOB '*[^0-9a-f]*'),
  session_json TEXT NOT NULL CHECK(json_valid(session_json) AND json_type(session_json) = 'object'),
  accepted_run_id TEXT,
  PRIMARY KEY(session_id),
  FOREIGN KEY(profile_id) REFERENCES profile(profile_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(profile_id,accepted_run_id) REFERENCES run_identity(profile_id,run_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(accepted_run_id)
) STRICT;
CREATE UNIQUE INDEX one_unconsumed_preparation_per_profile ON preparation_session(profile_id) WHERE accepted_run_id IS NULL;

-- Minimal actual terminal + bounded entitlement evidence persists with profile, independent of run-private/debrief rows.
CREATE TABLE terminal_record (
  profile_id TEXT NOT NULL,
  run_id TEXT NOT NULL,
  terminal_id TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK(outcome IN ('DIED','ABANDONED','SURVIVED','SURVIVED_IN_TRANSIT')),
  at_minute INTEGER NOT NULL CHECK(at_minute BETWEEN 0 AND 80640),
  terminal_policy_ref TEXT NOT NULL,
  claim_policy_ref TEXT NOT NULL,
  world_commit_seq INTEGER NOT NULL CHECK(world_commit_seq BETWEEN 0 AND 9223372036854775807),
  terminal_digest TEXT NOT NULL CHECK(length(terminal_digest)=64 AND terminal_digest NOT GLOB '*[^0-9a-f]*'),
  eligibility_proof_json TEXT NOT NULL CHECK(json_valid(eligibility_proof_json) AND json_type(eligibility_proof_json) = 'object'),
  PRIMARY KEY(profile_id,run_id),
  FOREIGN KEY(profile_id,run_id) REFERENCES run_identity(profile_id,run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(terminal_id),
  UNIQUE(run_id,terminal_id),
  UNIQUE(run_id,terminal_digest),
  UNIQUE(profile_id,run_id,terminal_digest)
) STRICT;

-- Stable semantic entitlement key excludes run, seed and policy version. No reward quantity or old knowledge is copied.
CREATE TABLE profile_claim (
  profile_id TEXT NOT NULL,
  semantic_key TEXT NOT NULL CHECK(semantic_key='entitlement.first_personal_survival.empty750'),
  source_run_id TEXT NOT NULL,
  terminal_digest TEXT NOT NULL CHECK(length(terminal_digest)=64 AND terminal_digest NOT GLOB '*[^0-9a-f]*'),
  policy_ref TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('pending','applied')),
  applied_storage_seq INTEGER  CHECK(applied_storage_seq BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(profile_id,semantic_key),
  FOREIGN KEY(profile_id,source_run_id,terminal_digest) REFERENCES terminal_record(profile_id,run_id,terminal_digest) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  CHECK((state='pending' AND applied_storage_seq IS NULL) OR (state='applied' AND applied_storage_seq IS NOT NULL))
) STRICT;

-- Installation-scoped non-authority presentation settings with revision CAS; profile reset does not remove them.
CREATE TABLE ui_preference (
  singleton INTEGER NOT NULL CHECK(singleton BETWEEN 1 AND 1),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9007199254740991),
  preferences_json TEXT NOT NULL CHECK(json_valid(preferences_json) AND json_type(preferences_json) = 'object'),
  PRIMARY KEY(singleton)
) STRICT;

-- Immutable admission receipts for read-only packages. No file-system path comes from renderer input.
CREATE TABLE package_pin (
  sha256 TEXT NOT NULL CHECK(length(sha256)=64 AND sha256 NOT GLOB '*[^0-9a-f]*'),
  package_id TEXT NOT NULL,
  version TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('rules','scenario','region','catalogue','initial_manifest','actions','presentation')),
  byte_length INTEGER NOT NULL CHECK(byte_length BETWEEN 0 AND 9223372036854775807),
  relative_path TEXT NOT NULL,
  format TEXT NOT NULL CHECK(format IN ('json','sql','geojson','bundle')),
  PRIMARY KEY(sha256)
) STRICT;

-- Immutable exact run binding. This row owns deletion cascade of all run-private content.
CREATE TABLE run_binding (
  run_id TEXT NOT NULL,
  contract_version TEXT NOT NULL,
  rules_version TEXT NOT NULL,
  scenario_id TEXT NOT NULL,
  scenario_version TEXT NOT NULL,
  region_id TEXT NOT NULL,
  region_package_hash TEXT NOT NULL CHECK(length(region_package_hash)=64 AND region_package_hash NOT GLOB '*[^0-9a-f]*'),
  catalogue_hash TEXT NOT NULL CHECK(length(catalogue_hash)=64 AND catalogue_hash NOT GLOB '*[^0-9a-f]*'),
  rules_package_hash TEXT NOT NULL CHECK(length(rules_package_hash)=64 AND rules_package_hash NOT GLOB '*[^0-9a-f]*'),
  scenario_package_hash TEXT NOT NULL CHECK(length(scenario_package_hash)=64 AND scenario_package_hash NOT GLOB '*[^0-9a-f]*'),
  generator_version TEXT NOT NULL,
  seed_encoding TEXT NOT NULL CHECK(seed_encoding IN ('utf8','uint64')),
  seed_text TEXT NOT NULL,
  initial_manifest_hash TEXT NOT NULL CHECK(length(initial_manifest_hash)=64 AND initial_manifest_hash NOT GLOB '*[^0-9a-f]*'),
  binding_hash TEXT NOT NULL CHECK(length(binding_hash)=64 AND binding_hash NOT GLOB '*[^0-9a-f]*'),
  selection_id TEXT NOT NULL CHECK(selection_id='DESIGN-COMPLETION-2026-12-08'),
  terminal_minute INTEGER NOT NULL CHECK(terminal_minute BETWEEN 80640 AND 80640),
  PRIMARY KEY(run_id),
  FOREIGN KEY(run_id) REFERENCES run_identity(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(region_package_hash) REFERENCES package_pin(sha256) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(catalogue_hash) REFERENCES package_pin(sha256) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(rules_package_hash) REFERENCES package_pin(sha256) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(scenario_package_hash) REFERENCES package_pin(sha256) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Exact selected source locator; no follow-latest package lookup.
CREATE TABLE run_source_pin (
  run_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  sha256 TEXT NOT NULL CHECK(length(sha256)=64 AND sha256 NOT GLOB '*[^0-9a-f]*'),
  json_pointer TEXT NOT NULL,
  PRIMARY KEY(run_id,source_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(sha256) REFERENCES package_pin(sha256) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Immutable actual finite initialization and accepted preparation receipt, distinct from mutable snapshot.
CREATE TABLE initial_manifest (
  run_id TEXT NOT NULL,
  manifest_id TEXT NOT NULL,
  content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
  manifest_json TEXT NOT NULL CHECK(json_valid(manifest_json) AND json_type(manifest_json) = 'object'),
  PRIMARY KEY(run_id,manifest_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id)
) STRICT;

-- Typed immutable lookup of only pinned selected static references, not a generic runtime entity store.
CREATE TABLE static_reference (
  run_id TEXT NOT NULL,
  ref_id TEXT NOT NULL,
  ref_kind TEXT NOT NULL CHECK(ref_kind IN ('configuration','action','event','profile','policy','text','template','task')),
  version TEXT NOT NULL,
  source_id TEXT NOT NULL,
  json_pointer TEXT NOT NULL,
  content_sha256 TEXT NOT NULL CHECK(length(content_sha256)=64 AND content_sha256 NOT GLOB '*[^0-9a-f]*'),
  selection TEXT NOT NULL CHECK(selection IN ('supported','held','reference')),
  PRIMARY KEY(run_id,ref_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,source_id) REFERENCES run_source_pin(run_id,source_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Only committed P7 boundary persists. P0-P6 are private uncommitted draft; one integer world minute.
CREATE TABLE clock (
  run_id TEXT NOT NULL,
  singleton INTEGER NOT NULL CHECK(singleton BETWEEN 1 AND 1),
  now_minute INTEGER NOT NULL CHECK(now_minute BETWEEN 0 AND 80640),
  phase TEXT NOT NULL CHECK(phase='P7'),
  next_event_seq INTEGER NOT NULL CHECK(next_event_seq BETWEEN 0 AND 9223372036854775807),
  next_accept_seq INTEGER NOT NULL CHECK(next_accept_seq BETWEEN 0 AND 9223372036854775807),
  internal_revision INTEGER NOT NULL CHECK(internal_revision BETWEEN 0 AND 9223372036854775807),
  last_commit_seq INTEGER NOT NULL CHECK(last_commit_seq BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,singleton),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,last_commit_seq) REFERENCES commit_journal(run_id,commit_seq) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Typed ownership/delegation subject; actor identity, household owner and off-map authority remain distinct.
CREATE TABLE principal (
  run_id TEXT NOT NULL,
  principal_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('actor','household','institution')),
  label TEXT NOT NULL,
  PRIMARY KEY(run_id,principal_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Authored places/zones with separately pinned actual source geometry; names do not create rights or stock.
CREATE TABLE place (
  run_id TEXT NOT NULL,
  place_id TEXT NOT NULL,
  zone_id TEXT NOT NULL,
  role TEXT NOT NULL,
  spatial_parent_id TEXT,
  source_geometry_ref TEXT NOT NULL,
  state_json TEXT NOT NULL CHECK(json_valid(state_json) AND json_type(state_json) = 'object'),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,place_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id,zone_id),
  FOREIGN KEY(run_id,spatial_parent_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- One actual authored route; known route and current access are stored independently.
CREATE TABLE route (
  run_id TEXT NOT NULL,
  route_id TEXT NOT NULL,
  from_place_id TEXT NOT NULL,
  to_place_id TEXT NOT NULL,
  length_mm INTEGER  CHECK(length_mm BETWEEN 0 AND 9223372036854775807),
  total_work INTEGER NOT NULL CHECK(total_work BETWEEN 1 AND 9223372036854775807),
  bidirectional INTEGER NOT NULL CHECK(bidirectional BETWEEN 0 AND 1),
  exposed INTEGER NOT NULL CHECK(exposed BETWEEN 0 AND 1),
  state_json TEXT NOT NULL CHECK(json_valid(state_json) AND json_type(state_json) = 'object'),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,route_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,from_place_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,to_place_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK(from_place_id<>to_place_id)
) STRICT;

-- All 25 people have individual exact state; no 360-minute cohort physiology proxy.
CREATE TABLE actor (
  run_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  principal_id TEXT NOT NULL,
  control TEXT NOT NULL CHECK(control IN ('player','npc')),
  lifecycle TEXT NOT NULL CHECK(lifecycle IN ('alive','dead')),
  initially_identified INTEGER NOT NULL CHECK(initially_identified BETWEEN 0 AND 1),
  authored_name TEXT NOT NULL,
  location_kind TEXT NOT NULL CHECK(location_kind IN ('place','transit')),
  place_id TEXT,
  route_id TEXT,
  transit_from_id TEXT,
  transit_work INTEGER  CHECK(transit_work BETWEEN 0 AND 9223372036854775807),
  transit_target_work INTEGER  CHECK(transit_target_work BETWEEN 0 AND 9223372036854775807),
  water_q INTEGER NOT NULL CHECK(water_q BETWEEN 0 AND 10080000),
  energy_q INTEGER NOT NULL CHECK(energy_q BETWEEN 0 AND 10080000),
  fatigue_q INTEGER NOT NULL CHECK(fatigue_q BETWEEN 0 AND 10080000),
  sleep_q INTEGER NOT NULL CHECK(sleep_q BETWEEN 0 AND 10080000),
  thermal_q INTEGER NOT NULL CHECK(thermal_q BETWEEN -10080000 AND 10080000),
  health_q INTEGER NOT NULL CHECK(health_q BETWEEN 0 AND 10080000),
  comfort_g INTEGER NOT NULL CHECK(comfort_g BETWEEN 0 AND 9007199254740991),
  hard_g INTEGER NOT NULL CHECK(hard_g BETWEEN 0 AND 9007199254740991),
  body_json TEXT NOT NULL CHECK(json_valid(body_json) AND json_type(body_json) = 'object'),
  view_revision INTEGER NOT NULL CHECK(view_revision BETWEEN 0 AND 9007199254740991),
  information_decision_revision INTEGER NOT NULL CHECK(information_decision_revision BETWEEN 0 AND 9223372036854775807),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,actor_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,place_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,route_id) REFERENCES route(run_id,route_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,transit_from_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id,principal_id),
  CHECK(hard_g>=comfort_g),
  CHECK((location_kind='place' AND place_id IS NOT NULL AND route_id IS NULL AND transit_from_id IS NULL AND transit_work IS NULL AND transit_target_work IS NULL) OR (location_kind='transit' AND place_id IS NULL AND route_id IS NOT NULL AND transit_from_id IS NOT NULL AND transit_work IS NOT NULL AND transit_target_work IS NOT NULL)),
  CHECK(lifecycle!='dead' OR health_q=0)
) STRICT;
CREATE UNIQUE INDEX one_player_per_run ON actor(run_id) WHERE control='player';
CREATE INDEX actors_by_location ON actor(run_id,place_id,lifecycle);

-- Pinned persona/body/decision references; persona is not an implicit coercion authorization.
CREATE TABLE actor_profile (
  run_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  profile_ref TEXT NOT NULL,
  PRIMARY KEY(run_id,actor_id,profile_ref),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,profile_ref) REFERENCES static_reference(run_id,ref_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Household/UI grouping only. Every member already exists and keeps private memories.
CREATE TABLE group_member (
  run_id TEXT NOT NULL,
  group_principal_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  PRIMARY KEY(run_id,group_principal_id,actor_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,group_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Finite exact grid or one exact rest position. A box does not multiply floor capacity.
CREATE TABLE space (
  run_id TEXT NOT NULL,
  space_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('grid','rest')),
  place_id TEXT,
  container_asset_id TEXT,
  width INTEGER  CHECK(width BETWEEN 1 AND 4096),
  height INTEGER  CHECK(height BETWEEN 1 AND 4096),
  mass_capacity_g INTEGER  CHECK(mass_capacity_g BETWEEN 0 AND 9007199254740991),
  position_capacity INTEGER  CHECK(position_capacity BETWEEN 1 AND 25),
  occupant_actor_id TEXT,
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,space_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,place_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,container_asset_id) REFERENCES asset(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,occupant_actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((place_id IS NOT NULL)+(container_asset_id IS NOT NULL)=1),
  CHECK((kind='grid' AND width IS NOT NULL AND height IS NOT NULL AND mass_capacity_g IS NOT NULL AND position_capacity IS NULL AND occupant_actor_id IS NULL) OR (kind='rest' AND place_id IS NOT NULL AND container_asset_id IS NULL AND width IS NULL AND height IS NULL AND mass_capacity_g IS NULL AND position_capacity IS NOT NULL AND position_capacity=1))
) STRICT;
CREATE UNIQUE INDEX one_rest_position_per_actor ON space(run_id,occupant_actor_id) WHERE occupant_actor_id IS NOT NULL;

-- Same-unit finite origin conservation. Internal transfer preserves the regional balance; reservation is a subset.
CREATE TABLE source_account (
  run_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('body','g','mL','charge_q')),
  origin_kind TEXT NOT NULL CHECK(origin_kind IN ('initial','preparation','external_authorized')),
  origin_owner_id TEXT NOT NULL,
  initial_amount INTEGER NOT NULL CHECK(initial_amount BETWEEN 0 AND 9007199254740991),
  authorized_inflow INTEGER NOT NULL CHECK(authorized_inflow BETWEEN 0 AND 9007199254740991),
  available INTEGER NOT NULL CHECK(available BETWEEN 0 AND 9007199254740991),
  reserved INTEGER NOT NULL CHECK(reserved BETWEEN 0 AND 9007199254740991),
  consumed INTEGER NOT NULL CHECK(consumed BETWEEN 0 AND 9007199254740991),
  lost INTEGER NOT NULL CHECK(lost BETWEEN 0 AND 9007199254740991),
  external_out INTEGER NOT NULL CHECK(external_out BETWEEN 0 AND 9007199254740991),
  internal_transferred INTEGER NOT NULL CHECK(internal_transferred BETWEEN 0 AND 9007199254740991),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,source_id,unit),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,origin_owner_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK(reserved<=available),
  CHECK(available=initial_amount+authorized_inflow-consumed-lost-external_out)
) STRICT;

-- Actual body identity and shell mass. Contents/installed children are counted separately exactly once; empty packaging remains.
CREATE TABLE asset (
  run_id TEXT NOT NULL,
  asset_id TEXT NOT NULL,
  configuration_ref TEXT NOT NULL,
  source_id TEXT NOT NULL,
  source_unit TEXT NOT NULL DEFAULT 'body' CHECK(source_unit='body'),
  owner_principal_id TEXT NOT NULL,
  shell_mass_g INTEGER NOT NULL CHECK(shell_mass_g BETWEEN 0 AND 9007199254740991),
  width INTEGER NOT NULL CHECK(width BETWEEN 1 AND 4096),
  height INTEGER NOT NULL CHECK(height BETWEEN 1 AND 4096),
  charge_q INTEGER  CHECK(charge_q BETWEEN 0 AND 9007199254740991),
  charge_capacity_q INTEGER  CHECK(charge_capacity_q BETWEEN 0 AND 9007199254740991),
  charge_source_id TEXT,
  charge_unit TEXT CHECK(charge_unit='charge_q'),
  state_json TEXT NOT NULL CHECK(json_valid(state_json) AND json_type(state_json) = 'object'),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,asset_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,configuration_ref) REFERENCES static_reference(run_id,ref_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,source_id,source_unit) REFERENCES source_account(run_id,source_id,unit) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,owner_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,charge_source_id,charge_unit) REFERENCES source_account(run_id,source_id,unit) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,asset_id) REFERENCES asset_placement(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((charge_q IS NULL AND charge_capacity_q IS NULL AND charge_source_id IS NULL AND charge_unit IS NULL) OR (charge_q IS NOT NULL AND charge_capacity_q IS NOT NULL AND charge_source_id IS NOT NULL AND charge_unit IS NOT NULL AND charge_unit='charge_q' AND charge_q<=charge_capacity_q))
) STRICT;

-- Exactly one exclusive body placement. Containment cycle and grid completeness have explicit SQL/commit guards.
CREATE TABLE asset_placement (
  run_id TEXT NOT NULL,
  asset_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('grid','hand','worn','installed','ground','tombstone')),
  space_id TEXT,
  place_id TEXT,
  actor_id TEXT,
  parent_asset_id TEXT,
  slot TEXT,
  layer TEXT,
  x INTEGER  CHECK(x BETWEEN 0 AND 4095),
  y INTEGER  CHECK(y BETWEEN 0 AND 4095),
  rotation INTEGER  CHECK(rotation BETWEEN 0 AND 1),
  tombstone_reason TEXT  CHECK(tombstone_reason IN ('destroyed','lost','discarded')),
  PRIMARY KEY(run_id,asset_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,asset_id) REFERENCES asset(run_id,asset_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,space_id) REFERENCES space(run_id,space_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,place_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,parent_asset_id) REFERENCES asset(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((kind='grid' AND space_id IS NOT NULL AND place_id IS NULL AND actor_id IS NULL AND slot IS NULL AND layer IS NULL AND x IS NOT NULL AND y IS NOT NULL AND rotation IS NOT NULL AND tombstone_reason IS NULL) OR (kind='hand' AND actor_id IS NOT NULL AND slot IS NOT NULL AND slot IN ('left','right') AND layer IS NULL AND space_id IS NULL AND place_id IS NULL AND parent_asset_id IS NULL AND x IS NULL AND y IS NULL AND rotation IS NULL AND tombstone_reason IS NULL) OR (kind='worn' AND actor_id IS NOT NULL AND slot IS NOT NULL AND layer IS NOT NULL AND space_id IS NULL AND place_id IS NULL AND parent_asset_id IS NULL AND x IS NULL AND y IS NULL AND rotation IS NULL AND tombstone_reason IS NULL) OR (kind='installed' AND parent_asset_id IS NOT NULL AND slot IS NOT NULL AND layer IS NULL AND space_id IS NULL AND place_id IS NULL AND actor_id IS NULL AND x IS NULL AND y IS NULL AND rotation IS NULL AND tombstone_reason IS NULL) OR (kind='ground' AND place_id IS NOT NULL AND actor_id IS NULL AND parent_asset_id IS NULL AND slot IS NULL AND layer IS NULL AND x IS NULL AND y IS NULL AND rotation IS NULL AND tombstone_reason IS NULL) OR (kind='tombstone' AND tombstone_reason IS NOT NULL AND space_id IS NULL AND place_id IS NULL AND actor_id IS NULL AND parent_asset_id IS NULL AND slot IS NULL AND layer IS NULL AND x IS NULL AND y IS NULL AND rotation IS NULL)),
  CHECK(parent_asset_id IS NULL OR parent_asset_id<>asset_id)
) STRICT;
CREATE UNIQUE INDEX one_hand_body ON asset_placement(run_id,actor_id,slot) WHERE kind='hand';
CREATE UNIQUE INDEX one_worn_layer ON asset_placement(run_id,actor_id,slot,layer) WHERE kind='worn';
CREATE UNIQUE INDEX one_installed_slot ON asset_placement(run_id,parent_asset_id,slot) WHERE kind='installed';
CREATE INDEX asset_parent_lookup ON asset_placement(run_id,parent_asset_id);

-- Materialized exact occupied cells, validated equal to the body placement rectangle; unique constraint forbids overlap.
CREATE TABLE occupancy_cell (
  run_id TEXT NOT NULL,
  space_id TEXT NOT NULL,
  x INTEGER NOT NULL CHECK(x BETWEEN 0 AND 4095),
  y INTEGER NOT NULL CHECK(y BETWEEN 0 AND 4095),
  asset_id TEXT NOT NULL,
  PRIMARY KEY(run_id,space_id,x,y),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,space_id) REFERENCES space(run_id,space_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,asset_id) REFERENCES asset_placement(run_id,asset_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id,asset_id,x,y)
) STRICT;

-- Exact selected actor/body/slot fit; no inferred demographic compatibility.
CREATE TABLE asset_fit (
  run_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  asset_id TEXT NOT NULL,
  slot TEXT NOT NULL,
  layer TEXT NOT NULL,
  fits INTEGER NOT NULL CHECK(fits BETWEEN 0 AND 1),
  PRIMARY KEY(run_id,actor_id,asset_id,slot,layer),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,asset_id) REFERENCES asset(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Immutable cumulative(k)=floor(totalQ*k/originalAmount) lineage and exact rational mass basis.
CREATE TABLE lot_origin (
  run_id TEXT NOT NULL,
  origin_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('g','mL')),
  original_amount INTEGER NOT NULL CHECK(original_amount BETWEEN 1 AND 9007199254740991),
  total_hydration_q INTEGER NOT NULL CHECK(total_hydration_q BETWEEN 0 AND 9007199254740991),
  total_energy_q INTEGER NOT NULL CHECK(total_energy_q BETWEEN 0 AND 9007199254740991),
  mass_g_numerator INTEGER NOT NULL CHECK(mass_g_numerator BETWEEN 0 AND 9007199254740991),
  mass_g_denominator INTEGER NOT NULL CHECK(mass_g_denominator BETWEEN 1 AND 9007199254740991),
  configuration_ref TEXT NOT NULL,
  PRIMARY KEY(run_id,origin_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,source_id,unit) REFERENCES source_account(run_id,source_id,unit) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,configuration_ref) REFERENCES static_reference(run_id,ref_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Current homogeneous content fragments. Amount derives from live segments; owner/location derive from the body.
CREATE TABLE lot (
  run_id TEXT NOT NULL,
  lot_id TEXT NOT NULL,
  container_asset_id TEXT NOT NULL,
  configuration_ref TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('g','mL')),
  quality_q INTEGER NOT NULL CHECK(quality_q BETWEEN 0 AND 10080000),
  seal TEXT NOT NULL CHECK(seal IN ('sealed','open','closed')),
  eligibility TEXT NOT NULL CHECK(eligibility IN ('eligible','ineligible','unknown')),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,lot_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,container_asset_id) REFERENCES asset(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,configuration_ref) REFERENCES static_reference(run_id,ref_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Disjoint origin intervals partition original material including actual consumed/lost portions; no rounding reset on split.
CREATE TABLE material_segment (
  run_id TEXT NOT NULL,
  segment_id TEXT NOT NULL,
  origin_id TEXT NOT NULL,
  lot_id TEXT,
  disposition TEXT NOT NULL CHECK(disposition IN ('live','consumed','lost','external_out')),
  start_amount INTEGER NOT NULL CHECK(start_amount BETWEEN 0 AND 9007199254740991),
  end_amount INTEGER NOT NULL CHECK(end_amount BETWEEN 1 AND 9007199254740991),
  effect_id TEXT,
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,segment_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,origin_id) REFERENCES lot_origin(run_id,origin_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,lot_id) REFERENCES lot(run_id,lot_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,effect_id) REFERENCES effect_receipt(run_id,effect_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK(end_amount>start_amount),
  CHECK((disposition='live' AND lot_id IS NOT NULL) OR (disposition!='live' AND lot_id IS NULL AND effect_id IS NOT NULL))
) STRICT;
CREATE INDEX origin_interval_lookup ON material_segment(run_id,origin_id,start_amount,end_amount);
CREATE INDEX live_lot_segments ON material_segment(run_id,lot_id) WHERE disposition='live';

-- Real delegated permission independent of owner, physical access and actor knowledge.
CREATE TABLE access_grant (
  run_id TEXT NOT NULL,
  grant_id TEXT NOT NULL,
  subject_principal_id TEXT NOT NULL,
  issuer_principal_id TEXT,
  place_id TEXT,
  service_id TEXT,
  space_id TEXT,
  asset_id TEXT,
  lot_id TEXT,
  permission TEXT NOT NULL CHECK(permission IN ('enter','inspect','use','control','maintain','custody','transfer','distribute','barter','public_reuse')),
  valid_from INTEGER  CHECK(valid_from BETWEEN 0 AND 9223372036854775807),
  valid_until INTEGER  CHECK(valid_until BETWEEN 0 AND 9223372036854775807),
  state TEXT NOT NULL CHECK(state IN ('active','revoked')),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,grant_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,subject_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,issuer_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,place_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,service_id) REFERENCES service(run_id,service_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,space_id) REFERENCES space(run_id,space_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,asset_id) REFERENCES asset(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,lot_id) REFERENCES lot(run_id,lot_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((place_id IS NOT NULL)+(service_id IS NOT NULL)+(space_id IS NOT NULL)+(asset_id IS NOT NULL)+(lot_id IS NOT NULL)=1),
  CHECK(valid_until IS NULL OR valid_from IS NULL OR valid_until>valid_from)
) STRICT;

-- 7 local services and 3 explicitly off-map radio services; a timetable never means a completed actor job.
CREATE TABLE service (
  run_id TEXT NOT NULL,
  service_id TEXT NOT NULL,
  place_id TEXT,
  authority_principal_id TEXT NOT NULL,
  operator_actor_id TEXT,
  kind TEXT NOT NULL CHECK(kind IN ('exchange','storage','distribution','information','admission','rest','radio')),
  capacity_kind TEXT NOT NULL CHECK(capacity_kind IN ('window','concurrent','external_schedule')),
  window_minutes INTEGER  CHECK(window_minutes BETWEEN 1 AND 80640),
  nominal_capacity INTEGER NOT NULL CHECK(nominal_capacity BETWEEN 0 AND 9007199254740991),
  actual_minute_limit INTEGER NOT NULL CHECK(actual_minute_limit BETWEEN 0 AND 9007199254740991),
  policy_ref TEXT NOT NULL,
  state_json TEXT NOT NULL CHECK(json_valid(state_json) AND json_type(state_json) = 'object'),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,service_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,place_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,authority_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,operator_actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,policy_ref) REFERENCES static_reference(run_id,ref_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((capacity_kind='window' AND window_minutes IS NOT NULL) OR (capacity_kind!='window' AND window_minutes IS NULL)),
  CHECK(kind!='radio' OR (place_id IS NULL AND operator_actor_id IS NULL))
) STRICT;

-- Actual completion t uses floor(t/windowMinutes). No carry, reset on query, or retroactive cancellation under lower cap.
CREATE TABLE service_usage (
  run_id TEXT NOT NULL,
  service_id TEXT NOT NULL,
  window_ordinal INTEGER NOT NULL CHECK(window_ordinal BETWEEN 0 AND 9223372036854775807),
  used INTEGER NOT NULL CHECK(used BETWEEN 0 AND 9007199254740991),
  last_completion_minute INTEGER NOT NULL CHECK(last_completion_minute BETWEEN 0 AND 9223372036854775807),
  last_commit_seq INTEGER NOT NULL CHECK(last_commit_seq BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,service_id,window_ordinal),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,service_id) REFERENCES service(run_id,service_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,last_commit_seq) REFERENCES commit_journal(run_id,commit_seq) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Each exact restriction/residual cause survives independently; ordinary observation is not structural repair.
CREATE TABLE restriction (
  run_id TEXT NOT NULL,
  cause_id TEXT NOT NULL,
  event_id TEXT NOT NULL,
  place_id TEXT,
  route_id TEXT,
  service_id TEXT,
  asset_id TEXT,
  state TEXT NOT NULL CHECK(state IN ('active','residual','released')),
  severity INTEGER NOT NULL CHECK(severity BETWEEN 0 AND 3),
  started_minute INTEGER NOT NULL CHECK(started_minute BETWEEN 0 AND 9223372036854775807),
  active_end_minute INTEGER  CHECK(active_end_minute BETWEEN 0 AND 9223372036854775807),
  capacity_numerator INTEGER NOT NULL CHECK(capacity_numerator BETWEEN 0 AND 9007199254740991),
  capacity_denominator INTEGER NOT NULL CHECK(capacity_denominator BETWEEN 1 AND 9007199254740991),
  recovery_json TEXT NOT NULL CHECK(json_valid(recovery_json) AND json_type(recovery_json) = 'object'),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,cause_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,event_id) REFERENCES event(run_id,event_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,place_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,route_id) REFERENCES route(run_id,route_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,service_id) REFERENCES service(run_id,service_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,asset_id) REFERENCES asset(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((place_id IS NOT NULL)+(route_id IS NOT NULL)+(service_id IS NOT NULL)+(asset_id IS NOT NULL)=1),
  CHECK(capacity_numerator<=capacity_denominator),
  CHECK(active_end_minute IS NULL OR active_end_minute>=started_minute)
) STRICT;

-- Intent and own Job-control requests share scoped idempotency but have distinct closed payloads/domains. Rejection never advances the world.
CREATE TABLE request_receipt (
  run_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  request_kind TEXT NOT NULL CHECK(request_kind IN ('intent','job_control')),
  target_request_id TEXT,
  fingerprint TEXT NOT NULL CHECK(length(fingerprint)=64 AND fingerprint NOT GLOB '*[^0-9a-f]*'),
  normalized_request_json TEXT NOT NULL CHECK(json_valid(normalized_request_json) AND json_type(normalized_request_json) = 'object'),
  status TEXT NOT NULL CHECK(status IN ('rejected','pending','running','paused','completed','failed','cancelled','terminal_incomplete')),
  job_id TEXT,
  own_outcome_json TEXT NOT NULL CHECK(json_valid(own_outcome_json) AND json_type(own_outcome_json) = 'object'),
  created_minute INTEGER NOT NULL CHECK(created_minute BETWEEN 0 AND 9223372036854775807),
  last_storage_seq INTEGER NOT NULL CHECK(last_storage_seq BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,actor_id,request_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,job_id) REFERENCES job(run_id,job_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id,target_request_id) REFERENCES request_receipt(run_id,actor_id,request_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK(status!='rejected' OR job_id IS NULL),
  CHECK((request_kind='intent' AND target_request_id IS NULL) OR (request_kind='job_control' AND ((target_request_id IS NOT NULL AND target_request_id<>request_id) OR (status='rejected' AND target_request_id IS NULL)))),
  CHECK(json_extract(own_outcome_json,'$.runId')=run_id AND json_extract(own_outcome_json,'$.requestId')=request_id)
) STRICT;

-- Actual selected action and partial progress, not a free NPC role declaration; all arguments use the same selected intent schema.
CREATE TABLE job (
  run_id TEXT NOT NULL,
  job_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  action_ref TEXT NOT NULL,
  action_version INTEGER NOT NULL CHECK(action_version BETWEEN 1 AND 1),
  intent_json TEXT NOT NULL CHECK(json_valid(intent_json) AND json_type(intent_json) = 'object'),
  status TEXT NOT NULL CHECK(status IN ('pending','running','paused','completed','failed','cancelled','terminal_incomplete')),
  accepted_seq INTEGER NOT NULL CHECK(accepted_seq BETWEEN 0 AND 9223372036854775807),
  stage_index INTEGER NOT NULL CHECK(stage_index BETWEEN 0 AND 4095),
  slice_index INTEGER NOT NULL CHECK(slice_index BETWEEN 0 AND 9007199254740991),
  started_minute INTEGER NOT NULL CHECK(started_minute BETWEEN 0 AND 9223372036854775807),
  next_due_minute INTEGER  CHECK(next_due_minute BETWEEN 0 AND 9223372036854775807),
  requested_amount INTEGER  CHECK(requested_amount BETWEEN 0 AND 9007199254740991),
  committed_amount INTEGER  CHECK(committed_amount BETWEEN 0 AND 9007199254740991),
  remaining_work INTEGER NOT NULL CHECK(remaining_work BETWEEN 0 AND 9007199254740991),
  decision_context_json TEXT NOT NULL CHECK(json_valid(decision_context_json) AND json_type(decision_context_json) = 'object'),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,job_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id,request_id) REFERENCES request_receipt(run_id,actor_id,request_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,action_ref) REFERENCES static_reference(run_id,ref_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id,accepted_seq),
  CHECK(committed_amount IS NULL OR requested_amount IS NOT NULL AND committed_amount<=requested_amount),
  CHECK(json_extract(intent_json,'$.actionId')=action_ref AND json_extract(intent_json,'$.actionVersion')=action_version)
) STRICT;
CREATE INDEX jobs_due ON job(run_id,status,next_due_minute,accepted_seq);
CREATE TRIGGER job_acceptance_sequence_immutable BEFORE UPDATE OF accepted_seq ON job
WHEN NEW.accepted_seq!=OLD.accepted_seq
BEGIN SELECT RAISE(ABORT,'accepted gameplay sequence is immutable'); END;

-- Every owner and joint participant occupies exactly one foreground slot. Late contact join pays only actual remaining interval.
CREATE TABLE job_participant (
  run_id TEXT NOT NULL,
  job_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('owner','provider','recipient','partner','responder')),
  joined_minute INTEGER NOT NULL CHECK(joined_minute BETWEEN 0 AND 9223372036854775807),
  released_minute INTEGER  CHECK(released_minute BETWEEN 0 AND 9223372036854775807),
  participated_minutes INTEGER NOT NULL CHECK(participated_minutes BETWEEN 0 AND 9007199254740991),
  PRIMARY KEY(run_id,job_id,actor_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,job_id) REFERENCES job(run_id,job_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK(released_minute IS NULL OR released_minute>=joined_minute)
) STRICT;
CREATE UNIQUE INDEX one_foreground_slot ON job_participant(run_id,actor_id) WHERE released_minute IS NULL;

-- One staged P6 proposal committed at P7 for next P0 validation; it is not an already accepted request or a same-phase action.
CREATE TABLE npc_proposal (
  run_id TEXT NOT NULL,
  proposal_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  intent_json TEXT NOT NULL CHECK(json_valid(intent_json) AND json_type(intent_json) = 'object'),
  stop_job_id TEXT,
  view_now INTEGER NOT NULL CHECK(view_now BETWEEN 0 AND 80640),
  view_revision INTEGER NOT NULL CHECK(view_revision BETWEEN 0 AND 9007199254740991),
  created_minute INTEGER NOT NULL CHECK(created_minute BETWEEN 0 AND 80640),
  expires_minute INTEGER NOT NULL CHECK(expires_minute BETWEEN 0 AND 80640),
  basis_json TEXT NOT NULL CHECK(json_valid(basis_json) AND json_type(basis_json) = 'object'),
  status TEXT NOT NULL CHECK(status IN ('pending','consumed','dropped')),
  PRIMARY KEY(run_id,proposal_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,stop_job_id) REFERENCES job(run_id,job_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK(expires_minute>=created_minute)
) STRICT;
CREATE UNIQUE INDEX one_pending_npc_proposal ON npc_proposal(run_id,actor_id) WHERE status='pending';

-- Exact actually proposed terms and current consent validity. A request or offer alone creates no asset transfer.
CREATE TABLE agreement (
  run_id TEXT NOT NULL,
  agreement_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('handover','barter','assist','travel_together','contact')),
  created_minute INTEGER NOT NULL CHECK(created_minute BETWEEN 0 AND 80640),
  expires_minute INTEGER NOT NULL CHECK(expires_minute BETWEEN 0 AND 80640),
  state TEXT NOT NULL CHECK(state IN ('offered','accepted','revoked','expired','fulfilled')),
  terms_json TEXT NOT NULL CHECK(json_valid(terms_json) AND json_type(terms_json) = 'object'),
  terms_hash TEXT NOT NULL CHECK(length(terms_hash)=64 AND terms_hash NOT GLOB '*[^0-9a-f]*'),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,agreement_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  CHECK(expires_minute>created_minute)
) STRICT;

-- Actual participant utterance receipt, not silent/free NPC consent. Revalidate both parties at fulfillment.
CREATE TABLE agreement_party (
  run_id TEXT NOT NULL,
  agreement_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  decision TEXT NOT NULL CHECK(decision IN ('accepted','refused','revoked')),
  utterance_effect_id TEXT NOT NULL,
  decision_minute INTEGER NOT NULL CHECK(decision_minute BETWEEN 0 AND 80640),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,agreement_id,actor_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,agreement_id) REFERENCES agreement(run_id,agreement_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,utterance_effect_id) REFERENCES stage_receipt(run_id,effect_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Reservations constrain exact existing source/lot or body/position; they never add stock or evidence of transfer.
CREATE TABLE resource_reservation (
  run_id TEXT NOT NULL,
  reservation_id TEXT NOT NULL,
  job_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('resource','asset','space')),
  source_id TEXT,
  unit TEXT,
  lot_id TEXT,
  asset_id TEXT,
  space_id TEXT,
  amount INTEGER NOT NULL CHECK(amount BETWEEN 1 AND 9007199254740991),
  state TEXT NOT NULL CHECK(state IN ('active','released','fulfilled')),
  expires_minute INTEGER  CHECK(expires_minute BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,reservation_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,job_id) REFERENCES job(run_id,job_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,source_id,unit) REFERENCES source_account(run_id,source_id,unit) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,lot_id) REFERENCES lot(run_id,lot_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,asset_id) REFERENCES asset(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,space_id) REFERENCES space(run_id,space_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((kind='resource' AND source_id IS NOT NULL AND unit IS NOT NULL AND asset_id IS NULL AND space_id IS NULL) OR (kind='asset' AND source_id IS NULL AND unit IS NULL AND lot_id IS NULL AND asset_id IS NOT NULL AND space_id IS NULL AND amount=1) OR (kind='space' AND source_id IS NULL AND unit IS NULL AND lot_id IS NULL AND asset_id IS NULL AND space_id IS NOT NULL AND amount=1))
) STRICT;
CREATE UNIQUE INDEX one_active_asset_reservation ON resource_reservation(run_id,asset_id) WHERE state='active' AND kind='asset';
CREATE UNIQUE INDEX one_active_space_reservation ON resource_reservation(run_id,space_id) WHERE state='active' AND kind='space';

-- Typed actual committed effect identity and bounded audit evidence; not executable arbitrary patches or an event-sourced command engine.
CREATE TABLE effect_receipt (
  run_id TEXT NOT NULL,
  effect_id TEXT NOT NULL,
  job_id TEXT,
  event_id TEXT,
  at_minute INTEGER NOT NULL CHECK(at_minute BETWEEN 0 AND 80640),
  phase INTEGER NOT NULL CHECK(phase BETWEEN 0 AND 7),
  commit_seq INTEGER NOT NULL CHECK(commit_seq BETWEEN 0 AND 9223372036854775807),
  kind TEXT NOT NULL CHECK(kind IN ('actor_interval','intake','transfer','placement','device','restriction','observation','reception','service','terminal','schedule','social')),
  record_json TEXT NOT NULL CHECK(json_valid(record_json) AND json_type(record_json) = 'object'),
  record_hash TEXT NOT NULL CHECK(length(record_hash)=64 AND record_hash NOT GLOB '*[^0-9a-f]*'),
  PRIMARY KEY(run_id,effect_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,job_id) REFERENCES job(run_id,job_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,event_id) REFERENCES event(run_id,event_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,commit_seq) REFERENCES commit_journal(run_id,commit_seq) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((job_id IS NOT NULL)+(event_id IS NOT NULL)<=1)
) STRICT;

-- Exactly-once actual stage/slice receipt preserves elapsed/consumed effects across pause, cancellation and reload.
CREATE TABLE stage_receipt (
  run_id TEXT NOT NULL,
  job_id TEXT NOT NULL,
  stage_index INTEGER NOT NULL CHECK(stage_index BETWEEN 0 AND 4095),
  slice_index INTEGER NOT NULL CHECK(slice_index BETWEEN 0 AND 9007199254740991),
  effect_id TEXT NOT NULL,
  at_minute INTEGER NOT NULL CHECK(at_minute BETWEEN 0 AND 9223372036854775807),
  commit_seq INTEGER NOT NULL CHECK(commit_seq BETWEEN 0 AND 9223372036854775807),
  quantity INTEGER NOT NULL CHECK(quantity BETWEEN 0 AND 9007199254740991),
  unit TEXT NOT NULL CHECK(unit IN ('body','g','mL','charge_q','minute','work','none')),
  hydration_potential_q INTEGER NOT NULL CHECK(hydration_potential_q BETWEEN 0 AND 9007199254740991),
  energy_potential_q INTEGER NOT NULL CHECK(energy_potential_q BETWEEN 0 AND 9007199254740991),
  hydration_applied_q INTEGER NOT NULL CHECK(hydration_applied_q BETWEEN 0 AND 9007199254740991),
  energy_applied_q INTEGER NOT NULL CHECK(energy_applied_q BETWEEN 0 AND 9007199254740991),
  own_outcome_json TEXT NOT NULL CHECK(json_valid(own_outcome_json) AND json_type(own_outcome_json) = 'object'),
  PRIMARY KEY(run_id,job_id,stage_index,slice_index),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,job_id) REFERENCES job(run_id,job_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,effect_id) REFERENCES effect_receipt(run_id,effect_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,commit_seq) REFERENCES commit_journal(run_id,commit_seq) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id,effect_id),
  CHECK(hydration_applied_q<=hydration_potential_q AND energy_applied_q<=energy_potential_q)
) STRICT;

-- Both sides of an actual transfer committed together; accepted terms, reservations and news do not count.
CREATE TABLE transfer_receipt (
  run_id TEXT NOT NULL,
  receipt_id TEXT NOT NULL,
  job_id TEXT,
  event_id TEXT,
  source_id TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('body','g','mL','charge_q')),
  from_principal_id TEXT NOT NULL,
  to_principal_id TEXT NOT NULL,
  asset_id TEXT,
  from_lot_id TEXT,
  to_lot_id TEXT,
  source_debit INTEGER NOT NULL CHECK(source_debit BETWEEN 0 AND 9007199254740991),
  destination_credit INTEGER NOT NULL CHECK(destination_credit BETWEEN 0 AND 9007199254740991),
  loss_amount INTEGER NOT NULL CHECK(loss_amount BETWEEN 0 AND 9007199254740991),
  at_minute INTEGER NOT NULL CHECK(at_minute BETWEEN 0 AND 9223372036854775807),
  commit_seq INTEGER NOT NULL CHECK(commit_seq BETWEEN 0 AND 9223372036854775807),
  agreement_ref TEXT,
  PRIMARY KEY(run_id,receipt_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,job_id) REFERENCES job(run_id,job_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,event_id) REFERENCES event(run_id,event_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,source_id,unit) REFERENCES source_account(run_id,source_id,unit) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,from_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,to_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,asset_id) REFERENCES asset(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,from_lot_id) REFERENCES lot(run_id,lot_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,to_lot_id) REFERENCES lot(run_id,lot_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,commit_seq) REFERENCES commit_journal(run_id,commit_seq) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((job_id IS NOT NULL)+(event_id IS NOT NULL)=1),
  CHECK(destination_credit<=source_debit AND loss_amount=source_debit-destination_credit),
  CHECK(asset_id IS NOT NULL OR from_lot_id IS NOT NULL OR to_lot_id IS NOT NULL)
) STRICT;

-- Canonical schedule; heap is derived. Actual preselected draws/targets persist and cannot reroll on reload.
CREATE TABLE event (
  run_id TEXT NOT NULL,
  event_id TEXT NOT NULL,
  definition_ref TEXT NOT NULL,
  at_minute INTEGER NOT NULL CHECK(at_minute BETWEEN 0 AND 80640),
  phase INTEGER NOT NULL CHECK(phase BETWEEN 0 AND 7),
  stable_seq INTEGER NOT NULL CHECK(stable_seq BETWEEN 0 AND 9223372036854775807),
  status TEXT NOT NULL CHECK(status IN ('pending','applied','cancelled','terminal_skipped')),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 0 AND 9223372036854775807),
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json) AND json_type(payload_json) = 'object'),
  precondition_revision INTEGER  CHECK(precondition_revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,event_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,definition_ref) REFERENCES static_reference(run_id,ref_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id,stable_seq)
) STRICT;
CREATE INDEX pending_event_order ON event(run_id,at_minute,phase,stable_seq) WHERE status='pending';

-- Persist actual admitted PRNG result once per authored opportunity, separate from UI/model randomness.
CREATE TABLE random_draw (
  run_id TEXT NOT NULL,
  domain TEXT NOT NULL,
  opportunity_id TEXT NOT NULL,
  draw_index INTEGER NOT NULL CHECK(draw_index BETWEEN 0 AND 9223372036854775807),
  generator_version TEXT NOT NULL,
  raw_value TEXT NOT NULL,
  selection_ref TEXT NOT NULL,
  commit_seq INTEGER NOT NULL CHECK(commit_seq BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,domain,opportunity_id,draw_index),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,commit_seq) REFERENCES commit_journal(run_id,commit_seq) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Private actual source/claim lineage. It is not an actor knowledge row or automatic publication receipt.
CREATE TABLE claim (
  run_id TEXT NOT NULL,
  claim_id TEXT NOT NULL,
  speaker_principal_id TEXT NOT NULL,
  source_claim_id TEXT,
  corrects_claim_id TEXT,
  text_ref TEXT NOT NULL,
  issued_minute INTEGER  CHECK(issued_minute BETWEEN 0 AND 9223372036854775807),
  authority_payload_json TEXT NOT NULL CHECK(json_valid(authority_payload_json) AND json_type(authority_payload_json) = 'object'),
  content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
  PRIMARY KEY(run_id,claim_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,speaker_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,source_claim_id) REFERENCES claim(run_id,claim_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,corrects_claim_id) REFERENCES claim(run_id,claim_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,text_ref) REFERENCES static_reference(run_id,ref_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Exact actually acquired fragments and known metadata; a publisher may be a recipient without adding a local actor.
CREATE TABLE evidence_receipt (
  run_id TEXT NOT NULL,
  receipt_id TEXT NOT NULL,
  recipient_principal_id TEXT NOT NULL,
  claim_id TEXT NOT NULL,
  delivery_id TEXT NOT NULL,
  received_minute INTEGER NOT NULL CHECK(received_minute BETWEEN 0 AND 9223372036854775807),
  received_json TEXT NOT NULL CHECK(json_valid(received_json) AND json_type(received_json) = 'object'),
  content_hash TEXT NOT NULL CHECK(length(content_hash)=64 AND content_hash NOT GLOB '*[^0-9a-f]*'),
  PRIMARY KEY(run_id,receipt_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,recipient_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,claim_id) REFERENCES claim(run_id,claim_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id,recipient_principal_id,delivery_id)
) STRICT;

-- Exact personally acquired service offer/configuration/unit/fixed source candidates; no implicit500mL/2L/food or alternative-body choice.
CREATE TABLE service_offer (
  run_id TEXT NOT NULL,
  offer_id TEXT NOT NULL,
  service_id TEXT NOT NULL,
  recipient_actor_id TEXT NOT NULL,
  provider_actor_id TEXT,
  issued_minute INTEGER NOT NULL CHECK(issued_minute BETWEEN 0 AND 80640),
  expires_minute INTEGER  CHECK(expires_minute BETWEEN 0 AND 80640),
  observation_id TEXT NOT NULL,
  terms_json TEXT NOT NULL CHECK(json_valid(terms_json) AND json_type(terms_json) = 'object'),
  terms_hash TEXT NOT NULL CHECK(length(terms_hash)=64 AND terms_hash NOT GLOB '*[^0-9a-f]*'),
  state TEXT NOT NULL CHECK(state IN ('offered','withdrawn','fulfilled','expired')),
  PRIMARY KEY(run_id,offer_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,service_id) REFERENCES service(run_id,service_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,recipient_actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,provider_actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,recipient_actor_id,observation_id) REFERENCES knowledge(run_id,actor_id,observation_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK(expires_minute IS NULL OR expires_minute>issued_minute)
) STRICT;

-- Append-only private observation. Unknown provenance/time remains null; rebroadcast is not independent confirmation.
CREATE TABLE knowledge (
  run_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  observation_id TEXT NOT NULL,
  public_ref TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('initial','observation','claim','correction','own_result')),
  evidence_receipt_id TEXT,
  issued_at INTEGER  CHECK(issued_at BETWEEN 0 AND 9223372036854775807),
  received_at INTEGER NOT NULL CHECK(received_at BETWEEN 0 AND 9223372036854775807),
  supersedes_observation_id TEXT,
  known_json TEXT NOT NULL CHECK(json_valid(known_json) AND json_type(known_json) = 'object'),
  meaning_revision INTEGER NOT NULL CHECK(meaning_revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,actor_id,observation_id),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,evidence_receipt_id) REFERENCES evidence_receipt(run_id,receipt_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id,supersedes_observation_id) REFERENCES knowledge(run_id,actor_id,observation_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id,actor_id,public_ref,observation_id),
  UNIQUE(run_id,observation_id)
) STRICT;
CREATE INDEX knowledge_actor_time ON knowledge(run_id,actor_id,received_at,observation_id);

-- Private publicRef-to-authority mapping. Only actor-owned mappings enter public request admission.
CREATE TABLE known_reference (
  run_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  public_ref TEXT NOT NULL,
  observation_id TEXT NOT NULL,
  target_actor_id TEXT,
  asset_id TEXT,
  lot_id TEXT,
  place_id TEXT,
  route_id TEXT,
  service_id TEXT,
  space_id TEXT,
  claim_id TEXT,
  offer_id TEXT,
  PRIMARY KEY(run_id,actor_id,public_ref),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id,observation_id) REFERENCES knowledge(run_id,actor_id,observation_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,target_actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,asset_id) REFERENCES asset(run_id,asset_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,lot_id) REFERENCES lot(run_id,lot_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,place_id) REFERENCES place(run_id,place_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,route_id) REFERENCES route(run_id,route_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,service_id) REFERENCES service(run_id,service_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,space_id) REFERENCES space(run_id,space_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,claim_id) REFERENCES claim(run_id,claim_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,offer_id) REFERENCES service_offer(run_id,offer_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK((target_actor_id IS NOT NULL)+(asset_id IS NOT NULL)+(lot_id IS NOT NULL)+(place_id IS NOT NULL)+(route_id IS NOT NULL)+(service_id IS NOT NULL)+(space_id IS NOT NULL)+(claim_id IS NOT NULL)+(offer_id IS NOT NULL)=1)
) STRICT;

-- Semantic failed-basis suppression survives retries/save/load; request ID, ticking and need drift are not a new basis.
CREATE TABLE decision_attempt (
  run_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  attempt_family TEXT NOT NULL,
  basis_hash TEXT NOT NULL CHECK(length(basis_hash)=64 AND basis_hash NOT GLOB '*[^0-9a-f]*'),
  role_window_key TEXT,
  attempted_minute INTEGER NOT NULL CHECK(attempted_minute BETWEEN 0 AND 9223372036854775807),
  last_failed_slice INTEGER NOT NULL CHECK(last_failed_slice BETWEEN 0 AND 9007199254740991),
  request_id TEXT,
  job_id TEXT,
  state TEXT NOT NULL CHECK(state IN ('proposed','accepted','failed','exhausted','completed')),
  basis_json TEXT NOT NULL CHECK(json_valid(basis_json) AND json_type(basis_json) = 'object'),
  information_revision INTEGER NOT NULL CHECK(information_revision BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY(run_id,actor_id,attempt_family,basis_hash),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,actor_id,request_id) REFERENCES request_receipt(run_id,actor_id,request_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,job_id) REFERENCES job(run_id,job_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;
CREATE UNIQUE INDEX one_role_plan_per_known_window ON decision_attempt(run_id,actor_id,attempt_family,role_window_key) WHERE role_window_key IS NOT NULL;

-- Explicit initial directed relation baseline; shown clamped result is derived, not a destructive accumulator.
CREATE TABLE relation_base (
  run_id TEXT NOT NULL,
  from_actor_id TEXT NOT NULL,
  to_actor_id TEXT NOT NULL,
  channel TEXT NOT NULL CHECK(channel IN ('information_expectation','reliability','affinity')),
  base_value INTEGER NOT NULL CHECK(base_value BETWEEN -10 AND 10),
  PRIMARY KEY(run_id,from_actor_id,to_actor_id,channel),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,from_actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,to_actor_id) REFERENCES actor(run_id,actor_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  CHECK(from_actor_id<>to_actor_id)
) STRICT;

-- Append-only contribution revisions; same evidence/version/different payload is an error. Only latest admitted revision contributes.
CREATE TABLE relation_contribution (
  run_id TEXT NOT NULL,
  from_actor_id TEXT NOT NULL,
  to_actor_id TEXT NOT NULL,
  channel TEXT NOT NULL CHECK(channel IN ('information_expectation','reliability','affinity')),
  evidence_key TEXT NOT NULL CHECK(length(evidence_key)=64 AND evidence_key NOT GLOB '*[^0-9a-f]*'),
  evidence_revision INTEGER NOT NULL CHECK(evidence_revision BETWEEN 1 AND 9223372036854775807),
  value INTEGER NOT NULL CHECK(value BETWEEN -1 AND 1),
  observation_id TEXT NOT NULL,
  at_minute INTEGER NOT NULL CHECK(at_minute BETWEEN 0 AND 9223372036854775807),
  payload_hash TEXT NOT NULL CHECK(length(payload_hash)=64 AND payload_hash NOT GLOB '*[^0-9a-f]*'),
  PRIMARY KEY(run_id,from_actor_id,to_actor_id,channel,evidence_key,evidence_revision),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,from_actor_id,to_actor_id,channel) REFERENCES relation_base(run_id,from_actor_id,to_actor_id,channel) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,from_actor_id,observation_id) REFERENCES knowledge(run_id,actor_id,observation_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Fixed finite A/B/C frame and acquired source scope. No same-frame replacement, retrospective capture or free rescheduling.
CREATE TABLE editorial_frame (
  run_id TEXT NOT NULL,
  service_id TEXT NOT NULL,
  window_minute INTEGER NOT NULL CHECK(window_minute BETWEEN 0 AND 9223372036854775807),
  frame_index INTEGER NOT NULL CHECK(frame_index BETWEEN 0 AND 1),
  plan_ref TEXT NOT NULL,
  editor_principal_id TEXT NOT NULL,
  frame_json TEXT NOT NULL CHECK(json_valid(frame_json) AND json_type(frame_json) = 'object'),
  fixed_commit_seq INTEGER NOT NULL CHECK(fixed_commit_seq BETWEEN 0 AND 9223372036854775807),
  state TEXT NOT NULL CHECK(state IN ('fixed','transmitted','interrupted','expired')),
  PRIMARY KEY(run_id,service_id,window_minute,frame_index),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,service_id) REFERENCES service(run_id,service_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,editor_principal_id) REFERENCES principal(run_id,principal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,fixed_commit_seq) REFERENCES commit_journal(run_id,commit_seq) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Ordered actual committed boundary record, never a public log or a replay of untrusted/model proposals.
CREATE TABLE commit_journal (
  run_id TEXT NOT NULL,
  commit_seq INTEGER NOT NULL CHECK(commit_seq BETWEEN 0 AND 9223372036854775807),
  internal_revision INTEGER NOT NULL CHECK(internal_revision BETWEEN 0 AND 9223372036854775807),
  kind TEXT NOT NULL CHECK(kind IN ('genesis','admission','minute','terminal')),
  from_minute INTEGER NOT NULL CHECK(from_minute BETWEEN 0 AND 80640),
  to_minute INTEGER NOT NULL CHECK(to_minute BETWEEN 0 AND 80640),
  trigger_ref TEXT NOT NULL,
  record_json TEXT NOT NULL CHECK(json_valid(record_json) AND json_type(record_json) = 'object'),
  record_hash TEXT NOT NULL CHECK(length(record_hash)=64 AND record_hash NOT GLOB '*[^0-9a-f]*'),
  PRIMARY KEY(run_id,commit_seq),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  UNIQUE(run_id,internal_revision),
  CHECK(to_minute>=from_minute AND to_minute-from_minute<=1)
) STRICT;

-- Current typed-row snapshot root. Restore those rows directly; no accepted-only command or LLM reexecution.
CREATE TABLE checkpoint (
  run_id TEXT NOT NULL,
  singleton INTEGER NOT NULL CHECK(singleton BETWEEN 1 AND 1),
  storage_tx_seq INTEGER NOT NULL CHECK(storage_tx_seq BETWEEN 0 AND 9223372036854775807),
  world_commit_seq INTEGER NOT NULL CHECK(world_commit_seq BETWEEN 0 AND 9223372036854775807),
  snapshot_hash TEXT NOT NULL CHECK(length(snapshot_hash)=64 AND snapshot_hash NOT GLOB '*[^0-9a-f]*'),
  row_counts_json TEXT NOT NULL CHECK(json_valid(row_counts_json) AND json_type(row_counts_json) = 'object'),
  PRIMARY KEY(run_id,singleton),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,world_commit_seq) REFERENCES commit_journal(run_id,commit_seq) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Bounded read-only ended-run projection; access closure is monotone, retention is not automatic new-run knowledge.
CREATE TABLE debrief_session (
  run_id TEXT NOT NULL,
  singleton INTEGER NOT NULL CHECK(singleton BETWEEN 1 AND 1),
  terminal_id TEXT NOT NULL,
  access_state TEXT NOT NULL CHECK(access_state IN ('open','closed')),
  presentation_version TEXT NOT NULL,
  projection_json TEXT NOT NULL CHECK(json_valid(projection_json) AND json_type(projection_json) = 'object'),
  page_index INTEGER NOT NULL CHECK(page_index BETWEEN 0 AND 1000000),
  PRIMARY KEY(run_id,singleton),
  FOREIGN KEY(run_id) REFERENCES run_binding(run_id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(run_id,terminal_id) REFERENCES terminal_record(run_id,terminal_id) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED
) STRICT;

-- Derived read-only balances and relations; these are not duplicate authorities.
CREATE VIEW lot_balance AS
SELECT l.run_id,l.lot_id,l.unit,COALESCE(SUM(s.end_amount-s.start_amount),0) AS balance,
       a.owner_principal_id,l.container_asset_id
FROM lot l JOIN asset a ON a.run_id=l.run_id AND a.asset_id=l.container_asset_id
LEFT JOIN material_segment s ON s.run_id=l.run_id AND s.lot_id=l.lot_id AND s.disposition='live'
GROUP BY l.run_id,l.lot_id,l.unit,a.owner_principal_id,l.container_asset_id;

CREATE VIEW relation_projection AS
SELECT b.run_id,b.from_actor_id,b.to_actor_id,b.channel,b.base_value,
       MIN(10,MAX(-10,b.base_value+COALESCE(SUM(c.value),0))) AS displayed_value
FROM relation_base b LEFT JOIN relation_contribution c
ON c.run_id=b.run_id AND c.from_actor_id=b.from_actor_id AND c.to_actor_id=b.to_actor_id AND c.channel=b.channel
AND c.evidence_revision=(SELECT MAX(c2.evidence_revision) FROM relation_contribution c2
 WHERE c2.run_id=c.run_id AND c2.from_actor_id=c.from_actor_id AND c2.to_actor_id=c.to_actor_id
 AND c2.channel=c.channel AND c2.evidence_key=c.evidence_key)
GROUP BY b.run_id,b.from_actor_id,b.to_actor_id,b.channel,b.base_value;

CREATE TRIGGER run_no_resurrection BEFORE UPDATE OF lifecycle ON run_identity
WHEN (OLD.lifecycle='terminal' AND NEW.lifecycle NOT IN ('terminal','deleted'))
  OR (OLD.lifecycle='deleted' AND NEW.lifecycle!='deleted')
BEGIN SELECT RAISE(ABORT,'terminal_or_deleted_run_cannot_resume'); END;
CREATE TRIGGER debrief_access_monotone BEFORE UPDATE OF debrief_access_closed ON run_identity
WHEN NEW.debrief_access_closed<OLD.debrief_access_closed
BEGIN SELECT RAISE(ABORT,'closed_debrief_cannot_reopen'); END;
CREATE TRIGGER claim_no_unapply BEFORE UPDATE ON profile_claim
WHEN OLD.state='applied' AND (NEW.state!='applied' OR NEW.source_run_id!=OLD.source_run_id OR NEW.terminal_digest!=OLD.terminal_digest)
BEGIN SELECT RAISE(ABORT,'applied_claim_is_monotone'); END;
CREATE TRIGGER clock_no_rewind BEFORE UPDATE ON clock
WHEN NEW.now_minute<OLD.now_minute OR NEW.internal_revision<OLD.internal_revision
 OR NEW.next_event_seq<OLD.next_event_seq OR NEW.next_accept_seq<OLD.next_accept_seq OR NEW.last_commit_seq<OLD.last_commit_seq
BEGIN SELECT RAISE(ABORT,'clock_or_sequence_rewind'); END;
CREATE TRIGGER request_identity_immutable BEFORE UPDATE ON request_receipt
WHEN NEW.fingerprint!=OLD.fingerprint OR NEW.normalized_request_json!=OLD.normalized_request_json
 OR NEW.actor_id!=OLD.actor_id OR NEW.request_id!=OLD.request_id
 OR NEW.request_kind!=OLD.request_kind OR NEW.target_request_id IS NOT OLD.target_request_id
BEGIN SELECT RAISE(ABORT,'request_identity_conflict'); END;
CREATE TRIGGER source_origin_immutable BEFORE UPDATE ON source_account
WHEN NEW.initial_amount!=OLD.initial_amount OR NEW.origin_kind!=OLD.origin_kind
 OR NEW.origin_owner_id!=OLD.origin_owner_id OR NEW.authorized_inflow!=OLD.authorized_inflow
BEGIN SELECT RAISE(ABORT,'selected_finite_origin_changed'); END;
CREATE TRIGGER service_offer_terms_immutable BEFORE UPDATE ON service_offer
WHEN NEW.service_id!=OLD.service_id OR NEW.recipient_actor_id!=OLD.recipient_actor_id
 OR NEW.provider_actor_id IS NOT OLD.provider_actor_id OR NEW.issued_minute!=OLD.issued_minute
 OR NEW.expires_minute IS NOT OLD.expires_minute OR NEW.observation_id!=OLD.observation_id
 OR NEW.terms_json!=OLD.terms_json OR NEW.terms_hash!=OLD.terms_hash
BEGIN SELECT RAISE(ABORT,'offered_terms_changed'); END;
CREATE TRIGGER agreement_terms_immutable BEFORE UPDATE ON agreement
WHEN NEW.kind!=OLD.kind OR NEW.created_minute!=OLD.created_minute OR NEW.expires_minute!=OLD.expires_minute
 OR NEW.terms_json!=OLD.terms_json OR NEW.terms_hash!=OLD.terms_hash
BEGIN SELECT RAISE(ABORT,'agreement_terms_changed_new_agreement_required'); END;
CREATE TRIGGER preparation_binding_immutable BEFORE UPDATE ON preparation_session
WHEN NEW.session_id!=OLD.session_id OR NEW.profile_id!=OLD.profile_id OR NEW.profile_epoch!=OLD.profile_epoch
 OR NEW.binding_hash!=OLD.binding_hash OR NEW.session_json!=OLD.session_json
 OR (OLD.accepted_run_id IS NOT NULL AND NEW.accepted_run_id IS NOT OLD.accepted_run_id)
BEGIN SELECT RAISE(ABORT,'preparation_binding_reused_or_changed'); END;
CREATE TRIGGER profile_identity_immutable BEFORE UPDATE ON profile
WHEN NEW.profile_id!=OLD.profile_id OR NEW.profile_epoch!=OLD.profile_epoch OR NEW.created_utc!=OLD.created_utc
BEGIN SELECT RAISE(ABORT,'profile_identity_changed'); END;
CREATE TRIGGER run_identity_key_immutable BEFORE UPDATE ON run_identity
WHEN NEW.run_id!=OLD.run_id OR NEW.profile_id!=OLD.profile_id OR NEW.created_ordinal!=OLD.created_ordinal
 OR (OLD.terminal_digest IS NOT NULL AND NEW.terminal_digest IS NOT OLD.terminal_digest)
BEGIN SELECT RAISE(ABORT,'run_identity_changed'); END;
CREATE TRIGGER meta_receipt_identity_immutable BEFORE UPDATE ON meta_operation_receipt
WHEN NEW.profile_epoch!=OLD.profile_epoch OR NEW.request_id!=OLD.request_id
 OR NEW.operation!=OLD.operation OR NEW.fingerprint!=OLD.fingerprint
 OR NEW.target_kind!=OLD.target_kind OR NEW.target_id!=OLD.target_id
 OR (OLD.created_run_id IS NOT NULL AND NEW.created_run_id IS NOT OLD.created_run_id)
 OR NEW.confirmation_digest IS NOT OLD.confirmation_digest
BEGIN SELECT RAISE(ABORT,'meta_request_identity_changed'); END;
CREATE TRIGGER debrief_session_no_reopen BEFORE UPDATE ON debrief_session
WHEN OLD.access_state='closed' AND NEW.access_state!='closed'
BEGIN SELECT RAISE(ABORT,'closed_debrief_cannot_reopen'); END;
CREATE TRIGGER terminal_request_insert_guard BEFORE INSERT ON request_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
 AND (NEW.status!='rejected' OR NEW.job_id IS NOT NULL)
BEGIN SELECT RAISE(ABORT,'new_request_for_inactive_run'); END;
CREATE TRIGGER final_request_receipt_immutable BEFORE UPDATE ON request_receipt
WHEN OLD.status IN ('rejected','completed','failed','cancelled','terminal_incomplete')
BEGIN SELECT RAISE(ABORT,'final_request_receipt_changed'); END;
CREATE TRIGGER inactive_request_receipt_immutable BEFORE UPDATE ON request_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=OLD.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'inactive_run_receipt_changed'); END;
CREATE TRIGGER claim_evidence_immutable BEFORE UPDATE ON profile_claim
WHEN NEW.profile_id!=OLD.profile_id OR NEW.semantic_key!=OLD.semantic_key
 OR NEW.source_run_id!=OLD.source_run_id OR NEW.terminal_digest!=OLD.terminal_digest
 OR NEW.policy_ref!=OLD.policy_ref
BEGIN SELECT RAISE(ABORT,'claim_evidence_changed'); END;
CREATE TRIGGER frame_content_immutable BEFORE UPDATE ON editorial_frame
WHEN NEW.frame_json!=OLD.frame_json OR NEW.fixed_commit_seq!=OLD.fixed_commit_seq
 OR NEW.plan_ref!=OLD.plan_ref OR NEW.editor_principal_id!=OLD.editor_principal_id
BEGIN SELECT RAISE(ABORT,'fixed_editorial_frame_changed'); END;

CREATE TRIGGER segment_insert_nonoverlap BEFORE INSERT ON material_segment
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM lot_origin o WHERE o.run_id=NEW.run_id AND o.origin_id=NEW.origin_id AND NEW.end_amount<=o.original_amount)
  THEN RAISE(ABORT,'segment_outside_origin') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM material_segment s WHERE s.run_id=NEW.run_id AND s.origin_id=NEW.origin_id
  AND s.segment_id!=NEW.segment_id AND NEW.start_amount<s.end_amount AND NEW.end_amount>s.start_amount)
  THEN RAISE(ABORT,'origin_interval_overlap') END;
END;
CREATE TRIGGER placement_insert_no_cycle BEFORE INSERT ON asset_placement
WHEN NEW.parent_asset_id IS NOT NULL
BEGIN
 SELECT CASE WHEN EXISTS(WITH RECURSIVE ancestors(id) AS (
 SELECT NEW.parent_asset_id UNION SELECT p.parent_asset_id FROM asset_placement p JOIN ancestors a
 ON p.run_id=NEW.run_id AND p.asset_id=a.id WHERE p.parent_asset_id IS NOT NULL)
 SELECT 1 FROM ancestors WHERE id=NEW.asset_id) THEN RAISE(ABORT,'asset_parent_cycle') END;
END;
CREATE TRIGGER cell_insert_bounds BEFORE INSERT ON occupancy_cell
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM space s JOIN asset_placement p ON p.run_id=s.run_id AND p.space_id=s.space_id
 WHERE s.run_id=NEW.run_id AND s.space_id=NEW.space_id AND s.kind='grid' AND p.asset_id=NEW.asset_id
 AND NEW.x<s.width AND NEW.y<s.height AND p.kind='grid')
 THEN RAISE(ABORT,'cell_wrong_space_or_out_of_bounds') END;
END;
CREATE TRIGGER asset_insert_supported_configuration BEFORE INSERT ON asset
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM static_reference r WHERE r.run_id=NEW.run_id AND r.ref_id=NEW.configuration_ref
 AND r.ref_kind='configuration' AND r.selection='supported') THEN RAISE(ABORT,'asset_configuration_not_supported') END;
END;
CREATE TRIGGER job_insert_supported_action BEFORE INSERT ON job
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM static_reference r WHERE r.run_id=NEW.run_id AND r.ref_id=NEW.action_ref
 AND r.ref_kind='action' AND r.selection='supported') THEN RAISE(ABORT,'action_not_supported') END;
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM request_receipt q WHERE q.run_id=NEW.run_id
 AND q.actor_id=NEW.actor_id AND q.request_id=NEW.request_id AND q.request_kind='intent')
 THEN RAISE(ABORT,'job_requires_original_intent_request') END;
END;
CREATE TRIGGER knowledge_insert_private_receipt BEFORE INSERT ON knowledge
WHEN NEW.evidence_receipt_id IS NOT NULL
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM evidence_receipt e JOIN actor a ON a.run_id=e.run_id AND a.principal_id=e.recipient_principal_id
 WHERE e.run_id=NEW.run_id AND e.receipt_id=NEW.evidence_receipt_id AND a.actor_id=NEW.actor_id)
 THEN RAISE(ABORT,'evidence_belongs_to_other_recipient') END;
END;

CREATE TRIGGER segment_update_nonoverlap BEFORE UPDATE ON material_segment
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM lot_origin o WHERE o.run_id=NEW.run_id AND o.origin_id=NEW.origin_id AND NEW.end_amount<=o.original_amount)
  THEN RAISE(ABORT,'segment_outside_origin') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM material_segment s WHERE s.run_id=NEW.run_id AND s.origin_id=NEW.origin_id
  AND s.segment_id!=NEW.segment_id AND NEW.start_amount<s.end_amount AND NEW.end_amount>s.start_amount)
  THEN RAISE(ABORT,'origin_interval_overlap') END;
END;
CREATE TRIGGER placement_update_no_cycle BEFORE UPDATE ON asset_placement
WHEN NEW.parent_asset_id IS NOT NULL
BEGIN
 SELECT CASE WHEN EXISTS(WITH RECURSIVE ancestors(id) AS (
 SELECT NEW.parent_asset_id UNION SELECT p.parent_asset_id FROM asset_placement p JOIN ancestors a
 ON p.run_id=NEW.run_id AND p.asset_id=a.id WHERE p.parent_asset_id IS NOT NULL)
 SELECT 1 FROM ancestors WHERE id=NEW.asset_id) THEN RAISE(ABORT,'asset_parent_cycle') END;
END;
CREATE TRIGGER cell_update_bounds BEFORE UPDATE ON occupancy_cell
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM space s JOIN asset_placement p ON p.run_id=s.run_id AND p.space_id=s.space_id
 WHERE s.run_id=NEW.run_id AND s.space_id=NEW.space_id AND s.kind='grid' AND p.asset_id=NEW.asset_id
 AND NEW.x<s.width AND NEW.y<s.height AND p.kind='grid')
 THEN RAISE(ABORT,'cell_wrong_space_or_out_of_bounds') END;
END;
CREATE TRIGGER asset_update_supported_configuration BEFORE UPDATE ON asset
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM static_reference r WHERE r.run_id=NEW.run_id AND r.ref_id=NEW.configuration_ref
 AND r.ref_kind='configuration' AND r.selection='supported') THEN RAISE(ABORT,'asset_configuration_not_supported') END;
END;
CREATE TRIGGER job_update_supported_action BEFORE UPDATE ON job
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM static_reference r WHERE r.run_id=NEW.run_id AND r.ref_id=NEW.action_ref
 AND r.ref_kind='action' AND r.selection='supported') THEN RAISE(ABORT,'action_not_supported') END;
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM request_receipt q WHERE q.run_id=NEW.run_id
 AND q.actor_id=NEW.actor_id AND q.request_id=NEW.request_id AND q.request_kind='intent')
 THEN RAISE(ABORT,'job_requires_original_intent_request') END;
END;
CREATE TRIGGER knowledge_update_private_receipt BEFORE UPDATE ON knowledge
WHEN NEW.evidence_receipt_id IS NOT NULL
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM evidence_receipt e JOIN actor a ON a.run_id=e.run_id AND a.principal_id=e.recipient_principal_id
 WHERE e.run_id=NEW.run_id AND e.receipt_id=NEW.evidence_receipt_id AND a.actor_id=NEW.actor_id)
 THEN RAISE(ABORT,'evidence_belongs_to_other_recipient') END;
END;
CREATE TRIGGER migration_receipt_immutable BEFORE UPDATE ON migration_receipt
BEGIN SELECT RAISE(ABORT,'immutable_migration_receipt'); END;
CREATE TRIGGER terminal_record_immutable BEFORE UPDATE ON terminal_record
BEGIN SELECT RAISE(ABORT,'immutable_terminal_record'); END;
CREATE TRIGGER package_pin_immutable BEFORE UPDATE ON package_pin
BEGIN SELECT RAISE(ABORT,'immutable_package_pin'); END;
CREATE TRIGGER run_binding_immutable BEFORE UPDATE ON run_binding
BEGIN SELECT RAISE(ABORT,'immutable_run_binding'); END;
CREATE TRIGGER run_source_pin_immutable BEFORE UPDATE ON run_source_pin
BEGIN SELECT RAISE(ABORT,'immutable_run_source_pin'); END;
CREATE TRIGGER run_source_pin_insert_active_run BEFORE INSERT ON run_source_pin
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER run_source_pin_update_active_run BEFORE UPDATE ON run_source_pin
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER run_source_pin_delete_requires_explicit_scope BEFORE DELETE ON run_source_pin
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER initial_manifest_immutable BEFORE UPDATE ON initial_manifest
BEGIN SELECT RAISE(ABORT,'immutable_initial_manifest'); END;
CREATE TRIGGER initial_manifest_insert_active_run BEFORE INSERT ON initial_manifest
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER initial_manifest_update_active_run BEFORE UPDATE ON initial_manifest
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER initial_manifest_delete_requires_explicit_scope BEFORE DELETE ON initial_manifest
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER static_reference_immutable BEFORE UPDATE ON static_reference
BEGIN SELECT RAISE(ABORT,'immutable_static_reference'); END;
CREATE TRIGGER static_reference_insert_active_run BEFORE INSERT ON static_reference
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER static_reference_update_active_run BEFORE UPDATE ON static_reference
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER static_reference_delete_requires_explicit_scope BEFORE DELETE ON static_reference
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER clock_insert_active_run BEFORE INSERT ON clock
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER clock_update_active_run BEFORE UPDATE ON clock
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER clock_delete_requires_explicit_scope BEFORE DELETE ON clock
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER clock_stable_key BEFORE UPDATE ON clock
WHEN NEW.run_id!=OLD.run_id OR NEW.singleton!=OLD.singleton
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER principal_immutable BEFORE UPDATE ON principal
BEGIN SELECT RAISE(ABORT,'immutable_principal'); END;
CREATE TRIGGER principal_insert_active_run BEFORE INSERT ON principal
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER principal_update_active_run BEFORE UPDATE ON principal
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER principal_delete_requires_explicit_scope BEFORE DELETE ON principal
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER place_insert_active_run BEFORE INSERT ON place
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER place_update_active_run BEFORE UPDATE ON place
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER place_delete_requires_explicit_scope BEFORE DELETE ON place
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER place_stable_key BEFORE UPDATE ON place
WHEN NEW.run_id!=OLD.run_id OR NEW.place_id!=OLD.place_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER route_insert_active_run BEFORE INSERT ON route
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER route_update_active_run BEFORE UPDATE ON route
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER route_delete_requires_explicit_scope BEFORE DELETE ON route
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER route_stable_key BEFORE UPDATE ON route
WHEN NEW.run_id!=OLD.run_id OR NEW.route_id!=OLD.route_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER actor_insert_active_run BEFORE INSERT ON actor
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER actor_update_active_run BEFORE UPDATE ON actor
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER actor_delete_requires_explicit_scope BEFORE DELETE ON actor
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER actor_stable_key BEFORE UPDATE ON actor
WHEN NEW.run_id!=OLD.run_id OR NEW.actor_id!=OLD.actor_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER actor_profile_immutable BEFORE UPDATE ON actor_profile
BEGIN SELECT RAISE(ABORT,'immutable_actor_profile'); END;
CREATE TRIGGER actor_profile_insert_active_run BEFORE INSERT ON actor_profile
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER actor_profile_update_active_run BEFORE UPDATE ON actor_profile
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER actor_profile_delete_requires_explicit_scope BEFORE DELETE ON actor_profile
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER group_member_insert_active_run BEFORE INSERT ON group_member
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER group_member_update_active_run BEFORE UPDATE ON group_member
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER group_member_delete_requires_explicit_scope BEFORE DELETE ON group_member
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id)))) AND (SELECT lifecycle FROM run_identity WHERE run_id=OLD.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER group_member_stable_key BEFORE UPDATE ON group_member
WHEN NEW.run_id!=OLD.run_id OR NEW.group_principal_id!=OLD.group_principal_id OR NEW.actor_id!=OLD.actor_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER space_insert_active_run BEFORE INSERT ON space
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER space_update_active_run BEFORE UPDATE ON space
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER space_delete_requires_explicit_scope BEFORE DELETE ON space
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER space_stable_key BEFORE UPDATE ON space
WHEN NEW.run_id!=OLD.run_id OR NEW.space_id!=OLD.space_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER source_account_insert_active_run BEFORE INSERT ON source_account
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER source_account_update_active_run BEFORE UPDATE ON source_account
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER source_account_delete_requires_explicit_scope BEFORE DELETE ON source_account
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER source_account_stable_key BEFORE UPDATE ON source_account
WHEN NEW.run_id!=OLD.run_id OR NEW.source_id!=OLD.source_id OR NEW.unit!=OLD.unit
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER asset_insert_active_run BEFORE INSERT ON asset
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER asset_update_active_run BEFORE UPDATE ON asset
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER asset_delete_requires_explicit_scope BEFORE DELETE ON asset
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER asset_stable_key BEFORE UPDATE ON asset
WHEN NEW.run_id!=OLD.run_id OR NEW.asset_id!=OLD.asset_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER asset_placement_insert_active_run BEFORE INSERT ON asset_placement
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER asset_placement_update_active_run BEFORE UPDATE ON asset_placement
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER asset_placement_delete_requires_explicit_scope BEFORE DELETE ON asset_placement
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER asset_placement_stable_key BEFORE UPDATE ON asset_placement
WHEN NEW.run_id!=OLD.run_id OR NEW.asset_id!=OLD.asset_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER occupancy_cell_insert_active_run BEFORE INSERT ON occupancy_cell
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER occupancy_cell_update_active_run BEFORE UPDATE ON occupancy_cell
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER occupancy_cell_delete_requires_explicit_scope BEFORE DELETE ON occupancy_cell
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id)))) AND (SELECT lifecycle FROM run_identity WHERE run_id=OLD.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER occupancy_cell_stable_key BEFORE UPDATE ON occupancy_cell
WHEN NEW.run_id!=OLD.run_id OR NEW.space_id!=OLD.space_id OR NEW.x!=OLD.x OR NEW.y!=OLD.y
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER asset_fit_insert_active_run BEFORE INSERT ON asset_fit
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER asset_fit_update_active_run BEFORE UPDATE ON asset_fit
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER asset_fit_delete_requires_explicit_scope BEFORE DELETE ON asset_fit
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER asset_fit_stable_key BEFORE UPDATE ON asset_fit
WHEN NEW.run_id!=OLD.run_id OR NEW.actor_id!=OLD.actor_id OR NEW.asset_id!=OLD.asset_id OR NEW.slot!=OLD.slot OR NEW.layer!=OLD.layer
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER lot_origin_immutable BEFORE UPDATE ON lot_origin
BEGIN SELECT RAISE(ABORT,'immutable_lot_origin'); END;
CREATE TRIGGER lot_origin_insert_active_run BEFORE INSERT ON lot_origin
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER lot_origin_update_active_run BEFORE UPDATE ON lot_origin
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER lot_origin_delete_requires_explicit_scope BEFORE DELETE ON lot_origin
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER lot_insert_active_run BEFORE INSERT ON lot
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER lot_update_active_run BEFORE UPDATE ON lot
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER lot_delete_requires_explicit_scope BEFORE DELETE ON lot
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER lot_stable_key BEFORE UPDATE ON lot
WHEN NEW.run_id!=OLD.run_id OR NEW.lot_id!=OLD.lot_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER material_segment_insert_active_run BEFORE INSERT ON material_segment
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER material_segment_update_active_run BEFORE UPDATE ON material_segment
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER material_segment_delete_requires_explicit_scope BEFORE DELETE ON material_segment
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER material_segment_stable_key BEFORE UPDATE ON material_segment
WHEN NEW.run_id!=OLD.run_id OR NEW.segment_id!=OLD.segment_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER access_grant_insert_active_run BEFORE INSERT ON access_grant
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER access_grant_update_active_run BEFORE UPDATE ON access_grant
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER access_grant_delete_requires_explicit_scope BEFORE DELETE ON access_grant
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER access_grant_stable_key BEFORE UPDATE ON access_grant
WHEN NEW.run_id!=OLD.run_id OR NEW.grant_id!=OLD.grant_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER service_insert_active_run BEFORE INSERT ON service
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER service_update_active_run BEFORE UPDATE ON service
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER service_delete_requires_explicit_scope BEFORE DELETE ON service
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER service_stable_key BEFORE UPDATE ON service
WHEN NEW.run_id!=OLD.run_id OR NEW.service_id!=OLD.service_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER service_usage_insert_active_run BEFORE INSERT ON service_usage
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER service_usage_update_active_run BEFORE UPDATE ON service_usage
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER service_usage_delete_requires_explicit_scope BEFORE DELETE ON service_usage
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER service_usage_stable_key BEFORE UPDATE ON service_usage
WHEN NEW.run_id!=OLD.run_id OR NEW.service_id!=OLD.service_id OR NEW.window_ordinal!=OLD.window_ordinal
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER restriction_insert_active_run BEFORE INSERT ON restriction
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER restriction_update_active_run BEFORE UPDATE ON restriction
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER restriction_delete_requires_explicit_scope BEFORE DELETE ON restriction
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER restriction_stable_key BEFORE UPDATE ON restriction
WHEN NEW.run_id!=OLD.run_id OR NEW.cause_id!=OLD.cause_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER request_receipt_delete_requires_explicit_scope BEFORE DELETE ON request_receipt
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER request_receipt_stable_key BEFORE UPDATE ON request_receipt
WHEN NEW.run_id!=OLD.run_id OR NEW.actor_id!=OLD.actor_id OR NEW.request_id!=OLD.request_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER job_insert_active_run BEFORE INSERT ON job
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER job_update_active_run BEFORE UPDATE ON job
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER job_delete_requires_explicit_scope BEFORE DELETE ON job
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER job_stable_key BEFORE UPDATE ON job
WHEN NEW.run_id!=OLD.run_id OR NEW.job_id!=OLD.job_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER job_participant_insert_active_run BEFORE INSERT ON job_participant
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER job_participant_update_active_run BEFORE UPDATE ON job_participant
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER job_participant_delete_requires_explicit_scope BEFORE DELETE ON job_participant
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER job_participant_stable_key BEFORE UPDATE ON job_participant
WHEN NEW.run_id!=OLD.run_id OR NEW.job_id!=OLD.job_id OR NEW.actor_id!=OLD.actor_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER npc_proposal_insert_active_run BEFORE INSERT ON npc_proposal
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER npc_proposal_update_active_run BEFORE UPDATE ON npc_proposal
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER npc_proposal_delete_requires_explicit_scope BEFORE DELETE ON npc_proposal
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER npc_proposal_stable_key BEFORE UPDATE ON npc_proposal
WHEN NEW.run_id!=OLD.run_id OR NEW.proposal_id!=OLD.proposal_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER agreement_insert_active_run BEFORE INSERT ON agreement
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER agreement_update_active_run BEFORE UPDATE ON agreement
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER agreement_delete_requires_explicit_scope BEFORE DELETE ON agreement
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER agreement_stable_key BEFORE UPDATE ON agreement
WHEN NEW.run_id!=OLD.run_id OR NEW.agreement_id!=OLD.agreement_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER agreement_party_insert_active_run BEFORE INSERT ON agreement_party
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER agreement_party_update_active_run BEFORE UPDATE ON agreement_party
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER agreement_party_delete_requires_explicit_scope BEFORE DELETE ON agreement_party
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER agreement_party_stable_key BEFORE UPDATE ON agreement_party
WHEN NEW.run_id!=OLD.run_id OR NEW.agreement_id!=OLD.agreement_id OR NEW.actor_id!=OLD.actor_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER resource_reservation_insert_active_run BEFORE INSERT ON resource_reservation
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER resource_reservation_update_active_run BEFORE UPDATE ON resource_reservation
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER resource_reservation_delete_requires_explicit_scope BEFORE DELETE ON resource_reservation
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER resource_reservation_stable_key BEFORE UPDATE ON resource_reservation
WHEN NEW.run_id!=OLD.run_id OR NEW.reservation_id!=OLD.reservation_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER effect_receipt_immutable BEFORE UPDATE ON effect_receipt
BEGIN SELECT RAISE(ABORT,'immutable_effect_receipt'); END;
CREATE TRIGGER effect_receipt_insert_active_run BEFORE INSERT ON effect_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER effect_receipt_update_active_run BEFORE UPDATE ON effect_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER effect_receipt_delete_requires_explicit_scope BEFORE DELETE ON effect_receipt
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER stage_receipt_immutable BEFORE UPDATE ON stage_receipt
BEGIN SELECT RAISE(ABORT,'immutable_stage_receipt'); END;
CREATE TRIGGER stage_receipt_insert_active_run BEFORE INSERT ON stage_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER stage_receipt_update_active_run BEFORE UPDATE ON stage_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER stage_receipt_delete_requires_explicit_scope BEFORE DELETE ON stage_receipt
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER transfer_receipt_immutable BEFORE UPDATE ON transfer_receipt
BEGIN SELECT RAISE(ABORT,'immutable_transfer_receipt'); END;
CREATE TRIGGER transfer_receipt_insert_active_run BEFORE INSERT ON transfer_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER transfer_receipt_update_active_run BEFORE UPDATE ON transfer_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER transfer_receipt_delete_requires_explicit_scope BEFORE DELETE ON transfer_receipt
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER event_insert_active_run BEFORE INSERT ON event
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER event_update_active_run BEFORE UPDATE ON event
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER event_delete_requires_explicit_scope BEFORE DELETE ON event
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER event_stable_key BEFORE UPDATE ON event
WHEN NEW.run_id!=OLD.run_id OR NEW.event_id!=OLD.event_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER random_draw_immutable BEFORE UPDATE ON random_draw
BEGIN SELECT RAISE(ABORT,'immutable_random_draw'); END;
CREATE TRIGGER random_draw_insert_active_run BEFORE INSERT ON random_draw
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER random_draw_update_active_run BEFORE UPDATE ON random_draw
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER random_draw_delete_requires_explicit_scope BEFORE DELETE ON random_draw
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER claim_immutable BEFORE UPDATE ON claim
BEGIN SELECT RAISE(ABORT,'immutable_claim'); END;
CREATE TRIGGER claim_insert_active_run BEFORE INSERT ON claim
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER claim_update_active_run BEFORE UPDATE ON claim
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER claim_delete_requires_explicit_scope BEFORE DELETE ON claim
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER evidence_receipt_immutable BEFORE UPDATE ON evidence_receipt
BEGIN SELECT RAISE(ABORT,'immutable_evidence_receipt'); END;
CREATE TRIGGER evidence_receipt_insert_active_run BEFORE INSERT ON evidence_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER evidence_receipt_update_active_run BEFORE UPDATE ON evidence_receipt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER evidence_receipt_delete_requires_explicit_scope BEFORE DELETE ON evidence_receipt
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER service_offer_insert_active_run BEFORE INSERT ON service_offer
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER service_offer_update_active_run BEFORE UPDATE ON service_offer
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER service_offer_delete_requires_explicit_scope BEFORE DELETE ON service_offer
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER service_offer_stable_key BEFORE UPDATE ON service_offer
WHEN NEW.run_id!=OLD.run_id OR NEW.offer_id!=OLD.offer_id
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER knowledge_immutable BEFORE UPDATE ON knowledge
BEGIN SELECT RAISE(ABORT,'immutable_knowledge'); END;
CREATE TRIGGER knowledge_insert_active_run BEFORE INSERT ON knowledge
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER knowledge_update_active_run BEFORE UPDATE ON knowledge
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER knowledge_delete_requires_explicit_scope BEFORE DELETE ON knowledge
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER known_reference_insert_active_run BEFORE INSERT ON known_reference
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER known_reference_update_active_run BEFORE UPDATE ON known_reference
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER known_reference_delete_requires_explicit_scope BEFORE DELETE ON known_reference
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER known_reference_stable_key BEFORE UPDATE ON known_reference
WHEN NEW.run_id!=OLD.run_id OR NEW.actor_id!=OLD.actor_id OR NEW.public_ref!=OLD.public_ref
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER decision_attempt_insert_active_run BEFORE INSERT ON decision_attempt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER decision_attempt_update_active_run BEFORE UPDATE ON decision_attempt
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER decision_attempt_delete_requires_explicit_scope BEFORE DELETE ON decision_attempt
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER decision_attempt_stable_key BEFORE UPDATE ON decision_attempt
WHEN NEW.run_id!=OLD.run_id OR NEW.actor_id!=OLD.actor_id OR NEW.attempt_family!=OLD.attempt_family OR NEW.basis_hash!=OLD.basis_hash
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER relation_base_immutable BEFORE UPDATE ON relation_base
BEGIN SELECT RAISE(ABORT,'immutable_relation_base'); END;
CREATE TRIGGER relation_base_insert_active_run BEFORE INSERT ON relation_base
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER relation_base_update_active_run BEFORE UPDATE ON relation_base
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER relation_base_delete_requires_explicit_scope BEFORE DELETE ON relation_base
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER relation_contribution_immutable BEFORE UPDATE ON relation_contribution
BEGIN SELECT RAISE(ABORT,'immutable_relation_contribution'); END;
CREATE TRIGGER relation_contribution_insert_active_run BEFORE INSERT ON relation_contribution
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER relation_contribution_update_active_run BEFORE UPDATE ON relation_contribution
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER relation_contribution_delete_requires_explicit_scope BEFORE DELETE ON relation_contribution
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER editorial_frame_insert_active_run BEFORE INSERT ON editorial_frame
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER editorial_frame_update_active_run BEFORE UPDATE ON editorial_frame
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER editorial_frame_delete_requires_explicit_scope BEFORE DELETE ON editorial_frame
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER editorial_frame_stable_key BEFORE UPDATE ON editorial_frame
WHEN NEW.run_id!=OLD.run_id OR NEW.service_id!=OLD.service_id OR NEW.window_minute!=OLD.window_minute OR NEW.frame_index!=OLD.frame_index
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER commit_journal_immutable BEFORE UPDATE ON commit_journal
BEGIN SELECT RAISE(ABORT,'immutable_commit_journal'); END;
CREATE TRIGGER commit_journal_insert_active_run BEFORE INSERT ON commit_journal
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER commit_journal_update_active_run BEFORE UPDATE ON commit_journal
WHEN (SELECT lifecycle FROM run_identity WHERE run_id=NEW.run_id)!='active'
BEGIN SELECT RAISE(ABORT,'run_not_active'); END;
CREATE TRIGGER commit_journal_delete_requires_explicit_scope BEFORE DELETE ON commit_journal
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER checkpoint_delete_requires_explicit_scope BEFORE DELETE ON checkpoint
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER checkpoint_stable_key BEFORE UPDATE ON checkpoint
WHEN NEW.run_id!=OLD.run_id OR NEW.singleton!=OLD.singleton
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;
CREATE TRIGGER debrief_session_delete_requires_explicit_scope BEFORE DELETE ON debrief_session
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER debrief_session_stable_key BEFORE UPDATE ON debrief_session
WHEN NEW.run_id!=OLD.run_id OR NEW.singleton!=OLD.singleton
BEGIN SELECT RAISE(ABORT,'stable_key_changed'); END;

CREATE TRIGGER run_binding_delete_requires_explicit_scope BEFORE DELETE ON run_binding
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed' AND
 ((d.scope_kind='run' AND d.scope_id=OLD.run_id) OR
 (d.scope_kind='profile' AND d.scope_id=(SELECT profile_id FROM run_identity WHERE run_id=OLD.run_id))))
BEGIN SELECT RAISE(ABORT,'explicit_delete_scope_required'); END;
CREATE TRIGGER profile_delete_requires_explicit_scope BEFORE DELETE ON profile
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed'
 AND d.scope_kind='profile' AND d.scope_id=OLD.profile_id AND d.profile_epoch=OLD.profile_epoch)
BEGIN SELECT RAISE(ABORT,'explicit_profile_delete_scope_required'); END;
CREATE TRIGGER profile_delete_requires_world_first BEFORE DELETE ON profile
WHEN EXISTS(SELECT 1 FROM run_binding b JOIN run_identity r ON r.run_id=b.run_id WHERE r.profile_id=OLD.profile_id)
BEGIN SELECT RAISE(ABORT,'delete_private_world_before_profile'); END;
CREATE TRIGGER run_identity_delete_requires_profile_scope BEFORE DELETE ON run_identity
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed'
 AND d.scope_kind='profile' AND d.scope_id=OLD.profile_id)
BEGIN SELECT RAISE(ABORT,'minimal_run_identity_retained_until_profile_delete'); END;
CREATE TRIGGER terminal_delete_requires_profile_scope BEFORE DELETE ON terminal_record
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed'
 AND d.scope_kind='profile' AND d.scope_id=OLD.profile_id)
BEGIN SELECT RAISE(ABORT,'terminal_proof_retained_until_profile_delete'); END;
CREATE TRIGGER claim_delete_requires_profile_scope BEFORE DELETE ON profile_claim
WHEN NOT EXISTS(SELECT 1 FROM deletion_operation d WHERE d.state!='completed'
 AND d.scope_kind='profile' AND d.scope_id=OLD.profile_id)
BEGIN SELECT RAISE(ABORT,'earned_claim_retained_until_profile_delete'); END;
