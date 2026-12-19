"use server";
import { revalidatePath } from "next/cache";
import { requireStudent } from "@/lib/server/guards";
import { updateStudentProfile } from "@/lib/data/students";
import { firstError, formFields, profileSchema } from "@/lib/validation";
import type { FormState } from "./state";

/** Members may change only their major and school year. */
export async function updateProfile(_prev: FormState, form: FormData): Promise<FormState> {
  const student = await requireStudent();
  const parsed = profileSchema.safeParse(formFields(form, ["major", "school_year"]));
  if (!parsed.success) return { error: firstError(parsed.error) };
  await updateStudentProfile(student.id, parsed.data);
  revalidatePath("/profile");
  return { ok: true, message: "Saved." };
}
