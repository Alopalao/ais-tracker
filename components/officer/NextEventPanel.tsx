import { Radio } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { AudienceChip, Chip } from "@/components/ui/Chip";
import { LinkButton } from "@/components/ui/Button";
import { fmtDateTime, fmtRange, plural } from "@/lib/format";
import type { PublicEvent } from "@/lib/types";

/** Overview "Next event" card with the Open live check-in button. */
export function NextEventPanel({ event }: { event: PublicEvent | null }) {
  if (!event) return <Card><p className="text-sm text-muted">No upcoming events. Create one in the Calendar.</p></Card>;
  const open = new Date(event.checkin_opens_at) <= new Date();
  return (
    <Card className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{open ? "Happening now" : "Next event"}</p>
      <h2 className="text-xl font-semibold">{event.title}</h2>
      <p className="text-sm text-muted">{fmtRange(event.starts_at, event.ends_at)}{event.room ? ` · ${event.room}` : ""}</p>
      <div className="flex flex-wrap gap-2">
        <AudienceChip audience={event.audience} />
        <Chip>{plural(event.question_count, "question")}</Chip>
      </div>
      <p className="text-sm">{open ? "Check-in is open now." : `Check-in opens at ${fmtDateTime(event.checkin_opens_at)}.`}</p>
      <LinkButton href="/officer/live">
        <Radio aria-hidden className="size-4" strokeWidth={1.75} /> Open live check-in
      </LinkButton>
    </Card>
  );
}
