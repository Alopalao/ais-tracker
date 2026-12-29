import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignIn } from "@/components/auth/SignIn";
import { homeFor } from "@/lib/auth/permissions";
import { safeNext } from "@/lib/actions/state";
import { currentOfficer, currentStudent } from "@/lib/server/session";

export const dynamic = "force-dynamic";

/** The one sign-in for members and officers, with an emailed code. */
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next, "");
  const wantsOfficer = next.startsWith("/officer");
  const [person, officer] = await Promise.all([currentStudent(), currentOfficer()]);

  // Already signed in: go on, unless an officer page needs a fresh sign-in.
  if (officer) redirect(next || homeFor(officer.role));
  if (person && !wantsOfficer) redirect(next || "/");
  if (person && !person.role) redirect("/");

  return (
    <AuthShell>
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="mb-4 mt-1 text-sm text-muted">
        {person
          ? "Officer access needs a sign-in every 30 days. We'll email you a 6-digit code."
          : "Use the email you registered with. We'll email you a 6-digit code."}
      </p>
      <SignIn next={next} />
      {!person && (
        <p className="mt-6 text-center text-sm text-muted">
          First time? <Link href="/register">Register here</Link>, or tap the AIS tag at the door of any event.
        </p>
      )}
    </AuthShell>
  );
}
