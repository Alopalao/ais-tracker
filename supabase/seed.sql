-- AIS Tracker v1 sample data, so every page shows something locally.
-- Run after the migrations (the Supabase CLI does this on `supabase db reset`).
-- Sample people use made-up names; sample officers use example.com addresses.

-- ---------- Officers: one per role ----------
-- Officers are rows in students with a role. These have no major or school year yet, so the
-- app asks for them before their first check-in.
insert into students (id, full_name, fiu_email, role, email_confirmed) values
  ('f0000000-0000-4000-8000-000000000001', 'Aldo Ortega',             'aortegay@fiu.edu',       'admin',       true),
  ('f0000000-0000-4000-8000-000000000002', 'Sample Membership Chair', 'membership@example.com', 'membership',  true),
  ('f0000000-0000-4000-8000-000000000003', 'Sample Officer',          'officer@example.com',    'officer',     true),
  ('f0000000-0000-4000-8000-000000000004', 'Sample Door Helper',      'door@example.com',       'door_helper', true)
on conflict (fiu_email) do update set role = excluded.role;

-- ---------- Students ----------
insert into students (id, full_name, fiu_email, phone, major, school_year, gender, paid, email_confirmed, joined_at) values
  ('a0000000-0000-4000-8000-000000000001', 'Maria Gonzalez',     'demo.student01@fiu.edu', '305-555-0101', 'Management Information Systems', 'Junior',    'Woman',             true,  true, '2026-09-04'),
  ('a0000000-0000-4000-8000-000000000002', 'Daniel Perez',       'demo.student02@fiu.edu', '305-555-0102', 'Business Analytics',             'Senior',    'Man',               true,  true, '2026-09-04'),
  ('a0000000-0000-4000-8000-000000000003', 'Sofia Hernandez',    'demo.student03@fiu.edu', '305-555-0103', 'Accounting',                     'Sophomore', 'Woman',             false, true, '2026-09-18'),
  ('a0000000-0000-4000-8000-000000000004', 'Kevin Nguyen',       'demo.student04@fiu.edu', '305-555-0104', 'Computer Science',               'Junior',    'Man',               true,  true, '2026-09-18'),
  ('a0000000-0000-4000-8000-000000000005', 'Isabella Rodriguez', 'demo.student05@fiu.edu', '305-555-0105', 'Finance',                        'Freshman',  'Woman',             false, true, '2026-10-02'),
  ('a0000000-0000-4000-8000-000000000006', 'Jordan Smith',       'demo.student06@fiu.edu', '305-555-0106', 'Information Technology',         'Senior',    'Non-binary',        true,  true, '2026-10-02'),
  ('a0000000-0000-4000-8000-000000000007', 'Camila Torres',      'demo.student07@fiu.edu', '305-555-0107', 'Management Information Systems', 'Graduate',  'Prefer not to say', true,  true, '2026-10-16'),
  ('a0000000-0000-4000-8000-000000000008', 'Andres Castillo',    'demo.student08@fiu.edu', null,           'Marketing',                      'Sophomore', null,                false, false,'2026-12-03'),
  ('a0000000-0000-4000-8000-000000000009', 'Valentina Diaz',     'demo.student09@fiu.edu', '305-555-0109', 'Business Analytics',             'Junior',    'Woman',             false, true, '2026-12-03'),
  ('a0000000-0000-4000-8000-000000000010', 'Marcus Johnson',     'demo.student10@fiu.edu', '305-555-0110', 'Management',                     'Freshman',  'Man',               false, false,'2026-12-10')
on conflict (fiu_email) do nothing;

-- ---------- Events: 3 past, 1 open now (to test a tap), 2 in January 2027 ----------
insert into events (id, title, type, starts_at, ends_at, checkin_opens_at, room, audience, capacity,
                    public_description, private_notes, points, presenter_name) values
  ('e0000000-0000-4000-8000-000000000001', 'Thursday speaker: Analytics at a Miami bank', 'Speaker',
   '2026-11-05 18:00-05', '2026-11-05 19:30-05', '2026-11-05 17:45-05', 'CBC 232', 'Open to all', null,
   'A data analytics lead talks about breaking into banking analytics.', 'Speaker parks in PG5. Send thank-you card.', 2, 'Laura Mendez'),
  ('e0000000-0000-4000-8000-000000000002', 'Power BI workshop', 'Workshop',
   '2026-11-19 18:00-05', '2026-11-19 20:00-05', '2026-11-19 17:45-05', 'PG6 120', 'Paid members', 30,
   'Bring a laptop. We build a dashboard from a real dataset.', 'Room booked under the MIS department.', 2, null),
  ('e0000000-0000-4000-8000-000000000003', 'End-of-semester mixer', 'Networking',
   '2026-12-03 18:00-05', '2026-12-03 20:00-05', '2026-12-03 17:45-05', 'GC Ballrooms', 'Open to all', null,
   'Meet members and alumni before the break. Food provided.', 'Catering budget $400.', 1, null),
  ('e0000000-0000-4000-8000-000000000004', 'Test event (open now)', 'General meeting',
   now() - interval '30 minutes', now() + interval '150 minutes', now() - interval '45 minutes', 'Test room', 'Open to all', null,
   'Open /checkin on a phone to test a tap.', 'Seed data: re-run seed.sql to reopen.', 1, null),
  ('e0000000-0000-4000-8000-000000000005', 'Thursday speaker: Cloud careers', 'Speaker',
   '2027-01-14 18:00-05', '2027-01-14 19:30-05', '2027-01-14 17:45-05', 'CBC 232', 'Open to all', null,
   'A cloud solutions architect on getting a first cloud role as a student.', 'Presenter needs HDMI-C adapter.', 2, 'Ryan Patel'),
  ('e0000000-0000-4000-8000-000000000006', 'Office visit: Big Four firm, Brickell', 'Office visit',
   '2027-01-28 17:00-05', '2027-01-28 19:00-05', '2027-01-28 16:45-05', 'Meet at CBC lobby', 'Paid members', 20,
   'Tour the office and meet the technology consulting team. Business casual.', 'Carpool list due Jan 21.', 3, null)
