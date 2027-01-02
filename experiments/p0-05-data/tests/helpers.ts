import { mkdirSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { generateDatabaseKey } from '../src/data/keys'

export function createTempRoot(): string {
  const base = join(process.cwd(), 'tmp-data')
  mkdirSync(base, { recursive: true })
  return mkdtempSync(join(base, 'case-'))
}

export function createTestKey(): Buffer {
  return generateDatabaseKey()
}
