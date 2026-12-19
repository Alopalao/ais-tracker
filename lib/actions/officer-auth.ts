"use server";
import { redirect } from "next/navigation";
import { db, must } from "@/lib/server/db";
import { issueCode, verifyCode } from "@/lib/server/codes";
import { endOfficerSession, startOfficerSession } from "@/lib/server/session";
import { homeFor } from "@/lib/auth/permissions";
import { anyEmail, code6, firstError } from "@/lib/validation";
import type { Officer } from "@/lib/types";
import type { FormState } from "./state";

export async function sendOfficerCode(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = anyEmail.safeParse(form.get("email"));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const email = parsed.data;
  const o = must(await db().from("officers").select("id, active").eq("email", email).maybeSingle());
  // Same answer either way, so the form doesn't reveal who is an officer.
  if (o?.active) {
    try {
      await issueCode(email, "officer");
    } catch (e) {
      return { error: `Email failed to send: ${(e as Error).message}` };
    }
  }
  return { sent: true, email };
}

export async function verifyOfficerCode(_prev: FormState, form: FormData): Promise<FormState> {
  const email = anyEmail.safeParse(form.get("email"));
  const code = code6.safeParse(form.get("code"));
  if (!email.success) return { error: firstError(email.error) };
  if (!code.success) return { sent: true, email: email.data, error: firstError(code.error) };
  if (!(await verifyCode(email.data, "officer", code.data))) {
    return { sent: true, email: email.data, error: "That code is wrong or expired." };
  }
  const o = must(await db().from("officers").select("*").eq("email", email.data).maybeSingle()) as Officer | null;
  if (!o?.active) return { sent: true, email: email.data, error: "This account is not active." };
  await startOfficerSession(o.id);
  redirect(homeFor(o.role));
}

export async function officerSignOut() {
  await endOfficerSession();
  redirect("/officer/login");
}
