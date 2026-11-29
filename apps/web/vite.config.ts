import solid from '@solidjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

/** An emulators build must never reach a real project, whatever the shell sets. */
const checkEmulatorEnv = (mode: string) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_FIREBASE_');
  if (
    env.VITE_FIREBASE_EMULATORS !== 'true' ||
    env.VITE_FIREBASE_PROJECT_ID?.startsWith('demo-') !== true
  )
    throw new Error(
      `--mode ${mode} needs VITE_FIREBASE_EMULATORS=true and a demo- VITE_FIREBASE_PROJECT_ID`,
    );
};

export default defineConfig(({ mode }) => {
  if (mode === 'emulators') checkEmulatorEnv(mode);
  return { plugins: [solid(), tailwindcss()] };
});
