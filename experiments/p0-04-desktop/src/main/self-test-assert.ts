import type { JobSnapshot, ProbeResult, RuntimeSnapshot } from '../shared/contracts'

export interface SelfTestResult {
  ping: ProbeResult<{ pong: string; trustedWorkspaceId: string }>
  invalid: ProbeResult
  unauthorized: ProbeResult
  unknown: ProbeResult
  privileges: {
    hasRequire: boolean
    hasProcess: boolean
    hasIpcRenderer: boolean
    probeKeys: string[]
  }
  started: ProbeResult<JobSnapshot>
  counterText: string | null
  cancelled: ProbeResult<JobSnapshot>
  staleStart: ProbeResult<JobSnapshot>
  freshStart: ProbeResult<JobSnapshot>
  snapshot: ProbeResult<JobSnapshot>
  runtime: ProbeResult<RuntimeSnapshot>
}

export interface AssertionReport {
  passed: boolean
  failures: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function assertSelfTestResult(
  result: unknown,
  expectedMode: RuntimeSnapshot['mode']
): AssertionReport {
  const failures: string[] = []
  if (!isRecord(result)) {
    return { passed: false, failures: ['self-test result is not an object'] }
  }

  const ping = result.ping as SelfTestResult['ping'] | undefined
  if (!ping?.ok || ping.data?.pong !== 'n-1' || ping.data?.trustedWorkspaceId !== 'ws-demo') {
    failures.push('legal ping assertion failed')
  }

  const invalid = result.invalid as ProbeResult | undefined
  if (invalid?.ok !== false || invalid.error?.code !== 'INVALID_ARGUMENT') {
    failures.push('invalid IPC payload assertion failed')
  }

  const unauthorized = result.unauthorized as ProbeResult | undefined
  if (unauthorized?.ok !== false || unauthorized.error?.code !== 'UNAUTHORIZED') {
    failures.push('trusted context assertion failed')
  }

  const unknown = result.unknown as ProbeResult | undefined
  if (unknown?.ok !== false || unknown.error?.code !== 'UNKNOWN_COMMAND') {
    failures.push('unknown command assertion failed')
  }

  const privileges = result.privileges as SelfTestResult['privileges'] | undefined
  if (
    !privileges ||
    privileges.hasRequire ||
    privileges.hasProcess ||
    privileges.hasIpcRenderer ||
    privileges.probeKeys?.length !== 1 ||
    privileges.probeKeys[0] !== 'invoke'
  ) {
    failures.push('renderer privilege assertion failed')
  }

  const started = result.started as ProbeResult<JobSnapshot> | undefined
  if (!started?.ok || started.data?.lastStatus !== 'running' || (started.data?.liveWorkerCount ?? 0) < 1) {
    failures.push('worker start assertion failed')
  }

  if (result.counterText !== '计数 2') {
    failures.push('UI responsiveness assertion failed')
  }

  const cancelled = result.cancelled as ProbeResult<JobSnapshot> | undefined
  if (
    !cancelled?.ok ||
    cancelled.data?.lastStatus !== 'cancelled' ||
    cancelled.data?.liveWorkerCount !== 0
  ) {
    failures.push('worker cancel/release assertion failed')
  }
  if (cancelled?.ok && cancelled.data?.lastAcceptedJobId === 'job-slow') {
    failures.push('cancelled job result was accepted')
  }

  const snapshot = result.snapshot as ProbeResult<JobSnapshot> | undefined
  if (
    !snapshot?.ok ||
    snapshot.data?.lastAcceptedJobId !== 'job-new' ||
    (snapshot.data?.discardedStaleCount ?? 0) < 1 ||
    snapshot.data?.liveWorkerCount !== 0
  ) {
    failures.push('stale result or resource release assertion failed')
  }

  const runtime = result.runtime as ProbeResult<RuntimeSnapshot> | undefined
  if (!runtime || runtime.ok !== true || runtime.data.mode !== expectedMode) {
    failures.push(`runtime mode assertion failed: expected ${expectedMode}`)
  } else if (expectedMode === 'packaged' && runtime.data.packaged !== true) {
    failures.push('packaged flag assertion failed')
  } else if (expectedMode !== 'packaged' && runtime.data.packaged !== false) {
    failures.push('unpackaged flag assertion failed')
  }

  return { passed: failures.length === 0, failures }
}

export function assertHmrResult(result: unknown): AssertionReport {
  if (!isRecord(result)) {
    return { passed: false, failures: ['HMR result is not an object'] }
  }
  const failures: string[] = []
  if (result.changed !== true) failures.push('HMR did not change the renderer title')
  if (result.before === result.after) failures.push('HMR before/after titles are identical')
  if (typeof result.after !== 'string' || !String(result.after).includes('热更新已生效')) {
    failures.push('HMR updated title assertion failed')
  }
  return { passed: failures.length === 0, failures }
}
