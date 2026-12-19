import { HistoryList } from "@/components/member/HistoryList";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { getMemberHistory } from "@/lib/data/checkins";
import { fmtDateYear, plural } from "@/lib/format";
import { requireStudent } from "@/lib/server/guards";

/** History tab: every attended event with the points it earned, newest first. */
export default async function HistoryPage() {
  const student = await requireStudent();
  const rows = await getMemberHistory(student.id);
  const first = rows.at(-1);
  const latest = rows[0];
  return (
    <>
      <PageHeader
        title="History"
        subtitle={rows.length
          ? `${plural(rows.length, "event")} · first: ${fmtDateYear(first!.starts_at)} · most recent: ${fmtDateYear(latest.starts_at)}`
          : undefined}
      />
      {rows.length === 0
        ? <EmptyState title="No events yet">Tap the AIS tag at your next event to start earning points.</EmptyState>
        : <HistoryList rows={rows} />}
    </>
  );
}
