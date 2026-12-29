import "server-only";
import { db, must } from "@/lib/server/db";
import type { Student, StudentStats } from "@/lib/types";

export async function getStudentStats(studentId: string): Promise<StudentStats> {
  const row = must(await db().from("student_stats").select("*").eq("student_id", studentId).maybeSingle());
  return (row as StudentStats) ?? {
    student_id: studentId, events_attended: 0, first_checkin_at: null, last_checkin_at: null, points_total: 0,
  };
}

export async function updateStudentProfile(studentId: string, fields: Pick<Student, "major" | "school_year">) {
  must(await db().from("students").update(fields).eq("id", studentId));
}

// ---------- Officer reads ----------

/** Officer list row: no gender, ever. */
export type StudentRow = Pick<Student, "id" | "full_name" | "fiu_email" | "major" | "school_year" | "paid"> &
  Pick<StudentStats, "events_attended" | "last_checkin_at" | "first_checkin_at">;

export type StudentFilters = { q?: string; major?: string; year?: string; sort?: "most" | "fewest" };

export async function listStudents(f: StudentFilters = {}): Promise<StudentRow[]> {
  let query = db().from("students").select("id, full_name, fiu_email, major, school_year, paid");
  const q = (f.q ?? "").replace(/[%,()*\\]/g, "").trim();
  if (q) query = query.or(`full_name.ilike.%${q}%,fiu_email.ilike.%${q}%`);
  if (f.major) query = query.eq("major", f.major);
  if (f.year) query = query.eq("school_year", f.year);
  const students = must(await query) as Pick<Student, "id" | "full_name" | "fiu_email" | "major" | "school_year" | "paid">[];
  const stats = await statsById(students.map((s) => s.id));
  const dir = f.sort === "fewest" ? 1 : -1;
  return students
    .map((s) => {
      const st = stats.get(s.id);
      return {
        ...s,
        events_attended: st?.events_attended ?? 0,
        first_checkin_at: st?.first_checkin_at ?? null,
        last_checkin_at: st?.last_checkin_at ?? null,
      };
    })
    .sort((a, b) => dir * (a.events_attended - b.events_attended) || a.full_name.localeCompare(b.full_name));
}

async function statsById(ids: string[]) {
  if (ids.length === 0) return new Map<string, StudentStats>();
  const rows = must(await db().from("student_stats").select("*").in("student_id", ids)) as StudentStats[];
  return new Map(rows.map((r) => [r.student_id, r]));
}

export type StudentDetail = {
  student: Pick<Student, "id" | "full_name" | "fiu_email" | "phone" | "major" | "school_year" | "paid" | "joined_at" | "email_confirmed">;
  stats: StudentStats;
  attended: { event_id: string; title: string; starts_at: string; method: "tap" | "officer"; checked_in_at: string }[];
};

export async function getStudentDetail(id: string): Promise<StudentDetail | null> {
  const student = must(await db().from("students")
    .select("id, full_name, fiu_email, phone, major, school_year, paid, joined_at, email_confirmed")
    .eq("id", id).maybeSingle()) as StudentDetail["student"] | null;
  if (!student) return null;
  const rows = must(await db().from("check_ins").select("event_id, method, checked_in_at, events(title, starts_at)")
    .eq("student_id", id)) as unknown as
    { event_id: string; method: "tap" | "officer"; checked_in_at: string; events: { title: string; starts_at: string } | null }[];
  const attended = rows
    .map((r) => ({ event_id: r.event_id, method: r.method, checked_in_at: r.checked_in_at,
      title: r.events?.title ?? "Event", starts_at: r.events?.starts_at ?? r.checked_in_at }))
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
  return { student, stats: await getStudentStats(id), attended };
}

/** Names for "Check in by name" (door helpers see names only). Only people who can be checked in. */
export async function listStudentNames() {
  return must(await db().from("students").select("id, full_name, major, school_year")
    .not("major", "is", null).not("school_year", "is", null).order("full_name")) as
    { id: string; full_name: string; major: NonNullable<Student["major"]>; school_year: NonNullable<Student["school_year"]> }[];
}

/**
 * Deletes a person for good. Their check-ins, points, questions and sessions go with them
 * (on delete cascade); records of what they did as an officer keep the record, without the name.
 */
export async function deleteStudent(id: string) {
  const row = must(await db().from("students").select("fiu_email").eq("id", id).maybeSingle()) as { fiu_email: string } | null;
  if (!row) return;
  must(await db().from("students").delete().eq("id", id));
  must(await db().from("login_codes").delete().eq("email", row.fiu_email));
}

export async function setStudentPaid(id: string, paid: boolean) {
  must(await db().from("students").update({ paid }).eq("id", id));
}
