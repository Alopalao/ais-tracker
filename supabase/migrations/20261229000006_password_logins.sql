-- AIS Tracker v1 · 6: password sign-in for chosen accounts (demo / tester logins).
--
-- Everyone else keeps the emailed code. An account can sign in with a password only if it has
-- a row here; give it one with set_password() (see supabase/demo_admin.sql). The password is
-- checked in the database with bcrypt, so the app never sees the hash. After 10 wrong tries in
-- a row the password stops working until set_password() is run again.
--
-- Hashes live in their own table, not in students, so no page that reads a student row can
-- ever carry one. Runs on a database that has migrations 1-5.

begin;

-- bcrypt comes from pgcrypto (migration 1). Supabase keeps it in the extensions schema, plain
-- Postgres in public: the functions below search both.

create table password_logins (
  student_id    uuid primary key references students(id) on delete cascade,
  password_hash text not null,               -- bcrypt, from crypt()
  failures      int  not null default 0,     -- wrong tries in a row; 10 locks the password
  updated_at    timestamptz not null default now()
);
comment on table password_logins is 'Accounts that may sign in with a password instead of an emailed code. Delete a row to remove it.';

alter table password_logins enable row level security;  -- no policies: server (service_role) only
revoke all on password_logins from anon, authenticated;
grant all on password_logins to service_role;

-- Returns the student id when the password is right, otherwise null (also when locked or unknown).
create or replace function password_sign_in(p_email text, p_password text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare
  r record;
begin
  select p.student_id, p.password_hash, p.failures into r
  from password_logins p join students s on s.id = p.student_id
  where s.fiu_email = lower(trim(p_email));
  if not found or r.failures >= 10 then
    return null;
  end if;
  if r.password_hash = crypt(p_password, r.password_hash) then
    update password_logins set failures = 0 where student_id = r.student_id;
    return r.student_id;
  end if;
  update password_logins set failures = failures + 1 where student_id = r.student_id;
  return null;
end $$;

-- For the SQL editor: give an existing account a password (or a new one; also unlocks it).
create or replace function set_password(p_email text, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_id uuid;
begin
  if length(coalesce(p_password, '')) < 12 then
    raise exception 'Use a password of at least 12 characters.';
  end if;
  select id into v_id from students where fiu_email = lower(trim(p_email));
  if v_id is null then
    raise exception 'No account with email %', p_email;
  end if;
  insert into password_logins (student_id, password_hash)
  values (v_id, crypt(p_password, gen_salt('bf', 10)))
  on conflict (student_id) do update
    set password_hash = excluded.password_hash, failures = 0, updated_at = now();
end $$;

revoke all on function password_sign_in(text, text) from public, anon, authenticated;
revoke all on function set_password(text, text)     from public, anon, authenticated;
grant execute on function password_sign_in(text, text) to service_role;
-- set_password is for the SQL editor only (it runs as postgres there), not for the app.

commit;
