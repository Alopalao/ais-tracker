"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOfficer } from "@/lib/server/guards";
import { isUuid } from "@/lib/data/events";
import { db } from "@/lib/server/db";
import { deleteStudent, setStudentPaid } from "@/lib/data/students";
import { firstError, formFields, registerSchema } from "@/lib/validation";
import type { FormState } from "./state";

/** Admin and membership roles can toggle Paid. */
export async function togglePaid(form: FormData) {
  await requireOfficer("editStudents");
  const id = String(form.get("student_id") ?? "");
  if (!isUuid(id)) return;
  await setStudentPaid(id, form.get("paid") === "true");
  revalidatePath("/officer/students", "layout");
}

/** Admins only. The officer must type DELETE; checked here too, not just in the browser. */
export async function removeStudent(_prev: FormState, form: FormData): Promise<FormState> {
  const officer = await requireOfficer("removeStudents");
  const id = String(form.get("student_id") ?? "");
  if (!isUuid(id)) return { error: "Something went wrong. Refresh and try again." };
  if (String(form.get("confirm") ?? "").trim() !== "DELETE") return { error: "Type DELETE to confirm." };
  if (id === officer.id) return { error: "You can't remove your own account." };
  await deleteStudent(id);
  revalidatePath("/officer", "layout");
  redirect("/officer/students");
}

/**
 * Officers add a student by hand (walk-ins, sign-up sheets). No email goes out: the student
 * signs in with their email later, and that sign-in code confirms it.
 */
export async function addStudent(_prev: FormState, form: FormData): Promise<FormState> {
  await requireOfficer("editStudents");
  const values = formFields(form, ["full_name", "fiu_email", "phone", "major", "school_year", "gender"]);
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return { error: firstError(parsed.error), values };
  const paid = form.get("paid") === "on";
  const { data, error } = await db().from("students").insert({ ...parsed.data, paid }).select("id").single();
  if (error?.code === "23505") return { error: "A student with that email is already registered.", values };
  if (error) throw new Error(error.message);
  revalidatePath("/officer", "layout");
  redirect(`/officer/students/${data.id}`);
}
