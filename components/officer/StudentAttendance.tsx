import { Card, CardTitle } from "@/components/ui/Card";
import { fmtDateYear } from "@/lib/format";
import type { StudentDetail } from "@/lib/data/students";

/** Every event a student attended. */
export function StudentAttendance({ attended }: { attended: StudentDetail["attended"] }) {
  return (
    <Card>
      <CardTitle>Events attended ({attended.length})</CardTitle>
      {attended.length === 0 ? <p className="text-sm text-muted">No check-ins yet.</p> : (
        <ul className="divide-y divide-line">
          {attended.map((a) => (
            <li key={a.event_id} className="flex justify-between gap-3 py-2.5 text-sm">
              <span className="font-medium">{a.title}</span>
              <span className="shrink-0 text-muted">{fmtDateYear(a.starts_at)} · {a.method === "tap" ? "Tap" : "By officer"}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
