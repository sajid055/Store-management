"use client";

export const AUTH_USER_UPDATED_EVENT = "auth-user-updated";

const TOKEN_KEY = "token";
const USER_KEY = "user";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;

  const persistentToken = localStorage.getItem(TOKEN_KEY);
  if (persistentToken) return persistentToken;

  return sessionStorage.getItem(TOKEN_KEY);
}

export function getStoredUserRaw(): string | null {
  if (typeof window === "undefined") return null;

  const persistentUser = localStorage.getItem(USER_KEY);
  if (persistentUser) return persistentUser;

  return sessionStorage.getItem(USER_KEY);
}

export function saveAuthSession(
  token: string | undefined,
  user: unknown,
  rememberMe: boolean
): void {
  if (typeof window === "undefined") return;
  if (!token) return;

  const userRaw = user ? JSON.stringify(user) : "";

  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, token);
    if (userRaw) localStorage.setItem(USER_KEY, userRaw);
    else localStorage.removeItem(USER_KEY);

    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    return;
  }

  sessionStorage.setItem(TOKEN_KEY, token);
  if (userRaw) sessionStorage.setItem(USER_KEY, userRaw);
  else sessionStorage.removeItem(USER_KEY);

  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function persistUserForCurrentSession(user: unknown): void {
  if (typeof window === "undefined") return;

  const userRaw = JSON.stringify(user);

  if (localStorage.getItem(TOKEN_KEY)) {
    localStorage.setItem(USER_KEY, userRaw);
    return;
  }

  if (sessionStorage.getItem(TOKEN_KEY)) {
    sessionStorage.setItem(USER_KEY, userRaw);
    return;
  }

  localStorage.setItem(USER_KEY, userRaw);
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}
