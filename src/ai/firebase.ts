/**
 * Firebase configuration. Keys come from `import.meta.env` (see `.env.example`).
 * Without them `aiAvailable` is false and every AI feature falls back to the offline bank.
 * The SDK itself is imported lazily in `hybrid.ts`, so keyless/offline users never download it.
 */
const E = import.meta.env;

export const firebaseConfig = {
  apiKey: E.VITE_FIREBASE_API_KEY ?? '',
  authDomain: E.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: E.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: E.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: E.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: E.VITE_FIREBASE_APP_ID ?? '',
};

export const recaptchaSiteKey: string = E.VITE_RECAPTCHA_SITE_KEY ?? '';
/** Registered in Firebase console > App Check > Manage debug tokens. Accepted for the hackathon submission. */
export const appCheckDebugToken: string = E.VITE_APPCHECK_DEBUG_TOKEN ?? '';

export const aiAvailable: boolean = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
