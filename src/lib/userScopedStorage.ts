"use client";

import { getStoredUserRaw } from "@/lib/authStorage";

const LEGACY_OWNER_PREFIX = "legacy-owner:";

type StoredUser = {
  id?: string;
  email?: string;
};

function safeParse<T>(value: string | null): T | null {
  if (!value) return null;

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function getCurrentUserId(): string | null {
  if (typeof window === "undefined") return null;

  const user = safeParse<StoredUser>(getStoredUserRaw());
  if (!user) return null;

  if (typeof user.id === "string" && user.id.trim()) {
    return user.id.trim();
  }

  if (typeof user.email === "string" && user.email.trim()) {
    return user.email.trim().toLowerCase();
  }

  return null;
}

export function getUserScopedKey(baseKey: string, userId?: string | null): string | null {
  const resolvedUserId = userId ?? getCurrentUserId();
  if (!resolvedUserId) return null;
  return `user:${resolvedUserId}:${baseKey}`;
}

function claimLegacyOwner(baseKey: string, userId: string): boolean {
  const ownerKey = `${LEGACY_OWNER_PREFIX}${baseKey}`;
  const currentOwner = localStorage.getItem(ownerKey);

  if (!currentOwner) {
    localStorage.setItem(ownerKey, userId);
    return true;
  }

  return currentOwner === userId;
}

export function readUserScopedValue<T>(baseKey: string, fallbackValue: T): T {
  if (typeof window === "undefined") return fallbackValue;

  const userId = getCurrentUserId();
  const scopedKey = getUserScopedKey(baseKey, userId);
  if (!userId || !scopedKey) return fallbackValue;

  const scopedValue = safeParse<T>(localStorage.getItem(scopedKey));
  if (scopedValue !== null) return scopedValue;

  const legacyRaw = localStorage.getItem(baseKey);
  const canUseLegacy = legacyRaw !== null && claimLegacyOwner(baseKey, userId);

  if (!canUseLegacy) return fallbackValue;

  localStorage.setItem(scopedKey, legacyRaw);
  const legacyValue = safeParse<T>(legacyRaw);
  return legacyValue ?? fallbackValue;
}

export function writeUserScopedValue<T>(baseKey: string, value: T): void {
  if (typeof window === "undefined") return;

  const scopedKey = getUserScopedKey(baseKey);
  if (!scopedKey) return;

  localStorage.setItem(scopedKey, JSON.stringify(value));
}
