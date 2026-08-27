import type { AppState, AppSettings, UserData, UserId } from "@/types";
import { buildSeedState } from "@/data/seed";
import { buildBlankState } from "@/data/blank";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";

// ─────────────────────────────────────────────────────────────────────────
// Persistence layer. Everything routes through this module so the rest of
// the app (AppContext, hooks, pages) never talks to Supabase or
// LocalStorage directly.
//
// Backed by Supabase (shared across devices/friends) with a LocalStorage
// mirror as an offline/first-paint cache — see readCache/writeCache. If
// Supabase isn't configured (no env vars) or unreachable, the app falls
// back to the cache (or a blank state) so it still works.
// ─────────────────────────────────────────────────────────────────────────

const CACHE_KEY = "gate-tracker-cache-v4";

function readCache(): AppState | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as AppState) : null;
  } catch {
    return null;
  }
}

function writeCache(state: AppState): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(state));
  } catch {
    // ignore — cache is best-effort
  }
}

export interface LoadResult {
  state: AppState;
  offline: boolean;
}

// Backfills fields that didn't exist in older stored records (e.g. rows
// saved before `checkIns` was added) so the app never crashes on a row
// shaped by a previous version of the schema. Anything already present in
// `raw` wins — this only fills in what's missing.
function normalizeUserData(raw: Partial<UserData>): UserData {
  return {
    profile: raw.profile as UserData["profile"],
    goals: { topicsWeekly: 0, mockWeekly: 0, ...raw.goals },
    subjectProgress: raw.subjectProgress ?? {},
    tasks: raw.tasks ?? [],
    mocks: raw.mocks ?? [],
    checkIns: raw.checkIns ?? [],
  };
}

export async function load(): Promise<LoadResult> {
  const cached = readCache();

  if (!isSupabaseConfigured) {
    return { state: cached ?? buildBlankState(), offline: true };
  }

  try {
    const [usersRes, settingsRes] = await Promise.all([
      supabase.from("user_data").select("user_id, data"),
      supabase.from("app_settings").select("exam_date_da, exam_date_cs, password_hash").eq("id", 1).maybeSingle(),
    ]);

    if (usersRes.error) throw usersRes.error;
    if (settingsRes.error) throw settingsRes.error;

    const blank = buildBlankState();
    const users = { ...blank.users };
    const rows = usersRes.data ?? [];
    for (const row of rows) {
      if (row.user_id in users) users[row.user_id as UserId] = normalizeUserData(row.data as Partial<UserData>);
    }

    // First-ever run: seed any missing rows (e.g. a friend's profile that
    // hasn't been written to Supabase yet) so future reads find them.
    const missing = (Object.keys(blank.users) as UserId[]).filter(
      (id) => !rows.some((r) => r.user_id === id),
    );
    if (missing.length > 0) {
      await Promise.all(missing.map((id) => saveUserData(id, users[id])));
    }

    const settings: AppSettings = {
      examDateDA: settingsRes.data?.exam_date_da ?? blank.settings.examDateDA,
      examDateCS: settingsRes.data?.exam_date_cs ?? blank.settings.examDateCS,
      passwordHash: settingsRes.data?.password_hash ?? null,
    };
    if (!settingsRes.data) {
      await saveSettings(settings);
    }

    const state: AppState = { settings, users };
    writeCache(state);
    return { state, offline: false };
  } catch (err) {
    console.error("Failed to load from Supabase, falling back to cache:", err);
    return { state: cached ?? buildBlankState(), offline: true };
  }
}

export async function saveUserData(userId: UserId, data: UserData): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase
    .from("user_data")
    .upsert({ user_id: userId, data, updated_at: new Date().toISOString() });
  if (error) console.error(`Failed to save ${userId}'s data:`, error);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from("app_settings").upsert({
    id: 1,
    exam_date_da: settings.examDateDA,
    exam_date_cs: settings.examDateCS,
    password_hash: settings.passwordHash,
    updated_at: new Date().toISOString(),
  });
  if (error) console.error("Failed to save settings:", error);
}

// Subscribes to live changes from other devices/friends. Returns an
// unsubscribe function. No-op if Supabase isn't configured.
export function subscribeToChanges(
  onUserChange: (userId: UserId, data: UserData) => void,
  onSettingsChange: (settings: AppSettings) => void,
): () => void {
  if (!isSupabaseConfigured) return () => {};

  const channel = supabase
    .channel("gate-tracker-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "user_data" },
      (payload) => {
        const row = (payload.new ?? payload.old) as { user_id?: string; data?: Partial<UserData> } | null;
        if (row?.user_id && row.data) onUserChange(row.user_id as UserId, normalizeUserData(row.data));
      },
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "app_settings" },
      (payload) => {
        const row = payload.new as { exam_date_da?: string; exam_date_cs?: string; password_hash?: string | null } | null;
        if (row?.exam_date_da && row.exam_date_cs !== undefined) {
          onSettingsChange({
            examDateDA: row.exam_date_da,
            examDateCS: row.exam_date_cs,
            passwordHash: row.password_hash ?? null,
          });
        }
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

async function pushState(users: Record<UserId, UserData>, settings: AppSettings): Promise<AppState> {
  const state: AppState = { settings, users };
  await Promise.all([...Object.values(users).map((u) => saveUserData(u.profile.id, u)), saveSettings(settings)]);
  writeCache(state);
  return state;
}

// These intentionally take the CURRENT settings and preserve them —
// clearing/demo-loading/importing tracked data should never change the
// shared password or exam dates out from under everyone. Only the
// dedicated change-password flow (hooks/useAppUnlock.ts) touches
// `passwordHash`.

export async function resetToBlank(currentSettings: AppSettings): Promise<AppState> {
  const blank = buildBlankState();
  return pushState(blank.users, currentSettings);
}

export async function resetToSeed(currentSettings: AppSettings): Promise<AppState> {
  const seeded = buildSeedState();
  return pushState(seeded.users, currentSettings);
}

export function exportJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export async function importJson(json: string, currentSettings: AppSettings): Promise<AppState> {
  const parsed = JSON.parse(json) as AppState;
  if (!parsed.users || !parsed.settings) {
    throw new Error("Invalid backup file: missing users or settings.");
  }
  const settings: AppSettings = { ...parsed.settings, passwordHash: currentSettings.passwordHash };
  return pushState(parsed.users, settings);
}

export function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => escape(row[h])).join(","));
  }
  return lines.join("\n");
}
