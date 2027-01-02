import type { ExperimentDatabase } from './driver'
import { DataLayerError } from './errors'
import { assertWritesAllowed } from './write-guard'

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

function currentOccurrences(
  db: ExperimentDatabase,
  workspaceId: string,
  setKey: string
): Array<{ occurrenceKey: string }> {
  return db
    .prepare(
      `SELECT DISTINCT occurrence_key AS occurrenceKey
       FROM authority_records
       WHERE workspace_id = ? AND set_key = ? AND designated_current = 1`
    )
    .all(workspaceId, setKey) as Array<{ occurrenceKey: string }>
}

export function assertUnambiguousCurrentOccurrences(
  db: ExperimentDatabase,
  workspaceId: string,
  setKey: string
): void {
  const occurrences = currentOccurrences(db, workspaceId, setKey)
  if (occurrences.length > 1) {
    throw new DataLayerError(
      'Q05_UNRESOLVED',
      'multiple designated occurrences would force an unapproved current-membership policy'
    )
  }
}

function rowsEqual(left: MembershipRow[], right: MembershipRow[]): boolean {
  return JSON.stringify(left) === JSON.stringify(right)
}

function assertProjectionConsistent(db: ExperimentDatabase, workspaceId: string, setKey: string): void {
  const derived = queryDerivedMembership(db, workspaceId, setKey)
  const projected = db
    .prepare(
      `SELECT member_key AS memberKey, slot_key AS slotKey, source_record_id AS sourceRecordId
       FROM membership_projection
       WHERE workspace_id = ? AND set_key = ?
       ORDER BY member_key, slot_key`
    )
    .all(workspaceId, setKey) as MembershipRow[]
  if (!rowsEqual(derived, projected)) {
    throw new DataLayerError(
      'PROJECTION_INCONSISTENT',
      'existing authority records cannot be used to forge an inconsistent projection'
    )
  }
}

export function writeAuthorityAndProjection(
  db: ExperimentDatabase,
  record: AuthorityRecord,
  options: { injectProjectionFailure?: boolean } = {}
): void {
  assertWritesAllowed(db)
  const apply = db.transaction(() => {
    if (record.designatedCurrent) {
      const existing = currentOccurrences(db, record.workspaceId, record.setKey)
      if (existing.some((row) => row.occurrenceKey !== record.occurrenceKey)) {
        throw new DataLayerError(
          'Q05_UNRESOLVED',
          'multiple designated occurrences would force an unapproved current-membership policy'
        )
      }
    }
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
    if (options.injectProjectionFailure) {
      throw new DataLayerError('PROJECTION_UPDATE_FAILED', 'injected projection update failure')
    }
    rebuildProjection(db, record.workspaceId, record.setKey)
  })
  apply()
}

export function queryDerivedMembership(
  db: ExperimentDatabase,
  workspaceId: string,
  setKey: string
): MembershipRow[] {
  assertUnambiguousCurrentOccurrences(db, workspaceId, setKey)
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
  assertUnambiguousCurrentOccurrences(db, workspaceId, setKey)
  assertProjectionConsistent(db, workspaceId, setKey)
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
  assertWritesAllowed(db)
  assertUnambiguousCurrentOccurrences(db, workspaceId, setKey)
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
  assertUnambiguousCurrentOccurrences(db, workspaceId, setKey)
}
