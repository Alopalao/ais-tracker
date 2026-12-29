"use client";
import { useState } from "react";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import { TERMS, type TermFilter } from "@/lib/terms";

type Row = { key: number; term: string; year: string };

/**
 * Term + year rows; add as many as needed (e.g. Fall 2026 and Spring 2027). Either dropdown can be
 * "All". A plain GET form: the choice lives in the URL, so it can be bookmarked or shared.
 */
export function EventTermFilters({ rows: initial, years, current }: { rows: TermFilter[]; years: number[]; current: TermFilter }) {
  const [rows, setRows] = useState<Row[]>(() => initial.map((r, i) => ({ key: i, term: String(r.term), year: String(r.year) })));
  const [nextKey, setNextKey] = useState(initial.length);

  const update = (key: number, field: "term" | "year", value: string) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  const add = () => {
    setRows((rs) => [...rs, { key: nextKey, term: String(current.term), year: String(current.year) }]);
    setNextKey((k) => k + 1);
  };
  const remove = (key: number) => setRows((rs) => rs.filter((r) => r.key !== key));

  return (
    <form className="mb-4 space-y-2 rounded-card border border-line bg-white p-4" role="search" aria-label="Filter events by term">
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.key} className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor={`term-${r.key}`}>Term {i + 1}</label>
            <select id={`term-${r.key}`} name="term" value={r.term} onChange={(e) => update(r.key, "term", e.target.value)} className={`${inputClass} w-auto min-w-36`}>
              <option value="all">All terms</option>
              {TERMS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <label className="sr-only" htmlFor={`year-${r.key}`}>Year {i + 1}</label>
            <select id={`year-${r.key}`} name="year" value={r.year} onChange={(e) => update(r.key, "year", e.target.value)} className={`${inputClass} w-auto min-w-32`}>
              <option value="all">All years</option>
              {years.map((y) => <option key={y} value={String(y)}>{y}</option>)}
            </select>
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => remove(r.key)}
                aria-label={`Remove term ${i + 1}`}
                className="flex size-11 items-center justify-center rounded-xl text-muted hover:bg-bg hover:text-ink"
              >
                <X aria-hidden className="size-4" />
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={add}><Plus aria-hidden className="size-4" /> Add another term</Button>
        <Button type="submit" variant="secondary">Apply</Button>
        <Link href="/officer/events" className="px-2 text-sm">Current term</Link>
        <Link href="/officer/events?term=all&year=all" className="px-2 text-sm">All events</Link>
      </div>
    </form>
  );
}
