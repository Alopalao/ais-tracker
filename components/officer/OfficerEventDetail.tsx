import { Pencil } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/Card";
import { AudienceChip, Chip } from "@/components/ui/Chip";
import { EventPoster } from "@/components/ui/EventPoster";
import { LinkButton } from "@/components/ui/Button";
import { PresenterRow } from "@/components/member/PresenterRow";
import { fmtRange, plural } from "@/lib/format";
import { publicUrl } from "@/lib/server/storage";
import type { FullEvent, OfficerQuestion } from "@/lib/types";
import { CheckInStatus } from "./CheckInStatus";
import { OfficerQuestionList } from "./OfficerQuestionList";
import { PrivateNotesBox } from "./PrivateNotesBox";

/** Calendar event detail for officers: everything, including private notes and named questions. */
export function OfficerEventDetail({ event, questions, checkedIn, canEdit, canForward }: {
  event: FullEvent; questions: OfficerQuestion[]; checkedIn: number; canEdit: boolean; canForward: boolean;
}) {
  const waiting = questions.filter((q) => !q.forwarded).length;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <article className="overflow-hidden rounded-card border border-line bg-white">
        <EventPoster url={publicUrl("posters", event.poster_path)} title={event.title} type={event.type} className="h-52" />
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold">{event.title}</h1>
              <p className="mt-1 text-sm text-muted">{fmtRange(event.starts_at, event.ends_at)}{event.room ? ` · ${event.room}` : ""}</p>
            </div>
            {canEdit && (
              <LinkButton href={`/officer/calendar/${event.id}/edit`} variant="secondary">
                <Pencil aria-hidden className="size-4" strokeWidth={1.75} /> Edit event
              </LinkButton>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <AudienceChip audience={event.audience} />
            <Chip tone="amber">{plural(event.points, "point")}</Chip>
            <Chip>{event.type}</Chip>
            {event.capacity && <Chip>Capacity {event.capacity}</Chip>}
          </div>
          <CheckInStatus opensAt={event.checkin_opens_at} endsAt={event.ends_at} checkedIn={checkedIn} />
          {event.presenter_name && <PresenterRow name={event.presenter_name} photoUrl={publicUrl("presenters", event.presenter_photo_path)} />}
          {event.public_description && <p className="whitespace-pre-wrap text-sm leading-relaxed">{event.public_description}</p>}
          <PrivateNotesBox notes={event.private_notes} />
        </div>
      </article>

      <Card className="self-start">
        <CardTitle action={<span className="text-sm text-muted">{waiting} waiting to forward</span>}>
          Member questions ({questions.length})
        </CardTitle>
        <OfficerQuestionList questions={questions} canForward={canForward} />
      </Card>
    </div>
  );
}
