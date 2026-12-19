"use server";
import { revalidatePath } from "next/cache";
import { requireOfficer, requireStudent } from "@/lib/server/guards";
import { getPublicEvent, isUuid } from "@/lib/data/events";
import { insertQuestion, setQuestionForwarded } from "@/lib/data/questions";
import { firstError, formFields, questionSchema } from "@/lib/validation";
import type { FormState } from "./state";

/** "Ask the speaker" on the member event page. */
export async function askQuestion(_prev: FormState, form: FormData): Promise<FormState> {
  const student = await requireStudent();
  const values = formFields(form, ["event_id", "body"]);
  const parsed = questionSchema.safeParse(values);
  if (!parsed.success) return { error: firstError(parsed.error), values };
  if (!(await getPublicEvent(parsed.data.event_id))) return { error: "That event no longer exists.", values };
  await insertQuestion(student.id, parsed.data.event_id, parsed.data.body);
  revalidatePath(`/events/${parsed.data.event_id}`);
  revalidatePath("/questions");
  return { ok: true, message: "Sent. Officers pass questions on to the speaker." };
}

/** Officer "Mark forwarded" toggle. */
export async function toggleForwarded(form: FormData) {
  const officer = await requireOfficer("forwardQuestions");
  const id = String(form.get("question_id") ?? "");
  if (!isUuid(id)) return;
  await setQuestionForwarded(id, form.get("forwarded") === "true", officer.id);
  revalidatePath("/officer", "layout");
}
