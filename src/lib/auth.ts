import type { UserId } from "@/types";

// ─────────────────────────────────────────────────────────────────────────
// Shared app-wide login. One password (hashed, never stored in plain text)
// unlocks the whole app for everyone — its hash lives in Supabase
// (AppSettings.passwordHash) so it's the same password on every device, not
// per-browser. Separately, each browser remembers "who you are" (identity)
// so editing can be restricted to your own dashboard while still letting
// you view everyone's — see hooks/useIdentity.ts.
// ─────────────────────────────────────────────────────────────────────────

const UNLOCKED_KEY = "gate-tracker-app-unlocked-v1";
const IDENTITY_KEY = "gate-tracker-identity-v1";

export async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function isAppUnlocked(): boolean {
  try {
    return localStorage.getItem(UNLOCKED_KEY) === "true";
  } catch {
    return false;
  }
}

export function markAppUnlocked(): void {
  try {
    localStorage.setItem(UNLOCKED_KEY, "true");
  } catch {
    // ignore
  }
}

export function lockApp(): void {
  try {
    localStorage.removeItem(UNLOCKED_KEY);
  } catch {
    // ignore
  }
}

export function getIdentity(): UserId | null {
  try {
    const raw = localStorage.getItem(IDENTITY_KEY);
    if (raw === "venky" || raw === "shankar" || raw === "ramu") return raw;
  } catch {
    // ignore
  }
  return null;
}

export function setIdentity(userId: UserId | null): void {
  try {
    if (userId) localStorage.setItem(IDENTITY_KEY, userId);
    else localStorage.removeItem(IDENTITY_KEY);
  } catch {
    // ignore
  }
}
