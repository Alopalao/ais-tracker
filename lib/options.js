export const MAJORS = [
  "Management Information Systems",
  "Business Analytics",
  "Accounting",
  "Finance",
  "Computer Science",
  "Information Technology",
  "Marketing",
  "Management",
  "Other",
];
export const YEARS = ["Freshman", "Sophomore", "Junior", "Senior", "Graduate"];
export const GENDERS = ["Woman", "Man", "Non-binary", "Prefer not to say"];

export const TZ = "America/New_York";
export function fmtDate(iso) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  }).format(new Date(iso));
}
export function isOpen(ev, now = new Date()) {
  return new Date(ev.starts_at) <= now && now <= new Date(ev.ends_at);
}
