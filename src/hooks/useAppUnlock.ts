import { useAuthContext } from "@/context/AuthContext";

// The one shared password that gates the whole app. Its hash lives in
// Supabase (AppSettings.passwordHash) so it's identical on every device;
// "unlocked" is a local per-browser flag so you don't re-enter it every visit.
// Backed by AuthContext so every component shares the same unlock state.
export function useAppUnlock() {
  const { unlocked, hasPasswordSet, unlock, lock, changePassword } = useAuthContext();
  return { unlocked, hasPasswordSet, unlock, lock, changePassword };
}
