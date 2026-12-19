import "server-only";
import { redirect } from "next/navigation";
import { can, homeFor, type Capability } from "@/lib/auth/permissions";
import { currentOfficer, currentStudent } from "./session";

/** For member pages and actions: the signed-in student, or off to sign-in. */
export async function requireStudent() {
  const s = await currentStudent();
  if (!s) redirect("/signin");
  return s;
}

/** For officer pages and actions: an active officer who holds the capability. */
export async function requireOfficer(capability: Capability = "viewDashboard") {
  const o = await currentOfficer();
  if (!o) redirect("/officer/login");
  if (!can(o.role, capability)) redirect(homeFor(o.role));
  return o;
}
