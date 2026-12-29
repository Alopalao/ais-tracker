"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOfficer } from "@/lib/server/guards";
import { isUuid } from "@/lib/data/events";
import { deleteStudent, setStudentPaid } from "@/lib/data/students";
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
