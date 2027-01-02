import { app, BrowserWindow, ipcMain } from 'electron'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  INVOKE_CHANNEL,
  TRUSTED_WORKSPACE_ID,
  type ProbeRequest,
  type ProbeResult,
  type RuntimeSnapshot
} from '../shared/contracts'
import { prepareRestartFixture, resumeRestartFixture, runDataSelfTest } from './data-self-test'
import { SafeStorageProtector } from './safe-storage-protector'
import { assertRestartResult, assertSelfTestResult } from './self-test-assert'

let mainWindow: BrowserWindow | null = null

function runtimeMode(): RuntimeSnapshot['mode'] {
  if (app.isPackaged) return 'packaged'
  if (process.env.ELECTRON_RENDERER_URL) return 'development'
  return 'production-preview'
}

function preloadPath(): string {
  const mjs = join(__dirname, '../preload/index.mjs')
  return existsSync(mjs) ? mjs : join(__dirname, '../preload/index.js')
}

function runtimeSnapshot(): RuntimeSnapshot {
  return {
    mode: runtimeMode(),
    packaged: app.isPackaged,
    nativeModuleLoaded: true
  }
}

function evidenceDir(): string {
  const flag = process.argv.find((arg) => arg.startsWith('--p0-05-evidence-dir='))
  return flag ? flag.slice('--p0-05-evidence-dir='.length) : join(process.cwd(), 'evidence')
}

function runtimeDir(): string {
  const flag = process.argv.find((arg) => arg.startsWith('--p0-05-runtime-dir='))
  return flag ? flag.slice('--p0-05-runtime-dir='.length) : join(process.cwd(), 'runtime')
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 880,
    height: 640,
    title: 'Class P0-05 Experiment',
    webPreferences: {
      preload: preloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  })
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  mainWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault()
  })
  void mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
}

function parseRequest(raw: unknown): ProbeRequest | null {
  if (!raw || typeof raw !== 'object') return null
  const value = raw as Record<string, unknown>
  if (typeof value.requestId !== 'string' || typeof value.command !== 'string') return null
  if (value.command !== 'ping' && value.command !== 'runtime' && value.command !== 'self-test') {
    return null
  }
  return {
    requestId: value.requestId,
    command: value.command,
    claimedWorkspaceId: typeof value.claimedWorkspaceId === 'string' ? value.claimedWorkspaceId : undefined
  }
}

async function handleInvoke(event: Electron.IpcMainInvokeEvent, raw: unknown): Promise<ProbeResult> {
  const request = parseRequest(raw)
  if (!request) {
    return { ok: false, requestId: 'unknown', error: { code: 'INVALID_ARGUMENT', message: 'invalid request' } }
  }
  if (!mainWindow || event.sender.id !== mainWindow.webContents.id) {
    return { ok: false, requestId: request.requestId, error: { code: 'UNAUTHORIZED', message: 'untrusted sender' } }
  }
  if (request.claimedWorkspaceId && request.claimedWorkspaceId !== TRUSTED_WORKSPACE_ID) {
    return { ok: false, requestId: request.requestId, error: { code: 'UNAUTHORIZED', message: 'workspace mismatch' } }
  }
  if (request.command === 'runtime' || request.command === 'ping') {
    return { ok: true, requestId: request.requestId, data: runtimeSnapshot() }
  }
  return { ok: false, requestId: request.requestId, error: { code: 'UNKNOWN_COMMAND', message: 'unsupported command' } }
}

async function inspectRendererPrivileges(): Promise<{
  hasRequire: boolean
  hasProcess: boolean
  hasIpcRenderer: boolean
  probeKeys: string[]
  hasSqlite: boolean
}> {
  if (!mainWindow) {
    return {
      hasRequire: true,
      hasProcess: true,
      hasIpcRenderer: true,
      probeKeys: [],
      hasSqlite: true
    }
  }
  return (await mainWindow.webContents.executeJavaScript(`({
    hasRequire: typeof require !== 'undefined',
    hasProcess: typeof process !== 'undefined',
    hasIpcRenderer: typeof window.ipcRenderer !== 'undefined',
    probeKeys: Object.keys(window.classProbe || {}),
    hasSqlite: typeof window.sqlite !== 'undefined'
  })`)) as {
    hasRequire: boolean
    hasProcess: boolean
    hasIpcRenderer: boolean
    probeKeys: string[]
    hasSqlite: boolean
  }
}

function rendererHasNoDatabaseApi(privileges: {
  hasRequire: boolean
  hasProcess: boolean
  hasIpcRenderer: boolean
  probeKeys: string[]
  hasSqlite: boolean
}): boolean {
  return (
    !privileges.hasRequire &&
    !privileges.hasProcess &&
    !privileges.hasIpcRenderer &&
    !privileges.hasSqlite &&
    privileges.probeKeys.length === 1 &&
    privileges.probeKeys[0] === 'invoke'
  )
}

async function runSelfTest(): Promise<void> {
  const outDir = evidenceDir()
  mkdirSync(outDir, { recursive: true })
  const protector = new SafeStorageProtector()
  const data = await runDataSelfTest({ runtimeDir: runtimeDir(), protector })
  const privileges = await inspectRendererPrivileges()
  const result = {
    ...data,
    rendererHasNoDatabaseApi: rendererHasNoDatabaseApi(privileges),
    privileges,
    mode: runtimeMode(),
    packaged: app.isPackaged
  }
  if (process.argv.includes('--p0-05-self-test-inject-failure')) {
    result.encryptedQueryOk = false
  }
  const assertion = assertSelfTestResult(result, runtimeMode())
  writeFileSync(join(outDir, `self-test-${runtimeMode()}.json`), JSON.stringify({ result, assertion }, null, 2))
  if (!assertion.passed) {
    throw new Error(`Self-test assertions failed: ${assertion.failures.join('; ')}`)
  }
}

async function runRestartPrepare(): Promise<void> {
  await prepareRestartFixture({ runtimeDir: runtimeDir(), protector: new SafeStorageProtector() })
}

async function runRestartResume(): Promise<void> {
  const outDir = evidenceDir()
  mkdirSync(outDir, { recursive: true })
  const result = await resumeRestartFixture({
    runtimeDir: runtimeDir(),
    protector: new SafeStorageProtector()
  })
  const assertion = assertRestartResult(result)
  writeFileSync(join(outDir, `self-test-restart-${runtimeMode()}.json`), JSON.stringify({ result, assertion }, null, 2))
  if (!assertion.passed) {
    throw new Error(`Restart assertions failed: ${assertion.failures.join('; ')}`)
  }
}

app.whenReady().then(async () => {
  ipcMain.handle(INVOKE_CHANNEL, handleInvoke)
  createWindow()

  const start = (task: () => Promise<void>) => {
    mainWindow?.webContents.once('did-finish-load', () => {
      setTimeout(() => {
        void task()
          .then(() => app.exit(0))
          .catch((error: unknown) => {
            console.error(error)
            app.exit(1)
          })
      }, 400)
    })
  }

  if (process.argv.includes('--p0-05-self-test')) start(runSelfTest)
  if (process.argv.includes('--p0-05-restart-prepare')) start(runRestartPrepare)
  if (process.argv.includes('--p0-05-restart-resume')) start(runRestartResume)
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
