export const INVOKE_CHANNEL = 'class-p0-05:invoke'
export const TRUSTED_WORKSPACE_ID = 'ws-alpha'

export type ProbeCommand = 'ping' | 'runtime' | 'self-test'

export interface ProbeRequest {
  requestId: string
  command: ProbeCommand
  claimedWorkspaceId?: string
}

export interface ProbeResult<T = unknown> {
  ok: boolean
  requestId: string
  data?: T
  error?: {
    code: string
    message: string
  }
}

export interface RuntimeSnapshot {
  mode: 'development' | 'production-preview' | 'packaged'
  packaged: boolean
  nativeModuleLoaded: boolean
}
