import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { backupWorkspace, restoreWorkspace } from '../src/data/backup'
import { fileContainsPlainMarker, openEncryptedDatabase } from '../src/data/driver'
import { DataLayerError } from '../src/data/errors'
import { generateRecoverySecret } from '../src/data/keys'
import { insertProbeItem, listProbeLabels, openWorkspace } from '../src/data/workspace'
import { SYNTHETIC_MARKER } from '../src/data/schema'
import { createTempRoot, createTestKey } from './helpers'

describe('workspace backup and restore', () => {
  it('backs up uncheckpointed WAL commits and restores content, version, and encryption', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const recoverySecret = generateRecoverySecret()
    const handle = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    handle.db.pragma('wal_autocheckpoint = 0')
    insertProbeItem(handle, { id: 'item-1', workspaceId: 'ws-alpha', label: SYNTHETIC_MARKER })
    insertProbeItem(handle, { id: 'item-2', workspaceId: 'ws-alpha', label: 'wal-row' })
    const walPath = `${handle.dbPath}-wal`
    expect(existsSync(walPath)).toBe(true)
    expect(statSync(walPath).size).toBeGreaterThan(0)

    const backupDir = join(root, 'backup')
    backupWorkspace({
      db: handle.db,
      destinationDir: backupDir,
      workspaceId: 'ws-alpha',
      databaseKey: key,
      recoverySecret,
      walHadUncheckpointedCommit: true
    })
    expect(fileContainsPlainMarker(join(backupDir, 'workspace.db'), SYNTHETIC_MARKER)).toBe(false)
    expect(readFileSync(join(backupDir, 'wrapped-key.json'), 'utf8')).not.toContain(key.toString('hex'))

    const restoredPath = join(root, 'restored', 'workspace.db')
    mkdirSync(join(root, 'restored'), { recursive: true })
    const restored = restoreWorkspace({
      backupDir,
      destinationDbPath: restoredPath,
      databaseKey: key
    })
    expect(restored.schemaVersion).toBe(3)
    expect(restored.labels).toEqual([SYNTHETIC_MARKER, 'wal-row'])
    const reopened = openEncryptedDatabase({ path: restoredPath, key, createIfMissing: false })
    const labels = (
      reopened.prepare('SELECT label FROM probe_items ORDER BY label').all() as Array<{ label: string }>
    ).map((row) => row.label)
    expect(labels).toEqual(['marker-plain-probe', 'wal-row'])
    reopened.close()
    handle.db.close()
  })

  it('restores from a portable recovery secret in an independent key environment', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const recoverySecret = generateRecoverySecret()
    const handle = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    insertProbeItem(handle, { id: 'item-1', workspaceId: 'ws-alpha', label: 'portable-row' })
    const backupDir = join(root, 'backup')
    backupWorkspace({
      db: handle.db,
      destinationDir: backupDir,
      workspaceId: 'ws-alpha',
      databaseKey: key,
      recoverySecret,
      walHadUncheckpointedCommit: false
    })
    handle.db.close()

    const restoredPath = join(root, 'portable', 'workspace.db')
    const restored = restoreWorkspace({
      backupDir,
      destinationDbPath: restoredPath,
      recoverySecret
    })
    expect(restored.labels).toEqual(['portable-row'])
    expect(restored.schemaVersion).toBe(3)
  })

  it('does not overwrite the original database when restore fails', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const handle = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    insertProbeItem(handle, { id: 'item-1', workspaceId: 'ws-alpha', label: 'original-row' })
    const backupDir = join(root, 'backup')
    backupWorkspace({
      db: handle.db,
      destinationDir: backupDir,
      workspaceId: 'ws-alpha',
      databaseKey: key,
      recoverySecret: generateRecoverySecret(),
      walHadUncheckpointedCommit: false
    })
    handle.db.close()

    expect(() =>
      restoreWorkspace({
        backupDir,
        destinationDbPath: join(root, 'failed-restore', 'workspace.db'),
        databaseKey: createTestKey()
      })
    ).toThrow()

    const original = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    expect(listProbeLabels(original)).toEqual(['original-row'])
    original.db.close()
  })

  it('refuses to overwrite an existing restore destination', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const handle = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    insertProbeItem(handle, { id: 'item-1', workspaceId: 'ws-alpha', label: 'backup-row' })
    const backupDir = join(root, 'backup')
    backupWorkspace({
      db: handle.db,
      destinationDir: backupDir,
      workspaceId: 'ws-alpha',
      databaseKey: key,
      recoverySecret: generateRecoverySecret(),
      walHadUncheckpointedCommit: false
    })
    handle.db.close()

    const destination = join(root, 'existing', 'workspace.db')
    mkdirSync(join(root, 'existing'), { recursive: true })
    writeFileSync(destination, Buffer.from('pre-existing-destination'))
    expect(() =>
      restoreWorkspace({
        backupDir,
        destinationDbPath: destination,
        databaseKey: key
      })
    ).toThrow(DataLayerError)
    expect(readFileSync(destination).toString()).toBe('pre-existing-destination')
  })

  it('treats same-device directory copy as distinct from portable recovery', () => {
    const root = createTempRoot()
    const copyRoot = createTempRoot()
    const key = createTestKey()
    const handle = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    insertProbeItem(handle, { id: 'item-1', workspaceId: 'ws-alpha', label: 'copy-row' })
    handle.db.close()

    cpSync(join(root, 'ws-alpha'), join(copyRoot, 'ws-alpha'), { recursive: true })
    const copied = openEncryptedDatabase({
      path: join(copyRoot, 'ws-alpha', 'workspace.db'),
      key,
      createIfMissing: false
    })
    const row = copied.prepare('SELECT label FROM probe_items').get() as { label: string }
    expect(row.label).toBe('copy-row')
    copied.close()

    expect(() =>
      openEncryptedDatabase({
        path: join(copyRoot, 'ws-alpha', 'workspace.db'),
        key: createTestKey(),
        createIfMissing: false
      })
    ).toThrow()

    const original = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    expect(listProbeLabels(original)).toEqual(['copy-row'])
    original.db.close()
  })
})
