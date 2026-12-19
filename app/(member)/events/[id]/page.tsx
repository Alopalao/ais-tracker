import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { AddToCalendar } from "@/components/member/AddToCalendar";
import { PresenterRow } from "@/components/member/PresenterRow";
import { QuestionForm } from "@/components/member/QuestionForm";
import { QuestionList } from "@/components/member/QuestionList";
import { Card } from "@/components/ui/Card";
import { AudienceChip, Chip } from "@/components/ui/Chip";
import { EventPoster } from "@/components/ui/EventPoster";
import { getPublicEvent } from "@/lib/data/events";
import { listEventQuestionsForMember } from "@/lib/data/questions";
import { fmtRange, plural } from "@/lib/format";
import { requireStudent } from "@/lib/server/guards";
import { publicUrl } from "@/lib/server/storage";

/** Member event detail: public fields only, plus questions without other students' names. */
export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const student = await requireStudent();
  const event = await getPublicEvent((await params).id);
  if (!event) notFound();
  const questions = await listEventQuestionsForMember(event.id, student.id);

  return (
    <div className="space-y-4">
      <Link href="/calendar" className="inline-flex min-h-11 items-center gap-1 text-sm no-underline">
        <ChevronLeft aria-hidden className="size-4" /> Calendar
      </Link>
      <article className="overflow-hidden rounded-card border border-line bg-white">
        <EventPoster url={publicUrl("posters", event.poster_path)} title={event.title} type={event.type} className="h-48" />
        <div className="space-y-4 p-4">
          <div>
            <h1 className="text-2xl font-semibold leading-tight">{event.title}</h1>
            <p className="mt-1 text-sm text-muted">{fmtRange(event.starts_at, event.ends_at)}</p>
            {event.room && <p className="text-sm text-muted">{event.room}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <AudienceChip audience={event.audience} />
            <Chip tone="amber">{plural(event.points, "point")}</Chip>
            <Chip>{event.type}</Chip>
          </div>
          {event.presenter_name && (
            <PresenterRow name={event.presenter_name} photoUrl={publicUrl("presenters", event.presenter_photo_path)} />
          )}
          {event.public_description && <p className="whitespace-pre-wrap text-sm leading-relaxed">{event.public_description}</p>}
          <AddToCalendar event={event} />
        </div>
      </article>

      <Card>
        <h2 className="mb-3 text-base font-semibold">Questions for this event ({questions.length})</h2>
        <QuestionForm eventId={event.id} />
        <div className="mt-4 border-t border-line pt-1">
          <QuestionList questions={questions} />
        </div>
      </Card>
    </div>
  );
}
