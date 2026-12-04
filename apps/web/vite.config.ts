import solid from '@solidjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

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

/**
 * A service worker that opens the app offline. It precaches the app's code, styles, fonts and
 * the icons a page load fetches; game art is cached as pages show it. A new deploy's worker waits
 * until every tab of the app has closed: taking over an open page would drop the old precache that
 * page still loads module chunks from, and Hosting no longer serves them.
 */
const serviceWorker = () =>
  VitePWA({
    registerType: 'prompt',
    // public/manifest.webmanifest is ours; index.html links it.
    manifest: false,
    workbox: {
      // A first visit's page has no worker yet: the first one takes it at once. A later worker
      // still waits for every tab to close, so this never hands a page a newer version.
      clientsClaim: true,
      globPatterns: [
        '**/*.{js,css,html,woff2}',
        'favicon.ico',
        'pwa-64x64.png',
        'manifest.webmanifest',
      ],
      // Never the app shell: Firebase Hosting's reserved URLs (sign-in handler, SDK config) and
      // links to files, such as the footer's /game/NOTICE.txt. Workbox tests path and query
      // together, so the file name must end the path, before any `?`.
      navigateFallbackDenylist: [/^\/__\//, /^[^?]*\/[^/?]+\.[^/?]+(?:\?|$)/],
      runtimeCaching: [
        {
          urlPattern: ({ url, sameOrigin }) =>
            sameOrigin && url.pathname.startsWith('/game/'),
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'game-art' },
        },
      ],
    },
  });

export default defineConfig(({ mode }) => {
  if (mode === 'emulators') checkEmulatorEnv(mode);
  return { plugins: [solid(), tailwindcss(), serviceWorker()] };
});
