import { Worker } from 'node:worker_threads'
import type { JobSnapshot } from '../shared/contracts'

interface ActiveJob {
  jobId: string
  generation: number
  worker: Worker
}

interface WorkerMessage {
  type: string
  jobId: string
  generation: number
  primes?: number
}

export interface CancelResult {
  cancelled: boolean
  snapshot: JobSnapshot
  reason?: string
}

export class JobManager {
  private currentGeneration = 0
  private active: ActiveJob | null = null
  private readonly liveWorkers = new Set<Worker>()
  private lastAcceptedJobId: string | null = null
  private lastAcceptedGeneration: number | null = null
  private lastAcceptedPrimes: number | null = null
  private discardedStaleCount = 0
  private cancelledCount = 0
  private lastStatus: JobSnapshot['lastStatus'] = 'idle'
  private readonly cancelledGenerations = new Set<number>()
  private queue: Promise<unknown> = Promise.resolve()

  constructor(
    private readonly workerPath: string,
    private readonly cancelTimeoutMs = 1500
  ) {}

  snapshot(): JobSnapshot {
    return {
      currentGeneration: this.currentGeneration,
      activeWorkerCount: this.liveWorkers.size,
      liveWorkerCount: this.liveWorkers.size,
      lastAcceptedJobId: this.lastAcceptedJobId,
      lastAcceptedGeneration: this.lastAcceptedGeneration,
      lastAcceptedPrimes: this.lastAcceptedPrimes,
      discardedStaleCount: this.discardedStaleCount,
      cancelledCount: this.cancelledCount,
      lastStatus: this.lastStatus
    }
  }

  start(jobId: string, iterations: number): Promise<JobSnapshot> {
    return this.enqueue(() => this.startExclusive(jobId, iterations))
  }

  cancel(jobId: string): Promise<CancelResult> {
    return this.enqueue(() => this.cancelExclusive(jobId))
  }

  dispose(): Promise<void> {
    return this.enqueue(() => this.disposeExclusive())
  }

  private enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const run = this.queue.then(operation, operation)
    this.queue = run.then(
      () => undefined,
      () => undefined
    )
    return run
  }

  private async startExclusive(jobId: string, iterations: number): Promise<JobSnapshot> {
    if (this.active) {
      this.discardedStaleCount += 1
      await this.stopJob(this.active, 'stale-discarded')
    }

    this.currentGeneration += 1
    const generation = this.currentGeneration
    const worker = new Worker(this.workerPath)
    const job: ActiveJob = { jobId, generation, worker }
    this.active = job
    this.liveWorkers.add(worker)
    this.lastStatus = 'running'
    this.bindWorker(job)
    worker.postMessage({ type: 'start', jobId, generation, iterations })
    return this.snapshot()
  }

  private async cancelExclusive(jobId: string): Promise<CancelResult> {
    if (!this.active || this.active.jobId !== jobId) {
      return {
        cancelled: false,
        snapshot: this.snapshot(),
        reason: 'No matching active job to cancel'
      }
    }

    const job = this.active
    // Cancel takes effect as soon as Main accepts the request for this generation.
    // A later done message for the same generation must not be accepted.
    this.cancelledGenerations.add(job.generation)
    this.lastStatus = 'cancelled'
    job.worker.postMessage({ type: 'cancel', jobId })
    const exited = await this.waitForExit(job.worker, this.cancelTimeoutMs)
    if (!exited) {
      await this.stopJob(job, 'cancelled')
    } else if (this.active?.worker === job.worker) {
      this.active = null
    }

    if (this.liveWorkers.has(job.worker)) {
      return {
        cancelled: false,
        snapshot: this.snapshot(),
        reason: 'Worker did not terminate after cancel'
      }
    }

    this.cancelledCount += 1
    this.lastStatus = 'cancelled'
    return { cancelled: true, snapshot: this.snapshot() }
  }

  private async disposeExclusive(): Promise<void> {
    if (this.active) {
      await this.stopJob(this.active, this.lastStatus === 'running' ? 'idle' : this.lastStatus)
    }
    await Promise.all([...this.liveWorkers].map((worker) => this.terminateAndWait(worker)))
  }

  private bindWorker(job: ActiveJob): void {
    const { worker, jobId, generation } = job

    worker.on('message', (message: WorkerMessage) => {
      if (!this.isCurrent(job, message)) {
        this.discardedStaleCount += 1
        return
      }
      if (message.type === 'cancelled') {
        this.lastStatus = 'cancelled'
        void this.enqueue(() => this.stopJob(job, 'cancelled'))
        return
      }
      if (message.type === 'done') {
        if (this.cancelledGenerations.has(job.generation)) {
          this.discardedStaleCount += 1
          return
        }
        this.lastAcceptedJobId = message.jobId
        this.lastAcceptedGeneration = message.generation
        this.lastAcceptedPrimes = message.primes ?? null
        this.lastStatus = 'completed'
        void this.enqueue(() => this.stopJob(job, 'completed'))
      }
    })

    worker.on('error', () => {
      if (this.active?.worker !== worker || this.active.generation !== generation) {
        this.discardedStaleCount += 1
        return
      }
      this.lastStatus = 'failed'
      void this.enqueue(() => this.stopJob(job, 'failed'))
    })

    worker.on('exit', () => {
      this.liveWorkers.delete(worker)
      if (this.active?.worker === worker && this.active.generation === generation) {
        this.active = null
        if (this.lastStatus === 'running') {
          this.lastStatus = 'failed'
        }
      }
    })
  }

  private isCurrent(job: ActiveJob, message: WorkerMessage): boolean {
    return (
      this.active?.worker === job.worker &&
      this.active.generation === job.generation &&
      message.jobId === job.jobId &&
      message.generation === job.generation
    )
  }

  private async stopJob(job: ActiveJob, status: JobSnapshot['lastStatus']): Promise<void> {
    if (this.active?.worker === job.worker && this.active.generation === job.generation) {
      this.active = null
    }
    if (this.liveWorkers.has(job.worker)) {
      this.lastStatus = status
      await this.terminateAndWait(job.worker)
    }
  }

  private async terminateAndWait(worker: Worker): Promise<void> {
    if (!this.liveWorkers.has(worker)) return
    const exited = this.waitForExit(worker, this.cancelTimeoutMs)
    await worker.terminate()
    const didExit = await exited
    if (!didExit && this.liveWorkers.has(worker)) {
      throw new Error('Worker failed to terminate')
    }
  }

  private waitForExit(worker: Worker, timeoutMs: number): Promise<boolean> {
    if (!this.liveWorkers.has(worker)) return Promise.resolve(true)
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        worker.off('exit', onExit)
        resolve(!this.liveWorkers.has(worker))
      }, timeoutMs)
      const onExit = (): void => {
        clearTimeout(timer)
        resolve(true)
      }
      worker.once('exit', onExit)
    })
  }
}
