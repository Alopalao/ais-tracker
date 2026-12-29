import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { FirstTimeForm } from "@/components/checkin/FirstTimeForm";
import { currentStudent } from "@/lib/server/session";

export const dynamic = "force-dynamic";

/** Join AIS at any time, without an event. The first tap at an event then just checks you in. */
export default async function RegisterPage() {
  if (await currentStudent()) redirect("/");
  return (
    <AuthShell>
      <FirstTimeForm mode="register" />
    </AuthShell>
  );
}