on conflict (id) do update
  set starts_at = excluded.starts_at, ends_at = excluded.ends_at, checkin_opens_at = excluded.checkin_opens_at;

-- ---------- Check-ins (minutes after the event start), then their points ----------
insert into check_ins (student_id, event_id, checked_in_at, method, officer_id,
                       major_at_checkin, school_year_at_checkin, unpaid_flag)
select s.id, e.id, e.starts_at + make_interval(mins => x.mins), x.method::checkin_method,
       case when x.method = 'officer' then 'f0000000-0000-4000-8000-000000000004'::uuid end,
       s.major, s.school_year, e.audience = 'Paid members' and not s.paid
from (values
  -- event 1
  (1, 1, -5, 'tap'), (2, 1, -3, 'tap'), (3, 1, 2, 'tap'), (4, 1, 4, 'officer'), (6, 1, 6, 'tap'), (7, 1, 9, 'tap'),
  -- event 2 (paid members; student 5 is unpaid and gets flagged)
  (1, 2, -4, 'tap'), (2, 2, -1, 'tap'), (4, 2, 1, 'tap'), (5, 2, 3, 'tap'), (6, 2, 5, 'tap'), (7, 2, 12, 'officer'),
  -- event 3 (students 8 and 9 are first-timers)
  (1, 3, -6, 'tap'), (2, 3, -2, 'tap'), (3, 3, 0, 'tap'), (4, 3, 3, 'tap'), (5, 3, 7, 'tap'),
  (6, 3, 8, 'tap'), (8, 3, 15, 'officer'), (9, 3, 18, 'tap'),
  -- event 4 (open now)
  (1, 4, 2, 'tap'), (2, 4, 10, 'tap')
) as x(student_n, event_n, mins, method)
join students s on s.id = ('a0000000-0000-4000-8000-0000000000' || lpad(x.student_n::text, 2, '0'))::uuid
join events   e on e.id = ('e0000000-0000-4000-8000-0000000000' || lpad(x.event_n::text, 2, '0'))::uuid
on conflict (student_id, event_id) do nothing;

insert into points_log (student_id, amount, reason, check_in_id, created_by, created_at)
select c.student_id, e.points, 'Checked in: ' || e.title, c.id, c.officer_id, c.checked_in_at
from check_ins c
join events e on e.id = c.event_id
where not exists (select 1 from points_log p where p.check_in_id = c.id);

-- ---------- Questions ----------
insert into questions (student_id, event_id, body, forwarded, forwarded_by, forwarded_at, created_at)
select ('a0000000-0000-4000-8000-0000000000' || q.s)::uuid, ('e0000000-0000-4000-8000-0000000000' || q.e)::uuid,
       q.body, q.fwd, case when q.fwd then 'f0000000-0000-4000-8000-000000000003'::uuid end,
       case when q.fwd then '2026-11-05 12:00-05'::timestamptz end, q.at::timestamptz
from (values
  ('03', '01', 'Which SQL skills mattered most when you started?',                    true,  '2026-11-03 10:00-05'),
  ('02', '04', 'Will the slides be shared after the meeting?',                        false, '2026-12-18 09:00-05'),
  ('01', '05', 'How did you get your first cloud role without prior experience?',     false, '2026-12-15 20:10-05'),
  ('04', '05', 'Which certification would you start with as a student?',              false, '2026-12-16 11:42-05'),
  ('09', '05', 'What does a normal day look like for you?',                           false, '2026-12-17 08:05-05'),
  ('06', '06', 'Is there anything we should read about the firm before the visit?',   false, '2026-12-18 14:30-05')
) as q(s, e, body, fwd, at)
where not exists (select 1 from questions);
