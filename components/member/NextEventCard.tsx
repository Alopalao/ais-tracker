import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AudienceChip } from "@/components/ui/Chip";
import { fmtDateTime } from "@/lib/format";
import type { PublicEvent } from "@/lib/types";

/** Tappable "Next event" card on Home. */
export function NextEventCard({ event }: { event: PublicEvent }) {
  return (
    <Link href={`/events/${event.id}`} className="flex items-center gap-3 rounded-card border border-line bg-white p-4 text-ink no-underline hover:border-navy/40">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Next event</p>
        <p className="font-semibold leading-snug">{event.title}</p>
        <p className="text-sm text-muted">{fmtDateTime(event.starts_at)}{event.room ? ` · ${event.room}` : ""}</p>
        <AudienceChip audience={event.audience} />
      </div>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" strokeWidth={1.75} />
    </Link>
  );
}
