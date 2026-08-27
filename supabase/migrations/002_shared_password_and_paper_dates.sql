-- Upgrades an existing database (created from the original schema.sql) to:
--   - split the single `exam_date` into per-paper `exam_date_da`/`exam_date_cs`
--   - add `password_hash` for the one shared app-wide login password
-- Run this once in the Supabase SQL Editor. Safe to re-run.

alter table app_settings add column if not exists exam_date_da date;
alter table app_settings add column if not exists exam_date_cs date;
alter table app_settings add column if not exists password_hash text;

update app_settings
set exam_date_da = coalesce(exam_date_da, exam_date, '2027-02-08'),
    exam_date_cs = coalesce(exam_date_cs, exam_date, '2027-02-08')
where id = 1;

alter table app_settings alter column exam_date_da set not null;
alter table app_settings alter column exam_date_cs set not null;
alter table app_settings alter column exam_date_da set default '2027-02-08';
alter table app_settings alter column exam_date_cs set default '2027-02-08';

alter table app_settings drop column if exists exam_date;
