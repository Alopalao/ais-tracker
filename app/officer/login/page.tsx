import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { OfficerSignIn } from "@/components/auth/OfficerSignIn";
import { homeFor } from "@/lib/auth/permissions";
import { currentOfficer } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export default async function OfficerLoginPage() {
  const officer = await currentOfficer();
  if (officer) redirect(homeFor(officer.role));
  return (
    <AuthShell>
      <h1 className="mb-4 text-2xl font-semibold">Officer sign-in</h1>
      <OfficerSignIn />
    </AuthShell>
  );
}
