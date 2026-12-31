import { describe, expect, it } from 'vitest'
import { assertHmrResult, assertSelfTestResult } from '../src/main/self-test-assert'

const passing = {
  ping: { ok: true, requestId: 'self-ping', data: { pong: 'n-1', trustedWorkspaceId: 'ws-demo' } },
  invalid: { ok: false, requestId: 'self-invalid', error: { code: 'INVALID_ARGUMENT', message: 'x' } },
  unauthorized: { ok: false, requestId: 'self-unauth', error: { code: 'UNAUTHORIZED', message: 'x' } },
  unknown: { ok: false, requestId: 'self-unknown', error: { code: 'UNKNOWN_COMMAND', message: 'x' } },
  privileges: { hasRequire: false, hasProcess: false, hasIpcRenderer: false, probeKeys: ['invoke'] },
  started: {
    ok: true,
    requestId: 'self-job',
    data: {
      currentGeneration: 1,
      activeWorkerCount: 1,
      liveWorkerCount: 1,
      lastAcceptedJobId: null,
      lastAcceptedGeneration: null,
      lastAcceptedPrimes: null,
      discardedStaleCount: 0,
      cancelledCount: 0,
      lastStatus: 'running'
    }
  },
  counterText: '计数 2',
  cancelled: {
    ok: true,
    requestId: 'self-cancel',
    data: {
      currentGeneration: 1,
      activeWorkerCount: 0,
      liveWorkerCount: 0,
      lastAcceptedJobId: null,
      lastAcceptedGeneration: null,
      lastAcceptedPrimes: null,
      discardedStaleCount: 0,
      cancelledCount: 1,
      lastStatus: 'cancelled'
    }
  },
  snapshot: {
    ok: true,
    requestId: 'self-snapshot',
    data: {
      currentGeneration: 3,
      activeWorkerCount: 0,
      liveWorkerCount: 0,
      lastAcceptedJobId: 'job-new',
      lastAcceptedGeneration: 3,
      lastAcceptedPrimes: 4203,
      discardedStaleCount: 1,
      cancelledCount: 1,
      lastStatus: 'completed'
    }
  },
  runtime: {
    ok: true,
    requestId: 'self-runtime',
    data: {
      mode: 'development',
      packaged: false,
      workerPath: '<app>/cpuWorker.js',
      preloadPath: '<app>/preload.js'
    }
  }
}

describe('self-test assertions', () => {
  it('accepts a complete passing result', () => {
    expect(assertSelfTestResult(passing, 'development').passed).toBe(true)
  })

  it('fails when ping does not succeed', () => {
    const report = assertSelfTestResult(
      { ...passing, ping: { ok: false, requestId: 'x', error: { code: 'INTERNAL', message: 'no' } } },
      'development'
    )
    expect(report.passed).toBe(false)
    expect(report.failures).toContain('legal ping assertion failed')
  })

  it('fails when runtime mode does not match the actual launch mode', () => {
    const report = assertSelfTestResult(passing, 'packaged')
    expect(report.passed).toBe(false)
  })

  it('fails when a cancelled job result was accepted', () => {
    const report = assertSelfTestResult(
      {
        ...passing,
        cancelled: {
          ...passing.cancelled,
          data: { ...passing.cancelled.data, lastAcceptedJobId: 'job-slow' }
        }
      },
      'development'
    )
    expect(report.passed).toBe(false)
    expect(report.failures).toContain('cancelled job result was accepted')
  })

  it('fails when HMR did not change the title', () => {
    const report = assertHmrResult({
      before: 'P0-04 隔离实验窗口',
      after: 'P0-04 隔离实验窗口',
      changed: false
    })
    expect(report.passed).toBe(false)
  })
})
