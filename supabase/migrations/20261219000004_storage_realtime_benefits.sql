-- AIS Tracker v1 · 4 of 4: Storage buckets, live check-in signal, default benefits.

-- ---------- Storage ----------
-- Public read (posters and presenter photos appear on member pages).
-- Only the server uploads, with the secret key, after checking the officer may edit the
-- calendar, so no insert/update policies are needed. There are no student photos.
do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets (id, name, public)
    values ('posters', 'posters', true), ('presenters', 'presenters', true)
    on conflict (id) do nothing;
  end if;
end $$;

-- ---------- Live check-in signal (Supabase Realtime broadcast) ----------
-- Each check-in broadcasts only {event_id} on the public "live-checkins" channel; the
-- officer Live page then re-reads the data on the server. No names go over the channel.
-- If Realtime is unavailable, the Live page falls back to polling.
create function notify_check_in() returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  begin
    perform realtime.send(jsonb_build_object('event_id', new.event_id), 'check_in', 'live-checkins', false);
  exception when others then
    null;  -- never block a check-in because of the live signal
  end;
  return new;
end;
$$;
revoke all on function notify_check_in() from public, anon, authenticated;

create trigger check_ins_notify
after insert on check_ins
for each row execute function notify_check_in();

-- ---------- Benefits ----------
-- Placeholder thresholds: the board has not decided them. Change them in the
-- Supabase table editor; the app reads whatever is here.
insert into benefits (name, points_required, spots) values
  ('Merch',             3,  null),
  ('Career workshops',  5,  null),
  ('Networking events', 8,  null),
  ('Office visit',      10, 20),
  ('Mentorship',        15, 10),
  ('Inner Circle',      25, 8)
on conflict (name) do nothing;
