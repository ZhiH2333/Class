import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { openEncryptedDatabase } from '../src/data/driver'
import { DataLayerError } from '../src/data/errors'
import {
  assertWritable,
  initializeIfEmpty,
  migrateDatabase,
  readSchemaVersion
} from '../src/data/migrate'
import { blockWrites } from '../src/data/write-guard'
import { insertProbeItem, openWorkspace, type WorkspaceHandle } from '../src/data/workspace'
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

  it('rolls back an injected mid-migration failure and blocks writes', () => {
    const path = join(createTempRoot(), 'fail.db')
    const key = createTestKey()
    seedV1(path, key)
    const db = openEncryptedDatabase({ path, key, createIfMissing: false })
    migrateDatabase(db, { targetVersion: 2 })
    expect(() => migrateDatabase(db, { targetVersion: 3, injectFailureAt: 3 })).toThrow(DataLayerError)
    expect(readSchemaVersion(db)).toBe(2)
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'authority_records'")
      .get()
    expect(tables).toBeUndefined()
    blockWrites(db)
    const handle: WorkspaceHandle = { workspaceId: 'ws-alpha', dbPath: path, db }
    expect(() =>
      insertProbeItem(handle, { id: 'item-2', workspaceId: 'ws-alpha', label: 'blocked' })
    ).toThrow(/WRITES_BLOCKED|writes are blocked/)
    db.close()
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

  it('recovers after a crash during migration and then retries', async () => {
    const path = join(createTempRoot(), 'crash.db')
    const key = createTestKey()
    seedV1(path, key)
    const db = openEncryptedDatabase({ path, key, createIfMissing: false })
    migrateDatabase(db, { targetVersion: 2 })
    db.close()

    const worker = fileURLToPath(new URL('../src/data/crash-worker.ts', import.meta.url))
    const child = spawn(process.execPath, ['--experimental-strip-types', worker], {
      env: { ...process.env, P0_05_CRASH_DB: path },
      stdio: ['pipe', 'ignore', 'pipe']
    })
    child.stdin?.end(key)
    const exit = await new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve) => {
      child.on('exit', (code, signal) => resolve({ code, signal }))
    })
    expect(exit.signal === 'SIGKILL' || exit.code !== 0).toBe(true)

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
