// Capture reproducible reference screenshots from the built Storybook in light and dark themes.
// Usage: node scripts/capture-screenshots.mjs [outputDir]   (requires `npm run build-storybook` and Chrome)
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join as pjoin, normalize, resolve } from 'node:path'

const root = resolve('storybook-static')
const port = 6010
const out = resolve(process.argv[2] ?? 'docs/audits/screenshots/after')
mkdirSync(out, { recursive: true })

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
}
const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '')
  let file = pjoin(root, path)
  if (!existsSync(file) || statSync(file).isDirectory()) file = pjoin(file, 'index.html')
  if (!existsSync(file)) {
    res.writeHead(404).end('Not found')
    return
  }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(res)
})
await new Promise((resolveListen) => server.listen(port, '127.0.0.1', resolveListen))

const shots = [
  ['patterns-dashboards--default', 'dashboard', 1440, 1050],
  ['patterns-forms--default', 'forms', 1440, 900],
  ['patterns-data-management--default', 'data-management', 1440, 1050],
  ['patterns-settings--default', 'settings', 1440, 1000],
  ['patterns-authentication--default', 'authentication', 1200, 900],
  ['patterns-monitoring--default', 'monitoring', 1440, 1100],
  ['patterns-complex-states--default', 'complex-states', 1200, 900],
  ['patterns-application-layouts--default', 'application-layout', 1440, 900],
  ['foundations-colors--live', 'colors', 1440, 900],
  ['components-sgalert--danger', 'sg-alert', 1000, 500],
  ['primevue-datatable--default', 'primevue-datatable', 1280, 700],
  ['patterns-dashboards--default', 'dashboard-mobile', 375, 900],
  ['patterns-authentication--default', 'authentication-mobile', 375, 900],
  ['patterns-data-management--default', 'data-management-mobile', 375, 900],
]

const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [id, name, width, height] of shots) {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width, height } })
      await page.goto(`http://127.0.0.1:${port}/iframe.html?id=${id}&viewMode=story`)
      await page.waitForSelector('#storybook-root')
      await page.waitForTimeout(450)
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme)
      await page.waitForTimeout(250)
      await page.screenshot({ path: join(out, `${name}-${theme}.png`) })
      await page.close()
    }
  }
} finally {
  await browser.close()
  server.close()
}
console.log(`Screenshots written to ${out}`)
