import Link from "next/link";
import { Chip } from "@/components/ui/Chip";
import { fmtDateYear } from "@/lib/format";
import { termOf } from "@/lib/terms";
import type { EventAttendance, FullEvent } from "@/lib/types";
import { TableShell } from "./TableShell";

/** Events with attendance; upcoming ones are marked instead of showing zeros. */
export function EventsTable({ events, attendance, now }: { events: FullEvent[]; attendance: Map<string, EventAttendance>; now: Date }) {
  return (
    <TableShell>
      <thead>
        <tr>
          <th>Event</th><th>Date</th><th>Term</th>
          <th className="text-right">Checked in</th><th className="text-right">First-timers</th>
          <th><span className="sr-only">View</span></th>
        </tr>
      </thead>
      <tbody>
        {events.length === 0 && <tr><td colSpan={6} className="text-muted">No events in this term.</td></tr>}
        {events.map((e) => {
          const a = attendance.get(e.id);
          const t = termOf(e.starts_at);
          const upcoming = new Date(e.checkin_opens_at) > now && !a?.checked_in;
          const live = !upcoming && new Date(e.ends_at) > now;
          return (
            <tr key={e.id}>
              <td className="font-medium">{e.title}</td>
              <td className="whitespace-nowrap text-muted">{fmtDateYear(e.starts_at)}</td>
              <td className="whitespace-nowrap text-muted">{t.term} {t.year}</td>
              {upcoming ? (
                <td colSpan={2} className="text-right"><Chip>Upcoming</Chip></td>
              ) : (
                <>
                  <td className="text-right font-semibold tabular-nums">
                    {live && <Chip tone="success">Open now</Chip>} {a?.checked_in ?? 0}
                  </td>
                  <td className="text-right tabular-nums">{a?.first_timers ?? 0}</td>
                </>
              )}
              <td className="text-right"><Link href={`/officer/events/${e.id}`}>View</Link></td>
            </tr>
          );
        })}
      </tbody>
    </TableShell>
  );
}
