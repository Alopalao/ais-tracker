// Row shapes returned by lib/data/*. Mirrors supabase/migrations.
import type { Audience, EventType, Gender, Major, OfficerRole, SchoolYear } from "./constants";

export type Student = {
  id: string;
  full_name: string;
  fiu_email: string;
  phone: string | null;
  major: Major;
  school_year: SchoolYear;
  gender: Gender | null;
  paid: boolean;
  email_confirmed: boolean;
  joined_at: string;
};

export type Officer = {
  id: string;
  email: string;
  name: string;
  role: OfficerRole;
  active: boolean;
};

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
  status: "new" | "already" | "closed";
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
