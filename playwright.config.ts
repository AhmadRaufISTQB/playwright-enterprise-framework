import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import os from 'node:os';
import { env } from './src/config/env';

const UI_TESTS = /(ui|e2e|a11y)\/.*\.spec\.ts/;

const allure: ReporterDescription = [
  'allure-playwright',
  {
    resultsDir: 'allure-results',
    detail: true,
    suiteTitle: true,
    environmentInfo: {
      Environment: env.name,
      'Base URL': env.baseURL,
      Node: process.version,
      OS: `${os.platform()} ${os.release()}`,
    },
    categories: [
      { name: 'Contract changes', messageRegex: '.*does not match the schema.*|.*ZodError.*' },
      { name: 'Accessibility violations', messageRegex: '.*Accessibility violations.*' },
      { name: 'Timeouts', messageRegex: '.*(Timeout|timed out).*' },
      { name: 'Assertion failures', matchedStatuses: ['failed'] },
      { name: 'Broken tests', matchedStatuses: ['broken'] },
    ],
  },
];

export default defineConfig({
  testDir: './tests',
  globalSetup: './global-setup.ts',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 4 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  // Known-flaky tests are tagged @quarantine: they stay visible but never block a merge.
  grepInvert: env.includeQuarantined ? undefined : /@quarantine/,

  reporter: env.isCI
    ? [['list'], ['github'], ['blob'], ['junit', { outputFile: 'reports/junit.xml' }], allure]
    : [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'reports/junit.xml' }], allure],

  use: {
    baseURL: env.baseURL,
    testIdAttribute: 'data-testid',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },

  projects: [
    { name: 'api', testDir: './tests/api' },
    { name: 'chromium', testMatch: UI_TESTS, use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chrome', testMatch: UI_TESTS, grep: /@smoke/, use: { ...devices['Pixel 7'] } },
    ...(env.crossBrowser
      ? [
          { name: 'firefox', testMatch: UI_TESTS, use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', testMatch: UI_TESTS, use: { ...devices['Desktop Safari'] } },
        ]
      : []),
  ],

  // Starts the demo store for local and CI runs; skipped when BASE_URL points at a deployed environment.
  webServer: env.startLocalApp
    ? {
        command: 'node demo-app/server.js',
        url: `${env.baseURL}/api/health`,
        env: { PORT: new URL(env.baseURL).port || '3100', TEST_HOOKS: '1' },
        reuseExistingServer: !env.isCI,
        timeout: 30_000,
      }
    : undefined,
});
