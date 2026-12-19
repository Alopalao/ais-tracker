import { Chip } from "@/components/ui/Chip";
import { fmtTime } from "@/lib/format";
import type { FeedRow } from "@/lib/data/checkins";

/** Live feed: name, major · year, first-time marker, Tap or By officer, time. */
export function LatestCheckIns({ rows }: { rows: FeedRow[] }) {
  if (rows.length === 0) return <p className="text-sm text-muted">No check-ins yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {rows.map((r) => (
        <li key={r.id} className="flex items-start justify-between gap-3 py-2.5">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 font-medium">
              {r.full_name}
              {r.is_first_time && <Chip tone="navy">First time</Chip>}
              {r.unpaid_flag && <Chip tone="warn">Unpaid</Chip>}
            </p>
            <p className="text-xs text-muted">{r.major_at_checkin} · {r.school_year_at_checkin}</p>
          </div>
          <div className="shrink-0 text-right text-xs text-muted">
            <p>{r.method === "tap" ? "Tap" : "By officer"}</p>
            <p className="tabular-nums">{fmtTime(r.checked_in_at)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
