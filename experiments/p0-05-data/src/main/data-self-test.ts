import { existsSync, readFileSync, rmSync, unlinkSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import Database from 'better-sqlite3-multiple-ciphers'
import { backupWorkspace, restoreWorkspace } from '../data/backup'
import { openEncryptedDatabase } from '../data/driver'
import { generateDatabaseKey, generateRecoverySecret, UnavailableKeyProtector } from '../data/keys'
import { migrateDatabase, readSchemaVersion } from '../data/migrate'
import { resetExperimentRuntimeDir } from '../data/runtime-safety'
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
  osKeystoreRoundTrip: boolean
  simulatedKeystoreUnavailableFailClosed: boolean
  existingDatabaseMissingKeyFailClosed: boolean
  migrationOk: boolean
  backupRestoreOk: boolean
  workspaceIsolationOk: boolean
}

export function experimentRootFromRuntime(runtimeDir: string): string {
  let current = resolve(runtimeDir)
  while (true) {
    if (basename(current) === 'p0-05-data' && basename(dirname(current)) === 'experiments') {
      return current
    }
    const parent = dirname(current)
    if (parent === current) {
      throw new Error('unable to resolve P0-05 experiment root from runtime directory')
    }
    current = parent
  }
}

export async function runDataSelfTest(options: {
  runtimeDir: string
  protector: KeyProtector
}): Promise<DataSelfTestResult> {
  resetExperimentRuntimeDir(options.runtimeDir, experimentRootFromRuntime(options.runtimeDir))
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
  const osKeystoreRoundTrip = listProbeLabels(reopened).includes(SYNTHETIC_MARKER)
  reopened.db.close()

  let simulatedKeystoreUnavailableFailClosed = false
  try {
    await openProtectedWorkspace({
      root: join(options.runtimeDir, 'unavailable'),
      workspaceId: 'ws-closed',
      protector: new UnavailableKeyProtector()
    })
  } catch {
    simulatedKeystoreUnavailableFailClosed = true
  }

  let existingDatabaseMissingKeyFailClosed = false
  const sealedPath = join(options.runtimeDir, 'ws-alpha', 'sealed-key.json')
  const beforeDb = readFileSync(alpha.dbPath)
  unlinkSync(sealedPath)
  try {
    await openProtectedWorkspace({
      root: options.runtimeDir,
      workspaceId: 'ws-alpha',
      protector: options.protector
    })
  } catch {
    existingDatabaseMissingKeyFailClosed =
      !existsSync(sealedPath) && readFileSync(alpha.dbPath).equals(beforeDb)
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

  const backupSource = openEncryptedDatabase({
    path: alpha.dbPath,
    key: alphaKey,
    createIfMissing: false
  })
  const backupDir = join(options.runtimeDir, 'backup')
  backupWorkspace({
    db: backupSource,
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
  backupSource.close()

  const beta = openWorkspace({
    root: options.runtimeDir,
    workspaceId: 'ws-beta',
    key: generateDatabaseKey()
  })
  insertProbeItem(beta, { id: 'item-b', workspaceId: 'ws-beta', label: 'beta-row' })
  const alphaAgain = openWorkspace({
    root: options.runtimeDir,
    workspaceId: 'ws-alpha',
    key: alphaKey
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
    osKeystoreRoundTrip,
    simulatedKeystoreUnavailableFailClosed,
    existingDatabaseMissingKeyFailClosed,
    migrationOk,
    backupRestoreOk,
    workspaceIsolationOk
  }
}

export async function prepareRestartFixture(options: {
  runtimeDir: string
  protector: KeyProtector
}): Promise<void> {
  resetExperimentRuntimeDir(options.runtimeDir, experimentRootFromRuntime(options.runtimeDir))
  const restartWorkspace = join(options.runtimeDir, 'ws-restart')
  rmSync(restartWorkspace, { recursive: true, force: true })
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
