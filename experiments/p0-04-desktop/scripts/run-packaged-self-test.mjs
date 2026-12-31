import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const evidenceDir = join(root, 'evidence')
const macApp = join(root, 'release/mac-arm64/ClassP04Experiment.app/Contents/MacOS/ClassP04Experiment')
const winExe = join(root, 'release/win-unpacked/ClassP04Experiment.exe')
const binary = process.platform === 'win32' ? winExe : macApp

if (!existsSync(binary)) {
  console.error(`Packaged binary not found: ${binary}`)
  process.exit(1)
}

const child = spawn(binary, ['--p0-04-self-test', `--p0-04-evidence-dir=${evidenceDir}`], {
  stdio: 'inherit'
})

child.on('exit', (code) => {
  process.exit(code ?? 1)
})

