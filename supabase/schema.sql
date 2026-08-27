-- GATE 2027 Study Tracker — Supabase schema
-- Run this once in the Supabase SQL Editor (Project → SQL Editor → New query)
-- for a BRAND NEW project. If you already ran an earlier version of this
-- file, run supabase/migrations/002_shared_password_and_paper_dates.sql
-- instead — it upgrades an existing database in place.
--
-- Design: one JSONB row per friend (keyed by user_id: venky/shankar/ramu)
-- holding their whole UserData object, plus a single shared settings row
-- (per-paper exam dates + the one shared app password's hash).

create table if not exists user_data (
  user_id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists app_settings (
  id int primary key default 1,
  exam_date_da date not null default '2027-02-08',
  exam_date_cs date not null default '2027-02-08',
  password_hash text,
  updated_at timestamptz not null default now(),
  constraint single_row check (id = 1)
);

insert into app_settings (id, exam_date_da, exam_date_cs)
values (1, '2027-02-08', '2027-02-08')
on conflict (id) do nothing;

-- Row Level Security: this is a small trusted-friends app with no per-user
-- Supabase auth, so policies are intentionally open (anyone holding the
-- public anon key can read/write). The app's own shared password screen is
-- the only access gate — do not put sensitive data in this table.
alter table user_data enable row level security;
alter table app_settings enable row level security;

drop policy if exists "public read user_data" on user_data;
create policy "public read user_data" on user_data for select using (true);

drop policy if exists "public write user_data" on user_data;
create policy "public write user_data" on user_data for insert with check (true);

drop policy if exists "public update user_data" on user_data;
create policy "public update user_data" on user_data for update using (true);

drop policy if exists "public read app_settings" on app_settings;
create policy "public read app_settings" on app_settings for select using (true);

drop policy if exists "public write app_settings" on app_settings;
create policy "public write app_settings" on app_settings for insert with check (true);

drop policy if exists "public update app_settings" on app_settings;
create policy "public update app_settings" on app_settings for update using (true);

-- Enable realtime so changes made from one device show up on others live.
alter publication supabase_realtime add table user_data;
alter publication supabase_realtime add table app_settings;
