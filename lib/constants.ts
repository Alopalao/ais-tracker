// Dropdown values. Keep in step with the enums in supabase/migrations/*_tables.sql.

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
] as const;

export const SCHOOL_YEARS = ["Freshman", "Sophomore", "Junior", "Senior", "Graduate"] as const;

export const GENDERS = ["Woman", "Man", "Non-binary", "Prefer not to say"] as const;

export const EVENT_TYPES = ["Speaker", "Workshop", "Networking", "Office visit", "General meeting"] as const;

export const AUDIENCES = ["Open to all", "Paid members"] as const;

export const OFFICER_ROLES = ["admin", "membership", "officer", "door_helper"] as const;

export type Major = (typeof MAJORS)[number];
export type SchoolYear = (typeof SCHOOL_YEARS)[number];
export type Gender = (typeof GENDERS)[number];
export type EventType = (typeof EVENT_TYPES)[number];
export type Audience = (typeof AUDIENCES)[number];
export type OfficerRole = (typeof OFFICER_ROLES)[number];

export const ROLE_LABELS: Record<OfficerRole, string> = {
  admin: "Admin",
  membership: "Membership",
  officer: "Officer",
  door_helper: "Door helper",
};

/** Club time zone: every date on screen and in forms is Miami time. */
export const TZ = "America/New_York";

export const QUESTION_MAX = 500;

export const PRIVACY_LINE =
  "AIS uses this to track attendance and benefits. Only AIS officers can see it. Ask us any time to delete it.";
