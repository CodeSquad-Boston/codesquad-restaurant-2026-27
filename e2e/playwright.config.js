import { defineConfig, devices } from '@playwright/test';

// Playwright starts the API and the React app for you, then runs every *.spec.js in tests/.
// Locally: npm run test:e2e (from the repo root). Needs MongoDB running and `npm run seed` once.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // tests share one seeded database
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'api', testMatch: /api\/.*\.spec\.js/, use: { baseURL: 'http://localhost:4000' } },
    { name: 'chromium', testIgnore: /api\/.*\.spec\.js/, use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testIgnore: /api\/.*\.spec\.js/, use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    { command: 'npm run start -w server', url: 'http://localhost:4000/api/health', reuseExistingServer: !process.env.CI, cwd: '..' },
    { command: 'npm run dev -w client', url: 'http://localhost:5173', reuseExistingServer: !process.env.CI, cwd: '..', env: { VITE_USE_MOCKS: 'false' } },
  ],
});
