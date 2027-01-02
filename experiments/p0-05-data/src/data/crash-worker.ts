import { openEncryptedDatabase } from './driver'
import { initializeIfEmpty, migrateDatabase } from './migrate'

const dbPath = process.env.P0_05_CRASH_DB
if (!dbPath) {
  process.exit(2)
}

const chunks: Buffer[] = []
for await (const chunk of process.stdin) {
  chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
}
const key = Buffer.concat(chunks)
if (key.length === 0) {
  process.exit(2)
}

const db = openEncryptedDatabase({
  path: dbPath,
  key,
  createIfMissing: true
})
initializeIfEmpty(db)
migrateDatabase(db, { targetVersion: 3, crashAfterPartial: true })
process.exit(0)
