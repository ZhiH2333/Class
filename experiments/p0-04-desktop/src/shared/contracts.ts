export const INVOKE_CHANNEL = 'class-probe:invoke'

export const TRUSTED_WORKSPACE_ID = 'ws-demo'

export const ALLOWED_COMMANDS = [
  'ping',
  'job.start',
  'job.cancel',
  'job.snapshot',
  'runtime.snapshot'
] as const

export type AllowedCommand = (typeof ALLOWED_COMMANDS)[number]

export type ProbeErrorCode =
  | 'INVALID_ARGUMENT'
  | 'UNAUTHORIZED'
  | 'UNKNOWN_COMMAND'
  | 'CANCELLED'
  | 'INTERNAL'

export interface ProbeRequest {
  requestId: string
  claimedWorkspaceId: string
  command: string
  payload?: unknown
}

export interface ProbeSuccess<T = unknown> {
  ok: true
  requestId: string
  data: T
}

export interface ProbeFailure {
  ok: false
  requestId: string
  error: {
    code: ProbeErrorCode
    message: string
  }
}

export type ProbeResult<T = unknown> = ProbeSuccess<T> | ProbeFailure

export interface JobSnapshot {
  currentGeneration: number
  activeWorkerCount: number
  liveWorkerCount: number
  lastAcceptedJobId: string | null
  lastAcceptedGeneration: number | null
  lastAcceptedPrimes: number | null
  discardedStaleCount: number
  cancelledCount: number
  lastStatus: 'idle' | 'running' | 'cancelled' | 'completed' | 'stale-discarded' | 'failed'
}

export interface RuntimeSnapshot {
  mode: 'development' | 'production-preview' | 'packaged'
  packaged: boolean
  workerPath: string
  preloadPath: string
}
