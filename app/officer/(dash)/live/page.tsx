import { Card, CardTitle } from "@/components/ui/Card";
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
import { requireOfficer } from "@/lib/server/guards";

/** Live event: real-time count, headcount, check in by name, latest check-ins. */
export default async function LivePage() {
  await requireOfficer("checkInByName");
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
    countCheckIns(event.id), getLatestCheckIns(event.id), listStudentNames(), checkedInStudentIds(event.id),
  ]);

  return (
    <>
      <PageHeader
        title={event.title}
        subtitle={<>Live now · check-in open until {fmtTime(event.ends_at)}</>}
        action={<LiveRefresher eventId={event.id} />}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-4">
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
        <Card className="self-start">
          <CardTitle>Latest check-ins</CardTitle>
          <LatestCheckIns rows={feed} />
        </Card>
      </div>
    </>
  );
}
