import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

/**
 * End-to-end checks of the public site. Starts the dev server unless one is
 * already running (set E2E_BASE_URL to test a deployed preview instead).
 * PLAYWRIGHT_CHROMIUM_PATH lets a machine with a preinstalled browser use it.
 */
const baseURL = process.env.E2E_BASE_URL || 'http://localhost:3000'
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : 2,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    locale: 'ar',
    trace: 'off',
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: 'npm run dev', url: baseURL, reuseExistingServer: true, timeout: 180_000 },
})
