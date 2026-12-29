"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireOfficer } from "@/lib/server/guards";
import { db, must } from "@/lib/server/db";
import { uploadImage } from "@/lib/server/storage";
import { can } from "@/lib/auth/permissions";
import { deleteEventRow, getEventDeleteImpact, getFullEvent, isUuid } from "@/lib/data/events";
import { localInputToDate } from "@/lib/format";
import { eventSchema, firstError, formFields } from "@/lib/validation";
import type { FormState } from "./state";

const FIELDS = [
  "title", "type", "audience", "starts_at", "ends_at", "checkin_opens_at", "room",
  "points", "capacity", "presenter_name", "public_description", "private_notes",
] as const;

const CHECKIN_DEFAULT_MIN = 15;

/** Create (no event_id) or update an event, including poster and presenter photo uploads. */
export async function saveEvent(_prev: FormState, form: FormData): Promise<FormState> {
  await requireOfficer("editCalendar");
  const values = formFields(form, FIELDS);
  const fail = (error: string): FormState => ({ error, values });
  const parsed = eventSchema.safeParse(values);
  if (!parsed.success) return fail(firstError(parsed.error));
  const v = parsed.data;

  const startsAt = localInputToDate(v.starts_at);
  const endsAt = localInputToDate(v.ends_at);
  const opensAt = v.checkin_opens_at
    ? localInputToDate(v.checkin_opens_at)
    : new Date(startsAt.getTime() - CHECKIN_DEFAULT_MIN * 60_000);
  if (endsAt <= startsAt) return fail("The event must end after it starts.");
  if (opensAt >= endsAt) return fail("Check-in must open before the event ends.");

  const editingId = String(form.get("event_id") ?? "");
  const existing = editingId ? await getFullEvent(editingId) : null;
  if (editingId && (!isUuid(editingId) || !existing)) return fail("That event no longer exists.");

  let posterPath = existing?.poster_path ?? null;
  let photoPath = existing?.presenter_photo_path ?? null;
  try {
    posterPath = (await uploadImage("posters", form.get("poster"), "events")) ?? posterPath;
    photoPath = (await uploadImage("presenters", form.get("presenter_photo"), "events")) ?? photoPath;
  } catch (e) {
    return fail(`${(e as Error).message} Choose the image again.`);
  }
  if (form.get("remove_poster") === "on") posterPath = null;
  if (form.get("remove_presenter_photo") === "on") photoPath = null;

  const row = {
    title: v.title, type: v.type, audience: v.audience, room: v.room, points: v.points, capacity: v.capacity,
    presenter_name: v.presenter_name, public_description: v.public_description, private_notes: v.private_notes,
    starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(), checkin_opens_at: opensAt.toISOString(),
    poster_path: posterPath, presenter_photo_path: photoPath,
  };

  const saved = existing
    ? must(await db().from("events").update(row).eq("id", existing.id).select("id").single())
    : must(await db().from("events").insert(row).select("id").single());

  revalidatePath("/", "layout");
  redirect(`/officer/events/${saved!.id}`);
}

/**
 * Delete an event after typing DELETE. Without `force`, only an event with no check-ins.
 * With `force` (admins only), its check-ins, the points they earned and its questions go too.
 */
export async function deleteEvent(_prev: FormState, form: FormData): Promise<FormState> {
  const officer = await requireOfficer("editCalendar");
  const id = String(form.get("event_id") ?? "");
  const force = form.get("force") === "true";
  if (!isUuid(id)) return { error: "Something went wrong. Refresh and try again." };
  if (String(form.get("confirm") ?? "").trim() !== "DELETE") return { error: "Type DELETE to confirm." };
  if (force && !can(officer.role, "forceDeleteEvents")) return { error: "Only an admin can force-delete an event." };
  const impact = await getEventDeleteImpact(id);
  if (impact.checkIns > 0 && !force) {
    return { error: "Someone checked in after this page loaded, so it can't be deleted. Refresh the page." };
  }
  await deleteEventRow(id);
  revalidatePath("/", "layout");
  redirect("/officer/calendar");
}
