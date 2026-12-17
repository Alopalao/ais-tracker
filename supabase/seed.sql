-- Test data: one admin and two events open for the next 30 days.
insert into officers (name, email, role)
values ('Aldo Ortega', 'aortegay@fiu.edu', 'admin')
on conflict (email) do update set role = 'admin', active = true;

insert into events (slug, title, type, starts_at, ends_at, room, description, private_notes)
values
  ('first-timer-test', 'Test 1 — First-timer check-in', 'general',
   now() - interval '1 hour', now() + interval '30 days', 'Test room',
   'Scan this first, with a phone that has never registered.', 'Private: not shown to members'),
  ('regular-test', 'Test 2 — Returning member check-in', 'general',
   now() - interval '1 hour', now() + interval '30 days', 'Test room',
   'Scan this after Test 1. The page should already know you.', 'Private: not shown to members')
on conflict (slug) do update
  set starts_at = excluded.starts_at, ends_at = excluded.ends_at;
