import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { DataLayerError } from './errors'
import type { KeyProtector } from './keys'

interface SealedRecord {
  encoding: 'base64'
  sealed: string
}

export async function saveSealedDatabaseKey(
  path: string,
  protector: KeyProtector,
  databaseKey: Buffer
): Promise<void> {
  if (!(await protector.available())) {
    throw new DataLayerError('KEYSTORE_UNAVAILABLE', 'OS key protection is unavailable')
  }
  const sealed = await protector.seal(Buffer.from(databaseKey.toString('base64'), 'utf8'))
  const record: SealedRecord = { encoding: 'base64', sealed: sealed.toString('base64') }
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, JSON.stringify(record))
}

export async function loadSealedDatabaseKey(path: string, protector: KeyProtector): Promise<Buffer> {
  if (!(await protector.available())) {
    throw new DataLayerError('KEYSTORE_UNAVAILABLE', 'OS key protection is unavailable')
  }
  if (!existsSync(path)) {
    throw new DataLayerError('SEALED_KEY_MISSING', 'sealed database key is missing')
  }
  const record = JSON.parse(readFileSync(path, 'utf8')) as SealedRecord
  const plain = await protector.unseal(Buffer.from(record.sealed, 'base64'))
  return Buffer.from(plain.toString('utf8'), 'base64')
}
