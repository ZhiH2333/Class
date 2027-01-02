import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto'
import { DataLayerError } from './errors'

export interface KeyProtector {
  available(): Promise<boolean>
  seal(plain: Buffer): Promise<Buffer>
  unseal(sealed: Buffer): Promise<Buffer>
}

export interface WrappedKey {
  kdf: 'scrypt'
  salt: string
  iv: string
  tag: string
  ciphertext: string
}

export function generateDatabaseKey(): Buffer {
  return randomBytes(32)
}

export function generateRecoverySecret(): Buffer {
  return randomBytes(32)
}

export class UnavailableKeyProtector implements KeyProtector {
  async available(): Promise<boolean> {
    return false
  }

  async seal(): Promise<Buffer> {
    throw new DataLayerError('KEYSTORE_UNAVAILABLE', 'OS key protection is unavailable')
  }

  async unseal(): Promise<Buffer> {
    throw new DataLayerError('KEYSTORE_UNAVAILABLE', 'OS key protection is unavailable')
  }
}

export class MemoryKeyProtector implements KeyProtector {
  private readonly master = randomBytes(32)
  private enabled = true

  setAvailable(enabled: boolean): void {
    this.enabled = enabled
  }

  async available(): Promise<boolean> {
    return this.enabled
  }

  async seal(plain: Buffer): Promise<Buffer> {
    if (!this.enabled) {
      throw new DataLayerError('KEYSTORE_UNAVAILABLE', 'OS key protection is unavailable')
    }
    const iv = randomBytes(12)
    const cipher = createCipheriv('aes-256-gcm', this.master, iv)
    const ciphertext = Buffer.concat([cipher.update(plain), cipher.final()])
    return Buffer.concat([iv, cipher.getAuthTag(), ciphertext])
  }

  async unseal(sealed: Buffer): Promise<Buffer> {
    if (!this.enabled) {
      throw new DataLayerError('KEYSTORE_UNAVAILABLE', 'OS key protection is unavailable')
    }
    const iv = sealed.subarray(0, 12)
    const tag = sealed.subarray(12, 28)
    const ciphertext = sealed.subarray(28)
    const decipher = createDecipheriv('aes-256-gcm', this.master, iv)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(ciphertext), decipher.final()])
  }
}

export function wrapDatabaseKey(databaseKey: Buffer, recoverySecret: Buffer): WrappedKey {
  const salt = randomBytes(16)
  const iv = randomBytes(12)
  const wrappingKey = scryptSync(recoverySecret, salt, 32)
  const cipher = createCipheriv('aes-256-gcm', wrappingKey, iv)
  const ciphertext = Buffer.concat([cipher.update(databaseKey), cipher.final()])
  return {
    kdf: 'scrypt',
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    ciphertext: ciphertext.toString('base64')
  }
}

export function unwrapDatabaseKey(wrapped: WrappedKey, recoverySecret: Buffer): Buffer {
  try {
    const wrappingKey = scryptSync(recoverySecret, Buffer.from(wrapped.salt, 'base64'), 32)
    const decipher = createDecipheriv('aes-256-gcm', wrappingKey, Buffer.from(wrapped.iv, 'base64'))
    decipher.setAuthTag(Buffer.from(wrapped.tag, 'base64'))
    return Buffer.concat([
      decipher.update(Buffer.from(wrapped.ciphertext, 'base64')),
      decipher.final()
    ])
  } catch {
    throw new DataLayerError('RECOVERY_UNWRAP_FAILED', 'portable recovery secret was rejected')
  }
}
