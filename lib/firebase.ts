import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { getAnalytics, Analytics, isSupported } from 'firebase/analytics';

// Safe environment variable retriever supporting Next.js process.env & Vite import.meta.env
const getEnvVar = (key: string): string => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key] as string;
  }
  // Fallback for bundlers exposing import.meta.env
  try {
    const meta = import.meta as unknown as { env?: Record<string, string> };
    if (meta && meta.env) {
      return (meta.env[key] || meta.env[`VITE_${key.replace('NEXT_PUBLIC_', '')}`] || '') as string;
    }
  } catch {
    // Ignore in non-meta environments
  }
  return '';
};

// Next.js client-side public Firebase configuration
const firebaseConfig = {
  apiKey: getEnvVar('NEXT_PUBLIC_FIREBASE_API_KEY'),
  authDomain: getEnvVar('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: getEnvVar('NEXT_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: getEnvVar('NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getEnvVar('NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getEnvVar('NEXT_PUBLIC_FIREBASE_APP_ID'),
  measurementId: getEnvVar('NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID')
};

// Next.js App Router / SSR-safe Firebase Singleton Pattern
const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore with optional custom database ID
const databaseId = getEnvVar('NEXT_PUBLIC_FIREBASE_DATABASE_ID');
const db: Firestore = databaseId ? getFirestore(app, databaseId) : getFirestore(app);

// Initialize Firebase Authentication
const auth: Auth = getAuth(app);

// Browser-safe Analytics initialization (prevents SSR & build-time crashes)
let analytics: Analytics | null = null;
let analyticsPromise: Promise<Analytics | null> = Promise.resolve(null);

if (typeof window !== 'undefined') {
  analyticsPromise = isSupported()
    .then((supported) => {
      if (supported && firebaseConfig.measurementId) {
        analytics = getAnalytics(app);
        return analytics;
      }
      return null;
    })
    .catch((err) => {
      console.warn('Firebase Analytics is not supported or failed to initialize:', err);
      return null;
    });
}

export { app, db, auth, analytics, analyticsPromise, firebaseConfig };
export default app;
