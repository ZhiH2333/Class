import { Worker } from 'node:worker_threads'
import type { JobSnapshot } from '../shared/contracts'

interface ActiveJob {
  jobId: string
  generation: number
  worker: Worker
}

export class JobManager {
  private currentGeneration = 0
  private active: ActiveJob | null = null
  private lastAcceptedJobId: string | null = null
  private lastAcceptedGeneration: number | null = null
  private lastAcceptedPrimes: number | null = null
  private discardedStaleCount = 0
  private cancelledCount = 0
  private lastStatus: JobSnapshot['lastStatus'] = 'idle'

  constructor(private readonly workerPath: string) {}

  snapshot(): JobSnapshot {
    return {
      currentGeneration: this.currentGeneration,
      activeWorkerCount: this.active ? 1 : 0,
      lastAcceptedJobId: this.lastAcceptedJobId,
      lastAcceptedGeneration: this.lastAcceptedGeneration,
      lastAcceptedPrimes: this.lastAcceptedPrimes,
      discardedStaleCount: this.discardedStaleCount,
      cancelledCount: this.cancelledCount,
      lastStatus: this.lastStatus
    }
  }

  async start(jobId: string, iterations: number): Promise<JobSnapshot> {
    await this.releaseActive('stale-discarded')
    this.currentGeneration += 1
    const generation = this.currentGeneration
    const worker = new Worker(this.workerPath)
    this.active = { jobId, generation, worker }
    this.lastStatus = 'running'

    worker.on('message', (message: { type: string; jobId: string; generation: number; primes?: number }) => {
      if (!this.active || message.jobId !== this.active.jobId) return
      if (message.generation !== this.currentGeneration) {
        this.discardedStaleCount += 1
        this.lastStatus = 'stale-discarded'
        return
      }
      if (message.type === 'cancelled') {
        this.cancelledCount += 1
        this.lastStatus = 'cancelled'
        void this.releaseActive('cancelled')
        return
      }
      if (message.type === 'done') {
        this.lastAcceptedJobId = message.jobId
        this.lastAcceptedGeneration = message.generation
        this.lastAcceptedPrimes = message.primes ?? null
        this.lastStatus = 'completed'
        void this.releaseActive('completed')
      }
    })

    worker.on('error', () => {
      void this.releaseActive('idle')
    })

    worker.postMessage({ type: 'start', jobId, generation, iterations })
    return this.snapshot()
  }

  async cancel(jobId: string): Promise<JobSnapshot> {
    if (!this.active || this.active.jobId !== jobId) {
      return this.snapshot()
    }
    this.active.worker.postMessage({ type: 'cancel', jobId })
    await this.waitForRelease(1500)
    if (this.active?.jobId === jobId) {
      this.cancelledCount += 1
      await this.releaseActive('cancelled')
    }
    return this.snapshot()
  }

  async dispose(): Promise<void> {
    await this.releaseActive('idle')
  }

  private async waitForRelease(timeoutMs: number): Promise<void> {
    const started = Date.now()
    while (this.active && Date.now() - started < timeoutMs) {
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
  }

  private async releaseActive(status: JobSnapshot['lastStatus']): Promise<void> {
    const current = this.active
    this.active = null
    if (!current) return
    if (status === 'stale-discarded') {
      this.discardedStaleCount += 1
    }
    this.lastStatus = status === 'stale-discarded' && this.lastStatus === 'running' ? 'stale-discarded' : this.lastStatus
    await current.worker.terminate()
  }
}
