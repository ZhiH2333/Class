import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const evidenceDir = join(root, 'evidence/negative')
const electronBin = join(root, 'node_modules/.bin/electron')

if (!existsSync(join(root, 'out/main/index.js'))) {
  console.error('Production build missing; run pnpm build first')
  process.exit(1)
}

mkdirSync(evidenceDir, { recursive: true })

const child = spawn(
  electronBin,
  [
    './out/main/index.js',
    '--p0-05-self-test',
    '--p0-05-self-test-inject-failure',
    `--p0-05-evidence-dir=${evidenceDir}`,
    `--p0-05-runtime-dir=${join(root, 'runtime/negative')}`
  ],
  { cwd: root, stdio: 'inherit' }
)

child.on('exit', (code) => {
  const evidencePath = join(evidenceDir, 'self-test-production-preview.json')
  if (code === 0) {
    console.error('Negative self-test unexpectedly succeeded')
    process.exit(1)
  }
  if (!existsSync(evidencePath)) {
    console.error('Negative self-test did not retain diagnostic evidence')
    process.exit(1)
  }
  const evidence = JSON.parse(readFileSync(evidencePath, 'utf8'))
  if (evidence?.assertion?.passed !== false) {
    console.error('Negative self-test evidence did not record assertion failure')
    process.exit(1)
  }
  console.log('Negative self-test failed as expected')
  process.exit(0)
})
