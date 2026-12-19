import type { BarDatum } from "@/lib/types";

/** Horizontal bars with a label and a count. Used for attendance and breakdowns. */
export function BarList({ data, empty = "No data yet." }: { data: BarDatum[]; empty?: string }) {
  if (data.length === 0) return <p className="text-sm text-muted">{empty}</p>;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate">{d.label}</span>
            <span className="font-semibold tabular-nums">{d.value}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-bg">
            <div className="h-full rounded-full bg-navy" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
