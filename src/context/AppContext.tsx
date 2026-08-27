import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { AppSettings, AppState, UserData, UserId } from "@/types";
import {
  exportJson,
  importJson,
  load,
  resetToBlank,
  resetToSeed,
  saveSettings,
  saveUserData,
  subscribeToChanges,
} from "@/lib/storage";
import { isSupabaseConfigured } from "@/lib/supabaseClient";

interface AppContextValue {
  state: AppState;
  offline: boolean;
  updateUser: (id: UserId, updater: (data: UserData) => UserData) => void;
  updateSettings: (updater: (s: AppSettings) => AppSettings) => void;
  clearAllData: () => void;
  loadDemoData: () => void;
  importState: (json: string) => Promise<void>;
  exportState: () => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const [offline, setOffline] = useState(false);
  const stateRef = useRef<AppState | null>(null);
  stateRef.current = state;

  // Initial load, then subscribe to live changes from other devices/friends.
  useEffect(() => {
    let mounted = true;
    load().then((result) => {
      if (!mounted) return;
      setState(result.state);
      setOffline(result.offline);
    });

    const unsubscribe = subscribeToChanges(
      (userId, data) => {
        setState((prev) => (prev ? { ...prev, users: { ...prev.users, [userId]: data } } : prev));
      },
      (settings) => {
        setState((prev) => (prev ? { ...prev, settings } : prev));
      },
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const updateUser = useCallback((id: UserId, updater: (data: UserData) => UserData) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev.users[id]);
      void saveUserData(id, next);
      return { ...prev, users: { ...prev.users, [id]: next } };
    });
  }, []);

  const updateSettings = useCallback((updater: (s: AppSettings) => AppSettings) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev.settings);
      void saveSettings(next);
      return { ...prev, settings: next };
    });
  }, []);

  const clearAllData = useCallback(() => {
    if (!stateRef.current) return;
    resetToBlank(stateRef.current.settings).then(setState);
  }, []);

  const loadDemoData = useCallback(() => {
    if (!stateRef.current) return;
    resetToSeed(stateRef.current.settings).then(setState);
  }, []);

  const importState = useCallback(async (json: string) => {
    if (!stateRef.current) return;
    const next = await importJson(json, stateRef.current.settings);
    setState(next);
  }, []);

  const exportState = useCallback(() => exportJson(stateRef.current!), []);

  const value = useMemo<AppContextValue | null>(
    () =>
      state
        ? { state, offline, updateUser, updateSettings, clearAllData, loadDemoData, importState, exportState }
        : null,
    [state, offline, updateUser, updateSettings, clearAllData, loadDemoData, importState, exportState],
  );

  if (!value) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading your GATE tracker…
      </div>
    );
  }

  return (
    <AppContext.Provider value={value}>
      {!isSupabaseConfigured && (
        <div className="bg-warning/15 px-4 py-1.5 text-center text-xs text-warning">
          No shared backend configured — data is only saved on this browser. See README for Supabase setup.
        </div>
      )}
      {isSupabaseConfigured && offline && (
        <div className="bg-warning/15 px-4 py-1.5 text-center text-xs text-warning">
          Couldn't reach the server — showing the last saved data on this browser.
        </div>
      )}
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
