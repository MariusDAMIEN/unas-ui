// Enforces the gzip size budgets documented in Resources → Performance. Run after `npm run build`.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const BUDGETS = {
  'index.js': 30_000,
  'effects.js': 5_000,
  'charts.js': 8_000,
  'ai.js': 6_000,
  'style.css': 62_000,
}

let failed = false
for (const [file, budget] of Object.entries(BUDGETS)) {
  const size = gzipSync(readFileSync(join('dist', file)), { level: 9 }).length
  const ok = size <= budget
  failed ||= !ok
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${file.padEnd(11)} ${size} B gzip (budget ${budget} B)`)
}
if (failed) process.exit(1)
