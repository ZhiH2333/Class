import { Kysely, SqliteDialect } from 'kysely'
import type { ExperimentDatabase } from './driver'

export interface ExperimentTables {
  schema_meta: {
    id: number
    schema_version: number
  }
  workspaces: {
    id: string
    label: string
  }
  probe_items: {
    id: string
    workspace_id: string
    label: string
    note: string | null
    extra_flag: number
  }
}

export function createQueryBuilder(db: ExperimentDatabase): Kysely<ExperimentTables> {
  return new Kysely<ExperimentTables>({
    dialect: new SqliteDialect({
      database: {
        close() {
          // The experiment owns the connection lifecycle.
        },
        get inTransaction() {
          return db.inTransaction
        },
        prepare(sql: string) {
          return db.prepare(sql)
        }
      }
    })
  })
}
