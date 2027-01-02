import { DataLayerError } from './errors'

const blocked = new WeakSet<object>()

export function blockWrites(db: object): void {
  blocked.add(db)
}

export function unblockWrites(db: object): void {
  blocked.delete(db)
}

export function assertWritesAllowed(db: object): void {
  if (blocked.has(db)) {
    throw new DataLayerError('WRITES_BLOCKED', 'writes are blocked after a failed migration')
  }
}
