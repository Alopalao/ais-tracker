// Officer role matrix. The only place role rules live: pages, actions and the sidebar
// all ask `can(role, capability)`. An officer is a member whose students.role is set; null = no officer access.
import type { OfficerRole } from "../constants";

const MATRIX = {
  /** Overview, Students, Events (analytics), Calendar (read), Questions. */
  viewDashboard: ["admin", "membership", "officer"],
  /** Live event page and "Check in by name". The only thing a door helper can do. */
  checkInByName: ["admin", "membership", "officer", "door_helper"],
  /** Add a student by hand, toggle Paid, and other student edits. */
  editStudents: ["admin", "membership"],
  /** Delete a student and everything recorded for them (check-ins, points, questions). */
  removeStudents: ["admin"],
  /** Create and edit events, and delete one that has no check-ins yet. */
  editCalendar: ["admin", "officer"],
  /** Delete an event that has check-ins: its check-ins, points and questions go with it. */
  forceDeleteEvents: ["admin"],
  /** Mark member questions as forwarded to the speaker. */
  forwardQuestions: ["admin", "membership", "officer"],
  // Version 2 hooks (no UI yet):
  fixCheckIns: ["admin", "membership"],
  adjustPoints: ["admin", "membership"],
  exportData: ["admin", "membership"],
  manageOfficers: ["admin"],
} as const satisfies Record<string, readonly OfficerRole[]>;

export type Capability = keyof typeof MATRIX;

export function can(role: OfficerRole, capability: Capability) {
  return (MATRIX[capability] as readonly OfficerRole[]).includes(role);
}

/** Where an officer lands after sign-in. */
export const homeFor = (role: OfficerRole) => (can(role, "viewDashboard") ? "/officer" : "/officer/live");
