import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { db, must } from "./db";
import { newToken, sha256 } from "./crypto";
import type { Officer, Student } from "@/lib/types";

// One person, one session: officers are members with a role (students.role).
// Server-set, Secure, HttpOnly cookie: Safari's 7-day purge only hits script-written storage.
const COOKIE = "ais_member"; // the members' existing cookie, so they stay signed in
const OLD_OFFICER_COOKIE = "ais_officer"; // before officers and members shared one table
const SESSION_DAYS = 400; // browsers cap cookie lifetime at 400 days
/** Officer access needs a sign-in within this many days; member access lasts the whole session. */
const OFFICER_DAYS = 30;

export async function startSession(personId: string) {
  await endSession(); // a new sign-in on this device replaces the old session
  const token = newToken();
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  must(await db().from("sessions").insert({ token_hash: sha256(token), expires_at: expires.toISOString(), student_id: personId }));
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db().from("sessions").delete().eq("token_hash", sha256(token));
  jar.delete(COOKIE);
  if (jar.has(OLD_OFFICER_COOKIE)) jar.delete(OLD_OFFICER_COOKIE);
}

/** The signed-in person and when they signed in. Read once per request. */
const currentSession = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const rows = must(await db().from("sessions").select("student_id, expires_at, created_at")
    .eq("token_hash", sha256(token)).limit(1)) as { student_id: string; expires_at: string; created_at: string }[];
  const s = rows?.[0];
  if (!s || new Date(s.expires_at) < new Date()) return null;
  const person = must(await db().from("students").select("*").eq("id", s.student_id).maybeSingle()) as Student | null;
  return person ? { person, signedInAt: new Date(s.created_at) } : null;
});

/** The signed-in person (member, officer or both). */
export async function currentStudent(): Promise<Student | null> {
  return (await currentSession())?.person ?? null;
}

/**
 * The signed-in person while they hold an officer role and signed in within OFFICER_DAYS.
 * Setting someone's role to null ends their officer access on their next click.
 */
export async function currentOfficer(): Promise<Officer | null> {
  const s = await currentSession();
  if (!s?.person.role) return null;
  if (Date.now() - s.signedInAt.getTime() > OFFICER_DAYS * 864e5) return null;
  return s.person as Officer;
}
