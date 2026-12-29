import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { fmtMonthKey, fmtTime, localDayKey } from "@/lib/format";
import type { CalendarChipEvent } from "@/lib/data/events";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function shiftMonth(monthKey: string, delta: number) {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Sun–Sat month grid with event chips ("6:00 PM Thursday speaker"); amber for paid-members-only. */
export function MonthGrid({ monthKey, events, todayKey }: { monthKey: string; events: CalendarChipEvent[]; todayKey: string }) {
  const [y, m] = monthKey.split("-").map(Number);
  const leading = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array(leading).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);

  const byDay = new Map<string, CalendarChipEvent[]>();
  for (const e of events) {
    const key = localDayKey(e.starts_at);
    byDay.set(key, [...(byDay.get(key) ?? []), e]);
  }

  return (
    <section className="rounded-card border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <Link href={`?month=${shiftMonth(monthKey, -1)}`} aria-label="Previous month" className="flex size-11 items-center justify-center rounded-lg text-ink hover:bg-bg">
          <ChevronLeft aria-hidden className="size-5" />
        </Link>
        <h2 className="text-lg font-semibold">{fmtMonthKey(monthKey)}</h2>
        <Link href={`?month=${shiftMonth(monthKey, 1)}`} aria-label="Next month" className="flex size-11 items-center justify-center rounded-lg text-ink hover:bg-bg">
          <ChevronRight aria-hidden className="size-5" />
        </Link>
      </div>
      <div className="overflow-x-auto">
        <div className="grid min-w-[700px] grid-cols-7">
          {WEEKDAYS.map((d) => (
            <div key={d} className="border-b border-line px-2 py-2 text-xs font-semibold uppercase tracking-wide text-muted">{d}</div>
          ))}
          {cells.map((day, i) => {
            const key = day ? `${monthKey}-${String(day).padStart(2, "0")}` : "";
            const dayEvents = day ? byDay.get(key) ?? [] : [];
            return (
              <div key={i} className={`min-h-28 border-b border-line p-1.5 ${i % 7 ? "border-l" : ""} ${day ? "" : "bg-bg/60"}`}>
                {day && (
                  <span className={`mb-1 inline-flex size-6 items-center justify-center rounded-full text-xs ${key === todayKey ? "bg-navy font-semibold text-white" : "text-muted"}`}>
                    {day}
                  </span>
                )}
                <ul className="space-y-1">
                  {dayEvents.map((e) => (
                    <li key={e.id}>
                      <Link
                        href={`/officer/events/${e.id}?from=calendar`}
                        title={e.title}
                        className={`block truncate rounded-md px-1.5 py-1 text-xs font-medium no-underline ${
                          e.audience === "Paid members" ? "bg-amber/30 text-ink hover:bg-amber/50" : "bg-navy/10 text-navy hover:bg-navy/20"
                        }`}
                      >
                        {fmtTime(e.starts_at)} {e.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
