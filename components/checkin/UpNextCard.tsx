import Link from "next/link";
import { CalendarClock, MapPin } from "lucide-react";
import { AudienceChip } from "@/components/ui/Chip";
import { EventPoster } from "@/components/ui/EventPoster";
import { AddToCalendar } from "@/components/member/AddToCalendar";
import { fmtRange } from "@/lib/format";
import { publicUrl } from "@/lib/server/storage";
import type { PublicEvent } from "@/lib/types";

/** "Up next" card: poster, date, room, audience and Add to my calendar. */
export function UpNextCard({ event, heading = "Up next", linkToEvent = true }: { event: PublicEvent; heading?: string; linkToEvent?: boolean }) {
  const title = <h3 className="text-lg font-semibold leading-snug">{event.title}</h3>;
  return (
    <section className="overflow-hidden rounded-card border border-line bg-white">
      <EventPoster url={publicUrl("posters", event.poster_path)} title={event.title} type={event.type} className="h-36" />
      <div className="space-y-3 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{heading}</p>
        {linkToEvent ? <Link href={`/events/${event.id}`} className="text-ink no-underline">{title}</Link> : title}
        <div className="space-y-1 text-sm text-muted">
          <p className="flex items-center gap-2"><CalendarClock aria-hidden className="size-4" strokeWidth={1.75} />{fmtRange(event.starts_at, event.ends_at)}</p>
          {event.room && <p className="flex items-center gap-2"><MapPin aria-hidden className="size-4" strokeWidth={1.75} />{event.room}</p>}
        </div>
        <AudienceChip audience={event.audience} />
        <AddToCalendar event={event} />
      </div>
    </section>
  );
}
