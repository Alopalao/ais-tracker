// Row shapes returned by lib/data/*. Mirrors supabase/migrations.
import type { Audience, EventType, Gender, Major, OfficerRole, SchoolYear } from "./constants";

/** A person: every member, and every officer (an officer is a member with a role). */
export type Student = {
  id: string;
  full_name: string;
  /** Sign-in email. Members register with an FIU address; an officer row may use another. */
  fiu_email: string;
  phone: string | null;
  /** Null only for an officer who hasn't added it yet; needed before a check-in. */
  major: Major | null;
  school_year: SchoolYear | null;
  gender: Gender | null;
  paid: boolean;
  email_confirmed: boolean;
  joined_at: string;
  /** Null = member only. */
  role: OfficerRole | null;
};

/** A signed-in person with officer access (see currentOfficer). */
export type Officer = Student & { role: OfficerRole };

/** Member profile is complete enough to check in (major and year are snapshotted on the day). */
export const canCheckIn = (s: Pick<Student, "major" | "school_year">) => !!s.major && !!s.school_year;

/** What members may see: never private_notes. */
export type PublicEvent = {
  id: string;
  title: string;
  type: EventType;
  starts_at: string;
  ends_at: string;
  checkin_opens_at: string;
  room: string | null;
  audience: Audience;
  capacity: number | null;
  public_description: string | null;
  points: number;
  poster_path: string | null;
  presenter_name: string | null;
  presenter_photo_path: string | null;
  question_count: number;
};

/** Officer view of an event, including private notes. */
export type FullEvent = Omit<PublicEvent, "question_count"> & { private_notes: string | null };

export type StudentStats = {
  student_id: string;
  events_attended: number;
  first_checkin_at: string | null;
  last_checkin_at: string | null;
  points_total: number;
};

export type Benefit = { id: string; name: string; points_required: number; spots: number | null };

export type CheckInResult = {
  status: "new" | "already" | "closed" | "incomplete";
  check_in_id: string | null;
  checked_in_at: string | null;
  points: number;
  unpaid_flag: boolean;
};

export type EventAttendance = {
  event_id: string;
  checked_in: number;
  first_timers: number;
  returning_members: number;
  paid_members: number;
};

export type MemberQuestion = { id: string; body: string; created_at: string; is_mine: boolean };

export type OfficerQuestion = {
  id: string;
  body: string;
  created_at: string;
  forwarded: boolean;
  forwarded_at: string | null;
  student_name: string;
};

export type BarDatum = { label: string; value: number };
