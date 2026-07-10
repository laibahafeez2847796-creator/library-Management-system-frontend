import type { User } from "./types";

const USER_KEY = "library_auth_user";
const CREDS_KEY = "library_auth_credentials";
const REMEMBER_KEY = "library_auth_remember";

interface StoredCredentials {
  email: string;
  password: string;
}

function getStorage(remember: boolean): Storage {
  if (typeof window === "undefined") return localStorage;
  return remember ? localStorage : sessionStorage;
}

function activeStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  if (localStorage.getItem(REMEMBER_KEY) === "true") return localStorage;
  if (sessionStorage.getItem(USER_KEY)) return sessionStorage;
  if (localStorage.getItem(USER_KEY)) return localStorage;
  return null;
}

export function getStoredUser(): User | null {
  const storage = activeStorage();
  if (!storage) return null;
  const raw = storage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function getStoredCredentials(): StoredCredentials | null {
  const storage = activeStorage();
  if (!storage) return null;
  const raw = storage.getItem(CREDS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredCredentials;
  } catch {
    return null;
  }
}

export function saveAuth(user: User, email: string, password: string, remember: boolean) {
  clearAuth();
  const normalizedEmail = email.trim().toLowerCase();
  const storage = getStorage(remember);
  storage.setItem(USER_KEY, JSON.stringify(user));
  storage.setItem(CREDS_KEY, JSON.stringify({ email: normalizedEmail, password }));
  if (remember) {
    localStorage.setItem(REMEMBER_KEY, "true");
  } else {
    localStorage.removeItem(REMEMBER_KEY);
  }
}

export function clearAuth() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(CREDS_KEY);
  localStorage.removeItem(REMEMBER_KEY);
  sessionStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(CREDS_KEY);
}

export function getAuthHeader(): string | null {
  const creds = getStoredCredentials();
  if (!creds) return null;
  const encoded = btoa(`${creds.email.trim().toLowerCase()}:${creds.password}`);
  return `Basic ${encoded}`;
}

export function isAuthenticated(): boolean {
  return getStoredUser() !== null && getStoredCredentials() !== null;
}
