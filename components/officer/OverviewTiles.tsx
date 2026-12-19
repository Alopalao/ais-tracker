import { StatTile } from "@/components/ui/StatTile";

export function OverviewTiles({ members, paid, avgAttendance, firstTimersThisMonth }: {
  members: number; paid: number; avgAttendance: number; firstTimersThisMonth: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatTile label="Members" value={members} />
      <StatTile label="Paid members" value={paid} />
      <StatTile label="Avg. attendance" value={avgAttendance} hint="Last 4 events" />
      <StatTile label="First-timers this month" value={firstTimersThisMonth} />
    </div>
  );
}
