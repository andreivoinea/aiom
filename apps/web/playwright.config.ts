import { defineConfig, devices } from '@playwright/test';

// Parallel agents on one machine run e2e at once: give each its own E2E_PORT.
const port = Number(process.env.E2E_PORT ?? '4173');
// The emulators' host: on `localhost` (another site) the Auth emulator's iframe ran in its own
// process, and Chromium's first popup sign-in hung because that iframe's script never loaded.
const baseURL = `http://127.0.0.1:${String(port)}`;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm build && pnpm preview --host 127.0.0.1 --port ${String(port)} --strictPort`,
    url: baseURL,
    // Never test a server this run did not start; a busy port fails via --strictPort.
    reuseExistingServer: false,
  },
});
