"use server";
import { redirect } from "next/navigation";
import { db, must } from "@/lib/server/db";
import { issueCode, verifyCode } from "@/lib/server/codes";
import { endSession, startSession } from "@/lib/server/session";
import { homeFor } from "@/lib/auth/permissions";
import { anyEmail, code6, firstError } from "@/lib/validation";
import type { OfficerRole } from "@/lib/constants";
import { safeNext, type FormState } from "./state";

// One sign-in for members and officers: officers are members with a role (students.role).

/** Step 1: email a sign-in code. Any address is accepted here: an officer may not use an FIU one. */
export async function sendSignInCode(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = anyEmail.safeParse(form.get("email"));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const email = parsed.data;
  const found = must(await db().from("students").select("id").eq("fiu_email", email).maybeSingle());
  if (!found) return { error: "We don't have that email yet. Register first (link below)." };
  try {
    await issueCode(email, "signin");
  } catch {
    return { error: "We couldn't send the email. Ask an officer to check you in." };
  }
  return { sent: true, email };
}

/** Step 2: check the code and sign this device in. Officers land on their dashboard unless a page was asked for. */
export async function verifySignInCode(_prev: FormState, form: FormData): Promise<FormState> {
  const email = anyEmail.safeParse(form.get("email"));
  const code = code6.safeParse(form.get("code"));
  if (!email.success) return { error: firstError(email.error) };
  if (!code.success) return { sent: true, email: email.data, error: firstError(code.error) };
  if (!(await verifyCode(email.data, "signin", code.data))) {
    return { sent: true, email: email.data, error: "That code is wrong or expired." };
  }
  const person = must(await db().from("students").select("id, role").eq("fiu_email", email.data).maybeSingle()) as
    { id: string; role: OfficerRole | null } | null;
  if (!person) return { error: "We don't have that email yet. Register first (link below)." };
  // The code reached their inbox, so the email is theirs.
  must(await db().from("students").update({ email_confirmed: true }).eq("id", person.id));
  await startSession(person.id);
  const next = safeNext(form.get("next"), "");
  redirect(next || (person.role ? homeFor(person.role) : "/"));
}

/** Password sign-in, only for accounts given one in the database (demo / tester logins). */
export async function passwordSignIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = anyEmail.safeParse(form.get("email"));
  const password = String(form.get("password") ?? "");
  if (!email.success) return { error: firstError(email.error), email: "" };
  if (!password || password.length > 200) return { error: "Enter your password.", email: email.data };
  // Checked in the database (bcrypt); 10 wrong tries in a row lock the password.
  const id = must(await db().rpc("password_sign_in", { p_email: email.data, p_password: password })) as string | null;
  if (!id) return { error: "Wrong email or password, or this account can't use a password.", email: email.data };
  const person = must(await db().from("students").select("role").eq("id", id).single()) as { role: OfficerRole | null };
  await startSession(id);
  const next = safeNext(form.get("next"), "");
  redirect(next || (person.role ? homeFor(person.role) : "/"));
}

export async function signOut() {
  await endSession();
  redirect("/signin");
}
