import { defineConfig } from '@playwright/test';
import { e2eConfig } from './playwright.config';

// The `demo-` project and the emulator flag, set on the build itself: Vite lets the shell's
// VITE_FIREBASE_* override `.env.emulators`, which could point this build at a real project.
const emulatorEnv = {
  VITE_FIREBASE_API_KEY: 'demo-api-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'demo-aiom.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'demo-aiom',
  VITE_FIREBASE_APP_ID: 'demo-app-id',
  VITE_FIREBASE_EMULATORS: 'true',
};

// CI splits the tests over runners, each with its own emulators: E2E_SHARD=<current>/<total>.
const shard = /^(\d+)\/(\d+)$/.exec(process.env.E2E_SHARD ?? '');

// Sign-in and sync against the Firebase emulators, which `pnpm e2e:sync` (repo root) starts.
export default defineConfig(
  e2eConfig('e2e-sync', 'pnpm build --mode emulators', emulatorEnv),
  // One emulator suite, wiped before each test: tests must not overlap. fullyParallel lets CI shard
  // the tests of one file over runners; one worker still runs them one at a time.
  {
    workers: 1,
    fullyParallel: true,
    shard: shard
      ? { current: Number(shard[1]), total: Number(shard[2]) }
      : null,
  },
);
