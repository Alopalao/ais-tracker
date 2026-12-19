-- AIS Tracker v1 · 2 of 4: views and functions.
-- Every count the app shows is computed here from check_ins and points_log.

-- ---------- Per-student totals ----------
create view student_stats with (security_invoker = true) as
select
  s.id                              as student_id,
  coalesce(c.events_attended, 0)    as events_attended,
  c.first_checkin_at,
  c.last_checkin_at,
  coalesce(p.points_total, 0)       as points_total
from students s
left join (
  select student_id, count(*)::int as events_attended,
         min(checked_in_at) as first_checkin_at, max(checked_in_at) as last_checkin_at
  from check_ins group by student_id
) c on c.student_id = s.id
left join (
  select student_id, sum(amount)::int as points_total from points_log group by student_id
) p on p.student_id = s.id;

-- ---------- Events as members see them: no private_notes ----------
create view events_public with (security_invoker = true) as
select
  e.id, e.title, e.type, e.starts_at, e.ends_at, e.checkin_opens_at, e.room, e.audience,
  e.capacity, e.public_description, e.points, e.poster_path, e.presenter_name,
  e.presenter_photo_path, e.created_at,
  (select count(*) from questions q where q.event_id = e.id)::int as question_count
from events e;

-- ---------- Check-ins with a first-time marker (officer pages) ----------
-- The window runs over all check-ins before any outer filter, so "first time" means
-- the student's first check-in ever, not the first one in a filtered list.
create view check_in_details with (security_invoker = true) as
select
  c.*,
  s.full_name,
  (row_number() over (partition by c.student_id order by c.checked_in_at, c.id) = 1) as is_first_time
from check_ins c
join students s on s.id = c.student_id;

-- ---------- Per-event attendance (officer pages) ----------
create view event_attendance with (security_invoker = true) as
select
  e.id                                                    as event_id,
  count(d.id)::int                                        as checked_in,
  (count(d.id) filter (where d.is_first_time))::int       as first_timers,
  (count(d.id) filter (where not d.is_first_time))::int   as returning_members,
  (count(d.id) filter (where s.paid))::int                as paid_members
from events e
left join check_in_details d on d.event_id = e.id
left join students s on s.id = d.student_id
group by e.id;

-- ---------- Check-in: one transaction for the check-in and its points ----------
-- status: 'new' | 'already' | 'closed'. A tap only works while check-in is open;
-- an officer check-in (by name) is accepted any time so officers can fix records.
create function record_check_in(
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

-- ---------- Questions as members see them: no names, only "is it mine" ----------
create function event_questions_for_member(p_event uuid, p_student uuid)
returns table (id uuid, body text, created_at timestamptz, is_mine boolean)
language sql stable
as $$
  select q.id, q.body, q.created_at, q.student_id = p_student
  from questions q
  where q.event_id = p_event
  order by q.created_at desc;
$$;

-- ---------- Event breakdowns (officer pages) ----------
-- Gender leaves the database only as totals per event, never per student.
create function event_breakdown(p_event uuid)
returns table (dimension text, label text, total int)
language sql stable
as $$
  select 'major', c.major_at_checkin::text, count(*)::int
    from check_ins c where c.event_id = p_event group by 2
  union all
  select 'school_year', c.school_year_at_checkin::text, count(*)::int
    from check_ins c where c.event_id = p_event group by 2
  union all
  select 'gender', coalesce(s.gender::text, 'Not given'), count(*)::int
    from check_ins c join students s on s.id = c.student_id
    where c.event_id = p_event group by 2;
$$;
