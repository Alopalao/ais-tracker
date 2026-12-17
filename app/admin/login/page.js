import { redirect } from "next/navigation";
import { currentOfficer } from "@/lib/session";
import OfficerLogin from "./OfficerLogin";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentOfficer()) redirect("/admin");
  return <div className="narrow"><h1>Officer sign-in</h1><OfficerLogin /></div>;
}
