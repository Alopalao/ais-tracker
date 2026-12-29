-- Demo admin: an admin account that signs in with a password instead of an emailed code,
-- for letting people try the site. Needs migration 6 (20261229000006_password_logins.sql).
--
-- 1. Change the password below (12+ characters), then run this in Supabase > SQL Editor.
-- 2. Testers sign in at /signin > "Sign in with a password" with demo@example.com and it.
-- Run it again with a new password to change it, or to unlock it after 10 wrong tries.
--
-- An admin sees every student's name, email and phone, and can delete students and events.
-- When testing is over, run the "Remove" lines at the bottom.

do $$
declare
  v_password text := 'CHANGE-ME-PLEASE';  -- ← put the demo password here
begin
  if v_password = 'CHANGE-ME-PLEASE' then
    raise exception 'Set your own demo password first (the v_password line).';
  end if;
  insert into students (full_name, fiu_email, role, email_confirmed)
  values ('Demo Admin', 'demo@example.com', 'admin', true)
  on conflict (fiu_email) do update set role = 'admin';
  perform set_password('demo@example.com', v_password);
end $$;

-- Remove the demo admin (its sessions and password go with it):
-- delete from students where fiu_email = 'demo@example.com';
--
-- Or keep the account but stop password sign-in:
-- delete from password_logins where student_id = (select id from students where fiu_email = 'demo@example.com');
