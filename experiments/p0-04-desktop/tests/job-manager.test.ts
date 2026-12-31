import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { JobManager } from '../src/main/job-manager'

function writeWorker(source: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'p0-04-worker-'))
  const file = join(dir, 'worker.cjs')
  writeFileSync(file, source)
  return file
}

const cooperativeWorker = `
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

const crashingWorker = `
throw new Error('worker boom')
`

const stubbornWorker = `
const { parentPort } = require('node:worker_threads')
parentPort.on('message', () => {
  const started = Date.now()
  while (Date.now() - started < 10000) {}
})
`

const cancelThenDoneWorker = `
const { parentPort } = require('node:worker_threads')
let current = null
parentPort.on('message', (message) => {
  if (message.type === 'start') {
    current = message
    return
  }
  if (message.type === 'cancel' && current) {
    parentPort.postMessage({
      type: 'done',
      jobId: current.jobId,
      generation: current.generation,
      primes: 99
    })
  }
})
`

const lateMessageWorker = `
const { parentPort } = require('node:worker_threads')
parentPort.on('message', (message) => {
  if (message.type !== 'start') return
  setTimeout(() => {
    parentPort.postMessage({
      type: 'done',
      jobId: message.jobId,
      generation: message.generation,
      primes: 1
    })
  }, 80)
})
`

async function waitFor(predicate: () => boolean, timeoutMs = 8000): Promise<void> {
  const started = Date.now()
  while (!predicate()) {
    if (Date.now() - started > timeoutMs) throw new Error('timeout')
    await new Promise((resolve) => setTimeout(resolve, 30))
  }
}

describe('JobManager worker lifecycle', () => {
  it('completes a job and releases the worker', async () => {
    const manager = new JobManager(writeWorker(cooperativeWorker))
    await manager.start('job-a', 40_000)
    await waitFor(
      () => manager.snapshot().lastStatus === 'completed' && manager.snapshot().liveWorkerCount === 0
    )
    const snapshot = manager.snapshot()
    expect(snapshot.lastAcceptedJobId).toBe('job-a')
    expect(snapshot.liveWorkerCount).toBe(0)
    await manager.dispose()
  })

  it('cancels a running job and waits until the worker actually exits', async () => {
    const manager = new JobManager(writeWorker(cooperativeWorker))
    await manager.start('job-cancel', 3_000_000)
    const cancelled = await manager.cancel('job-cancel')
    expect(cancelled.cancelled).toBe(true)
    expect(cancelled.snapshot.lastStatus).toBe('cancelled')
    expect(cancelled.snapshot.liveWorkerCount).toBe(0)
    expect(cancelled.snapshot.lastAcceptedJobId).not.toBe('job-cancel')
    await manager.dispose()
  })

  it('does not accept a late done message after cancel takes effect', async () => {
    const manager = new JobManager(writeWorker(cancelThenDoneWorker))
    await manager.start('job-cancel-done', 1000)
    const cancelled = await manager.cancel('job-cancel-done')
    expect(cancelled.cancelled).toBe(true)
    expect(cancelled.snapshot.lastStatus).toBe('cancelled')
    expect(cancelled.snapshot.liveWorkerCount).toBe(0)
    expect(cancelled.snapshot.lastAcceptedJobId).toBeNull()
    expect(cancelled.snapshot.lastAcceptedJobId).not.toBe('job-cancel-done')
    await manager.dispose()
  })

  it('rejects invalid or repeated cancel without changing a finished job', async () => {
    const manager = new JobManager(writeWorker(cooperativeWorker))
    const missing = await manager.cancel('missing')
    expect(missing.cancelled).toBe(false)
    await manager.start('job-cancel', 3_000_000)
    await manager.cancel('job-cancel')
    const repeated = await manager.cancel('job-cancel')
    expect(repeated.cancelled).toBe(false)
    expect(manager.snapshot().lastAcceptedJobId).toBeNull()
    await manager.dispose()
  })

  it('serializes concurrent starts and keeps only the latest job', async () => {
    const manager = new JobManager(writeWorker(cooperativeWorker))
    const [first, second] = await Promise.all([
      manager.start('job-one', 2_000_000),
      manager.start('job-two', 30_000)
    ])
    expect(first.currentGeneration).toBe(1)
    expect(second.currentGeneration).toBe(2)
    await waitFor(
      () =>
        manager.snapshot().lastAcceptedJobId === 'job-two' && manager.snapshot().liveWorkerCount === 0
    )
    const snapshot = manager.snapshot()
    expect(snapshot.lastAcceptedJobId).toBe('job-two')
    expect(snapshot.liveWorkerCount).toBe(0)
    await manager.dispose()
  })

  it('lets cancel and start interleave without leaking workers', async () => {
    const manager = new JobManager(writeWorker(cooperativeWorker))
    await manager.start('job-old', 2_500_000)
    const cancelPromise = manager.cancel('job-old')
    const startPromise = manager.start('job-new', 30_000)
    await Promise.all([cancelPromise, startPromise])
    await waitFor(
      () =>
        manager.snapshot().lastAcceptedJobId === 'job-new' && manager.snapshot().liveWorkerCount === 0
    )
    expect(manager.snapshot().liveWorkerCount).toBe(0)
    await manager.dispose()
  })

  it('discards stale results after a newer job starts', async () => {
    const manager = new JobManager(writeWorker(cooperativeWorker))
    await manager.start('job-old', 2_500_000)
    await manager.start('job-new', 30_000)
    await waitFor(
      () =>
        manager.snapshot().lastAcceptedJobId === 'job-new' && manager.snapshot().liveWorkerCount === 0
    )
    const snapshot = manager.snapshot()
    expect(snapshot.lastAcceptedJobId).toBe('job-new')
    expect(snapshot.discardedStaleCount).toBeGreaterThan(0)
    expect(snapshot.liveWorkerCount).toBe(0)
    await manager.dispose()
  })

  it('ignores late messages from a replaced worker', async () => {
    const manager = new JobManager(writeWorker(lateMessageWorker))
    await manager.start('job-old', 1000)
    await manager.start('job-new', 1000)
    await waitFor(
      () =>
        manager.snapshot().lastAcceptedJobId === 'job-new' && manager.snapshot().liveWorkerCount === 0
    )
    await new Promise((resolve) => setTimeout(resolve, 120))
    expect(manager.snapshot().lastAcceptedJobId).toBe('job-new')
    expect(manager.snapshot().liveWorkerCount).toBe(0)
    await manager.dispose()
  })

  it('marks unexpected worker crashes as failed and releases the worker', async () => {
    const manager = new JobManager(writeWorker(crashingWorker))
    await manager.start('job-crash', 1000)
    await waitFor(() => manager.snapshot().liveWorkerCount === 0)
    expect(manager.snapshot().lastStatus).toBe('failed')
    expect(manager.snapshot().lastAcceptedJobId).toBeNull()
    await manager.dispose()
  })

  it('force-terminates a worker that ignores cancel', async () => {
    const manager = new JobManager(writeWorker(stubbornWorker), 200)
    await manager.start('job-stubborn', 1000)
    const cancelled = await manager.cancel('job-stubborn')
    expect(cancelled.cancelled).toBe(true)
    expect(cancelled.snapshot.liveWorkerCount).toBe(0)
    await manager.dispose()
  })
})
