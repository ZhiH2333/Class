export interface AssertionReport {
  passed: boolean
  failures: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function assertSelfTestResult(result: unknown, expectedMode: string): AssertionReport {
  const failures: string[] = []
  if (!isRecord(result)) {
    return { passed: false, failures: ['self-test result is not an object'] }
  }

  if (result.nativeModuleLoaded !== true) failures.push('native module load assertion failed')
  if (result.encryptedQueryOk !== true) failures.push('encrypted query assertion failed')
  if (result.missingKeyRejected !== true) failures.push('missing key assertion failed')
  if (result.wrongKeyRejected !== true) failures.push('wrong key assertion failed')
  if (result.osKeystoreRoundTrip !== true) failures.push('OS keystore round-trip assertion failed')
  if (result.simulatedKeystoreUnavailableFailClosed !== true) {
    failures.push('simulated keystore fail-closed assertion failed')
  }
  if (result.existingDatabaseMissingKeyFailClosed !== true) {
    failures.push('existing database missing-key assertion failed')
  }
  if (result.migrationOk !== true) failures.push('migration assertion failed')
  if (result.backupRestoreOk !== true) failures.push('backup restore assertion failed')
  if (result.workspaceIsolationOk !== true) failures.push('workspace isolation assertion failed')
  if (result.rendererHasNoDatabaseApi !== true) failures.push('renderer privilege assertion failed')
  const privileges = result.privileges as
    | {
        hasRequire?: boolean
        hasProcess?: boolean
        hasIpcRenderer?: boolean
        probeKeys?: string[]
      }
    | undefined
  if (
    privileges &&
    (privileges.hasRequire ||
      privileges.hasProcess ||
      privileges.hasIpcRenderer ||
      privileges.probeKeys?.length !== 1 ||
      privileges.probeKeys[0] !== 'invoke')
  ) {
    failures.push('renderer privilege details assertion failed')
  }
  if (result.mode !== expectedMode) failures.push(`runtime mode assertion failed: expected ${expectedMode}`)
  if (expectedMode === 'packaged' && result.packaged !== true) failures.push('packaged flag assertion failed')
  if (expectedMode !== 'packaged' && result.packaged !== false) {
    failures.push('unpackaged flag assertion failed')
  }
  return { passed: failures.length === 0, failures }
}

export function assertRestartResult(result: unknown): AssertionReport {
  const failures: string[] = []
  if (!isRecord(result)) {
    return { passed: false, failures: ['restart result is not an object'] }
  }
  if (result.restartReadOk !== true) failures.push('restart key read assertion failed')
  if (result.restartQueryOk !== true) failures.push('restart query assertion failed')
  return { passed: failures.length === 0, failures }
}
