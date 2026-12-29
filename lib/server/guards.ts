import "server-only";
import { redirect } from "next/navigation";
import { can, homeFor, type Capability } from "@/lib/auth/permissions";
import { currentOfficer, currentStudent } from "./session";

/** For member pages and actions: the signed-in person (officers included), or off to sign-in. */
export async function requireStudent() {
  const s = await currentStudent();
  if (!s) redirect("/signin");
  return s;
}

/** For officer pages and actions: a signed-in officer who holds the capability. */
export async function requireOfficer(capability: Capability = "viewDashboard") {
  const o = await currentOfficer();
  if (!o) {
    // Not signed in, or an officer whose last sign-in is too old: sign in (again).
    // A member without a role goes to their member home.
    const person = await currentStudent();
    redirect(!person || person.role ? "/signin?next=/officer" : "/");
  }
  if (!can(o.role, capability)) redirect(homeFor(o.role));
  return o;
}
