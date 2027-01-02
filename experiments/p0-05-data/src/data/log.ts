const SECRET_KEYS = /key|secret|passphrase|token|credential/i

export function redact(value: unknown): unknown {
  if (typeof value === 'string') {
    return value.length > 64 ? `${value.slice(0, 8)}…` : value
  }
  if (!value || typeof value !== 'object') {
    return value
  }
  if (Array.isArray(value)) {
    return value.map((item) => redact(item))
  }
  const output: Record<string, unknown> = {}
  for (const [key, entry] of Object.entries(value)) {
    output[key] = SECRET_KEYS.test(key) ? '[redacted]' : redact(entry)
  }
  return output
}

export function experimentLog(event: string, fields: Record<string, unknown> = {}): void {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    module: 'p0-05-data',
    event,
    ...(redact(fields) as Record<string, unknown>)
  })
  console.log(line)
}
