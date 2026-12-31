import { describe, expect, it } from 'vitest'
import { ALLOWED_COMMANDS, TRUSTED_WORKSPACE_ID } from '../src/shared/contracts'
import { authorizeRequest, parsePingPayload, parseRequest } from '../src/main/validate'

const trusted = {
  trustedWorkspaceId: TRUSTED_WORKSPACE_ID,
  allowedCommands: ALLOWED_COMMANDS,
  senderAuthorized: true
}

describe('IPC runtime validation', () => {
  it('accepts a well-formed request envelope', () => {
    const parsed = parseRequest({
      requestId: 'r1',
      claimedWorkspaceId: 'ws-demo',
      command: 'ping',
      payload: { nonce: 'n1' }
    })
    expect(parsed.ok).toBe(true)
  })

  it('rejects invalid envelopes', () => {
    const parsed = parseRequest({ requestId: '', command: 'ping' })
    expect(parsed.ok).toBe(false)
    if (!parsed.ok) expect(parsed.failure.error.code).toBe('INVALID_ARGUMENT')
  })

  it('rejects forged workspace claims even when the payload is otherwise valid', () => {
    const failure = authorizeRequest(
      {
        requestId: 'r2',
        claimedWorkspaceId: 'ws-forged',
        command: 'ping',
        payload: { nonce: 'n1' }
      },
      trusted
    )
    expect(failure?.error.code).toBe('UNAUTHORIZED')
  })

  it('rejects unauthorized senders', () => {
    const failure = authorizeRequest(
      {
        requestId: 'r3',
        claimedWorkspaceId: 'ws-demo',
        command: 'ping'
      },
      { ...trusted, senderAuthorized: false }
    )
    expect(failure?.error.code).toBe('UNAUTHORIZED')
  })

  it('rejects unknown commands', () => {
    const failure = authorizeRequest(
      {
        requestId: 'r4',
        claimedWorkspaceId: 'ws-demo',
        command: 'fs.read'
      },
      trusted
    )
    expect(failure?.error.code).toBe('UNKNOWN_COMMAND')
  })

  it('rejects invalid ping payloads at runtime', () => {
    expect(parsePingPayload({ nonce: 12 }).success).toBe(false)
    expect(parsePingPayload({ nonce: 'ok' }).success).toBe(true)
  })
})
