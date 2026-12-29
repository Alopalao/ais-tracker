import "server-only";
import { db, must } from "@/lib/server/db";
import type { FullEvent, PublicEvent } from "@/lib/types";

// Members only ever read events_public, which has no private_notes column.

/** The event whose check-in window (checkin_opens_at → ends_at) contains now. */
export async function getOpenEvent(): Promise<PublicEvent | null> {
  const now = new Date().toISOString();
  const rows = must(await db().from("events_public").select("*")
    .lte("checkin_opens_at", now).gte("ends_at", now).order("starts_at").limit(1));
  return (rows?.[0] as PublicEvent) ?? null;
}

/** The first event starting after the given time (default: now). */
export async function getNextEvent(afterIso = new Date().toISOString()): Promise<PublicEvent | null> {
  const rows = must(await db().from("events_public").select("*")
    .gt("starts_at", afterIso).order("starts_at").limit(1));
  return (rows?.[0] as PublicEvent) ?? null;
}

/** Events that haven't ended yet, soonest first. */
export async function listUpcomingEvents(): Promise<PublicEvent[]> {
  return must(await db().from("events_public").select("*")
    .gte("ends_at", new Date().toISOString()).order("starts_at")) as PublicEvent[];
}

export async function getPublicEvent(id: string): Promise<PublicEvent | null> {
  if (!isUuid(id)) return null;
  return must(await db().from("events_public").select("*").eq("id", id).maybeSingle()) as PublicEvent | null;
}

// ---------- Officer reads (include private notes) ----------

export async function getFullEvent(id: string): Promise<FullEvent | null> {
  if (!isUuid(id)) return null;
  return must(await db().from("events").select("*").eq("id", id).maybeSingle()) as FullEvent | null;
}

export type CalendarChipEvent = Pick<FullEvent, "id" | "title" | "starts_at" | "audience" | "type">;

export async function listEventsBetween(fromIso: string, toIso: string): Promise<CalendarChipEvent[]> {
  return must(await db().from("events").select("id, title, starts_at, audience, type")
    .gte("starts_at", fromIso).lt("starts_at", toIso).order("starts_at")) as CalendarChipEvent[];
}

/** Events that have ended, most recent first. */
export async function listPastEvents(limit?: number): Promise<FullEvent[]> {
  let q = db().from("events").select("*").lt("ends_at", new Date().toISOString())
    .order("starts_at", { ascending: false });
  if (limit) q = q.limit(limit);
  return must(await q) as FullEvent[];
}

/** Every event, newest first (the Events tab filters by term in code: a club has dozens a year, not thousands). */
export async function listAllEvents(): Promise<FullEvent[]> {
  return must(await db().from("events").select("*").order("starts_at", { ascending: false })) as FullEvent[];
}

export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

/** The event that's open now, otherwise the next one coming up (Overview, Questions). */
export async function getCurrentOrNextEvent() {
  return (await getOpenEvent()) ?? (await getNextEvent());
}

// ---------- Deleting ----------

export type EventDeleteImpact = { checkIns: number; points: number; questions: number };

/** What deleting an event would take with it (check-ins, the points they earned, questions). */
export async function getEventDeleteImpact(eventId: string): Promise<EventDeleteImpact> {
  const checkIns = must(await db().from("check_ins").select("id").eq("event_id", eventId)) as { id: string }[];
  const ids = checkIns.map((c) => c.id);
  const pts = ids.length
    ? must(await db().from("points_log").select("amount").in("check_in_id", ids)) as { amount: number }[]
    : [];
  const { count, error } = await db().from("questions").select("id", { count: "exact", head: true }).eq("event_id", eventId);
  if (error) throw new Error(error.message);
  return { checkIns: ids.length, points: pts.reduce((n, p) => n + p.amount, 0), questions: count ?? 0 };
}

/** Deletes the event; check-ins, their points and questions go with it (on delete cascade). */
export async function deleteEventRow(eventId: string) {
  const ev = await getFullEvent(eventId);
  if (!ev) return;
  must(await db().from("events").delete().eq("id", eventId));
  // Images are only tidied up: a leftover file never breaks anything.
  await Promise.all([
    ev.poster_path && db().storage.from("posters").remove([ev.poster_path]),
    ev.presenter_photo_path && db().storage.from("presenters").remove([ev.presenter_photo_path]),
  ]).catch(() => {});
}
