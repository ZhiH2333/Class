import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { restoreWorkspace } from '../src/data/backup'
import { openEncryptedDatabase } from '../src/data/driver'
import { DataLayerError } from '../src/data/errors'
import {
  assertWritable,
  initializeIfEmpty,
  migrateDatabase,
  readSchemaVersion
} from '../src/data/migrate'
import { insertProbeItem, listProbeLabels, openWorkspace, readWorkspaceVersion } from '../src/data/workspace'
import { isDurableWriteBlocked } from '../src/data/write-guard'
import { createTempRoot, createTestKey } from './helpers'

function seedV1(path: string, key: Buffer): void {
  const db = openEncryptedDatabase({ path, key, createIfMissing: true })
  initializeIfEmpty(db)
  db.prepare('INSERT INTO workspaces (id, label) VALUES (?, ?)').run('ws-alpha', 'alpha')
  db.prepare('INSERT INTO probe_items (id, workspace_id, label) VALUES (?, ?, ?)').run(
    'item-1',
    'ws-alpha',
    'v1-row'
  )
  db.close()
}

async function compileCrashWorker(outDir: string): Promise<string> {
  const { build } = await import('vite')
  mkdirSync(outDir, { recursive: true })
  await build({
    configFile: false,
    logLevel: 'error',
    build: {
      ssr: true,
      target: 'node20',
      outDir,
      emptyOutDir: false,
      minify: false,
      lib: {
        entry: fileURLToPath(new URL('../src/data/crash-worker.ts', import.meta.url)),
        formats: ['es'],
        fileName: () => 'crash-worker.mjs'
      },
      rollupOptions: {
        external: ['better-sqlite3-multiple-ciphers', 'kysely', /^node:/]
      }
    }
  })
  const mjs = join(outDir, 'crash-worker.mjs')
  const js = join(outDir, 'crash-worker.js')
  if (existsSync(mjs)) return mjs
  if (existsSync(js)) return js
  throw new Error('crash worker compile did not produce an executable module')
}

function crashCountedAsSuccess(options: {
  markerPath: string
  exit: { code: number | null; signal: NodeJS.Signals | null }
}): boolean {
  if (!existsSync(options.markerPath)) return false
  const evidence = JSON.parse(readFileSync(options.markerPath, 'utf8')) as {
    event?: string
    table?: string
  }
  if (evidence.event !== 'partial-migration' || evidence.table !== 'crash_partial') return false
  return options.exit.signal === 'SIGKILL' || (options.exit.code !== 0 && options.exit.code !== null)
}

