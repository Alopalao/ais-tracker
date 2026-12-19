import Link from "next/link";
import { AudienceChip, Chip } from "@/components/ui/Chip";
import { EventPoster } from "@/components/ui/EventPoster";
import { fmtDate, fmtTime, plural } from "@/lib/format";
import { publicUrl } from "@/lib/server/storage";
import type { PublicEvent } from "@/lib/types";

/** Calendar tab card: poster across the top with the title, date · time · room, audience, question count. */
export function EventListCard({ event }: { event: PublicEvent }) {
  return (
    <Link href={`/events/${event.id}`} className="block overflow-hidden rounded-card border border-line bg-white text-ink no-underline hover:border-navy/40">
      <div className="relative">
        <EventPoster url={publicUrl("posters", event.poster_path)} title={event.title} type={event.type} className="h-36" />
        <div className="absolute inset-x-0 bottom-0 bg-ink/75 px-4 py-2.5">
          <h2 className="font-semibold leading-snug text-white">{event.title}</h2>
        </div>
      </div>
      <div className="space-y-2 p-4">
        <p className="text-sm text-muted">
          {fmtDate(event.starts_at)} · {fmtTime(event.starts_at)}{event.room ? ` · ${event.room}` : ""}
        </p>
        <div className="flex flex-wrap gap-2">
          <AudienceChip audience={event.audience} />
          <Chip>{plural(event.question_count, "question")}</Chip>
        </div>
      </div>
    </Link>
  );
}
