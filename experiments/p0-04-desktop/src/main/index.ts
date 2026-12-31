import { app, BrowserWindow, ipcMain } from 'electron'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  ALLOWED_COMMANDS,
  INVOKE_CHANNEL,
  TRUSTED_WORKSPACE_ID,
  type ProbeResult,
  type RuntimeSnapshot
} from '../shared/contracts'
import { JobManager } from './job-manager'
import { assertHmrResult, assertSelfTestResult } from './self-test-assert'
import {
  authorizeRequest,
  fail,
  parseJobCancelPayload,
  parseJobStartPayload,
  parsePingPayload,
  parseRequest
} from './validate'

let mainWindow: BrowserWindow | null = null
let jobs: JobManager | null = null

function runtimeMode(): RuntimeSnapshot['mode'] {
  if (app.isPackaged) return 'packaged'
  if (process.env.ELECTRON_RENDERER_URL) return 'development'
  return 'production-preview'
}

function workerPath(): string {
  const bundled = join(__dirname, 'cpuWorker.js')
  return bundled.replace('app.asar', 'app.asar.unpacked')
}

function preloadPath(): string {
  return join(__dirname, '../preload/index.js')
}

function redactPath(value: string): string {
  return value.replace(app.getAppPath(), '<app>').replace(process.cwd(), '<cwd>')
}

