"use server";
import { revalidatePath } from "next/cache";
import { requireOfficer } from "@/lib/server/guards";
import { isUuid } from "@/lib/data/events";
import { setStudentPaid } from "@/lib/data/students";

/** Admin and membership roles can toggle Paid. */
export async function togglePaid(form: FormData) {
  await requireOfficer("editStudents");
  const id = String(form.get("student_id") ?? "");
  if (!isUuid(id)) return;
  await setStudentPaid(id, form.get("paid") === "true");
  revalidatePath("/officer/students", "layout");
}
