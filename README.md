# AIS Tracker (version 1)

Members tap their phone on the NFC tag at the door, which opens `/checkin` and checks them in.
Members see their points, benefits, calendar, history and questions. Officers get a dashboard
with live check-in, students, event analytics, a calendar and speaker questions.

**Stack:** Next.js 16 (App Router, TypeScript, Tailwind CSS 4) on Vercel · Supabase Postgres + Storage
(+ Realtime, optional) · email through the club Gmail or Resend.

## Where things live

Every tab and every major component has its own file.

```
app/
  checkin/page.tsx              NFC tag URL: /checkin?tag=<id> (outside event hours: register only)
  register/page.tsx             join AIS without an event
  (member)/                     member area, bottom tab bar (layout.tsx)
    page.tsx                    Home
    calendar/page.tsx           Calendar
    history/page.tsx            History
    questions/page.tsx          My questions
    profile/page.tsx            Profile
    events/[id]/page.tsx        Event detail + Ask the speaker
  signin/page.tsx               sign-in for members and officers
  officer/(dash)/               officer area, sidebar (layout.tsx)
    page.tsx                    Overview
    live/page.tsx               Live event
    students/page.tsx, [id]/    Students, student detail
    students/new/page.tsx       Add a student by hand (admin, membership)
    events/page.tsx             All events, filtered by term + year (lib/terms.ts sets the term months)
    events/[id]/                One event: details, questions, attendance and breakdowns
    events/[id]/edit/           Edit, and delete (with check-ins: admins only, "Force delete")
    calendar/page.tsx           Month grid
    calendar/new/               Create
    questions/page.tsx          Next event's questions
  api/events/[id]/ics/route.ts  "Add to my calendar" download
components/
  ui/        Card, Button, Chip, StatTile, ProgressBar, BarList, Field, ...
  checkin/   FirstTimeForm, CheckInSuccess, UpNextCard, NoEventOpen, UnpaidNote
  member/    BottomTabBar, PointsCard, BenefitsList, QuestionForm, ProfileForm, ...
  officer/   Sidebar, MonthGrid, EventForm, CheckInByName, LiveRefresher, StudentsTable, ...
  auth/      CodeSignInForm, SignIn
lib/
  auth/permissions.ts   officer role matrix (the only place role rules live)
  actions/*.ts          server actions, one file per area, all validated with zod
  data/*.ts             database reads/writes, one file per area
  server/*.ts           Supabase client, cookie sessions, emailed codes, email, Storage
  constants.ts          dropdown values (match the database enums)
  format.ts             dates in Miami time
supabase/
  migrations/           schema (5 files), applied in order
  seed.sql              sample data
```

## How access works

The browser never talks to the database. Every read and write goes through the Next.js server
with the secret key, after the server has checked who is signed in:

- **One account per person.** Officers are members with a role: `students.role` is `admin`,
  `membership`, `officer` or `door_helper`, and null for members. Everyone signs in at `/signin`;
  officers also get the dashboard, and their own points and check-ins like any member. An officer
  who never registered as a member has no major or school year yet; the app asks for them before
  their first check-in.
- **Sessions** are server-set, Secure, HttpOnly cookies lasting 400 days, so Safari's 7-day purge
  of script-saved data doesn't sign members out. Officer access also needs a sign-in within the
  last 30 days.
- **Members** only ever read their own rows, `events_public` (a view without `private_notes`) and
  `event_questions_for_member` (returns body, date and "is it mine", never names).
- **Officers**: `lib/auth/permissions.ts` holds the role matrix. Setting someone's `role` back to
  null ends their officer access on their next click; they stay a member.

  | Role | Can |
  |---|---|
  | admin | everything |
  | membership | dashboard, toggle Paid, forward questions (v2: fix check-ins, adjust points, export) |
  | officer | dashboard, create/edit events, forward questions |
  | door_helper | Live event and Check in by name only |

- **Row Level Security** is on for every table with no policies for `anon`/`authenticated`, so the
  public key can read nothing even if it leaks.
- **Gender** leaves the database only as totals per event (`event_breakdown`).
- Attendance and points are never stored as counts; they come from the `student_stats`,
  `event_attendance` and `check_in_details` views.

Sign-in uses this app's own emailed 6-digit codes instead of Supabase Auth, because Supabase's
built-in email sends only 2 messages an hour.

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | What |
|---|---|
| `SUPABASE_URL` | Project URL (Supabase → Project Settings → API) |
| `SUPABASE_SERVICE_ROLE_KEY` | The **secret** key (`sb_secret_…` or legacy `service_role`). Server only. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional: instant updates on the Live page via Realtime. Without them it refreshes every 5 s. |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Club Gmail with an App password (about 500 emails a day) |
| `RESEND_API_KEY`, `EMAIL_FROM` | Used only if the Gmail values are empty |
| `ALLOWED_EMAIL_DOMAINS` | `fiu.edu` |

