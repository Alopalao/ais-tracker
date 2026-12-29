import Link from "next/link";
import { fmtDate } from "@/lib/format";
import type { StudentRow } from "@/lib/data/students";
import { PaidToggle } from "./PaidToggle";
import { TableShell } from "./TableShell";

/** Name, Major, Year, Paid, Events, Last seen. No gender column, by design. */
export function StudentsTable({ rows, canEditPaid }: { rows: StudentRow[]; canEditPaid: boolean }) {
  return (
    <TableShell>
      <thead>
        <tr><th>Name</th><th>Major</th><th>Year</th><th>Paid</th><th className="text-right">Events</th><th>Last seen</th></tr>
      </thead>
      <tbody>
        {rows.length === 0 && <tr><td colSpan={6} className="text-muted">No students match.</td></tr>}
        {rows.map((s) => (
          <tr key={s.id}>
            <td><Link href={`/officer/students/${s.id}`} className="font-medium">{s.full_name}</Link></td>
            <td>{s.major ?? "—"}</td>
            <td>{s.school_year ?? "—"}</td>
            <td><PaidToggle studentId={s.id} paid={s.paid} canEdit={canEditPaid} /></td>
            <td className="text-right font-semibold tabular-nums">{s.events_attended}</td>
            <td className="text-muted">{s.last_checkin_at ? fmtDate(s.last_checkin_at) : "Never"}</td>
          </tr>
        ))}
      </tbody>
    </TableShell>
  );
}
