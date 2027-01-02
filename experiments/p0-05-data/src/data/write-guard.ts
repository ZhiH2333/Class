import { existsSync, unlinkSync, writeFileSync } from 'node:fs'
import { DataLayerError } from './errors'

const blocked = new WeakSet<object>()
const databasePaths = new WeakMap<object, string>()

export function writesBlockedPath(dbPath: string): string {
  return `${dbPath}.writes-blocked`
}

export function registerDatabase(db: object, dbPath: string): void {
  databasePaths.set(db, dbPath)
}

export function blockWrites(db: object): void {
  blocked.add(db)
  const dbPath = databasePaths.get(db)
  if (dbPath) {
    writeFileSync(writesBlockedPath(dbPath), JSON.stringify({ blocked: true }))
  }
}

export function unblockWrites(db: object): void {
  blocked.delete(db)
  const dbPath = databasePaths.get(db)
  if (dbPath && existsSync(writesBlockedPath(dbPath))) {
    unlinkSync(writesBlockedPath(dbPath))
  }
}

export function assertWritesAllowed(db: object): void {
  const dbPath = databasePaths.get(db)
  if (blocked.has(db) || (dbPath !== undefined && existsSync(writesBlockedPath(dbPath)))) {
    throw new DataLayerError('WRITES_BLOCKED', 'writes are blocked after a failed upgrade')
  }
}

export function isDurableWriteBlocked(dbPath: string): boolean {
  return existsSync(writesBlockedPath(dbPath))
}
