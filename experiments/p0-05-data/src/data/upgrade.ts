import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { backupWorkspace, restoreWorkspace, verifyBackup } from './backup'
import type { ExperimentDatabase } from './driver'
import { DataLayerError } from './errors'
import { generateRecoverySecret } from './keys'
import { migrateDatabase, readSchemaVersion } from './migrate'
import { CURRENT_SCHEMA_VERSION } from './schema'
import { blockWrites, unblockWrites } from './write-guard'

export interface UpgradeOptions {
  db: ExperimentDatabase
  dbPath: string
  workspaceId: string
  databaseKey: Buffer
  supportedVersion?: number
  recoverySecret?: Buffer
  backupRoot?: string
  injectBackupFailure?: boolean
  injectBackupVerifyFailure?: boolean
  injectFailureAt?: number
}

export interface UpgradeResult {
  schemaVersion: number
  backupDir: string | null
}

function defaultBackupRoot(dbPath: string): string {
  return join(dirname(dbPath), 'upgrade-backups')
}

export function latestUpgradeBackupDir(backupRoot: string): string | null {
  if (!existsSync(backupRoot)) return null
  const entries = readdirSync(backupRoot).sort()
  if (entries.length === 0) return null
  return join(backupRoot, entries[entries.length - 1])
}

export function upgradeWorkspace(options: UpgradeOptions): UpgradeResult {
  const supportedVersion = options.supportedVersion ?? CURRENT_SCHEMA_VERSION
  const current = readSchemaVersion(options.db)
  const backupRoot = options.backupRoot ?? defaultBackupRoot(options.dbPath)

  if (current > supportedVersion) {
    throw new DataLayerError('INCOMPATIBLE_SCHEMA', 'database schema is newer than this client')
  }

  if (current === supportedVersion) {
    unblockWrites(options.db)
    return { schemaVersion: current, backupDir: latestUpgradeBackupDir(backupRoot) }
  }

  const backupDir = join(backupRoot, `${current}-to-${supportedVersion}-${Date.now()}`)

  try {
    if (options.injectBackupFailure) {
      throw new DataLayerError('BACKUP_FAILED', 'pre-upgrade backup failed; migration was not started')
    }
    mkdirSync(backupRoot, { recursive: true })
    backupWorkspace({
      db: options.db,
      destinationDir: backupDir,
      workspaceId: options.workspaceId,
      databaseKey: options.databaseKey,
      recoverySecret: options.recoverySecret ?? generateRecoverySecret(),
      walHadUncheckpointedCommit: true
    })
    if (options.injectBackupVerifyFailure) {
      throw new DataLayerError('BACKUP_VERIFY_FAILED', 'injected backup verification failure')
    }
    verifyBackup({
      backupDir,
      databaseKey: options.databaseKey,
      expectedVersion: current
    })
  } catch (error) {
    blockWrites(options.db)
    throw error instanceof DataLayerError
      ? error
      : new DataLayerError('BACKUP_FAILED', 'pre-upgrade backup failed; migration was not started')
  }

  try {
    const schemaVersion = migrateDatabase(options.db, {
      targetVersion: supportedVersion,
      supportedVersion,
      injectFailureAt: options.injectFailureAt
    })
    unblockWrites(options.db)
    return { schemaVersion, backupDir }
  } catch (error) {
    blockWrites(options.db)
    throw error
  }
}

export function restoreUpgradeBackup(options: {
  backupDir: string
  destinationDbPath: string
  databaseKey: Buffer
}): { schemaVersion: number; labels: string[] } {
  return restoreWorkspace({
    backupDir: options.backupDir,
    destinationDbPath: options.destinationDbPath,
    databaseKey: options.databaseKey
  })
}
