import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { backupWorkspace } from '../src/data/backup'
import { fileContainsPlainMarker } from '../src/data/driver'
import { generateRecoverySecret } from '../src/data/keys'
import { experimentLog } from '../src/data/log'
import { SYNTHETIC_MARKER } from '../src/data/schema'
import { insertProbeItem, openWorkspace } from '../src/data/workspace'
import { createTempRoot, createTestKey } from './helpers'

describe('plaintext bypass checks', () => {
  it('keeps WAL, SHM, backup, and logs free of the synthetic plaintext marker and key material', () => {
    const root = createTempRoot()
    const key = createTestKey()
    const handle = openWorkspace({ root, workspaceId: 'ws-alpha', key })
    handle.db.pragma('wal_autocheckpoint = 0')
    insertProbeItem(handle, { id: 'item-1', workspaceId: 'ws-alpha', label: SYNTHETIC_MARKER })

    const files = [
      handle.dbPath,
      `${handle.dbPath}-wal`,
      `${handle.dbPath}-shm`
    ].filter((path) => existsSync(path))
    for (const path of files) {
      expect(fileContainsPlainMarker(path, SYNTHETIC_MARKER)).toBe(false)
      expect(readFileSync(path).includes(key)).toBe(false)
    }

    const backupDir = join(root, 'backup')
    backupWorkspace({
      db: handle.db,
      destinationDir: backupDir,
      workspaceId: 'ws-alpha',
      databaseKey: key,
      recoverySecret: generateRecoverySecret(),
      walHadUncheckpointedCommit: true
    })
    for (const name of readdirSync(backupDir)) {
      const content = readFileSync(join(backupDir, name))
      expect(content.includes(Buffer.from(SYNTHETIC_MARKER))).toBe(false)
      expect(content.includes(key)).toBe(false)
    }

    const logs: string[] = []
    const original = console.log
    console.log = (line?: unknown) => {
      logs.push(String(line))
    }
    experimentLog('backup-complete', { workspaceId: 'ws-alpha', databaseKey: key.toString('hex') })
    console.log = original
    expect(logs.join('\n')).not.toContain(key.toString('hex'))
    expect(logs.join('\n')).not.toContain(SYNTHETIC_MARKER)
    handle.db.close()
  })
})
