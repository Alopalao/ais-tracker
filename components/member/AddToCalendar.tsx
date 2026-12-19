import { CalendarPlus } from "lucide-react";
import { googleCalendarUrl, icsUrl } from "@/lib/calendar-links";
import { buttonClass } from "@/components/ui/Button";
import type { PublicEvent } from "@/lib/types";

/** .ics download (Apple, Outlook) plus a Google Calendar link. */
export function AddToCalendar({ event }: { event: PublicEvent }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={icsUrl(event.id)} download className={buttonClass("secondary")}>
        <CalendarPlus aria-hidden className="size-4" strokeWidth={1.75} />
        Add to my calendar
      </a>
      <a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" className={buttonClass("ghost")}>
        Google Calendar
      </a>
    </div>
  );
}
