import { StatTile } from "@/components/ui/StatTile";
import type { EventAttendance } from "@/lib/types";

export function EventStatsTiles({ a }: { a: EventAttendance }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatTile label="Checked in" value={a.checked_in} />
      <StatTile label="First-timers" value={a.first_timers} />
      <StatTile label="Returning" value={a.returning_members} />
      <StatTile label="Paid members" value={a.paid_members} />
    </div>
  );
}
