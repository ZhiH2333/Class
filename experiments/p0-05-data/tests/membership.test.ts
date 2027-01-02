import { describe, expect, it } from 'vitest'
import { DataLayerError } from '../src/data/errors'
import {
  queryDerivedMembership,
  readProjection,
  rebuildProjection,
  refuseIndependentProjectionEdit,
  refuseMergedOccurrences,
  writeAuthorityAndProjection
} from '../src/data/membership'
import { openWorkspace } from '../src/data/workspace'
import { createTempRoot, createTestKey } from './helpers'

describe('GroupMembership storage comparison', () => {
  it('keeps derived query and controlled projection on one authority source', () => {
    const handle = openWorkspace({
      root: createTempRoot(),
      workspaceId: 'ws-alpha',
      key: createTestKey()
    })
    writeAuthorityAndProjection(handle.db, {
      id: 'rec-1',
      workspaceId: 'ws-alpha',
      setKey: 'set-probe',
      occurrenceKey: 'occ-1',
      memberKey: 'member-a',
      slotKey: 'slot-1',
      designatedCurrent: true
    })
    writeAuthorityAndProjection(handle.db, {
      id: 'rec-2',
      workspaceId: 'ws-alpha',
      setKey: 'set-probe',
      occurrenceKey: 'occ-1',
      memberKey: 'member-b',
      slotKey: 'slot-2',
      designatedCurrent: false
    })

    const derived = queryDerivedMembership(handle.db, 'ws-alpha', 'set-probe')
    const projected = readProjection(handle.db, 'ws-alpha', 'set-probe')
    expect(derived).toEqual(projected)
    expect(derived).toEqual([{ memberKey: 'member-a', slotKey: 'slot-1', sourceRecordId: 'rec-1' }])

    handle.db.prepare('DELETE FROM membership_projection').run()
    expect(readProjection(handle.db, 'ws-alpha', 'set-probe')).toEqual([])
    rebuildProjection(handle.db, 'ws-alpha', 'set-probe')
    expect(readProjection(handle.db, 'ws-alpha', 'set-probe')).toEqual(derived)

    refuseIndependentProjectionEdit(handle.db)
    handle.db.close()
  })

  it('rolls back authority and projection together and refuses merged occurrences', () => {
    const handle = openWorkspace({
      root: createTempRoot(),
      workspaceId: 'ws-alpha',
      key: createTestKey()
    })
    expect(() =>
      handle.db.transaction(() => {
        writeAuthorityAndProjection(handle.db, {
          id: 'rec-fail',
          workspaceId: 'ws-alpha',
          setKey: 'set-probe',
          occurrenceKey: 'occ-1',
          memberKey: 'member-a',
          slotKey: 'slot-1',
          designatedCurrent: true
        })
        throw new Error('injected projection failure')
      })()
    ).toThrow('injected projection failure')
    expect(queryDerivedMembership(handle.db, 'ws-alpha', 'set-probe')).toEqual([])
    expect(readProjection(handle.db, 'ws-alpha', 'set-probe')).toEqual([])

    writeAuthorityAndProjection(handle.db, {
      id: 'rec-1',
      workspaceId: 'ws-alpha',
      setKey: 'set-probe',
      occurrenceKey: 'occ-1',
      memberKey: 'member-a',
      slotKey: 'slot-1',
      designatedCurrent: true
    })
    writeAuthorityAndProjection(handle.db, {
      id: 'rec-2',
      workspaceId: 'ws-alpha',
      setKey: 'set-probe',
      occurrenceKey: 'occ-2',
      memberKey: 'member-b',
      slotKey: 'slot-2',
      designatedCurrent: true
    })
    expect(() => refuseMergedOccurrences(handle.db, 'ws-alpha', 'set-probe')).toThrow(DataLayerError)
    handle.db.close()
  })
})
