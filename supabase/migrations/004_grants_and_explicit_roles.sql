-- In practice this turned out NOT to be the fix — 003's plain
-- `create policy ... for insert with check (true)` (no `to` clause) is what
-- actually made it work once it was run standalone; the earlier attempt at
-- 003 apparently never executed against the database (a pg_policy check
-- afterwards showed the insert policy simply didn't exist). This migration
-- is kept because it's harmless and slightly more explicit, but if you're
-- debugging the same "new row violates row-level security policy" error on
-- app_settings, re-running 003's statement by itself — and then verifying
-- with `select polname, polcmd from pg_policy where polrelid =
-- 'app_settings'::regclass;` — is the more reliable fix. Safe to re-run.

grant select, insert, update on app_settings to anon, authenticated;
grant select, insert, update on user_data to anon, authenticated;

drop policy if exists "public read app_settings" on app_settings;
create policy "public read app_settings" on app_settings
  for select to anon, authenticated using (true);

drop policy if exists "public write app_settings" on app_settings;
create policy "public write app_settings" on app_settings
  for insert to anon, authenticated with check (true);

drop policy if exists "public update app_settings" on app_settings;
create policy "public update app_settings" on app_settings
  for update to anon, authenticated using (true) with check (true);

drop policy if exists "public read user_data" on user_data;
create policy "public read user_data" on user_data
  for select to anon, authenticated using (true);

drop policy if exists "public write user_data" on user_data;
create policy "public write user_data" on user_data
  for insert to anon, authenticated with check (true);

drop policy if exists "public update user_data" on user_data;
create policy "public update user_data" on user_data
  for update to anon, authenticated using (true) with check (true);
