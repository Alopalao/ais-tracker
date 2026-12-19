import { Plus } from "lucide-react";
import { MonthGrid } from "@/components/officer/MonthGrid";
import { LinkButton } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { can } from "@/lib/auth/permissions";
import { listEventsBetween } from "@/lib/data/events";
import { localDayKey, localInputToDate } from "@/lib/format";
import { requireOfficer } from "@/lib/server/guards";
import { shiftMonth } from "@/components/officer/MonthGrid";

/** Month grid. The event form lives on its own page (Create event, top right). */
export default async function OfficerCalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const officer = await requireOfficer("viewDashboard");
  const requested = (await searchParams).month ?? "";
  const todayKey = localDayKey(new Date());
  const monthKey = /^\d{4}-(0[1-9]|1[0-2])$/.test(requested) ? requested : todayKey.slice(0, 7);
  const from = localInputToDate(`${monthKey}-01T00:00`);
  const to = localInputToDate(`${shiftMonth(monthKey, 1)}-01T00:00`);
  const events = await listEventsBetween(from.toISOString(), to.toISOString());

  return (
    <>
      <PageHeader
        title="Calendar"
        action={can(officer.role, "editCalendar") && (
          <LinkButton href="/officer/calendar/new"><Plus aria-hidden className="size-4" /> Create event</LinkButton>
        )}
      />
      <MonthGrid monthKey={monthKey} events={events} todayKey={todayKey} />
      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
        <span aria-hidden className="inline-block size-3 rounded bg-amber/40" /> Paid members only
      </p>
    </>
  );
}
