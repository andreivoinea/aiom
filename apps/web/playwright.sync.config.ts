import { defineConfig } from '@playwright/test';
import { e2eConfig } from './playwright.config';

// Sign-in and sync against the Firebase emulators, which `pnpm e2e:sync` (repo root) starts.
export default defineConfig(
  e2eConfig('e2e-sync', 'pnpm build --mode emulators'),
  // One emulator suite, wiped before each test: tests must not overlap.
  { workers: 1 },
);
