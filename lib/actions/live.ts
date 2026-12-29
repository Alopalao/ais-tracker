"use server";
import { revalidatePath } from "next/cache";
import { requireOfficer } from "@/lib/server/guards";
import { isUuid } from "@/lib/data/events";
import { recordCheckIn } from "@/lib/data/checkins";

export type CheckInByNameState = { status?: "new" | "already"; studentId?: string; error?: string } | null;

/** "Check in by name" on the Live page; records which officer did it. */
export async function checkInByName(_prev: CheckInByNameState, form: FormData): Promise<CheckInByNameState> {
  const officer = await requireOfficer("checkInByName");
  const studentId = String(form.get("student_id") ?? "");
  const eventId = String(form.get("event_id") ?? "");
  if (!isUuid(studentId) || !isUuid(eventId)) return { error: "Something went wrong. Refresh and try again." };
  const res = await recordCheckIn(studentId, eventId, "officer", officer.id);
  if (res.status === "incomplete") return { error: "They need to add their major and school year first (Profile tab)." };
  revalidatePath("/officer/live");
  return { status: res.status === "already" ? "already" : "new", studentId };
}
