import { contextBridge, ipcRenderer } from 'electron'
import { INVOKE_CHANNEL, type ProbeRequest, type ProbeResult } from '../shared/contracts'

const api = {
  invoke(request: ProbeRequest): Promise<ProbeResult> {
    return ipcRenderer.invoke(INVOKE_CHANNEL, request)
  }
}

contextBridge.exposeInMainWorld('classProbe', api)
