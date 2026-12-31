import type { ProbeRequest, ProbeResult } from '../shared/contracts'

declare global {
  interface Window {
    classProbe: {
      invoke(request: ProbeRequest): Promise<ProbeResult>
    }
  }
}

export {}
