import { EventListCard } from "@/components/member/EventListCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { listUpcomingEvents } from "@/lib/data/events";

/** Calendar tab: upcoming events as tappable cards. */
export default async function CalendarPage() {
  const events = await listUpcomingEvents();
  return (
    <>
      <PageHeader title="Calendar" subtitle="Upcoming AIS events" />
      {events.length === 0
        ? <EmptyState title="Nothing scheduled yet">Check back soon.</EmptyState>
        : <div className="space-y-4">{events.map((e) => <EventListCard key={e.id} event={e} />)}</div>}
    </>
  );
}
