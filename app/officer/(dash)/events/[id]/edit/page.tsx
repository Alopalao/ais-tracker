import { notFound } from "next/navigation";
import { DeleteEvent } from "@/components/officer/DeleteEvent";
import { OfficerBack } from "@/components/officer/OfficerBack";
import { EventForm } from "@/components/officer/EventForm";
import { eventFormValues } from "@/components/officer/eventFormValues";
import { PageHeader } from "@/components/ui/PageHeader";
import { can } from "@/lib/auth/permissions";
import { getEventDeleteImpact, getFullEvent, isUuid } from "@/lib/data/events";
import { requireOfficer } from "@/lib/server/guards";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const officer = await requireOfficer("editCalendar");
  const { id } = await params;
  const event = isUuid(id) ? await getFullEvent(id) : null;
  if (!event) notFound();
  const impact = await getEventDeleteImpact(event.id);
  return (
    <>
      <OfficerBack fallback="/officer/calendar" />
      <PageHeader title="Edit event" subtitle="Times are Miami time." />
      <EventForm initial={eventFormValues(event)} cancelHref={`/officer/events/${event.id}`} />
      <div className="mt-8">
        <DeleteEvent eventId={event.id} title={event.title} impact={impact} canForce={can(officer.role, "forceDeleteEvents")} />
      </div>
    </>
  );
}
