import { EventTermFilters } from "@/components/officer/EventTermFilters";
import { EventsTable } from "@/components/officer/EventsTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { listAllEvents } from "@/lib/data/events";
import { getAttendance } from "@/lib/data/stats";
import { plural } from "@/lib/format";
import { requireOfficer } from "@/lib/server/guards";
import { inTerms, parseTermFilters, termLabel, termOf } from "@/lib/terms";

/** All events, past and upcoming, filtered by one or more term + year rows (default: the current term). */
export default async function EventsPage({ searchParams }: { searchParams: Promise<{ term?: string | string[]; year?: string | string[] }> }) {
  await requireOfficer("viewDashboard");
  const sp = await searchParams;
  const now = new Date();
  const current = termOf(now);
  const filters = parseTermFilters(sp.term, sp.year, now);

  const all = await listAllEvents();
  const events = all.filter((e) => inTerms(e.starts_at, filters));
  const attendance = await getAttendance(events.map((e) => e.id));

  // Every year that has an event, plus this year, newest first.
  const eventYears = all.map((e) => termOf(e.starts_at).year);
  const years = [...new Set([current.year, ...eventYears])].sort((a, b) => b - a);

  return (
    <>
      <PageHeader title="Events" subtitle={`${filters.map(termLabel).join(" + ")} · ${plural(events.length, "event")}`} />
      <EventTermFilters key={JSON.stringify(filters)} rows={filters} years={years} current={current} />
      <EventsTable events={events} attendance={attendance} now={now} />
    </>
  );
}
