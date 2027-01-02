import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { openEncryptedDatabase, type ExperimentDatabase } from './driver'
import { DataLayerError } from './errors'
import { initializeIfEmpty, migrateDatabase, assertWritable, readSchemaVersion } from './migrate'
import { CURRENT_SCHEMA_VERSION } from './schema'
import { assertWritesAllowed } from './write-guard'

export interface WorkspaceHandle {
  workspaceId: string
  dbPath: string
  db: ExperimentDatabase
}

export function workspaceDbPath(root: string, workspaceId: string): string {
  return join(root, workspaceId, 'workspace.db')
}

export function openWorkspace(options: {
  root: string
  workspaceId: string
  key: Buffer
  supportedVersion?: number
}): WorkspaceHandle {
  mkdirSync(join(options.root, options.workspaceId), { recursive: true })
  const dbPath = workspaceDbPath(options.root, options.workspaceId)
  const db = openEncryptedDatabase({
    path: dbPath,
    key: options.key,
    createIfMissing: true
  })
  try {
    initializeIfEmpty(db)
    migrateDatabase(db, {
      targetVersion: CURRENT_SCHEMA_VERSION,
      supportedVersion: options.supportedVersion ?? CURRENT_SCHEMA_VERSION
    })
    assertWritable(db, options.supportedVersion ?? CURRENT_SCHEMA_VERSION)
  } catch (error) {
    db.close()
    throw error
  }
  db.prepare(
    'INSERT INTO workspaces (id, label) VALUES (?, ?) ON CONFLICT(id) DO NOTHING'
  ).run(options.workspaceId, options.workspaceId)
  return { workspaceId: options.workspaceId, dbPath, db }
}

export function insertProbeItem(
  handle: WorkspaceHandle,
  item: { id: string; workspaceId: string; label: string }
): void {
  if (item.workspaceId !== handle.workspaceId) {
    throw new DataLayerError('WORKSPACE_SCOPE', 'refused to write into a different workspace')
  }
  assertWritable(handle.db)
  assertWritesAllowed(handle.db)
  handle.db
    .prepare('INSERT INTO probe_items (id, workspace_id, label) VALUES (?, ?, ?)')
    .run(item.id, item.workspaceId, item.label)
}

export function listProbeLabels(handle: WorkspaceHandle): string[] {
  return (
    handle.db
      .prepare('SELECT label FROM probe_items WHERE workspace_id = ? ORDER BY label')
      .all(handle.workspaceId) as Array<{ label: string }>
  ).map((row) => row.label)
}

export function readWorkspaceVersion(handle: WorkspaceHandle): number {
  return readSchemaVersion(handle.db)
}
