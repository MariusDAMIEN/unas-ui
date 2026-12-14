import { defineConfig } from '@playwright/test'

const PORT = 6007

// End-to-end checks run against the built Storybook. `channel: 'chrome'` uses the Chrome installed on the
// machine and on GitHub-hosted Ubuntu runners, so no browser download is required.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 2,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: 'chrome',
    viewport: { width: 1280, height: 900 },
  },
  webServer: {
    command: `node scripts/serve-static.mjs storybook-static ${PORT}`,
    url: `http://127.0.0.1:${PORT}/iframe.html`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
