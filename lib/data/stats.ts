import "server-only";
import { db, must } from "@/lib/server/db";
import { MAJORS, SCHOOL_YEARS, GENDERS } from "@/lib/constants";
import { startOfLocalMonth } from "@/lib/format";
import type { BarDatum, EventAttendance } from "@/lib/types";
import { listPastEvents } from "./events";

const count = async (table: string, filter?: (q: any) => any) => {
  let q = db().from(table).select("*", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count: n, error } = await q;
  if (error) throw new Error(error.message);
  return n ?? 0;
};

export async function getAttendance(eventIds: string[]) {
  if (eventIds.length === 0) return new Map<string, EventAttendance>();
  const rows = must(await db().from("event_attendance").select("*").in("event_id", eventIds)) as EventAttendance[];
  return new Map(rows.map((r) => [r.event_id, r]));
}

export async function getEventAttendance(eventId: string): Promise<EventAttendance> {
  return (await getAttendance([eventId])).get(eventId) ??
    { event_id: eventId, checked_in: 0, first_timers: 0, returning_members: 0, paid_members: 0 };
}

/** Overview tiles and the "Last 4 events" bars. */
export async function getOverview() {
  const [members, paid, firstTimersThisMonth, last4] = await Promise.all([
    count("students"),
    count("students", (q) => q.eq("paid", true)),
    count("student_stats", (q) => q.gte("first_checkin_at", startOfLocalMonth().toISOString())),
    listPastEvents(4),
  ]);
  const attendance = await getAttendance(last4.map((e) => e.id));
  const lastEvents: BarDatum[] = last4
    .map((e) => ({ label: e.title, value: attendance.get(e.id)?.checked_in ?? 0 }))
    .reverse(); // oldest → newest reads left to right in time
  const avgAttendance = lastEvents.length
    ? Math.round(lastEvents.reduce((s, b) => s + b.value, 0) / lastEvents.length)
    : 0;
  return { members, paid, firstTimersThisMonth, avgAttendance, lastEvents };
}

/** Bars by major, school year and gender. Gender arrives already totalled by the database. */
export async function getEventBreakdown(eventId: string) {
  const rows = must(await db().rpc("event_breakdown", { p_event: eventId })) as
    { dimension: "major" | "school_year" | "gender"; label: string; total: number }[];
  const pick = (dim: string, order: readonly string[]): BarDatum[] => {
    const totals = new Map(rows.filter((r) => r.dimension === dim).map((r) => [r.label, r.total]));
    return [...order, "Not given"].filter((l) => totals.has(l)).map((l) => ({ label: l, value: totals.get(l)! }));
  };
  return {
    byMajor: pick("major", MAJORS).sort((a, b) => b.value - a.value),
    byYear: pick("school_year", SCHOOL_YEARS),
    byGender: pick("gender", GENDERS),
  };
}
