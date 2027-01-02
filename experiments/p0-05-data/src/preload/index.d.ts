import type { ProbeRequest, ProbeResult } from '../shared/contracts'

declare global {
  interface Window {
    classProbe: {
      invoke(request: ProbeRequest): Promise<ProbeResult>
    }
    require?: unknown
    process?: unknown
    ipcRenderer?: unknown
  }
}

export {}
