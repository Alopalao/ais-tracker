import Link from "next/link";
import { fmtDateYear } from "@/lib/format";
import type { EventAttendance, FullEvent } from "@/lib/types";
import { TableShell } from "./TableShell";

export function PastEventsTable({ events, attendance }: { events: FullEvent[]; attendance: Map<string, EventAttendance> }) {
  return (
    <TableShell>
      <thead>
        <tr><th>Event</th><th>Date</th><th className="text-right">Checked in</th><th className="text-right">First-timers</th><th><span className="sr-only">View</span></th></tr>
      </thead>
      <tbody>
        {events.length === 0 && <tr><td colSpan={5} className="text-muted">No past events yet.</td></tr>}
        {events.map((e) => {
          const a = attendance.get(e.id);
          return (
            <tr key={e.id}>
              <td className="font-medium">{e.title}</td>
              <td className="text-muted">{fmtDateYear(e.starts_at)}</td>
              <td className="text-right font-semibold tabular-nums">{a?.checked_in ?? 0}</td>
              <td className="text-right tabular-nums">{a?.first_timers ?? 0}</td>
              <td className="text-right"><Link href={`/officer/events/${e.id}`}>View</Link></td>
            </tr>
          );
        })}
      </tbody>
    </TableShell>
  );
}
