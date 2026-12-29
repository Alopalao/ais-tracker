import { Info } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { CheckInByName } from "@/components/officer/CheckInByName";
import { DoorCodeCard } from "@/components/officer/DoorCodeCard";
import { HeadcountInput } from "@/components/officer/HeadcountInput";
import { LatestCheckIns } from "@/components/officer/LatestCheckIns";
import { LiveRefresher } from "@/components/officer/LiveRefresher";
import { checkedInStudentIds, countCheckIns, getLatestCheckIns } from "@/lib/data/checkins";
import { getNextEvent, getOpenEvent } from "@/lib/data/events";
import { listStudentNames } from "@/lib/data/students";
import { fmtDateTime, fmtTime } from "@/lib/format";
import { can } from "@/lib/auth/permissions";
import { requireOfficer } from "@/lib/server/guards";

/** Live event: real-time count, headcount, check in by name, door code, then the attendee list (foldable). */
export default async function LivePage() {
  const officer = await requireOfficer("checkInByName");
  // Door helpers see names only: no event or student pages.
  const canView = can(officer.role, "viewDashboard");
  const event = await getOpenEvent();

  if (!event) {
    const next = await getNextEvent();
    return (
      <>
        <PageHeader title="Live event" />
        <Card>
          <p className="font-medium">No event is open right now.</p>
          {next && <p className="mt-1 text-sm text-muted">Next: {next.title}. Check-in opens {fmtDateTime(next.checkin_opens_at)}.</p>}
        </Card>
      </>
    );
  }

  const [count, feed, students, checkedIn] = await Promise.all([
    countCheckIns(event.id), getLatestCheckIns(event.id, 500), listStudentNames(), checkedInStudentIds(event.id),
  ]);

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {event.title}
            {canView && (
              <LinkButton href={`/officer/events/${event.id}`} variant="secondary">
                <Info aria-hidden className="size-4" strokeWidth={1.75} /> Event details
              </LinkButton>
            )}
          </span>
        }
        subtitle={<>Live now · check-in open until {fmtTime(event.ends_at)}</>}
        action={<LiveRefresher eventId={event.id} />}
      />
      <div className="space-y-4">
        <div className="grid items-start gap-4 lg:grid-cols-3">
          <Card>
            <p className="text-sm text-muted">Checked in</p>
            <p className="font-display text-7xl font-semibold tabular-nums text-navy" aria-live="polite">{count}</p>
            <div className="mt-4 border-t border-line pt-4"><HeadcountInput checkedIn={count} /></div>
          </Card>
          <Card>
            <CheckInByName eventId={event.id} students={students.map((s) => ({ ...s, checkedIn: checkedIn.has(s.id) }))} />
          </Card>
          <DoorCodeCard />
        </div>
        <LatestCheckIns rows={feed} total={count} linkNames={canView} />
      </div>
    </>
  );
}
