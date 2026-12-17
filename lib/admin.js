import "server-only";
import { redirect } from "next/navigation";
import { currentOfficer } from "./session";

export async function requireOfficer() {
  const o = await currentOfficer();
  if (!o) redirect("/admin/login");
  return o;
}
