import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it } from 'vitest'
import { SYNTHETIC_MARKER } from '../src/data/schema'
import { createTempRoot } from './helpers'

describe('node:sqlite unencrypted control', () => {
  it('stores the synthetic marker in plaintext and ignores encryption pragmas', () => {
    const path = join(createTempRoot(), 'plain.db')
    const db = new DatabaseSync(path)
    db.exec('PRAGMA key = "unused"')
    db.exec('CREATE TABLE probe_items (label TEXT)')
    db.prepare('INSERT INTO probe_items (label) VALUES (?)').run(SYNTHETIC_MARKER)
    db.close()

    expect(readFileSync(path).includes(Buffer.from(SYNTHETIC_MARKER))).toBe(true)
    const reopened = new DatabaseSync(path)
    const row = reopened.prepare('SELECT label FROM probe_items').get() as { label: string }
    expect(row.label).toBe(SYNTHETIC_MARKER)
    reopened.close()
  })
})
