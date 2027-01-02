import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  fileContainsPlainMarker,
  openEncryptedDatabase,
  openWithoutKeyMustFail
} from '../src/data/driver'
import { DataLayerError } from '../src/data/errors'
import { initializeIfEmpty, migrateDatabase } from '../src/data/migrate'
import { SYNTHETIC_MARKER } from '../src/data/schema'
import { createTempRoot, createTestKey } from './helpers'

function createEncryptedFixture(): { path: string; key: Buffer } {
  const root = createTempRoot()
  const path = join(root, 'encrypted.db')
  const key = createTestKey()
  const db = openEncryptedDatabase({ path, key, createIfMissing: true })
  initializeIfEmpty(db)
  migrateDatabase(db)
  db.prepare('INSERT INTO workspaces (id, label) VALUES (?, ?)').run('ws-alpha', 'alpha')
  db.prepare('INSERT INTO probe_items (id, workspace_id, label) VALUES (?, ?, ?)').run(
    'item-1',
    'ws-alpha',
    SYNTHETIC_MARKER
  )
  db.close()
  return { path, key }
}

describe('encryption fail-closed', () => {
  it('opens with the correct key and returns the synthetic row', () => {
    const { path, key } = createEncryptedFixture()
    const db = openEncryptedDatabase({ path, key, createIfMissing: false })
    const row = db.prepare('SELECT label FROM probe_items WHERE id = ?').get('item-1') as { label: string }
    expect(row.label).toBe(SYNTHETIC_MARKER)
    db.close()
    expect(fileContainsPlainMarker(path, SYNTHETIC_MARKER)).toBe(false)
  })

  it('rejects a missing key without creating a plaintext database', () => {
    const root = createTempRoot()
    const path = join(root, 'missing-key.db')
    expect(() => openEncryptedDatabase({ path, key: null, createIfMissing: true })).toThrow(DataLayerError)
    expect(existsSync(path)).toBe(false)
  })

  it('rejects opening an existing encrypted database without a key', () => {
    const { path } = createEncryptedFixture()
    expect(() => openWithoutKeyMustFail(path)).not.toThrow()
    expect(() => openEncryptedDatabase({ path, key: null, createIfMissing: false })).toThrow(/KEY_MISSING|encryption key/)
  })

  it('rejects a wrong key and leaves the original database readable with the correct key', () => {
    const { path, key } = createEncryptedFixture()
    expect(() =>
      openEncryptedDatabase({ path, key: createTestKey(), createIfMissing: false })
    ).toThrow(DataLayerError)
    const db = openEncryptedDatabase({ path, key, createIfMissing: false })
    const row = db.prepare('SELECT label FROM probe_items WHERE id = ?').get('item-1') as { label: string }
    expect(row.label).toBe(SYNTHETIC_MARKER)
    db.close()
  })

  it('rejects a corrupted file and does not replace the original database', () => {
    const { path, key } = createEncryptedFixture()
    const corrupt = `${path}.corrupt`
    writeFileSync(corrupt, Buffer.from('not-a-database'))
    expect(() => openEncryptedDatabase({ path: corrupt, key, createIfMissing: false })).toThrow(DataLayerError)
    const db = openEncryptedDatabase({ path, key, createIfMissing: false })
    const count = db.prepare('SELECT count(*) AS n FROM probe_items').get() as { n: number }
    expect(count.n).toBe(1)
    db.close()
  })
})