function runtimeSnapshot(): RuntimeSnapshot {
  return {
    mode: runtimeMode(),
    packaged: app.isPackaged,
    workerPath: redactPath(workerPath()),
    preloadPath: redactPath(preloadPath())
  }
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 980,
    height: 760,
    title: 'Class P0-04 Experiment',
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

  if (process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    void mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

async function handleInvoke(event: Electron.IpcMainInvokeEvent, raw: unknown): Promise<ProbeResult> {
  const parsed = parseRequest(raw)
  if (!parsed.ok) return parsed.failure

  const unauthorized = authorizeRequest(parsed.request, {
    trustedWorkspaceId: TRUSTED_WORKSPACE_ID,
    allowedCommands: ALLOWED_COMMANDS,
    senderAuthorized: Boolean(mainWindow && event.sender.id === mainWindow.webContents.id)
  })
  if (unauthorized) return unauthorized

  const { request } = parsed
  try {
    if (request.command === 'ping') {
      const payload = parsePingPayload(request.payload)
      if (!payload.success) {
        return fail(request.requestId, 'INVALID_ARGUMENT', 'ping payload is invalid')
      }
      return {
        ok: true,
        requestId: request.requestId,
        data: { pong: payload.data.nonce, trustedWorkspaceId: TRUSTED_WORKSPACE_ID }
      }
    }

    if (request.command === 'runtime.snapshot') {
      return { ok: true, requestId: request.requestId, data: runtimeSnapshot() }
    }

    if (!jobs) {
      return fail(request.requestId, 'INTERNAL', 'Job manager is not ready')
    }

    if (request.command === 'job.snapshot') {
      return { ok: true, requestId: request.requestId, data: jobs.snapshot() }
    }

    if (request.command === 'job.start') {
      const payload = parseJobStartPayload(request.payload)
      if (!payload.success) {
        return fail(request.requestId, 'INVALID_ARGUMENT', 'job.start payload is invalid')
      }
      const snapshot = await jobs.start(payload.data.jobId, payload.data.iterations)
      return { ok: true, requestId: request.requestId, data: snapshot }
    }

    if (request.command === 'job.cancel') {
      const payload = parseJobCancelPayload(request.payload)
      if (!payload.success) {
        return fail(request.requestId, 'INVALID_ARGUMENT', 'job.cancel payload is invalid')
      }
      const cancelled = await jobs.cancel(payload.data.jobId)
      if (!cancelled.cancelled) {
        return fail(request.requestId, 'CANCELLED', cancelled.reason ?? 'Cancel failed')
      }
      return { ok: true, requestId: request.requestId, data: cancelled.snapshot }
    }

    return fail(request.requestId, 'UNKNOWN_COMMAND', 'Command is not on the Main allow-list')
  } catch {
    return fail(request.requestId, 'INTERNAL', 'Main failed to complete the probe request')
  }
}

async function runHmrCheck(): Promise<void> {
  if (!mainWindow) throw new Error('Window missing')
  const evidenceFlag = process.argv.find((arg) => arg.startsWith('--p0-04-evidence-dir='))
  const outDir = evidenceFlag
    ? evidenceFlag.slice('--p0-04-evidence-dir='.length)
    : join(process.cwd(), 'evidence')
  mkdirSync(outDir, { recursive: true })
  const readTitle = async (): Promise<string> =>
    mainWindow!.webContents.executeJavaScript(`document.querySelector('h1')?.textContent || ''`)
  const before = await readTitle()
  const started = Date.now()
  let after = before
  while (Date.now() - started < 15000) {
    after = await readTitle()
    if (after && after !== before) break
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  await new Promise((resolve) => setTimeout(resolve, 500))
  const paintedTitle = await readTitle()
  mainWindow.webContents.invalidate()
  await mainWindow.webContents.capturePage()
  await new Promise((resolve) => setTimeout(resolve, 200))
  const image = await mainWindow.webContents.capturePage()
  const payload = {
    before,
    after: paintedTitle || after,
    changed: (paintedTitle || after) !== before,
    pid: process.pid
  }
  const assertion = assertHmrResult(payload)
  writeFileSync(join(outDir, 'hmr-check.json'), JSON.stringify({ ...payload, assertion }, null, 2))
  writeFileSync(join(outDir, 'hmr-after.png'), image.toPNG())
  if (!assertion.passed) {
    console.error(assertion.failures.join('\n'))
    app.exit(1)
    return
  }
  app.quit()
}

async function runSelfTest(): Promise<void> {
  if (!mainWindow) throw new Error('Window missing')
  const result = await mainWindow.webContents.executeJavaScript(`
    (async () => {
      const invoke = (request) => window.classProbe.invoke(request)
      const ping = await invoke({
        requestId: 'self-ping',
        claimedWorkspaceId: 'ws-demo',
        command: 'ping',
        payload: { nonce: 'n-1' }
      })
      const invalid = await invoke({
        requestId: 'self-invalid',
        claimedWorkspaceId: 'ws-demo',
        command: 'ping',
        payload: { nonce: 12 }
      })
      const unauthorized = await invoke({
        requestId: 'self-unauth',
        claimedWorkspaceId: 'ws-forged',
        command: 'ping',
        payload: { nonce: 'n-2' }
      })
      const unknown = await invoke({
        requestId: 'self-unknown',
        claimedWorkspaceId: 'ws-demo',
        command: 'fs.read',
        payload: {}
      })
      const privileges = {
        hasRequire: typeof require !== 'undefined',
        hasProcess: typeof process !== 'undefined',
        hasIpcRenderer: typeof window.ipcRenderer !== 'undefined',
        probeKeys: Object.keys(window.classProbe || {})
      }
      for (let i = 0; i < 40 && !document.querySelector('h1'); i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
      const started = await invoke({
        requestId: 'self-job',
        claimedWorkspaceId: 'ws-demo',
        command: 'job.start',
        payload: { jobId: 'job-slow', iterations: 2400000 }
      })
      const counterButton = document.querySelector('button')
      if (counterButton) {
        counterButton.dispatchEvent(new MouseEvent('click', { bubbles: true }))
        counterButton.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      }
      await new Promise((resolve) => setTimeout(resolve, 50))
      const counterText = counterButton ? counterButton.textContent : null
      const cancelled = await invoke({
        requestId: 'self-cancel',
        claimedWorkspaceId: 'ws-demo',
        command: 'job.cancel',
        payload: { jobId: 'job-slow' }
      })
      const staleStart = await invoke({
        requestId: 'self-stale-old',
        claimedWorkspaceId: 'ws-demo',
        command: 'job.start',
        payload: { jobId: 'job-old', iterations: 2400000 }
      })
      const freshStart = await invoke({
        requestId: 'self-stale-new',
        claimedWorkspaceId: 'ws-demo',
        command: 'job.start',
        payload: { jobId: 'job-new', iterations: 40000 }
      })
      let snapshot = await invoke({
        requestId: 'self-snapshot-wait',
        claimedWorkspaceId: 'ws-demo',
        command: 'job.snapshot'
      })
      for (let i = 0; i < 80; i += 1) {
        if (snapshot.ok && snapshot.data.lastAcceptedJobId === 'job-new' && snapshot.data.activeWorkerCount === 0) break
        await new Promise((resolve) => setTimeout(resolve, 50))
        snapshot = await invoke({
          requestId: 'self-snapshot-wait-' + i,
          claimedWorkspaceId: 'ws-demo',
          command: 'job.snapshot'
        })
      }
      const runtime = await invoke({
        requestId: 'self-runtime',
        claimedWorkspaceId: 'ws-demo',
        command: 'runtime.snapshot'
      })
      return {
        ping,
        invalid,
        unauthorized,
        unknown,
        privileges,
        started,
        counterText,
        cancelled,
        staleStart,
        freshStart,
        snapshot,
        runtime
      }
    })()
  `)

  const image = await mainWindow.webContents.capturePage()
  const evidenceFlag = process.argv.find((arg) => arg.startsWith('--p0-04-evidence-dir='))
  const outDir = evidenceFlag
    ? evidenceFlag.slice('--p0-04-evidence-dir='.length)
    : join(process.cwd(), 'evidence')
  mkdirSync(outDir, { recursive: true })
  const stamp = runtimeMode()
  const injectable = result as Record<string, unknown>
  if (process.argv.includes('--p0-04-self-test-inject-failure')) {
    injectable.ping = { ok: false, requestId: 'injected', error: { code: 'INTERNAL', message: 'injected failure' } }
  }
  const assertion = assertSelfTestResult(injectable, stamp)
  const evidence = { result: injectable, assertion, mode: stamp }
  writeFileSync(join(outDir, `self-test-${stamp}.json`), JSON.stringify(evidence, null, 2))
  writeFileSync(join(outDir, `self-test-${stamp}.png`), image.toPNG())
  if (!assertion.passed) {
    throw new Error(`Self-test assertions failed: ${assertion.failures.join('; ')}`)
  }
}

app.whenReady().then(async () => {
  jobs = new JobManager(workerPath())
  ipcMain.handle(INVOKE_CHANNEL, handleInvoke)
  createWindow()

  if (process.argv.includes('--p0-04-self-test')) {
    mainWindow?.webContents.once('did-finish-load', () => {
      setTimeout(() => {
        void runSelfTest()
          .then(() => {
            app.exit(0)
          })
          .catch((error: unknown) => {
            console.error(error)
            app.exit(1)
          })
      }, 800)
    })
  }

  if (process.argv.includes('--p0-04-hmr-check')) {
    mainWindow?.webContents.once('did-finish-load', () => {
      void runHmrCheck().catch((error: unknown) => {
        console.error(error)
        app.exit(1)
      })
    })
  }
})

app.on('window-all-closed', () => {
  void jobs?.dispose()
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  void jobs?.dispose()
})
