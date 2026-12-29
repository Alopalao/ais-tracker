-- AIS Tracker v1 · 5: one table for people.
--
-- Officers become members with a role: `students.role` (null = member only) replaces the
-- `officers` table, so an officer has one account, one sign-in, and their own points and
-- check-ins. Removing someone's officer access = setting their role back to null.
--
-- An officer who never registered as a member has no major or school year yet. They can
-- sign in and use the dashboard, and add the two fields before their first check-in.
--
-- Runs on a database that has migrations 1-4, with or without data. Existing members stay
-- signed in; officers sign in once more.

begin;

-- ---------- students: role, and major/year optional for officers ----------
alter table students add column role officer_role;  -- null = member only
alter table students alter column major drop not null, alter column school_year drop not null;
alter table students add constraint students_member_profile
  check (role is not null or (major is not null and school_year is not null));
comment on column students.role is 'Officer role. Null = member only. Set to null to remove officer access.';
comment on column students.fiu_email is 'Sign-in email. Members register with an FIU address; an officer row may use another.';

-- ---------- copy officers into students ----------
-- Active officer with a member row: give the member row the role.
update students s set role = o.role
from officers o where o.email = s.fiu_email and o.active;

-- Active officer without one: a new row with the officer's id. They signed in with an
-- emailed code before, so the email counts as confirmed.
insert into students (id, full_name, fiu_email, role, email_confirmed, joined_at, created_at)
select o.id, o.name, o.email, o.role, true, o.created_at, o.created_at
from officers o
where o.active and not exists (select 1 from students s where s.fiu_email = o.email);

-- Old officer id -> person id, for the columns that record which officer did something.
create temp table officer_person on commit drop as
select o.id as officer_id, s.id as person_id
from officers o join students s on s.fiu_email = o.email;

-- ---------- "which officer did it" columns now point at students ----------
alter table check_ins  drop constraint check_ins_officer_id_fkey;
alter table points_log drop constraint points_log_created_by_fkey;
alter table questions  drop constraint questions_forwarded_by_fkey;

update check_ins  t set officer_id   = m.person_id from officer_person m where t.officer_id   = m.officer_id;
update points_log t set created_by   = m.person_id from officer_person m where t.created_by   = m.officer_id;
update questions  t set forwarded_by = m.person_id from officer_person m where t.forwarded_by = m.officer_id;
-- Inactive officers who were never members: keep the record, drop the name (as "on delete set null" would).
update check_ins  t set officer_id   = null where officer_id   is not null and not exists (select 1 from students s where s.id = t.officer_id);
update points_log t set created_by   = null where created_by   is not null and not exists (select 1 from students s where s.id = t.created_by);
update questions  t set forwarded_by = null where forwarded_by is not null and not exists (select 1 from students s where s.id = t.forwarded_by);

alter table check_ins  add constraint check_ins_officer_id_fkey
  foreign key (officer_id)   references students (id) on delete set null;
alter table points_log add constraint points_log_created_by_fkey
  foreign key (created_by)   references students (id) on delete set null;
alter table questions  add constraint questions_forwarded_by_fkey
  foreign key (forwarded_by) references students (id) on delete set null;

-- ---------- sessions: one kind ----------
delete from sessions where officer_id is not null;          -- officers sign in once more
alter table sessions drop column officer_id;                -- also drops the either/or check
alter table sessions alter column student_id set not null;

-- ---------- login codes: one sign-in code for everyone ----------
delete from login_codes where purpose in ('student', 'officer');
alter table login_codes drop constraint login_codes_purpose_check;
alter table login_codes add constraint login_codes_purpose_check check (purpose in ('signin', 'confirm'));

drop table officers;

-- ---------- check-in: needs major and school year (snapshotted on the day) ----------
-- New status 'incomplete': an officer who hasn't added them yet. Nothing is recorded.
create or replace function record_check_in(
  p_student uuid, p_event uuid, p_method checkin_method, p_officer uuid default null
)
returns table (status text, check_in_id uuid, checked_in_at timestamptz, points int, unpaid_flag boolean)
language plpgsql
as $$
#variable_conflict use_column
declare
  ev events%rowtype;
  st students%rowtype;
  ci check_ins%rowtype;
begin
  select * into ev from events where id = p_event;
  if not found then raise exception 'event % not found', p_event; end if;
  select * into st from students where id = p_student;
  if not found then raise exception 'student % not found', p_student; end if;

  if st.major is null or st.school_year is null then
    return query select 'incomplete'::text, null::uuid, null::timestamptz, 0, false;
    return;
  end if;

  if p_method = 'tap' and not (now() between ev.checkin_opens_at and ev.ends_at) then
    return query select 'closed'::text, null::uuid, null::timestamptz, 0, false;
    return;
  end if;

  insert into check_ins (student_id, event_id, method, officer_id,
                         major_at_checkin, school_year_at_checkin, unpaid_flag)
  values (p_student, p_event, p_method, p_officer,
          st.major, st.school_year, ev.audience = 'Paid members' and not st.paid)
  on conflict (student_id, event_id) do nothing
  returning * into ci;

  if not found then
    -- The unique constraint stopped a second check-in.
    select * into ci from check_ins c where c.student_id = p_student and c.event_id = p_event;
    return query
      select 'already'::text, ci.id, ci.checked_in_at,
             coalesce((select sum(amount) from points_log pl where pl.check_in_id = ci.id), 0)::int,
             ci.unpaid_flag;
    return;
  end if;

  insert into points_log (student_id, amount, reason, check_in_id, created_by)
  values (p_student, ev.points, 'Checked in: ' || ev.title, ci.id, p_officer);

  return query select 'new'::text, ci.id, ci.checked_in_at, ev.points, ci.unpaid_flag;
end;
$$;

commit;
