import { describe, expect, it } from 'vitest'
import { DataLayerError } from '../src/data/errors'
import { insertProbeItem, listProbeLabels, openWorkspace } from '../src/data/workspace'
import { createTempRoot, createTestKey } from './helpers'

describe('workspace isolation', () => {
  it('keeps two synthetic workspaces independent and rejects out-of-scope writes', () => {
    const root = createTempRoot()
    const alpha = openWorkspace({ root, workspaceId: 'ws-alpha', key: createTestKey() })
    const beta = openWorkspace({ root, workspaceId: 'ws-beta', key: createTestKey() })

    insertProbeItem(alpha, { id: 'item-a', workspaceId: 'ws-alpha', label: 'alpha-row' })
    insertProbeItem(beta, { id: 'item-b', workspaceId: 'ws-beta', label: 'beta-row' })

    expect(listProbeLabels(alpha)).toEqual(['alpha-row'])
    expect(listProbeLabels(beta)).toEqual(['beta-row'])
    expect(() =>
      insertProbeItem(alpha, { id: 'item-x', workspaceId: 'ws-beta', label: 'cross-write' })
    ).toThrow(DataLayerError)

    alpha.db.close()
    beta.db.close()
  })
})
