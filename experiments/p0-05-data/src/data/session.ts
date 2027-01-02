import { join } from 'node:path'
import { DataLayerError } from './errors'
import { generateDatabaseKey, type KeyProtector } from './keys'
import { loadSealedDatabaseKey, saveSealedDatabaseKey } from './sealed-store'
import { openWorkspace, type WorkspaceHandle } from './workspace'

export async function openProtectedWorkspace(options: {
  root: string
  workspaceId: string
  protector: KeyProtector
  supportedVersion?: number
}): Promise<WorkspaceHandle> {
  if (!(await options.protector.available())) {
    throw new DataLayerError('KEYSTORE_UNAVAILABLE', 'OS key protection is unavailable')
  }

  const sealedPath = join(options.root, options.workspaceId, 'sealed-key.json')
  let key: Buffer
  try {
    key = await loadSealedDatabaseKey(sealedPath, options.protector)
  } catch (error) {
    if (!(error instanceof DataLayerError) || error.code !== 'SEALED_KEY_MISSING') {
      throw error
    }
    key = generateDatabaseKey()
    await saveSealedDatabaseKey(sealedPath, options.protector, key)
  }

  return openWorkspace({
    root: options.root,
    workspaceId: options.workspaceId,
    key,
    supportedVersion: options.supportedVersion
  })
}
