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

// TEMPORARY, for initial testing: this email signs in as an admin with no emailed code. The account
// is created on first use. Anyone who types it gets admin on the real data. To turn it off, set it
// to "" (or revert the commit that added it) and delete the account in Students.
const DEMO_ADMIN_EMAIL = "admin@admin.com";

async function demoAdminSignIn(next: string): Promise<never> {
  await db().from("students").upsert(
    { full_name: "Demo Admin", fiu_email: DEMO_ADMIN_EMAIL, role: "admin", email_confirmed: true },
    { onConflict: "fiu_email", ignoreDuplicates: true },
  );
  const person = must(await db().from("students").select("id, role").eq("fiu_email", DEMO_ADMIN_EMAIL).single()) as
    { id: string; role: OfficerRole | null };
  await startSession(person.id);
  redirect(next || (person.role ? homeFor(person.role) : "/"));
}

/** Step 1: email a sign-in code. Any address is accepted here: an officer may not use an FIU one. */
export async function sendSignInCode(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = anyEmail.safeParse(form.get("email"));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const email = parsed.data;
  if (DEMO_ADMIN_EMAIL && email === DEMO_ADMIN_EMAIL) await demoAdminSignIn(safeNext(form.get("next"), ""));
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

export async function signOut() {
  await endSession();
  redirect("/signin");
}
