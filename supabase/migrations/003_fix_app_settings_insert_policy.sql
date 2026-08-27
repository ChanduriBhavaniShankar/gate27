-- The original schema.sql never granted INSERT on app_settings (only
-- SELECT and UPDATE), so upserting the settings row (used to save the
-- shared password and exam dates) fails RLS with "new row violates row
-- level security policy" — Postgres checks the INSERT policy even for the
-- ON CONFLICT DO UPDATE branch of an upsert. Run this once; safe to re-run.

drop policy if exists "public write app_settings" on app_settings;
create policy "public write app_settings" on app_settings for insert with check (true);
