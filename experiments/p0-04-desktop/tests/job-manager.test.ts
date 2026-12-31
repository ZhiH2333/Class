import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { JobManager } from '../src/main/job-manager'

function writeWorker(): string {
  const dir = mkdtempSync(join(tmpdir(), 'p0-04-worker-'))
  const file = join(dir, 'cpu-worker.cjs')
  writeFileSync(
    file,
    `
const { parentPort } = require('node:worker_threads')
function isPrime(value) {
  if (value < 2) return false
  for (let i = 2; i * i <= value; i += 1) if (value % i === 0) return false
  return true
}
let cancelledJobId = null
parentPort.on('message', (message) => {
  if (message.type === 'cancel') {
    cancelledJobId = message.jobId
    return
  }
  const { jobId, generation, iterations } = message
  let primes = 0
  let n = 2
  const step = () => {
    if (cancelledJobId === jobId) {
      parentPort.postMessage({ type: 'cancelled', jobId, generation })
      return
    }
    const limit = Math.min(iterations, n + 20000)
    for (; n <= limit; n += 1) if (isPrime(n)) primes += 1
    if (n <= iterations) {
      parentPort.postMessage({ type: 'progress', jobId, generation, n })
      setImmediate(step)
      return
    }
    parentPort.postMessage({ type: 'done', jobId, generation, primes })
  }
  step()
})
`
  )
  return file
}

async function waitFor(predicate: () => boolean, timeoutMs = 8000): Promise<void> {
  const started = Date.now()
  while (!predicate()) {
    if (Date.now() - started > timeoutMs) throw new Error('timeout')
    await new Promise((resolve) => setTimeout(resolve, 30))
  }
}

describe('JobManager worker lifecycle', () => {
  it('completes a job and releases the worker', async () => {
    const manager = new JobManager(writeWorker())
    await manager.start('job-a', 40_000)
    await waitFor(() => manager.snapshot().lastStatus === 'completed')
    const snapshot = manager.snapshot()
    expect(snapshot.lastAcceptedJobId).toBe('job-a')
    expect(snapshot.activeWorkerCount).toBe(0)
    await manager.dispose()
  })

  it('cancels a running job and releases the worker', async () => {
    const manager = new JobManager(writeWorker())
    await manager.start('job-cancel', 3_000_000)
    await manager.cancel('job-cancel')
    await waitFor(() => manager.snapshot().activeWorkerCount === 0)
    expect(manager.snapshot().lastStatus).toBe('cancelled')
    expect(manager.snapshot().cancelledCount).toBeGreaterThan(0)
    await manager.dispose()
  })

  it('discards stale results after a newer job starts', async () => {
    const manager = new JobManager(writeWorker())
    await manager.start('job-old', 2_500_000)
    await manager.start('job-new', 30_000)
    await waitFor(() => manager.snapshot().lastAcceptedJobId === 'job-new')
    const snapshot = manager.snapshot()
    expect(snapshot.lastAcceptedJobId).toBe('job-new')
    expect(snapshot.discardedStaleCount).toBeGreaterThan(0)
    expect(snapshot.activeWorkerCount).toBe(0)
    await manager.dispose()
  })
})
