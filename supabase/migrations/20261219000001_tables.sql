-- AIS Tracker v1 · 1 of 4: enums and tables.
-- Counts are never stored: attendance and points are computed from check_ins and points_log
-- (see 20261219000002_views.sql).

create extension if not exists pgcrypto;

-- ---------- Enums (dropdowns, never free text) ----------
-- Keep these in step with lib/constants.ts.
create type major as enum (
  'Management Information Systems', 'Business Analytics', 'Accounting', 'Finance',
  'Computer Science', 'Information Technology', 'Marketing', 'Management', 'Other'
);
create type school_year    as enum ('Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate');
create type gender         as enum ('Woman', 'Man', 'Non-binary', 'Prefer not to say');
create type event_type     as enum ('Speaker', 'Workshop', 'Networking', 'Office visit', 'General meeting');
create type event_audience as enum ('Open to all', 'Paid members');
create type officer_role   as enum ('admin', 'membership', 'officer', 'door_helper');
create type checkin_method as enum ('tap', 'officer');

-- ---------- students ----------
-- No photos anywhere: the app shows names.
create table students (
  id              uuid primary key default gen_random_uuid(),
  full_name       text not null check (length(trim(full_name)) > 0),
  fiu_email       text not null unique check (fiu_email = lower(fiu_email) and fiu_email like '%_@_%'),
  phone           text,
  major           major not null,
  school_year     school_year not null,
  gender          gender,                       -- officers only ever see totals per event
  paid            boolean not null default false,
  email_confirmed boolean not null default false,
  joined_at       timestamptz not null default now(),
  created_at      timestamptz not null default now()
);

-- ---------- officers ----------
-- Officers sign in with an emailed code to this address (see lib/server/codes.ts).
create table officers (
  id         uuid primary key default gen_random_uuid(),
  email      text not null unique check (email = lower(email)),
  name       text not null,
  role       officer_role not null,
  active     boolean not null default true,      -- inactive officers get nothing
  created_at timestamptz not null default now()
);

-- ---------- events ----------
create table events (
  id                   uuid primary key default gen_random_uuid(),
  title                text not null check (length(trim(title)) > 0),
  type                 event_type not null,
  starts_at            timestamptz not null,
  ends_at              timestamptz not null,
  checkin_opens_at     timestamptz not null,
  room                 text,
  audience             event_audience not null default 'Open to all',
  capacity             int check (capacity is null or capacity > 0),
  public_description   text,
  private_notes        text,                     -- officers only: members read events_public
  points               int not null default 1 check (points >= 0),
  poster_path          text,                     -- Storage bucket "posters"
  presenter_name       text,
  presenter_photo_path text,                     -- Storage bucket "presenters"
  created_at           timestamptz not null default now(),
  check (ends_at > starts_at),
  check (checkin_opens_at < ends_at)
);
create index events_starts_idx on events (starts_at);

-- ---------- check_ins ----------
create table check_ins (
  id                     uuid primary key default gen_random_uuid(),
  student_id             uuid not null references students (id) on delete cascade,
  event_id               uuid not null references events (id) on delete cascade,
  checked_in_at          timestamptz not null default now(),
  method                 checkin_method not null,
  officer_id             uuid references officers (id) on delete set null,
  major_at_checkin       major not null,         -- snapshot on the day
  school_year_at_checkin school_year not null,   -- snapshot on the day
  unpaid_flag            boolean not null default false,  -- paid-members event, student unpaid
  created_at             timestamptz not null default now(),
  unique (student_id, event_id)                  -- one check-in per student per event
);
create index check_ins_event_idx on check_ins (event_id);

-- ---------- points_log ----------
-- v1: each check-in adds one row with the event's points. v2 adds manual adjustments
-- (check_in_id null, created_by = the officer).
create table points_log (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references students (id) on delete cascade,
  amount      int not null,
  reason      text not null,
  check_in_id uuid references check_ins (id) on delete cascade,  -- removing a check-in removes its points
  created_by  uuid references officers (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index points_log_student_idx on points_log (student_id);

-- ---------- benefits ----------
-- Thresholds are placeholders until the board decides them; edit the rows, not the code.
create table benefits (
  id              uuid primary key default gen_random_uuid(),
  name            text not null unique,
  points_required int not null check (points_required >= 0),
  spots           int check (spots is null or spots > 0),
  created_at      timestamptz not null default now()
);

-- ---------- questions ----------
-- Members ask the speaker. Speaker answers are not stored.
create table questions (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references students (id) on delete cascade,
  event_id     uuid not null references events (id) on delete cascade,
  body         text not null check (char_length(trim(body)) between 1 and 500),
  forwarded    boolean not null default false,
  forwarded_by uuid references officers (id) on delete set null,
  forwarded_at timestamptz,
  created_at   timestamptz not null default now()
);
create index questions_event_idx on questions (event_id);
create index questions_student_idx on questions (student_id);

-- ---------- sign-in plumbing (server-set HttpOnly cookie sessions + emailed codes) ----------
create table sessions (
  token_hash text primary key,                   -- SHA-256 of the cookie value, never the value
  student_id uuid references students (id) on delete cascade,
  officer_id uuid references officers (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  check ((student_id is null) <> (officer_id is null))
);

create table login_codes (
  id         uuid primary key default gen_random_uuid(),
  email      text not null,
  purpose    text not null check (purpose in ('student', 'officer', 'confirm')),
  code_hash  text not null,
  attempts   int not null default 0,
  expires_at timestamptz not null,
  used_at    timestamptz,
  created_at timestamptz not null default now()
);
create index login_codes_email_idx on login_codes (email, purpose);
