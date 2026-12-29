"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { fmtTime } from "@/lib/format";
import type { FeedRow } from "@/lib/data/checkins";

/**
 * Who has checked in, newest first, in a section that can be folded away (Live event and the event
 * page). It stays open or closed while the Live page refreshes itself. Names open the student's
 * page for roles that can see it.
 */
export function AttendeeList({ rows, total, linkNames }: { rows: FeedRow[]; total: number; linkNames: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="rounded-card border border-line bg-white">
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="attendee-list"
          className="flex min-h-14 w-full items-center justify-between gap-3 px-4 text-left text-base font-semibold"
        >
          <span>Attendees ({total})</span>
          <ChevronDown aria-hidden className={`size-5 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </h2>
      <div id="attendee-list" hidden={!open} className="border-t border-line px-4 pb-2">
        {rows.length === 0 ? (
          <p className="py-3 text-sm text-muted">No check-ins yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {linkNames ? <Link href={`/officer/students/${r.student_id}`}>{r.full_name}</Link> : r.full_name}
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
        )}
        {rows.length < total && <p className="py-2 text-xs text-muted">Showing the latest {rows.length}.</p>}
      </div>
    </section>
  );
}
