import { safeStorage } from 'electron'
import { DataLayerError } from '../data/errors'
import type { KeyProtector } from '../data/keys'

export class SafeStorageProtector implements KeyProtector {
  async available(): Promise<boolean> {
    return safeStorage.isAsyncEncryptionAvailable()
  }

  async seal(plain: Buffer): Promise<Buffer> {
    if (!(await this.available())) {
      throw new DataLayerError('KEYSTORE_UNAVAILABLE', 'OS key protection is unavailable')
    }
    return safeStorage.encryptStringAsync(plain.toString('utf8'))
  }

  async unseal(sealed: Buffer): Promise<Buffer> {
    if (!(await this.available())) {
      throw new DataLayerError('KEYSTORE_UNAVAILABLE', 'OS key protection is unavailable')
    }
    const decrypted = await safeStorage.decryptStringAsync(sealed)
    if (decrypted.shouldReEncrypt) {
      await this.seal(Buffer.from(decrypted.result, 'utf8'))
    }
    return Buffer.from(decrypted.result, 'utf8')
  }
}
