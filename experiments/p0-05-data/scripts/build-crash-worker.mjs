import { mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outfile = process.argv[2] ? resolve(process.argv[2]) : join(root, 'tmp-data', 'crash-worker.mjs')

mkdirSync(dirname(outfile), { recursive: true })

await build({
  configFile: false,
  logLevel: 'error',
  build: {
    ssr: true,
    target: 'node20',
    outDir: dirname(outfile),
    emptyOutDir: false,
    minify: false,
    lib: {
      entry: join(root, 'src/data/crash-worker.ts'),
      formats: ['es'],
      fileName: () => outfile.slice(dirname(outfile).length + 1)
    },
    rollupOptions: {
      external: ['better-sqlite3-multiple-ciphers', 'kysely', /^node:/]
    }
  }
})

console.log(outfile)
