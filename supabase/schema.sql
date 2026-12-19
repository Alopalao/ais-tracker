-- AIS Tracker (test build) — run once in Supabase → SQL Editor.
-- Every table has Row Level Security ON and no policies, so the public "anon" key
-- can read nothing. Only the server (service_role key) touches the data.

create extension if not exists pgcrypto;

create table if not exists students (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  email           text not null unique check (email = lower(email)),
  phone           text,
  major           text not null,
  school_year     text not null check (school_year in ('Freshman','Sophomore','Junior','Senior','Graduate')),
  gender          text check (gender in ('Woman','Man','Non-binary','Prefer not to say')),
  paid            boolean not null default false,
  email_confirmed boolean not null default false,
  confirm_token_hash text,
  created_at      timestamptz not null default now()
);

create table if not exists events (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  title         text not null,
  type          text not null default 'general',
  starts_at     timestamptz not null,
  ends_at       timestamptz not null,
  room          text,
  audience      text not null default 'Open to all',
  description   text,
  private_notes text,
  points        int not null default 1,
  check (ends_at > starts_at)
);

create table if not exists officers (
  id     uuid primary key default gen_random_uuid(),
  name   text not null,
  email  text not null unique check (email = lower(email)),
  role   text not null check (role in ('admin','membership','officer','door')),
  active boolean not null default true
);

create table if not exists check_ins (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references students(id) on delete cascade,
  event_id      uuid not null references events(id) on delete cascade,
  checked_in_at timestamptz not null default now(),
  method        text not null check (method in ('tap','officer')),
  officer_id    uuid references officers(id),
  major         text not null,   -- snapshot on the day
  school_year   text not null,   -- snapshot on the day
  unique (student_id, event_id)  -- one check-in per student per event, enforced by the DB
);

-- Server-set HttpOnly cookie sessions (only the SHA-256 of the token is stored).
create table if not exists sessions (
  token_hash  text primary key,
  student_id  uuid references students(id) on delete cascade,
  officer_id  uuid references officers(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  check ((student_id is null) <> (officer_id is null))
);

-- 6-digit email codes (new phone / officer sign-in).
create table if not exists login_codes (
  id         uuid primary key default gen_random_uuid(),
  email      text not null,
  purpose    text not null check (purpose in ('student','officer')),
  code_hash  text not null,
  attempts   int not null default 0,
  expires_at timestamptz not null,
  used_at    timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists check_ins_event_idx on check_ins(event_id);
create index if not exists check_ins_student_idx on check_ins(student_id);
create index if not exists login_codes_email_idx on login_codes(email, purpose);

alter table students    enable row level security;
alter table events      enable row level security;
alter table officers    enable row level security;
alter table check_ins   enable row level security;
alter table sessions    enable row level security;
alter table login_codes enable row level security;

-- Only the server's secret key (service_role) may touch these tables.
-- The public (publishable/anon) key gets no access at all.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
revoke all on all tables in schema public from anon, authenticated;
