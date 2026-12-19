-- AIS Tracker v1 · 3 of 4: Row Level Security and grants.
--
-- Access model: the browser never talks to the database. Every read and write goes
-- through the Next.js server with the secret (service_role) key, after the server has
-- checked the signed-in member or officer:
--   * members:  lib/data/* only ever query their own rows, events_public (no private_notes)
--               and event_questions_for_member (no names).
--   * officers: lib/auth/permissions.ts holds the role matrix
--               (admin / membership / officer / door_helper; inactive officers get nothing).
-- So RLS is ON for every table with NO policies for anon/authenticated: the public
-- (publishable/anon) key can read and write nothing, even if it leaks.

alter table students    enable row level security;
alter table officers    enable row level security;
alter table events      enable row level security;
alter table check_ins   enable row level security;
alter table points_log  enable row level security;
alter table benefits    enable row level security;
alter table questions   enable row level security;
alter table sessions    enable row level security;
alter table login_codes enable row level security;

revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables    from anon, authenticated;
alter default privileges in schema public revoke all on functions from public, anon, authenticated;

grant usage on schema public to service_role;
grant all     on all tables    in schema public to service_role;
grant all     on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
