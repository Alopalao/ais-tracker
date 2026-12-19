import "server-only";
import { cookies } from "next/headers";
import { db, must } from "./db";
import { newToken, sha256 } from "./crypto";
import type { Officer, Student } from "@/lib/types";

// Server-set, Secure, HttpOnly cookies: Safari's 7-day purge only hits script-written storage.
const STUDENT_COOKIE = "ais_member";
const OFFICER_COOKIE = "ais_officer";
const STUDENT_DAYS = 400; // browsers cap cookie lifetime at 400 days
const OFFICER_DAYS = 30;

type Owner = { student_id: string } | { officer_id: string };

async function start(cookieName: string, days: number, owner: Owner) {
  const token = newToken();
  const expires = new Date(Date.now() + days * 864e5);
  must(await db().from("sessions").insert({ token_hash: sha256(token), expires_at: expires.toISOString(), ...owner }));
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

async function lookup(cookieName: string) {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const rows = must(await db().from("sessions").select("student_id, officer_id, expires_at")
    .eq("token_hash", sha256(token)).limit(1));
  const s = rows?.[0];
  if (!s || new Date(s.expires_at) < new Date()) return null;
  return s as { student_id: string | null; officer_id: string | null };
}

async function end(cookieName: string) {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await db().from("sessions").delete().eq("token_hash", sha256(token));
  jar.delete(cookieName);
}

export const startStudentSession = (studentId: string) => start(STUDENT_COOKIE, STUDENT_DAYS, { student_id: studentId });
export const startOfficerSession = (officerId: string) => start(OFFICER_COOKIE, OFFICER_DAYS, { officer_id: officerId });
export const endStudentSession = () => end(STUDENT_COOKIE);
export const endOfficerSession = () => end(OFFICER_COOKIE);

export async function currentStudent(): Promise<Student | null> {
  const s = await lookup(STUDENT_COOKIE);
  if (!s?.student_id) return null;
  return must(await db().from("students").select("*").eq("id", s.student_id).maybeSingle()) as Student | null;
}

/** Returns the officer only while active: deactivating an officer ends access immediately. */
export async function currentOfficer(): Promise<Officer | null> {
  const s = await lookup(OFFICER_COOKIE);
  if (!s?.officer_id) return null;
  const o = must(await db().from("officers").select("*").eq("id", s.officer_id).maybeSingle()) as Officer | null;
  return o?.active ? o : null;
}
