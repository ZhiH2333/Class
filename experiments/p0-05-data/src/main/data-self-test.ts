import { mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import Database from 'better-sqlite3-multiple-ciphers'
import { backupWorkspace, restoreWorkspace } from '../data/backup'
import { openEncryptedDatabase } from '../data/driver'
import { generateDatabaseKey, generateRecoverySecret, UnavailableKeyProtector } from '../data/keys'
import { migrateDatabase, readSchemaVersion } from '../data/migrate'
import { SYNTHETIC_MARKER } from '../data/schema'
import { loadSealedDatabaseKey } from '../data/sealed-store'
import { openProtectedWorkspace } from '../data/session'
import { insertProbeItem, listProbeLabels, openWorkspace } from '../data/workspace'
import type { KeyProtector } from '../data/keys'

export interface DataSelfTestResult {
  nativeModuleLoaded: boolean
  encryptedQueryOk: boolean
  missingKeyRejected: boolean
  wrongKeyRejected: boolean
  keystoreRoundTrip: boolean
  keystoreUnavailableFailClosed: boolean
  migrationOk: boolean
  backupRestoreOk: boolean
  workspaceIsolationOk: boolean
}

export async function runDataSelfTest(options: {
  runtimeDir: string
  protector: KeyProtector
}): Promise<DataSelfTestResult> {
  rmSync(options.runtimeDir, { recursive: true, force: true })
  mkdirSync(options.runtimeDir, { recursive: true })
  const nativeModuleLoaded = typeof Database === 'function'

  const alpha = await openProtectedWorkspace({
    root: options.runtimeDir,
    workspaceId: 'ws-alpha',
    protector: options.protector
  })
  insertProbeItem(alpha, { id: 'item-1', workspaceId: 'ws-alpha', label: SYNTHETIC_MARKER })
  const encryptedQueryOk = listProbeLabels(alpha).includes(SYNTHETIC_MARKER)
  const alphaKey = await loadSealedDatabaseKey(
    join(options.runtimeDir, 'ws-alpha', 'sealed-key.json'),
    options.protector
  )
  alpha.db.close()

  let missingKeyRejected = false
  try {
    openEncryptedDatabase({ path: alpha.dbPath, key: null, createIfMissing: false })
  } catch {
    missingKeyRejected = true
  }

  let wrongKeyRejected = false
  try {
    openEncryptedDatabase({
      path: alpha.dbPath,
      key: generateDatabaseKey(),
      createIfMissing: false
    })
  } catch {
    wrongKeyRejected = true
  }

  const reopened = await openProtectedWorkspace({
    root: options.runtimeDir,
    workspaceId: 'ws-alpha',
    protector: options.protector
  })
  const keystoreRoundTrip = listProbeLabels(reopened).includes(SYNTHETIC_MARKER)

  let keystoreUnavailableFailClosed = false
  try {
    await openProtectedWorkspace({
      root: join(options.runtimeDir, 'unavailable'),
      workspaceId: 'ws-closed',
      protector: new UnavailableKeyProtector()
    })
  } catch {
    keystoreUnavailableFailClosed = true
  }

  const migratePath = join(options.runtimeDir, 'migrate.db')
  const migrateDb = openEncryptedDatabase({
    path: migratePath,
    key: alphaKey,
    createIfMissing: true
  })
  migrateDatabase(migrateDb, { targetVersion: 1 })
  migrateDatabase(migrateDb, { targetVersion: 3 })
  const migrationOk = readSchemaVersion(migrateDb) === 3
  migrateDb.close()

  const backupDir = join(options.runtimeDir, 'backup')
  backupWorkspace({
    db: reopened.db,
    destinationDir: backupDir,
    workspaceId: 'ws-alpha',
    databaseKey: alphaKey,
    recoverySecret: generateRecoverySecret(),
    walHadUncheckpointedCommit: false
  })
  const restored = restoreWorkspace({
    backupDir,
    destinationDbPath: join(options.runtimeDir, 'restored', 'workspace.db'),
    databaseKey: alphaKey
  })
  const backupRestoreOk = restored.schemaVersion === 3 && restored.labels.includes(SYNTHETIC_MARKER)
  reopened.db.close()

  const beta = openWorkspace({
    root: options.runtimeDir,
    workspaceId: 'ws-beta',
    key: generateDatabaseKey()
  })
  insertProbeItem(beta, { id: 'item-b', workspaceId: 'ws-beta', label: 'beta-row' })
  const alphaAgain = await openProtectedWorkspace({
    root: options.runtimeDir,
    workspaceId: 'ws-alpha',
    protector: options.protector
  })
  const workspaceIsolationOk =
    listProbeLabels(alphaAgain).includes(SYNTHETIC_MARKER) &&
    listProbeLabels(beta).includes('beta-row') &&
    !listProbeLabels(alphaAgain).includes('beta-row')
  alphaAgain.db.close()
  beta.db.close()

  return {
    nativeModuleLoaded,
    encryptedQueryOk,
    missingKeyRejected,
    wrongKeyRejected,
    keystoreRoundTrip,
    keystoreUnavailableFailClosed,
    migrationOk,
    backupRestoreOk,
    workspaceIsolationOk
  }
}

export async function prepareRestartFixture(options: {
  runtimeDir: string
  protector: KeyProtector
}): Promise<void> {
  rmSync(join(options.runtimeDir, 'ws-restart'), { recursive: true, force: true })
  const handle = await openProtectedWorkspace({
    root: options.runtimeDir,
    workspaceId: 'ws-restart',
    protector: options.protector
  })
  insertProbeItem(handle, { id: 'item-r', workspaceId: 'ws-restart', label: 'restart-probe' })
  handle.db.close()
}

export async function resumeRestartFixture(options: {
  runtimeDir: string
  protector: KeyProtector
}): Promise<{ restartReadOk: boolean; restartQueryOk: boolean }> {
  const key = await loadSealedDatabaseKey(
    join(options.runtimeDir, 'ws-restart', 'sealed-key.json'),
    options.protector
  )
  const handle = await openProtectedWorkspace({
    root: options.runtimeDir,
    workspaceId: 'ws-restart',
    protector: options.protector
  })
  const restartQueryOk = listProbeLabels(handle).includes('restart-probe')
  handle.db.close()
  return { restartReadOk: key.length === 32, restartQueryOk }
}
