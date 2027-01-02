import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resetExperimentRuntimeDir } from './safe-runtime.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const evidenceDir = join(root, 'evidence')
const runtimeDir = join(root, 'runtime')
const macApp = join(root, 'release/mac-arm64/ClassP05Experiment.app/Contents/MacOS/ClassP05Experiment')
const winExe = join(root, 'release/win-unpacked/ClassP05Experiment.exe')
const binary = process.platform === 'win32' ? winExe : macApp

if (!existsSync(binary)) {
  console.error('Packaged binary not found')
  process.exit(1)
}

resetExperimentRuntimeDir(runtimeDir, root)
mkdirSync(evidenceDir, { recursive: true })

function run(args) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(binary, args, { stdio: 'inherit' })
    child.on('exit', (code) => {
      if (code === 0) resolvePromise()
      else reject(new Error(`packaged process exited ${code}`))
    })
  })
}

try {
  await run([
    '--p0-05-self-test',
    `--p0-05-evidence-dir=${evidenceDir}`,
    `--p0-05-runtime-dir=${join(runtimeDir, 'self-test')}`
  ])
  const evidence = JSON.parse(readFileSync(join(evidenceDir, 'self-test-packaged.json'), 'utf8'))
  if (evidence?.assertion?.passed !== true) {
    throw new Error('packaged self-test assertions failed')
  }

  await run([
    '--p0-05-restart-prepare',
    `--p0-05-runtime-dir=${join(runtimeDir, 'restart')}`
  ])
  await run([
    '--p0-05-restart-resume',
    `--p0-05-evidence-dir=${evidenceDir}`,
    `--p0-05-runtime-dir=${join(runtimeDir, 'restart')}`
  ])
  const restart = JSON.parse(readFileSync(join(evidenceDir, 'self-test-restart-packaged.json'), 'utf8'))
  if (restart?.assertion?.passed !== true) {
    throw new Error('packaged restart assertions failed')
  }
  process.exit(0)
} catch (error) {
  console.error(error instanceof Error ? error.message : 'packaged self-test failed')
  process.exit(1)
}
