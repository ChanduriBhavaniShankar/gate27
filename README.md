# GATE 2027 — Study Tracker

A focused GATE preparation tracker for three friends preparing for GATE 2027:

- **Venky** — GATE **DA** (Data Science & Artificial Intelligence)
- **Shankar** — GATE **CS** (Computer Science & Information Technology)
- **Ramu** — GATE **CS** (Computer Science & Information Technology)

One shared password unlocks the app for everyone; each friend then picks
which of the three they are on that browser. Everyone can view any of the
three dashboards, but only edit their own — plus a shared **Friends** page
that compares normalized progress and hands out a tie-friendly leaderboard.

## Features

- **Shared password + identity** — one password (hashed, stored in Supabase
  so it's identical on every device) unlocks the app for Venky, Shankar, and
  Ramu. After unlocking, you pick who you are on that browser — remembered
  locally. Anyone can view any dashboard; editing is locked to your own.
- **Landing page** with profile cards (syllabus %, days left, topics done,
  latest mock) and separate DA/CS countdowns (the two papers sit different
  exam days).
- **Personal dashboard** — days remaining (per your paper), streak,
  completion %, topics done, mock count, check-in/check-out for daily study
  time, progress rings, today/overdue tasks, goal progress, mock trend,
  syllabus preview.
- **Syllabus checklist** — the official DA/CS syllabus, Section → Topic →
  Subtopic, one checkbox per item. Checking a topic marks it Completed and
  stamps today's date. Separate `DA_SYLLABUS` / `CS_SYLLABUS` configs (sourced
  from the official GATE 2027 syllabus) so the two papers never mix.
- **Daily tasks** — a free-text subject/category field (not tied to the
  syllabus), due dates, priority, estimated duration, todo/in-progress/
  completed status; Today and Overdue views.
- **Check-in / check-out** — start your day with Check In, end it with Check
  Out; the dashboard shows today's accumulated study time live while checked
  in. This (plus topic completions, task completions, and mocks) is what
  drives streaks and consistency — there's no separate manual time-logging.
- **Daily Tracker** — the dedicated home for that check-in data: today/this
  week/daily-average stats, a 14-day time chart, and an editable log of every
  check-in (fix a forgotten check-out or delete a mistaken entry).
- **Calendar** — a Google Calendar–style month view. Each day shows dots for
  topics completed, mocks logged, and tasks due/overdue; click any day —
  past or future — to see its detail and add or manage tasks for it.
- **Mock test tracker** — just a title, date, total marks and marks obtained;
  auto-computed score %, best score, average, improvement %, and a score-trend
  chart.
