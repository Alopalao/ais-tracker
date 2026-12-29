-- AIS Tracker: remove every table, view, function and type the app has created
-- (test build and v1), so supabase/migrations/* can run on a clean project.
--
-- DELETES ALL APP DATA. Run it in Supabase → SQL Editor, then run the
-- migration files in order. Safe to run more than once, including after a
-- migration that failed halfway.
--
-- Not touched: Supabase's own schemas (auth, storage, realtime, ...). The Storage
-- buckets "posters" and "presenters" are kept if they exist; the migration reuses them.

begin;

-- Views (v1)
drop view if exists check_in_details, event_attendance, events_public, student_stats cascade;

-- Tables (test build + v1; officers only exists before migration 5). Triggers and indexes go with them.
drop table if exists
  questions, points_log, benefits, check_ins, sessions, login_codes, events, students, officers
cascade;

-- Functions (v1)
drop function if exists record_check_in cascade;
drop function if exists event_questions_for_member cascade;
drop function if exists event_breakdown cascade;
drop function if exists notify_check_in cascade;

-- Enum types (v1)
drop type if exists major, school_year, gender, event_type, event_audience, officer_role, checkin_method cascade;

commit;

-- Check: this should return no rows.
select 'table/view' as kind, table_name as name from information_schema.tables
where table_schema = 'public'
  and table_name in ('students','events','officers','check_ins','points_log','benefits','questions',
                     'sessions','login_codes','student_stats','events_public','check_in_details','event_attendance')
union all
select 'type', typname from pg_type t join pg_namespace n on n.oid = t.typnamespace
where n.nspname = 'public'
  and typname in ('major','school_year','gender','event_type','event_audience','officer_role','checkin_method');
