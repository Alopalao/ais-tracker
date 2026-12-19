// Date and number formatting, always in the club's time zone (Miami).
import { TZ } from "./constants";

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...opts });

const dateFmt = fmt({ weekday: "short", month: "short", day: "numeric" });
const dateYearFmt = fmt({ month: "short", day: "numeric", year: "numeric" });
const timeFmt = fmt({ hour: "numeric", minute: "2-digit" });
const monthFmt = fmt({ month: "long", year: "numeric" });

/** "Thu, Jan 14" */
export const fmtDate = (iso: string) => dateFmt.format(new Date(iso));
/** "Jan 14, 2027" */
export const fmtDateYear = (iso: string) => dateYearFmt.format(new Date(iso));
/** "6:00 PM" */
export const fmtTime = (iso: string) => timeFmt.format(new Date(iso));
/** "Thu, Jan 14 · 6:00 PM" */
export const fmtDateTime = (iso: string) => `${fmtDate(iso)} · ${fmtTime(iso)}`;
/** "Thu, Jan 14 · 6:00 – 7:30 PM" */
export function fmtRange(startIso: string, endIso: string) {
  return `${fmtDate(startIso)} · ${fmtTime(startIso)} – ${fmtTime(endIso)}`;
}

export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName;

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Calendar parts of an instant in Miami time. */
export function zonedParts(date: Date) {
  const parts = fmt({
    hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute"), second: get("second") };
}

/** "2027-01-14": the Miami calendar day an instant falls on. */
export function localDayKey(iso: string | Date) {
  const p = zonedParts(new Date(iso));
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** "January 2027" for a "YYYY-MM" month key. */
export function fmtMonthKey(monthKey: string) {
  const [y, m] = monthKey.split("-").map(Number);
  return monthFmt.format(new Date(Date.UTC(y, m - 1, 15, 12)));
}

/** Converts a Miami wall-clock time ("2027-01-14T18:00", from <input type="datetime-local">) to a UTC Date. */
export function localInputToDate(local: string): Date {
  const [d, t] = local.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const [h, min] = t.split(":").map(Number);
  const wall = Date.UTC(y, m - 1, day, h, min);
  const offsetAt = (ms: number) => {
    const p = zonedParts(new Date(ms));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms;
  };
  let utc = wall - offsetAt(wall);
  const second = offsetAt(utc); // corrects the guess across a DST change
  if (wall - second !== utc) utc = wall - second;
  return new Date(utc);
}

/** The reverse: a stored instant as a datetime-local value in Miami time. */
export function dateToLocalInput(iso: string | null | undefined) {
  if (!iso) return "";
  const p = zonedParts(new Date(iso));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

/** Start of the current Miami month, as an instant. */
export function startOfLocalMonth(now = new Date()) {
  const p = zonedParts(now);
  return localInputToDate(`${p.year}-${String(p.month).padStart(2, "0")}-01T00:00`);
}
