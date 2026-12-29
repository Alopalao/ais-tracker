"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/server/guards";
import { updateStudentProfile } from "@/lib/data/students";
import { firstError, formFields, profileSchema } from "@/lib/validation";
import { checkinPath, safeTag, type FormState } from "./state";

/** Members may change only their major and school year (an officer may be adding them for the first time). */
export async function updateProfile(_prev: FormState, form: FormData): Promise<FormState> {
  const student = await requireStudent();
  const parsed = profileSchema.safeParse(formFields(form, ["major", "school_year"]));
  if (!parsed.success) return { error: firstError(parsed.error) };
  await updateStudentProfile(student.id, parsed.data);
  revalidatePath("/profile");
  return { ok: true, message: "Saved." };
}

/** At the door, for an officer who never registered as a member: add major and year, then check in. */
export async function completeProfileAndCheckIn(_prev: FormState, form: FormData): Promise<FormState> {
  const student = await requireStudent();
  const parsed = profileSchema.safeParse(formFields(form, ["major", "school_year"]));
  if (!parsed.success) return { error: firstError(parsed.error) };
  await updateStudentProfile(student.id, parsed.data);
  redirect(checkinPath(safeTag(form.get("tag"))));
}
