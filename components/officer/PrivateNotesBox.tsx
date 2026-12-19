import { Lock } from "lucide-react";

export function PrivateNotesBox({ notes }: { notes: string | null }) {
  return (
    <div className="rounded-card border border-amber/70 bg-amber/10 p-4">
      <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-warn">
        <Lock aria-hidden className="size-3.5" strokeWidth={2} /> Private notes · officers only
      </p>
      <p className="whitespace-pre-wrap text-sm">{notes || <span className="text-muted">None.</span>}</p>
    </div>
  );
}
