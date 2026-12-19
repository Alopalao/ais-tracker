import { fmtRange } from "@/lib/format";
import type { PublicEvent } from "@/lib/types";

export function OpenEventHeader({ event }: { event: PublicEvent }) {
  return (
    <div className="rounded-card bg-navy p-5 text-white">
      <p className="text-xs font-semibold uppercase tracking-wide text-amber">Check-in open</p>
      <h1 className="mt-1 text-xl font-semibold">{event.title}</h1>
      <p className="text-sm text-white/80">{fmtRange(event.starts_at, event.ends_at)}{event.room ? ` · ${event.room}` : ""}</p>
    </div>
  );
}
