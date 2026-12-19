"use client";
import { useActionState, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { checkInByName } from "@/lib/actions/live";
import { Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export type NameRow = { id: string; full_name: string; major: string; school_year: string; checkedIn: boolean };

/** Search by name and check someone in (recorded as "By officer"). */
export function CheckInByName({ eventId, students }: { eventId: string; students: NameRow[] }) {
  const [query, setQuery] = useState("");
  const [state, action] = useActionState(checkInByName, null);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return students.filter((s) => s.full_name.toLowerCase().includes(q)).slice(0, 8);
  }, [query, students]);

  return (
    <div className="space-y-3">
      <label htmlFor="name-search" className="block text-sm font-medium">Check in by name</label>
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <Input id="name-search" type="search" placeholder="Start typing a name" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" autoComplete="off" />
      </div>
      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {query && results.length === 0 && <p className="text-sm text-muted">No member by that name. New members tap the tag to register.</p>}
      <ul className="divide-y divide-line">
        {results.map((s) => {
          const done = s.checkedIn || (state?.studentId === s.id && !!state.status);
          return (
            <li key={s.id} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="block truncate font-medium">{s.full_name}</span>
                <span className="text-xs text-muted">{s.major} · {s.school_year}</span>
              </span>
              {done ? (
                <span className="text-sm font-medium text-success">Checked in</span>
              ) : (
                <form action={action}>
                  <input type="hidden" name="student_id" value={s.id} />
                  <input type="hidden" name="event_id" value={eventId} />
                  <SubmitButton pendingLabel="…">Check in</SubmitButton>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
