import Link from "next/link";
import { Chip } from "@/components/ui/Chip";
import { fmtDateYear, plural } from "@/lib/format";
import type { HistoryRow } from "@/lib/data/checkins";

export function HistoryList({ rows }: { rows: HistoryRow[] }) {
  return (
    <ul className="divide-y divide-line rounded-card border border-line bg-white">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={`/events/${r.event_id}`} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-ink no-underline">
            <span className="min-w-0">
              <span className="block truncate font-medium">{r.title}</span>
              <span className="text-sm text-muted">{fmtDateYear(r.starts_at)}</span>
            </span>
            <Chip tone="amber">+{plural(r.points, "point")}</Chip>
          </Link>
        </li>
      ))}
    </ul>
  );
}
