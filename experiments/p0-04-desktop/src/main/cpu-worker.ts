import { parentPort } from 'node:worker_threads'

interface StartMessage {
  type: 'start'
  jobId: string
  generation: number
  iterations: number
}

interface CancelMessage {
  type: 'cancel'
  jobId: string
}

function isPrime(value: number): boolean {
  if (value < 2) return false
  for (let i = 2; i * i <= value; i += 1) {
    if (value % i === 0) return false
  }
  return true
}

let cancelledJobId: string | null = null

parentPort?.on('message', (message: StartMessage | CancelMessage) => {
  if (message.type === 'cancel') {
    cancelledJobId = message.jobId
    return
  }

  const { jobId, generation, iterations } = message
  let primes = 0
  let n = 2

  const step = (): void => {
    if (cancelledJobId === jobId) {
      parentPort?.postMessage({ type: 'cancelled', jobId, generation })
      return
    }
    const limit = Math.min(iterations, n + 20_000)
    for (; n <= limit; n += 1) {
      if (isPrime(n)) primes += 1
    }
    if (n <= iterations) {
      parentPort?.postMessage({ type: 'progress', jobId, generation, n })
      setImmediate(step)
      return
    }
    parentPort?.postMessage({ type: 'done', jobId, generation, primes })
  }

  step()
})
