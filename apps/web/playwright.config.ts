import { defineConfig, devices } from '@playwright/test';

// Parallel agents on one machine run e2e at once: give each its own E2E_PORT.
const port = Number(process.env.E2E_PORT ?? '4173');
const baseURL = `http://localhost:${String(port)}`;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm build && pnpm preview --port ${String(port)} --strictPort`,
    url: baseURL,
    // Never test a server this run did not start; a busy port fails via --strictPort.
    reuseExistingServer: false,
  },
});
