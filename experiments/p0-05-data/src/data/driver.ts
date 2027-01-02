import { existsSync, readFileSync } from 'node:fs'
import Database from 'better-sqlite3-multiple-ciphers'
import { DataLayerError } from './errors'
import { registerDatabase } from './write-guard'

export type ExperimentDatabase = Database.Database

export interface OpenOptions {
  path: string
  key: Buffer | null
  createIfMissing?: boolean
  readonly?: boolean
}

function applyKey(db: ExperimentDatabase, key: Buffer): void {
  db.key(key)
}

function verifyReadable(db: ExperimentDatabase): void {
  db.prepare('SELECT count(*) AS n FROM sqlite_master').get()
}

export function fileContainsPlainMarker(path: string, marker: string): boolean {
  if (!existsSync(path)) return false
  return readFileSync(path).includes(Buffer.from(marker))
}

export function openEncryptedDatabase(options: OpenOptions): ExperimentDatabase {
  const exists = existsSync(options.path)
  if (!exists && !options.createIfMissing) {
    throw new DataLayerError('DB_MISSING', 'database file does not exist')
  }
  if (!options.key || options.key.length === 0) {
    throw new DataLayerError('KEY_MISSING', 'encryption key is required')
  }

  const db = new Database(options.path, {
    readonly: Boolean(options.readonly),
    fileMustExist: exists
  })

  try {
    applyKey(db, options.key)
    verifyReadable(db)
  } catch {
    db.close()
    throw new DataLayerError(
      exists ? 'KEY_REJECTED' : 'OPEN_FAILED',
      'unable to open encrypted database'
    )
  }

  db.pragma('foreign_keys = ON')
  if (!options.readonly) {
    db.pragma('journal_mode = WAL')
    db.pragma('synchronous = FULL')
  }
  registerDatabase(db, options.path)
  return db
}

export function openWithoutKeyMustFail(path: string): void {
  const db = new Database(path, { fileMustExist: true })
  try {
    db.prepare('SELECT count(*) AS n FROM sqlite_master').get()
    db.close()
    throw new DataLayerError('PLAINTEXT_FALLBACK', 'encrypted database opened without a key')
  } catch (error) {
    db.close()
    if (error instanceof DataLayerError) throw error
  }
}
