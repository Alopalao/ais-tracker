// Academic terms, by month in Miami time. FIU: Spring Jan–Apr, Summer May–Jul, Fall Aug–Dec.
// Change the months here if the board counts them differently.
import { zonedParts } from "./format";

export const TERMS = ["Spring", "Summer", "Fall"] as const;
export type Term = (typeof TERMS)[number];

const TERM_MONTHS: Record<Term, [first: number, last: number]> = { Spring: [1, 4], Summer: [5, 7], Fall: [8, 12] };

/** The term and year an instant falls in. */
export function termOf(when: string | Date): { term: Term; year: number } {
  const { year, month } = zonedParts(new Date(when));
  const term = TERMS.find((t) => month >= TERM_MONTHS[t][0] && month <= TERM_MONTHS[t][1])!;
  return { term, year };
}

/** One filter row: a term and a year, either of which may be "all". */
export type TermFilter = { term: Term | "all"; year: number | "all" };

/** Years typed in the filter: four digits, from MIN_YEAR. Empty means all years. */
export const MIN_YEAR = 2000;
export const MAX_YEAR = 2100;
export const isTermYear = (y: string) => /^\d{4}$/.test(y.trim()) && Number(y) >= MIN_YEAR && Number(y) <= MAX_YEAR;

const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/**
 * Reads ?term=Fall&year=2026&term=Spring&year=2027 (rows paired by position).
 * No rows in the URL: the current term.
 */
export function parseTermFilters(term: string | string[] | undefined, year: string | string[] | undefined, now = new Date()): TermFilter[] {
  const terms = list(term);
  const years = list(year);
  const rows: TermFilter[] = [];
  for (let i = 0; i < Math.max(terms.length, years.length); i++) {
    const t = terms[i] ?? "all";
    const y = years[i] ?? "all";
    rows.push({
      term: (TERMS as readonly string[]).includes(t) ? (t as Term) : "all",
      year: isTermYear(y) ? Number(y) : "all",
    });
  }
  if (rows.length === 0) rows.push(termOf(now));
  // Drop repeated rows.
  return rows.filter((r, i) => rows.findIndex((o) => o.term === r.term && o.year === r.year) === i);
}

/** True when the event's start falls in any of the rows. */
export function inTerms(startsAt: string, rows: TermFilter[]) {
  const { term, year } = termOf(startsAt);
  return rows.some((r) => (r.term === "all" || r.term === term) && (r.year === "all" || r.year === year));
}

export const termLabel = (r: TermFilter) =>
  r.term === "all" && r.year === "all" ? "All events"
    : r.term === "all" ? `All of ${r.year}`
    : r.year === "all" ? `Every ${r.term}`
    : `${r.term} ${r.year}`;
