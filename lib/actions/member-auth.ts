"use server";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { db, must } from "@/lib/server/db";
import { issueCode, verifyCode } from "@/lib/server/codes";
import { currentStudent, endStudentSession, startStudentSession } from "@/lib/server/session";
import { code6, firstError, formFields, memberEmail, registerSchema } from "@/lib/validation";
import { checkinPath, safeNext, safeTag, type FormState } from "./state";

/** First tap on a new phone: register, sign in, and go straight to the check-in. */
export async function registerAndCheckIn(_prev: FormState, form: FormData): Promise<FormState> {
  const values = formFields(form, ["full_name", "fiu_email", "phone", "major", "school_year", "gender"]);
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return { error: firstError(parsed.error), values };

  const { data: student, error } = await db().from("students").insert(parsed.data).select("id, fiu_email").single();
  if (error?.code === "23505") {
    return { error: "That email is already registered. Use “Already a member? Sign in” below.", values };
  }
  if (error) throw new Error(error.message);

  await startStudentSession(student.id);
  // The confirmation code goes out after the response, so nobody waits at the door.
  after(async () => {
    try {
      await issueCode(student.fiu_email, "confirm");
    } catch (e) {
      console.error("Confirmation email failed:", (e as Error).message);
    }
  });
  redirect(checkinPath(safeTag(form.get("tag"))));
}

/** New phone, existing member: step 1, email a sign-in code. */
export async function sendMemberCode(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = memberEmail.safeParse(form.get("email"));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const email = parsed.data;
  const found = must(await db().from("students").select("id").eq("fiu_email", email).maybeSingle());
  if (!found) return { error: "We don't have that email yet. Tap the tag at an event to register." };
  try {
    await issueCode(email, "student");
  } catch {
    return { error: "We couldn't send the email. Ask an officer to check you in." };
  }
  return { sent: true, email };
}

/** Step 2: check the code and sign this phone in. */
export async function verifyMemberCode(_prev: FormState, form: FormData): Promise<FormState> {
  const email = memberEmail.safeParse(form.get("email"));
  const code = code6.safeParse(form.get("code"));
  if (!email.success) return { error: firstError(email.error) };
  if (!code.success) return { sent: true, email: email.data, error: firstError(code.error) };
  if (!(await verifyCode(email.data, "student", code.data))) {
    return { sent: true, email: email.data, error: "That code is wrong or expired." };
  }
  const s = must(await db().from("students").select("id").eq("fiu_email", email.data).single());
  await startStudentSession(s!.id);
  redirect(safeNext(form.get("next")));
}

/** The code from the welcome email, entered on the Home page. */
export async function confirmEmail(_prev: FormState, form: FormData): Promise<FormState> {
  const student = await currentStudent();
  if (!student) redirect("/signin");
  const code = code6.safeParse(form.get("code"));
  if (!code.success) return { error: firstError(code.error) };
  if (!(await verifyCode(student.fiu_email, "confirm", code.data))) {
    return { error: "That code is wrong or expired. Send a new one below." };
  }
  must(await db().from("students").update({ email_confirmed: true }).eq("id", student.id));
  return { ok: true, message: "Email confirmed. Thanks!" };
}

export async function resendConfirmation(_prev: FormState): Promise<FormState> {
  const student = await currentStudent();
  if (!student) redirect("/signin");
  try {
    await issueCode(student.fiu_email, "confirm");
  } catch {
    return { error: "We couldn't send the email. Try again later." };
  }
  return { message: `New code sent to ${student.fiu_email}.` };
}

export async function memberSignOut() {
  await endStudentSession();
  redirect("/signin");
}
