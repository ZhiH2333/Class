import { existsSync, readFileSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { openEncryptedDatabase } from '../src/data/driver'
import { DataLayerError } from '../src/data/errors'
import { generateDatabaseKey, generateRecoverySecret, MemoryKeyProtector, UnavailableKeyProtector, unwrapDatabaseKey, wrapDatabaseKey } from '../src/data/keys'
import { experimentLog, redact } from '../src/data/log'
import { loadSealedDatabaseKey, saveSealedDatabaseKey } from '../src/data/sealed-store'
import { openProtectedWorkspace } from '../src/data/session'
import { insertProbeItem, listProbeLabels } from '../src/data/workspace'
import { createTempRoot } from './helpers'

describe('key protection', () => {
  it('seals and unseals a database key after a simulated process restart', async () => {
    const root = createTempRoot()
    const protector = new MemoryKeyProtector()
    const first = await openProtectedWorkspace({ root, workspaceId: 'ws-alpha', protector })
    insertProbeItem(first, { id: 'item-1', workspaceId: 'ws-alpha', label: 'restart-probe' })
    first.db.close()

    const sealedPath = join(root, 'ws-alpha', 'sealed-key.json')
    const sealedText = readFileSync(sealedPath, 'utf8')
    expect(sealedText.includes('restart-probe')).toBe(false)
    expect(sealedText).not.toMatch(/[0-9a-f]{64}/)

    const second = await openProtectedWorkspace({ root, workspaceId: 'ws-alpha', protector })
    expect(listProbeLabels(second)).toEqual(['restart-probe'])
    second.db.close()
  })

  it('fails closed when a simulated keystore is unavailable and does not create a database', async () => {
    const root = createTempRoot()
    await expect(
      openProtectedWorkspace({
        root,
        workspaceId: 'ws-alpha',
        protector: new UnavailableKeyProtector()
      })
    ).rejects.toMatchObject({ code: 'KEYSTORE_UNAVAILABLE' })
    expect(() => readFileSync(join(root, 'ws-alpha', 'workspace.db'))).toThrow()
  })

  it('creates a new workspace when no database exists and the sealed key is missing', async () => {
    const root = createTempRoot()
    const protector = new MemoryKeyProtector()
    const created = await openProtectedWorkspace({ root, workspaceId: 'ws-alpha', protector })
    expect(existsSync(join(root, 'ws-alpha', 'workspace.db'))).toBe(true)
    expect(existsSync(join(root, 'ws-alpha', 'sealed-key.json'))).toBe(true)
    created.db.close()
  })

  it('fails closed when an existing database is missing its sealed key and leaves files unchanged', async () => {
    const root = createTempRoot()
    const protector = new MemoryKeyProtector()
    const first = await openProtectedWorkspace({ root, workspaceId: 'ws-alpha', protector })
    insertProbeItem(first, { id: 'item-1', workspaceId: 'ws-alpha', label: 'keep-original' })
    first.db.close()

    const dbPath = join(root, 'ws-alpha', 'workspace.db')
    const sealedPath = join(root, 'ws-alpha', 'sealed-key.json')
    const beforeDb = readFileSync(dbPath)
    const originalKey = await loadSealedDatabaseKey(sealedPath, protector)
    unlinkSync(sealedPath)

    await expect(
      openProtectedWorkspace({ root, workspaceId: 'ws-alpha', protector })
    ).rejects.toMatchObject({ code: 'SEALED_KEY_MISSING' })

    expect(existsSync(sealedPath)).toBe(false)
    expect(readFileSync(dbPath).equals(beforeDb)).toBe(true)
    const reopened = openEncryptedDatabase({ path: dbPath, key: originalKey, createIfMissing: false })
    const row = reopened.prepare('SELECT label FROM probe_items WHERE id = ?').get('item-1') as { label: string }
    expect(row.label).toBe('keep-original')
    reopened.close()
  })

  it('wraps a database key for portable recovery and rejects a wrong secret', () => {
    const databaseKey = generateDatabaseKey()
    const secret = generateRecoverySecret()
    const wrapped = wrapDatabaseKey(databaseKey, secret)
    expect(unwrapDatabaseKey(wrapped, secret).equals(databaseKey)).toBe(true)
    expect(() => unwrapDatabaseKey(wrapped, generateRecoverySecret())).toThrow(DataLayerError)
  })

  it('redacts secret fields from logs', () => {
    const redacted = redact({ databaseKey: 'should-not-appear', label: 'ok' }) as Record<string, unknown>
    expect(redacted.databaseKey).toBe('[redacted]')
    expect(JSON.stringify(redacted)).not.toContain('should-not-appear')
    expect(() => experimentLog('probe', { recoverySecret: 'hidden' })).not.toThrow()
  })

  it('refuses to save a sealed key when protection is unavailable', async () => {
    const root = createTempRoot()
    await expect(
      saveSealedDatabaseKey(join(root, 'sealed-key.json'), new UnavailableKeyProtector(), generateDatabaseKey())
    ).rejects.toBeInstanceOf(DataLayerError)
    await expect(
      loadSealedDatabaseKey(join(root, 'sealed-key.json'), new MemoryKeyProtector())
    ).rejects.toMatchObject({ code: 'SEALED_KEY_MISSING' })
  })
})
