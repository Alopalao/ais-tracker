"use client";
import { useActionState, useState } from "react";
import { saveEvent } from "@/lib/actions/events";
import { AUDIENCES, EVENT_TYPES } from "@/lib/constants";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { LinkButton } from "@/components/ui/Button";

export type EventFormValues = {
  id?: string; title: string; type: string; audience: string;
  starts_at: string; ends_at: string; checkin_opens_at: string; // datetime-local strings, Miami time
  room: string; points: string; capacity: string; presenter_name: string;
  public_description: string; private_notes: string;
  hasPoster: boolean; hasPresenterPhoto: boolean;
};

/** "YYYY-MM-DDTHH:mm" minus N minutes, as wall-clock arithmetic (no time zone involved). */
function minusMinutes(local: string, minutes: number) {
  const m = local.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - minutes * 60_000);
  return d.toISOString().slice(0, 16);
}

/** Create/edit event form. Check-in opens defaults to 15 minutes before the start. */
export function EventForm({ initial: given, cancelHref }: { initial: EventFormValues; cancelHref: string }) {
  const [state, action] = useActionState(saveEvent, null);
  // After a failed save, refill from what was typed (React resets the form after an action).
  const initial: EventFormValues = state?.values ? { ...given, ...state.values } : given;
  const [startsAt, setStartsAt] = useState(initial.starts_at);
  const [opensAt, setOpensAt] = useState(initial.checkin_opens_at);
  const [opensTouched, setOpensTouched] = useState(Boolean(initial.id));

  return (
    // Remount with the typed values after an error: React's post-action reset would clear the dropdowns.
    <form key={JSON.stringify(state?.values ?? {})} action={action} className="space-y-5">
      {initial.id && <input type="hidden" name="event_id" value={initial.id} />}

      <section className="grid gap-4 rounded-card border border-line bg-white p-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <Field label="Title" htmlFor="title"><Input id="title" name="title" defaultValue={initial.title} required maxLength={150} /></Field>
        </div>
        <Field label="Type" htmlFor="type"><Select id="type" name="type" options={EVENT_TYPES} defaultValue={initial.type} required /></Field>
        <Field label="Audience" htmlFor="audience"><Select id="audience" name="audience" options={AUDIENCES} defaultValue={initial.audience} required /></Field>
        <Field label="Starts" htmlFor="starts_at">
          <Input id="starts_at" name="starts_at" type="datetime-local" required value={startsAt}
            onChange={(e) => {
              setStartsAt(e.target.value);
              if (!opensTouched) setOpensAt(minusMinutes(e.target.value, 15));
            }} />
        </Field>
        <Field label="Ends" htmlFor="ends_at"><Input id="ends_at" name="ends_at" type="datetime-local" defaultValue={initial.ends_at} required /></Field>
        <Field label="Check-in opens" htmlFor="checkin_opens_at" hint="Defaults to 15 minutes before the start.">
          <Input id="checkin_opens_at" name="checkin_opens_at" type="datetime-local" value={opensAt}
            onChange={(e) => { setOpensAt(e.target.value); setOpensTouched(true); }} />
        </Field>
        <Field label="Room" htmlFor="room"><Input id="room" name="room" defaultValue={initial.room} maxLength={100} /></Field>
        <Field label="Points" htmlFor="points"><Input id="points" name="points" type="number" min={0} max={100} defaultValue={initial.points} required /></Field>
        <Field label="Capacity" htmlFor="capacity" hint="Leave empty for no limit."><Input id="capacity" name="capacity" type="number" min={1} defaultValue={initial.capacity} /></Field>
      </section>

      <section className="grid gap-4 rounded-card border border-line bg-white p-5 md:grid-cols-2">
        <Field label="Presenter name" htmlFor="presenter_name"><Input id="presenter_name" name="presenter_name" defaultValue={initial.presenter_name} maxLength={100} /></Field>
        <Field label="Presenter photo" htmlFor="presenter_photo" hint="JPG, PNG or WebP, up to 5 MB.">
          <Input id="presenter_photo" name="presenter_photo" type="file" accept="image/jpeg,image/png,image/webp" className="py-2" />
          {initial.hasPresenterPhoto && (
            <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="remove_presenter_photo" className="size-4" /> Remove current photo</label>
          )}
        </Field>
        <div className="md:col-span-2">
          <Field label="Poster" htmlFor="poster" hint="JPG, PNG or WebP, up to 5 MB.">
            <Input id="poster" name="poster" type="file" accept="image/jpeg,image/png,image/webp" className="py-2" />
            {initial.hasPoster && (
              <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="remove_poster" className="size-4" /> Remove current poster</label>
            )}
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Public description" htmlFor="public_description" hint="Members see this.">
            <Textarea id="public_description" name="public_description" rows={4} defaultValue={initial.public_description} maxLength={4000} />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Private notes" htmlFor="private_notes" hint="Officers only. Never shown to members.">
            <Textarea id="private_notes" name="private_notes" rows={3} defaultValue={initial.private_notes} maxLength={4000} className="border-amber/60 bg-amber/5" />
          </Field>
        </div>
      </section>

      <FormMessage state={state} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton pendingLabel="Saving…">{initial.id ? "Save changes" : "Create event"}</SubmitButton>
        <LinkButton href={cancelHref} variant="secondary">Cancel</LinkButton>
      </div>
    </form>
  );
}
