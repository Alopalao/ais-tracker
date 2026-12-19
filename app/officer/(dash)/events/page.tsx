import { PastEventsTable } from "@/components/officer/PastEventsTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { listPastEvents } from "@/lib/data/events";
import { getAttendance } from "@/lib/data/stats";
import { requireOfficer } from "@/lib/server/guards";

/** Past events with attendance. */
export default async function EventsPage() {
  await requireOfficer("viewDashboard");
  const events = await listPastEvents();
  const attendance = await getAttendance(events.map((e) => e.id));
  return (
    <>
      <PageHeader title="Events" subtitle="Past events and who came" />
      <PastEventsTable events={events} attendance={attendance} />
    </>
  );
}
