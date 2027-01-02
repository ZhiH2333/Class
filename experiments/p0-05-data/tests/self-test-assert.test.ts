import { describe, expect, it } from 'vitest'
import { assertRestartResult, assertSelfTestResult } from '../src/main/self-test-assert'

const passing = {
  nativeModuleLoaded: true,
  encryptedQueryOk: true,
  missingKeyRejected: true,
  wrongKeyRejected: true,
  osKeystoreRoundTrip: true,
  simulatedKeystoreUnavailableFailClosed: true,
  existingDatabaseMissingKeyFailClosed: true,
  migrationOk: true,
  backupRestoreOk: true,
  workspaceIsolationOk: true,
  rendererHasNoDatabaseApi: true,
  privileges: {
    hasRequire: false,
    hasProcess: false,
    hasIpcRenderer: false,
    probeKeys: ['invoke']
  },
  mode: 'packaged',
  packaged: true
}

describe('self-test assertions', () => {
  it('accepts a complete passing result', () => {
    expect(assertSelfTestResult(passing, 'packaged').passed).toBe(true)
  })

  it('fails when any required assertion is missing', () => {
    const report = assertSelfTestResult({ ...passing, encryptedQueryOk: false }, 'packaged')
    expect(report.passed).toBe(false)
    expect(report.failures.length).toBeGreaterThan(0)
  })

  it('fails restart checks when the key cannot be read', () => {
    expect(assertRestartResult({ restartReadOk: false, restartQueryOk: true }).passed).toBe(false)
  })
})