describe('schema migrations', () => {
  it('upgrades stepwise from v1 to v2 to v3', () => {
    const path = join(createTempRoot(), 'step.db')
    const key = createTestKey()
    seedV1(path, key)
    const db = openEncryptedDatabase({ path, key, createIfMissing: false })
    expect(readSchemaVersion(db)).toBe(1)
    expect(migrateDatabase(db, { targetVersion: 2 })).toBe(2)
    expect(migrateDatabase(db, { targetVersion: 3 })).toBe(3)
    const row = db.prepare('SELECT label, extra_flag AS extraFlag FROM probe_items WHERE id = ?').get('item-1') as {
      label: string
      extraFlag: number
    }
    expect(row).toEqual({ label: 'v1-row', extraFlag: 0 })
    db.close()
  })

  it('upgrades across versions from v1 directly to v3', () => {
    const path = join(createTempRoot(), 'cross.db')
    const key = createTestKey()
    seedV1(path, key)
    const db = openEncryptedDatabase({ path, key, createIfMissing: false })
    expect(migrateDatabase(db, { targetVersion: 3 })).toBe(3)
    expect(readSchemaVersion(db)).toBe(3)
    db.close()
  })

  it('backs up, verifies, then upgrades through the actual workspace entry', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const seeded = openWorkspace({ root, workspaceId: 'ws-alpha', key, supportedVersion: 1 })
    insertProbeItem(seeded, { id: 'item-1', workspaceId: 'ws-alpha', label: 'keep-row' })
    expect(readWorkspaceVersion(seeded)).toBe(1)
    seeded.db.close()

    const upgraded = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    expect(readWorkspaceVersion(upgraded)).toBe(3)
    expect(listProbeLabels(upgraded)).toEqual(['keep-row'])
    const backupRoot = join(root, 'ws-alpha', 'upgrade-backups')
    expect(existsSync(backupRoot)).toBe(true)
    expect(readdirSync(backupRoot).length).toBeGreaterThan(0)
    upgraded.db.close()
  })

  it('does not start migration when the pre-upgrade backup fails', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const seeded = openWorkspace({ root, workspaceId: 'ws-alpha', key, supportedVersion: 2 })
    insertProbeItem(seeded, { id: 'item-1', workspaceId: 'ws-alpha', label: 'pre-backup-row' })
    seeded.db.close()

    expect(() =>
      openWorkspace({ root, workspaceId: 'ws-alpha', key, injectBackupFailure: true })
    ).toThrow(/BACKUP_FAILED|backup failed/)

    const db = openEncryptedDatabase({
      path: join(root, 'ws-alpha', 'workspace.db'),
      key,
      createIfMissing: false
    })
    expect(readSchemaVersion(db)).toBe(2)
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'authority_records'")
      .get()
    expect(tables).toBeUndefined()
    expect(isDurableWriteBlocked(join(root, 'ws-alpha', 'workspace.db'))).toBe(true)
    const handle = {
      workspaceId: 'ws-alpha',
      dbPath: join(root, 'ws-alpha', 'workspace.db'),
      db,
      key
    }
    expect(() =>
      insertProbeItem(handle, { id: 'item-2', workspaceId: 'ws-alpha', label: 'blocked' })
    ).toThrow(/WRITES_BLOCKED|writes are blocked/)
    db.close()

    const retried = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    expect(readWorkspaceVersion(retried)).toBe(3)
    expect(listProbeLabels(retried)).toEqual(['pre-backup-row'])
    retried.db.close()
  })

  it('does not migrate when the upgrade backup path cannot be created', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const seeded = openWorkspace({ root, workspaceId: 'ws-alpha', key, supportedVersion: 2 })
    insertProbeItem(seeded, { id: 'item-1', workspaceId: 'ws-alpha', label: 'fs-backup-row' })
    seeded.db.close()

    const backupRoot = join(root, 'ws-alpha', 'upgrade-backups')
    rmSync(backupRoot, { recursive: true, force: true })
    writeFileSync(backupRoot, 'not-a-directory')

    expect(() => openWorkspace({ root, workspaceId: 'ws-alpha', key })).toThrow()
    const db = openEncryptedDatabase({
      path: join(root, 'ws-alpha', 'workspace.db'),
      key,
      createIfMissing: false
    })
    expect(readSchemaVersion(db)).toBe(2)
    expect(isDurableWriteBlocked(join(root, 'ws-alpha', 'workspace.db'))).toBe(true)
    db.close()
  })

  it('blocks writes through the actual entry after a failed upgrade and then retries', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const seeded = openWorkspace({ root, workspaceId: 'ws-alpha', key, supportedVersion: 2 })
    insertProbeItem(seeded, { id: 'item-1', workspaceId: 'ws-alpha', label: 'keep-row' })
    expect(readWorkspaceVersion(seeded)).toBe(2)
    seeded.db.close()

    expect(() =>
      openWorkspace({ root, workspaceId: 'ws-alpha', key, injectFailureAt: 3 })
    ).toThrow(DataLayerError)

    const dbPath = join(root, 'ws-alpha', 'workspace.db')
    const db = openEncryptedDatabase({ path: dbPath, key, createIfMissing: false })
    expect(readSchemaVersion(db)).toBe(2)
    const labels = (
      db.prepare('SELECT label FROM probe_items ORDER BY label').all() as Array<{ label: string }>
    ).map((row) => row.label)
    expect(labels).toEqual(['keep-row'])
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'authority_records'")
      .get()
    expect(tables).toBeUndefined()
    expect(isDurableWriteBlocked(dbPath)).toBe(true)
    const handle = { workspaceId: 'ws-alpha', dbPath, db, key }
    expect(() =>
      insertProbeItem(handle, { id: 'item-2', workspaceId: 'ws-alpha', label: 'blocked' })
    ).toThrow(/WRITES_BLOCKED|writes are blocked/)

    const backupRoot = join(root, 'ws-alpha', 'upgrade-backups')
    const backups = readdirSync(backupRoot)
    expect(backups.length).toBeGreaterThan(0)
    const backupDir = join(backupRoot, backups[backups.length - 1])
    const restoredPath = join(root, 'restored-after-fail', 'workspace.db')
    const restored = restoreWorkspace({
      backupDir,
      destinationDbPath: restoredPath,
      databaseKey: key
    })
    expect(restored.schemaVersion).toBe(2)
    expect(restored.labels).toEqual(['keep-row'])
    db.close()

    const retried = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    expect(readWorkspaceVersion(retried)).toBe(3)
    insertProbeItem(retried, { id: 'item-3', workspaceId: 'ws-alpha', label: 'after-retry' })
    expect(listProbeLabels(retried)).toEqual(['after-retry', 'keep-row'])
    retried.db.close()
  })

  it('refuses writes from an older client against a newer schema', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const handle = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    handle.db.close()
    expect(() => openWorkspace({ root, workspaceId: 'ws-alpha', key, supportedVersion: 2 })).toThrow(
      DataLayerError
    )
    const db = openEncryptedDatabase({
      path: join(root, 'ws-alpha', 'workspace.db'),
      key,
      createIfMissing: false
    })
    expect(readSchemaVersion(db)).toBe(3)
    expect(() => assertWritable(db, 2)).toThrow(DataLayerError)
    db.close()
  })

  it('stops an older client from migrating beyond its supported version', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const seeded = openWorkspace({ root, workspaceId: 'ws-alpha', key, supportedVersion: 1 })
    expect(readWorkspaceVersion(seeded)).toBe(1)
    seeded.db.close()

    const older = openWorkspace({ root, workspaceId: 'ws-alpha', key, supportedVersion: 2 })
    expect(readWorkspaceVersion(older)).toBe(2)
    const tables = older.db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'authority_records'")
      .get()
    expect(tables).toBeUndefined()
    older.db.close()

    const db = openEncryptedDatabase({
      path: join(root, 'direct.db'),
      key,
      createIfMissing: true
    })
    initializeIfEmpty(db)
    expect(() => migrateDatabase(db, { targetVersion: 3, supportedVersion: 2 })).toThrow(
      DataLayerError
    )
    expect(readSchemaVersion(db)).toBe(1)
    db.close()
  })

  it('retries a failed migration after the injected fault is removed', () => {
    const path = join(createTempRoot(), 'retry.db')
    const key = createTestKey()
    seedV1(path, key)
    const db = openEncryptedDatabase({ path, key, createIfMissing: false })
    expect(() => migrateDatabase(db, { targetVersion: 3, injectFailureAt: 2 })).toThrow(DataLayerError)
    expect(readSchemaVersion(db)).toBe(1)
    expect(migrateDatabase(db, { targetVersion: 3 })).toBe(3)
    db.close()
  })

  it('does not treat worker startup or module-load failure as crash recovery', async () => {
    const path = join(createTempRoot(), 'crash-load.db')
    const key = createTestKey()
    seedV1(path, key)
    const markerPath = `${path}.crash-evidence.json`
    const worker = fileURLToPath(new URL('../src/data/crash-worker.ts', import.meta.url))
    const child = spawn(process.execPath, ['--experimental-strip-types', worker], {
      env: { ...process.env, P0_05_CRASH_DB: path, P0_05_CRASH_MARKER: markerPath },
      stdio: ['pipe', 'ignore', 'pipe']
    })
    child.stdin?.end(key)
    const exit = await new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve) => {
      child.on('exit', (code, signal) => resolve({ code, signal }))
    })
    expect(crashCountedAsSuccess({ markerPath, exit })).toBe(false)
    const reopened = openEncryptedDatabase({ path, key, createIfMissing: false })
    expect(readSchemaVersion(reopened)).toBe(1)
    reopened.close()
  })

  it('recovers after a crash during migration and then retries', async () => {
    const root = createTempRoot()
    const path = join(root, 'crash.db')
    const key = createTestKey()
    seedV1(path, key)
    const db = openEncryptedDatabase({ path, key, createIfMissing: false })
    migrateDatabase(db, { targetVersion: 2 })
    db.close()

    const worker = await compileCrashWorker(join(root, 'crash-worker-build'))
    const markerPath = `${path}.crash-evidence.json`
    const child = spawn(process.execPath, [worker], {
      env: { ...process.env, P0_05_CRASH_DB: path, P0_05_CRASH_MARKER: markerPath },
      stdio: ['pipe', 'pipe', 'pipe']
    })
    let stderr = ''
    child.stderr?.on('data', (chunk) => {
      stderr += String(chunk)
    })
    child.stdin?.end(key)
    const exit = await new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve) => {
      child.on('exit', (code, signal) => resolve({ code, signal }))
    })
    expect(crashCountedAsSuccess({ markerPath, exit }), stderr).toBe(true)

    const reopened = openEncryptedDatabase({ path, key, createIfMissing: false })
    expect(readSchemaVersion(reopened)).toBe(2)
    const crashTable = reopened
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'crash_partial'")
      .get()
    expect(crashTable).toBeUndefined()
    expect(migrateDatabase(reopened, { targetVersion: 3 })).toBe(3)
    reopened.close()
    expect(existsSync(path)).toBe(true)
  })
})
