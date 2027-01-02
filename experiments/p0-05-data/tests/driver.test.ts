import { describe, expect, it } from 'vitest'
import { openEncryptedDatabase } from '../src/data/driver'
import { initializeIfEmpty, migrateDatabase, readSchemaVersion } from '../src/data/migrate'
import { createTempRoot, createTestKey } from './helpers'
import { join } from 'node:path'

describe('driver constraints and transactions', () => {
  it('opens a real encrypted file database and enforces constraints', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const db = openEncryptedDatabase({ path: join(root, 'probe.db'), key, createIfMissing: true })
    initializeIfEmpty(db)
    migrateDatabase(db)
    expect(readSchemaVersion(db)).toBe(3)

    db.prepare('INSERT INTO workspaces (id, label) VALUES (?, ?)').run('ws-alpha', 'alpha')
    db.prepare('INSERT INTO probe_items (id, workspace_id, label) VALUES (?, ?, ?)').run(
      'item-1',
      'ws-alpha',
      'marker-plain-probe'
    )

    expect(() =>
      db.prepare('INSERT INTO probe_items (id, workspace_id, label) VALUES (?, ?, ?)').run(
        'item-2',
        'ws-missing',
        'orphan'
      )
    ).toThrow()

    expect(() =>
      db.prepare('INSERT INTO probe_items (id, workspace_id, label) VALUES (?, ?, ?)').run(
        'item-3',
        'ws-alpha',
        'marker-plain-probe'
      )
    ).toThrow()

    db.close()
  })

  it('commits and rolls back transactions on a file database', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const path = join(root, 'tx.db')
    const db = openEncryptedDatabase({ path, key, createIfMissing: true })
    initializeIfEmpty(db)
    migrateDatabase(db)
    db.prepare('INSERT INTO workspaces (id, label) VALUES (?, ?)').run('ws-alpha', 'alpha')

    db.transaction(() => {
      db.prepare('INSERT INTO probe_items (id, workspace_id, label) VALUES (?, ?, ?)').run(
        'item-commit',
        'ws-alpha',
        'committed'
      )
    })()

    expect(() =>
      db.transaction(() => {
        db.prepare('INSERT INTO probe_items (id, workspace_id, label) VALUES (?, ?, ?)').run(
          'item-rollback',
          'ws-alpha',
          'rolled-back'
        )
        throw new Error('injected rollback')
      })()
    ).toThrow('injected rollback')

    const labels = (
      db.prepare('SELECT label FROM probe_items ORDER BY label').all() as Array<{ label: string }>
    ).map((row) => row.label)
    expect(labels).toEqual(['committed'])
    db.close()

    const reopened = openEncryptedDatabase({ path, key, createIfMissing: false })
    const after = (
      reopened.prepare('SELECT label FROM probe_items ORDER BY label').all() as Array<{ label: string }>
    ).map((row) => row.label)
    expect(after).toEqual(['committed'])
    reopened.close()
  })
})
