import { deleteApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import type { FirebaseClientConfig } from "@/types/wishit";

const RUNTIME_FIREBASE_KEY = "wishit_firebase_config_v1";

function getEnvConfig(): FirebaseClientConfig | null {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim();
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim();
  if (!apiKey || !projectId || !appId) return null;
  return {
    apiKey,
    authDomain: authDomain || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ||
      `${projectId}.firebasestorage.app`,
    messagingSenderId:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim(),
    appId,
  };
}

export function getRuntimeFirebaseConfig(): FirebaseClientConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(RUNTIME_FIREBASE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FirebaseClientConfig;
    if (parsed?.apiKey && parsed?.projectId && parsed?.appId) {
      return parsed;
    }
  } catch {
    // ignore invalid JSON
  }
  return null;
}

export function getActiveFirebaseConfig(): FirebaseClientConfig | null {
  return getEnvConfig() || getRuntimeFirebaseConfig();
}

export function isFirebaseConfigured(): boolean {
  return Boolean(getActiveFirebaseConfig());
}

export function isEnvFirebaseConfigured(): boolean {
  return Boolean(getEnvConfig());
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;
let cachedAuth: Auth | null = null;
let cachedStorage: FirebaseStorage | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  const cfg = getActiveFirebaseConfig();
  if (!cfg) return null;
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length ? getApps()[0] : initializeApp(cfg);
  return cachedApp;
}

export function getFirebaseDb(): Firestore | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (cachedDb) return cachedDb;
  cachedDb = getFirestore(app);
  return cachedDb;
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (cachedAuth) return cachedAuth;
  cachedAuth = getAuth(app);
  return cachedAuth;
}

export function getFirebaseStorage(): FirebaseStorage | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (cachedStorage) return cachedStorage;
  cachedStorage = getStorage(app);
  return cachedStorage;
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export async function saveRuntimeFirebaseConfig(cfg: FirebaseClientConfig) {
  if (typeof window === "undefined") return;
  localStorage.setItem(RUNTIME_FIREBASE_KEY, JSON.stringify(cfg));
  if (cachedApp) {
    try {
      await deleteApp(cachedApp);
    } catch {
      // ignore
    }
  }
  cachedApp = null;
  cachedDb = null;
  cachedAuth = null;
  cachedStorage = null;
}

export async function clearRuntimeFirebaseConfig() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(RUNTIME_FIREBASE_KEY);
  if (cachedApp) {
    try {
      await deleteApp(cachedApp);
    } catch {
      // ignore
    }
  }
  cachedApp = null;
  cachedDb = null;
  cachedAuth = null;
  cachedStorage = null;
}

/**
 * Recursively removes `undefined` fields because Firestore rejects `undefined` values.
 */
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export const COUPLE_ROOM_ID =
  process.env.NEXT_PUBLIC_COUPLE_ROOM_ID || "mochi-boba-room";
