import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { ExperimentDatabase } from './driver'
import { fileContainsPlainMarker, openEncryptedDatabase } from './driver'
import { DataLayerError } from './errors'
import { unwrapDatabaseKey, wrapDatabaseKey, type WrappedKey } from './keys'
import { readSchemaVersion } from './migrate'
import { SYNTHETIC_MARKER } from './schema'
import { sqlStringLiteral } from './sql-path'

export interface BackupManifest {
  workspaceId: string
  schemaVersion: number
  encrypted: true
  method: 'vacuum-into'
  walHadUncheckpointedCommit: boolean
}

export function backupWorkspace(options: {
  db: ExperimentDatabase
  destinationDir: string
  workspaceId: string
  databaseKey: Buffer
  recoverySecret: Buffer
  walHadUncheckpointedCommit: boolean
}): BackupManifest {
  mkdirSync(options.destinationDir, { recursive: true })
  const dbPath = join(options.destinationDir, 'workspace.db')
  if (existsSync(dbPath)) {
    throw new DataLayerError('BACKUP_EXISTS', 'refusing to overwrite an existing backup database')
  }

  options.db.exec(`VACUUM INTO ${sqlStringLiteral(dbPath)}`)

  const manifest: BackupManifest = {
    workspaceId: options.workspaceId,
    schemaVersion: readSchemaVersion(options.db),
    encrypted: true,
    method: 'vacuum-into',
    walHadUncheckpointedCommit: options.walHadUncheckpointedCommit
  }
  writeFileSync(join(options.destinationDir, 'manifest.json'), JSON.stringify(manifest, null, 2))
  writeFileSync(
    join(options.destinationDir, 'wrapped-key.json'),
    JSON.stringify(wrapDatabaseKey(options.databaseKey, options.recoverySecret), null, 2)
  )
  if (fileContainsPlainMarker(dbPath, SYNTHETIC_MARKER)) {
    throw new DataLayerError('BACKUP_PLAINTEXT', 'backup file contained a synthetic plaintext marker')
  }
  verifyBackup({
    backupDir: options.destinationDir,
    databaseKey: options.databaseKey,
    expectedVersion: manifest.schemaVersion
  })
  return manifest
}

export function verifyBackup(options: {
  backupDir: string
  databaseKey: Buffer
  expectedVersion: number
}): BackupManifest {
  const manifestPath = join(options.backupDir, 'manifest.json')
  const dbPath = join(options.backupDir, 'workspace.db')
  if (!existsSync(manifestPath) || !existsSync(dbPath)) {
    throw new DataLayerError('BACKUP_VERIFY_FAILED', 'backup files are missing')
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as BackupManifest
  if (manifest.schemaVersion !== options.expectedVersion) {
    throw new DataLayerError('BACKUP_VERIFY_FAILED', 'backup schema version does not match the source')
  }
  if (fileContainsPlainMarker(dbPath, SYNTHETIC_MARKER)) {
    throw new DataLayerError('BACKUP_PLAINTEXT', 'backup file contained a synthetic plaintext marker')
  }
  const opened = openEncryptedDatabase({
    path: dbPath,
    key: options.databaseKey,
    createIfMissing: false
  })
  try {
    const version = readSchemaVersion(opened)
    if (version !== options.expectedVersion) {
      throw new DataLayerError('BACKUP_VERIFY_FAILED', 'backup database version does not match the source')
    }
  } finally {
    opened.close()
  }
  return manifest
}

export function restoreWorkspace(options: {
  backupDir: string
  destinationDbPath: string
  databaseKey?: Buffer
  recoverySecret?: Buffer
}): { schemaVersion: number; labels: string[] } {
  const backupDb = join(options.backupDir, 'workspace.db')
  if (!existsSync(backupDb)) {
    throw new DataLayerError('BACKUP_MISSING', 'backup database is missing')
  }

  let key = options.databaseKey
  if (!key) {
    if (!options.recoverySecret) {
      throw new DataLayerError('KEY_MISSING', 'restore requires a database key or recovery secret')
    }
    const wrapped = JSON.parse(readFileSync(join(options.backupDir, 'wrapped-key.json'), 'utf8')) as WrappedKey
    key = unwrapDatabaseKey(wrapped, options.recoverySecret)
  }

  mkdirSync(dirname(options.destinationDbPath), { recursive: true })
  const staging = `${options.destinationDbPath}.restore-staging`
  if (existsSync(staging)) rmSync(staging)
  copyFileSync(backupDb, staging)

  try {
    const db = openEncryptedDatabase({ path: staging, key, createIfMissing: false })
    const schemaVersion = readSchemaVersion(db)
    const labels = (
      db.prepare('SELECT label FROM probe_items ORDER BY label').all() as Array<{ label: string }>
    ).map((row) => row.label)
    db.close()
    if (existsSync(options.destinationDbPath)) {
      throw new DataLayerError('RESTORE_DEST_EXISTS', 'refusing to overwrite an existing destination database')
    }
    copyFileSync(staging, options.destinationDbPath)
    rmSync(staging, { force: true })
    return { schemaVersion, labels }
  } catch (error) {
    rmSync(staging, { force: true })
    throw error instanceof DataLayerError
      ? error
      : new DataLayerError('RESTORE_FAILED', 'restore failed without replacing any existing database')
  }
}
