export const CURRENT_SCHEMA_VERSION = 3
export const SYNTHETIC_MARKER = 'marker-plain-probe'

export const MIGRATIONS: Record<number, string> = {
  1: `
    CREATE TABLE schema_meta (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      schema_version INTEGER NOT NULL
    );
    CREATE TABLE workspaces (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL
    );
    CREATE TABLE probe_items (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL REFERENCES workspaces(id),
      label TEXT NOT NULL,
      UNIQUE (workspace_id, label)
    );
    INSERT INTO schema_meta (id, schema_version) VALUES (1, 1);
  `,
  2: `
    ALTER TABLE probe_items ADD COLUMN note TEXT;
    CREATE TABLE probe_notes (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL REFERENCES probe_items(id),
      body TEXT NOT NULL
    );
    UPDATE schema_meta SET schema_version = 2 WHERE id = 1;
  `,
  3: `
    ALTER TABLE probe_items ADD COLUMN extra_flag INTEGER NOT NULL DEFAULT 0;
    CREATE TABLE authority_records (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL REFERENCES workspaces(id),
      set_key TEXT NOT NULL,
      occurrence_key TEXT NOT NULL,
      member_key TEXT NOT NULL,
      slot_key TEXT NOT NULL,
      designated_current INTEGER NOT NULL CHECK (designated_current IN (0, 1))
    );
    CREATE TABLE membership_projection (
      workspace_id TEXT NOT NULL,
      set_key TEXT NOT NULL,
      member_key TEXT NOT NULL,
      slot_key TEXT NOT NULL,
      source_record_id TEXT NOT NULL REFERENCES authority_records(id),
      PRIMARY KEY (workspace_id, set_key, member_key, slot_key)
    );
    UPDATE schema_meta SET schema_version = 3 WHERE id = 1;
  `
}
