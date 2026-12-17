import "server-only";
import { db, must } from "./db";
import { isOpen } from "./options";

/** Returns { status: "new" | "already" | "closed", checkIn? } */
export async function checkIn(student, event, method = "tap", officerId = null) {
  if (!isOpen(event)) return { status: "closed" };
  const { data, error } = await db().from("check_ins").insert({
    student_id: student.id, event_id: event.id, method, officer_id: officerId,
    major: student.major, school_year: student.school_year,
  }).select().single();
  if (error?.code === "23505") {
    // Unique (student_id, event_id) — the database blocks the duplicate.
    const existing = must(await db().from("check_ins").select("*")
      .eq("student_id", student.id).eq("event_id", event.id).single());
    return { status: "already", checkIn: existing };
  }
  if (error) throw new Error(error.message);
  return { status: "new", checkIn: data };
}

export async function nextEvent(afterIso) {
  const rows = must(await db().from("events")
    .select("id, slug, title, starts_at, ends_at, room, audience, description")
    .gt("starts_at", afterIso).order("starts_at").limit(1));
  return rows[0] || null;
}
