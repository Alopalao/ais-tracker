import type { ReactNode } from "react";

export type ChipTone = "neutral" | "navy" | "amber" | "success" | "warn";

const TONES: Record<ChipTone, string> = {
  neutral: "bg-bg text-muted border-line",
  navy: "bg-navy/10 text-navy border-navy/20",
  amber: "bg-amber/25 text-warn border-amber/50",
  success: "bg-success/10 text-success border-success/25",
  warn: "bg-warn/10 text-warn border-warn/25",
};

export function Chip({ children, tone = "neutral" }: { children: ReactNode; tone?: ChipTone }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone]}`}>
      {children}
    </span>
  );
}

/** "Paid members" events are amber everywhere; "Open to all" stays neutral. */
export function AudienceChip({ audience }: { audience: string }) {
  return <Chip tone={audience === "Paid members" ? "amber" : "neutral"}>{audience}</Chip>;
}
