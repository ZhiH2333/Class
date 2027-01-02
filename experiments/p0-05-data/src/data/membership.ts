import type { ExperimentDatabase } from './driver'
import { DataLayerError } from './errors'

export interface AuthorityRecord {
  id: string
  workspaceId: string
  setKey: string
  occurrenceKey: string
  memberKey: string
  slotKey: string
  designatedCurrent: boolean
}

export interface MembershipRow {
  memberKey: string
  slotKey: string
  sourceRecordId: string
}

export function writeAuthorityAndProjection(db: ExperimentDatabase, record: AuthorityRecord): void {
  const apply = db.transaction(() => {
    db.prepare(
      `INSERT INTO authority_records
        (id, workspace_id, set_key, occurrence_key, member_key, slot_key, designated_current)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      record.id,
      record.workspaceId,
      record.setKey,
      record.occurrenceKey,
      record.memberKey,
      record.slotKey,
      record.designatedCurrent ? 1 : 0
    )
    rebuildProjection(db, record.workspaceId, record.setKey)
  })
  apply()
}

export function queryDerivedMembership(
  db: ExperimentDatabase,
  workspaceId: string,
  setKey: string
): MembershipRow[] {
  return db
    .prepare(
      `SELECT member_key AS memberKey, slot_key AS slotKey, id AS sourceRecordId
       FROM authority_records
       WHERE workspace_id = ? AND set_key = ? AND designated_current = 1
       ORDER BY member_key, slot_key`
    )
    .all(workspaceId, setKey) as MembershipRow[]
}

export function readProjection(
  db: ExperimentDatabase,
  workspaceId: string,
  setKey: string
): MembershipRow[] {
  return db
    .prepare(
      `SELECT member_key AS memberKey, slot_key AS slotKey, source_record_id AS sourceRecordId
       FROM membership_projection
       WHERE workspace_id = ? AND set_key = ?
       ORDER BY member_key, slot_key`
    )
    .all(workspaceId, setKey) as MembershipRow[]
}

export function rebuildProjection(db: ExperimentDatabase, workspaceId: string, setKey: string): void {
  db.prepare('DELETE FROM membership_projection WHERE workspace_id = ? AND set_key = ?').run(
    workspaceId,
    setKey
  )
  db.prepare(
    `INSERT INTO membership_projection (workspace_id, set_key, member_key, slot_key, source_record_id)
     SELECT workspace_id, set_key, member_key, slot_key, id
     FROM authority_records
     WHERE workspace_id = ? AND set_key = ? AND designated_current = 1`
  ).run(workspaceId, setKey)
}

export function refuseIndependentProjectionEdit(db: ExperimentDatabase): void {
  try {
    db.prepare(
      `INSERT INTO membership_projection (workspace_id, set_key, member_key, slot_key, source_record_id)
       VALUES ('ws-alpha', 'set-probe', 'member-x', 'slot-x', 'missing-source')`
    ).run()
    throw new DataLayerError('DUAL_SOURCE', 'projection accepted a row without an authority source')
  } catch (error) {
    if (error instanceof DataLayerError) throw error
  }
}

export function refuseMergedOccurrences(
  db: ExperimentDatabase,
  workspaceId: string,
  setKey: string
): void {
  const occurrences = db
    .prepare(
      `SELECT DISTINCT occurrence_key AS occurrenceKey
       FROM authority_records
       WHERE workspace_id = ? AND set_key = ? AND designated_current = 1`
    )
    .all(workspaceId, setKey) as Array<{ occurrenceKey: string }>
  if (occurrences.length > 1) {
    throw new DataLayerError(
      'Q05_UNRESOLVED',
      'multiple designated occurrences would force an unapproved current-membership policy'
    )
  }
}
