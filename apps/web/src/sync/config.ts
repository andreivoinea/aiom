export interface FirebaseConfig {
  readonly apiKey: string;
  readonly authDomain: string;
  readonly projectId: string;
  readonly appId: string;
}

/** The Firebase web config, or `undefined` (local-only mode) when any value is missing. */
export const firebaseConfig = (
  env: Partial<Record<keyof ImportMetaEnv, string>>,
): FirebaseConfig | undefined => {
  const apiKey = env.VITE_FIREBASE_API_KEY;
  const authDomain = env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = env.VITE_FIREBASE_PROJECT_ID;
  const appId = env.VITE_FIREBASE_APP_ID;
  if (!apiKey || !authDomain || !projectId || !appId) return undefined;
  return { apiKey, authDomain, projectId, appId };
};

/** Connect to the Firebase Local Emulator Suite instead of the real project (dev and tests). */
export const usesEmulators = (
  env: Partial<Record<keyof ImportMetaEnv, string>>,
): boolean => env.VITE_FIREBASE_EMULATORS === 'true';
