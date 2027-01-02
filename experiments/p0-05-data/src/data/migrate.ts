import { writeFileSync } from 'node:fs'
import type { ExperimentDatabase } from './driver'
import { DataLayerError } from './errors'
import { CURRENT_SCHEMA_VERSION, MIGRATIONS } from './schema'

export interface MigrateOptions {
  targetVersion?: number
  supportedVersion?: number
  injectFailureAt?: number
  crashAfterPartial?: boolean
}

export function readSchemaVersion(db: ExperimentDatabase): number {
  const row = db.prepare('SELECT schema_version AS version FROM schema_meta WHERE id = 1').get() as
    | { version: number }
    | undefined
  if (!row) {
    throw new DataLayerError('SCHEMA_META_MISSING', 'schema metadata is missing')
  }
  return row.version
}

export function assertWritable(db: ExperimentDatabase, supportedVersion = CURRENT_SCHEMA_VERSION): void {
  const version = readSchemaVersion(db)
  if (version > supportedVersion) {
    throw new DataLayerError(
      'INCOMPATIBLE_SCHEMA',
      'older client refused to write a newer schema'
    )
  }
}

export function migrateDatabase(db: ExperimentDatabase, options: MigrateOptions = {}): number {
  const targetVersion = options.targetVersion ?? CURRENT_SCHEMA_VERSION
  const supportedVersion = options.supportedVersion ?? CURRENT_SCHEMA_VERSION
  let current = 0

  try {
    current = readSchemaVersion(db)
  } catch (error) {
    if (!(error instanceof DataLayerError) || error.code !== 'SCHEMA_META_MISSING') {
      const hasMeta = db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'schema_meta'")
        .get()
      if (hasMeta) throw error
    }
  }

  if (current > supportedVersion) {
    throw new DataLayerError('INCOMPATIBLE_SCHEMA', 'database schema is newer than this client')
  }
  if (targetVersion > supportedVersion) {
    throw new DataLayerError(
      'INCOMPATIBLE_SCHEMA',
      'refused to run migrations beyond this client supported version'
    )
  }

  for (let version = current + 1; version <= targetVersion; version += 1) {
    const sql = MIGRATIONS[version]
    if (!sql) {
      throw new DataLayerError('MIGRATION_MISSING', `missing migration ${version}`)
    }
    const apply = db.transaction(() => {
      db.exec(sql)
      if (options.injectFailureAt === version) {
        throw new DataLayerError('MIGRATION_INJECTED_FAILURE', `injected failure at version ${version}`)
      }
      if (options.crashAfterPartial && version === targetVersion) {
        db.exec('CREATE TABLE crash_partial (id INTEGER PRIMARY KEY)')
        const marker = process.env.P0_05_CRASH_MARKER
        if (marker) {
          writeFileSync(
            marker,
            JSON.stringify({
              event: 'partial-migration',
              table: 'crash_partial',
              pid: process.pid,
              targetVersion
            })
          )
        }
        process.kill(process.pid, 'SIGKILL')
      }
    })
    try {
      apply()
    } catch (error) {
      const after = (() => {
        try {
          return readSchemaVersion(db)
        } catch {
          return current
        }
      })()
      if (after !== current) {
        throw new DataLayerError('MIGRATION_VERSION_DRIFT', 'schema version changed after failed migration')
      }
      throw error
    }
    current = version
  }

  return current
}

export function initializeIfEmpty(db: ExperimentDatabase): void {
  const hasMeta = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'schema_meta'")
    .get()
  if (!hasMeta) {
    migrateDatabase(db, { targetVersion: 1 })
  }
}