- **Friends comparison + leaderboard** — a normalized comparison table (since
  DA and CS don't share a syllabus), "who's improving fastest / most
  consistent / strongest in mocks" callouts, and a tie-aware leaderboard.
- **Goals** — weekly topics-completed and weekly mock-test targets, with live
  progress bars.
- **Settings** — paper/exam year (your own profile only), per-paper exam
  dates, change the shared password, light/dark/system theme, lock the app,
  JSON export/import, per-dataset CSV export, and a data reset.
- **Shared backend (Supabase)** — all three friends' data lives in one
  database and syncs live across devices/browsers via Supabase Realtime, so
  one friend's update shows up for the others without a refresh. Falls back
  to a LocalStorage cache if Supabase isn't configured or unreachable.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (CSS-variable based theme, light/dark)
- Hand-rolled shadcn-style UI primitives (Button, Card, Badge, Dialog, Select…)
  — no extra component-library dependency
- Recharts for charts
- Lucide React for icons
- date-fns for date math
- react-router-dom for routing
- Web Crypto API (`crypto.subtle`) for password hashing — no auth library
- Supabase (Postgres + Realtime) for shared, cross-device data persistence

## Installation

```bash
npm install
```

## Supabase setup (required for cross-device sync)

Without this, the app still works, but each friend's data stays stuck on
whichever browser they used — see the LocalStorage-only fallback note below.

1. Go to [supabase.com](https://supabase.com), sign up (free), and create a
   new project (pick any name/password/region — the free tier is enough).
2. Wait ~2 minutes for it to finish provisioning, then open
   **SQL Editor → New query**, paste the contents of `supabase/schema.sql`
   from this repo, and run it. This creates the `user_data` and
   `app_settings` tables, their access policies, and turns on Realtime for
   both. (If you're upgrading a project created from an older version of
   this file, run the scripts in `supabase/migrations/` in order instead.)
3. Open **Project Settings → API** and copy the **Project URL** and the
   **anon public** (or newer **publishable**) key.
4. Create `.env.local` in the project root (copy `.env.example`) and fill in:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
5. For the deployed site, add the same two variables in
   **Vercel → Project → Settings → Environment Variables**, then redeploy.

Note on security: RLS policies in `supabase/schema.sql` are intentionally
open (anyone with the anon key can read/write) since this is a small
trusted-friends app gated by one shared password, not real per-user auth —
don't put sensitive data in these tables. If upserts to `app_settings` ever
fail with "new row violates row-level security policy," it means the INSERT
policy is missing — re-run `supabase/migrations/003_fix_app_settings_insert_policy.sql`
(a plain `create policy` with no `to` clause is the most reliable form; see
that file's comment for why an explicit `to anon, authenticated` didn't take
effect on at least one project).

## Running locally

```bash
npm run dev       # start the Vite dev server
npm run build     # type-check and build for production
npm run preview   # preview the production build
npm run lint      # oxlint
```

The app starts completely blank for all three friends (see `src/data/blank.ts`)
— no pre-filled progress, so it's ready for real tracking from day one. If you
want to see it populated with realistic sample data instead, use
**Settings → Load Demo Data** (generator in `src/data/seed.ts`). Use
**Settings → Clear All Data** at any time to wipe everything back to blank —
neither of these touches the shared password or exam dates.
Without Supabase configured, the app shows a banner and falls back to a
LocalStorage-only cache — it still works, just not shared across devices.

## Login & identity

The **first** person to open the app sets a single shared password — stored
hashed (`crypto.subtle`, SHA-256) in Supabase, so it's the same password on
every device from then on, not per-browser. After unlocking, you pick which
of the three friends you are; that's remembered on that browser (`localStorage`)
so you don't have to pick it again next visit. From there:

- **Viewing** any of the three dashboards is always allowed (same as the
  Friends comparison page already does).
- **Editing** — checking off syllabus topics, adding/completing tasks,
  logging mocks, checking in/out, changing goals — is only enabled when
  you're viewing *your own* identity's dashboard. Viewing someone else's
  shows a "read-only" banner with a one-click "Switch to \<name\>" if that's
  actually you on a different day/device.
- **Settings → Change Shared Password** updates it for everyone at once.
- **Sidebar → Switch Identity** clears just your local identity pick (not the
  unlock); **Lock App** clears the unlock too, requiring the shared password
  again next visit.

## Project Structure

```
src/
  types/            Shared TypeScript types (syllabus, progress, tasks,
                     mocks, check-ins, goals, app state)
  data/
    syllabus/        DA_SYLLABUS / CS_SYLLABUS configs + lookup helpers
    blank.ts         Genuinely empty starting state (the real default)
    seed.ts          Deterministic demo-data generator (optional, via Settings)
  lib/
    calculations.ts  All derived metrics (completion %, streaks, consistency,
                      check-in minutes, mock score %, goal progress,
                      per-paper exam dates, leaderboard ranking…)
    storage.ts        Supabase read/write/realtime-subscribe/export/import/CSV,
                      with a LocalStorage cache fallback; backfills fields
                      missing from records saved by older versions of the app
    supabaseClient.ts  Supabase client + `isSupabaseConfigured` check
    auth.ts            Shared-password hashing + unlock/identity local storage
    chartColors.ts     Chart color tokens (validated categorical palette)
    motivation.ts       Dashboard motivational message generator
    utils.ts             `cn()` + small formatters
  context/
    AppContext.tsx    Global state (per-user data + shared settings): loads
                      from Supabase on mount, subscribes to realtime changes,
                      and pushes each update back to Supabase
    AuthContext.tsx   Single shared source of truth for "is this browser
                      unlocked" and "who am I" — every component reads the
                      SAME state here via useAppUnlock()/useIdentity()
  hooks/
    useUser.ts        Per-user data + all CRUD actions (incl. checkIn/checkOut)
    useUserStats.ts   Per-user data + memoized computed stats
    useAppUnlock.ts   Thin wrapper over AuthContext (unlock/lock/change password)
    useIdentity.ts    Thin wrapper over AuthContext (identity/isOwner)
    useTheme.ts       Light/dark/system theme handling (LocalStorage-only,
                      per-browser — deliberately not synced via Supabase)
  components/
    ui/               Hand-rolled UI primitives
    AppGate.tsx        Shared-password screen + "who are you" identity picker
    ReadOnlyBanner.tsx  Shown on a page when viewing someone else's dashboard
    layout/           Sidebar, Topbar, AppLayout
    tasks/            Shared TaskFormDialog (used by both Tasks and Calendar)
    charts/           Recharts wrappers (mock trend, syllabus completion,
                      friends comparison, daily check-in time)
    calendar/         GitHub-style StudyHeatmap (driven by activity dates)
    subjects/         TopicRow (checkbox per topic/subtopic, read-only aware)
    dashboard/        StatCard, CheckInWidget (shared by Dashboard and
                      DailyTracker)
  pages/              One component per route (Landing, Dashboard,
                      DailyTracker, Calendar, Subjects, Tasks, MockTests,
                      Friends, Goals, Settings)
```

## How to add another GATE paper

1. Create `src/data/syllabus/<paper>.ts` exporting a `SyllabusConfig`
   (`SyllabusSubjectDef[]`, each with `topics: SyllabusTopicDef[]`, each
   optionally with `subtopics`). Keep every `id` globally unique.
2. Register it in `src/data/syllabus/index.ts`:
   ```ts
   import { XY_SYLLABUS } from "./xy";
   const SYLLABUS_BY_PAPER: Record<GatePaper, SyllabusConfig> = {
     DA: DA_SYLLABUS,
     CS: CS_SYLLABUS,
     XY: XY_SYLLABUS,
   };
   ```
3. Add `"XY"` to the `GatePaper` union in `src/types/index.ts`.
4. Add an `examDateXY` field to `AppSettings` and wire it into
   `examDateForPaper()` in `src/lib/calculations.ts`, plus the
   `exam_date_xy` column in `supabase/schema.sql` and `lib/storage.ts`.
5. Add an option in the paper `<Select>` in `src/pages/Settings.tsx`.
6. Optionally add a seed profile in `src/data/seed.ts` if you want the new
   paper represented in demo data.

No other file needs to change — every page reads the syllabus via
`getSyllabusForPaper(profile.paper)`.

## Swapping Supabase for another backend

All persistence goes through `src/lib/storage.ts` (`load`, `saveUserData`,
`saveSettings`, `subscribeToChanges`, `exportJson`, `importJson`,
`resetToSeed`, `resetToBlank`) and is only ever called from
`src/context/AppContext.tsx`. To swap backends (e.g. Firebase, a custom API):

1. Replace the bodies of the functions in `storage.ts` with calls to your
   backend, keeping the same function signatures and the `AppState`/
   `UserData` shapes.
2. Replace `subscribeToChanges` with your backend's realtime/polling
   mechanism (or make it a no-op if you don't need live sync) — it just
   needs to call the two callbacks it's given when a user's data or the
   shared settings change.
3. Everything else — hooks, calculations, pages, charts — is unaffected,
   since none of it talks to storage directly.

To add real per-user auth (replacing the shared-password + local-identity
model), swap `src/lib/auth.ts` and `src/context/AuthContext.tsx` for your
backend's auth SDK — `useAppUnlock()`/`useIdentity()` are the only places the
rest of the app talks to it.

## Data model

`AppState` = `{ settings, users: Record<UserId, UserData> }` where
`settings` = `{ examDateDA, examDateCS, passwordHash }` and each `UserData` =
`{ profile, goals, subjectProgress, tasks, mocks, checkIns }`. See
`src/types/index.ts` for the full shape.
