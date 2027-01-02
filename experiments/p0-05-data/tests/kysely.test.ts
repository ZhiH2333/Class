import { describe, expect, it } from 'vitest'
import { createQueryBuilder } from '../src/data/query'
import { insertProbeItem, openWorkspace } from '../src/data/workspace'
import { createTempRoot, createTestKey } from './helpers'

describe('Kysely on encrypted SQLite', () => {
  it('runs typed queries and a transaction against the encrypted driver', async () => {
    const handle = openWorkspace({
      root: createTempRoot(),
      workspaceId: 'ws-alpha',
      key: createTestKey()
    })
    insertProbeItem(handle, { id: 'item-1', workspaceId: 'ws-alpha', label: 'kysely-row' })
    const qb = createQueryBuilder(handle.db)
    const rows = await qb
      .selectFrom('probe_items')
      .select(['id', 'label'])
      .where('workspace_id', '=', 'ws-alpha')
      .execute()
    expect(rows).toEqual([{ id: 'item-1', label: 'kysely-row' }])

    await qb.transaction().execute(async (trx) => {
      await trx
        .insertInto('probe_items')
        .values({
          id: 'item-2',
          workspace_id: 'ws-alpha',
          label: 'kysely-tx',
          note: null,
          extra_flag: 0
        })
        .execute()
    })

    const after = await qb.selectFrom('probe_items').select('label').orderBy('label').execute()
    expect(after.map((row) => row.label)).toEqual(['kysely-row', 'kysely-tx'])
    handle.db.close()
  })
})
