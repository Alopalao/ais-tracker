"use server";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { db, must } from "@/lib/server/db";
import { issueCode, verifyCode } from "@/lib/server/codes";
import { currentStudent, startSession } from "@/lib/server/session";
import { code6, firstError, formFields, registerSchema } from "@/lib/validation";
import { checkinPath, safeTag, type FormState } from "./state";

/** Creates the member, signs this phone in, and emails the confirmation code after the response. */
async function registerMember(form: FormData): Promise<FormState> {
  const values = formFields(form, ["full_name", "fiu_email", "phone", "major", "school_year", "gender"]);
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return { error: firstError(parsed.error), values };

  const { data: student, error } = await db().from("students").insert(parsed.data).select("id, fiu_email").single();
  if (error?.code === "23505") {
    return { error: "That email is already registered. Use “Already a member? Sign in” below.", values };
  }
  if (error) throw new Error(error.message);

  await startSession(student.id);
  // The confirmation code goes out after the response, so nobody waits at the door.
  after(async () => {
    try {
      await issueCode(student.fiu_email, "confirm");
    } catch (e) {
      console.error("Confirmation email failed:", (e as Error).message);
    }
  });
  return null;
}

/** First tap on a new phone: register, sign in, and go straight to the check-in. */
export async function registerAndCheckIn(_prev: FormState, form: FormData): Promise<FormState> {
  const failed = await registerMember(form);
  if (failed) return failed;
  redirect(checkinPath(safeTag(form.get("tag"))));
}

/** Register without an event (the Register page, or a tag tapped outside event hours). */
export async function registerOnly(_prev: FormState, form: FormData): Promise<FormState> {
  const failed = await registerMember(form);
  if (failed) return failed;
  redirect("/");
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
