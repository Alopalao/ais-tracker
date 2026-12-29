import { dateToLocalInput } from "@/lib/format";
import type { EventFormValues } from "@/components/officer/EventForm";
import type { FullEvent } from "@/lib/types";

/** Form defaults for a new event, or an existing event converted to Miami-time inputs. */
export function eventFormValues(e?: FullEvent | null): EventFormValues {
  if (!e) {
    return {
      title: "", type: "Speaker", audience: "Open to all", starts_at: "", ends_at: "", checkin_opens_at: "",
      room: "", points: "1", capacity: "", presenter_name: "", public_description: "", private_notes: "",
      hasPoster: false, hasPresenterPhoto: false,
    };
  }
  return {
    id: e.id, title: e.title, type: e.type, audience: e.audience,
    starts_at: dateToLocalInput(e.starts_at), ends_at: dateToLocalInput(e.ends_at),
    checkin_opens_at: dateToLocalInput(e.checkin_opens_at), room: e.room ?? "", points: String(e.points),
    capacity: e.capacity ? String(e.capacity) : "", presenter_name: e.presenter_name ?? "",
    public_description: e.public_description ?? "", private_notes: e.private_notes ?? "",
    hasPoster: !!e.poster_path, hasPresenterPhoto: !!e.presenter_photo_path,
  };
}
