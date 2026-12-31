import { z } from 'zod'
import {
  ALLOWED_COMMANDS,
  type ProbeFailure,
  type ProbeRequest
} from '../shared/contracts'

const requestSchema = z.object({
  requestId: z.string().min(1).max(80),
  claimedWorkspaceId: z.string().min(1).max(80),
  command: z.string().min(1).max(80),
  payload: z.unknown().optional()
})

const pingPayloadSchema = z.object({
  nonce: z.string().min(1).max(80)
})

const jobStartPayloadSchema = z.object({
  jobId: z.string().min(1).max(80),
  iterations: z.number().int().min(1000).max(5_000_000)
})

const jobCancelPayloadSchema = z.object({
  jobId: z.string().min(1).max(80)
})

export interface TrustedContext {
  trustedWorkspaceId: string
  allowedCommands: readonly string[]
  senderAuthorized: boolean
}

export function fail(
  requestId: string,
  code: ProbeFailure['error']['code'],
  message: string
): ProbeFailure {
  return { ok: false, requestId, error: { code, message } }
}

export function parseRequest(input: unknown):
  | { ok: true; request: ProbeRequest }
  | { ok: false; failure: ProbeFailure } {
  const parsed = requestSchema.safeParse(input)
  if (!parsed.success) {
    const requestId =
      typeof input === 'object' &&
      input !== null &&
      'requestId' in input &&
      typeof (input as { requestId: unknown }).requestId === 'string'
        ? (input as { requestId: string }).requestId
        : 'unknown'
    return {
      ok: false,
      failure: fail(requestId, 'INVALID_ARGUMENT', 'IPC payload failed runtime validation')
    }
  }
  return { ok: true, request: parsed.data }
}

export function authorizeRequest(
  request: ProbeRequest,
  context: TrustedContext
): ProbeFailure | null {
  if (!context.senderAuthorized) {
    return fail(request.requestId, 'UNAUTHORIZED', 'IPC sender is not the trusted window')
  }
  // Renderer-supplied workspace IDs are claims, not authorization proof.
  if (request.claimedWorkspaceId !== context.trustedWorkspaceId) {
    return fail(
      request.requestId,
      'UNAUTHORIZED',
      'Claimed workspace is not the Main-held trusted context'
    )
  }
  if (!context.allowedCommands.includes(request.command)) {
    return fail(request.requestId, 'UNKNOWN_COMMAND', 'Command is not on the Main allow-list')
  }
  if (!ALLOWED_COMMANDS.includes(request.command as (typeof ALLOWED_COMMANDS)[number])) {
    return fail(request.requestId, 'UNKNOWN_COMMAND', 'Command is not on the Main allow-list')
  }
  return null
}

export function parsePingPayload(payload: unknown) {
  return pingPayloadSchema.safeParse(payload)
}

export function parseJobStartPayload(payload: unknown) {
  return jobStartPayloadSchema.safeParse(payload)
}

export function parseJobCancelPayload(payload: unknown) {
  return jobCancelPayloadSchema.safeParse(payload)
}
