import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const appFile = join(root, 'src/renderer/src/App.tsx')
const evidenceFile = join(root, 'evidence/hmr-check.json')
const original = readFileSync(appFile, 'utf8')
const marker = 'P0-04 隔离实验窗口'
const updated = 'P0-04 热更新已生效'

if (!original.includes(marker)) {
  console.error('HMR marker missing in App.tsx')
  process.exit(1)
}

const child = spawn(
  'pnpm',
  ['exec', 'electron-vite', 'dev', '--', '--p0-04-hmr-check', `--p0-04-evidence-dir=${join(root, 'evidence')}`],
  {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe']
  }
)

let output = ''
child.stdout.on('data', (chunk) => {
  output += chunk.toString()
})
child.stderr.on('data', (chunk) => {
  output += chunk.toString()
})

function wait(ms) {
  return new Promise((resolveWait) => setTimeout(resolveWait, ms))
}

async function main() {
  await wait(4000)
  writeFileSync(appFile, original.replace(marker, updated))
  const exitCode = await new Promise((resolveExit) => {
    child.on('exit', (code) => resolveExit(code ?? 1))
    setTimeout(() => {
      child.kill('SIGTERM')
      resolveExit(1)
    }, 20000)
  })
  writeFileSync(appFile, original)
  writeFileSync(join(root, 'evidence/hmr-dev-log.txt'), output)

  let assertionPassed = false
  try {
    const evidence = JSON.parse(readFileSync(evidenceFile, 'utf8'))
    assertionPassed = evidence?.assertion?.passed === true && evidence?.changed === true
  } catch {
    assertionPassed = false
  }

  if (exitCode !== 0 || !assertionPassed) {
    console.error('HMR check failed')
    process.exit(1)
  }
}

main().catch((error) => {
  writeFileSync(appFile, original)
  child.kill('SIGTERM')
  console.error(error)
  process.exit(1)
})
