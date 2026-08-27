import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { UserId } from "@/types";
import { useAppContext } from "@/context/AppContext";
import {
  getIdentity,
  hashPassword,
  isAppUnlocked,
  lockApp,
  markAppUnlocked,
  setIdentity as setIdentityStorage,
} from "@/lib/auth";

interface UnlockResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  unlocked: boolean;
  hasPasswordSet: boolean;
  unlock: (password: string) => Promise<UnlockResult>;
  lock: () => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<UnlockResult>;
  identity: UserId | null;
  setIdentity: (userId: UserId | null) => void;
  isOwner: (userId: UserId) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Single shared source of truth for "is this browser unlocked" and "who am
// I" — every component reads/writes the SAME state here (rather than each
// call site keeping its own local copy), so unlocking or switching identity
// in one place is immediately reflected everywhere.
export function AuthProvider({ children }: { children: ReactNode }) {
  const { state, updateSettings } = useAppContext();
  const [unlocked, setUnlocked] = useState(() => isAppUnlocked());
  const [identity, setIdentityState] = useState<UserId | null>(() => getIdentity());

  const hasPasswordSet = state.settings.passwordHash !== null;

  const unlock = useCallback(
    async (password: string): Promise<UnlockResult> => {
      if (password.length < 4) return { ok: false, error: "Password must be at least 4 characters." };

      if (state.settings.passwordHash === null) {
        const hash = await hashPassword(password);
        updateSettings((s) => ({ ...s, passwordHash: hash }));
        markAppUnlocked();
        setUnlocked(true);
        return { ok: true };
      }

      const hash = await hashPassword(password);
      if (hash !== state.settings.passwordHash) {
        return { ok: false, error: "Incorrect password." };
      }
      markAppUnlocked();
      setUnlocked(true);
      return { ok: true };
    },
    [state.settings.passwordHash, updateSettings],
  );

  const lock = useCallback(() => {
    lockApp();
    setUnlocked(false);
  }, []);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<UnlockResult> => {
      if (newPassword.length < 4) return { ok: false, error: "New password must be at least 4 characters." };
      const currentHash = await hashPassword(currentPassword);
      if (currentHash !== state.settings.passwordHash) {
        return { ok: false, error: "Current password is incorrect." };
      }
      const newHash = await hashPassword(newPassword);
      updateSettings((s) => ({ ...s, passwordHash: newHash }));
      return { ok: true };
    },
    [state.settings.passwordHash, updateSettings],
  );

  const setIdentity = useCallback((userId: UserId | null) => {
    setIdentityStorage(userId);
    setIdentityState(userId);
  }, []);

  const isOwner = useCallback((userId: UserId) => identity === userId, [identity]);

  const value = useMemo<AuthContextValue>(
    () => ({ unlocked, hasPasswordSet, unlock, lock, changePassword, identity, setIdentity, isOwner }),
    [unlocked, hasPasswordSet, unlock, lock, changePassword, identity, setIdentity, isOwner],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used within AuthProvider");
  return ctx;
}
