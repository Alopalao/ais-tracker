import { EventForm } from "@/components/officer/EventForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireOfficer } from "@/lib/server/guards";
import { eventFormValues } from "@/components/officer/eventFormValues";

export default async function NewEventPage() {
  await requireOfficer("editCalendar");
  return (
    <>
      <PageHeader title="Create event" subtitle="Times are Miami time." />
      <EventForm initial={eventFormValues()} cancelHref="/officer/calendar" />
    </>
  );
}
