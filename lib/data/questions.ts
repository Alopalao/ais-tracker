import "server-only";
import { db, must } from "@/lib/server/db";
import type { MemberQuestion, OfficerQuestion } from "@/lib/types";

// ---------- Members: never other students' names ----------

export async function listEventQuestionsForMember(eventId: string, studentId: string): Promise<MemberQuestion[]> {
  return must(await db().rpc("event_questions_for_member", { p_event: eventId, p_student: studentId })) as MemberQuestion[];
}

export type MyQuestion = { id: string; body: string; created_at: string; event_id: string; event_title: string; event_starts_at: string };

export async function listMyQuestions(studentId: string): Promise<MyQuestion[]> {
  const rows = must(await db().from("questions")
    .select("id, body, created_at, event_id, events(title, starts_at)")
    .eq("student_id", studentId).order("created_at", { ascending: false })) as unknown as
    { id: string; body: string; created_at: string; event_id: string; events: { title: string; starts_at: string } | null }[];
  return rows.map((r) => ({
    id: r.id, body: r.body, created_at: r.created_at, event_id: r.event_id,
    event_title: r.events?.title ?? "Event", event_starts_at: r.events?.starts_at ?? r.created_at,
  }));
}

export async function insertQuestion(studentId: string, eventId: string, body: string) {
  must(await db().from("questions").insert({ student_id: studentId, event_id: eventId, body }));
}

// ---------- Officers: full names, forwarded state ----------

export async function listEventQuestionsForOfficer(eventId: string): Promise<OfficerQuestion[]> {
  const rows = must(await db().from("questions")
    // Two links to students (asker and forwarded_by): name the asker's.
    .select("id, body, created_at, forwarded, forwarded_at, students!questions_student_id_fkey(full_name)")
    .eq("event_id", eventId).order("created_at")) as unknown as
    (Omit<OfficerQuestion, "student_name"> & { students: { full_name: string } | null })[];
  return rows.map(({ students, ...q }) => ({ ...q, student_name: students?.full_name ?? "Unknown" }));
}

export async function setQuestionForwarded(questionId: string, forwarded: boolean, officerId: string) {
  must(await db().from("questions").update({
    forwarded,
    forwarded_by: forwarded ? officerId : null,
    forwarded_at: forwarded ? new Date().toISOString() : null,
  }).eq("id", questionId));
}
