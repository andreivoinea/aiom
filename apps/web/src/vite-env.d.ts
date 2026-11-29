// Firebase web config (see .env.example). All empty: the app runs local-only.
interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  /** `true`: use the Firebase Local Emulator Suite (`.env.emulators`; dev and tests only). */
  readonly VITE_FIREBASE_EMULATORS?: string;
}
