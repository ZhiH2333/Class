import { describe, expect, it } from 'vitest'
import { DataLayerError } from '../src/data/errors'
import {
  queryDerivedMembership,
  readProjection,
  rebuildProjection,
  refuseIndependentProjectionEdit,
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
    expect(
      handle.db.prepare('SELECT count(*) AS n FROM membership_projection').get() as { n: number }
    ).toEqual({ n: 0 })
    expect(() => readProjection(handle.db, 'ws-alpha', 'set-probe')).toThrow(DataLayerError)
    rebuildProjection(handle.db, 'ws-alpha', 'set-probe')
    expect(readProjection(handle.db, 'ws-alpha', 'set-probe')).toEqual(derived)

    refuseIndependentProjectionEdit(handle.db)
    handle.db.close()
  })

  it('rolls back authority and projection together when the projection update fails', () => {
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

    expect(() =>
      writeAuthorityAndProjection(
        handle.db,
        {
          id: 'rec-fail',
          workspaceId: 'ws-alpha',
          setKey: 'set-probe',
          occurrenceKey: 'occ-1',
          memberKey: 'member-b',
          slotKey: 'slot-2',
          designatedCurrent: true
        },
        { injectProjectionFailure: true }
      )
    ).toThrow(/PROJECTION_UPDATE_FAILED|injected projection/)

    expect(queryDerivedMembership(handle.db, 'ws-alpha', 'set-probe')).toEqual([
      { memberKey: 'member-a', slotKey: 'slot-1', sourceRecordId: 'rec-1' }
    ])
    expect(readProjection(handle.db, 'ws-alpha', 'set-probe')).toEqual([
      { memberKey: 'member-a', slotKey: 'slot-1', sourceRecordId: 'rec-1' }
    ])
    const leftover = handle.db.prepare('SELECT id FROM authority_records WHERE id = ?').get('rec-fail')
    expect(leftover).toBeUndefined()
    handle.db.close()
  })

  it('refuses to write, query, or rebuild when multiple occurrences are designated current', () => {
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
    expect(() =>
      writeAuthorityAndProjection(handle.db, {
        id: 'rec-2',
        workspaceId: 'ws-alpha',
        setKey: 'set-probe',
        occurrenceKey: 'occ-2',
        memberKey: 'member-b',
        slotKey: 'slot-2',
        designatedCurrent: true
      })
    ).toThrow(DataLayerError)

    handle.db
      .prepare(
        `INSERT INTO authority_records
          (id, workspace_id, set_key, occurrence_key, member_key, slot_key, designated_current)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run('rec-2', 'ws-alpha', 'set-probe', 'occ-2', 'member-b', 'slot-2', 1)

    expect(() => queryDerivedMembership(handle.db, 'ws-alpha', 'set-probe')).toThrow(DataLayerError)
    expect(() => readProjection(handle.db, 'ws-alpha', 'set-probe')).toThrow(DataLayerError)
    expect(() => rebuildProjection(handle.db, 'ws-alpha', 'set-probe')).toThrow(DataLayerError)
    handle.db.close()
  })

  it('refuses an inconsistent projection forged from existing authority records', () => {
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
    handle.db
      .prepare(
        `INSERT INTO membership_projection (workspace_id, set_key, member_key, slot_key, source_record_id)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run('ws-alpha', 'set-probe', 'member-b', 'slot-2', 'rec-2')

    expect(() => readProjection(handle.db, 'ws-alpha', 'set-probe')).toThrow(/PROJECTION_INCONSISTENT|inconsistent projection/)
    expect(queryDerivedMembership(handle.db, 'ws-alpha', 'set-probe')).toEqual([
      { memberKey: 'member-a', slotKey: 'slot-1', sourceRecordId: 'rec-1' }
    ])
    handle.db.close()
  })
})
