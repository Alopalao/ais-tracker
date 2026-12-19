import "server-only";
import { db, must } from "@/lib/server/db";
import type { CheckInResult } from "@/lib/types";

/** Check-in and its points in one transaction (see record_check_in in the migrations). */
export async function recordCheckIn(
  studentId: string, eventId: string, method: "tap" | "officer", officerId: string | null = null,
): Promise<CheckInResult> {
  const rows = must(await db().rpc("record_check_in", {
    p_student: studentId, p_event: eventId, p_method: method, p_officer: officerId,
  }));
  return (rows as CheckInResult[])[0];
}

export type HistoryRow = { id: string; checked_in_at: string; event_id: string; title: string; starts_at: string; points: number };

/** A member's attended events with the points each earned, newest first. */
export async function getMemberHistory(studentId: string): Promise<HistoryRow[]> {
  const rows = must(await db().from("check_ins")
    .select("id, checked_in_at, event_id, events(title, starts_at), points_log(amount)")
    .eq("student_id", studentId)) as unknown as {
      id: string; checked_in_at: string; event_id: string;
      events: { title: string; starts_at: string } | null; points_log: { amount: number }[];
    }[];
  return rows
    .map((r) => ({
      id: r.id, checked_in_at: r.checked_in_at, event_id: r.event_id,
      title: r.events?.title ?? "Event", starts_at: r.events?.starts_at ?? r.checked_in_at,
      points: r.points_log.reduce((sum, p) => sum + p.amount, 0),
    }))
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
}

export type FeedRow = {
  id: string; student_id: string; full_name: string; major_at_checkin: string; school_year_at_checkin: string;
  method: "tap" | "officer"; checked_in_at: string; is_first_time: boolean; unpaid_flag: boolean;
};

/** Latest check-ins for the Live page feed. */
export async function getLatestCheckIns(eventId: string, limit = 25): Promise<FeedRow[]> {
  return must(await db().from("check_in_details")
    .select("id, student_id, full_name, major_at_checkin, school_year_at_checkin, method, checked_in_at, is_first_time, unpaid_flag")
    .eq("event_id", eventId).order("checked_in_at", { ascending: false }).limit(limit)) as FeedRow[];
}

export async function countCheckIns(eventId: string) {
  const { count, error } = await db().from("check_ins").select("id", { count: "exact", head: true }).eq("event_id", eventId);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** Ids of students already checked in to an event. */
export async function checkedInStudentIds(eventId: string) {
  const rows = must(await db().from("check_ins").select("student_id").eq("event_id", eventId)) as { student_id: string }[];
  return new Set(rows.map((r) => r.student_id));
}
