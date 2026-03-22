import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E configuration for the Call Me e-commerce platform.
 * Runs against all three Next.js apps.
 *
 * Usage:
 *   npx playwright test                    # Run all E2E tests
 *   npx playwright test --project=front    # Run only callme-front tests
 *   npx playwright test --project=pos      # Run only callme-pos tests
 *   npx playwright test --ui               # Open Playwright UI
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { open: 'never' }],
    ['list'],
  ],
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    locale: 'en-US',
  },

  projects: [
    // ── callme-front (Web Store) ──
    {
      name: 'front',
      testDir: './e2e/front',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:3000',
      },
    },
    {
      name: 'front-mobile',
      testDir: './e2e/front',
      use: {
        ...devices['iPhone 14'],
        baseURL: 'http://localhost:3000',
      },
    },

    // ── callme-dashboard ──
    {
      name: 'dashboard',
      testDir: './e2e/dashboard',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:3001',
      },
    },

    // ── callme-pos ──
    {
      name: 'pos',
      testDir: './e2e/pos',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:3002',
      },
    },
    {
      name: 'pos-tablet',
      testDir: './e2e/pos',
      use: {
        ...devices['iPad Pro 11'],
        baseURL: 'http://localhost:3002',
      },
    },
  ],

  /* Run dev servers before E2E tests */
  webServer: [
    {
      command: 'cd callme-front && pnpm dev --port 3000',
      port: 3000,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'cd callme-dashboard && pnpm dev --port 3001',
      port: 3001,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'cd callme-pos && pnpm dev --port 3002',
      port: 3002,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
