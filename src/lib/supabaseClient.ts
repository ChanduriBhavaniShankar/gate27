import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

// When env vars are missing (e.g. local dev without a .env.local yet), we
// still export a client so imports don't crash — lib/storage.ts checks
// `isSupabaseConfigured` before using it and falls back to LocalStorage.
export const supabase = createClient(url || "https://placeholder.supabase.co", anonKey || "placeholder-anon-key");