With no email provider set, codes print in the terminal (local development only).

## Run locally with the Supabase CLI

Needs Docker and Node 20+.

```bash
npm install
npx supabase init          # once: creates supabase/config.toml (keep the existing migrations)
npx supabase start         # local Postgres, Storage, Realtime
npx supabase db reset      # applies supabase/migrations/* and supabase/seed.sql
npx supabase status        # copy "API URL" and the secret/service_role key into .env.local
npm run dev                # http://localhost:3000
```

Leave the email variables empty locally and the codes appear in the terminal.

The seed adds 10 sample students, 6 events (3 past with check-ins, **one open right now** for testing
a tap, 2 in January 2027), questions, benefits and one officer per role. Re-run `npx supabase db reset`
to reopen the "open now" test event.

Try it:
- `/checkin` in a private window: the first-time form.
- `/signin` with `aortegay@fiu.edu`: the code prints in the terminal, and you land on the dashboard.
- Other sample officers: `membership@example.com`, `officer@example.com` and `door@example.com` (door helper).

## Move the hosted project from the test build to v1

The test build's tables (`students`, `events`, `officers`, `check_ins`, `sessions`, `login_codes`) have
different columns, so the v1 migrations can't run on top of them. Its data was test data only.

1. Supabase → **SQL Editor**. Check there's nothing you want to keep, then run:
   ```sql
   drop table if exists check_ins, sessions, login_codes, events, students, officers cascade;
   ```
2. Run the files in `supabase/migrations/` in order (or `npx supabase link` then `npx supabase db push`).
3. Optionally run `supabase/seed.sql` for sample data. Skip it in production and create the first admin instead (below).
4. In Vercel, add the new optional `NEXT_PUBLIC_SUPABASE_*` variables if you want instant live updates.

Old links keep working: `/e/<slug>` goes to `/checkin`, `/admin` to `/officer` and `/me` to `/`.

## Move the hosted project to one people table (migration 5)

If the hosted database already has migrations 1-4, run only
`supabase/migrations/20261228000005_one_people_table.sql` in the SQL Editor (or `npx supabase db push`).
It keeps all data: each active officer gets a role on their member row (matched by email) or a new
row of their own, and the "which officer did it" records follow them. Members stay signed in;
officers sign in once more. Deploy the app after the migration: this version needs it.

## Make the first admin

In Supabase → SQL Editor:

```sql
insert into students (full_name, fiu_email, role, email_confirmed) values ('Your Name', 'you@fiu.edu', 'admin', true)
on conflict (fiu_email) do update set role = 'admin';
```

Then sign in at `/signin`. Add other officers the same way with role `membership`, `officer` or
`door_helper` (it also promotes someone who is already a member). To remove someone's officer access:

```sql
update students set role = null where fiu_email = 'them@fiu.edu';
```

An officer added this way has no major or school year; they add them in Profile or at their first
check-in. A member can't lose those two fields while their role is null (a database check).

## Demo admin for testers (password, no emailed code)

Run migration `20261229000006_password_logins.sql` once, then edit the password in
`supabase/demo_admin.sql` and run it in the SQL Editor. Testers pick "Sign in with a password" on
`/signin` and use `demo@example.com`. Only accounts with a row in `password_logins` can do this; 10
wrong tries in a row lock the password until the script runs again. The demo account is a full admin
on the real data, so remove it when testing ends (last lines of the script).

## Editing benefit thresholds

The thresholds in `benefits` are placeholders. Change them in the Supabase table editor; the app reads
whatever is there.

## NFC tags

Write `https://<your-site>/checkin?tag=door` to the tag. Any open event is used (check-in runs from
`checkin_opens_at` to `ends_at`). The Live page also has a QR code with the same link as a backup.

## Left out of version 1

Stripe dues, the Google Sheet copy, NTAG 424 DNA secure tags, the follow-up list, the two-week report
and a points settings page. Places to add them:

- Manual points: insert into `points_log` with `created_by`; the `adjustPoints` capability already exists.
- Payments: set `students.paid` from a webhook route under `app/api/`.
- Secure tags: verify the tag in `app/checkin/page.tsx` before `recordCheckIn`.
- Exports and reports: `exportData` capability; read from the views in `lib/data/stats.ts`.
