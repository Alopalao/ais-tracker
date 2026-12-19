import { notFound } from "next/navigation";
import { EventForm } from "@/components/officer/EventForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { getFullEvent } from "@/lib/data/events";
import { requireOfficer } from "@/lib/server/guards";
import { eventFormValues } from "../../eventFormValues";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  await requireOfficer("editCalendar");
  const event = await getFullEvent((await params).id);
  if (!event) notFound();
  return (
    <>
      <PageHeader title="Edit event" subtitle="Times are Miami time." />
      <EventForm initial={eventFormValues(event)} cancelHref={`/officer/calendar/${event.id}`} />
    </>
  );
}
