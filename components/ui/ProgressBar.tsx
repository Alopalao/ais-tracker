/** 0–1 progress. `tone="amber"` on dark backgrounds (points card). */
export function ProgressBar({ value, tone = "navy", label }: { value: number; tone?: "navy" | "amber"; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div
      role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
      className={`h-2 w-full overflow-hidden rounded-full ${tone === "amber" ? "bg-white/20" : "bg-line"}`}
    >
      <div className={`h-full rounded-full ${tone === "amber" ? "bg-amber" : "bg-navy"}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
